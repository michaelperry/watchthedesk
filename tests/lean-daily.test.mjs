import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {inScope,leanPacket,shortlist} from '../lib/lean-daily-scope.mjs';
import {LEAN_BUDGET_SCHEMA,reserveDeskBudget} from '../lib/lean-daily-budget.mjs';
import {runLeanDaily} from '../lib/lean-daily-run.mjs';
const now=Date.parse('2026-12-07T14:00:00Z'), source='https://example.com/fixture';
const stamp=ms=>new Date(now+ms).toISOString();
const mk=(league,kind,sportsMarketType,marketId,eventId=marketId,over={})=>['a','b'].map(x=>({
 league,kind,sportsMarketType,marketId,eventId,question:'Away at Home',outcome:x==='a'?'Away':'Home',rules:'Official winner at final',fee:{rate:0,exponent:1},tokenId:marketId+x,startsAt:stamp(3600000),
 fundable:true,mainLine:true,book:{minSize:1,observedAt:stamp(-500),ask:.45,asks:[{price:.45,size:100}]},matchedSources:[source],
 playerEvidenceId:'player',propSample:{games:8},playerSources:['https://example.com/player/gamelog'],...over
}));
const games=()=>({options:{stake:250},quotes:mk('nba','Teams','moneyline','m'),evidence:[{source}],players:[{id:'player'}]});
const f=()=>{
 const sql=new DatabaseSync(':memory:');sql.exec(LEAN_BUDGET_SCHEMA);
 const db={prepare(q){return {bind(...a){return {first:async()=>sql.prepare(q).get(...a)}}}}};
 const prepare=id=>({id,model:'expected-'+id,body:'{}',outputTokens:500,maxCents:100});
 const args={captured:games(),now,clock:()=>now,db,requestId:'r',prepare,deadlineMs:40,dispatch:async p=>({id:p.id,status:'complete',selectionConfirmed:true,receipt:{servedModel:p.model,requestedModel:p.model,responseId:p.id,usage:{input_tokens:20}},ballot:{decision:'pass',underMinimumReason:'No positive edge at these prices.',bestPick:{tokenId:'ma',quote:games().quotes[0],sources:[source],probability:.449},plays:[]}})};
 return {sql,db,args};
};
test('league/product allowlist rejects totals, futures and non-NFL props',()=>{
 for(const l of ['nfl','nba','ncaab','ncaaf','cfb']){
  assert.ok(inScope(mk(l,'Teams','moneyline','x')[0]));assert.ok(inScope(mk(l,'Spreads','spreads','x')[0]));
  assert.equal(inScope(mk(l,'Player props','rushing_yards','x')[0]),l==='nfl');
  assert.equal(inScope(mk(l,'Totals','totals','x')[0]),false);
 }
 assert.equal(inScope(mk('nhl','Teams','moneyline','x')[0]),false);
 assert.equal(inScope(mk('nfl','Teams','championship','x')[0]),false);
});
test('bounded shortlist groups both exact sides, no duplicate lines or outcomes and no more than 8 props',()=>{
 const input=Array.from({length:50},(_,i)=>({quotes:mk('nba','Teams','moneyline','id'+i)}));
 const props=Array.from({length:20},(_,i)=>({quotes:mk('nfl','Player props','rushing_yards','p'+i)}));
 const selected=shortlist([...props,...input]);assert.equal(selected.length,32);assert.equal(selected.filter(m=>m.quotes[0].kind==='Player props').length,8);
 assert.equal(shortlist([{quotes:[input[0].quotes[0],input[1].quotes[1]]}]).length,0);
 assert.equal(shortlist([{quotes:mk('nba','Spreads','spreads','one','g')},{quotes:mk('nba','Spreads','spreads','two','g')}]).length,1);
});
test('only current evidence-backed pregame markets with both quotes and verified main spreads',()=>{
 const packet=games();
 packet.quotes.push(...mk('nba','Spreads','spreads','alternate','alt',{mainLine:false}),...mk('nba','Teams','moneyline','late','late',{startsAt:stamp(-1)}),
 ...mk('nfl','Player props','passing_yards','missing','missing',{playerEvidenceId:'unknown'}),...mk('nba','Teams','moneyline','news','news',{matchedSources:['unknown']}),
 ...mk('ncaaf','Spreads','spreads','main'),...mk('nfl','Player props','passing_yards','valid'),...mk('nba','Teams','moneyline','stale','stale',{book:{observedAt:stamp(-61000),ask:.45,asks:[{price:.45,size:100}]}}));
 assert.deepEqual([...new Set(leanPacket(packet,now).quotes.map(q=>q.marketId))].sort(),['m','main','valid']);
});
test('shared ledger reserves atomically under concurrent callers and fails closed on duplicate daily attempts',async()=>{
 const {db}=f();
 const out=await Promise.all(Array.from({length:9},(_,i)=>reserveDeskBudget(db,{id:'p'+i,kind:'picks',now,maxCents:175})));
 assert.equal(out.filter(Boolean).length,5);
 assert.equal(await reserveDeskBudget(db,{id:'first',kind:'lean-daily',now,maxCents:125}),true);
 assert.equal(await reserveDeskBudget(db,{id:'last',kind:'custom',now,maxCents:1}),false);
 assert.equal(await reserveDeskBudget(db,{id:'other',kind:'lean-daily',now:now+3600000,maxCents:1}),false);
 assert.equal(await reserveDeskBudget(db,{id:'tomorrow',kind:'lean-daily',now:now+86400000,maxCents:1}),true);
});
test('only one set of five independent dispatches starts, all see the same shortlist',async()=>{
 const {args}=f(),called=[];const run=args.dispatch;
 args.dispatch=async(p,s,packet)=>{called.push([p.id,packet.quotes.map(q=>q.tokenId)]);return run(p)};
 const [a,b]=await Promise.all([runLeanDaily(args),runLeanDaily({...args,requestId:'second'})]);
 assert.equal(a.status,'complete');assert.equal(b.code,'budget_or_duplicate');
 assert.equal(a.results[0].ballot.decision,'pass');
 assert.equal(a.results[0].ballot.plays.length,0);
 assert.equal(a.results[0].paperEntry.kind,'required_paper_bet');
 assert.equal(a.results[0].paperEntry.stake,.45);
 assert.ok(a.results[0].paperEntry.expectedRoi<0);
 assert.equal(called.length,5);assert.equal(new Set(called.map(x=>JSON.stringify(x[1]))).size,1);
});
test('timeout retains the reservation and cannot double charge on retry',async()=>{
 const {sql,args}=f();let calls=0,aborts=0;
 args.dispatch=(p,signal)=>{calls++;signal.addEventListener('abort',()=>aborts++);return new Promise(()=>{});};
 assert.equal((await runLeanDaily({...args,deadlineMs:8})).code,'deadline');
 assert.equal(sql.prepare('SELECT max_cents FROM desk_model_budget_reservations').get().max_cents,500);
 assert.equal((await runLeanDaily({...args,requestId:'second'})).code,'budget_or_duplicate');
 assert.equal(calls,5);assert.equal(aborts,5);
});
test('unverified or oversized requests, missing market or absent ledger make zero provider calls',async()=>{
 const {args}=f();let called=0;args.dispatch=()=>{called++};
 assert.equal((await runLeanDaily({...args,prepare:id=>({...args.prepare(id),body:'x'.repeat(64001)})})).code,'unverified_bounds');
 assert.equal((await runLeanDaily({...args,captured:{...games(),quotes:[]}})).code,'no_valid_markets');
 assert.equal((await runLeanDaily({...args,db:{prepare(){throw Error('offline')}}})).code,'budget_unavailable');
 assert.equal(called,0);
});
test('failed, invalid or substitute agent is not reported as a complete edition',async()=>{
 const {args}=f();const run=args.dispatch;
 args.dispatch=async p=>p.id==='neon'?{...await run(p),receipt:{servedModel:'fallback'}}:run(p);
 assert.equal((await runLeanDaily(args)).code,'incomplete_ballots');
});

test('real adapter checks pricing and exact prepared body before invoking the mocked provider',async()=>{
 const {leanProviderAdapter}=await import('../lib/lean-daily-provider.mjs');
 const {args}=f(),events=[],requests=[];
 const adapter=leanProviderAdapter({now:()=>now,env:{OPENAI_API_KEY:'unit-mock'},rateCeilings:{dot:{model:'gpt-6.2-astra',inputDollarsPerMillion:40,outputDollarsPerMillion:80,verifiedUntil:now+10000}},recordAttempt:async e=>events.push(e),get:async(url,init)=>{requests.push({url,method:init.method});return new Response('{}',{status:503,headers:{'x-request-id':'mock-id'}});}});
 const packet=leanPacket(args.captured,now);
 assert.throws(()=>adapter.prepare('neon',packet));
 const plan=adapter.prepare('dot',packet);
 assert.equal(JSON.parse(plan.body).max_output_tokens,8000);
 assert.equal(plan.model,'gpt-6.2-astra');
 const signal=new AbortController().signal;
 assert.notEqual((await adapter.dispatch({...plan,body:'{}'},signal,packet,'r')).status,'complete');
 assert.equal(requests.length,0);
 assert.notEqual((await adapter.dispatch(plan,signal,packet,'r')).status,'complete');
 assert.equal(requests.length,1);assert.deepEqual(events.map(x=>x.stage),['dispatching','response_headers','unaccepted']);
 assert.equal(events[1].providerRequestId,'mock-id');assert.equal(events[1].status,503);
});

test('attempt recorder requires a prior reservation and stores only safe fields',async()=>{
 const {LEAN_ATTEMPT_SCHEMA,attemptRecorder}=await import('../lib/lean-daily-budget.mjs');
 const {db,sql}=f();sql.exec(LEAN_ATTEMPT_SCHEMA);
 const write=attemptRecorder(db),event={runId:'daily',anchor:'dot',model:'gpt-6.2-astra',at:now,stage:'dispatching'};
 await assert.rejects(write(event));
 assert.ok(await reserveDeskBudget(db,{id:'daily',kind:'lean-daily',now,maxCents:500}));
 await write(event);
 await assert.rejects(write(event));
 await write({...event,stage:'unaccepted',usage:{input_tokens:30,secret:'omit',input_tokens_details:{cache_write_tokens_details:{ttl_30m_tokens:25,ttl_12h_tokens:2}}}});
 const row=sql.prepare("SELECT usage_json FROM desk_model_attempt_events WHERE stage='unaccepted'").get();
 assert.deepEqual(JSON.parse(row.usage_json),{input_tokens:30,ttl_30m_tokens:25,ttl_12h_tokens:2});
});

test('a full spread lane cannot crowd out NCAA winners or eligible NFL props',()=>{
 const packet=games();
 packet.quotes=[
  ...Array.from({length:32},(_,i)=>mk('nba','Spreads','spreads','s'+i)).flat(),
  ...Array.from({length:4},(_,i)=>mk('ncaab','Teams','moneyline','w'+i,'w'+i,{mainLine:false})).flat(),
  ...Array.from({length:4},(_,i)=>mk('nfl','Player props','passing_yards','p'+i,'p'+i,{mainLine:false})).flat(),
  ...mk('nba','Spreads','spreads','unmarked','unmarked',{mainLine:false})
 ];
 const chosen=leanPacket(packet,now);
 assert.deepEqual(chosen.coverage.byLeagueAndKind,{
  'nba:Spreads':{available:33,qualified:32,selected:24},
  'ncaab:Teams':{available:4,qualified:4,selected:4},
  'nfl:Player props':{available:4,qualified:4,selected:4}
 });
 assert.equal(chosen.quotes.length,64);
 assert.deepEqual(leanPacket({...packet,quotes:[...packet.quotes].reverse()},now).quotes.map(q=>q.marketId),chosen.quotes.map(q=>q.marketId));
});
test('leagues rotate within a family and CFB aliases cannot duplicate a fixture',()=>{
 const pools=[...Array.from({length:50},(_,i)=>mk('ncaab','Teams','moneyline','cold'+i)).flat(),
 ...mk('nba','Teams','moneyline','late-nba'),...mk('ncaaf','Teams','moneyline','a-fbs','same'),...mk('cfb','Teams','moneyline','b-fbs','same')];
 const got=leanPacket({...games(),quotes:pools},now);
 assert.equal(got.coverage.byLeagueAndKind['nba:Teams'].selected,1);
 assert.deepEqual(got.coverage.byLeagueAndKind['ncaaf:Teams'],{available:2,qualified:2,selected:1});
});

test('Sol canary changes only lean Dot, forces Standard, and rejects missing exact rate card',async()=>{
 const {leanProviderAdapter}=await import('../lib/lean-daily-provider.mjs');
 const {ANCHORS,providerRequestSpec}=await import('../lib/desk-scenario.mjs');
 const {args}=f();
 const env={OPENAI_API_KEY:'mock',XAI_API_KEY:'mock',DESK_DOT_MODEL:'gpt-6.2-astra'};
 const rates=(model,inputDollarsPerMillion,outputDollarsPerMillion)=>({model,inputDollarsPerMillion,outputDollarsPerMillion,verifiedUntil:now+10000});
 const astra=rates('gpt-6.2-astra',20,40),sol=rates('gpt-6.2-sol',5,10),grok=rates('grok-4.7',20,40);
 const requests=[];
 const params={env,now:()=>now,recordAttempt:async()=>{},get:async(_url,{body})=>{requests.push(JSON.parse(body));return new Response('{}',{status:503});}};
 const packet=leanPacket(args.captured,now);
 const selected=leanProviderAdapter({...params,rateCeilings:{dot:sol,grok},dotModel:'gpt-6.2-sol'});
 const control=leanProviderAdapter({...params,rateCeilings:{dot:astra,grok},dotModel:'gpt-6.2-astra'});
 const a=control.prepare('dot',packet),s=selected.prepare('dot',packet);
 const {model:solId,...solWire}=JSON.parse(s.body),{model:astraId,...astraWire}=JSON.parse(a.body);
 assert.equal(solId,'gpt-6.2-sol');assert.equal(astraId,'gpt-6.2-astra');
 assert.equal(solWire.service_tier,'default');assert.deepEqual(solWire,astraWire);
 assert.equal(env.DESK_DOT_MODEL,'gpt-6.2-astra');
 assert.equal(providerRequestSpec(ANCHORS.find(x=>x.id==='dot'),env,'control').body.service_tier,undefined);
 assert.deepEqual(selected.prepare('grok',packet),control.prepare('grok',packet));
 assert.throws(()=>leanProviderAdapter({...params,rateCeilings:{dot:astra},dotModel:'gpt-6.2-sol'}).prepare('dot',packet),/rate ceiling/);
 assert.ok(s.maxCents<a.maxCents);
 await selected.dispatch(s,new AbortController().signal,packet,'dry-run');
 assert.deepEqual(requests,[{model:solId,...solWire}]);
});

test('daily edition locks a rolling 72-hour horizon at capture, regardless of caller options',()=>{
 const end=72*3600000;
 const packet=games();
 packet.options.hours=168;
 packet.quotes.push(...mk('nfl','Player props','passing_yards','inside','inside',{startsAt:stamp(end-1)}),
  ...mk('ncaaf','Teams','moneyline','edge','edge',{startsAt:stamp(end)}),
  ...mk('nba','Teams','moneyline','outside','outside',{startsAt:stamp(end+1)}),
  ...mk('nba','Teams','moneyline','invalid','invalid',{startsAt:'unknown'}));
 const result=leanPacket(packet,now);
 assert.deepEqual([...new Set(result.quotes.map(q=>q.marketId))].sort(),['edge','inside','m']);
 assert.equal(result.options.hours,72);
 assert.equal(result.coverage.windowEndsAt,stamp(end));
 assert.equal(result.coverage.outsideHorizonMarkets,1);
});

test('required paper entries use exact matched sides and never invent a probability or quote',async()=>{
 const {requiredPaperEntry}=await import('../lib/lean-daily-paper-entry.mjs');
 const packet=leanPacket(games(),now),q=packet.quotes[0];
 const pick={tokenId:q.tokenId,quote:q,probability:null,sources:[source]};
 const ballot={decision:'pass',bestPick:pick,plays:[]};
 assert.equal(requiredPaperEntry(ballot,packet,now).expectedProfit,null);
 assert.equal(requiredPaperEntry({...ballot,bestPick:{...pick,quote:{...q,outcome:'Wrong'}}},packet,now),null);
 assert.equal(requiredPaperEntry(ballot,packet,now+61000),null);
 assert.equal(requiredPaperEntry(ballot,{...packet,quotes:[]},now),null);
 assert.equal(requiredPaperEntry({...ballot,bestPick:{...pick,sources:['https://invalid.test']}},packet,now),null);
 const small=requiredPaperEntry({...ballot,bestPick:{...pick,probability:.45001}},packet,now);
 assert.ok(small.expectedRoi>0&&small.expectedRoi<.001);
});

test('lean portfolio expands all eight independent paper positions while legacy remains capped at three',async()=>{
 const {validateBallot}=await import('../lib/desk-scenario.mjs');
 const {buildGlobalBoard}=await import('../lib/global-board-codec.mjs');
 const {globalRequestSpec}=await import('../lib/global-ballot.mjs');
 const packet=leanPacket({...games(),quotes:Array.from({length:9},(_,i)=>mk('nba','Teams','moneyline','event'+i)).flat()},now);
 const spec=globalRequestSpec('dot',buildGlobalBoard(packet),{OPENAI_API_KEY:'test',DESK_DOT_MODEL:'gpt-6.2-sol',DESK_SCENARIO_QUALITY_PROFILE:'legacy-low-v1'});
 assert.equal(spec.maxPlays,8);
 assert.equal(spec.requestLimits.jsonSchema.properties.plays.maxItems,8);
 assert.match(spec.prompt,/Split the paper bankroll across multiple independent opportunities/);
 const selections=packet.quotes.filter(q=>q.outcome==='Away').map(q=>({tokenId:q.tokenId,probability:.6,reason:'Matched evidence',risk:'Forecast uncertainty',sources:[source],stake:10}));
 const raw={decision:'allocate',reason:'Split the paper bankroll',underMinimumReason:null,risk:'Forecast uncertainty',bestPick:selections[0],plays:selections.slice(0,8)};
 const r=validateBallot(raw,packet,{maxPlays:8});assert.equal(r.plays.length,8);assert.equal(r.cash,170);
 assert.throws(()=>validateBallot({...raw,plays:selections},packet,{maxPlays:8}));
 assert.throws(()=>validateBallot({...raw,plays:[...raw.plays.slice(1),raw.plays[1]]},packet,{maxPlays:8}));
 assert.throws(()=>validateBallot({...raw,plays:raw.plays.map(p=>({...p,stake:40}))},packet,{maxPlays:8}));
 assert.throws(()=>validateBallot(raw,{...packet,options:{stake:250}},{maxPlays:8}));
});
