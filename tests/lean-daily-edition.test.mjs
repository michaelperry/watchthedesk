import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {LEAN_DAILY_SCOPE} from '../lib/lean-daily-scope.mjs';
import {LEAN_BUDGET_SCHEMA,reserveDeskBudget} from '../lib/lean-daily-budget.mjs';
import {LEAN_EDITION_SCHEMA,buildLeanEdition,saveLeanEdition,readCurrentLeanEdition} from '../lib/lean-daily-edition.mjs';

const at=Date.parse('2026-12-08T14:00:00Z'),now=at+25000,iso=x=>new Date(x).toISOString(),h=3600000;
const models={dot:'gpt-6.2-sol',grok:'grok-4.7',muse:'muse-wonder-1.0',claude:'claude-fable-5-2',neon:'gemini-4-neon'};
const source='https://example.test/official';
function make(){
 const quotes=['Over','Under'].map((outcome,i)=>({marketId:'m',tokenId:'t'+i,eventId:'e',league:'nfl',kind:'Player props',sportsMarketType:'passing_yards',question:'Player 250.5 passing yards',outcome,startsAt:iso(at+h),fundable:true,fee:{rate:.02,exponent:1},matchedSources:[source],book:{observedAt:iso(at-1000),asks:[{price:i?.1:.9,size:300}],minSize:1}}));
 const packet={options:{stake:250,hours:72,universe:LEAN_DAILY_SCOPE},coverage:{universe:LEAN_DAILY_SCOPE,windowStartsAt:iso(at),windowEndsAt:iso(at+72*h),shortlistMarkets:1,shortlistOutcomes:2},quotes};
 const results=Object.entries(models).map(([id,model])=>{
  const pass=id==='grok',pick={tokenId:'t0',probability:pass?.88:.92,sources:[source],quote:quotes[0]};
  return {id,status:'complete',selectionConfirmed:true,receipt:{requestedModel:model,servedModel:model,responseId:'private-receipt',usage:{input_tokens:10}},ballot:{decision:pass?'pass':'allocate',reason:'Test rationale.',underMinimumReason:'No more supported positions at acceptable prices.',bestPick:pick,plays:pass?[]:[{...pick,stake:10,expectedProfit:99}]}};
 });
 return {status:'complete',requestId:'first',packet,results};
}
test('publishes five modeled decisions and recomputes funded returns net of fees',()=>{
 const ed=buildLeanEdition(make(),{id:'first',now});
 assert.equal(ed.anchors.length,5);assert.equal(ed.markets.length,2);
 assert.equal(ed.anchors[0].plays[0].winProbability,.92);
 assert.ok(ed.anchors[0].plays[0].expectedRoi>0&&ed.anchors[0].plays[0].expectedRoi<.03);
 assert.equal(ed.anchors[1].decision,'pass');assert.deepEqual(ed.anchors[1].plays,[]);
 assert.equal(ed.anchors[1].watchlistCandidate.winProbability,.88);assert.equal(ed.anchors[1].cash,250);
 assert.doesNotMatch(JSON.stringify(ed),/private-receipt|input_tokens|"book"/);
});
test('rejects partial, wrongly served, stale, out-of-window and legacy runs',()=>{
 for(const mutate of [
  a=>a.results.pop(),a=>a.results[1].receipt.servedModel='substitute',a=>a.packet.options.operatorQA=true,
  a=>a.packet.quotes[0].book.observedAt=iso(at-90000),a=>a.packet.quotes[0].startsAt=iso(at+73*h),
  a=>a.results[1].ballot.bestPick.sources=[],a=>a.results[0].ballot.plays[0].probability=.89,
  a=>a.requestId='other',
 ]){
  const a=make();mutate(a);assert.throws(()=>buildLeanEdition(a,{id:'first',now}));
 }
 assert.throws(()=>buildLeanEdition(make(),{id:'first',now:at+10*h}));
});
test('storage demands same-day reservation, allows one write, and refuses tampering and yesterday',async()=>{
 const sql=new DatabaseSync(':memory:');sql.exec(LEAN_BUDGET_SCHEMA+LEAN_EDITION_SCHEMA);
 const db={prepare:s=>({bind:(...a)=>({first:async()=>sql.prepare(s).get(...a)})})};
 const run=make();
 assert.equal(await saveLeanEdition(db,run,{id:'first',now}),null);
 assert.ok(await reserveDeskBudget(db,{id:'first',kind:'lean-daily',now:at,maxCents:100}));
 const saved=await saveLeanEdition(db,run,{id:'first',now});assert.ok(saved);
 assert.equal(await saveLeanEdition(db,run,{id:'first',now}),null);
 assert.deepEqual(await readCurrentLeanEdition(db,now+1000),saved);
 assert.equal(await readCurrentLeanEdition(db,now+24*h),null);
 sql.exec("UPDATE desk_lean_daily_editions SET snapshot='{}'");
 assert.equal(await readCurrentLeanEdition(db,now+1000),null);
});

test('one-off rehearsal runs five stubs once, publishes to isolated storage and reads it back',async()=>{
 const {runLeanEditionJob}=await import('../lib/lean-daily-job.mjs');
 const sql=new DatabaseSync(':memory:');sql.exec(LEAN_BUDGET_SCHEMA+LEAN_EDITION_SCHEMA);
 const db={prepare:s=>({bind:(...a)=>({first:async()=>sql.prepare(s).get(...a)})})};
 let captured=0;const calls=[];
 const frame=make();
 const options={db,enabled:true,authorizeInvocation:async()=>true,checkDeploymentReadiness:async()=>true,clock:()=>at,mode:'one-off',
  capture:async()=>{captured++;return {...frame.packet,createdAt:iso(at),evidence:[{source}],
   players:[{id:'verified-player'}],quotes:frame.packet.quotes.map(q=>({...q,playerEvidenceId:'verified-player',playerSources:[source],propSample:{games:12}}))}},
  prepare:id=>({id,model:models[id],body:'{}',outputTokens:100,maxCents:1}),
  dispatch:async plan=>{calls.push(plan.id);return frame.results.find(r=>r.id===plan.id);}
 };
 for(const [override,code] of [
  [{authorizeInvocation:async()=>false},'unauthorized'],
  [{checkDeploymentReadiness:async()=>false},'production_not_ready'],
  [{mode:'scheduled',clock:()=>at+5*60000},'outside_schedule'],
  [{capture:async()=>({...frame.packet,createdAt:iso(at-1000)})},'capture_unavailable'],
 ]) assert.deepEqual(await runLeanEditionJob({...options,...override}),{state:'unavailable',code});
 assert.equal(captured,0);assert.equal(calls.length,0);
 const first=await runLeanEditionJob(options);
 assert.equal(first.state,'published');assert.equal(first.anchors,5);
 const again=await runLeanEditionJob(options);
 assert.deepEqual(again,{state:'already_published',editionId:first.editionId});
 assert.equal(captured,1);assert.equal(calls.length,5);
 const published=await readCurrentLeanEdition(db,at);
 assert.equal(published.anchors[1].staked,0);assert.equal(published.anchors[1].cash,250);
});

test('public reader serves the migrated isolated DB without starting generation or exposing private fields',async()=>{
 const {readFileSync}=await import('node:fs');
 const {leanDailyReadRoute}=await import('../worker/lean-daily-read.mjs');
 const migration=readFileSync(new URL('../drizzle/0009_lean_daily_simulator.sql',import.meta.url),'utf8');
 const sql=new DatabaseSync(':memory:');sql.exec(migration);sql.exec(migration);
 const db={prepare:s=>({bind:(...a)=>({first:async()=>sql.prepare(s).get(...a)})})};
 let fetches=0;const get=(method='GET',time=now,url='/api/desk-daily/v1/latest')=>{
  fetches++;
  return leanDailyReadRoute(new Request('https://watchthedesk.com'+url,{method}),{DB:db},time);
 };
 assert.equal(get('GET',now,'/api/desk-daily/latest'),undefined);
 assert.equal((await get('POST')).status,405);
 assert.equal((await (await get()).json()).edition,null);
 assert.ok(await reserveDeskBudget(db,{id:'first',kind:'lean-daily',now:at,maxCents:100}));
 await saveLeanEdition(db,make(),{id:'first',now});
 const ready=await get(),body=await ready.json();
 assert.equal(ready.headers.get('Cache-Control'),'private, no-store');
 assert.equal(body.state,'published');assert.equal(body.edition.scopeVersion,LEAN_DAILY_SCOPE);
 assert.equal(body.edition.anchors.length,5);
 assert.doesNotMatch(JSON.stringify(body),/receipt|input_tokens|"book"/);
 assert.equal((await (await get('GET',now+24*h)).json()).edition,null);
 assert.equal(sql.prepare('SELECT COUNT(*) c FROM desk_model_budget_reservations').get().c,1);
 assert.equal(fetches,5);
});

test('complete publisher preserves eight funded markets and validates total cash',()=>{
 const run=make(),template=run.packet.quotes;
 run.packet.quotes=Array.from({length:8},(_,i)=>template.map(q=>({...q,marketId:'m'+i,tokenId:q.tokenId+'-'+i,question:q.question+' '+i,eventId:'e'+i}))).flat();
 Object.assign(run.packet.coverage,{shortlistMarkets:8,shortlistOutcomes:16});
 for(const r of run.results){
  const plays=run.packet.quotes.filter(q=>q.outcome==='Over').map(q=>({tokenId:q.tokenId,quote:q,probability:.93,stake:10,sources:[source]}));
  r.ballot={...r.ballot,decision:'allocate',underMinimumReason:null,bestPick:plays[0],plays};
 }
 const ed=buildLeanEdition(run,{id:'first',now});
 assert.equal(ed.anchors.every(a=>a.plays.length===8&&a.staked===80&&a.cash===170),true);
 run.results[0].ballot.plays[0].stake=181;
 assert.throws(()=>buildLeanEdition(run,{id:'first',now}),/bankroll/);
});

test('conditional twenty-five target keeps justified small allocations intact and cannot silently underfund',()=>{
 const run=make(), opts={id:'first',now};
 const ed=buildLeanEdition(run,opts);
 assert.equal(ed.paperAllocationTarget,25);
 assert.equal(ed.anchors[0].staked,10);
 assert.match(ed.anchors[0].underMinimumReason,/supported positions/);
 assert.equal(ed.anchors[1].decision,'pass');assert.equal(ed.anchors[1].staked,0);
 delete run.results[0].ballot.underMinimumReason;
 assert.throws(()=>buildLeanEdition(run,opts),/spending explanation/);
 run.results[0].ballot.plays[0].stake=25;
 run.results[0].ballot.underMinimumReason=null;
 assert.equal(buildLeanEdition(run,opts).anchors[0].staked,25);
});

test('95¢ executable ask with 68% forecast, or no probability, cannot deploy cash',()=>{
 for(const probability of [.68,null]){
  const run=make(),r=run.results[2],quote=run.packet.quotes[0];
  quote.book.asks[0].price=.95;
  for(const other of run.results)if(other.ballot.decision==='allocate')other.ballot.plays[0].probability=.97;
  Object.assign(r.ballot,{decision:'pass',plays:[],bestPick:{...r.ballot.bestPick,probability}});
  const a=buildLeanEdition(run,{id:'first',now}).anchors[2];
  assert.equal(a.watchlistCandidate.winProbability,probability);
  assert.equal(a.staked,0);assert.equal(a.cash,250);assert.deepEqual(a.plays,[]);
  assert.equal('expectedRoi' in a.watchlistCandidate,false);
 }
});

test('authenticated lean route refuses spend, then completes once and agrees with the public reader',async()=>{
 const {readFileSync}=await import('node:fs');
 const {leanDailyOperationsRoute}=await import('../worker/lean-daily-operations.mjs');
 const {leanDailyReadRoute,readDailyWithLean}=await import('../worker/lean-daily-read.mjs');
 const sql=new DatabaseSync(':memory:');
 sql.exec(readFileSync(new URL('../drizzle/0009_lean_daily_simulator.sql',import.meta.url),'utf8'));
 sql.exec('CREATE TABLE desk_public_runs(id TEXT, active INTEGER)');
 const db={prepare:s=>({bind:(...a)=>({first:async()=>sql.prepare(s).get(...a)}),first:async()=>sql.prepare(s).get()})};
 const secret='unit-tests-only-0123456789abcdef';
 const rate=Object.fromEntries(Object.entries(models).map(([a,model])=>[a,{model,verifiedUntil:at+3600000,inputDollarsPerMillion:5,outputDollarsPerMillion:15}]));
 const cfg={DB:db,DESK_SCENARIO_RUNNER_SECRET:secret,DESK_DAILY_MODE:'lean-v1',DESK_LEAN_DAILY_INFERENCE_ENABLED:'1',
  DESK_LEAN_DAILY_READY_DAY:'2026-12-08',DESK_LEAN_DAILY_ONE_OFF_DAY:'2026-12-08',DESK_LEAN_DAILY_RATE_CEILINGS:JSON.stringify(rate)};
 const frame=make(),captured={...frame.packet,createdAt:iso(at-1000),evidence:[{source}],players:[{id:'verified-player'}],
  quotes:frame.packet.quotes.map(q=>({...q,playerEvidenceId:'verified-player',playerSources:[source],propSample:{games:12}}))};
 const calls=[];let perCall=15;
 const route=async({env=cfg,auth=secret,body={mode:'one-off',captured},method='POST'}={})=>{
  const request=new Request('https://watchthedesk.com/api/desk-scenario/runner/lean-daily',{
   method,headers:{Authorization:'Bearer '+auth,'Content-Type':'application/json'},...(method==='POST'?{body:JSON.stringify(body)}:{})});
  const res=await leanDailyOperationsRoute(request,env,{clock:()=>at,getProviders:async()=>({}),makeAdapter:()=>({
   prepare:id=>({id,model:models[id],body:'{}',outputTokens:100,maxCents:perCall}),
   dispatch:async p=>{calls.push(p.id);return frame.results.find(x=>x.id===p.id);}
  })});return res.json();
 };
 assert.equal((await route({auth:'wrong'})).code,'unauthorized');
 assert.equal((await route({method:'GET'})).code,'method_not_allowed');
 assert.equal((await route({env:{...cfg,DESK_LEAN_DAILY_INFERENCE_ENABLED:'0'}})).code,'disabled');
 assert.equal((await route({env:{...cfg,DESK_SCENARIO_DAILY_ENABLED:'1'}})).code,'production_not_ready');
 assert.equal((await route({env:{...cfg,DESK_LEAN_DAILY_RATE_CEILINGS:'null'}})).code,'unverified_rate_ceilings');
 assert.equal((await route({body:{mode:'scheduled',captured}})).code,'invocation_not_enabled');
 assert.equal((await route({body:{mode:'one-off',captured:{...captured,createdAt:iso(at-15000)}}})).code,'capture_unavailable');
 const req=new Request('https://watchthedesk.com/api/desk-daily/latest');
 assert.equal((await (await readDailyWithLean(req,cfg,()=>assert.fail('legacy fallback'),at)).json()).state,'unavailable');
 perCall=21;assert.equal((await route()).code,'edition_budget_limit');
 assert.equal(calls.length,0);assert.equal(sql.prepare('SELECT count(*) count FROM desk_model_budget_reservations').get().count,0);
 perCall=15;
 const results=await Promise.all([route(),route()]);
 assert.equal(results.filter(r=>r.state==='published').length,1);
 assert.equal(calls.length,5);assert.equal((await route()).state,'already_published');
 assert.equal(calls.length,5);
 const read=await leanDailyReadRoute(new Request('https://watchthedesk.com/api/desk-daily/v1/latest'),cfg,at);
 const publicData=await read.json();assert.equal(publicData.state,'published');assert.equal(publicData.edition.anchors.length,5);
 assert.equal(publicData.edition.id,results.find(r=>r.state==='published').editionId);
 assert.doesNotMatch(JSON.stringify(publicData),/private-receipt|input_tokens|verified-player/);
});
