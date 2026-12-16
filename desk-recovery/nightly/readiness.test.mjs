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
const packets=()=>({[d1]:overlay(d1,[{...scheduled,source:'https://example.org/1'},extra]),[d2]:overlay(d2,[liveFixture])});
const dynamicBoard=()=>{const out=structuredClone(board);out.days[0].games.push(structuredClone(publicExtra));return out;};
const inspect=(overlays=packets(),published=dynamicBoard())=>assessNightly({schedule:[scheduled],board:published,
 now:afterMidnight,postRollover:true,overlays});

test('post-rollover gate merges overlapping fixtures once and covers a fully dynamic day after the snapshot ends',async()=>{
 const raw='const publishedFixtures = Object.freeze([\n'+JSON.stringify(scheduled)+',\n]);';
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
