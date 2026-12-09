import {resendAdapter,token,verifyLink} from './email-delivery.mjs';
import {loadMorningPayload,morningClock,renderMorningConfirmation,renderMorningEdition} from './morning-email-content.mjs';

const origin='https://watchthedesk.com',base='/api/email/morning',links='/email/morning';
const dayMs=86400000,consent='desk-morning-email-v1',EARLIEST=420,QUEUE_CLOSE=435,SEND_CLOSE=480;
const emailPattern=/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{...headers,...extra}});
const page=(msg,status=200,form='')=>new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Desk morning email</title><main><h1>The Desk</h1><p>${msg}</p>${form}<p><a href="/#subscribe">Back to The Desk</a></p></main></html>`,{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'" }});
const respond=(r,msg,status=200,flowStatus)=>r.headers.get('Accept')?.includes('application/json')?json({ok:status===200,message:msg,...(flowStatus?{status:flowStatus}:{})},status):page(msg,status);
const q=(db,s,...args)=>args.length?db.prepare(s).bind(...args):db.prepare(s);
async function write(db,s,...args){const r=await q(db,s,...args).run();if(!r.success)throw Error('database_write');return r.meta.changes;}
const sameOrigin=r=>r.headers.get('Origin')===new URL(r.url).origin&&r.headers.get('Sec-Fetch-Site')!=='cross-site';
export function morningEnabled(env){
  return env.DESK_MORNING_EMAIL_ENABLED==='true'&&typeof env.DESK_RESEND_API_KEY==='string'&&env.DESK_RESEND_API_KEY.length>0&&
    typeof env.DESK_EMAIL_LINK_SECRET==='string'&&env.DESK_EMAIL_LINK_SECRET.length>=32&&
    typeof env.DESK_EMAIL_ADMIN_SECRET==='string'&&env.DESK_EMAIL_ADMIN_SECRET.length>=32&&
    typeof env.DESK_EMAIL_POSTAL_ADDRESS==='string'&&env.DESK_EMAIL_POSTAL_ADDRESS.trim().length>0;
}
async function form(r,multipartOK=false){
  const media=r.headers.get('content-type')??'',kind=media.split(';')[0].trim().toLowerCase(),multipart=multipartOK&&kind==='multipart/form-data';
  if((kind!=='application/x-www-form-urlencoded'&&!multipart)||!r.body||Number(r.headers.get('content-length'))>1024)return null;
  const reader=r.body.getReader(),decoder=new TextDecoder('utf8',{fatal:true});let size=0,body='';
  try{for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>1024){void reader.cancel().catch(()=>{});return null;}body+=decoder.decode(value,{stream:true});}
    body+=decoder.decode();return multipart?await new Response(body,{headers:{'content-type':media}}).formData():new URLSearchParams(body);
  }catch{return null;}finally{reader.releaseLock();}
}
async function authorized(r,env){
  const secret=env.DESK_EMAIL_ADMIN_SECRET,auth=r.headers.get('Authorization')??'';
  if(typeof secret!=='string'||secret.length<32||auth.length>2048)return false;
  const hash=s=>crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(x=>new Uint8Array(x));
  const [x,y]=await Promise.all([hash(`Bearer ${secret}`),hash(auth)]);let diff=0;
  for(let i=0;i<x.length;i++)diff|=x[i]^y[i];return diff===0;
}
async function saveSignup(r,env,now,provider){
  if(r.method!=='POST')return respond(r,'Use the signup form on The Desk.',405);
  if(!sameOrigin(r))return respond(r,'Open The Desk directly and try again.',403);
  const fields=await form(r),candidate=fields?.get('email'),email=typeof candidate==='string'?candidate.trim().toLowerCase():'';
  if(fields?.getAll('email').length!==1||fields?.getAll('preference').length!==1||fields?.get('preference')!=='morning'||
    fields?.get('website')||email.length>254||!emailPattern.test(email)||/(^\.|\.$|\.\.)/.test(email.split('@')[0]))return respond(r,'Enter a valid email address and try again.',400);
  const db=env.DB,enabled=morningEnabled(env);
  if(!db)return respond(r,'Signup is temporarily unavailable.',503);
  try{
    const bucket=Math.floor(now/3600000);
    if(!await write(db,`INSERT INTO signup_limit(id,hour,attempts) VALUES(1,?,1)
      ON CONFLICT(id) DO UPDATE SET hour=excluded.hour, attempts=CASE WHEN signup_limit.hour=excluded.hour THEN signup_limit.attempts+1 ELSE 1 END
      WHERE signup_limit.hour<excluded.hour OR (signup_limit.hour=excluded.hour AND signup_limit.attempts<200)`,bucket))return respond(r,'Too many signup requests. Please try again later.',429);
    await write(db,`INSERT INTO email_morning_contacts(email,cycle,status,requested_at,updated_at,consent_version)
      VALUES(?,?,'pending',?,?,?) ON CONFLICT(email) DO UPDATE SET cycle=excluded.cycle,status='pending',
      requested_at=excluded.requested_at,updated_at=excluded.updated_at,confirmed_at=NULL,withdrawn_at=NULL,consent_version=excluded.consent_version
      WHERE (email_morning_contacts.status='unsubscribed' AND email_morning_contacts.updated_at<=?)
       OR (email_morning_contacts.status='pending' AND email_morning_contacts.requested_at<=?)`,
      email,crypto.randomUUID(),now,now,consent,now-dayMs,now-3*dayMs);
    if(enabled){
      const c=await q(db,'SELECT id,cycle,status FROM email_morning_contacts WHERE email=?',email).first();
      if(c?.status==='pending'){
        const id='desk_morning_confirm_'+c.cycle+'_'+now;
        const made=await write(db,`INSERT OR IGNORE INTO email_morning_outbox(id,contact_id,cycle,kind,created_at,next_at,state)
          SELECT ?,id,cycle,'confirm',?,?,'pending' FROM email_morning_contacts c WHERE id=? AND cycle=? AND status='pending'
          AND NOT EXISTS (SELECT 1 FROM email_morning_outbox o WHERE o.contact_id=c.id AND o.kind='confirm' AND o.created_at>?)`,id,now,now,c.id,c.cycle,now-dayMs);
        if(made)await drain(env,{id,now,provider});
      }
    }
    return enabled?respond(r,'Check your inbox to confirm your 7 a.m. Pacific morning edition.',200,'check_email'):
      respond(r,'Your request was saved. No email was sent; please return to confirm once morning emails open.',200,'saved_no_email');
  }catch{return respond(r,'Signup is temporarily unavailable. Please try again later.',503);}
}
async function linkAction(request,env,action,now){
  if(!['GET','POST'].includes(request.method))return page('Open the link from your email.',405);
  const url=new URL(request.url),oneClick=action==='unsubscribe'&&request.method==='POST'&&url.searchParams.has('t');
  if(request.method==='POST'&&!oneClick&&!sameOrigin(request))return page('Open the link from your email.',403);
  const fields=request.method==='POST'?await form(request,oneClick):url.searchParams;
  if(oneClick&&(fields?.getAll('List-Unsubscribe').length!==1||fields.get('List-Unsubscribe')!=='One-Click'))return page('Open the link from your email.',400);
  const params=oneClick?url.searchParams:fields,v=params?.getAll('t').length===1?params.get('t'):null;
  try{
    const cycle=await verifyLink(env,'morning-'+action,v,now),db=env.DB;
    if(!cycle||!db)return page('This link is no longer valid.',400);
    const c=await q(db,'SELECT status FROM email_morning_contacts WHERE cycle=? AND consent_version=?',cycle,consent).first();
    if(!c)return page('This link is no longer valid.',400);
    if(request.method==='GET'){
      if(c.status==='unsubscribed')return page('You’re unsubscribed from The Desk morning edition.');
      if(action==='confirm'&&c.status==='active')return page('Your email is already confirmed.');
      const text=action==='confirm'?'Confirm one morning email with the featured episode and picks.':'Stop The Desk morning edition?';
      const label=action==='confirm'?'Confirm my email':'Unsubscribe';
      return page(text,200,`<form action="${links}/${action}" method="post"><input type="hidden" name="t" value="${v}"><button type="submit">${label}</button></form>`);
    }
    if(action==='unsubscribe'){
      await write(db,"UPDATE email_morning_contacts SET status='unsubscribed',withdrawn_at=?,updated_at=? WHERE cycle=? AND status!='unsubscribed'",now,now,cycle);
      return oneClick?new Response(null,{status:204,headers}):page('You’re unsubscribed from The Desk morning edition.');
    }
    if(c.status==='unsubscribed')return page('This link is no longer valid.',400);
    await write(db,"UPDATE email_morning_contacts SET status='active',confirmed_at=?,updated_at=? WHERE cycle=? AND status='pending' AND consent_version=?",now,now,cycle,consent);
    return page('Email confirmed. Look for the next morning edition at 7 a.m. Pacific.');
  }catch{return page('Email settings are temporarily unavailable.',503);}
}
async function enqueue(env,payload,now){
  const db=env.DB,key=crypto.randomUUID(),data=JSON.stringify(payload);
  const batch=await db.batch([
    q(db,'INSERT OR IGNORE INTO email_morning_editions(day,payload,frozen_at,publish_key) VALUES(?,?,?,?)',payload.day,data,now,key),
    q(db,`INSERT OR IGNORE INTO email_morning_outbox(id,contact_id,cycle,kind,day,created_at,next_at,state)
      SELECT 'desk_morning_'||e.day||'_'||c.id,c.id,c.cycle,'edition',e.day,e.frozen_at,e.frozen_at,'pending'
      FROM email_morning_contacts c JOIN email_morning_editions e ON e.day=? AND e.publish_key=?
      WHERE c.status='active' AND c.withdrawn_at IS NULL AND c.consent_version=? AND c.confirmed_at<=e.frozen_at
      AND NOT EXISTS (SELECT 1 FROM email_subscribers legacy JOIN email_outbox old ON old.subscriber_id=legacy.id
        WHERE legacy.email=c.email AND old.kind='episode' AND old.episode=e.day AND old.state IN ('pending','sending','accepted'))`,payload.day,key,consent),
  ]);
  if(batch.some(r=>!r.success))throw Error('edition_queue');
  return {created:!!batch[0].meta.changes,queued:batch[1].meta.changes};
}
async function drain(env,{now,id,provider}){
 const db=env.DB,clock=morningClock(now),outcomes={},wall=Date.now();
 const currentTime=()=>now+Math.max(0,Date.now()-wall);
 const jobs=id?await q(db,"SELECT id FROM email_morning_outbox WHERE id=? AND kind='confirm' AND state IN ('pending','sending') AND next_at<=?",id,now).all():
   await q(db,`SELECT id FROM email_morning_outbox WHERE state IN ('pending','sending') AND next_at<=? AND
    (kind='confirm' OR (kind='edition' AND day=?)) ORDER BY kind DESC,next_at,id LIMIT 20`,now,clock.day).all();
 if(!jobs.success)throw Error('outbox_read');
 for(const {id:job} of jobs.results){
   const lease=crypto.randomUUID();
   if(!await write(db,`UPDATE email_morning_outbox SET state='sending',lease=?,next_at=?,attempts=attempts+1
      WHERE id=? AND state IN ('pending','sending') AND next_at<=?`,lease,now+120000,job,now))continue;
   const r=await q(db,`SELECT o.*,c.email,c.cycle AS current_cycle,c.status,c.confirmed_at,c.withdrawn_at,c.consent_version,e.payload
      FROM email_morning_outbox o JOIN email_morning_contacts c ON c.id=o.contact_id
      LEFT JOIN email_morning_editions e ON e.day=o.day WHERE o.id=? AND o.lease=?`,job,lease).first();
   if(!r)continue;
   let outcome;
   if(r.consent_version!==consent||r.current_cycle!==r.cycle||r.withdrawn_at!==null||
      (r.kind==='confirm'?r.status!=='pending':r.status!=='active'||!r.confirmed_at||r.confirmed_at>r.created_at)){
     outcome={status:'canceled',code:'consent_changed'};
   }else if(currentTime()-r.created_at>=20*3600000||r.attempts>6){
     outcome={status:'failed',code:'retry_window_closed'};
   }else{
     const addr=env.DESK_EMAIL_POSTAL_ADDRESS.trim(),from='The Desk <hello@updates.watchthedesk.com>';
     let payload,edition;
     if(r.kind==='confirm')payload=renderMorningConfirmation(`${origin}${links}/confirm?t=${await token(env,'morning-confirm',r.cycle,r.created_at)}`,addr);
     else{
       try{edition=JSON.parse(r.payload);}catch{}
       if(edition?.day!==clock.day||clock.minute<EARLIEST||clock.minute>=SEND_CLOSE||!(Date.parse(edition.startsAt)>now))outcome={status:'canceled',code:'edition_send_window_closed'};
       else payload=renderMorningEdition(edition,`${origin}${links}/unsubscribe?t=${await token(env,'morning-unsubscribe',r.cycle,0)}`,addr);
     }
     if(payload){
       const gate=await q(db,"SELECT status,cycle,withdrawn_at FROM email_morning_contacts WHERE id=? AND consent_version=?",r.contact_id,consent).first();
       if(!gate||gate.status!==r.status||gate.cycle!==r.cycle||gate.withdrawn_at!==null)outcome={status:'canceled',code:'consent_changed'};
       else if(r.kind==='edition'&&(morningClock(currentTime()).day!==clock.day||morningClock(currentTime()).minute>=SEND_CLOSE||!(Date.parse(edition.startsAt)>currentTime())))outcome={status:'canceled',code:'edition_send_window_closed'};
       else try{outcome=await (provider??resendAdapter(env)).send({from,to:[r.email],...payload},'the-desk/'+r.id);}
       catch{outcome={status:'retry',code:'provider_uncertain'};}
     }
   }
   outcomes[outcome.status]=(outcomes[outcome.status]??0)+1;
   await write(db,'UPDATE email_morning_outbox SET state=?,lease=NULL,next_at=?,error=?,provider_id=? WHERE id=? AND lease=?',
    outcome.status==='retry'?'pending':outcome.status,now+Math.min(2**r.attempts*30000,15*60000),outcome.code??null,outcome.id??null,job,lease);
 }
 return outcomes;
}
export async function runMorningTick(env,{now=Date.now(),get=fetch,provider,dryRun=false,verify=loadMorningPayload}={}){
 const {day,minute}=morningClock(now);
 if(dryRun){const edition=await verify(now,get);return {state:edition?'content_ready':'content_unavailable',day,hasEpisode:!!edition,enabled:morningEnabled(env)};}
 if(!env.DB||!morningEnabled(env)||env.DESK_MORNING_EMAIL_SCHEDULE_ENABLED!=='true')return {state:'disabled',day};
 if(minute<EARLIEST||minute>=SEND_CLOSE)return {state:'outside_window',day};
 const db=env.DB;
 await write(db,"UPDATE email_morning_outbox SET state='canceled',error='edition_expired' WHERE kind='edition' AND day<? AND state IN ('pending','sending')",day);
 const existing=await q(db,'SELECT day FROM email_morning_editions WHERE day=?',day).first();
 let staged;
 if(!existing&&minute<QUEUE_CLOSE){const payload=await verify(now,get);
   if(payload?.day===day&&Date.parse(payload.startsAt)>now)staged=await enqueue(env,payload,now);
 }
 const outcomes=await drain(env,{now,provider});
 return {state:existing||staged?'edition_ready':'content_unavailable',day,...(staged??{}),outcomes};
}
export function morningEmailRoute(request,env,{now=Date.now(),get=fetch,provider,verify=loadMorningPayload}={}){
 const path=new URL(request.url).pathname;
 if(path===base+'/subscribe')return saveSignup(request,env,now,provider);
 if(path===links+'/confirm')return linkAction(request,env,'confirm',now);
 if(path===links+'/unsubscribe')return linkAction(request,env,'unsubscribe',now);
 if(path===base+'/tick')return (async()=>{
   if(request.method!=='POST')return json({state:'method_not_allowed'},405,{Allow:'POST'});
   if(!await authorized(request,env))return json({state:'forbidden'},403);
   try{return json(await runMorningTick(env,{now,get,provider,verify,dryRun:new URL(request.url).searchParams.get('dry_run')==='1'}));}
   catch{return json({state:'operation_failed'},503);}
 })();
}
