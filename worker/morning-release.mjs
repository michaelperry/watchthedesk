import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
import offlineKey from './desk-show-verify.mjs';
import {readBoard} from './autopilot.mjs';
import {buildStory} from '../public/desk-morning-story.mjs';

const api='/api/morning-picks';
const zone='America/Los_Angeles';
const pt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
const hour=new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',hourCycle:'h23'});
const sha=buf=>createHash('sha256').update(buf).digest('hex');
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const json=(x,status=200)=>Response.json(x,{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}});
const fail=(error,status=400)=>json({error},status);
const names={'episode.mp4':'video/mp4','reel.mp4':'video/mp4','poster.jpg':'image/jpeg','reel.jpg':'image/jpeg',
 'episode.vtt':'text/vtt; charset=utf-8','reel.vtt':'text/vtt; charset=utf-8'};
const bonus={'extra.mp4':'video/mp4','extra.jpg':'image/jpeg','extra.vtt':'text/vtt; charset=utf-8'};
const types={...names,...bonus};
function secondary(board,main,now){
 const after=Math.max(premiere(main.day)+6.5*3600000,now+30*60000);
 const fixtures=board.fixtures.filter(f=>f.id!==main.fixtureId&&Date.parse(f.startsAt)>after);
 const extra=buildStory({...board,fixtures},now);
 if(!extra||!extra.segments[0].headline.includes('split'))return null;
 extra.title=extra.title.replace('Morning Picks','The Split');
 extra.segments[0].voice=extra.segments[0].voice.replace('Morning Picks','The Split');
 return extra;
}
const validDay=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
function premiere(day){
 const t=Date.parse(day+'T17:00:00Z');
 return t+(9-Number(hour.format(t)))*3600000;
}
const entry=day=>'shows/v1/index/'+(99999999-Number(day.replaceAll('-','')))+'.json';
const fileKey=(day,name,hash)=>'shows/v1/media/'+day+'/'+hash+'/'+name;
const fileLimit=name=>name.endsWith('.mp4')?20_000_000:name.endsWith('.jpg')?1_500_000:64_000;
const iso=t=>new Date(t).toISOString();
async function manifest(storage,day){return (await storage.get(entry(day)))?.json();}
const publicInfo=({files,...release})=>release;
function listInfo({segments,extra,...summary}){return summary;}
const bytes=(value)=>new TextEncoder().encode(value);
async function authorized(req,env,now,day,name,hash){
 const time=req.headers.get('x-show-time'),sig=req.headers.get('x-show-signature');
 if(!digest(hash)||!/^\d{13}$/.test(time)||Math.abs(now-Number(time))>180000||!sig)return false;
 const data=['watchthedesk-morning-v1',time,day,name,hash].join('\n');
 if(/^local:[0-9a-f]{128}$/.test(sig)){
  const key=await crypto.subtle.importKey('jwk',offlineKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  return crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,Uint8Array.from(sig.slice(6).match(/../g),n=>parseInt(n,16)),bytes(data));
 }
 const key=env.DESK_AUTOPILOT_SIGNING_KEY;
 if(!digest(sig)||typeof key!=='string'||key.length<32)return false;
 const mac=createHmac('sha256',key).update(data).digest('hex');
 return timingSafeEqual(bytes(mac),bytes(sig));
}
function looksValid(name,buf){
 const prefix=new TextDecoder().decode(buf.slice(0,16));
 if(name.endsWith('.mp4'))return buf.length>10000&&prefix.slice(4,8)==='ftyp';
 if(name.endsWith('.vtt'))return prefix.startsWith('WEBVTT')&&new TextDecoder().decode(buf).includes(' --> ');
 return buf.length>1024&&buf[0]===255&&buf[1]===216&&buf[2]===255;
}
async function upload(request,env,day,name,now,getBoard){
 const store=env.BUCKET,hash=request.headers.get('x-show-sha256');
 if(!await authorized(request,env,now,day,name,hash))return fail('unauthorized',403);
 if(day!==pt.format(now)||now<premiere(day)-3600000)return fail('outside_production_window',409);
 const size=Number(request.headers.get('content-length'));
 if(!Number.isInteger(size)||size<=0||size>fileLimit(name))return fail('size',413);
 const data=new Uint8Array(await request.arrayBuffer());
 if(data.length!==size||sha(data)!==hash)return fail('digest_mismatch');
 const existing=await manifest(store,day);
 if(existing)return json({state:'exists',day},409);
 if(name!=='manifest.json'){
  if(!looksValid(name,data))return fail('invalid_media');
  const key=fileKey(day,name,hash);
  if(!await store.head(key))await store.put(key,data,{onlyIf:{etagDoesNotMatch:'*'}});
  return json({stored:name,sha256:hash});
 }
 let input;
 try{input=JSON.parse(new TextDecoder().decode(data));}catch{return fail('invalid_json');}
 const {files,duration,reelDuration,storyHash,cutAt,extraHash,extraDuration}=input??{};
 if(!Number.isInteger(cutAt)||cutAt>now+15000||cutAt<premiere(day)-3600000||
   !Number.isFinite(duration)||duration<10||duration>210||!Number.isFinite(reelDuration)||reelDuration<5||reelDuration>90||
   Object.keys(files??{}).length!==Object.keys(extraHash?types:names).length||
   Object.keys(extraHash?types:names).some(n=>!digest(files?.[n])))return fail('invalid_manifest');
 const board=await getBoard(env.DB,day),story=buildStory(board,cutAt);
 if(!story||sha(JSON.stringify(story))!==storyHash)return fail('source_changed',409);
 const extra=extraHash?secondary(board,story,cutAt):null;
 if(extraHash&&(!extra||sha(JSON.stringify(extra))!==extraHash||!Number.isFinite(extraDuration)||extraDuration<5||extraDuration>90))return fail('invalid_extra',409);
 const available=await Promise.all(Object.keys(files).map(n=>store.head(fileKey(day,n,files[n]))));
 if(available.some(a=>!a?.size))return fail('incomplete_release',409);
 const prefix='/shows/'+day+'/';
 const release={...story,publishedAt:iso(Math.max(premiere(day),now)),duration,reelDuration,
  episode:prefix+'episode.mp4',reel:prefix+'reel.mp4',poster:prefix+'poster.jpg',reelPoster:prefix+'reel.jpg',
  captions:prefix+'episode.vtt',reelCaptions:prefix+'reel.vtt'};
 if(extra)release.extra={...extra,video:prefix+'extra.mp4',poster:prefix+'extra.jpg',captions:prefix+'extra.vtt',duration:extraDuration};
 // One create-only commit exposes the whole edition. Never mix files from racing runs.
 const created=await store.put(entry(day),JSON.stringify({...release,files}),{
  onlyIf:{etagDoesNotMatch:'*'},customMetadata:{info:JSON.stringify(listInfo(release))}});
 return created?json({day,publishedAt:release.publishedAt},201):fail('already_staged',409);
}
async function media(request,store,day,name,now){
 const release=await manifest(store,day);
 if(!release?.files[name]||now<Date.parse(release.publishedAt)&&name!=='reel.mp4')return fail('not_published',404);
 const key=fileKey(day,name,release.files[name]);
 const head=await store.head(key);
 if(!head)return fail('unavailable',503);
 const h=new Headers({'Content-Type':types[name],'Accept-Ranges':'bytes','Content-Length':String(head.size),
 'Cache-Control':'public, max-age=86400, immutable','X-Content-Type-Options':'nosniff','ETag':head.httpEtag});
 let range;
 const raw=request.headers.get('range');
 if(raw&&request.method==='GET'){
  const m=/^bytes=(\d*)-(\d*)$/.exec(raw);
  const start=m?.[1]?Number(m[1]):Math.max(0,head.size-Number(m?.[2]));
  const end=m?.[1]&&m[2]?Math.min(head.size-1,Number(m[2])):head.size-1;
  if(!m||(!m[1]&&!m[2])||start>end||!Number.isSafeInteger(start))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+head.size}});
  range={offset:start,length:end-start+1};
  h.set('Content-Range','bytes '+start+'-'+end+'/'+head.size);h.set('Content-Length',String(range.length));
 }
 const object=request.method==='HEAD'?null:await store.get(key,range?{range}:undefined);
 if(!object&&request.method!=='HEAD')return fail('unavailable',503);
 return new Response(object?.body??null,{status:range?206:200,headers:h});
}
export function morningRoute(req,env,now=Date.now(),getBoard=readBoard){
 const u=new URL(req.url),path=u.pathname;
 const match=/^\/shows\/(\d{4}-\d\d-\d\d)\/([a-z]+\.[a-z0-9]+)$/.exec(path);
 if(path!==api&&path!==api+'/upload'&&!match)return;
 return (async()=>{
  const store=env.BUCKET;
  if(!store)return fail('storage_unavailable',503);
  const day=match?.[1]??u.searchParams.get('day');
  if(day!==null&&!validDay(day))return fail('bad_day');
  if(path===api+'/upload'){
   const name=u.searchParams.get('name');
   if(req.method!=='POST'||!day||!(name==='manifest.json'||Object.hasOwn(types,name)))return fail('bad_upload');
   return upload(req,env,day,name,now,getBoard);
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return fail('method',405);
  if(match)return Object.hasOwn(types,match[2])?media(req,store,day,match[2],now):fail('missing',404);
  if(!day){
   const page=await store.list({prefix:'shows/v1/index/',include:['customMetadata'],limit:100});
   const episodes=page.objects.map(o=>JSON.parse(o.customMetadata.info)).filter(x=>Date.parse(x.publishedAt)<=now);
   return json({episodes});
  }
  const release=await manifest(store,day);
  if(u.searchParams.get('prepare')==='1'&&day===pt.format(now)){
   if(release)return json({state:now<premiere(day)?'staged':'published',...listInfo(publicInfo(release))});
   if(now<premiere(day)-3600000)return json({state:'early'});
   const board=await getBoard(env.DB,day),story=buildStory(board,now);
   return json(story?{state:'ready',cutAt:now,story,extra:secondary(board,story,now)}:{state:'waiting'});
  }
  if(!release||now<Date.parse(release.publishedAt))return fail('not_published',404);
  return json(publicInfo(release));
 })().catch(()=>fail('show_unavailable',503));
}
