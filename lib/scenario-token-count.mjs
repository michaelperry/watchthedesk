import {providerRequestSpec} from './scenario-quality.mjs';

const COUNT_PROVIDERS=new Set(['dot','grok','muse','claude','neon']);
const COUNT_PROVIDER_CODES=new Set(['invalid_request_error','invalid_argument','context_length_exceeded','unsupported_parameter','unsupported_value','invalid_value','model_not_found','model_not_supported','rate_limit_error','rate_limit_exceeded','insufficient_quota','authentication_error','permission_error','permission_denied','invalid_api_key','overloaded_error','server_error','internal_error','resource_exhausted','not_found','bad_request','unauthenticated','unavailable','deadline_exceeded']);
const COUNT_FAILURE_CODES=new Set(['token_count_missing_connection','token_count_invalid_response','token_count_response_too_large']);
// Only fixed codes are retained. Provider messages and request bodies can contain
// the board, recipient data or credentials, and must never reach logs/errors.
async function countProviderCode(response){
 const reader=response.body?.getReader?.();if(!reader)return null;
 const decoder=new TextDecoder();let body='',size=0;
 try{
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();return null;}body+=decoder.decode(value,{stream:true});}
  const parsed=JSON.parse(body+decoder.decode()),detail=parsed?.error&&typeof parsed.error==='object'?parsed.error:parsed;
  return [detail?.code,detail?.type,detail?.status,parsed?.code].filter(v=>typeof v==='string').map(v=>v.toLowerCase()).find(v=>COUNT_PROVIDER_CODES.has(v))||null;
 }catch{return null;}
}
function safeCountFailure(error,anchor,response,providerCode){
 const status=response?.status;
 const code=response&&!response.ok?'token_count_http_'+status:error?.name==='TimeoutError'||error?.name==='AbortError'?'token_count_timeout':COUNT_FAILURE_CODES.has(error?.message)?error.message:'token_count_transport_error';
 const diagnostic={event:'desk_provider_token_count_failed',provider:COUNT_PROVIDERS.has(anchor?.id)?anchor.id:'unknown',code,...(Number.isInteger(status)&&status>=100&&status<=599?{httpStatus:status}:{}),...(providerCode?{providerCode}:{})};
 console.warn(JSON.stringify(diagnostic));
 const failure=Error(code);Object.assign(failure,{code,provider:diagnostic.provider,...(diagnostic.httpStatus?{httpStatus:diagnostic.httpStatus}:{}),...(providerCode?{providerCode}:{})});return failure;
}

// A Meta registry edge can intermittently reject a valid model at the count
// endpoint. A fresh exact catalog match permits one identical read-only count,
// never an inference retry or a substitute model. Missing/oversized catalogs
// preserve the original access failure.
function countBudgetMs(cap,deadlineAt){const remaining=Number.isFinite(deadlineAt)?Math.floor(deadlineAt-Date.now()):cap;if(remaining<=0){const error=Error('token_count_timeout');error.name='TimeoutError';throw error;}return Math.min(cap,remaining);}
async function museCatalogContains(model,key,get,deadlineAt){
 let signal,response,reader;try{signal=AbortSignal.timeout(countBudgetMs(20000,deadlineAt));}catch{return false;}
 const wait=promise=>new Promise((resolve,reject)=>{if(signal.aborted){reject(signal.reason);return;}const stop=()=>reject(signal.reason);signal.addEventListener('abort',stop,{once:true});Promise.resolve(promise).then(resolve,reject).finally(()=>signal.removeEventListener('abort',stop));});
 try{
  response=await wait(get('https://api.meta.ai/v1/models',{method:'GET',headers:{Authorization:'Bearer '+key,Accept:'application/json'},redirect:'manual',signal}));if(!response.ok||!response.body?.getReader)return false;
  reader=response.body.getReader();const decoder=new TextDecoder();let text='',bytes=0;
  while(true){const chunk=await wait(reader.read());if(chunk.done)break;bytes+=chunk.value.byteLength;if(bytes>256*1024)return false;text+=decoder.decode(chunk.value,{stream:true});}
  const value=JSON.parse(text+decoder.decode());return Array.isArray(value?.data)&&value.data.some(entry=>entry?.id===model);
 }catch{return false;}finally{if(reader)void reader.cancel().catch(()=>{});else if(response?.body)void response.body.cancel().catch(()=>{});}
}

// Official endpoint references, checked 2026-12-05:
// developers.openai.com/api/docs/guides/token-counting
// dev.meta.ai/docs/prompt-caching#token-counting
// platform.claude.com/docs/en/build-with-claude/token-counting
// aistudio.google.com/api-reference/tokens/count-tokens
// docs.grok.com/developers/rest-api-reference/inference/other#tokenize-text
export function tokenCountRequestSpec(anchor,env,prompt,limits={}){
 const generation=providerRequestSpec(anchor,env,prompt,limits),b=generation.body,model=generation.qualityPolicy.model;
 let endpoint,body,field='input_tokens',scope='rendered-input',isEstimate=false,safetyMarginTokens=0;
 if(anchor.id==='dot'||anchor.id==='muse'){
  endpoint=anchor.id==='dot'?'https://api.openai.com/v1/responses/input_tokens':'https://api.meta.ai/v1/responses/input_tokens';
  body={model,input:b.input,reasoning:b.reasoning,tools:b.tools,...(b.text?{text:b.text}:{})};
 }else if(anchor.id==='claude'){
  endpoint='https://api.anthropic.com/v1/messages/count_tokens';body={model,messages:b.messages,thinking:b.thinking,output_config:b.output_config};isEstimate=true;
 }else if(anchor.id==='neon'){
  endpoint='https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':countTokens';body=b.generationConfig.responseJsonSchema?{generateContentRequest:{model:'models/'+model,...b}}:{contents:b.contents};field='totalTokens';scope=b.generationConfig.responseJsonSchema?'rendered-input':'contents';
 }else{
  endpoint='https://api.x.ai/v1/tokenize-text';body={model,text:prompt+(b.text?'\nOUTPUT_FORMAT_SCHEMA:\n'+JSON.stringify(b.text):'')};field='token_ids';scope=b.text?'text-plus-format-proxy':'text-only';isEstimate=true;safetyMarginTokens=4096;
 }
 return {endpoint,body,field,model,scope,isEstimate,safetyMarginTokens,qualityPolicy:generation.qualityPolicy};
}

// A tokenizer response can contain hundreds of thousands of large token objects.
// Count its top-level array elements without materializing them in Worker memory.
export async function countTokenArray(response){
 const reader=response.body?.getReader();if(!reader)throw Error('token_count_invalid_response');
 const decoder=new TextDecoder(),stack=[];let prefix='',found=false,closed=false,inString=false,escaped=false,expectElement=true,count=0,size=0;
 function consume(text){
  if(!found){prefix+=text;const match=/"token_ids"\s*:\s*\[/.exec(prefix);if(!match){if(prefix.length>8192)throw Error('token_count_invalid_response');return;}text=prefix.slice(match.index+match[0].length);prefix='';found=true;}
  for(const c of text){
   if(closed)continue;
   if(inString){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')inString=false;continue;}
   if(stack.length){if(c==='"')inString=true;else if(c==='{'||c==='[')stack.push(c);else if(c==='}'||c===']'){const open=stack.pop();if(c==='}'&&open!=='{'||c===']'&&open!=='[')throw Error('token_count_invalid_response');}continue;}
   if(/\s/.test(c))continue;
   if(c===']'){if(expectElement&&count>0)throw Error('token_count_invalid_response');closed=true;continue;}
   if(c===','&&!expectElement){expectElement=true;continue;}
   if(c==='{'&&expectElement){count++;expectElement=false;stack.push(c);continue;}
   throw Error('token_count_invalid_response');
  }
 }
 try{
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>128*1024*1024)throw Error('token_count_response_too_large');consume(decoder.decode(value,{stream:true}));}
  consume(decoder.decode());if(!found||!closed||inString||stack.length)throw Error('token_count_invalid_response');return count;
 }catch(error){await reader.cancel().catch(()=>{});throw error;}
}
export async function countRequestTokens(anchor,env,prompt,get=fetch,limits={}){
 const spec=tokenCountRequestSpec(anchor,env,prompt,limits),key=env[anchor.key];let response,providerCode,originalAccessFailure=null,countAttempts=1;
 try{
  if(!key)throw Error('token_count_missing_connection');
  const auth=anchor.id==='claude'?{'x-api-key':key,'anthropic-version':'2023-06-01'}:anchor.id==='neon'?{'x-goog-api-key':key}:{Authorization:'Bearer '+key};
  const wire=JSON.stringify(spec.body),providerDeadlineMs=anchor.id==='grok'&&new TextEncoder().encode(wire).byteLength>1024*1024?45000:20000,send=()=>get(spec.endpoint,{method:'POST',headers:{...auth,'Content-Type':'application/json'},body:wire,redirect:'manual',signal:AbortSignal.timeout(countBudgetMs(providerDeadlineMs,limits.deadlineAt))});
  response=await send();
  if(!response.ok){
   providerCode=await countProviderCode(response);
   if(anchor.id==='muse'&&response.status===404&&providerCode==='model_not_found'&&await museCatalogContains(spec.model,key,get,limits.deadlineAt)){
    originalAccessFailure={response,providerCode};countAttempts=2;response=await send();providerCode=undefined;if(!response.ok)providerCode=await countProviderCode(response);
   }
   if(!response.ok)throw Error('token_count_http_'+response.status);
  }
  let inputTokens;try{inputTokens=spec.field==='token_ids'?await countTokenArray(response):(await response.json())[spec.field];}catch(error){if(error?.name==='TimeoutError'||error?.name==='AbortError'||error?.message==='token_count_response_too_large')throw error;throw Error('token_count_invalid_response');}
  if(!Number.isSafeInteger(inputTokens)||inputTokens<0)throw Error('token_count_invalid_response');
  return {inputTokens,providerNative:true,isEstimate:spec.isEstimate,scope:spec.scope,method:spec.endpoint,model:spec.model,safetyMarginTokens:spec.safetyMarginTokens,...(countAttempts===2?{countAttempts}: {})};
 }catch(error){if(originalAccessFailure){response=originalAccessFailure.response;providerCode=originalAccessFailure.providerCode;}const failure=safeCountFailure(error,anchor,response,providerCode);if(countAttempts===2)failure.countAttempts=2;throw failure;}
}
