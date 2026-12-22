import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {createDailyRun} from '../worker/scenario-public.mjs';
import {DAILY_OPTIONS} from '../worker/daily-edition.mjs';
import {unpack} from '../worker/scenario-full.mjs';
import {computeGatewayRoute,validComputeSQL} from '../worker/scenario-runner-gateway.mjs';
import {runRemoteBackground} from '../scripts/desk-scenario-remote.mjs';
import {ANCHORS} from '../lib/desk-scenario.mjs';

const NOW=Date.parse('2026-12-08T14:00:00Z'),ID='ad1770e6-5430-4c4d-94c2-e1316a7d0101',SECRET='daily-setup-runner-secret-'.repeat(3),BASE='https://watchthedesk.com';
const providers=Object.fromEntries(ANCHORS.flatMap(a=>[[a.key,'unit-provider-key-'+a.id],[a.modelKey,a.model]]));
const digest=ids=>createHash('sha256').update(JSON.stringify([...ids].sort())).digest('hex');
const noNetwork=()=>assert.fail('Setup tests never call a real provider or data source.');
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
function fixture(){
 const conn=new DatabaseSync(':memory:');conn.exec('CREATE TABLE desk_public_runs(id TEXT PRIMARY KEY,owner TEXT,created INTEGER,active INTEGER,options TEXT,packet TEXT);CREATE TABLE desk_public_ballots(run_id TEXT,anchor TEXT,state TEXT,started INTEGER,result TEXT,receipt TEXT,PRIMARY KEY(run_id,anchor));CREATE TABLE desk_scenario_runner(id TEXT PRIMARY KEY,seen_at INTEGER);');
 const queries=[],DB={prepare(sql){assert.equal(validComputeSQL(sql),true,sql);queries.push(sql);const statement=conn.prepare(sql),bound=(...args)=>({bind:(...values)=>bound(...values),run:async()=>({success:true,meta:statement.run(...args)}),first:async()=>statement.get(...args)||null,all:async()=>({results:statement.all(...args),success:true})});return bound();}};
 conn.prepare('INSERT INTO desk_public_runs VALUES(?,?,?,?,?,NULL)').run(ID,'daily:'+ID,NOW,1,JSON.stringify(DAILY_OPTIONS));
 const policy={pilot:true,evidence:[{source:'https://www.espn.com/nfl/game/_/gameId/123',league:'nfl'}],players:[],sourcesStatus:[]};
 const env={DB,DESK_SCENARIO_LOCAL_PROVIDERS:providers,DESK_SCENARIO_TOKEN_KEY:'remote-placeholder-present',DESK_DAILY_SETUP_POLICY:async runId=>{assert.equal(runId,ID);return structuredClone(policy);},DESK_SCENARIO_CAN_CONTINUE:()=>true};
 return {conn,DB,env,policy,queries,row:()=>conn.prepare('SELECT * FROM desk_public_runs WHERE id=?').get(ID),setup:()=>conn.prepare("SELECT * FROM desk_public_ballots WHERE anchor='manifest:setup'").get()};
}
function plan(options,label='unit',page=null){return {id:label,createdAt:new Date(NOW).toISOString(),options,markets:[],batches:page?[{index:0,...page,marketCount:1,outcomeCount:2,marketIdDigest:digest(['market-'+label]),outcomeIdDigest:digest(['yes-'+label,'no-'+label])}]:[],coverage:{discoveryComplete:true},...(page?{marketPages:true,marketCount:1,outcomeCount:2,marketIdDigest:digest(['market-'+label]),outcomeIdDigest:digest(['yes-'+label,'no-'+label]),kindCounts:{Teams:1},kindOutcomeCounts:{Teams:2}}:{})};}
async function savePage(policy,label){const markets=[{marketId:'market-'+label,tokenIds:['yes-'+label,'no-'+label],kind:'Teams',league:'nfl'}];return policy.persistMarketPage({index:0,markets});}

test('overlapping Node consumers share one durable setup claim and cannot replace the winning manifest',async()=>{
 const f=fixture(),entered=deferred(),release=deferred();let calls=0;const services={planCapture:async(options,get,policy)=>{calls++;assert.equal(get,noNetwork);assert.match(policy.marketPagePrefix,/^manifest:page:[a-f0-9-]{36}$/);entered.resolve();await release.promise;return plan(options,'winner');}};
 try{const first=createDailyRun(f.env,ID,DAILY_OPTIONS,noNetwork,NOW,services);await entered.promise;await createDailyRun(f.env,ID,DAILY_OPTIONS,noNetwork,NOW+1,services);assert.equal(calls,1);assert.equal(f.setup().state,'running');assert.equal(f.row().packet,null);release.resolve();await first;assert.equal(f.setup().state,'done');assert.equal(unpack(f.row().packet).id,'winner');const committed=f.row().packet;await createDailyRun(f.env,ID,DAILY_OPTIONS,noNetwork,NOW+2,services);assert.equal(calls,1);assert.equal(f.row().packet,committed);}finally{release.resolve();f.conn.close();}
});

test('SIGTERM blocks a new setup claim while accepted read-only discovery settles without capture or paid work',async()=>{
 const f=fixture();try{f.env.DESK_SCENARIO_CAN_CONTINUE=()=>false;await createDailyRun(f.env,ID,DAILY_OPTIONS,noNetwork,NOW,{planCapture:()=>assert.fail('No discovery after drain')});assert.equal(f.setup(),undefined);assert.equal(f.row().packet,null);
  let continuing=true;f.env.DESK_SCENARIO_CAN_CONTINUE=()=>continuing;const entered=deferred(),release=deferred(),pending=createDailyRun(f.env,ID,DAILY_OPTIONS,noNetwork,NOW,{planCapture:async options=>{entered.resolve();await release.promise;return plan(options,'canceled');}});await entered.promise;continuing=false;release.resolve();await pending;assert.equal(unpack(f.row().packet).id,'canceled');assert.equal(f.setup().state,'done');assert.equal(f.conn.prepare("SELECT COUNT(*) n FROM desk_public_ballots WHERE anchor LIKE 'capture:%' OR anchor LIKE 'global-review:%'").get().n,0);const committed=f.row().packet;await createDailyRun(f.env,ID,DAILY_OPTIONS,noNetwork,NOW+1,{planCapture:()=>assert.fail('Draining worker never starts another discovery')});assert.equal(f.row().packet,committed);
 }finally{f.conn.close();}
});

test('Stop during discovery keeps the durable run inactive and never commits a packet',async()=>{
 const f=fixture(),entered=deferred(),release=deferred();try{const pending=createDailyRun(f.env,ID,DAILY_OPTIONS,noNetwork,NOW,{planCapture:async options=>{entered.resolve();await release.promise;return plan(options,'stopped');}});await entered.promise;f.conn.prepare('UPDATE desk_public_runs SET active=0 WHERE id=?').run(ID);release.resolve();await pending;assert.equal(f.row().active,0);assert.equal(f.row().packet,null);assert.equal(f.conn.prepare("SELECT COUNT(*) n FROM desk_public_ballots WHERE anchor LIKE 'global-review:%'").get().n,0);}finally{release.resolve();f.conn.close();}
});

test('a stale setup claim resumes under a unique page prefix and the old owner cannot alter its replacement',async()=>{
 const f=fixture(),entered=deferred(),release=deferred(),prefixes=[];let calls=0;const services={planCapture:async(options,get,policy)=>{const which=++calls;prefixes.push(policy.marketPagePrefix);const page=await savePage(policy,which===1?'old':'new');if(which===1){entered.resolve();await release.promise;await savePage(policy,'late-old');}return plan(options,which===1?'old':'new',page);}};let old;
 try{old=createDailyRun(f.env,ID,DAILY_OPTIONS,noNetwork,NOW,services);const handled=old.catch(error=>error);await entered.promise;await createDailyRun(f.env,ID,DAILY_OPTIONS,noNetwork,NOW+600001,services);assert.equal(calls,2);assert.notEqual(prefixes[0],prefixes[1]);const committed=f.row().packet,winner=unpack(committed);assert.equal(winner.id,'new');assert.ok(winner.batches[0].pageKey.startsWith(prefixes[1]+':'));const winnerPage=f.conn.prepare('SELECT result FROM desk_public_ballots WHERE run_id=? AND anchor=?').get(ID,winner.batches[0].pageKey).result;release.resolve();const error=await handled;assert.match(error.message,/claim expired/);assert.equal(f.row().packet,committed);assert.equal(f.row().active,1);assert.equal(f.conn.prepare('SELECT result FROM desk_public_ballots WHERE run_id=? AND anchor=?').get(ID,winner.batches[0].pageKey).result,winnerPage);assert.equal(unpack(winnerPage).markets[0].marketId,'market-new');assert.equal(f.setup().state,'done');}finally{release.resolve();if(old)await old.catch(()=>{});f.conn.close();}
});

test('authenticated Node bootstrap and daily setup expose sports policy, never payment or contact secrets',async()=>{
 const f=fixture(),privateValues=['private-stripe-key','private-resend-key','private-subscriber@example.com','2a'.repeat(32)],site={DB:f.DB,DESK_SCENARIO_RUNNER_SECRET:SECRET,DESK_SCENARIO_TOKEN_KEY:privateValues[3],DESK_SCENARIO_COMPUTE_MODE:'remote',DESK_SCENARIO_DAILY_ENABLED:'1',DESK_DELIVERY_STRIPE_SECRET_KEY:privateValues[0],DESK_RESEND_API_KEY:privateValues[1],PRIVATE_CONTACT:privateValues[2]},actions=[];let invoked=0;
 const get=async(url,init)=>{assert.equal(url,BASE+'/api/desk-scenario/runner/compute');const action=JSON.parse(init.body);actions.push(action.action);return computeGatewayRoute(new Request(url,init),site,{getProviders:()=>({...providers,DESK_DELIVERY_STRIPE_SECRET_KEY:privateValues[0],PRIVATE_CONTACT:privateValues[2]}),housekeeping:()=>({accepted:0}),dailySetup:async id=>{assert.equal(id,ID);return structuredClone(f.policy);}},NOW);};
 try{await runRemoteBackground({env:{DESK_SCENARIO_BASE_URL:BASE,DESK_SCENARIO_RUNNER_SECRET:SECRET},get,maxSteps:1,sleep:async()=>{},log:noNetwork,now:()=>NOW,invoke:async(request,runtime)=>{invoked++;assert.equal(runtime.DESK_SCENARIO_DAILY_ENABLED,'1');assert.equal(runtime.DESK_SCENARIO_COMPUTE_MODE,'remote');assert.equal(runtime.DESK_SCENARIO_CAN_CONTINUE(),true);assert.notEqual(runtime.DESK_SCENARIO_TOKEN_KEY,privateValues[3]);for(const name of ['DESK_DELIVERY_STRIPE_SECRET_KEY','DESK_RESEND_API_KEY','PRIVATE_CONTACT'])assert.equal(runtime[name],undefined);const policy=await runtime.DESK_DAILY_SETUP_POLICY(ID);assert.deepEqual(policy,f.policy);for(const secret of privateValues)assert.ok(!JSON.stringify(policy).includes(secret));return Response.json({ok:true,work:false});}});assert.equal(invoked,1);assert.ok(actions.includes('daily_setup'));assert.equal(f.conn.prepare("SELECT COUNT(*) n FROM desk_public_ballots WHERE anchor LIKE 'global-review:%'").get().n,0);const unauth=await computeGatewayRoute(new Request(BASE+'/api/desk-scenario/runner/compute',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'daily_setup',runId:ID})}),site,{dailySetup:()=>assert.fail('No policy before authentication')},NOW);assert.equal(unauth.status,403);}finally{f.conn.close();}
});
