import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {LEAN_BUDGET_SCHEMA,LEAN_ATTEMPT_SCHEMA,reserveDeskBudget,budgetDay} from '../../lib/sportsbook-paper/budget.mjs';
import {MODELS,PICKS_STORAGE_SQL,picksRequest,picksWindow,runPicksWave} from './coordinator.mjs';

const start=Date.parse('2026-12-09T02:07:00Z'),target='2026-12-09';
const repair=start+2*3600000,tip=Date.parse('2026-12-09T16:00:00Z');
const source='https://www.ncaa.com/game/1';
function setup(){
 const sql=new DatabaseSync(':memory:');sql.exec(LEAN_BUDGET_SCHEMA+LEAN_ATTEMPT_SCHEMA+PICKS_STORAGE_SQL);
 sql.exec("CREATE TABLE desk_budget_cutover(day TEXT PRIMARY KEY,verified_ms INTEGER,expires_ms INTEGER,evidence_sha256 TEXT,historical_max_cents INTEGER,sources_isolated INTEGER)");
 const attest=(at,spend=0)=>sql.prepare('INSERT OR REPLACE INTO desk_budget_cutover VALUES (?,?,?,?,?,1)').run(budgetDay(at),at-1,at+300000,'a'.repeat(64),spend);
 attest(start);
 const db={
  prepare(s){return {bind(...args){return {execute:()=>sql.prepare(s).run(...args),first:async()=>sql.prepare(s).get(...args),all:async()=>({results:sql.prepare(s).all(...args)})}}}},
  async batch(ops){sql.exec('BEGIN');try{const x=ops.map(o=>o.execute());sql.exec('COMMIT');return x;}catch(e){sql.exec('ROLLBACK');throw e;}}
 };
 const canonical=[{id:'ncaam-1',startsAt:new Date(tip).toISOString(),awayCode:'VIS',homeCode:'HOME',league:'NCAAM',source}];
 let t=start,called=[];
 const clock=()=>t;
 const send=async ({anchor,body})=>{
  called.push(anchor);
  if(anchor==='dot')assert.equal(Object.hasOwn(JSON.parse(body),'prompt_cache_options'),false);
  return {state:'complete',model:MODELS[anchor],requestId:'req-1'+anchor,usage:{input_tokens:5},text:'[["ncaam-1","HOME",65,75,"Home has the stronger record."]]'}
 };
 const loadInputs=async function(){
  return {canonical,manifest:{datePT:target,observedAt:new Date(t-1000).toISOString(),expectedFixtures:1,fixtures:[{fixtureId:'ncaam-1',away:'VIS',home:'HOME',startsAt:canonical[0].startsAt,league:'NCAAM',facts:['Visitor 4-6; home 8-2.'],sources:[source]}]},publishedKeys:[]};
 };
 const authorizeReadiness=async ({budgetDay})=>({ready:true,day:budgetDay,budgetScope:'all-desk-metered',rates:Object.fromEntries(Object.entries(MODELS).map(([k,model])=>[k,{model,inputDollarsPerMillion:10,outputDollarsPerMillion:20,verifiedUntil:repair+3600000}]))});
 // This is fixture-only policy evidence, never included in a deployed module.
 const verifyBillableBound=({model,endpoint,bodySha256})=>({model,endpoint,bodySha256,policyId:'test-only',maxCents:10,verifiedUntil:repair+3600000});
 const args={db,enabled:true,clock,authorizeReadiness,verifyBillableBound,loadInputs,send};
 return {sql,db,called,canonical,args,time:v=>{t=v;attest(v);}};
}
test('today runs only toward tomorrow, in Pacific time across DST and year rollover',()=>{
 assert.deepEqual(picksWindow(start),{wave:'primary',today:'2026-12-08',target});
 assert.equal(picksWindow(repair).wave,'repair');
 assert.equal(picksWindow(Date.parse('2026-12-09T09:00:00Z')).wave,null);
 assert.deepEqual(picksWindow(Date.parse('2027-01-01T02:07:00Z')),{wave:'primary',today:'2026-12-31',target:'2027-01-01'});
 assert.deepEqual(picksWindow(Date.parse('2026-06-09T01:07:00Z')),{wave:'primary',today:'2026-06-08',target:'2026-06-09'});
});
test('competing jobs claim one wave and persist five real-or-stub receipt rows once',async()=>{
 const k=setup(), res=await Promise.all([runPicksWave(k.args),runPicksWave(k.args)]);
 assert.equal(res.find(x=>x.state==='staged_not_public').accepted,5);
 assert.equal(res.find(x=>x.state==='unavailable').reason,'wave_already_claimed');
 assert.equal(k.called.length,5);
 assert.equal(k.sql.prepare('SELECT count(*) n FROM desk_picks_inbox').get().n,5);
 k.time(repair);
 assert.equal((await runPicksWave(k.args)).state,'no_missing_eligible');
 assert.equal(k.called.length,5);
});
test('repair retries one known receipt gap, but never crash or transport ambiguity',async()=>{
 const k=setup();
 const first=await runPicksWave({...k.args,send:async row=>{
  if(row.anchor==='dot')return {state:'unaccepted',code:'http_400'};
  if(row.anchor==='neon')throw Error('timeout');
  return k.args.send(row);
 }});
 assert.deepEqual([first.calls,first.accepted,first.ambiguous],[5,3,1]);
 k.time(repair);
 const second=await runPicksWave(k.args);
 assert.deepEqual([second.calls,second.accepted],[1,1]);
 assert.equal(k.sql.prepare('SELECT count(*) n FROM desk_picks_inbox WHERE anchor=\'neon\'').get().n,0);
 assert.equal(k.sql.prepare('SELECT count(*) n FROM desk_model_budget_reservations').get().n,6);
});
test('rejects missing budget authority, schedule/pair mismatch and wave cost before inference',async()=>{
 const k=setup();
 assert.equal((await runPicksWave({...k.args,authorizeReadiness:()=>({ready:false})})).reason,'readiness_unavailable');
 assert.equal((await runPicksWave({...k.args,maxWaveCents:1})).reason,'wave_cost_limit');
 assert.equal((await runPicksWave({...k.args,loadInputs:async c=>{const r=await k.args.loadInputs(c);r.manifest.fixtures[0].away='WRONG';return r;}})).reason,'source_or_readiness_invalid');
 assert.equal(k.called.length,0);
 assert.equal(k.sql.prepare('SELECT count(*) n FROM desk_picks_waves').get().n,0);
});
test('shared budget is atomically enforced for each batch',async()=>{
 const k=setup();
 assert.equal(await reserveDeskBudget(k.db,{id:'simulator-test',kind:'lean-daily',now:start,maxCents:1000}),true);
 const first=await runPicksWave(k.args);
 assert.deepEqual([first.calls,first.blocked,first.accepted],[0,5,0]);
});
test('receipt requires exact served model, consistent score and pretip receipt',async()=>{
 const k=setup();
 const first=await runPicksWave({...k.args,send:async row=>{
  const r=await k.args.send(row);
  if(row.anchor==='neon')return {...r,model:'other'};
  if(row.anchor==='muse')return {...r,text:r.text.replace('HOME','VIS')};
  return r;
 }});
 assert.equal(first.accepted,3);
 const late=setup(), out=await runPicksWave({...late.args,send:async row=>{const r=await late.args.send(row);late.time(tip);return r;}});
 assert.equal(out.accepted,0);
});
const counts=(p,s,u,m)=>({public:p,staged:s,unknown:u,eligibleMissing:m});
function inputsFor(k, anchors){
 return async c=>{
  const input=await k.args.loadInputs(c);
  input.published=anchors.map(anchor=>({anchor,id:'ncaam-1',away:'VIS',home:'HOME',
     winner:'HOME',awayScore:65,homeScore:75,receivedAt:new Date(start).toISOString()}));
  return input;
 };
}
test('all public, all staged, and all unknown are distinct with zero duplicate calls',async()=>{
 const all=Object.keys(MODELS);
 const publicOnly=setup();
 publicOnly.time(repair);
 const a=await runPicksWave({...publicOnly.args,loadInputs:inputsFor(publicOnly,all)});
 const staged=setup();
 await runPicksWave(staged.args);
 staged.time(repair);
 const b=await runPicksWave(staged.args);
 const unknown=setup();
 await runPicksWave({...unknown.args,send:async()=>({state:'unknown'})});
 unknown.time(repair);
 const c=await runPicksWave(unknown.args);
 for(const [result,expected] of [[a,counts(5,0,0,0)],[b,counts(0,5,0,0)],[c,counts(0,0,5,0)]]){
  assert.equal(result.state,'no_missing_eligible');
  assert.equal(result.pregameAtPlan.expected,5);
  assert.deepEqual(result.pregameAtPlan.totals,expected);
 }
 assert.deepEqual([publicOnly.called.length,staged.called.length,unknown.called.length],[0,5,0]);
});
test('mixed statuses count exactly once and only retry genuinely eligible slots',async()=>{
 const k=setup();
 await runPicksWave({...k.args,send:async row=>{
  if(row.anchor==='neon')return {state:'unknown'};
  if(row.anchor==='dot'||row.anchor==='grok')return {state:'unaccepted'};
  return k.args.send(row);
 }});
 k.time(repair);
 const out=await runPicksWave({...k.args,loadInputs:inputsFor(k,['muse','grok'])});
 assert.equal(out.calls,1);
 assert.deepEqual(out.pregameAtPlan.totals,counts(2,1,1,1));
 assert.deepEqual(out.pregameAtPlan.byAnchor,{
  dot:counts(0,0,0,1),grok:counts(1,0,0,0),muse:counts(1,0,0,0),
  claude:counts(0,1,0,0),neon:counts(0,0,1,0),
 });
 assert.deepEqual(k.called.toSorted(),['claude','dot','muse']);
});
test('staged-only repair can publish valid receipts without new calls and requires readback',async()=>{
 const {releasePicksInbox}=await import('./release.mjs');
 const k=setup(); await runPicksWave(k.args); k.time(repair);
 const repairRun=await runPicksWave(k.args);
 assert.deepEqual(repairRun.pregameAtPlan.totals,counts(0,5,0,0));
 let posted=[];
 const opts={db:k.db,target,canonical:k.canonical,clock:k.args.clock,publicKeys:[],
  publish:async o=>{assert.equal(o.mustBeBefore,tip);posted=o.picks;return {accepted:true};}};
 assert.deepEqual(await releasePicksInbox({...opts,readPublished:async()=>posted}),
  {state:'published_and_verified',staged:5,verified:5});
 assert.equal(k.called.length,5);
 assert.equal((await releasePicksInbox({...opts,readPublished:async()=>[]})).state,'published_readback_mismatch');
 k.time(tip);
 assert.equal((await releasePicksInbox({...opts,readPublished:async()=>posted})).state,'nothing_to_publish');
});
