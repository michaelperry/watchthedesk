import test from 'node:test';import assert from 'node:assert/strict';
import {ANCHORS,providerCall,providerRequestSpec,qualityMetadata} from '../lib/desk-scenario.mjs';
const output=(anchor,model=anchor.model)=>Response.json({id:'resp-test',responseId:'resp-test',model,modelVersion:model,status:'completed',usage:{input_tokens:10,output_tokens:5},usageMetadata:{promptTokenCount:10,candidatesTokenCount:5},stop_reason:'end_turn',content:[{type:'text',text:'{}'}],output:[{type:'message',content:[{type:'output_text',text:'{}'}]}],candidates:[{finishReason:'STOP',content:{parts:[{text:'{}'}]}}]});
test('existing runs preserve exact legacy low effort and limits even after the global engine deployment flag changes',()=>{
 for(const anchor of ANCHORS){const env={MODEL_REVIEW_MODE:'global'},spec=providerRequestSpec(anchor,env,'legacy prompt',{maxOutputTokens:10000});assert.equal(spec.qualityPolicy.qualityProfile,'legacy-low-v1');assert.equal(spec.qualityPolicy.requestedEffort,'low');assert.equal(spec.totalGenerationBudget,10000);if(anchor.id==='dot')assert.deepEqual(spec.body.reasoning,{effort:'low'});assert.equal(spec.qualityPolicy.promptVersion,'legacy-unversioned');}
});
test('new runs opt into high interactive quality with adequate total reasoning and JSON headroom',()=>{
 for(const anchor of ANCHORS){const env={DESK_SCENARIO_QUALITY_PROFILE:'interactive-high-v1'},spec=providerRequestSpec(anchor,env,'full global prompt',{maxOutputTokens:8000,promptVersion:'global-ballot-v1'});assert.equal(spec.qualityPolicy.requestedEffort,'high');assert.equal(spec.totalGenerationBudget,32768);assert.equal(spec.qualityPolicy.promptVersion,'global-ballot-v1');assert.equal(spec.qualityPolicy.model,anchor.model);assert.equal(spec.requestBytes,new TextEncoder().encode(JSON.stringify(spec.body)).length);assert.equal(spec.maxRequestBytes,null);if(anchor.id==='dot')assert.deepEqual(spec.body.reasoning,{effort:'high',mode:'standard'});else if(anchor.id==='claude')assert.equal(spec.body.output_config.effort,'high');else if(anchor.id==='neon')assert.equal(spec.body.generationConfig.thinkingConfig.thinkingLevel,'high');else assert.equal(spec.body.reasoning.effort,'high');}
 const meta=providerRequestSpec(ANCHORS[2],{DESK_SCENARIO_QUALITY_PROFILE:'interactive-high-v1'},'x'.repeat(1100000));assert.ok(meta.requestBytes>1048576);assert.equal(meta.backgroundMaxRequestBytes,1048576);
});
test('safe quality metadata is available without credentials, while unverified overrides and deep inline dispatch fail before inference',()=>{
 const anchor=ANCHORS[0],metadata=qualityMetadata(anchor,{DESK_SCENARIO_QUALITY_PROFILE:'interactive-high-v1'});assert.equal(metadata.reasoningMode,'standard');assert.equal(metadata.generationBudget,32768);assert.equal(metadata.requestedEffort,'high');
 assert.throws(()=>providerRequestSpec(anchor,{DESK_SCENARIO_QUALITY_PROFILE:'interactive-high-v1',DESK_DOT_MODEL:'unverified-model'},'prompt'),/not verified/);assert.throws(()=>providerRequestSpec(anchor,{DESK_SCENARIO_QUALITY_PROFILE:'research-max-v1'},'prompt'),/durable provider execution/);
 assert.equal(providerRequestSpec(anchor,{DESK_DOT_MODEL:'existing-legacy-override'},'prompt').body.model,'existing-legacy-override');
});
test('verified native input counts enforce context including generation headroom without converting a byte estimate into token truth',()=>{
 const anchor=ANCHORS[1],env={DESK_SCENARIO_QUALITY_PROFILE:'interactive-high-v1'},spec=providerRequestSpec(anchor,env,'prompt');assert.equal(spec.inputBudgetTokens,467232);assert.equal(spec.generationLimitDocumented,false);
 assert.throws(()=>providerRequestSpec(anchor,env,'prompt',{inputTokens:467233,tokenCountVerified:true}),/exceeds the provider context/);assert.equal(providerRequestSpec(anchor,env,'prompt',{inputTokens:467232,tokenCountVerified:true}).inputBudgetTokens,467232);
 assert.doesNotThrow(()=>providerRequestSpec(anchor,env,'prompt',{inputTokens:500001,tokenCountVerified:false}));
});
test('provider receipts bind requested quality, actual served model, prompt version and generation budget through the native streaming transport',async()=>{
 for(const anchor of ANCHORS){let calls=0;const result=await providerCall(anchor,{[anchor.key]:'test-key',DESK_SCENARIO_QUALITY_PROFILE:'interactive-high-v1'},'prompt',async(url,init)=>{calls++;assert.equal(url,anchor.id==='neon'?anchor.endpoint.replace(':generateContent',':streamGenerateContent')+'?alt=sse':anchor.endpoint);assert.equal(init.redirect,'manual');return output(anchor);},{promptVersion:'global-ballot-v1'});assert.equal(calls,1);assert.equal(result.issue,null);assert.equal(result.receipt.qualityPolicy.qualityProfile,'interactive-high-v1');assert.equal(result.receipt.qualityPolicy.requestedEffort,'high');assert.equal(result.receipt.qualityPolicy.requestedModel,anchor.model);assert.equal(result.receipt.qualityPolicy.servedModel,anchor.model);assert.equal(result.receipt.qualityPolicy.generationBudget,32768);assert.equal(result.receipt.qualityPolicy.promptVersion,'global-ballot-v1');}
 const anchor=ANCHORS[0],result=await providerCall(anchor,{OPENAI_API_KEY:'test-key',DESK_SCENARIO_QUALITY_PROFILE:'interactive-high-v1'},'prompt',async()=>output(anchor,'different-model'));assert.match(result.issue,/served model/);assert.equal(result.receipt.qualityPolicy.servedModel,'different-model');
});
test('provider failure diagnostics expose only allowlisted fields and never echo secrets, prompts or raw error messages',async()=>{
 const original=console.warn,events=[];console.warn=value=>events.push(JSON.parse(value));const anchor=ANCHORS[2],secret='test-private-key-and-full-prompt';
 try{
  await assert.rejects(providerCall(anchor,{MUSE_API_KEY:secret,DESK_SCENARIO_QUALITY_PROFILE:'interactive-high-v1'},secret,async()=>Response.json({error:{message:secret,param:'max_output_tokens',code:'unsupported_value'}},{status:400})),error=>{assert.equal(error.httpStatus,400);assert.equal(error.parameter,'max_output_tokens');assert.equal(error.providerCode,'unsupported_value');assert.ok(!JSON.stringify(error).includes(secret));return true;});
  await assert.rejects(providerCall(anchor,{MUSE_API_KEY:secret},secret,async()=>Response.json({error:{message:secret,param:secret,code:secret}},{status:401})),error=>{assert.equal(error.httpStatus,401);assert.equal(error.parameter,null);assert.equal(error.code,'provider_http_error');return true;});
  await assert.rejects(providerCall(anchor,{MUSE_API_KEY:secret},secret,async()=>({ok:false,status:503,json(){assert.fail('Error JSON is optional on a provider mock');}})),error=>error.httpStatus===503);
  assert.equal(events.length,3);assert.deepEqual(events[0],{event:'desk_provider_request_failed',provider:'Meta',model:anchor.model,httpStatus:400,parameter:'max_output_tokens',providerCode:'unsupported_value'});assert.ok(!JSON.stringify(events).includes(secret));assert.equal(events[1].providerCode,undefined);assert.equal(events[2].httpStatus,503);
 }finally{console.warn=original;}
});
test('generation transport and response-read failures log fixed safe codes once and preserve original errors without retries',async()=>{
 const warn=console.warn,events=[],secret='private-key-and-entire-board',anchor=ANCHORS[0];console.warn=value=>events.push(JSON.parse(value));
 try{
  for(const [reading,error,code] of [[false,new DOMException(secret,'TimeoutError'),'provider_timeout'],[false,Error(secret),'provider_transport_error'],[true,new DOMException(secret,'AbortError'),'provider_timeout'],[true,new SyntaxError(secret),'provider_response_invalid'],[true,Error(secret),'provider_response_read_error']]){
   let calls=0;await assert.rejects(providerCall(anchor,{OPENAI_API_KEY:secret,DESK_SCENARIO_QUALITY_PROFILE:'interactive-high-v1'},secret,async()=>{calls++;if(!reading)throw error;return {ok:true,json:async()=>{throw error}}}),actual=>actual===error);
   assert.equal(calls,1);assert.deepEqual(events.at(-1),{event:'desk_provider_transport_failed',provider:'OpenAI',model:'gpt-6.2-astra',code});
  }
  assert.equal(events.length,5);assert.equal(JSON.stringify(events).includes(secret),false);
 }finally{console.warn=warn;}
});
