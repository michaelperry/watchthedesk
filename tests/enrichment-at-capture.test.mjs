import test from 'node:test';
import assert from 'node:assert/strict';
import {freshEnrichmentFixtures} from '../lib/enrichment-at-capture.mjs';

const now = Date.parse('2026-12-05T20:00:00Z');
const iso = offset => new Date(now + offset).toISOString();
const pair = () => ({bookmaker: 'book', lastUpdate: iso(-30000), prices: [{side: 'Over', decimalOdds: 1.9}, {side: 'Under', decimalOdds: 1.9}], referenceProbabilities: {Over: 0.5, Under: 0.5}});
const fixture = () => ({league: 'nfl', date: iso(86400000), observedAt: iso(-60000), teams: [{name: 'A'}, {name: 'B'}], nflverse: {completedGames: [{rushingYards: 87}], observedAt: iso(-86400000)}, weather: {status: 'available', available: true, issuedAt: iso(-3600000), expiresAt: iso(60000), fixtureAt: iso(86400000), temperatureC: 8, wind: {speed: 5}, raw: {forecast: [8,5]}}, sportsbookReferences: [{marketId: 'm1', league: 'nfl', startsAt: iso(86400000), observedAt: iso(-10000), books: [pair()], referenceProbabilities: {Over: 0.5, Under: 0.5}}]});

test('fresh enrichment survives in a deep clone without mutating fixture or history', () => {
  const input = fixture(), output = freshEnrichmentFixtures([input],now)[0];
  assert.deepEqual(output,input);
  output.teams[0].name = 'Changed';
  assert.equal(input.teams[0].name,'A');
  assert.equal(output.observedAt,iso(-60000));
  assert.deepEqual(output.nflverse,input.nflverse);
});

test('advancing capture time suppresses weather numbers and drops the whole stale reference', () => {
  const input = fixture(), output = freshEnrichmentFixtures([input],now+181000)[0];
  assert.equal(output.weather.available,false);
  assert.equal(output.weather.reason,'forecast_expired_at_capture');
  assert.equal('temperatureC' in output.weather,false);
  assert.equal('wind' in output.weather,false);
  assert.equal('raw' in output.weather,false);
  assert.equal(output.sportsbookReferences.length,0);
  assert.equal(output.sportsbookReferenceStatus.excluded,1);
  assert.equal(output.observedAt,input.observedAt);
  assert.deepEqual(output.nflverse,input.nflverse);
  assert.equal(input.weather.available,true);
  assert.equal(input.sportsbookReferences.length,1);
});

test('weather expires at the boundary, future issuance and wrong fixture are rejected', () => {
  for (const changes of [{expiresAt:iso(0)},{issuedAt:iso(1)},{fixtureAt:iso(86400001)},{issuedAt:'invalid'}]) {
    const input=fixture(); Object.assign(input.weather,changes);
    const output=freshEnrichmentFixtures([input],now)[0];
    assert.equal(output.weather.available,false);
    assert.ok(!JSON.stringify(output.weather).includes('temperatureC'));
  }
});

test('every book and observation must be fresh; no stale median survives', () => {
  for(const change of [r=>r.observedAt=iso(-180001),r=>r.observedAt=iso(1),r=>r.books[0].lastUpdate=iso(1),r=>r.books.push({...pair(),lastUpdate:iso(-180001)}),r=>r.books[0].lastUpdate='invalid']) {
    const input=fixture(); change(input.sportsbookReferences[0]);
    assert.equal(freshEnrichmentFixtures([input],now)[0].sportsbookReferences.length,0);
  }
  const input=fixture(); input.sportsbookReferences[0].observedAt=iso(-180000);input.sportsbookReferences[0].books[0].lastUpdate=iso(-180000);
  assert.equal(freshEnrichmentFixtures([input],now)[0].sportsbookReferences.length,1);
});

test('malformed or one-sided books, different pair sides and mismatched fixtures are rejected', () => {
  for(const change of [r=>r.books=[],r=>r.books[0].prices.pop(),r=>r.books[0].prices[1].side='Over',r=>r.books[0].prices[1].decimalOdds=1,r=>r.books[0].referenceProbabilities.Under=0.7,r=>r.league='nba',r=>r.startsAt=iso(86400001),r=>r.books.push({...pair(),prices:[{side:'Yes',decimalOdds:1.9},{side:'No',decimalOdds:1.9}],referenceProbabilities:{Yes:0.5,No:0.5}})]) {
    const input=fixture();change(input.sportsbookReferences[0]);
    assert.equal(freshEnrichmentFixtures([input],now)[0].sportsbookReferences.length,0);
  }
});

test('indoor inapplicability and baseline fields remain intact', () => {
  const input=fixture();input.weather={status:'not_applicable',available:false,reason:'indoor_or_closed_roof'};delete input.sportsbookReferences;
  assert.deepEqual(freshEnrichmentFixtures([input],now)[0],input);
  assert.deepEqual(freshEnrichmentFixtures(null,now),[]);
});
test('expired supplemental injury context loses its old status and preserves baseline observations',async()=>{const {freshEnrichmentPlayers}=await import('../lib/enrichment-at-capture.mjs');const clock=Date.now(),p={playerName:'A Player',availability:'unknown',observedAt:'baseline-time',nflverse:{meanPerGame:{targets:7}},availabilityEvidence:{status:'out',observedAt:new Date(clock-16*60000).toISOString(),expiresAt:new Date(clock-60000).toISOString()}};const [fresh]=freshEnrichmentPlayers([p],clock);assert.equal(fresh.availability,'unknown');assert.equal(fresh.observedAt,'baseline-time');assert.equal(fresh.availabilityEvidence.status,'unknown');assert.ok(!JSON.stringify(fresh.availabilityEvidence).includes('"out"'));assert.deepEqual(fresh.nflverse,p.nflverse);assert.equal(p.availabilityEvidence.status,'out')});
