import test from 'node:test';
import assert from 'node:assert/strict';
import {collectResearch} from '../scripts/desk-evidence-sync.mjs';
import {playerEvidenceFor} from '../lib/prop-evidence.mjs';

test('the complete evidence collector retains exact NFL scoring supplements, sources and per-game provenance when merging parallel feeds',async t=>{
 const now=Date.parse('2026-12-05T20:00:00Z'),future='2026-12-06T18:00:00Z',gameAt='2026-11-30T00:15:00Z';
 t.mock.method(Date,'now',()=>now);
 const teams=[{id:'1',displayName:'Atlanta Falcons'},{id:'2',displayName:'Carolina Panthers'}],event={id:'999',name:'Atlanta Falcons at Carolina Panthers',date:future,status:{type:{name:'STATUS_SCHEDULED'}},links:[{href:'https://www.espn.com/nfl/game/_/gameId/999'}],competitions:[{competitors:teams.map((team,i)=>({team,homeAway:i?'home':'away'}))}]};
 const rules='Test Player records 1 or more rushing or receiving touchdowns. Defensive and special teams touchdowns do not count. If the player does not participate, this market will resolve to "No".';
 const prop={id:'m1',slug:'test-player-touchdown',question:'Test Player: Anytime Touchdown',sportsMarketType:'anytime_touchdowns',description:rules,outcomes:['Yes','No'],positionIds:['111','222'],version:'v2',active:true,closed:false,acceptingOrders:true,enableOrderBook:true,gameStartTime:future,endDate:future,feesEnabled:false};
 const csv={
  ids:'gsis_id,espn_id,pfr_id\n00-1,123,PlayTe00\n',
  schedule:'game_id,season,game_type,week,gameday,away_team,home_team,away_score,home_score,result,espn\ng1,2026,REG,12,2026-11-29,ATL,CAR,21,14,-7,12345\n',
  player:'player_id,player_display_name,season,week,season_type,game_id,team,opponent_team,targets,carries,attempts,position_group,rushing_tds,receiving_tds\n00-1,Test Player,2026,12,REG,g1,ATL,CAR,0,1,20,QB,1,0\n',
  team:'season,week,season_type,game_id,team,opponent_team,passing_yards,rushing_yards,attempts,carries\n2026,12,REG,g1,ATL,CAR,200,100,20,20\n',
  snaps:'game_id,season,game_type,team,pfr_player_id,offense_snaps,offense_pct\ng1,2026,REG,ATL,PlayTe00,40,0.8\n'
 };
 const get=async(url)=>{
  if(url.includes('/scoreboard?'))return Response.json({events:url.includes('/football/nfl/')&&new URL(url).searchParams.get('dates')==='20261206'?[event]:[]});
  if(url.includes('gamma-api.polymarket.com'))return Response.json({data:new URL(url).searchParams.get('series_id')==='12185'?[{id:'p1',slug:'atl-car',title:event.name,teams:teams.map(t=>({name:t.displayName})),markets:[prop]}]:[],pagination:{hasMore:false}});
  if(url.endsWith('/teams/1/roster'))return Response.json({team:{id:'1'},season:{year:2026},athletes:[{id:'123',displayName:'Test Player',links:[]}]});
  if(url.endsWith('/teams/2/roster'))return Response.json({team:{id:'2'},season:{year:2026},athletes:[]});
  if(url.includes('/athletes/123/gamelog?'))return Response.json({names:['passingTouchdowns','rushingTouchdowns'],events:{'12345':{gameDate:gameAt,team:{id:'1'},opponent:{id:'2',displayName:'Carolina Panthers'},atVs:'@'}},seasonTypes:[{displayName:'Regular Season',categories:[{type:'event',events:[{eventId:'12345',stats:['6','1']}]}]}]});
  if(url.includes('/summary?event=999'))return Response.json({injuries:[]});
  const key=url.includes('/players/players.csv')?'ids':url.endsWith('/games.csv')?'schedule':url.includes('/stats_player/')?'player':url.includes('/stats_team/')?'team':url.includes('/snap_counts/')?'snaps':null;
  if(key)return new Response(csv[key],{headers:{'Content-Type':'text/csv'}});
  return new Response('Unavailable optional feed',{status:503});
 };
 const result=await collectResearch(get,now,{});assert.equal(result.players.length,1);const player=result.players[0],game=player.games[0];
 assert.equal(game.stats.anytime_touchdowns,1);assert.equal(game.stats.two_plus_touchdowns,1);assert.equal(game.stats.passing_touchdowns,6);assert.equal(game.stats.receiving_touchdowns,null);assert.equal(game.statsProvenance.provider,'nflverse');assert.ok(player.sources.includes(game.statsProvenance.source));assert.ok(player.sources.some(s=>s.includes('espn.com/')&&s.includes('/gamelog?')));assert.equal(result.sourcesStatus.find(s=>s.id==='nflverse').scoringStatsFilled,2);
 const found=playerEvidenceFor({kind:'Player props',league:'nfl',teamNames:teams.map(t=>t.displayName),startsAt:future,prop:{playerName:'Test Player',stat:'anytime_touchdowns',operator:'gte',line:1}},result.players,now);
 assert.equal(found.sample.games,1);assert.equal(found.sample.smallSample,true);assert.equal(found.sample.yesHits,1);
});
