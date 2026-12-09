import {verifiedRecurringReadiness} from '../lib/lean-daily-readiness.mjs';
import {runnerAuthorized} from './scenario-notifications.mjs';
import {budgetDay,attemptRecorder} from '../lib/lean-daily-budget.mjs';
import {runLeanEditionJob,leanScheduledWindow} from '../lib/lean-daily-job.mjs';
import {leanProviderAdapter} from '../lib/lean-daily-provider.mjs';

const PATH='/api/desk-scenario/runner/lean-daily';
const MAX_BODY=384000;
const MODELS={dot:'gpt-6.2-sol',grok:'grok-4.7',muse:'muse-wonder-1.0',claude:'claude-fable-5-2',neon:'gemini-4-neon'};
const json=(state,code,status=200,details={})=>Response.json({state,...(code?{code}:{}),...details},{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});

async function packetBody(request) {
 if(request.headers.get('content-type')!=='application/json'||!request.body)throw Error('invalid_capture');
 const raw=request.body.getReader(),parts=[];let total=0;
 try{for(;;){const {value,done}=await raw.read();if(done)break;total+=value.byteLength;if(total>MAX_BODY){void raw.cancel().catch(()=>{});throw Error('invalid_capture');}parts.push(value);}}
 finally{raw.releaseLock();}
 const b=JSON.parse(Buffer.concat(parts).toString('utf8'));
 if(!b||Object.keys(b).sort().join(',')!=='captured,mode'||!['scheduled','one-off'].includes(b.mode)||!b.captured||
  !Array.isArray(b.captured.quotes)||b.captured.quotes.length>64||!Array.isArray(b.captured.evidence)||b.captured.evidence.length>96||
  (b.captured.players!==undefined&&(!Array.isArray(b.captured.players)||b.captured.players.length>16)))throw Error('invalid_capture');
 return b;
}

export function leanDailyOnly(env){return env.DESK_DAILY_MODE==='lean-v1';}

// The runner sends an already-captured, vetted first-party packet. No browser
// input, an arbitrary source URL, credentials or prices supplied by visitors.
export function leanDailyOperationsRoute(request,env,{getProviders,get=fetch,clock=Date.now,makeAdapter=leanProviderAdapter,runJob=runLeanEditionJob}={}){
 if(new URL(request.url).pathname!==PATH)return;
 return (async()=>{
  if(request.method!=='POST')return json('unavailable','method_not_allowed',405);
  if(!await runnerAuthorized(request,env))return json('unavailable','unauthorized',403);
  if(!leanDailyOnly(env)||env.DESK_LEAN_DAILY_INFERENCE_ENABLED!=='1'||!env.DB)return json('unavailable','disabled');
  const at=clock(),day=budgetDay(at);
  // The shared ledger authorization is deployment-owned, not in the request.
  if(env.DESK_SCENARIO_DAILY_ENABLED==='1'||
     env.DESK_SCENARIO_INTERNAL_TEST_CUSTOM==='1'||env.DESK_SCENARIO_TESTING_UNCAPPED==='1')
   return json('unavailable','production_not_ready');
  let rates,requestBody;
  try {
   rates=JSON.parse(env.DESK_LEAN_DAILY_RATE_CEILINGS??'null');
   if(!rates||!Object.entries(MODELS).every(([id,model])=>{const r=rates[id];return r?.model===model&&Number.isSafeInteger(r.verifiedUntil)&&r.verifiedUntil>at+75000&&[r.inputDollarsPerMillion,r.outputDollarsPerMillion].every(x=>Number.isFinite(x)&&x>0);}))return json('unavailable','unverified_rate_ceilings');
   requestBody=await packetBody(request);
  }catch{return json('unavailable','invalid_capture_or_rates',400);}
  if(requestBody.mode==='one-off'&&env.DESK_LEAN_DAILY_ONE_OFF_DAY!==day||
     requestBody.mode==='scheduled'&&env.DESK_LEAN_DAILY_SCHEDULE_ENABLED!=='1')return json('unavailable','invocation_not_enabled');
  if(requestBody.mode==='one-off'&&env.DESK_LEAN_DAILY_READY_DAY!==day)return json('unavailable','production_not_ready');
  if(requestBody.mode==='scheduled'&&!leanScheduledWindow(at))return json('unavailable','outside_schedule');
  try{
   const db=env.DB;
   if(requestBody.mode==='scheduled'&&!await verifiedRecurringReadiness(db,{now:at,sourcePolicyId:env.DESK_LEAN_DAILY_CAPTURE_POLICY_ID,ratesText:env.DESK_LEAN_DAILY_RATE_CEILINGS}))
    return json('unavailable','production_not_ready');
   const checkDeploymentReadiness=async()=>{
    // Fixed reads only. Fail closed on a missing migration or old in-flight
    // heavyweight job. The approval or readiness record is separate from
    // this storage and legacy-activity check.
    await db.prepare('SELECT reservation_id FROM desk_model_attempt_events LIMIT 0').first();
    return !await db.prepare('SELECT id FROM desk_public_runs WHERE active=1 LIMIT 1').first();
   };
   let adapter;
   const getAdapter=()=>{if(!adapter)throw Error('adapter_not_ready');return adapter};
   const result=await runJob({db,enabled:true,authorizeInvocation:()=>true,checkDeploymentReadiness,clock,
    mode:requestBody.mode,allowPrecapturedMs:12000,maxReservationCents:100,
    capture:async()=>{
     if(clock()-Date.parse(requestBody.captured.createdAt)>12000)return null;
     adapter=makeAdapter({env:await getProviders(),rateCeilings:rates,recordAttempt:attemptRecorder(db),get,now:clock,dotModel:MODELS.dot});
     return requestBody.captured;
    },
    prepare:(...args)=>getAdapter().prepare(...args), dispatch:(...args)=>getAdapter().dispatch(...args)});
   const {state,code,editionId,anchors,reservedCents}=result;
   return json(state,code,200,{editionId,anchors,reservedCents});
  }catch{return json('unavailable','production_not_ready');}
 })();
}
