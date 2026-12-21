import {test} from 'node:test';
import assert from 'node:assert/strict';
import {auditLedger,receiptsApplied} from './ledger.mjs';

const day='2026-12-20',contract={fixtureId:'nba-123',marketId:'pm:321'};
const proof={...contract,source:'https://gamma-api.polymarket.com/markets/321',gradedAt:'2026-12-21T10:01:00Z'};
function fixture(result){
  const amount={win:15,loss:0,void:6,push:6,sale:9}[result];
  const sale=result==='sale',pnl=amount-6;
  const position={...contract,index:0,stake:4,decimalPrice:2.5,filledShares:15,shares:0,
    costBasis:6,status:sale?'sold':'settled',realizedPnl:pnl,result:sale?null:result,
    gradedAt:proof.gradedAt,resultSource:proof.source};
  const events=[['OPEN',10,4,null],['BUY',5,2,null],[sale?'SELL':'SETTLE',15,amount,pnl]]
    .map(([type,shares,amount,pnl],i)=>({...contract,index:0,id:day+'-'+(i+1),type,shares,price:amount/shares,amount,pnl}));
  return {day,bankroll:100,initialCount:1,cash:100+pnl,realizedPnl:pnl,positions:[position],events};
}
test('replay uses all purchased shares, refunds only cost, and does not pay a sale twice',()=>{
  for(const result of ['win','loss','void','push','sale']){
    const s=fixture(result),a=auditLedger(s,day);
    assert.equal(a.cash,({win:109,loss:94,void:100,push:100,sale:103})[result]);
    assert.equal(a.settled+a.sold,1);
    assert.equal(receiptsApplied(s,[{...proof,result:result==='sale'?'win':result}]),true);
  }
});
test('reject an internally balanced wrong payout, duplicate credit, invalid cash or changed source',()=>{
  const wrong=fixture('void');wrong.positions[0].result='win';
  assert.throws(()=>auditLedger(wrong,day),/trade_payout_mismatch/);
  const s=fixture('win');
  assert.throws(()=>receiptsApplied(s,[{...proof,result:'win',source:proof.source+'0'}]),/settle_readback_mismatch/);
  assert.throws(()=>auditLedger({...s,cash:109.01},day),/trade_ledger_mismatch/);
  s.events.push({...s.events[2],id:day+'-4'});
  assert.throws(()=>auditLedger(s,day),/trade_ledger_mismatch/);
});
