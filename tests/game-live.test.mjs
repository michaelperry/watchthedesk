import test from 'node:test';
import assert from 'node:assert/strict';
import {snapshot,gameLiveRoute} from '../worker/game-live.mjs';
const start='2026-12-06T21:00:00Z';
const teams=['away','home'].map((homeAway,i)=>({homeAway,team:{id:String(i+1),abbreviation:['DAL','SA'][i]},score:['40','42'][i]}));
const c={id:'11',date:start,competitors:teams,status:{period:2,displayClock:'4:12',type:{state:'in',shortDetail:'4:12 - 2nd'}}};
const event={id:'11',competitions:[c]};
const summary={header:{competitions:[c]},boxscore:{teams:teams.map((t,i)=>({team:t.team,statistics:[{name:'rebounds',label:'Rebounds',displayValue:String(10+i)}]}))},plays:[{id:'42',period:{number:2},clock:{displayValue:'4:12'},awayScore:40,homeScore:42}],winprobability:[{playId:'42',homeWinPercentage:.61}]};
test('reads matched score, stats and play probability',()=>{
  const s=snapshot(summary,event);assert.deepEqual(s.scores,[40,42]);assert.equal(s.homeProbability,.61);assert.equal(s.stats[0].away,'10');
});
test('earlier play cannot price current score',()=>{
  const s=structuredClone(summary);s.plays[0].awayScore=38;assert.equal(snapshot(s,event).homeProbability,null);
});
test('mismatched event cannot provide a snapshot',()=>{
  assert.equal(snapshot(summary,{competitions:[{...c,id:'99'}]}),null);
});
const q=new URLSearchParams({league:'NBA',start,away:'DAL',home:'SA',awayName:'Dallas Mavericks',homeName:'San Antonio Spurs'});
const req=new Request('https://desk.test/api/desk-game-live?'+q);
async function lookup(events){const get=async url=>Response.json(url.includes('/scoreboard')?{events}:summary);return (await gameLiveRoute(req,get,Date.parse(start))).json();}
test('matches one event from a league scoreboard',async()=>assert.equal((await lookup([event])).status,'ok'));
test('ambiguous and missing fixtures return no data',async()=>{
  assert.equal((await lookup([event,event])).status,'unmatched');assert.equal((await lookup([])).status,'unmatched');
});
test('out of window makes no provider calls',async()=>assert.equal((await (await gameLiveRoute(req,()=>assert.fail(),0)).json()).status,'outside'));
import {nbaQuote} from '../worker/game-live.mjs';
test('quotes require matching teams, clock, score and fresh post-play odds',async()=>{
  const now=Date.parse(start)+3600000, game=snapshot(summary,event);
  game.playTime=new Date(now-10000).toISOString();
  const fixture={id:21,datetime:start,visitor_team:{abbreviation:'DAL'},home_team:{abbreviation:'SA'},visitor_team_score:40,home_team_score:42,period:2,time:'4:12'};
  const odds={game_id:21,vendor:'book',moneyline_home_odds:-120,moneyline_away_odds:105,total_value:'210.5',total_over_odds:-110,updated_at:new Date(now-5000).toISOString()};
  const get=async path=>Response.json({data:[path.includes('v2/odds')?odds:fixture]});
  const run=()=>nbaQuote(game,q,Date.parse(start),'test',get,now);
  assert.deepEqual((await run()).odds,[105,-120]);assert.equal((await run()).total,210.5);
  odds.updated_at=new Date(now-11000).toISOString();assert.equal(await run(),null);
  odds.updated_at=new Date(now).toISOString();fixture.time='4:15';assert.equal(await run(),null);
});
