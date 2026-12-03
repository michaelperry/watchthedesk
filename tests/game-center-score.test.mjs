import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {DatabaseSync} from "node:sqlite";
import {gameCenterScoreRoute,normalizeScore,providerRetryAt,NBA_SCORE_PILOT} from "../worker/game-center-score.mjs";

const start=Date.parse(NBA_SCORE_PILOT.startsAt);
const makeRow=(overrides={})=>({id:8675309,datetime:NBA_SCORE_PILOT.startsAt,visitor_team:{abbreviation:"NYK"},home_team:{abbreviation:"MIL"},
  status_state:"in_progress",status:"1st Qtr",period:1,time:"8:21",visitor_team_score:11,home_team_score:13,...overrides});
const req=new Request("https://watchthedesk.com/api/desk-game-score?fixture=0022600331");
function database(migrate=true){
  const db=new DatabaseSync(":memory:");
  if(migrate){
    for(const f of ["0000_closed_aqueduct","0001_dapper_mathemanic","0002_fearless_boom_boom"]){
      db.exec(readFileSync(new URL("../drizzle/"+f+".sql",import.meta.url),"utf8"));
    }
  }
  return {db,prepare(sql){
    const stmt=db.prepare(sql);
    const query=(...params)=>({run:async()=>stmt.run(...params),first:async()=>stmt.get(...params)??null});
    return {...query(),bind:query};
  }};
}
const json=(data,status=200,headers={})=>Response.json(data,{status,headers});

test("score pilot fails closed on missing D1 or key, unsupported fixtures, other paths, and window",async()=>{
  const get=()=>assert.fail("no upstream request");
  assert.equal(gameCenterScoreRoute(new Request("https://watchthedesk.com/"),{},start,get),undefined);
  assert.equal((await gameCenterScoreRoute(new Request("https://watchthedesk.com/api/desk-game-score?fixture=nope"),{},start,get)).status,404);
  const DB=database();
  for(const env of [{DB},{BALLDONTLIE_API_KEY:"private"},{DB,BALLDONTLIE_API_KEY:"private"},{DB,DESK_SCORE_PILOT_ENABLED:"1"}]){
    const r=await gameCenterScoreRoute(req,env,start,get);
    assert.equal(r.headers.get("Cache-Control"),"no-store");
    assert.deepEqual(await r.json(),{fixture:"0022600331",state:"not_configured",snapshot:null,stale:false});
  }
  const env={DB,BALLDONTLIE_API_KEY:"private",DESK_SCORE_PILOT_ENABLED:"1"};
  for(const [time,state] of [[start-600_001,"waiting"],[start+5*3600_000+1,"waiting"]]){
    assert.equal((await (await gameCenterScoreRoute(req,env,time,get)).json()).state,state);
  }
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM desk_score_pilot").get().n,0);
  const blank=database(false);
  const bad=await gameCenterScoreRoute(req,{...env,DB:blank},start,get);
  assert.equal((await bad.json()).state,"unavailable");
  assert.equal(blank.db.prepare("SELECT COUNT(*) n FROM sqlite_schema").get().n,0);
  blank.db.close();
  DB.db.close();
});

test("additive SQL migration and D1 contract: locks one shared upstream call, preserves snapshots and backs off on 429",async()=>{
  const DB=database(), env={DB,BALLDONTLIE_API_KEY:"private",DESK_SCORE_PILOT_ENABLED:"1"};
  const seen=[];
  const get=async(url,options)=>{
    assert.equal(options.redirect,"error");
    assert.equal(options.headers.Authorization,"private");
    seen.push(url);
    if(seen.length===1)return json({data:[makeRow({datetime:"2026-12-03T02:00:00Z"}),makeRow()]});
    if(seen.length===2)return json({data:makeRow({period:2,status:"Halftime",time:" ",visitor_team_score:45,home_team_score:42})});
    if(seen.length===3)return json({},429,{"Retry-After":"80"});
    return json({data:makeRow({status_state:"final",status:"Final",period:4,time:"Final",visitor_team_score:104,home_team_score:102})});
  };
  const batch=await Promise.all(Array.from({length:40},()=>gameCenterScoreRoute(req,env,start,get).then(r=>r.json())));
  assert.equal(seen.length,1);
  const first=batch.find(x=>x.snapshot!==null);
  assert.equal(first.snapshot.homeScore,13);
  assert.equal(first.snapshot.clock,"8:21");
  assert.doesNotMatch(JSON.stringify(first),/private|8675309|winner|grades|LIVE/);
  const halftime=await (await gameCenterScoreRoute(req,env,start+20_000,get)).json();
  assert.match(seen[1],/\/8675309$/);
  assert.equal(halftime.snapshot.halftime,true);
  assert.equal(halftime.snapshot.clock,null);
  assert.equal(halftime.snapshot.scoreChangedAt,new Date(start+20_000).toISOString());
  await gameCenterScoreRoute(req,env,start+40_000,get);
  const stale=await (await gameCenterScoreRoute(req,env,start+81_000,get)).json();
  assert.equal(seen.length,3);
  assert.equal(stale.stale,true);
  assert.deepEqual(stale.snapshot,halftime.snapshot);
  const finished=await (await gameCenterScoreRoute(req,env,start+120_000,get)).json();
  assert.equal(finished.snapshot.phase,"final");
  assert.equal(finished.snapshot.homeScore,102);
  assert.doesNotMatch(JSON.stringify(finished),/winner|grades|LIVE/);
  await gameCenterScoreRoute(req,env,start+240_000,get);
  assert.equal(seen.length,4);
  DB.db.close();
});

test("rejects wrong fixture, impossible scores, invalid final and unknown lifecycle, and distinguishes check time from change time",()=>{
  const first=normalizeScore(makeRow(),null,start);
  for(const row of [makeRow({home_team:{abbreviation:"GSW"}}),makeRow({home_team_score:-1}),makeRow({status_state:"final",period:4,home_team_score:11}),makeRow({status_state:"unknown"})]){
    assert.equal(normalizeScore(row,first,start+20_000),null);
  }
  const same=normalizeScore(makeRow(),first,start+20_000);
  assert.notEqual(same.checkedAt,first.checkedAt);
  assert.equal(same.scoreChangedAt,first.scoreChangedAt);
  const clock=normalizeScore(makeRow({time:"8:19"}),same,start+40_000);
  assert.notEqual(clock.changedAt,same.changedAt);
  assert.equal(clock.scoreChangedAt,same.scoreChangedAt);
  assert.equal(providerRetryAt(new Response(null,{status:429}),start),start+60_000);
});

test("malformed upstream JSON and a regressive pregame reply preserve a known score and check time",async()=>{
  const DB=database(), env={DB,BALLDONTLIE_API_KEY:"private",DESK_SCORE_PILOT_ENABLED:"1"};
  const getFirst=async()=>json({data:[makeRow()]});
  const first=await (await gameCenterScoreRoute(req,env,start,getFirst)).json();
  for(const [time,get] of [
    [start+61_000,async()=>new Response("<html>upstream failure</html>")],
    [start+82_000,async()=>json({data:makeRow({status_state:"scheduled",status:"8:00 pm ET",period:0})})]
  ]){
    const fallback=await (await gameCenterScoreRoute(req,env,time,get)).json();
    assert.equal(fallback.state,"snapshot");
    assert.equal(fallback.stale,true);
    assert.deepEqual(fallback.snapshot,first.snapshot);
  }
  DB.db.close();
});

test("404 from a bound provider ID rediscovers the same exact fixture and never uses a neighboring game",async()=>{
  const DB=database(), env={DB,BALLDONTLIE_API_KEY:"private",DESK_SCORE_PILOT_ENABLED:"1"};
  const actual=[];
  const get=async url=>{
    actual.push(url);
    if(actual.length===1)return json({data:[makeRow()]});
    if(actual.length===2)return new Response(null,{status:404});
    if(actual.length===3)return json({data:[makeRow({id:456,datetime:"2026-12-03T02:00:00Z",home_team_score:200}),makeRow({id:2204,home_team_score:19})]});
    return json({data:makeRow({id:2204,home_team_score:21})});
  };
  const snapshots=[];
  for(let i=0;i<4;i++)snapshots.push((await (await gameCenterScoreRoute(req,env,start+i*20_000,get)).json()).snapshot);
  assert.match(actual[1],/\/8675309$/);
  assert.equal(actual[2],actual[0]);
  assert.match(actual[3],/\/2204$/);
  assert.deepEqual(snapshots.map(s=>s.homeScore),[13,13,19,21]);
  DB.db.close();
});
