import {deflateRawSync} from 'node:zlib';
import {checkChannelEvidence} from './desk-channel-evidence.mjs';
import {discoverSportsMarkets} from '../lib/market-discovery.mjs';
import {collectPlayerResearch} from '../lib/player-research.mjs';
import {collectNflverseEvidence} from '../lib/nflverse-evidence.mjs';
import {collectVenueWeather} from '../lib/venue-weather.mjs';
import {collectNewsEvidence} from '../lib/news-evidence.mjs';
import {collectSportsbookEvidence} from '../lib/sportsbook-evidence.mjs';
import {collectAvailabilityEvidence} from '../lib/availability-evidence.mjs';
import {sportsbookFixtureIdentityMatches} from '../lib/sportsbook-fixture-identity.mjs';
// Read-only sports evidence refresh. Never receives model keys or runs inference.
const leagues={nba:'basketball/nba',nfl:'football/nfl',nhl:'hockey/nhl'};
const dateKey=ms=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms)).replaceAll('-','');
export function attachSportsbookReferences(fixtures,markets,references){
 const input=Array.isArray(fixtures)?fixtures:[],byMarket=new Map(),attached=new Map(input.map(f=>[f,[]]));
 for(const market of Array.isArray(markets)?markets:[]){const id=String(market.marketId??'');if(!id)continue;if(!byMarket.has(id))byMarket.set(id,[]);byMarket.get(id).push(market);}
 for(const reference of Array.isArray(references)?references:[]){const matches=byMarket.get(String(reference?.marketId??''));if(matches?.length!==1)continue;const candidates=input.filter(f=>sportsbookFixtureIdentityMatches(reference,f,matches[0]));if(candidates.length===1)attached.get(candidates[0]).push(reference);}
 return input.map(f=>({...f,sportsbookReferences:attached.get(f)}));
}
export async function collectEvidence(get=fetch,now=Date.now()){
 const evidence=[],audit=[];
 const targets=Object.entries(leagues).flatMap(([league,path])=>Array.from({length:8},(_,day)=>({league,path,day:dateKey(now+day*86400000)})));
 for(let i=0;i<targets.length;i+=6)await Promise.all(targets.slice(i,i+6).map(async ({league,path,day})=>{
  const url=`https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard?dates=${day}&limit=100`;
  try{const response=await get(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});audit.push({url,status:response.status,at:new Date().toISOString()});if(!response.ok)return;const data=await response.json();
   for(const event of (data.events||[]).slice(0,100)){const c=event.competitions?.[0];if(!c||Date.parse(event.date)<=now+180000||Date.parse(event.date)>now+8*86400000)continue;
    evidence.push({league,espnEventId:String(event.id||c.id||''),name:event.name,date:event.date,status:event.status?.type?.name,venue:c.venue||null,source:event.links?.[0]?.href||url,observedAt:new Date().toISOString(),teams:(c.competitors||[]).map(t=>({id:String(t.team?.id||''),name:t.team?.displayName,side:t.homeAway,records:t.records,statistics:t.statistics,leaders:(t.leaders||[]).slice(0,3).map(x=>({stat:x.name,leaders:(x.leaders||[]).map(y=>({name:y.athlete?.displayName,value:y.displayValue}))}))}))});
   }
  }catch{audit.push({url,status:'unavailable',at:new Date().toISOString()})}
 }));
 return {capturedAt:new Date().toISOString(),evidence,audit};
}
export async function collectResearch(get=fetch,now=Date.now(),config={}){
 const data=await collectEvidence(get,now);
 const discovery=await discoverSportsMarkets({league:'all',kind:'All markets',hours:72},get,now);
 const props=discovery.markets.filter(m=>m.prop).map(m=>({...m.prop,league:m.league,teamNames:m.teamNames,startsAt:m.startsAt,marketId:m.marketId}));
 const research=await collectPlayerResearch(data.evidence,props,get,now);
 const profiles=new Map();for(const p of research.players){const key=p.league+':'+p.playerId+':'+p.teamId,old=profiles.get(key);if(!old)profiles.set(key,p);else{old.requestedNames=[...new Set([...(old.requestedNames||[]),...(p.requestedNames||[])])];old.requestedStats=[...new Set([...old.requestedStats,...p.requestedStats])];}}
 const sourceNow=Date.now(),basePlayers=[...profiles.values()];
 const fallback=id=>({fixtures:data.evidence,players:basePlayers,byMarket:[],audit:[],status:{id,state:'unavailable',observedAt:new Date(sourceNow).toISOString(),reason:'source_unavailable'}});
 const [nflverse,weather,news,sportsbook,availability]=await Promise.all([
  collectNflverseEvidence(data.evidence,basePlayers,get,sourceNow).catch(()=>fallback('nflverse')),
  collectVenueWeather(data.evidence,get,sourceNow).catch(()=>fallback('weather')),
  collectNewsEvidence(data.evidence,basePlayers,get,sourceNow).catch(()=>fallback('gdelt')),
  collectSportsbookEvidence(data.evidence,discovery.markets,{...config,THE_ODDS_API_INCLUDE_TEAM_MARKETS:true},get,sourceNow).catch(()=>fallback('the-odds-api')),
  collectAvailabilityEvidence(data.evidence,basePlayers,config,get,sourceNow).catch(()=>fallback('sportsdataio'))
 ]);
 const fixtureKey=f=>f.league+':'+f.espnEventId,playerKey=p=>p.league+':'+p.playerId+':'+p.teamId;
 const nf=new Map(nflverse.fixtures.map(f=>[fixtureKey(f),f])),wf=new Map(weather.fixtures.map(f=>[fixtureKey(f),f])),newsf=new Map(news.fixtures.map(f=>[fixtureKey(f),f]));
 const np=new Map(nflverse.players.map(p=>[playerKey(p),p])),newsp=new Map(news.players.map(p=>[playerKey(p),p]));
 const af=new Map(availability.fixtures.map(f=>[fixtureKey(f),f])),ap=new Map(availability.players.map(p=>[playerKey(p),p]));
 const references=Array.isArray(sportsbook.byMarket)?sportsbook.byMarket:[];
 const evidence=attachSportsbookReferences(data.evidence,discovery.markets,references).map(f=>({...f,...(nf.get(fixtureKey(f))?.nflverse?{nflverse:nf.get(fixtureKey(f)).nflverse}:{}),...(wf.get(fixtureKey(f))?.weather?{weather:wf.get(fixtureKey(f)).weather}:{}),...(newsf.get(fixtureKey(f))?.news?{news:newsf.get(fixtureKey(f)).news}:{})}));
 for(const f of evidence)if(af.get(fixtureKey(f))?.availabilityEvidence)f.availabilityEvidence=af.get(fixtureKey(f)).availabilityEvidence;
 const players=basePlayers.map(p=>({...p,...(np.get(playerKey(p))?.nflverse?{nflverse:np.get(playerKey(p)).nflverse,games:np.get(playerKey(p)).games,sources:[...new Set([...(p.sources||[]),...(np.get(playerKey(p)).sources||[])])]}:{}),...(newsp.get(playerKey(p))?.news?{news:newsp.get(playerKey(p)).news}:{}),...(ap.get(playerKey(p))?.availabilityEvidence?{availabilityEvidence:ap.get(playerKey(p)).availabilityEvidence}:{})}));
 const sourcesStatus=[{id:'espn',name:'Fixture and player evidence',state:'ready',observedAt:new Date(sourceNow).toISOString(),fixtures:evidence.length,players:players.length},...[nflverse,weather,news,sportsbook,availability].map((x,i)=>({...x.status,id:['nflverse','weather','gdelt','the-odds-api','sportsdataio'][i],observedAt:x.status.observedAt||x.status.checkedAt||new Date(sourceNow).toISOString(),state:(x.status.state==='disabled'?(x.status.reason==='missing_api_key'?'missing_key':'not_configured'):x.status.state)||(x.status.available>0?(x.status.complete?'ready':'partial'):x.status.notApplicable===x.status.fixtures?'not_applicable':'unavailable')}))];
 return {...data,evidence,players,sourcesStatus,audit:[...data.audit,...nflverse.audit,...weather.audit,...news.audit,...sportsbook.audit],researchCoverage:research.coverage,discoveryCoverage:discovery.coverage,researchFailures:research.failures};
}
if(process.argv[1]===new URL(import.meta.url).pathname){
 if(!process.env.DESK_EVIDENCE_SYNC_TOKEN)throw Error('Protected evidence connection is missing.');
 const data=await collectResearch(fetch,Date.now(),process.env);if(!data.evidence.length)throw Error('No current sports evidence was received. Existing feed was preserved.');if(!data.discoveryCoverage.discoveryComplete)throw Error('Market discovery was incomplete. Existing player research was preserved.');
 const post=async(path,payload)=>{const response=await fetch('https://watchthedesk.com/api/desk-scenario/'+path,{method:'POST',redirect:'manual',signal:AbortSignal.timeout(30000),headers:{Authorization:'Bearer '+process.env.DESK_EVIDENCE_SYNC_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(payload)});if(!response.ok)throw Error('Evidence '+path+' refresh returned HTTP '+response.status+'. No credentials or payload printed.');return response.json()};
 const capturedAt=new Date().toISOString(),team=await post('evidence',{capturedAt,evidence:data.evidence,sourcesStatus:data.sourcesStatus});
 for(const league of ['nba','nfl']){const players=data.players.filter(p=>p.league===league);if(!players.length)continue;const value={players,coverage:data.researchCoverage,failures:data.researchFailures.filter(f=>f.marketId&&String(f.marketId).length<120),discoveryCoverage:data.discoveryCoverage};const payload=deflateRawSync(Buffer.from(JSON.stringify(value))).toString('base64');if(Buffer.byteLength(payload)>1300000)throw Error('Compressed player research exceeds the protected upload bound. Existing feed was preserved.');const result=await post('research',{capturedAt,league,encoding:'deflate-base64-v1',payload});console.log(`Player research refreshed: ${league}, ${result.players} verified profiles.`)}
 console.log(`Sports evidence refreshed: ${team.records} future fixtures, ${data.players.length} player profiles; ${data.discoveryCoverage.marketsScreened} markets screened at ${capturedAt}. No model inference or wager sent.`);
 // Identify the deployed revision that actually completed the scheduled upload.
 const revision=process.env.RENDER_GIT_COMMIT||process.env.GITHUB_SHA;
 console.log(JSON.stringify({event:'evidence_sources',revision:/^[a-f0-9]{40}$/.test(revision)?revision:undefined,sources:data.sourcesStatus}));
 // Check the show only after the protected evidence uploads have succeeded.
 console.log(JSON.stringify({event:'channel_price_check',...await checkChannelEvidence()}));
}
