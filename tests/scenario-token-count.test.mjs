import test from 'node:test';import assert from 'node:assert/strict';
import {ANCHORS,countRequestTokens,tokenCountRequestSpec} from '../lib/desk-scenario.mjs';
import {countTokenArray} from '../lib/scenario-token-count.mjs';
const env=anchor=>({[anchor.key]:'test-private-key',DESK_SCENARIO_QUALITY_PROFILE:'interactive-high-v1'});
test('all five native counters use documented non-generation routes and exact model-specific input shapes',async()=>{
 const routes=['https://api.openai.com/v1/responses/input_tokens','https://api.x.ai/v1/tokenize-text','https://api.meta.ai/v1/responses/input_tokens','https://api.anthropic.com/v1/messages/count_tokens','https://generativelanguage.googleapis.com/v1beta/models/gemini-4-neon:countTokens'];
 for(const [i,anchor] of ANCHORS.entries()){
  let calls=0;const result=await countRequestTokens(anchor,env(anchor),'Full global board',async(url,init)=>{calls++;assert.equal(url,routes[i]);assert.equal(init.redirect,'manual');const b=JSON.parse(init.body);assert.equal(b.max_tokens,undefined);assert.equal(b.max_output_tokens,undefined);if(anchor.id!=='neon')assert.equal(b.model,anchor.model);if(anchor.id==='grok'){assert.equal(b.text,'Full global board');return Response.json({token_ids:[{token_id:1,string_token:'a',token_bytes:[97]},{token_id:2,string_token:'b',token_bytes:[98]}]});}if(anchor.id==='neon'){assert.equal(b.contents[0].parts[0].text,'Full global board');return Response.json({totalTokens:2});}return Response.json({input_tokens:2});});
  assert.equal(calls,1);assert.equal(result.inputTokens,2);assert.equal(result.providerNative,true);assert.equal(result.model,anchor.model);assert.equal(result.isEstimate,['grok','claude'].includes(anchor.id));if(anchor.id==='grok'){assert.equal(result.scope,'text-only');assert.equal(result.safetyMarginTokens,4096);}else assert.equal(result.safetyMarginTokens,0);
 }
});
test('streamed xAI token arrays count correctly across arbitrary chunk boundaries and escaped token content',async()=>{
 const json=JSON.stringify({token_ids:Array.from({length:2000},(_,i)=>({token_id:i,string_token:'",{}\\[snow☃]',token_bytes:[1,2,3]}))}),encoded=new TextEncoder().encode(json);let offset=0;
 const response=new Response(new ReadableStream({pull(controller){if(offset===encoded.length)return controller.close();controller.enqueue(encoded.slice(offset,offset+7));offset=Math.min(encoded.length,offset+7);}}));assert.equal(await countTokenArray(response),2000);
 assert.equal(await countTokenArray(Response.json({token_ids:[]})),0);await assert.rejects(countTokenArray(new Response('{"token_ids":[{"token_id":1}')),/invalid_response/);await assert.rejects(countTokenArray(new Response('{"token_ids":[{"token_id":1},]}')),/invalid_response/);await assert.rejects(countTokenArray(Response.json({error:'not a tokenizer response'})),/invalid_response/);
});
test('count failures, redirects and malformed responses never reach generation or silently become verified zero counts',async()=>{
 const anchor=ANCHORS[0];let calls=0;await assert.rejects(countRequestTokens(anchor,env(anchor),'board',async()=>{calls++;return new Response(null,{status:307,headers:{Location:'https://untrusted.test'}})}),/token_count_http_307/);assert.equal(calls,1);
 for(const body of [{input_tokens:-1},{input_tokens:'100'},{input_tokens:1.5},{}])await assert.rejects(countRequestTokens(anchor,env(anchor),'board',async()=>Response.json(body)),/invalid_response/);
 await assert.rejects(countRequestTokens(anchor,{},'board',async()=>assert.fail('No request without a connection')),/missing_connection/);
 assert.equal(tokenCountRequestSpec(ANCHORS[2],env(ANCHORS[2]),'board').endpoint,'https://api.meta.ai/v1/responses/input_tokens');
});
test('native-count failures emit only fixed safe diagnostics even when provider and transport errors contain secrets',async()=>{
 const secret='private-key-and-board-secret',anchor=ANCHORS[3],logs=[],warn=console.warn;console.warn=value=>logs.push(value);
 try{
  await assert.rejects(countRequestTokens(anchor,env(anchor),secret,async()=>Response.json({error:{type:'invalid_request_error',message:secret,param:secret}},{status:400})),error=>error.message==='token_count_http_400'&&error.httpStatus===400&&error.providerCode==='invalid_request_error'&&!JSON.stringify(error).includes(secret));
  await assert.rejects(countRequestTokens(anchor,env(anchor),secret,async()=>Response.json({error:{type:secret,message:secret}},{status:403})),error=>error.code==='token_count_http_403'&&error.providerCode===undefined);
  await assert.rejects(countRequestTokens(anchor,env(anchor),secret,async()=>{throw new DOMException(secret,'TimeoutError');}),error=>error.code==='token_count_timeout'&&!error.message.includes(secret));
  await assert.rejects(countRequestTokens(anchor,env(anchor),secret,async()=>{throw Error(secret);}),error=>error.code==='token_count_transport_error'&&!error.message.includes(secret));
  await assert.rejects(countRequestTokens(anchor,env(anchor),secret,async()=>new Response(secret)),error=>error.code==='token_count_invalid_response'&&error.httpStatus===200);
  assert.equal(logs.length,5);assert.equal(logs.join('\n').includes(secret),false);
  assert.deepEqual(logs.map(v=>JSON.parse(v).code),['token_count_http_400','token_count_http_403','token_count_timeout','token_count_transport_error','token_count_invalid_response']);
  for(const raw of logs){const log=JSON.parse(raw);assert.equal(log.event,'desk_provider_token_count_failed');assert.equal(log.provider,'claude');assert.deepEqual(Object.keys(log).filter(k=>!['event','provider','code','httpStatus','providerCode'].includes(k)),[]);}
 }finally{console.warn=warn;}
});

test('Meta exact catalog confirmation permits one byte-identical count recovery and no generation',async()=>{
 const anchor=ANCHORS.find(a=>a.id==='muse'),requests=[];let counts=0;
 const result=await countRequestTokens(anchor,env(anchor),'Exact full board with 🏈, rules and sources.',async(url,init)=>{requests.push({url,method:init.method,body:init.body,headers:init.headers,redirect:init.redirect});assert.ok(init.signal instanceof AbortSignal);if(url==='https://api.meta.ai/v1/models'){assert.equal(init.method,'GET');assert.equal(init.redirect,'manual');assert.equal(new Headers(init.headers).get('authorization'),'Bearer test-private-key');return Response.json({data:[{id:anchor.model}]});}assert.equal(url,'https://api.meta.ai/v1/responses/input_tokens');assert.equal(init.method,'POST');return ++counts===1?Response.json({error:{code:'model_not_found',message:'private provider message'}},{status:404}):Response.json({input_tokens:13952});});
 assert.equal(counts,2);assert.equal(requests.length,3);assert.equal(requests[0].body,requests[2].body);assert.deepEqual(requests[0].headers,requests[2].headers);assert.equal(requests[0].redirect,requests[2].redirect);assert.equal(result.inputTokens,13952);assert.equal(result.providerNative,true);assert.equal(result.countAttempts,2);assert.equal(result.model,anchor.model);
});

test('Meta missing, ambiguous, failed or oversized catalogs preserve the original model access error without another count',async()=>{
 const anchor=ANCHORS.find(a=>a.id==='muse'),warn=console.warn;console.warn=()=>{};try{
  const catalogs=[()=>Response.json({data:[{id:anchor.model+'-other'}]}),()=>Response.json({data:[]}),()=>Response.json({models:[anchor.model]}),()=>Response.json({data:[{id:anchor.model}]},{status:503}),()=>new Response('{invalid'),()=>{throw Error('private-catalog-network-error');},()=>new Response('x'.repeat(256*1024+1)),()=>new Response(null,{status:307,headers:{Location:'https://other.test'}})];
  for(const catalog of catalogs){let counts=0,gets=0;await assert.rejects(countRequestTokens(anchor,env(anchor),'board',async(url,init)=>{if(url==='https://api.meta.ai/v1/models'){gets++;return catalog();}assert.equal(url,'https://api.meta.ai/v1/responses/input_tokens');counts++;return Response.json({error:{code:'model_not_found'}},{status:404});}),e=>e.code==='token_count_http_404'&&e.httpStatus===404&&e.providerCode==='model_not_found'&&e.countAttempts===undefined);assert.equal(counts,1);assert.equal(gets,1);}
 }finally{console.warn=warn;}
});

test('a failed second Meta count remains a hard access failure and never starts a third count',async()=>{
 const anchor=ANCHORS.find(a=>a.id==='muse'),warn=console.warn;console.warn=()=>{};try{for(const second of [()=>Response.json({error:{code:'model_not_found'}},{status:404}),()=>Response.json({error:{code:'server_error'}},{status:503}),()=>{throw new DOMException('private-network-message','TimeoutError');},()=>Response.json({input_tokens:'bad'})]){let counts=0;await assert.rejects(countRequestTokens(anchor,env(anchor),'board',async url=>{if(url==='https://api.meta.ai/v1/models')return Response.json({data:[{id:anchor.model}]});assert.equal(url,'https://api.meta.ai/v1/responses/input_tokens');return ++counts===1?Response.json({error:{code:'model_not_found'}},{status:404}):second();}),e=>e.code==='token_count_http_404'&&e.httpStatus===404&&e.providerCode==='model_not_found'&&e.countAttempts===2&&!e.message.includes('private'));assert.equal(counts,2);}}finally{console.warn=warn;}
});

test('catalog recovery is restricted to Meta model_not_found counts and leaves other count failures single-attempt',async()=>{
 const warn=console.warn;console.warn=()=>{};try{for(const [id,status,code]of [['dot',404,'model_not_found'],['muse',401,'invalid_api_key'],['muse',404,'not_found'],['muse',429,'rate_limit_exceeded']]){const anchor=ANCHORS.find(a=>a.id===id);let calls=0;await assert.rejects(countRequestTokens(anchor,env(anchor),'board',async url=>{calls++;assert.ok(url.endsWith('/responses/input_tokens'));return Response.json({error:{code}},{status});}));assert.equal(calls,1);}}finally{console.warn=warn;}
});

test('only Grok requests larger than one MiB receive a45s read-only count deadline; shared remaining time bounds every request',async()=>{
 const original=AbortSignal.timeout,timeouts=[];AbortSignal.timeout=ms=>{timeouts.push(ms);return original.call(AbortSignal,ms);};
 try{
  for(const [id,prompt,expected]of [['grok','small connection check',20000],['grok','x'.repeat(1100000),45000],['dot','x'.repeat(1100000),20000]]){const anchor=ANCHORS.find(a=>a.id===id);let calls=0;const r=await countRequestTokens(anchor,env(anchor),prompt,async(url,init)=>{calls++;assert.ok(url.endsWith(id==='grok'?'/tokenize-text':'/responses/input_tokens'));const body=JSON.parse(init.body);assert.equal(body.text??body.input[0].content,prompt);return id==='grok'?Response.json({token_ids:[{token_id:1},{token_id:2}]}):Response.json({input_tokens:2});});assert.equal(calls,1);assert.equal(timeouts.at(-1),expected);assert.equal(r.inputTokens,2);if(id==='grok'){assert.equal(r.isEstimate,true);assert.equal(r.safetyMarginTokens,4096);}}
  const grok=ANCHORS.find(a=>a.id==='grok');await countRequestTokens(grok,env(grok),'x'.repeat(1100000),async()=>Response.json({token_ids:[{token_id:1}]}),{deadlineAt:Date.now()+250});assert.ok(timeouts.at(-1)>0&&timeouts.at(-1)<=250);
  let calls=0;const warn=console.warn;console.warn=()=>{};try{await assert.rejects(countRequestTokens(grok,env(grok),'board',async()=>{calls++;assert.fail('An expired shared count deadline cannot issue HTTP');},{deadlineAt:Date.now()-1}),e=>e.code==='token_count_timeout');assert.equal(calls,0);}finally{console.warn=warn;}
 }finally{AbortSignal.timeout=original;}
});
