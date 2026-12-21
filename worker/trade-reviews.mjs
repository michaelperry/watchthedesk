// Model spending is authorized only by the authenticated server heartbeat.
// The opening job has its own $1 limit and picks have a separate $9 limit.
// Reserve up to $10 more per Pacific day. Timeouts keep the full reservation.
import {unprotectCredential} from './scenario-production.mjs';
import {tradableLive,samePlay,LIVE_TTL} from '../scripts/desk-autopilot/astra/inplay.mjs';
import {ACTIVE,activeBook,activeLimit,activeRoi,activeThreshold,remainingRisk} from '../scripts/desk-autopilot/astra/policy.mjs';
import {entryRoi,entryThreshold,tradeRiskLimit} from './portfolio.mjs';
import {prepareReview,reviewChanges,runReview} from './trade-model.mjs';
import {tradeForecasts} from './trade-forecasts.mjs';
const sql=(db,q,...args)=>db.prepare(q).bind(...args);
const dayFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const timeFormat=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'2-digit',hourCycle:'h23'});
const hour=t=>Number(timeFormat.format(t)),dayOf=t=>dayFormat.format(t);
const iso=t=>new Date(t).toISOString(), interval=900000;
const budget=10_000_000;
// At most one additional review per quarter, within the same daily budget.
// Keep the scheduled reviews funded even on a volatile morning.
export const followUpDelay=300000;
const followUpBudget=2_500_000;
const deadline=Date.parse('2027-01-15T19:01:46Z');
export const model='gpt-6.3-astra';
export function timing(day,now){
 const h=hour(now),slot=Math.floor(now/interval)*interval;
 const current=day===dayOf(now);
 const active=current&&h>=6&&h<20;
 // Search real quarter hours to preserve the 06:00 start across DST.
 let next=null;
 if(current&&h<20)for(let t=slot+interval;t<slot+86400000;t+=interval){
   if(dayOf(t)!==day||hour(t)>=20)break;
   if(hour(t)>=6){next=iso(t);break;}
 }
 return {active,slot,next,closed:day<dayOf(now)||current&&h>=20};
}
async function credential(env){
 const row=await sql(env.DB,'SELECT encrypted FROM desk_public_config WHERE id=?','providers').first();
 if(!row?.encrypted||!env.DESK_SCENARIO_TOKEN_KEY)return null;
 const keys=JSON.parse(await unprotectCredential(row.encrypted,env.DESK_SCENARIO_TOKEN_KEY,'desk-provider-runtime'));
 return typeof keys.OPENAI_API_KEY==='string'&&keys.OPENAI_API_KEY.length>=10?keys.OPENAI_API_KEY:null;
}
const reviewable=(s,t)=>s?.positions?.some(p=>!p.retired&&!p.holdToFinal&&['open','watching'].includes(p.status)&&!p.result&&Date.parse(p.startsAt)>t);
// Keep every daily book independent. Reviews of yesterday's open games
// consume today's provider allowance but cannot create new exposure.
function midnight(t){
 const base=Date.parse(dayOf(t)+'T00:00:00Z');
 return [7,8].map(h=>base+h*3600000).find(v=>dayOf(v)===dayOf(t));
}
const liveDelay=120000;
function liveChanges(edition,snapshot,quotes,now){
 const sources=[...edition.positions,...(edition.watchlist??[])],changed=new Set();
 for(const p of snapshot.positions){
   if(p.retired||!['watching','open'].includes(p.status)||p.status==='watching'&&dayOf(now)!==edition.day)continue;
   const q=quotes[p.index],score=tradableLive(sources[p.index],q,now);
   if(!score||q.at===p.lastLiveReview?.at||Date.parse(p.latestReviewAt)>now-liveDelay)continue;
   const old=p.lastLiveReview;
   if(!old||!samePlay(score,old.score)||Math.abs(q.bidNet-old.bid)>=.02||Math.abs(q.askCost-old.ask)>=.02||
     Date.parse(p.latestReviewAt)<=now-300000)changed.add(p.index);
 }
 return changed;
}
export async function maybeReview(env,{day,edition,snapshot,quotes},{clock=Date.now,prepare=prepareReview,run=runReview,keyFor=credential}={}){
 const db=env.DB,now=clock(),{active,slot}=timing(day,now);
 if(!snapshot||!edition||edition.day!==day||edition.model!==model||snapshot.day!==day||now>=deadline)return;
 const current=day===dayOf(now),enabled=activeBook(edition,snapshot);
 if(active&&current&&snapshot.marketScan&&snapshot.marketScan.slot!==slot)return;
 const playing=enabled&&quotes?.some(q=>q?.live);
 if(!playing&&(!active||!reviewable(snapshot,now)))return;
 const previous=await sql(db,'SELECT state,id,decision,completed,code FROM desk_trade_reviews WHERE day=? AND slot=?',day,slot).first();
 let changes,liveOnly=false;
 if(playing&&(!active||previous)){
   const focus=liveChanges(edition,snapshot,quotes,now);
   if(focus.size&&now+30000<slot+interval&&!(Date.parse(snapshot.lastReviewAt)>now-liveDelay)){
     liveOnly=true;
     changes={trigger:'in_play',focus};
     quotes=quotes.map(q=>q?.live?q:null);
   }else if(!active)return;
 }
 if(previous&&!liveOnly){
   if(!snapshot.marketScan||!Number.isSafeInteger(previous.completed)||
      previous.completed+followUpDelay>now||now+30000>=slot+interval)return;
   // A timed-out request can never publish an order. Keep its full cost
   // reserved and use only this quarter's normal follow-up on newer books.
   if(previous.state==='failed'&&previous.code==='review_timeout'&&!previous.decision&&activeBook(edition,snapshot)){
     quotes=quotes.map(q=>Date.parse(q?.at)>previous.completed?q:null);
     changes={trigger:'new_quotes'};
   }else{
     if(previous.state!=='applied'||!previous.decision||snapshot.lastReviewId!==previous.id)return;
     changes=reviewChanges(snapshot,quotes,JSON.parse(previous.decision),now);
     if(!changes)return;
   }
 }
 const reviewSlot=liveOnly?Math.floor(now/liveDelay)*liveDelay+1000:changes?slot+followUpDelay:slot;
 const id=day+':'+reviewSlot;
 if(changes&&await sql(db,'SELECT id FROM desk_trade_reviews WHERE id=?',id).first())return;
 const signals=liveOnly?[]:await tradeForecasts(db,edition,now).catch(()=>[]);
 const plan=prepare({edition,snapshot,quotes,now,id,signals,focus:changes?.focus});
 if(!plan||!Number.isSafeInteger(plan.maxMicros)||plan.maxMicros<1||plan.maxMicros>budget)return;
 const key=await keyFor(env);
 if(!key||clock()>=slot+interval)return;
 // Keep room for remaining daytime scans on a busy scoreboard.
 const available=budget-(liveOnly?Math.max(0,20-Math.max(6,hour(now)))*4*60000:0);
 const claim=await sql(db,`INSERT OR IGNORE INTO desk_trade_reviews(id,day,slot,state,micros,created)
   SELECT ?,?,?,'claimed',?,? WHERE (SELECT coalesce(sum(micros),0) FROM desk_trade_reviews WHERE created>=?)+?<=?
   AND (?=0 OR (SELECT coalesce(sum(micros),0) FROM desk_trade_reviews WHERE day=? AND slot%?<>0 AND slot%60000=0)+?<=?)
   AND NOT EXISTS (SELECT 1 FROM desk_trade_reviews WHERE day=? AND
     ((state='ready' AND completed>=?) OR (state='claimed' AND created>=?) OR (?=1 AND created>?)))
   RETURNING id`,id,day,reviewSlot,plan.maxMicros,now,midnight(now),plan.maxMicros,available,
   Number(!!changes&&!liveOnly),day,interval,plan.maxMicros,followUpBudget,
   day,now-180000,now-45000,Number(liveOnly),now-liveDelay).first();
 if(!claim)return;
 let received=false;
 try{
   // Exactly one provider dispatch per claimed slot. No catch-up bursts.
   if(clock()>=slot+interval||clock()>=deadline)throw Error('window_closed');
   const {review,costMicros,inputTokens,outputTokens}=await run(plan,{key,now:clock});
   const end=clock();
   if(review?.id!==id||!Number.isSafeInteger(costMicros)||costMicros<1||costMicros>plan.maxMicros||
      !Number.isSafeInteger(inputTokens)||!Number.isSafeInteger(outputTokens)||inputTokens<=0||outputTokens<=0||
      !Number.isFinite(Date.parse(review.at))||Date.parse(review.at)<now||Date.parse(review.at)>end||!review.actions?.length)throw Error('invalid_receipt');
   const valid=dayOf(end)===dayOf(now)&&end-now<=180000;
   const diversified=activeBook(edition,snapshot),all=[...edition.positions,...(edition.watchlist??[])];
   const actions=review.actions.map(a=>{
     const p=snapshot.positions[a.index],q=quotes?.[a.index];
     const priced=q&&plan.indices?.includes(a.index);
     const cap=diversified?Math.min(remainingRisk(all[a.index],snapshot.positions,all,a.index),
       a.index<snapshot.initialCount?Infinity:p.stake):10;
     return {...a,marketId:p.marketId,selection:p.selection,
       ...(q?.live?{away:all[a.index].away,home:all[a.index].home,league:all[a.index].league}:{}),...(diversified?{kind:all[a.index].kind}:{}),
       ...(priced?{askCost:q.askCost,bidNet:q.bidNet,priceAt:q.at,
         ...(q.live?{live:q.live}:{}),
         requiredProbability:p.addedAt?null:diversified?activeThreshold(q,p.costBasis,cap):entryThreshold(q,p.costBasis),
         ...(signals[a.index]?{forecasts:signals[a.index]}:{})}:{}),
       ...(priced&&['skip','buy'].includes(a.action)?{
       estimatedNetRoi:(diversified?activeRoi:entryRoi)(a.probability,q.askCost,q.bidNet),
       minimumShares:q.minSize,minimumCost:Math.ceil(q.minSize*q.askCost*100-1e-8)/100,
       riskLimit:diversified?Math.min(cap,activeLimit(a.probability,q.askCost,q.bidNet)):tradeRiskLimit(a.probability,q.askCost,q.bidNet)
     }:{})};
   });
   const decision={id,at:review.at,model,...(diversified?{strategy:ACTIVE}:{}),summary:review.summary,actions,trigger:changes?.trigger??'scheduled'};
   received=true;
   await sql(db,"UPDATE desk_trade_reviews SET decision=?,micros=?,state=?,input_tokens=?,output_tokens=?,completed=? WHERE id=? AND state='claimed'",JSON.stringify(decision),costMicros,valid?'ready':'expired',inputTokens,outputTokens,end,id).run();
   if(valid)await sql(db,'UPDATE desk_trade_books SET next_check=0 WHERE day=? AND lease IS NULL',day).run();
   return valid?decision:null;
 }catch(e){
   // Unknown acknowledgements stay reserved. Do not expose request or response text.
   if(received)return;
   const c=String(e?.code||e?.message||'');
   const code=/^(?:provider|invalid|model|openai|window|bad|usage|response|review|api)_[a-z0-9_]{2,48}$/.test(c)?c:'review_unavailable';
   await sql(db,"UPDATE desk_trade_reviews SET state='failed',code=?,completed=? WHERE id=? AND state='claimed'",code,clock(),id).run();
 }
}
export async function pendingReview(db,day,now){
 const row=await sql(db,"SELECT decision FROM desk_trade_reviews WHERE day=? AND state='ready' AND completed>=? ORDER BY slot DESC LIMIT 1",day,now-180000).first();
 return row?.decision?JSON.parse(row.decision):null;
}
export async function markApplied(db,review,next){
 if(!review||!next?.reviewIds?.includes(review.id))return;
 await sql(db,"UPDATE desk_trade_reviews SET state='applied' WHERE id=? AND state='ready'",review.id).run();
}
const money=x=>(x<0?'-':'')+'$'+Math.abs(x).toFixed(2);
const signed=x=>(x>0?'+':'')+money(x);
export function makeRecap(s,at){
 const open=s.positions.filter(p=>p.status==='open');
 const fresh=open.every(p=>p.quoteStatus==='fresh'&&Number.isFinite(p.marketValue)&&(Date.parse(p.startsAt)>at||p.live&&Date.parse(p.live.checkedAt)>=at-LIVE_TTL&&Date.parse(p.live.observedAt)>=at-LIVE_TTL&&Date.parse(p.quoteAt)>=at-LIVE_TTL)&&Date.parse(p.quoteAt)<=at&&Date.parse(p.quoteAt)>=at-90000);
 const equity=fresh&&Number.isFinite(s.equity)?s.equity:null;
 const count=type=>s.events.filter(e=>e.type===type).length;
 const trades=count('OPEN')+count('BUY')+count('SELL');
 const realized=s.realizedPnl;
 const highlights=s.events.filter(e=>['SETTLE','SELL'].includes(e.type)&&Number.isFinite(e.pnl)).sort((a,b)=>b.pnl-a.pnl);
 const best=highlights.at(0),worst=highlights.at(-1);
 const summary=[trades+' simulated trades, '+count('SETTLE')+' settlements and '+open.length+' open positions.',
   'Realized P&L '+signed(realized)+'.',equity===null?'Total return is pending fresh quotes or final results.':
   (open.length?'Marked equity ':'Closing equity ')+money(equity)+' ('+((equity/s.bankroll-1)*100).toFixed(1)+'% on starting cash).',
   best?.pnl>0?'Largest gain: '+best.selection+' '+signed(best.pnl)+'.':'',
   worst?.pnl<0?'Largest loss: '+worst.selection+' '+signed(worst.pnl)+'.':''].filter(Boolean).join(' ');
 return {at:iso(at),summary,realizedPnl:realized,equity,openCount:open.length,tradeCount:trades,
   cash:s.cash,settledCount:count('SETTLE'),exits:count('SELL'),reviewCount:s.reviewIds?.length??0};
}
export async function recapDue(db,now){
 const h=hour(now);
 if(h!==23&&h>=6)return;
 const day=h===23?dayOf(now):dayOf(now-10*3600000);
 const row=await sql(db,'SELECT snapshot FROM desk_trade_books WHERE day=? AND snapshot IS NOT NULL AND NOT EXISTS(SELECT 1 FROM desk_trade_recaps WHERE day=?)',day,day).first();
 if(!row)return;
 const s=JSON.parse(row.snapshot);
 if(s.day!==day||Date.parse(s.asOf)>now||!s.events)return;
 const recap=makeRecap(s,now);
 await sql(db,'INSERT OR IGNORE INTO desk_trade_recaps(day,created,recap) VALUES(?,?,?)',day,now,JSON.stringify(recap)).run();
}
export async function liveView(db,day,snapshot,now=Date.now()){
 const {active,next,closed,slot}=timing(day,now);
 const [rows,r]=await Promise.all([
   sql(db,'SELECT id,slot,state,decision,created,micros FROM desk_trade_reviews WHERE day=? ORDER BY created DESC LIMIT 320',day).all(),
   sql(db,'SELECT recap FROM desk_trade_recaps WHERE day=?',day).first()
 ]);
 const applied=new Set(snapshot?.reviewIds??[]);
 const reviews=rows.results.filter(x=>x.decision&&applied.has(x.id)).map(x=>JSON.parse(x.decision));
 for(const miss of snapshot?.missed??[]){
   const a=reviews.find(r=>r.id===miss.reviewId)?.actions.find(x=>x.index===miss.index);
   if(a)a.missed=miss.reason;
 }
 const scan=snapshot?.marketScan;
 // A successful fresh review can cover a timed-out primary slot. Keep both
 // records for spending and show only decisions committed by the ledger.
 const receiptFor=at=>{
   const first=rows.results.find(x=>x.slot===at);
   return first?.state==='failed'?rows.results.find(x=>x.slot===at+followUpDelay)??first:first;
 };
 let coverage;
 if(scan){
   const receipt=receiptFor(scan.slot),decision=reviews.find(x=>x.id===receipt?.id);
   const current=reviews.filter(r=>Date.parse(r.at)>=Date.parse(scan.at));
   const reviewed={h2h:0,spreads:0,player_prop:0,...(scan.eligible.totals!=null?{totals:0}:{})};
   for(const entry of scan.entries){
     if(current.some(r=>r?.actions.some(a=>a.index===entry.index)))reviewed[entry.kind]++;
   }
   const held=receipt&&(['expired','failed'].includes(receipt.state)||!decision&&now-receipt.created>180000);
   coverage={at:scan.at,eligible:scan.eligible,reviewed,state:decision||current.length?'reviewed':held?'held':'scanned'};
 }
 const newest=rows.results[0],available=!!scan||reviewable(snapshot,now),due=receiptFor(slot);
 const locked=rows.results.reduce((a,x)=>a+x.micros,0)>budget-70000||now>=deadline;
 const delayed=active&&now-slot>180000&&!!snapshot&&scan?.slot!==slot&&!due;
 if(delayed&&coverage)coverage.delayed=true;
 const issue=locked||delayed||newest&&newest.slot>=slot-interval&&['expired','failed'].includes(newest.state)||
   due&&['claimed','ready'].includes(due.state)&&!applied.has(due.id)&&now-due.created>180000;
 const playing=snapshot?.positions?.filter(p=>p.live&&!p.retired&&['watching','open'].includes(p.status)&&
   Date.parse(p.live.checkedAt)>=now-LIVE_TTL&&Date.parse(p.live.observedAt)>=now-LIVE_TTL&&Date.parse(p.quoteAt)>=now-LIVE_TTL).length??0;
 const status=playing?(locked?'paused':'active'):closed?'closed':!active||!snapshot?'pending':issue?'paused':!available?'closed':due&&applied.has(due.id)?'active':'pending';
 return {...(coverage?{scan:coverage}:{}),...(playing?{inPlay:playing}:{}),enabled:!locked,intervalMinutes:15,nextReviewAt:available&&!locked?next:null,state:status,reviews,recap:r?.recap?JSON.parse(r.recap):null};
}
