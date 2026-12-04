#!/usr/bin/env node
// Read-only release/refresh planner. Accept independently verified records, not raw model claims.
// No network, paid calls, key access, odds, writes or publishing.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const providers=['dot','grok','muse','claude','neon'];
const pt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const time=s=>typeof s==='string'&&s.endsWith('Z')?Date.parse(s):NaN;
const key=x=>x.fixtureId+'/'+x.provider;
const evidenceTypes=new Set(['injury','lineup','starting-pitcher','starting-goalie','weather','venue','schedule']);
const equal=(a,b)=>['fixtureId','provider','model','receiptId','receivedAt','winner','awayScore','homeScore'].every(k=>a[k]===b[k]);
export function twoDayGate({now, completeDates=[], fixtures=[], verified=[], published=[], news=[], providerState={}, models={}}={}) {
  const t=time(now);if(!Number.isFinite(t))throw Error('expected UTC observation timestamp');
  const day=pt.format(t), tomorrow=new Date(Date.parse(day+'T12:00:00Z')+86400000).toISOString().slice(0,10);
  const dateKeys=[day,tomorrow];
  const schedule=new Map(), holds=[];
  for(const f of fixtures) {
    const start=time(f.startsAt), cut=Math.min(start,time(f.cutoffAt??f.startsAt));
    if(!Number.isFinite(start)||!Number.isFinite(cut)||!f.id||(f.hold!==true&&(!f.away||!f.home||f.away===f.home)))throw Error('invalid fixture');
    if(!dateKeys.includes(pt.format(start)))continue;
    if(schedule.has(f.id))throw Error('duplicate fixture ID');
    const row={...f,day:pt.format(start),cut};
    schedule.set(f.id,row);
    if(f.hold===true)holds.push(f.id);
  }
  const data=new Map(), live=new Map(), duplicate=new Set(), release=[], refresh=[], gaps=[], postStartNews=[], invalidLive=[];
  const valid=p=>{
    const f=schedule.get(p.fixtureId), at=time(p.receivedAt);
    return f&&!f.hold&&providers.includes(p.provider)&&typeof models[p.provider]==='string'&&models[p.provider]&&p.model===models[p.provider]&&typeof p.receiptId==='string'&&p.receiptId&&Number.isFinite(at)&&at<=t&&at<f.cut&&[p.awayScore,p.homeScore].every(v=>Number.isSafeInteger(v)&&v>=0&&v<=200)&&p.awayScore!==p.homeScore&&p.winner===(p.awayScore>p.homeScore?f.away:f.home);
  };
  for(const p of verified) {
    if(p.verified!==true||!valid(p))continue;
    const k=key(p), items=data.get(k)??[];
    if(items.some(x=>x.receiptId===p.receiptId&&!equal(x,p))) {duplicate.add(k);continue;}
    if(!items.some(x=>equal(x,p)))items.push(p);
    data.set(k,items);
  }
  for(const p of published) {
    if(!schedule.has(p.fixtureId))continue;
    const k=key(p), available=time(p.availableAt);
    if(!valid(p)||!Number.isFinite(available)||available<time(p.receivedAt)||available>t||available>=schedule.get(p.fixtureId).cut||live.has(k)) {
      invalidLive.push(k);duplicate.add(k);continue;
    }
    live.set(k,p);
  }
  // Only humans or verified upstream rules can flag a material, official change.
  // Polling by itself does not create a change, and timestamp alone never authorizes a replacement.
  const changes=new Map();
  for(const n of news) {
    const f=schedule.get(n.fixtureId), at=time(n.observedAt);
    if(!f||f.hold||n.verified!==true||n.material!==true||!evidenceTypes.has(n.type)||!n.id||!n.source||!Number.isFinite(at)||at>t)continue;
    if(t>=f.cut){postStartNews.push(n.id);continue;}
    const old=changes.get(f.id);if(!old||time(old.observedAt)<at)changes.set(f.id,n);
  }
  const days=Object.fromEntries(dateKeys.map(d=>[d,{scheduleVerified:completeDates.includes(d),fixtures:0,holds:0,expected:0,published:0,needsRecheck:0,providers:Object.fromEntries(providers.map(p=>[p,{expected:0,published:0}]))}]));
  for(const f of schedule.values()) {
    const summary=days[f.day];summary.fixtures++;
    if(f.hold){summary.holds++;continue;}
    const news=changes.get(f.id);
    for(const provider of providers) {
      summary.expected++;summary.providers[provider].expected++;
      const k=key({fixtureId:f.id,provider}), p=live.get(k), candidates=(data.get(k)??[]).sort((a,b)=>time(a.receivedAt)-time(b.receivedAt));
      const base={date:f.day,fixtureId:f.id,provider,cutoff:new Date(f.cut).toISOString()};
      if(duplicate.has(k)){gaps.push({...base,reason:'conflicting-records'});continue;}
      if(p){
        summary.published++;summary.providers[provider].published++;
        if(news&&time(news.observedAt)>time(p.receivedAt)){
          summary.needsRecheck++;
          const replacement=candidates.find(x=>x.supersedes===p.receiptId&&x.materialEventId===news.id&&time(x.receivedAt)>=time(news.observedAt));
          if(replacement)release.push({...base,kind:'revision',receiptId:replacement.receiptId,preserveOriginal:p.receiptId,eventId:news.id});
          else refresh.push({...base,kind:'review',preserveOriginal:p.receiptId,eventId:news.id,reason:providerState[provider]==='ready'?'verified-news':'provider-not-ready'});
        }
        continue;
      }
      const original=candidates.find(x=>!x.supersedes&&(!news||time(x.receivedAt)>=time(news.observedAt)));
      const action=t>=f.cut?'closed':original?'ready-to-publish':providerState[provider]==='credential-missing'?'credential-missing':!f.evidenceReady?'evidence-missing':providerState[provider]!=='ready'?'provider-not-ready':news?'verified-news':'missing-ballot';
      gaps.push({...base,reason:action});
      if(action==='ready-to-publish')release.push({...base,kind:'original',receiptId:original.receiptId});
    }
  }
  for(const v of Object.values(days))v.complete=v.scheduleVerified&&v.expected===v.published&&v.needsRecheck===0;
  return {today:day,tomorrow,days,holds,invalidLive,gaps,refresh,release,postStartNews,complete:Object.values(days).every(x=>x.complete)&&invalidLive.length===0};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const a=twoDayGate(JSON.parse(readFileSync(process.argv[2],'utf8')));
 console.log(JSON.stringify(a,null,2));
 if(!a.complete)process.exitCode=2;
}
