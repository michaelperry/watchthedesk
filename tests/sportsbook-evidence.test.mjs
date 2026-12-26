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

test('rejects unrelated names, distant times and wrong leagues without fuzzy guesses', async () => {
  for (const changed of [{teamNames: ['Tigers', teams[1]]}, {startsAt: '2026-12-06T18:31:00Z'}, {league: 'nba'}]) {
    const {get,calls} = mock();
    const out = await collectSportsbookEvidence([fixture], [{...prop,...changed}], config, get, now);
    assert.equal(out.status.exclusions.fixture_not_verified, 1);
    assert.equal(calls.length, 0);
  }
  const {get,calls} = mock([], {commence_time: '2026-12-06T18:31:00Z'});
  const out = await collectSportsbookEvidence([fixture], [prop], config, get, now);
  assert.equal(calls.length, 2);
  assert.equal(out.status.exclusions.odds_fixture_mismatch, 1);
});

test('freshness rejects stale, future and absent market timestamps even with a fresh bookmaker', async () => {
  const {get} = mock([book([source(1.8,2,{last_update: time(-181000)}), source(1.8,2,{last_update: time(60000)}), source(1.8,2,{last_update: undefined})])]);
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


test('unique verified fixture resolves nicknames and records three independent times and mappings', async () => {
  const market = {...prop,teamNames:['Bengals','Browns'],startsAt:'2026-12-06T18:05:00Z'};
  const provider = {...event,commence_time:'2026-12-06T18:10:00Z'};
  const get = async url => new Response(JSON.stringify(new URL(url).pathname.endsWith('/odds') ? {...provider,bookmakers:[book([source()])]} : [provider]));
  const out = await collectSportsbookEvidence([{...fixture,espnEventId:'espn-1'}],[market],config,get,now);
  const reference = out.byMarket[0];
  assert.equal(out.status.authentication,'accepted');
  assert.equal(reference.startsAt,market.startsAt);
  assert.equal(reference.fixtureStartsAt,startsAt);
  assert.deepEqual(reference.fixtureTeams,teams);
  assert.equal(reference.espnEventId,'espn-1');
  assert.equal(reference.providerStartsAt,provider.commence_time);
  assert.equal(reference.fixtureIdentity.marketToFixtureMinutes,5);
  assert.equal(reference.fixtureIdentity.providerToFixtureMinutes,10);
  assert.deepEqual(reference.fixtureIdentity.teamMapping,[{marketName:'Bengals',fixtureName:teams[0]},{marketName:'Browns',fixtureName:teams[1]}]);
  assert.match(reference.fixtureIdentity.timingWarning,/differ/);
});

test('ambiguous fixture/provider identity and three-source time span remain rejected', async () => {
  const {get,calls}=mock();
  const ambiguous = await collectSportsbookEvidence([fixture,{...fixture,date:'2026-12-06T18:10:00Z'}],[prop],config,get,now);
  assert.equal(ambiguous.status.exclusions.ambiguous_verified_fixture,1);
  assert.equal(calls.length,0);
  for (const events of [[event,{...event,id:'event-2',commence_time:'2026-12-06T18:05:00Z'}],[{...event,commence_time:'2026-12-06T17:40:00Z'}]]) {
    const out=await collectSportsbookEvidence([fixture],[{...prop,startsAt:'2026-12-06T18:20:00Z'}],config,async()=>new Response(JSON.stringify(events)),now);
    assert.equal(out.byMarket.length,0);
    assert.equal(out.status.requests,1);
    assert.equal(out.status.exclusions[events.length>1?'ambiguous_provider_fixture':'provider_fixture_unmatched'],1);
  }
});

test('nickname spread resolves selected full team and preserves signed opposite lines', async () => {
  const spread={marketId:'spread',league:'nfl',startsAt,teamNames:['Bengals','Browns'],kind:'Spreads',sportsMarketType:'spreads',question:'Spread: Bengals (-3.5)'};
  const {get}=mock([book([{key:'spreads',last_update:time(-1000),outcomes:[{name:teams[0],point:-3.5,price:1.9},{name:teams[1],point:3.5,price:1.9}]}])]);
  const out=await collectSportsbookEvidence([fixture],[spread],{...config,THE_ODDS_API_INCLUDE_TEAM_MARKETS:true},get,now);
  assert.equal(out.byMarket.length,1);
  assert.deepEqual(out.byMarket[0].books[0].prices.map(x=>x.side),teams);
});

test('all input markets are scanned and a bounded event budget reaches NBA, NFL and NHL fairly', async () => {
  const nbaTeams=['Memphis Grizzlies','Portland Trail Blazers'],nhlTeams=['Minnesota Wild','Philadelphia Flyers'];
  const events={basketball_nba:{...event,id:'nba',sport_key:'basketball_nba',home_team:nbaTeams[0],away_team:nbaTeams[1]},americanfootball_nfl:event,icehockey_nhl:{...event,id:'nhl',sport_key:'icehockey_nhl',home_team:nhlTeams[0],away_team:nhlTeams[1]}};
  const nbaProps=Array.from({length:2001},(_,i)=>({...prop,league:'nba',marketId:'nba-'+i,teamNames:['Grizzlies','Trail Blazers'],stat:'points'}));
  const nhlMarket={...prop,league:'nhl',marketId:'nhl-1',teamNames:['Wild','Flyers'],playerName:undefined,kind:'Teams',sportsMarketType:'moneyline'};
  const requests=[];
  const get=async url=>{const u=new URL(url),sport=u.pathname.split('/')[3],e=events[sport];requests.push(u.pathname);
    const markets=sport==='basketball_nba'?[source(1.9,1.9,{key:'player_points'})]:sport==='americanfootball_nfl'?[source()]:[{key:'h2h',last_update:time(-1000),outcomes:nhlTeams.map(name=>({name,price:1.9}))}];
    return new Response(JSON.stringify(u.pathname.endsWith('/odds')?{...e,bookmakers:[book(markets)]}:[e]));};
  const fixtures=[fixture,{...fixture,league:'nba',teams:nbaTeams.map(name=>({name}))},{...fixture,league:'nhl',teams:nhlTeams.map(name=>({name}))}];
  const out=await collectSportsbookEvidence(fixtures,[...nbaProps,prop,nhlMarket],{...config,THE_ODDS_API_INCLUDE_TEAM_MARKETS:true,THE_ODDS_API_MAX_EVENTS:3},get,now);
  assert.equal(out.status.requests,6);
  assert.equal(out.status.matched,2003);
  assert.deepEqual(out.status.byLeague,{nba:2001,nfl:1,nhl:1});
  assert.deepEqual(out.status.byKind,{Props:2002,Teams:1});
  assert.equal(out.status.nflPropMatched,1);
  assert.equal(out.status.nbaMatched,2001);
  assert.deepEqual(new Set(out.byMarket.map(x=>x.league)),new Set(['nba','nfl','nhl']));
  assert.equal(out.status.capped,false);
  assert.deepEqual(requests.filter(x=>x.endsWith('/odds')).map(x=>x.split('/')[3]),['basketball_nba','americanfootball_nfl','icehockey_nhl']);
});

test('quote freshness uses successful response receipt and does not refresh original book dates', async () => {
  let clock=now;
  const get=async url=>{clock+=30000;return new Response(JSON.stringify(new URL(url).pathname.endsWith('/odds')?{...event,bookmakers:[book([source(1.9,1.9,{last_update:time(45000)})])]}:[event]));};
  const out=await collectSportsbookEvidence([fixture],[prop],{...config,clock:()=>clock},get,now);
  assert.equal(out.status.matched,1);
  assert.equal(out.byMarket[0].observedAt,time(60000));
  assert.equal(out.byMarket[0].books[0].lastUpdate,time(45000));
  assert.equal(out.audit[1].observedAt,time(60000));
});

test('HTTP authentication is visible without extra probes or secret exposure', async () => {
  const rejected=await collectSportsbookEvidence([fixture],[prop],config,async()=>new Response('private',{status:401}),now);
  assert.equal(rejected.status.authentication,'rejected');
  assert.equal(rejected.status.requests,1);
  const authenticated=await collectSportsbookEvidence([fixture],[prop],config,async()=>new Response('[]'),now);
  assert.equal(authenticated.status.authentication,'accepted');
  assert.equal(authenticated.status.requests,1);
  assert.equal(authenticated.status.matched,0);
  assert.ok(!JSON.stringify([rejected,authenticated]).includes(config.THE_ODDS_API_KEY));
});

test('disabling the optional provider stops calls even if an existing key is configured', async () => {
  const result=await collectSportsbookEvidence([fixture],[prop],{...config,THE_ODDS_API_ENABLED:'false'},()=>assert.fail('No provider call'),now);
  assert.equal(result.status.state,'disabled');assert.equal(result.status.reason,'operator_disabled');
  assert.equal(result.status.requests,0);assert.equal(result.status.authentication,'unverified');
});
test('only documented provider codes distinguish key rejection from credits and rate limits', async () => {
  for(const [code,http,reason] of [['INVALID_KEY',401,'authentication_rejected'],['MISSING_KEY',400,'authentication_rejected'],
    ['DEACTIVATED_KEY',403,'authentication_rejected'],['OUT_OF_USAGE_CREDITS',401,'usage_credits_exhausted'],
    ['EXCEEDED_FREQ_LIMIT',429,'rate_limited']]){
    const response=Response.json({error_code:code,message:config.THE_ODDS_API_KEY},{status:http});
    const r=await collectSportsbookEvidence([fixture],[prop],config,async()=>response,now);
    assert.equal(r.status.requests,1);assert.equal(r.status.providerCode,code);assert.equal(r.status.reason,reason);
    assert.equal(r.status.authentication,reason==='authentication_rejected'?'rejected':'unverified');
    assert.equal(r.status.quota.remaining,null);assert.ok(!JSON.stringify(r).includes(config.THE_ODDS_API_KEY));
  }
  for(const body of [{error_code:'private\n::warning::injected'},{error_code:'INVALID_KEY',details:'private'.repeat(1000)}]){
    const r=await collectSportsbookEvidence([fixture],[prop],config,async()=>Response.json(body,{status:403}),now);
    assert.equal(r.status.providerCode,undefined);assert.equal(r.status.reason,'authentication_rejected');
    assert.doesNotMatch(JSON.stringify(r),/private|injected/);
  }
});
test('a rejected or rate-limited request halts the whole collection without inventing a quota balance', async () => {
  const nba={...fixture,league:'nba'},points={...prop,marketId:'nba-1',league:'nba',stat:'points'};
  for(const status of [401,403,429])for(const remaining of ['73','0',null,'']){
    let calls=0;
    const headers=remaining===null?{}:{'x-requests-remaining':remaining};
    const out=await collectSportsbookEvidence([fixture,nba],[prop,points],config,async()=>{
      calls++;
      return new Response('private provider message',{status,headers});
    },now);
    assert.equal(calls,1);
    assert.equal(out.status.requests,1);
    assert.equal(out.status.estimatedCredits,0);
    assert.equal(out.status.failures,1);
    assert.equal(out.status.quota.remaining,remaining?Number(remaining):null);
    assert.equal(out.status.quota.remaining,out.audit[0].remaining??null);
    assert.equal(out.status.authentication,status===429?'unverified':'rejected');
    assert.equal(out.status.reason,status===429?'rate_limited':'authentication_rejected');
    assert.equal(out.status.state,'unavailable');
    assert.equal(out.status.capped,false);
    assert.doesNotMatch(JSON.stringify(out),/private provider message/);
  }
});

test('a blocked odds lookup preserves earlier matches and the last reported balance without a retry',async()=>{
  const dates=[0,2,4].map(hours=>new Date(Date.parse(startsAt)+hours*3600000).toISOString());
  const fixtures=dates.map(date=>({...fixture,date}));
  const props=dates.map((startsAt,i)=>({...prop,startsAt,marketId:'prop-'+i}));
  const events=dates.map((commence_time,i)=>({...event,commence_time,id:'event-'+i}));
  for(const status of [401,403,429]){
    const requests=[];
    const out=await collectSportsbookEvidence(fixtures,props,config,async url=>{
      requests.push(new URL(url).pathname);
      if(requests.length===1)return Response.json(events,{headers:{'x-requests-remaining':'100'}});
      if(requests.length===2)return Response.json({...events[0],bookmakers:[book([source()])]},
        {headers:{'x-requests-remaining':'98','x-requests-used':'12','x-requests-last':'2'}});
      return new Response('',{status});
    },now);
    assert.equal(requests.length,3);
    assert.match(requests[2],/event-1\/odds$/);
    assert.equal(out.status.state,'partial');
    assert.equal(out.status.authentication,status===429?'accepted':'rejected');
    assert.deepEqual(out.status.quota,{remaining:98,used:12,last:2,chargedCreditsObserved:2});
    assert.deepEqual(out.byMarket.map(m=>m.marketId),['prop-0']);
    assert.equal(out.audit[2].remaining,undefined);
    assert.equal(out.status.estimatedCredits,4);
  }
});

test('an exhausted or blank remaining header still blocks paid requests after a successful lookup',async()=>{
  for(const remaining of ['0',' ']){
    let calls=0;
    const out=await collectSportsbookEvidence([fixture],[prop],config,async()=>{
      calls++;
      return Response.json([event],{headers:{'x-requests-remaining':remaining}});
    },now);
    assert.equal(calls,1);
    assert.equal(out.status.capped,true);
    assert.equal(out.status.estimatedCredits,0);
    assert.equal(out.status.quota.remaining,remaining==='0'?0:null);
  }
});

test('all three source commencement times must remain pregame before any odds request', async () => {
  const lateNow=Date.parse(startsAt)-5*60000;
  for(const scenario of [
    {f:fixture,m:prop,e:{...event,commence_time:new Date(lateNow-60000).toISOString()}},
    {f:{...fixture,date:new Date(lateNow-60000).toISOString()},m:prop,e:event},
    {f:fixture,m:prop,e:event,advance:3*60000},
  ]) {
    let calls=0,clock=lateNow;
    const out=await collectSportsbookEvidence([scenario.f],[scenario.m],{...config,clock:()=>clock},async url=>{calls++;assert.ok(!new URL(url).pathname.endsWith('/odds'));clock+=scenario.advance||0;return new Response(JSON.stringify([scenario.e]));},lateNow);
    assert.equal(calls,1);
    assert.equal(out.status.exclusions.provider_not_pregame,1);
    assert.equal(out.byMarket.length,0);
  }
});

test('distinct ESPN events at identical teams/time remain ambiguous while identical duplicates deduplicate', async () => {
  const one={...fixture,espnEventId:'event-one',source:'https://espn.com/one'};
  const two={...fixture,espnEventId:'event-two',source:'https://espn.com/two'};
  const blocked=await collectSportsbookEvidence([one,two],[prop],config,()=>{throw Error('ambiguous fixture must never fetch');},now);
  assert.equal(blocked.status.requests,0);
  assert.equal(blocked.status.exclusions.ambiguous_verified_fixture,1);
  const {get}=mock();
  const accepted=await collectSportsbookEvidence([one,{...one}],[prop],config,get,now);
  assert.equal(accepted.byMarket.length,1);
  assert.match(accepted.status.scope,/1 exactly paired market references/);
  assert.match(accepted.status.scope,/16 requests, 12 events and 120 estimated credits/);
  assert.match(accepted.status.scope,/not calibrated probabilities/);
});
