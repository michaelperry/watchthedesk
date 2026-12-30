// Standalone Astra paper-data adapter. No model API, key, wallet or order submission.
// Source: Watchthedesk market-discovery, executable-book and player-research
// validation routines. Keep this file portable for the isolated Node runner.
// Verified read-only Gamma discovery. No provider credentials or model calls.
import {gamePhase,inWindow,LIVE_WINDOW} from './inplay.mjs';
import {nhlMarketTimes,nhlRead} from './nhl-time.mjs';
import {totalLine,exchangeAlias,footballSchool} from './totals.mjs';
import {DAILY_BUDGET,MIN_BUY} from './policy.mjs';
const liveCollege={ncaaf:'12756',ncaam:'10470'};
export const SPORTS_SERIES={nba:'10345',nfl:'12185',nhl:'10346'};
const PROP_TYPES=new Set(['points','rebounds','assists','threes','steals','blocks','passing_yards','rushing_yards','receiving_yards','receptions','passing_touchdowns','anytime_touchdowns','two_plus_touchdowns','longest_reception','first_touchdowns']);
const asArray=value=>{if(Array.isArray(value))return value;try{const a=JSON.parse(value);return Array.isArray(a)?a:[]}catch{return []}};
const norm=value=>String(value??'').normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,' ').toLowerCase().trim();
export function propDescriptor(m){
 const stat=String(m?.sportsMarketType??'').toLowerCase();if(!PROP_TYPES.has(stat))return null;
 if(stat==='first_touchdowns')return null;
 const question=String(m.question??m.groupItemTitle??''),playerName=question.split(':')[0].trim();
 if(!question.includes(':')||!playerName||playerName.length>100)return {excludedReason:'player_not_identified'};
 const rules=String(m.description??'');if(!rules)return {excludedReason:'missing_rules'};
 if(rules.length>3500)return {excludedReason:'rules_too_long'};
 if(!norm(rules).includes(norm(playerName)))return {excludedReason:'player_rule_mismatch'};
 let operator='gt',line=typeof m.line==='number'?m.line:Number(question.match(/O\/U\s*(-?\d+(?:\.\d+)?)/i)?.[1]);
 if(stat==='anytime_touchdowns'){operator='gte';line=1;}
 if(stat==='two_plus_touchdowns'){operator='gte';line=2;}
 if(!Number.isFinite(line)||line<0)return {excludedReason:'unknown_threshold'};
 const questionLine=Number(question.match(/O\/U\s*(-?\d+(?:\.\d+)?)/i)?.[1]);
 if(operator==='gt'&&Number.isFinite(questionLine)&&Math.abs(questionLine-line)>1e-9)return {playerName,stat,line,operator,ruleConflict:true,excludedReason:'rule_conflict'};
 const outcomes=asArray(m.outcomes);
 if(outcomes.length!==2||!((outcomes.includes('Yes')&&outcomes.includes('No'))||(outcomes.includes('Over')&&outcomes.includes('Under'))))return {excludedReason:'unsupported_prop_outcomes'};
 // Winning criteria and resolution-trigger timing are distinct clauses.
 // Higher trigger thresholds guarantee an already-positive outcome; lower
 // trigger thresholds may resolve before the winning criterion is determined.
 let ruleConflict=false,sourceTriggerLine=null,timingDifference=false;
 if(operator==='gt'){
  const positive=rules.match(/This market will resolve to\s*["“'](?:Yes|Over)["”']\s+if\s+([\s\S]*?)(?=,\s+and to\s*["“']|\n\n|$)/i)?.[1];
  const negative=rules.match(/(?:This market will resolve to|and to)\s*["“'](?:No|Under)["”']\s+if\s+([\s\S]*?)(?=\n\n|$)/i)?.[1];
  const positiveLine=Number(positive?.match(/\bmore than\s+(\d+(?:\.\d+)?)/i)?.[1]);
  const negativeLine=Number(negative?.match(/\b(\d+(?:\.\d+)?)\s+(?:[a-z -]+\s+)?or fewer\b/i)?.[1]??(stat==='longest_reception'?negative?.match(/does not record a reception of more than\s+(\d+(?:\.\d+)?)/i)?.[1]:undefined));
  if(!positive||!negative||!norm(positive).includes(norm(playerName))||!norm(negative).includes(norm(playerName))||!Number.isFinite(positiveLine)||!Number.isFinite(negativeLine))return {playerName,stat,line,operator,excludedReason:'unknown_threshold_semantics'};
  ruleConflict=Math.abs(positiveLine-line)>1e-9||Math.abs(negativeLine-line)>1e-9;
  const trigger=rules.match(/resolution source will be the earlier of\s*\(1\)[\s\S]*?\bmore than\s+(\d+(?:\.\d+)?)/i);
  if(trigger){sourceTriggerLine=Number(trigger[1]);timingDifference=Math.abs(sourceTriggerLine-line)>1e-9;}
 }else{
  const thresholds=[...rules.matchAll(/\b(\d+)\s+or more\s+rushing or receiving touchdowns/gi)].map(x=>Number(x[1]));
  if(!thresholds.length||!/Defensive and special teams touchdowns do not count/i.test(rules))return {playerName,stat,line,operator,excludedReason:'unknown_touchdown_semantics'};
  ruleConflict=thresholds.some(value=>value!==line);
 }
 if(ruleConflict)return {playerName,stat,line,operator,ruleConflict:true,excludedReason:'rule_conflict'};
 if(sourceTriggerLine!==null&&sourceTriggerLine<line)return {playerName,stat,line,operator,sourceTriggerLine,timingDifference,excludedReason:'premature_resolution_trigger'};
 const dnp=rules.match(/\bIf the player\b[\s\S]*?will resolve(?:\s+to)?\s*["“']?(Yes|No|Over|Under)/i)?.[1];
 const dnpOutcome=dnp?outcomes.find(x=>x.toLowerCase()===dnp.toLowerCase())??null:null;
 if(!dnpOutcome)return {playerName,stat,line,operator,excludedReason:'missing_dnp_rule'};
 return {playerName,stat,line,operator,dnpOutcome,ruleConflict:false,sourceTriggerLine,timingDifference,
  ...(stat==='anytime_touchdowns'||stat==='two_plus_touchdowns'?{countedTouchdowns:'rushing + receiving only; passing, defensive and special teams touchdowns excluded'}:{})};
}

// A recently read, unchanged book can still contain executable resting asks.
// Preserve the provider's state timestamp separately from HTTP observation time.
function time(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? (value < 1e12 ? value * 1000 : value) : NaN;
  if (typeof value !== 'string' || !value.trim()) return NaN;
  const number = Number(value);
  return Number.isFinite(number) ? (number < 1e12 ? number * 1000 : number) : Date.parse(value);
}
export function normalizeExecutableBook(value, observedAt, now = Date.now()) {
  if (!value || !Array.isArray(value.asks) || !Array.isArray(value.bids)) return {reason: 'missing_or_malformed_book'};
  const observed = typeof observedAt === 'number' ? observedAt : time(observedAt);
  if (!Number.isFinite(observed) || observed > now || now - observed > 120000) return {reason: 'stale_or_invalid_book_observation'};
  const hasStateTime = value.timestamp !== null && value.timestamp !== undefined;
  const stateAt = hasStateTime ? time(value.timestamp) : null;
  if (hasStateTime && (!Number.isFinite(stateAt) || stateAt <= 0 || stateAt > now)) return {reason: 'invalid_or_future_book_state_time'};
  const levels = input => input.map(level => ({price: Number(level?.price), size: Number(level?.size)}));
  const asks = levels(value.asks), bids = levels(value.bids);
  if ([...asks,...bids].some(level => !Number.isFinite(level.price) || !Number.isFinite(level.size) || level.price <= 0 || level.price >= 1 || level.size <= 0)) return {reason: 'malformed_book_levels'};
  if (!asks.length) return {reason: 'no_executable_asks'};
  const ask = Math.min(...asks.map(level => level.price)), bid = bids.length ? Math.max(...bids.map(level => level.price)) : null;
  if (bid !== null && bid > ask) return {reason: 'crossed_book'};
  const minSize = Number(value.min_order_size ?? value.minOrderSize ?? 5);
  if (!Number.isFinite(minSize) || minSize <= 0) return {reason: 'invalid_min_order_size'};
  const spread = bid === null ? null : ask-bid, warnings = [];
  if (bid === null) warnings.push('no_exit_bid');
  if (spread !== null && spread > 0.10+1e-9) warnings.push('wide_spread');
  if (!hasStateTime) warnings.push('unknown_book_state_time');
  return {book: {at: new Date(observed).toISOString(), observedAt: new Date(observed).toISOString(), updatedAt: hasStateTime ? new Date(stateAt).toISOString() : null, bookStateAt: hasStateTime ? new Date(stateAt).toISOString() : null, bookStateTimeKnown: hasStateTime, ask, bid, midpoint: bid === null ? null : (ask+bid)/2, spread, warnings, hash: value.hash, minSize, asks, fillPolicy: {executionPolicy: 'visible_ask_depth', note: 'Paper fills consume visible asks from cheapest upward, including fees and actual weighted slippage; they cannot exceed the captured available depth.'}}};
}

// Public-source player evidence. No projections, probabilities, credentials or orders.
const SPORTS={nba:'basketball/nba',nfl:'football/nfl'};
const NBA_KEYS=['points','rebounds','assists','threes','steals','blocks','minutes','field_goal_attempts','three_point_attempts','free_throw_attempts'];
const NFL_KEYS=['passing_yards','rushing_yards','receiving_yards','receptions','passing_touchdowns','rushing_touchdowns','receiving_touchdowns','anytime_touchdowns','two_plus_touchdowns','longest_reception','passing_attempts','rushing_attempts','targets','completions'];
const num=value=>typeof value==='number'&&Number.isFinite(value)?value:typeof value==='string'&&/^-?\d+(?:\.\d+)?$/.test(value.trim())?Number(value):null;
const clean=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function normalizePlayerName(value){return clean(value).replace(/\b(?:jr|sr|ii|iii|iv|v)\.?\s*$/,'').replace(/[.'’\-]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
const normTeam=value=>clean(value).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const teamMatches=(full,short)=>{const a=nameKey(full),b=nameKey(short);return !!a&&!!b&&(a===b||a.endsWith(' '+b)||b.endsWith(' '+a))};
function samePlayer(query,name){const a=normalizePlayerName(query),b=normalizePlayerName(name);if(a===b)return true;const aa=a.split(' '),bb=b.split(' ');return aa.length>=2&&aa[0].length===1&&bb.length===aa.length&&aa.slice(1).join(' ')===bb.slice(1).join(' ')&&bb[0].startsWith(aa[0]);}
function fixtureMatches(f,p){if(f.league!==p.league||!Array.isArray(f.teams)||f.teams.length!==2||!Array.isArray(p.teamNames)||p.teamNames.length!==2||!Number.isFinite(Date.parse(f.date))||Date.parse(f.date)!==Date.parse(p.startsAt)||(p.fixtureId&&p.fixtureId!==f.fixtureId))return false;return (teamMatches(f.teams[0].name,p.teamNames[0])&&teamMatches(f.teams[1].name,p.teamNames[1]))||(teamMatches(f.teams[0].name,p.teamNames[1])&&teamMatches(f.teams[1].name,p.teamNames[0]));}
function rosterPlayers(data){return (data?.athletes||[]).flatMap(x=>Array.isArray(x.items)?x.items:[x]).filter(x=>x&&/^\d+$/.test(String(x.id||'')));}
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
export function parseGameLog(data,league,now=Date.now(),fixtureAt=Infinity){
 const seen=new Set(),games=[];let excludedDnp=0,excludedMissing=0,excludedFuture=0;
 if(!Array.isArray(data?.names)||!data?.events||!Array.isArray(data?.seasonTypes))return {games,excludedDnp,excludedMissing,excludedFuture};
 const regular=data.seasonTypes.filter(t=>/regular season/i.test(t.displayName||'')),seasons=regular.length?regular:data.seasonTypes.filter(t=>!/preseason/i.test(t.displayName||''));
 for(const season of seasons)for(const category of season.categories||[]){if(category.type!=='event')continue;for(const row of category.events||[]){
  const id=String(row.eventId||''),e=data.events[id],at=Date.parse(e?.gameDate||'');if(!id||seen.has(id)||!e||!Number.isFinite(at))continue;seen.add(id);
  if(at>=now||at>=fixtureAt){excludedFuture++;continue;}
  if(row.didNotPlay===true||e.didNotPlay===true||/did not play|inactive|dnp/i.test(String(row.reason||row.status||e.status||''))){excludedDnp++;continue;}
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
export async function collectPlayerResearch(fixtures,requestedProps,get=fetch,now=Date.now()){
 const audit=[],failures=[],failureCounts={},players=[],cache=new Map(),run=limiter(8),observedAt=new Date(now).toISOString();let failureCount=0;
 const fail=(code,prop,extra={})=>{failureCount++;failureCounts[code]=(failureCounts[code]||0)+1;failures.push({code,marketId:prop?.marketId||null,playerName:prop?.playerName||null,...extra});};
 const json=url=>{if(cache.has(url))return cache.get(url);const promise=run(async()=>{try{const r=await get(url,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{Accept:'application/json','User-Agent':'The-Desk-Player-Evidence/1.0'}});audit.push({url,status:r.status,at:observedAt});if(!r.ok)return null;return await r.json();}catch(e){audit.push({url,status:e?.name==='TimeoutError'?'timeout':'unavailable',at:observedAt});return null;}});cache.set(url,promise);return promise;};
 const props=Array.isArray(requestedProps)?requestedProps:[],usableFixtures=(Array.isArray(fixtures)?fixtures:[]).filter(f=>SPORTS[f.league]&&(Date.parse(f.date)>now||f.inPlay&&inWindow(Date.parse(f.date),now))&&/^\d+$/.test(String(f.espnEventId||'')));
 const groups=new Map();
 for(const prop of props){if(!SPORTS[prop.league]||typeof prop.playerName!=='string'||!prop.playerName.trim()){fail('unsupported_player_request',prop);continue;}const matches=usableFixtures.filter(f=>fixtureMatches(f,prop));if(matches.length!==1){fail(matches.length?'ambiguous_fixture':'fixture_not_matched',prop);continue;}const fixture=matches[0],key=fixture.league+':'+fixture.espnEventId;if(!groups.has(key))groups.set(key,{fixture,props:[]});groups.get(key).props.push(prop);}
 const resolved=[];
 await Promise.all([...groups.values()].map(async group=>{
  const {fixture}=group,path=SPORTS[fixture.league],rosters=await Promise.all(fixture.teams.map(async team=>{
   if(!/^\d+$/.test(String(team.id||'')))return null;const url=`https://site.api.espn.com/apis/site/v2/sports/${path}/teams/${team.id}/roster`,data=await json(url);if(!data||String(data.team?.id)!==String(team.id))return null;return {team,url,data,athletes:rosterPlayers(data)};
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
  const [log,summary]=await Promise.all([json(logURL),json(summaryURL)]);if(!log){for(const prop of match.props)fail('game_logs_unavailable',prop);return;}if(!Array.isArray(log.names)||!Array.isArray(log.seasonTypes)||!log.events){for(const prop of match.props)fail('game_log_schema_unavailable',prop);return;}
  const parsed=parseGameLog(log,fixture.league,now,Date.parse(fixture.date));if(!parsed.games.length){for(const prop of match.props)fail('no_recent_recorded_participation',prop);return;}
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

const iso=t=>new Date(t).toISOString();
const leagueOf=v=>({'nba cup':'nba','nba':'nba','nfl':'nfl','nhl':'nhl','ncaam':'ncaam','ncaab':'ncaam','ncaa men’s basketball':'ncaam',"ncaa men's basketball":'ncaam','ncaaf':'ncaaf','ncaa football':'ncaaf'})[String(v||'').toLowerCase()];
const nameKey=s=>normTeam(s).replace(/^la (clippers|lakers|rams|chargers|kings)$/,'los angeles $1');
const teamSide=(name,f)=>{
 const value=nameKey(name);
 if(!value||value.length<3)return null;
 const sides=['away','home'].filter(s=>nameKey(f[s])===value||nameKey(f[s]).endsWith(' '+value)||exchangeAlias(name,f[s],f.league));
 return sides.length===1?sides[0]:null;
};
const matched=(teams,f)=>Array.isArray(teams)&&teams.length===2&&teams.every(t=>teamSide(t,f))&&teamSide(teams[0],f)!==teamSide(teams[1],f);
const safeId=v=>typeof v==='string'&&/^[a-z0-9:_-]{1,160}$/i.test(v);
const supported=['moneyline','spreads','totals',...PROP_TYPES];
const propUnits={
 points:/\bpoints?\b/i,rebounds:/\brebounds?\b/i,assists:/\bassists?\b/i,threes:/\b((?:3|three)[- ]point(?:ers?)?|threes?)\b/i,
 steals:/\bsteals?\b/i,blocks:/\bblocks?\b/i,passing_yards:/\bpass(?:ing)? yards?\b/i,
 rushing_yards:/\brush(?:ing)? yards?\b/i,receiving_yards:/\breceiv(?:ing|er) yards?\b/i,
 receptions:/\breceptions?\b/i,passing_touchdowns:/\bpass(?:ing)? (?:touchdowns?|tds?)\b/i,
 anytime_touchdowns:/\b(?:touchdowns?|tds?)\b/i,two_plus_touchdowns:/\b(?:touchdowns?|tds?)\b/i,
 longest_reception:/\b(?:reception|catch)\b/i
};
const fixedPath={...SPORTS,nhl:'hockey/nhl',ncaam:'basketball/mens-college-basketball',ncaaf:'football/college-football'};
const dateKey=at=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York',dateStyle:'short'}).format(at).replaceAll('-','');
const cleanText=(v,n)=>typeof v==='string'&&v.length<=n&&v.trim()&&!/[<>\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v);
const nbaStart=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'long',
 month:'long',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true});
const nbaTerms={
 points:['Points','points','points'],rebounds:['Rebounds','total rebounds','rebounds'],
 assists:['Assists','assists','assists'],threes:['3-Pointers Made','three-pointers made','three-pointers made'],
 steals:['Steals','steals','steals'],blocks:['Blocks','blocks','blocks']
};
// In this exact NBA template the first two clauses determine the winner.
// A higher instant trigger can only occur after Yes wins. If it never occurs,
// the first official game book still decides the original Yes/No threshold.
// Keep both lines distinct, and grade only a resolved Polymarket payout.
export function hasVerifiedPropTiming(m){
 if(m?.kind!=='player_prop'||m.league!=='nba'||m.source!=='Polymarket international'||
    !/^pm:\d+$/.test(m.id)||m.contractUrl!=='https://gamma-api.polymarket.com/markets/'+m.id.slice(3)||
    !m.sourceTriggerDiffers||m.operator!=='gt'||m.dnpOutcome!=='No'||!Object.hasOwn(nbaTerms,m.metric)||
    !cleanText(m.rules,3500)||!cleanText(m.player,100)||!Number.isFinite(Date.parse(m.startsAt))||
    !Array.isArray(m.outcomes)||m.outcomes.length!==2)return false;
 const line=m.outcomes[0]?.line,trigger=m.sourceTriggerLine;
 if(!Number.isFinite(line)||line<0||line%1!==.5||!Number.isFinite(trigger)||trigger<=line||trigger%1!==.5||
    !['Yes','No'].every(label=>m.outcomes.some(o=>o?.outcome===label&&o.side===label.toLowerCase()&&o.line===line)))return false;
 const [label,positiveUnit,unit]=nbaTerms[m.metric],player=m.player;
 if(m.question!==player+': '+label+' O/U '+line)return false;
 const clauses=m.rules.trim().split(/\r?\n\s*\r?\n/).map(x=>x.replace(/\s+/g,' ').trim());
 if(clauses.length!==7)return false;
 const [intro,yes,no,scope,cancellation,dnp,source]=clauses;
 const game=intro.match(/^In the upcoming NBA game between (.{1,80}?) and (.{1,80}?), originally scheduled for (.+) ET \(as of creation of the first market related to the event\):$/);
 if(!game||!matched([game[1],game[2]],m)||game[3]!==nbaStart.format(Date.parse(m.startsAt)).replace(/\s+/g,' '))return false;
 const verb=m.metric==='points'?'scores':'records',progress=m.metric==='points'?'scoring':'recording';
 return yes==='This market will resolve to "Yes" if '+player+' '+verb+' more than '+line+' '+positiveUnit+' during the game.'&&
  no==='This market will resolve to "No" if '+player+' '+verb+' '+line+' '+unit+' or fewer during the game.'&&
  scope==='The entire game including all overtime periods will be considered.'&&
  /^If this market's outcome was definitively determined under its rules by the listed resolution sources before abandonment, that outcome will stand\. Otherwise, the following no-result provisions apply\. If the game is canceled, does not start by [A-Za-z]+, [A-Za-z]+ \d{1,2}, \d{4}, 11:59 PM ET, or is abandoned with no official result by that time, this market will resolve 50-50\.$/.test(cancellation)&&
  dnp==='If the player is listed as inactive or otherwise does not take the court at any point, the market will resolve "No".'&&
  source==='The resolution source will be the earlier of (1) '+player+' '+progress+' more than '+trigger+' '+unit+' during the game, based on the official NBA.com box score, and (2) the first official game book released by the NBA after the game concludes. Stat corrections after resolution is triggered will not count.';
}
const count=(obj,k)=>obj[k]=(obj[k]||0)+1;
const countBy=(rows,get)=>{const v=Object.create(null);for(const row of rows)count(v,get(row));return v;};
const getTeamNames=(event,league)=>{
 const teams=asArray(event?.teams);
 // Two schools may share a mascot. Verify the exchange's school and
 // mascot together when supplied, never discard a conflicting school.
 if(league==='ncaaf'&&teams.length===2&&teams.some(t=>t?.alias))
  return teams.map(t=>footballSchool(t?.alias,t?.name));
 const names=teams.map(t=>t?.name||t?.alias).filter(Boolean);
 if(names.length===2)return names;
 return asArray(asArray(event?.markets).find(m=>m?.sportsMarketType==='moneyline')?.outcomes);
};
function selections(m,f,prop){
 const labels=asArray(m.outcomes);
 if(labels.length!==2||labels.some(x=>!cleanText(x,120))||labels[0]===labels[1])return null;
 if(prop){
  if(!['gt','gte'].includes(prop.operator)||!Number.isFinite(prop.line)||!prop.dnpOutcome)return null;
  if(!['No','Yes','Under','Over'].includes(labels[0]))return null;
  return labels.map(outcome=>({side:outcome.toLowerCase(),outcome,line:prop.line}));
 }
 if(m.sportsMarketType==='totals'){
  const line=totalLine(m.question,m.description,m.line,f.away,f.home);
  if(line===null||!labels.includes('Over')||!labels.includes('Under'))return null;
  return labels.map(outcome=>({side:outcome.toLowerCase(),outcome,line}));
 }
 const isSpread=m.sportsMarketType==='spreads';
 let target=null,line=null;
 if(isSpread){
  const match=m.question?.match(/^Spread:\s*(.+?)\s*\(([+-]?\d+(?:\.\d+)?)\)$/i);
  if(!match||!(target=teamSide(match[1],f)))return null;
  line=Number(match[2]);
  if(!Number.isFinite(line)||!line||Math.abs(line)>200||
     (m.line!=null&&Math.abs(Number(m.line))!==Math.abs(line)))return null;
 }
 const result=[];
 for(const label of labels){
  const match=label.match(/^(.+?)\s+\(?([+-]\d+(?:\.\d+)?)\)?$/);
  const side=teamSide(match?match[1]:label,f);
  if(!side||result.some(r=>r.side===side))return null;
  const n=isSpread?(target===side?line:-line):null;
  if(match&&(!isSpread||n!==Number(match[2])))return null;
  result.push({side,outcome:f[side],line:n});
 }
 return result;
}
function parseMarket(m,e,teams,league,fixtures,now,end,skip){
 if(!m||!supported.includes(m.sportsMarketType))return null;
 if(!safeId(String(m.id||''))||!cleanText(m.question,350)||!cleanText(m.description,3500))return skip('incomplete_contract');
 if(m.active!==true||m.closed!==false||m.acceptingOrders!==true||m.enableOrderBook!==true||
   [m,e].some(x=>x.closed||x.ended||x.suspended||x.paused||x.postponed||x.canceled||x.cancelled||x.resolved))return skip('closed_or_live');
 if(m.conditionId!=null&&!/^0x[a-f0-9]{64}$/i.test(m.conditionId))return skip('invalid_condition');
 const kickoff=Date.parse(m.gameStartTime||m.eventStartTime||e.startTime),closes=Date.parse(m.endDate||e.endDate);
 const started=inWindow(kickoff,now);
 if(!started&&(!(kickoff>now+180000&&kickoff<=end&&closes>now)||m.live||e.live))return skip('outside_window');
 const matches=fixtures.filter(f=>f.league===league&&Date.parse(f.startsAt)===kickoff&&matched(teams,f));
 if(matches.length!==1)return skip('fixture_unverified');
 const f=matches[0],type=m.sportsMarketType;
 if(f.nhlClock&&(Date.parse(e.startTime)!==kickoff||Date.parse(m.gameStartTime)!==kickoff||
   m.eventStartTime!=null&&Date.parse(m.eventStartTime)!==kickoff||
   !['moneyline','spreads','totals'].includes(type)))return skip('nhl_time_unconfirmed');
 if(started&&(f.state!=='live'||!(closes>=kickoff)||!m.conditionId))return skip('unconfirmed_live');
 const prop=PROP_TYPES.has(type)?propDescriptor(m):null;
 if(PROP_TYPES.has(type)&&(!prop||prop.excludedReason))return skip(prop?.excludedReason||'unverified_prop_rules');
 if(prop&&!propUnits[type]?.test(m.description))return skip('unverified_prop_metric');
 const outcomes=selections(m,f,prop);
 if(!outcomes)return skip('unverified_sides_or_line');
 const tokens=asArray(m.version==='v2'?m.positionIds:m.clobTokenIds);
 if(tokens.length!==2||tokens.some(x=>typeof x!=='string'||!/^\d{1,100}$/.test(x))||tokens[0]===tokens[1])return skip('invalid_tokens');
 const fee=m.feesEnabled===false?{rate:0,exponent:1}:m.feeSchedule;
 if(!fee||!Number.isFinite(fee.rate)||fee.rate<0||fee.rate>1||!Number.isFinite(fee.exponent)||fee.exponent<0)return skip('unknown_fees');
 const kind=type==='moneyline'?'h2h':type==='spreads'?'spreads':type==='totals'?'totals':'player_prop';
 const contractUrl='https://gamma-api.polymarket.com/markets/'+encodeURIComponent(m.id);
 return {id:'pm:'+m.id,marketId:String(m.id),fixtureId:f.id,league,away:f.away,home:f.home,startsAt:iso(kickoff),kind,player:prop?.playerName||null,metric:prop?.stat||null,
  source:'Polymarket international',sourceUrl:safeId(e.slug)?'https://polymarket.com/event/'+e.slug:contractUrl,contractUrl,
  question:m.question,rules:m.description,operator:prop?.operator||null,dnpOutcome:prop?.dnpOutcome||null,
  sourceTriggerLine:prop?.sourceTriggerLine??null,sourceTriggerDiffers:prop?.timingDifference===true,
  outcomes:outcomes.map((o,i)=>({...o,tokenId:tokens[i]})),fee:{rate:fee.rate,exponent:fee.exponent},
  // Gamma data below is for discovery ranking only. Never substitute it for a verified order book.
  closes:started?kickoff+LIVE_WINDOW:closes,condition:m.conditionId,volume:Math.max(0,num(m.volume24hr)||0,num(m.volume24hrClob)||0),
  hints:{bid:num(m.bestBid),ask:num(m.bestAsk),updated:Date.parse(m.updatedAt),liquidity:Math.max(0,num(m.liquidityNum)||0,num(m.liquidityClob)||0)}};
}
async function discovery(league,fixtures,now,end,read,diagnostics,winnersOnly=false){
 const events=[],seen=new Set(),names=new Map(),rows=[];
 const live=fixtures.filter(f=>f.league===league&&f.state==='live');
 const minimum=live.length?Math.min(...live.map(f=>Date.parse(f.startsAt)))-60000:now;
 const skip=reason=>{count(diagnostics.excluded,reason);return null;};
 for(let page=0;page<10;page++){
  const q=new URLSearchParams({series_id:SPORTS_SERIES[league]??liveCollege[league],active:'true',closed:'false',limit:'20',offset:String(page*20),
   order:'id',ascending:'true',start_time_min:iso(minimum),start_time_max:iso(liveCollege[league]&&!winnersOnly?now:end),end_date_min:iso(minimum)});
  const base='https://gamma-api.polymarket.com/events';
  let data=await read(base+'/pagination?'+q);
  if(!data)data=await read(base+'?'+q);
  const batch=Array.isArray(data)?data:data?.data||data?.events;
  if(!Array.isArray(batch)){skip('discovery_unavailable');diagnostics.incompleteLeagues.push(league);break;}
  const before=seen.size;
  for(const e of batch){
   const id=String(e?.id||e?.slug||'');if(!id||seen.has(id))continue;
   seen.add(id);events.push(e);names.set(id,getTeamNames(e,league));
  }
  if(!(data?.pagination?.hasMore??batch.length===20))break;
  if(before===seen.size||page===9){skip('discovery_incomplete');diagnostics.incompleteLeagues.push(league);break;}
 }
 diagnostics.events+=events.length;
 for(const e of events){
  const own=names.get(String(e.id||e.slug)),teams=own?.length===2?own:names.get(String(e.parentEventId));
  for(const m of asArray(e.markets)){
   if(winnersOnly&&m?.sportsMarketType!=='moneyline')continue;
   const row=parseMarket(m,e,teams,league,fixtures,now,end,skip);
   if(row)rows.push(row);
  }
 }
 return rows;
}
function espnPrices(f,c,evidence,observed,study=false){
 const pairs=[],rows=asArray(c.odds).filter(row=>{
  const provider=row?.provider;
  if(!study)return provider?.name==='DraftKings';
  return String(provider?.id)==='100'&&['DraftKings','Draft Kings'].includes(provider?.name);
 });
 if(rows.length!==1)return pairs;
 const row=rows[0];
 for(const side of ['away','home']){
  const team=row[side+'TeamOdds']?.team,expected=evidence.teams.find(t=>t.side===side);
  if(!expected||!team||String(team.id)!==expected.id||teamSide(team.displayName,f)!==side)return [];
 }
 for(const [kind,field] of [['h2h','moneyline'],['spreads','pointSpread']]){
  const outcomes=[];
  for(const side of ['away','home']){
   const ref=row[field]?.[side]?.close,raw=String(ref?.odds||'').replace('−','-');
   const value=Number(raw),line=kind==='spreads'?Number(String(ref?.line??'').replace('−','-')):null;
   if(!/^[+-]\d{3,6}$/.test(raw)||Math.abs(value)<100||Math.abs(value)>100000)break;
   if(kind==='spreads'&&(!/^[+-]?\d+(?:\.\d+)?$/.test(String(ref.line).replace('−','-'))||!Number.isFinite(line)||Math.abs(line)>200))break;
   const price=value<0?1+100/(-value):1+value/100;
   outcomes.push({side,outcome:f[side],line,americanOdds:value,decimalPrice:price,price:null,
    tokenId:null,minStake:null,maxStake:null,sourceSeenAt:iso(observed),observedAt:iso(observed)});
  }
  if(outcomes.length!==2||kind==='spreads'&&outcomes[0].line!==-outcomes[1].line)continue;
  const sum=1/outcomes[0].decimalPrice+1/outcomes[1].decimalPrice;
  if(sum<.999||sum>1.30)continue;
  const expiry=Math.min(observed+120000,Date.parse(f.startsAt)-180000);
  if(!(expiry>observed))continue;
  pairs.push({id:'espn:'+evidence.espnEventId+':'+kind,marketId:evidence.espnEventId+':'+kind,
   fixtureId:f.id,league:f.league,away:f.away,home:f.home,startsAt:iso(Date.parse(f.startsAt)),kind,
   player:null,metric:null,operator:null,dnpOutcome:null,source:'ESPN / DraftKings',sourceUrl:evidence.source,
   question:f.away+' at '+f.home+(kind==='h2h'?' · full-game winner':' · full-game point spread'),
   rules:'Paper calculation using the listed full-game result, including overtime. Return stake on a push or if the game is void. Book-specific settlement is unverified.',
   sourceSeenAt:iso(observed),observedAt:iso(observed),providerUpdatedAt:null,timeBasis:'observed_on_espn',
   depth:'not_provided',expiresAt:iso(expiry),outcomes,evidence:{game:evidence,player:null},paperOnly:true});
 }
 return pairs;
}

async function scoreboard(fixtures,read,clock,study=false){
 const dates=new Map(),evidence=[],blocked=new Set(),espnMarkets=[],studyPrices=[];
 for(const f of fixtures){
  const key=f.league+'/'+dateKey(Date.parse(f.startsAt));
  dates.set(key,{league:f.league,date:key.split('/')[1]});
 }
 const limit=limiter(4);
 await Promise.all([...dates.values()].map(({league,date})=>limit(async()=>{
  const url='https://site.api.espn.com/apis/site/v2/sports/'+fixedPath[league]+'/scoreboard?dates='+date+'&limit=500'+(league==='ncaam'?'&groups=50':league==='ncaaf'?'&groups=80':'');
  const d=await read(url);
  for(const e of asArray(d?.events)){
   const c=e.competitions?.[0],id=String(e.id||'');
   if(!c||!/^\d+$/.test(id))continue;
   const teams=asArray(c.competitors).map(t=>({name:t.team?.displayName,id:String(t.team?.id||''),side:t.homeAway,
    record:asArray(t.records).find(r=>r.type==='total'||r.name==='overall')?.summary||null}));
   const pair=fixtures.filter(f=>f.league===league&&Date.parse(f.startsAt)===Date.parse(e.date)&&
    (!f.espnEventId||String(f.espnEventId)===id)&&teams.every(t=>!f[t.side+'TeamId']||String(f[t.side+'TeamId'])===t.id)&&
    matched(teams.map(t=>t.name),f)&&teams.every(t=>teamSide(t.name,f)===t.side));
   if(pair.length!==1)continue;
   const inPlay=pair[0].state==='live'&&gamePhase(e.status)&&(!c.status?.type||gamePhase(c.status)===gamePhase(e.status));
   if(!inPlay&&(e.status?.type?.name!=='STATUS_SCHEDULED'||e.status?.type?.state!=='pre'||e.status?.type?.completed===true||
    (c.status?.type&&c.status.type.state!=='pre'))||c.timeValid===false||e.timeValid===false||
    (c.date&&Date.parse(c.date)!==Date.parse(e.date))||c.id&&String(c.id)!==id||
    !inPlay&&asArray(c.competitors).some(t=>t.score!=null&&Number(t.score)!==0)){blocked.add(pair[0].id);continue;}
   if(/POSTPONED|CANCEL|DELAY|SUSPEND/.test(e.status?.type?.name||'')){blocked.add(pair[0].id);continue;}
   if(evidence.some(x=>x.fixtureId===pair[0].id)){blocked.add(pair[0].id);continue;}
   const now=clock(),matchedGame={fixtureId:pair[0].id,league,espnEventId:id,date:e.date,teams,source:url,observedAt:iso(now)};
   if(inPlay)matchedGame.inPlay=true;
   if(pair[0].nhlClock&&(c.timeValid!==true||c.neutralSite!==false||c.id!==id||
      Date.parse(c.date)!==Date.parse(e.date)||teams.some(t=>t.name!==pair[0][t.side]))){
     blocked.add(pair[0].id);continue;
   }
   // ESPN reference lines stay on ESPN time. The exchange has its own clock.
   evidence.push(pair[0].nhlClock?{...matchedGame,nhlClock:pair[0].nhlClock}:matchedGame);
   if(!inPlay)espnMarkets.push(...espnPrices(pair[0],c,matchedGame,now));
   // A change to an ESPN display name should never re-rank the control
   // shortlist. Keep verified, ID-bound reference pairs out of that list.
   if(study&&!inPlay)studyPrices.push(...espnPrices(pair[0],c,matchedGame,now,true));
  }
 })));
 return {evidence,blocked,espnMarkets,studyPrices};
}
function pricedOutcome(outcome,raw,fee,now){
 if(!raw||String(raw.asset_id||raw.assetId)!==outcome.tokenId||!(Number(raw.min_order_size??raw.minOrderSize)>0))return null;
 const b=normalizeExecutableBook(raw,raw.readAt,now).book;
 if(!b||b.bid===null||b.bid>=b.ask||b.spread>.100000001||!b.bookStateAt||Date.parse(b.bookStateAt)<now-300000)return null;
 const unit=b.ask+fee.rate*Math.pow(b.ask*(1-b.ask),fee.exponent);
 if(!(unit>0&&unit<1))return null;
 const shares=b.asks.filter(x=>x.price===b.ask).reduce((sum,x)=>sum+x.size,0);
 const minStake=Math.ceil((unit*b.minSize-1e-9)*100)/100,maxStake=Math.floor((unit*shares+1e-9)*100)/100;
 if(!(maxStake>=minStake&&minStake>0&&Number.isFinite(maxStake)))return null;
 return {...outcome,price:b.ask,bid:b.bid,decimalPrice:1/unit,feePerShare:unit-b.ask,
  minStake,maxStake,sourceSeenAt:b.bookStateAt,observedAt:b.observedAt,
  bookUrl:'https://clob.polymarket.com/book?token_id='+outcome.tokenId};
}
function interleave(rows,key,max){
 const grouped=new Map();
 for(const row of rows){const id=key(row);if(!grouped.has(id))grouped.set(id,[]);grouped.get(id).push(row);}
 const result=[];
 for(let i=0;result.length<max;i++){
  const before=result.length;
  for(const lane of grouped.values())if(lane[i]&&result.length<max)result.push(lane[i]);
  if(before===result.length)break;
 }
 return result;
}
const playerKey=m=>m.fixtureId+'|'+normalizePlayerName(m.player);
const distinct=(rows,key)=>{
 const seen=new Set();
 return rows.filter(row=>{const k=key(row);if(seen.has(k))return false;seen.add(k);return true;});
};
function tieredPlayers(rows,now,verified,max,onePerPlayer=false){
 // First take an attainable main line for each distinct athlete. Allocate
 // most reads to games inside 24 hours, while retaining longer-horizon depth.
 const priority=m=>{
  const h=m.hints,book=m.outcomes;
  const spread=h?(h.bid!=null&&h.ask!=null?h.ask-h.bid:null):Math.max(...book.map(o=>o.price-o.bid));
  const fair=h?(h.ask!=null&&h.bid!=null?(h.ask+h.bid)/2:.5):book[0].price;
  const thin=spread!=null&&(!(spread>0)||spread>.1000001||fair<.08||fair>.92);
  const depth=h?(h.liquidity||0):Math.min(...book.map(o=>o.maxStake));
  const recent=h?.updated<=now&&h.updated>now-300000;
  const strength=(recent?2:0)+Math.log1p(m.volume||0)+Math.log1p(depth)*.45-Math.abs(fair-.5)*2-(spread??.03)*4;
  return {tier:(!verified.has(m.fixtureId)||(m.sourceTriggerDiffers&&!hasVerifiedPropTiming(m))?8:0)+(thin?4:0)+
      (Date.parse(m.startsAt)>now+86400000?2:0),strength};
 };
 const ranked=rows.map(m=>({m,...priority(m)})).sort((a,b)=>a.tier-b.tier||b.strength-a.strength||a.m.id.localeCompare(b.m.id));
 function rotate(group){
  const unique=distinct(group,playerKey);
  if(onePerPlayer)return interleave(unique,m=>m.fixtureId,max);
  const first=new Set(unique);
  return [...interleave(unique,m=>m.fixtureId,max),...interleave(group.filter(m=>!first.has(m)),m=>m.fixtureId,max)];
 }
 const bucket=tier=>ranked.filter(row=>row.tier===tier).map(row=>row.m);
 const soon=rotate(bucket(0)),later=rotate(bucket(2)),n=Math.ceil(max*.8);
 const rest=[...new Set(ranked.map(row=>row.tier))].filter(t=>t>2).flatMap(t=>rotate(bucket(t)));
 const order=[...soon.slice(0,n),...later.slice(0,max-n),...soon.slice(n),...later.slice(max-n),...rest];
 return (onePerPlayer?distinct(order,playerKey):order).slice(0,max);
}
// https://docs.polymarket.com/market-data/prices-order-books.md#fetch-multiple-order-books
// A pair is indivisible. Request up to 500 outcome IDs, at most sixteen reads.
const PAIRS_PER_READ=250, MAX_BOOK_READS=16, MAX_MARKETS=PAIRS_PER_READ*MAX_BOOK_READS;
export function shortlistBooks(candidates,evidence,now,capacity=240){
 const budget=Math.min(MAX_MARKETS,Math.max(240,Math.floor(capacity)));
 const fixtures=new Set(evidence.map(g=>g.fixtureId));
 const teams=candidates.filter(m=>m.kind!=='player_prop').sort((a,b)=>b.volume-a.volume||a.id.localeCompare(b.id));
 const teamKey=m=>m.fixtureId+':'+m.kind;
 const team=interleave(teams,teamKey,budget);
 // Cover each game/type first, then use the remaining lookups on players
 // before spending them on secondary spreads. At most 16 bulk reads.
 const reserved=Math.min(team.length,Math.max(48,new Set(teams.map(teamKey)).size,Math.floor(budget*.10)));
 const props=tieredPlayers(candidates.filter(m=>m.kind==='player_prop'),now,fixtures,Math.max(0,budget-reserved));
 return [...team.slice(0,reserved),...props,...team.slice(reserved)].slice(0,budget);
}
// Optional paper-review evidence. Keep the standard screening sample and
// probabilities unchanged. Only send a complete prior window on this roster.
export function recentNbaRows(p,metric,games=p.games){
 const at=Date.parse(p.observedAt),start=Date.parse(p.fixtureAt),rows=[],seen=new Set();
 if(!Number.isFinite(at)||!(at<start)||!/^\d+$/.test(p.teamId))return rows;
 for(const g of games){
   const t=Date.parse(g.date),v=g.stats[metric],min=g.stats.minutes;
   if(!Number.isFinite(t)||t<at-60*86400000||t>at-8*3600000||rows.length&&t>=rows.at(-1)[0]||
      g.teamId!==p.teamId||g.eventId===p.fixtureId||seen.has(g.eventId)||!Number.isInteger(v)||v<0||v>200||
      !Number.isFinite(min)||min<=0||min>100)break;
   rows.push([t,v,min]);seen.add(g.eventId);
 }
 return rows;
}
function nbaWindow(row,p,games){
 if(row.league!=='nba'||games.length!==20||!['assists','rebounds','points','threes','blocks','steals'].includes(row.metric))return;
 const rows=recentNbaRows(p,row.metric,games);
 if(rows.length!==20)return;
 const attempts=games.map(g=>['field_goal_attempts','three_point_attempts','free_throw_attempts'].map(key=>{
   const n=g.stats[key];
   return Number.isInteger(n)&&n>=0&&n<=100?n:null;
 }));
 return {playerId:p.playerId,teamId:p.teamId,eventId:p.fixtureId,metric:row.metric,rows,
   games:games.map(g=>g.eventId),...(attempts.some(a=>a.some(Number.isFinite))?{attempts}:{})};
}
export function historyFor(row,fixture,players,intraday){
 if(!fixture)return null;
 const matches=players.filter(p=>p.fixtureId===fixture.espnEventId&&p.league===row.league&&p.requestedNames.includes(row.player));
 if(matches.length!==1)return null;
 const p=matches[0],games=p.games.filter(g=>Number.isFinite(g.stats[row.metric]));
 if(!games.length)return null;
 const samples=games.map(g=>({date:g.date,value:g.stats[row.metric]}));
 const form20=intraday?.study===1?nbaWindow(row,p,games):null;
 return {playerId:p.playerId,team:p.teamName,availability:p.availability,observedAt:p.observedAt,
  ...(form20?{form20}:{}),
  samples,sourceUrls:p.sources.filter(s=>/^https:\/\/(?:site\.api|site\.web\.api|www)\.espn\.com\//.test(s))};
}
// Public read-only queries. The only POST is a CLOB bulk order-book lookup.
export async function captureMarkets({fixtures,get=fetch,clock=Date.now,hours=72,research=true,intraday=null,winnersOnly=false}={}){
 if(!Array.isArray(fixtures)||!Number.isFinite(hours)||hours<=0||hours>168)throw Error('Expected fixtures and a 1–168 hour window.');
 const now=clock(),end=now+hours*3600000;
 const counters={events:0,requests:0,failedReads:0,incompleteLeagues:[],excluded:{},byKind:{}};
 const scope=fixtures.map(f=>({...f,id:String(f?.fixtureId??f?.id??''),away:f?.awayName||f?.away,home:f?.homeName||f?.home,league:leagueOf(f?.league)})).filter(f=>safeId(f.id)&&f.league&&cleanText(f.away,120)&&cleanText(f.home,120)&&nameKey(f.away)!==nameKey(f.home)&&
   ((!f.state||f.state==='scheduled')&&Date.parse(f.startsAt)>now+180000&&Date.parse(f.startsAt)<=end||
    intraday?.inPlay&&f.state==='live'&&inWindow(Date.parse(f.startsAt),now)));
 const idCounts=countBy(scope,f=>f.id),games=scope.filter(f=>idCounts[f.id]===1);
 const deadline=AbortSignal.timeout(45000);
 const request=async(url,options={})=>{
  const u=new URL(url);
  if(!nhlRead(u)&&!['gamma-api.polymarket.com','clob.polymarket.com','site.api.espn.com','site.web.api.espn.com'].includes(u.host)||u.protocol!=='https:'||
   ((options.method||'GET')!=='GET'&&!(u.host==='clob.polymarket.com'&&u.pathname==='/books'&&options.method==='POST')))throw Error('Invalid public endpoint');
  counters.requests++;
  try{
   const r=await get(url,{...options,headers:{Accept:'application/json',...(options.body?{'Content-Type':'application/json'}:{})},cache:'no-store',redirect:'error',signal:AbortSignal.any([deadline,AbortSignal.timeout(7000)])});
   const date=r.headers?.get?.('date'),age=r.headers?.get?.('age');
   if(nhlRead(u)&&(!date||r.redirected)||date&&(!Number.isFinite(Date.parse(date))||Date.parse(date)>clock()+10000||Date.parse(date)<clock()-120000)||
    age!=null&&(!Number.isFinite(Number(age))||Number(age)<0||Number(age)>120))throw Error('Stale public feed');
   if(!r.ok)counters.failedReads++;
   return r;
  }catch{counters.failedReads++;throw Error('Public data unavailable');}
 };
 const read=async(url,options)=>{try{const r=await request(url,options);return r.ok?await r.json():null;}catch{return null;}};
 const leagues=[...new Set(games.map(f=>f.league))].filter(l=>Object.hasOwn(SPORTS_SERIES,l)||
   liveCollege[l]&&(winnersOnly||games.some(f=>f.league===l&&f.state==='live')));
 const clocks=intraday?await nhlMarketTimes(games,read,now):new Map();
 const original=games.map(f=>clocks.has(f.id)?{...f,nhlClock:clocks.get(f.id)}:f);
 const exchange=original.map(f=>f.nhlClock?{...f,startsAt:f.nhlClock.startsAt}:f);
 const [groups,{evidence,blocked,espnMarkets,studyPrices}]=await Promise.all([
  Promise.all(leagues.map(l=>discovery(l,exchange,now,end,read,counters,winnersOnly))),scoreboard(original,read,clock,intraday?.study===1)]);
 for(const id of clocks.keys())if(!evidence.some(g=>g.fixtureId===id&&g.nhlClock))blocked.add(id);
 const all=groups.flat().filter(m=>!blocked.has(m.fixtureId)),idCount=countBy(all,m=>m.id),
  tokenCount=countBy(all.flatMap(m=>m.outcomes),o=>o.tokenId);
 let candidates=all.filter(m=>idCount[m.id]===1&&m.outcomes.every(o=>tokenCount[o.tokenId]===1));
 counters.excluded.duplicate_or_ambiguous=all.length-candidates.length;
 // A listing only routes the next sample. Never use the catalog price or
 // a discovery-time book to fill an order. Ambiguous games remain unbound.
 if(winnersOnly){
  const counts=countBy(all,m=>m.fixtureId),listings=[];
  for(const m of candidates){
   const game=evidence.find(g=>g.fixtureId===m.fixtureId);
   if(!game||game.inPlay||m.kind!=='h2h'||counts[m.fixtureId]!==1||counters.incompleteLeagues.includes(m.league))continue;
   const {fixtureId,league,away,home,startsAt,source,sourceUrl,contractUrl,question,rules,outcomes}=m;
   listings.push({fixtureId,league,away,home,startsAt,source,sourceUrl,contractUrl,question,rules,game,
    marketId:m.id,kind:'h2h',outcomes:outcomes.map(({side,tokenId})=>({side,tokenId}))});
  }
  return {listings,coverage:counters};
 }
 const ranked=shortlistBooks(candidates,evidence,now,MAX_MARKETS);
 const diagnostics=counters.props={discovered:candidates.filter(m=>m.kind==='player_prop').length,
  books:0,bookExclusions:{},researchFailures:{}};
 if(candidates.length>ranked.length)counters.excluded.discovery_shortlist=candidates.length-ranked.length;
 const priced=[];
 function pricePair({closes,volume,hints,condition,...m},books,quoteTime){
  if(m.kind==='player_prop')diagnostics.books++;
  if(condition&&m.outcomes.some(o=>{
   const book=books.get(o.tokenId);
   return book&&String(book.market).toLowerCase()!==condition.toLowerCase();
  })){
   count(counters.excluded,'book_condition_mismatch');
   if(m.kind==='player_prop')count(diagnostics.bookExclusions,'condition_mismatch');
   return;
  }
  const outcomes=m.outcomes.map(o=>pricedOutcome(o,books.get(o.tokenId),m.fee,quoteTime));
  if(outcomes.some(x=>!x)||outcomes[0].price+outcomes[1].price<.999999||outcomes[0].price+outcomes[1].price>1.2){
   if(m.kind==='player_prop'){
    const index=outcomes.findIndex(x=>!x),raw=index<0?null:books.get(m.outcomes[index].tokenId);
    const checked=raw&&normalizeExecutableBook(raw,raw.readAt,quoteTime);
    count(diagnostics.bookExclusions,index<0?'inconsistent_pair':!raw?'missing':checked.reason||
      (!checked.book?.bookStateAt||Date.parse(checked.book.bookStateAt)<quoteTime-300000?'stale':
        checked.book.bid===null||checked.book.spread>.100000001?'thin':'insufficient_depth_or_invalid'));
   }
   count(counters.excluded,'missing_or_invalid_pair');return;
  }
  const seen=Math.min(...outcomes.map(o=>Date.parse(o.sourceSeenAt)));
  const expiry=Math.min(closes,Date.parse(m.startsAt)<=quoteTime?Infinity:Date.parse(m.startsAt)-180000,seen+300000,...outcomes.map(o=>Date.parse(o.observedAt)+120000));
  if(!(expiry>quoteTime)){count(counters.excluded,'expired');return;}
  priced.push({...m,sourceSeenAt:iso(seen),expiresAt:iso(expiry),outcomes,paperOnly:true});
 }
 // Price and discard each raw response in its own batch. Holding thousands of
 // full order books until the slowest request finishes wastes memory and time.
 let reads=0,offset=0,batchSize=PAIRS_PER_READ;
 async function checkBatch(batch){
  const ids=new Set(batch.flatMap(m=>m.outcomes.map(o=>o.tokenId)));
  reads++;
  const response=await request('https://clob.polymarket.com/books',{method:'POST',
   body:JSON.stringify([...ids].map(token_id=>({token_id})))}).catch(()=>null);
  // A proxy with a smaller body limit may reject the first large request.
  // Only split an explicit size rejection. Never repeat a transport timeout.
  if(reads===1&&response?.status===413&&batch.length>50)return false;
  const data=response?.ok?await response.json().catch(()=>null):null;
  const readAt=clock(),books=new Map();
  if(!Array.isArray(data))count(counters.excluded,'book_read_failed');
  else for(const b of data){
   const id=b?.asset_id??b?.assetId;
   if(ids.has(id))books.set(id,books.has(id)?null:{...b,readAt});
  }
  for(const m of batch)pricePair(m,books,readAt);
  return true;
 }
 if(ranked.length){
  const first=ranked.slice(0,batchSize);
  if(await checkBatch(first))offset=first.length;
  else {batchSize=50;count(counters.excluded,'book_batch_size_rejected');}
 }
 async function lane(){
  while(offset<ranked.length&&reads<MAX_BOOK_READS&&!deadline.aborted){
   const batch=ranked.slice(offset,offset+batchSize);
   offset+=batch.length;
   await checkBatch(batch);
  }
 }
 await Promise.all([lane(),lane()]);
 counters.bookReads=reads;
 counters.checkedByKind=countBy(ranked.slice(0,offset),m=>m.kind);
 if(offset<ranked.length)counters.excluded.book_read_limit=ranked.length-offset;
 // Wait for both book sides before spending any read capacity on game logs.
 const pricedProps=priced.filter(m=>m.kind==='player_prop');
 const verified=new Set(evidence.map(f=>f.fixtureId)),researchAt=clock();
 const reasons=diagnostics.researchExclusions={};
 diagnostics.verifiedLaterTriggers=0;
 // Check the entire book, but spend the limited player-history lookups
 // on contracts the intraday screen could actually use this quarter.
 const held=new Set(intraday?.excludedFixtures??[]),excluded=new Set(intraday?.exclude??[]);
 const heldEvents=new Set([...held].map(s=>String(s).match(/^(?:(?:[a-z]+-)?espn[:-])?(\d+)$/i)?.[1]).filter(Boolean));
 const eventIds=new Map(evidence.map(g=>[g.fixtureId,String(g.espnEventId)]));
 const candidatesForLogs=pricedProps.filter(m=>{
  if(intraday){
   if(excluded.has(m.id)||held.has(m.fixtureId)||heldEvents.has(eventIds.get(m.fixtureId))){count(reasons,'already_covered');return false;}
   if(!m.outcomes.some(o=>Date.parse(o.sourceSeenAt)>=researchAt-90000&&Math.max(MIN_BUY,o.minStake)<=Math.min(DAILY_BUDGET,o.maxStake))){
    count(reasons,'no_intraday_fill');return false;
   }
  }
  if(!verified.has(m.fixtureId)){count(reasons,'missing_game');return false;}
  if(m.sourceTriggerDiffers&&!hasVerifiedPropTiming(m)){count(reasons,'unverified_resolution_trigger');return false;}
  if(Date.parse(m.expiresAt)<researchAt+52000){count(reasons,'near_expiry');return false;}
  if(!intraday&&!m.outcomes.some(o=>Math.ceil(o.minStake)<=Math.min(DAILY_BUDGET,Math.floor(o.maxStake)))){count(reasons,'no_whole_dollar_fill');return false;}
  if(m.sourceTriggerDiffers)diagnostics.verifiedLaterTriggers++;
  return true;
 });
 // Keep the most liquid athletes in view, cycling the remaining research
 // capacity through the slate instead of querying the same 24 all day.
 const rankedPlayers=tieredPlayers(candidatesForLogs,researchAt,verified,intraday?candidatesForLogs.length:24,true);
 let selectedPlayers=rankedPlayers.slice(0,24);
 if(Number.isSafeInteger(intraday?.slot)&&rankedPlayers.length>24){
   const rotation=rankedPlayers.slice(12),start=(Math.floor(intraday.slot/900000)*12)%rotation.length;
   selectedPlayers=[...rankedPlayers.slice(0,12),...Array.from({length:12},(_,i)=>rotation[(start+i)%rotation.length])];
 }
 const props=selectedPlayers.map(m=>({playerName:m.player,stat:m.metric,marketId:m.marketId,fixtureId:m.fixtureId,league:m.league,teamNames:[m.away,m.home],startsAt:m.startsAt}));
 const {players,coverage}=research&&props.length?await collectPlayerResearch(evidence,props,request,clock()).catch(()=>({players:[],coverage:{failureCounts:{research_unavailable:1}}})):{players:[]};
 Object.assign(diagnostics,{priced:pricedProps.length,researchCandidates:candidatesForLogs.length,requestedPlayers:research?props.length:0,
  researched:players.length,availability:countBy(players,p=>p.availability),researchFailures:coverage?.failureCounts||{},researchRequests:coverage?.requests||0});
 const at=clock(),markets=[];
 for(const m of priced){
  if(Date.parse(m.expiresAt)<=at){count(counters.excluded,'expired_during_research');continue;}
  const game=evidence.find(f=>f.fixtureId===m.fixtureId),player=m.player?historyFor(m,game,players,intraday):null;
  markets.push({...m,evidence:{game:game||null,player}});
 }
 for(const m of espnMarkets)if(!blocked.has(m.fixtureId)&&Date.parse(m.expiresAt)>at)markets.push(m);
 markets.sort((a,b)=>a.startsAt.localeCompare(b.startsAt)||a.fixtureId.localeCompare(b.fixtureId)||a.id.localeCompare(b.id));
 counters.bySource=countBy(markets,m=>m.source);
 counters.byKind=countBy(markets,m=>m.kind);counters.byLeague=countBy(markets,m=>m.league);
 counters.fixtureCount=new Set(markets.map(m=>m.fixtureId)).size;
 counters.supportedFixtures=games.length;counters.espnFixtures=evidence.length;counters.blockedByEspn=blocked.size;
 counters.playerMarketsWithHistory=markets.filter(m=>m.evidence.player).length;
 return {markets,capturedAt:iso(at),coverage:counters,...(intraday?.study===1?{
  studyGames:evidence.filter(f=>f.league==='nba'&&!f.inPlay&&!blocked.has(f.fixtureId)&&Date.parse(f.date)>at),
  studyPrices:studyPrices.filter(m=>!blocked.has(m.fixtureId)&&Date.parse(m.expiresAt)>at)
 }:{})};
}
