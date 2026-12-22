// Shared by the signed opening, the read-only scanner and the paper ledger.
// Prices already include fees. Stress a possible early exit without charging
// every position for selling immediately. Actual sales always use the net bid.
export const ACTIVE='active-v2', OPENING_SLOTS=8, OPEN_SLOTS=20;
export const MIN_BUY=5, DAILY_BUDGET=100, MIN_RETURN=.03;
export const activeBook=(edition,snapshot)=>edition.riskPolicy===ACTIVE||snapshot?.marketScan?.strategy===ACTIVE;
const centsDown=n=>Math.floor(n*100+1e-8)/100;
// Each entry and each addition must clear both the desk's dollar floor
// and the venue's minimum lot at the fee-inclusive execution price.
export const minimumCost=q=>Math.max(MIN_BUY,Math.ceil(q.minSize*q.askCost*100-1e-8)/100);
const quoted=(ask,bid)=>Number.isFinite(ask)&&Number.isFinite(bid)&&bid>0&&bid<ask&&ask<1;
const reserve=(ask,bid)=>.01+.25*(ask-bid);
export const activeRoi=(p,ask,bid)=>(p-ask-reserve(ask,bid))/ask;

// Purchases use the entire Pacific day's allowance, including fees. A
// closing credit affects equity and cash only. Rebuild from the immutable
// receipts so a restart or mid-day rollout never refreshes buying power.
export function purchaseBudget(book){
  const spent=book.events.reduce((sum,e)=>sum+(['OPEN','BUY'].includes(e.type)?e.amount:0),0);
  const purchases=Math.round(spent*1e8)/1e8;
  const remainingBudget=centsDown(Math.max(0,DAILY_BUDGET-purchases));
  return {purchases,remainingBudget,buyingPower:centsDown(Math.min(remainingBudget,book.cash))};
}
export function activeThreshold(q,available=DAILY_BUDGET){
  if(!q||!quoted(q.askCost,q.bidNet)||!Number.isFinite(q.minSize)||q.minSize<=0||
    !(available>=minimumCost(q)))return null;
  const p=q.askCost*(1+MIN_RETURN)+reserve(q.askCost,q.bidNet);
  return p>.999?null:Math.ceil(p*1e6-1e-8)/1e6;
}
export function clearsReturn(p,ask,bid){
  return quoted(ask,bid)&&Number.isFinite(p)&&p>0&&p<1&&activeRoi(p,ask,bid)+1e-10>=MIN_RETURN;
}
// Require a full exit bid for the resulting holding. Only the new shares
// consume ask liquidity. A previous screen or stake is not an order limit.
export function buyCapacity(q,heldShares,buyingPower){
  const shares=Math.min(q.askSize,q.bidSize-heldShares);
  return centsDown(Math.max(0,Math.min(buyingPower,shares*q.askCost)));
}
export function gameKey(p){
  const event=p?.game?.espnEventId,league=p?.league;
  return league&&/^\d+$/.test(String(event))?String(league).toLowerCase()+'-espn-'+event:p.fixtureId;
}
// Alternate handicaps share one directional exposure. A total and different
// athletes can coexist on the same game.
export function exposureKey(p){
  const group=p.kind==='player_prop'?'player-'+(p.playerInfo?.playerId??p.player):
    p.kind==='totals'?'total':'team';
  return gameKey(p)+'|'+group;
}
export function overlaps(source,rows,all,index){
  const group=exposureKey(source);
  return rows.some(row=>row.status==='open'&&row.index!==index&&exposureKey(all[row.index])===group);
}
