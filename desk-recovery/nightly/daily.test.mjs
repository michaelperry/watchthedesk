import test from 'node:test';
import assert from 'node:assert/strict';
import {checkPaperTrading,runDaily} from './daily.mjs';
import {dayAt,offsetDay} from './readiness.mjs';
import {runSummary} from '../../scripts/desk-autopilot/driver.mjs';

const start=Date.parse('2026-12-21T13:30:00Z'),day=dayAt(start),tomorrow=offsetDay(day,1);
const incomplete=(fields={})=>({stage:'picks',status:'incomplete',day,remaining:1,remainingPickCents:100,
  codes:[],confirmed:0,rejectionCounts:{},...fields});
const success={stage:'picks',day,status:'verified',remaining:0,confirmed:1};
const rejected=incomplete({rejectionCounts:{invalid_evidence:1}});
const timeout=incomplete({codes:['provider_timeout'],recheckAt:start+905000});
function view(missing=0,date=day) {
  return {ready:!missing,scheduledCheck:{healthyFeed:true,verifiedSchedule:true},status:[day,tomorrow].map(d=>{
    const gap=d===date?missing:0;
    return {day:d,gate:gap?'picks_incomplete':d===day?'complete':'not_due',dueMissing:gap,eligible:1,
      duePicks:5,postedValidatedPicks:5-gap,fullCoverageFixtures:gap?0:1,staleEligible:0,
      completeByAnchor:{grok:1-gap,dot:1,muse:1,neon:1,claude:1},
      earliestIncompleteStart:gap?'2026-12-21T16:00:00Z':null};
  })};
}
test('scheduled trading verification runs once after reconciliation, with no calls in isolated modes or outside hours',async()=>{
  const now=Date.parse('2026-12-21T15:05Z'),base={day,mode:'all',ok:true,stages:[success]};
  let reads=0;
  const check=async at=>{
    reads++;assert.equal(at,now);
    return {ready:true,agents:{alex:'reviewed',dot:'reviewed',grok:'reviewed',claude:'no_markets',muse:'automatic_fill'},
      limits:{ready:true,summary:{dot:{targets:3,listed:2},alex:{targets:1,listed:1}},prices:{waiting:5,held:2}}};
  };
  for(const mode of ['picks','astra','settle'])assert.equal((await checkPaperTrading({...base,mode},now,check)).stages.length,1);
  assert.equal(await checkPaperTrading(base,start,check),base);
  assert.equal(reads,0);
  const healthy=await checkPaperTrading(base,now,check);
  assert.equal(reads,1);assert.equal(healthy.ok,true);assert.equal(healthy.stages.length,2);
  assert.match(runSummary(healthy),/host_trading \| verified \| 5 accounts, 3 of 4 limits listed, 5 awaiting prices, 2 on hold/);
  assert.equal((await checkPaperTrading({...base,ok:false},now,check)).ok,false);
  const gap=await checkPaperTrading({...base,mode:'check'},now,async()=>({ready:false,
    agents:{muse:'reviewed'},limits:{ready:false,state:'incomplete',gaps:[{who:'muse',reason:'price_not_checked'}]}}));
  assert.equal(gap.ok,false);assert.match(runSummary(gap),/muse_price_not_checked/);
  const failed=await checkPaperTrading(base,now,async()=>{throw Error('private');});
  assert.equal(failed.ok,false);assert.match(runSummary(failed),/competition_unavailable/);
  assert.doesNotMatch(runSummary(failed),/private/);
  assert.equal(base.stages.length,1);
});

async function simulate(replies,views,{mode='all',at=start,jump=0}={}) {
  const runs=[],reads=[],waits=[],events=[];
  let clock=at;
  const r=await runDaily({env:{DESK_MODE:mode},now:()=>clock,wait:async ms=>{waits.push(ms);clock+=ms+jump;},
    log:e=>events.push(e),
    drive:async({env,claimDeadline})=>{
      runs.push([env.DESK_MODE,clock,claimDeadline]);
      const stages=replies[runs.length-1];assert.ok(stages,'unexpected reconciliation');
      return {stages,day:dayAt(clock),ok:stages.every(s=>s.status==='verified')};
    },
    verify:async x=>{
      reads.push(x);
      const v=views[reads.length-1];if(v instanceof Error)throw v;
      return v;
    }});
  return {r,reads,runs,waits,events};
}
test('a complete public day costs one signed pass and no extra claims, including an idempotent rerun',async()=>{
  for(const mode of ['all','picks']){
    const {r,runs,reads,waits}=await simulate([[success]],[view()],{mode});
    assert.equal(r.ok,true);assert.equal(runs.length,1);assert.deepEqual(waits,[]);
    assert.equal(reads[0].postRollover,true);
    assert.match(runSummary(r),/1 of 1 games with five picks, 5 of 5 published/);
  }
});
test('the public summary distinguishes publication age, old upcoming fixtures and past coverage without adding claims',async()=>{
  const response=view();
  const byLeague={NHL:{eligible:1,oldestEligibleAgeSeconds:2710,staleEligible:1,dueWithoutPicks:0,
    pastStart:4,pastStartWithoutPicks:1,pastStartPartial:2}};
  Object.assign(response.status[0],{publicationAgeSeconds:16,byLeague});
  const {r,runs,waits,events}=await simulate([[success]],[response]);
  assert.equal(r.ok,true);assert.equal(runs.length,1);assert.deepEqual(waits,[]);
  const row=events.find(e=>e.stage==='coverage'&&e.day===day);
  assert.deepEqual(row.byLeague,byLeague);
  assert.equal(row.publicationAgeSeconds,16);
  const text=runSummary(r);
  assert.match(text,/board age 16s/);
  assert.match(text,/NHL oldest eligible fixture 2710s/);
  assert.match(text,/NHL 4 past start \(1 without validated picks, 2 partial\)/);
  const unsafe=runSummary({stages:[{...row,byLeague:{'PRIVATE|bad':byLeague.NHL,NBA:{...byLeague.NHL,pastStartPartial:'PRIVATE'}}}]});
  assert.doesNotMatch(unsafe,/PRIVATE/);
});
test('check, settle and Astra retain their exact scope',async()=>{
  for(const mode of ['check','settle','astra']){
    const {runs,reads}=await simulate([[rejected]],[],{mode});
    assert.deepEqual(runs.map(x=>x[0]),[mode]);assert.equal(reads.length,0);
  }
});
test('an abstention, validation rejection, released funds or interrupted wave can start a fresh picks-only pass',async()=>{
  for(const gap of [rejected,incomplete({rejectionCounts:{pass:1}}),incomplete({codes:['budget'],confirmed:20}),
      incomplete({codes:['run_deadline','dispatch_stopped']})]){
    const {r,runs}=await simulate([[gap],[success]],[view(1),view()]);
    assert.equal(r.ok,true);assert.deepEqual(runs.map(x=>x[0]),['all','picks']);
    assert.equal(runs[0][2],runs[1][2]);
    assert.match(runSummary(r),/grok missing 1, earliest incomplete start 2026-12-21T16:00:00.000Z/);
  }
});
test('an acknowledged timeout is revisited after the receipt window, including if other work was available first',async()=>{
  const direct=await simulate([[timeout],[success]],[view(1),view()]);
  assert.equal(direct.r.ok,true);assert.deepEqual(direct.waits,[905000]);
  const queued=await simulate([[{...timeout,notAttempted:4}],[incomplete()],[success]],[view(1),view(1),view()]);
  assert.deepEqual(queued.runs.map(x=>x[0]),['all','picks','picks']);
  assert.ok(queued.runs[1][1]<timeout.recheckAt);assert.equal(queued.runs[2][1],timeout.recheckAt);
  assert.equal(queued.r.ok,true);
});
test('a late public projection is read twice with no duplicate purchase, and missing readback fails closed',async()=>{
  for(const first of [view(1),new Error('private error')]){
    const {r,runs,reads}=await simulate([[success]],[first,view()]);
    assert.equal(r.ok,true);assert.equal(reads.length,2);assert.equal(runs.length,1);
    const fail=await simulate([[success]],[first,first]);
    assert.equal(fail.r.ok,false);assert.equal(fail.runs.length,1);
    assert.doesNotMatch(JSON.stringify(fail.events),/private error/);
  }
});
test('no follow-up on ambiguous writes, hard provider errors, exhausted budgets or locked slots',async()=>{
  for(const fields of [{},{codes:['provider_timeout']},
     {...rejected,remainingPickCents:0},...['unknown_ack','provider_http_402','dispatch_stopped','unverified_receipt',
      'missing_environment_key','unverified_pricing'].map(code=>({...rejected,codes:[code]}))]){
    const {r,runs,waits}=await simulate([[incomplete(fields)]],[view(1)]);
    assert.equal(r.ok,false);assert.equal(runs.length,1);assert.equal(waits.length,0);
  }
});
test('unhealthy sources, an unmatched fixture or stale eligibility never authorize more calls',async()=>{
  for(const defect of ['healthyFeed','verifiedSchedule','stale']){
    const bad=view(1);
    if(defect==='stale')bad.status[0].staleEligible=1;
    else bad.scheduledCheck[defect]=false;
    const {r,runs}=await simulate([[rejected]],[bad,bad]);
    assert.equal(r.ok,false);assert.equal(runs.length,1);
  }
});
test('an unavailable feed identifies the affected Pacific date and league without retrying complete picks',async()=>{
 const bad=view();
 bad.ready=false;
 bad.scheduledCheck.healthyFeed=false;
 bad.scheduledCheck.feedFailures=[
  {day:tomorrow,code:'source_unavailable',count:2,leagues:['NBA','NCAAM']},
  {day,code:'board_stale',count:1,ageSeconds:3012}
 ];
 const {r,runs,events}=await simulate([[success]],[bad,bad]);
 assert.equal(r.ok,false);
 assert.equal(runs.length,1);
 assert.deepEqual(events.find(e=>e.stage==='coverage_check').feedFailures,bad.scheduledCheck.feedFailures);
 const summary=runSummary(r);
 assert.ok(summary.includes(tomorrow+' source_unavailable (2, NBA NCAAM)'));
 assert.ok(summary.includes(day+' board_stale (1, 3012s)'));
});
test('a later completed game cannot conceal a failed settlement or Astra stage',async()=>{
  const error={stage:'settle',day,status:'error',code:'settle_readback_mismatch'};
  const {r}=await simulate([[rejected,error],[success]],[view(1),view()]);
  assert.equal(r.ok,false);assert.ok(r.stages.includes(error));
});
test('bounded passes never borrow a new Pacific budget or continue after the shared cutoff',async()=>{
  const midnight=Date.parse('2026-12-22T08:00:00Z');
  const late=await simulate([[{...timeout,recheckAt:midnight+1000}]],[view(1)],{at:midnight-300000});
  assert.equal(late.runs.length,1);assert.equal(late.waits.length,0);
  const over=await simulate([[rejected]],[view(1)],{jump:46*60000});
  assert.equal(over.runs.length,1);
  const bounded=await simulate([[rejected],[rejected],[rejected]],[view(1),view(1),view(1)]);
  assert.equal(bounded.runs.length,3);assert.equal(bounded.r.ok,false);
});
test('overnight work needs a due next-day gap and never sleeps on a future game-day review',async()=>{
  const at=Date.parse('2026-12-22T04:30:00Z');
  const deferred=await simulate([[{...timeout,day:tomorrow}]],[view(1,tomorrow)],{at});
  assert.equal(deferred.runs.length,1);assert.equal(deferred.waits.length,0);
  const due=await simulate([[{...rejected,day:tomorrow}],[{...success,day:tomorrow}]],[view(1,tomorrow),view()],{at});
  assert.equal(due.r.ok,true);assert.equal(due.runs.length,2);
});

test('a confirmed usage hold cannot strand other slots, but an uncertain one blocks new spending',async()=>{
  const gap=incomplete({codes:['budget','provider_timeout','unverified_usage'],confirmed:273,notAttempted:122,
    quarantinedUsage:[{provider:'neon',reason:'inconsistent_total'}]});
  const healthy=await simulate([[gap],[success]],[view(1),view()]);
  assert.equal(healthy.r.ok,true);
  assert.deepEqual(healthy.runs.map(x=>x[0]),['all','picks']);
  assert.match(runSummary(healthy.r),/neon held inconsistent_total/);
  for(const fields of [{quarantinedUsage:undefined},{quarantinedUsage:[]},{quarantinedUsage:[{provider:'grok'}]},
      {codes:['unverified_usage','dispatch_stopped']},{remainingPickCents:0}]){
    const blocked=await simulate([[{...gap,...fields}]],[view(1)]);
    assert.equal(blocked.runs.length,1);
    assert.equal(blocked.r.ok,false);
  }
});
test('an evening review waits out the receipt window only for a due signed follow-up before midnight',async()=>{
  const at=Date.parse('2026-12-22T04:30Z');
  const gap={...timeout,day:tomorrow,recheckAt:at+905000,prepReview:true};
  const done=await simulate([[gap],[success]],[view(1,tomorrow),view()],{at});
  assert.equal(done.r.ok,true);assert.deepEqual(done.waits,[905000]);
  const late=await simulate([[{...gap,recheckAt:Date.parse('2026-12-22T08:01Z')}]], [view(1,tomorrow)],{at});
  assert.equal(late.runs.length,1);
});

test('workflow warnings use the latest validated counts without retrying closed games',async()=>{
 const {coverageWarnings}=await import('./daily.mjs');
 const stage=byLeague=>({stage:'coverage',day:'2026-12-26',byLeague});
 const rows=[stage({NBA:{dueWithoutPicks:10}}),stage({NHL:{pastStartWithoutPicks:2,pastStartPartial:1},
  NBA:{dueWithoutPicks:0},NCAAF:{lastCompleteAgeSeconds:2701,scheduleIncomplete:true,unbound:3},'private ::error::':{pastStartWithoutPicks:128}})];
 assert.deepEqual(coverageWarnings(rows),[
  '2026-12-26 NHL 2 started games without forecasts, 1 started games with partial forecasts',
  '2026-12-26 NCAAF incomplete schedule, last complete publication 2701s ago, 3 unmatched schedule rows']);
});
