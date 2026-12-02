import {test} from 'node:test';
import assert from 'node:assert/strict';
import {probe} from '../scripts/desk-provider-smoke.mjs';
const time=Date.parse('2026-12-03T00:00:00Z'), fixture={id:'test-only',away:'A',home:'B',startsAt:'2026-12-03T03:00:00Z',facts:['Test data only: A scored 100 in its last game.']};
const ballot={fixtureId:'test-only',away:'A',home:'B',awayScore:100,homeScore:99,winner:'A',reason:'Test data only.'};
const models={claude:'claude-opus-5-5',grok:'grok-4.7',muse:'muse-wonder-1.0'};
const hosts={claude:'https://api.anthropic.com/v1/messages',grok:'https://api.x.ai/v1/responses',muse:'https://api.meta.ai/v1/responses'};
const good=p=>({model:models[p],id:'response-test',usage:{input_tokens:100,output_tokens:50},stop_reason:'end_turn',status:'completed',content:[{type:'text',text:JSON.stringify(ballot)}],output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(ballot)}]}]});
const go=(p,opts={})=>probe({provider:p,key:'test-token',fixture,allowGeneration:true,send:async(url,options)=>{
  assert.equal(url,hosts[p]);assert.equal(options.redirect,'error');assert.equal(JSON.parse(options.body).model,models[p]);
  assert.equal(p==='claude'?options.headers['x-api-key']:options.headers.authorization,p==='claude'?'test-token':'Bearer test-token');
  return Response.json(good(p));
},clock:()=>time,...opts});
for(const p of Object.keys(models))test(p+' direct model and ballot receipt',async()=>assert.deepEqual((await go(p)).ballot,ballot));
test('no network without explicit authorization',()=>assert.rejects(go('claude',{allowGeneration:false,send:()=>assert.fail()}),/generation_not_authorized/));
test('no network after kickoff',()=>assert.rejects(go('claude',{clock:()=>Date.parse(fixture.startsAt),send:()=>assert.fail()}),/invalid_or_started/));
test('wrong served model rejected',()=>assert.rejects(go('grok',{send:async()=>Response.json({...good('grok'),model:'other'})}),/unexpected_served_model/));
test('provider auth and coverage failures stay distinct',async()=>{
 for(const [status,error] of [[401,/auth/],[429,/quota/],[400,/provider_request_rejected/]])await assert.rejects(go('muse',{send:async()=>new Response(null,{status})}),error);
});
test('no keys or bodies emitted when upstream request fails',()=>assert.rejects(go('claude',{send:async()=>{throw Error('test-token');}}),/^Error: network_or_timeout$/));
