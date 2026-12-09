import {pathToFileURL} from 'node:url';

const SITE='https://watchthedesk.com';
const anchors=['dot','grok','muse','claude','neon'];
const models={dot:'gpt-6.2-sol',grok:'grok-4.7',muse:'muse-wonder-1.0',claude:'claude-fable-5-2',neon:'gemini-4-neon'};
const zone='America/Los_Angeles',HOUR=3600000;
const pacific=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,dateStyle:'short'});
const dayAt=now=>pacific.format(new Date(now));
const nextDay=day=>new Date(Date.parse(day+'T12:00:00Z')+24*HOUR).toISOString().slice(0,10);
const localPath=(p,ending)=>{
 if(typeof p!=='string'||!p.startsWith('/')||p.startsWith('//'))return false;
 try{const u=new URL(p,SITE);return u.origin===SITE&&!u.search&&!u.hash&&(!ending||u.pathname.endsWith(ending));}catch{return false;}
};

async function read(get,path,{method='GET'}={}){
 try{
  const r=await get(SITE+path,{method,redirect:'error',signal:AbortSignal.timeout(12000),headers:{'Cache-Control':'no-cache'}});
  if(!r.ok)return {available:false,status:r.status};
  if(method==='HEAD')return {available:true,type:r.headers.get('content-type')||''};
  return {available:true,value:await r.json()};
 }catch{return {available:false};}
}
export function pickCoverage(day,board,fixturesById,now){
 const games=board?.days?.find?.(x=>x?.day===day)?.games;
 if(!Array.isArray(games)||!games.length||!fixturesById)return {day,state:'unverified',games:null,expected:null,filed:null};
 const byAnchor=Object.fromEntries(anchors.map(a=>[a,0]));
 let filed=0,allFive=0,unknownCutoff=0,duplicates=0;
 const seen=new Set();
 for(const g of games){
  if(typeof g?.id!=='string'||seen.has(g.id))return {day,state:'unverified',games:null,expected:null,filed:null};
  seen.add(g.id);
  const start=fixturesById.get(g.id),counts=new Map();
  if(!Number.isFinite(start)||dayAt(start)!==day){unknownCutoff++;continue;}
  for(const p of Array.isArray(g.picks)?g.picks:[]){
   if(!anchors.includes(p?.anchor))continue;
   counts.set(p.anchor,(counts.get(p.anchor)??0)+1);
  }
  const gValid=new Set();
  for(const p of Array.isArray(g.picks)?g.picks:[]){
   const f=p?.forecast,t=Date.parse(f?.receivedAt);
   if(counts.get(p?.anchor)!==1||!Number.isFinite(t)||t>=start||t>now||!Number.isInteger(f?.awayScore)||!Number.isInteger(f?.homeScore)||f.awayScore===f.homeScore||typeof f?.team!=='string'||!f.team.trim())continue;
   gValid.add(p.anchor);
  }
  duplicates+=[...counts.values()].filter(n=>n>1).length;
  filed+=gValid.size;for(const a of gValid)byAnchor[a]++;
  if(gValid.size===anchors.length)allFive++;
 }
 const expected=games.length*anchors.length;
 return {day,state:unknownCutoff||duplicates?'unverified':filed===expected?'complete':'incomplete',games:games.length,expected,filed,allFive,byAnchor,unknownCutoff,duplicates};
}
function scheduleIndex(raw){
 // The production client file publishes one simple JSON row per line. Parse
 // that exact array as data, never execute Site JavaScript in the monitor.
 const m=/const publishedFixtures = Object\.freeze\((\[[\s\S]*?\n\])\);/.exec(raw||'');
 if(!m)return null;
 try{const s=JSON.parse(m[1].replace(/,\s*\]$/,']'));const entries=new Map();for(const f of s){if(!f?.id||entries.has(f.id)||!Number.isFinite(Date.parse(f.startsAt)))return null;entries.set(f.id,Date.parse(f.startsAt));}return entries;}catch{return null;}
}
function simulatorStatus(readback,today,now){
 if(!readback.available)return {state:'unverified'};
 const r=readback.value,e=r?.edition;
 if(r?.state==='unavailable'&&r.today===today&&!e)return {state:'unavailable'};
 const captured=Date.parse(e?.capturedAt),close=Date.parse(e?.windowEndsAt);
 const complete=r?.state==='published'&&r.today===today&&e?.date===today&&e?.scopeVersion==='desk-lean-daily-v1'&&e.kind==='daily'&&e.bankroll===250&&
  Number.isFinite(captured)&&captured<=now&&dayAt(captured)===today&&close===captured+72*HOUR&&Array.isArray(e.anchors)&&e.anchors.length===5&&
  anchors.every(a=>e.anchors.some(x=>x.id===a&&x.model===models[a]&&Array.isArray(x.plays)&&x.plays.length<=8&&
     (x.decision==='pass'?x.plays.length===0&&x.cash===250&&!!x.watchlistCandidate:x.decision==='allocate'&&x.plays.length>0)));
 return {state:complete?'published':'unverified',...(complete?{anchors:5,editionId:e.id,capturedAt:e.capturedAt}:{})};
}
function quoteStatus(response,todayBoard,now){
 if(!response.available||!response.value?.quotes||!todayBoard)return {state:'unverified'};
 const ids=new Set(todayBoard.games.map(g=>g.id));
 let matched=0,fresh=0;
 for(const [id,q] of Object.entries(response.value.quotes)){
  const ms=Date.parse(q?.observedAt);
  if(ids.has(id)&&typeof q?.team==='string'&&Number.isFinite(q.cents)&&q.cents>0&&q.cents<100&&Number.isFinite(ms)&&ms<=now){
   matched++;if(now-ms<=5*60000)fresh++;
  }
 }
 return {state:'readback',matched,freshWithinFiveMinutes:fresh,scope:'pregame response only; not proof of in-play transport'};
}
export async function deskDailyHealth({get=fetch,now=Date.now()}={}){
 if(!Number.isSafeInteger(now))throw Error('Invalid clock');
 const today=dayAt(now),tomorrow=nextDay(today);
 const [p,e,s,q,fixtures]=await Promise.all([
  read(get,'/desk-terminal-picks-v1.json'),read(get,'/desk-terminal-editions-v1.json'),
  read(get,'/api/desk-daily/v1/latest'),read(get,'/api/desk-market-quotes'),
  (async()=>{try{const r=await get(SITE+'/desk-schedule.js',{redirect:'error',signal:AbortSignal.timeout(12000)});return r.ok?scheduleIndex(await r.text()):null;}catch{return null;}})()
 ]);
 const pick=[today,tomorrow].map(d=>pickCoverage(d,p.value,fixtures,now));
 const ep=e.available&&Array.isArray(e.value?.episodes)?e.value.episodes.find(x=>x?.day===today):null;
 let show={state:e.available?'not_listed':'unverified'};
 if(ep){
  if(!localPath(ep.page)||!localPath(ep.mp4,'.mp4'))show={state:'unverified'};
  else{
   const [page,media]=await Promise.all([read(get,ep.page,{method:'HEAD'}),read(get,ep.mp4,{method:'HEAD'})]);
   show={state:page.available&&media.available&&/^video\/mp4\b/.test(media.type)?'assets_reachable':'unverified',page:ep.page};
  }
 }
 return {checkedAt:new Date(now).toISOString(),today,tomorrow,picks:pick,simulator:simulatorStatus(s,today,now),show,
  markets:quoteStatus(q,p.value?.days?.find?.(x=>x?.day===today),now),newsletter:{state:'unverified',reason:'Requires private consent, queue and delivery receipts.'},growth:{state:'unverified',reason:'Use privacy-safe, consented aggregate counts; never substitute zero.'}};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(await deskDailyHealth(),null,2));
