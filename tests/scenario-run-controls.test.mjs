import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {scenarioPublicRoute} from '../worker/scenario-public.mjs';
import {pack,fullAnalyze} from '../worker/scenario-full.mjs';
const NOW=Date.now(),ID='7f3326b3-9c2d-45f7-8890-5c717c9f0117',BASE='https://watchthedesk.com',COOKIE='desk_scenario_browser='+'b'.repeat(64);
function database(){const conn=new DatabaseSync(':memory:');for(const file of readdirSync(new URL('../drizzle/',import.meta.url)).filter(f=>f.endsWith('.sql')).sort())conn.exec(readFileSync(new URL('../drizzle/'+file,import.meta.url),'utf8').replaceAll('--> statement-breakpoint',''));return {conn,prepare(sql){const s=conn.prepare(sql);return {bind(...args){return {run:async()=>s.run(...args),first:async()=>s.get(...args)||null,all:async()=>({results:s.all(...args)})}}}}};}
const request=(path,body,cookie=COOKIE,origin=BASE)=>new Request(BASE+'/api/desk-scenario'+path,{method:'POST',headers:{Cookie:cookie,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
test('only the owner can stop a run; accepted work and receipts remain, and no new paid work starts',async()=>{
 const DB=database(),env={DB,DESK_SCENARIO_INTERNAL_TEST_CUSTOM:'1',DESK_SCENARIO_TOKEN_KEY:'2a'.repeat(32),DESK_SCENARIO_PUBLIC_ENABLED:'1',DESK_SCENARIO_PROVISION_TOKEN:'provision-secret',DESK_SCENARIO_PROVISION_EXPIRES:String(NOW+60000)};
 const keys=Object.fromEntries(['OPENAI_API_KEY','XAI_API_KEY','MUSE_API_KEY','ANTHROPIC_API_KEY','GEMINI_API_KEY'].map(k=>[k,'test-never-sent-'+k]));
 const provision=request('/provision',keys);provision.headers.set('Authorization','Bearer provision-secret');assert.equal((await scenarioPublicRoute(provision,env,()=>assert.fail('No external calls'),NOW)).status,200);
 const options={requestId:ID,stake:100,hours:72,league:'all',kind:'All markets'},services={planCapture:async()=>({id:'test',capturePlan:1,createdAt:new Date(NOW).toISOString(),options,venue:'Test',markets:[{marketId:'m',kind:'Teams',league:'nba',tokenIds:['t1','t2']}],batches:[{index:0,marketIds:['m']}],coverage:{discoveryComplete:true}})};
 assert.equal((await scenarioPublicRoute(request('',options),env,()=>assert.fail('No model calls'),NOW,services)).status,202);
 DB.conn.prepare("INSERT INTO desk_public_ballots(run_id,anchor,state,started,result,receipt) VALUES(?,?,'done',?,?,?)").run(ID,'dot',NOW,pack({id:'dot',status:'coverage_incomplete',message:'A recorded partial result'}),'opaque-encrypted-receipt');
 assert.equal((await scenarioPublicRoute(request('/cancel',{id:ID},'desk_scenario_browser='+'c'.repeat(64)),env,fetch,NOW)).status,404);
 assert.equal((await scenarioPublicRoute(request('/cancel',{id:ID},COOKIE,'https://evil.test'),env,fetch,NOW)).status,403);
 const stopped=await scenarioPublicRoute(request('/cancel',{id:ID}),env,fetch,NOW+1000);assert.equal(stopped.status,200);const result=await stopped.json();assert.equal(result.status,'completed');assert.equal(result.options.stoppedAt,new Date(NOW+1000).toISOString());assert.equal(result.results[0].message,'A recorded partial result');
 const saved=DB.conn.prepare('SELECT * FROM desk_public_runs WHERE id=?').get(ID);assert.equal(saved.active,0);assert.equal(DB.conn.prepare('SELECT receipt FROM desk_public_ballots WHERE run_id=?').get(ID).receipt,'opaque-encrypted-receipt');
 const rejected=await fullAnalyze(saved,'grok',{...env,...keys},()=>assert.fail('Stopped work must not call providers'),NOW+2000,services);assert.equal(rejected.status,'error');assert.match(rejected.message,/no longer active/);
 const repeat=await(await scenarioPublicRoute(request('/cancel',{id:ID}),env,fetch,NOW+3000)).json();assert.equal(repeat.options.stoppedAt,result.options.stoppedAt);DB.conn.close();
});
test('an abandoned long comparison returns a terminal status and preserves completed receipts',async()=>{
 const DB=database(),env={DB,DESK_SCENARIO_INTERNAL_TEST_CUSTOM:'1',DESK_SCENARIO_TOKEN_KEY:'2a'.repeat(32),DESK_SCENARIO_PUBLIC_ENABLED:'1',DESK_SCENARIO_PROVISION_TOKEN:'provision-secret',DESK_SCENARIO_PROVISION_EXPIRES:String(NOW+60000)};
 const keys=Object.fromEntries(['OPENAI_API_KEY','XAI_API_KEY','MUSE_API_KEY','ANTHROPIC_API_KEY','GEMINI_API_KEY'].map(k=>[k,'test-never-sent-'+k]));
 const provision=request('/provision',keys);provision.headers.set('Authorization','Bearer provision-secret');assert.equal((await scenarioPublicRoute(provision,env,()=>assert.fail('No external calls'),NOW)).status,200);
 const options={requestId:ID,stake:100,hours:72,league:'all',kind:'All markets'},services={planCapture:async()=>({id:'test',capturePlan:1,createdAt:new Date(NOW).toISOString(),options,venue:'Test',markets:[{marketId:'m',kind:'Teams',league:'nba'}],batches:[{index:0,marketIds:['m']}],coverage:{discoveryComplete:true}})};
 assert.equal((await scenarioPublicRoute(request('',options),env,()=>assert.fail('No model calls'),NOW,services)).status,202);
 DB.conn.prepare("INSERT INTO desk_public_ballots(run_id,anchor,state,started,result,receipt) VALUES(?,?,'done',?,?,?)").run(ID,'dot',NOW,pack({id:'dot',status:'no_evidence'}),'opaque-encrypted-receipt');
 const read=async ms=>await(await scenarioPublicRoute(new Request(BASE+'/api/desk-scenario?id='+ID,{headers:{Cookie:COOKIE}}),env,()=>assert.fail('No network'),NOW+ms)).json();
 assert.equal((await read(60000)).status,'analyzing');
 const expired=await read(46*60000);assert.equal(expired.status,'completed');assert.equal(expired.code,'run_time_limit');assert.equal(expired.results.length,1);assert.equal(expired.results[0].id,'dot');
 assert.equal((await read(47*60000)).options.timedOutAt,expired.options.timedOutAt);assert.equal(DB.conn.prepare('SELECT receipt FROM desk_public_ballots WHERE run_id=?').get(ID).receipt,'opaque-encrypted-receipt');
 assert.equal((await scenarioPublicRoute(request('/retry',{id:ID,anchor:'dot'}),env,()=>assert.fail('Expired run must not retry'),NOW+46*60000)).status,409);
 DB.conn.close();
});
