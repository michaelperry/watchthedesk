import {test} from 'node:test';
import assert from 'node:assert/strict';
import {marketFixture,marketStart} from './market-start.mjs';

const now=Date.parse('2027-01-01T00:00:00Z'),iso=t=>new Date(t).toISOString();
const college={id:'ncaam-espn-401913427',espnEventId:'401913427',sourceFixtureId:'401913427',
  league:'NCAA men’s basketball',order:'at',state:'scheduled',
  away:'Utah Tech Trailblazers',awayCode:'UTU',awayTeamId:'3101',home:'Idaho Vandals',homeCode:'IDHO',homeTeamId:'70',
  identitySignature:'a'.repeat(64),observedAt:iso(now-60000),startsAt:iso(now+7200000),forecastCutoff:iso(now+3600000),
  scheduleSources:['https://utahtechtrailblazers.com/sports/mens-basketball/schedule/2026-27',
    'https://govandals.com/sports/mens-basketball/schedule/2026-27']};

test('only project a verified earlier scoreboard time for pricing and preserve the original schedule',()=>{
  const normal={startsAt:college.startsAt};
  assert.equal(marketFixture(normal,now),normal);
  const original=structuredClone(college);
  assert.deepEqual(marketFixture(college,now),{...college,startsAt:college.forecastCutoff});
  assert.deepEqual(college,original);
  for(const patch of [{identitySignature:null},{sourceFixtureId:'0'},{homeCode:'OTHER'},{awayTeamId:'1'},
    {league:'NHL'},{order:'vs'},{state:'postponed'},{state:'unconfirmed'},{id:'other'},
    {scheduleSources:college.scheduleSources.slice(0,1)},{scheduleSources:[...college.scheduleSources].reverse()},
    {observedAt:iso(now-2700000)},{observedAt:iso(now+31000)},{forecastCutoff:iso(now+3700000)},
    {forecastCutoff:iso(now+10800000)},{forecastCutoff:'invalid'},
    {forecastCutoff:'2027-01-01T07:30:00Z',startsAt:'2027-01-01T08:30:00Z'}]){
    assert.equal(marketStart({...college,...patch},now),undefined);
    assert.equal(marketFixture({...college,...patch},now),undefined);
  }
});
