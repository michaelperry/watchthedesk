import {ANCHORS} from './desk-scenario.mjs';
import {analyzeGlobalShard,globalRequestSpec} from './global-ballot.mjs';
import {buildGlobalBoard} from './global-board-codec.mjs';
import {LEAN_LIMITS} from './lean-daily-run.mjs';
// Not reachable from public routes. Explicit verified account price bounds are
// required; no default rates, inferred discounts, or permissive budget fallback.
export function leanProviderAdapter({env,rateCeilings,recordAttempt,get=fetch,now=Date.now,dotModel=null}){
 if(dotModel!==null&&!['gpt-6.2-sol','gpt-6.2-astra'].includes(dotModel))throw Error('Unsupported lean Dot test model');
 const runtime={...env,DESK_SCENARIO_QUALITY_PROFILE:'legacy-low-v1',DESK_LEAN_DOT_STANDARD:true,...(dotModel?{DESK_DOT_MODEL:dotModel}:{})};
 if(typeof recordAttempt!=='function')throw Error('Missing attempt ledger');
 function prepare(id,packet,limits=LEAN_LIMITS){
  const anchor=ANCHORS.find(x=>x.id===id), board=buildGlobalBoard(packet);
  if(!anchor||!runtime[anchor.key]||!board.optionMap.size||board.input.version!=='global-board-v3')throw Error('Provider not ready');
  const spec=globalRequestSpec(id,board,runtime,{maxOutputTokens:limits.maxOutputTokens});
  const rate=rateCeilings?.[id],model=spec.qualityPolicy.model,issued=now();
  if(!rate||rate.model!==model||!Number.isSafeInteger(rate.verifiedUntil)||rate.verifiedUntil<=issued||
   ![rate.inputDollarsPerMillion,rate.outputDollarsPerMillion].every(n=>Number.isFinite(n)&&n>0))throw Error('Unverified rate ceiling');
  // Rates must be verified worst-case, including cache-write tiers, reasoning
  // and provider overhead. Byte count plus framing allowance is conservative
  // for the documented text-only adapters; no tool or image requests allowed.
  const body=JSON.stringify(spec.body),inputBound=Buffer.byteLength(body,'utf8')+4096,outputTokens=spec.totalGenerationBudget;
  const maxCents=Math.ceil((inputBound*rate.inputDollarsPerMillion+outputTokens*rate.outputDollarsPerMillion)/10000);
  return {id,model,body,maxCents,outputTokens,endpoint:anchor.endpoint,verifiedUntil:rate.verifiedUntil};
 }
 async function dispatch(plan,signal,packet,runId){
  let attempted=false;
  const board=buildGlobalBoard(packet);
  const guarded=async(url,init)=>{
   if(attempted||signal.aborted||now()>=plan.verifiedUntil||url!==plan.endpoint||init?.method!=='POST'||init.body!==plan.body||
    Buffer.byteLength(init.body,'utf8')>LEAN_LIMITS.maxRequestBytes)throw Error('Provider request did not match its reservation');
   attempted=true;
   await recordAttempt({runId,anchor:plan.id,model:plan.model,stage:'dispatching',at:now()});
   signal.throwIfAborted();
   if(now()>=plan.verifiedUntil)throw Error('Rate ceiling expired');
   try{
    const response=await get(url,{...init,signal:AbortSignal.any([signal,...(init.signal?[init.signal]:[])])});
    await recordAttempt({runId,anchor:plan.id,model:plan.model,stage:'response_headers',at:now(),status:response.status,providerRequestId:response.headers.get('x-request-id')||response.headers.get('request-id')||null});
    return response;
   }catch(error){await recordAttempt({runId,anchor:plan.id,model:plan.model,stage:'transport_unknown',at:now()});throw error;}
  };
  const result=await analyzeGlobalShard(plan.id,board,packet.options,runtime,guarded,async key=>{if(key!=='packet:0')throw Error('Unknown packet');return packet;},{maxOutputTokens:plan.outputTokens});
  if(attempted)await recordAttempt({runId,anchor:plan.id,model:plan.model,stage:result.status==='complete'?'validated':'unaccepted',at:now(),usage:result.receipt?.usage??null});
  return result;
 }
 return {prepare,dispatch};
}
