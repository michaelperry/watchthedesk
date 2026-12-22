// Independent replay of the public fill receipts. Quotes and unrealized P&L
// have no bearing on what can be credited to the $100 paper book.
export const matches=(p,r)=>p.fixtureId===r.fixtureId&&p.marketId===r.marketId;
const equal=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-7;
function requireLedger(ok,code='trade_ledger_mismatch'){
  if(!ok)throw Object.assign(Error(code),{code});
}
export function auditLedger(s,day,edition){
  requireLedger(s?.day===day&&s.bankroll===100&&Array.isArray(s.positions)&&Array.isArray(s.events));
  const lots=s.positions.map(()=>({cost:0,shares:0,closed:false}));
  let cash=100,realized=0,openCost=0,open=0,settled=0,sold=0,opened=0;
  for(const [i,e] of s.events.entries()){
    const p=s.positions[e.index],lot=lots[e.index];
    requireLedger(Number.isInteger(e.index)&&p&&matches(p,e)&&e.id===day+'-'+(i+1)&&!lot.closed&&
      e.shares>0&&e.amount>=0&&equal(e.price*e.shares,e.amount));
    if(e.type==='OPEN'||e.type==='BUY'){
      requireLedger(e.amount>0&&e.price>0&&e.price<1);
      if(e.type==='OPEN'){
        const original=edition?edition.positions[opened]:p;
        requireLedger(original&&e.index===opened&&!lot.cost&&matches(original,e)&&equal(original.stake,e.amount)&&
          equal(1/original.decimalPrice,e.price));
        opened++;
      }
      lot.cost+=e.amount;lot.shares+=e.shares;cash-=e.amount;
      requireLedger(cash>=-1e-7);
    }else{
      requireLedger(lot.cost>0&&equal(e.shares,lot.shares)&&equal(e.amount-lot.cost,e.pnl)&&equal(p.realizedPnl,e.pnl));
      if(e.type==='SETTLE'){
        const payout=p.result==='win'?lot.shares:p.result==='loss'?0:
          ['void','push'].includes(p.result)?lot.cost:null;
        requireLedger(p.status==='settled'&&p.resultSource&&equal(e.amount,payout),'trade_payout_mismatch');
        settled++;
      }else{
        requireLedger(e.type==='SELL'&&p.status==='sold'&&e.price>0&&e.price<1);
        sold++;
      }
      lot.closed=true;cash+=e.amount;realized+=e.pnl;
    }
  }
  for(const [i,p] of s.positions.entries()){
    const lot=lots[i];
    requireLedger(p.index===i&&equal(p.costBasis,lot.cost)&&equal(p.filledShares,lot.shares)&&
      equal(p.shares,lot.closed?0:lot.shares));
    if(lot.closed)continue;
    if(lot.cost>0){requireLedger(p.status==='open');openCost+=lot.cost;open++;}
    else requireLedger(p.status==='watching');
  }
  requireLedger(opened===s.initialCount&&(!edition||opened===edition.positions.length)&&
    equal(s.cash,cash)&&equal(s.realizedPnl,realized)&&equal(cash+openCost,100+realized));
  return {cash:s.cash,realizedPnl:s.realizedPnl,openCost:Number(openCost.toFixed(8)),open,settled,sold};
}

// A saved grade without its payout is still work. Unfunded suggestions and
// sales can carry historical grades, but neither can receive a settlement.
export function receiptsApplied(snapshot,results){
  requireLedger(Array.isArray(results),'settle_readback_mismatch');
  for(const p of snapshot.positions){
    if(!['settled','open'].includes(p.status))continue;
    const r=results.find(r=>matches(p,r));
    if(p.status==='open'){if(r)return false;continue;}
    requireLedger(r?.result===p.result&&r?.source&&new URL(r.source).href===p.resultSource&&
      r.gradedAt===p.gradedAt,'settle_readback_mismatch');
  }
  return true;
}
