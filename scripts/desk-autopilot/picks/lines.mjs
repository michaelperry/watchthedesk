// Public pregame snapshots. Midpoints remain separate from side-specific
// sportsbook prices. No credentials, trading, order or account APIs.
const sports = {
  nba: ['basketball/nba', 'basketball'], nhl: ['hockey/nhl', 'hockey'],
  nfl: ['football/nfl', 'football'], cbb: ['basketball/mens-college-basketball', 'basketball', 50],
  cfb: ['football/college-football', 'football', 80]
};
const leagues = new Map([
  ['NBA','nba'], ['NBA Cup','nba'], ['NHL','nhl'], ['NFL','nfl'],
  ['NCAA men’s basketball','cbb'], ["NCAA men's basketball",'cbb'], ['NCAAM','cbb'],
  ['NCAAB','cbb'], ['NCAA football','cfb'], ['NCAAF','cfb']
]);
const pm = 'https://gateway.polymarket.us';
const maxAge = 120_000;
const list = v => Array.isArray(v) ? v : [];
const iso = ms => new Date(ms).toISOString();
const numeric = id => /^\d{1,18}$/.test(String(id ?? ''));
const norm = s => typeof s === 'string' ? s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'') : '';
const pacific = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
function scoreboard(league, day) {
  const [path,,group] = sports[league];
  return 'https://site.api.espn.com/apis/site/v2/sports/' + path + '/scoreboard?dates=' +
    day.replaceAll('-','') + '&limit=500' + (group ? '&groups=' + group : '');
}
function scheduled(status) {
  return status?.name === 'STATUS_SCHEDULED' && status.state === 'pre' && status.completed === false &&
    !/postpon|cancel|delay|suspend|TBD/i.test([status.detail,status.shortDetail].join(' '));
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
function sameTeam(team, espn, league) {
  if (!team || team.league !== league) return false;
  // College abbreviations can collide. Require an exact school or full team
  // name. Professional teams often share a city, so never match the city alone.
  const valid = [espn.displayName];
  if (league === 'cbb' || league === 'cfb') valid.push(espn.location);
  const names = new Set(valid.map(norm).filter(Boolean));
  return [team.name,team.safeName].some(name => names.has(norm(name)));
}
function contract(game, events) {
  const {league,start,teams} = game;
  const matches = [];
  for (const {event:e,observedAt} of events) {
    if (Date.parse(e?.startTime) !== start || e.active !== true || e.closed !== false || e.archived ||
        e.liveStartTime || e.liveEndTime || e.period !== 'NS' || typeof e.slug !== 'string' ||
        !e.slug.startsWith(league+'-') || !/^[a-z0-9-]{5,100}$/.test(e.slug)) continue;
    const winners = list(e.markets).filter(m => m?.marketType === 'moneyline' &&
      m.sportsMarketType === sports[league][1]+'_team_full_game_winner');
    if (winners.length !== 1) continue;
    const m = winners[0], sides = list(m.marketSides);
    if (m.slug !== 'aec-'+e.slug || Date.parse(m.gameStartTime) !== start || m.active !== true ||
        (m.ep3Status != null && m.ep3Status !== 'OPEN') ||
        m.closed !== false || m.archived || m.status !== 'MARKET_STATUS_OPEN' || sides.length !== 2 ||
        sides.some(s => s?.tradable !== true || s.identifier !== m.slug)) continue;
    const away = sides.find(s => s.long === true && s.team?.ordering === 'away')?.team;
    const home = sides.find(s => s.long === false && s.team?.ordering === 'home')?.team;
    if (!away || !home || !numeric(away.id) || !numeric(home.id) || String(away.id) === String(home.id) ||
        !sameTeam(away,teams.away,league) || !sameTeam(home,teams.home,league) ||
        sameTeam(away,teams.home,league) || sameTeam(home,teams.away,league)) continue;
    matches.push({slug:e.slug, observedAt, market:m});
  }
  return matches.length === 1 ? matches[0] : undefined;
}
function price(quote) {
  const n = quote?.currency === 'USD' && /^0\.\d{1,8}$/.test(String(quote.value)) ? Number(quote.value) : NaN;
  return n > 0 && n < 1 ? n : NaN;
}
function benchmark(game, contract) {
  // A fresh league snapshot supplies both sides in one read. Checking both
  // team quotes against the bid/ask avoids per-game BBO throttling, one-sided
  // quotes and accidental inversion of the favorite.
  const {slug,observedAt,market:m}=contract;
  const bid = price(m.bestBidQuote), ask = price(m.bestAskQuote);
  const long=price(m.marketSides.find(s=>s.long).quote), short=price(m.marketSides.find(s=>!s.long).quote);
  if (!(bid < ask && ask - bid <= .10 + 1e-9 && ask === long && Math.abs(1-bid-short) < 1e-9)) return;
  // The long side is the ESPN away team. Invert only after the signed
  // fixture's home side has been identified, including neutral-site reversals.
  const mid = (bid + ask) / 2;
  return {homeProbability:Number((game.reversed ? mid : 1-mid).toFixed(8)),provider:'Polymarket US',
    source:'https://polymarket.us/sports/'+game.league+'/'+slug,observedAt};
}

function reader(fetchImpl,clock,deadline) {
  return async (url,limit) => {
    try {
      if (deadline.aborted) return;
      const res = await fetchImpl(url,{method:'GET',redirect:'error',credentials:'omit',cache:'no-store',
        headers:{accept:'application/json'},signal:AbortSignal.any([deadline,AbortSignal.timeout(5000)])});
      if (!res?.ok || Number(res.headers?.get('content-length')) > limit) return;
      const at = clock(), date = res.headers?.get('date'), age = res.headers?.get('age');
      // Age is the age of the HTTP response, not the last trade. Never
      // re-stamp an old cached quote as a new one.
      if (!date || /^(stale|updating)$/i.test(res.headers.get('cf-cache-status') ?? '')) return;
      const seen = Math.min(at,Date.parse(date),at - Number(age ?? 0)*1000);
      if (!Number.isFinite(seen) || seen < at-maxAge || (age != null && !/^\d+$/.test(age)) ||
          (date && Date.parse(date) > at+5000)) return;
      let data;
      if (res.body?.[Symbol.asyncIterator]) {
        let bytes=0;
        const chunks=[];
        for await (const part of res.body) {
          bytes+=part.byteLength;
          if (bytes>limit) return;
          chunks.push(part);
        }
        data=JSON.parse(Buffer.concat(chunks,bytes).toString('utf8'));
      } else data=await res.json();
      if (!deadline.aborted) return {data,url,observedAt:iso(seen)};
    } catch { /* A missing market must never block an otherwise valid forecast. */ }
  };
}
async function inParallel(values,limit,fn) {
  const items=values.values();
  await Promise.all(Array.from({length:Math.min(limit,values.length)},async()=>{
    for (const value of items) await fn(value);
  }));
}
export async function attachLines(fixtures, {now=Date.now,fetchImpl=fetch}={}) {
  const clock = typeof now === 'function' ? now : () => now;
  const result = fixtures.map(({line,benchmark,offers,...f})=>({...f,offers:[]}));
  const deadline=AbortSignal.timeout(15000), read=reader(fetchImpl,clock,deadline);
  const pages=new Map(), catalogs=new Map(), eligible=[], ids=new Map();
  for (const f of result) {
    const start=Date.parse(f.startsAt), league=leagues.get(f.league);
    if (!league || !(start>clock()+120000) || f.state!=='scheduled' || !numeric(f.espnEventId) ||
        !numeric(f.homeTeamId) || !numeric(f.awayTeamId) || !['vs','at'].includes(f.order)) continue;
    const key=league+':'+f.espnEventId;
    ids.set(key,(ids.get(key) || 0)+1);
    const day=pacific.format(start), next=iso(Date.parse(day+'T12:00Z')+86400000).slice(0,10);
    // An evening Pacific tip can be in the next ESPN sports-day partition.
    // Accept only these two canonical URLs, never an arbitrary fixture URL.
    const url=f.source===scoreboard(league,next) ? f.source : scoreboard(league,day);
    if (!pages.has(url) && pages.size<10) pages.set(url,null);
    if (!catalogs.has(league)) catalogs.set(league,[]);
    eligible.push({f,league,url,key});
  }
  await Promise.all([
    inParallel([...pages.keys()],4,async url=>pages.set(url,await read(url,16*1024*1024))),
    inParallel([...catalogs.keys()],3,async league=>{
      for (let offset=0;offset<300;offset+=100) {
        const page=await read(pm+'/v2/leagues/'+league+'/events?limit=100&offset='+offset,5*1024*1024);
        const data=page?.data;
        if (data?.league?.slug!==league || data.type!=='sport' || !Array.isArray(data.events) || data.events.length>100) break;
        for (const event of data.events) catalogs.get(league).push({event,observedAt:page.observedAt});
        if (data.events.length<100) break;
      }
    })
  ]);
  const quotes=[], contracts=new Map();
  for (const {f,league,url,key} of eligible) {
    if (ids.get(key)!==1) continue;
    const page=pages.get(url), game=match(f,page,league);
    if (!game) continue;
    const row=sportsbook(game), line=lineFor(game,page,row);
    if (line) f.line=line;
    f.offers.push(...offeredPair(f,game,page,row,'straight_up'),...offeredPair(f,game,page,row,'spread',line));
    const matched=contract(game,catalogs.get(league));
    if (matched) {
      const {slug}=matched;
      contracts.set(slug,(contracts.get(slug) || 0)+1);
      quotes.push({f,game,matched});
    }
  }
  for (const {f,game,matched} of quotes) {
    if (contracts.get(matched.slug)!==1) continue;
    const mark=benchmark(game,matched);
    if (mark) f.benchmark=mark;
  }
  const at=clock();
  for (const f of result) {
    const fresh=entry=>{
      const when=Date.parse(entry?.observedAt);
      return when<=at && when>=at-maxAge && Date.parse(f.startsAt)>at+120000;
    };
    for (const key of ['line','benchmark']) if (!fresh(f[key])) delete f[key];
    f.offers=f.offers.filter(fresh);
  }
  return result;
}
