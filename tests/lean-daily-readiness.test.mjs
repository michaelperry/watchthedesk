import assert from 'node:assert/strict';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {leanRatesFingerprint,verifiedRecurringReadiness} from '../lib/lean-daily-readiness.mjs';
import {leanScheduledWindow} from '../lib/lean-daily-job.mjs';
import {leanDailyOperationsRoute} from '../worker/lean-daily-operations.mjs';

const instant=s=>Date.parse(s);
const winter=instant('2026-12-09T14:00:00Z'),day2=instant('2026-12-10T14:02:00Z'),canary=instant('2026-12-08T14:01:00Z');
const secret='test-readiness-only-0123456789abcdef';
const models={dot:'gpt-6.2-sol',grok:'grok-4.7',muse:'muse-wonder-1.0',claude:'claude-fable-5-2',neon:'gemini-4-neon'};
const ratesText=JSON.stringify(Object.fromEntries(Object.entries(models).map(([id,model])=>[id,{model,inputDollarsPerMillion:10,outputDollarsPerMillion:20,verifiedUntil:day2+720000}]))),policy='approved-collector-v1';
const root=new URL('../drizzle/',import.meta.url);
function kit(){
 const sql=new DatabaseSync(':memory:');
 for(const f of ['0009_lean_daily_simulator.sql','0010_lean_recurring_readiness.sql'])sql.exec(readFileSync(new URL(f,root),'utf8'));
 sql.prepare("INSERT INTO desk_lean_daily_editions VALUES('2026-12-08','verified-canary',?,?,?,?)").run(canary-1000,canary,'{}','unused');
 const db={prepare:s=>({bind:(...a)=>({first:async()=>sql.prepare(s).get(...a)})})};
 const attest=(day,now,over={})=>{
  const row={checked:now-1000,expires:now+120000,source:policy,rates:leanRatesFingerprint(ratesText),budget:'all-desk-metered',canaryId:'verified-canary',...over};
  sql.prepare('INSERT OR REPLACE INTO desk_lean_daily_readiness VALUES(?,?,?,?,?,?,?)').run(day,row.checked,row.expires,row.source,row.rates,row.budget,row.canaryId);
 };
 return {db,attest};
}
test('Pacific runner window stays at 6 a.m. through PST/PDT',()=>{
 for(const t of ['2026-12-09T14:00:00Z','2026-12-09T14:04:59Z','2026-06-09T13:00:00Z','2026-03-08T13:00:00Z','2026-11-01T14:00:00Z'])assert.equal(leanScheduledWindow(instant(t)),true,t);
 for(const t of ['2026-12-09T13:59:59Z','2026-12-09T14:05:00Z','2026-06-09T14:00:00Z','2026-06-09T12:59:00Z'])assert.equal(leanScheduledWindow(instant(t)),false,t);
});
test('fresh approved capture policy and exact rates are bound to that Pacific day',async()=>{
 const {db,attest}=kit();
 const check=(now,over={})=>verifiedRecurringReadiness(db,{now,sourcePolicyId:policy,ratesText,...over});
 assert.equal(await check(winter),false);
 attest('2026-12-09',winter);assert.equal(await check(winter),true);assert.equal(await check(day2),false);
 attest('2026-12-10',day2);assert.equal(await check(day2),true);
 assert.equal(await check(day2,{sourcePolicyId:'new-collector-v2'}),false);
 assert.equal(await check(day2,{ratesText:'changed'}),false);
 attest('2026-12-10',day2,{expires:day2+89999});assert.equal(await check(day2),false);
 attest('2026-12-10',day2,{checked:day2+1000});assert.equal(await check(day2),false);
 attest('2026-12-10',day2,{canaryId:'missing'});assert.equal(await check(day2),false);
});
test('scheduled route cannot reuse one-off day or prior day readiness, but accepts new verified day with env unchanged',async()=>{
 const {db,attest}=kit(), reached=[];
 const env={DB:db,DESK_SCENARIO_RUNNER_SECRET:secret,DESK_DAILY_MODE:'lean-v1',DESK_LEAN_DAILY_INFERENCE_ENABLED:'1',
  DESK_LEAN_DAILY_READY_DAY:'2026-12-09',DESK_LEAN_DAILY_ONE_OFF_DAY:'2026-12-09',DESK_LEAN_DAILY_SCHEDULE_ENABLED:'1',
  DESK_LEAN_DAILY_RATE_CEILINGS:ratesText,DESK_LEAN_DAILY_CAPTURE_POLICY_ID:policy};
 const invoke=async(now,{mode='scheduled',over={}}={})=>{
  const r=await leanDailyOperationsRoute(new Request('https://watchthedesk.com/api/desk-scenario/runner/lean-daily',{method:'POST',headers:{authorization:'Bearer '+secret,'content-type':'application/json'},
   body:JSON.stringify({mode,captured:{createdAt:new Date(now).toISOString(),quotes:[],evidence:[]}})}),{...env,...over},
   {clock:()=>now,getProviders:()=>assert.fail('no provider keys'),get:()=>assert.fail('no network'),
    runJob:async args=>{reached.push(args.mode);return {state:'unavailable',code:'no_model_test'};}});
  return (await r.json()).code;
 };
 assert.equal(await invoke(winter), 'production_not_ready');
 assert.equal(await invoke(winter,{mode:'one-off'}),'no_model_test');
 attest('2026-12-09',winter);
 assert.equal(await invoke(winter),'no_model_test');
 assert.equal(await invoke(day2),'production_not_ready');
 assert.equal(await invoke(day2,{mode:'one-off'}),'invocation_not_enabled');
 attest('2026-12-10',day2);
 assert.equal(await invoke(day2),'no_model_test');
 assert.equal(await invoke(day2,{over:{DESK_SCENARIO_DAILY_ENABLED:'1'}}),'production_not_ready');
 assert.equal(await invoke(day2+3*60000),'outside_schedule');
 assert.deepEqual(reached,['one-off','scheduled','scheduled']);
});
