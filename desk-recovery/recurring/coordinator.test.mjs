import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {LEAN_BUDGET_SCHEMA,LEAN_ATTEMPT_SCHEMA,reserveDeskBudget,budgetDay} from '../../lib/sportsbook-paper/budget.mjs';
import {MODELS,PICKS_STORAGE_SQL,picksRequest,picksWindow,runPicksWave} from './coordinator.mjs';
import {picksTransport} from './providers.mjs';
import {releasePicksInbox} from './release.mjs';
import {recurringPicksRoute} from './route.mjs';

const start=Date.parse('2026-12-09T02:07:00Z'),target='2026-12-09';
const repair=start+2*3600000,tip=Date.parse('2026-12-09T16:00:00Z');
const source='https://www.ncaa.com/game/1';
function setup(){
 const sql=new DatabaseSync(':memory:');sql.exec(LEAN_BUDGET_SCHEMA+LEAN_ATTEMPT_SCHEMA+PICKS_STORAGE_SQL);
 sql.exec("CREATE TABLE desk_budget_cutover(day TEXT PRIMARY KEY,verified_ms INTEGER,expires_ms INTEGER,evidence_sha256 TEXT,historical_max_cents INTEGER,sources_isolated INTEGER)");
 const attest=(at,spend=0)=>sql.prepare('INSERT OR REPLACE INTO desk_budget_cutover VALUES (?,?,?,?,?,1)').run(budgetDay(at),at-1,at+300000,'a'.repeat(64),spend);
 attest(start);
 const db={
  prepare(s){return {bind(...args){return {execute:()=>sql.prepare(s).run(...args),first:async()=>sql.prepare(s).get(...args),all:async()=>({results:sql.prepare(s).all(...args)})}}}},
  async batch(ops){sql.exec('BEGIN');try{const x=ops.map(o=>o.execute());sql.exec('COMMIT');return x;}catch(e){sql.exec('ROLLBACK');throw e;}}
 };
 const canonical=[{id:'ncaam-1',startsAt:new Date(tip).toISOString(),awayCode:'VIS',homeCode:'HOME',league:'NCAAM',source}];
 let t=start,called=[];
 const clock=()=>t;
 const send=async ({anchor,body})=>{
  called.push(anchor);
  if(anchor==='dot')assert.equal(Object.hasOwn(JSON.parse(body),'prompt_cache_options'),false);
  return {state:'complete',model:MODELS[anchor],requestId:'req-1'+anchor,usage:{input_tokens:5},text:'[["ncaam-1","HOME",65,75,"Home has the stronger record."]]'}
 };
 const loadInputs=async function(){
  return {canonical,manifest:{datePT:target,observedAt:new Date(t-1000).toISOString(),expectedFixtures:1,fixtures:[{fixtureId:'ncaam-1',away:'VIS',home:'HOME',startsAt:canonical[0].startsAt,league:'NCAAM',facts:['Visitor 4-6; home 8-2.'],sources:[source]}]},publishedKeys:[]};
 };
 const authorizeReadiness=async ({budgetDay})=>({ready:true,day:budgetDay,budgetScope:'all-desk-metered',rates:Object.fromEntries(Object.entries(MODELS).map(([k,model])=>[k,{model,inputDollarsPerMillion:10,outputDollarsPerMillion:20,verifiedUntil:repair+3600000}]))});
 // This is fixture-only policy evidence, never included in a deployed module.
 const verifyBillableBound=({model,endpoint,bodySha256})=>({model,endpoint,bodySha256,policyId:'test-only',maxCents:10,verifiedUntil:repair+3600000});
 const args={db,enabled:true,clock,authorizeReadiness,verifyBillableBound,loadInputs,send};
 return {sql,db,called,canonical,args,time:v=>{t=v;attest(v);}};
}
test('today runs only toward tomorrow, in Pacific time across DST and year rollover',()=>{
 assert.deepEqual(picksWindow(start),{wave:'primary',today:'2026-12-08',target});
 assert.equal(picksWindow(repair).wave,'repair');
 assert.equal(picksWindow(Date.parse('2026-12-09T09:00:00Z')).wave,null);
 assert.deepEqual(picksWindow(Date.parse('2027-01-01T02:07:00Z')),{wave:'primary',today:'2026-12-31',target:'2027-01-01'});
 assert.deepEqual(picksWindow(Date.parse('2026-06-09T01:07:00Z')),{wave:'primary',today:'2026-06-08',target:'2026-06-09'});
});
test('competing jobs claim one wave and persist five real-or-stub receipt rows once',async()=>{
 const k=setup(), res=await Promise.all([runPicksWave(k.args),runPicksWave(k.args)]);
 assert.equal(res.find(x=>x.state==='staged_not_public').accepted,5);
 assert.equal(res.find(x=>x.state==='unavailable').reason,'wave_already_claimed');
 assert.equal(k.called.length,5);
 assert.equal(k.sql.prepare('SELECT count(*) n FROM desk_picks_inbox').get().n,5);
 k.time(repair);
 assert.equal((await runPicksWave(k.args)).state,'no_missing_eligible');
 assert.equal(k.called.length,5);
});
test('repair retries one known receipt gap, but never crash or transport ambiguity',async()=>{
 const k=setup();
 const first=await runPicksWave({...k.args,send:async row=>{
  if(row.anchor==='dot')return {state:'unaccepted',code:'http_400'};
  if(row.anchor==='neon')throw Error('timeout');
  return k.args.send(row);
 }});
 assert.deepEqual([first.calls,first.accepted,first.ambiguous],[5,3,1]);
 k.time(repair);
 const second=await runPicksWave(k.args);
 assert.deepEqual([second.calls,second.accepted],[1,1]);
 assert.equal(k.sql.prepare('SELECT count(*) n FROM desk_picks_inbox WHERE anchor=\'neon\'').get().n,0);
 assert.equal(k.sql.prepare('SELECT count(*) n FROM desk_model_budget_reservations').get().n,6);
});
test('rejects missing budget authority, schedule/pair mismatch and wave cost before inference',async()=>{
 const k=setup();
 assert.equal((await runPicksWave({...k.args,authorizeReadiness:()=>({ready:false})})).reason,'readiness_unavailable');
 assert.equal((await runPicksWave({...k.args,maxWaveCents:1})).reason,'wave_cost_limit');
 assert.equal((await runPicksWave({...k.args,loadInputs:async c=>{const r=await k.args.loadInputs(c);r.manifest.fixtures[0].away='WRONG';return r;}})).reason,'source_or_readiness_invalid');
 assert.equal(k.called.length,0);
 assert.equal(k.sql.prepare('SELECT count(*) n FROM desk_picks_waves').get().n,0);
});
test('shared budget is atomically enforced for each batch',async()=>{
 const k=setup();
 assert.equal(await reserveDeskBudget(k.db,{id:'simulator-test',kind:'lean-daily',now:start,maxCents:1000}),true);
 const first=await runPicksWave(k.args);
 assert.deepEqual([first.calls,first.blocked,first.accepted],[0,5,0]);
});
test('receipt requires exact served model, consistent score and pretip receipt',async()=>{
 const k=setup();
 const first=await runPicksWave({...k.args,send:async row=>{
  const r=await k.args.send(row);
  if(row.anchor==='neon')return {...r,model:'other'};
  if(row.anchor==='muse')return {...r,text:r.text.replace('HOME','VIS')};
  return r;
 }});
 assert.equal(first.accepted,3);
 const late=setup(), out=await runPicksWave({...late.args,send:async row=>{const r=await late.args.send(row);late.time(tip);return r;}});
 assert.equal(out.accepted,0);
});
test('publisher preserves old entries, suppresses receipt identifiers, and verifies exact public readback',async()=>{
 const k=setup();await runPicksWave(k.args);
 let posted=[];
 const base={db:k.db,target,canonical:k.canonical,clock:k.args.clock,publicKeys:[{id:'ncaam-1',anchor:'claude'}],
  publish:async a=>{assert.equal(a.mustBeBefore,tip);assert.equal(a.preserveExisting,true);assert.equal(a.requireCurrentBase,true);
   assert.ok(a.picks.every(p=>!Object.hasOwn(p,'requestId')));posted=a.picks;return {accepted:true};}};
 const r=await releasePicksInbox({...base,readPublished:async()=>posted});
 assert.deepEqual(r,{state:'published_and_verified',staged:4,verified:4});
 const mismatch=await releasePicksInbox({...base,readPublished:async()=>[]});
 assert.equal(mismatch.state,'published_readback_mismatch');
 k.time(tip);assert.equal((await releasePicksInbox({...base,readPublished:async()=>posted})).state,'nothing_to_publish');
});
test('the transport emits Tuesday exact Astra request and does no retry or secret/raw logging',async()=>{
 const k=setup(), row=(await k.args.loadInputs({target})).manifest.fixtures,body=JSON.stringify(picksRequest('dot',row));
 assert.deepEqual(Object.keys(JSON.parse(body)).sort(),['input','max_output_tokens','model','reasoning','store']);
 let calls=0;
 const send=picksTransport({keys:{OPENAI_API_KEY:'fake-key-long'},get:async(url,opts)=>{
  calls++;assert.equal(url,'https://api.openai.com/v1/responses');assert.equal(opts.redirect,'error');assert.equal(opts.body,body);
  return new Response('raw confidential error',{status:400,headers:{'x-request-id':'req-test'}});
 }});
 assert.deepEqual(await send({anchor:'dot',body,signal:AbortSignal.timeout(1000)}),{state:'unaccepted',requestId:'req-test',code:'http_400'});
 assert.equal(calls,1);
});
test('protected empty-body route blocks absent credentials and disabled or unwired execution',async()=>{
 const req=(auth='',options={})=>new Request('https://watchthedesk.com/api/desk-picks/runner/stage-tomorrow',{method:'POST',headers:{authorization:'Bearer '+auth},...options});
 const secret='fake-very-long-local-credential-only-tests';
 const env={DESK_PICKS_RUNNER_SECRET:secret},ctx={clock:()=>start};
 assert.equal((await recurringPicksRoute(req(),env,ctx)).status,403);
 assert.equal((await (await recurringPicksRoute(req(secret),env,ctx)).json()).state,'disabled');
 assert.equal((await recurringPicksRoute(req(secret,{body:'{}'}),{...env,DESK_PICKS_RECURRING_ENABLED:'1'},ctx)).status,400);
 assert.equal((await recurringPicksRoute(req(secret),{...env,DESK_PICKS_RECURRING_ENABLED:'1'},ctx)).status,503);
});

for(const failure of ['none','baseline','schedule','coverage','publish'])test('paid entrypoint preserves collection and release across '+failure,async()=>{
 const k=setup();
 const secret='test-runner-secret-shared-only-in-test';
 const req=new Request('https://watchthedesk.com/api/desk-picks/runner/stage-tomorrow',{method:'POST',headers:{authorization:'Bearer '+secret}});
 const env={DB:k.db,DESK_PICKS_RECURRING_ENABLED:'1',DESK_PICKS_RUNNER_SECRET:secret};
 let fresh=0,narrow=0,posted=[],providers=0,coverage=0;
 const deps={clock:k.args.clock,authorizeReadiness:k.args.authorizeReadiness,verifyBillableBound:k.args.verifyBillableBound,loadInputs:async c=>{fresh++;return k.args.loadInputs(c)},
  loadBaseline:async c=>{narrow++;assert.equal(c.target,target);
   if(failure==='baseline')throw Error('offline');
   const facts=await k.args.loadInputs(c);
   return failure==='schedule'?{...facts,canonical:facts.canonical.map(f=>({...f,startsAt:new Date(tip+60000).toISOString()}))}:facts;
  },
  loadProviderKeys:async()=>Object.fromEntries(['OPENAI','XAI','MUSE','ANTHROPIC','GEMINI'].map(x=>[x+'_API_KEY','test-no-network-key'])),
  get:async(url)=>{providers++;const domain=new URL(url).hostname;
   const name={'api.openai.com':'dot','api.x.ai':'grok','api.meta.ai':'muse','api.anthropic.com':'claude','generativelanguage.googleapis.com':'neon'}[domain];
   const text='[["ncaam-1","HOME",65,75,"Home has the stronger record."]]';
   if(name==='claude')return Response.json({model:MODELS[name],stop_reason:'end_turn',id:'claude-test',usage:{input_tokens:10},content:[{type:'text',text}]});
   if(name==='neon')return Response.json({modelVersion:MODELS[name],responseId:'neon-test',usageMetadata:{promptTokenCount:10},candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]});
   return Response.json({model:MODELS[name],status:'completed',id:name+'-test',usage:{input_tokens:10},output_text:text});
  },
  publish:async args=>{assert.equal(k.sql.prepare('SELECT count(*) n FROM desk_picks_inbox').get().n,5);posted=args.picks;if(failure==='publish')throw Error('unknown after write');return {accepted:true};},
  readPublished:async()=>posted,checkPublic:async options=>{coverage++;assert.equal(options.postRollover,true);if(failure==='coverage')throw Error('offline');return {status:[{day:target,gate:'complete'}]};}
 };
 const res=await recurringPicksRoute(req,env,deps),body=await res.json();
 assert.equal(res.status,200);
 assert.equal(body.run.accepted,5);
 assert.deepEqual([fresh,narrow,providers],[1,1,5]);
 if(failure==='baseline'||failure==='schedule'){
  assert.equal(body.release.state,'release_pending');
  assert.equal(body.release.reason,failure==='baseline'?'public_baseline_unavailable':'schedule_changed');
  assert.equal(posted.length,0);assert.equal(coverage,0);
 }else if(failure==='publish'){
  assert.equal(body.release.state,'publication_unverified');
  assert.equal(posted.length,5);assert.equal(coverage,0);
 }else{
  assert.equal(body.release.verified,5);assert.equal(coverage,1);
  if(failure==='coverage')assert.equal(body.coverage.state,'coverage_unavailable');
  else assert.equal(body.coverage.gate,'complete');
 }
});

test('real public baseline parser resolves official source aliases and preserves existing receipt identities',async()=>{
 const {parseLivePicksBaseline}=await import('./live-baseline.mjs');
 const f={id:'ncaam-1',source:'official-1',startsAt:new Date(tip).toISOString(),away:'Visitor School',home:'Home School',awayCode:'VIS',homeCode:'HOME',league:'NCAAM'};
 const pages='const publishedSources = Object.freeze({"official-1":["Official NCAA game","'+source+'"]});\nconst publishedFixtures = Object.freeze([\n'+JSON.stringify(f)+',\n]);';
 const m={days:[{day:target,games:[{id:f.id,away:f.away,home:f.home,picks:[{anchor:'dot',forecast:{team:f.home,awayScore:55,homeScore:60,receivedAt:new Date(start).toISOString()}}]}]}]};
 const r=parseLivePicksBaseline(pages,m,{target,now:start});
 assert.equal(r.canonical[0].source,source);
 assert.deepEqual(r.publishedKeys,[{id:f.id,anchor:'dot'}]);
 assert.equal(r.published[0].winner,'HOME');
 m.days[0].games[0].home='Other';
 assert.throws(()=>parseLivePicksBaseline(pages,m,{target,now:start}),/fixture_name/);
});

test('static release inserts validated missing seats without rewriting other source',async()=>{
 const {readFileSync}=await import('node:fs');
 const {stageDeskSourcePicks}=await import('./source-release.mjs');
 const source=readFileSync(new URL('../../public/desk.js',import.meta.url),'utf8');
 const markerId='nfl-2026-15-min-ne',startsAt='2026-12-11T01:15:00Z',now=Date.parse('2026-12-10T02:15:00Z');
 const canonical=[{id:markerId,awayCode:'MIN',homeCode:'NE',startsAt}];
 const make=anchor=>({id:markerId,anchor,startsAt,away:'MIN',home:'NE',winner:'NE',awayScore:21,homeScore:24,model:MODELS[anchor],reason:'The home profile is stronger. $& is literal text.',receivedAt:new Date(now-100).toISOString()});
 const result=stageDeskSourcePicks({source,picks:[make('dot'),make('neon')],canonical,now});
 assert.match(result,/openai":\{"model":"gpt-6\.2-astra"/);
 assert.match(result,/gemini-4-neon[^\n}]+The home profile is stronger. \$& is literal text./);
 const restored=result.replace(/^  "nfl-2026-15-min-ne":[^\n]*\n/m,'').replace(/^const neonBenchmarks = Object\.freeze\(.*$/m,()=> /(^const neonBenchmarks = Object\.freeze\(.*$)/m.exec(source)[0]);
 assert.equal(restored,source);
 assert.throws(()=>stageDeskSourcePicks({source:result,picks:[make('dot')],canonical,now}),/existing_published_anchor/);
 assert.throws(()=>stageDeskSourcePicks({source,picks:[make('dot')],canonical,now:Date.parse(startsAt)}),/invalid_source_release_pick/);
 const patched=stageDeskSourcePicks({source:result,picks:[make('grok')],canonical,now});
 assert.match(patched,/nfl-2026-15-min-ne.*openai.*"grok":\{"model":"grok-4\.7"/);
});


test('release-only recovery publishes verified staged seats even with no budget, credentials or inference window',async()=>{
 const k=setup();await runPicksWave(k.args);
 k.time(Date.parse('2026-12-09T09:00:00Z'));
 k.sql.exec('DELETE FROM desk_budget_cutover');
 const secret='test-runner-secret-only-for-release-test';
 const env={DB:k.db,DESK_PICKS_RELEASE_ENABLED:'1',DESK_PICKS_RUNNER_SECRET:secret};
 let published=[];
 const deps={clock:k.args.clock,loadBaseline:async({target:date})=>{
  assert.equal(date,target);return {canonical:k.canonical,publishedKeys:[]};
 },publish:async({picks})=>{published=picks;return {accepted:true};},readPublished:async()=>published,
   get:async()=>assert.fail('No outbound provider calls')};
 const path='https://watchthedesk.com/api/desk-picks/runner/release-today';
 const request=auth=>new Request(path,{method:'POST',headers:{authorization:'Bearer '+auth}});
 assert.equal((await recurringPicksRoute(request('wrong'),env,deps)).status,403);
 const result=await (await recurringPicksRoute(request(secret),env,deps)).json();
 assert.equal(result.modelCalls,0);
 assert.deepEqual(result.release,{state:'published_and_verified',staged:5,verified:5});
 assert.equal(k.called.length,5);
});


test('fresh rates and a visible-only Grok cap cannot claim a wave or dispatch any model',async()=>{
 const k=setup();
 const report=await runPicksWave({...k.args,verifyBillableBound:request=>{
  if(request.anchor!=='grok')return k.args.verifyBillableBound(request);
  assert.equal(request.endpoint,'https://api.x.ai/v1/responses');
  assert.equal(JSON.parse(request.body).max_output_tokens,1800);
  return {model:request.model,endpoint:request.endpoint,bodySha256:request.bodySha256,
   inputDollarsPerMillion:2,outputDollarsPerMillion:6,visibleOutputOnly:true,verifiedUntil:repair+3600000};
 }});
 assert.equal(report.reason,'billable_bound_unverified');
 assert.deepEqual(k.called,[]);
 assert.equal(k.sql.prepare('SELECT COUNT(*) AS n FROM desk_picks_waves').get().n,0);
 assert.equal(k.sql.prepare('SELECT COUNT(*) AS n FROM desk_model_budget_reservations').get().n,0);
});

for(const mismatch of ['model','endpoint','bodySha256','verifiedUntil','maxCents'])test('reject bound with invalid '+mismatch,async()=>{
 const k=setup();
 const bad={model:'different-model',endpoint:'https://another-endpoint.example',bodySha256:'b'.repeat(64),verifiedUntil:start,maxCents:0};
 const result=await runPicksWave({...k.args,verifyBillableBound:request=>({...k.args.verifyBillableBound(request),[mismatch]:bad[mismatch]})});
 assert.equal(result.reason,'billable_bound_unverified');
 assert.deepEqual(k.called,[]);
});

test('revoked bound after reservation blocks provider I/O',async()=>{
 const k=setup();
 const result=await runPicksWave({...k.args,verifyBillableBound:request=>{
  if(request.anchor==='grok'&&k.sql.prepare('SELECT COUNT(*) AS n FROM desk_picks_waves').get().n)return null;
  return k.args.verifyBillableBound(request);
 }});
 assert.equal(result.accepted,4);
 assert.equal(k.called.includes('grok'),false);
});

test('runner rechecks bound after loading provider keys and before actual fetch',async()=>{
 const k=setup(), secret='test-secret-not-used-in-production';
 const req=new Request('https://watchthedesk.com/api/desk-picks/runner/stage-tomorrow',{method:'POST',headers:{authorization:'Bearer '+secret}});
 const env={DB:k.db,DESK_PICKS_RECURRING_ENABLED:'1',DESK_PICKS_RUNNER_SECRET:secret};
 let loaded=false, fetched=0;
 const res=await recurringPicksRoute(req,env,{
  ...k.args, verifyBillableBound:req=>loaded?null:k.args.verifyBillableBound(req),
  loadProviderKeys:async()=>{loaded=true;return {OPENAI_API_KEY:'test-not-real-key'};},
  get:async()=>{fetched++;throw Error('unexpected provider request');},
  loadBaseline:async()=>({canonical:k.canonical,publishedKeys:[]}),
  publish:async()=>{throw Error('nothing to publish');},readPublished:async()=>[],checkPublic:async()=>({status:[]}),
 });
 assert.equal((await res.json()).run.accepted,0);
 assert.equal(loaded,true);
 assert.equal(fetched,0);
});
