import {sportsbookPaperProviders} from './sportsbook-paper-provider.mjs';
import {ANCHORS} from './sportsbook-paper-run.mjs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const ROOT='https://watchthedesk.com/api/desk-paper/v1/';
const unready=code=>({state:'held',code});
const codes=new Set(['day_not_authorized','competing_runtime','schema_incomplete','budget_unverified','rates_unverified',
 'canary_limit','already_published','reservation_needs_reconciliation','reservation_expired','unresolved_attempt',
 'insufficient_recovery_time','reservation_cost_changed','no_same_day_snapshot','invalid_snapshot','no_required_book_or_moneyline',
 'no_fresh_exact_two_sided_fixture','expires_before_simulator_can_finish','shared_budget_limit','budget_or_duplicate',
 'reservation_state_changed','not_admitted','checkpoint_unconfirmed','decision_conflict','invalid_decision','duplicate_response',
 'claim_denied','invalid_claim','incomplete_ballots','not_saved_or_missing_claims','readback_mismatch','storage_unavailable']);
const safeCode=(value,fallback)=>codes.has(value)?value:fallback;
function safeReport(p){
 // Logs are public. Never forward arbitrary text, receipt bodies or IDs.
 return {day:p.day,state:p.state==='ready'?'ready':'held',modelCalls:0,
  enabled:p.enabled===true,budgetVerified:p.budgetVerified===true,ratesVerified:p.ratesVerified===true,
  schemaReady:p.schemaReady===true,freshMarkets:p.freshMarkets===1?1:0,
  blockers:Array.isArray(p.blockers)?p.blockers.filter(x=>codes.has(x)):[],
  verifiedDecisions:Number.isInteger(p.verifiedDecisions)&&p.verifiedDecisions>=0&&p.verifiedDecisions<=5?p.verifiedDecisions:0,
  resuming:p.resuming===true,completed:p.completed===true};
}
export async function paperCanaryClient({env,get=fetch,clock=Date.now}){
 const key=env.DESK_EVIDENCE_SYNC_TOKEN;
 if(typeof key!=='string'||key.length<16)return unready('missing_operator_auth');
 const t=clock(),expected=env.DESK_PAPER_CANARY_DAY;
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',dateStyle:'short'}).format(t);
 const send=async (action,body,signal,privateRoute=true)=>{
  const r=await get(ROOT+action,{method:body?'POST':'GET',...(body?{body:JSON.stringify(body)}:{}),
   headers:{'content-type':'application/json',...(privateRoute?{authorization:'Bearer '+key}:{})},
   signal:signal?AbortSignal.any([signal,AbortSignal.timeout(8000)]):AbortSignal.timeout(8000),redirect:'error'});
  return {ok:r.ok,data:await r.json()};
 };
 const readback=async(signal,expectedEdition)=>{
  const response=await send('latest',null,signal,false),d=response.data,e=d?.edition;
  return response.ok&&d.state==='published'&&e?.id==='sportsbook-paper:'+day&&e.day===day&&e.paperOnly===true&&
   e.anchors?.length===5&&ANCHORS.every(a=>e.anchors.some(x=>x.anchor===a))&&
   (!expectedEdition||JSON.stringify(e)===JSON.stringify(expectedEdition));
 };
 let p;
 try {p=await send('preflight');}catch{return unready('preflight_unreachable');}
 if(!p.ok||p.data?.day!==day||p.data?.modelCalls!==0||!['held','ready'].includes(p.data?.state))return unready('preflight_unverified');
 const report=safeReport(p.data);
 if(env.DESK_PAPER_DISPATCH_MODE!=='live')return {state:'no_send',preflight:report};
 if(expected!==day)return unready('day_not_authorized');
 if(report.completed){
  try{if(await readback())return {state:'published_verified',id:'sportsbook-paper:'+day,anchors:5,reused:true};}catch{}
  return unready('public_readback_failed');
 }
 if(report.state!=='ready'||report.blockers.length)return unready(report.blockers[0]||'production_not_admitted');
 if(p.data.protocol!==2||!report.enabled||!report.schemaReady||!report.ratesVerified||!report.budgetVerified||report.freshMarkets!==1)return unready('preflight_unverified');
 let rates;
 try{rates=JSON.parse(env.DESK_PAPER_RATE_CEILINGS??'null');}catch{return unready('missing_rate_config');}
 if(!rates||!['OPENAI_API_KEY','ANTHROPIC_API_KEY','XAI_API_KEY','MUSE_API_KEY','GEMINI_API_KEY'].every(k=>typeof env[k]==='string'&&env[k].trim().length>=10))return unready('provider_config_incomplete');
 const digest=createHash('sha256').update(JSON.stringify(ANCHORS.map(id=>{
  const p=rates[id]||{};return [id,p.model,p.inputUsdPerMillion,p.outputUsdPerMillion,p.verifiedUntil,p.includesWorstCase];
 }))).digest('hex');
 if(digest!==p.data.rateDigest)return unready('provider_rate_mismatch');
 const receipts=new Map(),ctl=new AbortController();
 const timer=setTimeout(()=>ctl.abort(),50000);
 try{
  const r=await send('reserve',report.resuming?{day,resume:true}:{day},ctl.signal);
  const {runId,packet,maxCents,saved={},expiresMs}=r.data;
  if(!r.ok||r.data.state!=='reserved'||runId!=='sportsbook-paper:'+day||
   !Number.isInteger(maxCents)||maxCents<5||maxCents>100||
   packet?.basis!=='sportsbook-moneyline-paper-v1'||packet?.bankroll!==250||
   !Array.isArray(packet?.markets)||packet.markets.length!==1||!Number.isSafeInteger(expiresMs)||
   !(Math.min(expiresMs,Date.parse(packet.expiresAt))>clock()+(Object.keys(saved).length===5?0:45000)))return unready(safeCode(r.data.code,'no_fresh_bounded_reservation'));
  const transport=sportsbookPaperProviders({env,rates,get,clock,recordReceipt:async r=>{receipts.set(r.anchor,r);return true;}});
  const plans=ANCHORS.map(id=>transport.prepare(id,packet));
  if(plans.reduce((a,p)=>a+p.maxCents,0)>maxCents)return unready('provider_cost_mismatch');
  const issues={};
  const ballots=await Promise.all(plans.map(async plan=>{
   const a=plan.anchor;
   if(saved[a])return saved[a];
   try{
    const claim=await send('claim',{runId,packetHash:packet.hash,anchor:a,model:plan.model},ctl.signal);
    if(!claim.ok||claim.data.state!=='claimed'){issues[a]=safeCode(claim.data.code,'claim_unconfirmed');return null;}
    ctl.signal.throwIfAborted();
    if(clock()>=expiresMs){issues[a]='reservation_expired';return null;}
    const ballot=await transport.dispatch(plan,ctl.signal,packet);
    if(receipts.get(a)?.verdict!=='validated'){issues[a]='decision_unverified';return null;}
    // A lost acknowledgement can be retried without a second model call.
    for(let i=0;i<2;i++){
     try{
      const ack=await send('checkpoint',{runId,packetHash:packet.hash,ballot},ctl.signal);
      if(ack.ok&&ack.data.state==='saved')return ballot;
      issues[a]=safeCode(ack.data.code,'checkpoint_unconfirmed');return null;
     }catch{if(ctl.signal.aborted)break;}
    }
    issues[a]='checkpoint_unconfirmed';return null;
   }catch{
    const receipt=receipts.get(a);
    issues[a]=receipt?.status===429?'rate_limited':receipt?.status===402?'provider_funding_required':
      [401,403].includes(receipt?.status)?'provider_access_denied':
      ['transport_unknown','provider_envelope_rejected','provider_ballot_rejected','provider_output_incomplete'].includes(receipt?.verdict)?receipt.verdict:'claim_or_transport_unknown';
    return null;
   }
  }));
  if(ballots.some(x=>!x))return {state:'held',code:'incomplete_model_wave',verified:ballots.filter(Boolean).length,issues};
  let completed;
  try{completed=await send('complete',{runId,packetHash:packet.hash,ballots},ctl.signal);}catch{
   if(await readback(ctl.signal))return {state:'published_verified',id:runId,anchors:5,reused:true};
   return unready('publication_unconfirmed');
  }
  if(!completed.ok||completed.data.state!=='published')return unready(safeCode(completed.data.code,'publish_rejected'));
  if(!await readback(ctl.signal,completed.data.edition))return unready('public_readback_failed');
  return {state:'published_verified',id:runId,anchors:5,reservedCents:maxCents};
 }catch{return unready('canary_request_failed');}finally{clearTimeout(timer);ctl.abort();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const out=await paperCanaryClient({env:process.env});console.log('DESK_PAPER '+JSON.stringify(out));
 // A verified read-only report can say the canary is held on an unarmed day.
 // Failed preflights and refused live dispatches return a top-level hold.
 if(out.state==='held')process.exitCode=1;
}
