import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {sportsbookPaperGateway} from '../worker/sportsbook-paper-gateway.mjs';
import {validRow} from '../worker/sportsbook-route.mjs';
import {LEAN_BUDGET_SCHEMA,LEAN_ATTEMPT_SCHEMA} from '../lib/sportsbook-paper/budget.mjs';
const T=Date.parse('2026-12-11T14:07:00Z'),day='2026-12-11';
const signs=['dot','grok','muse','claude','neon'];
const models=['gpt-6.2-sol','grok-4.7','muse-wonder-1.0','claude-fable-5-2','gemini-4-neon'];
const official=[{league:'nba',id:'1234',publicId:'test-fixture-id',awayName:'Example A',homeName:'Example B',start:'2026-12-12T01:00:00Z'}];
function setup(t){
 const sql=new DatabaseSync(':memory:');t.after(()=>sql.close());
 sql.exec(LEAN_BUDGET_SCHEMA+LEAN_ATTEMPT_SCHEMA+readFileSync(new URL('../drizzle/0010_sportsbook_paper_gateway.sql',import.meta.url),'utf8'));
 sql.exec('CREATE TABLE desk_sportsbook_daily(day TEXT,published INTEGER,payload TEXT)');
 const fake=[{fixtureId:'test-fixture-id',kind:'h2h',bookmaker:'draftkings',sourceSeenAt:new Date(T-12000).toISOString(),startsAt:official[0].start,outcomes:[{side:'away',outcome:'Example A',line:null,decimalPrice:2.2},{side:'home',outcome:'Example B',line:null,decimalPrice:1.7}]}];
 sql.prepare('INSERT INTO desk_sportsbook_daily VALUES (?,?,?)').run(day,T-1000,JSON.stringify(fake.map(row=>validRow(row,T-1000))));
 const token='fixture-only-test-token-0123456789';
 const rates=Object.fromEntries(signs.map((x,i)=>[x,{model:models[i],includesWorstCase:true,verifiedUntil:T+180000,inputUsdPerMillion:1,outputUsdPerMillion:10}]));
 const env={DB:{prepare(q){const st=sql.prepare(q);return {...bind([]),bind:(...a)=>bind(a)};function bind(a){return {first:async()=>st.get(...a)??null};}}},DESK_EVIDENCE_SYNC_TOKEN:token,DESK_PAPER_RATE_CEILINGS:JSON.stringify(rates)};
 const call=(route,body,authorized=true,now=T)=>sportsbookPaperGateway(new Request('https://watchthedesk.com/api/desk-paper/v1/'+route,
  {method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json',...(authorized?{authorization:'Bearer '+token}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})}),env,official,now);
 const enable=()=>{env.DESK_PAPER_CANARY_DAY=day;sql.prepare('INSERT INTO desk_budget_cutover VALUES(?,?,?,?,?,1)').run(day,T-5000,T+120000,'b'.repeat(64),120);};
 return {sql,env,call,enable};
}
test('diagnostic is authenticated; a fresh quote cannot turn on inference or create a reservation',async t=>{
 const {call,sql}=setup(t);
 assert.equal((await call('preflight',undefined,false)).status,403);
 const p=await (await call('preflight')).json();
 assert.equal(JSON.parse(sql.prepare('SELECT payload FROM desk_sportsbook_daily').get().payload)[0].bookmaker,'DraftKings');
 assert.equal(p.state,'held');assert.equal(p.freshMarkets,1);assert.equal(p.selectedFixture.fixtureId,official[0].publicId);assert.ok(p.selectedFixture.secondsRemaining>=60);assert.equal(p.modelCalls,0);
 assert.equal((await (await call('reserve',{day})).json()).code,'not_admitted');
 assert.equal(sql.prepare('SELECT COUNT(*) n FROM desk_model_budget_reservations').get().n,0);
 assert.deepEqual(await (await call('latest',undefined,false)).json(),{state:'unavailable',today:day,selectedDate:day,reason:'paused',edition:null});
});
test('one authentic runner scope reserves, claims five, freezes prices and publishes exact paper readback',async t=>{
 const {call,enable,sql}=setup(t);enable();
 assert.equal((await (await call('preflight')).json()).state,'ready');
 const res=await call('reserve',{day});assert.equal(res.status,201);
 const {runId,packet,maxCents}=await res.json();const packetHash=packet.hash;
 assert.ok(maxCents<=100);assert.equal(packet.paperOnly,undefined);assert.equal(packet.basis,'sportsbook-moneyline-paper-v1');
 assert.equal((await call('reserve',{day})).status,409);
 const ballots=signs.map((anchor,i)=>({anchor,status:'complete',decision:'pass',reason:'Synthetic pass only.',plays:[],
  servedModel:models[i],requestedModel:models[i],responseId:'response'+i,usage:{inputTokens:100,outputTokens:20}}));
 assert.equal((await call('complete',{runId,packetHash,ballots})).status,409);
 await Promise.all(signs.map(async (anchor,i)=>assert.equal((await call('claim',{runId,packetHash,anchor,model:models[i]})).status,200)));
 assert.equal((await call('claim',{runId,packetHash,anchor:'dot',model:models[0]})).status,409);
 const w=await call('complete',{runId,packetHash,ballots});assert.equal(w.status,201);
 const live=await (await call('latest',undefined,false)).json();assert.equal(live.state,'published');assert.deepEqual(live.edition,(await w.json()).edition);
 assert.equal(sql.prepare('SELECT COUNT(*) n FROM desk_model_attempt_events').get().n,5);
});
test('published cached price cannot reserve after freshness expires',async t=>{
 const {call,enable}=setup(t);enable();
 assert.equal((await (await call('preflight',undefined,true,T+301000)).json()).freshMarkets,0);
});

test('fallback, expiring or duplicate quote never consume the model reservation',async t=>{
 const {call,enable,sql}=setup(t);enable();
 const [q]=JSON.parse(sql.prepare('SELECT payload FROM desk_sportsbook_daily').get().payload);
 const old={...q,sourceSeenAt:new Date(T-260000).toISOString()};
 for(const [rows,reason] of [[[old],'expires_before_simulator_can_finish'],[[{...q,bookmaker:'FanDuel'}],'no_required_book_or_moneyline'],[[{...q,kind:'spreads'}],'no_required_book_or_moneyline'],[[q,old],'no_fresh_exact_two_sided_fixture']]){
  sql.prepare('UPDATE desk_sportsbook_daily SET payload=?').run(JSON.stringify(rows));
  const p=await (await call('preflight')).json();
  assert.equal(p.freshMarkets,0);assert.equal(p.selectedFixture,null);assert.equal(p.marketBlocker,reason);
  assert.equal((await (await call('reserve',{day})).json()).code,reason);
 }
 assert.equal(sql.prepare('SELECT COUNT(*) n FROM desk_model_budget_reservations').get().n,0);
});


import {paperCanaryClient} from '../desk-recovery/sportsbook-paper/paper-canary-client.mjs';
import {sportsbookRoute} from '../worker/sportsbook-route.mjs';
function replay(t){
 const example=setup(t);example.enable();
 const {env,call}=example;
 const config={...env,DESK_PAPER_DISPATCH_MODE:'live',OPENAI_API_KEY:'synthetic_test',XAI_API_KEY:'synthetic_test',MUSE_API_KEY:'synthetic_test',ANTHROPIC_API_KEY:'synthetic_test',GEMINI_API_KEY:'synthetic_test'};
 const calls=[],control={clock:T};
 const get=async(url,opts)=>{
  if(url.startsWith('https://watchthedesk.com/')){
   const route=url.split('/').at(-1),body=opts.body?JSON.parse(opts.body):undefined;
   if(route==='claim'&&body.anchor===control.skipClaim)throw Error('simulated offline before claim');
   if(route==='complete'&&control.omitComplete)throw Error('simulated offline before complete');
   const response=await call(route,body,true,control.clock);
   if(route==='complete'&&control.loseAck)throw Error('simulated lost confirmation');
   if(route==='checkpoint'&&control.loseCheckpoint){control.loseCheckpoint=false;throw Error('lost confirmation');}
   return response;
  }
  const i=['openai.com','x.ai/','meta.ai','anthropic','googleapis'].findIndex(p=>url.includes(p));
  assert.ok(i>=0);calls.push(signs[i]);
  const answer=JSON.stringify({decision:'pass',reason:'Synthetic data.',plays:[]});
  const v={model:models[i],modelVersion:models[i],status:'completed',responseId:'mock'+i,id:'mock'+i,usage:{input_tokens:10, output_tokens:5},output_text:answer,content:[{type:'text',text:answer}],stop_reason:'end_turn',usageMetadata:{promptTokenCount:10,candidatesTokenCount:5},candidates:[{finishReason:'STOP',content:{parts:[{text:answer}]}}],privateNote:'do-not-save-opaque-data'};
  if(control.incomplete===signs[i])v.status='incomplete';
  return Response.json(v);
 };
 return {...example,calls,control,config,run:()=>paperCanaryClient({env:config,get,clock:()=>control.clock})};
}
test('preflight rejects missing attempt table, excessive costs, shared budget exhaustion and competing dispatch',async t=>{
 for(const [code,modify] of [
  ['schema_incomplete',({sql})=>sql.exec('DROP TABLE desk_model_attempt_events')],
  ['canary_limit',({env})=>{const rr=JSON.parse(env.DESK_PAPER_RATE_CEILINGS);for(const k of signs)rr[k].inputUsdPerMillion=100;env.DESK_PAPER_RATE_CEILINGS=JSON.stringify(rr);}],
  ['shared_budget_limit',({sql})=>sql.exec('UPDATE desk_budget_cutover SET historical_max_cents=1500')],
  ['competing_runtime',({env})=>env.DESK_SCENARIO_PUBLIC_ENABLED='1']
 ]){
  const f=replay(t);modify(f);const p=await (await f.call('preflight')).json();
  assert.equal(p.state,'held');assert.ok(p.blockers.includes(code));assert.equal((await f.run()).code,code);
  assert.equal(f.calls.length,0);assert.equal(f.sql.prepare('SELECT COUNT(*) AS n FROM desk_model_budget_reservations').get().n,0);
 }
});
test('mismatched client rates never consume the sole daily reservation',async t=>{
 const f=replay(t);f.config.DESK_PAPER_RATE_CEILINGS='{}';
 assert.equal((await f.run()).code,'provider_rate_mismatch');
 assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM desk_model_budget_reservations').get().n,0);
});
test('four confirmed results survive a fifth incomplete response and unknown attempts never redispatch',async t=>{
 const f=replay(t);f.control.incomplete='muse';
 const out=await f.run();assert.equal(out.code,'incomplete_model_wave');assert.equal(out.verified,4);
 assert.equal(out.issues.muse,'provider_output_incomplete');
 const row=f.sql.prepare('SELECT packet FROM desk_sportsbook_paper_pending').get();
 assert.equal(Object.keys(JSON.parse(row.packet).saved).length,4);assert.doesNotMatch(row.packet,/do-not-save|synthetic_test/);
 assert.equal((await f.run()).code,'unresolved_attempt');assert.equal(f.calls.length,5);
 const read=await (await f.call('latest',undefined,false)).json();assert.equal(read.edition,null);assert.doesNotMatch(JSON.stringify(read),/mock|muse|saved|claim/);
 const status=await (await f.call('latest',undefined,false,T+61000)).json();assert.equal(status.reason,'incomplete');
});
test('only an unclaimed agent can run on a fresh retry after a claim transport failure',async t=>{
 const f=replay(t);f.control.skipClaim='neon';f.control.loseCheckpoint=true;
 const first=await f.run();assert.equal(first.verified,4);assert.equal(f.calls.length,4);
 f.control.skipClaim=null;f.control.clock+=2000;
 assert.equal((await f.run()).state,'published_verified');assert.deepEqual(f.calls.sort(),[...signs].sort());
 assert.equal((await f.run()).reused,true);assert.equal(f.calls.length,5);
 assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM desk_model_budget_reservations').get().n,1);
});
test('a frozen replay recovers all five after publication loss without calling a provider again',async t=>{
 const f=replay(t);f.control.omitComplete=true;assert.equal((await f.run()).code,'publication_unconfirmed');
 f.control.omitComplete=false;f.control.loseAck=true;f.control.clock+=20000;
 assert.equal((await f.run()).state,'published_verified');assert.equal(f.calls.length,5);
 const archived=await(await f.call('latest?date='+day,undefined,false,T+86400000)).json();
 assert.equal(archived.edition.day,day);assert.equal(archived.selectedDate,day);
});
test('expiry and altered persisted ballots cannot be reused',async t=>{
 for(const kind of ['expiry','tamper']){
  const f=replay(t);f.control.skipClaim='claude';await f.run();f.control.skipClaim=null;
  if(kind==='expiry')f.control.clock+=61000;
  else f.sql.exec("UPDATE desk_sportsbook_paper_pending SET packet=json_set(packet,'$.saved.dot.ballot.reason','changed')");
  const ret=await f.run();assert.equal(ret.state,'held');assert.equal(f.calls.length,4);
  assert.equal(f.sql.prepare('SELECT count(*) n FROM desk_sportsbook_paper_editions').get().n,0);
 }
});
test('a repeated price acknowledgement neither consumes credits nor refreshes old prices',async t=>{
 const sql=new DatabaseSync(':memory:');t.after(()=>sql.close());
 const token='fixture-only-key-98767890';
 const DB={prepare(q){const st=sql.prepare(q);function bind(...args){return {first:()=>st.get(...args),all:()=>({results:st.all(...args)}),run:()=>st.run(...args)}}return {...bind(),bind};}};
 const call=(path,body,now=T)=>sportsbookRoute(new Request('https://watchthedesk.com/api/desk-sportsbook'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token},body:body?JSON.stringify(body):undefined}),{DB,DESK_EVIDENCE_SYNC_TOKEN:token},now);
 const {lease}=await(await call('/reserve',{day,maximumCredits:2})).json();
 assert.equal((await(await call('/reserve',{day,maximumCredits:2})).json()).code,'reconcile_credit_usage');
 const row={fixtureId:'f1',bookmaker:'draftkings',kind:'h2h',startsAt:official[0].start,sourceSeenAt:new Date(T-5000).toISOString(),outcomes:[{side:'away',line:null,outcome:'Example A',decimalPrice:2.11123},{side:'home',line:null,outcome:'Example B',decimalPrice:1.77433}]};
 const data={day,lease,rows:[row]};assert.equal((await call('/publish',data)).status,201);
 assert.equal((await(await call('/publish',data,T+400000)).json()).reused,true);
 const saved=await(await call('',null,T+400000)).json();assert.equal(saved.quotes[0].outcomes[0].decimalPrice,2.11123);
 assert.equal(saved.quotes[0].outcomes[0].side,'away');assert.equal(saved.quotes[0].status,'snapshot');
 assert.equal(saved.quotes[0].publishedAt,new Date(T).toISOString());
 row.outcomes[0].decimalPrice=3;assert.equal((await call('/publish',data)).status,409);
 assert.equal((await(await call('/reserve',{day,maximumCredits:2})).json()).code,'snapshot_already_published');
});
