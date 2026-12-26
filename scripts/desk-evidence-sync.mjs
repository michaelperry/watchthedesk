import {deflateRawSync} from 'node:zlib';
import {checkChannelEvidence} from './desk-channel-evidence.mjs';
import {discoverSportsMarkets} from '../lib/market-discovery.mjs';
import {collectPlayerResearch} from '../lib/player-research.mjs';
import {collectNflverseEvidence} from '../lib/nflverse-evidence.mjs';
import {collectVenueWeather} from '../lib/venue-weather.mjs';
import {collectNewsEvidence,summaryHeadlines} from '../lib/news-evidence.mjs';
import {collectSportsbookEvidence} from '../lib/sportsbook-evidence.mjs';
import {collectAvailabilityEvidence} from '../lib/availability-evidence.mjs';
import {sportsbookFixtureIdentityMatches} from '../lib/sportsbook-fixture-identity.mjs';
// Read-only sports evidence refresh. Never receives model keys or runs inference.
const leagues={nba:'basketball/nba',nfl:'football/nfl',nhl:'hockey/nhl'};
const supplemental=['nflverse','weather','gdelt','the-odds-api','sportsdataio'];
const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const fixtureKey=f=>f.league+':'+f.espnEventId;
const matchup=f=>JSON.stringify([Date.parse(f.date),f.status,f.teams.map(t=>[t.side,t.id,t.name]).sort()]);
export function attachSportsbookReferences(fixtures,markets,references){
 const input=Array.isArray(fixtures)?fixtures:[],byMarket=new Map(),attached=new Map(input.map(f=>[f,[]]));
 for(const market of Array.isArray(markets)?markets:[]){const id=String(market.marketId??'');if(!id)continue;if(!byMarket.has(id))byMarket.set(id,[]);byMarket.get(id).push(market);}
 for(const reference of Array.isArray(references)?references:[]){const matches=byMarket.get(String(reference?.marketId??''));if(matches?.length!==1)continue;const candidates=input.filter(f=>sportsbookFixtureIdentityMatches(reference,f,matches[0]));if(candidates.length===1)attached.get(candidates[0]).push(reference);}
 return input.map(f=>({...f,sportsbookReferences:attached.get(f)}));
}
export async function collectEvidence(get=fetch,now=Date.now()){
 const fixtures=new Map(),audit=[];
 // Advance calendar dates, not 24-hour intervals from an arbitrary local time.
 const first=Date.parse(calendar.format(now)+'T12:00:00Z');
 const days=Array.from({length:8},(_,i)=>new Date(first+i*86400000).toISOString().slice(0,10));
 const targets=Object.entries(leagues).flatMap(([league,path])=>days.map(day=>({league,path,day})));
 for(let i=0;i<targets.length;i+=6)await Promise.all(targets.slice(i,i+6).map(async ({league,path,day})=>{
  const url=`https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard?dates=${day.replaceAll('-','')}&limit=100`;
  const request={url,league,day,status:'unavailable',complete:false};
  try{
   const response=await get(url,{redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(15000)});
   request.status=response.status;
   if(!response.ok)return;
   const data=await response.json();
   if(!Array.isArray(data?.events)||data.events.length>=100||Number(data.count)>data.events.length||
      Number(data.pageCount)>1||data.next||data.day?.date&&data.day.date!==day||
      data.leagues?.length&&!data.leagues.some(l=>l?.slug===league))return;
   // Validate the complete page before adding any of it to the replacement.
   const rows=new Map(),observedAt=new Date(Date.now()).toISOString();
   for(const event of data.events){
    const start=Date.parse(event?.date);
    if(!Number.isFinite(start))return;
    if(start<=now+180000||start>now+8*86400000)continue;
    const c=event.competitions?.[0],id=String(event.id||c?.id||'');
    if(!/^\d+$/.test(id)||typeof event.name!=='string'||!Array.isArray(c?.competitors)||
       c.competitors.length!==2||!c.competitors.every(t=>typeof t?.team?.displayName==='string'&&
       t.team.displayName.length>0&&t.team.displayName.length<120&&/^\d+$/.test(t.team.id)&&
       (t.id==null||String(t.id)===String(t.team.id))&&
       ['home','away'].includes(t.homeAway))||c.competitors[0].homeAway===c.competitors[1].homeAway||
       String(c.competitors[0].team.id)===String(c.competitors[1].team.id))return;
    const href=event.links?.[0]?.href;
    const source=/^https:\/\/(?:www|site\.api)\.espn\.com\//.test(href)?href:url;
    const row={league,espnEventId:id,name:event.name,date:event.date,status:event.status?.type?.name,venue:c.venue||null,source,observedAt,
     teams:c.competitors.map(t=>({id:String(t.team.id||''),name:t.team.displayName,side:t.homeAway,records:t.records,statistics:t.statistics,
      leaders:(t.leaders||[]).slice(0,3).map(x=>({stat:x.name,leaders:(x.leaders||[]).map(y=>({name:y.athlete?.displayName,value:y.displayValue}))}))}))};
    // NFL weekly pages can repeat a game. Conflicting identities must never
    // be resolved by whichever HTTP response happens to arrive last.
    const key=fixtureKey(row),prior=fixtures.get(key);
    if(rows.has(key)||prior&&matchup(prior)!==matchup(row))return;
    rows.set(key,row);
   }
   for(const [key,row] of rows)fixtures.set(key,row);
   request.complete=true;
  }catch{ /* Preserve the previous snapshot on an unreadable page. */ }
  finally{audit.push({...request,at:new Date(Date.now()).toISOString()});}
 }));
 const failed=audit.filter(row=>!row.complete);
 const fixtureCoverage={pages:audit.length,failedPages:failed.length,affectedLeagues:[...new Set(failed.map(r=>r.league))].sort()};
 const evidence=[...fixtures.values()].filter(f=>!fixtureCoverage.affectedLeagues.includes(f.league));
 return {capturedAt:new Date(Date.now()).toISOString(),evidence,audit,fixtureCoverage};
}
export async function collectResearch(get=fetch,now=Date.now(),config={}){
 const data=await collectEvidence(get,now);
 const discovery=await discoverSportsMarkets({league:'all',kind:'All markets',hours:72},get,now);
 const props=discovery.markets.filter(m=>m.prop).map(m=>({...m.prop,league:m.league,teamNames:m.teamNames,startsAt:m.startsAt,marketId:m.marketId}));
 const headlines=[];
 const research=await collectPlayerResearch(data.evidence,props,get,now,(fixture,summary)=>{
  headlines.push(...summaryHeadlines(fixture,summary,now));
 });
 // Preserve profiles on failed source reads, not on valid small samples,
 // unmatched markets, or players with no recorded participation.
 const outages=new Set(research.failures.filter(f=>
  ['roster_unavailable','season_not_verified','game_logs_unavailable','game_log_schema_unavailable'].includes(f.code)).map(f=>f.marketId));
 const unavailableResearch=[...new Set(props.filter(p=>outages.has(p.marketId)).map(p=>p.league))].sort();
 const profiles=new Map();for(const p of research.players){const key=p.league+':'+p.playerId+':'+p.teamId,old=profiles.get(key);if(!old)profiles.set(key,p);else{old.requestedNames=[...new Set([...(old.requestedNames||[]),...(p.requestedNames||[])])];old.requestedStats=[...new Set([...old.requestedStats,...p.requestedStats])];}}
 const sourceNow=Date.now(),basePlayers=[...profiles.values()];
 const fallback=id=>({fixtures:data.evidence,players:basePlayers,byMarket:[],audit:[],status:{id,state:'unavailable',observedAt:new Date(sourceNow).toISOString(),reason:'source_unavailable'}});
 const [nflverse,weather,news,sportsbook,availability]=await Promise.all([
  collectNflverseEvidence(data.evidence,basePlayers,get,sourceNow).catch(()=>fallback('nflverse')),
  collectVenueWeather(data.evidence,get,sourceNow).catch(()=>fallback('weather')),
  collectNewsEvidence(data.evidence,basePlayers,get,sourceNow,headlines).catch(()=>fallback('gdelt')),
  collectSportsbookEvidence(data.evidence,discovery.markets,{...config,THE_ODDS_API_INCLUDE_TEAM_MARKETS:true},get,sourceNow).catch(()=>fallback('the-odds-api')),
  collectAvailabilityEvidence(data.evidence,basePlayers,config,get,sourceNow).catch(()=>fallback('sportsdataio'))
 ]);
 const playerKey=p=>p.league+':'+p.playerId+':'+p.teamId;
 const nf=new Map(nflverse.fixtures.map(f=>[fixtureKey(f),f])),wf=new Map(weather.fixtures.map(f=>[fixtureKey(f),f])),newsf=new Map(news.fixtures.map(f=>[fixtureKey(f),f]));
 const np=new Map(nflverse.players.map(p=>[playerKey(p),p])),newsp=new Map(news.players.map(p=>[playerKey(p),p]));
 const af=new Map(availability.fixtures.map(f=>[fixtureKey(f),f])),ap=new Map(availability.players.map(p=>[playerKey(p),p]));
 const references=Array.isArray(sportsbook.byMarket)?sportsbook.byMarket:[];
 const evidence=attachSportsbookReferences(data.evidence,discovery.markets,references).map(f=>({...f,...(nf.get(fixtureKey(f))?.nflverse?{nflverse:nf.get(fixtureKey(f)).nflverse}:{}),...(wf.get(fixtureKey(f))?.weather?{weather:wf.get(fixtureKey(f)).weather}:{}),...(newsf.get(fixtureKey(f))?.news?{news:newsf.get(fixtureKey(f)).news}:{})}));
 for(const f of evidence)if(af.get(fixtureKey(f))?.availabilityEvidence)f.availabilityEvidence=af.get(fixtureKey(f)).availabilityEvidence;
 const players=basePlayers.map(p=>({...p,...(np.get(playerKey(p))?.nflverse?{nflverse:np.get(playerKey(p)).nflverse,games:np.get(playerKey(p)).games,sources:[...new Set([...(p.sources||[]),...(np.get(playerKey(p)).sources||[])])]}:{}),...(newsp.get(playerKey(p))?.news?{news:newsp.get(playerKey(p)).news}:{}),...(ap.get(playerKey(p))?.availabilityEvidence?{availabilityEvidence:ap.get(playerKey(p)).availabilityEvidence}:{})}));
 const {pages,failedPages}=data.fixtureCoverage;
 const sourcesStatus=[{id:'espn',name:'Fixture and player evidence',state:failedPages===pages?'unavailable':failedPages||unavailableResearch.length?'partial':'ready',
  observedAt:data.capturedAt,pages,failedPages,fixtures:evidence.length,players:players.length},
  ...[nflverse,weather,news,sportsbook,availability].map((x,i)=>{
   const {status}=x;
   let state=status.state;
   if(state==='disabled'&&status.reason!=='operator_disabled')state=status.reason==='missing_api_key'?'missing_key':'not_configured';
   if(!state)state=status.available>0?(status.complete?'ready':'partial'):status.notApplicable===status.fixtures?'not_applicable':'unavailable';
   return {...status,id:supplemental[i],observedAt:status.observedAt||status.checkedAt||new Date(sourceNow).toISOString(),state};
  })];
 return {...data,evidence,players,sourcesStatus,unavailableResearch,audit:[...data.audit,...nflverse.audit,...weather.audit,...news.audit,...sportsbook.audit],researchCoverage:research.coverage,discoveryCoverage:discovery.coverage,researchFailures:research.failures};
}
// Only fixed IDs and recognized states can enter a workflow annotation.
// Optional context has its own warning and never changes the upload gate.
export function warnSupplementalEvidence(sources,github=false,warn=console.warn){
 const gaps=[];
 for(const id of supplemental){
  const source=sources.find(row=>row?.id===id);
  if(!source)continue;
  const reasons=['rate_limited','source_timeout','invalid_response','usage_credits_exhausted','source_not_authorized'];
  if(source.authentication==='rejected')gaps.push(id+'=authentication_rejected');
  else if(reasons.includes(source.reason))gaps.push(id+'='+source.reason);
  else if(['partial','unavailable','rate_limited','authentication_rejected','missing_key','not_configured','invalid_config','capped'].includes(source.state))gaps.push(id+'='+source.state);
 }
 if(gaps.length)warn((github?'::warning::':'WARNING ')+'Supplemental evidence gaps · '+gaps.join(', '));
}
// The Site replaces all fixtures in one record. Player research is stored
// separately per league. Never overwrite either with an incomplete slate.
export async function publishResearch(data,post,clock=Date.now){
 if(!data.evidence.length)throw Error('No current sports evidence was received. Existing feed was preserved.');
 // Shared fixtures include market references for all three leagues. A
 // failure in one series also blocks its own research. Only trust a
 // per-league result when it agrees with the aggregate discovery report.
 const discovery=data.discoveryCoverage,series=Object.keys(leagues);
 const incomplete=series.filter(league=>discovery?.byLeague?.[league]?.complete===false);
 if(discovery?.discoveryComplete!==(incomplete.length===0)||series.some(league=>{
  const row=discovery?.byLeague?.[league];
  return typeof row?.complete!=='boolean'||(row.complete&&(row.failed!==false||row.hasMore!==false));
 }))throw Error('Market discovery was incomplete. Existing player research was preserved.');
 const affected=new Set(data.fixtureCoverage.affectedLeagues);
 const report={records:0,players:0,issues:[...affected].map(league=>league+'_scoreboard_incomplete')};
 for(const league of incomplete){
  affected.add(league);
  report.issues.push(league+'_market_discovery_incomplete');
 }
 const capturedAt=new Date(clock()).toISOString();
 const fresh=rows=>rows.every(r=>{
  const age=clock()-Date.parse(r.observedAt);
  return age>=-30000&&age<=300000;
 });
 const superseded=(reply,count)=>reply?.updated===false&&reply.superseded===true&&count===0;
 // A stale league cannot hide a fresh one behind an all-or-nothing upload.
 // Keep the full endpoint for healthy runs and never send a partial slate to it.
 const present=[...new Set(data.evidence.map(e=>e.league))];
 const stale=present.filter(league=>!fresh(data.evidence.filter(e=>e.league===league)));
 if(!affected.size&&(!stale.length||stale.length===present.length)){
  if(!fresh(data.evidence))report.issues.push('evidence_expired');
  else try{
   const team=await post('evidence',{capturedAt,evidence:data.evidence,sourcesStatus:data.sourcesStatus});
   if(superseded(team,team?.records))(report.superseded??=[]).push('evidence');
   else{
    const kept=team?.supersededLeagues??[];
    if(team?.updated!==true||!Array.isArray(kept)||kept.some(l=>!present.includes(l))||new Set(kept).size!==kept.length||
       !team.records||team.records!==data.evidence.filter(e=>!kept.includes(e.league)).length)throw Error();
    report.records=team.records;
    if(kept.length)report.superseded=kept.map(l=>'evidence:'+l);
   }
  }catch{report.issues.push('evidence_upload_unconfirmed');}
 }else{
  for(const league of series){
   if(affected.has(league))continue;
   const evidence=data.evidence.filter(e=>e.league===league);
   if(!evidence.length)continue;
   if(!fresh(evidence)){report.issues.push(league+'_evidence_expired');continue;}
   try{
    const result=await post('evidence-league',{capturedAt,league,evidence,sourcesStatus:data.sourcesStatus});
    if(result?.league!==league)throw Error();
    if(superseded(result,result.records))(report.superseded??=[]).push('evidence:'+league);
    else if(result.updated===true&&result.records===evidence.length)report.records+=result.records;
    else throw Error();
   }catch{report.issues.push(league+'_evidence_upload_unconfirmed');}
  }
 }
 for(const league of ['nba','nfl']){
  if(affected.has(league))continue;
  if(data.unavailableResearch.includes(league)){report.issues.push(league+'_research_incomplete');continue;}
  const players=data.players.filter(p=>p.league===league);
  if(!players.length)continue;
  if(!fresh(players)){report.issues.push(league+'_research_expired');continue;}
  const value={players,coverage:data.researchCoverage,failures:data.researchFailures.filter(f=>f.marketId&&String(f.marketId).length<120),discoveryCoverage:data.discoveryCoverage};
  const payload=deflateRawSync(Buffer.from(JSON.stringify(value))).toString('base64');
  if(Buffer.byteLength(payload)>1300000){report.issues.push(league+'_research_too_large');continue;}
  try{
   const result=await post('research',{capturedAt,league,encoding:'deflate-base64-v1',payload});
   if(result?.league!==league)throw Error();
   if(superseded(result,result.players))(report.superseded??=[]).push(league);
   else if(result.updated===true&&result.players===players.length)report.players+=result.players;
   else throw Error();
  }catch{report.issues.push(league+'_upload_unconfirmed');}
 }
 return report;
}
if(process.argv[1]===new URL(import.meta.url).pathname){
 if(!process.env.DESK_EVIDENCE_SYNC_TOKEN)throw Error('Protected evidence connection is missing.');
 const data=await collectResearch(fetch,Date.now(),process.env);
 const post=async(path,payload)=>{const response=await fetch('https://watchthedesk.com/api/desk-scenario/'+path,{method:'POST',redirect:'manual',signal:AbortSignal.timeout(30000),headers:{Authorization:'Bearer '+process.env.DESK_EVIDENCE_SYNC_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(payload)});if(!response.ok)throw Error('Evidence '+path+' refresh returned HTTP '+response.status+'. No credentials or payload printed.');return response.json()};
 const report=await publishResearch(data,post);
 // Identify the deployed revision that actually completed the scheduled upload.
 const revision=process.env.RENDER_GIT_COMMIT||process.env.GITHUB_SHA;
 console.log(JSON.stringify({event:'evidence_sources',revision:/^[a-f0-9]{40}$/.test(revision)?revision:undefined,sources:data.sourcesStatus,
  ...report,marketsScreened:data.discoveryCoverage.marketsScreened,researchPropCounts:data.researchCoverage.failureCounts}));
 warnSupplementalEvidence(data.sourcesStatus,process.env.GITHUB_ACTIONS==='true');
 if(report.issues.length)throw Error('Sports evidence refresh incomplete. See evidence_sources for affected feeds.');
 // Check the show only after the protected evidence uploads have succeeded.
 console.log(JSON.stringify({event:'channel_price_check',...await checkChannelEvidence()}));
}
