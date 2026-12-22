import test from 'node:test';
import assert from 'node:assert/strict';
import {buildGlobalBoard} from '../lib/global-board-codec.mjs';
import {analyzeGlobalShard,planGlobalShards} from '../lib/global-ballot.mjs';
import {ANCHORS} from '../lib/desk-scenario.mjs';

const PRIVATE='private-provider-message-key-and-request-body',SOURCE='https://www.espn.com/nfl/game/_/gameId/123',NOW=new Date().toISOString();
function board(){return buildGlobalBoard({createdAt:NOW,options:{stake:100,hours:72,kind:'Teams',league:'nfl'},players:[],evidence:[{league:'nfl',date:NOW,source:SOURCE,teams:[{name:'Home'},{name:'Away'}]}],quotes:[{tokenId:'t1',marketId:'m1',event:'Home vs Away',question:'Home vs Away',outcome:'Home',kind:'Teams',league:'nfl',startsAt:NOW,teamNames:['Home','Away'],rules:'Home wins including overtime; cancellation resolves50-50.',matchedSources:[SOURCE],fee:{rate:0,exponent:1},book:{asks:[{price:.4,size:1000}],minSize:5,at:NOW}}]},{packetKey:'packet:0:0'});}
async function failure(id,get){const b=board(),anchor=ANCHORS.find(a=>a.id===id),logs=[],original=console.warn;let calls=0;console.warn=line=>logs.push(line);try{const result=await analyzeGlobalShard(id,b,{stake:100,hours:72,kind:'Teams',league:'nfl'},{[anchor.key]:'unit-private-api-key'},async(url,init)=>{calls++;assert.equal(url,anchor.id==='neon'?anchor.endpoint.replace(':generateContent',':streamGenerateContent')+'?alt=sse':anchor.endpoint);const body=JSON.parse(init.body);assert.equal(body.max_output_tokens??body.max_tokens??body.generationConfig.maxOutputTokens,32768);assert.equal(body.reasoning?.effort??body.output_config?.effort??body.generationConfig.thinkingConfig.thinkingLevel,'high');return get(url,init);},()=>assert.fail('A failed provider must not load or fund any candidate.'));assert.equal(calls,1);assert.equal(result.status,'error');assert.equal(result.canFund,false);assert.match(result.message,/No automatic paid retry was sent\./);assert.ok(!result.ballot);assert.ok(!result.receipt);for(const secret of [PRIVATE,'unit-private-api-key']){assert.ok(!JSON.stringify(result).includes(secret));assert.ok(!logs.join(' ').includes(secret));}return result;}finally{console.warn=original;}}

test('a native model-not-found response preserves safe codes and explains model access without raw provider text',async()=>{
 const r=await failure('muse',()=>Response.json({error:{code:'model_not_found',type:'invalid_request_error',message:PRIVATE,param:PRIVATE}},{status:404}));assert.equal(r.code,'model_not_found');assert.equal(r.httpStatus,404);assert.equal(r.providerCode,'model_not_found');assert.match(r.message,/Meta could not find or access the configured model/);assert.equal(r.parameter,undefined);
});

test('both a request timeout and an aborted response-body read report the actual three-minute limit once',async()=>{
 for(const id of ['grok','claude','neon']){const r=await failure(id,()=>{throw new DOMException(PRIVATE,'TimeoutError')});assert.equal(r.code,'provider_timeout');assert.match(r.message,/3-minute request limit/);assert.equal(r.httpStatus,undefined);}
 const r=await failure('dot',()=>{const response=Response.json({ok:true});response.json=async()=>{throw new DOMException(PRIVATE,'AbortError')};return response;});assert.equal(r.code,'provider_timeout');assert.match(r.message,/3-minute request limit/);
});

test('credential, permission, rate and quota failures retain distinct safe diagnostics',async()=>{
 const cases=[['claude',401,'invalid_api_key',/API credentials/],['neon',402,'resource_exhausted',/billing or prepaid credits require attention/],['neon',403,'permission_error',/did not permit/],['grok',429,'rate_limit_exceeded',/rate or usage limit/],['dot',429,'insufficient_quota',/usage quota is exhausted/]];
 for(const [id,status,code,message] of cases){const r=await failure(id,()=>Response.json({error:{code,message:PRIVATE}},{status}));assert.equal(r.code,code);assert.equal(r.httpStatus,status);assert.equal(r.providerCode,code);assert.match(r.message,message);}
});

test('server and context failures identify the actionable category without inventing a retry or a smaller universe',async()=>{
 const server=await failure('dot',()=>Response.json({error:{code:'server_error',message:PRIVATE}},{status:503}));assert.equal(server.code,'server_error');assert.equal(server.httpStatus,503);assert.match(server.message,/service was unavailable/);
 const context=await failure('dot',()=>Response.json({error:{code:'context_length_exceeded',message:PRIVATE}},{status:400}));assert.equal(context.code,'context_length_exceeded');assert.equal(context.providerCode,'context_length_exceeded');assert.match(context.message,/complete input.*context window/);
});

test('unknown provider diagnostics, malformed JSON and transport exceptions never expose thrown payloads',async()=>{
 const unknown=await failure('muse',()=>Response.json({error:{code:PRIVATE,type:PRIVATE,message:PRIVATE,param:PRIVATE}},{status:404}));assert.equal(unknown.code,'provider_http_error');assert.equal(unknown.providerCode,undefined);assert.equal(unknown.httpStatus,404);assert.match(unknown.message,/model or endpoint/);
 const invalid=await failure('dot',()=>new Response('{'+PRIVATE,{status:200,headers:{'Content-Type':'application/json'}}));assert.equal(invalid.code,'provider_response_invalid');assert.match(invalid.message,/valid JSON/);
 const transport=await failure('dot',()=>{const e=new Error(PRIVATE);e.code=PRIVATE;e.providerCode=PRIVATE;e.httpStatus=999;throw e;});assert.equal(transport.code,'provider_transport_error');assert.equal(transport.providerCode,undefined);assert.equal(transport.httpStatus,undefined);assert.match(transport.message,/connection.*ended/i);
});

test('native counting rejects confirmed model or authorization failures before partitioning or generation',async()=>{
 const cases=[[404,'model_not_found','provider_model_unavailable'],[404,'model_not_supported','provider_model_unavailable'],[401,'invalid_api_key','provider_not_authorized'],[403,'permission_denied','provider_not_authorized'],[401,null,'provider_not_authorized']];
 for(const [status,providerCode,code] of cases){const b=board(),groups=b.input.groups;let counts=0;Object.defineProperty(b.input,'groups',{enumerable:true,get(){assert.equal(counts,0,'A hard access failure must return before any partition or second prompt.');return groups;}});const logs=[],original=console.warn;console.warn=line=>logs.push(line);try{const result=await planGlobalShards('muse',b,{MUSE_API_KEY:'unit-private-api-key'},async url=>{assert.ok(url.endsWith('/responses/input_tokens'),'No generation endpoint is permitted after an access failure.');counts++;return Response.json({error:{...(providerCode?{code:providerCode}:{}),message:PRIVATE}},{status});});assert.equal(counts,1);assert.equal(result.code,code);assert.equal(result.httpStatus,status);assert.equal(result.providerCode,providerCode??undefined);assert.equal(result.countFailure.providerCode,providerCode??undefined);assert.equal(result.generationSent,false);assert.ok(!result.boards);assert.match(result.error,/Meta.*muse-wonder-1\.0/);assert.match(result.error,/No generation request was sent/);assert.ok(!JSON.stringify(result).includes(PRIVATE));assert.ok(!logs.join(' ').includes(PRIVATE));}finally{console.warn=original;}}
});

test('successful native counts and unavailable count endpoints retain full-board planning behavior',async()=>{
 for(const [status,providerCode] of [[200,null],[404,null],[404,'not_found'],[400,'unsupported_parameter'],[429,'rate_limit_exceeded'],[503,'server_error']]){const b=board();let calls=0;const original=console.warn;console.warn=()=>{};try{const result=await planGlobalShards('muse',b,{MUSE_API_KEY:'unit'},async url=>{calls++;assert.ok(url.endsWith('/responses/input_tokens'));return Response.json(status===200?{input_tokens:123}:{error:{...(providerCode?{code:providerCode}:{}),message:PRIVATE}},{status});});assert.equal(calls,1);assert.ok(!result.error);assert.equal(result.boards.length,1);assert.equal(result.boards[0].optionMap.size,b.optionMap.size);if(status===200){assert.equal(result.counts[0].inputTokens,123);assert.equal(result.counts[0].providerNative,true);}else{assert.equal(result.counts[0].method,'utf8_byte_upper_bound');assert.equal(result.counts[0].countFailure.httpStatus,status);assert.equal(result.counts[0].countFailure.providerCode,providerCode??undefined);}}finally{console.warn=original;}}
});

test('timeouts and unsafe injected count errors keep conservative bounds without leaking arbitrary codes',async()=>{
 for(const error of [new DOMException(PRIVATE,'TimeoutError'),Object.assign(new Error(PRIVATE),{code:PRIVATE,providerCode:PRIVATE,httpStatus:999})]){const original=console.warn;console.warn=()=>{};try{const result=await planGlobalShards('muse',board(),{MUSE_API_KEY:'unit'},async()=>{throw error;});assert.ok(!result.error);assert.equal(result.counts[0].method,'utf8_byte_upper_bound');assert.ok(!JSON.stringify(result).includes(PRIVATE));assert.equal(result.counts[0].countFailure.providerCode,undefined);}finally{console.warn=original;}}
});

test('a later chunk count that proves model absence stops the plan instead of using its byte fallback',async()=>{
 let calls=0;const original=console.warn;console.warn=()=>{};try{const result=await planGlobalShards('muse',board(),{MUSE_API_KEY:'unit'},async url=>{assert.ok(url.endsWith('/responses/input_tokens'));calls++;return calls===1?Response.json({input_tokens:2000000}):Response.json({error:{code:'model_not_found',message:PRIVATE}},{status:404});});assert.equal(calls,2);assert.equal(result.code,'provider_model_unavailable');assert.equal(result.countFailure.providerCode,'model_not_found');assert.ok(!result.boards);assert.equal(result.generationSent,false);}finally{console.warn=original;}
});

test('stream deadline diagnostics distinguish connection, inactivity and hard wall without raw text',async()=>{
 for(const [timeoutPhase,timeoutMs,expected] of [['first_event',180000,/3-minute connection limit/],['inactivity',120000,/stopped sending response events for 2 minutes/],['hard_wall',360000,/6-minute streamed analysis limit/]]){
  const r=await failure('grok',()=>{throw Object.assign(new Error(PRIVATE),{name:'TimeoutError',code:'provider_timeout',timeoutPhase,timeoutMs});});assert.equal(r.timeoutPhase,timeoutPhase);assert.equal(r.timeoutMs,timeoutMs);assert.match(r.message,expected);
 }
 const unsafe=await failure('dot',()=>{throw Object.assign(new DOMException(PRIVATE,'TimeoutError'),{timeoutPhase:PRIVATE,timeoutMs:123});});assert.equal(unsafe.timeoutPhase,undefined);assert.equal(unsafe.timeoutMs,undefined);
});

test('a native count completing after the shared planning deadline cannot produce a generation plan',async()=>{
 let clock=1000,calls=0;const result=await planGlobalShards('grok',board(),{},()=>assert.fail('No generation'),{clock:()=>clock,deadlineAt:5000,countInput:async(anchor,env,prompt,get,limits)=>{calls++;assert.equal(limits.deadlineAt,5000);clock=5001;return {inputTokens:1,providerNative:true,isEstimate:false};}});assert.equal(calls,1);assert.equal(result.code,'global_context_limit');assert.equal(result.planningDeadlineExceeded,true);assert.ok(!result.boards);assert.match(result.error,/No inference was sent/);
});
