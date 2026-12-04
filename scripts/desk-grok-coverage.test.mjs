import {test} from 'node:test';
import assert from 'node:assert/strict';
import {collect,MODEL,requestGrok,validateManifest,fromEvidencePacket} from './desk-grok-coverage.mjs';
const t=Date.parse('2026-12-04T20:50:00Z');
const iso=(x)=>new Date(x).toISOString();
const f=(id,over={})=>({id,away:'Away',home:'Home',start:iso(t+7200000),evidence:[{id:'box',text:'Tennessee State lost 85–71, a 14-point margin.',source:'https://example.test/box'}],...over});
const plan=(...fixtures)=>({date:'2026-12-04',fixtures});
const pick=(id,reason='box',angle='defense')=>[id,71,85,reason,angle];
const good=(output,stamp=t)=>({model:MODEL,id:'auth-1',stamp:iso(stamp),output});
async function simulate(fixtures,replies,over={}){
  const calls=[], archived=[];
  const result=await collect(plan(...fixtures),{request:async(rows,opts)=>{
    calls.push({ids:rows.map(x=>x.id), ...opts});
    const r=replies.shift(); if(r instanceof Error) throw r;return r;
  },archive:async(r)=>archived.push(r),now:()=>t,maxCalls:12,...over});
  return {result,calls,archived};
}
test('green Sixers–Hawks response with an empty ballot retries only that game and stays incomplete if omitted again',async()=>{
  const {result,calls,archived}=await simulate([f('phiatl'),f('saspdal')],[good([pick('saspdal')]),good([])]);
  assert.deepEqual(calls,[{ids:['phiatl','saspdal'],retry:false},{ids:['phiatl'],retry:true}]);
  assert.equal(result.verified,1);assert.equal(result.complete,false);
  assert.deepEqual(result.missing,[{fixtureId:'phiatl',attempts:2,status:'omitted',firstStatus:'omitted'}]);
  assert.equal(archived.flatMap(x=>x.picks).length,1);
});
test('a fabricated 71-point loss cannot enter the rationale; retry can select the verified 14-point margin',async()=>{
  const {result,archived}=await simulate([f('gram-tsu')],[good([pick('gram-tsu','Lost by 71','defense')]),good([pick('gram-tsu')])]);
  assert.equal(result.complete,true);assert.equal(result.outcomes[0].firstStatus,'unsupported_rationale');
  assert.deepEqual(archived.map(r=>r.picks.length),[0,1]);
  assert.match(archived[1].picks[0].reason,/85–71, a 14-point margin/);
});
test('does not call holds, already-filed picks, or missing evidence',async()=>{
  const {result,calls}=await simulate([f('filed',{state:'filed'}),f('hold',{state:'hold'}),f('missing',{evidence:[]})],[]);
  assert.equal(calls.length,0);assert.equal(result.verified,1);assert.equal(result.eligible,2);assert.equal(result.holds,1);
  assert.equal(result.missing[0].status,'evidence_missing');
});
test('cutoff is checked again between initial call and singleton retry',async()=>{
  let time=t;
  const result=await collect(plan(f('early',{cutoff:iso(t+136000)})),{now:()=>time,maxCalls:2,archive:async()=>{},
    request:async()=>{time+=2000;return good([],time);}});
  assert.equal(result.calls,1);assert.equal(result.missing[0].status,'cutoff');
});
test('late responses do not publish even if a request was in time',async()=>{
  let time=t;
  const result=await collect(plan(f('early',{cutoff:iso(t+136000)})),{now:()=>time,maxCalls:2,archive:async r=>assert.equal(r.picks.length,0),
    request:async()=>{time+=136000;return good([pick('early')],time);}});
  assert.equal(result.missing[0].status,'cutoff');
});
test('budget exhaustion never makes another call',async()=>{
  const {result,calls}=await simulate([f('a'),f('b')],[good([pick('b')])],{maxCalls:1});
  assert.equal(calls.length,1);assert.equal(result.complete,false);assert.equal(result.missing[0].status,'call_budget');
});
test('wrong fixture, duplicate and invalid picks are not counted',async()=>{
  const {result}=await simulate([f('a'),f('b'),f('c')],[good([pick('a'),pick('a'),pick('z'),['c',2,2,'box','attack']])],{maxCalls:1});
  assert.deepEqual(result.missing.map(x=>x.firstStatus),['duplicate','wrong_fixture','invalid_pick']);
});
test('auth errors do not spin; later batches are blocked',async()=>{
  const {result,calls}=await simulate([f('a'),f('b')],[Error('auth')],{batchSize:1});
  assert.equal(calls.length,1);assert.equal(result.halted,'auth');assert.equal(result.missing[1].status,'provider_blocked');
});
test('unverified served model stops the run',async()=>{
  const {result,archived}=await simulate([f('a')],[{...good([pick('a')]),model:'other'}]);
  assert.equal(result.halted,'bad_receipt');assert.equal(archived.length,0);
});
test('refuses out-of-date fixtures and extended cutoffs',()=>{
  assert.throws(()=>validateManifest(plan(f('a',{start:'2026-12-05T09:00:00Z'}))),/invalid-fixture/);
  assert.throws(()=>validateManifest(plan(f('a',{cutoff:iso(t+7200001)}))),/invalid-fixture/);
  assert.throws(()=>validateManifest(plan(f('a'),f('a'))),/invalid-fixture/);
});
test('Responses adapter verifies actual served model and preserves an empty result',async()=>{
  const fetchFn=async (url,opts)=>{
    assert.equal(url,'https://api.x.ai/v1/responses');
    assert.equal(JSON.parse(opts.body).model,MODEL);
    return new Response(JSON.stringify({id:'test',model:MODEL,status:'completed',usage:{},output:[{type:'message',content:[{type:'output_text',text:'[]'}]}]}));
  };
  const r=await requestGrok([{id:'a',away:'A',home:'B',facts:[]}],{retry:true},{key:'fake',fetchFn,clock:()=>t});
  assert.deepEqual(r.output,[]);assert.equal(r.model,MODEL);
});
test('Responses adapter never returns or logs HTTP error body',async()=>{
  await assert.rejects(requestGrok([{id:'a',away:'A',home:'B',facts:[]}],{},{key:'fake',fetchFn:async()=>new Response('private detail',{status:429})}),/^Error: rate_limited$/);
});
test('receipt archive failure aborts instead of counting a pick',async()=>{
  await assert.rejects(collect(plan(f('a')),{now:()=>t,maxCalls:1,request:async()=>good([pick('a')]),archive:async()=>{throw Error('archive');}}),/archive/);
});
test('converts nightly official packet including all evidence links, holds, and current filed IDs',()=>{
  const facts=[{text:'A fact.',sources:['https://example.test/a','https://example.test/b']}];
  const a={id:'a',awayCode:'A',homeCode:'B',classification:'eligible',startsAt:iso(t+7200000),
    evidence:{home:facts,away:facts}};
  const output=fromEvidencePacket({day:'2026-12-04',fixtures:[
    a,{...a,id:'b',classification:'review'},{...a,id:'c',evidence:{home:facts}},{...a,id:'d'},
  ]},['d']);
  assert.equal(output.fixtures[0].evidence[0].sources.length,2);
  assert.equal(output.fixtures[1].state,'hold');
  assert.deepEqual(output.fixtures[2].evidence,[]);
  assert.equal(output.fixtures[3].state,'filed');
});
