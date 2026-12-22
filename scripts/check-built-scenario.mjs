// Run AFTER the production build:
//   node scripts/check-built-scenario.mjs [path/to/dist/server/index.js]
// This deliberately calls the emitted entry handler, not a source route import.
// A missing bundled global collector must fail the check even if source tests pass.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {deflateRawSync} from 'node:zlib';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const DEFAULT_ENTRY=new URL('../dist/server/index.js',import.meta.url);
const IDS=['dot','grok','muse','claude','neon'];
const KINDS=['Teams','Spreads','Totals','Player props','Other sports'];
const ID='9eaeb92b-37da-4a44-996e-392c1cbff578';
const PLAN='13750e5d-9f48-425f-80dc-03f7be1de87a';
const SECRET='built-regression-runner-only-'.repeat(3);
const sha=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const digest=values=>sha([...values].sort());
function packed(value,extra={}){
 return JSON.stringify({encoding:'deflate-base64-v1',payload:deflateRawSync(Buffer.from(JSON.stringify(value))).toString('base64'),...(value.status?{progress:value}:{}),...extra});
}

// One complete paged capture, its immutable proof, and five recorded outcomes.
// No native model/price endpoint is used to manufacture this regression fixture.
function fixture(now){
 const conn=new DatabaseSync(':memory:');
 conn.exec('CREATE TABLE desk_public_runs(id TEXT PRIMARY KEY,owner TEXT,created INTEGER,active INTEGER,options TEXT,packet TEXT,share_id TEXT);CREATE TABLE desk_public_ballots(run_id TEXT,anchor TEXT,state TEXT,started INTEGER,result TEXT,receipt TEXT,PRIMARY KEY(run_id,anchor))');
 const stamp=new Date(now).toISOString(),options={stake:250,hours:null,league:'all',kind:'All markets',universe:'all-open-sports-v1',operatorQA:true,noDelivery:true,operatorRequestedAt:stamp};
 const pageKey='manifest:page:'+PLAN+':0',ledgerKey=pageKey.replace('manifest:page:','manifest:ledger:');
 const accounting=[{marketId:'fixture-market',kind:'Teams',state:'reviewable',outcomes:[{tokenId:'fixture-home',state:'reviewable'},{tokenId:'fixture-away',state:'reviewable'}]}];
 const page={index:0,pageKey,pageHash:sha({fixture:'source-page'}),marketCount:1,outcomeCount:2,marketIdDigest:digest(['fixture-market']),outcomeIdDigest:digest(['fixture-home','fixture-away'])};
 const byType=Object.fromEntries(KINDS.map(kind=>[kind,{eligible:kind==='Teams'?1:0,eligibleOutcomes:kind==='Teams'?2:0,ruleAssessed:0,ruleAssessedOutcomes:0,reviewable:kind==='Teams'?1:0,reviewableOutcomes:kind==='Teams'?2:0,mixed:0}]));
 const proof={version:'daily-capture-pages-v1',pageKey,pageHash:page.pageHash,marketCount:1,outcomeCount:2,marketIdDigest:page.marketIdDigest,outcomeIdDigest:page.outcomeIdDigest,accountingHash:sha(accounting),byType,exclusions:{}};
 const coverage={universe:options.universe,modelReviewMode:'global-ballot-v1',qualityProfile:'interactive-balanced-v1',promptVersion:'global-ballot-v2',discoveryComplete:true,eligibleMarkets:1,eligibleOutcomes:2,marketsScreened:1,agentModels:Object.fromEntries(IDS.map(id=>[id,'fixture-'+id+'-model']))};
 const manifest={id:PLAN,createdAt:stamp,options,venue:'Polymarket fixture',pipeline:'full-universe-v1',marketPages:true,markets:[],batches:[page],pageSetDigest:sha([page]),marketCount:1,outcomeCount:2,marketIdDigest:page.marketIdDigest,outcomeIdDigest:page.outcomeIdDigest,kindCounts:Object.fromEntries(KINDS.map(k=>[k,k==='Teams'?1:0])),kindOutcomeCounts:Object.fromEntries(KINDS.map(k=>[k,k==='Teams'?2:0])),coverage};
 conn.prepare('INSERT INTO desk_public_runs(id,owner,created,active,options,packet) VALUES(?,?,?,0,?,?)').run(ID,'operator:'+ID,now,JSON.stringify(options),packed(manifest,{pipeline:manifest.pipeline,summary:{...manifest,batchCount:1},coverage}));
 const save=(key,value,extra)=>conn.prepare("INSERT INTO desk_public_ballots(run_id,anchor,state,started,result) VALUES(?,?,'done',?,?)").run(ID,key,now,packed(value,extra));
 save(ledgerKey,{dailyCaptureLedger:1,proof,accounting},{dailyLedgerProof:proof});
 save('capture:0',{status:'complete',coverage:{bookRequestsComplete:true,reviewableOutcomes:2,quotedMarkets:1,freshOutcomes:2,evidenceLinkedOutcomes:2},accountingProof:{...proof,ledgerKey},reviewMarkets:1,matchedPlayerIds:[],parts:1,completedAt:stamp});
 const canonicalMapHash=sha({fixture:'canonical-map'}),inputHash=sha({fixture:'all-option-input'});
 const part={index:0,key:'global-packet:fixture',providedMarkets:1,providedOutcomes:2,marketOrdinals:[0],optionOrdinals:[0,1],canonicalMapHash,inputHash,byType:{Teams:{modelSupplied:1,modelSuppliedOutcomes:2}}};
 save('global-plan',{status:'complete',providedMarkets:1,providedOutcomes:2,byAnchor:Object.fromEntries(IDS.map(id=>[id,{parts:[part]}])),marketTypeIndices:[0],optionTypeIndices:[0,0],completedAt:stamp});
 for(const id of IDS){
  const receipt={requestedModel:coverage.agentModels[id],servedModel:coverage.agentModels[id],responseId:'fixture-response-'+id,sentAt:stamp,receivedAt:stamp,usage:{input_tokens:5,output_tokens:5,total_tokens:10},stream:{complete:true}};
  const ballot={decision:'pass',reason:'Recorded fixture evidence does not justify an independent edge after fees.',risk:'Fixture uncertainty.',bestPick:{tokenId:'fixture-home',probability:null,reason:'The candidate remains unfunded.',quote:{tokenId:'fixture-home',marketId:'fixture-market',question:'Will Fixture Home win?',outcome:'Fixture Home',fundable:true,book:{ask:.4,observedAt:stamp}}},plays:[],cash:250,staked:0,expectedProfit:0,roi:0};
  save('global-review:'+id+':0',{id,status:'complete',selectionConfirmed:true,receipt,providedCoverage:{providedMarkets:1,providedOutcomes:2,canonicalMapHash,inputHash},completedAt:stamp});
  save(id,{id,status:'complete',globalReview:true,selectionConfirmed:true,receipt,ballot,providedCoverage:{complete:true,allInputProvided:true,providedMarkets:1,providedOutcomes:2},completedAt:stamp});
 }
 const queries=[],DB={prepare(sql){
  assert.match(sql,/^SELECT\b/i,'The compiled status route must not mutate the fixture');queries.push(sql);const statement=conn.prepare(sql);
  const bound=(...args)=>({bind:(...values)=>bound(...values),first:async()=>statement.get(...args)||null,all:async()=>({success:true,results:statement.all(...args)})});return bound();
 }};
 const env={DB,DESK_SCENARIO_TOKEN_KEY:'2a'.repeat(32),DESK_SCENARIO_RUNNER_SECRET:SECRET,DESK_SCENARIO_PUBLIC_ENABLED:'0',DESK_SCENARIO_DAILY_ENABLED:'0',DESK_SCENARIO_COMPUTE_MODE:'remote'};
 return {conn,queries,env,ledgerKey};
}

export async function checkBuiltScenario({entry=DEFAULT_ENTRY}={}){
 const target=entry instanceof URL?entry:pathToFileURL(resolve(entry)),originalFetch=globalThis.fetch;let networkCalls=0,f;
 globalThis.fetch=async()=>{networkCalls++;throw Error('Built status regression attempted network access');};
 try{
  const {default:handler}=await import(target.href);assert.equal(typeof handler?.fetch,'function','Build the production worker before running this regression');
  f=fixture(Date.now()-60000);const request=authorized=>new Request('https://watchthedesk.com/api/desk-scenario/operator?id='+ID,{headers:authorized?{Authorization:'Bearer '+SECRET}:{}}),context={props:{},waitUntil(){assert.fail('Status collection must not enqueue background work');}};
  const unauth=await handler.fetch(request(false),f.env,context);assert.equal(unauth.status,403);assert.equal((await unauth.json()).diagnostic,undefined);assert.equal(f.queries.length,0,'Authentication must precede all fixture reads');
  const response=await handler.fetch(request(true),f.env,context),run=await response.json();assert.equal(response.status,200,'The built global collector failed (the previous dynamic-import bundle defect returned 503)');
  assert.equal(run.id,ID);assert.equal(run.status,'completed');assert.equal(run.strictReady,true,'The compiled handler must retain strict five-Anchor/accounting checks');assert.equal(run.packet.coverage.accountingComplete,true);assert.equal(run.packet.coverage.accountedOutcomes,2);assert.equal(run.packet.coverage.modelSuppliedMarkets,1);assert.equal(run.packet.coverage.modelSuppliedOutcomes,2);assert.deepEqual(run.progress.capture,{total:1,done:1,failed:0});assert.equal(run.results.length,5);assert.ok(IDS.every(id=>run.results.some(r=>r.id===id&&r.status==='complete'&&r.receipt.responseId==='fixture-response-'+id)));
  f.conn.prepare('DELETE FROM desk_public_ballots WHERE anchor=?').run(f.ledgerKey);
  const incomplete=await handler.fetch(request(true),f.env,context);assert.equal(incomplete.status,200);const rejected=await incomplete.json();assert.equal(rejected.strictReady,false,'Missing immutable accounting proof must still block publication');assert.equal(rejected.packet.coverage.accountingComplete,false);assert.equal(rejected.progress.capture.failed,1);assert.equal(rejected.results.length,5,'Recorded provider results remain intact');assert.equal(networkCalls,0,'The check must never call a provider, price feed, email or payment API');
  return {checks:3,recordedAnchors:run.results.length,networkCalls,queries:f.queries.length};
 }finally{globalThis.fetch=originalFetch;f?.conn.close();}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const result=await checkBuiltScenario({...(process.argv[2]?{entry:process.argv[2]}:{})});
 console.log('Built simulator handler regression passed: '+result.checks+' checks, '+result.recordedAnchors+' recorded Anchors, '+result.networkCalls+' network calls.');
}
