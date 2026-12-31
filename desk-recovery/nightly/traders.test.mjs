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
const panel={day,now,games:[]};
const inspect=(b,p=panel)=>inspectTraders(now,async url=>Response.json(url.includes('anchor-picks')?p:b));

test('the independent check uses only the Pacific book and accepts five genuine passes without Astra',async()=>{
  const calls=[];
  const result=await inspectTraders(now,async(url,opts)=>{
    calls.push([url,opts]);return Response.json(url.includes('anchor-picks')?panel:fresh());
  });
  assert.equal(calls.length,2);
  const [[url,opts]]=calls;
  assert.equal(url,'https://watchthedesk.com/api/desk-autopilot/competition?day='+day);
  assert.equal(opts.method,'GET');assert.equal(opts.headers['X-Desk-QA'],'1');assert.equal(opts.credentials,'omit');
  assert.equal(calls[1][0],'https://watchthedesk.com/api/desk-autopilot/anchor-picks?day='+day);
  assert.equal(calls[1][1].headers['X-Desk-QA'],'1');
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
    fills:[{type:'SELL',amount:22},{type:'BUY',id:'fill',amount:20,targetAt:iso(first),price:.42,limit:.44,
      bookAt:iso(first+1000),at:iso(first+2000),startsAt:iso(now+minute),teamFixture:'game'}],
    playReviews:{game:{automatic:true,action:'buy',at:iso(first),fill:'fill'}},
    pacing:{pregameAvailable:0,liveAvailable:0,liveReserved:60}});
  assert.equal((await inspect(b)).agents.alex,'automatic_fill');
  for(const patch of [{id:'other'},{price:.45},{bookAt:iso(first)},{live:true},{teamFixture:'other'}]){
    const invalid=structuredClone(b);
    Object.assign(invalid.accounts[0].fills[1],patch);
    assert.equal((await inspect(invalid)).agents.alex,'automatic_receipt_mismatch');
  }
  const g={id:'game',startsAt:iso(now+60*minute),state:'scheduled',away:'Bearcats',home:'Tigers',
    awayCode:'BC',homeCode:'TG',picks:[{who:'alex',winner:'BC',score:[27,21],at:iso(first-5000),
      paper:{decision:'pick',at:iso(first),entryLimit:.44}}]};
  const p={day,now,games:[g]};
  Object.assign(b.hostScan,{limits:{at:now-minute,checked:1,matched:1},limitCoverage:{alex:{listed:['game']}}});
  const buy=a.fills[1];
  Object.assign(buy,{away:g.away,home:g.home,startsAt:g.startsAt,selection:g.away,
    filed:{at:g.picks[0].at,team:'BC',winner:'BC',score:[27,21]}});
  assert.equal((await inspect(b,p)).ready,true);
  for(const patch of [{selection:g.home},{filed:{...buy.filed,score:[28,20]}},{limit:.49},
    {filed:{...buy.filed,winner:'TG'}},{away:'Other'},{filed:{...buy.filed,at:iso(first)}}]){
    const invalid=structuredClone(b);
    Object.assign(invalid.accounts[0].fills[1],patch);
    assert.equal((await inspect(invalid,p)).limits.gaps[0].reason,'automatic_pick_mismatch');
  }
  const t=g.picks[0].paper;
  t.passLine={selection:'Bearcats -2.5',points:-2.5};
  buy.selection=t.passLine.selection;
  assert.equal((await inspect(b,p)).ready,true);
  buy.selection='Bearcats -3.5';
  assert.equal((await inspect(b,p)).limits.gaps[0].reason,'automatic_pick_mismatch');
  delete t.passLine;delete buy.teamFixture;
  Object.assign(t,{selection:'Player > 2.5 assists',cents:44});
  buy.selection='Player over 2.5 assists';
  assert.equal((await inspect(b,p)).ready,true);
  buy.selection='Player under 2.5 assists';
  assert.equal((await inspect(b,p)).limits.gaps[0].reason,'automatic_pick_mismatch');
  a.buyingPower=100;
  assert.equal((await inspect(b)).agents.alex,'budget_mismatch');
  a.buyingPower=80;a.pacing.pregameAvailable=20;
  assert.equal((await inspect(b)).agents.alex,'pacing_mismatch');
  a.fills.push({type:'BUY',amount:.54});
  assert.equal((await inspect(b)).agents.alex,'budget_mismatch');
});

test('an empty set of limits must account for every published pick and distinguish holds from failed reads',async()=>{
  const b=fresh(),g={id:'event',startsAt:iso(now+60*minute),state:'scheduled',
    picks:roster.map((who,i)=>({who,at:iso(first),...(i===0?{paper:{decision:'pass',at:iso(first)}}:{})}))};
  const p={day,now,games:[g]},byOwner=Object.fromEntries(roster.map(w=>[w,{waiting:[g.id]}]));
  byOwner.alex={held:[g.id]};
  Object.assign(b.hostScan,{limits:{at:now-minute,checked:0,matched:0},limitCoverage:{},priceChecks:{byOwner}});
  const report=await inspect(b,p);
  assert.equal(report.ready,true);
  assert.deepEqual(report.limits.prices,{waiting:4,held:1,pending:0,workflow:0});
  delete byOwner.dot;
  assert.deepEqual((await inspect(b,p)).limits.gaps,[{who:'dot',id:g.id,reason:'price_not_checked'}]);
  for(const status of ['unavailable','deferred','held','pending']){
    byOwner.dot={[status]:[g.id]};
    assert.equal((await inspect(b,p)).limits.gaps[0].reason,
      ['held','pending'].includes(status)?'price_state_mismatch':'price_'+status);
  }
  g.picks[2].at=iso(now-2*minute);
  assert.equal((await inspect(b,p)).ready,true);
  byOwner.dot.waiting=[g.id];
  assert.equal((await inspect(b,p)).limits.state,'invalid_price_check');
});

test('a fresh shortlist cannot hide missed daily limits, stale discovery or a single skipped owner',async()=>{
  const b=fresh(),scan=b.hostScan;
  const game={id:'nhl-espn-123',startsAt:iso(now+2*3600000),state:'scheduled',
    picks:roster.map(who=>({who,paper:{decision:who==='dot'?'pass':'pick',at:iso(first),entryLimit:.44}}))};
  const p={day,now,games:[game,{...game,id:'postponed',state:'postponed'},
    {...game,id:'live',state:'live'},{...game,id:'near',startsAt:iso(now+60000)},
    {...game,id:'risk',picks:[{who:'muse',paper:{decision:'pass',at:iso(first)}}]}]};
  assert.equal((await inspect(b,p)).limits.state,'catalog_unverified');
  scan.limits={at:now-2*minute,checked:4,matched:3};
  scan.priceChecks={byOwner:{muse:{held:['risk']}}};
  scan.sampledAt=now-minute;
  scan.limitCoverage={alex:{listed:[game.id]},grok:{listed:[game.id]},claude:{listed:[game.id]},muse:{unlisted:[game.id]}};
  const missing=await inspect(b,p);
  assert.equal(missing.ready,false);
  assert.deepEqual(missing.limits.gaps,[{who:'dot',id:game.id,reason:'not_checked'}]);
  scan.limits.checked++;
  for(const reason of ['identity','schedule','ambiguous','unavailable']){
    scan.limitCoverage.dot={[reason]:[game.id]};
    assert.equal((await inspect(b,p)).limits.gaps[0].reason,reason);
  }
  scan.limitCoverage.dot={listed:[game.id]};scan.limits.matched++;
  const complete=await inspect(b,p);
  assert.equal(complete.ready,true);
  assert.deepEqual(complete.limits.summary.muse,{targets:1,listed:0,unlisted:1});
  assert.equal(complete.limits.summary.dot.awaiting_quote,1);
  for(const stale of [undefined,null,now+minute,now-10*minute]){
    scan.sampledAt=stale;
    assert.equal((await inspect(b,p)).limits.gaps[0].reason,'quote_sample_stale');
  }
  scan.sampledAt=now-minute;
  b.accounts[2].limitQuotes=[{fixtureId:game.id,targetAt:iso(first),quotedAt:iso(now-1000),limit:.44,expires:now+5000}];
  assert.equal((await inspect(b,p)).limits.summary.dot.watched,1);
  b.accounts[2].limitQuotes[0].limit=.55;
  assert.equal((await inspect(b,p)).limits.gaps[0].reason,'quote_mismatch');
  delete b.accounts[2].limitQuotes;
  scan.limitCoverage.dot.listed.push(game.id);
  assert.equal((await inspect(b,p)).limits.state,'invalid_catalog');
  scan.limitCoverage.dot.listed.pop();
  scan.limits.checked++;
  assert.equal((await inspect(b,p)).limits.state,'catalog_count_mismatch');
  scan.limits.at=now-10*minute;
  assert.equal((await inspect(b,p)).ready,false);
  assert.equal((await inspect(b,{...p,day:'2026-12-23'})).limits.state,'stale_picks');
});

test('the earlier confirmed college cutoff retires only the same matchup from the catalog check',async()=>{
  const b=fresh(),id='ncaam-espn-401913427';
  const g={id,league:'NCAA men’s basketball',away:'Utah Tech',home:'Idaho',state:'scheduled',startsAt:iso(now+61*minute),
    picks:[{who:'dot',paper:{decision:'pass',entryLimit:.5,at:iso(first)}}]};
  const p={day,now,games:[g]},note={startsAt:iso(now+minute),schoolStart:g.startsAt,away:g.away,home:g.home};
  Object.assign(b.hostScan,{limits:{at:now-minute,checked:0,matched:0},limitCoverage:{},marketStarts:{[id]:note}});
  assert.equal((await inspect(b,p)).ready,true);
  for(const patch of [{away:'Other'},{schoolStart:iso(now+62*minute)},{startsAt:iso(now-3*minute)}]){
    b.hostScan.marketStarts[id]={...note,...patch};
    assert.equal((await inspect(b,p)).limits.gaps[0].reason,'not_checked');
  }
  g.startsAt=iso(now+65*minute);
  b.hostScan.marketStarts[id]={...note,schoolStart:g.startsAt,startsAt:iso(now+5*minute)};
  assert.equal((await inspect(b,p)).ready,false);
});

test('new prices get one five-minute window to appear and do not require a purchase',async()=>{
  const b=fresh();
  Object.assign(b.hostScan,{limits:{at:now-6*minute,checked:0,matched:0},limitCoverage:{}});
  const paper={decision:'pick',entryLimit:.37,at:iso(now-minute)};
  const p={day,now,games:[{id:'game',state:'scheduled',startsAt:iso(now+10*minute),picks:[{who:'alex',paper}]}]};
  const recent=await inspect(b,p);
  assert.equal(recent.ready,true);assert.equal(recent.limits.pending,1);
  paper.at=iso(now-5*minute);
  assert.equal((await inspect(b,p)).ready,false);
});
