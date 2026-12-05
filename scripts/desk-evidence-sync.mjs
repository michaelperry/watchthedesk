import {deflateRawSync} from 'node:zlib';
import {discoverSportsMarkets} from '../lib/market-discovery.mjs';
import {collectPlayerResearch} from '../lib/player-research.mjs';
// Read-only sports evidence refresh. Never receives model keys or runs inference.
const leagues={nba:'basketball/nba',nfl:'football/nfl',nhl:'hockey/nhl'};
const dateKey=ms=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms)).replaceAll('-','');
export async function collectEvidence(get=fetch,now=Date.now()){
 const evidence=[],audit=[];
 const targets=Object.entries(leagues).flatMap(([league,path])=>Array.from({length:8},(_,day)=>({league,path,day:dateKey(now+day*86400000)})));
 for(let i=0;i<targets.length;i+=6)await Promise.all(targets.slice(i,i+6).map(async ({league,path,day})=>{
  const url=`https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard?dates=${day}&limit=100`;
  try{const response=await get(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});audit.push({url,status:response.status,at:new Date().toISOString()});if(!response.ok)return;const data=await response.json();
   for(const event of (data.events||[]).slice(0,100)){const c=event.competitions?.[0];if(!c||Date.parse(event.date)<=now+180000||Date.parse(event.date)>now+8*86400000)continue;
    evidence.push({league,espnEventId:String(event.id||c.id||''),name:event.name,date:event.date,status:event.status?.type?.name,source:event.links?.[0]?.href||url,observedAt:new Date().toISOString(),teams:(c.competitors||[]).map(t=>({id:String(t.team?.id||''),name:t.team?.displayName,side:t.homeAway,records:t.records,statistics:t.statistics,leaders:(t.leaders||[]).slice(0,3).map(x=>({stat:x.name,leaders:(x.leaders||[]).map(y=>({name:y.athlete?.displayName,value:y.displayValue}))}))}))});
   }
  }catch{audit.push({url,status:'unavailable',at:new Date().toISOString()})}
 }));
 return {capturedAt:new Date().toISOString(),evidence,audit};
}
export async function collectResearch(get=fetch,now=Date.now()){
 const data=await collectEvidence(get,now);
 const discovery=await discoverSportsMarkets({league:'all',kind:'All markets',hours:72},get,now);
 const props=discovery.markets.filter(m=>m.prop).map(m=>({...m.prop,league:m.league,teamNames:m.teamNames,startsAt:m.startsAt,marketId:m.marketId}));
 const research=await collectPlayerResearch(data.evidence,props,get,now);
 const profiles=new Map();for(const p of research.players){const key=p.league+':'+p.playerId+':'+p.teamId,old=profiles.get(key);if(!old)profiles.set(key,p);else{old.requestedNames=[...new Set([...(old.requestedNames||[]),...(p.requestedNames||[])])];old.requestedStats=[...new Set([...old.requestedStats,...p.requestedStats])];}}
 return {...data,players:[...profiles.values()],researchCoverage:research.coverage,discoveryCoverage:discovery.coverage,researchFailures:research.failures};
}
if(process.argv[1]===new URL(import.meta.url).pathname){
 if(!process.env.DESK_EVIDENCE_SYNC_TOKEN)throw Error('Protected evidence connection is missing.');
 const data=await collectResearch();if(!data.evidence.length)throw Error('No current sports evidence was received. Existing feed was preserved.');if(!data.discoveryCoverage.discoveryComplete)throw Error('Market discovery was incomplete. Existing player research was preserved.');
 const post=async(path,payload)=>{const response=await fetch('https://watchthedesk.com/api/desk-scenario/'+path,{method:'POST',redirect:'manual',signal:AbortSignal.timeout(30000),headers:{Authorization:'Bearer '+process.env.DESK_EVIDENCE_SYNC_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(payload)});if(!response.ok)throw Error('Evidence '+path+' refresh returned HTTP '+response.status+'. No credentials or payload printed.');return response.json()};
 const capturedAt=new Date().toISOString(),team=await post('evidence',{capturedAt,evidence:data.evidence,audit:data.audit});
 for(const league of ['nba','nfl']){const players=data.players.filter(p=>p.league===league);if(!players.length)continue;const value={players,coverage:data.researchCoverage,failures:data.researchFailures.filter(f=>f.marketId&&String(f.marketId).length<120),discoveryCoverage:data.discoveryCoverage};const payload=deflateRawSync(Buffer.from(JSON.stringify(value))).toString('base64');if(Buffer.byteLength(payload)>1300000)throw Error('Compressed player research exceeds the protected upload bound. Existing feed was preserved.');const result=await post('research',{capturedAt,league,encoding:'deflate-base64-v1',payload});console.log(`Player research refreshed: ${league}, ${result.players} verified profiles.`)}
 console.log(`Sports evidence refreshed: ${team.records} future fixtures, ${data.players.length} player profiles; ${data.discoveryCoverage.marketsScreened} markets screened at ${capturedAt}. No model inference or wager sent.`);
}
