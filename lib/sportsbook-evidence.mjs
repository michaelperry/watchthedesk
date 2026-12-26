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
const WINDOW_MS = 30 * 60000;
const sameTeam = (a, b) => {a = norm(a); b = norm(b); return !!a && !!b && (a === b || a.endsWith(' ' + b) || b.endsWith(' ' + a));};
// Nicknames are resolved only against one independently verified fixture, never
// against provider odds. Both teams must map one-to-one without ambiguity.
const matchesFixture = (market, fixture) => {
  const names = array(market.teamNames), teams = array(fixture.teams).map(t => t.name);
  const marketAt = Date.parse(market.startsAt), fixtureAt = Date.parse(fixture.date || fixture.startsAt);
  if (market.league !== fixture.league || names.length !== 2 || teams.length !== 2 || !Number.isFinite(marketAt) || !Number.isFinite(fixtureAt) || Math.abs(marketAt-fixtureAt) > WINDOW_MS) return false;
  const matches = names.map(name => teams.map((team, i) => sameTeam(name, team) ? i : -1).filter(i => i >= 0));
  return matches.every(m => m.length === 1) && matches[0][0] !== matches[1][0];
};
function fairGroups(groups) {
  const leagues = new Map();
  for (const group of groups.values()) {if (!leagues.has(group.league)) leagues.set(group.league, []); leagues.get(group.league).push(group);}
  for (const queue of leagues.values()) queue.sort((a,b) => Date.parse(a.startsAt)-Date.parse(b.startsAt) || Number(b.markets.some(x=>x.descriptor.prop))-Number(a.markets.some(x=>x.descriptor.prop)));
  const result = [];
  while ([...leagues.values()].some(q => q.length)) for (const queue of leagues.values()) if (queue.length) result.push(queue.shift());
  return result;
}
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

// A 401 can also mean exhausted credits. Parse only small JSON errors
// and retain the documented code, never a message or arbitrary body text.
// https://the-odds-api.com/liveapi/guides/v4/api-error-codes.html
const knownErrors = new Set(['MISSING_KEY', 'INVALID_KEY', 'DEACTIVATED_KEY', 'OUT_OF_USAGE_CREDITS', 'EXCEEDED_FREQ_LIMIT']);
async function providerErrorCode(response) {
  if (!/^application\/json\b/i.test(response.headers?.get('content-type')) || !response.body?.getReader) return null;
  const reader = response.body.getReader(), decoder = new TextDecoder();
  try {
    let size = 0, text = '';
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 4096) return null;
      text += decoder.decode(value, {stream:true});
    }
    const code = JSON.parse(text + decoder.decode())?.error_code;
    return knownErrors.has(code) ? code : null;
  } catch {return null;}
  finally {try {await reader.cancel();} catch {}}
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
  const status = {provider: 'the_odds_api', state: 'missing_key', scope: 'Sportsbook references require a configured server key; none were collected.', authentication: 'unverified', observedAt: new Date(now).toISOString(), requests: 0, requested: array(requestedProps).length, matched: 0, byLeague: {}, byKind: {}, nflMatched: 0, nflPropMatched: 0, nbaMatched: 0, nbaPropMatched: 0, nhlMatched: 0, books: 0, exclusions: {}, failures: 0, capped: false, quota: {remaining: null, used: null, last: null, chargedCreditsObserved: 0}, providers: sportsbookProviderStatus(config)};
  const result = {byMarket: [], status, audit: []};
  if (config.THE_ODDS_API_ENABLED === 'false' || config.THE_ODDS_API_ENABLED === false) {
    status.state = 'disabled';
    status.reason = 'operator_disabled';
    status.scope = 'Sportsbook references are disabled by the operator.';
    return result;
  }
  const key = String(config.THE_ODDS_API_KEY || '').trim();
  if (!key) return result;
  status.state = 'no_matches';
  const maxRequests = clamp(config.THE_ODDS_API_MAX_REQUESTS, 16, 40), maxEvents = clamp(config.THE_ODDS_API_MAX_EVENTS, 12, 30), maxCredits = clamp(config.THE_ODDS_API_MAX_CREDITS, 120, 500);
  const maxAgeMs = Math.max(1000, clamp(config.THE_ODDS_API_MAX_AGE_SECONDS, 180, 600) * 1000);
  const regions = [...new Set(String(config.THE_ODDS_API_REGIONS || 'us').split(',').map(x => x.trim()).filter(x => ['us','us2','uk','eu','au'].includes(x)))].slice(0,2);
  if (!regions.length) {status.state = 'invalid_config'; return result;}
  const verifiedFixtures = [...new Map(array(fixtures).slice(0,500).map(f => {
    const identity = fixtureKey(f.league, array(f.teams).map(t => norm(t.name)), Date.parse(f.date || f.startsAt));
    // Distinct independently reported events must remain ambiguous even when
    // their teams and advertised commencement times happen to be identical.
    return [identity && identity + ':' + (f.espnEventId ? 'espn:' + String(f.espnEventId) : 'source:' + String(f.source || '')), f];
  }).filter(([k]) => k)).values()];
  const started = Date.now();
  // An injected clock supports deterministic latency tests. In production keep
  // the caller's as-of clock and advance it by real request elapsed time.
  const clock = typeof config.clock === 'function' ? config.clock : () => now + Math.max(0, Date.now() - started);
  const groups = new Map(), seen = new Set();
  for (const market of array(requestedProps)) {
    if (!market.marketId || seen.has(String(market.marketId))) continue;
    seen.add(String(market.marketId));
    const matches = verifiedFixtures.filter(f => matchesFixture(market, f));
    if (matches.length !== 1) {increment(status.exclusions, matches.length ? 'ambiguous_verified_fixture' : 'fixture_not_verified'); continue;}
    const fixture = matches[0], fixtureAt = Date.parse(fixture.date || fixture.startsAt), fullTeams = fixture.teams.map(t => t.name);
    const k = fixtureKey(market.league, fullTeams.map(norm), fixtureAt);
    if (Date.parse(market.startsAt) <= now + 180000) {increment(status.exclusions, 'not_pregame'); continue;}
    const descriptor = requestDescriptor(market, config.THE_ODDS_API_INCLUDE_TEAM_MARKETS === true || config.THE_ODDS_API_INCLUDE_TEAM_MARKETS === 'true');
    if (descriptor.reason) {increment(status.exclusions, descriptor.reason); continue;}
    if (descriptor.type === 'spread') {
      const selections = fullTeams.filter(name => sameTeam(name, descriptor.selection));
      if (selections.length !== 1) {increment(status.exclusions, 'ambiguous_spread_selection'); continue;}
      descriptor.selection = norm(selections[0]);
    }
    if (!groups.has(k)) groups.set(k, {league: market.league, teams: fullTeams, startsAt: new Date(fixtureAt).toISOString(), fixtureAt, espnEventId: fixture.espnEventId || null, markets: []});
    groups.get(k).markets.push({market, descriptor, teamMapping: market.teamNames.map(marketName => ({marketName, fixtureName: fullTeams.find(name => sameTeam(name, marketName))}))});
  }
  if (array(fixtures).length > 500) status.capped = true;
  // Stop this run independently of the provider's last reported balance.
  // Authentication and rate limits can reject requests with credits left.
  let halted = false;
  const request = async (url, estimatedCredits) => {
    if (halted) return null;
    if (status.requests >= maxRequests || status.estimatedCredits + estimatedCredits > maxCredits || (status.quota.remaining !== null && (status.quota.remaining === 0 || status.quota.remaining < estimatedCredits))) {status.capped = true; return null;}
    status.requests++; status.estimatedCredits += estimatedCredits;
    try {
      const response = await get(url, {headers: {'x-api-key': key, Accept: 'application/json'}, redirect: 'manual', signal: AbortSignal.timeout(15000)});
      const code = [400,401,403,429].includes(response.status) ? await providerErrorCode(response) : null;
      if (code || [401,403,429].includes(response.status)) {
        halted = true;
        if (code) status.providerCode = code;
        status.reason = code === 'OUT_OF_USAGE_CREDITS' ? 'usage_credits_exhausted' :
          response.status === 429 || code === 'EXCEEDED_FREQ_LIMIT' ? 'rate_limited' : 'authentication_rejected';
        if (status.reason === 'authentication_rejected') status.authentication = 'rejected';
      } else if (response.ok) status.authentication = 'accepted';
      // Never include provider error bodies, exception text, headers or config.
      const audit = {provider: 'the_odds_api', url, status: response.status, observedAt: new Date(clock()).toISOString()};
      for (const [field, header] of [['remaining','x-requests-remaining'],['used','x-requests-used'],['last','x-requests-last']]) {
        const raw = response.headers?.get(header);
        if (raw == null) continue;
        // An empty header previously stopped further spending. Preserve that
        // safeguard without converting the empty value to a reported zero.
        if (!String(raw).trim()) {
          if (field === 'remaining' && !halted) {halted = true; status.capped = true;}
          continue;
        }
        const value = Number(raw);
        if (Number.isFinite(value) && value >= 0) {status.quota[field] = value; audit[field] = value;}
      }
      if (audit.last != null) status.quota.chargedCreditsObserved += audit.last;
      result.audit.push(audit);
      if (!response.ok) {status.failures++; return null;}
      const data = await response.json(), observedAt = clock();
      audit.observedAt = new Date(observedAt).toISOString(); status.observedAt = audit.observedAt;
      return {data, observedAt};
    } catch {status.failures++; result.audit.push({provider: 'the_odds_api', url, status: 'unavailable', observedAt: new Date(clock()).toISOString()}); return null;}
  };
  status.estimatedCredits = 0;
  const leagueEvents = new Map();
  for (const league of [...new Set([...groups.values()].map(g => g.league))]) {
    const selected = [...groups.values()].filter(g => g.league === league), times = selected.map(g => Date.parse(g.startsAt));
    const params = new URLSearchParams({dateFormat: 'iso', commenceTimeFrom: new Date(Math.min(...times)-WINDOW_MS).toISOString(), commenceTimeTo: new Date(Math.max(...times)+WINDOW_MS).toISOString()});
    const data = (await request(ROOT + SPORTS[league] + '/events?' + params, 0))?.data;
    if (data && !Array.isArray(data)) {status.failures++; continue;}
    leagueEvents.set(league, array(data).slice(0,1000));
  }
  let eventCalls = 0;
  for (const group of fairGroups(groups)) {
    if (halted) break;
    // Require exact canonical full names and one unique provider event; all
    // three reported commencement times must fit inside the same 30 min window.
    const isSameEvent = e => e.sport_key === SPORTS[group.league] && teamKey([norm(e.home_team), norm(e.away_team)]) === teamKey(group.teams.map(norm)) && group.markets.every(({market}) => {const times = [Date.parse(e.commence_time), group.fixtureAt, Date.parse(market.startsAt)]; return times.every(Number.isFinite) && Math.max(...times)-Math.min(...times) <= WINDOW_MS;});
    const matches = array(leagueEvents.get(group.league)).filter(isSameEvent);
    if (matches.length !== 1 || !/^[a-zA-Z0-9_-]{1,100}$/.test(String(matches[0]?.id || '')) || String(matches[0].id).includes(key)) {increment(status.exclusions, matches.length > 1 ? 'ambiguous_provider_fixture' : 'provider_fixture_unmatched'); continue;}
    if (eventCalls >= maxEvents) {status.capped = true; break;}
    const event = matches[0], keys = [...new Set(group.markets.flatMap(x => x.descriptor.keys))];
    const isPregame = (provider, at) => [Date.parse(provider.commence_time), group.fixtureAt, ...group.markets.map(({market}) => Date.parse(market.startsAt))].every(time => Number.isFinite(time) && time > at + 180000);
    if (!isPregame(event, clock())) {increment(status.exclusions, 'provider_not_pregame'); continue;}
    const params = new URLSearchParams({regions: regions.join(','), markets: keys.join(','), oddsFormat: 'decimal', dateFormat: 'iso'});
    const response = await request(ROOT + SPORTS[group.league] + '/events/' + event.id + '/odds?' + params, keys.length * regions.length);
    if (!response) continue;
    const {data: payload, observedAt} = response;
    eventCalls++;
    if (payload.id !== event.id || !isSameEvent(payload) || Date.parse(payload.commence_time) !== Date.parse(event.commence_time)) {increment(status.exclusions, 'odds_fixture_mismatch'); continue;}
    if (!isPregame(payload, observedAt)) {increment(status.exclusions, 'provider_not_pregame'); continue;}
    for (const {market, descriptor, teamMapping} of group.markets) {
      const books = new Map();
      for (const book of array(payload.bookmakers).slice(0,100)) {
        const bookKey = String(book.key || ''); if (!/^[a-z0-9_-]{1,100}$/i.test(bookKey) || bookKey.includes(key)) continue;
        for (const source of array(book.markets).slice(0,100)) {
          if (!descriptor.keys.includes(source.key)) continue;
          const updated = Date.parse(source.last_update); // Market time, never deprecated bookmaker time.
          if (!Number.isFinite(updated) || updated > observedAt || observedAt-updated > maxAgeMs) {increment(status.exclusions, 'stale_or_future_book'); continue;}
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
      result.byMarket.push({marketId: String(market.marketId), provider: 'the_odds_api', eventId: event.id, league: group.league, startsAt: market.startsAt, fixtureStartsAt: group.startsAt, fixtureTeams: group.teams, espnEventId: group.espnEventId, providerStartsAt: payload.commence_time, fixtureIdentity: {status: 'unique_verified_fixture', teamMapping, matchingMethod: 'Unique one-to-one token-boundary nickname resolution against verified fixture; exact full teams for provider.', marketStartsAt: market.startsAt, fixtureStartsAt: group.startsAt, providerStartsAt: payload.commence_time, marketToFixtureMinutes: (Date.parse(market.startsAt)-group.fixtureAt)/60000, providerToFixtureMinutes: (Date.parse(payload.commence_time)-group.fixtureAt)/60000, timingWarning: new Set([Date.parse(market.startsAt),group.fixtureAt,Date.parse(payload.commence_time)]).size > 1 ? 'Source commencement times differ; matched uniquely within 30 minutes.' : null}, observedAt: new Date(observedAt).toISOString(), period: 'full_game', playerName: descriptor.prop?.playerName || null, stat: descriptor.prop?.stat || descriptor.key, line: descriptor.line ?? descriptor.prop?.line ?? null, operator: descriptor.prop?.operator || null, books: values, bestPrices, referenceProbabilities: {[sides[0]]: first, [sides[1]]: 1-first}, method: 'Median of independently paired bookmaker probabilities after proportional margin removal.', ruleCompatibility: {status: 'unverified', issues: ['Sportsbook DNP, overtime, postponement and stat-correction rules are not supplied by this feed; exact contract equivalence is unverified.'], contractDnpOutcome: descriptor.prop?.dnpOutcome || null}, usableAsCalibratedProbability: false, note: 'Sportsbook market reference only. Not a true-probability estimate, validated edge, automatic pick or executable Polymarket quote.'});
      result.byMarket.at(-1).source='https://the-odds-api.com/';
      increment(status.byLeague, market.league);
      increment(status.byKind, market.kind || (descriptor.prop ? 'Props' : descriptor.type === 'spread' ? 'Spreads' : descriptor.type === 'teams' ? 'Teams' : 'Totals'));
      if (['nfl','nba','nhl'].includes(market.league)) status[market.league + 'Matched']++;
      if (descriptor.prop && ['nfl','nba'].includes(market.league)) status[market.league + 'PropMatched']++;
      status.books += values.length;
    }
  }
  status.matched = result.byMarket.length;
  status.state = status.matched ? (status.failures || status.capped ? 'partial' : 'ready') : status.failures ? 'unavailable' : status.capped ? 'capped' : 'no_matches';
  status.scope = `${status.matched} exactly paired market references from ${status.books} bookmaker pairs collected under limits of ${maxRequests} requests, ${maxEvents} events and ${maxCredits} estimated credits. Sportsbook context only; contract rules remain unverified and references are not calibrated probabilities.`;
  return result;
}
