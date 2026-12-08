import {LEAN_DAILY_MAX_PLAYS,validLeanSpendingExplanation} from './simulator-allocation-policy.mjs';
import {leanPacket} from './lean-daily-scope.mjs';
import {requiredPaperEntry} from './lean-daily-paper-entry.mjs';
import {reserveDeskBudget,budgetDay} from './lean-daily-budget.mjs';
const anchors=['dot','grok','muse','claude','neon'];
export const LEAN_LIMITS=Object.freeze({maxRequestBytes:64000,maxOutputTokens:8000,deadlineMs:55000});
// Server-only seam. The production adapter must use provider-specific
// maximum-priced fixed rate cards and real enforced output/byte limits.
export async function runLeanDaily({captured,now,db,requestId,prepare,dispatch,clock=Date.now,deadlineMs=LEAN_LIMITS.deadlineMs}){
 if(!Number.isInteger(deadlineMs)||deadlineMs<1||deadlineMs>LEAN_LIMITS.deadlineMs)throw Error('Invalid deadline');
 if(Math.abs(clock()-now)>60000||budgetDay(clock())!==budgetDay(now))return {status:'unavailable',code:'expired_start'};
 const packet=leanPacket(captured,now);
 if(!packet.quotes.length)return {status:'unavailable',code:'no_valid_markets',coverage:packet.coverage};
 // Prepare is pure: serialize, verify model and cap, compute conservative cost.
 let plans;
 try{plans=anchors.map(id=>prepare(id,structuredClone(packet),LEAN_LIMITS));}catch{return {status:'unavailable',code:'unverified_bounds'};}
 if(plans.some((p,i)=>p?.id!==anchors[i]||typeof p.model!=='string'||!p.model||typeof p.body!=='string'||
  Buffer.byteLength(p.body,'utf8')>LEAN_LIMITS.maxRequestBytes||!Number.isInteger(p.outputTokens)||p.outputTokens<1||
  p.outputTokens>LEAN_LIMITS.maxOutputTokens||!Number.isInteger(p.maxCents)||p.maxCents<1))return {status:'unavailable',code:'unverified_bounds'};
 const maxCents=plans.reduce((sum,p)=>sum+p.maxCents,0);
 try{if(!await reserveDeskBudget(db,{id:requestId,kind:'lean-daily',now,maxCents}))return {status:'unavailable',code:'budget_or_duplicate'};}catch{return {status:'unavailable',code:'budget_unavailable'};}
 const deadline=clock()+deadlineMs, controller=new AbortController();
 let timer;
 try{
  const attempts=Promise.all(plans.map(async p=>{
   if(controller.signal.aborted||clock()>=deadline||budgetDay(clock())!==budgetDay(now))return null;
   try{return await dispatch(p,controller.signal,structuredClone(packet),requestId);}catch{return null;}
  }));
  const results=await Promise.race([attempts,new Promise(resolve=>{timer=setTimeout(()=>{controller.abort();resolve(null)},Math.max(0,deadline-clock()))})]);
  const tokens=new Set(packet.quotes.map(q=>q.tokenId));
  if(!results||clock()>=deadline||results.some((r,i)=>!r||r.id!==anchors[i]||r.status!=='complete'||r.selectionConfirmed!==true||
   r.receipt?.servedModel!==plans[i].model||r.receipt?.requestedModel!==plans[i].model||!r.receipt?.responseId||!r.receipt?.usage||
   !tokens.has(r.ballot?.bestPick?.tokenId)||!Array.isArray(r.ballot.plays)||r.ballot.plays.length>LEAN_DAILY_MAX_PLAYS||r.ballot.plays.some(p=>!tokens.has(p.tokenId))||
   !validLeanSpendingExplanation(r.ballot.plays.reduce((sum,x)=>sum+x.stake,0),r.ballot.underMinimumReason)||
   !['allocate','pass'].includes(r.ballot.decision)||(r.ballot.decision==='allocate')!==(r.ballot.plays.length>0)))return {status:'unavailable',code:results?'incomplete_ballots':'deadline',reservedCents:maxCents};
  const entries=results.map(r=>r.ballot.decision==='pass'?requiredPaperEntry(r.ballot,packet,clock()):null);
  if(results.some((r,i)=>r.ballot.decision==='pass'&&!entries[i]))return {status:'unavailable',code:'unpriceable_required_pick',reservedCents:maxCents};
  return {status:'complete',requestId,packet,results:results.map((r,i)=>({...r,paperEntry:entries[i]})),reservedCents:maxCents};
 }finally{clearTimeout(timer);controller.abort();}
}
