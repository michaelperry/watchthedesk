import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {markPaperPosition,simulatorMarksRoute} from '../worker/simulator-marks.mjs';

const now=Date.parse('2026-12-03T00:10:00Z');
const req=new Request('https://watchthedesk.com/api/desk-simulator-marks?date=2026-12-02');
const fixture='KXSYNTHETIC-TEST-A', blocked='KXSYNTHETIC-TEST-B', benchmark='KXSYNTHETIC-TEST-C';
const slate={date:'2026-12-02',revision:'test-1',quotes:{
  [fixture]:{entryCents:48,outcome:'yes',startsAt:'2026-12-03T01:00:00Z'},
  [blocked]:{entryCents:60,outcome:'yes',startsAt:'2026-12-03T01:00:00Z'},
  [benchmark]:{entryCents:20,outcome:'yes',startsAt:'2026-12-03T02:00:00Z'}
},orders:{
  dot:{filedAt:'2026-12-02T23:50:00Z',positions:[{ticker:fixture,stakeCents:1800},{ticker:blocked,stakeCents:1200}]},
  neon:{filedAt:'2026-12-02T23:50:00Z',positions:[{ticker:benchmark,stakeCents:1000}]}
}};
const config={DESK_SIMULATOR_MARKS_DATA_RIGHTS:'1',DESK_SIMULATOR_MARKS_SLATE:JSON.stringify(slate)};
const fields=(yes,no=[])=>({orderbook_fp:{yes_dollars:yes,no_dollars:no}});
const offer=fields([['0.25','400.00']]);
function db(){
  const conn=new DatabaseSync(':memory:');
  conn.exec(readFileSync(new URL('../drizzle/0002_fearless_boom_boom.sql',import.meta.url),'utf8'));
  return {conn,prepare(sql){return {bind(...args){return {first:async()=>conn.prepare(sql).get(...args)??null,run:async()=>conn.prepare(sql).run(...args)};}};}};
}
const meta=(tickers,overrides={})=>({cursor:'',markets:tickers.map(ticker=>({ticker,market_type:'binary',status:'active',
  open_time:'2026-12-01T00:00:00Z',close_time:'2026-12-03T04:00:00Z',...(overrides[ticker]??{})}))});

test('no flag, absent allowlist, invalid allowlist, or unapproved contract means no fetch or persistence',async()=>{
  const DB=db();
  const get=()=>assert.fail('no unauthorized upstream request');
  for(const env of [{DB},{DB,DESK_SIMULATOR_MARKS_DATA_RIGHTS:'1'},
    {DB,...config,DESK_SIMULATOR_MARKS_DATA_RIGHTS:'0'},
    {DB,...config,DESK_SIMULATOR_MARKS_SLATE:JSON.stringify({...slate,quotes:{...slate.quotes,KXUNFILED:{...slate.quotes[fixture]}}})}]){
    assert.deepEqual(await (await simulatorMarksRoute(req,env,now,get)).json(),{date:'2026-12-02',state:'unavailable',marks:{},asOf:null});
  }
  assert.equal(DB.conn.prepare('select count(*) as n from desk_score_pilot').get().n,0);
  DB.conn.close();
});
test('fractional inventory sweeps distinct current YES bids conservatively, never extrapolates shallow or malformed books',()=>{
  assert.deepEqual(markPaperPosition(100,30,fields([['0.25','3.00'],['0.60','2.00']])),{valueCents:153,netCents:53});
  assert.equal(markPaperPosition(100,30,fields([['0.60','3.33']])),null);
  assert.equal(markPaperPosition(100,30,fields([['0.50','5']],[['0.51','1']])),null);
  assert.equal(markPaperPosition(100,30,fields([['0.50','5'],['0.50','2']])),null);
  assert.deepEqual(markPaperPosition(1800,48,fields([['0.25','200.00']])),{valueCents:937,netCents:-863});
});
test('only GET current date and allowlisted filed contracts reach provider; concurrent viewers share cached rate-limited work',async()=>{
  const DB=db(),env={DB,...config};
  const seen=[];
  const get=async url=>{
    seen.push(url);
    const target=new URL(url);
    if(target.searchParams.has('tickers')){
      assert.deepEqual(new Set(target.searchParams.get('tickers').split(',')),new Set(Object.keys(slate.quotes)));
      return Response.json(meta(Object.keys(slate.quotes)));
    }
    assert.ok(Object.keys(slate.quotes).some(k=>target.pathname.endsWith('/'+k+'/orderbook')));
    return Response.json(offer);
  };
  for(const query of ['date=2026-12-01','date=2026-12-02&contract=arbitrary','date=2026-12-02&date=2026-12-02']){
    assert.equal((await simulatorMarksRoute(new Request('https://watchthedesk.com/api/desk-simulator-marks?'+query),env,now,get)).status,404);
  }
  assert.equal((await simulatorMarksRoute(new Request(req,{method:'POST'}),env,now,get)).status,405);
  assert.equal((await (await simulatorMarksRoute(req,env,Date.parse('2026-12-03T08:00:00Z'),get)).json()).state,'not_covered');
  assert.equal(seen.length,0);
  const results=await Promise.all(Array.from({length:24},async()=>await (await simulatorMarksRoute(req,env,now,get)).json()));
  assert.equal(seen.length,1+Object.keys(slate.quotes).length);
  const good=results.find(x=>x.state==='ok');
  assert.equal(good.asOf,new Date(now).toISOString());
  assert.deepEqual(good.marks.dot[fixture],{valueCents:937,netCents:-863,checkedAt:good.asOf});
  assert.deepEqual((await (await simulatorMarksRoute(req,env,now+30_000,get)).json()),good);
  DB.conn.close();
});
test('closed markets, invalid depth, stale cached marks, and throttle failures never emit substitute values',async()=>{
  const DB=db(),env={DB,...config};let count=0;
  const getter=async url=>{
    count++;
    if(url.includes('?tickers='))return Response.json(meta(Object.keys(slate.quotes),{[fixture]:{status:'settled'}}));
    if(url.includes(blocked))return Response.json(offer,{headers:{age:'1'}});
    return Response.json(offer);
  };
  const x=await (await simulatorMarksRoute(req,env,now,getter)).json();
  assert.equal(x.state,'partial');
  assert.equal(x.marks.dot,undefined);
  const rate=async()=>{count++;return new Response(null,{status:429});};
  const y=await (await simulatorMarksRoute(req,env,now+35_000,rate)).json();
  assert.equal(y.state,'unavailable');
  assert.deepEqual(y.marks,{});
  const observed=count;
  await simulatorMarksRoute(req,env,now+80_000,rate);
  assert.equal(count,observed);
  DB.conn.close();
});
