import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const yaml=readFileSync(new URL('../.github/workflows/desk-sportsbook-snapshot.yml',import.meta.url),'utf8');
const body=yaml.split("          node --input-type=module <<'JS'\n")[1].split('\n          JS')[0]
 .split('\n').map(s=>s.slice(10)).join('\n').replace(/^main\(\).+$/m,'')
 .replace("'./scripts/desk-autopilot/schedule.mjs'",JSON.stringify(new URL('../scripts/desk-autopilot/schedule.mjs',import.meta.url).href));
const {captureSportsbookBatch,decodeFixtures,decodeBoard,loadBoard,creditLimit,slotOpen,main}=await import('data:text/javascript;base64,'+Buffer.from(body).toString('base64'));
const start='2026-12-12T01:00:00Z', now=Date.parse('2026-12-11T15:00:00Z');
const cup={id:'0062600001',league:'NBA Cup',startsAt:start,away:'San Antonio Spurs',home:'Boston Celtics',sourceFixtureId:'0062600001',order:'vs',source:'nbaDec11-0062600001'};
const fixtures=(...games)=>decodeFixtures('const publishedFixtures=Object.freeze('+JSON.stringify(games)+');');
test('the sportsbook captures the same games from published and compact schedules',()=>{
 const pretty='const publishedFixtures = Object.freeze([\n  '+JSON.stringify(cup)+',\n]);';
 assert.deepEqual(decodeFixtures(pretty),fixtures(cup));
 assert.throws(()=>fixtures(cup,cup),/invalid_schedule/);
 assert.throws(()=>decodeFixtures('const publishedFixtures=Object.freeze([run()]);'),/invalid_schedule/);
});
const teams=[cup.away,cup.home];
const event=(reverse=false,when=start)=>({id:'a'.repeat(32),sport_key:'basketball_nba',away_team:teams[reverse?1:0],home_team:teams[reverse?0:1],commence_time:when,
 bookmakers:[{key:'draftkings',title:'DraftKings',markets:[
 {key:'h2h',last_update:new Date(now-30000).toISOString(),outcomes:[{name:teams[0],price:1.92},{name:teams[1],price:1.92}]},
 {key:'spreads',last_update:new Date(now-30000).toISOString(),outcomes:[{name:teams[0],price:1.92,point:-3.5},{name:teams[1],price:1.92,point:3.5}]}]}]});
async function run(games,events,claim=true,at=now){
 const calls=[];let held=0;
 const r=await captureSportsbookBatch({fixtures:fixtures(...games),key:'offline-fixture-key',clock:()=>at,expectedDay:'2026-12-11',dailyBudget:8,
  reserve:async x=>{held=x.maximumCredits;return claim;},get:async url=>{
   calls.push(url);const meta=url.endsWith('?all=true');return Response.json(meta?[{key:'basketball_nba',active:true}]:events,{
    headers:{'x-requests-last':meta?'0':'2','x-requests-remaining':'100'}});
  }});
 return {r,calls,held};
}
test('exact Friday Cup schedule is selected and shares the NBA quota',async()=>{
 for(const reverse of [false,true]){
  const {r,calls,held}=await run([cup],[event(reverse)]);
  assert.equal(held,2);assert.equal(calls.length,2);
  assert.match(calls[1],/basketball_nba\/odds/);
  assert.equal(r.state,'ready');assert.equal(r.credits,2);
  assert.deepEqual(r.batches.map(q=>[q.fixtureId,q.kind]),[[cup.id,'h2h'],[cup.id,'spreads']]);
  assert.deepEqual(r.batches[1].outcomes.map(o=>[o.side,o.line]),[['away',-3.5],['home',3.5]]);
 }
});
test('noncanonical neutral cases, mismatched times, other teams and duplicates fail closed',async()=>{
 for(const f of [{...cup,league:'NBA'},{...cup,sourceFixtureId:'different'},{...cup,source:'manual-0062600001'},{...cup,id:'0032600001',sourceFixtureId:'0032600001'}])assert.deepEqual(fixtures(f),[]);
 for(const events of [[event(false,'2026-12-12T01:00:01Z')],[{...event(),home_team:'Another Celtics'}],[event(),event(true)]]){
  const {r}=await run([cup],events);assert.equal(r.state,'unavailable');assert.equal(r.batches.length,0);
 }
 const ordinary={...cup,id:'0022600999',sourceFixtureId:'0022600999',league:'NBA',order:'at'};
 assert.equal((await run([ordinary],[event(true)])).r.batches.length,0);
 assert.equal((await run([ordinary],[event(false)])).r.batches.length,2);
});
test('no quote after cutoff or paid call if the daily reservation is already taken',async()=>{
 const x=await run([cup],[event()],false);assert.equal(x.r.state,'already_reserved_or_budget_blocked');assert.equal(x.r.credits,0);assert.equal(x.calls.length,1);
 const y=await run([cup],[event()],true,Date.parse(start)-120000);assert.equal(y.r.state,'no_verified_fixtures');assert.equal(y.calls.length,0);
});

const morning=Date.parse('2026-12-26T14:00:00Z'),day='2026-12-26';
const stamp=t=>new Date(t).toISOString();
const game={id:'nfl-espn-401873145',fixtureId:'nfl-espn-401873145',league:'NFL',startsAt:'2026-12-26T21:30:00.000Z',
 awayCode:'CIN',homeCode:'IND',away:'Cincinnati Bengals',home:'Indianapolis Colts',awayTeamId:'4',homeTeamId:'11',
 order:'at',sourceFixtureId:'401873145',espnEventId:'401873145',
 source:'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=20261226&limit=500',
 state:'scheduled',observedAt:stamp(morning-60000),forecastStatus:'eligible'};
const board=(...games)=>({day,updatedAt:morning-30000,finals:[],fixtures:games,
 reports:[{league:'NFL',state:'ok',scheduled:games.length,eligible:games.length,rejected:0}]});
test('a fresh board extends the calendar through a verified pregame fixture and QA-only reads',async()=>{
 const calls=[];
 const get=async(url,init)=>{
  calls.push(url);assert.equal(init.headers['X-Desk-QA'],'1');assert.equal(init.cache,'no-store');
  assert.equal(init.method,'GET');assert.equal(init.redirect,'error');
  if(url.endsWith('/desk-schedule.js'))return new Response('const publishedFixtures=Object.freeze('+JSON.stringify([cup])+');');
  return Response.json(board(game));
 };
 const result=await loadBoard(get,day,()=>morning);
 assert.deepEqual(calls.sort(),['https://watchthedesk.com/api/desk-autopilot/board?day='+day,'https://watchthedesk.com/desk-schedule.js']);
 assert.equal(result.fixtures.length,1);assert.equal(result.fixtures[0].id,game.id);
 assert.equal(result.fixtures[0].league,'nfl');assert.equal(result.fixtures[0].neutralCup,false);
 assert.equal(decodeBoard({...board(game),updatedAt:morning-45*60000,fixtures:[{...game,observedAt:stamp(morning-45*60000)}]},[],day,morning).fixtures.length,1);
});
test('a conflicting, stale, unverified or settled board never falls back to the legacy calendar',()=>{
 for(const changed of [{...board(game),day:'2026-12-25'},{...board(game),updatedAt:morning+1},
  {...board(game),updatedAt:morning-45*60000-1},{...board(game),fixtures:null},
  {...board(game),reports:[]},{...board(game),reports:[{league:'NFL',state:'partial',rejected:1}]},
  {...board(game),finals:[{fixtureId:game.id}]},board(game,game),board(game,{...game,state:'final'}),
  board(game,{...game,id:'nfl-espn-123456789',fixtureId:'nfl-espn-123456789',sourceFixtureId:'123456789',espnEventId:'123456789'})]){
  const r=decodeBoard(changed,[],day,morning);assert.deepEqual(r.fixtures,[]);assert.ok(r.reason);
 }
 for(const change of [{id:'unbound'}, {fixtureId:'different'}, {espnEventId:'999'}, {sourceFixtureId:'123'},
  {source:game.source.replace('espn.com','espn.com.example')},{source:game.source.replace('20261226','20261225')},
  {awayTeamId:game.homeTeamId},{awayCode:game.homeCode},{away:game.home},{homeTeamId:null},{awayCode:'\n'},
  {order:'vs'},{state:'live'},{state:'unconfirmed'},{state:'final'},{forecastStatus:'insufficient_evidence'},
  {forecastStatus:'locked'},{observedAt:stamp(morning+1)},{observedAt:stamp(morning-45*60000-1)},
  {startsAt:stamp(morning+180000)},{startsAt:'2026-12-27T18:00:00Z'},{startsAt:'2026-12-26 22:00:00'}]){
  const r=decodeBoard(board({...game,...change}),[],day,morning);assert.deepEqual(r.fixtures,[],JSON.stringify(change));assert.ok(r.reason);
 }
 assert.deepEqual(decodeBoard(board(game),[{...game,league:'nfl',away:'Conflicting club'}],day,morning).fixtures,[]);
 assert.equal(decodeBoard(board({...game,startsAt:stamp(morning+180001)}),[],day,morning).fixtures.length,1);
});
test('current neutral Cup identity still requires published confirmation and exact start',()=>{
 const live={...game,...cup,fixtureId:cup.id,espnEventId:'401910188',awayCode:'SAS',homeCode:'BOS',
  observedAt:stamp(now-60000),source:'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=20261211&limit=500'};
 const packet={...board(live),day:'2026-12-11',updatedAt:now,reports:[{league:'NBA',state:'ok',scheduled:1,eligible:1,rejected:0}]};
 assert.equal(decodeBoard(packet,fixtures(cup),packet.day,now).fixtures[0].neutralCup,true);
 assert.deepEqual(decodeBoard(packet,[],packet.day,now).fixtures,[]);
 assert.deepEqual(decodeBoard(packet,fixtures({...cup,startsAt:stamp(Date.parse(start)+1000)}),packet.day,now).fixtures,[]);
});
test('budget is unarmed by default, hard capped at eight credits and checked before any provider access',async()=>{
 for(const v of [undefined,null,'',1,'0',' 2','2.0','01','1e1','9','-2','8\n'])assert.equal(creditLimit(v),0);
 assert.equal(creditLimit('2'),2);assert.equal(creditLimit('8'),8);
 for(const dailyBudget of [undefined,0,1,2.5,9]){
  const r=await captureSportsbookBatch({fixtures:fixtures(cup),dailyBudget,key:'offline',clock:()=>now,
   expectedDay:'2026-12-11',get:()=>assert.fail('No provider call'),reserve:()=>assert.fail('No reservation')});
  assert.equal(r.state,dailyBudget===1?'daily_budget_insufficient':'budget_disabled');
 }
});
test('delayed slots share the same Pacific window and stop before a late reservation',async()=>{
 assert.equal((yaml.match(/- cron:/g)??[]).length,2);assert.match(yaml,/'7 13 \* \* \*'/);assert.match(yaml,/'7 14 \* \* \*'/);
 for(const opening of [morning,Date.parse('2026-07-01T13:00:00Z')]){
  for(const [offset,open] of [[-1,false],[0,true],[3*3600000-1,true],[3*3600000,false]])assert.equal(slotOpen('schedule',opening+offset),open);
 }
 assert.equal(slotOpen('unexpected',morning),false);
 let at=now,requests=0,reservations=0;
 const r=await captureSportsbookBatch({fixtures:fixtures(cup),dailyBudget:2,key:'offline',clock:()=>at,expectedDay:'2026-12-11',
  reserve:()=>{reservations++;return true;},get:async()=>{
   requests++;at=Date.parse('2026-12-11T17:00:00Z');
   return Response.json([{key:'basketball_nba',active:true}],{headers:{'x-requests-last':'0','x-requests-remaining':'100'}});
  }});
 assert.equal(r.state,'capture_window_closed');assert.equal(requests,1);assert.equal(reservations,0);
});

test('the full runner skips by default and two eligible slots share one paid batch and one publication',async t=>{
 let time=morning; t.mock.method(Date,'now',()=>time);
 const env={EVENT_NAME:'schedule',GITHUB_REF:'refs/heads/main',GITHUB_RUN_ATTEMPT:'1',THE_ODDS_API_KEY:'private-key',DESK_EVIDENCE_SYNC_TOKEN:'private-token'};
 const records=[],claims=[],quotes=[],requests=[];
 const log=line=>{assert.doesNotMatch(line,/private/);records.push(JSON.parse(line.slice('SPORTSBOOK_CAPTURE '.length)));};
 const providerEvent=event();Object.assign(providerEvent,{away_team:game.away,home_team:game.home,sport_key:'americanfootball_nfl',commence_time:game.startsAt});
 for(const market of providerEvent.bookmakers[0].markets){
  market.last_update=stamp(morning-10000);
  market.outcomes.forEach((o,i)=>o.name=i?game.home:game.away);
 }
 const lease='00000000-0000-4000-8000-000000000000';
 const fetchImpl=async (url,init)=>{
  requests.push(url);
  const {hostname,pathname}=new URL(url);
  if(hostname==='watchthedesk.com'){
   if(init.method==='GET')assert.equal(init.headers['X-Desk-QA'],'1');
   else assert.equal(init.headers.Authorization,'Bearer private-token');
   if(pathname==='/api/desk-autopilot/board')return Response.json(board(game));
   if(pathname==='/desk-schedule.js')return new Response('const publishedFixtures=Object.freeze('+JSON.stringify([cup])+');');
   if(pathname==='/api/desk-sportsbook/reserve'){
    claims.push(JSON.parse(init.body));return claims.length===1?Response.json({lease},{status:201}):new Response('',{status:409});
   }
   if(pathname==='/api/desk-sportsbook/publish'){
    const result=JSON.parse(init.body);assert.equal(result.lease,lease);
    quotes.push(...result.rows);return Response.json({count:quotes.length},{status:201});
   }
   if(pathname==='/api/desk-sportsbook')return Response.json({quotes});
  }
  assert.equal(hostname,'api.the-odds-api.com');assert.equal(init.headers['x-api-key'],'private-key');
  const meta=url.endsWith('?all=true');
  if(!meta)assert.equal(claims.length,1);
  return Response.json(meta?[{key:'americanfootball_nfl',active:true}]:[providerEvent],{headers:{'x-requests-last':meta?'0':'2','x-requests-remaining':'80'}});
 };
 const run=()=>main({env,log,fetchImpl});
 await run();assert.equal(records.at(-1).reason,'budget_disabled');assert.deepEqual(requests,[]);
 env.DAILY_CREDITS='2';
 await run();time+=20*60000;await run();
 assert.deepEqual(records.map(r=>r.state),['skipped','ready','already_reserved_or_budget_blocked']);
 assert.equal(records[1].readback,true);assert.equal(records[1].credits,2);assert.equal(records[1].published,2);
 assert.deepEqual(claims,[1,2].map(()=>({day,maximumCredits:2,scope:'sportsbook_daily_v1',remaining:80})));
 assert.equal(requests.filter(url=>url.includes('/odds?')).length,1);
 assert.equal(requests.filter(url=>url.endsWith('/publish')).length,1);
 assert.ok(quotes.every(q=>q.fixtureId===game.id&&q.paperOnly===true&&q.settlement==='unverified'));
});

test('a short daily budget, expired board or insufficient provider quota blocks the reservation',async()=>{
 for(const [budget,validThrough,remaining,expected] of [[2,now+1,100,'daily_budget_insufficient'],[4,now-1,100,'capture_window_closed'],[4,now+1,3,'insufficient_quota']]){
  let calls=0,claims=0;
  const r=await captureSportsbookBatch({fixtures:[...fixtures(cup),{...game,league:'nfl',startsAt:start}],key:'fixture',
   expectedDay:'2026-12-11',dailyBudget:budget,validThrough,clock:()=>now,reserve:()=>{claims++;return true;},
   get:async()=>{calls++;return Response.json([{key:'basketball_nba',active:true}],
    {headers:{'x-requests-last':'0','x-requests-remaining':String(remaining)}});}});
  assert.equal(r.state,expected);assert.equal(calls,expected==='insufficient_quota'?1:0);assert.equal(claims,0);
 }
});

test('a failed schedule or board read is explicitly skipped before a provider lookup',async t=>{
 t.mock.method(Date,'now',()=>morning);
 for(const [failure,reason] of [['board','board_http_error'],['calendar','calendar_http_error'],['invalid','board_or_calendar_unreadable']]){
  const logs=[],requests=[];
  await main({env:{EVENT_NAME:'schedule',GITHUB_REF:'refs/heads/main',GITHUB_RUN_ATTEMPT:'1',DAILY_CREDITS:'8',THE_ODDS_API_KEY:'offline',DESK_EVIDENCE_SYNC_TOKEN:'offline'},
   log:line=>logs.push(line),fetchImpl:async(url,init)=>{
    requests.push(url);assert.equal(init.method,'GET');
    if(failure==='invalid')return new Response('broken response');
    return new Response('',{status:url.endsWith('/desk-schedule.js')===(failure==='calendar')?503:200});
   }});
  assert.equal(requests.length,2);assert.ok(requests.every(url=>url.startsWith('https://watchthedesk.com/')));
  assert.equal(logs.length,1);assert.match(logs[0],new RegExp(reason));
 }
});
