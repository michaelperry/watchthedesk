import assert from 'node:assert/strict';import test from 'node:test';
import {collectPlayerResearch,parseGameLog,normalizePlayerName}from '../lib/player-research.mjs';
const NOW=Date.parse('2026-12-05T18:00:00Z'),future=new Date(NOW+86400000).toISOString();
function log(league,n=5){const names=league==='nba'?['minutes','points','threePointFieldGoalsMade-threePointFieldGoalsAttempted']:['rushingAttempts','rushingYards','rushingTouchdowns','receivingTouchdowns','passingTouchdowns'];const rows=Array.from({length:n},(_,i)=>({eventId:String(i+1),stats:league==='nba'?['30',String(i),'1-4']:['10',String(i),'1','0','3']}));return {names,events:Object.fromEntries(rows.map((r,i)=>[r.eventId,{gameDate:new Date(NOW-(i+1)*86400000).toISOString(),team:{id:'1'},opponent:{id:'2',displayName:'Opponent'},atVs:'@'}])),seasonTypes:[{displayName:'Regular Season',categories:[{type:'event',events:rows}]}]};}
const fixture=(league='nba')=>({league,name:'Away at Home',date:future,espnEventId:league==='nba'?'111':'222',source:'https://www.espn.com/'+league+'/game/_/gameId/'+(league==='nba'?'111':'222'),teams:[{id:'1',name:'Away Team',side:'away'},{id:'2',name:'Home Team',side:'home'}]});
const prop=(name='Jane Player',league='nba')=>({league,teamNames:['Away Team','Home Team'],startsAt:future,playerName:name,stat:league==='nba'?'points':'rushing_yards',line:10.5,marketId:league+'-'+name});

test('column names retain real zeroes, missing categories remain unknown, and DNP/future rows are excluded',()=>{
 const n=log('nba',24);n.seasonTypes[0].categories[0].events[1].stats[0]='0';n.events['3'].gameDate=future;
 const p=parseGameLog(n,'nba',NOW,Date.parse(future));assert.equal(p.games.length,20);assert.equal(p.excludedDnp,1);assert.equal(p.excludedFuture,1);assert.equal(p.games[0].stats.points,0);assert.equal(p.games[0].stats.threes,1);assert.equal(p.games[0].stats.assists,null);
 const f=log('nfl',22);assert.equal(parseGameLog(f,'nfl',NOW).games.length,22);const s=parseGameLog(f,'nfl',NOW).games[0].stats;assert.equal(s.anytime_touchdowns,1);assert.equal(s.passing_touchdowns,3);assert.equal(s.longest_reception,null);
 f.names=f.names.filter(x=>x!=='receivingTouchdowns');for(const r of f.seasonTypes[0].categories[0].events)r.stats=['10','0','1','3'];assert.equal(parseGameLog(f,'nfl',NOW).games[0].stats.anytime_touchdowns,null);
});
test('exact fixture and unambiguous player identity gate requests, URLs cache, and injury status supersedes roster Active',async()=>{
 let count=0;const calls=[];const get=async url=>{count++;calls.push(url);if(url.includes('/roster')){const id=url.match(/teams\/(\d+)/)[1];return Response.json({team:{id},season:{year:2027},athletes:id==='1'?[{id:'9',displayName:'Jane Player Jr.',status:{name:'Active'},injuries:[]}]:[]});}if(url.includes('/summary'))return Response.json({injuries:[{team:{id:'1'},injuries:[{athlete:{id:'9'},status:'Out',date:'2026-12-05T17:00:00Z',details:{type:'Ankle'}}]}]});if(url.includes('/gamelog'))return Response.json(log('nba'));assert.fail(url);};
 const result=await collectPlayerResearch([fixture()],[prop(),{...prop('J. Player'),stat:'threes'}],get,NOW);assert.equal(result.players.length,1);assert.equal(result.players[0].availability,'out');assert.equal(result.players[0].injury.status,'Out');assert.equal(count,4);assert.equal(calls.filter(u=>u.includes('/gamelog')).length,1);assert.equal(result.coverage.failureCount,0);assert.equal(normalizePlayerName("Ja’Marr Chase III"),'jamarr chase');
 let queried=false;const invalid=await collectPlayerResearch([fixture()],[{...prop(),startsAt:'invalid'},{...prop(),teamNames:['Wrong','Home Team']}],()=>{queried=true;assert.fail('must not fetch')},NOW);assert.equal(queried,false);assert.equal(invalid.players.length,0);
});
test('an initial matching two players does not guess',async()=>{
 const get=async url=>{assert.ok(url.includes('/roster'));const id=url.match(/teams\/(\d+)/)[1];return Response.json({team:{id},season:{year:2027},athletes:id==='1'?[{id:'9',displayName:'Jane Player'},{id:'10',displayName:'Joe Player'}]:[]});};
 const r=await collectPlayerResearch([fixture()],[prop('J. Player')],get,NOW);assert.equal(r.players.length,0);assert.equal(r.failures[0].code,'ambiguous_player');
});
test('research caps distinct athletes fairly between leagues and limits active HTTP requests to eight',async()=>{
 let active=0,max=0;const props=['nba','nfl'].flatMap(league=>Array.from({length:150},(_,i)=>prop('Person '+i,league)));
 const get=async url=>{active++;max=Math.max(max,active);await new Promise(resolve=>setTimeout(resolve,1));let data;
  const league=url.includes('basketball')?'nba':'nfl';if(url.includes('/roster')){const id=url.match(/teams\/(\d+)/)[1],athletes=id==='1'?Array.from({length:150},(_,i)=>({id:String(1000+i),displayName:'Person '+i})):[];data={team:{id},season:{year:league==='nba'?2027:2026},athletes:league==='nba'?athletes:[{position:'offense',items:athletes}]};}else if(url.includes('/summary'))data={injuries:[]};else data=log(league);active--;return Response.json(data);};
 const r=await collectPlayerResearch([fixture('nba'),fixture('nfl')],props,get,NOW);assert.equal(r.players.length,180);assert.equal(r.players.filter(p=>p.league==='nba').length,90);assert.equal(r.players.filter(p=>p.league==='nfl').length,90);assert.ok(max<=8);assert.equal(r.coverage.distinctAthletes,180);assert.equal(r.coverage.failureCount,120);assert.ok(r.players.every(p=>p.availability==='not_listed'));
});
