import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const yaml=readFileSync(new URL('../.github/workflows/desk-sportsbook-snapshot.yml',import.meta.url),'utf8');
const body=yaml.split("          node --input-type=module <<'JS'\n")[1].split('\n          JS')[0]
 .split('\n').map(s=>s.slice(10)).join('\n').replace(/^main\(\).+$/m,'')
 .replace("'./scripts/desk-autopilot/schedule.mjs'",JSON.stringify(new URL('../scripts/desk-autopilot/schedule.mjs',import.meta.url).href));
const {captureSportsbookBatch,decodeFixtures}=await import('data:text/javascript;base64,'+Buffer.from(body).toString('base64'));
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
 const r=await captureSportsbookBatch({fixtures:fixtures(...games),key:'offline-fixture-key',clock:()=>at,expectedDay:'2026-12-11',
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
