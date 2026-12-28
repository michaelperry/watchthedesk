// A contract may list an earlier start than the signed ESPN fixture. Preserve
// both instants. Only the league's schedule AND Gamecenter can bind them.
const pacific=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',dateStyle:'short'});
const eastern=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',dateStyle:'short'});
const sides=['away','home'];
const club=code=>({SJ:'SJS',LA:'LAK',NJ:'NJD',TB:'TBL'})[code]??code;
const rows=x=>Array.isArray(x)?x:[];
const one=(list,test)=>{const matches=rows(list).filter(test);return matches.length===1?matches[0]:null;};
const earlier=(start,espn)=>espn-start===3600000&&pacific.format(start)===pacific.format(espn)&&
  eastern.format(start)===eastern.format(espn);
const gameId=id=>/^20\d{8}$/.test(String(id));
export const nhlRead=u=>u.origin==='https://api-web.nhle.com'&&!u.username&&!u.password&&!u.search&&!u.hash&&
  /^\/v1\/(?:schedule\/\d{4}-\d{2}-\d{2}|gamecenter\/20\d{8}\/landing)$/.test(u.pathname);

function sameGame(row,f,scheduled){
  if(!row||!gameId(row.id)||row.id!==scheduled.id||row.gameScheduleState!=='OK'||row.neutralSite===true||
      !(f.state==='live'?['LIVE','CRIT']:['FUT','PRE']).includes(row.gameState)||
      !row.venue?.default||row.venue.default!==scheduled.venue?.default||
      !/Z$/.test(row.startTimeUTC)||Date.parse(row.startTimeUTC)!==Date.parse(scheduled.startTimeUTC)||
      row.awayTeam?.id===row.homeTeam?.id)return false;
  return sides.every(side=>{
    const team=row[side+'Team'];
    return team&&Number.isSafeInteger(team.id)&&team.id===scheduled[side+'Team']?.id&&
      team.abbrev===club(f[side+'Code'])&&team.placeName?.default+' '+team.commonName?.default===f[side];
  });
}

// Only today's authenticated trading paths use this. A failed read never
// changes a fixture, widens a matching tolerance, or delays a cutoff.
export async function nhlMarketTimes(games,read,now){
  const day=pacific.format(now),result=new Map();
  const eligible=games.filter(f=>f.league==='nhl'&&f.order==='at'&&f.id==='nhl-espn-'+f.espnEventId&&
    /^\d+$/.test(f.espnEventId)&&String(f.sourceFixtureId)===String(f.espnEventId)&&
    sides.every(s=>/^[A-Z]{2,4}$/.test(f[s+'Code'])&&/^\d+$/.test(f[s+'TeamId']))&&
    f.awayCode!==f.homeCode&&String(f.awayTeamId)!==String(f.homeTeamId)&&
    pacific.format(Date.parse(f.startsAt))===day&&eastern.format(Date.parse(f.startsAt))===day);
  if(!eligible.length)return result;
  const base='https://api-web.nhle.com/v1/';
  const week=await read(base+'schedule/'+day);
  const slate=one(week?.gameWeek,d=>d?.date===day)?.games;
  const checks=[];
  for(const f of eligible){
    const codes=sides.map(s=>club(f[s+'Code']));
    const row=one(slate,r=>sides.some(s=>codes.includes(r?.[s+'Team']?.abbrev)));
    if(!row||row.neutralSite!==false||!earlier(Date.parse(row.startTimeUTC),Date.parse(f.startsAt))||
      !sameGame(row,f,row)||!one(slate,r=>r?.id===row.id))continue;
    checks.push({row,f});
  }
  await Promise.all(checks.slice(0,4).map(async({row,f})=>{
    const game=await read(base+'gamecenter/'+row.id+'/landing');
    if(game?.gameDate!==day||!sameGame(game,f,row))return;
    result.set(f.id,{gameId:row.id,startsAt:new Date(row.startTimeUTC).toISOString(),
      awayCode:club(f.awayCode),homeCode:club(f.homeCode)});
  }));
  return result;
}

// Contract time is used for price freshness and order expiry. ESPN time
// stays on the game evidence for schedule checks, scores and receipt replay.
export function gameTimeMatches(p,g=p?.game){
  const start=Date.parse(p?.startsAt),espn=Date.parse(g?.date),clock=g?.nhlClock;
  if(!clock)return Number.isFinite(start)&&start===espn;
  return p?.league==='nhl'&&g.league==='nhl'&&g.fixtureId===p.fixtureId&&
    p.fixtureId==='nhl-espn-'+g.espnEventId&&/^\d+$/.test(g.espnEventId)&&gameId(clock.gameId)&&
    earlier(start,espn)&&Date.parse(clock.startsAt)===start&&clock.awayCode!==clock.homeCode&&
    sides.every(s=>/^[A-Z]{3}$/.test(clock[s+'Code'])&&one(g.teams,t=>t?.side===s)?.name===p[s]);
}

export function fixtureTimeMatches(p,f){
  const g=p.game;
  if(!g?.nhlClock)return Date.parse(f.startsAt)===Date.parse(p.startsAt);
  return gameTimeMatches(p)&&f.league==='NHL'&&f.id===p.fixtureId&&f.order==='at'&&
    String(f.espnEventId)===String(g.espnEventId)&&Date.parse(f.startsAt)===Date.parse(g.date)&&
    sides.every(s=>club(f[s+'Code'])===g.nhlClock[s+'Code']&&f[s]===p[s]&&
      String(f[s+'TeamId'])===String(one(g.teams,t=>t?.side===s)?.id));
}
