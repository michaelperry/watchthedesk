import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {attemptRecorder,budgetDay,LEAN_BUDGET_SCHEMA,LEAN_ATTEMPT_SCHEMA,reserveDeskBudget} from '../lib/sportsbook-paper/budget.mjs';
import {MODELS,runPicksWave} from '../desk-recovery/recurring/coordinator.mjs';

const start=Date.parse('2026-12-13T02:07:00Z');
const target='2026-12-13';
function fixture(){
 const sql=new DatabaseSync(':memory:');
 sql.exec(LEAN_BUDGET_SCHEMA+LEAN_ATTEMPT_SCHEMA);
 sql.exec(readFileSync(new URL('../drizzle/0010_sportsbook_paper_gateway.sql',import.meta.url),'utf8'));
 sql.exec(readFileSync(new URL('../drizzle/0019_recurring_picks_staging.sql',import.meta.url),'utf8'));
 const db={prepare:s=>({bind:(...args)=>({first:async()=>sql.prepare(s).get(...args),all:async()=>({results:sql.prepare(s).all(...args)}),execute:()=>sql.prepare(s).run(...args)})}),
  async batch(ops){sql.exec('BEGIN');try{ops.map(o=>o.execute());sql.exec('COMMIT');}catch(e){sql.exec('ROLLBACK');throw e;}}};
 const ack=(at=start,history=0,duration=180000,hash='c'.repeat(64))=>sql.prepare('INSERT OR REPLACE INTO desk_budget_cutover VALUES (?,?,?,?,?,1)').run(budgetDay(at),at-1,at+duration,hash,history);
 const reserve=(id,kind,maxCents,now=start)=>reserveDeskBudget(db,{id,kind,now,maxCents});
 return {db,sql,ack,reserve};
}
const callArgs=(id,at)=>({runId:id,kind:'picks',anchor:'dot',model:MODELS.dot,stage:'dispatching',at});
test('an empty ledger, malformed evidence and expired evidence cannot admit Picks',async()=>{
 const k=fixture();
 assert.equal(await k.reserve('picks-empty','picks',100),false);
 k.ack(start,0,180000,'G'.repeat(64));
 assert.equal(await k.reserve('picks-bad','picks',100),false);
 k.ack(start,0,1);
 assert.equal(await k.reserve('picks-expired','picks',100,start+2),false);
 assert.equal(k.sql.prepare('SELECT COUNT(*) n FROM desk_model_budget_reservations').get().n,0);
});
test('concurrent Picks and Simulator reservations share historical liability and the temporary ceiling',async()=>{
 const k=fixture();k.ack(start,1325);
 const both=await Promise.all([k.reserve('picks-a','picks',100),k.reserve('sim-a','lean-daily',100)]);
 assert.equal(both.filter(Boolean).length,1);
 assert.equal(await k.reserve('picks-b','picks',75),true);
 assert.equal(await k.reserve('picks-c','picks',1),false);
 const cutoff=Date.parse('2026-12-17T08:00:00Z');k.ack(cutoff,990);
 assert.equal(await k.reserve('picks-end','picks',11,cutoff),false);
 assert.equal(await k.reserve('picks-end','picks',10,cutoff),true);
});
test('expiry and revised liability are checked at dispatch, not just at reserve',async()=>{
 const k=fixture();k.ack();
 assert.equal(await k.reserve('picks-a','picks',100),true);
 const record=attemptRecorder(k.db);
 k.ack(start,1450);
 await assert.rejects(record(callArgs('picks-a',start+1000)),/No active/);
 k.ack(start,1000);
 await record(callArgs('picks-a',start+1000));
 await assert.rejects(record(callArgs('picks-a',start+1001)),/No active/);
 await assert.rejects(record(callArgs('picks-a',start+190000)),/No active/);
});
function wave(k,num,called={}){
 const source='https://www.nba.com/schedule';
 const startsAt='2026-12-13T20:00:00Z';
 const canonical=Array.from({length:num},(_,i)=>({id:'nba-'+String(i).padStart(3,'0'),startsAt,awayCode:'VIS',homeCode:'HOME',league:'NBA',source}));
 const manifest={datePT:target,observedAt:new Date(start-1000).toISOString(),expectedFixtures:num,
  fixtures:canonical.map(f=>({fixtureId:f.id,startsAt,away:'VIS',home:'HOME',league:'NBA',facts:['Visitor 4-6; home 8-2.'],sources:[source]}))};
 return {db:k.db,clock:()=>start,enabled:true,maxWaveCents:35,
  // Five bounded requests fit the 35-cent test wave, one per Anchor.
  verifyBillableBound:({model,endpoint,bodySha256,now})=>({
   model,endpoint,bodySha256,policyId:'test-only',maxCents:7,verifiedUntil:now+300000,
  }),
  authorizeReadiness:async()=>({ready:true,day:budgetDay(start),budgetScope:'all-desk-metered',
   rates:Object.fromEntries(Object.entries(MODELS).map(([id,model])=>[id,{model,verifiedUntil:start+300000,inputDollarsPerMillion:5,outputDollarsPerMillion:10}]))}),
  loadInputs:async()=>({canonical,manifest,published:[]}),
  send:async({anchor,body})=>{(called[anchor]??=[]).push(body);return {state:'unknown'};}};
}
test('a 131-fixture weekend plans a bounded first wave without treating deferrals as done',async()=>{
 const k=fixture();k.ack();
 const called={}, result=await runPicksWave(wave(k,131,called));
 assert.equal(result.pregameAtPlan.expected,655);
 assert.equal(result.pregameAtPlan.totals.eligibleMissing,655);
 assert.ok(result.deferredBatches>0);
 assert.equal(Object.keys(called).length,5);
 assert.equal(result.calls,result.ambiguous);
 assert.ok(k.sql.prepare('SELECT SUM(max_cents) n FROM desk_model_budget_reservations').get().n<=35);
});
test('a falsely ready collector still cannot make a call without independent durable proof',async()=>{
 const k=fixture(),called={};
 const result=await runPicksWave(wave(k,1,called));
 assert.equal(result.calls,0);
 assert.equal(result.blocked,5);
 assert.deepEqual(called,{});
});
test('same-day mode covers only live deadlines and is one claim per Pacific day',async()=>{
 const k=fixture(),now=Date.parse('2026-12-13T14:00:00Z');k.ack(now);
 const args=wave(k,3);
 const input=await args.loadInputs();
 input.manifest.observedAt=new Date(now-500).toISOString();
 const past=new Date(now-100).toISOString();
 input.canonical[0].startsAt=past;input.manifest.fixtures[0].startsAt=past;
 const opts={...args,mode:'today',clock:()=>now,loadInputs:async()=>input,
  authorizeReadiness:async ctx=>{
   const r=await args.authorizeReadiness();for(const a of Object.values(r.rates))a.verifiedUntil=now+300000;
   return {...r,day:ctx.budgetDay};
  }};
 const r=await runPicksWave(opts);
 assert.equal(r.pregameAtPlan.expected,10);
 assert.equal(r.calls,5);
 assert.equal((await runPicksWave(opts)).calls,undefined);
 assert.equal(k.sql.prepare('SELECT COUNT(*) n FROM desk_model_attempt_events').get().n,5);
});
test('primary and repair both hold unknown seats created by a different recovery mode',async()=>{
 const k=fixture();k.ack();
 for(const anchor of Object.keys(MODELS)){
  const id='historic:'+anchor;
  assert.equal(await k.reserve(id,'picks',1),true);
  k.sql.prepare("INSERT INTO desk_picks_batches(id,target_day,wave,anchor,state,request_ids) VALUES(?,?, 'recovery',?,'unknown',?)").run(id,target,anchor,'["nba-000"]');
 }
 const called={}, result=await runPicksWave(wave(k,1,called));
 assert.equal(result.pregameAtPlan.totals.unknown,5);
 assert.equal(result.state,'no_missing_eligible');
 assert.deepEqual(called,{});
});
test('a cross-wave hold that lands after planning still blocks the actual provider',async()=>{
 const k=fixture();k.ack();
 assert.equal(await k.reserve('other:dot','picks',1),true);
 k.sql.prepare("INSERT INTO desk_picks_batches(id,target_day,wave,anchor,state,request_ids) VALUES(?,?,'recovery','dot','resolved','[]')").run('other:dot',target);
 const prepare=k.db.prepare.bind(k.db);
 const db={...k.db,prepare(sql){
  const prepared=prepare(sql);
  if(!sql.startsWith('INSERT INTO desk_picks_batches'))return prepared;
  return {bind(...args){
   const bound=prepared.bind(...args);
   return {...bound,async first(){
    const result=await bound.first();
    if(args[3]==='dot')k.sql.prepare('INSERT INTO desk_picks_slot_holds VALUES(?,?,?,?)').run(target,'nba-000','dot','other:dot');
    return result;
   }};
  }};
 }};
 const called={}, input=wave(k,1,called);
 const result=await runPicksWave({...input,db});
 assert.equal(result.calls,4);
 assert.equal(result.blocked,1);
 assert.equal(called.dot,undefined);
 assert.equal(k.sql.prepare("SELECT batch_id FROM desk_picks_slot_holds WHERE anchor='dot'").get().batch_id,'other:dot');
});
