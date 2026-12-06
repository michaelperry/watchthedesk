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
