// No email, visitor ID or phone is tied to a device subscription. The endpoint
// AND the browser keys are required to read, test, edit or delete a preference.
import {usableSubscription,sendWebPush} from './web-push.mjs';
const respond=(data,status=200,extra={})=>Response.json(data,{status,headers:{
  'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex',
  'Referrer-Policy':'no-referrer',...extra
}});
const fail=(status=400,extra)=>respond({error:'Unable to process the notification request.'},status,extra);
const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('');
const q=(db,statement,...args)=>db.prepare(statement).bind(...args);
const exact=(value,pattern)=>typeof value==='string'&&pattern.test(value);
const allowed=new Set(['all','recap']);
const maxBytes=4096;
async function read(req){
  if(!req.body||Number(req.headers.get('Content-Length'))>maxBytes)return;
  const reader=req.body.getReader();
  let n=0,text='';
  const decoder=new TextDecoder('utf-8',{fatal:true});
  try{
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      n+=value.byteLength;
      if(n>maxBytes){await reader.cancel();return;}
      text+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(text+decoder.decode());
  }catch{return;}finally{reader.releaseLock();}
}
async function throttle(request,env,now){
  // Use a per-hour salted digest, never the address or a persistent tracking ID.
  const hour=Math.floor(now/3600000);
  const ip=request.headers.get('CF-Connecting-IP');
  const bucket=await hash(JSON.stringify([env.DESK_PUSH_PRIVATE_KEY,hour,ip||'unknown']));
  await q(env.DB,'DELETE FROM desk_push_limits WHERE hour < ?',hour-1).run();
  const row=await q(env.DB,`INSERT INTO desk_push_limits(bucket,hour,attempts) VALUES(?,?,1)
    ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 WHERE attempts<? RETURNING attempts`,bucket,hour,ip?30:300).first();
  return !!row;
}
const testPush=(sub,payload,keys)=>sendWebPush(sub,payload,keys,fetch,Date.now(),{urgentUntil:Date.now()+120000});
export async function pushSettings(request,env,{now=Date.now(),send=testPush}={}){
  try{
    const url=new URL(request.url),headers=request.headers;
    const publicKey=env.DESK_PUSH_PUBLIC_KEY,privateKey=env.DESK_PUSH_PRIVATE_KEY;
    const configured=Boolean(env.DB&&exact(publicKey,/^B[A-Za-z0-9_-]{86}$/)&&exact(privateKey,/^[A-Za-z0-9_-]{120,256}$/));
    if(request.method==='GET'){
      if(!configured)return respond({enabled:false,publicKey:null});
      // Never invite signups while a migration is missing.
      await q(env.DB,'SELECT id FROM desk_push_subscriptions LIMIT 1').first();
      return respond({enabled:true,publicKey});
    }
    if(request.method!=='POST')return fail(405,{Allow:'GET, POST'});
    if(headers.get('Origin')!==url.origin||![null,'same-origin'].includes(headers.get('Sec-Fetch-Site'))||
        headers.get('X-Desk-Intent')!=='trade-alerts'||url.search)return fail(403);
    if(headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return fail(415);
    const data=await read(request);
    if(!data||!['subscribe','unsubscribe','status','test'].includes(data.action))return fail();
    const {subscription,action,cadence}=data;
    if(!await usableSubscription(subscription))return fail();
    const {endpoint,keys:{p256dh,auth}}=subscription;
    const id=await hash(JSON.stringify(['desk.push.v1',endpoint,p256dh,auth]));
    const off={subscribed:false,cadence:null},db=env.DB;
    if(action==='unsubscribe'){
      await q(db,'DELETE FROM desk_push_subscriptions WHERE id=?',id).run();
      return respond(off);
    }
    if(action==='status'){
      const current=await q(db,'SELECT cadence FROM desk_push_subscriptions WHERE id=?',id).first();
      return respond(current?{subscribed:true,cadence:current.cadence}:off);
    }
    if(!configured)return fail(503);
    if(action==='subscribe'&&!allowed.has(cadence))return fail();
    if(!await throttle(request,env,now))return fail(429,{'Retry-After':'3600'});
    if(action==='subscribe'){
      // Changes only take effect for future events. Never overwrite a different
      // browser's subscription merely because it supplied the same endpoint.
      const row=await q(db,`INSERT INTO desk_push_subscriptions(id,endpoint,p256dh,auth,created,cadence)
        VALUES(?,?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET
        created=CASE WHEN cadence=excluded.cadence THEN created ELSE excluded.created END,
        cadence=excluded.cadence WHERE id=excluded.id RETURNING cadence`,
        id,endpoint,p256dh,auth,now,cadence).first();
      if(!row)return fail(409);
      return respond({subscribed:true,cadence:row.cadence});
    }
    const row=await q(db,`UPDATE desk_push_subscriptions SET tested=? WHERE id=? AND
      (tested IS NULL OR tested<=?) RETURNING cadence,created`,now,id,now-60000).first();
    if(!row){
      const current=await q(db,'SELECT id FROM desk_push_subscriptions WHERE id=?',id).first();
      return current?fail(429,{'Retry-After':'60'}):respond(off,404);
    }
    // Never accept notification text, URL or delivery credentials from the form.
    const code=await send({endpoint,keys:{p256dh,auth}},{
      title:'The Desk · Test alert',body:'Paper trading alerts are working on this device.',
      url:'/trades',tag:'desk-test'
    },{publicKey,privateKey});
    if(code===404||code===410){
      // Some providers report a brand-new token as gone for the first few seconds.
      // Keep the ordinary test rate limit and don't delete a still-registering device.
      if(now-row.created<60000)return fail(425,{'Retry-After':'60'});
      await q(db,'DELETE FROM desk_push_subscriptions WHERE id=? AND tested=? AND created=?',id,now,row.created).run();
      return respond(off,410);
    }
    if(!(code>=200&&code<300))return fail(502);
    return respond({subscribed:true,cadence:row.cadence,testAccepted:true});
  }catch{return fail(503);}
}
