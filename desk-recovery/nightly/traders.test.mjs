import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectTraders,tradersDue} from './readiness.mjs';

const day='2026-12-24',now=Date.parse(day+'T14:25Z'),minute=60000;
const first=now-24*minute,iso=at=>new Date(at).toISOString();
const roster=['alex','claude','dot','grok','muse'];
const none={attempts:0,decisions:0,firstDecisionAt:null,lastDecisionAt:null,lastAttemptAt:null};
function fresh(){
  return {day,now,hostScan:{at:now-10*minute,count:8},hostPriceEnd:now+14*86400000,
    hostPacing:{day,pregameLimit:20,released:20},
    accounts:roster.map(who=>({who,started:day+'T08:00:03Z',bankroll:100,
      cash:100,realizedPnl:0,openCost:0,fills:[],purchases:0,remainingBudget:100,buyingPower:100,
      pacing:{pregameAvailable:20,liveAvailable:20,liveReserved:60},
      reviews:[{at:iso(first),items:[{action:'skip'}]}],
      activity:{attempts:1,decisions:1,firstDecisionAt:first,lastDecisionAt:first,lastAttemptAt:first}}))};
}
const inspect=b=>inspectTraders(now,async()=>Response.json(b));

test('the independent check uses only the Pacific book and accepts five genuine passes without Astra',async()=>{
  const calls=[];
  const result=await inspectTraders(now,async(url,opts)=>{calls.push([url,opts]);return Response.json(fresh());});
  assert.equal(calls.length,1);
  const [[url,opts]]=calls;
  assert.equal(url,'https://watchthedesk.com/api/desk-autopilot/competition?day='+day);
  assert.equal(opts.method,'GET');assert.equal(opts.headers['X-Desk-QA'],'1');assert.equal(opts.credentials,'omit');
  assert.equal(result.ready,true);
  assert.deepEqual(result.agents,Object.fromEntries(roster.map(who=>[who,'reviewed'])));
  assert.equal(tradersDue(Date.parse('2027-03-14T13:14:59Z')),false);
  assert.equal(tradersDue(Date.parse('2027-03-14T13:15:00Z')),true);
  assert.equal(tradersDue(Date.parse('2027-11-07T14:15:00Z')),true);
  const early=await inspectTraders(now-11*minute,async()=>{throw Error('unexpected read');});
  assert.equal(early.state,'not_due');
  assert.equal(tradersDue(Date.parse('2026-12-25T04:00Z')),false);
});

test('a forecast alias or fresh mark cannot replace a trader, accepted decision or journal',async()=>{
  const b=fresh(),[alex,claude,dot,grok,muse]=b.accounts;
  alex.who='neon';b.accounts.push({...claude});
  dot.activity=none;dot.reviews=[];dot.asOf=iso(now);
  grok.activity={...none,attempts:4,lastAttemptAt:now};grok.reviews=[];
  muse.reviews=[];
  const r=await inspect(b);
  assert.equal(r.ready,false);
  assert.deepEqual(r.agents,{alex:'missing_account',claude:'duplicate_account',dot:'no_review_confirmed',
    grok:'review_unavailable',muse:'journal_unconfirmed'});
});

test('a quiet valid scan can wait, while an expired source or rejected reviews still surface',async()=>{
  const b=fresh();
  for(const a of b.accounts){a.activity=none;a.reviews=[];}
  b.hostScan.count=0;
  assert.equal((await inspect(b)).ready,true);
  assert.equal((await inspect(b)).agents.grok,'no_markets');
  b.hostScan.at=now-30*minute;
  assert.equal((await inspect(b)).ready,false);
  b.hostScan.at=now;
  b.hostPriceEnd=now+7*86400000;
  assert.equal((await inspect(b)).pricing,'expiring');
  b.hostPriceEnd=now;
  assert.equal((await inspect(b)).ready,false);
  b.day='2026-12-23';
  assert.equal((await inspect(b)).state,'stale_competition');
  assert.equal((await inspectTraders(now,async()=>new Response('',{status:503}))).ready,false);
});

test('a received order waits for its next quote and a failed panel is distinct from a quiet account',async()=>{
  const b=fresh(),[alex,claude,dot]=b.accounts;
  Object.assign(alex.activity,{attempts:2,decisions:2,lastDecisionAt:now-5000,lastAttemptAt:now-5000});
  Object.assign(claude.activity,{attempts:5,lastAttemptAt:now-30000});
  dot.activity.firstDecisionAt=now-26*minute;
  const r=await inspect(b);
  assert.equal(r.agents.alex,'reviewed');
  assert.equal(r.agents.claude,'reviews_interrupted');
  assert.equal(r.agents.dot,'invalid_review_time');
  Object.assign(alex.activity,{lastDecisionAt:now-181000,lastAttemptAt:now-181000});
  assert.equal((await inspect(b)).agents.alex,'journal_unconfirmed');
});

test('automatic fills, pacing and daily spend survive an exit without requiring another buy',async()=>{
  const b=fresh(),[a]=b.accounts;
  Object.assign(a,{activity:none,reviews:[],cash:102,realizedPnl:2,purchases:20,remainingBudget:80,buyingPower:80,
    fills:[{type:'SELL',amount:22},{type:'BUY',amount:20,targetAt:iso(first)}],
    pacing:{pregameAvailable:0,liveAvailable:0,liveReserved:60}});
  assert.equal((await inspect(b)).agents.alex,'automatic_fill');
  a.buyingPower=100;
  assert.equal((await inspect(b)).agents.alex,'budget_mismatch');
  a.buyingPower=80;a.pacing.pregameAvailable=20;
  assert.equal((await inspect(b)).agents.alex,'pacing_mismatch');
  a.fills.push({type:'BUY',amount:.54});
  assert.equal((await inspect(b)).agents.alex,'budget_mismatch');
});
