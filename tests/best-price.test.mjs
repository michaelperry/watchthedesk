import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {DatabaseSync} from 'node:sqlite';
import {bestPriceRoute,collect,compare,sameTeam} from '../worker/best-price.mjs';

const now=Date.parse('2026-12-21T21:00:00Z'),startsAt='2026-12-22T00:30:00.000Z',day='2026-12-21';
const fixture=(over={})=>({id:'nba-1',league:'NBA',state:'scheduled',startsAt,away:'Chicago Bulls',awayCode:'CHI',home:'Miami Heat',homeCode:'MIA',...over});
const contract=(ticker,team,bid,ask,over={})=>({event_ticker:ticker,status:'active',market_type:'binary',yes_sub_title:team,yes_bid_dollars:bid,
  yes_ask_dollars:ask,yes_ask_size_fp:'500.00',rules_primary:`If ${team} wins the A vs B Pro Basketball game originally scheduled for Dec 21, 2026, then the market resolves to Yes.`,...over});
const pair=()=>[contract('KXNBAGAME-26DEC21CHIMIA','Miami','0.7000','0.7100'),contract('KXNBAGAME-26DEC21CHIMIA','Chicago','0.2900','0.3000')];
const event=(over={},market={})=>({slug:'nba-chi-mia-2026-12-21',active:true,closed:false,startTime:'2026-12-22T00:30:00Z',markets:[{status:'MARKET_STATUS_OPEN',closed:false,
  sportsMarketTypeV2:'SPORTS_MARKET_TYPE_MONEYLINE',sportsMarketType:'basketball_team_full_game_winner',feeCoefficient:.11,
  bestBidQuote:{value:'0.3000'},bestAskQuote:{value:'0.3100'},marketSides:[{long:true,team:{name:'Chicago Bulls'}},{long:false,team:{name:'Miami Heat'}}],...market}],...over});
function upstream({markets=pair(),events=[event()],series={fee_type:'quadratic_with_maker_fees',fee_multiplier:1}}={}){
  const seen=[];
  const get=async url=>{
    seen.push(url);
    if(url.includes('/series/'))return Response.json({series});
    return Response.json(url.includes('kalshi')?{markets,cursor:''}:{events});
  };
  return {get,seen};
}
const run=(fixtures,options)=>collect(fixtures,now,upstream(options).get);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);

test('prices each side after fees, including the short side of a Polymarket book',async()=>{
  const g=(await run([fixture()]))['nba-1'];
  near(g.away.kalshi.cost,.3+.07*.3*.7);near(g.away.polymarket.cost,.31+.11*.31*.69);
  near(g.home.kalshi.cost,.71+.07*.71*.29);near(g.home.polymarket.cost,.7+.11*.7*.3);
  assert.equal(g.away.best,'kalshi');assert.equal(g.home.best,'even');
  assert.deepEqual(g.links,{kalshi:'https://kalshi.com/markets/kxnbagame/game/kxnbagame-26dec21chimia',polymarket:'https://polymarket.us/sports/nba/nba-chi-mia-2026-12-21'});
  assert.equal(compare({cost:.5},{cost:.49}),'polymarket');
});
test('team order never depends on the order either venue lists them',async()=>{
  const a=await run([fixture()]),flipped=event();flipped.markets[0].marketSides.reverse();
  assert.deepEqual(await run([fixture()],{markets:pair().reverse(),events:[flipped]}),a);
});
test('similar school and shared city names stay separate',()=>{
  const college=(label,team,code='X')=>sameTeam(label,team,code,true);
  assert.ok(college('Kent St.','Kent State Golden Flashes'));assert.ok(college('NAU','Northern Arizona Lumberjacks','NAU'));
  assert.ok(college('Miami (OH)','Miami (OH) RedHawks'));assert.ok(college('Miami (FL)','Miami Hurricanes'));
  for(const [label,team] of [['Indiana','Indiana State Sycamores'],['Miami','Miami (OH) RedHawks'],['Texas','Texas A&M Aggies'],['Florida','Florida Gulf Coast Eagles']])
    assert.equal(college(label,team),false,label+' / '+team);
  assert.ok(sameTeam('Los Angeles C','LA Clippers','LAC',false));assert.equal(sameTeam('Los Angeles L','LA Clippers','LAC',false),false);
  assert.ok(sameTeam('Blues','St. Louis Blues','STL',false));
});
test('unsafe matches and unusable books are left out',async()=>{
  const none=async(fixtures,options)=>assert.deepEqual(await run(fixtures,options),{});
  await none([fixture({startsAt:'2026-12-22T01:30:00.000Z'})]);
  await none([fixture({state:'in_progress'})]);
  await none([fixture(),fixture({id:'nba-2'})]);
  await none([fixture()],{events:[event(),event({slug:'nba-copy'})]});
  await none([fixture()],{events:[event({}, {bestBidQuote:null})]});
  await none([fixture()],{events:[event({}, {bestBidQuote:{value:'0.1000'}})]});
  await none([fixture()],{events:[event({}, {sportsMarketType:'basketball_team_first_half_winner'})]});
  await none([fixture()],{markets:pair().map(m=>({...m,yes_ask_size_fp:'5.00'}))});
  await none([fixture()],{markets:pair().map(m=>({...m,event_ticker:'KXNBAGAME-26DEC22CHIMIA'}))});
  await assert.rejects(run([fixture()],{series:{fee_type:'flat',fee_multiplier:1}}));
});
test('one failed league keeps its older dated prices; a rate limit is retried once',async()=>{
  const old={startsAt,checkedAt:'2026-12-21T20:55:00.000Z'},hockey=fixture({id:'nhl-1',league:'NHL',away:'A',home:'B'}),{get}=upstream();
  let limited=0;
  const flaky=async url=>{
    if(/NHL|nhl/.test(url))return new Response('',{status:500});
    if(url.includes('/series/')&&!limited++)return new Response('',{status:429});
    return get(url);
  };
  const games=await collect([fixture(),hockey],now,flaky,{'nhl-1':old},async()=>{});
  assert.equal(games['nhl-1'],old);assert.equal(games['nba-1'].checkedAt,new Date(now).toISOString());assert.equal(limited,2);
});

const request=(query='?day='+day,method='GET')=>new Request('https://watchthedesk.com/api/desk-best-price'+query,{method});
function database(){
  const conn=new DatabaseSync(':memory:');
  const bound=(sql,args)=>({first:async()=>conn.prepare(sql).get(...args)??null,run:async()=>conn.prepare(sql).run(...args)});
  return {prepare:sql=>({...bound(sql,[]),bind:(...args)=>bound(sql,args)})};
}
const board=async()=>({fixtures:[fixture()]});
test('no display rights or an invalid day means no upstream request',async()=>{
  const get=()=>assert.fail('unexpected request'),DB=database();
  const off=await bestPriceRoute(request(),{DB},board,now,get);
  assert.deepEqual(await off.json(),{day,state:'unavailable',games:{}});
  const env={DB,DESK_BEST_PRICE_DATA_RIGHTS:'1'};
  for(const query of ['','?day=2026-12-20','?day=2026-12-24','?day=x','?day='+day+'&url=x'])assert.equal((await bestPriceRoute(request(query),env,board,now,get)).status,400);
  assert.equal((await bestPriceRoute(request(undefined,'POST'),env,board,now,get)).status,405);
  assert.equal(bestPriceRoute(new Request('https://watchthedesk.com/'),env,board,now,get),undefined);
});
test('visitors share one refresh, and prices end when stale or at the start',async()=>{
  const env={DB:database(),DESK_BEST_PRICE_DATA_RIGHTS:'1'},{get,seen}=upstream(),down=async()=>new Response('',{status:503});
  const games=async(at,source=get)=>(await (await bestPriceRoute(request(),env,board,at,source)).json()).games;
  assert.ok((await games(now))['nba-1']);
  const calls=seen.length;
  assert.ok((await games(now+60_000))['nba-1']);assert.equal(seen.length,calls);
  assert.equal((await games(now+5*60_000,down))['nba-1'].checkedAt,new Date(now).toISOString());
  assert.deepEqual(await games(now+11*60_000,down),{});
  assert.ok((await games(now+13*60_000))['nba-1']);
  assert.deepEqual(await games(Date.parse(startsAt)),{});
});

test('the page shows profit on $10, and hides it when stale, mislinked or started',async()=>{
  const live=(await run([fixture()]))['nba-1'];
  class Node{
    constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.text='';this.classList={toggle:(c,on)=>{this[c]=on;}};}
    append(...xs){for(const x of xs){if(typeof x==='object')x.parentElement=this;this.children.push(x);}}
    replaceChildren(...xs){this.children=[];this.append(...xs);}
    set textContent(v){this.text=v;this.children=[];} get textContent(){return this.text+this.children.map(c=>c.textContent??c).join('|');}
    all(){return this.children.flatMap(c=>c instanceof Node?[c,...c.all()]:[]);}
    querySelector(s){return this.all().find(n=>n.className===s.slice(1));}
  }
  async function page(g,at=now){
    const root=new Node('main'),timers=[];
    class Clock extends Date{constructor(...a){super(...(a.length?a:[at]));}static now(){return at;}}
    const window={deskMarketPilot:{card:()=>new Node('p')}};
    runInNewContext(readFileSync(new URL('../public/desk-best-price.js',import.meta.url),'utf8'),{window,URL,Date:Clock,Intl,setInterval(){},setTimeout:f=>timers.push(f),
      fetch:async()=>Response.json({games:{'nba-1':g}}),document:{visibilityState:'visible',addEventListener(){},createElement:t=>new Node(t),
        querySelectorAll:s=>{const key=s.slice(6,-1).replace(/-(\w)/g,(_,c)=>c.toUpperCase());return root.all().filter(n=>key in n.dataset);}}});
    const game=['CHI','Chicago Bulls','MIA','Miami Heat',0,'4:30 PM','nba-1',startsAt];
    const tile=window.deskBestPrice.tile(game);
    root.append(window.deskMarketPilot.card(game,null,{}),...(tile?[tile]:[]));
    for(const f of timers)f();
    await new Promise(r=>setTimeout(r,20));
    return {root,tile,panel:root.all().find(n=>n.dataset.bestPriceFixture)};
  }
  const shown=await page(live);
  assert.equal(shown.tile.textContent,'Best price · CHI Kalshi · MIA about even');
  assert.equal(shown.panel.hidden,false);
  assert.match(shown.panel.textContent,/Chicago Bulls\|?Best price: Kalshi\|\$21\.78\|\$19\.98/);
  assert.match(shown.panel.textContent,/does not say who will win/);
  for(const g of [{...live,checkedAt:'2026-12-21T20:45:00.000Z'},{...live,links:{...live.links,kalshi:'https://kalshi.com.example/'}}]){
    const hidden=await page(g);assert.equal(hidden.panel.hidden,true);assert.equal(hidden.tile.hidden,true);
  }
  const started=await page(live,Date.parse(startsAt));
  assert.equal(started.panel,undefined);assert.equal(started.tile,null);
});
