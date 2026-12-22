import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {ddl,refreshBatch,scoreSnapshot,nbaGame,nhlGame,readBatch} from "../lib/scoreboard-cache.mjs";
const start="2026-12-12T22:00:00Z", now=Date.parse(start)+40_000;
const fixture={id:"0022600341",away:"MIL",home:"MEM",start};
const row={...fixture,state:"live",awayScore:18,homeScore:22};
const key="nba:2026-12-12";
const database=()=>{let db=new DatabaseSync(":memory:");db.exec(ddl);return {prepare(s){const q=db.prepare(s);return {bind(...p){return {first:async()=>q.get(...p),run:async()=>q.run(...p)}}}}};};
const input=(db, fetchRows)=>({db,key,fixtures:[fixture],now,fetchRows});
test("only exact fixture and decisive final",()=>{assert(scoreSnapshot(fixture,row,now));assert.equal(scoreSnapshot(fixture,{...row,home:"BOS"},now),null);assert.equal(scoreSnapshot(fixture,{...row,state:"final",homeScore:18},now),null);assert.equal(scoreSnapshot(fixture,row,now-45_000),null)});
test("league statuses are explicit",()=>{assert.equal(nbaGame({gameStatus:3,gameStatusText:"Suspended"}),null);assert.equal(nbaGame({gameStatus:3,gameStatusText:"Final/2OT"}).state,"final");assert.equal(nhlGame({gameState:"FUT",gameScheduleState:"PPD"}).state,"postponed")});
test("duplicates do not regress cached scores",()=>{let prev=scoreSnapshot(fixture,row,now);assert.equal(readBatch([fixture],[row,row],{[fixture.id]:prev},now+1000)[fixture.id],prev);assert.equal(readBatch([fixture],[{...row,state:"scheduled"}],{[fixture.id]:prev},now+1000)[fixture.id],prev)});
test("concurrent refreshes make one upstream request",async()=>{let db=database(), calls=0; let out=await Promise.all(Array.from({length:50},()=>refreshBatch(input(db,async()=>{calls++;return[row]}))));assert.equal(calls,1);assert.equal(out.filter(x=>x.state==="refreshed").length,1);let next=await refreshBatch(input(db,()=>assert.fail("still cached")));assert.equal(next.snapshot.games[fixture.id].homeScore,22)});
test("source outage retains last known score and original timestamp",async()=>{const db=database(); await refreshBatch(input(db,async()=>[row])); const result=await refreshBatch({...input(db,async()=>{throw Error("429")}),now:now+60000});assert.equal(result.state,"stale");assert.equal(result.snapshot.checkedAt,new Date(now).toISOString()); assert.equal(result.snapshot.games[fixture.id].awayScore,18)});
test("storage failure never requests upstream",async()=>{await assert.rejects(refreshBatch(input({prepare(){throw Error("offline")}},()=>assert.fail("not safe"))),/offline/)});
import {scoreboardCacheRoute} from "../worker/scoreboard-cache.mjs";
test("public endpoint only pulls fixed current-league URLs and exact fixtures",async()=>{
 const fixture={id:"2026020500",publicId:"nhl-2026020500",league:"nhl",away:"ANA",home:"MTL",start:"2026-12-11T00:00:00Z"};
 const payload={events:[{id:"401892895",competitions:[{date:"2026-12-11T00:00Z",competitors:[
  {team:{abbreviation:"ANA"},score:"1",homeAway:"away"},{team:{abbreviation:"MTL"},score:"2",homeAway:"home"}],
  status:{type:{completed:false,state:"in",name:"STATUS_IN_PROGRESS"}}}]}]};
 const db=database(), urls=[];
 const get=async u=>{urls.push(u);return Response.json(payload)};
 const t=Date.parse('2026-12-11T01:00:00Z');
 const req=new Request('https://watchthedesk.com/api/desk-scoreboard?day=2026-12-10');
 const r=await scoreboardCacheRoute(req,{DB:db},[fixture],t,get);
 const body=await r.json();
 assert.equal(body.state,'available');assert.equal(body.games[0].state,'live');assert.equal(body.games[0].id,fixture.publicId);
 assert.equal(body.games[0].homeScore,2);
 await scoreboardCacheRoute(req,{DB:db},[fixture],t+1000,get);
 await scoreboardCacheRoute(new Request('https://watchthedesk.com/api/desk-scoreboard?day=1999-01-01'),{DB:db},[fixture],t,get);
 assert.deepEqual(urls,['https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/scoreboard?dates=20261210&limit=500']);
});

test("ambiguous, shifted, or non-final postgame input cannot become a displayed final",async()=>{
 const {scoreboardRows}=await import("../worker/scoreboard-cache.mjs");
 const status={type:{completed:false,state:"post",name:"STATUS_POSTPONED"}};
 const competitors=[{team:{abbreviation:"MIL"},score:"3",homeAway:"away"},{team:{abbreviation:"MEM"},score:"2",homeAway:"home"}];
 const body={events:[{id:"123",competitions:[{date:fixture.start,competitors,status}]}]};
 assert.equal(scoreboardRows(body,'nba',[fixture])[0].state,'postponed');
 assert.deepEqual(scoreboardRows(body,'nba',[fixture,{...fixture,id:"different"}]),[]);
 body.events[0].competitions[0].date=new Date(Date.parse(fixture.start)+60000).toISOString();
 assert.deepEqual(scoreboardRows(body,'nba',[fixture]),[]);
});
test("an existing empty cache row from an upstream outage can recover",async()=>{
 const db=database();
 await refreshBatch(input(db,async()=>{throw Error("source outage")}));
 let calls=0;
 const result=await refreshBatch({...input(db,async()=>{calls++; return [row]}),now:now+61000});
 assert.equal(calls,1);
 assert.equal(result.state,"refreshed");
 assert.equal(result.snapshot.games[fixture.id].homeScore,22);
});

test("confirmed delayed ESPN event keeps original official schedule identity without a fuzzy join",async()=>{
 const {scoreboardRows}=await import("../worker/scoreboard-cache.mjs");
 const washington={id:"2026020509",start:"2026-12-11T02:30:00Z",away:"WSH",home:"SEA"};
 const competitors=[{homeAway:"away",team:{abbreviation:"WSH"},score:"1"},{homeAway:"home",team:{abbreviation:"SEA"},score:"2"}];
 const c={id:"401892904",date:"2026-12-11T02:50Z",competitors,status:{type:{completed:false,state:"in",name:"STATUS_IN_PROGRESS"}}};
 const board={events:[{id:c.id,competitions:[c]}]};
 const rows=scoreboardRows(board,"nhl",[washington]);
 assert.equal(rows.length,1);
 assert.equal(rows[0].start,washington.start);
 assert.equal(rows[0].state,"live");
 assert.deepEqual(scoreboardRows(board,"nhl",[washington,{...washington,id:"2026020999",start:"2026-12-11T02:50:00Z"}]),[]);
 assert.deepEqual(scoreboardRows(board,"nba",[washington]),[]);
 assert.deepEqual(scoreboardRows(board,"nhl",[{...washington,away:"PIT"}]),[]);
 board.events[0].id="401892905"; c.id="401892905";
 assert.deepEqual(scoreboardRows(board,"nhl",[washington]),[]);
 c.date="2026-12-11T02:30Z";
 assert.deepEqual(scoreboardRows(board,"nhl",[washington]),[]);
});

test("football ties stay display-only and certified final corrections can refresh",()=>{
 const tied={...row,awayScore:20,homeScore:20,state:"final"};
 assert.equal(scoreSnapshot(fixture,tied,now),null);
 assert.equal(scoreSnapshot({...fixture,league:"nfl"},tied,now).state,"final");
 const old=scoreSnapshot(fixture,{...row,state:"final"},now);
 const correction={...row,state:"final",homeScore:23};
 assert.equal(readBatch([fixture],[correction],{[fixture.id]:old},now+60000)[fixture.id].homeScore,23);
 assert.equal(readBatch([fixture],[row],{[fixture.id]:old},now+60000)[fixture.id],old);
});

test("college needs full independently matching school identities and a neutral flag for reversed order",async()=>{
 const {scoreboardRows}=await import("../worker/scoreboard-cache.mjs");
 const f={id:"6",away:"ARMY",home:"NAVY",awayName:"Army West Point",homeName:"Navy",start:fixture.start,neutral:true};
 const c={id:"7",date:fixture.start,neutralSite:true,competitors:[
 {homeAway:"away",team:{abbreviation:"NAVY",location:"Navy"},score:"14"},
 {homeAway:"home",team:{abbreviation:"ARMY",location:"Army"},score:"17"}],
 status:{type:{completed:true,state:"post",name:"STATUS_FINAL"}}};
 const r={events:[{id:"7",competitions:[c]}]};
 assert.equal(scoreboardRows(r,"ncaaf",[f])[0].awayScore,17);
 assert.equal(scoreboardRows(r,"ncaaf",[f])[0].homeScore,14);
 assert.deepEqual(scoreboardRows(r,"ncaaf",[{...f,neutral:false}]),[]);
 assert.deepEqual(scoreboardRows(r,"ncaaf",[{...f,awayName:"Army University of Nowhere"}]),[]);
 assert.deepEqual(scoreboardRows(r,"ncaaf",[f,{...f,id:"other"}]),[]);
});

test("NFL and men's college basketball use their approved league-wide request paths",async()=>{
 const now=Date.parse("2026-12-11T03:00:00Z");
 const f=(league,id,away,home,awayName,homeName)=>({league,id,publicId:id,away,home,awayName,homeName,start:"2026-12-11T01:15:00Z"});
 const nfl=f("nfl","vikings-at-patriots","MIN","NE","Minnesota Vikings","New England Patriots");
 const ncaam=f("ncaam","6654174","LAMAR","PORT","Lamar University","Portland");
 const types={type:{completed:true,state:"post",name:"STATUS_FINAL"}}, urls=[];
 const get=async url=>{
   urls.push(url);const comp=url.includes("college-basketball");
   const competitors=comp?[{homeAway:"away",team:{location:"Lamar",abbreviation:"LAM"},score:"79"},{homeAway:"home",team:{location:"Portland",abbreviation:"PORT"},score:"88"}]:[{homeAway:"away",team:{abbreviation:"MIN"},score:"24"},{homeAway:"home",team:{abbreviation:"NE"},score:"21"}];
   return Response.json({events:[{id:"123",competitions:[{date:nfl.start,status:types,competitors}]}]});
 };
 const req=new Request("https://watchthedesk.com/api/desk-scoreboard?day=2026-12-10");
 const result=await (await scoreboardCacheRoute(req,{DB:database()},[nfl,ncaam],now,get)).json();
 assert.deepEqual(result.games.map(g=>[g.league,g.away,g.homeScore]),[["NFL","MIN",21],["NCAAM","LAMAR",88]]);
 assert.deepEqual(urls,["https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=20261210&limit=500","https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/scoreboard?dates=20261210&limit=500&groups=50"]);
});

test("NFL Washington alias still requires an exact game time and orientation",async()=>{
 const {scoreboardRows}=await import("../worker/scoreboard-cache.mjs");
 const game={league:"nfl",id:"nfl-2026-14-hou-was",start:"2026-12-13T18:00:00Z",away:"HOU",home:"WAS"};
 const competition={id:"401873113",date:"2026-12-13T18:00Z",competitors:[
  {homeAway:"home",team:{abbreviation:"WSH"},score:"7"},
  {homeAway:"away",team:{abbreviation:"HOU"},score:"3"}
 ],status:{type:{completed:false,state:"in",name:"STATUS_IN_PROGRESS"}}};
 const body={events:[{id:"401873113",competitions:[competition]}]};
 assert.deepEqual(scoreboardRows(body,"nfl",[game]),[{id:game.id,start:game.start,away:"HOU",home:"WAS",awayScore:3,homeScore:7,state:"live"}]);
 assert.deepEqual(scoreboardRows(body,"nfl",[{...game,home:"PHI"}]),[]);
 assert.deepEqual(scoreboardRows(body,"nfl",[{...game,start:"2026-12-13T18:01:00Z"}]),[]);
 assert.deepEqual(scoreboardRows(body,"nhl",[game]),[]);
});

// A daily-only matchup uses the actual public board format, including mascots
// in both names and the neutral-site team's provider IDs.
const dailyGame={
 id:'ncaaf-espn-401932016',fixtureId:'ncaaf-espn-401932016',league:'NCAA football',
 startsAt:'2026-12-17T00:30:00.000Z',awayCode:'USA',homeCode:'FRES',
 away:'South Alabama Jaguars',home:'Fresno State Bulldogs',awayTeamId:'6',homeTeamId:'278',
 order:'vs',sourceFixtureId:'401932016',espnEventId:'401932016'
};
const liveAt=Date.parse(dailyGame.startsAt)+60_000;
const dayRequest=new Request('https://watchthedesk.com/api/desk-scoreboard?day=2026-12-16');
function dailyDB(fixtures=[dailyGame]){
 const db=database();
 db.prepare('CREATE TABLE desk_auto_days(day TEXT PRIMARY KEY, fixtures TEXT)').bind().run();
 db.prepare('INSERT INTO desk_auto_days(day,fixtures) VALUES(?,?)').bind('2026-12-16',JSON.stringify(fixtures)).run();
 return db;
}
function eventFor(f=dailyGame){
 const c={id:f.espnEventId,date:f.startsAt,neutralSite:f.order==='vs',
   competitors:[{homeAway:'away',team:{id:f.awayTeamId,abbreviation:f.awayCode},score:'0'},
    {homeAway:'home',team:{id:f.homeTeamId,abbreviation:f.homeCode},score:'7'}],
   status:{displayClock:'12:59',period:1,type:{state:'in',completed:false,name:'STATUS_IN_PROGRESS'}}};
 return {id:c.id,date:c.date,competitions:[c]};
}
async function requestScores(db,events,at=liveAt,embedded=[],urls=[]){
 return (await scoreboardCacheRoute(dayRequest,{DB:db},embedded,at,async url=>{
   urls.push(url);
   if(!events)throw Error('connection lost');
   return Response.json({events});
 })).json();
}
test('daily fixtures use verified event and team IDs, one fixed URL, correct neutral orientation and no private fields',async()=>{
 const urls=[], e=eventFor(), db=dailyDB([{...dailyGame,source:'https://example.invalid/private',identitySignature:'private'}]);
 const c=e.competitions[0];
 [c.competitors[0].homeAway,c.competitors[1].homeAway]=['home','away'];
 const data=await requestScores(db,[e],liveAt,[],urls);
 assert.deepEqual(urls,['https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?dates=20261216&limit=500&groups=80']);
 assert.deepEqual(data.games,[{id:dailyGame.id,away:'USA',home:'FRES',awayScore:0,homeScore:7,startsAt:dailyGame.startsAt,
  state:'live',league:'NCAAF',source:'ESPN',checkedAt:new Date(liveAt).toISOString(),stale:false,phase:'Q1 · 12:59'}]);
 assert.doesNotMatch(JSON.stringify(data),/private/);
});
test('dynamic scoreboard rejects changed IDs, starts, duplicate events, venue and status conflicts',async()=>{
 for(const corrupt of [
  (e,c)=>{c.id='111'},(e,c)=>{e.id=c.id='111'},(e,c)=>{c.competitors[0].team.id='7'},
  (e,c)=>{c.date=new Date(liveAt).toISOString()},(e,c)=>{c.neutralSite=false},
  (e,c)=>{e.status={type:{state:'post',completed:true,name:'STATUS_FINAL'}}},
  (e,c)=>{c.status.type={state:'in',completed:true,name:'STATUS_FINAL'}}
 ]){
  const e=eventFor();corrupt(e,e.competitions[0]);
  assert.deepEqual((await requestScores(dailyDB(),[e])).games,[]);
 }
 assert.deepEqual((await requestScores(dailyDB(),[eventFor(),eventFor()])).games,[]);
});
test('the daily binding supplements a static fixture without duplicate rows or timestamp changes',async()=>{
 const embedded={id:dailyGame.sourceFixtureId,publicId:dailyGame.id,league:'ncaaf',away:'USA',home:'FRES',
    start:dailyGame.startsAt.replace('.000',''),neutral:true};
 const data=await requestScores(dailyDB(),[eventFor()],liveAt,[embedded]);
 assert.equal(data.games.length,1);
 assert.equal(data.games[0].startsAt,embedded.start);
});
test('each interruption clears points and the game clock after live play',async()=>{
 for(const state of ['postponed','delayed','suspended','canceled']){
  const db=dailyDB(),e=eventFor();
  const first=await requestScores(db,[e]);
  assert.equal(first.games[0].state,'live');
  e.competitions[0].status.type={state:'in',completed:false,name:'STATUS_'+state.toUpperCase()};
  const changed=await requestScores(db,[e],liveAt+15_000);
  assert.equal(changed.games[0].state,state);
  assert.equal(changed.games[0].awayScore,null);
  assert.equal(changed.games[0].homeScore,null);
  assert.equal(changed.games[0].phase,undefined);
 }
});
test('the active cache shares 15-second checks, flags failed reads across viewers and clears stale on recovery',async()=>{
 const db=dailyDB(),e=eventFor(),urls=[];
 const read=(events,elapsed)=>requestScores(db,events,liveAt+elapsed,[],urls);
 const first=await read([e],0);
 await read([e],14_999);assert.equal(urls.length,1);
 const outage=await read(null,15_000);assert.equal(urls.length,2);
 assert.equal(outage.games[0].stale,true);
 assert.equal(outage.games[0].checkedAt,first.games[0].checkedAt);
 assert.equal((await read([e],18_000)).games[0].stale,true);assert.equal(urls.length,2);
 e.competitions[0].status.type={state:'post',completed:true,name:'STATUS_FINAL_OVERTIME'};
 const final=await read([e],45_000);
 assert.equal(final.games[0].state,'final');assert.equal(final.games[0].stale,false);
 assert.equal(final.games[0].phase,undefined);assert.equal(urls.length,3);
});
test('only sanitized clocks and period labels reach the live board',async()=>{
 const e=eventFor(),status=e.competitions[0].status;
 const phase=async()=> (await requestScores(dailyDB(),[e])).games[0].phase;
 status.displayClock='<script>';status.type.shortDetail='<img>';
 assert.equal(await phase(),'Q1');
 status.type.name='STATUS_HALFTIME';assert.equal(await phase(),'Halftime');
 status.type.name='STATUS_END_PERIOD';status.period=4;assert.equal(await phase(),'End Q4');
 status.type.name='STATUS_IN_PROGRESS';status.period=5;status.displayClock='0.5';
 assert.equal(await phase(),'OT · 0.5');
});
test('a completed early game does not hold a new start behind the 15-minute finals cache',async()=>{
 const second={...dailyGame,id:'ncaaf-espn-222',fixtureId:'ncaaf-espn-222',espnEventId:'222',sourceFixtureId:'222',
  startsAt:new Date(liveAt+11*60_000).toISOString(),awayCode:'AAA',homeCode:'BBB',awayTeamId:'1',homeTeamId:'2'};
 const db=dailyDB([dailyGame,second]),early=eventFor(),late=eventFor(second);
 early.competitions[0].status.type={state:'post',completed:true,name:'STATUS_FINAL'};
 const first=await requestScores(db,[early]);
 assert.equal(first.games[0].state,'final');
 const next=await requestScores(db,[early,late],Date.parse(second.startsAt)+1);
 assert.equal(next.games.length,2);
 assert.equal(next.games[1].state,'live');
});

test('ESPN last-play chances follow the same neutral-site orientation as the score, never persist through outage or final', async()=>{
 const db=dailyDB(),e=eventFor(),c=e.competitions[0];
 [c.competitors[0].homeAway,c.competitors[1].homeAway]=['home','away'];
 c.situation={lastPlay:{id:e.id+'123',team:{id:dailyGame.homeTeamId},probability:{
   homeWinPercentage:.32,awayWinPercentage:.68,tiePercentage:0}}};
 const a=await requestScores(db,[e]);
 assert.deepEqual(a.games[0].chance,{away:.32,home:.68,tie:0});
 const b=await requestScores(db,null,liveAt+15000);
 assert.equal(b.games[0].chance,undefined);
 assert.equal(b.games[0].stale,true);
 c.status.type={state:'post',name:'STATUS_FINAL',completed:true};
 const final=await requestScores(db,[e],liveAt+45000);
 assert.equal(final.games[0].state,'final');
 assert.equal(final.games[0].chance,undefined);
});
test('unrelated, malformed or missing play estimates never hide good points',async()=>{
 const p={homeWinPercentage:.77,awayWinPercentage:.23,tiePercentage:0};
 for(const patch of [{id:'9000000000000'},{team:{id:'9999'}},{awayScore:5},{period:{number:2}},
   {probability:null},{probability:{...p,awayWinPercentage:1.1}},{probability:{...p,awayWinPercentage:.08}},
   {probability:{...p,homeWinPercentage:'0.77'}},{probability:{...p,awayWinPercentage:.22,tiePercentage:.01}}]){
  const e=eventFor();
  e.competitions[0].situation={lastPlay:{id:e.id+'789',probability:p,...patch}};
  const data=await requestScores(dailyDB(),[e]);
  assert.equal(data.games[0].homeScore,7);assert.equal(data.games[0].chance,undefined);
 }
});
test('NFL odds preserve ties, and invalid finals never settle display results',async()=>{
 const f={...dailyGame,league:'NFL'},e=eventFor(f);
 e.competitions[0].situation={lastPlay:{id:e.id+'789',probability:{homeWinPercentage:.51,awayWinPercentage:.48,tiePercentage:.01}}};
 const data=await requestScores(dailyDB([f]),[e]);
 assert.deepEqual(data.games[0].chance,{away:.48,home:.51,tie:.01});
 for(const [league,awayScore,homeScore] of [['nba',0,109],['ncaam',60,0],['nhl',1,70],['nfl',50,250]]){
   assert.equal(scoreSnapshot({...fixture,league},{...row,state:'final',awayScore,homeScore},now),null);
 }
});
