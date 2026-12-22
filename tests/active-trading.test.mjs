import test from 'node:test';
import assert from 'node:assert/strict';
import {advance} from '../worker/portfolio.mjs';
import {prepareReview,runReview} from '../worker/trade-model.mjs';
import {forecastFor} from '../worker/trade-forecasts.mjs';
import {auditLedger} from '../scripts/desk-autopilot/astra/ledger.mjs';
import {ACTIVE,clearsReturn,activeThreshold,minimumCost,purchaseBudget} from '../scripts/desk-autopilot/astra/policy.mjs';

const model='gpt-6.3-astra',day='2026-12-21',now=Date.parse(day+'T15:00Z'),iso=n=>new Date(n).toISOString();
const idea=(i,game=i,kind='h2h')=>({marketId:'pm:'+i,fixtureId:'game'+game,
  kind,league:'nba',game:{espnEventId:String(game)},source:'Polymarket international',
  tokenId:String(2000+i),selection:'Away '+i,startsAt:iso(now+7200000),
  probability:.62,stake:10,decimalPrice:2,away:'Away '+game,home:'Home '+game,
  ...(kind==='player_prop'?{playerInfo:{playerId:String(i)}}:{})});
const quote=(at=now,fields={})=>({at:iso(at-500),ask:.49,askCost:.5,bid:.48,bidNet:.47,minSize:5,askSize:100,bidSize:100,...fields});
function setup(watchlist){
  const edition={day,model,bankroll:100,riskPolicy:ACTIVE,decision:'pass',cash:100,
    publishedAt:iso(now-60000),positions:[],watchlist};
  const quotes=watchlist.map(()=>quote());
  const snapshot=advance(null,edition,quotes,now,{managed:true});
  snapshot.marketScan={slot:now,strategy:ACTIVE};
  return {edition,snapshot,quotes,now,id:'test-1'};
}
async function review(x,intent){
  const plan=prepareReview(x);
  assert.ok(plan.maxMicros<=200000);
  const spec=JSON.parse(plan.body).text.format.schema.properties.actions;
  const actions={};
  for(const i of plan.indices){
    const label='position_'+i;
    assert.deepEqual(spec.properties[label].required,['action','probability','reason','amount']);
    const [action,probability,amount=action==='buy'?10:0]=intent(i);
    actions[label]={action,probability,amount,reason:'Observed game records and quote support this test proposal.'};
  }
  const {review}=await runReview(plan,{key:'offline-only',now:()=>x.now+10,get:async()=>Response.json({
    id:'resp_test',model,status:'completed',usage:{input_tokens:1400,output_tokens:670},
    output:[{type:'message',role:'assistant',content:[{type:'output_text',text:JSON.stringify({
      summary:'Evaluate the pregame opportunities and the available bids.',actions})}]}]})});
  return review;
}
const apply=(x,review,quotes=x.quotes)=>advance(x.snapshot,x.edition,quotes,x.now+20,{managed:true,review});

test('ten purchases exhaust the day and sale proceeds cannot fund a new order',async()=>{
  const x=setup(Array.from({length:12},(_,i)=>idea(i)));
  const first=await review(x,()=>['buy',.8]);
  const s=apply(x,first);
  assert.equal(first.strategy,ACTIVE);
  assert.equal(s.cash,0);assert.equal(s.events.length,10);
  assert.equal(s.equity,94);assert.equal(s.unrealizedPnl,-6);
  assert.equal(auditLedger(s,day,x.edition).openCost,100);
  x.snapshot=s;x.now+=900000;x.id='test-2';
  x.quotes=x.quotes.map(()=>quote(x.now));
  const second=await review(x,i=>i===0?['sell',.39]:['hold',.65]);
  assert.ok(second.actions.every(a=>a.index<10),'no new purchases offered once spent');
  const empty=apply(x,second,[null,...x.quotes.slice(1)]);
  assert.equal(empty.events.length,10);assert.equal(empty.cash,0);
  const next=apply(x,second);
  assert.deepEqual(next.events.slice(10).map(e=>[e.type,e.index,e.amount]),[['SELL',0,9.4]]);
  assert.equal(next.cash,9.4);assert.equal(next.realizedPnl,-.6);
  assert.equal(purchaseBudget(next).buyingPower,0);
  assert.equal(auditLedger(next,day,x.edition).openCost,90);
  assert.deepEqual(apply({...x,snapshot:next},second).events,next.events);
});

test('distinct props and score contracts can use the whole budget on one game without duplicate exposures',async()=>{
  const x=setup([idea(1),idea(2,1,'spreads'),idea(3,1,'player_prop'),idea(4,1,'totals'),idea(5,1,'player_prop')]);
  x.edition.watchlist[1].fixtureId='nba-espn-1';x.snapshot.positions[1].fixtureId='nba-espn-1';
  x.edition.watchlist[4].playerInfo.playerId='3';
  const r=await review(x,i=>['buy',[.55,.5525,.5525,.55,.545][i],[20,42,33,25,20][i]]);
  const s=apply(x,r);
  assert.deepEqual(s.events.map(e=>[e.index,e.amount]),[[1,42],[2,33],[3,25]]);
  assert.equal(s.cash,0);
  assert.equal(r.actions.filter(a=>a.constraint==='Overlapping position').length,2);
  const forced={...r,actions:r.actions.map(a=>({...a,action:'buy',amount:[20,42,33,25,20][a.index],limit:.5}))};
  assert.deepEqual(apply(x,forced).events,s.events);
  const at=now+7200001;
  for(const [i,p] of x.edition.watchlist.entries())Object.assign(p,{result:i===1?'win':'loss',resultSource:'https://gamma-api.polymarket.com/markets/'+(i+1)});
  const end=advance(s,x.edition,[],at,{managed:true});
  assert.equal(auditLedger(end,day,x.edition).settled,3);
  assert.equal(end.cash,84);assert.equal(purchaseBudget(end).buyingPower,0);
  assert.deepEqual(advance(end,x.edition,[],at+5000,{managed:true}).events,end.events);
});

test('a skip stays a skip, stale or repriced proposals expire, and a buy may exceed 30 shares within exit depth',async()=>{
  const x=setup(Array.from({length:8},(_,i)=>idea(i)));
  x.quotes[6]=quote(now,{ask:.09,bid:.08,askCost:.1,bidNet:.07});
  const r=await review(x,i=>i===0?['skip',.9]:['buy',i===1?.52:.75]);
  const qs=structuredClone(x.quotes);
  qs[2].at=iso(now-91000);qs[3].askCost=.501;qs[4].bidSize=8;qs[5].tokenId='wrong';qs[7].bidSize=10;
  const s=apply(x,r,qs);
  assert.deepEqual(s.events.map(e=>[e.index,e.amount,e.shares]),[[6,10,100],[7,5,10]]);
  assert.equal(r.actions.find(a=>a.index===6).amount,10);
  assert.match(s.missed.find(m=>m.index===4).reason,/\$5\.00 minimum/);
  assert.equal(r.actions.find(a=>a.index===1).constraint,'Return or size below minimum');
  const replay=advance(s,x.edition,x.quotes,now+3000,{managed:true,review:r});
  assert.deepEqual(replay.events,s.events);assert.equal(replay.cash,85);
});

test('the probability hurdle checks return, independently of the requested amount',()=>{
  for(const askCost of [.12,.32,.51,.88]){
    const q=quote(now,{askCost,bidNet:askCost-.032});
    const p=activeThreshold(q,5);
    assert.equal(p,activeThreshold(q,100));
    assert.ok(clearsReturn(p,askCost,q.bidNet));
    assert.ok(!clearsReturn(p-.00001,askCost,q.bidNet));
    assert.equal(activeThreshold(q,4.99),null);
  }
});

test('when fully spent a large portfolio rotates through held positions for sale only',()=>{
 const x=setup(Array.from({length:29},(_,i)=>idea(i)));
 const orders=x.snapshot.positions.slice(0,21).map(p=>({index:p.index,action:'buy',probability:.9,amount:5,
    limit:.5,reason:'Entry at the displayed quote.'}));
 const r={strategy:ACTIVE,id:'first',at:iso(now),summary:'Distinct game positions.',actions:orders};
 const held=apply(x,r);
 assert.equal(auditLedger(held,day,x.edition).open,20);
 x.snapshot=held;x.now+=1800000;x.quotes=x.quotes.map(()=>quote(x.now));
 const one=prepareReview(x);
 assert.equal(one.indices.filter(i=>i>=20).length,0);
 for(const i of one.indices){
    held.positions[i].latestReviewAt=iso(x.now-1000);
    held.positions[i].latestProbability=.4; // still urgent on the next check
 }
 const two=prepareReview(x);
 assert.deepEqual(two.indices.slice(0,4),[10,11,12,13]);
});

test('score forecasts inform an exact game total without substituting win odds',()=>{
 const p={...idea(8,9,'totals'),line:210.5,side:'under'};
 const f={id:'x',league:'NBA',espnEventId:'9',away:p.away,home:p.home,startsAt:p.startsAt,state:'scheduled',awayCode:'A',homeCode:'H'};
 const picks=['openai','claude','grok'].map((anchor,i)=>({fixtureId:'x',anchor,strategy:'independent-v2',receivedAt:iso(now-5000),
   away:'A',home:'H',awayScore:105+i,homeScore:104,winnerProbability:.8,winner:'A'}));
 assert.deepEqual(forecastFor(p,[f],picks,now),{forecasts:3,favor:2,medianTotal:210});
});

test('the minimum applies to spend, including fees, and never traps a small sale',async()=>{
  const x=setup([idea(9)]);
  x.quotes=[quote(now,{minSize:1})];
  const r=await review(x,()=>['buy',.78]);
  for(const amount of [.54,4.99]){
    const held=apply(x,{...r,actions:[{...r.actions[0],amount}]});
    assert.deepEqual(held.events,[]);assert.equal(held.cash,100);
    assert.match(held.missed[0].reason,/\$5\.00 minimum/);
    assert.deepEqual(apply({...x,snapshot:held},r).events,[]);
  }
  const bought=apply(x,{...r,actions:[{...r.actions[0],amount:5}]});
  assert.equal(bought.cash,95);assert.equal(bought.positions[0].shares,10);
  x.snapshot=bought;x.now+=15000;x.id='exit-small';
  x.quotes=[quote(x.now,{ask:.075,askCost:.08,bid:.06,bidNet:.054})];
  const sale=await review(x,()=>['sell',.03]);
  const sold=apply(x,sale);
  assert.deepEqual(sold.events.map(e=>[e.type,e.amount]),[['BUY',5],['SELL',.54]]);
  assert.equal(sold.cash,95.54);assert.equal(sold.realizedPnl,-4.46);
  assert.equal(auditLedger(sold,day,x.edition).sold,1);
  assert.deepEqual(apply({...x,snapshot:sold},sale).events,sold.events);
});

test('a sale never tops up a remaining $4.99, even in the same batch',async()=>{
  const x=setup(Array.from({length:11},(_,i)=>idea(i+1)));
  const r=await review(x,i=>i===10?['skip',.4]:['buy',.8,i===9?5.01:10]);
  x.snapshot=apply(x,r);assert.equal(x.snapshot.cash,4.99);
  x.now+=20000;x.id='swap';x.quotes=x.quotes.map(()=>quote(x.now));
  const swap=await review(x,i=>i===0?['sell',.4]:['hold',.6]);
  assert.ok(!swap.actions.some(a=>a.index===10));
  swap.actions.push({...r.actions.find(a=>a.index===1),index:10});
  for(const sale of [null,x.quotes[0]]){
    const next=apply(x,swap,[sale,...x.quotes.slice(1)]);
    assert.equal(next.cash,sale?14.39:4.99);
    assert.equal(next.positions[10].status,'watching');
    assert.equal(purchaseBudget(next).buyingPower,4.99);
    assert.match(next.missed.find(m=>m.index===10).reason,/daily budget/);
  }
});

test('a larger market lot rounds up and each addition must fit the remaining daily budget',()=>{
  const q=quote(now,{askCost:.5101,bidNet:.48,minSize:11});
  assert.equal(minimumCost(q),5.62);
  assert.equal(activeThreshold(q,5.61),null);
  assert.ok(activeThreshold(q,5.62)>0);
  assert.equal(activeThreshold(quote(),4.99),null);
  assert.ok(activeThreshold(quote(),5)>0);
});

test('one Astra decision can spend the entire $100 on a liquid contract and cannot spend a winning payout',async()=>{
  const x=setup([idea(11),idea(12)]);
  x.quotes=x.quotes.map(()=>quote(now,{askSize:500,bidSize:500}));
  const plan=prepareReview(x);
  const body=JSON.parse(plan.body);
  assert.match(body.input,/Remaining daily purchase budget \$100/);
  assert.equal(body.text.format.schema.properties.actions.properties.position_0.properties.amount.maximum,100);
  const r=await review(x,i=>i?['skip',.3]:['buy',.59,100]);
  const s=apply(x,r);
  assert.equal(s.cash,0);
  assert.equal(s.events[0].amount,100);
  assert.equal(s.events[0].shares,200);
  assert.equal(s.positions[0].stake,10,'old scan metadata never caps a fresh order');
  const at=now+7200001;
  Object.assign(x.edition.watchlist[0],{result:'win',resultSource:'https://gamma-api.polymarket.com/markets/11'});
  const paid=advance(s,x.edition,[],at,{managed:true});
  assert.equal(auditLedger(paid,day,x.edition).cash,200);
  assert.deepEqual(purchaseBudget(paid),{purchases:100,remainingBudget:0,buyingPower:0});
  assert.equal(purchaseBudget(setup([idea(91)]).snapshot).buyingPower,100);
});

test('the budget covers the original stake and multiple independent additions, including after a restart',async()=>{
  const p={...idea(1),stake:32,probability:.7,bidNet:.47};
  const edition={...setup([]).edition,positions:[p],decision:'allocate',cash:68};
  const snapshot=advance(null,edition,[],now,{managed:true});
  const x={edition,snapshot,id:'add1',now:now+10000,quotes:[quote(now+10000,{bidSize:500,askSize:500})]};
  const add=await review(x,()=>['buy',.7,26.35]);
  x.snapshot=JSON.parse(JSON.stringify(apply(x,add)));
  assert.equal(purchaseBudget(x.snapshot).buyingPower,41.65);
  x.now+=30000;x.id='add2';x.quotes=[quote(x.now,{bidSize:500,askSize:500})];
  const second=await review(x,()=>['buy',.7,41.65]);
  const next=apply(x,second);
  assert.deepEqual(next.events.map(e=>e.amount),[32,26.35,41.65]);
  assert.equal(auditLedger(next,day,edition).openCost,100);
  assert.equal(next.cash,0);
  assert.deepEqual(apply({...x,snapshot:next},second).events,next.events);
});

test('competing orders share $100, keep exact cents and recheck fresh depth at execution',async()=>{
  const x=setup([idea(1),idea(2),idea(3)]);
  x.quotes=x.quotes.map(()=>quote(now,{askSize:500,bidSize:500}));
  const r=await review(x,i=>['buy',[.82,.69,.66][i],[65.12,45,20][i]]);
  assert.deepEqual(r.actions.map(a=>a.amount),[65.12,34.88,null]);
  assert.equal(r.actions[2].constraint,'Daily budget');
  const forced={...r,actions:r.actions.map((a,i)=>({...a,amount:[65.12,45,20][i],action:'buy',limit:.5}))};
  const s=apply(x,forced);
  assert.deepEqual(s.events.map(e=>e.amount),[65.12,34.88]);assert.equal(s.cash,0);
  const qs=structuredClone(x.quotes);qs[0].askSize=70;
  assert.deepEqual(apply(x,forced,qs).events.map(e=>e.amount),[35,45,20]);
  await assert.rejects(review(x,()=>['buy',.9,100.01]),{code:'invalid_purchase'});
  await assert.rejects(review(x,()=>['buy',.9,8.005]),{code:'invalid_purchase'});
});
