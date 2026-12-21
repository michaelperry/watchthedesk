import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advance,QUOTE_TTL_MS} from '../worker/portfolio.mjs';

const now=Date.parse('2026-12-17T15:00:00Z'),start=now+3600000;
const iso=t=>new Date(t).toISOString();
const pick=(n,extra={})=>({fixtureId:'fixture-'+n,marketId:'pm:'+n,tokenId:'private-'+n,
  startsAt:iso(start),stake:100,probability:.55,decimalPrice:2,selection:'Team '+n,...extra});
const edition=(extra={})=>({day:'2026-12-17',publishedAt:iso(now-60000),bankroll:100,
  positions:[pick(1)],watchlist:[],...extra});
const quote=(extra={})=>({bid:.48,bidNet:.469,ask:.51,askCost:.52095,bidSize:250,
  askSize:17.25,minSize:5,at:iso(now),...extra});
const tick=(previous,q,time=now,d=edition())=>advance(previous,d,[q],time,{managed:true});
function none(p){
  assert.equal(p.askCost,null);
  assert.equal(p.askSize,null);
}

test('the open position shows the fee-inclusive ask and its own available shares, independently of the exit valuation',()=>{
  const q=quote({marketId:'pm:1',tokenId:'private-1'}),before=structuredClone(q);
  const s=tick(null,q),p=s.positions[0];
  assert.equal(p.quoteStatus,'fresh');
  assert.equal(p.quoteAt,q.at);
  assert.equal(p.askCost,.52095);
  assert.equal(p.askSize,17.25);
  assert.equal(p.shares,200);
  assert.equal(p.entryPrice,.5);
  assert.equal(p.markPrice,.469);
  assert.equal(s.equity,93.8);
  assert.equal(s.events.length,1);
  assert.equal(s.events[0].price,.5);
  assert.equal('askCost' in s.events[0],false);
  assert.doesNotMatch(JSON.stringify(s),/private-1/);
  assert.deepEqual(q,before);
  const next=tick(s,quote({ask:.52,askCost:.531,askSize:5,at:iso(now+1)}),now+1);
  assert.deepEqual([next.positions[0].askCost,next.positions[0].askSize,next.positions[0].quoteAt],[.531,5,iso(now+1)]);
  assert.deepEqual(next.events,s.events);
  assert.equal(s.positions[0].askCost,.52095);
});

test('a valid exit mark cannot make inadequate or unsupported entry liquidity look available',()=>{
  const s=tick(null,quote());
  for(const change of [{askSize:0},{askSize:4.999},{ask:.48},{ask:.61,askCost:.62}]){
    const after=tick(s,quote(change)),p=after.positions[0];
    none(p);
    assert.equal(p.quoteStatus,'fresh');
    assert.equal(p.markPrice,.469);
    assert.equal(after.equity,s.equity);
    assert.deepEqual(after.events,s.events);
  }
  none(advance(s,edition(),[quote(),quote()],now).positions[0]);
});

test('a different market or outcome token cannot value an open position or support a new entry',()=>{
  const s=tick(null,quote());
  for(const change of [{marketId:'pm:2'},{tokenId:'private-2'}]){
    const after=tick(s,quote(change)),p=after.positions[0];
    none(p);
    assert.equal(p.quoteStatus,'invalid');
    assert.equal(p.markPrice,null);
    assert.equal(after.equity,null);
    assert.equal(after.unrealizedPnl,null);
    assert.equal(after.cash,s.cash);
    assert.deepEqual(after.events,s.events);
  }
});

test('later checks clear both fields on missing, expired, regressed, invalid, shallow, started or settled markets',()=>{
  const first=tick(null,quote());
  assert.equal(tick(first,quote(),now+QUOTE_TTL_MS).positions[0].askCost,.52095);
  for(const [q,t] of [[null,now],[quote(),now+QUOTE_TTL_MS+1],[quote({at:iso(now-1)}),now],
    [quote({at:iso(now+1)}),now],[quote({askCost:.47}),now],[quote({askSize:NaN}),now],
    [quote({minSize:0}),now],[quote({bidSize:199}),now],[quote({at:iso(start)}),start]]){
    none(tick(first,q,t).positions[0]);
  }
  for(const at of [now,start]){
    const s=tick(first,quote({at:iso(at)}),at,edition({positions:[pick(1,{result:'win'})]}));
    none(s.positions[0]);
    assert.equal(s.positions[0].quoteStatus,at===now?'invalid':'closed');
  }
  none(tick(null,quote(),now,edition({positions:[pick(1,{source:'ESPN / DraftKings'})]})).positions[0]);
});

test('a rotation gives quotes only to the open position, never to a watchlist row, seller or old snapshot',()=>{
  const d=edition({watchlist:[pick(2,{stake:10,probability:.78})]});
  const first=advance(null,d,[quote(),quote()],now,{managed:true});
  none(first.positions[1]);
  const old=structuredClone(first);
  for(const p of old.positions){delete p.askCost;delete p.askSize;}
  const at=now+1000;
  const exit=quote({bid:.64,bidNet:.63,ask:.66,askCost:.67,at:iso(at)});
  const buy=quote({askSize:50,at:iso(at)});
  const next=advance(old,d,[exit,buy],at);
  assert.deepEqual(next.events.map(e=>e.type),['OPEN','SELL','BUY']);
  assert.equal(next.positions[0].status,'sold');
  none(next.positions[0]);
  assert.equal(next.positions[1].status,'open');
  assert.equal(next.positions[1].askCost,buy.askCost);
  assert.equal(next.positions[1].askSize,buy.askSize);
  assert.equal(next.positions[1].quoteAt,buy.at);
  assert.deepEqual(next.events.slice(0,1),first.events);
  assert.equal('askCost' in old.positions[0],false);
});
