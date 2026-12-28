import test from 'node:test';
import assert from 'node:assert/strict';
import {nhlMarketTimes,nhlRead,fixtureTimeMatches,gameTimeMatches} from './nhl-time.mjs';
import {verifyGame,observeGame} from './settle.mjs';
import {liveScore} from './inplay.mjs';

const now=Date.parse('2026-12-28T16:00Z'),start='2026-12-29T00:00:00.000Z';
const f={league:'nhl',id:'nhl-espn-401893017',espnEventId:'401893017',sourceFixtureId:'401893017',
  startsAt:'2026-12-29T01:00:00.000Z',state:'scheduled',order:'at',awayCode:'SJS',homeCode:'WPG',
  away:'San Jose Sharks',home:'Winnipeg Jets',awayTeamId:'18',homeTeamId:'28'};
const team=(id,abbrev,place,name)=>({id,abbrev,placeName:{default:place},commonName:{default:name}});
const row={id:2026020624,gameState:'FUT',gameScheduleState:'OK',startTimeUTC:start,neutralSite:false,
  awayTeam:team(28,'SJS','San Jose','Sharks'),homeTeam:team(52,'WPG','Winnipeg','Jets'),venue:{default:'Canada Life Centre'}};
async function resolve({fixture=f,slate=[row],game={...row,gameDate:'2026-12-28'}}={}){
  const read=async url=>{
    assert.ok(nhlRead(new URL(url)));
    if(url==='https://api-web.nhle.com/v1/schedule/2026-12-28')return {gameWeek:[{date:'2026-12-28',games:slate}]};
    assert.equal(url,'https://api-web.nhle.com/v1/gamecenter/2026020624/landing');
    return game;
  };
  return (await nhlMarketTimes([fixture],read,now)).get(f.id);
}

test('NHL trading binds two independent league reads and leaves the later ESPN fixture intact',async()=>{
  const nhlClock=await resolve();
  assert.deepEqual(nhlClock,{gameId:row.id,startsAt:start,awayCode:'SJS',homeCode:'WPG'});
  const teams=['away','home'].map(side=>({side,id:f[side+'TeamId'],name:f[side]}));
  const game={league:'nhl',fixtureId:f.id,espnEventId:f.espnEventId,date:f.startsAt,teams,nhlClock};
  const p={...f,fixtureId:f.id,startsAt:start,game},signed={...f,league:'NHL'};
  assert.ok(fixtureTimeMatches(p,signed));
  assert.ok(verifyGame(p));
  for(const mismatch of [{id:'nhl-espn-1'},{home:'Other Jets'},{homeTeamId:'1'},{awayCode:'SEA'},{order:'vs'},{startsAt:start}])
    assert.equal(fixtureTimeMatches(p,{...signed,...mismatch}),false);
  assert.equal(gameTimeMatches(p,{...game,nhlClock:null}),false);
  assert.equal(gameTimeMatches(p,{...game,league:'nba'}),false);
  assert.equal(gameTimeMatches(p,{...game,nhlClock:{...nhlClock,startsAt:f.startsAt}}),false);
  assert.equal(gameTimeMatches({...p,startsAt:f.startsAt}),false);
  const status={type:{state:'in',name:'STATUS_IN_PROGRESS',completed:false},period:1,displayClock:'17:00'};
  const competition={id:f.espnEventId,date:f.startsAt,status,
    competitors:teams.map(t=>({homeAway:t.side,team:{id:t.id,displayName:t.name},score:'0'}))};
  const data={header:{id:f.espnEventId,competitions:[competition]}};
  const at=Date.parse(f.startsAt)+180000,stamp=new Date(at).toISOString();
  const sighting=observeGame(p,data);
  assert.equal(sighting.eventId,f.espnEventId);
  assert.ok(liveScore(p,{...sighting,phase:'Play',observedAt:stamp,checkedAt:stamp},at));
  competition.date='2026-12-29T00:30Z';
  assert.equal(observeGame(p,data),undefined);
  competition.date=start;
  competition.competitors[0].team.id='6';
  assert.equal(observeGame(p,data),undefined);
});

test('a one-hour difference alone never authorizes a trade or a later cutoff',async()=>{
  for(const fixture of [{order:'vs'},{league:'nba'},{sourceFixtureId:'1'},{awayTeamId:'28'},{state:'live'},
    {awayCode:'SEA'},{startsAt:'2026-12-28T23:00Z'},{startsAt:'2026-12-29T00:59Z'}])
    assert.equal(await resolve({fixture:{...f,...fixture}}),undefined);
  for(const game of [null, ...[{gameState:'OFF'},{gameScheduleState:'PPD'},{id:2026020625},{neutralSite:true},
      {startTimeUTC:f.startsAt},{gameDate:'2026-12-29'},{homeTeam:{...row.homeTeam,id:4}},
      {awayTeam:row.homeTeam},{venue:{default:'Another arena'}}].map(p=>({...row,gameDate:'2026-12-28',...p}))])
    assert.equal(await resolve({game}),undefined);
  for(const slate of [[],[row,row],[row,{...row,id:2026020625,homeTeam:team(4,'SEA','Seattle','Kraken')}]])
    assert.equal(await resolve({slate}),undefined);
  for(const url of ['http://api-web.nhle.com/v1/schedule/2026-12-28','https://api-web.nhle.com/v1/schedule/now',
    'https://api-web.nhle.com/v1/gamecenter/2026020624/landing?x=a','https://other.example/v1/schedule/2026-12-28'])
    assert.equal(nhlRead(new URL(url)),false);
});
