// The Node worker owns expensive computation and provider I/O. The Site owns
// durable claims, encrypted receipts, visitor identity and report delivery.
import {scenarioPublicRoute} from '../worker/scenario-public.mjs';
import {ANCHORS} from '../lib/desk-scenario.mjs';
import {runnerConfig} from './desk-scenario-background.mjs';

const CONFIG_KEYS=new Set(['PUBLIC_ENABLED','MODEL_REVIEW_MODE','INFERENCE_ENABLED','PILOT_MODE','COMPUTE_MODE','TESTING_UNCAPPED','UNLIMITED_UNTIL','DAILY_LIMIT','QUALITY_PROFILE'].map(k=>'DESK_SCENARIO_'+k));
const sleepDefault=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function createComputeRPC({env=process.env,get=fetch}={}){
 const config=runnerConfig(env),url=config.url+'/compute';
 return async payload=>{
  let response;try{response=await get(url,{method:'POST',redirect:'manual',headers:{Authorization:'Bearer '+config.secret,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(60000)})}catch{throw Error('compute_rpc_transport_error');}
  if(!response.ok)throw Error('compute_rpc_http_'+response.status);
  let data;try{data=await response.json()}catch{throw Error('compute_rpc_invalid_response');}
  if(!data||typeof data!=='object'||data.error)throw Error('compute_rpc_invalid_response');return data;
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
 return {...config,DB,DESK_SCENARIO_LOCAL_PROVIDERS:Object.freeze(providers),DESK_SCENARIO_RUNNER_SECRET:secret,DESK_SCENARIO_TOKEN_KEY:'remote-placeholder-present',DESK_SCENARIO_PROTECT_RECEIPT:async(value,runId,stage)=>{const response=await rpc({action:'protect_receipt',runId,stage,value});if(typeof response.receipt!=='string'||!response.receipt)throw Error('compute_receipt_invalid');return response.receipt;}};
}
function logFailure(log,error){const code=/^(?:compute_(?:rpc_(?:http_\d{3}|transport_error|invalid_response)|bootstrap_(?:invalid|incomplete)|receipt_invalid)|remote_step_(?:http_\d{3}|invalid_response))$/.test(error?.message||'')?error.message:'remote_step_failed';log('Remote compute unavailable: '+code+'. Existing execution claims are preserved.');}
export async function runRemoteBackground({env=process.env,get=fetch,sleep=sleepDefault,signal,log=console.log,maxSteps=Infinity,invoke=scenarioPublicRoute,services,now=Date.now,heartbeatMs=30000}={}){
 const config=runnerConfig(env),rpc=createComputeRPC({env,get}),DB=new RemoteD1(rpc);let steps=0,runtime,lastBootstrap=0,knownRun=null,housekeepingTask=null;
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
    if(signal?.aborted)break;
    const request=new Request(config.url,{method:'POST',headers:{Authorization:'Bearer '+config.secret,'Content-Type':'application/json'},body:JSON.stringify({action:'tick'})});
    const response=await invoke(request,runtime,get,now(),services);if(!response?.ok)throw Error('remote_step_http_'+(response?.status||503));
    const data=await response.json();if(data.ok!==true)throw Error('remote_step_invalid_response');
    if(data.work)wait=25;await housekeeping();
   }catch(error){logFailure(log,error);wait=30000;}
   steps++;if(!signal?.aborted&&steps<maxSteps)await sleep(wait);
  }
 }finally{clearInterval(timer);if(housekeepingTask)await housekeepingTask;}
 return {steps};
}
