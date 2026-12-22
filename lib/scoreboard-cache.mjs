const visible=new Set(["live","final"]);
const time=s=>typeof s==="string"&&s.endsWith("Z")?Date.parse(s):NaN;
const points=n=>Number.isSafeInteger(n)&&n>=0&&n<=300;
export function scoreSnapshot(fixture, row, now=Date.now()) {
  if(!fixture||!row||String(row.id)!==String(fixture.id)||row.away!==fixture.away||row.home!==fixture.home) return null;
  if(!Number.isFinite(time(fixture.start))||time(fixture.start)!==time(row.start)||!Number.isFinite(now)) return null;
  if(!["scheduled","live","final","delayed","postponed","canceled","suspended"].includes(row.state))return null;
  if(visible.has(row.state)&&(!(now>=time(row.start))||!points(row.awayScore)||!points(row.homeScore)))return null;
  if(row.state==="final"){
    const cap=({nba:240,ncaam:240,nhl:30,nfl:120,ncaaf:160})[fixture.league]??300;
    if((row.awayScore===row.homeScore&&fixture.league!=="nfl")||
       Math.max(row.awayScore,row.homeScore)>cap||(cap===240&&Math.min(row.awayScore,row.homeScore)===0))return null;
  }
  return {id:String(row.id),start:row.start,away:row.away,home:row.home,state:row.state,
    ...(row.state==="live"&&row.phase?{phase:row.phase}:{}),
    ...(row.state==="live"&&row.chance?{chance:row.chance}:{}),
    awayScore:visible.has(row.state)?row.awayScore:null,homeScore:visible.has(row.state)?row.homeScore:null,checkedAt:new Date(now).toISOString()};
}
// Cached score display does not settle a pick. Settlement requires the existing
// pregame receipt and an independently checked official final after the grading cutoff.
export function mergeScore(previous,next) {
  if(!next) return previous??null;
  if(!previous)return next;
  if(time(next.checkedAt)<=time(previous.checkedAt))return previous;
  if(previous.state==="final"&&next.state!=="final")return previous;
  if(previous.state==="live"&&next.state==="scheduled")return previous;
  return next;
}
export function readBatch(fixtures, rows, previous, now) {
  const byId=new Map();
  for(const row of rows){if(!row?.id)continue; const k=String(row.id); if(byId.has(k))byId.set(k,null); else byId.set(k,row)}
  return Object.fromEntries(fixtures.map(f=>[String(f.id),mergeScore(previous[String(f.id)],scoreSnapshot(f,byId.get(String(f.id)),now))]));
}
export function nbaGame(d) {
  const display=String(d?.gameStatusText??"");
  const state=d?.gameStatus===3&&/^Final(?:\/\d*OT)?$/i.test(display)?"final":d?.gameStatus===2?"live":d?.gameStatus===1&&/^[0-9]/.test(display)?"scheduled":null;
  return state?{id:d.gameId,start:d.gameTimeUtc,away:d.awayTeam?.teamTricode,home:d.homeTeam?.teamTricode,awayScore:d.awayTeam?.score,homeScore:d.homeTeam?.score,state}:null;
}
export function nhlGame(d) {
  const state=d?.gameScheduleState==="PPD"?"postponed":d?.gameScheduleState==="CNCL"?"canceled":({LIVE:"live",CRIT:"live",OFF:"final",FINAL:"final",PRE:"scheduled",FUT:"scheduled"})[d?.gameState];
  return state?{id:d.id,start:d.startTimeUTC,away:d.awayTeam?.abbrev,home:d.homeTeam?.abbrev,awayScore:d.awayTeam?.score,homeScore:d.homeTeam?.score,state}:null;
}
// One atomic claim per league/date even when several isolates refresh together.
export const claimSql=`INSERT INTO desk_score_pilot (id,due_at)
  VALUES (?,?) ON CONFLICT(id) DO UPDATE SET due_at=excluded.due_at
  WHERE desk_score_pilot.due_at<=? RETURNING id`;
export const commitSql=`UPDATE desk_score_pilot SET due_at=?,payload=?
  WHERE id=? AND due_at=?`;
export const ddl=`CREATE TABLE desk_score_pilot(id TEXT PRIMARY KEY NOT NULL,due_at INTEGER DEFAULT 0 NOT NULL,payload TEXT DEFAULT '{}' NOT NULL)`;
export async function refreshBatch({db,key,fixtures,fetchRows,now=Date.now(),intervalMs=60000,nextStart=Infinity}) {
  if(typeof key!=="string"||!/^((nba|nhl|nfl|ncaaf|ncaam):\d{4}-\d{2}-\d{2})$/.test(key)||!fixtures.length)throw Error("Unsupported scoreboard");
  key="desk-scoreboard-v1:"+key;
  const bind=(q,...args)=>db.prepare(q).bind(...args);
  const lookup=async()=>await bind("SELECT due_at,payload FROM desk_score_pilot WHERE id=?",key).first();

  // Claim doubles as a lease, set beyond all response timeouts. A stale writer
  // is not allowed to overwrite the generation from a later claim.
  const lease=now+Math.max(30000,intervalMs);
  const owner=await bind(claimSql,key,lease,now).first();
  const raw=(await lookup())?.payload;
  const prior=raw?JSON.parse(raw):null;
  if(!owner)return {state:prior?.failedAt?"stale":"cache",snapshot:prior};
  let detail="upstream_request_failed";
  try {
    const rows=await fetchRows();
    detail="no_exact_matches";
    if(!Array.isArray(rows)||!rows.length)throw Error("Source unavailable");
    const matches=readBatch(fixtures, rows, prior?.games??{}, now);
    if(!Object.values(matches).some(g=>g?.checkedAt===new Date(now).toISOString()))throw Error("No fresh exact fixtures");
    const snapshot={games:matches,checkedAt:new Date(now).toISOString()};
    detail="cache_write_failed";
    const wait=fixtures.every(f=>matches[String(f.id)]?.state==="final")?Math.max(intervalMs,Math.min(15*60_000,nextStart-now-30_000)):intervalMs;
    await bind(commitSql,now+wait,JSON.stringify(snapshot),key,lease).run();
    return {state:"refreshed",snapshot};
  } catch {
    const snapshot={...prior,failedAt:new Date(now).toISOString()};
    await bind(commitSql,now+Math.max(30_000,intervalMs),JSON.stringify(snapshot),key,lease).run();
    return {state:"stale",snapshot,detail};
  }
}
