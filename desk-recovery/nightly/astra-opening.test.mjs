import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {VALID_UNTIL} from '../../scripts/desk-autopilot/astra/analyze.mjs';
import {inspectOpening} from './readiness.mjs';
import {checkMorning,github,reserveWake} from './astra-opening.mjs';

const date='2026-12-24',start=Date.parse(date+'T14:02:00Z');
const pending={state:'pending'},done={state:'verified',decision:'pass',positions:0};
function sample(pass=false){
  const publishedAt=new Date(start).toISOString();
  const positions=pass?[]:[{fixtureId:'f1',marketId:'pm:123',stake:20,decimalPrice:2}];
  const edition={day:date,model:'gpt-6.3-astra',bankroll:100,publishedAt,capturedAt:new Date(start-15000).toISOString(),
    positions,decision:pass?'pass':'allocate',cash:pass?100:80};
  const snapshot={day:date,bankroll:100,publishedAt,asOf:publishedAt,initialCount:positions.length,cash:edition.cash,realizedPnl:0,
    positions:positions.map(p=>({...p,index:0,costBasis:20,filledShares:40,shares:40,status:'open'})),
    events:positions.map(p=>({...p,index:0,type:'OPEN',id:date+'-1',amount:20,price:.5,shares:40}))};
  return {astra:{day:date,state:'published',edition,code:null},trades:{day:date,state:'published',snapshot}};
}
const inspect=values=>inspectOpening(date,async(url,opts)=>{
  assert.equal(opts.method,'GET');
  assert.equal(opts.headers['X-Desk-QA'],'1');
  assert.equal(opts.redirect,'error');
  assert.equal(opts.cache,'no-store');
  const path=new URL(url);
  assert.equal(path.search,'?day='+date);
  assert.equal(path.origin,'https://watchthedesk.com');
  return Response.json(values[path.pathname.split('/').at(-1)]);
});
test('a signed allocation or documented pass is complete even when later fills change cash',async()=>{
  const x=sample();
  const s=x.trades.snapshot;
  s.events.push({...s.events[0],id:date+'-2',type:'SELL',amount:24,price:.6,pnl:4});
  Object.assign(s.positions[0],{status:'sold',shares:0,realizedPnl:4});
  s.cash=104;s.realizedPnl=4;
  const opening=await inspect(x);
  assert.equal(opening.state,'verified');
  assert.equal(opening.asOf,s.asOf);
  assert.equal((await inspect(sample(true))).decision,'pass');
  const cash=sample(true);
  cash.astra.edition.opening='cash';delete cash.astra.edition.capturedAt;
  assert.equal((await inspect(cash)).state,'cash_fallback');
});
test('only two confirmed empty publications qualify for a wake-up',async()=>{
  const empty={astra:{day:date,state:'pending',code:null,edition:null},trades:{day:date,state:'pending',snapshot:null}};
  assert.deepEqual(await inspect(empty),pending);
  for(const [edit,state] of [
    [x=>x.astra.day='2026-12-23','read_unavailable'],
    [x=>x.astra.state='held','held'],
    [x=>x.trades=empty.trades,'incomplete_publication'],
    [x=>x.astra=empty.astra,'incomplete_publication'],
    [x=>x.trades.snapshot.events.push(x.trades.snapshot.events[0]),'ledger_mismatch'],
    [x=>x.trades.snapshot.cash=81,'ledger_mismatch'],
    [x=>x.astra.edition.positions[0].stake=21,'invalid_allocation'],
    [x=>x.astra.edition.publishedAt='2026-12-23T14:00:00Z','invalid_opening']
  ]){
    const x=sample();edit(x);
    assert.equal((await inspect(x)).state,state);
  }
  assert.deepEqual(await inspectOpening(date,async()=>new Response('',{status:503})),{state:'read_unavailable'});
});

function simulate({at=start,states=[pending,pending,done],queue=[],results=['success'],lost=false,lock=true}={}){
  let now=at;
  const calls=[];
  const take=list=>list.length===1?list[0]:list.shift();
  const options={now:()=>now,wait:async ms=>{now+=ms;},
    inspect:async day=>{calls.push('inspect');return take(states);},
    reserve:async day=>{calls.push('reserve');return lock;},
    runner:{
      busy:async()=>{calls.push('queue');return queue.shift()??null;},
      dispatch:async()=>{calls.push('dispatch');if(lost)throw Error('untrusted');return 123;},
      completed:async id=>{calls.push('watch');assert.equal(id,123);return take(results);}
    }};
  return {calls,run:(opts={})=>checkMorning({...options,ensure:true,...opts})};
}
test('read-only checks cannot dispatch, verified books never need GitHub or a marker',async()=>{
  for(const settings of [{ensure:false},{states:[done]}]){
    const x=simulate(settings);await x.run(settings);assert.deepEqual(x.calls,['inspect']);
  }
});
test('a missed morning starts one Astra job and verifies its own completion and the public book',async()=>{
  const x=simulate({states:[pending,pending,pending,pending,done],results:[null,'success']});
  const r=await x.run();
  assert.equal(r.state,'verified');
  assert.equal(r.workflow,'https://github.com/michaelperry/watchthedesk/actions/runs/123');
  assert.deepEqual(x.calls,['inspect','queue','inspect','reserve','dispatch','inspect','watch','inspect','watch','inspect']);
});
test('wait for queued runs and reread after races, including an unrelated completed job',async()=>{
  for(const settings of [{states:[pending,done],queue:[321]},{states:[pending,done]}]){
    const x=simulate(settings);
    assert.equal((await x.run()).state,'verified');
    assert.ok(!x.calls.includes('dispatch'));
  }
  const x=simulate({queue:[321,null],states:[pending,pending,pending,done]});
  assert.equal((await x.run()).state,'verified');
  assert.equal(x.calls.filter(c=>c==='dispatch').length,1);
});
test('never repeat an uncertain request or treat a successful exit as proof of publication',async()=>{
  for(const opts of [{lost:true},{lock:false},{results:['failure']},{results:['success']},{results:[null]}]){
    const x=simulate({...opts,states:[pending]});
    const r=await x.run();
    assert.equal(r.state,'pending');assert.ok(r.problem);
    assert.doesNotMatch(JSON.stringify(r),/untrusted/);
    assert.equal(x.calls.filter(c=>c==='dispatch').length,opts.lock===false?0:1);
  }
  const lost=simulate({lost:true});
  assert.deepEqual(await lost.run(),{day:date,...done});
  assert.equal(lost.calls.filter(c=>c==='dispatch').length,1);
});
test('a held, cash-only, partial or corrupt book cannot be replaced by a later empty read',async()=>{
  for(const state of ['held','cash_fallback','incomplete_publication','ledger_mismatch','invalid_opening']){
    const x=simulate({states:[{state},pending,done]});
    await x.run();assert.ok(!x.calls.includes('dispatch'));
  }
  const unavailable=simulate({states:[{state:'read_unavailable'}]});
  assert.equal((await unavailable.run()).state,'read_unavailable');
  assert.ok(!unavailable.calls.includes('dispatch'));
  const unknown=simulate({states:[pending]});
  const r=await unknown.run({runner:{busy:async()=>{throw Error('private detail');}}});
  assert.equal(r.problem,'queue_unavailable');
  assert.ok(!unknown.calls.includes('reserve'));
});
test('enforce Pacific opening hours across daylight saving and price expiry',async()=>{
  for(const [stamp,state] of [
    ['2026-12-24T13:59:59Z','outside_window'],['2026-12-24T14:00:00Z','verified'],
    ['2026-12-25T04:00:00Z','outside_window'],['2026-07-10T12:59:59Z','outside_window'],
    ['2026-07-10T13:00:00Z','verified'],[VALID_UNTIL,'pricing_expired']
  ]){
    const x=simulate({at:Date.parse(stamp)});
    const r=await x.run();
    assert.equal(r.state,state);
    assert.equal(x.calls.includes('dispatch'),state==='verified');
  }
  const x=simulate({states:[done],at:Date.parse(VALID_UNTIL)-6*86400000});
  assert.equal((await x.run()).pricingReviewBy,VALID_UNTIL);
});
test('a suspended machine cannot dispatch after the time limit or Pacific rollover',async()=>{
  for(const delay of [22*60000,24*3600000]){
    const x=simulate();
    let t=start;
    const result=await x.run({now:()=>t,reserve:async()=>{t+=delay;return true;}});
    assert.equal(result.state,'window_closed');
    assert.ok(!x.calls.includes('dispatch'));
  }
});
test('the pre-dispatch marker is atomic, durable through restarts and isolated by Pacific date',async t=>{
  const dir=await mkdtemp(tmpdir()+'/desk-open-');
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const base=pathToFileURL(dir+'/');
  const attempts=await Promise.all([reserveWake(date,base),reserveWake(date,base)]);
  assert.equal(attempts.filter(Boolean).length,1);
  assert.equal(await reserveWake(date,base),false);
  assert.equal(await reserveWake('2026-12-25',base),true);
});
test('use only the signed Astra mode on main and track the exact dispatch, never the newest run',async()=>{
  const replies=[[{head_branch:'main',id:1,status:'queued'}],{workflow_run_id:7},
    {id:7,head_branch:'main',path:'.github/workflows/desk-autopilot.yml',event:'workflow_dispatch',status:'completed',conclusion:'success'},
    {id:8,head_branch:'main',event:'workflow_dispatch',status:'completed',conclusion:'success'},{}];
  const calls=[];
  const api=github(async(bin,args)=>{assert.equal(bin,'gh');calls.push(args);return {stdout:JSON.stringify(replies.shift())};});
  assert.equal(await api.busy(),1);assert.equal(await api.dispatch(),7);assert.equal(await api.completed(7),'success');
  const url='repos/michaelperry/watchthedesk/actions/workflows/desk-autopilot.yml/dispatches';
  assert.deepEqual(calls[1].slice(-7),[url,'--method','POST','-f','ref=main','-f','inputs[mode]=astra']);
  assert.equal(calls[2].at(-1),'repos/michaelperry/watchthedesk/actions/runs/7');
  await assert.rejects(api.completed(7),/unexpected_run/);
  await assert.rejects(api.dispatch(),/unknown_receipt/);
});
