// Public-source player evidence. No projections, probabilities, credentials or orders.
const SPORTS={nba:'basketball/nba',nfl:'football/nfl'};
const NBA_KEYS=['points','rebounds','assists','threes','steals','blocks','minutes','field_goal_attempts','three_point_attempts','free_throw_attempts'];
const NFL_KEYS=['passing_yards','rushing_yards','receiving_yards','receptions','passing_touchdowns','rushing_touchdowns','receiving_touchdowns','anytime_touchdowns','two_plus_touchdowns','longest_reception','passing_attempts','rushing_attempts','targets','completions'];
const num=value=>typeof value==='number'&&Number.isFinite(value)?value:typeof value==='string'&&/^-?\d+(?:\.\d+)?$/.test(value.trim())?Number(value):null;
const clean=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function normalizePlayerName(value){return clean(value).replace(/\b(?:jr|sr|ii|iii|iv|v)\.?\s*$/,'').replace(/[.'’\-]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
const normTeam=value=>clean(value).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const teamMatches=(full,short)=>{const a=normTeam(full),b=normTeam(short);return !!a&&!!b&&(a===b||a.endsWith(' '+b)||b.endsWith(' '+a))};
function samePlayer(query,name){const a=normalizePlayerName(query),b=normalizePlayerName(name);if(a===b)return true;const aa=a.split(' '),bb=b.split(' ');return aa.length>=2&&aa[0].length===1&&bb.length===aa.length&&aa.slice(1).join(' ')===bb.slice(1).join(' ')&&bb[0].startsWith(aa[0]);}
function fixtureMatches(f,p){if(f.league!==p.league||!Array.isArray(f.teams)||f.teams.length!==2||!Array.isArray(p.teamNames)||p.teamNames.length!==2||!Number.isFinite(Date.parse(f.date))||!Number.isFinite(Date.parse(p.startsAt))||Math.abs(Date.parse(f.date)-Date.parse(p.startsAt))>30*60000)return false;return (teamMatches(f.teams[0].name,p.teamNames[0])&&teamMatches(f.teams[1].name,p.teamNames[1]))||(teamMatches(f.teams[0].name,p.teamNames[1])&&teamMatches(f.teams[1].name,p.teamNames[0]));}
function rosterPlayers(data){
 if(!Array.isArray(data?.athletes))return null;
 const players=[];
 for(const group of data.athletes){
  if(!group||typeof group!=='object'||Array.isArray(group))return null;
  const entries='items' in group?group.items:[group];
  if(!Array.isArray(entries))return null;
  for(const player of entries){
   if(!player||!['string','number'].includes(typeof player.id)||!/^\d+$/.test(player.id)||
      ![player.displayName,player.fullName].some(n=>typeof n==='string'&&n.trim()))return null;
   players.push(player);
  }
 }
 return players;
}
function mappedStats(league,names,values){
 const raw=Object.fromEntries(names.map((n,i)=>[n,values?.[i]])),out=Object.fromEntries((league==='nba'?NBA_KEYS:NFL_KEYS).map(k=>[k,null]));
 const map=league==='nba'?{points:'points',totalRebounds:'rebounds',assists:'assists',steals:'steals',blocks:'blocks',minutes:'minutes',threePointFieldGoalsMade:'threes',fieldGoalsAttempted:'field_goal_attempts',threePointFieldGoalsAttempted:'three_point_attempts',freeThrowsAttempted:'free_throw_attempts'}:{passingYards:'passing_yards',rushingYards:'rushing_yards',receivingYards:'receiving_yards',receptions:'receptions',passingTouchdowns:'passing_touchdowns',rushingTouchdowns:'rushing_touchdowns',receivingTouchdowns:'receiving_touchdowns',longReception:'longest_reception',passingAttempts:'passing_attempts',rushingAttempts:'rushing_attempts',receivingTargets:'targets',completions:'completions'};
 for(const [name,key]of Object.entries(map))out[key]=num(raw[name]);
 if(league==='nba'){
  for(const [name,made,attempts]of [['fieldGoalsMade-fieldGoalsAttempted',null,'field_goal_attempts'],['threePointFieldGoalsMade-threePointFieldGoalsAttempted','threes','three_point_attempts'],['freeThrowsMade-freeThrowsAttempted',null,'free_throw_attempts']]){const m=String(raw[name]??'').match(/^(\d+)-(\d+)$/);if(m){if(made)out[made]=Number(m[1]);out[attempts]=Number(m[2]);}}
  const min=String(raw.minutes??'').match(/^(\d+):(\d{2})$/);if(min&&Number(min[2])<60)out.minutes=Number(min[1])+Number(min[2])/60;
 }else if(out.rushing_touchdowns!==null&&out.receiving_touchdowns!==null){out.anytime_touchdowns=out.rushing_touchdowns+out.receiving_touchdowns;out.two_plus_touchdowns=out.anytime_touchdowns;}
 return out;
}
// ESPN sometimes returns only the selected league and season for an NFL
// athlete. This supplies no statistics and says nothing about participation.
function nflFiltersOnly(data,season){
 if(!data||Object.keys(data).length!==1||!Array.isArray(data.filters)||data.filters.length!==2)return false;
 const selected=(name,value)=>data.filters.some(f=>f?.name===name&&f.value===value&&
  Array.isArray(f.options)&&f.options.some(option=>option?.value===value));
 return selected('league','nfl')&&selected('season',String(season));
}
export function parseGameLog(data,league,now=Date.now(),fixtureAt=Infinity){
 const seen=new Set(),games=[];let excludedDnp=0,excludedMissing=0,excludedFuture=0;
 const invalid=()=>({games:[],excludedDnp,excludedMissing,excludedFuture,schemaUnavailable:true});
 if(!Array.isArray(data?.names)||!data.events||typeof data.events!=='object'||Array.isArray(data.events)||
    !Array.isArray(data.seasonTypes)||data.seasonTypes.some(s=>!s||!Array.isArray(s.categories)))return invalid();
 const regular=data.seasonTypes.filter(t=>/regular season/i.test(t.displayName||'')),seasons=regular.length?regular:data.seasonTypes.filter(t=>!/preseason/i.test(t.displayName||''));
 for(const season of seasons)for(const category of season.categories){
  if(!category||typeof category.type!=='string')return invalid();
  if(category.type!=='event')continue;
  if(!Array.isArray(category.events))return invalid();
  for(const row of category.events){
  if(!row||!['string','number'].includes(typeof row.eventId))return invalid();
  const id=String(row.eventId),e=data.events[id];
  if(!id||!Object.hasOwn(data.events,id)||typeof e?.gameDate!=='string')return invalid();
  const at=Date.parse(e.gameDate);if(!Number.isFinite(at))return invalid();
  if(seen.has(id))continue;seen.add(id);
  if(at>=now||at>=fixtureAt){excludedFuture++;continue;}
  if(row.didNotPlay===true||e.didNotPlay===true||/did not play|inactive|dnp/i.test(String(row.reason||row.status||e.status||''))){excludedDnp++;continue;}
  if(!Array.isArray(row.stats))return invalid();
  const stats=mappedStats(league,data.names,row.stats);
  if(league==='nba'&&!(stats.minutes>0)){excludedDnp++;continue;}
  if(!Object.values(stats).some(Number.isFinite)){excludedMissing++;continue;}
  games.push({eventId:id,date:new Date(at).toISOString(),opponent:e.opponent?.displayName||e.opponent?.abbreviation||String(e.opponent?.id||''),opponentId:String(e.opponent?.id||''),teamId:String(e.team?.id||''),homeAway:e.atVs==='@'?'away':e.atVs==='vs'?'home':null,stats});
 }}
 games.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));return {games:league==='nba'?games.slice(0,20):games,excludedDnp,excludedMissing,excludedFuture};
}
function limiter(size){let running=0;const queue=[];const next=()=>{while(running<size&&queue.length){running++;const {task,resolve,reject}=queue.shift();Promise.resolve().then(task).then(resolve,reject).finally(()=>{running--;next()})}};return task=>new Promise((resolve,reject)=>{queue.push({task,resolve,reject});next()});}
function injuryFor(summary,rosterEntry,athleteId){
 const listed=(summary?.injuries||[]).flatMap(t=>t.injuries||[]).filter(x=>String(x.athlete?.id)===String(athleteId));
 const roster=(rosterEntry?.injuries||[]).filter(x=>x&&typeof x==='object');
 const item=[...listed,...roster].sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0))[0];
 if(!item)return {injury:null,availability:Array.isArray(summary?.injuries)?'not_listed':'unknown'};
 const status=String(item.status||item.type?.description||item.type?.name||'Unknown');
 const availability=/\b(out|injured reserve|suspended|inactive|not with team)\b/i.test(status)?'out':/questionable|doubtful|day.to.day|probable/i.test(status)?'day_to_day':'unknown';
 return {injury:{status,date:item.date||null,details:item.details?{type:item.details.type||null,location:item.details.location||null,detail:item.details.detail||null,returnDate:item.details.returnDate||null}:null},availability};
}
export async function collectPlayerResearch(fixtures,requestedProps,get=fetch,now=Date.now(),onSummary){
 const seenSummaries=new Set();
 const audit=[],failures=[],failureCounts={},players=[],cache=new Map(),run=limiter(8),observedAt=new Date(now).toISOString();let failureCount=0;
 const fail=(code,prop,extra={})=>{failureCount++;failureCounts[code]=(failureCounts[code]||0)+1;failures.push({code,marketId:prop?.marketId||null,playerName:prop?.playerName||null,...extra});};
 const json=url=>{if(cache.has(url))return cache.get(url);const promise=run(async()=>{try{const r=await get(url,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{Accept:'application/json','User-Agent':'The-Desk-Player-Evidence/1.0'}});audit.push({url,status:r.status,at:observedAt});if(!r.ok)return null;return await r.json();}catch(e){audit.push({url,status:e?.name==='TimeoutError'?'timeout':'unavailable',at:observedAt});return null;}});cache.set(url,promise);return promise;};
 const props=Array.isArray(requestedProps)?requestedProps:[],usableFixtures=(Array.isArray(fixtures)?fixtures:[]).filter(f=>SPORTS[f.league]&&Date.parse(f.date)>now&&/^\d+$/.test(String(f.espnEventId||'')));
 const groups=new Map();
 for(const prop of props){if(!SPORTS[prop.league]||typeof prop.playerName!=='string'||!prop.playerName.trim()){fail('unsupported_player_request',prop);continue;}const matches=usableFixtures.filter(f=>fixtureMatches(f,prop));if(matches.length!==1){fail(matches.length?'ambiguous_fixture':'fixture_not_matched',prop);continue;}const fixture=matches[0],key=fixture.league+':'+fixture.espnEventId;if(!groups.has(key))groups.set(key,{fixture,props:[]});groups.get(key).props.push(prop);}
 const resolved=[];
 await Promise.all([...groups.values()].map(async group=>{
  const {fixture}=group,path=SPORTS[fixture.league],rosters=await Promise.all(fixture.teams.map(async team=>{
   if(!/^\d+$/.test(String(team.id||'')))return null;
   const url=`https://site.api.espn.com/apis/site/v2/sports/${path}/teams/${team.id}/roster`,data=await json(url);
   // Both grouped football rosters and flat basketball rosters can be empty.
   // A successful HTTP status alone does not establish that a roster arrived.
   if(!data||String(data.team?.id)!==String(team.id))return null;
   const athletes=rosterPlayers(data);
   return athletes?{team,url,data,athletes}:null;
  }));
  if(rosters.some(x=>!x)){for(const prop of group.props)fail('roster_unavailable',prop);return;}
  for(const prop of group.props){const candidates=new Map();for(const roster of rosters)for(const a of roster.athletes)if([a.displayName,a.fullName].some(n=>n&&samePlayer(prop.playerName,n)))candidates.set(String(roster.team.id)+':'+String(a.id),{athlete:a,roster});if(candidates.size!==1){fail(candidates.size?'ambiguous_player':'player_not_on_fixture_rosters',prop);continue;}const match=[...candidates.values()][0];resolved.push({prop,fixture,...match});}
 }));
 const priority=new Map(props.map((p,i)=>[p,i]));resolved.sort((a,b)=>priority.get(a.prop)-priority.get(b.prop));
 const buckets={nba:new Map(),nfl:new Map()};for(const match of resolved){const key=match.fixture.league+':'+match.athlete.id;const bucket=buckets[match.fixture.league];if(!bucket.has(key))bucket.set(key,[]);bucket.get(key).push(match);}
 const groupsByLeague=Object.fromEntries(Object.entries(buckets).map(([k,v])=>[k,[...v.values()]])),balanced=[];for(let i=0;i<Math.max(groupsByLeague.nba.length,groupsByLeague.nfl.length);i++)for(const league of ['nba','nfl'])if(groupsByLeague[league][i])balanced.push(...groupsByLeague[league][i]);
 const selected=new Map(),athleteIds=new Set();for(const match of balanced){const athleteKey=match.fixture.league+':'+match.athlete.id;athleteIds.add(athleteKey);const key=athleteKey+':'+match.fixture.espnEventId;if(!selected.has(key))selected.set(key,{...match,props:[]});selected.get(key).props.push(match.prop);}
 await Promise.all([...selected.values()].map(async match=>{
  const {fixture,athlete,roster}=match,path=SPORTS[fixture.league],season=Number(roster.data.season?.year);
  if(!Number.isInteger(season)||season<2000||season>2100){for(const prop of match.props)fail('season_not_verified',prop);return;}
  const logURL=`https://site.web.api.espn.com/apis/common/v3/sports/${path}/athletes/${athlete.id}/gamelog?season=${season}`,summaryURL=`https://site.api.espn.com/apis/site/v2/sports/${path}/summary?event=${fixture.espnEventId}`;
  const [log,summary]=await Promise.all([json(logURL),json(summaryURL)]);
  if(summary&&onSummary&&!seenSummaries.has(summaryURL)){
   seenSummaries.add(summaryURL);
   onSummary(fixture,summary);
  }
  if(!log){for(const prop of match.props)fail('game_logs_unavailable',prop);return;}
  if(fixture.league==='nfl'&&nflFiltersOnly(log,season)){
   for(const prop of match.props)fail('no_reported_game_log',prop);
   return;
  }
  const parsed=parseGameLog(log,fixture.league,now,Date.parse(fixture.date));
  if(parsed.schemaUnavailable||!parsed.games.length){
   const code=parsed.schemaUnavailable?'game_log_schema_unavailable':'no_recent_recorded_participation';
   for(const prop of match.props)fail(code,prop);
   return;
  }
  const statCoverage=Object.fromEntries([...new Set(match.props.map(p=>p.stat))].map(stat=>[stat,parsed.games.filter(g=>Number.isFinite(g.stats[stat])).length]));
  const missingStats=Object.keys(statCoverage).filter(stat=>statCoverage[stat]===0);
  for(const prop of match.props){const samples=statCoverage[prop.stat]||0;if(samples===0)fail('requested_stat_missing',prop,{stat:prop.stat,playerId:String(athlete.id),samples});else if(samples<5)fail('insufficient_stat_history',prop,{stat:prop.stat,playerId:String(athlete.id),samples});}
  const human=(athlete.links||[]).find(l=>l.rel?.includes('gamelog')&&/^https:\/\/www\.espn\.com\//.test(l.href||''))?.href;
  const {injury,availability}=injuryFor(summary,athlete,athlete.id);
  players.push({league:fixture.league,playerId:String(athlete.id),playerName:athlete.displayName||athlete.fullName,teamId:String(roster.team.id),teamName:roster.team.name,fixtureAt:fixture.date,fixtureId:String(fixture.espnEventId),fixtureSource:fixture.source,sources:[...new Set([fixture.source,roster.url,logURL,summary?summaryURL:null,human].filter(Boolean))],observedAt,injury,availability,availabilityObservedAt:observedAt,availabilityScope:'Current injury report; not confirmation of participation in this fixture.',games:parsed.games,season,requestedNames:[...new Set(match.props.map(p=>p.playerName))],requestedStats:[...new Set(match.props.map(p=>p.stat))],missingStats,statCoverage,excludedDnp:parsed.excludedDnp,excludedMissing:parsed.excludedMissing,excludedFuture:parsed.excludedFuture,notes:fixture.league==='nfl'?['anytime_touchdowns and two_plus_touchdowns count supplied rushing plus receiving touchdowns only; passing TDs are separate. Missing components remain unknown.']:['Recent minutes are actual recorded minutes, not a forecast or confirmed lineup.']});
 }));
 players.sort((a,b)=>a.league.localeCompare(b.league)||a.playerName.localeCompare(b.playerName)||a.fixtureAt.localeCompare(b.fixtureAt));
 return {players,audit,failures,coverage:{requestedProps:Array.isArray(requestedProps)?requestedProps.length:0,processedPropRequests:props.length,requestsTruncated:Array.isArray(requestedProps)&&requestedProps.length>props.length,matchedFixtures:groups.size,matchedPlayerRequests:resolved.length,distinctAthletes:athleteIds.size,researchedPlayerFixtures:players.length,maxDistinctAthletes:null,allMatchedAthletesAttempted:true,failureCount,failureCounts,failuresTruncated:false,requests:audit.length}};
}
