import test from 'node:test';import assert from 'node:assert/strict';
import {upcomingDays,parseSchedule,assessNightly,liveReadiness} from './readiness.mjs';
const NOW=Date.parse('2026-12-07T03:00:00Z'),f={id:'unit-01',away:'Away',home:'Home',awayCode:'AW',homeCode:'HO',source:'official',startsAt:'2026-12-08T03:00:00Z'},fixture2={...f,id:'unit-02',startsAt:'2026-12-09T03:00:00Z'},g={id:f.id,away:f.away,home:f.home,picks:['dot','grok','muse','claude','neon'].map(anchor=>({anchor,forecast:{team:'Away',awayScore:2,homeScore:1,receivedAt:'2026-12-07T02:55:00Z'}}))},board={days:[{day:'2026-12-07',games:[g]},{day:'2026-12-08',games:[{...structuredClone(g),id:fixture2.id}]}]};
test('Pacific lookahead spans DST correctly and does not mistake UTC rollover for the local day',()=>{assert.deepEqual(upcomingDays(NOW),['2026-12-07','2026-12-08']);assert.deepEqual(upcomingDays(Date.parse('2027-03-15T02:00:00Z')),['2027-03-15','2027-03-16']);});
test('all five independently verified published forecasts per exact matchup are required on both days',()=>{assert.equal(assessNightly({schedule:[f,fixture2],board,now:NOW}).complete,true);const b=structuredClone(board);b.days[0].games[0].picks[0].forecast.receivedAt=f.startsAt;b.days[1].games[0].picks[2].forecast.team='Home';const x=assessNightly({schedule:[f,fixture2],board:b,now:NOW});assert.deepEqual(x.status.map(s=>s.postedValidatedPicks),[4,4]);assert.ok(x.status.every(s=>s.gate==='picks_incomplete'));});
test('zero schedules, missing editions, different teams and duplicates never pass',()=>{const gap=assessNightly({schedule:[f],board:{days:[]},now:NOW});assert.deepEqual(gap.status.map(s=>s.gate),['edition_not_exposed','no_verified_schedule']);assert.equal(assessNightly({schedule:[f,f,fixture2],board,now:NOW}).status[0].gate,'fixture_identity_gap');const b=structuredClone(board);b.days[0].games[0].away='Other';assert.equal(assessNightly({schedule:[f,fixture2],board:b,now:NOW}).status[0].gate,'fixture_identity_gap');});
test('schedule is data-only and a mid-read release prevents declaring a coherent board',async()=>{const raw='const publishedFixtures = Object.freeze([\n'+JSON.stringify(f)+',\n]);';assert.deepEqual(parseSchedule(raw),[f]);let reads=0;await assert.rejects(()=>liveReadiness({now:NOW,get:async url=>url.includes('.js')?new Response(raw+' '.repeat(++reads)):Response.json(board)}),/schedule_changed/);});

const d1='2026-12-07',d2='2026-12-08', afterMidnight=Date.parse('2026-12-07T08:17:00Z');
const scheduled={...f,league:'NHL',order:'at'};
const liveFixture={...fixture2,league:'NHL',order:'at',source:'https://example.org/schedule'};
const extra={...liveFixture,id:'game_x.10',awayCode:'XC',homeCode:'YD',away:'Extra City',home:'Yellow Dogs',
 startsAt:'2026-12-08T03:00:00Z'};
const publicExtra={id:extra.id,away:extra.away,home:extra.home,picks:g.picks.map(p=>({...p,forecast:{...p.forecast,team:extra.away}}))};
const overlay=(day,fixtures)=>({day,fixtures,picks:[],finals:[],reports:[]});
const packets=()=>({[d1]:overlay(d1,[{...scheduled,source:'https://example.org/1'},{...extra}]),[d2]:overlay(d2,[{...liveFixture}])});
const dynamicBoard=()=>{const out=structuredClone(board);out.days[0].games.push(structuredClone(publicExtra));return out;};
const inspect=(overlays=packets(),published=dynamicBoard())=>assessNightly({schedule:[scheduled],board:published,
 now:afterMidnight,postRollover:true,overlays});

test('post-rollover gate merges overlapping fixtures once and covers a fully dynamic day after the snapshot ends',async()=>{
 const raw='"use strict";const publishedSources=Object.freeze({});const publishedFixtures=Object.freeze(['+JSON.stringify(scheduled)+']);';
 const reads=[];
 const result=await liveReadiness({now:afterMidnight,postRollover:true,get:async (url,options)=>{
  const u=new URL(url);reads.push(u.pathname+u.search);assert.equal(options.method,'GET');
  assert.equal(u.origin,'https://watchthedesk.com');
  if(u.pathname==='/desk-schedule.js')return new Response(raw);
  if(u.pathname==='/desk-terminal-picks-v1.json')return Response.json(dynamicBoard());
  assert.equal(u.pathname,'/api/desk-autopilot/board');
  return Response.json(packets()[u.searchParams.get('day')]);
 }});
 assert.equal(result.complete,true);
 assert.deepEqual(result.status.map(d=>[d.liveAdded,d.eligibleFixtures,d.postedValidatedPicks]),[[1,2,10],[1,1,5]]);
 assert.deepEqual(reads.filter(p=>p.startsWith('/api/')),['/api/desk-autopilot/board?day='+d1,'/api/desk-autopilot/board?day='+d2]);
 assert.equal(reads.filter(p=>p==='/desk-schedule.js').length,2);
});
test('a stale terminal or an unpublished source ballot cannot satisfy the live inventory',()=>{
 const overlays=packets(),published=dynamicBoard();
 assert.equal(inspect(overlays,board).status[0].gate,'fixture_identity_gap');
 overlays[d2].picks=g.picks.map(p=>({...p,fixtureId:liveFixture.id}));
 published.days[1].games[0].picks.pop();
 const second=inspect(overlays,published).status[1];
 assert.equal(second.gate,'picks_incomplete');
 assert.equal(second.postedValidatedPicks,4);
 assert.equal(second.completeByAnchor.neon,0);
});
test('live day, fixture identity, source and duplicate checks fail closed even if the terminal looks complete',()=>{
 for(const change of [{homeCode:'ALT'},{startsAt:'2026-12-08T03:10:00Z'},{league:'NFL'}]){
  const overlays=packets();Object.assign(overlays[d1].fixtures[0],change);
  assert.equal(inspect(overlays).status[0].gate,'fixture_identity_gap');
 }
 for(const change of [{source:'http://example.org'},{startsAt:scheduled.startsAt},{order:'invalid'}]){
  const overlays=packets();overlays[d2].fixtures=[{...liveFixture,...change}];
  assert.equal(inspect(overlays).status[1].gate,'fixture_identity_gap');
 }
 const overlays=packets();
 overlays[d1].fixtures.push({...extra});
 assert.equal(inspect(overlays).complete,true);
 overlays[d1].fixtures.push({...extra,awayCode:'CONFLICT'});
 assert.equal(inspect(overlays).status[0].gate,'fixture_identity_gap');
 const duplicate=dynamicBoard();duplicate.days.push(duplicate.days[0]);
 assert.equal(inspect(packets(),duplicate).status[0].gate,'fixture_identity_gap');
 for(const bad of [undefined,{day:d2,fixtures:[],picks:[]},overlay(d1,[])]){
  assert.throws(()=>inspect({...packets(),[d2]:bad}),/live_board_invalid_2026-12-08/);
 }
});
test('a failed live source never silently falls back to a green static-only report',async()=>{
 await assert.rejects(()=>liveReadiness({now:afterMidnight,postRollover:true,get:async url=>{
  if(url.includes('/api/desk-autopilot/board'))return new Response('unavailable',{status:503});
  if(url.endsWith('.js'))return new Response('const publishedFixtures = Object.freeze([\n'+JSON.stringify(scheduled)+',\n]);');
  return Response.json(board);
 }}),/source_http_503/);
});

const frozenNHL={...scheduled,id:'nhl-2026020551',awayCode:'STL',away:'St. Louis Blues',homeCode:'BOS',home:'Boston Bruins'};
const liveNHL={...frozenNHL,id:'nhl-espn-401892946',fixtureId:'nhl-espn-401892946',awayTeamId:'19',homeTeamId:'1',
 sourceFixtureId:'401892946',espnEventId:'401892946',forecastStatus:'eligible',
 source:'https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/scoreboard?dates=20261207&limit=500'};
function aliasGate(fixtures, games) {
 return assessNightly({schedule:[frozenNHL],now:afterMidnight,postRollover:true,
   overlays:{[d1]:overlay(d1,fixtures),[d2]:overlay(d2,[])},board:{days:[{day:d1,games}]}}).status[0];
}
test('an unambiguous NHL placeholder uses the live ID once and retains every eligible obligation',()=>{
 const game={id:liveNHL.id,away:liveNHL.away,home:liveNHL.home,picks:[]};
 const result=aliasGate([liveNHL],[game]);
 assert.equal(result.aliases,1);assert.equal(result.listedFixtures,1);
 assert.equal(result.gate,'picks_incomplete');assert.equal(result.dueMissing,5);
 for(const games of [[],[{...game,id:frozenNHL.id}],[game,game]]){
  const stale=aliasGate([liveNHL],games);
  assert.equal(stale.gate,'fixture_identity_gap');assert.equal(stale.dueMissing,5);
 }
});
test('names, sources, orientation and multiple live IDs cannot override a schedule on one matching team',()=>{
 for(const change of [{away:'Seattle Kraken'},{awayCode:'SEA'},{source:'https://example.org/feed'},
   {awayTeamId:'1'},{order:'vs'},{espnEventId:'500'}]){
  assert.equal(aliasGate([{...liveNHL,...change}],[]).aliases,0);
 }
 const second={...liveNHL,id:'nhl-espn-2',fixtureId:'nhl-espn-2',espnEventId:'2',sourceFixtureId:'2'};
 for(const fixtures of [[liveNHL,second],[second,liveNHL]]){
  const result=aliasGate(fixtures,[]);assert.equal(result.aliases,0);assert.equal(result.gate,'fixture_identity_gap');
 }
});
test('next-day forecasts are first due at 19:00 Pacific, and missing matches still count',()=>{
 const overlays=packets();
 overlays[d2].fixtures[0].forecastStatus='eligible';
 const board=dynamicBoard();board.days[1].games=[];
 for(const [hour,expected] of [['02:59:59',0],['03:00:00',5]]){
  const now=Date.parse('2026-12-08T'+hour+'Z');
  const result=assessNightly({schedule:[scheduled],board,now,postRollover:true,overlays});
  assert.equal(result.status[1].dueMissing,expected);
 }
});

test('the cutoff excludes locked, closed and insufficient games and identifies stale incomplete obligations',()=>{
 const overlays=packets(), visible=dynamicBoard();
 const [active,ineligible]=overlays[d1].fixtures;
 active.forecastStatus='eligible';active.observedAt=new Date(afterMidnight-46*60000).toISOString();
 overlays[d2].fixtures[0].forecastStatus='eligible';overlays[d2].fixtures[0].observedAt=new Date(afterMidnight).toISOString();
 visible.days[0].games[0].picks.pop();visible.days[1].games[0].picks=[];
 for(const state of ['closed','locked','insufficient_evidence']){
  ineligible.forecastStatus=state;
  const [today,tomorrow]=inspect(overlays,visible).status;
  assert.deepEqual([today.expectedPicks,today.postedValidatedPicks,today.dueMissing,today.staleEligible,today.staleIncompleteDue],[5,4,1,1,1]);
  assert.deepEqual([tomorrow.gate,tomorrow.dueMissing,tomorrow.duePicks],['not_due',0,0]);
 }
});
test('45-minute freshness applies separately to the latest board and each eligible matchup',async()=>{
 const raw='const publishedFixtures = Object.freeze([\n'+JSON.stringify(scheduled)+',\n]);';
 const run=async(boardAge,gameAge)=>{
  const overlays=packets();
  for(const packet of Object.values(overlays)){
   packet.reports=[{state:'ok'}];packet.updatedAt=afterMidnight-boardAge;
   for(const row of packet.fixtures){row.forecastStatus='eligible';row.observedAt=new Date(afterMidnight-gameAge).toISOString();}
  }
  return liveReadiness({now:afterMidnight,postRollover:true,get:async url=>{
   if(url.endsWith('.js'))return new Response(raw);
   if(url.endsWith('.json'))return Response.json(dynamicBoard());
   return Response.json(overlays[new URL(url).searchParams.get('day')]);
  }});
 };
 const max=45*60000;
 assert.equal((await run(max,max)).ready,true);
 assert.equal((await run(max+1,0)).scheduledCheck.healthyFeed,false);
 const stale=await run(0,max+1);
 assert.equal(stale.ready,false);assert.equal(stale.status[0].staleEligible,2);assert.equal(stale.status[0].staleIncompleteDue,0);
});

test('a recent day write cannot hide one league with old fixtures or a game with zero validated forecasts',()=>{
 const overlays=packets(),published=dynamicBoard();
 const [first,second]=overlays[d1].fixtures;
 overlays[d1].updatedAt=afterMidnight-31001;
 first.forecastStatus=second.forecastStatus='eligible';
 first.observedAt=new Date(afterMidnight-46*60000).toISOString();
 second.league='NCAA men’s basketball';
 second.observedAt=new Date(afterMidnight-5000).toISOString();
 published.days[0].games[0].picks=[];
 const tomorrow=overlays[d2].fixtures[0];
 tomorrow.forecastStatus='eligible';
 published.days[1].games[0].picks=[];
 const [today,next]=inspect(overlays,published).status;
 assert.equal(today.publicationAgeSeconds,32);
 assert.deepEqual(today.byLeague.NHL,{eligible:1,oldestEligibleAgeSeconds:2760,staleEligible:1,dueWithoutPicks:1,
   pastStart:0,pastStartWithoutPicks:0,pastStartPartial:0});
 assert.equal(today.byLeague.NCAAM.oldestEligibleAgeSeconds,5);
 assert.equal(today.byLeague.NCAAM.staleEligible,0);
 assert.equal(today.byLeague.NCAAM.dueWithoutPicks,0);
 assert.equal(next.publicationAgeSeconds,null);
 assert.equal(next.byLeague.NHL.oldestEligibleAgeSeconds,null);
 assert.equal(next.byLeague.NHL.staleEligible,1);
 assert.equal(next.byLeague.NHL.dueWithoutPicks,0);
});
test('kickoff leaves a record of missing or partial forecasts without reopening the pregame gate',()=>{
 const overlays=packets(),published=dynamicBoard();
 for(const packet of Object.values(overlays))for(const row of packet.fixtures){
   row.forecastStatus='eligible';
   row.observedAt=f.startsAt;
 }
 const [a,b]=published.days[0].games;
 a.picks=[a.picks[0],a.picks[0]];
 b.picks[0].forecast.receivedAt=f.startsAt;
 const check=now=>assessNightly({schedule:[scheduled],board:published,now,postRollover:true,overlays}).status[0];
 const before=check(Date.parse(f.startsAt)-1);
 assert.equal(before.dueMissing,6);
 assert.equal(before.byLeague.NHL.dueWithoutPicks,1);
 const at=check(Date.parse(f.startsAt));
 assert.equal(at.dueMissing,0);
 assert.equal(at.gate,'complete');
 assert.equal(at.postedValidatedPicks,0);
 assert.deepEqual(at.byLeague.NHL,{eligible:0,oldestEligibleAgeSeconds:null,staleEligible:0,dueWithoutPicks:0,
   pastStart:2,pastStartWithoutPicks:1,pastStartPartial:1});
 overlays[d1].fixtures.forEach(r=>r.forecastStatus='closed');
 assert.deepEqual(check(Date.parse(f.startsAt)+60000).byLeague,at.byLeague);
});
test('diagnostics preserve identity failures and never hide a stale duplicate behind a newer observation',()=>{
 const p=packets(),rows=p[d1].fixtures;
 const old={...rows[0],forecastStatus:'eligible',observedAt:new Date(afterMidnight-3600000).toISOString()};
 const current={...old,observedAt:new Date(afterMidnight).toISOString()};
 for(const pair of [[old,current],[current,old]]){
   p[d1].fixtures=[...pair,null];
   const [day]=inspect(p).status;
   assert.equal(day.gate,'fixture_identity_gap');
   assert.equal(day.byLeague.NHL.eligible,1);
   assert.equal(day.byLeague.NHL.staleEligible,1);
   assert.equal(day.byLeague.NHL.oldestEligibleAgeSeconds,3600);
 }
});
test('a malformed historical receipt cannot interrupt validation of current forecasts',()=>{
 const overlays=packets(),published=dynamicBoard();
 overlays[d1].fixtures.forEach(f=>f.forecastStatus='closed');
 const row=published.days[0].games[0];
 row.picks[0].forecast.receivedAt={toString:null};
 const [day]=assessNightly({schedule:[scheduled],board:published,now:Date.parse(f.startsAt),postRollover:true,overlays}).status;
 assert.equal(day.gate,'complete');
 assert.equal(day.byLeague.NHL.pastStartPartial,1);
 assert.equal(day.byLeague.NHL.pastStartWithoutPicks,0);
});
test('a null pick cannot greenlight a board and duplicate daily editions cannot establish past coverage',()=>{
 const overlays=packets(),published=dynamicBoard();
 overlays[d1].fixtures.forEach(f=>f.forecastStatus='eligible');
 published.days[0].games[0].picks.push(null);
 assert.equal(inspect(overlays,published).status[0].gate,'fixture_identity_gap');
 published.days[0].games[0].picks.pop();
 published.days.push({day:d1,games:[]});
 for(const days of [published.days,[...published.days].reverse()]){
   const [day]=assessNightly({schedule:[scheduled],board:{days},now:Date.parse(f.startsAt),postRollover:true,overlays}).status;
   assert.equal(day.gate,'fixture_identity_gap');
   assert.equal(day.byLeague.NHL.pastStartWithoutPicks,2);
 }
});
test('a complete forecast board still explains every failed feed check without echoing provider text',async()=>{
 const inputs=structuredClone(packets());
 for(const p of Object.values(inputs)){
  p.updatedAt=afterMidnight;
  p.reports=[{league:'NHL',state:'partial'}];
  for(const f of p.fixtures){f.forecastStatus='eligible';f.observedAt=new Date(afterMidnight).toISOString();}
 }
 const read=()=>liveReadiness({now:afterMidnight,postRollover:true,get:async url=>{
  if(url.endsWith('.js'))return new Response('const publishedFixtures=Object.freeze(['+JSON.stringify(scheduled)+']);');
  if(url.endsWith('.json'))return Response.json(dynamicBoard());
  return Response.json(inputs[new URL(url).searchParams.get('day')]);
 }});
 const initial=await read();
 assert.equal(initial.ready,true);
 assert.deepEqual(initial.scheduledCheck.feedFailures,[]);
 inputs[d1].reports=['NCAAM','NBA','NCAAM','private | ::warning::'].map(league=>({league,state:'unavailable',errors:['private']}));
 inputs[d2].updatedAt-=46*60000;
 const blocked=await read();
 assert.equal(blocked.ready,false);
 assert.equal(blocked.scheduledCheck.healthyFeed,false);
 assert.equal(blocked.scheduledCheck.verifiedSchedule,true);
 assert.equal(blocked.status[0].postedValidatedPicks,blocked.status[0].duePicks);
 assert.deepEqual(blocked.scheduledCheck.feedFailures,[
  {day:d1,code:'source_unavailable',count:4,leagues:['NBA','NCAAM']},
  {day:d2,code:'board_stale',count:1,ageSeconds:2760}
 ]);
 assert.doesNotMatch(JSON.stringify(blocked),/private|::warning/);
 inputs[d1].reports=[];
 inputs[d1].fixtures=[];
 inputs[d1].updatedAt=null;
 inputs[d2].updatedAt=afterMidnight+30001;
 inputs[d2].fixtures[0].forecastStatus='private';
 const invalid=await read();
 assert.deepEqual(invalid.scheduledCheck.feedFailures,[
  {day:d1,code:'board_time_missing',count:1},{day:d1,code:'board_empty',count:1},
  {day:d1,code:'reports_missing',count:1},{day:d2,code:'board_in_future',count:1,ageSeconds:31},
  {day:d2,code:'invalid_forecast_status',count:1,leagues:['NHL']}
 ]);
 assert.doesNotMatch(JSON.stringify(invalid),/private/);
});

test('morning opening is due by 06:30 Pacific in both standard and daylight time',async()=>{
 const {openingDue}=await import('./readiness.mjs');
 for(const instant of ['2026-12-17T14:30:00Z','2027-06-17T13:30:00Z']){
  assert.equal(openingDue(Date.parse(instant)-1),false);
  assert.equal(openingDue(Date.parse(instant)),true);
 }
});
test('the morning report flags scheduled games without evidence, excluding cancellations and tomorrow before prep',async()=>{
 const raw='const publishedFixtures = Object.freeze(['+JSON.stringify(scheduled)+']);';
 for(const status of ['locked','insufficient_evidence','closed']){
  const overlays=packets();
  for(const packet of Object.values(overlays)){
   packet.reports=[{state:'ok'}];packet.updatedAt=afterMidnight;
   for(const row of packet.fixtures){row.forecastStatus='eligible';row.observedAt=new Date(afterMidnight).toISOString();}
  }
  overlays[d1].fixtures[0].forecastStatus=status;
  overlays[d2].fixtures[0].forecastStatus='insufficient_evidence';
  const out=await liveReadiness({now:afterMidnight,postRollover:true,get:async url=>{
   if(url.endsWith('.js'))return new Response(raw);
   if(url.endsWith('.json'))return Response.json(dynamicBoard());
   return Response.json(overlays[new URL(url).searchParams.get('day')]);
  }});
  assert.equal(out.status[0].dueMissing,0);
  assert.equal(out.ready,status==='closed');
  assert.equal(out.scheduledCheck.waitingForEvidence,status==='closed'?0:1);
 }
});

test('a future unconfirmed game blocks feed readiness without creating a filing obligation',async()=>{
 const raw='const publishedFixtures = Object.freeze(['+JSON.stringify(scheduled)+']);';
 const check=async(state,now)=>{
  const overlays=packets(),terminal=dynamicBoard();
  for(const packet of Object.values(overlays)){
   packet.updatedAt=now;
   packet.reports=[{league:'NHL',state:'partial'}];
   for(const row of packet.fixtures){
    row.forecastStatus='eligible';
    row.observedAt=new Date(now).toISOString();
   }
  }
  Object.assign(overlays[d1].fixtures[0],{state,forecastStatus:'closed'});
  terminal.days[0].games[0].picks=[];
  return liveReadiness({now,postRollover:true,get:async url=>{
   if(url.endsWith('.js'))return new Response(raw);
   if(url.endsWith('.json'))return Response.json(terminal);
   return Response.json(overlays[new URL(url).searchParams.get('day')]);
  }});
 };
 const pending=await check('unconfirmed',afterMidnight);
 assert.equal(pending.ready,false);
 assert.equal(pending.scheduledCheck.healthyFeed,false);
 assert.deepEqual(pending.scheduledCheck.feedFailures,[{day:d1,code:'fixture_unconfirmed',count:1,leagues:['NHL']}]);
 const first=pending.status[0];
 assert.deepEqual([first.eligible,first.duePicks,first.dueMissing,first.dueWithoutPicks],[1,5,0,0]);
 assert.equal((await check('canceled',afterMidnight)).ready,true);
 const started=await check('unconfirmed',Date.parse(scheduled.startsAt));
 assert.equal(started.ready,true);
 assert.equal(started.status[0].byLeague.NHL.pastStartWithoutPicks,1);
});
test('the fallback distinguishes empty games from partial coverage and excludes tomorrow before prep',()=>{
 const overlays=packets();
 for(const packet of Object.values(overlays))for(const row of packet.fixtures)row.forecastStatus='eligible';
 const published=dynamicBoard();
 published.days[0].games[0].picks.pop();
 published.days[0].games[1].picks=[];
 published.days[1].games[0].picks=[];
 const [today,tomorrow]=inspect(overlays,published).status;
 assert.deepEqual(today.coverageByCount,[1,0,0,0,1,0]);
 assert.equal(today.dueWithoutPicks,1);assert.equal(today.dueMissing,6);
 assert.equal(today.earliestUncoveredStart,new Date(extra.startsAt).toISOString());
 assert.equal(tomorrow.dueWithoutPicks,0);assert.equal(tomorrow.earliestUncoveredStart,null);
 assert.deepEqual(tomorrow.coverageByCount,[0,0,0,0,0,0]);
});
test('a missing fifth pick has a deadline even when every game has a forecast',()=>{
 const overlays=packets(),visible=dynamicBoard();
 for(const packet of Object.values(overlays))for(const row of packet.fixtures)row.forecastStatus='eligible';
 visible.days[0].games[1].picks.splice(1,1);
 const [today,tomorrow]=inspect(overlays,visible).status;
 assert.equal(today.dueMissing,1);assert.equal(today.earliestUncoveredStart,null);
 assert.equal(today.earliestIncompleteStart,new Date(extra.startsAt).toISOString());
 assert.equal(tomorrow.earliestIncompleteStart,null);
});
test('a missing terminal row, conflicting matchup, duplicate anchor or late forecast never clears a blank game',()=>{
 const overlays=packets();
 overlays[d1].fixtures[0].forecastStatus='eligible';overlays[d1].fixtures[1].forecastStatus='locked';
 for(const change of [games=>games.shift(),games=>{games[0].home='Other'},
   games=>{games[0].picks=[games[0].picks[0],games[0].picks[0]]},
   games=>{for(const pick of games[0].picks)pick.forecast.receivedAt=f.startsAt}]){
   const published=dynamicBoard();change(published.days[0].games);
   const check=inspect(overlays,published).status[0];
   assert.equal(check.dueWithoutPicks,1);
   assert.deepEqual(check.coverageByCount,[1,0,0,0,0,0]);
 }
});

test('fresh scores cannot reset a stale or never verified league schedule',async()=>{
 const inputs=packets();
 for(const p of Object.values(inputs)){
  p.updatedAt=afterMidnight;
  p.reports=[{league:'NHL',state:'partial',scheduleComplete:false,unbound:1,lastCompleteAt:new Date(afterMidnight-2700000).toISOString()}];
  for(const f of p.fixtures){f.forecastStatus='eligible';f.observedAt=new Date(afterMidnight).toISOString();}
 }
 const read=()=>liveReadiness({now:afterMidnight,postRollover:true,get:async url=>{
  if(url.endsWith('.js'))return new Response('const publishedFixtures=Object.freeze(['+JSON.stringify(scheduled)+']);');
  if(url.endsWith('.json'))return Response.json(dynamicBoard());
  return Response.json(inputs[new URL(url).searchParams.get('day')]);
 }});
 const atLimit=await read();
 assert.equal(atLimit.scheduledCheck.healthyFeed,true);
 assert.equal(atLimit.status[0].byLeague.NHL.lastCompleteAgeSeconds,2700);
 inputs[d1].reports[0].lastCompleteAt=new Date(afterMidnight-2700001).toISOString();
 inputs[d2].reports[0].lastCompleteAt=null;
 const stale=await read();
 assert.equal(stale.status[0].publicationAgeSeconds,0);
 assert.equal(stale.status[0].byLeague.NHL.unbound,1);
 assert.equal(stale.status[1].byLeague.NHL.lastCompleteAgeSeconds,null);
 assert.equal(stale.ready,false);
 assert.deepEqual(stale.scheduledCheck.feedFailures,[
  {day:d1,code:'league_schedule_stale',count:1,leagues:['NHL']},
  {day:d2,code:'no_complete_schedule',count:1,leagues:['NHL']}]);
});
