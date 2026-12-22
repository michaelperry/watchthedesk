import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advance,QUOTE_TTL_MS,tradeRiskLimit,openingRiskLimit,validOpeningRisk,entryRoi} from '../worker/portfolio.mjs';
const start=Date.parse('2026-12-16T16:00:00Z'), now=start+60000;
const iso=x=>new Date(x).toISOString();
const position=(n,overrides={})=>({fixtureId:'event-'+n,marketId:'pm:'+n,selection:'Team '+n,
  startsAt:iso(start+3600000),stake:50,probability:.55,decimalPrice:2,source:'Polymarket international',
  sourceUrl:'https://polymarket.com/event/team-'+n,tokenId:'private-token-'+n,...overrides});
const edition=()=>({day:'2026-12-16',bankroll:100,publishedAt:iso(start),decision:'allocate',
  positions:[position(1),position(2)],watchlist:[position(3,{probability:.67}),position(4,{stake:10,probability:.66})]});
const book=(changes={})=>({bid:.49,ask:.5,bidNet:.48,askCost:.51,bidSize:500,askSize:500,minSize:5,at:iso(now),...changes});
const exit=(changes={})=>book({bid:.62,bidNet:.61,ask:.63,askCost:.64,...changes});
const later=(q,t)=>({...q,at:iso(t)});
const flow=(s,type)=>s.events.filter(e=>e.type===type);
test('paper opening is immutable, full cost is debited, and missing quotes never mark at zero',()=>{
 const d=edition(),copy=structuredClone(d),s=advance(null,d,[],now);
 assert.deepEqual(d,copy);assert.equal(s.cash,0);assert.equal(s.realizedPnl,0);
 assert.equal(s.equity,null);assert.equal(s.unrealizedPnl,null);
 assert.equal(s.positions[0].shares,100);assert.equal(s.positions[0].costBasis,50);assert.equal(s.positions[0].entryPrice,.5);
 assert.equal(s.positions[0].quoteStatus,'missing');assert.equal(s.positions[0].markPrice,null);
 assert.equal(s.positions[2].status,'watching');assert.equal(s.positions[2].shares,0);
 assert.deepEqual(s.events.map(e=>e.type),['OPEN','OPEN']);assert.ok(!JSON.stringify(s).includes('private-token'));
 assert.deepEqual(JSON.parse(JSON.stringify(s)),s);
});
test('equity is cash plus fresh executable net bids, never midpoint or expired marks',()=>{
 const d=edition(),qs=[book(),book(),null,null],s=advance(null,d,qs,now);
 assert.equal(s.equity,96);assert.equal(s.unrealizedPnl,-4);assert.equal(s.positions[0].marketValue,48);
 const old=advance(s,d,qs,now+QUOTE_TTL_MS+1);
 assert.equal(old.equity,null);assert.equal(old.positions[0].quoteStatus,'stale');assert.equal(old.positions[1].marketValue,null);
 assert.equal(s.equity,96);assert.equal(advance(s,d,[book(),null,null,null],now+1).equity,null);
});
test('whole exit plus purchases rank by fee-adjusted ROI, cap new risk and cannot replay',()=>{
 const d=edition(),qs=[exit(),book(),book(),book({minSize:1})],s=advance(null,d,qs,now);
 assert.deepEqual(s.events.map(e=>e.type),['OPEN','OPEN','SELL','BUY','BUY']);
 assert.deepEqual(flow(s,'BUY').map(e=>[e.index,e.amount]),[[2,5.61],[3,5.1]]);
 assert.equal(s.cash,50.29);assert.equal(s.realizedPnl,11);assert.equal(s.positions[0].shares,0);
 assert.equal(s.positions[0].filledShares,100);assert.equal(s.positions[2].entryPrice,.51);assert.equal(s.positions[2].markPrice,.48);
 assert.equal(s.events[2].price,.61);assert.equal(s.events[2].pnl,11);assert.equal(s.events[2].amount,61);
 assert.match(s.events[2].reason,/61.00¢.*55.00¢/);assert.match(s.events[3].reason,/Expected return/);
 assert.equal(new Set(s.events.map(e=>e.id)).size,s.events.length);
 assert.deepEqual(advance(JSON.parse(JSON.stringify(s)),d,qs,now),s);
 const repeated=advance(s,d,qs,now+1000);
 assert.deepEqual(repeated.events,s.events);assert.equal(repeated.cash,s.cash);
});
test('bad quotes, wrong alignment, inadequate depth, stale or future data forbid execution',()=>{
 const d=edition();
 for(const q of [null,exit({at:iso(now+1)}),exit({at:iso(now-QUOTE_TTL_MS-1)}),exit({at:'bad'}),exit({bidSize:99}),
   exit({minSize:101}),exit({ask:.58}),exit({bidNet:.75}),exit({askCost:.50}),exit({bidNet:NaN}),exit({askCost:Infinity})]) {
   const s=advance(null,d,[q,book(),book(),book()],now);assert.equal(s.events.length,2);assert.equal(s.equity,null);
 }
 const less=advance(null,d,[exit(),book()],now);
 assert.equal(less.events.length,2);assert.equal(less.equity,null);
 const close=advance(null,d,[exit({bidNet:.57}),book(),book(),book()],now);
 assert.equal(close.events.length,2);
});
test('unfavorable all-in spread, minimum order and repeated games block reallocations',()=>{
 const d=edition();
 d.watchlist.push(position(5,{fixtureId:'event-2',probability:.95}));
 d.watchlist.push(position(6,{fixtureId:'event-1',probability:.95}));
 const s=advance(null,d,[exit(),book(),book({bidNet:.34}),book({minSize:30}),book(),book()],now);
 assert.equal(s.cash,61);assert.equal(flow(s,'BUY').length,0);assert.equal(s.equity,109);
 const t=now+5000;
 const next=advance(s,d,[null,later(book(),t),later(book({askSize:10}),t),null,null,null],t);
 assert.equal(flow(next,'BUY').length,1);assert.equal(next.positions[2].shares,10);assert.equal(next.positions[2].costBasis,5.1);
});
test('sold watchlist positions never reopen, even if attractive quotes return',()=>{
 const d=edition(),s=advance(null,d,[exit(),book(),book(),null],now),t=now+10000;
 const closed=advance(s,d,[null,null,exit({bid:.72,bidNet:.71,ask:.73,askCost:.74,at:iso(t)}),null],t);
 assert.equal(closed.positions[2].status,'sold');assert.equal(flow(closed,'SELL').length,2);
 const again=advance(closed,d,[null,null,later(book(),t+5000),null],t+5000);
 assert.equal(flow(again,'BUY').length,1);assert.equal(again.positions[2].status,'sold');
});
test('at kickoff trading and mark updates stop, and only held shares settle once',()=>{
 const d=edition(),s=advance(null,d,[exit(),book(),book(),null],now),kick=start+3600000;
 const closed=advance(s,d,[exit(),exit(),exit(),book()].map(q=>later(q,kick)),kick);
 assert.equal(closed.equity,null);assert.equal(closed.positions[1].quoteStatus,'started');assert.deepEqual(closed.events,s.events);
 d.positions[0].result='win';d.positions[1].result='loss';d.watchlist[0].result='win';d.watchlist[1].result='win';
 const done=advance(closed,d,[],kick+3600000);
 assert.equal(flow(done,'SETTLE').length,2);assert.equal(done.positions[0].status,'sold');
 assert.equal(done.positions[2].result,'win');assert.equal(done.cash,66.39);assert.equal(done.realizedPnl,-33.61);
 assert.equal(done.equity,done.cash);assert.equal(done.unrealizedPnl,0);
 const replay=advance(done,d,[],kick+7200000);assert.equal(replay.cash,done.cash);assert.deepEqual(replay.events,done.events);
});
test('ESPN entries hold to final, never trade, and push and void refund exactly the filled stake',()=>{
 const d=edition();
 d.positions[0].marketId='espn:123:h2h';d.positions[1].source='ESPN / DraftKings';
 const s=advance(null,d,[exit(),exit(),book(),book()],now);
 assert.equal(s.equity,null);assert.equal(s.positions[0].quoteStatus,'hold_to_final');assert.equal(s.events.length,2);
 d.positions[0].result='push';d.positions[1].result='void';
 const done=advance(s,d,[],start+7200000);
 assert.equal(done.equity,100);assert.equal(done.realizedPnl,0);assert.equal(done.cash,100);
});
test('a pass stays in cash and a revised edition, reversed clock or broken allocation is refused',()=>{
 const d=edition(),pass={...d,positions:[],decision:'pass'};
 const idle=advance(null,pass,[book(),book()],now);
 assert.equal(idle.equity,100);assert.equal(idle.cash,100);assert.deepEqual(idle.events,[]);
 const s=advance(null,d,[],now);assert.throws(()=>advance(s,d,[],now-1),/inconsistent/);
 const revised=structuredClone(d);revised.positions[0].probability=.75;
 assert.throws(()=>advance(s,revised,[],now),/inconsistent/);
 d.positions[0].stake=51;assert.throws(()=>advance(null,d,[],now),/allocation/);
});
test('an unfilled but still executable ask can receive later sale proceeds exactly once',()=>{
 const d=edition(),initial=advance(null,d,[book(),book(),book(),null],now);
 const t=now+15000,qs=[later(exit(),t),book(),book(),null];
 const rotated=advance(initial,d,qs,t);
 assert.equal(flow(rotated,'BUY').length,1);assert.equal(rotated.positions[2].costBasis,5.61);
 assert.equal(rotated.positions[2].quoteAt,iso(now));
 assert.deepEqual(advance(rotated,d,qs,t+1000).events,rotated.events);
 const k=now+QUOTE_TTL_MS+1;
 const expired=advance(initial,d,[later(exit(),k),null,book(),null],k);
 assert.equal(flow(expired,'BUY').length,0);assert.equal(expired.positions[2].quoteStatus,'stale');
});

// An older, fully allocated edition with one position still below the new ceiling.
const four=()=>({...edition(),watchlist:[],positions:[25,4,35,36].map((stake,i)=>position(i+1,{stake,probability:i===1?.69:.55}))});
const discount=(changes={})=>book({bid:.38,bidNet:.37,ask:.39,askCost:.4,...changes});
test('an edition with four active games and no watchlist can move exit cash into a better existing position',()=>{
 const d=four(),before=structuredClone(d),qs=[exit(),discount(),book(),book()];
 const initial=advance(null,d,[],start),s=advance(initial,d,qs,now);
 assert.deepEqual(d,before);assert.equal(initial.positions[1].costBasis,4);
 assert.equal(s.positions[0].status,'sold');assert.equal(s.cash,24.5);assert.equal(s.realizedPnl,5.5);
 const p=s.positions[1];assert.equal(p.stake,4);assert.equal(p.probability,.69);
 assert.equal(p.costBasis,10);assert.equal(p.shares,23);assert.equal(p.filledShares,23);
 assert.equal(p.entryPrice,10/23);assert.equal(p.marketValue,8.51);assert.equal(p.addedAt,iso(now));
 assert.equal(p.openedAt,d.publishedAt);
 assert.equal(s.equity,101.17);assert.equal(s.unrealizedPnl,-4.33);
 const buys=flow(s,'BUY');assert.equal(buys.length,1);assert.equal(buys[0].shares,15);
 assert.equal(buys[0].amount,6);assert.equal(buys[0].price,.4);assert.match(buys[0].reason,/Added to/);
 assert.equal(flow(s,'OPEN')[1].shares,8);
 assert.deepEqual(advance(JSON.parse(JSON.stringify(s)),d,qs,now),s);
});
test('the entire adjusted holding must fit the book and each game may receive just one increase',()=>{
 const d=four();
 for(const depth of [{bidSize:12},{bidSize:18},{askSize:12},{bidSize:8},{askSize:0}]){
   const s=advance(null,d,[exit(),discount(depth),null,null],now);
   assert.equal(flow(s,'BUY').length,0);assert.equal(s.positions[1].costBasis,4);
 }
 const shallow=advance(null,d,[exit(),discount({bidSize:21}),null,null],now);
 assert.equal(flow(shallow,'BUY')[0].amount,5.2);assert.equal(flow(shallow,'BUY')[0].shares,13);
 assert.equal(shallow.positions[1].shares,21);assert.equal(shallow.positions[1].entryPrice,9.2/21);
 const t=now+1000,deep=advance(shallow,d,[null,later(discount(),t),null,null],t);
 assert.equal(flow(deep,'BUY').length,1);assert.equal(deep.positions[1].costBasis,9.2);
 const t2=t+1000,closed=advance(deep,d,[null,exit({bid:.74,bidNet:.73,ask:.75,askCost:.76,at:iso(t2)}),null,null],t2);
 assert.equal(flow(closed,'SELL')[1].shares,21);assert.equal(flow(closed,'SELL')[1].amount,15.33);
 assert.equal(closed.positions[1].realizedPnl,6.13);
 const replay=advance(closed,d,[discount({at:iso(t2+1000)}),discount({at:iso(t2+1000)}),null,null],t2+1000);
 assert.equal(flow(replay,'BUY').length,1);assert.equal(replay.positions[1].status,'sold');
});
test('disabling buys or crossing Pacific midnight blocks entries and increases while still permitting exits',()=>{
 const d=four();d.watchlist=[position(5,{probability:.7})];
 for(const p of [...d.positions,...d.watchlist])p.startsAt='2026-12-17T16:00:00Z';
 const atMidnight=Date.parse('2026-12-17T08:00:00Z');
 for(const [t,opt] of [[now,{allowBuys:false}],[atMidnight,{}],[atMidnight+1000,{allowBuys:true}]]) {
   const qs=[exit(),discount(),book(),book(),discount()].map(q=>later(q,t));
   const s=advance(null,d,qs,t,opt);
   assert.equal(flow(s,'SELL').length,1);assert.equal(flow(s,'BUY').length,0);assert.equal(s.cash,30.5);
 }
 const tick=atMidnight-1,qs=[exit(),discount(),null,null,null].map(q=>q?later(q,tick):q);
 assert.equal(flow(advance(null,d,qs,tick),'BUY').length,1);
});
test('replayed and stale quotes cannot increase risk, and verified results pay on all filled shares',()=>{
 const d=four(),s=advance(null,d,[book(),discount(),null,null],now);
 const after=advance(s,d,[later(exit(),now+1000),discount(),null,null],now+1000);
 assert.equal(after.cash,30.5);assert.equal(flow(after,'BUY').length,0);
 const stale=advance(after,d,[null,discount(),null,null],now+QUOTE_TTL_MS+1);
 assert.equal(flow(stale,'BUY').length,0);
 const t=now+QUOTE_TTL_MS+2000,increased=advance(stale,d,[null,later(discount(),t),null,null],t);
 assert.equal(increased.positions[1].shares,23);
 d.positions.forEach((p,i)=>p.result=['loss','win','push','void'][i]);
 const final=advance(increased,d,[],start+7200000,{allowBuys:false});
 assert.equal(final.cash,118.5);assert.equal(final.realizedPnl,18.5);assert.equal(final.equity,118.5);
 assert.equal(flow(final,'SETTLE')[0].shares,23);assert.equal(flow(final,'SETTLE')[0].pnl,13);
 assert.equal(final.positions[0].status,'sold');
});
test('watchlist and add opportunities compete by net ROI without exceeding four active games',()=>{
 const d=four();d.watchlist=[position(5,{stake:25,probability:.75}),position(6,{stake:25,probability:.70})];
 const s=advance(null,d,[exit(),discount(),null,null,discount(),discount()],now);
 assert.deepEqual(flow(s,'BUY').map(e=>[e.index,e.amount]),[[4,10],[1,6]]);
 assert.equal(s.positions.filter(p=>p.status==='open').length,4);
 assert.equal(s.cash,14.5);assert.equal(s.positions[1].costBasis,10);
});

const choice=(index,action,overrides={})=>({index,action,probability:action==='sell'?.30:.72,
 reason:'Reassessed the matchup after the latest availability report.',
 limit:action==='sell'?.47:action==='buy'?.51:null,amount:action==='buy'?12:null,...overrides});
const review=(actions,at=now,id='2026-12-16:'+Math.floor(at/900000)*900000)=>({
 id,at:iso(at),summary:'The revised outlook calls for limited changes to the portfolio.',actions});
const managed=(prev,d,qs,at=now,r=null,options={})=>advance(prev,d,qs,at,{managed:true,review:r,...options});
test('managed ticks never trade from an old threshold, omitted action, hold or skip',()=>{
 const d=edition(),qs=[exit(),book(),discount(),discount()],passive=managed(null,d,qs);
 assert.deepEqual(passive.events.map(e=>e.type),['OPEN','OPEN']);
 assert.equal(passive.equity,109);assert.equal(passive.cash,0);
 assert.equal(passive.positions[0].latestProbability,undefined);
 const act=review([choice(0,'hold',{probability:.57}),choice(2,'skip',{probability:.81})]);
 const s=managed(passive,d,qs,now,act);
 assert.equal(s.lastReviewId,act.id);assert.equal(s.lastReviewAt,iso(now));assert.equal(s.lastReviewSummary,act.summary);
 assert.equal(s.positions[0].latestProbability,.57);assert.equal(s.positions[0].probability,.55);
 assert.equal(s.positions[2].latestAction,'skip');assert.equal(s.positions[2].latestReason,act.actions[1].reason);
 assert.equal(s.positions[1].latestProbability,undefined);assert.deepEqual(s.events,passive.events);
 const next=managed(s,d,qs.map(q=>later(q,now+2000)),now+2000);
 assert.deepEqual(next.events,s.events);assert.equal(next.positions[0].latestProbability,.57);
});
test('a fresh reviewed loss sale funds an explicit watchlist buy on a previously marked executable book',()=>{
 const d=edition(),frozen=structuredClone(d),qs=[book(),exit(),book(),discount()];
 const passive=managed(null,d,qs,now+5000),copy=structuredClone(passive);
 const sell=choice(0,'sell',{limit:.48,reason:'A late injury cuts our estimate below the current bid.'});
 const buy=choice(2,'buy',{limit:.51,amount:10.2,probability:.69,reason:'The net ask still leaves a cushion after fees.'});
 const act=review([buy,sell],now+10000),s=managed(passive,d,qs,now+11000,act);
 assert.deepEqual(d,frozen);assert.deepEqual(passive,copy);
 assert.deepEqual(s.events.map(e=>e.type),['OPEN','OPEN','SELL','BUY']);
 assert.equal(s.cash,41.37);assert.equal(s.realizedPnl,-2);assert.equal(s.positions[1].status,'open');
 assert.equal(s.positions[2].shares,13);assert.equal(s.positions[2].costBasis,6.63);
 assert.equal(s.positions[2].probability,.67);assert.equal(s.positions[2].latestProbability,.69);
 assert.equal(s.positions[0].probability,.55);assert.equal(s.positions[0].latestProbability,.3);
 assert.equal(s.events[2].price,.48);assert.equal(s.events[2].amount,48);assert.equal(s.events[2].reason,sell.reason);
 assert.equal(s.events[3].reviewId,act.id);assert.equal(s.events[3].reviewAt,act.at);
 assert.equal(s.events[3].probability,.69);assert.equal(s.events[3].limit,.51);
 assert.equal(s.events[3].reason,buy.reason);assert.equal(s.events[3].bookAt,iso(now));
 assert.deepEqual(managed(JSON.parse(JSON.stringify(s)),d,qs,now+11000,act),s);
});
test('a valid order without a fill expires after one evaluation, even after a quote improves',()=>{
 const d=edition(),sell=review([choice(0,'sell',{limit:.61})]);
 const s=managed(null,d,[book(),book(),null,null],now,sell);
 assert.deepEqual(s.reviewIds,[sell.id]);assert.equal(s.positions[0].latestAction,'sell');
 const t=now+20000,qs=[later(exit(),t),null,null,null];
 for (const r of [null,sell,{...sell,at:iso(t)},{...sell,id:'other'},{...sell,id:'older',at:iso(now-1)}]) {
   const again=managed(s,d,qs,t,r);
   assert.equal(again.positions[0].status,'open');assert.equal(again.events.length,2);
   assert.deepEqual(again.reviewIds,s.reviewIds);assert.equal(again.positions[0].markPrice,.61);
 }
 const fresh={...sell,id:'other',at:iso(t)},sold=managed(s,d,qs,t,fresh);
 assert.equal(sold.positions[0].status,'sold');assert.deepEqual(sold.reviewIds,[sell.id,'other']);
 const recycled=managed(sold,d,[null,exit(),null,null],t+1000,
   {...sell,at:iso(t+1000),actions:[choice(1,'sell')]});
 assert.equal(recycled.positions[1].status,'open');assert.deepEqual(recycled.reviewIds,sold.reviewIds);
});
test('malformed, expired, future and conflicting reviews are ignored in full without losing marks',()=>{
 const d=edition(),at=now+240000,qs=[later(exit(),at),later(book(),at),null,null];
 const sell=choice(0,'sell'),valid=review([sell],at);
 const badChoice=[{probability:0},{probability:1},{probability:NaN},{action:'submit'},{action:'buy',amount:0},
   {action:'buy',amount:null},{action:'buy',amount:Infinity},{action:'hold'},{action:'skip'},{index:-1},{index:1.5},
   {index:4},{index:0},{limit:-.01},{limit:1.01},{limit:null},{limit:'0.58'},{reason:''},{reason:'<b>unsafe</b>'},{amount:10}];
 for(const r of [undefined,{...valid,id:''},{...valid,summary:''},{...valid,at:'bad'},
  {...valid,at:iso(at+1)},{...valid,at:iso(at-180001)},{...valid,actions:[]},
  ...badChoice.map(v=>({...valid,actions:[sell,choice(1,'sell',v)]}))]) {
   const s=managed(null,d,qs,at,r);
   assert.equal(s.events.length,2);assert.equal(s.equity,109);assert.equal(s.lastReviewId,undefined);
 }
 assert.equal(flow(managed(null,d,qs,at,{...valid,at:iso(at-180000)}),'SELL').length,1);
});
test('managed orders use fee-adjusted limits and cannot consume a stale, crossed, malformed or shallow book',()=>{
 const d=edition(),act=review([choice(0,'sell',{limit:.61}),choice(2,'buy',{limit:.5})]);
 const t=now+30000,at=iso(t),reviewed=review(act.actions,t);
 for(const q of [exit({bidNet:.609999}),exit({bidSize:99}),exit({bid:.63}),exit({askSize:0}),
    exit({bidNet:.63}),exit({askCost:.61}),exit({at:iso(t+1)}),exit({at:iso(t-90001)}),null]) {
   const s=managed(null,d,[q,book(),book(),book()],t,reviewed);assert.equal(s.events.length,2);
 }
 const sold=managed(null,d,[exit({at}),book(),book(),book()],t,reviewed);
 assert.equal(flow(sold,'SELL').length,1);assert.equal(flow(sold,'BUY').length,0);
 assert.equal(sold.cash,61);
 const miss=managed(null,d,[exit(),book(),discount()],now,act);
 assert.equal(miss.equity,null);assert.equal(miss.events.length,2);
});
test('only new reviewed probability with at least five percent return after friction and risk supports a buy',()=>{
 const d=edition(),qs=[exit(),book(),book(),discount()],sell=choice(0,'sell');
 d.watchlist[0].probability=.85;
 for(const estimate of [.50,.55,.565,.58]){
   const s=managed(null,d,qs,now,review([sell,choice(2,'buy',{probability:estimate})]));
   assert.equal(s.cash,61);assert.equal(flow(s,'BUY').length,0);
   assert.equal(s.positions[2].probability,.85);assert.equal(s.positions[2].latestProbability,estimate);
 }
 d.watchlist[0].probability=.40;
 const subminimum=managed(null,d,qs,now,review([sell,choice(2,'buy',{probability:.60})]));
 assert.equal(flow(subminimum,'BUY').length,0);assert.equal(subminimum.cash,61);
 const s=managed(null,d,qs,now,review([sell,choice(2,'buy',{probability:.66})]));
 assert.equal(flow(s,'BUY').length,1);assert.equal(s.positions[2].costBasis,5.1);assert.equal(s.positions[3].status,'watching');
});
test('reviewed adds respect requested budget, minimum size, whole-position depth, cap and one-add rule',()=>{
 const d=four(),qs=[exit(),discount(),discount(),book()];
 const act=(amount,at=now,id='first')=>review([choice(0,'sell'),choice(1,'buy',{limit:.40,amount})],at,id);
 const s=managed(null,d,qs,now,act(5));assert.equal(s.positions[1].costBasis,9);
 assert.equal(s.positions[1].shares,20.5);assert.equal(s.positions[1].entryPrice,9/20.5);
 assert.equal(flow(s,'BUY')[0].shares,12.5);assert.equal(s.positions[2].costBasis,35);
 const t=now+5000,again=managed(s,d,qs.map(q=>later(q,t)),t,act(6,t,'second'));
 assert.equal(flow(again,'BUY').length,1);assert.equal(again.positions[1].costBasis,9);
 assert.equal(managed(null,d,qs,now,act(20)).positions[1].costBasis,10);
 assert.equal(managed(null,d,qs,now,act(1)).positions[1].costBasis,4);
 assert.equal(managed(null,d,[exit(),discount({bidSize:12}),null,null],now,act(10)).positions[1].costBasis,4);
 assert.equal(managed(null,d,qs,now,act(10),{allowBuys:false}).positions[1].costBasis,4);
});
test('managed buying cannot re-enter a sold game, duplicate a game, or exceed four active positions',()=>{
 const d=four();d.watchlist=[position(5,{fixtureId:'event-1'}),position(6,{fixtureId:'event-2'}),position(7),position(8)];
 const qs=[exit(),book(),book(),book(),discount(),discount(),discount(),discount()];
 const actions=[choice(0,'sell'),...[4,5,6,7].map(i=>choice(i,'buy',{amount:5}))];
 const s=managed(null,d,qs,now,review(actions));
 assert.deepEqual(flow(s,'BUY').map(e=>e.index),[6]);assert.equal(s.positions[0].status,'sold');
 assert.equal(s.positions.filter(p=>p.status==='open').length,4);
 const t=now+2000,next=managed(s,d,qs.map(q=>later(q,t)),t,review([choice(0,'buy')],t,'next'));
 assert.equal(next.positions[0].status,'sold');assert.equal(flow(next,'BUY').length,1);
});
test('managed mode keeps legacy opening fills and independently settles, including newly purchased shares',()=>{
 const d=edition(),qs=[exit(),book(),book(),null];
 const legacy=advance(null,d,[book(),book(),null,null],now-1),old=structuredClone(legacy);
 const s=managed(legacy,d,qs,now,review([choice(0,'sell'),choice(2,'buy',{amount:10.2})]));
 assert.deepEqual(s.events.slice(0,2),old.events);assert.deepEqual(legacy,old);
 const t=start+3600000,started=managed(s,d,qs.map(q=>q?later(q,t):null),t,review([choice(1,'sell')],t,'after-tip'));
 assert.equal(started.positions[1].status,'open');assert.equal(started.positions[1].quoteStatus,'started');
 d.positions[1].result='void';d.watchlist[0].result='win';
 const result=managed(started,d,[],t+120000);
 assert.equal(result.equity,118.84);assert.equal(result.cash,118.84);assert.equal(result.realizedPnl,18.84);
 assert.equal(flow(result,'SETTLE').length,2);
 assert.equal(flow(result,'SETTLE')[0].reviewId,undefined);
 assert.deepEqual(managed(result,d,[],t+300000).events,result.events);
});
test('ESPN contracts have no discretionary fills even on explicit reviewed sale or purchase',()=>{
 const d=edition();
 d.positions[1].marketId='espn:123:h2h';d.watchlist[0].source='ESPN / DraftKings';
 const r=review([choice(0,'sell'),choice(1,'sell'),choice(2,'buy')]);
 const s=managed(null,d,[exit(),exit(),book(),null],now,r);
 assert.equal(s.positions[1].status,'open');assert.equal(s.positions[1].quoteStatus,'hold_to_final');
 assert.equal(s.positions[2].status,'watching');assert.equal(s.equity,null);
 assert.equal(flow(s,'SELL').length,1);assert.equal(flow(s,'BUY').length,0);
});

const smallEdition=()=>({...edition(),riskPolicy:'net-roi-v1',cash:96,
  positions:[position(1,{stake:4,probability:.62,bidNet:.48})],watchlist:[]});

test('one net-roi-v1 opening keeps the unallocated cash and preserves it through a void',()=>{
 const d=smallEdition(),original=structuredClone(d);
 assert.equal(openingRiskLimit(d.positions[0]),4);assert.equal(validOpeningRisk(d),true);
 const first=managed(null,d,[book()]);
 assert.equal(first.cash,96);assert.equal(first.equity,99.84);
 assert.equal(first.events[0].amount,4);assert.equal(first.positions[0].shares,8);
 assert.deepEqual(d,original);
 d.positions[0].result='void';
 const closed=managed(first,d,[],start+7200000);
 assert.equal(closed.cash,100);assert.equal(closed.realizedPnl,0);assert.equal(closed.equity,100);
 assert.deepEqual(closed.events[0],first.events[0]);assert.equal(closed.events.length,2);
 const pass={...original,positions:[],decision:'pass',cash:100};
 assert.ok(validOpeningRisk(pass));assert.equal(managed(null,pass,[]).cash,100);
 assert.equal(validOpeningRisk({...pass,cash:99}),false);
});
test('versioned opening risk rejects missing exit prices, sub-hurdle returns, sizing and cash mismatches',()=>{
 const d=smallEdition(),p=d.positions[0];
 const dk={...p,source:'ESPN / DraftKings',marketId:'espn:123:spreads',bidNet:null,probability:.625,stake:5};
 assert.equal(openingRiskLimit(dk),5);
 assert.equal(openingRiskLimit({...dk,bidNet:.5}),0);
 assert.equal(openingRiskLimit({...p,probability:.99}),10);
 assert.equal(openingRiskLimit({...p,probability:.62-1e-6}),3);
 for(const patch of [{bidNet:null},{bidNet:.50},{bidNet:.55},{bidNet:NaN},{probability:.564999},
    {probability:1},{decimalPrice:1},{source:'ESPN / DraftKings'},{marketId:'other:3'}]){
   assert.equal(openingRiskLimit({...p,...patch}),0);
 }
 for(const patch of [{cash:95},{cash:96.001},{cash:95,positions:[{...p,stake:5}]},
    {cash:89,positions:[{...p,stake:11,probability:.99}]},{decision:'pass'},
    {positions:[]},{riskPolicy:'unsupported'},{riskPolicy:undefined}]){
   assert.throws(()=>managed(null,{...d,...patch},[]),/allocation/);
 }
 const mixed={...d,cash:91,positions:[p,{...dk,fixtureId:'event-2'}]};
 const s=managed(null,mixed,[book(),exit()]);
 assert.equal(s.positions[1].quoteStatus,'hold_to_final');assert.equal(s.cash,91);
 assert.equal(s.events.length,2);
});
test('the 5% hurdle and quarter-Kelly target both use net prices. Small positions never round up to the minimum',()=>{
 assert.ok(Math.abs(entryRoi(.555,.5,.49)-.05)<1e-10);
 assert.equal(tradeRiskLimit(.555,.5,.49),1.25);
 assert.equal(tradeRiskLimit(.554999,.5,.49),0);
 assert.equal(tradeRiskLimit(.69,.51,.48),6.63);
 assert.equal(tradeRiskLimit(.95,.51,.48),10);
 assert.equal(tradeRiskLimit(.7,.51,.29),0);
 for(const args of [[.9,.4,.4],[.9,.4,null],[.9,1,.3],[NaN,.5,.49],[1,.5,.49]])assert.equal(tradeRiskLimit(...args),0);
});
test('the price at execution can shrink or cancel a reviewed buy and never prevents a valid sale',()=>{
 const d=edition(),r=review([choice(0,'sell'),choice(2,'buy',{amount:10,probability:.69,limit:.55})]);
 const fill=q=>managed(null,d,[exit(),book(),q,null],now,r);
 const base=fill(book()),smaller=fill(book({ask:.51,askCost:.52,minSize:1}));
 assert.equal(base.positions[2].costBasis,6.63);assert.equal(smaller.positions[2].costBasis,5.72);
 for(const q of [book({ask:.51,askCost:.52,minSize:12}),book({ask:.52,askCost:.53}),book({ask:.53,askCost:.54}),book({at:iso(now-90001)})]){
   const s=fill(q);assert.equal(s.cash,61);assert.equal(s.positions[0].status,'sold');assert.equal(s.positions[2].status,'watching');
   assert.deepEqual(s.events.map(e=>e.type),['OPEN','OPEN','SELL']);
 }
});
test('legacy positions above the new ceiling may exit and settle but cannot absorb fresh cash',()=>{
 const d=edition(),qs=[exit(),discount(),null,null],old=managed(null,d,qs);
 const s=managed(old,d,qs,now,review([choice(0,'sell'),choice(1,'buy',{amount:10,probability:.95})]));
 assert.equal(s.positions[1].costBasis,50);assert.equal(s.positions[0].status,'sold');
 assert.equal(s.cash,61);assert.equal(flow(s,'BUY').length,0);assert.deepEqual(s.events.slice(0,2),old.events);
 d.positions[1].result='win';
 const done=managed(s,d,[],start+7200000);assert.equal(done.cash,161);assert.equal(done.realizedPnl,61);
});
