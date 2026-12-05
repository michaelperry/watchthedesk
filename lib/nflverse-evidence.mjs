// Historical NFL workload and matchup evidence. No FTN data, live participation,
// projections, probabilities, credentials or wager execution.
const ROOT='https://github.com/nflverse/nflverse-data/releases/download/';
const IDS=ROOT+'players/players.csv',SCHEDULE='https://raw.githubusercontent.com/nflverse/nfldata/master/data/games.csv';
const MAX_BYTES=32*1024*1024;
const ATTRIBUTION='nflverse (CC BY 4.0; https://github.com/nflverse)';
const NOTE='Historical completed current-team games only; no current participation, routes or projected workload. Same-day games are conservatively omitted.';
const TEAM_NAMES={ARI:'Arizona Cardinals',ATL:'Atlanta Falcons',BAL:'Baltimore Ravens',BUF:'Buffalo Bills',CAR:'Carolina Panthers',CHI:'Chicago Bears',CIN:'Cincinnati Bengals',CLE:'Cleveland Browns',DAL:'Dallas Cowboys',DEN:'Denver Broncos',DET:'Detroit Lions',GB:'Green Bay Packers',HOU:'Houston Texans',IND:'Indianapolis Colts',JAX:'Jacksonville Jaguars',KC:'Kansas City Chiefs',LA:'Los Angeles Rams',LAC:'Los Angeles Chargers',LV:'Las Vegas Raiders',MIA:'Miami Dolphins',MIN:'Minnesota Vikings',NE:'New England Patriots',NO:'New Orleans Saints',NYG:'New York Giants',NYJ:'New York Jets',PHI:'Philadelphia Eagles',PIT:'Pittsburgh Steelers',SEA:'Seattle Seahawks',SF:'San Francisco 49ers',TB:'Tampa Bay Buccaneers',TEN:'Tennessee Titans',WAS:'Washington Commanders'};
const clean=s=>String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.'’\-]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const TEAM_LOOKUP=new Map(Object.entries(TEAM_NAMES).flatMap(([id,name])=>[[clean(name),id],[clean(id),id]]));
const canonicalTeam=s=>({LAR:'LA',WSH:'WAS',JAC:'JAX'}[String(s??'').toUpperCase()]||TEAM_LOOKUP.get(clean(s))||null);
const number=s=>typeof s==='number'&&Number.isFinite(s)?s:typeof s==='string'&&/^-?\d+(?:\.\d+)?$/.test(s.trim())?Number(s):null;
const mean=xs=>{const n=xs.filter(x=>typeof x==='number'&&Number.isFinite(x));return n.length?Math.round(n.reduce((a,b)=>a+b,0)/n.length*1000)/1000:null};
const stamp=ms=>Number.isFinite(ms)?new Date(ms).toISOString():null;
// Streaming row visitor avoids retaining historical crosswalks or all 150 stat columns.
// CSV supports BOM, CRLF, escaped quotes and embedded quoted newlines.
export function visitNflverseCsv(text,required,visit){
 if(typeof text!=='string'||text.length>MAX_BYTES)throw Error('csv_size');
 let row=[],field='',quoted=false,afterQuote=false,headers=null,count=0;
 const emit=()=>{row.push(field);field='';if(row.length===1&&row[0]===''){row=[];return;}if(!headers){headers=row.map((x,i)=>i===0?x.replace(/^\uFEFF/,''):x);if(new Set(headers).size!==headers.length||required.some(k=>!headers.includes(k)))throw Error('csv_schema');}else{if(row.length!==headers.length)throw Error('csv_columns');visit(Object.fromEntries(headers.map((h,i)=>[h,row[i]])));count++;if(count>250000)throw Error('csv_rows');}row=[];afterQuote=false;};
 for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;afterQuote=true;}}else field+=c;continue;}if(c==='"'){if(field||afterQuote)throw Error('csv_quote');quoted=true;}else if(c===','){row.push(field);field='';afterQuote=false;}else if(c==='\n'){emit();}else if(c==='\r'){if(text[i+1]==='\n')i++;emit();}else{if(afterQuote)throw Error('csv_quote_tail');field+=c;}}
 if(quoted)throw Error('csv_unclosed_quote');if(field||row.length||afterQuote)emit();if(!headers)throw Error('csv_empty');return {columns:headers,rows:count};
}
const ALLOWED_HOSTS=new Set(['github.com','raw.githubusercontent.com','release-assets.githubusercontent.com','objects.githubusercontent.com']);
async function csvSource(url,required,visit,get,now,audit){
 const entry={url,checkedAt:stamp(now),status:'unavailable',bytes:0,dataUpdatedAt:null};audit.push(entry);
 try{let target=url,response;for(let redirects=0;redirects<5;redirects++){const u=new URL(target);if(u.protocol!=='https:'||!ALLOWED_HOSTS.has(u.hostname))throw Error('source_redirect');response=await get(target,{redirect:'manual',headers:{Accept:'text/csv','User-Agent':'The-Desk-Evidence/1.0 (+https://watchthedesk.com)'},signal:AbortSignal.timeout(20000)});if([301,302,303,307,308].includes(response.status)){const to=response.headers.get('location');if(!to)throw Error('source_redirect');target=new URL(to,target).href;continue;}break;}
  entry.httpStatus=response.status;if(!response.ok)throw Error('source_http');const length=number(response.headers.get('content-length'));if(length!==null&&length>MAX_BYTES)throw Error('source_size');
  let text='';if(response.body?.getReader){const reader=response.body.getReader(),decoder=new TextDecoder();try{while(true){const chunk=await reader.read();if(chunk.done)break;entry.bytes+=chunk.value.byteLength;if(entry.bytes>MAX_BYTES)throw Error('source_size');text+=decoder.decode(chunk.value,{stream:true});}text+=decoder.decode();}finally{try{await reader.cancel();}catch{}}}else{text=await response.text();entry.bytes=new TextEncoder().encode(text).length;if(entry.bytes>MAX_BYTES)throw Error('source_size');}
  const modified=Date.parse(response.headers.get('last-modified')||'');entry.dataUpdatedAt=Number.isFinite(modified)&&modified<=now+30000?stamp(modified):null;
  // Validate the entire file before publishing any rows to caller state.
  visitNflverseCsv(text,required,()=>{});const parsed=visitNflverseCsv(text,required,visit);entry.status='available';entry.rows=parsed.rows;return entry;
 }catch(e){entry.reason=/^(csv_|source_)/.test(e?.message||'')?e.message:['TimeoutError','AbortError'].includes(e?.name)?'source_timeout':'source_unavailable';return entry;}
}
function currentSeason(at){const d=new Date(at);return d.getUTCFullYear()-(d.getUTCMonth()<2?1:0);}
function summary(rows,fields){return Object.fromEntries(fields.map(k=>[k,mean(rows.map(r=>r[k]))]));}
function compactPlayerRows(rows){return rows.slice(0,8).map(r=>({date:r.date,week:r.week,opponent:r.opponent,targets:r.targets,carries:r.carries,attempts:r.attempts,targetShare:r.targetShare,airYards:r.airYards}));}

export async function collectNflverseEvidence(fixtures,players,get=fetch,now=Date.now()){
 const observedAt=stamp(now),audit=[],status={state:'not_applicable',checkedAt:observedAt,attribution:ATTRIBUTION,playersMatched:0,playersUnmatched:0,ambiguousIdentities:0,fixturesEnriched:0,latestGameDate:null,datasets:[],notes:[NOTE]};
 const sourceFixtures=Array.isArray(fixtures)?fixtures:[],sourcePlayers=Array.isArray(players)?players:[],nflFixtures=sourceFixtures.filter(f=>f.league==='nfl'&&Number.isFinite(Date.parse(f.date))&&Date.parse(f.date)>now);
 if(!nflFixtures.length)return {players:sourcePlayers.map(p=>({...p})),fixtures:sourceFixtures.map(f=>({...f})),status,audit};
 const seasons=[...new Set(nflFixtures.map(f=>currentSeason(Date.parse(f.date))))];status.seasons=seasons;
 // Seven-day scenarios cannot span more than two season years. Fail closed on a
 // malformed broad request instead of making unbounded historical downloads.
 if(seasons.length>2){status.state='unavailable';status.reason='season_scope';return {players:sourcePlayers.map(p=>({...p})),fixtures:sourceFixtures.map(f=>({...f})),status,audit};}
 const requestedIds=new Set(sourcePlayers.filter(p=>p.league==='nfl').map(p=>String(p.playerId))),idsByEspn=new Map(),idsByGsis=new Map();
 const idsEntry=await csvSource(IDS,['gsis_id','espn_id','pfr_id'],r=>{if(!requestedIds.has(r.espn_id))return;const row={gsisId:r.gsis_id,pfrId:r.pfr_id,espnId:r.espn_id};if(!row.gsisId)return;if(!idsByEspn.has(row.espnId))idsByEspn.set(row.espnId,new Map());idsByEspn.get(row.espnId).set(row.gsisId,row);idsByGsis.set(row.gsisId,row);},get,now,audit);
 const games=new Map(),scheduleEntry=await csvSource(SCHEDULE,['game_id','season','game_type','week','gameday','away_team','home_team','away_score','home_score','result'],r=>{
  const season=number(r.season),date=Date.parse(r.gameday+'T00:00:00Z');if(!seasons.includes(season)||r.game_type!=='REG'||!Number.isInteger(number(r.week))||!Number.isFinite(date)||number(r.away_score)===null||number(r.home_score)===null||number(r.result)===null)return;
  // A final-score row and a fully elapsed NFL calendar day are required. This
  // intentionally excludes same-day/live games, including late US kickoffs.
  if(date+36*3600000>=now)return;const away=canonicalTeam(r.away_team),home=canonicalTeam(r.home_team);if(!away||!home||away===home||games.has(r.game_id))return;
  games.set(r.game_id,{id:r.game_id,season,type:'REG',week:number(r.week),date:new Date(date).toISOString().slice(0,10),safeAfter:date+36*3600000,away,home,awayScore:number(r.away_score),homeScore:number(r.home_score)});
 },get,now,audit);
 if(scheduleEntry.status!=='available'){status.state='unavailable';status.reason='completed_schedule_unavailable';status.datasets=audit.map(x=>({...x}));return {players:sourcePlayers.map(p=>({...p})),fixtures:sourceFixtures.map(f=>({...f})),status,audit};}
 const weekly=[],teamRows=[],snapRows=[],weeklyEntries=new Map(),teamEntries=new Map(),snapEntries=new Map();
 for(const season of seasons){
  const weeklyURL=ROOT+`stats_player/stats_player_week_${season}.csv`;
  const w=await csvSource(weeklyURL,['player_id','player_display_name','season','week','season_type','game_id','team','opponent_team','targets','carries','attempts'],r=>{
   if(number(r.season)!==season||r.season_type!=='REG')return;const game=games.get(r.game_id),team=canonicalTeam(r.team),opponent=canonicalTeam(r.opponent_team);if(!game||number(r.week)!==game.week||!team||!opponent||!((game.away===team&&game.home===opponent)||(game.home===team&&game.away===opponent)))return;
   weekly.push({gsisId:r.player_id,name:clean(r.player_display_name),season,week:game.week,team,opponent,date:game.date,safeAfter:game.safeAfter,gameId:game.id,targets:number(r.targets),carries:number(r.carries),attempts:number(r.attempts),targetShare:number(r.target_share),airYards:number(r.receiving_air_yards)});
  },get,now,audit);weeklyEntries.set(season,w);
  const t=await csvSource(ROOT+`stats_team/stats_team_week_${season}.csv`,['season','week','season_type','game_id','team','opponent_team','passing_yards','rushing_yards','attempts','carries'],r=>{const game=games.get(r.game_id),team=canonicalTeam(r.team),opponent=canonicalTeam(r.opponent_team);if(number(r.season)!==season||r.season_type!=='REG'||!game||game.week!==number(r.week)||!team||!opponent||!((game.home===team&&game.away===opponent)||(game.away===team&&game.home===opponent)))return;teamRows.push({season,week:game.week,team,opponent,gameId:game.id,date:game.date,safeAfter:game.safeAfter,passingYards:number(r.passing_yards),rushingYards:number(r.rushing_yards),passAttempts:number(r.attempts),rushAttempts:number(r.carries)});},get,now,audit);teamEntries.set(season,t);
  const s=await csvSource(ROOT+`snap_counts/snap_counts_${season}.csv`,['game_id','season','game_type','team','pfr_player_id','offense_snaps','offense_pct'],r=>{const game=games.get(r.game_id),team=canonicalTeam(r.team);if(number(r.season)!==season||r.game_type!=='REG'||!game||!team||![game.home,game.away].includes(team))return;snapRows.push({season,gameId:game.id,team,pfrId:r.pfr_player_id,offenseSnaps:number(r.offense_snaps),offenseSnapShare:number(r.offense_pct)});},get,now,audit);snapEntries.set(season,s);
 }
 const ordered=rows=>rows.sort((a,b)=>b.date.localeCompare(a.date)||b.week-a.week),groupedWeekly=new Map();for(const r of weekly){const key=r.gsisId+':'+r.season+':'+r.team;if(!groupedWeekly.has(key))groupedWeekly.set(key,[]);groupedWeekly.get(key).push(r);}
 const enrichedPlayers=sourcePlayers.map(p=>{
  if(p.league!=='nfl')return {...p};const at=Date.parse(p.fixtureAt),team=canonicalTeam(p.teamName);if(!Number.isFinite(at)||at<=now||!team){status.playersUnmatched++;return {...p};}const season=currentSeason(at),idRows=idsByEspn.get(String(p.playerId));let identity=null;
  if(idRows?.size>1){status.ambiguousIdentities++;status.playersUnmatched++;return {...p};}
  if(idRows?.size===1)identity={...[...idRows.values()][0],method:'espn_id'};
  else{const name=clean(p.playerName),tokens=name.split(' ');if(tokens.length<2||tokens.some(x=>x.length===1)){status.playersUnmatched++;return {...p};}const matches=new Set(weekly.filter(r=>r.season===season&&r.team===team&&r.name===name&&r.safeAfter<Math.min(now,at)).map(r=>r.gsisId));if(matches.size!==1){if(matches.size>1)status.ambiguousIdentities++;status.playersUnmatched++;return {...p};}identity={gsisId:[...matches][0],pfrId:idsByGsis.get([...matches][0])?.pfrId||null,method:'exact_full_name_team_season'};}
  const all=ordered((groupedWeekly.get(identity.gsisId+':'+season+':'+team)||[]).filter(r=>r.safeAfter<Math.min(now,at))),dedup=new Map();for(const row of all){if(dedup.has(row.gameId)){status.playersUnmatched++;return {...p};}dedup.set(row.gameId,row);}const recent=[...dedup.values()].slice(0,8);if(!recent.length){status.playersUnmatched++;return {...p};}
  const matchingSnaps=identity.pfrId?snapRows.filter(r=>r.season===season&&r.pfrId===identity.pfrId&&r.team===team&&recent.some(w=>w.gameId===r.gameId)):[];const snapIds=new Set(),selectedSnaps=matchingSnaps.filter(r=>{if(snapIds.has(r.gameId))return false;snapIds.add(r.gameId);return true;});
  const sources=[weeklyEntries.get(season)?.url,IDS,SCHEDULE,...(selectedSnaps.length?[snapEntries.get(season)?.url]:[])].filter(Boolean),latest=recent[0].date;
  status.playersMatched++;if(!status.latestGameDate||latest>status.latestGameDate)status.latestGameDate=latest;
  const workload={...summary(recent,['targets','carries','attempts','targetShare','airYards']),offenseSnaps:mean(selectedSnaps.map(x=>x.offenseSnaps)),offenseSnapShare:mean(selectedSnaps.map(x=>x.offenseSnapShare))};
  return {...p,sources:[...new Set([...(p.sources||[]),...sources])],nflverse:{season,team,identity:{gsisId:identity.gsisId,method:identity.method},checkedAt:observedAt,dataUpdatedAt:weeklyEntries.get(season)?.dataUpdatedAt||null,latestGameDate:latest,games:recent.length,snapGames:selectedSnaps.length,meanPerGame:workload,recent:compactPlayerRows(recent),sources,attribution:ATTRIBUTION,note:NOTE}};
 });
 const enrichedFixtures=sourceFixtures.map(f=>{
  if(f.league!=='nfl'||!Array.isArray(f.teams)||f.teams.length!==2)return {...f};const at=Date.parse(f.date),season=currentSeason(at),teams=f.teams.map(t=>canonicalTeam(t.name));if(!Number.isFinite(at)||at<=now||teams.some(t=>!t)||teams[0]===teams[1])return {...f};
  const contexts=teams.map(team=>{const own=ordered(teamRows.filter(r=>r.season===season&&r.team===team&&r.safeAfter<Math.min(now,at))).slice(0,8),opposing=teamRows.filter(r=>r.season===season&&r.opponent===team&&own.some(x=>x.gameId===r.gameId)),scores=[...games.values()].filter(g=>g.season===season&&[g.home,g.away].includes(team)&&g.safeAfter<Math.min(now,at)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8);return {team,games:own.length,latestGameDate:own[0]?.date||scores[0]?.date||null,meanPerGame:{...summary(own,['passingYards','rushingYards','passAttempts','rushAttempts']),passingYardsAllowed:mean(opposing.map(x=>x.passingYards)),rushingYardsAllowed:mean(opposing.map(x=>x.rushingYards)),pointsScored:mean(scores.map(g=>g.home===team?g.homeScore:g.awayScore)),pointsAllowed:mean(scores.map(g=>g.home===team?g.awayScore:g.homeScore))}};});
  if(!contexts.some(t=>t.games))return {...f};status.fixturesEnriched++;for(const context of contexts){if(context.latestGameDate&&(!status.latestGameDate||context.latestGameDate>status.latestGameDate))status.latestGameDate=context.latestGameDate;}return {...f,nflverse:{season,checkedAt:observedAt,dataUpdatedAt:teamEntries.get(season)?.dataUpdatedAt||null,sources:[teamEntries.get(season)?.url,SCHEDULE].filter(Boolean),teams:contexts,attribution:ATTRIBUTION,note:'Historical last eight completed games per team; descriptive matchup context, not a calibrated prediction.'}};
 });
 status.datasets=audit.map(x=>({...x}));const needed=[scheduleEntry,...weeklyEntries.values(),...teamEntries.values()];status.state=needed.every(x=>x.status==='available')?(idsEntry.status==='available'&&[...snapEntries.values()].every(x=>x.status==='available')?'ready':'partial'):'partial';if(!status.playersMatched&&!status.fixturesEnriched)status.state='unavailable';
 return {players:enrichedPlayers,fixtures:enrichedFixtures,status,audit};
}
