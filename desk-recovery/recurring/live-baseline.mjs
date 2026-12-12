import {MODELS} from './coordinator.mjs';
import {dayAt,parseSchedule} from '../nightly/readiness.mjs';
const ORIGIN='https://watchthedesk.com';
const SOURCE='const publishedSources = Object.freeze(';

async function document(path,get,signal){
 const response=await get(ORIGIN+path,{method:'GET',redirect:'error',cache:'no-store',signal:AbortSignal.any([AbortSignal.timeout(12000),...(signal?[signal]:[])])});
 if(!response.ok)throw Error('public_readback_unavailable');
 const reader=response.body.getReader(),pieces=[];let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>2000000){void reader.cancel().catch(()=>{});throw Error('public_document_bound');}pieces.push(value);}}
 finally{reader.releaseLock();}
 return Buffer.concat(pieces).toString('utf8');
}
export function parseLivePicksBaseline(scheduleJS,nativeFeed,{target,now=Date.now()}){
 const start=scheduleJS.indexOf(SOURCE),tail=scheduleJS.indexOf(');',start+SOURCE.length);
 if(start<0||tail<0)throw Error('official_source_map_absent');
 const sources=JSON.parse(scheduleJS.slice(start+SOURCE.length,tail));
 const canonical=parseSchedule(scheduleJS).filter(f=>Number.isFinite(Date.parse(f.startsAt))&&dayAt(f.startsAt)===target)
  .map(f=>{
   const [label,url]=sources[f.source]??[];
   if(typeof label!=='string'||!/^Official\b/.test(label)||typeof url!=='string'||!url.startsWith('https://'))throw Error('official_source_link_absent');
   return {...f,source:url};
  });
 if(!canonical.length||new Set(canonical.map(f=>f.id)).size!==canonical.length)throw Error('canonical_edition_missing_or_duplicate');
 const edition=nativeFeed?.days?.find(d=>d.day===target);if(!Array.isArray(edition?.games))throw Error('target_not_exposed');
 const index=new Map(edition.games.map(g=>[g.id,g]));
 if(index.size!==edition.games.length||index.size!==canonical.length)throw Error('native_fixture_coverage_mismatch');
 const published=[];
 for(const f of canonical){
  const row=index.get(f.id),tip=Date.parse(f.startsAt);
  if(row?.away!==f.away||row?.home!==f.home||!Array.isArray(row?.picks))throw Error('fixture_name_mismatch');
  for(const anchor of Object.keys(MODELS)){
   const slots=row.picks.filter(x=>x.anchor===anchor);if(slots.length!==1)continue;
   const p=slots[0].forecast,time=Date.parse(p?.receivedAt);
   if(!p||!Number.isFinite(time)||time>=tip||time>now||
      ![p.homeScore,p.awayScore].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=200)||p.homeScore===p.awayScore||
      p.team!==(p.awayScore>p.homeScore?f.away:f.home))continue;
   published.push({id:f.id,anchor,away:f.awayCode,home:f.homeCode,winner:p.team===f.away?f.awayCode:f.homeCode,
    awayScore:p.awayScore,homeScore:p.homeScore,receivedAt:p.receivedAt});
  }
 }
 return {canonical,published,publishedKeys:published.map(({id,anchor})=>({id,anchor}))};
}
export async function loadLivePicksBaseline({target,now=Date.now(),get=fetch,signal}){
 const path='/desk-schedule.js';
 const [a,b]=await Promise.all([document(path,get,signal),document('/desk-terminal-picks-v1.json',get,signal)]);
 if(a!==await document(path,get,signal))throw Error('schedule_changed_during_read');
 return parseLivePicksBaseline(a,JSON.parse(b),{target,now});
}

