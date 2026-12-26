// Optional licensed injury evidence. Existing ESPN observations stay independent.
// Player roster status is not a game-day inactive list or a confirmed lineup.
const TTL_MS=15*60*1000,MAX_BYTES=12*1024*1024,MAX_ROWS=10000;
const SCOPE='Current injury listing; not game-specific availability or a confirmed lineup.';
const DOCS={nfl:'https://sportsdata.io/developers/data-dictionary/nfl',nba:'https://sportsdata.io/developers/data-dictionary/nba'};
const NFL={ARI:'Arizona Cardinals',ATL:'Atlanta Falcons',BAL:'Baltimore Ravens',BUF:'Buffalo Bills',CAR:'Carolina Panthers',CHI:'Chicago Bears',CIN:'Cincinnati Bengals',CLE:'Cleveland Browns',DAL:'Dallas Cowboys',DEN:'Denver Broncos',DET:'Detroit Lions',GB:'Green Bay Packers',HOU:'Houston Texans',IND:'Indianapolis Colts',JAX:'Jacksonville Jaguars',KC:'Kansas City Chiefs',LAR:'Los Angeles Rams',LAC:'Los Angeles Chargers',LV:'Las Vegas Raiders',MIA:'Miami Dolphins',MIN:'Minnesota Vikings',NE:'New England Patriots',NO:'New Orleans Saints',NYG:'New York Giants',NYJ:'New York Jets',PHI:'Philadelphia Eagles',PIT:'Pittsburgh Steelers',SEA:'Seattle Seahawks',SF:'San Francisco 49ers',TB:'Tampa Bay Buccaneers',TEN:'Tennessee Titans',WAS:'Washington Commanders'};
const NBA={ATL:'Atlanta Hawks',BOS:'Boston Celtics',BKN:'Brooklyn Nets',CHA:'Charlotte Hornets',CHI:'Chicago Bulls',CLE:'Cleveland Cavaliers',DAL:'Dallas Mavericks',DEN:'Denver Nuggets',DET:'Detroit Pistons',GSW:'Golden State Warriors',HOU:'Houston Rockets',IND:'Indiana Pacers',LAC:'Los Angeles Clippers',LAL:'Los Angeles Lakers',MEM:'Memphis Grizzlies',MIA:'Miami Heat',MIL:'Milwaukee Bucks',MIN:'Minnesota Timberwolves',NOP:'New Orleans Pelicans',NYK:'New York Knicks',OKC:'Oklahoma City Thunder',ORL:'Orlando Magic',PHI:'Philadelphia 76ers',PHX:'Phoenix Suns',POR:'Portland Trail Blazers',SAC:'Sacramento Kings',SAS:'San Antonio Spurs',TOR:'Toronto Raptors',UTA:'Utah Jazz',WAS:'Washington Wizards'};
const normalize=s=>String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.'’\-]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const TEAM_MAP=Object.fromEntries(Object.entries({nfl:NFL,nba:NBA}).map(([league,teams])=>[league,new Map(Object.entries(teams).flatMap(([key,name])=>[[normalize(key),key],[normalize(name),key]]))]));
const ALIASES={nfl:{LA:'LAR',WSH:'WAS',JAC:'JAX'},nba:{PHO:'PHX',NO:'NOP',SA:'SAS',GS:'GSW',NY:'NYK',BRK:'BKN',WSH:'WAS',UTAH:'UTA'}};
const teamKey=(league,value)=>TEAM_MAP[league]?.get(normalize(ALIASES[league]?.[String(value??'').toUpperCase()]||value))||null;
const short=(s,max)=>typeof s==='string'&&s.trim()?s.trim().slice(0,max):null;
const stamp=ms=>new Date(ms).toISOString();
const endpoints=league=>({roster:`https://api.sportsdata.io/v3/${league}/scores/json/Players`,injuries:`https://api.sportsdata.io/v3/${league}/projections/json/InjuredPlayers`});
function injuryDay(value,now){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value))return null;
 const date=value.slice(0,10),ms=Date.parse(date+'T00:00:00Z');return Number.isFinite(ms)&&stamp(ms).slice(0,10)===date&&ms<=now?date:null;
}
function playerRow(row,league){
 if(!row||typeof row!=='object'||Array.isArray(row))throw Error('source_schema');
 if(['PlayerID','Team','FirstName','LastName'].some(k=>!Object.hasOwn(row,k)))throw Error('source_schema');
 const id=typeof row.PlayerID==='number'?row.PlayerID:Number(row.PlayerID),team=teamKey(league,row.Team);
 const first=short(row.FirstName,80),last=short(row.LastName,80),name=first&&last?`${first} ${last}`:null;
 if(!Number.isSafeInteger(id)||id<=0||!team||!name)return null;
 return {id:String(id),team,name,nameKey:normalize(name),row};
}
const feedErrors=new Set(['source_not_authorized','rate_limited','source_http','source_stale_cache','source_size','source_json','source_schema','source_empty_roster']);
async function readFeed(source,league,kind,key,get,now,audit){
 const entry={provider:'SportsDataIO',league,kind,source,status:'unavailable',observedAt:stamp(now),expiresAt:stamp(now+TTL_MS),sourceUpdatedAt:null,bytes:0};audit.push(entry);
 if(!key){entry.status='disabled';entry.reason='missing_api_key';return {entry,rows:[]};}
 try{
  // Refuse redirects so the credential cannot be forwarded to another hostname.
  const response=await get(source,{redirect:'manual',cache:'no-store',headers:{Accept:'application/json','Ocp-Apim-Subscription-Key':key},signal:AbortSignal.timeout(15000)});
  entry.httpStatus=response.status;if(!response.ok)throw Error(response.status===401||response.status===403?'source_not_authorized':response.status===429?'rate_limited':'source_http');
  const age=response.headers.get('age');if(age!==null&&/^\d+$/.test(age)&&Number(age)*1000>TTL_MS)throw Error('source_stale_cache');
  const length=response.headers.get('content-length');if(length&&/^\d+$/.test(length)&&Number(length)>MAX_BYTES)throw Error('source_size');
  let text='';if(response.body?.getReader){const reader=response.body.getReader(),decoder=new TextDecoder();try{while(true){const chunk=await reader.read();if(chunk.done)break;entry.bytes+=chunk.value.byteLength;if(entry.bytes>MAX_BYTES)throw Error('source_size');text+=decoder.decode(chunk.value,{stream:true});}text+=decoder.decode();}finally{try{await reader.cancel();}catch{}}}else{text=await response.text();entry.bytes=new TextEncoder().encode(text).length;if(entry.bytes>MAX_BYTES)throw Error('source_size');}
  let parsed;try{parsed=JSON.parse(text);}catch{throw Error('source_json');}if(!Array.isArray(parsed)||parsed.length>MAX_ROWS)throw Error('source_schema');
  const rows=parsed.map(row=>playerRow(row,league)).filter(Boolean);if(kind==='roster'&&!rows.length)throw Error('source_empty_roster');
  const modified=Date.parse(response.headers.get('last-modified')||'');entry.sourceUpdatedAt=Number.isFinite(modified)&&modified<=now+30000?stamp(modified):null;
  entry.status='available';entry.rows=parsed.length;entry.validRows=rows.length;return {entry,rows};
 }catch(error){entry.reason=feedErrors.has(error?.message)?error.message:['AbortError','TimeoutError'].includes(error?.name)?'source_timeout':'source_unavailable';return {entry,rows:[]};}
}
function uniqueBy(rows,key){const map=new Map();for(const row of rows){const id=key(row);if(!map.has(id))map.set(id,[]);map.get(id).push(row);}return map;}
function injuryEvidence(roster,injury,source,observedAt,expiresAt,now){
 const raw=short(injury?.row.InjuryStatus,50),known={probable:'probable',questionable:'questionable',doubtful:'doubtful',out:'out'};
 return {provider:'SportsDataIO',source,status:injury?(known[raw?.toLowerCase()]||'unknown'):'not_listed',providerStatus:raw,reportedAt:null,observedAt,expiresAt,ttlSeconds:TTL_MS/1000,scope:SCOPE,playerId:roster.id,identity:'exact_full_name_team',rosterStatus:short(roster.row.Status,50),injuryStartDate:injuryDay(injury?.row.InjuryStartDate,now),bodyPart:short(injury?.row.InjuryBodyPart,50),notes:short(injury?.row.InjuryNotes,250)};
}

export async function collectAvailabilityEvidence(fixtures,players,config={},get=fetch,now=Date.now()){
 const inputFixtures=Array.isArray(fixtures)?fixtures:[],inputPlayers=Array.isArray(players)?players:[],observedAt=stamp(now),expiresAt=stamp(now+TTL_MS),audit=[];
 const status={provider:'SportsDataIO',state:'disabled',observedAt,expiresAt:null,ttlSeconds:TTL_MS/1000,playersMatched:0,playersUnmatched:0,ambiguousIdentities:0,injuryRecordsUnmatched:0,fixturesEnriched:0,datasets:[],scope:SCOPE};
 const baseline=()=>({fixtures:inputFixtures.map(f=>({...f})),players:inputPlayers.map(p=>({...p})),status,audit});
 if(config?.SPORTSDATAIO_DATA_MODE==='disabled'){status.reason='operator_disabled';return baseline();}
 const secret=name=>typeof config?.[name]==='string'?config[name].trim():'';
 const credentials=league=>{const prefix='SPORTSDATAIO_'+league.toUpperCase(),base=secret(prefix+'_API_KEY')||secret('SPORTSDATAIO_API_KEY');return {roster:base,injuries:secret(prefix+'_PROJECTIONS_API_KEY')||base};};
 if(!['nfl','nba'].some(league=>{const keys=credentials(league);return keys.roster||keys.injuries;})){status.reason='missing_api_key';return baseline();}
 if(config?.SPORTSDATAIO_DATA_MODE!=='production'){status.reason='production_mode_required';return baseline();}
 const futureFixtures=inputFixtures.filter(f=>TEAM_MAP[f.league]&&Number.isFinite(Date.parse(f.date))&&Date.parse(f.date)>now),leagues=[...new Set(futureFixtures.map(f=>f.league))];
 if(!leagues.length){status.state='not_applicable';return baseline();}
 // Two documented feeds per league, at most four calls. No key in any source URL.
 const feeds=await Promise.all(leagues.map(async league=>{const url=endpoints(league),keys=credentials(league),[roster,injuries]=await Promise.all([readFeed(url.roster,league,'roster',keys.roster,get,now,audit),readFeed(url.injuries,league,'injuries',keys.injuries,get,now,audit)]);return {league,url,roster,injuries};}));
 const indexed=new Map();for(const feed of feeds){if(feed.roster.entry.status!=='available'||feed.injuries.entry.status!=='available')continue;
  const byName=uniqueBy(feed.roster.rows,r=>r.team+':'+r.nameKey),byId=uniqueBy(feed.roster.rows,r=>r.id),injuryById=uniqueBy(feed.injuries.rows,r=>r.id),safeInjuries=[];
  for(const injury of feed.injuries.rows){const matches=byId.get(injury.id);if(matches?.length===1&&injuryById.get(injury.id)?.length===1&&matches[0].team===injury.team&&matches[0].nameKey===injury.nameKey)safeInjuries.push(injury);}
  status.injuryRecordsUnmatched+=feed.injuries.rows.length-safeInjuries.length;
  indexed.set(feed.league,{...feed,byName,byId,injuryById,safeInjuries});
 }
 const enrichedPlayers=inputPlayers.map(p=>{
  const feed=indexed.get(p.league),team=teamKey(p.league,p.teamName),at=Date.parse(p.fixtureAt),name=normalize(p.playerName),tokens=name.split(' ');
  if(!leagues.includes(p.league)||!Number.isFinite(at)||at<=now)return {...p};
  if(!feed||!team||tokens.length<2||tokens.some(t=>t.length===1)){status.playersUnmatched++;return {...p};}
  const matches=feed.byName.get(team+':'+name);if(matches?.length!==1||feed.byId.get(matches[0]?.id)?.length!==1){if(matches?.length>1)status.ambiguousIdentities++;status.playersUnmatched++;return {...p};}
  const roster=matches[0],injuries=feed.injuryById.get(roster.id)||[];
  if(injuries.length>1||(injuries.length&&(!feed.safeInjuries.includes(injuries[0])))){status.ambiguousIdentities++;status.playersUnmatched++;return {...p};}
  status.playersMatched++;return {...p,availabilityEvidence:injuryEvidence(roster,injuries[0],feed.url.injuries,observedAt,expiresAt,now)};
 });
 const enrichedFixtures=inputFixtures.map(f=>{
  const feed=indexed.get(f.league),at=Date.parse(f.date),teams=Array.isArray(f.teams)?f.teams.map(t=>teamKey(f.league,t.name)):[];
  if(!feed||!Number.isFinite(at)||at<=now||teams.length!==2||teams.some(t=>!t)||teams[0]===teams[1])return {...f};
  const contexts=teams.map(team=>({team,listedInjuries:feed.safeInjuries.filter(r=>r.team===team).map(injury=>{const e=injuryEvidence(feed.byId.get(injury.id)[0],injury,feed.url.injuries,observedAt,expiresAt,now);return {playerName:injury.name,playerId:e.playerId,status:e.status,providerStatus:e.providerStatus,injuryStartDate:e.injuryStartDate,bodyPart:e.bodyPart,notes:e.notes};})}));
  status.fixturesEnriched++;return {...f,availabilityEvidence:{provider:'SportsDataIO',source:feed.url.injuries,observedAt,expiresAt,ttlSeconds:TTL_MS/1000,reportedAt:null,scope:SCOPE,unlistedMeaning:'No injury listing; playing status is not confirmed.',teams:contexts}};
 });
 status.authorizationFailures=audit.filter(x=>x.reason==='source_not_authorized').length;
 status.rateLimitedFeeds=audit.filter(x=>x.reason==='rate_limited').length;
 status.missingKeyFeeds=audit.filter(x=>x.reason==='missing_api_key').length;
 if(status.authorizationFailures)status.reason='source_not_authorized';
 else if(status.rateLimitedFeeds)status.reason='rate_limited';
 else if(status.missingKeyFeeds)status.reason='missing_api_key';
 status.datasets=audit.map(x=>({...x}));status.expiresAt=expiresAt;status.state=indexed.size===leagues.length&&!status.injuryRecordsUnmatched?'ready':indexed.size?'partial':'unavailable';status.documentation=leagues.map(league=>DOCS[league]);
 return {fixtures:enrichedFixtures,players:enrichedPlayers,status,audit};
}
