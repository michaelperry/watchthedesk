import assert from 'node:assert/strict';
import test from 'node:test';
import {attachLines} from './lines.mjs';

const start = '2026-12-18T00:00:00.000Z';
const now = Date.parse('2026-12-17T03:22:00Z');
const stamp = new Date(now).toISOString();
const status = {type:{name:'STATUS_SCHEDULED',state:'pre',completed:false}};
const usd = value => ({value,currency:'USD'});
const slug = 'nba-dal-phi-2026-12-17';
const scoreboard='https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=20261217&limit=500';
const catalog='https://gateway.polymarket.us/v2/leagues/nba/events?limit=100&offset=0';
function sample() {
  const away={id:'6',displayName:'Dallas Mavericks'}, home={id:'20',displayName:'Philadelphia 76ers'};
  const fixture={id:'sample',fixtureId:'sample',league:'NBA',awayCode:'DAL',homeCode:'PHI',startsAt:start,
    espnEventId:'123',awayTeamId:'6',homeTeamId:'20',order:'at',state:'scheduled',source:scoreboard,
    facts:['Dallas','Philadelphia'],identitySignature:'preserve the original signed input'};
  const odds={provider:{name:'Draft Kings',id:'100'},homeTeamOdds:{team:home,favorite:true,underdog:false},
    moneyline:{displayName:'Moneyline',home:{close:{odds:'−280'},open:{odds:'-221'}},
      away:{close:{odds:'+229'},open:{odds:'+190'}}},
    awayTeamOdds:{team:away,favorite:false,underdog:true},spread:-7.5,pointSpread:{
      home:{close:{line:'-7.5',odds:'-110'},open:{line:'-6.5',odds:'-110'}},
      away:{close:{line:'+7.5',odds:'-110'},open:{line:'+6.5',odds:'-110'}}}};
  const game={id:'123',date:start,status,neutralSite:false,competitors:[
    {id:'20',homeAway:'home',team:home,score:'0'},{id:'6',homeAway:'away',team:away,score:'0'}],odds:[odds]};
  const espn={leagues:[{slug:'nba'}],events:[{id:'123',date:start,status,competitions:[game]}]};
  const market={active:true,closed:false,marketType:'moneyline',sportsMarketType:'basketball_team_full_game_winner',
    status:'MARKET_STATUS_OPEN',ep3Status:'OPEN',gameStartTime:start,slug:'aec-'+slug,bestBidQuote:usd('0.28'),
    bestAskQuote:usd('0.29'),marketSides:[
      {identifier:'aec-'+slug,tradable:true,long:true,team:{name:away.displayName,league:'nba',ordering:'away',id:39},quote:usd('0.29')},
      {identifier:'aec-'+slug,tradable:true,long:false,team:{name:home.displayName,league:'nba',ordering:'home',id:29},quote:usd('0.72')}]};
  const event={active:true,closed:false,period:'NS',startTime:start,slug,markets:[market]};
  const pm={type:'sport',league:{slug:'nba'},events:[event]};
  const headers={date:new Date(now).toUTCString()};
  const settings={fixture,espn,game,odds,market,event,pm,espnHeaders:{...headers},pmHeaders:{...headers},calls:[]};
  settings.fetchImpl=async (url,init)=>{
    settings.calls.push({url,init});
    if (url===scoreboard) return Response.json(espn,{headers:settings.espnHeaders});
    if (url===catalog) return Response.json(pm,{headers:settings.pmHeaders});
    return new Response('',{status:404});
  };
  return settings;
}
async function get(s) {
  const [result]=await attachLines([s.fixture],{now,fetchImpl:s.fetchImpl});
  return result;
}
test('fresh opposing lines and midpoint use the signed fixture home side without changing facts or credentials',async()=>{
  const s=sample(),original=structuredClone(s.fixture);
  const f=await get(s);
  assert.deepEqual(f.line,{homePoints:-7.5,observedAt:stamp,source:scoreboard,provider:'ESPN / DraftKings'});
  assert.deepEqual(f.benchmark,{homeProbability:.715,observedAt:stamp,source:'https://polymarket.us/sports/nba/'+slug,
    provider:'Polymarket US'});
  assert.deepEqual(s.fixture,original);
  assert.deepEqual(f.facts,original.facts);
  assert.equal(f.identitySignature,original.identitySignature);
  assert.equal(s.calls.length,2);
  for (const {init} of s.calls) {
    assert.equal(init.method,'GET');
    assert.equal(init.credentials,'omit');
    assert.equal(init.redirect,'error');
    assert.equal(init.cache,'no-store');
    assert.deepEqual(init.headers,{accept:'application/json'});
  }
});
test('flip both spread and probability for an explicitly reversed neutral fixture only',async()=>{
  const s=sample();
  Object.assign(s.fixture,{awayCode:'PHI',homeCode:'DAL',awayTeamId:'20',homeTeamId:'6'});
  assert.deepEqual(await get(s),{...s.fixture,offers:[]});
  s.game.neutralSite=true;
  s.fixture.order='vs';
  s.odds.provider.name='DraftKings';
  s.odds.pointSpread.home.close.line='−7.5';
  s.odds.pointSpread.home.close.odds='-105';
  s.odds.pointSpread.away.close.odds='-115';
  s.market.marketSides.reverse();
  const f=await get(s);
  assert.equal(f.line.homePoints,7.5);
  assert.equal(f.benchmark.homeProbability,.285);
  assert.deepEqual(f.offers.map(o=>[o.kind,o.team,o.points,o.americanOdds]),[
    ['straight_up','PHI',null,-280],['straight_up','DAL',null,229],
    ['spread','PHI',-7.5,-105],['spread','DAL',7.5,-115]
  ]);
});
test('identity conflicts, schedule changes and activity invalidate both markets',async()=>{
  for (const change of [
    s=>s.game.competitors[1].score='1', s=>s.game.competitors[1].team.id='100',
    s=>s.game.date='2026-12-18T00:01:00Z', s=>s.game.id='321',
    s=>s.espn.events.push(s.espn.events[0]),s=>s.espn.leagues[0].slug='nfl',
    s=>s.game.status={type:{name:'STATUS_IN_PROGRESS',state:'in',completed:false}},
    s=>s.game.status={type:{...status.type,description:'Postponed'}},
    s=>s.game.status={type:{...status.type,shortDetail:'PPD'}},
    s=>s.fixture.state='live',s=>s.fixture.espnEventId='99',s=>s.fixture.homeTeamId='42',
    s=>s.fixture.startsAt=stamp, s=>s.fixture.order='vs',s=>s.game.timeValid=false]) {
    const s=sample();change(s);assert.deepEqual(await get(s),{...s.fixture,offers:[]},change.toString());
  }
});
test('require an unambiguous pair of fresh signed prices for the current full-game spread',async()=>{
  for (const change of [
    s=>s.odds.provider.name='Other',s=>s.game.odds.push(s.odds),
    s=>s.odds.awayTeamOdds.team={id:'1'},s=>s.odds.homeTeamOdds.favorite=false,
    s=>s.odds.spread=7.5,s=>delete s.odds.pointSpread.home.close,
    s=>s.odds.pointSpread.home.close.line='-7.25',s=>s.odds.pointSpread.away.close.line='7.5',
    s=>s.odds.pointSpread.away.close.line='+7',s=>s.odds.pointSpread.home.close.odds='OFF']) {
    const s=sample();change(s);const f=await get(s);
    assert.equal(f.line,undefined,change.toString());
    assert.equal(f.benchmark.homeProbability,.715);
  }
});
test('missing, crossed, wide, conflicting or closed winner markets leave a valid ESPN spread intact',async()=>{
  for (const change of [
    s=>s.pm.events.push(s.event),s=>s.pm.league.slug='cbb',s=>s.market.ep3Status='SUSPENDED',
    s=>s.market.status='MARKET_STATUS_HALTED',s=>s.event.period='1',s=>s.event.liveStartTime=stamp,
    s=>s.event.startTime=stamp,s=>s.market.gameStartTime=stamp,s=>s.market.marketSides[0].long=false,
    s=>s.market.marketSides[0].team.name='Dallas Stars',s=>s.market.marketSides[1].team.league='nfl',
    s=>s.market.marketSides[0].team.ordering='home',s=>s.market.marketSides[1].quote=usd('0.70'),
    s=>s.market.sportsMarketType='basketball_team_first_half_winner',s=>s.market.marketType='spreads',
    s=>s.market.bestBidQuote=null,s=>s.market.marketSides[0].tradable=false,
    s=>s.market.bestAskQuote.currency='EUR',s=>s.market.bestBidQuote=usd('0.30'),
    s=>{s.market.bestBidQuote=usd('0.05');s.market.marketSides[1].quote=usd('0.95');}]) {
    const s=sample();change(s);const f=await get(s);
    assert.equal(f.benchmark,undefined,change.toString());assert.equal(f.line.homePoints,-7.5);
  }
});
test('reject stale, future and undated feeds and preserve the age of a fresh cached response',async()=>{
  for (const change of [s=>s.pmHeaders.age='121',s=>s.pmHeaders.date=new Date(now+60000).toUTCString(),
    s=>s.pmHeaders.date=new Date(now-121000).toUTCString(),s=>delete s.pmHeaders.date,
    s=>s.pmHeaders['cf-cache-status']='STALE']) {
    const s=sample();change(s);assert.equal((await get(s)).benchmark,undefined);
  }
  const s=sample();s.espnHeaders.age='30';
  assert.equal((await get(s)).line.observedAt,new Date(now-30000).toISOString());
  s.espnHeaders.age='600';
  assert.deepEqual(await get(s),{...s.fixture,offers:[]});
});
test('strip old values on an outage, refuse duplicate fixtures, and cap reads per league',async()=>{
  const s=sample(), f=await get(s);
  const empty={...s.fixture,offers:[]};
  assert.deepEqual(await attachLines([f],{now,fetchImpl:async()=>{throw Error('offline');}}),[empty]);
  const result=await attachLines([f,f],{now,fetchImpl:s.fetchImpl});
  assert.deepEqual(result,[empty,empty]);
  const calls=[];
  const fetchImpl=async (url,init)=>{
    calls.push(url);
    if(url===scoreboard) return s.fetchImpl(url,init);
    return Response.json({...s.pm,events:Array(100).fill(null)},{headers:s.pmHeaders});
  };
  const [partial]=await attachLines([f],{now,fetchImpl});
  assert.equal(calls.length,4);
  assert.equal(partial.benchmark,undefined);
  assert.equal(partial.line.homePoints,-7.5);
});
test('publish each quoted side at its own gross payout, never at a favorite midpoint or opening price',async()=>{
  const s=sample();
  s.espnHeaders.age='23';
  s.odds.pointSpread.away.close.odds='+145';
  s.odds.pointSpread.home.close.odds='-170';
  const f=await get(s);
  const shared={provider:'ESPN / DraftKings',source:scoreboard,observedAt:new Date(now-23000).toISOString()};
  assert.deepEqual(f.offers,[
    {...shared,kind:'straight_up',team:'DAL',points:null,americanOdds:229,decimalOdds:3.29},
    {...shared,kind:'straight_up',team:'PHI',points:null,americanOdds:-280,decimalOdds:1+100/280},
    {...shared,kind:'spread',team:'DAL',points:7.5,americanOdds:145,decimalOdds:2.45},
    {...shared,kind:'spread',team:'PHI',points:-7.5,americanOdds:-170,decimalOdds:1+100/170}
  ]);
  assert.equal(f.benchmark.homeProbability,.715);
  assert.notEqual(f.benchmark.homeProbability,1/f.offers[1].decimalOdds);
});
test('absent, suspended, invalid or conflicting prices remove their own market as a pair',async()=>{
  for(const change of [
    o=>delete o.moneyline,o=>delete o.moneyline.home.close,
    o=>o.moneyline.away.close.odds='OFF',o=>o.moneyline.home.close.odds='-99',
    o=>o.moneyline.home.close.odds='-100001',o=>o.moneyline.home.close.odds='-130.5',
    o=>o.moneyline.home.close.odds=+180,o=>o.moneyline.home.close.odds='+229',
    o=>o.moneyline.home.close.odds='-102',o=>o.moneyline.home.close.line='-1.5',
    o=>o.moneyline.away.close.available=false,o=>o.moneyline.suspended=true,
    o=>o.moneyline.displayName='First half moneyline',o=>o.moneyline.draw={close:{odds:'+300'}},
    o=>o.moneyline.home.close.link={tracking:{tags:{betSide:'away'}}},
    o=>o.moneyline.home.close.link={tracking:{tags:{gameId:'999'}}},
    o=>o.moneyline.home.close.link={tracking:{tags:{league:'nhl'}}}
  ]){
    const s=sample();change(s.odds);
    const f=await get(s);
    assert.deepEqual(f.offers.map(x=>x.kind),['spread','spread'],change.toString());
    assert.equal(f.benchmark.homeProbability,.715);
  }
  for(const change of [
    o=>delete o.pointSpread.home.close,o=>o.pointSpread.home.close.odds='OFF',
    o=>o.pointSpread.away.close.line='+8.5',o=>o.pointSpread.home.close.odds='-9000',
    o=>o.pointSpread.displayName='First half spread',o=>o.pointSpread.suspended=true
  ]){
    const s=sample();change(s.odds);
    assert.deepEqual((await get(s)).offers.map(x=>x.kind),['straight_up','straight_up'],change.toString());
  }
});
test('ESPN and Polymarket remain independent and stale offers cannot leak into the next batch',async()=>{
  for(const change of [
    s=>s.odds.provider.id='777',s=>s.odds.provider.name='Other',s=>s.odds.closed=true,
    s=>s.odds.awayTeamOdds.team={id:'20'},s=>s.game.odds.push(s.odds),
    s=>delete s.game.odds
  ]){
    const s=sample();change(s);
    s.fixture.offers=[{kind:'straight_up',team:'PHI',decimalOdds:99}];
    const f=await get(s);
    assert.deepEqual(f.offers,[],change.toString());
    assert.equal(f.benchmark.homeProbability,.715);
    assert.equal(s.fixture.offers.length,1);
  }
  const s=sample();s.pmHeaders.age='240';
  const f=await get(s);
  assert.equal(f.offers.length,4);
  assert.equal(f.benchmark,undefined);
});
