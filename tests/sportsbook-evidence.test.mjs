import test from 'node:test';
import assert from 'node:assert/strict';
import {collectSportsbookEvidence, sportsbookProviderStatus} from '../lib/sportsbook-evidence.mjs';

const now = Date.parse('2026-12-05T20:00:00Z');
const startsAt = '2026-12-06T18:00:00.000Z';
const teams = ['Cincinnati Bengals', 'Cleveland Browns'];
const fixture = {league: 'nfl', date: startsAt, teams: teams.map((name,i) => ({name, side: i ? 'home' : 'away'}))};
const prop = {marketId: 'polymarket-1', league: 'nfl', startsAt, teamNames: teams, playerName: 'Chase Brown', stat: 'rushing_yards', line: 29.5, operator: 'gt', dnpOutcome: 'Under'};
const event = {id: 'event-123', sport_key: 'americanfootball_nfl', home_team: teams[1], away_team: teams[0], commence_time: startsAt};
const config = {THE_ODDS_API_KEY: 'test-secret-not-in-results'};
const time = offset => new Date(now + offset).toISOString();
const source = (over = 1.8, under = 2.0, extra = {}) => ({key: 'player_rush_yds', last_update: time(-30000), outcomes: [{name: 'Over', description: 'Chase Brown', point: 29.5, price: over}, {name: 'Under', description: 'Chase Brown', point: 29.5, price: under}], ...extra});
const book = (markets, key = 'draftkings') => ({key, title: key, markets});
function mock(books = [book([source()])], changes = {}) {
  const calls = [];
  const get = async (url, options) => {
    calls.push({url, options});
    const isOdds = new URL(url).pathname.endsWith('/odds');
    const data = isOdds ? {...event, bookmakers: books, ...changes} : [event];
    return new Response(JSON.stringify(data), {status: 200, headers: {'x-requests-remaining': '100', 'x-requests-used': '2', 'x-requests-last': isOdds ? '2' : '0'}});
  };
  return {calls, get};
}

test('missing key makes no requests and distinguishes unimplemented providers', async () => {
  const out = await collectSportsbookEvidence([fixture], [prop], {}, () => {throw Error('must not fetch');}, now);
  assert.equal(out.status.state, 'missing_key');
  assert.equal(out.status.requests, 0);
  assert.deepEqual(out.byMarket, []);
  assert.equal(sportsbookProviderStatus({ROTOWIRE_API_KEY: 'present'}).rotoWire.credentialConfigured, true);
  assert.equal(sportsbookProviderStatus({ROTOWIRE_API_KEY: 'present'}).rotoWire.adapterImplemented, false);
});

test('exact paired props produce margin-removed context, preserve dates, never claim true probability', async () => {
  const {get,calls} = mock();
  const out = await collectSportsbookEvidence([fixture], [prop], config, get, now);
  assert.equal(out.status.state, 'ready');
  assert.equal(out.status.matched, 1);
  assert.equal(out.status.quota.chargedCreditsObserved, 2);
  assert.ok(Math.abs(out.byMarket[0].referenceProbabilities.Over - 10/19) < 1e-12);
  assert.equal(out.byMarket[0].books[0].lastUpdate, time(-30000));
  assert.equal(out.byMarket[0].bestPrices[1].decimalOdds, 2);
  assert.equal(out.byMarket[0].usableAsCalibratedProbability, false);
  assert.equal(out.byMarket[0].ruleCompatibility.status, 'unverified');
  assert.match(out.byMarket[0].ruleCompatibility.issues.join(' '), /DNP, overtime/);
  assert.equal(out.byMarket[0].ruleCompatibility.contractDnpOutcome, 'Under');
  assert.equal(calls[1].options.headers['x-api-key'], config.THE_ODDS_API_KEY);
  assert.ok(calls.every(c => !c.url.includes(config.THE_ODDS_API_KEY)));
  assert.ok(!JSON.stringify(out).includes(config.THE_ODDS_API_KEY));
});

test('full names and identical fixture timestamp are required, without fuzzy guesses', async () => {
  for (const changed of [{teamNames: ['Bengals', teams[1]]}, {startsAt: '2026-12-06T18:01:00Z'}, {league: 'nba'}]) {
    const {get,calls} = mock();
    const out = await collectSportsbookEvidence([fixture], [{...prop,...changed}], config, get, now);
    assert.equal(out.status.exclusions.fixture_not_verified, 1);
    assert.equal(calls.length, 0);
  }
  const {get,calls} = mock([], {commence_time: '2026-12-06T18:00:01Z'});
  const out = await collectSportsbookEvidence([fixture], [prop], config, get, now);
  assert.equal(calls.length, 2);
  assert.equal(out.status.exclusions.odds_fixture_mismatch, 1);
});

test('freshness rejects stale, future and absent market timestamps even with a fresh bookmaker', async () => {
  const {get} = mock([book([source(1.8,2,{last_update: time(-181000)}), source(1.8,2,{last_update: time(1)}), source(1.8,2,{last_update: undefined})])]);
  const out = await collectSportsbookEvidence([fixture], [prop], config, get, now);
  assert.equal(out.byMarket.length, 0);
  assert.equal(out.status.exclusions.stale_or_future_book, 3);
});

test('does not pair different players, thresholds, periods, books, or missing opposite sides', async () => {
  const over = source().outcomes[0], under = source().outcomes[1];
  const {get} = mock([
    book([source(1.8,2,{outcomes:[over]})], 'over_only'),
    book([source(1.8,2,{outcomes:[under]})], 'under_only'),
    book([source(1.8,2,{outcomes:[over,{...under,point:30.5}]})], 'wrong_line'),
    book([source(1.8,2,{outcomes:[over,{...under,description:'Joe Brown'}]})], 'wrong_player'),
    book([source(1.8,2,{key:'player_rush_yds_q1'})], 'wrong_period'),
  ]);
  const out = await collectSportsbookEvidence([fixture], [prop], config, get, now);
  assert.equal(out.byMarket.length, 0);
  const period = await collectSportsbookEvidence([fixture], [{...prop,period:'q1'}], config, get, now);
  assert.equal(period.status.exclusions.unsupported_period, 1);
});

test('deduplicates bookmakers with newest coherent pair and derives best prices separately', async () => {
  const {get} = mock([book([source(1.9,1.9,{last_update:time(-60000)})]), book([source(1.8,2)]), book([source(2.05,1.8)], 'fanduel')]);
  const out = await collectSportsbookEvidence([fixture], [prop,prop], config, get, now);
  assert.equal(out.byMarket.length, 1);
  assert.equal(out.byMarket[0].books.length, 2);
  assert.equal(out.byMarket[0].books.find(b => b.bookmaker === 'draftkings').prices[0].decimalOdds, 1.8);
  assert.equal(out.byMarket[0].bestPrices[0].bookmaker, 'fanduel');
  assert.equal(out.byMarket[0].bestPrices[1].bookmaker, 'draftkings');
});

test('credit and request budgets are enforced before odds calls', async () => {
  for (const limits of [{THE_ODDS_API_MAX_CREDITS:1}, {THE_ODDS_API_MAX_REQUESTS:1}, {THE_ODDS_API_MAX_EVENTS:0}]) {
    const {get,calls} = mock();
    const out = await collectSportsbookEvidence([fixture], [prop], {...config,...limits}, get, now);
    assert.equal(calls.length, 1);
    assert.equal(out.status.capped, true);
    assert.equal(out.byMarket.length, 0);
  }
});

test('errors and redirects cannot expose the key through URLs, body or exception', async () => {
  for (const get of [async () => {throw Error(config.THE_ODDS_API_KEY);}, async () => new Response(config.THE_ODDS_API_KEY,{status:401}), async (_url,options) => {assert.equal(options.redirect,'manual');return new Response(config.THE_ODDS_API_KEY,{status:302,headers:{location:'https://other.example/'}});}]) {
    const out = await collectSportsbookEvidence([fixture], [prop], config, get, now);
    assert.ok(!JSON.stringify(out).includes(config.THE_ODDS_API_KEY));
    assert.equal(out.status.state, 'unavailable');
  }
});

test('NBA keys and player normalization work without collapsing distinct names', async () => {
  const nbaTeams = ['Memphis Grizzlies','Portland Trail Blazers'];
  const nbaEvent = {...event,sport_key:'basketball_nba',home_team:nbaTeams[1],away_team:nbaTeams[0]};
  const keys = {points:'player_points',rebounds:'player_rebounds',assists:'player_assists',threes:'player_threes',steals:'player_steals',blocks:'player_blocks'};
  const nbaProps = Object.keys(keys).map((stat,i) => ({...prop,marketId:'nba-'+stat,league:'nba',teamNames:nbaTeams,playerName:'José Alvarado',stat,line:i+0.5}));
  const get = async url => {
    const markets = nbaProps.map(p => ({key:keys[p.stat], last_update:time(-1000), outcomes:['Over','Under'].map(name => ({name,description:'Jose Alvarado',point:p.line,price:1.9}))}));
    const data = new URL(url).pathname.endsWith('/odds') ? {...nbaEvent,bookmakers:[book(markets)]} : [nbaEvent];
    return new Response(JSON.stringify(data));
  };
  const out = await collectSportsbookEvidence([{...fixture,league:'nba',teams:nbaTeams.map(name=>({name}))}], nbaProps, config, get, now);
  assert.equal(out.byMarket.length, 6);
});

test('anytime TD requires explicit same-player Yes/No pair; two-plus is not guessed', async () => {
  const td = {...prop,stat:'anytime_touchdowns',operator:'gte',line:1};
  const {get} = mock([book([{key:'player_anytime_td',last_update:time(-1000),outcomes:[{name:'Yes',description:'Chase Brown',price:2},{name:'No',description:'Chase Brown',price:1.8}]}])]);
  const out = await collectSportsbookEvidence([fixture], [td,{...td,marketId:'two',stat:'two_plus_touchdowns',line:2}], config, get, now);
  assert.equal(out.byMarket.length,1);
  assert.equal(out.status.exclusions.unsupported_stat,1);
  const oneSide = mock([book([{key:'player_anytime_td',last_update:time(-1000),outcomes:[{name:'Chase Brown',price:2}]}])]);
  assert.equal((await collectSportsbookEvidence([fixture],[td],config,oneSide.get,now)).byMarket.length,0);
});

test('team references require full-game metadata and reject three-way moneylines', async () => {
  const team = {...prop,playerName:undefined,kind:'Teams',sportsMarketType:'moneyline',question:'Bengals vs. Browns'};
  const {get} = mock([book([{key:'h2h',last_update:time(-1000),outcomes:[{name:teams[0],price:2.4},{name:teams[1],price:1.5},{name:'Draw',price:20}]}])]);
  const out = await collectSportsbookEvidence([fixture],[team],{...config,THE_ODDS_API_INCLUDE_TEAM_MARKETS:true},get,now);
  assert.equal(out.byMarket.length,0);
  const unknown = await collectSportsbookEvidence([fixture],[{...team,sportsMarketType:undefined}],{...config,THE_ODDS_API_INCLUDE_TEAM_MARKETS:true},get,now);
  assert.equal(unknown.status.exclusions.unsupported_team_market,1);
});
