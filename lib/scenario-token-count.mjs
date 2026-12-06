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
 const spec=tokenCountRequestSpec(anchor,env,prompt,limits),key=env[anchor.key];let response,providerCode;
 try{
  if(!key)throw Error('token_count_missing_connection');
  const auth=anchor.id==='claude'?{'x-api-key':key,'anthropic-version':'2023-06-01'}:anchor.id==='neon'?{'x-goog-api-key':key}:{Authorization:'Bearer '+key};
  response=await get(spec.endpoint,{method:'POST',headers:{...auth,'Content-Type':'application/json'},body:JSON.stringify(spec.body),redirect:'manual',signal:AbortSignal.timeout(20000)});
  if(!response.ok){providerCode=await countProviderCode(response);throw Error('token_count_http_'+response.status);}
  let inputTokens;try{inputTokens=spec.field==='token_ids'?await countTokenArray(response):(await response.json())[spec.field];}catch(error){if(error?.name==='TimeoutError'||error?.name==='AbortError'||error?.message==='token_count_response_too_large')throw error;throw Error('token_count_invalid_response');}
  if(!Number.isSafeInteger(inputTokens)||inputTokens<0)throw Error('token_count_invalid_response');
  return {inputTokens,providerNative:true,isEstimate:spec.isEstimate,scope:spec.scope,method:spec.endpoint,model:spec.model,safetyMarginTokens:spec.safetyMarginTokens};
 }catch(error){throw safeCountFailure(error,anchor,response,providerCode);}
}
