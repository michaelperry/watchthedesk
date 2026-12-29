import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {runPicks,claimKey} from './run-picks.mjs';
import {PROVIDERS,MODELS,KEYS} from './collect.mjs';

const day='2026-12-16',now=Date.parse('2026-12-16T15:00:00Z'),later='2026-12-17T03:00:00Z';
const fixture=(i=1)=>({id:'game-'+i,fixtureId:'game-'+i,awayCode:'ABC',homeCode:'DEF',away:'Away Team',home:'Home Team',
  startsAt:later,league:'NBA',state:'scheduled',facts:['ABC has won three in a row.','DEF is undefeated at home.'],sources:['https://example.org/fixtures']});
const slate=n=>Array.from({length:n},(_,i)=>fixture(i+1));
const env=Object.fromEntries(PROVIDERS.map(p=>[KEYS[p],'test-credential-'+p]));
// Synthetic rates and provider envelopes. No test reaches any external endpoint.
const pricing=Object.fromEntries(PROVIDERS.map(p=>[p,{model:MODELS[p],inputUsdPerMillion:1,outputUsdPerMillion:1,
  verifiedAt:'2026-12-15T00:00:00Z',validUntil:'2026-12-18T00:00:00Z'}]));
const all=(provider,id)=>({anchor:provider,fixtureId:id});
const hashes=b=>createHash('sha256').update(b).digest('hex');
const providerFor=url=>url.includes('openai.com')?'openai':url.includes('x.ai')?'grok':url.includes('meta.ai')?'muse':url.includes('anthropic.com')?'claude':'neon';
function setup({count=1,respond,writer,modifyRows,...overrides}={}) {
  const writes=[],calls=[],outstanding=new Map(),inFlight=new Set(),stats={peak:0,overlap:false};
  async function write(action,body) {
    writes.push({action,body});
    const custom=await writer?.(action,body);
    if (custom!==undefined) return custom;
    if (action==='claim') {outstanding.set(body.requestSha256,body);return {ok:true,claimed:true};}
    return {ok:true};
  }
  async function fetchImpl(url,request) {
    const provider=providerFor(url),payload=JSON.parse(request.body),requested=hashes(request.body);
    const prompt=payload.input??payload.messages?.[0].content??payload.contents[0].parts[0].text;
    const rows=JSON.parse(prompt.split('\n').at(-1));
    calls.push({provider,ids:rows.map(x=>x[0]),claim:outstanding.get(requested)});
    if (inFlight.has(provider)) stats.overlap=true;
    inFlight.add(provider);stats.peak=Math.max(stats.peak,inFlight.size);
    try {
      await new Promise(done=>setTimeout(done,1));
      const override=await respond?.(provider,request,rows);
      if (override) return override;
      const valid=rows.map(([id,away])=>[id,away,110,104,'ABC has won three in a row.','DEF is unbeaten at home.',0,1]);
      const text=JSON.stringify(modifyRows?modifyRows(provider,valid):valid);
      const common={id:'receipt-'+provider,model:MODELS[provider],usage:{input_tokens:123,output_tokens:85}};
      if (provider==='neon') return Response.json({responseId:'receipt-neon',modelVersion:MODELS.neon,
        usageMetadata:{promptTokenCount:123,candidatesTokenCount:85},candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]});
      if (provider==='claude') return Response.json({...common,stop_reason:'end_turn',content:[{type:'text',text}]});
      return Response.json({...common,status:'completed',output_text:text});
    } finally { inFlight.delete(provider); }
  }
  return {writes,calls,stats,args:{day,fixtures:slate(count),board:{picks:[],games:[]},pricing,env,now,write,fetchImpl,...overrides}};
}
test('a score request uses its own key and never widens the writer allowlist or replaces a published forecast',async()=>{
  const s=setup({count:3,board:{picks:[all('muse','game-2')],games:[],available:{muse:['game-1','game-2']},
    scoreOnly:{muse:['game-1','game-2','game-3'],grok:['game-1']}},
    modifyRows:(_,rows)=>rows.map(r=>[...r,58])});
  const result=await runPicks(s.args);
  assert.equal(result.accepted,1);assert.equal(s.calls.length,1);
  assert.equal(s.calls[0].claim.key,claimKey(day,'muse',['game-1'])+':score');
  assert.equal(s.writes.find(w=>w.action==='finish').body.accepted[0].winnerProbability,.58);
});
test('the authenticated single-game list changes only the requested provider and never authorizes new slots',async()=>{
  const board={day,games:[],picks:[all('grok','game-4')],available:{grok:['game-1','game-2','game-3','game-4'],openai:['game-1']},
    single:{grok:['game-1','game-2','game-4','game-5'],openai:['game-1'],neon:['game-2']}};
  const s=setup({count:5,board,modifyRows:(p,rows)=>rows.map(r=>r[0]==='game-3'?r:
    [r[0],'DEF',105,'ABC',102,r[5],r[4],1,0,57])});
  const result=await runPicks(s.args);
  assert.equal(result.accepted,4);assert.equal(result.alreadyFiled,1);
  assert.deepEqual(s.calls.map(c=>c.provider+':'+c.ids.join(',')).sort(),
    ['grok:game-1','grok:game-2','grok:game-3','openai:game-1']);
  for(const c of s.calls){
    assert.equal(c.claim.key,claimKey(day,c.provider,c.ids)+(c.ids[0]==='game-3'?'':c.provider==='grok'?':score:single:json':':score:single'));
    const f=s.writes.find(w=>w.action==='finish'&&w.body.key===c.claim.key);
    assert.equal(f.body.receipt.requestSha256,c.claim.requestSha256);
    assert.equal(f.body.accepted[0].winner,c.ids[0]==='game-3'?'ABC':'DEF');
  }
});
test('all five agents make one paid call per claimed batch with private receipt handoff, bounded concurrency and deterministic keys',async()=>{
  const s=setup({count:17}),r=await runPicks(s.args);
  assert.equal(r.complete,true);assert.equal(r.accepted,85);assert.equal(r.jobs.length,29);assert.equal(r.claimed,29);
  assert.equal(s.calls.length,29);assert.ok(s.stats.peak<=3);assert.equal(s.stats.overlap,false);
  assert.ok(s.calls.every(c=>c.ids.length<=(c.provider==='grok'?2:4)));
  assert.equal(new Set(s.calls.flatMap(c=>c.ids.map(id=>c.provider+id))).size,85);
  for (const c of s.calls) {
    assert.equal(c.claim.provider,c.provider);assert.equal(c.claim.kind,'picks');
    assert.deepEqual(c.claim.slots,[...c.ids].sort());
    assert.equal(c.claim.key,claimKey(day,c.provider,[...c.ids].reverse()));
    const {body:f}=s.writes.find(w=>w.action==='finish'&&w.body.key===c.claim.key);
    assert.equal(f.receipt.requestSha256,c.claim.requestSha256);
    assert.equal(hashes(Buffer.from(f.rawBase64,'base64')),f.receipt.receiptSha256);
    assert.equal(f.accepted.length,c.ids.length);assert.ok(c.claim.maxCents*10000>=f.receipt.maxCostMicros);
  }
  assert.ok(!/test-credential|rawBase64|ABC has won|providerResponseId/.test(JSON.stringify(r)));
  const replay=setup({fixtures:slate(17).reverse()});
  const again=await runPicks(replay.args);
  assert.deepEqual(again.jobs.map(j=>j.key),r.jobs.map(j=>j.key));
});
test('published terminal forecasts and DB picks deduplicate dot/openai, preserving market-only gaps',async()=>{
  const s=setup({board:{picks:[all('claude','game-1'),all('neon','game-1')],games:[{id:'game-1',
    picks:[{anchor:'dot',forecast:{team:'Away Team'}},{anchor:'muse',forecast:null,market:{kind:'spread'}},{anchor:'grok',forecast:{}}]}]}});
  const r=await runPicks(s.args);assert.equal(r.alreadyFiled,4);assert.equal(r.accepted,1);
  assert.equal(s.calls[0].provider,'muse');assert.equal(s.calls.length,1);assert.equal(r.complete,true);
  const done=setup({board:{picks:PROVIDERS.map(p=>all(p,'game-1')),games:[]}});
  assert.equal((await runPicks(done.args)).complete,true);assert.equal(done.writes.length,0);
});
test('explicit allowlists are exclusive and blank or invalid lists authorize nothing',async()=>{
  for (const available of [{dot:['game-1']},[all('dot','game-1')],{'game-1':['openai']},['game-1:dot']]) {
    const s=setup({board:{picks:[],games:[],available}}),r=await runPicks(s.args);
    assert.deepEqual(s.calls.map(c=>c.provider),['openai']);assert.equal(r.remaining,4);assert.equal(r.complete,false);
  }
  for (const available of [[],null,{},true,undefined]) {
    const s=setup({board:{picks:[],games:[],available}});
    assert.equal((await runPicks(s.args)).status,'blocked');assert.equal(s.writes.length,0);
  }
});
test('when five forecasts cannot fit, cover all blank games before finishing partial games',async()=>{
  const expensive=Object.fromEntries(PROVIDERS.map(p=>[p,{...pricing[p],requestMicros:p==='grok'?2_975_000:2_990_000}]));
  const s=setup({count:12,pricing:expensive}),r=await runPicks(s.args);
  assert.equal(r.reservedCents,1500);assert.equal(r.claimed,5);assert.equal(r.accepted,20);assert.equal(r.status,'partial');
  assert.equal(new Set(s.calls.flatMap(c=>c.ids)).size,12);
  assert.equal(new Set(s.calls.flatMap(c=>c.ids.map(id=>c.provider+id))).size,20);
  assert.equal(r.initiallyEmpty,12);assert.equal(r.plannedFirstPicks,12);
  assert.ok(s.calls.every(c=>c.claim.maxCents===300));
  const small=setup({count:3,board:{picks:PROVIDERS.slice(1).map(p=>all(p,'game-1')),games:[],remainingPickCents:1}});
  const z=await runPicks(small.args);
  assert.equal(z.claimed,1);assert.equal(z.reservedCents,1);assert.deepEqual(small.calls[0].ids,['game-2','game-3']);
  assert.equal(z.plannedFirstPicks,2);
  const zero=setup({board:{picks:[],games:[],remainingPickCents:0}});
  assert.equal((await runPicks(zero.args)).status,'blocked');assert.equal(zero.writes.length,0);
});
test('unavailable key or model price never falls back to a different agent, model or environment',async()=>{
  const s=setup({env:{[KEYS.neon]:'test-neon',[KEYS.openai]:'test-openai'},pricing:{openai:{...pricing.openai,model:'gpt-6.2-sol'},
    neon:{model:MODELS.neon,verifiedUntil:now+86400000,includesWorstCase:true,inputUsdPerMillion:2,outputUsdPerMillion:7}}});
  const r=await runPicks(s.args);assert.equal(r.accepted,1);assert.equal(r.status,'partial');assert.equal(s.calls[0].provider,'neon');
  assert.ok(r.issues.some(x=>x.provider==='openai'&&x.code==='unverified_pricing'));
  const none=setup({pricing:null});assert.equal((await runPicks(none.args)).status,'blocked');assert.equal(none.writes.length,0);
});
test('a declined, unacknowledged or duplicate claim cannot dispatch',async()=>{
  for (const denial of [{ok:false,code:'duplicate'},{ok:false,code:'budget'},{ok:true},{ok:false,claimed:true},'throw']) {
    const s=setup({writer:async()=>{if (denial==='throw') throw Error('unknown');return denial;}});
    const r=await runPicks(s.args);assert.equal(s.calls.length,0);assert.equal(r.claimed,0);assert.equal(r.complete,false);
    assert.ok(s.writes.every(w=>w.action==='claim'));
  }
});
test('two simultaneous workers can only buy the same durable slot once',async()=>{
  const locks=new Set();
  const writer=async(action,body)=>{
    if (action!=='claim') return;
    const keys=body.slots.map(id=>body.provider+'|'+id);
    if (keys.some(key=>locks.has(key))) return {ok:false,code:'duplicate'};
    keys.forEach(k=>locks.add(k));
  };
  const a=setup({count:5,writer}),b=setup({count:5,writer});
  const results=await Promise.all([runPicks(a.args),runPicks(b.args)]);
  assert.equal(locks.size,25);assert.equal(a.calls.length+b.calls.length,11);
  assert.equal(results[0].accepted+results[1].accepted,25);
});
test('partial and omitted rows are persisted as failures of coverage without an in-wave retry',async()=>{
  const s=setup({count:4,modifyRows:(p,rows)=>p==='grok'?[]:p==='claude'?rows.slice(1):rows});
  const r=await runPicks(s.args);assert.equal(r.accepted,15);assert.equal(r.rejected,5);assert.equal(Object.values(r.rejectionCounts).reduce((a,b)=>a+b,0),5);assert.equal(r.remaining,5);
  assert.equal(r.ok,false);assert.equal(s.calls.length,6);
  const grok=s.writes.filter(w=>w.action==='finish'&&w.body.provider==='grok');
  assert.equal(grok.length,2);assert.ok(grok.every(w=>w.body.rejected.length===2&&!w.body.accepted.length));
});
test('a slow Grok call does not stall independent agents or overlap a second Grok call',async()=>{
  const waiting=Promise.withResolvers(),reached=Promise.withResolvers();
  const s=setup({count:8,respond:async p=>{
    if(p==='grok') await waiting.promise;
    if(p==='neon') reached.resolve();
  }});
  const task=runPicks(s.args);
  let timeout;
  try {
    await Promise.race([reached.promise,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('stalled')),2000);})]);
    assert.equal(s.calls.filter(c=>c.provider==='grok').length,1);
  } finally {clearTimeout(timeout);waiting.resolve();}
  assert.equal((await task).accepted,40);
  assert.ok(s.stats.peak<=3);assert.equal(s.stats.overlap,false);
});
test('the shared run deadline leaves unclaimed work for another tick and seals active receipts',async()=>{
  let clock=now;
  const s=setup({count:8,now:()=>clock,claimDeadline:now+1000,respond:async()=>{clock=now+1000;}});
  const result=await runPicks(s.args);
  assert.equal(result.claimed,3);
  assert.equal(result.accepted,10);
  assert.equal(s.writes.filter(w=>w.action==='finish').length,3);
  assert.ok(result.issues.some(i=>i.code==='run_deadline'));
  assert.equal(result.remaining,30);
});
test('unfunded provider stops once and records a failure without blocking independent siblings',async()=>{
  const s=setup({count:9,respond:async p=>p==='neon'?new Response('',{status:402}):null});
  const r=await runPicks(s.args);
  assert.equal(s.calls.filter(c=>c.provider==='neon').length,1);assert.equal(r.accepted,36);
  const failed=s.writes.filter(w=>w.action==='fail');
  assert.equal(failed.length,1);assert.equal(failed[0].body.code,'provider_http_402');assert.equal(r.status,'partial');
});
test('unknown completion never overwrites a receipt with fail or causes another purchase',async()=>{
  const s=setup({count:9,writer:async action=>{if (action==='finish') throw Error('uncertain write');}});
  const r=await runPicks(s.args);assert.equal(r.accepted,0);assert.equal(r.claimed,3);
  assert.equal(s.calls.length,3);assert.ok(r.jobs.every(j=>j.status==='finish_unknown'));
  assert.ok(!s.writes.some(w=>w.action==='fail'));
});
test('rechecks pregame eligibility after durable claim and never buys a stale forecast',async()=>{
  let clock=now;
  const s=setup({now:()=>clock,writer:async action=>{if (action==='claim') clock=Date.parse(later)-60_000;}});
  const r=await runPicks(s.args);assert.equal(s.calls.length,0);assert.equal(r.complete,false);
  assert.ok(s.writes.some(w=>w.action==='fail'&&w.body.code==='ineligible_batch'));
});
test('no false success for an empty slate and no dispatch for duplicate or mismatched input',async()=>{
  const s=setup({count:0});assert.equal((await runPicks(s.args)).status,'empty');assert.equal(s.calls.length,0);
  await assert.rejects(()=>runPicks({...s.args,fixtures:[fixture(),fixture()]}),/duplicate/);
  await assert.rejects(()=>runPicks({...s.args,board:{day:'wrong',games:[],picks:[]}}),/invalid_run_inputs/);
  await assert.rejects(()=>runPicks({...s.args,board:{games:[],picks:[],remainingPickCents:-1}}),/remaining_budget/);
});

function limitedSlate(count,options={}){
  const board={picks:[],games:[],remainingPickCents:10,day,
    available:Object.fromEntries(PROVIDERS.map(p=>[p,slate(count).map(f=>f.id)]))};
  const s=setup({count,board,refreshBoard:async()=>({...board,remainingPickCents:9}),...options});
  return s;
}
test('confirmed savings fund only untouched pairs in the same run, for at most three rounds',async()=>{
  const s=limitedSlate(8),r=await runPicks(s.args);
  assert.equal(r.rounds,3);assert.equal(r.accepted,40);assert.equal(r.complete,true);
  assert.equal(r.issues.some(i=>i.code==='budget'),false);
  assert.equal(new Set(s.calls.flatMap(c=>c.ids.map(id=>c.provider+id))).size,40);
  const big=limitedSlate(20),limited=await runPicks(big.args);
  assert.equal(limited.rounds,3);assert.equal(limited.complete,false);
  assert.ok(limited.issues.some(i=>i.code==='budget'&&i.unplanned>0));
});
test('a fresh balance and allowlist constrain subsequent rounds, with no speculative credit',async()=>{
  for (const update of [{remainingPickCents:0},{available:{}},{picks:slate(8).flatMap(f=>PROVIDERS.map(p=>all(p,f.id)))}]){
    const s=limitedSlate(8);
    const r=await runPicks({...s.args,refreshBoard:async()=>({...s.args.board,...update})});
    assert.equal(r.rounds,1);assert.equal(r.accepted,20);
    assert.equal(r.plannedFirstPicks,8);assert.ok(r.reservedCents<=10);
  }
  const bad=limitedSlate(8,{refreshBoard:async()=>({day,picks:[],remainingPickCents:NaN})});
  await assert.rejects(()=>runPicks(bad.args),/invalid_refreshed_board/);
  assert.equal(bad.calls.length,7);
});
test('funding rounds never retry a failed provider, a partial answer or an unknown completion',async()=>{
  const s=limitedSlate(8,{respond:async p=>p==='neon'?new Response('',{status:402}):null,
    modifyRows:(p,rows)=>p==='grok'?rows.slice(0,1):rows});
  const r=await runPicks(s.args);
  assert.equal(r.rounds,3);assert.equal(s.calls.filter(c=>c.provider==='neon').length,1);
  const ids=s.calls.flatMap(c=>c.ids.map(id=>c.provider+id));
  assert.equal(new Set(ids).size,ids.length);assert.ok(r.rejected>0);
  const unknown=limitedSlate(8,{writer:async(a,b)=>{if(a==='finish'&&b.provider==='grok')throw Error('lost')},
    refreshBoard:async()=>assert.fail('cannot replan after lost acknowledgment')});
  const u=await runPicks(unknown.args);assert.equal(u.rounds,1);assert.ok(u.issues.some(i=>i.code==='dispatch_stopped'));
});

test('a 57-game slate clears in bounded rounds when signed receipts release enough balance',async()=>{
  const {PRICES}=await import('./prices.mjs');
  const s=limitedSlate(57,{pricing:PRICES,now:Date.parse('2026-12-16T21:30:00Z')});
  s.args.board.remainingPickCents=733;
  let micros=7330000,refreshes=0;
  const reserved=new Map();
  const write=s.args.write;
  s.args.write=async(a,b)=>{
    if(a==='claim'){
      assert.ok(b.maxCents*10000<=micros);
      reserved.set(b.key,b.maxCents*10000);micros-=b.maxCents*10000;
    }
    if(a==='finish'){
      const bound=reserved.get(b.key);
      assert.ok(b.receipt.costMicros<=bound);
      micros+=bound-b.receipt.costMicros;reserved.delete(b.key);
    }
    return write(a,b);
  };
  s.args.refreshBoard=async()=>{
    assert.equal(reserved.size,0);refreshes++;
    if(refreshes===1)assert.equal(new Set(s.calls.flatMap(c=>c.ids)).size,57);
    const picks=s.writes.filter(w=>w.action==='finish').flatMap(w=>w.body.accepted);
    return {...s.args.board,picks,remainingPickCents:Math.floor(micros/10000)};
  };
  const r=await runPicks(s.args);
  assert.equal(r.accepted,285);assert.equal(r.complete,true);assert.ok(micros>=0);
  assert.ok(refreshes>=1&&refreshes<=2);
  assert.equal(new Set(s.calls.flatMap(c=>c.ids.map(id=>c.provider+id))).size,285);
});

test('100 mixed games spread first coverage across agents without borrowing against future receipts',async()=>{
  const {PRICES}=await import('./prices.mjs');
  const ids=slate(100).map(f=>f.id),short=ids.filter((_,i)=>i%5===0);
  const board={day,games:[],picks:[],remainingPickCents:904,
    scoreOnly:Object.fromEntries(PROVIDERS.map(p=>[p,short])),
    available:Object.fromEntries(PROVIDERS.map(p=>[p,ids]))};
  const s=setup({count:100,board,pricing:PRICES,now:Date.parse('2026-12-16T21:30:00Z'),
    modifyRows:(_,rows)=>rows.map(r=>short.includes(r[0])?[...r,55]:r)});
  const r=await runPicks(s.args);
  assert.equal(r.gamesWithPicks,100);
  assert.equal(r.rejected,0);
  assert.ok(r.reservedCents<=board.remainingPickCents);
  assert.ok(r.byProvider.grok.claimed<30,'avoid queuing every game behind one provider');
  assert.ok(PROVIDERS.every(p=>r.byProvider[p].accepted>0));
  assert.ok(s.stats.peak<=3&&!s.stats.overlap);
  assert.ok(s.calls.every(c=>c.ids.every(id=>short.includes(id)===short.includes(c.ids[0]))));
});
test('a partial 100-game slate fills all 415 gaps across signed readbacks and preserves existing picks',async()=>{
  const {PRICES}=await import('./prices.mjs');
  const ids=slate(100).map(f=>f.id),filed=PROVIDERS.flatMap(p=>ids.slice(0,p==='grok'?53:8).map(id=>all(p,id)));
  const short=ids.filter((_,i)=>i%5===0),pairs=new Set(filed.map(p=>p.anchor+':'+p.fixtureId));
  let balance=7570000;
  const holds=new Map();
  const s=limitedSlate(100,{pricing:PRICES,now:Date.parse('2026-12-16T21:30:00Z'),
    modifyRows:(_,rows)=>rows.map(r=>short.includes(r[0])?[...r,55]:r),
    writer:async(a,b)=>{
      if(a==='claim'){
        for(const id of b.slots){
          const key=b.provider+':'+id;
          assert.ok(!pairs.has(key));pairs.add(key);
        }
        balance-=b.maxCents*10000;assert.ok(balance>=0);
        holds.set(b.key,b.maxCents*10000);
      }else if(a==='finish'){
        balance+=holds.get(b.key)-b.receipt.costMicros;holds.delete(b.key);
        filed.push(...b.accepted);
      }
    }});
  const board=()=>({day,games:[],picks:[...filed],remainingPickCents:Math.floor(balance/10000),
    scoreOnly:Object.fromEntries(PROVIDERS.map(p=>[p,short])),
    available:Object.fromEntries(PROVIDERS.map(p=>[p,ids.filter(id=>!pairs.has(p+':'+id))]))});
  for(let pass=0;pass<3&&filed.length<500;pass++){
    const r=await runPicks({...s.args,board:board(),refreshBoard:async()=>{assert.equal(holds.size,0);return board();}});
    assert.equal(r.rejected,0);
    assert.ok(r.rounds<=3);
  }
  assert.equal(holds.size,0);assert.equal(filed.length,500);assert.equal(pairs.size,500);
  assert.equal(s.calls.flatMap(c=>c.ids).length,415);
});
test('an empty game with a single authorized anchor takes priority over the last missing slot elsewhere',async()=>{
  const board={picks:PROVIDERS.slice(1).map(p=>all(p,'game-1')),games:[],remainingPickCents:1,
    available:{openai:['game-1'],muse:['game-2']}};
  const s=setup({count:2,board}),r=await runPicks(s.args);
  assert.deepEqual(s.calls.map(c=>[c.provider,c.ids]),[['muse',['game-2']]]);
  assert.equal(r.initiallyEmpty,1);assert.equal(r.plannedFirstPicks,1);assert.equal(r.complete,false);
  assert.equal(r.gamesWithPicks,2);assert.equal(r.gamesWithoutPicks,0);
});
test('a first provider returning no usable rows permits a different anchor only after a fresh readback',async()=>{
  const board={day,picks:[],games:[],remainingPickCents:1,available:{muse:['game-1'],openai:['game-1']}};
  let reads=0,first;
  const s=setup({board,modifyRows:(p,rows)=>{first??=p;return p===first?[]:rows;},
    refreshBoard:async()=>{reads++;return board;}});
  const r=await runPicks(s.args);
  assert.equal(reads,1);assert.equal(r.rounds,2);
  assert.equal(r.accepted,1);assert.equal(r.rejected,1);assert.equal(r.plannedFirstPicks,1);
  assert.equal(new Set(s.calls.map(c=>c.provider)).size,2);
});
test('a locked empty game cannot trigger an unapproved fallback or be counted as planned',async()=>{
  const s=setup({count:2,board:{picks:[],games:[],available:{muse:['game-1']},remainingPickCents:1}});
  const r=await runPicks(s.args);
  assert.equal(r.initiallyEmpty,2);assert.equal(r.plannedFirstPicks,1);
  assert.equal(r.gamesWithPicks,1);assert.equal(r.gamesWithoutPicks,1);
  assert.deepEqual(s.calls.map(c=>c.ids),[['game-1']]);
});

test('larger slates pace Grok and Neon while preserving the original models, signed body and output ceilings',async()=>{
  const s=setup({count:5,respond:async(p,req)=>{
    const body=JSON.parse(req.body);
    if(p==='neon')assert.equal(body.generationConfig.thinkingConfig.thinkingLevel,'LOW');
    else assert.equal((body.output_config??body.reasoning).effort,p==='grok'?'low':'high');
    if(p==='grok')assert.equal(body.max_output_tokens,5120);
  }});
  assert.equal((await runPicks(s.args)).accepted,25);
  assert.ok(s.calls.every(x=>x.claim.provider===x.provider));
});
test('only an acknowledged hold on the authentic Neon response can request a later independent assessment',async()=>{
  for(const ack of [{ok:true,quarantined:true,reviewable:true},{ok:true,quarantined:true,reviewable:false},{ok:false}]){
    const raw={modelVersion:MODELS.neon,responseId:'neon_private',usageMetadata:{promptTokenCount:123,
      thoughtsTokenCount:3000,candidatesTokenCount:67,totalTokenCount:3000},candidates:[{finishReason:'MAX_TOKENS'}]};
    const s=setup({count:8,respond:async p=>p==='neon'?Response.json(raw):null,
      writer:async(action,body)=>{if(action==='fail'){
        assert.equal(body.code,'unverified_usage');
        assert.equal(body.receipt.receiptSha256,hashes(JSON.stringify(raw)));
        assert.equal(body.usageProblem,'inconsistent_total');
        assert.deepEqual(JSON.parse(Buffer.from(body.rawBase64,'base64')),raw);
        return ack;
      }}});
    const summary=await runPicks(s.args);
    assert.equal(s.calls.filter(c=>c.provider==='neon').length,1);
    assert.ok(!s.writes.some(w=>w.action==='finish'&&w.body.provider==='neon'));
    assert.doesNotMatch(JSON.stringify(summary),/neon_private|rawBase64|thoughtsTokenCount/);
    const failed=summary.jobs.find(j=>j.code==='unverified_usage');
    assert.equal(failed.status,ack.ok?'failed':'fail_unknown');
    assert.equal(failed.recheckAt,ack.reviewable?now+905000:undefined);
    assert.equal(failed.usageProblem,ack.quarantined?'inconsistent_total':undefined);
    if(ack.ok)assert.equal(summary.accepted,32);
    else assert.ok(summary.issues.some(i=>i.code==='dispatch_stopped'));
  }
});

test('a partial board can finish in smaller signed rounds when no whole game reservation fits',async()=>{
  const {PRICES}=await import('./prices.mjs');
  const ids=slate(4).map(f=>f.id);
  const board={day,games:[],remainingPickCents:65,picks:ids.map(id=>all('muse',id)),
    available:Object.fromEntries(PROVIDERS.map(p=>[p,ids]))};
  const run=async(remove)=>{
    let reads=0,balance=65;
    const s=setup({count:4,board,pricing:PRICES,now:Date.parse('2026-12-16T21:30:00Z'),
      writer:async(a,b)=>{
        if(a==='claim'){
          balance-=b.maxCents;
          assert.ok(balance>=0,'never spend unconfirmed headroom');
        }
      },
      refreshBoard:async()=>{
        const picks=board.picks.concat(s.writes.filter(w=>w.action==='finish').flatMap(w=>w.body.accepted));
        reads++;
        balance=remove==='budget'?0:board.remainingPickCents-reads*5;
        return {...board,picks,remainingPickCents:balance,available:remove==='permissions'?{}:board.available};
      }});
    const r=await runPicks(s.args);
    assert.ok(reads>0);
    assert.ok(s.calls.every(c=>c.provider!=='muse'));
    const pairs=s.calls.flatMap(c=>c.ids.map(id=>c.provider+'/'+id));
    assert.equal(new Set(pairs).size,pairs.length);
    return r;
  };
  const r=await run();
  assert.equal(r.complete,true);assert.equal(r.alreadyFiled,4);assert.equal(r.accepted,16);
  assert.ok(r.rounds>=2&&r.rounds<=3);
  for(const remove of ['budget','permissions']){
    const stopped=await run(remove);
    assert.equal(stopped.rounds,1);assert.equal(stopped.complete,false);
    assert.ok(stopped.accepted>0&&stopped.accepted<16);
  }
});
test('partial-board fallback still needs an affordable quote and individual slot permission',async()=>{
  const picks=[all('muse','game-1')],games=[];
  const board={picks,games,remainingPickCents:1,available:{grok:['game-1'],openai:['game-1'],claude:['game-1']}};
  const s=setup({board}),r=await runPicks(s.args);
  assert.equal(r.accepted,1);assert.equal(r.reservedCents,1);
  assert.ok(['openai','claude'].includes(s.calls[0].provider));
  const tight=setup({board:{...board,available:{grok:['game-1'],muse:['game-1']}}});
  assert.equal((await runPicks(tight.args)).claimed,0);
  assert.equal(tight.writes.length,0);
});
