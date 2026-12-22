import test from 'node:test';
import assert from 'node:assert/strict';
import {advance} from '../worker/portfolio.mjs';
import {prepareReview,runReview} from '../worker/trade-model.mjs';
import {forecastFor} from '../worker/trade-forecasts.mjs';
import {auditLedger} from '../scripts/desk-autopilot/astra/ledger.mjs';
import {ACTIVE,activeLimit,activeThreshold,minimumCost} from '../scripts/desk-autopilot/astra/policy.mjs';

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
    assert.deepEqual(spec.properties[label].required,['action','probability','reason']);
    const [action,probability]=intent(i);
    actions[label]={action,probability,reason:'Observed game records and quote support this test proposal.'};
  }
  const {review}=await runReview(plan,{key:'offline-only',now:()=>x.now+10,get:async()=>Response.json({
    id:'resp_test',model,status:'completed',usage:{input_tokens:1400,output_tokens:670},
    output:[{type:'message',role:'assistant',content:[{type:'output_text',text:JSON.stringify({
      summary:'Evaluate the pregame opportunities and the available bids.',actions})}]}]})});
  return review;
}
const apply=(x,review,quotes=x.quotes)=>advance(x.snapshot,x.edition,quotes,x.now+20,{managed:true,review});

test('ten approved positions deploy $100, then only a real sale can fund another purchase',async()=>{
  const x=setup(Array.from({length:12},(_,i)=>idea(i)));
  const first=await review(x,()=>['buy',.8]);
  const s=apply(x,first);
  assert.equal(first.strategy,ACTIVE);
  assert.equal(s.cash,0);assert.equal(s.events.length,10);
  assert.equal(s.equity,94);assert.equal(s.unrealizedPnl,-6);
  assert.equal(auditLedger(s,day,x.edition).openCost,100);
  x.snapshot=s;x.now+=900000;x.id='test-2';
  x.quotes=x.quotes.map(()=>quote(x.now));
  const second=await review(x,i=>i===0?['sell',.39]:i<10?['hold',.65]:['buy',i===11?.8:.75]);
  const empty=apply(x,second,[null,...x.quotes.slice(1)]);
  assert.equal(empty.events.length,10);assert.equal(empty.cash,0);
  const next=apply(x,second);
  assert.deepEqual(next.events.slice(10).map(e=>[e.type,e.index,e.amount]),[['SELL',0,9.4],['BUY',11,9.4]]);
  assert.equal(next.cash,0);assert.equal(next.realizedPnl,-.6);
  assert.equal(auditLedger(next,day,x.edition).openCost,99.4);
  assert.deepEqual(apply({...x,snapshot:next},second).events,next.events);
});

test('distinct props and score contracts share game risk, with no stacked team bets or player alternates',async()=>{
  const x=setup([idea(1),idea(2,1,'spreads'),idea(3,1,'player_prop'),idea(4,1,'totals'),idea(5,1,'player_prop')]);
  x.edition.watchlist[1].fixtureId='nba-espn-1';x.snapshot.positions[1].fixtureId='nba-espn-1';
  x.edition.watchlist[4].playerInfo.playerId='3';
  const r=await review(x,i=>['buy',[.55,.5525,.5525,.55,.545][i]]);
  const s=apply(x,r);
  assert.equal(s.events.length,3);
  assert.deepEqual(s.events.map(e=>e.index),[1,2,3]);
  assert.equal(s.cash,85);
  assert.equal(s.events[2].amount,3.8);
  assert.equal(r.actions.filter(a=>a.constraint==='Overlapping position').length,2);
  const forced={...r,actions:r.actions.map(a=>({...a,action:'buy',amount:10,limit:.5}))};
  assert.deepEqual(apply(x,forced).events,s.events);
  const at=now+7200001;
  for(const [i,p] of x.edition.watchlist.entries())Object.assign(p,{result:i===1?'win':'loss',resultSource:'https://gamma-api.polymarket.com/markets/'+(i+1)});
  const end=advance(s,x.edition,[],at,{managed:true});
  assert.equal(auditLedger(end,day,x.edition).settled,3);
  assert.equal(end.cash,96.2);
  assert.deepEqual(advance(end,x.edition,[],at+5000,{managed:true}).events,end.events);
});

test('a skip stays a skip, stale or repriced proposals expire, and no buy exceeds exit depth or the share ceiling',async()=>{
  const x=setup(Array.from({length:7},(_,i)=>idea(i)));
  x.quotes[6]=quote(now,{ask:.09,bid:.08,askCost:.1,bidNet:.07});
  const r=await review(x,i=>i===0?['skip',.9]:['buy',i===1?.52:.75]);
  const qs=structuredClone(x.quotes);
  qs[2].at=iso(now-91000);qs[3].askCost=.501;qs[4].bidSize=8;qs[5].tokenId='wrong';
  const s=apply(x,r,qs);
  assert.deepEqual(s.events.map(e=>[e.index,e.amount,e.shares]),[[6,3,30],[4,4,8]]);
  assert.equal(r.actions.find(a=>a.index===1).constraint,'Return or size below minimum');
  const replay=advance(s,x.edition,x.quotes,now+3000,{managed:true,review:r});
  assert.deepEqual(replay.events,s.events);assert.equal(replay.cash,93);
});

test('for each price, the published entry floor funds the exact minimum and one tick less fails',()=>{
  for(const askCost of [.12,.32,.51,.88])for(const basis of [0,2,4,7]){
    const q=quote(now,{askCost,bidNet:askCost-.032});
    const required=activeThreshold(q,basis);
    const needed=basis+minimumCost(q);
    if(required==null){assert.ok(activeLimit(.999,askCost,q.bidNet)<needed);continue;}
    assert.ok(activeLimit(required,askCost,q.bidNet)>=needed-1e-8);
    assert.ok(activeLimit(required-.00001,askCost,q.bidNet)<needed-1e-8);
  }
});

test('a large portfolio rotates through held positions while reviewing new opportunities',()=>{
 const x=setup(Array.from({length:29},(_,i)=>idea(i)));
 const orders=x.snapshot.positions.slice(0,21).map(p=>({index:p.index,action:'buy',probability:.9,amount:5,
    limit:.5,reason:'Entry at the displayed quote.'}));
 const r={strategy:ACTIVE,id:'first',at:iso(now),summary:'Distinct game positions.',actions:orders};
 const held=apply(x,r);
 assert.equal(auditLedger(held,day,x.edition).open,20);
 x.snapshot=held;x.now+=1800000;x.quotes=x.quotes.map(()=>quote(x.now));
 const one=prepareReview(x);
 assert.equal(one.indices.filter(i=>i>=20).length,6);
 for(const i of one.indices){
    held.positions[i].latestReviewAt=iso(x.now-1000);
    held.positions[i].latestProbability=.4; // still urgent on the next check
 }
 const two=prepareReview(x);
 assert.deepEqual(two.indices.slice(0,4),[4,5,6,7]);
});

test('score forecasts inform an exact game total without substituting win odds',()=>{
 const p={...idea(8,9,'totals'),line:210.5,side:'under'};
 const f={id:'x',league:'NBA',espnEventId:'9',away:p.away,home:p.home,startsAt:p.startsAt,state:'scheduled',awayCode:'A',homeCode:'H'};
 const picks=['openai','claude','grok'].map((anchor,i)=>({fixtureId:'x',anchor,strategy:'independent-v2',receivedAt:iso(now-5000),
   away:'A',home:'H',awayScore:105+i,homeScore:104,winnerProbability:.8,winner:'A'}));
 assert.deepEqual(forecastFor(p,[f],picks,now),{forecasts:3,favor:2,medianTotal:210});
});
