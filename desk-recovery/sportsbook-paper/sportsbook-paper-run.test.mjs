import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {ANCHORS,capturePaperMarkets,runSportsbookPaperEdition} from './sportsbook-paper-run.mjs';
import {LEAN_BUDGET_SCHEMA,LEAN_ATTEMPT_SCHEMA,reserveDeskBudget,attemptRecorder} from './lean-daily-budget.mjs';
import {admissionSchema} from './shared-admission.mjs';
import {schema,sportsbookPaperStore} from './sportsbook-paper-store.mjs';
const T=Date.parse('2026-12-11T14:07:00Z'),day='2026-12-11',iso=n=>new Date(n).toISOString();
const fixtures=[{id:'synthetic-1',officialId:'fixture-123',league:'nba',startsAt:'2026-12-12T01:00:00Z',away:'Example A',home:'Example B'}];
const quote={fixtureId:fixtures[0].id,sourceEventId:'test-source-only',source:'the_odds_api',bookmaker:'draftkings',kind:'h2h',league:'nba',
 paperOnly:true,depth:'not_provided',startsAt:fixtures[0].startsAt,capturedAt:iso(T-9000),sourceSeenAt:iso(T-10000),
 outcomes:[{side:'away',outcome:'Example A',line:null,player:null,decimalPrice:2.2},{side:'home',outcome:'Example B',line:null,player:null,decimalPrice:1.7}]};
function setup(t,{head=43,cutover=true}={}){
 const sql=new DatabaseSync(':memory:'); t.after(()=>sql.close());
 sql.exec(admissionSchema+LEAN_BUDGET_SCHEMA+LEAN_ATTEMPT_SCHEMA+schema);
 if(cutover)sql.prepare('INSERT INTO desk_budget_cutover VALUES (?,?,?,?,?,1)').run(day,T-1000,T+120000,'a'.repeat(64),head);
 const db={prepare(stmt){const p=sql.prepare(stmt);return {bind:(...args)=>({first:async()=>p.get(...args)})};}};
 const storage=sportsbookPaperStore(db,()=>T);
 const attempts=[], tools={clock:()=>T,authorize:async()=>true,capture:async()=>({fixtures,quotes:[quote]}),
  attest:async()=>!!sql.prepare('SELECT day FROM desk_budget_cutover WHERE day=? AND expires_ms>?').get(day,T),
  prepare:(anchor,p)=>({anchor,model:'model-'+anchor,body:JSON.stringify(p),maxCents:10,maxOutputTokens:400}),
  reserve:x=>reserveDeskBudget(db,x),claim:async ({id,anchor,model,now})=>{
   await attemptRecorder(db)({runId:id,anchor,stage:'dispatching',model,at:now});return true;
  },
  dispatch:async(p,signal,packet)=>{
   attempts.push(p.anchor); await new Promise(r=>setTimeout(r,5)); signal.throwIfAborted();
   return {anchor:p.anchor,status:'complete',servedModel:p.model,requestedModel:p.model,responseId:'reply-'+p.anchor,
    usage:{inputTokens:100,outputTokens:30},reason:'Independent synthetic response',decision:'allocate',
    plays:[{marketId:packet.markets[0].id,side:'away',stake:50,modelWinProbability:.53}]};
  }, ...storage};
 return {sql,attempts,tools};
}
test('6:07 Pacific uses a fresh capture then admits five in parallel and verifies exact stored edition',async t=>{
 const {tools,sql,attempts}=setup(t);
 const r=await runSportsbookPaperEdition(tools);
 assert.equal(r.state,'published');assert.equal(r.edition.paperOnly,true);assert.deepEqual(attempts,ANCHORS);
 assert.equal(r.reservedCents,50);assert.equal(r.edition.anchors[0].staked,50);
 assert.ok(Math.abs(r.edition.anchors[0].plays[0].expectedProfit-8.3)<1e-9);
 assert.equal(sql.prepare('SELECT COUNT(*) c FROM desk_model_attempt_events').get().c,5);
 assert.equal((await runSportsbookPaperEdition(tools)).code,'already_published');assert.equal(attempts.length,5);
});
test('stale, mismatched, duplicate or started quotes cannot reach a model',async t=>{
 const {tools,attempts}=setup(t);
 for(const q of [{...quote,sourceSeenAt:iso(T-300001)},{...quote,startsAt:iso(T-1000)},
  {...quote,outcomes:[quote.outcomes[0],{...quote.outcomes[1],outcome:'Another Team'}]},{...quote,depth:'invented'}]){
   const r=await runSportsbookPaperEdition({...tools,capture:async()=>({fixtures,quotes:[q]})});
   assert.equal(r.code,'prices_unavailable_or_expiring');
 }
 assert.equal(capturePaperMarkets({quotes:[quote,quote],fixtures,now:T}),null);
 assert.equal(attempts.length,0);
});
test('shared Picks spend and historical bound can block all dispatches',async t=>{
 const {tools,sql,attempts}=setup(t,{head:841});
 sql.prepare("INSERT INTO desk_model_budget_reservations VALUES ('picks-run',?,'picks',610,?)").run(day,T-60000);
 const r=await runSportsbookPaperEdition(tools);
 assert.equal(r.code,'budget_or_duplicate');assert.equal(attempts.length,0);
});
test('four genuine completions never become one published edition',async t=>{
 const {tools,sql}=setup(t);
 const r=await runSportsbookPaperEdition({...tools,dispatch:(p,...a)=>p.anchor==='neon'?null:tools.dispatch(p,...a)});
 assert.equal(r.code,'incomplete_or_invalid_ballots');
 assert.equal(sql.prepare('SELECT COUNT(*) c FROM desk_sportsbook_paper_editions').get().c,0);
 assert.equal(sql.prepare('SELECT COUNT(*) c FROM desk_model_budget_reservations').get().c,1);
});
test('authenticated time gate rejects before capture; 6:15 is too late',async t=>{
 const {tools,attempts}=setup(t,{cutover:false}); let calls=0;
 assert.equal((await runSportsbookPaperEdition({...tools,capture:async()=>{calls++;}})).code,'budget_not_verified');
 assert.equal((await runSportsbookPaperEdition({...tools,clock:()=>T+8*60000})).code,'outside_schedule');
 assert.equal(calls,0);assert.equal(attempts.length,0);
});
test('parallel duplicate dispatch triggers only one funded model wave',async t=>{
 const {tools,attempts}=setup(t);const r=await Promise.all([runSportsbookPaperEdition(tools),runSportsbookPaperEdition(tools)]);
 assert.equal(r.filter(x=>x.state==='published').length,1);assert.equal(attempts.length,5);
});
test('five native transport envelopes, one call each',async t=>{
 const {tools}=setup(t);const {sportsbookPaperProviders}=await import('./sportsbook-paper-provider.mjs');
 const E={dot:'OPENAI_API_KEY',grok:'XAI_API_KEY',muse:'MUSE_API_KEY',claude:'ANTHROPIC_API_KEY',neon:'GEMINI_API_KEY'};
 const M=['gpt-6.2-sol','grok-4.7','muse-wonder-1.0','claude-fable-5-2','gemini-4-neon'];
 const seen=[],proof=[];
 const provider=sportsbookPaperProviders({
  clock:()=>T,env:Object.fromEntries(ANCHORS.map(x=>[E[x],'synthetic-not-a-secret:'+x])),
  rates:Object.fromEntries(ANCHORS.map((x,i)=>[x,{model:M[i],inputUsdPerMillion:1,outputUsdPerMillion:10,verifiedUntil:T+120000,includesWorstCase:true}])),
  recordReceipt:async x=>{proof.push(x);return true;},
  get:async(url,o)=>{
   const body=JSON.parse(o.body);
   const model=body.model??'gemini-4-neon'; seen.push(model);assert.equal(o.redirect,'error');assert.equal(o.method,'POST');
   assert.equal(body.max_tokens??body.max_output_tokens??body.generationConfig.maxOutputTokens,1800);
   const result=JSON.stringify({decision:'pass',reason:'Explicit synthetic pass.',plays:[]});
   if(url.includes('anthropic'))return Response.json({model,id:'cl-123',stop_reason:'end_turn',usage:{input_tokens:100,output_tokens:30},content:[{type:'text',text:result}]});
   if(url.includes('googleapis'))return Response.json({modelVersion:model,responseId:'ne-123',usageMetadata:{promptTokenCount:100,candidatesTokenCount:15,thoughtsTokenCount:5},candidates:[{finishReason:'STOP',content:{parts:[{text:result}]}}]});
   return Response.json({model,id:'response:'+model,status:'completed',usage:{input_tokens:100,output_tokens:30},output:[{type:'message',content:[{type:'output_text',text:result}]}]});
  }
 });
 const r=await runSportsbookPaperEdition({...tools,...provider});
 assert.equal(r.state,'published',JSON.stringify({r,seen,proof}));assert.equal(seen.length,5);assert.deepEqual(new Set(seen),new Set(M));
 assert.equal(proof.length,5);assert.ok(proof.every(p=>p.verdict==='validated'));
 assert.ok(r.edition.anchors.every(x=>x.decision==='pass'&&x.staked===0));
});
