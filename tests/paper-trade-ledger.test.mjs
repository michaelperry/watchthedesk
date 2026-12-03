import assert from 'node:assert/strict';
import test from 'node:test';
import {PAPER_PLAYERS,replayPaperLedger} from '../lib/desk-paper-trade-ledger.mjs';

const window={opensAt:1000,cutoffAt:5000,maxQuoteAgeMs:850};
const q=(id,observedAt,ask=485_000,bid=470_000,shares=90,overrides={})=>({
  id,marketId:'binary-fixture',outcome:'yes',observedAt,receivedAt:observedAt,
  ask:ask===null?null:{priceMicros:ask,shares},bid:bid===null?null:{priceMicros:bid,shares},...overrides
});
const a=q('initial',1300);
const t=(id,quote=a,overrides={})=>({id,player:'dot',marketId:quote.marketId,outcome:quote.outcome,
  timestamp:quote.receivedAt+5,action:'buy',shares:10,priceMicros:quote.ask?.priceMicros??0,feeCents:0,quoteId:quote.id,...overrides});
const run=(trades=[],quotes=[a],asOf=1400,extra={})=>replayPaperLedger({window,trades,quotes,asOf,...extra});
const rejects=(quotes,trades,code,asOf=1400)=>assert.throws(()=>run(trades,quotes,asOf),{code});

test('five independent equal-budget portfolios; purchases visibly reduce cash',()=>{
  const rows=run(PAPER_PLAYERS.map(player=>t(player,a,{player})));
  assert.deepEqual(rows.map(p=>p.player),['dot','grok','muse','claude','neon']);
  for(const row of rows) {
    assert.equal(row.cashCents,9515);
    assert.equal(row.equityCents,9985);
    assert.equal(row.realizedCents,0);
    assert.equal(row.unrealizedCents,-15);
    assert.equal(row.netCents,-15);
  }
});
test('cost basis, fees, cash, conservative rounding and realized profit reconcile',()=>{
  const sale=q('new',1600,520001,510001);
  const rows=run([t('first',a,{shares:3,priceMicros:485001,feeCents:1}),
    t('partial',sale,{timestamp:1605,action:'sell',shares:2,priceMicros:510001,feeCents:1})],
    [q('initial',1300,485001),sale],1800,{markFeeCents:1});
  const p=rows[0];
  assert.equal(p.fills[0].grossCents,146);
  assert.equal(p.fills[1].grossCents,102);
  assert.equal(p.cashCents,9954);
  assert.equal(p.realizedCents,3);
  assert.equal(p.unrealizedCents,1);
  assert.equal(p.netCents,4);
  assert.equal(p.cashCents+p.positions[0].costCents,PAPER_TOTAL_PLUS_REALIZED);
});
const PAPER_TOTAL_PLUS_REALIZED=10003;

test('trade must bind an exact oriented, fresh, latest, received market quote',()=>{
  rejects([a],[t('wrong-side',a,{outcome:'no'})],'no_executable_quote');
  rejects([a],[t('wrong-instrument',a,{marketId:'different'})],'no_executable_quote');
  rejects([a],[t('wrong-price',a,{priceMicros:499000})],'quote_price_mismatch');
  rejects([a],[t('stale',a,{timestamp:2151})],'no_executable_quote',2160);
  const late=q('late',1320,480000,470000,90,{receivedAt:1450});
  rejects([a,late],[t('future',late,{timestamp:1350})],'no_executable_quote');
  const update=q('update',1340,480000,470000);
  rejects([a,update],[t('old',a,{timestamp:1350})],'no_executable_quote');
  assert.equal(run([t('legit',a,{timestamp:1350})],[a,late])[0].fills.length,1);
  rejects([a,q('tied',1300)],[t('ambiguous')],'no_executable_quote');
});
test('enforces no shorting, enough cash, cumulative quote capacity and monotonic append',()=>{
  const high=q('expensive',1300,900000,470000,200);
  rejects([high],[t('overbudget',high,{shares:112})],'insufficient_cash');
  rejects([a],[t('short',a,{action:'sell',priceMicros:470000})],'insufficient_inventory');
  rejects([a],[t('big',a,{shares:80}),t('more',a,{shares:11})],'insufficient_quote_size');
  rejects([a],[t('in-order',a,{timestamp:1360}),t('out-of-order')],'trade_outside_window_or_sequence');
  rejects([a],[t('first'),t('first')],'invalid_trade');
  rejects([a],[t('closed',a,{timestamp:5000})],'trade_outside_window_or_sequence',5200);
  rejects([a],[t('ahead',a,{timestamp:1410})],'trade_outside_window_or_sequence');
});
test('after cutoff only frozen fresh executable bids mark; unknown equity stays provisional',()=>{
  const buy=t('own',a,{shares:20});
  const partial=q('partial',4700,820000,800000,15);
  const after=q('after-cutoff',5010,940000,920000,300);
  const result=run([buy],[a,partial,after],6000)[0];
  assert.equal(result.markAt,5000);
  assert.equal(result.provisional,true);
  assert.equal(result.equityCents,null);
  assert.equal(result.netCents,null);
  assert.equal(result.knownMarkCents,0);
  const complete=q('complete',4800,830000,790000,30);
  const frozen=run([buy],[a,partial,complete,after],6000)[0];
  assert.equal(frozen.positions[0].markQuoteId,'complete');
  assert.equal(frozen.positions[0].markCents,1580);
  assert.equal(frozen.netCents,610);
  assert.equal(run([buy],[a],6000)[0].provisional,true);
  const futureReceipt=q('future-receipt',4900,830000,790000,30,{receivedAt:5001});
  assert.equal(run([buy],[a,futureReceipt],6000)[0].provisional,true);
});
test('same quote residual bid size cannot be reused to mark remaining inventory',()=>{
  const sell=q('sell',1600,510000,505000,10);
  const p=run([t('own',a,{shares:14}),t('part',sell,{action:'sell',shares:5,priceMicros:505000})],[a,sell],1700)[0];
  assert.equal(p.positions[0].shares,9);
  assert.equal(p.realizedCents,10);
  assert.equal(p.provisional,true);
  assert.equal(p.equityCents,null);
});
test('quote/source records are not mutated when replaying deterministically',()=>{
  const quotes=Object.freeze([Object.freeze(a)]), trades=Object.freeze([Object.freeze(t('one'))]);
  assert.deepEqual(run(trades,quotes),run(trades,quotes));
  assert.equal(a.ask.shares,90);
  assert.equal(trades[0].grossCents,undefined);
});
