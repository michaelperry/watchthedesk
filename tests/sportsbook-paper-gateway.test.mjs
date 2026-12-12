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
 assert.deepEqual(await (await call('latest',undefined,false)).json(),{state:'unavailable',today:day,edition:null});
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
