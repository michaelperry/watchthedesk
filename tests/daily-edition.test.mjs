import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import fs from 'node:fs';
import {dailyClock,dailyExpiry,DAILY_OPTIONS,DAILY_SCOPE,dailyRunReady,dailyEditionTick,dailyEditionRoute,loadEdition,isEditionReady} from '../worker/daily-edition.mjs';
import {scenarioPublicRoute} from '../worker/scenario-public.mjs';
import {validateBallot} from '../lib/desk-scenario.mjs';
import {compactResult} from '../worker/scenario-production.mjs';
const NOW=Date.parse('2026-12-08T14:00:00Z'),IDS=['dot','grok','muse','claude','neon'];
function fixture(){const c=new DatabaseSync(':memory:');c.exec(fs.readFileSync(new URL('../drizzle/0007_daily_edition.sql',import.meta.url),'utf8'));return {conn:c,prepare(sql){const s=c.prepare(sql);return {bind(...a){return {run:async()=>s.run(...a),first:async()=>s.get(...a)||null,all:async()=>({results:s.all(...a)})}}}}};}
function ballot(allocate=false){
 const source='https://www.espn.com/nfl/game/_/gameId/1',quote={tokenId:'home-token',marketId:'fixture-market',question:'Home vs. Away',outcome:'Home',kind:'Teams',fundable:true,matchedSources:[source],fee:{rate:.05,exponent:1},book:{asks:[{price:.4,size:1000}],minSize:0}};
 const pick={tokenId:quote.tokenId,probability:allocate?0.6:null,reason:'The supplied fixture evidence supports this candidate.',risk:'Participation and matchup uncertainty remain.',sources:[source]};
 const value=validateBallot({decision:allocate?'allocate':'pass',reason:allocate?'Positive expected return after the captured fees.':'The supplied evidence cannot justify an edge after fees.',risk:pick.risk,bestPick:pick,plays:allocate?[{...pick,stake:100}]:[]},{options:{...DAILY_OPTIONS},pilot:true,quotes:[quote],evidence:[{source}],players:[]});
 return compactResult({ballot:value}).ballot;
}
function report(id){return {id,status:'completed',createdAt:new Date(NOW).toISOString(),options:{...DAILY_OPTIONS},progress:{capture:{done:5,total:5,failed:0}},packet:{createdAt:new Date(NOW).toISOString(),coverage:{universe:DAILY_SCOPE,discoveryComplete:true,accountingComplete:true,accountedOutcomes:600,eligibleOutcomes:600,allAgentsComplete:true,allInputProvided:true,providedComplete:true,modelSuppliedOutcomes:600,agentModels:Object.fromEntries(IDS.map(id=>[id,id+'-native']))}},results:IDS.map(id=>({id,status:'complete',selectionConfirmed:true,providedCoverage:{complete:true,allInputProvided:true,providedOutcomes:600},receipt:{requestedModel:id+'-native',servedModel:id+'-native',responseId:'native-'+id,usage:{input_tokens:100,output_tokens:100}},ballot:ballot()}))};}
test('Pacific schedule respects DST and next local midnight',()=>{
 assert.deepEqual(dailyClock(NOW),{date:'2026-12-08',minutes:360});assert.equal(dailyClock(Date.parse('2026-07-08T13:30:00Z')).minutes,390);
 assert.equal(dailyExpiry('2026-03-08'),'2026-03-09T07:00:00.000Z');assert.equal(dailyExpiry('2026-11-01'),'2026-11-02T08:00:00.000Z');assert.throws(()=>dailyExpiry('2026-02-31'));
});
test('concurrent morning ticks reserve exactly one stable run; complete all five publishes immutable report',async()=>{
 const DB=fixture(),env={DB,DESK_SCENARIO_DAILY_ENABLED:'1'};let starts=0,run,release;const wait=new Promise(r=>release=r),services={createRun:async id=>{starts++;await wait;run=report(id);},loadRun:async()=>run};
 await dailyEditionTick(env,services,NOW-60000);assert.equal(starts,0);
 const first=dailyEditionTick(env,services,NOW);await new Promise(r=>setTimeout(r,5));await dailyEditionTick(env,services,NOW);assert.equal(starts,1);release();await first;
 const ed=await loadEdition(env,'2026-12-08');assert.ok(isEditionReady(ed,NOW));assert.equal(ed.snapshot.options.stake,250);run.results[0].ballot.reason='changed after publish';await dailyEditionTick(env,services,NOW+60000);assert.notEqual((await loadEdition(env,ed.id)).snapshot.results[0].ballot.reason,'changed after publish');assert.equal(starts,1);DB.conn.close();
});
test('publication rejects missing agents, invented model receipts, partial input, absent probability evidence, and incorrect ROI',()=>{
 const good=report('run');assert.ok(dailyRunReady(good));
 for(const mutate of [r=>r.results.pop(),r=>r.results[4].id='dot',r=>r.results[0].status='no_evidence',r=>r.results[0].receipt.servedModel='substitute',r=>r.results[0].providedCoverage.allInputProvided=false,r=>r.packet.coverage.discoveryComplete=false,r=>r.packet.coverage.accountingComplete=false,r=>r.packet.coverage.accountedOutcomes--,r=>r.progress.capture.failed=1,r=>r.options.stake=100,r=>r.results[0].ballot.roi=.5,r=>r.results[0].ballot.reason='']){const r=structuredClone(good);mutate(r);assert.equal(dailyRunReady(r),false);}
});
test('publication independently verifies actual persisted fee-inclusive allocation math and selected outcomes',()=>{
 const good=report('allocated');good.results[0].ballot=ballot(true);const b=good.results[0].ballot,p=b.plays[0];
 assert.ok(p.fill.fees>0);assert.equal(p.quote.book.asks,undefined);assert.equal(p.expectedProfit,p.probability*p.fill.shares-p.fill.spent);assert.ok(dailyRunReady(good));
 const mutations=[
  b=>{b.expectedProfit+=1;b.roi=b.expectedProfit/250;},
  b=>{const p=b.plays[0];p.expectedProfit=p.probability*p.fill.shares-p.fill.cost;p.roi=p.expectedProfit/p.stake;b.expectedProfit=p.expectedProfit;b.roi=b.expectedProfit/250;},
  b=>b.plays[0].fill.fees=0,b=>b.plays[0].fill.spent=-1,b=>b.plays[0].fill.shares=0,
  b=>b.plays[0].roi+=.01,b=>b.plays[0].stake=-100,b=>b.plays[0].probability=null,
  b=>b.bestPick=null,b=>b.bestPick.quote.outcome='Away',b=>b.bestPick.probability=.7,
  b=>{b.plays.push(structuredClone(b.plays[0]));b.staked=200;b.cash=50;b.expectedProfit*=2;b.roi=b.expectedProfit/250;}
 ];
 for(const mutate of mutations){const r=structuredClone(good);mutate(r.results[0].ballot);assert.equal(dailyRunReady(r),false);}
});
test('cash-only publication requires zero returns and a selected best available candidate',()=>{
 const good=report('pass');assert.ok(dailyRunReady(good));
 for(const mutate of [b=>{b.expectedProfit=50;b.roi=.2;},b=>b.bestPick=null,b=>b.decision='allocate',b=>b.cash=249.99]){const r=structuredClone(good);mutate(r.results[0].ballot);assert.equal(dailyRunReady(r),false);}
});
test('6:30 delivery receives only a complete current report; failed day preserves prior published edition',async()=>{
 const DB=fixture(),env={DB,DESK_SCENARIO_DAILY_ENABLED:'1'};let run,queued=0;const services={createRun:async id=>run=report(id),loadRun:async()=>run,enqueueDelivery:async ed=>{assert.equal(ed.date,'2026-12-08');queued++;}};
 await dailyEditionTick(env,services,NOW);assert.equal(queued,0);await dailyEditionTick(env,services,NOW+30*60000);assert.equal(queued,1);
 const tampered=await loadEdition(env,'2026-12-08');tampered.snapshot.results[0].ballot.reason='tampered';assert.equal(isEditionReady(tampered,NOW+31*60000),false);
 const tomorrow=NOW+86400000;services.createRun=async id=>{run=report(id);run.createdAt=new Date(tomorrow).toISOString();run.packet.createdAt=run.createdAt;run.results.pop();};await dailyEditionTick(env,services,tomorrow);assert.equal((await loadEdition(env,'2026-12-09')),null);
 const response=await dailyEditionRoute(new Request('https://watchthedesk.com/api/desk-daily/latest'),env,tomorrow);const body=await response.json();assert.equal(body.state,'unavailable');assert.equal(body.latestPublished.date,'2026-12-08');assert.equal(queued,1);assert.equal(isEditionReady(body.latestPublished,tomorrow),false);DB.conn.close();
});
test('read-only views and disabled clock never create runs; legacy custom POSTs remain closed despite uncapped flag',async()=>{
 const DB=fixture(),env={DB,DESK_SCENARIO_TESTING_UNCAPPED:'1',DESK_SCENARIO_PUBLIC_ENABLED:'1'};let starts=0;
 await dailyEditionTick(env,{createRun:()=>starts++},NOW);assert.equal(starts,0);
 for(const path of ['latest','archive'])assert.equal((await dailyEditionRoute(new Request('https://watchthedesk.com/api/desk-daily/'+path),env,NOW)).status,200);
 for(const suffix of ['','/capture','/analyze','/retry','/native','/native/analyze'])assert.equal((await scenarioPublicRoute(new Request('https://watchthedesk.com/api/desk-scenario'+suffix,{method:'POST',body:'{}'}),env,()=>assert.fail('No provider calls'),NOW)).status,410);
 assert.equal(DB.conn.prepare('SELECT COUNT(*) AS n FROM desk_daily_editions').get().n,0);DB.conn.close();
});
test('6:30 failure stops future work for a late-started edition and preserves accepted receipts',async()=>{
 const DB=fixture(),env={DB,DESK_SCENARIO_DAILY_ENABLED:'1'},stops=[];let starts=0,run;
 const services={createRun:async id=>{starts++;run=report(id);run.status='analyzing';run.results[0].receipt.responseId='already-accepted';},loadRun:async()=>run,stopRun:async(...args)=>stops.push(args)};
 await dailyEditionTick(env,services,NOW+25*60000);const captured=structuredClone(run.results);
 const result=await dailyEditionTick(env,services,NOW+30*60000);
 assert.equal(result.state,'unavailable');assert.equal(starts,1);assert.deepEqual(stops,[[run.id,'delivery_deadline',NOW+30*60000]]);assert.deepEqual(run.results,captured);assert.equal((await dailyEditionRoute(new Request('https://watchthedesk.com/api/desk-daily/latest'),env,NOW+30*60000)).status,200);DB.conn.close();
});
test('setup failure stops claims and a failed stop callback is reconciled without recreating the run',async()=>{
 const DB=fixture(),env={DB,DESK_SCENARIO_DAILY_ENABLED:'1'};let starts=0,stops=0;
 const services={createRun:async()=>{starts++;throw Error('setup unavailable');},loadRun:async()=>assert.fail('Failed setup cannot publish'),stopRun:async(id,code)=>{assert.equal(code,'setup_unavailable');stops++;if(stops===1)throw Error('transient stop storage failure');}};
 await assert.rejects(dailyEditionTick(env,services,NOW),/transient stop/);const result=await dailyEditionTick(env,services,NOW+30000);assert.equal(result.state,'unavailable');assert.equal(starts,1);assert.equal(stops,2);DB.conn.close();
});
test('a concurrent late completion cannot resurrect an edition already failed at its deadline',async()=>{
 const DB=fixture(),env={DB,DESK_SCENARIO_DAILY_ENABLED:'1'};let run,reads=0,release,started;
 const waiting=new Promise(r=>release=r),reading=new Promise(r=>started=r),stops=[];
 const services={createRun:async id=>{run=report(id);},loadRun:async()=>{if(++reads===1){started();await waiting;return run;}return {...run,status:'analyzing'};},stopRun:async(...args)=>stops.push(args)};
 const slow=dailyEditionTick(env,services,NOW+25*60000);await reading;await dailyEditionTick(env,services,NOW+30*60000);release();assert.equal((await slow).state,'unavailable');assert.equal(await loadEdition(env,'2026-12-08'),null);assert.equal(stops.length,1);DB.conn.close();
});
test('missing historical editions and a missed morning window are unavailable rather than endlessly preparing',async()=>{
 const DB=fixture(),env={DB,DESK_SCENARIO_DAILY_ENABLED:'1'};
 for(const [date,time] of [['2026-12-07',NOW],['2026-12-08',NOW+31*60000]]){const response=await dailyEditionRoute(new Request('https://watchthedesk.com/api/desk-daily/latest?date='+date),env,time);assert.equal((await response.json()).state,'unavailable');}
 let starts=0;assert.equal((await dailyEditionTick(env,{createRun:()=>starts++},NOW+31*60000)).state,'unavailable');assert.equal(starts,0);DB.conn.close();
});
