import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readdirSync,readFileSync} from 'node:fs';
import {scenarioPublicRoute} from '../worker/scenario-public.mjs';
import {reportCapability,drainReportOutbox,reportMessage} from '../worker/scenario-notifications.mjs';
import {runBackground,runnerConfig} from '../scripts/desk-scenario-background.mjs';
import {validateBallot} from '../lib/desk-scenario.mjs';
const NOW=Date.now(),BASE='https://watchthedesk.com',ID='7f3326b3-9c2d-45f7-8890-5c717c9f0117',COOKIE='desk_scenario_browser='+'b'.repeat(64),SECRET='runner-dedicated-test-secret-'.repeat(2),KEY='2a'.repeat(32);
function database(){const conn=new DatabaseSync(':memory:');for(const file of readdirSync(new URL('../drizzle/',import.meta.url)).filter(f=>f.endsWith('.sql')).sort())conn.exec(readFileSync(new URL('../drizzle/'+file,import.meta.url),'utf8').replaceAll('--> statement-breakpoint',''));return {conn,prepare(sql){const stmt=conn.prepare(sql);return {bind(...args){return {run:async()=>stmt.run(...args),first:async()=>stmt.get(...args)||null,all:async()=>({results:stmt.all(...args)})}}}}};}
function fixture({fail=false,emailEnabled=true}={}){
 const DB=database(),env={DB,DESK_SCENARIO_INTERNAL_TEST_CUSTOM:'1',DESK_SCENARIO_TOKEN_KEY:KEY,DESK_SCENARIO_PUBLIC_ENABLED:'1',DESK_SCENARIO_RUNNER_SECRET:SECRET,DESK_SCENARIO_PROVISION_TOKEN:'test-provision',DESK_SCENARIO_PROVISION_EXPIRES:String(NOW+10000),DESK_REPORT_EMAIL_ENABLED:String(emailEnabled),DESK_RESEND_API_KEY:'test-never-sent-secret',DESK_REPORT_EMAIL_FROM:'The Desk <reports@updates.watchthedesk.com>'};
 const options={requestId:ID,stake:100,hours:72,kind:'All markets',league:'all'},market={marketId:'m1',kind:'Teams',league:'nba',tokenIds:['token1']},calls={capture:0,review:0,final:0,emails:[]};
 const quote={tokenId:'token1',marketId:'m1',kind:'Teams',league:'nba',event:'Away vs Home',question:'Away vs Home',outcome:'Away',url:'https://polymarket.com/event/test',book:{ask:.4,asks:[{price:'.4',size:'1000'}],minSize:5},fee:{rate:0,exponent:1}};
 const services={planCapture:async()=>({id:'test-plan',createdAt:new Date(NOW).toISOString(),options,markets:[market],batches:[{index:0,marketIds:['m1']}],coverage:{discoveryComplete:true,marketsScreened:1,eligibleMarkets:1},players:[],evidence:[]}),captureBatch:async()=>{calls.capture++;return {createdAt:new Date(NOW).toISOString(),options,quotes:[quote],accounting:[{...market,state:'reviewable',outcomes:[{tokenId:'token1',state:'reviewable'}]}],coverage:{bookRequestsComplete:true},players:[],evidence:[]}},splitReviewBatches:p=>[p],reviewBatch:async id=>{calls.review++;return {id,status:fail?'error':'complete',coverage:{complete:!fail,reviewedMarkets:fail?0:1,reviewedOutcomes:fail?0:1},evaluations:fail?[]:[{marketId:'m1',tokenId:'token1',probability:.5,reasonCode:'estimate'}]}},finalReview:async id=>{calls.final++;return {id,status:'complete',ballot:{decision:'pass',plays:[],cash:100,staked:0,reason:'No sufficient edge after fees.',bestPick:{quote,probability:.5,reason:'Best available candidate.'}}}}};
 const request=(path='',method='GET',body,cookie=COOKIE)=>new Request(BASE+'/api/desk-scenario'+path,{method,headers:{Origin:BASE,'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const get=async(url,init)=>{assert.equal(url,'https://api.resend.com/emails');assert.equal(init.redirect,'manual');calls.emails.push({payload:JSON.parse(init.body),key:init.headers['Idempotency-Key']});return Response.json({id:'test-provider-id'});};
 const route=(path='',method='GET',body,now=NOW,cookie=COOKIE)=>scenarioPublicRoute(request(path,method,body,cookie),env,get,now,services);
 const runner=async(action='tick',now=NOW,secret=SECRET)=>{const req=request('/runner','POST',{action},null);req.headers.set('Authorization','Bearer '+secret);return scenarioPublicRoute(req,env,get,now,services);};
 const start=async()=>{const req=request('/provision','POST',Object.fromEntries(['OPENAI_API_KEY','XAI_API_KEY','MUSE_API_KEY','ANTHROPIC_API_KEY','GEMINI_API_KEY'].map(k=>[k,'fake-provider-'+k])));req.headers.set('Authorization','Bearer test-provision');assert.equal((await scenarioPublicRoute(req,env,get,NOW,services)).status,200);assert.equal((await route('','POST',options)).status,202);};
 const finish=async()=>{for(let i=0;i<20;i++){const response=await runner();assert.equal(response.status,200);if((await response.json()).status==='completed')return;}assert.fail('Background fixture did not finish within its bounded steps');};
 return {DB,env,calls,route,runner,start,services,finish};
}
test('email readiness requires a configured sender and a healthy independent driver; disabled requests are never collected',async()=>{
 const f=fixture();await f.start();assert.equal((await reportCapability(f.env,NOW)).reason,'background_unavailable');
 assert.equal((await f.route('/notify','POST',{id:ID,email:'reader@example.com',consent:true})).status,503);assert.equal(f.DB.conn.prepare('SELECT COUNT(*) n FROM desk_report_requests').get().n,0);
 assert.equal((await f.runner('heartbeat')).status,200);assert.equal((await reportCapability(f.env,NOW)).ready,true);assert.equal((await reportCapability(f.env,NOW+300001)).ready,false);
 assert.equal((await reportCapability({...f.env,DESK_RESEND_API_KEY:''},NOW)).reason,'email_not_configured');assert.equal(f.calls.emails.length,0);f.DB.conn.close();
});
test('background-only steps finish all five independent analyses and email exactly one encrypted, private report',async()=>{
 const f=fixture();await f.start();assert.equal((await f.runner('heartbeat',NOW,'wrong')).status,403);assert.equal(f.calls.capture,0);await f.runner('heartbeat');
 const requested=await f.route('/notify','POST',{id:ID,email:'reader@example.com',consent:true});assert.equal(requested.status,202);
 assert.equal((await f.route('/notify','POST',{id:ID,email:'reader@example.com',consent:true})).status,200);
 const stored=f.DB.conn.prepare('SELECT * FROM desk_report_requests').get();assert.ok(!JSON.stringify(stored).includes('reader@example.com'));
 await f.finish();await f.runner();
 assert.equal(f.calls.capture,1);assert.equal(f.calls.review,5);assert.equal(f.calls.final,5);assert.equal(f.calls.emails.length,1);assert.equal(f.DB.conn.prepare('SELECT active FROM desk_public_runs').get().active,0);
 const email=f.calls.emails[0].payload;assert.match(email.text,/Dot[\s\S]*Grok[\s\S]*Muse[\s\S]*Claude[\s\S]*Neon/);assert.match(email.text,/not applicable \(no bet\)/);assert.doesNotMatch(email.text,/Expected bet ROI: 0\.0%/);assert.match(email.text,/No real bets were placed/);
 const token=email.text.match(/\?report=([a-f0-9]{64})/)[1];assert.ok(!stored.recipient.includes(token));assert.notEqual(stored.access_hash,token);
 const report=await f.route('/report?token='+token,'GET',undefined,NOW,null);assert.equal(report.status,200);const data=await report.json();assert.equal(data.readOnly,true);assert.equal(data.results.length,5);assert.ok(!JSON.stringify(data).includes('reader@example.com'));assert.equal(data.shareId,undefined);
 assert.equal((await f.route('/notify?id='+ID,'GET',undefined,NOW,'desk_scenario_browser='+'c'.repeat(64))).status,404);
 assert.equal((await f.route('/report?token='+token,'GET',undefined,NOW+7*86400000,null)).status,404);assert.equal((await f.route('/report?token='+'a'.repeat(64),'GET',undefined,NOW,null)).status,404);
 assert.equal((await(await f.route('/notify?id='+ID)).json()).status,'sent');f.DB.conn.close();
});
test('incomplete model results are emailed as incomplete and background polling never repeats failed paid work',async()=>{
 const f=fixture({fail:true});await f.start();await f.runner('heartbeat');await f.route('/notify','POST',{id:ID,email:'reader@example.com',consent:true});await f.finish();await f.runner();
 assert.equal(f.calls.review,5);assert.equal(f.calls.final,0);assert.equal(f.calls.emails.length,1);assert.match(f.calls.emails[0].payload.subject,/incomplete/);assert.match(f.calls.emails[0].payload.text,/INCOMPLETE/);f.DB.conn.close();
});
test('cross-site and missing consent requests cannot create email audience rows',async()=>{
 const f=fixture();await f.start();await f.runner('heartbeat');for(const body of [{id:ID,email:'reader@example.com',consent:false},{id:ID,email:'bad\n@example.com',consent:true},{id:ID,email:'reader@example.com',consent:true,newsletter:true}])assert.equal((await f.route('/notify','POST',body)).status,400);
 const req=new Request(BASE+'/api/desk-scenario/notify',{method:'POST',headers:{Origin:'https://evil.test','Content-Type':'application/json',Cookie:COOKIE},body:JSON.stringify({id:ID,email:'reader@example.com',consent:true})});assert.equal((await scenarioPublicRoute(req,f.env)).status,403);assert.equal(f.DB.conn.prepare('SELECT COUNT(*) n FROM desk_report_requests').get().n,0);f.DB.conn.close();
});
test('report HTML escapes model text and uses actual spent stake for expected bet ROI',()=>{
 const run={createdAt:new Date(NOW).toISOString(),options:{stake:100,hours:72},results:Object.keys({dot:1,grok:1,muse:1,claude:1,neon:1}).map(id=>({id,status:'complete',ballot:{decision:'allocate',cash:90,reason:'<script>no</script>',plays:[{stake:10,fill:{spent:9.5},expectedProfit:1.9}]}}))};
 const mail=reportMessage({DESK_REPORT_EMAIL_FROM:'x@example.com'},run,'reader@example.com','a'.repeat(64));assert.match(mail.text,/Expected bet ROI: \+20\.0%/);assert.doesNotMatch(mail.html,/<script>/);assert.match(mail.html,/&lt;script&gt;/);
});
test('a real accepted allocation ballot renders its fee-adjusted expected ROI, pick, and BET decision',()=>{
 const quote={tokenId:'t',marketId:'m',kind:'Teams',question:'Home vs Away',outcome:'Home',url:'https://polymarket.com/event/test',book:{asks:[{price:'.4',size:'1000'}],minSize:5},fee:{rate:.05,exponent:1}};
 const ballot=validateBallot({decision:'allocate',reason:'The estimate clears break-even.',risk:'Model uncertainty.',plays:[{tokenId:'t',stake:10,probability:.6,reason:'Supported candidate.',risk:'May lose.',sources:[quote.url]}]},{options:{stake:100},quotes:[quote],evidence:[],players:[]});
 const expected=(100*ballot.plays[0].expectedProfit/ballot.plays[0].fill.spent).toFixed(1),mail=reportMessage({DESK_REPORT_EMAIL_FROM:'x@example.com'},{createdAt:new Date(NOW).toISOString(),options:{stake:100,hours:72},results:[{id:'dot',status:'complete',ballot}]},'reader@example.com','a'.repeat(64));
 assert.match(mail.text,/BET · paper stake \$10\.00 · cash held \$90\.00/);assert.ok(mail.text.includes('Expected bet ROI: +'+expected+'%'));assert.match(mail.text,/Best available pick: Home vs Away · Home/);
});
test('an opt-in inserted after durable completion is reconciled and delivered without another browser visit',async()=>{
 const f=fixture();await f.start();await f.runner('heartbeat');await f.route('/notify','POST',{id:ID,email:'reader@example.com',consent:true});
 await f.finish();assert.equal(f.calls.emails.length,1);
 // Represents the ordering: completion hook ran before an opt-in's waiting INSERT.
 f.DB.conn.prepare("UPDATE desk_report_requests SET state='waiting',ready_at=NULL,attempts=0,provider_id=NULL").run();
 await f.runner();assert.equal(f.DB.conn.prepare('SELECT state FROM desk_report_requests').get().state,'sent');assert.equal(f.calls.emails[0].key,f.calls.emails[1].key);assert.equal(f.calls.review,5);f.DB.conn.close();
});
test('uncertain provider attempts retain one idempotency key; a delivery lease prevents overlapping submissions',async()=>{
 const f=fixture();await f.start();await f.runner('heartbeat');await f.route('/notify','POST',{id:ID,email:'reader@example.com',consent:true});await f.finish();
 const run=await(await f.route('?id='+ID)).json();f.DB.conn.prepare("UPDATE desk_report_requests SET state='retry',next_at=?,attempts=1").run(NOW);
 const keys=[];await drainReportOutbox(f.env,async()=>run,async(url,init)=>{keys.push(init.headers['Idempotency-Key']);throw Error('connection_lost_after_acceptance');},NOW);assert.equal(f.DB.conn.prepare('SELECT state FROM desk_report_requests').get().state,'retry');
 let release,entered;const started=new Promise(resolve=>entered=resolve),provider=async(url,init)=>{keys.push(init.headers['Idempotency-Key']);entered();await new Promise(resolve=>release=resolve);return Response.json({id:'same-provider-id'});};
 const first=drainReportOutbox(f.env,async()=>run,provider,NOW+60000);await started;const overlapping=await drainReportOutbox(f.env,async()=>run,provider,NOW+60000);assert.equal(overlapping.accepted,0);release();await first;assert.deepEqual(keys,[f.calls.emails[0].key,f.calls.emails[0].key]);assert.equal(f.DB.conn.prepare('SELECT state FROM desk_report_requests').get().state,'sent');f.DB.conn.close();
});
test('the standalone runner keeps secrets in headers and makes only bounded steps, with no redirect following',async()=>{
 assert.throws(()=>runnerConfig({DESK_SCENARIO_BASE_URL:'http://example.test',DESK_SCENARIO_RUNNER_SECRET:SECRET}));assert.throws(()=>runnerConfig({DESK_SCENARIO_RUNNER_SECRET:'short'}));
 let steps=0;const waits=[];await runBackground({env:{DESK_SCENARIO_RUNNER_SECRET:SECRET},maxSteps:2,get:async(url,init)=>{assert.equal(url,BASE+'/api/desk-scenario/runner');assert.equal(init.redirect,'manual');assert.equal(init.headers.Authorization,'Bearer '+SECRET);assert.deepEqual(JSON.parse(init.body),{action:'tick'});steps++;return Response.json({ok:true,work:true})},sleep:async ms=>waits.push(ms)});assert.equal(steps,2);assert.deepEqual(waits,[3000]);
});
test('a long provider step advances completion, queue and heartbeat clocks instead of reusing tick-start time',async()=>{
 const f=fixture();await f.start();await f.runner('heartbeat');await f.route('/notify','POST',{id:ID,email:'reader@example.com',consent:true});for(let i=0;i<10;i++)await f.runner();assert.equal(f.calls.review,5);assert.equal(f.calls.final,4);
 const realNow=Date.now,baseFinal=f.services.finalReview;let wallTime=NOW,advanced=false;
 Date.now=()=>wallTime;f.services.finalReview=async(...args)=>{if(!advanced){wallTime+=370000;advanced=true;}return baseFinal(...args);};
 try{
  const result=await f.runner();assert.equal(result.status,200);assert.equal((await result.json()).status,'completed');
  const report=f.DB.conn.prepare('SELECT state,ready_at,next_at FROM desk_report_requests').get(),heartbeat=f.DB.conn.prepare('SELECT seen_at FROM desk_scenario_runner').get();
  assert.equal(report.state,'sent');assert.equal(report.ready_at,NOW+370000);assert.ok(report.next_at>NOW+370000);assert.equal(heartbeat.seen_at,NOW+370000);assert.equal((await reportCapability(f.env,NOW+370000)).ready,true);assert.equal(f.calls.emails.length,1);
 }finally{Date.now=realNow;f.DB.conn.close();}
});
test('background ticks load one Anchor at a time and fairly rotate independent analyses',async()=>{
 const f=fixture();await f.start();const reviewed=[],baseReview=f.services.reviewBatch;let active=0,maxActive=0;
 f.services.reviewBatch=async id=>{active++;maxActive=Math.max(active,maxActive);reviewed.push(id);await new Promise(resolve=>setImmediate(resolve));try{return await baseReview(id);}finally{active--;}};
 await f.runner();assert.equal(f.calls.capture,1);
 for(let i=0;i<5;i++){const before=f.calls.review;await f.runner();assert.equal(f.calls.review,before+1);}
 assert.deepEqual(reviewed,['dot','grok','muse','claude','neon']);assert.equal(maxActive,1);await f.finish();assert.equal(f.calls.final,5);f.DB.conn.close();
});
test('email reports withhold unconfirmed historical global selections and their ROI',()=>{
 const run={createdAt:new Date().toISOString(),options:{stake:100,hours:72},packet:{coverage:{modelReviewMode:'global-ballot-v1'}},results:[{id:'muse',status:'complete',globalReview:true,ballot:{decision:'allocate',reason:'Unconfirmed side',plays:[{stake:100,fill:{spent:100},expectedProfit:193}],bestPick:{quote:{question:'Unsafe market selection',outcome:'Opposite side'}}}}]};
 const mail=reportMessage({DESK_REPORT_EMAIL_FROM:'x@example.com'},run,'reader@example.com','a'.repeat(64));
 assert.match(mail.text,/LABELS UNCONFIRMED/);assert.doesNotMatch(mail.text,/Expected bet ROI:|Unsafe market selection|Opposite side/);assert.match(mail.subject,/incomplete/);
});
