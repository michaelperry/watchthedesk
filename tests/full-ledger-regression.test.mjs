import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {scenarioPublicRoute} from '../worker/scenario-public.mjs';
const checkout=new URL('../',import.meta.url);
const NOW=Date.now(),BASE='https://watchthedesk.com',ID='7f3326b3-9c2d-45f7-8890-5c717c9f0117',NEXT_ID='8f3326b3-9c2d-45f7-8890-5c717c9f0117',COOKIE='desk_scenario_browser='+'b'.repeat(64);
const options={requestId:ID,stake:100,hours:72,kind:'All markets',league:'all'};
const keys=Object.fromEntries(['OPENAI_API_KEY','XAI_API_KEY','MUSE_API_KEY','ANTHROPIC_API_KEY','GEMINI_API_KEY'].map(key=>[key,'test-private-provider-key-'+key]));
function fixture({total=400,batchSize=200,missing=192,unlimitedUntil,reviewableOtherReason=false}={}){
 const conn=new DatabaseSync(':memory:');for(const file of ['0003_wandering_omega_flight.sql','0004_flowery_fixer.sql','0005_outgoing_roulette.sql'])conn.exec(fs.readFileSync(new URL('drizzle/'+file,checkout),'utf8').replaceAll('--> statement-breakpoint',''));
 const DB={prepare(sql){const statement=conn.prepare(sql);return {bind(...values){return {run:async()=>statement.run(...values),first:async()=>statement.get(...values)||null,all:async()=>({results:statement.all(...values)})}}}}};
 const env={DB,DESK_SCENARIO_TOKEN_KEY:'2a'.repeat(32),DESK_SCENARIO_PROVISION_TOKEN:'test-provision-secret',DESK_SCENARIO_PROVISION_EXPIRES:String(NOW+600000),DESK_SCENARIO_PUBLIC_ENABLED:'1',DESK_SCENARIO_DAILY_LIMIT:'1',...(unlimitedUntil?{DESK_SCENARIO_UNLIMITED_UNTIL:unlimitedUntil}:{})};
 const markets=Array.from({length:total},(_,i)=>({marketId:String(i),kind:'Player props',league:'nba'})),batches=[];for(let i=0;i<total;i+=batchSize)batches.push({index:batches.length,marketIds:markets.slice(i,i+batchSize).map(m=>m.marketId)});
 const plan={capturePlan:1,id:'unit-test-manifest',createdAt:new Date(NOW).toISOString(),options,markets,batches,evidence:[],players:[],coverage:{discoveryComplete:true,marketsScreened:total,eligibleMarkets:total,propsMissingEvidence:missing}};
 const paid={review:0,final:0},services={planCapture:async()=>plan,captureBatch:async(manifest,index)=>{const ids=batches[index].marketIds,available=ids.filter(id=>Number(id)>=missing),quotes=available.map(marketId=>({marketId,tokenId:'token-'+marketId,kind:'Player props',book:{ask:.5,bid:.49,at:new Date(NOW).toISOString()}}));return {id:'test-batch-'+index,createdAt:plan.createdAt,options,pilot:true,quotes,evidence:[],players:[],accounting:ids.map(marketId=>({marketId,state:Number(marketId)>=missing?'reviewable':'excluded',...(Number(marketId)<missing?{primaryReason:'missing_player_evidence',reasons:['missing_player_evidence']}:reviewableOtherReason&&Number(marketId)===missing?{reasons:['insufficient_executable_depth']}:{})})),coverage:{bookRequestsComplete:true,quotedMarkets:ids.length,freshOutcomes:ids.length*2,evidenceLinkedOutcomes:quotes.length,propsMissingEvidence:missing,byType:{'Player props':{selected:available.length}}}}},splitReviewBatches:packet=>packet.quotes.length?[packet]:[],reviewBatch:async()=>{paid.review++;assert.fail('No model review should be dispatched by capture or progress reads')},finalReview:async()=>{paid.final++;assert.fail('No final comparison should be dispatched by capture or progress reads')}};
 const request=(path='',method='GET',body)=>new Request(BASE+'/api/desk-scenario'+path,{method,headers:{Cookie:COOKIE,Origin:BASE,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
 const route=(path='',method='GET',body)=>scenarioPublicRoute(request(path,method,body),env,()=>assert.fail('No external calls needed'),NOW,services);
 const start=async()=>{const provision=request('/provision','POST',keys);provision.headers.set('authorization','Bearer test-provision-secret');assert.equal((await scenarioPublicRoute(provision,env,fetch,NOW,services)).status,200);assert.equal((await route('','POST',options)).status,202)};
 return {conn,route,start,paid,batches};
}

test('global missing-player count is retained once while every capture ledger is aggregated',async()=>{
 const f=fixture();try{await f.start();for(const batch of f.batches)assert.equal((await f.route('/capture','POST',{id:ID})).status,202);const response=await f.route('?id='+ID),run=await response.json();assert.equal(response.status,200);assert.equal(run.progress.capture.done,2);assert.equal(run.packet.coverage.quoteAttemptedMarkets,400);assert.equal(run.packet.coverage.propsMissingEvidence,192);assert.equal(run.packet.coverage.captureExclusions.missing_player_evidence,192);assert.equal(run.packet.coverage.reviewableMarkets,208);assert.deepEqual(f.paid,{review:0,final:0});}finally{f.conn.close()}
});

test('without an active unlimited window the first full capture consumes the funded-run quota before another run',async()=>{
 for(const unlimitedUntil of [undefined,new Date(NOW-1000).toISOString()]){const f=fixture({total:1,batchSize:1,missing:0,unlimitedUntil});try{await f.start();let row=f.conn.prepare('SELECT packet FROM desk_public_runs WHERE id=?').get(ID);assert.equal(JSON.parse(row.packet).coverage.evidenceLinkedOutcomes,undefined);const early=await(await f.route('/analyze','POST',{id:ID,anchor:'dot'})).json();assert.equal(early.phase,'capture');assert.deepEqual(f.paid,{review:0,final:0});assert.equal((await f.route('/capture','POST',{id:ID})).status,202);row=f.conn.prepare('SELECT packet FROM desk_public_runs WHERE id=?').get(ID);assert.equal(JSON.parse(row.packet).coverage.evidenceLinkedOutcomes,1);const progress=await f.route('?id='+ID);assert.equal(progress.status,200);assert.deepEqual(f.paid,{review:0,final:0});f.conn.prepare('UPDATE desk_public_runs SET active=0 WHERE id=?').run(ID);const next=await f.route('','POST',{...options,requestId:NEXT_ID});assert.equal(next.status,429);assert.equal((await next.json()).code,'pilot_capacity');assert.equal(f.conn.prepare('SELECT COUNT(*) AS n FROM desk_public_runs').get().n,1);assert.deepEqual(f.paid,{review:0,final:0});}finally{f.conn.close()}}
});


test('one unavailable outcome does not count a still-reviewable market as excluded',async()=>{
 const f=fixture({total:4,batchSize:2,missing:1,reviewableOtherReason:true});try{await f.start();for(const batch of f.batches)assert.equal((await f.route('/capture','POST',{id:ID})).status,202);const run=await(await f.route('?id='+ID)).json(),coverage=run.packet.coverage;assert.equal(coverage.quoteAttemptedMarkets,4);assert.equal(coverage.reviewableMarkets,3);assert.equal(coverage.captureExclusions.insufficient_executable_depth,undefined);assert.equal(Object.values(coverage.captureExclusions).reduce((sum,n)=>sum+n,0),coverage.eligibleMarkets-coverage.reviewableMarkets);assert.deepEqual(f.paid,{review:0,final:0});}finally{f.conn.close()}
});
