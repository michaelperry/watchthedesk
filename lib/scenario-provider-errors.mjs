const PARAMETERS=new Set(['model','input','messages','store','tools','temperature','top_p','response_format','max_output_tokens','max_tokens','max_completion_tokens','reasoning','reasoning.effort','reasoning.mode','reasoning_effort','thinking','thinking.type','thinking.budget_tokens','text','text.format','text.format.schema','text.format.strict','output_config','output_config.effort','output_config.format','output_config.format.schema','generationConfig.maxOutputTokens','generationConfig.thinkingConfig.thinkingLevel','generationConfig.responseJsonSchema']);
const CODES=new Set(['invalid_request_error','invalid_argument','context_length_exceeded','unsupported_parameter','unsupported_value','invalid_value','model_not_found','model_not_supported','rate_limit_exceeded','insufficient_quota','authentication_error','permission_error','invalid_api_key','overloaded_error','server_error','internal_error','resource_exhausted','not_found','bad_request']);
const PROVIDERS={dot:'OpenAI',grok:'xAI',muse:'Meta',claude:'Anthropic',neon:'Google'};
const MODELS=new Set(['gpt-6.2-astra','grok-4.7','muse-wonder-1.0','claude-fable-5-2','gemini-4-neon','gemini-4-carbon']);
export function safeProviderTransportFailure(error,anchor,model,{readingResponse=false}={}){
 const code=['TimeoutError','AbortError'].includes(error?.name)?'provider_timeout':readingResponse?error?.name==='SyntaxError'?'provider_response_invalid':'provider_response_read_error':'provider_transport_error';
 const diagnostic={event:'desk_provider_transport_failed',provider:PROVIDERS[anchor?.id]||'unknown',model:MODELS.has(model)?model:null,code};
 console.warn(JSON.stringify(diagnostic));return diagnostic;
}
async function boundedErrorBody(response){
 const reader=response.body?.getReader?.();if(!reader)return null;const decoder=new TextDecoder();let text='',size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();return null;}text+=decoder.decode(value,{stream:true});}return JSON.parse(text+decoder.decode());}catch{return null;}
}
export async function safeProviderFailure(response,anchor,model,event='desk_provider_request_failed'){
 const body=await boundedErrorBody(response),detail=body?.error&&typeof body.error==='object'?body.error:body;
 const details=Array.isArray(detail?.details)?detail.details:[];
 const candidates=[detail?.param,detail?.parameter,...details.flatMap(d=>(Array.isArray(d?.fieldViolations)?d.fieldViolations:[]).map(v=>v?.field))];
 const parameter=candidates.find(p=>typeof p==='string'&&PARAMETERS.has(p));
 const providerCode=[detail?.code,detail?.type,detail?.status,body?.code].filter(c=>typeof c==='string').map(c=>c.toLowerCase()).find(c=>CODES.has(c));
 const safeModel=MODELS.has(model)?model:null;
 const diagnostic={event,provider:PROVIDERS[anchor.id]||'unknown',model:safeModel,httpStatus:response.status,...(parameter?{parameter}:{}),...(providerCode?{providerCode}:{})};
 console.warn(JSON.stringify(diagnostic));return diagnostic;
}
