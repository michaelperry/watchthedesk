import {providerRequestSpec} from './scenario-quality.mjs';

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
 const spec=tokenCountRequestSpec(anchor,env,prompt,limits),key=env[anchor.key];if(!key)throw Error('token_count_missing_connection');
 const auth=anchor.id==='claude'?{'x-api-key':key,'anthropic-version':'2023-06-01'}:anchor.id==='neon'?{'x-goog-api-key':key}:{Authorization:'Bearer '+key};
 const response=await get(spec.endpoint,{method:'POST',headers:{...auth,'Content-Type':'application/json'},body:JSON.stringify(spec.body),redirect:'manual',signal:AbortSignal.timeout(20000)});
 if(!response.ok){const error=Error('token_count_http_'+response.status);error.httpStatus=response.status;error.code='token_count_http_'+response.status;error.provider=anchor.id;throw error;}
 const inputTokens=spec.field==='token_ids'?await countTokenArray(response):(await response.json())[spec.field];
 if(!Number.isSafeInteger(inputTokens)||inputTokens<0)throw Error('token_count_invalid_response');
 return {inputTokens,providerNative:true,isEstimate:spec.isEstimate,scope:spec.scope,method:spec.endpoint,model:spec.model,safetyMarginTokens:spec.safetyMarginTokens};
}
