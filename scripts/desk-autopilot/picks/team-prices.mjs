// The signed forecast job and the authenticated market scanner apply
// identical checks to both sides of a pregame ESPN price.
export const sports = {
  nba: ['basketball/nba', 'basketball'], nhl: ['hockey/nhl', 'hockey'],
  nfl: ['football/nfl', 'football'], cbb: ['basketball/mens-college-basketball', 'basketball', 50],
  cfb: ['football/college-football', 'football', 80]
};
export const leagues = new Map([
  ['NBA','nba'], ['NBA Cup','nba'], ['NHL','nhl'], ['NFL','nfl'],
  ['NCAA men’s basketball','cbb'], ["NCAA men's basketball",'cbb'], ['NCAAM','cbb'],
  ['NCAAB','cbb'], ['NCAA football','cfb'], ['NCAAF','cfb']
]);
export const maxAge = 120_000;
export const list = v => Array.isArray(v) ? v : [];
export const numeric = id => /^\d{1,18}$/.test(String(id ?? ''));
export function scoreboard(league, day) {
  const [path,,group] = sports[league];
  return 'https://site.api.espn.com/apis/site/v2/sports/' + path + '/scoreboard?dates=' +
    day.replaceAll('-','') + '&limit=500' + (group ? '&groups=' + group : '');
}
function scheduled(status) {
  return status?.name === 'STATUS_SCHEDULED' && status.state === 'pre' && status.completed === false &&
    !/postpon|cancel|delay|suspend|abandon|\bPPD\b|TBD/i.test([status.description,status.detail,status.shortDetail].join(' '));
}
// The fixture binder has already validated the original schedule. A fresh
// scoreboard must independently confirm both ESPN team IDs and the start.
function match(f, page, league) {
  const data = page?.data;
  if (!list(data?.leagues).some(l => l?.slug === sports[league][0].split('/')[1])) return;
  const matches = list(data.events).filter(e => String(e?.id) === String(f.espnEventId));
  if (matches.length !== 1) return;
  const e = matches[0], c = e.competitions?.[0], start = Date.parse(f.startsAt);
  if (!c || list(e.competitions).length !== 1 || String(c.id) !== String(e.id) ||
      Date.parse(e.date) !== start || Date.parse(c.date) !== start || e.timeValid === false ||
      c.timeValid === false || !scheduled(e.status?.type) || !scheduled(c.status?.type) ||
      (c.neutralSite === true) !== (f.order === 'vs') || list(c.competitors).length !== 2) return;
  const teams = {};
  for (const t of c.competitors) {
    const side = t?.homeAway;
    if (!['away','home'].includes(side) || teams[side] || !numeric(t.team?.id) ||
        String(t.id) !== String(t.team.id) || (t.score != null && Number(t.score) !== 0)) return;
    teams[side] = t.team;
  }
  const home = String(teams.home.id), away = String(teams.away.id);
  const reversed = home === String(f.awayTeamId) && away === String(f.homeTeamId);
  if (home === away || (reversed ? !c.neutralSite : home !== String(f.homeTeamId) || away !== String(f.awayTeamId))) return;
  return {teams, reversed, competition:c, start, league};
}
function listed(row) {
  return row && row.suspended!==true && row.closed!==true && row.live!==true && row.available!==false;
}
function sportsbook(game) {
  const rows = list(game.competition.odds).filter(r => /^Draft ?Kings$/i.test(r?.provider?.name));
  if (rows.length !== 1) return;
  const row = rows[0];
  if (row.provider.id != null && String(row.provider.id)!=='100') return;
  if (!listed(row)) return;
  if (['away','home'].some(side=>String(row[side+'TeamOdds']?.team?.id)!==String(game.teams[side].id))) return;
  return row;
}
function american(quote) {
  const raw=typeof quote?.odds==='string' ? quote.odds.replace('−','-') : '';
  if (!/^[+-][1-9]\d{2,5}$/.test(raw) || Math.abs(Number(raw))>100000 || !listed(quote)) return;
  return Number(raw);
}
function lineFor(game, page, row) {
  if (!listed(row?.pointSpread) || (row.pointSpread.displayName!=null &&
      !/^(spread|puck line|point spread)$/i.test(row.pointSpread.displayName))) return;
  const points = {};
  for (const side of ['away','home']) {
    const entry = row[side+'TeamOdds'], q = row.pointSpread?.[side]?.close;
    const line = String(q?.line ?? '').replace('−','-');
    if (!/^[+-]\d{1,3}(?:\.\d+)?$/.test(line) || !american(q)) return;
    const n = Number(line);
    if (!n || !Number.isSafeInteger(n*2) || Math.abs(n) > (game.league === 'nhl' ? 10 : 100) ||
        (entry.favorite != null && entry.favorite !== (n < 0)) ||
        (entry.underdog != null && entry.underdog !== (n > 0))) return;
    points[side] = n;
  }
  if (points.away !== -points.home || (row.spread != null && row.spread !== points.home)) return;
  return {homePoints:game.reversed ? points.away : points.home, provider:'ESPN / DraftKings',
    source:page.url,observedAt:page.observedAt};
}
// ESPN's "close" snapshot is the currently posted price on a scheduled game.
// A missing or OFF side invalidates the pair. Never substitute the opener,
// another market's quote, a midpoint, or an assumed standard spread price.
function offeredPair(f, game, page, row, kind, line) {
  const spread=kind==='spread', market=spread ? row?.pointSpread : row?.moneyline;
  if (!listed(market) || (spread && !line) || market.draw != null || market.tie != null ||
      (!spread && market.displayName!=null && !/^money ?line$/i.test(market.displayName)) ||
      !f.awayCode || !f.homeCode || f.awayCode===f.homeCode) return [];
  const pair=[];
  for (const side of ['away','home']) {
    const original=game.reversed ? (side==='home'?'away':'home') : side;
    const quote=market[original]?.close, americanOdds=american(quote);
    if (!americanOdds || (!spread && quote.line!=null)) return [];
    const tags=quote.link?.tracking?.tags;
    if (tags && ((tags.gameId!=null && String(tags.gameId)!==String(f.espnEventId)) ||
        (tags.league!=null && tags.league!==sports[game.league][0].split('/')[1]) ||
        (tags.betSide!=null && tags.betSide!=='none' && tags.betSide!==original))) return [];
    // Gross payout per unit staked, including returned stake. The sportsbook
    // margin is already embedded in these prices. No exchange fee or rebate.
    const decimalOdds=americanOdds<0 ? 1+100/(-americanOdds) : 1+americanOdds/100;
    pair.push({kind,team:f[side+'Code'],points:spread ? (side==='home'?line.homePoints:-line.homePoints) : null,
      americanOdds,decimalOdds,provider:'ESPN / DraftKings',source:page.url,observedAt:page.observedAt});
  }
  // Same two-outcome plausibility bounds as the paper portfolio.
  const implied=1/pair[0].decimalOdds+1/pair[1].decimalOdds;
  return implied>=.999 && implied<=1.30 ? pair : [];
}

export function teamPrices(f,page,league=leagues.get(f.league)){
  if(!league||!page||f.state!=='scheduled')return;
  const game=match(f,page,league);
  if(!game)return;
  const row=sportsbook(game),line=lineFor(game,page,row);
  return {game,line,offers:[...offeredPair(f,game,page,row,'straight_up'),...offeredPair(f,game,page,row,'spread',line)]};
}

// Never turn a cached response into a new price by resetting its age.
export function priceObservation(headers,at){
  const date=headers?.get('date'),age=headers?.get('age');
  if(!date||/^(stale|updating)$/i.test(headers.get('cf-cache-status')??''))return;
  const seen=Math.min(at,Date.parse(date),at-Number(age??0)*1000);
  if(!Number.isFinite(seen)||seen<at-maxAge||(age!=null&&!/^\d+$/.test(age))||Date.parse(date)>at+5000)return;
  return new Date(seen).toISOString();
}
