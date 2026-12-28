import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sample} from './feed.mjs';

const secret='f'.repeat(48),signal=new AbortController().signal,day='2026-12-16';
const positions=[null,{marketId:'215',tokenId:'321'}];
test('feed posts exact references to the signed origin, preserving unavailable slots',async()=>{
 const calls=[], quote={bid:0.62,ask:0.63};
 const get=async(url,init)=>{
  assert.equal(url,'https://watchthedesk.com/api/desk-autopilot/price-feed');
  assert.equal(init.redirect,'error');
  assert.equal(init.headers.authorization,'Bearer '+secret);
  assert.equal(init.method,'POST');
  const body=JSON.parse(init.body);calls.push(body);
  return Response.json(calls.length===1?{ok:true,sets:[{day,positions}]}:{ok:true,accepted:1});
 };
 const read=async(rows,opts)=>{assert.deepEqual(Object.keys(opts),['get','activeBatch']);assert.equal(opts.activeBatch,true);assert.deepEqual(rows,positions);return [null,quote];};
 assert.deepEqual(await sample({secret,signal,get,read}),{requested:1,accepted:1});
 assert.deepEqual(calls,[{action:'contracts'},{action:'samples',day,samples:[null,{marketId:'215',tokenId:'321',quote}]}]);
});
test('no credentials, invalid inventories and failed authentication fail closed',async()=>{
 await assert.rejects(sample({secret:'',signal,get:assert.fail}),/feed_auth_unavailable/);
 await assert.rejects(sample({secret,signal,get:async()=>new Response(null,{status:401}),read:assert.fail}),/feed_http_401/);
 for(const sets of [null,Array(5).fill(null),[{day,positions:Array(10)}],[{day:'invalid',positions}]]){
  await assert.rejects(sample({secret,signal,get:async()=>Response.json({ok:true,sets}),read:assert.fail}),/invalid_contracts/);
 }
});
test('an outage does not publish made-up fills',async()=>{
 let calls=0;
 const get=async()=>{calls++;return Response.json({ok:true,sets:[{day,positions}]});};
 assert.deepEqual(await sample({secret,signal,get,read:async()=>[null,null]}),{requested:1,accepted:0});
 assert.equal(calls,1);
});

test('a supplemental book can wake on an empty price cycle without inventing a quote or new slot',async()=>{
 const calls=[];
 const get=async(url,init)=>{
   const body=JSON.parse(init.body);calls.push(body);
   return Response.json(body.action==='contracts'?{ok:true,sets:[{day,positions,supplement:true}]}:{ok:true,accepted:0});
 };
 assert.deepEqual(await sample({secret,signal,get,read:async()=>[null,null]}),{requested:1,accepted:0});
 assert.deepEqual(calls,[{action:'contracts'},{action:'samples',day,samples:[null,null]}]);
});

test('research marks have their own signed endpoint action, never a new control slot',async()=>{
 const {researchMarks}=await import('./feed.mjs'),calls=[];
 const p=positions[1],research=[{day,positions:[p]}],marks={bid:.50,ask:.51};
 const get=async(url,init)=>{
  const data=JSON.parse(init.body);calls.push(data);
  assert.equal(init.headers.authorization,'Bearer '+secret);
  return Response.json(data.action==='contracts'?{ok:true,sets:[],research}:{ok:true,accepted:1});
 };
 let task;
 const result=await sample({secret,signal,get,read:assert.fail,follow:r=>{
  task=researchMarks(r,{secret,signal,get,read:async rows=>{assert.deepEqual(rows,[p]);return [marks];}});
 }});
 await task;
 assert.deepEqual(result,{requested:0,accepted:0});
 assert.deepEqual(calls,[{action:'contracts'},{action:'paper-marks',day,samples:[{...p,quote:marks}]}]);
 await assert.rejects(researchMarks([{day,positions:Array(121)}],{secret,signal,get,read:assert.fail}),/invalid_research/);
});
