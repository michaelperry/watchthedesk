// Historical NFL workload and matchup evidence. No FTN data, live participation,
// projections, probabilities, credentials or wager execution.
const ROOT='https://github.com/nflverse/nflverse-data/releases/download/';
const IDS=ROOT+'players/players.csv',SCHEDULE='https://raw.githubusercontent.com/nflverse/nfldata/master/data/games.csv';
const MAX_BYTES=32*1024*1024;
const ATTRIBUTION='nflverse (CC BY 4.0; https://github.com/nflverse)';
const NOTE='Historical completed current-team games only; no current participation, routes or projected workload. Same-day games omitted. Unknown stats stay null; incomplete meanPerGame fields stay null. meanObservedPerGame uses observedCounts only.';
const WORKLOAD_FIELDS=['targets','carries','attempts','targetShare','airYards','offenseSnaps','offenseSnapShare'];
const ESPN_STAT_KEYS={targets:'targets',carries:'rushing_attempts',attempts:'passing_attempts'};
const SAMPLE_BASIS='Last eight completed current-team games with positive offensive snaps or a verified weekly stats row. Missing weekly stats use only exact ESPN game/team/opponent/date matches; missing is never assumed zero.';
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
function compactPlayerRows(rows){return rows.slice(0,8).map(r=>({date:r.date,week:r.week,opponent:r.opponent,targets:r.targets,carries:r.carries,attempts:r.attempts,targetShare:r.targetShare,airYards:r.airYards,weekly:r.weekly,espn:r.espn}));}
const easternDate=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
function nflCalendarDate(ms){const parts=Object.fromEntries(easternDate.formatToParts(new Date(ms)).filter(p=>['year','month','day'].includes(p.type)).map(p=>[p.type,p.value]));return `${parts.year}-${parts.month}-${parts.day}`;}
function espnGameFor(profile,game,team,cutoff){
 const expectedOpponent=game.home===team?game.away:game.home,expectedSide=game.home===team?'home':'away';
 const matches=(Array.isArray(profile.games)?profile.games:[]).filter(row=>{
  const at=Date.parse(row.date);return Number.isFinite(at)&&at<cutoff&&String(profile.teamId??'')!==''&&String(row.teamId??'')===String(profile.teamId)&&canonicalTeam(row.opponent)===expectedOpponent&&nflCalendarDate(at)===game.date&&(!game.espnId||String(row.eventId??'')===game.espnId)&&(!row.homeAway||row.homeAway===expectedSide);
 });return matches.length===1?matches[0]:null;
}

export async function collectNflverseEvidence(fixtures,players,get=fetch,now=Date.now()){
 const observedAt=stamp(now),audit=[],status={state:'not_applicable',methodVersion:'participation-v2',scoringMethodVersion:'exact-game-scoring-v1',checkedAt:observedAt,attribution:ATTRIBUTION,playersMatched:0,playersUnmatched:0,ambiguousIdentities:0,scoringProfilesEnriched:0,scoringGamesEnriched:0,scoringStatsFilled:0,scoringConflicts:0,fixturesEnriched:0,latestGameDate:null,datasets:[],notes:[NOTE]};
 const sourceFixtures=Array.isArray(fixtures)?fixtures:[],sourcePlayers=Array.isArray(players)?players:[],nflFixtures=sourceFixtures.filter(f=>f.league==='nfl'&&Number.isFinite(Date.parse(f.date))&&Date.parse(f.date)>now);
 if(!nflFixtures.length)return {players:sourcePlayers.map(p=>({...p})),fixtures:sourceFixtures.map(f=>({...f})),status,audit};
 const seasons=[...new Set(nflFixtures.map(f=>currentSeason(Date.parse(f.date))))];status.seasons=seasons;
 // Seven-day scenarios cannot span more than two season years. Fail closed on a
 // malformed broad request instead of making unbounded historical downloads.
 if(seasons.length>2){status.state='unavailable';status.reason='season_scope';return {players:sourcePlayers.map(p=>({...p})),fixtures:sourceFixtures.map(f=>({...f})),status,audit};}
 const requestedIds=new Set(sourcePlayers.filter(p=>p.league==='nfl').map(p=>String(p.playerId))),idsByEspn=new Map(),pfrByGsis=new Map(),gsisByPfr=new Map();
 const idsEntry=await csvSource(IDS,['gsis_id','espn_id','pfr_id'],r=>{const row={gsisId:r.gsis_id,pfrId:r.pfr_id,espnId:r.espn_id};if(!row.gsisId)return;if(row.pfrId){if(!pfrByGsis.has(row.gsisId))pfrByGsis.set(row.gsisId,new Set());pfrByGsis.get(row.gsisId).add(row.pfrId);if(!gsisByPfr.has(row.pfrId))gsisByPfr.set(row.pfrId,new Set());gsisByPfr.get(row.pfrId).add(row.gsisId);}if(!requestedIds.has(r.espn_id))return;if(!idsByEspn.has(row.espnId))idsByEspn.set(row.espnId,new Map());idsByEspn.get(row.espnId).set(row.gsisId,row);},get,now,audit);
 const pfrFor=gsis=>{const options=pfrByGsis.get(gsis);if(options?.size!==1)return null;const pfr=[...options][0];return gsisByPfr.get(pfr)?.size===1?pfr:null;};
 const games=new Map(),scheduleEntry=await csvSource(SCHEDULE,['game_id','season','game_type','week','gameday','away_team','home_team','away_score','home_score','result'],r=>{
  const season=number(r.season),date=Date.parse(r.gameday+'T00:00:00Z');if(!seasons.includes(season)||r.game_type!=='REG'||!Number.isInteger(number(r.week))||!Number.isFinite(date)||number(r.away_score)===null||number(r.home_score)===null||number(r.result)===null)return;
  // A final-score row and a fully elapsed NFL calendar day are required. This
  // intentionally excludes same-day/live games, including late US kickoffs.
  if(date+36*3600000>=now)return;const away=canonicalTeam(r.away_team),home=canonicalTeam(r.home_team);if(!away||!home||away===home||games.has(r.game_id))return;
  games.set(r.game_id,{id:r.game_id,espnId:/^\d+$/.test(r.espn||'')?r.espn:null,season,type:'REG',week:number(r.week),date:new Date(date).toISOString().slice(0,10),safeAfter:date+36*3600000,away,home,awayScore:number(r.away_score),homeScore:number(r.home_score)});
 },get,now,audit);
 if(scheduleEntry.status!=='available'){status.state='unavailable';status.reason='completed_schedule_unavailable';status.datasets=audit.map(x=>({...x}));return {players:sourcePlayers.map(p=>({...p})),fixtures:sourceFixtures.map(f=>({...f})),status,audit};}
 const weekly=[],teamRows=[],snapRows=[],weeklyEntries=new Map(),teamEntries=new Map(),snapEntries=new Map();
 for(const season of seasons){
  const weeklyURL=ROOT+`stats_player/stats_player_week_${season}.csv`;
  const w=await csvSource(weeklyURL,['player_id','player_display_name','season','week','season_type','game_id','team','opponent_team','targets','carries','attempts'],r=>{
   if(number(r.season)!==season||r.season_type!=='REG')return;const game=games.get(r.game_id),team=canonicalTeam(r.team),opponent=canonicalTeam(r.opponent_team);if(!game||number(r.week)!==game.week||!team||!opponent||!((game.away===team&&game.home===opponent)||(game.home===team&&game.away===opponent)))return;
   weekly.push({gsisId:r.player_id,name:clean(r.player_display_name),position:r.position_group||r.position,season,week:game.week,team,opponent,date:game.date,safeAfter:game.safeAfter,gameId:game.id,targets:number(r.targets),carries:number(r.carries),attempts:number(r.attempts),targetShare:number(r.target_share),airYards:number(r.receiving_air_yards),rushingTds:number(r.rushing_tds),receivingTds:number(r.receiving_tds)});
  },get,now,audit);weeklyEntries.set(season,w);
  const t=await csvSource(ROOT+`stats_team/stats_team_week_${season}.csv`,['season','week','season_type','game_id','team','opponent_team','passing_yards','rushing_yards','attempts','carries'],r=>{const game=games.get(r.game_id),team=canonicalTeam(r.team),opponent=canonicalTeam(r.opponent_team);if(number(r.season)!==season||r.season_type!=='REG'||!game||game.week!==number(r.week)||!team||!opponent||!((game.home===team&&game.away===opponent)||(game.away===team&&game.home===opponent)))return;teamRows.push({season,week:game.week,team,opponent,gameId:game.id,date:game.date,safeAfter:game.safeAfter,passingYards:number(r.passing_yards),rushingYards:number(r.rushing_yards),passAttempts:number(r.attempts),rushAttempts:number(r.carries)});},get,now,audit);teamEntries.set(season,t);
  const s=await csvSource(ROOT+`snap_counts/snap_counts_${season}.csv`,['game_id','season','game_type','team','pfr_player_id','offense_snaps','offense_pct'],r=>{const game=games.get(r.game_id),team=canonicalTeam(r.team);if(number(r.season)!==season||r.game_type!=='REG'||!game||!team||![game.home,game.away].includes(team))return;snapRows.push({season,gameId:game.id,team,pfrId:r.pfr_player_id,offenseSnaps:number(r.offense_snaps),offenseSnapShare:number(r.offense_pct)});},get,now,audit);snapEntries.set(season,s);
 }
 const ordered=rows=>rows.sort((a,b)=>b.date.localeCompare(a.date)||b.week-a.week),groupedWeekly=new Map();for(const r of weekly){const key=r.gsisId+':'+r.season+':'+r.team;if(!groupedWeekly.has(key))groupedWeekly.set(key,[]);groupedWeekly.get(key).push(r);}
 const enrichedPlayers=sourcePlayers.map(p=>{
  if(p.league!=='nfl')return {...p};const at=Date.parse(p.fixtureAt),team=canonicalTeam(p.teamName);if(!Number.isFinite(at)||at<=now||!team){status.playersUnmatched++;return {...p};}const season=currentSeason(at),idRows=idsByEspn.get(String(p.playerId));let identity=null;
  if(idRows?.size>1){status.ambiguousIdentities++;status.playersUnmatched++;return {...p};}
  if(idRows?.size===1)identity={...[...idRows.values()][0],method:'espn_id'};
  else{const name=clean(p.playerName),tokens=name.split(' ');if(tokens.length<2||tokens.some(x=>x.length===1)){status.playersUnmatched++;return {...p};}const matches=new Set(weekly.filter(r=>r.season===season&&r.team===team&&r.name===name&&r.safeAfter<Math.min(now,at)).map(r=>r.gsisId));if(matches.size!==1){if(matches.size>1)status.ambiguousIdentities++;status.playersUnmatched++;return {...p};}identity={gsisId:[...matches][0],method:'exact_full_name_team_season'};}
  identity.pfrId=pfrFor(identity.gsisId);const cutoff=Math.min(now,at),all=(groupedWeekly.get(identity.gsisId+':'+season+':'+team)||[]).filter(r=>r.safeAfter<cutoff),weeklyByGame=new Map();
  for(const row of all){if(weeklyByGame.has(row.gameId)){status.playersUnmatched++;return {...p};}weeklyByGame.set(row.gameId,row);}
  // QB game logs commonly omit the receiving-TD column entirely. A missing
  // component is not zero. Supplement only observed NFLverse scoring pairs on
  // an exact current-team completed ESPN game, retaining per-game provenance.
  const scoringFills=new Map();for(const weekly of weeklyByGame.values()){
   if(weekly.position!=='QB'||!Number.isSafeInteger(weekly.rushingTds)||weekly.rushingTds<0||!Number.isSafeInteger(weekly.receivingTds)||weekly.receivingTds<0)continue;
   const game=games.get(weekly.gameId);if(!game.espnId)continue;const original=espnGameFor(p,game,team,cutoff);if(!original)continue;
   const stats={...(original.stats||{})},scoringFields=['anytime_touchdowns','two_plus_touchdowns'],total=weekly.rushingTds+weekly.receivingTds,fields=scoringFields.filter(field=>stats[field]===null||stats[field]===undefined);if(!fields.length)continue;
   if(scoringFields.some(field=>typeof stats[field]==='number'&&Number.isFinite(stats[field])&&stats[field]!==total)){status.scoringConflicts++;continue;}
   for(const field of fields)stats[field]=weekly.rushingTds+weekly.receivingTds;
   scoringFills.set(original,{...original,stats,statsProvenance:{provider:'nflverse',source:weeklyEntries.get(season).url,fields,basis:'Observed rushing_tds + receiving_tds; passing TDs excluded.',nflverseGameId:weekly.gameId,checkedAt:observedAt}});
  }
  const matchingSnaps=identity.pfrId?snapRows.filter(r=>r.season===season&&r.pfrId===identity.pfrId&&r.team===team&&games.get(r.gameId)?.safeAfter<cutoff):[],snapsByGame=new Map();
  for(const row of matchingSnaps){if(snapsByGame.has(row.gameId)){status.playersUnmatched++;return {...p};}snapsByGame.set(row.gameId,row);}
  // Weekly CSVs omit some active zero-stat games. Form the window from verified
  // participation before choosing eight games, instead of conditioning on stats.
  const participatingIds=new Set([...weeklyByGame.keys(),...matchingSnaps.filter(r=>r.offenseSnaps>0).map(r=>r.gameId)]),recent=ordered([...participatingIds].map(id=>{const game=games.get(id),weekly=weeklyByGame.get(id),snap=snapsByGame.get(id),espn=espnGameFor(p,game,team,cutoff),row={date:game.date,week:game.week,opponent:game.home===team?game.away:game.home,gameId:id,weekly:!!weekly,espn:false};
   for(const field of WORKLOAD_FIELDS){row[field]=weekly?.[field]??snap?.[field]??null;const key=ESPN_STAT_KEYS[field],value=key?espn?.stats?.[key]:null;if(row[field]===null&&typeof value==='number'&&Number.isFinite(value)){row[field]=value;row.espn=true;}}
   return row;
  })).slice(0,8);if(!recent.length){status.playersUnmatched++;return {...p};}
  const snapGames=recent.filter(r=>snapsByGame.has(r.gameId)).length,espnFilledGames=recent.filter(r=>r.espn).length,espnSource=espnFilledGames?(p.sources||[]).find(url=>typeof url==='string'&&url.startsWith('https://site.web.api.espn.com/')&&url.includes('/gamelog'))||(p.sources||[]).find(url=>typeof url==='string'&&url.startsWith('https://www.espn.com/')&&url.includes('/gamelog/')):null;
  const sources=[weeklyEntries.get(season)?.status==='available'?weeklyEntries.get(season).url:null,idsEntry.status==='available'?IDS:null,SCHEDULE,...(snapGames?[snapEntries.get(season)?.url]:[]),espnSource].filter(Boolean),latest=recent[0].date;
  status.playersMatched++;if(!status.latestGameDate||latest>status.latestGameDate)status.latestGameDate=latest;
  if(scoringFills.size){status.scoringProfilesEnriched++;status.scoringGamesEnriched+=scoringFills.size;status.scoringStatsFilled+=[...scoringFills.values()].reduce((n,g)=>n+g.statsProvenance.fields.length,0);}
  const observedCounts=Object.fromEntries(WORKLOAD_FIELDS.map(field=>[field,recent.filter(r=>typeof r[field]==='number'&&Number.isFinite(r[field])).length])),meanObservedPerGame=summary(recent,WORKLOAD_FIELDS),meanPerGame=Object.fromEntries(WORKLOAD_FIELDS.map(field=>[field,observedCounts[field]===recent.length?meanObservedPerGame[field]:null]));
  return {...p,games:Array.isArray(p.games)?p.games.map(game=>scoringFills.get(game)||game):p.games,sources:[...new Set([...(p.sources||[]),...sources])],nflverse:{season,team,identity:{gsisId:identity.gsisId,method:identity.method},checkedAt:observedAt,dataUpdatedAt:weeklyEntries.get(season)?.dataUpdatedAt||null,latestGameDate:latest,games:recent.length,weeklyGames:recent.filter(r=>r.weekly).length,snapGames,espnFilledGames,scoringFilledGames:scoringFills.size,sampleBasis:SAMPLE_BASIS,meanPerGame,meanObservedPerGame,observedCounts,recent:compactPlayerRows(recent),sources,attribution:ATTRIBUTION,note:NOTE}};
 });
 const enrichedFixtures=sourceFixtures.map(f=>{
  if(f.league!=='nfl'||!Array.isArray(f.teams)||f.teams.length!==2)return {...f};const at=Date.parse(f.date),season=currentSeason(at),teams=f.teams.map(t=>canonicalTeam(t.name));if(!Number.isFinite(at)||at<=now||teams.some(t=>!t)||teams[0]===teams[1])return {...f};
  const contexts=teams.map(team=>{const own=ordered(teamRows.filter(r=>r.season===season&&r.team===team&&r.safeAfter<Math.min(now,at))).slice(0,8),opposing=teamRows.filter(r=>r.season===season&&r.opponent===team&&own.some(x=>x.gameId===r.gameId)),scores=[...games.values()].filter(g=>g.season===season&&[g.home,g.away].includes(team)&&g.safeAfter<Math.min(now,at)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8);return {team,games:own.length,latestGameDate:own[0]?.date||scores[0]?.date||null,meanPerGame:{...summary(own,['passingYards','rushingYards','passAttempts','rushAttempts']),passingYardsAllowed:mean(opposing.map(x=>x.passingYards)),rushingYardsAllowed:mean(opposing.map(x=>x.rushingYards)),pointsScored:mean(scores.map(g=>g.home===team?g.homeScore:g.awayScore)),pointsAllowed:mean(scores.map(g=>g.home===team?g.awayScore:g.homeScore))}};});
  if(!contexts.some(t=>t.games))return {...f};status.fixturesEnriched++;for(const context of contexts){if(context.latestGameDate&&(!status.latestGameDate||context.latestGameDate>status.latestGameDate))status.latestGameDate=context.latestGameDate;}return {...f,nflverse:{season,checkedAt:observedAt,dataUpdatedAt:teamEntries.get(season)?.dataUpdatedAt||null,sources:[teamEntries.get(season)?.url,SCHEDULE].filter(Boolean),teams:contexts,attribution:ATTRIBUTION,note:'Historical last eight completed games per team; descriptive matchup context, not a calibrated prediction.'}};
 });
 status.datasets=audit.map(x=>({...x}));const needed=[scheduleEntry,...weeklyEntries.values(),...teamEntries.values()];status.state=needed.every(x=>x.status==='available')?(idsEntry.status==='available'&&[...snapEntries.values()].every(x=>x.status==='available')?'ready':'partial'):'partial';if(!status.playersMatched&&!status.fixturesEnriched)status.state='unavailable';
 return {players:enrichedPlayers,fixtures:enrichedFixtures,status,audit};
}
