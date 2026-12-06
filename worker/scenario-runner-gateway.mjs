import {ANCHORS} from '../lib/desk-scenario.mjs';
import {runnerAuthorized} from './scenario-notifications.mjs';
import {protectCredential} from './scenario-production.mjs';

const PATH='/api/desk-scenario/runner/compute',MAX_JSON=8*1024*1024;
const TABLES=new Set(['desk_public_runs','desk_public_ballots','desk_scenario_runner']);
const FUNCTIONS=new Set(['length','coalesce','ifnull','json_extract','json_set','json_valid','count','max','min','substr','instr','lower','upper','abs','round','typeof']);
const PARENS=new Set(['in','values','exists','conflict','where','and','or','not','on','when','having']);
const CONFIG=['PUBLIC_ENABLED','MODEL_REVIEW_MODE','INFERENCE_ENABLED','PILOT_MODE','COMPUTE_MODE','TESTING_UNCAPPED','UNLIMITED_UNTIL','DAILY_LIMIT','QUALITY_PROFILE'].map(k=>'DESK_SCENARIO_'+k);
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const exact=(value,keys)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>keys.includes(k));

// The remote process receives no general database capability. This deliberately
// small SQL dialect covers the existing simulator's atomic claims and storage.
export function validComputeSQL(sql){
 if(typeof sql!=='string'||sql.length<1||sql.length>32768)return false;
 const tokens=[];let i=0;
 while(i<sql.length){const c=sql[i];if(/\s/.test(c)){i++;continue}if(c==="'"){i++;let closed=false;while(i<sql.length){if(sql[i++]!=="'")continue;if(sql[i]==="'"){i++;continue}closed=true;break}if(!closed)return false;tokens.push('$literal');continue}
  if(c==='.'&&/^[a-z_]/.test(tokens.at(-1)||'')&&/^\.[A-Za-z_][A-Za-z_0-9]*/.test(sql.slice(i))){tokens.push('.');i++;continue}
  if(c===';'||c==='"'||c==='`'||c==='['||c==='.'||c==='\0'||sql.slice(i,i+2)==='--'||sql.slice(i,i+2)==='/*')return false;
  const word=/^[A-Za-z_][A-Za-z_0-9]*/.exec(sql.slice(i));if(word){tokens.push(word[0].toLowerCase());i+=word[0].length;continue}
  const number=/^\d+(?:\.\d+)?/.exec(sql.slice(i));if(number){tokens.push('$number');i+=number[0].length;continue}
  if(!'(),?=<>!+-*/%|'.includes(c))return false;tokens.push(c);i++;
 }
 if(!['select','insert','update'].includes(tokens[0]))return false;
 if(tokens[0]==='insert'&&tokens[tokens.indexOf('into')+1]==='desk_public_runs')return false;
 if(tokens.some(t=>['with','pragma','attach','detach','create','drop','alter','delete','replace','vacuum','reindex','analyze','explain','begin','commit','rollback','trigger','sqlite_master','sqlite_schema','dbstat','dbpage'].includes(t)))return false;
 let depth=0,tables=0;const fromDepth=new Set();
 for(let n=0;n<tokens.length;n++){const t=tokens[n];
  if(['from','join','into','update'].includes(t)&&!(t==='update'&&tokens[n-1]==='do')){if(!TABLES.has(tokens[n+1])||tokens[n+2]==='.')return false;tables++;if(t==='from')fromDepth.add(depth)}
  if(['where','group','having','order','limit','union','intersect','except','returning'].includes(t))fromDepth.delete(depth);
  if(t===','&&fromDepth.has(depth))return false;
  if(tokens[n+1]==='('&&/^[a-z_]/.test(t)&&!TABLES.has(t)&&!FUNCTIONS.has(t)&&!PARENS.has(t))return false;
  if(t==='(')depth++;if(t===')'){fromDepth.delete(depth);if(--depth<0)return false}
 }
 return tables>0&&depth===0;
}
async function boundedBody(request){
 if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')throw Error('invalid_request');
 const reader=request.body?.getReader();if(!reader)throw Error('invalid_request');const chunks=[];let length=0;
 while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>MAX_JSON){await reader.cancel();throw Error('request_too_large')}chunks.push(value)}
 const bytes=new Uint8Array(length);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength}return JSON.parse(new TextDecoder().decode(bytes));
}
function allowedProviders(value){const result={};for(const anchor of ANCHORS)for(const key of [anchor.key,anchor.modelKey])if(typeof value?.[key]==='string'&&value[key].length>0&&value[key].length<=4000)result[key]=value[key];return result}
function publicConfig(env){return Object.fromEntries(CONFIG.filter(k=>typeof env[k]==='string'&&env[k].length<=200).map(k=>[k,env[k]]))}

export function computeGatewayRoute(request,env,{getProviders,housekeeping}={},now=Date.now()){
 if(new URL(request.url).pathname!==PATH)return;
 return (async()=>{
  if(request.method!=='POST')return json({error:'Method not allowed'},405);
  if(!await runnerAuthorized(request,env))return json({error:'Not authorized'},403);
  let body;try{body=await boundedBody(request)}catch(error){return json({error:error.message==='request_too_large'?'Request too large':'Invalid compute request'},error.message==='request_too_large'?413:400)}
  if(body?.action==='bootstrap'&&exact(body,['action'])){
   const providers=allowedProviders(await getProviders?.());if(!ANCHORS.every(a=>providers[a.key]))return json({error:'Provider configuration unavailable'},503);
   return json({providers,config:publicConfig(env)});
  }
  if(body?.action==='db'&&exact(body,['action','operation','sql','bindings'])){
   if(!['run','first','all'].includes(body.operation)||!validComputeSQL(body.sql)||!Array.isArray(body.bindings)||body.bindings.length>100||body.bindings.some(v=>v!==null&&typeof v!=='string'&&(typeof v!=='number'||!Number.isFinite(v))))return json({error:'Invalid database operation'},400);
   const result=await env.DB.prepare(body.sql).bind(...body.bindings)[body.operation]();return json({result});
  }
  if(body?.action==='protect_receipt'&&exact(body,['action','runId','stage','value'])){
   if(!UUID.test(body.runId||'')||typeof body.stage!=='string'||body.stage.length<1||body.stage.length>240||/[\x00-\x1f]/.test(body.stage)||typeof body.value!=='string'||!body.value.length)return json({error:'Invalid receipt operation'},400);
   const claimed=await env.DB.prepare("SELECT anchor FROM desk_public_ballots WHERE run_id=? AND anchor=? AND state='running'").bind(body.runId,body.stage).first();if(!claimed)return json({error:'Receipt stage is not claimed'},409);
   return json({receipt:await protectCredential(body.value,env.DESK_SCENARIO_TOKEN_KEY,`receipt:${body.runId}:${body.stage}`)});
  }
  if(body?.action==='housekeeping'&&exact(body,['action']))return json({result:await housekeeping?.(now)??null});
  return json({error:'Invalid compute action'},400);
 })().catch(()=>json({error:'Compute storage temporarily unavailable'},503));
}
