import test from 'node:test';
import assert from 'node:assert/strict';
import {triggerLeanDaily} from '../scripts/desk-lean-daily-trigger.mjs';
const editionId='lean-12345678-1234-4321-9876-1234567890ab',when='2026-12-09';
const published={state:'published',today:when,edition:{id:editionId,date:when,anchors:['dot','claude','neon','muse','grok'].map(id=>({id}))}};
const secret='test-secret-never-forwarded-to-read';
test('the trigger posts once and confirms the exact edition with an unauthenticated public GET',async()=>{
 let posted=0,read=0;
 const r=await triggerLeanDaily({captured:{quotes:[]},secret,get:async(url,opts)=>{
  assert.equal(new URL(url).origin,'https://watchthedesk.com');assert.equal(opts.redirect,'error');
  if(opts.method==='POST'){
   posted++;assert.equal(opts.headers.Authorization,'Bearer '+secret);
   assert.equal(JSON.parse(opts.body).mode,'one-off');
   return Response.json({state:'published',editionId,reservedCents:75});
  }
  read++;assert.deepEqual(Object.keys(opts.headers),['Cache-Control']);return Response.json(published);
 }});
 assert.deepEqual(r,{state:'published',editionId,anchors:5,reservedCents:75});assert.equal(posted,1);assert.equal(read,1);
});
test('no automatic retries after a declined or unverifiable result',async()=>{
 let calls=0;
 const r=await triggerLeanDaily({captured:{},secret,get:async()=>{calls++;return Response.json({state:'unavailable',code:'edition_budget_limit'})}});
 assert.deepEqual(r,{state:'unavailable',code:'edition_budget_limit'});assert.equal(calls,1);
 calls=0;
 await assert.rejects(()=>triggerLeanDaily({captured:{},secret,get:async()=>++calls===1?
  Response.json({state:'published',editionId}):Response.json({...published,edition:{...published.edition,date:'2026-12-08'}})}),/readback_mismatch/);
 assert.equal(calls,2);
});
