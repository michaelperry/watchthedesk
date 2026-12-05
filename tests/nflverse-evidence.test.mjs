import test from 'node:test';import assert from 'node:assert/strict';
import {collectNflverseEvidence,visitNflverseCsv} from '../lib/nflverse-evidence.mjs';
const NOW=Date.parse('2026-12-05T18:00:00Z'),future='2026-12-06T18:00:00Z',date='2026-11-29';
const fixture={league:'nfl',date:future,name:'Atlanta at Carolina',teams:[{name:'Atlanta Falcons'},{name:'Carolina Panthers'}]};
const profile={league:'nfl',playerId:'123',playerName:'Test Player',teamId:'1',teamName:'Atlanta Falcons',fixtureAt:future,availability:'day_to_day',injury:{status:'Questionable'},observedAt:new Date(NOW).toISOString(),sources:['https://www.espn.com/nfl/player/gamelog/_/id/123/test-player'],games:[]};
const sources={
 ids:'gsis_id,espn_id,pfr_id,display_name\n00-1,123,PlayTe00,"Test, Player"\n',
 schedule:'game_id,season,game_type,week,gameday,away_team,home_team,away_score,home_score,result\ng1,2026,REG,12,2026-11-29,ATL,CAR,21,14,-7\ng2,2026,REG,13,2026-12-06,ATL,CAR,,,\nlive,2026,REG,13,2026-12-05,ATL,CAR,7,3,-4\nold,2025,REG,12,2025-11-29,ATL,CAR,99,0,-99\n',
 players:'player_id,player_display_name,season,week,season_type,game_id,team,opponent_team,targets,carries,attempts,target_share,receiving_air_yards\n00-1,Test Player,2026,12,REG,g1,ATL,CAR,0,10,,0,0\n00-1,Test Player,2026,13,REG,g2,ATL,CAR,999,999,999,1,9999\n00-1,Test Player,2026,13,REG,live,ATL,CAR,888,888,888,1,8888\n00-1,Test Player,2025,12,REG,old,ATL,CAR,777,777,777,1,7777\n',
 teams:'season,week,season_type,game_id,team,opponent_team,passing_yards,rushing_yards,attempts,carries\n2026,12,REG,g1,ATL,CAR,250,100,30,25\n2026,12,REG,g1,CAR,ATL,180,80,24,20\n2026,13,REG,g2,ATL,CAR,999,999,99,99\n',
 snaps:'game_id,season,game_type,team,pfr_player_id,offense_snaps,offense_pct\ng1,2026,REG,ATL,PlayTe00,40,0.8\ng2,2026,REG,ATL,PlayTe00,999,1\n'
};
function getFor(change={}){const calls=[];const get=async (url,init)=>{calls.push({url,init});const key=url.includes('/players/players.csv')?'ids':url.includes('/games.csv')?'schedule':url.includes('/stats_player/')?'players':url.includes('/stats_team/')?'teams':url.includes('/snap_counts/')?'snaps':null;assert.ok(key,url);const value=key in change?change[key]:sources[key];if(value===false)return new Response('unavailable',{status:503});return new Response(value,{headers:{'Content-Type':'text/csv','Last-Modified':'Sat, 05 Dec 2026 16:00:00 GMT'}})};return {get,calls};}

test('exact ESPN ID enriches only completed current-season games, keeps zeroes and preserves current injury state',async()=>{
 const {get,calls}=getFor(),r=await collectNflverseEvidence([fixture],[profile],get,NOW),p=r.players[0];
 assert.equal(r.status.state,'ready');assert.equal(r.status.playersMatched,1);assert.equal(p.nflverse.identity.method,'espn_id');assert.equal(p.nflverse.latestGameDate,date);assert.equal(p.nflverse.games,1);assert.equal(p.nflverse.meanPerGame.targets,0);assert.equal(p.nflverse.meanPerGame.carries,10);assert.equal(p.nflverse.meanPerGame.attempts,null);assert.equal(p.nflverse.meanPerGame.offenseSnaps,40);assert.equal(p.nflverse.meanPerGame.offenseSnapShare,.8);assert.deepEqual(p.injury,profile.injury);assert.equal(p.availability,profile.availability);assert.equal(p.observedAt,profile.observedAt);assert.equal(p.nflverse.dataUpdatedAt,'2026-12-05T16:00:00.000Z');assert.equal(p.nflverse.checkedAt,new Date(NOW).toISOString());assert.match(p.nflverse.attribution,/CC BY 4.0/);assert.ok(Buffer.byteLength(JSON.stringify(p.nflverse))<2200);
 const atl=r.fixtures[0].nflverse.teams.find(t=>t.team==='ATL');assert.equal(atl.meanPerGame.passingYards,250);assert.equal(atl.meanPerGame.passingYardsAllowed,180);assert.equal(atl.meanPerGame.pointsScored,21);assert.equal(atl.meanPerGame.pointsAllowed,14);assert.equal(calls.length,5);assert.ok(calls.every(c=>!JSON.stringify(c.init.headers).toLowerCase().includes('authorization')));
});
test('ambiguous ID or full-name identities and wrong-team weekly rows do not guess',async()=>{
 const duplicate=getFor({ids:sources.ids+'00-2,123,Other00,Other Player\n'});const a=await collectNflverseEvidence([fixture],[profile],duplicate.get,NOW);assert.equal(a.players[0].nflverse,undefined);assert.equal(a.status.ambiguousIdentities,1);
 const noIds='gsis_id,espn_id,pfr_id\n',ambiguous=sources.players+'00-2,Test Player,2026,12,REG,g1,ATL,CAR,5,5,5,0.5,50\n';const b=await collectNflverseEvidence([fixture],[profile],getFor({ids:noIds,players:ambiguous}).get,NOW);assert.equal(b.players[0].nflverse,undefined);assert.equal(b.status.ambiguousIdentities,1);
 const other={...profile,teamName:'Carolina Panthers'};const c=await collectNflverseEvidence([fixture],[other],getFor().get,NOW);assert.equal(c.players[0].nflverse,undefined);
});
test('a unique exact full name plus current team and season is an explicit fallback; initials are refused',async()=>{
 const noIds='gsis_id,espn_id,pfr_id\n';const a=await collectNflverseEvidence([fixture],[profile],getFor({ids:noIds}).get,NOW);assert.equal(a.players[0].nflverse.identity.method,'exact_full_name_team_season');assert.equal(a.players[0].nflverse.meanPerGame.offenseSnaps,null);
 const b=await collectNflverseEvidence([fixture],[{...profile,playerName:'T. Player'}],getFor({ids:noIds}).get,NOW);assert.equal(b.players[0].nflverse,undefined);
});
test('failed or malformed sources do not leak partially parsed records or invent substitute player data',async()=>{
 const a=await collectNflverseEvidence([fixture],[profile],getFor({players:false}).get,NOW);assert.equal(a.players[0].nflverse.meanPerGame.targets,null);assert.equal(a.players[0].nflverse.observedCounts.targets,0);assert.equal(a.players[0].nflverse.meanPerGame.offenseSnaps,40);assert.equal(a.status.state,'partial');assert.equal(a.status.latestGameDate,date);assert.ok(a.audit.some(x=>x.status==='unavailable'&&x.httpStatus===503));
 const b=await collectNflverseEvidence([fixture],[profile],getFor({players:sources.players+'broken,row\n'}).get,NOW);assert.equal(b.players[0].nflverse.meanPerGame.targets,null);assert.equal(b.players[0].nflverse.weeklyGames,0);assert.ok(b.audit.some(x=>x.reason==='csv_columns'));
 const c=await collectNflverseEvidence([fixture],[profile],getFor({schedule:false}).get,NOW);assert.equal(c.status.state,'unavailable');assert.deepEqual(c.players[0],profile);assert.equal(c.fixtures[0].nflverse,undefined);
});
test('CSV handles BOM, CRLF, quoted commas, escaped quotes and quoted newlines; malformed and oversized sources fail closed',async()=>{
 const rows=[];visitNflverseCsv('\uFEFFid,name\r\n1,"A, B"\r\n2,"A ""quoted""\nname"\r\n',['id','name'],r=>rows.push(r));assert.deepEqual(rows,[{id:'1',name:'A, B'},{id:'2',name:'A "quoted"\nname'}]);assert.throws(()=>visitNflverseCsv('id,name\n1,"broken',['id'],()=>{}),/unclosed/);
 let calls=0;const get=async()=>{calls++;return new Response('id,name\n',{headers:{'Content-Length':String(33*1024*1024)}})};const a=await collectNflverseEvidence([fixture],[profile],get,NOW);assert.ok(a.audit.every(x=>x.reason==='source_size'));assert.equal(a.players[0].nflverse,undefined);assert.equal(calls,2);
});
test('non-NFL requests make no network calls and preserve their data',async()=>{const p={league:'nba',playerId:'123'},f={...fixture,league:'nba'};const r=await collectNflverseEvidence([f],[p],()=>assert.fail('No fetch'),NOW);assert.equal(r.status.state,'not_applicable');assert.deepEqual(r.players,[p]);assert.deepEqual(r.fixtures,[f]);});

function participationCase(){
 const dates=['2026-10-04','2026-10-11','2026-10-18','2026-10-25','2026-11-01','2026-11-08','2026-11-15','2026-11-22','2026-11-29','2026-12-01'];
 const schedule=sources.schedule.split('\n')[0]+',espn\n'+dates.map((d,i)=>`p${i+1},2026,REG,${i+1},${d},ATL,CAR,21,14,-7,${101+i}`).join('\n')+'\n';
 const players=sources.players.split('\n')[0]+'\n'+dates.flatMap((d,i)=>[1,2,9].includes(i)?[]:[`00-1,Test Player,2026,${i+1},REG,p${i+1},ATL,CAR,${i===0?10:2},0,0,0.1,20`]).join('\n')+'\n';
 const snaps=sources.snaps.split('\n')[0]+'\n'+dates.map((d,i)=>`p${i+1},2026,REG,ATL,PlayTe00,${i===9?0:(i+1)*10},0.5`).join('\n')+'\n';
 const games=dates.map((d,i)=>({date:i===2?'2026-10-19T00:20:00Z':d+'T18:00:00Z',eventId:String(101+i),opponent:'Carolina Panthers',teamId:profile.teamId,homeAway:'away',stats:{targets:i===1||i===2?0:2,rushing_attempts:0,passing_attempts:null}}));
 return {overrides:{schedule,players,snaps},player:{...profile,season:2026,games}};
}
test('active zero-stat games enter the last-eight participation window; exact ESPN zeroes and late-US game dates are preserved',async()=>{
 const c=participationCase(),r=await collectNflverseEvidence([fixture],[c.player],getFor(c.overrides).get,NOW),n=r.players[0].nflverse;
 assert.equal(r.status.methodVersion,'participation-v2');assert.equal(n.games,8);assert.equal(n.weeklyGames,6);assert.equal(n.snapGames,8);assert.equal(n.espnFilledGames,2);assert.equal(n.meanPerGame.targets,1.5);assert.equal(n.meanPerGame.offenseSnaps,55);assert.equal(n.meanPerGame.offenseSnapShare,.5);assert.equal(n.observedCounts.targets,8);assert.deepEqual(n.recent.map(g=>g.week),[9,8,7,6,5,4,3,2]);assert.equal(n.recent.find(g=>g.week===3).targets,0);assert.equal(n.recent.find(g=>g.week===2).weekly,false);assert.equal(n.observedCounts.targetShare,6);assert.equal(n.meanPerGame.targetShare,null);assert.equal(n.meanObservedPerGame.targetShare,.1);assert.match(n.sampleBasis,/positive offensive snaps/);
});
test('missing weekly stats never become zero and mismatched ESPN identities cannot fill them',async()=>{
 for(const bad of [g=>({...g,teamId:'wrong-team'}),g=>({...g,eventId:'wrong-event'}),g=>({...g,opponent:'Kansas City Chiefs'}),g=>({...g,date:'2026-10-12T18:00:00Z'}),g=>({...g,stats:{targets:null}})]){
  const c=participationCase();c.player.games=c.player.games.map(g=>g.stats.targets===0?bad(g):g);const r=await collectNflverseEvidence([fixture],[c.player],getFor(c.overrides).get,NOW),n=r.players[0].nflverse;
  assert.equal(n.games,8);assert.equal(n.meanPerGame.targets,null);assert.equal(n.meanObservedPerGame.targets,2);assert.equal(n.observedCounts.targets,6);assert.equal(n.meanPerGame.offenseSnaps,55);assert.equal(n.espnFilledGames,0);
 }
 const c=participationCase();c.overrides.players=sources.players.split('\n')[0]+'\n';c.player.games=[];const r=await collectNflverseEvidence([fixture],[c.player],getFor(c.overrides).get,NOW),n=r.players[0].nflverse;assert.equal(n.games,8);assert.equal(n.weeklyGames,0);assert.equal(n.observedCounts.targets,0);assert.equal(n.meanObservedPerGame.targets,null);assert.equal(n.meanPerGame.offenseSnaps,55);
});
function qbScoringCase(rushing='1',receiving='0'){
 const schedule=sources.schedule.trimEnd().split('\n').map((line,i)=>line+','+(i===0?'espn':i===1?'12345':'')).join('\n')+'\n';
 const players=sources.players.trimEnd().split('\n').map((line,i)=>line+','+(i===0?'position_group,rushing_tds,receiving_tds,passing_tds':`QB,${rushing},${receiving},6`)).join('\n')+'\n';
 const player={...profile,games:[{eventId:'12345',date:'2026-11-30T00:15:00Z',teamId:profile.teamId,opponent:'Carolina Panthers',homeAway:'away',stats:{anytime_touchdowns:null,two_plus_touchdowns:null,rushing_touchdowns:1,receiving_touchdowns:null,passing_touchdowns:6}}]};
 return {overrides:{schedule,players},player};
}
test('QB touchdown supplements require observed rushing plus receiving TDs and exact completed ESPN game provenance; passing TDs never count',async()=>{
 const c=qbScoringCase(),before=structuredClone(c.player),r=await collectNflverseEvidence([fixture],[c.player],getFor(c.overrides).get,NOW),g=r.players[0].games[0];
 assert.deepEqual(c.player,before);assert.equal(g.stats.anytime_touchdowns,1);assert.equal(g.stats.two_plus_touchdowns,1);assert.equal(g.stats.passing_touchdowns,6);assert.equal(g.stats.receiving_touchdowns,null);assert.equal(g.statsProvenance.provider,'nflverse');assert.equal(g.statsProvenance.nflverseGameId,'g1');assert.deepEqual(g.statsProvenance.fields,['anytime_touchdowns','two_plus_touchdowns']);assert.match(g.statsProvenance.source,/stats_player_week_2026.csv$/);assert.ok(r.players[0].sources.includes(g.statsProvenance.source));assert.equal(r.status.scoringMethodVersion,'exact-game-scoring-v1');assert.equal(r.status.scoringStatsFilled,2);
 const zero=qbScoringCase('0','0'),z=await collectNflverseEvidence([fixture],[zero.player],getFor(zero.overrides).get,NOW);assert.equal(z.players[0].games[0].stats.anytime_touchdowns,0);
 const consistent=qbScoringCase();consistent.player.games[0].stats.anytime_touchdowns=1;const kept=await collectNflverseEvidence([fixture],[consistent.player],getFor(consistent.overrides).get,NOW);assert.deepEqual(kept.players[0].games[0].statsProvenance.fields,['two_plus_touchdowns']);
});
test('QB scoring never fills missing components, mismatched games, old teams, future records or conflicting known scoring observations',async()=>{
 for(const change of [g=>({...g,eventId:'different'}),g=>({...g,teamId:'other'}),g=>({...g,opponent:'Kansas City Chiefs'}),g=>({...g,date:'2026-11-29T00:15:00Z'}),g=>({...g,date:future}),g=>({...g,homeAway:'home'})]){const c=qbScoringCase();c.player.games=c.player.games.map(change);const r=await collectNflverseEvidence([fixture],[c.player],getFor(c.overrides).get,NOW);assert.equal(r.players[0].games[0].stats.anytime_touchdowns,null);assert.equal(r.status.scoringStatsFilled,0);}
 const missing=qbScoringCase('1',''),a=await collectNflverseEvidence([fixture],[missing.player],getFor(missing.overrides).get,NOW);assert.equal(a.players[0].games[0].stats.anytime_touchdowns,null);
 const oldTeam=qbScoringCase();oldTeam.player.teamName='Carolina Panthers';const b=await collectNflverseEvidence([fixture],[oldTeam.player],getFor(oldTeam.overrides).get,NOW);assert.equal(b.players[0].games[0].stats.anytime_touchdowns,null);
 const conflict=qbScoringCase();conflict.player.games[0].stats.anytime_touchdowns=0;const c=await collectNflverseEvidence([fixture],[conflict.player],getFor(conflict.overrides).get,NOW);assert.equal(c.players[0].games[0].stats.anytime_touchdowns,0);assert.equal(c.players[0].games[0].stats.two_plus_touchdowns,null);assert.equal(c.status.scoringConflicts,1);
});
