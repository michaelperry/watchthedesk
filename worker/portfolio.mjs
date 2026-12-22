// Pure paper accounting. No network, custody, orders, or changes to the edition.
// A share pays $1 on a win. The published decimal return already includes fees.
import {tradableLive,liveOrderValid,samePlay} from '../scripts/desk-autopilot/astra/inplay.mjs';
import {ACTIVE,OPENING_SLOTS,OPEN_SLOTS,DAILY_BUDGET,minimumCost,activeBook,clearsReturn,activeRoi,gameKey,overlaps,buyCapacity,purchaseBudget} from '../scripts/desk-autopilot/astra/policy.mjs';
export {gameKey};
export const QUOTE_TTL_MS=90_000;
export const REVIEW_TTL_MS=180_000;
const EPS=1e-8, MAX_OPEN=4;
export const MAX_NEW_RISK=10, MIN_ENTRY_ROI=.05;
// Conservative entry comparison. This is not the realized return of a fill.
export const entryRoi=(probability,askCost,bidNet)=>(probability-askCost-(askCost-bidNet)-.02)/askCost;
// For a $1 binary payout the Kelly fraction is (adjusted probability - cost) /
// (1 - cost). Size a quarter of that fraction of the fixed $100 starting book.
// A target is a ceiling on total game exposure, never a minimum order size.
function riskTarget(probability,ask,friction){
  if(!(Number.isFinite(probability)&&probability>0&&probability<1&&
    Number.isFinite(ask)&&ask>0&&ask<1&&Number.isFinite(friction)&&friction>=0))return 0;
  const edge=probability-.02-friction-ask;
  if(edge+1e-12<MIN_ENTRY_ROI*ask)return 0;
  return Math.min(MAX_NEW_RISK,25*edge/(1-ask));
}
export function tradeRiskLimit(probability,askCost,bidNet){
  if(!(Number.isFinite(bidNet)&&bidNet>0&&bidNet<askCost))return 0;
  return Math.floor(riskTarget(probability,askCost,askCost-bidNet)*100+1e-9)/100;
}
// Both the return threshold and the minimum lot have to fit. Round the
// cash needed up to cents, just as the review does for a proposed order.
export function entryThreshold(q,basis=0){
  if(!(q?.askCost>q?.bidNet&&q.bidNet>0&&q.askCost<1&&q.minSize>0&&Number.isFinite(q.minSize)))return null;
  const minimum=minimumCost(q);
  if(basis+minimum>MAX_NEW_RISK+EPS)return null;
  const edge=Math.max(MIN_ENTRY_ROI*q.askCost,(basis+minimum)*(1-q.askCost)/25);
  const required=2*q.askCost-q.bidNet+.02+edge;
  return required>.999?null:Math.ceil(required*1e6-1e-8)/1e6;
}
export function openingRiskLimit(p,policy){
  if(!p||!Number.isFinite(p.decimalPrice)||p.decimalPrice<=1||p.decimalPrice>1001)return 0;
  const ask=1/p.decimalPrice;
  const pm=/^pm:\d+$/.test(p.marketId)&&!/^ESPN/i.test(p.source??'');
  const dk=/^espn:\d+:(?:h2h|spreads)$/.test(p.marketId)&&p.source==='ESPN / DraftKings'&&p.bidNet==null;
  if(!pm&&!dk||pm&&!(Number.isFinite(p.bidNet)&&p.bidNet>0&&p.bidNet<ask))return 0;
  if(policy===ACTIVE)return clearsReturn(p.probability,ask,pm?p.bidNet:ask-.005)?DAILY_BUDGET:0;
  return Math.floor(riskTarget(p.probability,ask,pm?ask-p.bidNet:.005)+1e-9);
}
export function validOpeningRisk(e){
  if(!['net-roi-v1',ACTIVE].includes(e?.riskPolicy)||e.bankroll!==100||!Array.isArray(e.positions)||
    !Number.isSafeInteger(e.cash)||e.cash<0||e.cash>100)return false;
  if(e.decision==='pass')return e.positions.length===0&&e.cash===100;
  return e.decision==='allocate'&&e.positions.length>0&&e.positions.length<=(e.riskPolicy===ACTIVE?OPENING_SLOTS:MAX_OPEN)&&
    e.positions.every(p=>Number.isSafeInteger(p?.stake)&&p.stake>0&&p.stake<=openingRiskLimit(p,e.riskPolicy))&&
    e.positions.reduce((sum,p)=>sum+p.stake,e.cash)===100;
}
const pacific=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const round=x=>Math.round(x*1e8)/1e8;
const money=x=>'$'+x.toFixed(2), cents=x=>(x*100).toFixed(2)+'¢';
const iso=t=>new Date(t).toISOString();
const time=x=>typeof x==='string'&&/(Z|[+-]\d\d:\d\d)$/.test(x)?Date.parse(x):NaN;
const positive=x=>Number.isFinite(x)&&x>0;
const valid=(b,code)=>{if(!b)throw Error(code);};
function link(s) {
  try {const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&
    /(^|\.)(espn|polymarket)\.com$/.test(u.hostname)?u.href:null;}catch{return null;}
}
function quoteState(p,q,now,playing) {
  if (p.status==='settled'||p.status==='sold') return 'closed';
  if (p.holdToFinal) return 'hold_to_final';
  if (time(p.startsAt)<=now&&!playing) return 'started';
  if (!q) return 'missing';
  const at=time(q.at);
  if (!Number.isFinite(at)||at>now||
    ![q.bid,q.ask,q.bidNet,q.askCost,q.minSize].every(positive) ||
    ![q.bidSize,q.askSize].every(x=>Number.isFinite(x)&&x>=0)||
    q.bid>q.ask||q.bidNet>q.bid||q.askCost<q.ask||q.askCost>=1) return 'invalid';
  if(now-at>QUOTE_TTL_MS || at<time(p.quoteAt)) return 'stale';
  const size=p.status==='open'?p.shares:q.minSize;
  return size+EPS<q.minSize || q.bidSize+EPS<size || (p.status==='watching'&&q.askSize+EPS<size)?'thin':'fresh';
}
function identity(p,i) {
  valid(p&&typeof p.fixtureId==='string'&&p.fixtureId&&typeof p.marketId==='string'&&p.marketId&&
    typeof p.selection==='string'&&p.selection&&Number.isFinite(time(p.startsAt))&&
    positive(p.stake)&&p.stake<=100&&positive(p.probability)&&p.probability<1&&
    Number.isFinite(p.decimalPrice)&&p.decimalPrice>1&&p.decimalPrice<=1001,'invalid_position');
  return {index:i,fixtureId:p.fixtureId,marketId:p.marketId,selection:p.selection,startsAt:p.startsAt,
    probability:p.probability,stake:p.stake,decimalPrice:p.decimalPrice,
    holdToFinal:!p.marketId.startsWith('pm:') || /^ESPN/i.test(p.source??''),sourceUrl:link(p.sourceUrl)};
}
export function watchRow(source,index){
  return {...identity(source,index),status:'watching',costBasis:0,shares:0,filledShares:0,
    entryPrice:null,markPrice:null,marketValue:0,quoteAt:null,result:null,realizedPnl:0};
}
const text=(v,max)=>typeof v==='string' && v.trim().length>0 && v.length<=max &&
  !/[<>\x00-\x1f\u202a-\u202e\u2066-\u2069]/u.test(v);
// The caller authenticates the review and binds it to the signed edition.
// Check the complete decision set before allowing even one instruction to fill.
// A rejected or missing decision still permits passive marks and settlement.
function consumeReview(state,review,now) {
  if(!review || typeof review.id!=='string' || !/^[a-zA-Z0-9._:-]{1,160}$/.test(review.id) ||
     typeof review.at!=='string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?(?:Z|[+-]\d\d:\d\d)$/.test(review.at) ||
     !text(review.summary,1000) || !Array.isArray(review.actions) || !review.actions.length ||
     review.actions.length>state.positions.length) return null;
  const at=time(review.at);
  if(!(at>=time(state.publishedAt) && at<=now && now-at<=REVIEW_TTL_MS) ||
     state.lastReviewAt!=null && !(at>time(state.lastReviewAt)) ||
     state.lastReviewId===review.id || state.reviewIds?.includes(review.id)) return null;
  const decisions=new Map();
  for(const a of review.actions) {
    if(!Number.isSafeInteger(a?.index) || a.index<0 || a.index>=state.positions.length || decisions.has(a.index) ||
       a.marketId!=null&&state.positions[a.index].marketId!==a.marketId ||
       !['buy','sell','skip','hold'].includes(a.action) || !positive(a.probability) || a.probability>=1 ||
       !text(a.reason,600)) return null;
    const order=a.action==='buy'||a.action==='sell';
    if(order ? !Number.isFinite(a.limit)||a.limit<0||a.limit>1 : a.limit!==null) return null;
    if(a.action==='buy' ? !positive(a.amount)||a.amount>state.bankroll : a.amount!==null) return null;
    decisions.set(a.index,a);
  }
  // Consume a decision even if its book is missing or a limit is missed.
  // The same signed instruction must never become a standing order.
  state.reviewIds=[...(state.reviewIds??[]),review.id];
  state.lastReviewId=review.id;
  state.lastReviewAt=review.at;
  state.lastReviewSummary=review.summary;
  return decisions;
}
export function advance(previousOrNull,edition,quotes,nowMillis,{allowBuys=true,managed=false,review=null}={}) {
  const now=nowMillis, prev=previousOrNull, published=time(edition?.publishedAt);
  valid(Number.isSafeInteger(now)&&published<=now&&edition.bankroll===100&&typeof edition.day==='string'&&
    Array.isArray(edition.positions)&&Array.isArray(edition.watchlist??[])&&Array.isArray(quotes),'invalid_inputs');
  const originals=edition.positions, all=[...originals,...(edition.watchlist??[])];
  const count=originals.length, opening=originals.reduce((v,p)=>v+p.stake,0);
  // Previously published full-allocation books retain their opening stakes.
  // Versioned openings can keep cash or fund just one well-supported position.
  // Apply today’s minimum at publication. Historical OPEN receipts replay at their actual cost.
  const allocation=edition.riskPolicy==null?(count?Math.abs(opening-100)<EPS:edition.decision==='pass'):validOpeningRisk(edition);
  valid(count<=(edition.riskPolicy===ACTIVE?OPENING_SLOTS:MAX_OPEN) && all.length<=100 && allocation&&
    new Set(originals.map(gameKey)).size===count && new Set(all.map(p=>p.marketId)).size===all.length,
    'invalid_allocation');
  const ids=all.map(identity);
  valid(ids.every((p,i)=>time(p.startsAt)>published||
    prev?.positions?.[i]?.discovered&&all[i].game?.inPlay&&activeBook(edition,prev)),'late_edition');
  if(prev) {
    valid(prev.version===1&&prev.day===edition.day&&prev.publishedAt===edition.publishedAt&&
      prev.initialCount===count&&time(prev.asOf)<=now&&prev.positions.length===ids.length&&
      ids.every((id,i)=>Object.keys(id).every(k=>prev.positions[i][k]===id[k])),'inconsistent_snapshot');
  }
  const state=prev?structuredClone(prev):{version:1,day:edition.day,bankroll:100,publishedAt:edition.publishedAt,
    initialCount:count,cash:100,realizedPnl:0,events:[],positions:all.map(watchRow)};
  const rows=state.positions;
  const activePolicy=activeBook(edition,state);
  if(activePolicy)state.strategy=ACTIVE;
  // Preserve the review’s risk calculation. All new fills must clear the current minimum.
  const activeReview=activePolicy&&managed&&review?.strategy===ACTIVE;
  const decisions=managed ? consumeReview(state,review,now) : null;
  function record(p,type,price,amount,pnl,reason,at,bookAt=null,shares=p.filledShares) {
    const decision=(type==='BUY'||type==='SELL')&&decisions?.get(p.index);
    state.events.push({id:state.day+'-'+(state.events.length+1),type,index:p.index,at,bookAt,selection:p.selection,
      fixtureId:p.fixtureId,marketId:p.marketId,shares,price,amount,pnl,reason,
      ...(decision&&p.live?{live:p.live,league:p.league}:{}),
      ...(decision?{...(activeReview?{strategy:ACTIVE}:{}),reviewId:state.lastReviewId,reviewAt:state.lastReviewAt,probability:decision.probability,limit:decision.limit}:{})});
  }
  function enter(p,cost,price,type,reason,at,bookAt) {
    const shares=round(cost/price);
    if(p.status==='open'){
      const total=round(p.shares+shares),basis=round(p.costBasis+cost);
      Object.assign(p,{shares:total,filledShares:total,costBasis:basis,entryPrice:basis/total,addedAt:at});
    }else Object.assign(p,{status:'open',shares,filledShares:shares,costBasis:cost,entryPrice:price,openedAt:at});
    state.cash=round(state.cash-cost);
    record(p,type,price,cost,null,reason,at,bookAt,shares);
  }
  if(!prev)for(const p of rows.slice(0,count)) {
    enter(p,p.stake,1/p.decimalPrice,'OPEN','Published allocation of '+money(p.stake)+' at '+p.decimalPrice.toFixed(3)+' decimal odds.',
      edition.publishedAt,null);
  }
  function close(p,type,price,amount,reason,bookAt=null) {
    const pnl=round(amount-p.costBasis);
    state.cash=round(state.cash+amount);state.realizedPnl=round(state.realizedPnl+pnl);
    record(p,type,price,amount,pnl,reason,iso(now),bookAt);
    Object.assign(p,{status:type==='SELL'?'sold':'settled',shares:0,closedAt:iso(now),realizedPnl:pnl,
      exitPrice:price,quoteStatus:'closed',marketValue:0,markPrice:null});
  }
  // Only matched parallel books are usable. Never carry a missing mark forward.
  const books=quotes.length===rows.length?quotes:[];
  // A prior edition can still exit and settle. It cannot open or increase risk.
  const canBuy=allowBuys===true && (count>0||managed&&edition.decision==='pass'&&state.marketScan) && pacific.format(now)===edition.day;
  const buys=[];
  for(const p of rows) {
    const source=all[p.index],q=books[p.index];
    // Newly discovered contracts are not part of the public opening edition.
    // Project their matchup without copying the private research or token.
    if(text(source.league,12)&&text(source.home,120)&&text(source.away,120)&&
       ['h2h','spreads','totals','player_prop'].includes(source.kind)){
      Object.assign(p,{league:source.league,kind:source.kind,away:source.away,home:source.home});
      if(/^\d+$/.test(source.game?.espnEventId))p.eventId=String(source.game.espnEventId);
    }
    if(p.status==='sold'||p.status==='settled'||p.retired)continue;
    delete p.live;delete p.liveAsk;delete p.liveBid;
    const result=source.result;
    if(result!=null) {
      valid(['win','loss','push','void'].includes(result),'invalid_result');
      if(time(p.startsAt)>now) {p.quoteStatus='invalid';p.marketValue=null;p.markPrice=null;continue;}
      p.result=result;p.gradedAt=source.gradedAt??iso(now);p.resultSource=link(source.resultSource);
      if(p.status==='open'){
        const price=result==='win'?1:result==='loss'?0:p.entryPrice;
        const amount=result==='win'?p.shares:result==='loss'?0:p.costBasis;
        close(p,'SETTLE',price,amount,'Verified '+result+'. '+money(amount)+' returned to paper cash.');
      } else p.quoteStatus='closed';
      continue;
    }
    const decision=decisions?.get(p.index);
    const playing=activePolicy&&managed&&tradableLive(source,q,now);
    const started=time(p.startsAt)<=now;
    const validDecision=decision&&(started?activeReview&&decision.marketId===p.marketId&&
      (decision.live&&playing&&['skip','hold'].includes(decision.action)||liveOrderValid(decision,review,playing,q,now)):!decision.live);
    if(playing&&decision?.live&&decision.marketId===p.marketId&&activeReview){
      p.lastLiveReview={at:decision.priceAt,score:decision.live,bid:decision.bidNet,ask:decision.askCost};
    }
    if(validDecision)Object.assign(p,{latestProbability:decision.probability,
      latestAction:decision.action,latestReason:decision.reason,latestReviewAt:state.lastReviewAt,latestReviewId:state.lastReviewId});
    const mismatch=q&&(q.marketId!=null&&q.marketId!==p.marketId||q.tokenId!=null&&q.tokenId!==source.tokenId);
    const status=mismatch||!started&&q?.live?'invalid':quoteState(p,q,now,playing), at=time(q?.at), prior=time(p.quoteAt);
    p.quoteStatus=status;p.markPrice=null;p.marketValue=p.status==='open'?null:0;
    if(['fresh','thin'].includes(status) || (status==='stale'&&(!Number.isFinite(prior)||at>prior))) p.quoteAt=q.at;
    if(status!=='fresh')continue;
    if(playing){
      p.live=playing;p.liveBid=q.bidNet;
      if(q.askSize>=q.minSize&&q.bid<q.ask&&q.ask-q.bid<=.1000001)p.liveAsk=q.askCost;
    }
    // A passive mark can precede a decision on the same still-executable book.
    // An older level cannot replace a newer observation or predate a fill.
    const isNew=managed ? !!validDecision && at>=published && q.bid<q.ask && q.ask-q.bid<=.1000001 &&
      q.askSize>=q.minSize && q.bidSize>=q.minSize &&
      (p.status!=='open'||at>=time(p.addedAt??p.openedAt)) :
      at>published && (!Number.isFinite(prior)||at>prior) && (!prev||at>time(prev.asOf));
    if(p.status==='open'){
      p.markPrice=q.bidNet;p.marketValue=round(p.shares*q.bidNet);
      // Explicit sales respect the model's net floor, including risk-reducing
      // sales below cost. Legacy portfolios use the original premium trigger.
      const sell=managed ? decision?.action==='sell' && q.bidNet>=decision.limit :
        at>time(p.openedAt) && q.bidNet-p.probability>=.025-EPS;
      if(isNew && sell) {
        close(p,'SELL',q.bidNet,p.marketValue,managed?decision.reason:'Net bid '+cents(q.bidNet)+' exceeds the original fair value of '+
          cents(p.probability)+' by '+cents(q.bidNet-p.probability)+' per share.',q.at);
      }
    }
    if(managed && (!isNew || decision.action!=='buy' || q.askCost>decision.limit))continue;
    const add=p.status==='open' && isNew && (activeReview?at>time(p.addedAt??p.openedAt):
      !p.addedAt&&(managed||at>time(p.openedAt)));
    const first=p.status==='watching' && p.index>=count && (managed||at>published);
    if(canBuy && (first||add) && (!p.discovered||managed) && (!activePolicy||managed)) {
      const probability=managed?decision.probability:p.probability;
      const roi=(activeReview?activeRoi:entryRoi)(probability,q.askCost,q.bidNet);
      const target=activeReview?(clearsReturn(probability,q.askCost,q.bidNet)?DAILY_BUDGET:0):
        tradeRiskLimit(probability,q.askCost,q.bidNet);
      // Recompute on the actual executable book. Neither a cached estimate nor
      // an earlier review can authorize more exposure after a quote changes.
      if(target>p.costBasis)buys.push({p,q,roi,add,decision,target});
    }
  }
  // Earlier policies allowed sale proceeds to fund purchases on the same day.
  const budgeted=activePolicy||edition.day>='2026-12-22';
  const used=new Set(rows.filter(p=>p.filledShares>0).map(p=>gameKey(all[p.index])));
  let active=rows.filter(p=>p.status==='open').length;
  for (const {p,q,roi,add,decision,target} of buys.sort((a,b)=>b.roi-a.roi||a.p.index-b.p.index)) {
    if(!add&&(activeReview?active>=OPEN_SLOTS:active>=MAX_OPEN||used.has(gameKey(all[p.index]))))continue;
    // Count actual purchases across the day, including closed lots. Neither
    // a sale nor a payout can restore the allowance used by a previous fill.
    const funds=budgeted?purchaseBudget(state).buyingPower:state.cash;
    let max;
    if(activeReview){
      if(overlaps(all[p.index],rows,all,p.index))continue;
      max=Math.min(decision.amount,buyCapacity(q,p.shares,funds));
    }else{
      // Preserve legacy sizing when replaying earlier policy decisions.
      const cap=Math.min(target,p.index<count?Infinity:p.stake);
      const depth=Math.min(q.askSize,q.bidSize)-p.shares;
      max=Math.min(funds,cap-p.costBasis,depth*q.askCost,managed?decision.amount:Infinity);
    }
    const amount=Math.floor(max*100+EPS)/100;
    const minimum=minimumCost(q);
    if(!(amount>=minimum)){
      if(managed){
        const reason=budgeted&&funds<minimum?'The daily budget has '+money(funds)+' left, below the '+money(minimum)+' minimum buy.':
          'The available order fell below the '+money(minimum)+' minimum buy including fees.';
        state.missed=[...(state.missed??[]),{reviewId:review.id,index:p.index,reason}].slice(-100);
      }
      continue;
    }
    enter(p,amount,q.askCost,'BUY',managed?decision.reason:(add?'Added to the open position. ':'')+'Net ask '+cents(q.askCost)+' versus original fair value '+cents(p.probability)+
      '. Expected return '+(roi*100).toFixed(1)+'% clears the spread and risk buffer.',iso(now),q.at);
    p.markPrice=q.bidNet;p.marketValue=round(p.shares*q.bidNet);
    if(!add){used.add(gameKey(all[p.index]));active++;}
  }
  // Display only. Project the same validated book after all fills so a new
  // position can show its ask and a just-closed one cannot keep an old quote.
  // A fresh full-position exit bid alone doesn't ensure a viable buy order.
  for(const p of rows){
    const q=books[p.index];
    const quoted=p.status==='open'&&!p.retired&&p.quoteStatus==='fresh'&&q&&p.quoteAt===q.at&&
      (q.marketId==null||q.marketId===p.marketId)&&(q.tokenId==null||q.tokenId===all[p.index].tokenId)&&
      q.bid<q.ask&&q.ask-q.bid<=.1000001&&q.askSize>=q.minSize&&q.bidSize>=q.minSize;
    p.askCost=quoted?q.askCost:null;
    p.askSize=quoted?q.askSize:null;
  }
  if(activeReview&&decisions)for(const [index,a] of decisions){
    if(!a.live||state.missed?.some(m=>m.reviewId===review.id&&m.index===index)||!['buy','sell'].includes(a.action)||state.events.some(e=>e.reviewId===review.id&&e.index===index))continue;
    const p=rows[index],q=books[index],price=a.action==='buy'?q?.askCost:q?.bidNet;
    const reason=p.status==='settled'?'The contract settled before the order.':
      !p.live?'No fresh score and executable quote after the review.':
      !samePlay(a.live,p.live)?'The score, period or player stat changed before execution.':
      !liveOrderValid(a,review,p.live,q,now)?'The game clock moved or the order expired.':
      (a.action==='buy'?price>a.limit:price<a.limit)?'The price moved beyond the limit.':
      'Cash, exposure or available size changed before execution.';
    state.missed=[...(state.missed??[]),{reviewId:review.id,index,reason}].slice(-100);
  }
  const held=rows.filter(p=>p.status==='open');
  state.equity=held.every(p=>Number.isFinite(p.marketValue))?round(state.cash+held.reduce((v,p)=>v+p.marketValue,0)):null;
  state.unrealizedPnl=state.equity===null?null:round(state.equity-100-state.realizedPnl);
  state.asOf=iso(now);
  valid(state.cash>=0&&Math.abs(state.cash+held.reduce((v,p)=>v+p.costBasis,0)-100-state.realizedPnl)<1e-5,'unbalanced_snapshot');
  if(state.scanPool)state.scanFills=rows.filter(p=>p.discovered&&p.filledShares>0).length;
  return state;
}
