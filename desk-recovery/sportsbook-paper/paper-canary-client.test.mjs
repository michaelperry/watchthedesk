import test from 'node:test';
import assert from 'node:assert/strict';
import {paperCanaryClient} from './paper-canary-client.mjs';
const T=Date.parse('2026-12-11T14:07:00Z'),day='2026-12-11';
test('dry run exactly one GET to authenticated production preflight and never spends',async()=>{
 let n=0;
 const r=await paperCanaryClient({clock:()=>T,env:{DESK_EVIDENCE_SYNC_TOKEN:'synthetic-only-runner'},get:async(url,opts)=>{
  n++;assert.match(url,/preflight$/);assert.equal(opts.method,'GET');return Response.json({state:'held',day,modelCalls:0});}});
 assert.equal(n,1);assert.equal(r.state,'no_send');
});
test('live without the exact date and fresh prerequisite flags cannot reserve',async()=>{
 let n=0;
 const r=await paperCanaryClient({clock:()=>T,env:{DESK_EVIDENCE_SYNC_TOKEN:'synthetic-only-runner',DESK_PAPER_DISPATCH_MODE:'live',DESK_PAPER_CANARY_DAY:day},get:async()=>{
  n++;return Response.json({state:'held',day,modelCalls:0});}});
 assert.equal(n,1);assert.deepEqual(r,{state:'held',code:'production_not_admitted'});
});
