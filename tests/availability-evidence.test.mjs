import test from 'node:test';
import assert from 'node:assert/strict';
import {collectAvailabilityEvidence} from '../lib/availability-evidence.mjs';

const NOW=Date.parse('2026-12-05T20:00:00Z'),FUTURE='2026-12-06T18:00:00Z';
const config={SPORTSDATAIO_API_KEY:'test-secret-never-log',SPORTSDATAIO_DATA_MODE:'production'};
const nflFixture={league:'nfl',date:FUTURE,teams:[{name:'Atlanta Falcons'},{name:'Carolina Panthers'}]};
const nbaFixture={league:'nba',date:FUTURE,teams:[{name:'Boston Celtics'},{name:'New York Knicks'}]};
const nflPlayer={league:'nfl',fixtureAt:FUTURE,playerName:'Test Player',playerId:'123',teamName:'Atlanta Falcons',availability:'day_to_day',injury:{status:'Questionable'},sources:['https://www.espn.com/nfl/player/_/id/123']};
const nbaPlayer={league:'nba',fixtureAt:FUTURE,playerName:'Basket Player',playerId:'456',teamName:'Boston Celtics'};
const nflRow={PlayerID:10,Team:'ATL',FirstName:'Test',LastName:'Player',Status:'Active',InjuryStatus:'Out',InjuryStartDate:'2026-12-02T00:00:00',InjuryBodyPart:'Ankle',InjuryNotes:'Out for the next game.'};
const nbaRow={...nflRow,PlayerID:20,Team:'BOS',FirstName:'Basket',InjuryStatus:'Questionable'};
function fakeGet(overrides={}){
 const calls=[];
 const get=async(url,init)=>{calls.push({url,init});const league=url.includes('/nfl/')?'nfl':'nba',kind=url.endsWith('/Players')?'roster':'injuries',id=league+':'+kind;
  const value=Object.hasOwn(overrides,id)?overrides[id]:[league==='nfl'?nflRow:nbaRow];
  if(value instanceof Response)return value;
  return new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json','Last-Modified':'Sat, 05 Dec 2026 19:55:00 GMT'}});
 };return {get,calls};
}

test('unconfigured, intentionally disabled and production mode requirements remain distinct and make no calls',async()=>{
 for(const [cfg,reason] of [[{},'missing_api_key'],[{...config,SPORTSDATAIO_DATA_MODE:'disabled'},'operator_disabled'],
  [{...config,SPORTSDATAIO_DATA_MODE:'trial'},'production_mode_required']]){
  const r=await collectAvailabilityEvidence([nflFixture],[nflPlayer],cfg,()=>assert.fail('No provider call'),NOW);
  assert.equal(r.status.reason,reason);
  assert.equal(r.status.state,'disabled');
  assert.deepEqual(r.audit,[]);
 }
});
test('missing credentials or explicit production mode makes zero requests and preserves baseline',async()=>{
 for(const cfg of [{},{SPORTSDATAIO_DATA_MODE:'production'},{SPORTSDATAIO_API_KEY:'secret'},{...config,SPORTSDATAIO_DATA_MODE:'trial'}]){
  const r=await collectAvailabilityEvidence([nflFixture],[nflPlayer],cfg,()=>assert.fail('No network allowed'),NOW);
  assert.equal(r.status.state,'disabled');assert.deepEqual(r.players,[nflPlayer]);assert.deepEqual(r.fixtures,[nflFixture]);assert.equal(r.audit.length,0);
 }
});
test('strict team and full-name identity supplements injury status without changing ESPN or inventing report time',async()=>{
 const {get,calls}=fakeGet(),r=await collectAvailabilityEvidence([nflFixture],[nflPlayer],config,get,NOW),p=r.players[0],e=p.availabilityEvidence;
 assert.equal(r.status.state,'ready');assert.equal(r.status.playersMatched,1);assert.equal(e.status,'out');assert.equal(e.playerId,'10');assert.equal(e.reportedAt,null);assert.equal(e.injuryStartDate,'2026-12-02');assert.equal(e.observedAt,'2026-12-05T20:00:00.000Z');assert.equal(e.expiresAt,'2026-12-05T20:15:00.000Z');assert.equal(e.ttlSeconds,900);assert.match(e.scope,/not game-specific/);assert.equal(p.availability,'day_to_day');assert.deepEqual(p.injury,nflPlayer.injury);assert.deepEqual(p.sources,nflPlayer.sources);assert.equal(e.rosterStatus,'Active');assert.equal(e.confirmed,undefined);assert.equal(r.fixtures[0].availabilityEvidence.teams[0].listedInjuries[0].status,'out');
 assert.equal(calls.length,2);assert.ok(calls.every(c=>c.init.headers['Ocp-Apim-Subscription-Key']===config.SPORTSDATAIO_API_KEY&&c.init.redirect==='manual'&&!c.url.includes('key')));assert.ok(!JSON.stringify(r).includes(config.SPORTSDATAIO_API_KEY));
});
test('an empty injury listing means not listed, and an active roster never proves the player will play',async()=>{
 const r=await collectAvailabilityEvidence([nbaFixture],[nbaPlayer],config,fakeGet({'nba:injuries':[]}).get,NOW),e=r.players[0].availabilityEvidence;
 assert.equal(e.status,'not_listed');assert.equal(e.providerStatus,null);assert.equal(e.injuryStartDate,null);assert.equal(e.reportedAt,null);assert.match(r.fixtures[0].availabilityEvidence.unlistedMeaning,/not confirmed/);
 const unknown=await collectAvailabilityEvidence([nflFixture],[nflPlayer],config,fakeGet({'nfl:injuries':[{...nflRow,InjuryStatus:'GTD'}]}).get,NOW);assert.equal(unknown.players[0].availabilityEvidence.status,'unknown');
});
test('ambiguous names, duplicate IDs, abbreviated names and inconsistent injury identities fail closed',async()=>{
 for(const overrides of [
  {'nfl:roster':[nflRow,{...nflRow,PlayerID:11}]},
  {'nfl:roster':[nflRow,{...nflRow,FirstName:'Another'}]},
  {'nfl:injuries':[nflRow,{...nflRow}]},
  {'nfl:injuries':[{...nflRow,Team:'CAR'}]},
  {'nfl:injuries':[{...nflRow,FirstName:'Wrong'}]}
 ]){const r=await collectAvailabilityEvidence([nflFixture],[nflPlayer],config,fakeGet(overrides).get,NOW);assert.equal(r.players[0].availabilityEvidence,undefined);assert.equal(r.status.playersMatched,0);assert.equal(r.status.playersUnmatched,1);}
 const initial=await collectAvailabilityEvidence([nflFixture],[{...nflPlayer,playerName:'T. Player'}],config,fakeGet().get,NOW);assert.equal(initial.players[0].availabilityEvidence,undefined);
 const wrong=await collectAvailabilityEvidence([nflFixture],[{...nflPlayer,teamName:'Carolina Panthers'}],config,fakeGet().get,NOW);assert.equal(wrong.players[0].availabilityEvidence,undefined);
});
test('per-league and projections keys are isolated; one entitlement failure is partial and sanitized',async()=>{
 const cfg={SPORTSDATAIO_DATA_MODE:'production',SPORTSDATAIO_NFL_API_KEY:'nfl-roster-key',SPORTSDATAIO_NFL_PROJECTIONS_API_KEY:'nfl-projections-key',SPORTSDATAIO_NBA_API_KEY:'nba-key'};
 const {get,calls}=fakeGet({'nfl:injuries':new Response('Error can contain nfl-projections-key',{status:403})});
 const r=await collectAvailabilityEvidence([nflFixture,nbaFixture],[nflPlayer,nbaPlayer],cfg,get,NOW);
 assert.equal(r.status.state,'partial');assert.equal(r.players[0].availabilityEvidence,undefined);assert.equal(r.players[1].availabilityEvidence.status,'questionable');assert.equal(calls.length,4);assert.equal(calls.find(c=>c.url.includes('/nfl/scores/')).init.headers['Ocp-Apim-Subscription-Key'],'nfl-roster-key');assert.equal(calls.find(c=>c.url.includes('/nfl/projections/')).init.headers['Ocp-Apim-Subscription-Key'],'nfl-projections-key');assert.ok(r.audit.some(a=>a.reason==='source_not_authorized'));assert.ok(!JSON.stringify(r).includes('-key'));
 const onlyNfl={SPORTSDATAIO_DATA_MODE:'production',SPORTSDATAIO_NFL_API_KEY:'nfl-only'},one=fakeGet();const missing=await collectAvailabilityEvidence([nflFixture,nbaFixture],[nflPlayer,nbaPlayer],onlyNfl,one.get,NOW);assert.equal(missing.status.state,'partial');assert.equal(one.calls.length,2);assert.ok(missing.audit.some(a=>a.league==='nba'&&a.reason==='missing_api_key'));
});
test('access failures and rate limits survive the status projection without raw provider detail',async()=>{
 for(const [status,reason] of [[401,'source_not_authorized'],[403,'source_not_authorized'],[429,'rate_limited']]){
  const {get}=fakeGet({'nfl:injuries':new Response('Private provider response',{status})});
  const r=await collectAvailabilityEvidence([nflFixture,nbaFixture],[nflPlayer,nbaPlayer],config,get,NOW);
  assert.equal(r.status.state,'partial');assert.equal(r.status.reason,reason);
  assert.equal(r.status.authorizationFailures,status===429?0:1);assert.equal(r.status.rateLimitedFeeds,status===429?1:0);
  assert.equal(r.players[1].availabilityEvidence.status,'questionable');
  assert.doesNotMatch(JSON.stringify(r),/Private provider response/);
 }
 const failed=await collectAvailabilityEvidence([nflFixture],[nflPlayer],config,async()=>{throw Error('source_'+config.SPORTSDATAIO_API_KEY);},NOW);
 assert.doesNotMatch(JSON.stringify(failed),/test-secret-never-log/);
});
test('malformed, oversized, stale and redirected feeds preserve baseline and never forward credentials',async()=>{
 for(const response of [new Response('{bad json'),new Response(JSON.stringify({Message:'not an array'})),new Response(JSON.stringify([{unexpected:'schema'}])),new Response('[]',{headers:{'Content-Length':String(13*1024*1024)}}),new Response('[]',{headers:{Age:'901'}}),new Response('',{status:302,headers:{Location:'https://evil.invalid/?key=not-forwarded'}})]){
  const {get,calls}=fakeGet({'nfl:injuries':response});const r=await collectAvailabilityEvidence([nflFixture],[nflPlayer],config,get,NOW);assert.equal(r.status.state,'unavailable');assert.deepEqual(r.players,[nflPlayer]);assert.deepEqual(r.fixtures,[nflFixture]);assert.equal(calls.length,2);assert.ok(calls.every(c=>new URL(c.url).hostname==='api.sportsdata.io'));
 }
});
test('past and unrelated fixtures make zero calls; future injury-onset dates are not represented as reports',async()=>{
 const r=await collectAvailabilityEvidence([{...nbaFixture,date:'2026-12-04T18:00:00Z'},{...nflFixture,league:'mlb'}],[nflPlayer],config,()=>assert.fail('No fetch'),NOW);assert.equal(r.status.state,'not_applicable');
 const a=await collectAvailabilityEvidence([nflFixture],[nflPlayer],config,fakeGet({'nfl:injuries':[{...nflRow,InjuryStartDate:'2026-12-07T00:00:00'}]}).get,NOW);assert.equal(a.players[0].availabilityEvidence.injuryStartDate,null);assert.equal(a.players[0].availabilityEvidence.reportedAt,null);
});
