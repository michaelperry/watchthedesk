import test from 'node:test';import assert from 'node:assert/strict';
import {createComputeRPC,createMuseRelayGet,RemoteD1,runRemoteBackground,checkProviderConnections,traceRecentStage} from '../scripts/desk-scenario-remote.mjs';
import {ANCHORS} from '../lib/desk-scenario.mjs';
const BASE='https://watchthedesk.com',SECRET='unit-remote-runner-secret-'.repeat(2),env={DESK_SCENARIO_BASE_URL:BASE,DESK_SCENARIO_RUNNER_SECRET:SECRET};
const providers=Object.fromEntries(ANCHORS.flatMap(a=>[[a.key,'unit-key-'+a.id],[a.modelKey,a.model]]));
test('RemoteD1 preserves D1 result shapes, exact SQL bindings and optional first-column reads without mutation retries',async()=>{
 const calls=[],DB=new RemoteD1(async payload=>{calls.push(payload);return {result:payload.operation==='all'?{results:[{id:'x'}],success:true}:payload.operation==='first'?{id:'x'}:{success:true,meta:{changes:1}}}});
 assert.deepEqual(await DB.prepare('SELECT id FROM desk_public_runs WHERE id=?').bind('x').all(),{results:[{id:'x'}],success:true});
 assert.equal(await DB.prepare('SELECT id FROM desk_public_runs WHERE id=?').bind('x').first('id'),'x');
 assert.deepEqual(await DB.prepare('UPDATE desk_public_runs SET active=? WHERE id=?').bind(0,'x').run(),{success:true,meta:{changes:1}});
 assert.deepEqual(calls.map(c=>c.bindings),[['x'],['x'],[0,'x']]);assert.ok(calls.every(c=>c.action==='db'));
 let failures=0;const unavailable=new RemoteD1(async()=>{failures++;throw Error('compute_rpc_http_503')});await assert.rejects(unavailable.prepare('UPDATE desk_public_runs SET active=0').run(),/compute_rpc_http_503/);assert.equal(failures,1);
});
test('compute RPC uses authenticated HTTPS without redirects and never returns raw transport or provider error messages',async()=>{
 let calls=0;const rpc=createComputeRPC({env,get:async(url,init)=>{calls++;assert.equal(url,BASE+'/api/desk-scenario/runner/compute');assert.equal(init.headers.Authorization,'Bearer '+SECRET);assert.equal(init.redirect,'manual');assert.ok(init.signal);return Response.json({result:{id:'x'}})}});assert.deepEqual(await rpc({action:'db',operation:'first',sql:'SELECT id FROM desk_public_runs',bindings:[]}),{result:{id:'x'}});assert.equal(calls,1);
 const secret='master-key-secret';for(const get of [async()=>{throw Error(secret)},async()=>new Response(secret,{status:503}),async()=>new Response(secret)]){await assert.rejects(createComputeRPC({env,get})({action:'bootstrap'}),error=>/^compute_rpc_/.test(error.message)&&!error.message.includes(secret));}
});
test('Muse relay rewrites only the three fixed official routes and replaces provider authorization without changing bodies or abort signals',async()=>{
 const controller=new AbortController(),calls=[],reply=Response.json({ok:true}),relay=createMuseRelayGet({env,get:async(url,init)=>{calls.push({url,init});return reply;}}),key='private-meta-provider-key';
 for(const [url,method,suffix] of [['https://api.meta.ai/v1/models','GET','models'],['https://api.meta.ai/v1/responses/input_tokens','POST','input_tokens'],['https://api.meta.ai/v1/responses','POST','responses']]){
  const body=method==='POST'?'  {"model":"muse-wonder-1.0","stream":true}  ':undefined,init={method,headers:[['authorization','Bearer '+key],['Content-Type','application/json']],body,signal:controller.signal,redirect:'follow'};
  assert.equal(await relay(url,init),reply);const sent=calls.at(-1);assert.equal(sent.url,BASE+'/api/desk-scenario/runner/muse/'+suffix);assert.equal(sent.init.method,method);assert.equal(sent.init.body,body);assert.equal(sent.init.signal,controller.signal);assert.equal(sent.init.redirect,'manual');assert.equal(sent.init.headers.get('Authorization'),'Bearer '+SECRET);assert.equal(sent.init.headers.get('Content-Type'),'application/json');assert.ok(!JSON.stringify([...sent.init.headers]).includes(key));assert.equal(init.headers[0][1],'Bearer '+key);
 }
 assert.equal(calls.length,3);for(const [url,method] of [['https://api.meta.ai/v1/models','POST'],['https://api.meta.ai/v1/responses','GET'],['https://api.meta.ai/v1/responses/input_tokens','DELETE']])await assert.rejects(relay(url,{method}),/muse_relay_method_not_allowed/);assert.equal(calls.length,3);
});
test('Muse relay returns streaming responses untouched and propagates cancellation without retry or early body reads',async()=>{
 let pulls=0;const upstream=new Response(new ReadableStream({pull(controller){pulls++;controller.enqueue(new TextEncoder().encode('data: {"type":"response.completed"}\n\n'));controller.close();}},{highWaterMark:0}),{headers:{'Content-Type':'text/event-stream','x-request-id':'upstream-id'}}),controller=new AbortController();let calls=0;
 const relay=createMuseRelayGet({env,get:async(url,init)=>{calls++;assert.equal(init.signal,controller.signal);return upstream;}}),response=await relay('https://api.meta.ai/v1/responses',{method:'POST',body:'unchanged',signal:controller.signal});
 assert.equal(response,upstream);assert.equal(response.bodyUsed,false);assert.equal(pulls,0);assert.equal(response.headers.get('x-request-id'),'upstream-id');assert.ok((await response.text()).includes('response.completed'));assert.equal(pulls,1);assert.equal(calls,1);
 const cancel=new AbortController(),aborted=createMuseRelayGet({env,get:async(url,init)=>{calls++;return new Promise((resolve,reject)=>{init.signal.addEventListener('abort',()=>reject(new DOMException('cancelled','AbortError')),{once:true});});}}),pending=aborted('https://api.meta.ai/v1/responses',{method:'POST',signal:cancel.signal});cancel.abort();await assert.rejects(pending,error=>error.name==='AbortError');assert.equal(calls,2);
});
test('Muse relay leaves every other provider URL and request options untouched and cannot derive an arbitrary relay path',async()=>{
 const init={method:'POST',headers:{Authorization:'other-provider-key'},body:'exact body'},seen=[],relay=createMuseRelayGet({env,get:async(url,options)=>{seen.push(url);assert.equal(options,init);return Response.json({ok:true});}});
 for(const url of ['https://api.openai.com/v1/responses','https://api.x.ai/v1/responses','https://api.anthropic.com/v1/messages','https://generativelanguage.googleapis.com/v1beta/models/gemini-4-neon:streamGenerateContent?alt=sse','https://api.meta.ai/v1/responses?path=/arbitrary','https://api.meta.ai.evil.test/v1/responses','https://api.meta.ai/v1/responses/../../escape'])await relay(url,init);
 assert.equal(seen.length,7);assert.ok(seen.every(url=>!url.startsWith(BASE)));
});
test('remote loop refreshes ephemeral bootstrap on new jobs and keeps control-plane and master secrets outside local runtime',async()=>{
 let steps=0,boots=0,protectedReceipt=0;const waits=[];
 const get=async(url,init)=>{assert.equal(url,BASE+'/api/desk-scenario/runner/compute');const p=JSON.parse(init.body);if(p.action==='db')return Response.json({result:{id:steps?'run2':'run1'}});if(p.action==='bootstrap'){boots++;return Response.json({providers:{...providers,DESK_SCENARIO_TOKEN_KEY:'must-not-copy'},config:{DESK_SCENARIO_PUBLIC_ENABLED:'1',DESK_SCENARIO_TOKEN_KEY:'must-not-copy',DESK_RESEND_API_KEY:'must-not-copy'}})}if(p.action==='protect_receipt'){protectedReceipt++;assert.deepEqual(p,{action:'protect_receipt',runId:'run1',stage:'global-review:dot:0',value:'packed-private-receipt'});return Response.json({receipt:'encrypted-on-site'})}if(p.action==='housekeeping')return Response.json({ok:true});assert.fail('Unknown RPC action');};
 const result=await runRemoteBackground({env,get,maxSteps:2,sleep:async ms=>waits.push(ms),invoke:async(request,runtime,providerFetch)=>{assert.equal(new URL(request.url).pathname,'/api/desk-scenario/runner');assert.equal(typeof providerFetch,'function');assert.notEqual(providerFetch,get);assert.equal(runtime.DESK_SCENARIO_TOKEN_KEY,'remote-placeholder-present');assert.equal(runtime.DESK_RESEND_API_KEY,undefined);assert.deepEqual(runtime.DESK_SCENARIO_LOCAL_PROVIDERS,providers);assert.equal(await runtime.DESK_SCENARIO_PROTECT_RECEIPT('packed-private-receipt','run1','global-review:dot:0'),'encrypted-on-site');steps++;return Response.json({ok:true,work:true})}});
 assert.deepEqual(result,{steps:2});assert.deepEqual(waits,[25]);assert.equal(boots,2);assert.equal(protectedReceipt,2);
});
test('housekeeping continues during computation and SIGTERM stops new steps while the current step drains once',async()=>{
 const controller=new AbortController();let calls=0,beats=0,entered,release;const active=new Promise(resolve=>entered=resolve),gate=new Promise(resolve=>release=resolve);
 const get=async(url,init)=>{const p=JSON.parse(init.body);if(p.action==='housekeeping'){beats++;return Response.json({ok:true})}if(p.action==='db')return Response.json({result:{id:'run1'}});if(p.action==='bootstrap')return Response.json({providers,config:{DESK_SCENARIO_PUBLIC_ENABLED:'1'}});assert.fail('Unexpected request');};
 const running=runRemoteBackground({env,get,signal:controller.signal,maxSteps:3,heartbeatMs:5,invoke:async()=>{calls++;entered();await gate;return Response.json({ok:true,work:true})},sleep:async()=>assert.fail('No next-step sleep after SIGTERM')});
 await active;controller.abort();await new Promise(resolve=>setTimeout(resolve,22));assert.ok(beats>=2);assert.equal(calls,1);release();assert.deepEqual(await running,{steps:1});assert.equal(calls,1);
});
test('optional connection checks wait for the first idle queue, run five native counts once, and never generate a forecast',async()=>{
 let steps=0,counts=0;const logs=[];
 const get=async(url,init)=>{
  if(url===BASE+'/api/desk-scenario/runner/compute'){const p=JSON.parse(init.body);if(p.action==='db')return Response.json({result:p.sql.includes('length(packet)')?null:steps===0?{id:'active-job'}:null});if(p.action==='bootstrap')return Response.json({providers,config:{DESK_SCENARIO_PUBLIC_ENABLED:'1'}});if(p.action==='housekeeping')return Response.json({ok:true});assert.fail('Unexpected control action');}
  assert.equal(steps,1,'An active job never runs startup availability checks');assert.match(url,/\/responses\/input_tokens$|\/runner\/muse\/input_tokens$|\/messages\/count_tokens$|:countTokens$|\/tokenize-text$/);assert.equal(init.method,'POST');assert.equal(init.redirect,'manual');assert.ok(init.signal);if(url.includes('/runner/muse/'))assert.equal(new Headers(init.headers).get('Authorization'),'Bearer '+SECRET);const b=JSON.parse(init.body);assert.equal(b.max_output_tokens,undefined);assert.equal(b.max_tokens,undefined);assert.ok(JSON.stringify(b).includes('Availability check.'));counts++;return url.endsWith('/tokenize-text')?Response.json({token_ids:[{token_id:1}]}):url.endsWith(':countTokens')?Response.json({totalTokens:1}):Response.json({input_tokens:1});
 };
 await runRemoteBackground({env:{...env,DESK_SCENARIO_CHECK_CONNECTIONS:'1'},get,maxSteps:3,log:value=>logs.push(value),sleep:async()=>{},invoke:async()=>{steps++;return Response.json({ok:true,work:false})}});
 assert.equal(counts,5);assert.equal(logs.length,5);assert.deepEqual(logs.map(v=>JSON.parse(v).anchor).sort(),ANCHORS.map(a=>a.id).sort());assert.ok(logs.every(v=>{const e=JSON.parse(v);return e.ok===true&&e.inputTokens===1&&e.event==='desk_provider_connection_check'}));
 let disabled=0;await runRemoteBackground({env,get:async(url,init)=>{assert.equal(url,BASE+'/api/desk-scenario/runner/compute');const p=JSON.parse(init.body);return Response.json(p.action==='db'?{result:null}:p.action==='bootstrap'?{providers,config:{DESK_SCENARIO_PUBLIC_ENABLED:'1'}}:{ok:true})},maxSteps:1,invoke:async()=>{disabled++;return Response.json({ok:true,work:false})}});assert.equal(disabled,1);
});
test('Muse 404 checks official model availability and logs only safe public IDs without keys, owners or raw catalog',async()=>{
 const secret='private-key-or-response-secret',logs=[],metaCalls=[],warn=console.warn;console.warn=()=>{};let catalogs=0,calls=0;
 try{
  await checkProviderConnections({DESK_SCENARIO_LOCAL_PROVIDERS:providers},async(url,init)=>{
   calls++;if(url.startsWith('https://api.meta.ai/'))metaCalls.push({url,body:init.body});if(url==='https://api.meta.ai/v1/models'){catalogs++;assert.equal(init.method,'GET');assert.equal(init.redirect,'manual');assert.equal(init.headers.Authorization,'Bearer '+providers.MUSE_API_KEY);assert.ok(init.signal);return Response.json({data:[{id:secret,owned_by:secret},{id:'muse-wonder-1.0',metadata:secret},{id:'muse-spark-1.2',owned_by:secret},{id:'meta-llama/Llama-4-public'},{id:'sam-public'}]});}
   if(url==='https://api.meta.ai/v1/responses/input_tokens')return Response.json({error:{code:'model_not_found',message:secret}},{status:404});
   return url.endsWith('/tokenize-text')?Response.json({token_ids:[{token_id:1}]}):url.endsWith(':countTokens')?Response.json({totalTokens:1}):Response.json({input_tokens:1});
  },value=>logs.push(JSON.parse(value)));
  assert.equal(calls,8);assert.equal(catalogs,2);assert.deepEqual(metaCalls.map(c=>new URL(c.url).pathname),['/v1/responses/input_tokens','/v1/models','/v1/responses/input_tokens','/v1/models']);assert.equal(metaCalls[0].body,metaCalls[2].body,'Only one identical read-only native count retry follows a fresh positive catalog');assert.equal(JSON.stringify(logs).includes(secret),false);
  assert.deepEqual(logs.find(e=>e.anchor==='muse'&&e.event==='desk_provider_connection_check'),{event:'desk_provider_connection_check',anchor:'muse',model:'muse-wonder-1.0',ok:false,code:'token_count_http_404',httpStatus:404,providerCode:'model_not_found'});
  assert.deepEqual(logs.find(e=>e.event==='desk_provider_model_availability'),{event:'desk_provider_model_availability',anchor:'muse',model:'muse-wonder-1.0',httpStatus:200,configuredModelAvailable:true,availableModelIds:['muse-wonder-1.0','muse-spark-1.2','meta-llama/Llama-4-public','sam-public']});
   assert.deepEqual(logs.find(e=>e.event==='desk_muse_spark_probe'),{event:'desk_muse_spark_probe',available:false});
 }finally{console.warn=warn;}
});
test('catalog diagnostics deduplicate and bound public-family IDs while rejecting unknown namespaces and unsafe strings',async()=>{
 const secret='private-key-and-owner-secret',logs=[],warn=console.warn;console.warn=()=>{};
 const expected=Array.from({length:64},(_,i)=>'muse-public-'+i),data=[{id:'private/'+secret,owner:secret},{id:'muse-unsafe\n'+secret},{id:'muse-'+secret+'"'},{id:'sam'+'x'.repeat(111)},{id:42},...Array.from({length:70},(_,i)=>({id:'muse-public-'+i,metadata:secret})),{id:'muse-public-0'}];
 try{
  await checkProviderConnections({DESK_SCENARIO_LOCAL_PROVIDERS:providers},async url=>url==='https://api.meta.ai/v1/models'?Response.json({data}):url==='https://api.meta.ai/v1/responses/input_tokens'?Response.json({error:{code:'model_not_found',message:secret}},{status:404}):url.endsWith('/tokenize-text')?Response.json({token_ids:[{token_id:1}]}):url.endsWith(':countTokens')?Response.json({totalTokens:1}):Response.json({input_tokens:1}),value=>logs.push(JSON.parse(value)));
  const catalog=logs.find(e=>e.event==='desk_provider_model_availability');assert.deepEqual(catalog.availableModelIds,expected);assert.equal(catalog.configuredModelAvailable,false);assert.equal(JSON.stringify(logs).includes(secret),false);assert.equal(logs.find(e=>e.event==='desk_muse_spark_probe').available,false);
 }finally{console.warn=warn;}
});
test('recent run tracing reports only coarse stage counts and timing',async()=>{
 const key='private-run-id',now=90000,logs=[],queries=[];
 const DB=new RemoteD1(async p=>{queries.push(p);return {result:p.operation==='first'?{id:key,packet_bytes:200,created:10000,active:0,timeout:'present'}:{results:[{anchor:'capture:1',started:13000,state:'done'},{anchor:'global-plan',state:'done',started:23000},{anchor:'global-review:dot:0',state:'done',started:28000},{anchor:'dot',state:'done',outcome:'complete',started:43000}]} };});
 await traceRecentStage(DB,now,raw=>logs.push(raw));
 assert.equal(queries.length,2);assert.equal(queries[1].bindings[0],key);assert.ok(queries.every(q=>q.sql.startsWith('SELECT')));
 assert.equal(logs[0].includes(key),false);const x=JSON.parse(logs[0]);assert.equal(x.accepted,1);assert.equal(x.timedOut,true);assert.equal(x.firstProviderSeconds,18);
});

