// Shared by the signed opening, the read-only scanner and the paper ledger.
// Prices already include fees. Stress a possible early exit without charging
// every position for selling immediately. Actual sales always use the net bid.
export const ACTIVE='active-v2', OPENING_SLOTS=8, OPEN_SLOTS=20;
export const MIN_BUY=5, CONTRACT_CAP=10, GAME_CAP=15, MAX_SHARES=30, MIN_RETURN=.03;
export const activeBook=(edition,snapshot)=>edition.riskPolicy===ACTIVE||snapshot?.marketScan?.strategy===ACTIVE;
const centsDown=n=>Math.floor(n*100+1e-8)/100;
// Each entry and each addition must clear both the desk's dollar floor
// and the venue's minimum lot at the fee-inclusive execution price.
export const minimumCost=q=>Math.max(MIN_BUY,Math.ceil(q.minSize*q.askCost*100-1e-8)/100);
const quoted=(ask,bid)=>Number.isFinite(ask)&&Number.isFinite(bid)&&bid>0&&bid<ask&&ask<1;
const reserve=(ask,bid)=>.01+.25*(ask-bid);
export const activeRoi=(p,ask,bid)=>(p-ask-reserve(ask,bid))/ask;

// Preserve the risk curve used for published positions. An authorization
// below the floor stays too small to fill. Never raise it to the minimum.
// These ceilings apply to total basis including earlier fills.
export function activeLimit(p,ask,bid){
  if(!quoted(ask,bid)||!Number.isFinite(p)||p<=0||p>=1)return 0;
  const roi=activeRoi(p,ask,bid);
  if(roi+1e-10<MIN_RETURN)return 0;
  return centsDown(Math.min(CONTRACT_CAP,MAX_SHARES*ask,4+40*(roi-MIN_RETURN)));
}
export function activeThreshold(q,basis=0,cap=CONTRACT_CAP){
  if(!q||!quoted(q.askCost,q.bidNet)||!Number.isFinite(q.minSize)||q.minSize<=0)return null;
  const required=basis+minimumCost(q);
  if(required>Math.min(cap,CONTRACT_CAP,MAX_SHARES*q.askCost)+1e-8)return null;
  const p=q.askCost*(1+MIN_RETURN+Math.max(0,required-4)/40)+reserve(q.askCost,q.bidNet);
  return p>.999?null:Math.ceil(p*1e6-1e-8)/1e6;
}
export function gameKey(p){
  const event=p?.game?.espnEventId,league=p?.league;
  return league&&/^\d+$/.test(String(event))?String(league).toLowerCase()+'-espn-'+event:p.fixtureId;
}
// Alternate handicaps share one directional exposure. A total and different
// athletes can coexist on the same game within a single aggregate dollar cap.
export function exposureKey(p){
  const group=p.kind==='player_prop'?'player-'+(p.playerInfo?.playerId??p.player):
    p.kind==='totals'?'total':'team';
  return gameKey(p)+'|'+group;
}
export function remainingRisk(source,rows,all,index){
  const game=gameKey(source),group=exposureKey(source);
  let available=GAME_CAP;
  for(const row of rows){
    if(row.status!=='open'||row.index===index)continue;
    const held=all[row.index];
    if(gameKey(held)!==game)continue;
    if(exposureKey(held)===group)return 0;
    available-=row.costBasis;
  }
  return centsDown(Math.max(0,Math.min(CONTRACT_CAP,available)));
}
