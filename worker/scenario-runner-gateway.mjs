import {ANCHORS} from '../lib/desk-scenario.mjs';
import {runnerAuthorized} from './scenario-notifications.mjs';
import {protectCredential,unprotectCredential} from './scenario-production.mjs';
import {inflateRawSync} from 'node:zlib';

const PATH='/api/desk-scenario/runner/compute',MAX_JSON=8*1024*1024;
const TABLES=new Set(['desk_public_runs','desk_public_ballots','desk_scenario_runner']);
const FUNCTIONS=new Set(['length','coalesce','ifnull','json_extract','json_set','json_valid','count','max','min','substr','instr','lower','upper','abs','round','typeof']);
const PARENS=new Set(['in','values','exists','conflict','where','and','or','not','on','when','having']);
const CONFIG=['PUBLIC_ENABLED','DAILY_ENABLED','MODEL_REVIEW_MODE','INFERENCE_ENABLED','PILOT_MODE','COMPUTE_MODE','TESTING_UNCAPPED','UNLIMITED_UNTIL','DAILY_LIMIT','QUALITY_PROFILE'].map(k=>'DESK_SCENARIO_'+k).concat('DESK_DAILY_MODE');
const RECEIPT_STAGE=/^global-review:(dot|grok|muse|claude|neon):(0|[1-9]|1[01])$/;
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

// Private diagnostics expose only ballot structure from an already rejected
// immutable receipt. Never return provider prose, thinking, signatures or keys.
function profileError(code){return Object.assign(Error(code),{code})}
function boundedReceiptJSON(value){
 if(typeof value!=='string'||Buffer.byteLength(value)>MAX_JSON)throw profileError('receipt_profile_too_large');
 const envelope=JSON.parse(value);if(envelope?.encoding!=='deflate-base64-v1')return envelope;
 if(typeof envelope.payload!=='string'||envelope.payload.length>Math.ceil(MAX_JSON*4/3)||!/^[A-Za-z0-9+/]*={0,2}$/.test(envelope.payload))throw profileError('receipt_profile_invalid');
 let output;try{output=inflateRawSync(Buffer.from(envelope.payload,'base64'),{maxOutputLength:MAX_JSON})}catch(error){if(error.code==='ERR_BUFFER_TOO_LARGE')throw profileError('receipt_profile_too_large');throw error}
 return JSON.parse(output.toString());
}
const safeId=value=>typeof value==='string'&&/^[A-Za-z0-9._:/+-]{1,200}$/.test(value)?value:null;
const safeLabel=(value,max)=>typeof value==='string'&&value.length<=max&&!/[\x00-\x1f]/.test(value)?value:null;
function sourceProfile(value){
 if(Number.isSafeInteger(value))return value;
 if(typeof value!=='string'||value.length>2048||/[\x00-\x1f]/.test(value))return '[invalid source]';
 if(/^-?\d{1,16}$/.test(value))return value;
 try{const u=new URL(value);if(u.protocol==='https:'&&!u.username&&!u.password&&![...u.searchParams.keys()].some(k=>/key|token|secret|auth|credential/i.test(k)))return value}catch{}
 return '[invalid source string]';
}
function choiceProfile(value,play=false){
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 return {option:safeId(value.option),question:safeLabel(value.question,1000),outcome:safeLabel(value.outcome,300),probability:typeof value.probability==='number'&&Number.isFinite(value.probability)?value.probability:null,...(play?{stake:typeof value.stake==='number'&&Number.isFinite(value.stake)?value.stake:null}:{}),reasonPresent:typeof value.reason==='string'&&!!value.reason.trim(),riskPresent:typeof value.risk==='string'&&!!value.risk.trim(),sources:Array.isArray(value.sources)?value.sources.slice(0,16).map(sourceProfile):null};
}
// Native enums and numeric counters only. A rejected, token-limited response
// may not contain complete ballot JSON; diagnosing it must never expose text.
// https://aistudio.google.com/api-reference/generate-content#Resource:Candidate
const FINISH_REASONS=new Set(['FINISH_REASON_UNSPECIFIED','STOP','MAX_TOKENS','SAFETY','RECITATION','LANGUAGE','OTHER','BLOCKLIST','PROHIBITED_CONTENT','SPII','MALFORMED_FUNCTION_CALL','IMAGE_SAFETY','IMAGE_PROHIBITED_CONTENT','IMAGE_OTHER','NO_IMAGE','IMAGE_RECITATION','UNEXPECTED_TOOL_CALL','TOO_MANY_TOOL_CALLS','MISSING_THOUGHT_SIGNATURE','MALFORMED_RESPONSE','ESCALATION','PUP_LIMITED_DISABLED','CONTINUATION','end_turn','max_tokens','stop_sequence','tool_use','pause_turn','refusal','max_output_tokens','content_filter']);
const PROMPT_BLOCK_REASONS=new Set(['BLOCK_REASON_UNSPECIFIED','SAFETY','OTHER','BLOCKLIST','PROHIBITED_CONTENT','IMAGE_SAFETY']);
const USAGE_FIELDS=['promptTokenCount','candidatesTokenCount','totalTokenCount','thoughtsTokenCount','cachedContentTokenCount','toolUsePromptTokenCount','input_tokens','output_tokens','total_tokens','cache_read_input_tokens','cache_creation_input_tokens','reasoning_tokens'];
function receiptDiagnostics(payload,anchor){
 const raw=payload.rawResponse,finish=anchor==='neon'?raw.candidates?.[0]?.finishReason:anchor==='claude'?raw.stop_reason:raw.incomplete_details?.reason,block=anchor==='neon'?raw.promptFeedback?.blockReason:null,reported=payload.receipt?.usage??(anchor==='neon'?raw.usageMetadata:raw.usage),usage={};
 for(const field of USAGE_FIELDS)if(Number.isSafeInteger(reported?.[field])&&reported[field]>=0)usage[field]=reported[field];
 return {finishReason:FINISH_REASONS.has(finish)?finish:null,promptBlockReason:PROMPT_BLOCK_REASONS.has(block)?block:null,usage:Object.keys(usage).length?usage:null,ballotJSONValid:false};
}
function receiptProfile(payload,anchor){
 const raw=payload?.rawResponse;if(!raw||typeof raw!=='object')throw profileError('receipt_profile_invalid');
 const diagnostics=receiptDiagnostics(payload,anchor);
 const fragments=anchor==='claude'?(raw.content||[]).filter(c=>c?.type==='text').map(c=>c.text):anchor==='neon'?(raw.candidates?.[0]?.content?.parts||[]).filter(p=>!p?.thought).map(p=>p.text):(raw.output||[]).filter(c=>c?.type==='message').flatMap(c=>c.content||[]).filter(c=>c?.type==='output_text').map(c=>c.text);
 const text=fragments.filter(v=>typeof v==='string').join('');if(Buffer.byteLength(text)>MAX_JSON)throw profileError('receipt_profile_too_large');
 let ballot;try{ballot=JSON.parse(text.trim().replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,''));}catch{
  const incomplete=diagnostics.finishReason&&!['STOP','end_turn','FINISH_REASON_UNSPECIFIED'].includes(diagnostics.finishReason)||diagnostics.promptBlockReason&&diagnostics.promptBlockReason!=='BLOCK_REASON_UNSPECIFIED';
  if(incomplete)return {profile:null,diagnostics};throw profileError('receipt_profile_invalid');
 }
 if(!ballot||typeof ballot!=='object'||Array.isArray(ballot))throw profileError('receipt_profile_invalid');
 diagnostics.ballotJSONValid=true;
 return {profile:{model:safeId(anchor==='neon'?raw.modelVersion:raw.model),responseId:safeId(anchor==='neon'?raw.responseId:raw.id),decision:['allocate','pass'].includes(ballot.decision)?ballot.decision:null,bestPick:choiceProfile(ballot.bestPick),plays:Array.isArray(ballot.plays)?ballot.plays.slice(0,3).map(value=>choiceProfile(value,true)):null},diagnostics};
}

export function computeGatewayRoute(request,env,{getProviders,housekeeping,dailySetup}={},now=Date.now()){
 if(new URL(request.url).pathname!==PATH)return;
 return (async()=>{
  if(request.method!=='POST')return json({error:'Method not allowed'},405);
  if(!await runnerAuthorized(request,env))return json({error:'Not authorized'},403);
  let body;try{body=await boundedBody(request)}catch(error){return json({error:error.message==='request_too_large'?'Request too large':'Invalid compute request'},error.message==='request_too_large'?413:400)}
  if(body?.action==='bootstrap'&&exact(body,['action'])){
   const providers=allowedProviders(await getProviders?.());if(!ANCHORS.every(a=>providers[a.key]))return json({error:'Provider configuration unavailable'},503);
   return json({providers,config:publicConfig(env)});
  }
  if(body?.action==='daily_setup'&&exact(body,['action','runId'])&&typeof body.runId==='string'&&UUID.test(body.runId)&&dailySetup){
   const policy=await dailySetup(body.runId);return json({policy});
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
  if(body?.action==='receipt_profile'&&exact(body,['action','runId','stage'])){
   const stage=typeof body.stage==='string'?RECEIPT_STAGE.exec(body.stage):null;
   if(typeof body.runId!=='string'||!UUID.test(body.runId)||!stage)return json({error:'Invalid receipt profile request'},400);
   const row=await env.DB.prepare('SELECT state,result,receipt FROM desk_public_ballots WHERE run_id=? AND anchor=?').bind(body.runId,body.stage).first();
   if(row?.state!=='done'||typeof row.receipt!=='string'||!row.receipt.length)return json({error:'A completed rejected receipt is required'},409);
   try{
    if(boundedReceiptJSON(row.result)?.status!=='rejected')return json({error:'A completed rejected receipt is required'},409);
    if(row.receipt.length>Math.ceil((MAX_JSON+28)*4/3))throw profileError('receipt_profile_too_large');
    const plaintext=await unprotectCredential(row.receipt,env.DESK_SCENARIO_TOKEN_KEY,`receipt:${body.runId}:${body.stage}`),payload=boundedReceiptJSON(plaintext);
    return json(receiptProfile(payload,stage[1]));
   }catch(error){return json({error:error.code==='receipt_profile_too_large'?'Receipt profile exceeds the bounded diagnostic size':'Receipt profile is unavailable'},error.code==='receipt_profile_too_large'?413:422)}
  }
  if(body?.action==='housekeeping'&&exact(body,['action']))return json({result:await housekeeping?.(now)??null});
  return json({error:'Invalid compute action'},400);
 })().catch(()=>json({error:'Compute storage temporarily unavailable'},503));
}
