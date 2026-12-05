// Optional, server-side market context. No wagers, model calls, or automatic picks.
// Authentication: https://the-odds-api.com/liveapi/guides/v4/#authentication
const ROOT = 'https://api.the-odds-api.com/v4/sports/';
const SPORTS = {nba: 'basketball_nba', nfl: 'americanfootball_nfl', nhl: 'icehockey_nhl'};
const STATS = {
  nba: {points: 'player_points', rebounds: 'player_rebounds', assists: 'player_assists', threes: 'player_threes', steals: 'player_steals', blocks: 'player_blocks'},
  nfl: {passing_yards: 'player_pass_yds', rushing_yards: 'player_rush_yds', receiving_yards: 'player_reception_yds', receptions: 'player_receptions', passing_touchdowns: 'player_pass_tds', longest_reception: 'player_reception_longest', anytime_touchdowns: 'player_anytime_td'},
};
const norm = value => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const finite = value => typeof value === 'number' && Number.isFinite(value);
const clamp = (value, fallback, max) => Number.isFinite(Number(value)) ? Math.max(0, Math.min(max, Math.floor(Number(value)))) : fallback;
const median = values => { const a = [...values].sort((x,y) => x-y); return (a[Math.floor((a.length-1)/2)] + a[Math.ceil((a.length-1)/2)]) / 2; };
const teamKey = teams => teams.length === 2 && teams.every(Boolean) && teams[0] !== teams[1] ? [...teams].sort().join('|') : null;
const fixtureKey = (league, teams, time) => SPORTS[league] && teamKey(teams) && Number.isFinite(time) ? `${league}:${teamKey(teams)}:${time}` : null;
const array = value => Array.isArray(value) ? value : [];
const increment = (object, key) => { object[key] = (object[key] || 0) + 1; };

/** Provider availability is not adapter implementation or credential validity. */
export function sportsbookProviderStatus(config = {}) {
  return {
    theOddsApi: {adapterImplemented: true, credentialConfigured: !!String(config.THE_ODDS_API_KEY || '').trim()},
    sportsDataIO: {adapterImplemented: true, credentialConfigured: ['SPORTSDATAIO_API_KEY','SPORTSDATAIO_NFL_API_KEY','SPORTSDATAIO_NBA_API_KEY'].some(k=>!!String(config[k]||'').trim())},
    rotoWire: {adapterImplemented: false, credentialConfigured: !!String(config.ROTOWIRE_API_KEY || '').trim()},
    ftn: {adapterImplemented: false, credentialConfigured: !!String(config.FTN_API_KEY || '').trim()},
  };
}

function requestDescriptor(market, includeTeamMarkets) {
  const prop = market.prop || (market.playerName ? market : null);
  const question = String(market.question || '');
  // The adapter supports full-game keys only. Never substitute a period market.
  if ((market.period && !['full_game', 'game'].includes(market.period)) || (prop?.period && !['full_game', 'game'].includes(prop.period)) || /\b(?:first|second) half\b|\b[1-4](?:st|nd|rd|th) (?:quarter|half)\b|\bq[1-4]\b|\b[12]h\b/i.test(question) || /(?:first_half|second_half|q[1-4])/.test(String(market.sportsMarketType || ''))) return {reason: 'unsupported_period'};
  if (prop) {
    const key = STATS[market.league]?.[prop.stat];
    if (!key) return {reason: 'unsupported_stat'};
    if (!finite(prop.line) || !norm(prop.playerName)) return {reason: 'invalid_prop'};
    if (prop.stat === 'anytime_touchdowns') {
      if (prop.operator !== 'gte' || prop.line !== 1) return {reason: 'unsupported_threshold'};
      return {key, keys: [key], type: 'yesno', player: norm(prop.playerName), prop};
    }
    if (prop.operator !== 'gt') return {reason: 'unsupported_threshold'};
    return {key, keys: [key, key + '_alternate'], type: 'overunder', player: norm(prop.playerName), line: prop.line, prop};
  }
  if (!includeTeamMarkets) return {reason: 'team_markets_disabled'};
  // Require the original full-game type; kind alone also contains team totals
  // and period contracts and therefore cannot establish contract equivalence.
  if (market.kind === 'Teams' && market.sportsMarketType === 'moneyline') return {key: 'h2h', keys: ['h2h'], type: 'teams'};
  if (market.kind === 'Totals' && market.sportsMarketType === 'totals' && /^.*\bO\/U\s+(-?\d+(?:\.\d+)?)$/i.test(question)) {
    const line = Number(question.match(/O\/U\s+(-?\d+(?:\.\d+)?)$/i)[1]);
    return {key: 'totals', keys: ['totals', 'alternate_totals'], type: 'overunder', line};
  }
  // Team totals and unstructured spread questions are deliberately unsupported.
  const spread = question.match(/^Spread:\s*(.+?)\s*\(([+-]?\d+(?:\.\d+)?)\)$/i);
  if (market.kind === 'Spreads' && market.sportsMarketType === 'spreads' && spread) return {key: 'spreads', keys: ['spreads', 'alternate_spreads'], type: 'spread', selection: norm(spread[1]), line: Number(spread[2])};
  return {reason: 'unsupported_team_market'};
}

function pairFor(descriptor, source, teams) {
  let outcomes = array(source.outcomes);
  if (descriptor.prop) outcomes = outcomes.filter(o => norm(o.description) === descriptor.player);
  if (descriptor.type === 'overunder') outcomes = outcomes.filter(o => finite(o.point) && o.point === descriptor.line);
  if (descriptor.type === 'spread') outcomes = outcomes.filter(o => norm(o.name) === descriptor.selection ? o.point === descriptor.line : o.point === -descriptor.line);
  const sides = descriptor.type === 'yesno' ? ['Yes', 'No'] : ['overunder'].includes(descriptor.type) ? ['Over', 'Under'] : teams;
  // Reject draws, one-sided offers and unexpected outcome semantics.
  if (outcomes.length !== 2 || sides.some(side => outcomes.filter(o => norm(o.name) === norm(side)).length !== 1)) return null;
  const selected = sides.map(side => outcomes.find(o => norm(o.name) === norm(side)));
  if (selected.some(o => !finite(o.price) || o.price <= 1 || o.price > 100000)) return null;
  const inverse = selected.map(o => 1/o.price), sum = inverse[0] + inverse[1];
  // Reject crossed/malformed or extreme books instead of inferring a fair price.
  if (sum < 1 || sum > 1.5) return null;
  return {prices: selected.map((o,i) => ({side: sides[i], decimalOdds: o.price})), overround: sum - 1, referenceProbabilities: Object.fromEntries(sides.map((side,i) => [side, inverse[i]/sum]))};
}

/**
 * fixtures: existing Desk evidence {league,date,teams:[{name,side}]}.
 * requestedProps: full discovery markets or flattened prop requests, with
 * marketId, league, teamNames and startsAt. Rule equivalence remains unverified.
 * config: server environment only; never serialize it into a Site context.
 */
export async function collectSportsbookEvidence(fixtures, requestedProps, config = {}, get = fetch, now = Date.now()) {
  const status = {provider: 'the_odds_api', state: 'missing_key', observedAt: new Date(now).toISOString(), requests: 0, requested: array(requestedProps).length, matched: 0, books: 0, exclusions: {}, failures: 0, capped: false, quota: {remaining: null, used: null, last: null, chargedCreditsObserved: 0}, providers: sportsbookProviderStatus(config)};
  const result = {byMarket: [], status, audit: []};
  const key = String(config.THE_ODDS_API_KEY || '').trim();
  if (!key) return result;
  status.state = 'no_matches';
  const maxRequests = clamp(config.THE_ODDS_API_MAX_REQUESTS, 16, 40), maxEvents = clamp(config.THE_ODDS_API_MAX_EVENTS, 12, 30), maxCredits = clamp(config.THE_ODDS_API_MAX_CREDITS, 120, 500);
  const maxAgeMs = Math.max(1000, clamp(config.THE_ODDS_API_MAX_AGE_SECONDS, 180, 600) * 1000);
  const regions = [...new Set(String(config.THE_ODDS_API_REGIONS || 'us').split(',').map(x => x.trim()).filter(x => ['us','us2','uk','eu','au'].includes(x)))].slice(0,2);
  if (!regions.length) {status.state = 'invalid_config'; return result;}
  const fixtureKeys = new Set();
  for (const fixture of array(fixtures).slice(0,500)) {
    const k = fixtureKey(fixture.league, array(fixture.teams).map(t => norm(t.name)), Date.parse(fixture.date || fixture.startsAt));
    if (k) fixtureKeys.add(k);
  }
  const groups = new Map(), seen = new Set();
  for (const market of array(requestedProps).slice(0,2000)) {
    if (!market.marketId || seen.has(String(market.marketId))) continue;
    seen.add(String(market.marketId));
    const k = fixtureKey(market.league, array(market.teamNames).map(norm), Date.parse(market.startsAt));
    if (!k || !fixtureKeys.has(k)) {increment(status.exclusions, 'fixture_not_verified'); continue;}
    if (Date.parse(market.startsAt) <= now + 180000) {increment(status.exclusions, 'not_pregame'); continue;}
    const descriptor = requestDescriptor(market, config.THE_ODDS_API_INCLUDE_TEAM_MARKETS === true || config.THE_ODDS_API_INCLUDE_TEAM_MARKETS === 'true');
    if (descriptor.reason) {increment(status.exclusions, descriptor.reason); continue;}
    if (!groups.has(k)) groups.set(k, {league: market.league, teams: market.teamNames, startsAt: market.startsAt, markets: []});
    groups.get(k).markets.push({market, descriptor});
  }
  if (array(requestedProps).length > 2000 || array(fixtures).length > 500) status.capped = true;
  const request = async (url, estimatedCredits) => {
    if (status.requests >= maxRequests || status.estimatedCredits + estimatedCredits > maxCredits || (status.quota.remaining !== null && (status.quota.remaining === 0 || status.quota.remaining < estimatedCredits))) {status.capped = true; return null;}
    status.requests++; status.estimatedCredits += estimatedCredits;
    try {
      const response = await get(url, {headers: {'x-api-key': key, Accept: 'application/json'}, redirect: 'manual', signal: AbortSignal.timeout(15000)});
      // Never include provider error bodies, exception text, headers or config.
      const audit = {provider: 'the_odds_api', url, status: response.status, observedAt: new Date(now).toISOString()};
      for (const [field, header] of [['remaining','x-requests-remaining'],['used','x-requests-used'],['last','x-requests-last']]) {
        const raw = response.headers?.get(header), value = raw == null ? null : Number(raw);
        if (value !== null && Number.isFinite(value) && value >= 0) {status.quota[field] = value; audit[field] = value;}
      }
      if (audit.last != null) status.quota.chargedCreditsObserved += audit.last;
      result.audit.push(audit);
      if (!response.ok) {status.failures++; if ([401,403,429].includes(response.status)) status.quota.remaining = 0; return null;}
      return await response.json();
    } catch {status.failures++; result.audit.push({provider: 'the_odds_api', url, status: 'unavailable', observedAt: new Date(now).toISOString()}); return null;}
  };
  status.estimatedCredits = 0;
  const leagueEvents = new Map();
  for (const league of [...new Set([...groups.values()].map(g => g.league))]) {
    const selected = [...groups.values()].filter(g => g.league === league), times = selected.map(g => Date.parse(g.startsAt));
    const params = new URLSearchParams({dateFormat: 'iso', commenceTimeFrom: new Date(Math.min(...times)).toISOString(), commenceTimeTo: new Date(Math.max(...times)).toISOString()});
    const data = await request(ROOT + SPORTS[league] + '/events?' + params, 0);
    if (data && !Array.isArray(data)) {status.failures++; continue;}
    leagueEvents.set(league, array(data).slice(0,1000));
  }
  let eventCalls = 0;
  for (const [k, group] of groups) {
    const matches = array(leagueEvents.get(group.league)).filter(e => e.sport_key === SPORTS[group.league] && fixtureKey(group.league, [norm(e.home_team), norm(e.away_team)], Date.parse(e.commence_time)) === k);
    if (matches.length !== 1 || !/^[a-zA-Z0-9_-]{1,100}$/.test(String(matches[0]?.id || '')) || String(matches[0].id).includes(key)) {increment(status.exclusions, matches.length > 1 ? 'ambiguous_provider_fixture' : 'provider_fixture_unmatched'); continue;}
    if (eventCalls >= maxEvents) {status.capped = true; break;}
    const event = matches[0], keys = [...new Set(group.markets.flatMap(x => x.descriptor.keys))];
    const params = new URLSearchParams({regions: regions.join(','), markets: keys.join(','), oddsFormat: 'decimal', dateFormat: 'iso'});
    const payload = await request(ROOT + SPORTS[group.league] + '/events/' + event.id + '/odds?' + params, keys.length * regions.length);
    if (!payload) continue;
    eventCalls++;
    if (payload.id !== event.id || payload.sport_key !== SPORTS[group.league] || fixtureKey(group.league, [norm(payload.home_team),norm(payload.away_team)], Date.parse(payload.commence_time)) !== k) {increment(status.exclusions, 'odds_fixture_mismatch'); continue;}
    for (const {market, descriptor} of group.markets) {
      const books = new Map();
      for (const book of array(payload.bookmakers).slice(0,100)) {
        const bookKey = String(book.key || ''); if (!/^[a-z0-9_-]{1,100}$/i.test(bookKey) || bookKey.includes(key)) continue;
        for (const source of array(book.markets).slice(0,100)) {
          if (!descriptor.keys.includes(source.key)) continue;
          const updated = Date.parse(source.last_update); // Market time, never deprecated bookmaker time.
          if (!Number.isFinite(updated) || updated > now || now-updated > maxAgeMs) {increment(status.exclusions, 'stale_or_future_book'); continue;}
          const pair = pairFor(descriptor, source, group.teams);
          if (!pair) {increment(status.exclusions, 'unpaired_or_mismatched_contract'); continue;}
          const candidate = {bookmaker: bookKey, title: String(book.title || bookKey).replaceAll(key, '[redacted]').slice(0,100), marketKey: source.key, lastUpdate: new Date(updated).toISOString(), ...pair};
          const old = books.get(bookKey);
          // One coherent pair per book; never mix over from one book with under from another.
          if (!old || updated > Date.parse(old.lastUpdate) || (updated === Date.parse(old.lastUpdate) && pair.overround < old.overround)) books.set(bookKey, candidate);
        }
      }
      if (!books.size) {increment(status.exclusions, 'no_valid_paired_books'); continue;}
      const values = [...books.values()], sides = Object.keys(values[0].referenceProbabilities);
      const first = median(values.map(b => b.referenceProbabilities[sides[0]]));
      const bestPrices = sides.map(side => {
        const book = values.reduce((best, candidate) => candidate.prices.find(p => p.side === side).decimalOdds > best.prices.find(p => p.side === side).decimalOdds ? candidate : best);
        return {side, decimalOdds: book.prices.find(p => p.side === side).decimalOdds, bookmaker: book.bookmaker, lastUpdate: book.lastUpdate};
      });
      result.byMarket.push({marketId: String(market.marketId), provider: 'the_odds_api', eventId: event.id, league: group.league, startsAt: group.startsAt, observedAt: new Date(now).toISOString(), period: 'full_game', playerName: descriptor.prop?.playerName || null, stat: descriptor.prop?.stat || descriptor.key, line: descriptor.line ?? descriptor.prop?.line ?? null, operator: descriptor.prop?.operator || null, books: values, bestPrices, referenceProbabilities: {[sides[0]]: first, [sides[1]]: 1-first}, method: 'Median of independently paired bookmaker probabilities after proportional margin removal.', ruleCompatibility: {status: 'unverified', issues: ['Sportsbook DNP, overtime, postponement and stat-correction rules are not supplied by this feed; exact contract equivalence is unverified.'], contractDnpOutcome: descriptor.prop?.dnpOutcome || null}, usableAsCalibratedProbability: false, note: 'Sportsbook market reference only. Not a true-probability estimate, validated edge, automatic pick or executable Polymarket quote.'});
      result.byMarket.at(-1).source='https://the-odds-api.com/';
      status.books += values.length;
    }
  }
  status.matched = result.byMarket.length;
  status.state = status.matched ? (status.failures || status.capped ? 'partial' : 'ready') : status.failures ? 'unavailable' : status.capped ? 'capped' : 'no_matches';
  return result;
}
