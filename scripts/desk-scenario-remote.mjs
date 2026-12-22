// The Node worker owns expensive computation and provider I/O. The Site owns
// durable claims, encrypted receipts, visitor identity and report delivery.
import {scenarioPublicRoute} from '../worker/scenario-public.mjs';
import {ANCHORS,countRequestTokens} from '../lib/desk-scenario.mjs';
import {runnerConfig} from './desk-scenario-background.mjs';
import {createGoogleProviderGet} from '../lib/scenario-node-google-transport.mjs';
export {createGoogleProviderGet} from '../lib/scenario-node-google-transport.mjs';

const CONFIG_KEYS=new Set(['PUBLIC_ENABLED','DAILY_ENABLED','MODEL_REVIEW_MODE','INFERENCE_ENABLED','PILOT_MODE','COMPUTE_MODE','TESTING_UNCAPPED','UNLIMITED_UNTIL','DAILY_LIMIT','QUALITY_PROFILE'].map(k=>'DESK_SCENARIO_'+k));
const sleepDefault=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const CONNECTION_MODELS=new Set([...ANCHORS.map(a=>a.model),'gemini-4-carbon']);
const CONNECTION_CODES=new Set(['token_count_missing_connection','token_count_invalid_response','token_count_response_too_large','token_count_timeout','token_count_transport_error']);
const CONNECTION_PROVIDER_CODES=new Set(['invalid_request_error','invalid_argument','context_length_exceeded','unsupported_parameter','unsupported_value','invalid_value','model_not_found','model_not_supported','rate_limit_error','rate_limit_exceeded','insufficient_quota','authentication_error','permission_error','permission_denied','invalid_api_key','overloaded_error','server_error','internal_error','resource_exhausted','not_found','bad_request','unauthenticated','unavailable','deadline_exceeded']);
const CONNECTION_PROMPT='Availability check. Count the tokens in this sentence only.';
const PUBLIC_META_MODEL_ID=/^(muse|llama|meta-llama|sam)[A-Za-z0-9._:/-]{0,110}$/;
// This checks authentication/model availability, not prediction quality. Native
// count calls generate no forecast; each has its own existing 20-second bound.
export async function checkProviderConnections(runtime,get=fetch,log=console.log,{signal}={}){
 const configured={...runtime,...runtime.DESK_SCENARIO_LOCAL_PROVIDERS,DESK_SCENARIO_QUALITY_PROFILE:'interactive-high-v1'};
 await Promise.all(ANCHORS.map(async anchor=>{
  if(signal?.aborted)return;const requested=configured[anchor.modelKey]||anchor.model,base={event:'desk_provider_connection_check',anchor:anchor.id,model:CONNECTION_MODELS.has(requested)?requested:null};
  try{const counted=await countRequestTokens(anchor,configured,CONNECTION_PROMPT,get);log(JSON.stringify({...base,ok:true,inputTokens:counted.inputTokens}));}
  catch(error){
   const code=CONNECTION_CODES.has(error?.code)||/^token_count_http_[1-5]\d{2}$/.test(error?.code||'')?error.code:'connection_check_failed',httpStatus=Number.isInteger(error?.httpStatus)&&error.httpStatus>=100&&error.httpStatus<=599?error.httpStatus:null;
   log(JSON.stringify({...base,ok:false,code,...(httpStatus?{httpStatus}:{}),...(CONNECTION_PROVIDER_CODES.has(error?.providerCode)?{providerCode:error.providerCode}:{})}));
   if(anchor.id==='muse'&&httpStatus===404&&!signal?.aborted){
    // Official catalog: https://dev.meta.ai/docs/models . Never log its model
    // objects, unknown namespaces, owners or credentials. Retain at most64
    // distinct bounded public-family IDs, solely to diagnose model access.
    let status=null,available,spark,availableModelIds;
    try{const response=await get('https://api.meta.ai/v1/models',{method:'GET',redirect:'manual',headers:{Authorization:'Bearer '+configured[anchor.key]},signal:AbortSignal.timeout(20000)});status=response.status;if(response.ok){const catalog=await response.json();if(Array.isArray(catalog?.data)){available=catalog.data.some(model=>model?.id===requested);spark=catalog.data.some(model=>model?.id==='muse-spark-1.3');availableModelIds=[...new Set(catalog.data.map(model=>model?.id).filter(id=>typeof id==='string'&&PUBLIC_META_MODEL_ID.test(id)))].slice(0,64);}}}
    catch{}
    log(JSON.stringify({event:'desk_provider_model_availability',anchor:'muse',model:base.model,httpStatus:status,...(typeof available==='boolean'?{configuredModelAvailable:available,availableModelIds}:{})}));
    if(spark===true&&!signal?.aborted){
     try{await countRequestTokens(anchor,{...configured,[anchor.modelKey]:'muse-spark-1.3'},CONNECTION_PROMPT,get);log(JSON.stringify({event:'desk_muse_spark_probe',available:true}));}
     catch{log(JSON.stringify({event:'desk_muse_spark_probe',available:false}));}
    }else if(spark===false)log(JSON.stringify({event:'desk_muse_spark_probe',available:false}));
   }
  }
 }));
}
export function createComputeRPC({env=process.env,get=fetch}={}){
 const config=runnerConfig(env),url=config.url+'/compute';
 return async payload=>{
  let response;try{response=await get(url,{method:'POST',redirect:'manual',headers:{Authorization:'Bearer '+config.secret,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(60000)})}catch{throw Error('compute_rpc_transport_error');}
  if(!response.ok)throw Error('compute_rpc_http_'+response.status);
  let data;try{data=await response.json()}catch{throw Error('compute_rpc_invalid_response');}
  if(!data||typeof data!=='object'||data.error)throw Error('compute_rpc_invalid_response');return data;
 };
}
export function createMuseRelayGet({env=process.env,get=fetch}={}){
 const config=runnerConfig(env),routes=new Map([
  ['https://api.meta.ai/v1/models',{method:'GET',suffix:'models'}],
  ['https://api.meta.ai/v1/responses/input_tokens',{method:'POST',suffix:'input_tokens'}],
  ['https://api.meta.ai/v1/responses',{method:'POST',suffix:'responses'}],
 ]);
 return async(input,init={})=>{
  const href=typeof input==='string'?input:input instanceof URL?input.href:null,route=routes.get(href);
  if(!route)return get(input,init);
  if(String(init.method||'GET').toUpperCase()!==route.method)throw Error('muse_relay_method_not_allowed');
  const headers=new Headers(init.headers);headers.set('Authorization','Bearer '+config.secret);
  // The Site changes only egress/authentication. Keep the exact request body,
  // abort lifecycle and response stream; no assembly, retry or analysis here.
  return get(config.url+'/muse/'+route.suffix,{...init,method:route.method,headers,redirect:'manual'});
 };
}
export class RemoteD1{
 constructor(rpc){if(typeof rpc!=='function')throw Error('compute_rpc_required');this.rpc=rpc;}
 prepare(sql){
  if(typeof sql!=='string'||!sql.trim())throw Error('compute_sql_required');const rpc=this.rpc;
  const bound=bindings=>{
   const query=async operation=>{const data=await rpc({action:'db',operation,sql,bindings});if(!Object.hasOwn(data,'result'))throw Error('compute_rpc_invalid_response');return data.result;};
   return {bind:(...args)=>bound(args),run:()=>query('run'),all:()=>query('all'),first:async column=>{const row=await query('first');return column===undefined?row:row?.[column]??null;}};
  };return bound([]);
 }
}
function bootstrapRuntime(data,DB,rpc,secret){
 if(!data.providers||typeof data.providers!=='object'||!data.config||typeof data.config!=='object')throw Error('compute_bootstrap_invalid');
 const providers={};for(const anchor of ANCHORS){const key=data.providers[anchor.key];if(typeof key!=='string'||key.length<10||key.length>4000)throw Error('compute_bootstrap_incomplete');providers[anchor.key]=key;const model=data.providers[anchor.modelKey];if(model!==undefined){if(typeof model!=='string'||model.length>100)throw Error('compute_bootstrap_invalid');providers[anchor.modelKey]=model;}}
 const config=Object.fromEntries(Object.entries(data.config).filter(([key,value])=>CONFIG_KEYS.has(key)&&(typeof value==='string'||typeof value==='number'||typeof value==='boolean')).map(([key,value])=>[key,String(value)]));
 return {...config,DB,DESK_DAILY_SETUP_POLICY:async runId=>{const response=await rpc({action:'daily_setup',runId});if(!response.policy||typeof response.policy!=='object')throw Error('daily_setup_invalid');return response.policy;},DESK_SCENARIO_LOCAL_PROVIDERS:Object.freeze(providers),DESK_SCENARIO_RUNNER_SECRET:secret,DESK_SCENARIO_TOKEN_KEY:'remote-placeholder-present',DESK_SCENARIO_PROTECT_RECEIPT:async(value,runId,stage)=>{const response=await rpc({action:'protect_receipt',runId,stage,value});if(typeof response.receipt!=='string'||!response.receipt)throw Error('compute_receipt_invalid');return response.receipt;}};
}
function logFailure(log,error){const code=/^(?:compute_(?:rpc_(?:http_\d{3}|transport_error|invalid_response)|bootstrap_(?:invalid|incomplete)|receipt_invalid)|remote_step_(?:http_\d{3}|invalid_response))$/.test(error?.message||'')?error.message:'remote_step_failed';log('Remote compute unavailable: '+code+'. Existing execution claims are preserved.');}
// Never load prediction inputs, bankrolls, recipients, or any result body.
// A recent run's coarse stage counts diagnose waits without identifying it.
export async function traceRecentStage(DB,now,log){
 const row=await DB.prepare("SELECT id,created,active,length(packet) AS packet_bytes,json_extract(options,'$.timedOutAt') AS timeout FROM desk_public_runs WHERE created>=? ORDER BY created DESC LIMIT 1").bind(now-90*60000).first();
 if(!row?.id)return;
 const rows=(await DB.prepare("SELECT anchor,state,started,coalesce(json_extract(result,'$.progress.status'),'') AS outcome,CASE WHEN anchor='global-plan' THEN json_extract(result,'$.progress.message') ELSE NULL END AS planning_reason FROM desk_public_ballots WHERE run_id=? AND (anchor LIKE 'capture:%' OR anchor LIKE 'global-review:%' OR anchor='global-plan' OR anchor IN ('dot','grok','muse','claude','neon'))").bind(row.id).all()).results||[];
 const stats=key=>Object.fromEntries(['done','running'].map(state=>[state,rows.filter(r=>key(r.anchor)&&r.state===state).length]));
 const oldest=key=>rows.filter(r=>key(r.anchor)&&Number.isFinite(r.started)).reduce((m,r)=>Math.min(m,r.started),Infinity);
 const clock=at=>Number.isFinite(at)?Math.round(Math.max(0,at-row.created)/1000):null;
 const capture=k=>k.startsWith('capture:'),plan=k=>k==='global-plan',review=k=>k.startsWith('global-review:'),final=k=>ANCHORS.some(a=>a.id===k);
 const reason=String(rows.find(r=>plan(r.anchor))?.planning_reason||'');
 const planningIssue=!reason?null:/discovery pages were unavailable/.test(reason)?'incomplete_market_books':/compressed capture storage bound/i.test(reason)?'packed_stage_overflow':/storage bound|too big|too large|SQLITE_TOOBIG/i.test(reason)?'stage_storage_limit':/did not preserve|duplicated|did not reconcile|market was split/i.test(reason)?'board_integrity':/D1_|SQLITE|compute_rpc_http/.test(reason)?'persistence':/deadline|timed out/i.test(reason)?'planning_deadline':'other_planning_failure';
 log(JSON.stringify({event:'desk_run_stage_snapshot',ageSeconds:Math.round(Math.max(0,now-row.created)/1000),active:!!row.active,packetStored:Number(row.packet_bytes)>0,timedOut:!!row.timeout,capture:{...stats(capture),failed:rows.filter(r=>capture(r.anchor)&&r.state==='done'&&r.outcome!=='complete').length},plan:{...stats(plan),outcome:['error','complete'].includes(rows.find(r=>plan(r.anchor))?.outcome)?rows.find(r=>plan(r.anchor))?.outcome:null,issue:planningIssue},reviews:stats(review),finals:stats(final),accepted:rows.filter(r=>final(r.anchor)&&r.state==='done'&&r.outcome==='complete').length,firstCaptureSeconds:clock(oldest(capture)),firstProviderSeconds:clock(oldest(review))}));
}
export async function runRemoteBackground({env=process.env,get=fetch,sleep=sleepDefault,signal,log=console.log,maxSteps=Infinity,invoke=scenarioPublicRoute,services,now=Date.now,heartbeatMs=30000,googleTransport=createGoogleProviderGet}={}){
 const config=runnerConfig(env),rpc=createComputeRPC({env,get}),googleGet=googleTransport({get,log}),providerGet=createMuseRelayGet({env,get:googleGet}),DB=new RemoteD1(rpc);let steps=0,runtime,lastBootstrap=0,knownRun=null,housekeepingTask=null,connectionsChecked=false,initialTrace=false;
 const housekeeping=()=>{if(housekeepingTask)return housekeepingTask;housekeepingTask=rpc({action:'housekeeping'}).catch(error=>logFailure(log,error)).finally(()=>{housekeepingTask=null;});return housekeepingTask;};
 // This timer continues while native provider requests are awaiting completion.
 const timer=setInterval(()=>{void housekeeping();},heartbeatMs);timer.unref?.();
 try{
  if(signal?.aborted||maxSteps<=0)return {steps};await housekeeping();
  while(!signal?.aborted&&steps<maxSteps){
   let wait=15000;
   try{
    const active=await DB.prepare('SELECT id FROM desk_public_runs WHERE active=1 ORDER BY created LIMIT 1').first(),runId=active?.id||null;
    if(!runtime||now()-lastBootstrap>=15*60000||runId&&runId!==knownRun){runtime=bootstrapRuntime(await rpc({action:'bootstrap'}),DB,rpc,config.secret);lastBootstrap=now();}knownRun=runId;
    // Transient process state, never a visitor input or persisted secret. Do not
    // bind this signal to requests already sent: accepted work must settle.
    runtime.DESK_SCENARIO_CAN_CONTINUE=()=>!signal?.aborted;
    if(signal?.aborted)break;
    // Opt-in once per process, after bootstrap and only when the queue is idle.
    // If startup finds an active job, defer these non-generation checks.
    if(!runId&&!connectionsChecked&&env.DESK_SCENARIO_CHECK_CONNECTIONS==='1'){connectionsChecked=true;await checkProviderConnections(runtime,providerGet,log,{signal});if(signal?.aborted)break;}
    if(!initialTrace&&env.DESK_SCENARIO_CHECK_CONNECTIONS==='1'){initialTrace=true;try{await traceRecentStage(DB,now(),log);}catch{log(JSON.stringify({event:'desk_run_stage_snapshot_unavailable'}));}}
    const request=new Request(config.url,{method:'POST',headers:{Authorization:'Bearer '+config.secret,'Content-Type':'application/json'},body:JSON.stringify({action:'tick'})});
    const response=await invoke(request,runtime,providerGet,now(),services);if(!response?.ok)throw Error('remote_step_http_'+(response?.status||503));
    const data=await response.json();if(data.ok!==true)throw Error('remote_step_invalid_response');
    if(data.work)wait=25;await housekeeping();
   }catch(error){logFailure(log,error);wait=30000;}
   steps++;if(!signal?.aborted&&steps<maxSteps)await sleep(wait);
  }
 }finally{clearInterval(timer);if(housekeepingTask)await housekeepingTask;await googleGet.close();}
 return {steps};
}

