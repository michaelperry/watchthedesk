import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PROVIDERS,MODELS,KEYS,planBatches,quoteBatch,collectBatch} from './collect.mjs';

const datePT='2026-12-16', now=Date.parse('2026-12-16T15:00:00Z');
const base={id:'nba-1',awayCode:'AAA',homeCode:'BBB',league:'NBA',startsAt:'2026-12-17T02:00:00Z',
  facts:['AAA won five straight games.','BBB is unbeaten at home.'],sources:['https://example.org/schedule']};
const fixtures=[base], two=[base,{...base,id:'nba-2'}];
const row=['nba-1','AAA',114,109,'AAA has won five straight games.','BBB remains unbeaten at home.',0,1];
// Prices and model responses throughout this file are synthetic test fixtures.
const pricing=Object.fromEntries(PROVIDERS.map(p=>[p,{model:MODELS[p],inputUsdPerMillion:2.5,
  outputUsdPerMillion:9.25,verifiedAt:'2026-12-15T00:00:00Z',validUntil:'2026-12-18T00:00:00Z',requestMicros:500}]));
const bodyFor=(provider,rows=[row])=>{
  const text=typeof rows==='string'?rows:JSON.stringify(rows);
  const raw={model:MODELS[provider],id:'request-1',usage:{input_tokens:237,output_tokens:97}};
  if (provider==='neon') return {modelVersion:MODELS.neon,responseId:'response+1=',
    usageMetadata:{promptTokenCount:237,candidatesTokenCount:67,thoughtsTokenCount:30,totalTokenCount:334},
    candidates:[{finishReason:'STOP',content:{parts:[{thought:true,text:'omitted'},{text}]}}]};
  if (provider==='claude') return {...raw,stop_reason:'end_turn',content:[{type:'text',text}]};
  return {...raw,status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]};
};
const opts=(provider='openai',changes={})=>({provider,fixtures,datePT,now,pricing,apiKey:'fixture-test-only',
  maxCostMicros:provider==='grok'?200_000:100_000,fetchImpl:async()=>Response.json(bodyFor(provider)),...changes});
const withRows=(rows,changes={})=>collectBatch(opts('openai',{fetchImpl:async()=>Response.json(bodyFor('openai',rows)),...changes}));

test('two games per Grok request, four for others, Pacific midnight, only missing pairs, no late dispatch',()=>{
  const slate=Array.from({length:17},(_,i)=>({...base,id:'game-'+i}));
  const plans=planBatches({datePT,fixtures:slate,now});
  assert.equal(plans.length,29);
  assert.deepEqual(plans.filter(p=>p.provider==='grok').map(p=>p.fixtures.length),[2,2,2,2,2,2,2,2,1]);
  assert.throws(()=>quoteBatch(opts('grok',{fixtures:slate.slice(0,3)})),/ineligible_batch/);
  assert.equal(new Set(plans.flatMap(p=>p.fixtures.map(f=>p.provider+':'+f.fixtureId))).size,85);
  assert.ok(plans.every(p=>p.fixtures.length<=4));
  assert.deepEqual(plans.slice(0,5).map(p=>p.provider),PROVIDERS);
  const repair=planBatches({datePT,fixtures:slate,now,missing:{openai:['game-0'],claude:['game-2','game-2']}});
  assert.deepEqual(repair.map(p=>[p.provider,p.fixtures[0].fixtureId]),[['openai','game-0'],['claude','game-2']]);
  assert.deepEqual(planBatches({datePT,fixtures,now:Date.parse(base.startsAt)-120_000}),[]);
  assert.throws(()=>planBatches({datePT,fixtures,now,missing:{muse:['wrong-fixture']}}),/invalid_missing_map/);
  assert.throws(()=>planBatches({datePT,fixtures:fixtures.concat(fixtures),now}),/duplicate/);
  assert.throws(()=>planBatches({datePT:'2026-12-17',fixtures,now}),/identity/);
});
test('production schedule variants, DST, typed sources and bounded prompts',()=>{
  for (const league of ['NBA','NHL','NFL','NCAA men’s basketball','NCAA football','NCAAM','NCAAF']) {
    assert.equal(planBatches({datePT,fixtures:[{...base,league}],now}).length,5);
  }
  assert.equal(planBatches({datePT:'2027-03-14',fixtures:[{...base,startsAt:'2027-03-15T06:59:00Z'}],now}).length,5);
  for (const change of [{sources:['http://example.org']},{facts:['Only one fact']},{facts:['repeat','repeat']},
    {league:'UFC'},{startsAt:'2026-02-31T17:00:00Z'},{awayCode:'BBB'},{id:'invalid id'},{id:'bad',fixtureId:'other'}]) {
    assert.throws(()=>planBatches({datePT,fixtures:[{...base,...change}],now}));
  }
  const huge={...base,facts:Array.from({length:8},(_,i)=>String(i)+'x'.repeat(799))};
  assert.throws(()=>planBatches({datePT,fixtures:[huge],now}),/fixture_too_large/);
  const packed=two.map(f=>({...f,facts:huge.facts.slice(0,4)}));
  assert.equal(planBatches({datePT,fixtures:packed,now}).length,10);
});
for (const provider of PROVIDERS) test(provider+' verifies model, usage, native finish status and stores exact receipt',async()=>{
  let calls=0,saved=0;
  const raw=JSON.stringify(bodyFor(provider)),digest=createHash('sha256').update(raw).digest('hex');
  const config=opts(provider,{
    fetchImpl:async(url,req)=>{
      calls++;
      assert.match(url,/^https:\/\//);
      assert.equal(req.redirect,'error');
      assert.equal(req.method,'POST');
      assert.ok(Object.values(req.headers).some(v=>v.includes('fixture-test-only')));
      assert.ok(!req.body.includes('fixture-test-only'));
      const b=JSON.parse(req.body);
      if(provider==='openai') assert.equal(b.model,'gpt-6.3-astra');
      if(provider==='neon') assert.equal(b.generationConfig.thinkingConfig.thinkingLevel,'HIGH');
      else assert.equal((provider==='claude'?b.output_config:b.reasoning).effort,'high');
      assert.equal(b.max_output_tokens??b.max_tokens??b.generationConfig.maxOutputTokens,provider==='grok'?5120:provider==='neon'?6912:provider==='muse'?5632:4272);
      assert.ok(req.body.includes('counterpoint'));
      assert.ok(req.body.includes('nba-1'));
      assert.ok(!req.body.includes('example.org'));
      return new Response(raw);
    },
    saveRawReceipt:async(bytes,meta)=>{saved++; assert.equal(meta.receiptSha256,digest);assert.equal(bytes.toString(),raw);}
  });
  assert.ok(KEYS[provider]);
  const quote=quoteBatch(config);
  const result=await collectBatch({...config,...quote});
  assert.equal(calls,1);assert.equal(saved,1);
  assert.equal(result.complete,true);
  assert.equal(result.receipt.inputTokens,237);assert.equal(result.receipt.outputTokens,97);
  assert.equal(result.receipt.costMicros,Math.ceil(237*2.5)+Math.ceil(97*9.25)+500);
  assert.ok(result.receipt.costMicros<=quote.maxCostMicros);
  assert.equal(result.accepted[0].anchor,provider);assert.equal(result.accepted[0].receiptSha256,digest);
  assert.equal(result.accepted[0].counterpoint,row[5]);
  assert.equal(result.accepted[0].fixtureId,base.id);
  assert.equal(result.accepted[0].model,MODELS[provider]);
  assert.equal(result.accepted[0].winner,'AAA');
  assert.deepEqual(result.accepted[0].sources,base.sources);
  assert.deepEqual(result.accepted[0].factIndices,[0,1]);
  assert.ok(!JSON.stringify(result).includes('fixture-test-only'));
});
test('Grok has three minutes only with a price card covering the full timeout',async()=>{
  const valid=opts('grok',{timeoutMs:180_000});
  assert.equal((await collectBatch(valid)).accepted.length,1);
  await assert.rejects(collectBatch({...valid,timeoutMs:180_001}),/invalid_runtime/);
  await assert.rejects(collectBatch({...valid,pricing:{...pricing.grok,validUntil:new Date(now+175_000).toISOString()}}),/unverified_pricing/);
  await assert.rejects(collectBatch(opts('openai',{timeoutMs:75_001})),/invalid_runtime/);
});
test('a slow Grok request can still finish after 150 seconds but never waits through kickoff',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const testRequest=(untilStart,delay)=>{
    let calls=0,elapsed=0;
    const pending=collectBatch(opts('grok',{now:()=>now+elapsed,
      fixtures:[{...base,startsAt:new Date(now+untilStart).toISOString()}],
      fetchImpl:async(url,init)=>{
        calls++;
        await new Promise((resolve,reject)=>{
          setTimeout(resolve,delay);
          init.signal.addEventListener('abort',()=>reject(Error('aborted')));
        });
        return Response.json(bodyFor('grok'));
      }}));
    elapsed=delay;t.mock.timers.tick(delay);
    assert.equal(calls,1);return pending;
  };
  assert.equal((await testRequest(400000,160000)).accepted.length,1);
  await assert.rejects(testRequest(400000,180001),/provider_timeout/);
  await assert.rejects(testRequest(130000,116000),/provider_timeout/);
});
test('one-game assessments are isolated and verify both named teams, the winner, scores, evidence and probability',async()=>{
  const single=['grok','openai'],games=two.map(f=>({...f,single}));
  const plans=planBatches({datePT,fixtures:games,now});
  assert.equal(plans.filter(b=>b.provider==='muse').length,1);
  for(const p of single){
    const cfg=opts(p,{fixtures:[games[0]]}),quote=quoteBatch(cfg);
    assert.equal(plans.filter(b=>b.provider===p).length,2);
    assert.throws(()=>quoteBatch({...cfg,fixtures:games}),/ineligible_batch/);
    assert.notEqual(quote.requestSha256,quoteBatch(opts(p)).requestSha256);
    const get=rows=>collectBatch({...cfg,...quote,fetchImpl:async(url,r)=>{
      const payload=JSON.parse(r.body);
      assert.equal(payload.store,false);assert.match(payload.input,/winnerCode,winnerPoints,loserCode,loserPoints/);
      return Response.json(bodyFor(p,rows));
    }});
    const home=['nba-1','BBB',110,'AAA',103,row[5],row[4],1,0,58];
    const result=await get([home]);
    assert.equal(result.accepted[0].winner,'BBB');assert.equal(result.accepted[0].homeScore,110);
    assert.equal(result.accepted[0].awayScore,103);assert.equal(result.accepted[0].winnerProbability,.58);
    assert.equal(result.accepted[0].call.kind,'straight_up');
    assert.equal((await get([home.with(1,'AAA').with(3,'BBB')])).accepted[0].awayScore,110);
    for(const [answer,why] of [[home.with(4,111),'winner_mismatch'],[home.with(3,'BBB'),'winner_mismatch'],
      [home.with(1,'ZZZ'),'winner_mismatch'],[home.with(2,103),'invalid_score'],[home.with(9,101),'invalid_shape'],
      [home.with(8,1),'invalid_evidence'],[row,'invalid_shape'],[['nba-1','PASS','Insufficient evidence.'],'pass']])
      assert.equal((await get([answer])).rejected[0].reason,why);
    assert.equal((await get([home,home.with(0,'extra')])).accepted.length,0);
  }
});
test('all five agents are asked for every result and can submit an evidence-backed 50% lean',async()=>{
  for(const provider of PROVIDERS)for(const mode of ['full','scoreOnly','single']){
    const game=mode==='full'?base:{...base,[mode]:[provider]};
    const forecast=mode==='full'?[...row,50,'SU',null,null,null,null,'I expect a narrow five-point finish.']:
      mode==='scoreOnly'?[...row,50]:[...row.slice(0,3),'BBB',...row.slice(3),50];
    const cfg=opts(provider,{fixtures:[game]});
    let prompt;
    const result=await collectBatch({...cfg,...quoteBatch(cfg),fetchImpl:async(_,req)=>{
      prompt=req.body;
      return Response.json(bodyFor(provider,[forecast]));
    }});
    assert.match(prompt,/winner and projected score for every game/);
    assert.match(prompt,/50% confidence/);
    assert.doesNotMatch(prompt,/\bPASS\b/i);
    assert.deepEqual(result.rejected,[],provider+' '+mode);
    assert.equal(result.accepted[0].winnerProbability,.5);
  }
});

test('Grok single-game schema requires a prediction, binds IDs, distinct evidence and charged request bytes',async()=>{
  const game={...base,single:['grok'],facts:[...base.facts,base.facts[0].toUpperCase()]};
  const config=opts('grok',{fixtures:[game]}),quote=quoteBatch(config);
  let body;
  const answer=await collectBatch({...config,...quote,fetchImpl:async(_,r)=>{
    body=r.body;return Response.json(bodyFor('grok',[['nba-1','PASS','Missing evidence.']]));
  }});
  assert.equal(answer.rejected[0].reason,'pass');
  assert.equal(quote.requestSha256,createHash('sha256').update(body).digest('hex'));
  assert.equal(quote.maxInputTokens,Buffer.byteLength(body)+8192);
  const format=JSON.parse(body).text.format;
  assert.equal(format.type,'json_schema');assert.equal(format.schema.maxItems,1);
  const branches=format.schema.prefixItems[0].anyOf;
  assert.doesNotMatch(JSON.stringify(format),/PASS/);
  assert.deepEqual(branches.map(r=>r.prefixItems[7].const),[0,1,2]);
  assert.deepEqual(branches.map(r=>r.prefixItems[8].enum),[[1],[0,2],[1]]);
  for(const r of branches){
    assert.equal(r.minItems,10);assert.equal(r.maxItems,10);
    assert.equal(r.prefixItems[0].const,game.id);assert.deepEqual(r.prefixItems[1].enum,['AAA','BBB']);
  }
  for(const [p,f] of [['grok',base],['openai',{...game,single:['openai']}]]){
    await collectBatch(opts(p,{fixtures:[f],fetchImpl:async(_,r)=>{
      assert.equal(JSON.parse(r.body).text,undefined);
      return Response.json(bodyFor(p));
    }}));
  }
});
test('a longer Muse scorecard still requires an exact reservation and a complete response',async()=>{
  const games=Array.from({length:4},(_,i)=>({...base,id:'nba-'+(i+1)}));
  const config=opts('muse',{fixtures:games});
  const q=quoteBatch(config);
  assert.equal(q.maxOutputTokens,7168);
  const raw=bodyFor('muse',games.map(f=>row.with(0,f.id)));
  raw.usage.output_tokens=3100;
  const result=await collectBatch({...config,...q,fetchImpl:async()=>Response.json(raw)});
  assert.equal(result.accepted.length,4);
  const incomplete=await collectBatch({...config,...q,fetchImpl:async()=>Response.json({...raw,status:'incomplete'})});
  assert.equal(incomplete.accepted.length,0);
  assert.ok(incomplete.rejected.every(r=>r.reason==='incomplete_response'));
});
test('score-only requests are isolated, fully priced and still require scores, distinct evidence and confidence',async()=>{
  const games=[1,2,3,4].map(n=>({...base,id:'nba-'+n,scoreOnly:n<4?['muse']:[]}));
  const batches=planBatches({datePT,now,fixtures:games});
  assert.deepEqual(batches.filter(x=>x.provider==='muse').map(x=>x.fixtures.length),[2,1,1]);
  assert.deepEqual(batches.filter(x=>x.provider==='openai').map(x=>x.fixtures.length),[4]);
  const cfg=opts('muse',{fixtures:games.slice(0,1)}),quote=quoteBatch(cfg);
  assert.equal(quote.maxOutputTokens,8192);assert.notEqual(quote.requestSha256,quoteBatch(opts('muse')).requestSha256);
  assert.throws(()=>quoteBatch({...cfg,fixtures:[games[0],games[3]]}),/ineligible_batch/);
  const get=async answer=>collectBatch({...cfg,...quote,fetchImpl:async(_,r)=>{
    const {input,max_output_tokens}=JSON.parse(r.body);
    assert.equal(max_output_tokens,8192);assert.doesNotMatch(input,/spreadTeamOrSU|propPct/);
    return Response.json(bodyFor('muse',[answer]));
  }});
  const good=[...row,59],result=await get(good);
  assert.equal(result.accepted[0].call.kind,'straight_up');assert.equal(result.accepted[0].winnerProbability,.59);
  for(const [answer,reason] of [[good.with(7,0),'invalid_evidence'],[good.with(8,100),'invalid_shape'],
      [good.with(1,'BBB'),'winner_mismatch'],[['nba-1','PASS','Insufficient evidence.'],'pass']])
    assert.equal((await get(answer)).rejected[0].reason,reason);
});
test('Neon reserves its full combined thinking and answer ceiling before dispatch',async()=>{
  const games=Array.from({length:4},(_,i)=>({...base,id:'nba-'+(i+1)}));
  let calls=0;
  const config=opts('neon',{fixtures:games,fetchImpl:async(_,req)=>{
    calls++;
    const {generationConfig}=JSON.parse(req.body);
    assert.equal(generationConfig.maxOutputTokens,9216);
    assert.equal(generationConfig.thinkingConfig.thinkingLevel,'HIGH');
    const raw=bodyFor('neon',games.map(f=>row.with(0,f.id)));
    raw.usageMetadata={promptTokenCount:500,candidatesTokenCount:900,thoughtsTokenCount:3000,totalTokenCount:4400};
    return Response.json(raw);
  }});
  const q=quoteBatch(config);
  assert.equal(q.maxOutputTokens,9216);
  assert.equal(q.maxCostMicros,Math.ceil(q.maxInputTokens*2.5)+Math.ceil(9216*9.25)+500);
  await assert.rejects(()=>collectBatch({...config,maxCostMicros:q.maxCostMicros-1}),/reservation_too_small/);
  assert.equal(calls,0);
  const result=await collectBatch({...config,...q});
  assert.equal(calls,1);
  assert.equal(result.accepted.length,4);
  assert.equal(result.receipt.outputTokens,3900);
  assert.ok(result.receipt.costMicros<=q.maxCostMicros);
});
test('Neon accounts for all output using the tool-free total when the candidate count is absent',async()=>{
  const raw=bodyFor('neon');
  delete raw.usageMetadata.candidatesTokenCount;
  const result=await collectBatch(opts('neon',{fetchImpl:async()=>Response.json(raw)}));
  assert.equal(result.complete,true);
  assert.equal(result.receipt.outputTokens,97);
  assert.equal(result.receipt.costMicros,Math.ceil(237*2.5)+Math.ceil(97*9.25)+500);
});
test('Neon thinking-only truncation is metered exactly once and never published as a pick',async()=>{
  for (const counts of [{},{candidatesTokenCount:0}]) {
    const raw=bodyFor('neon');
    raw.usageMetadata={promptTokenCount:237,thoughtsTokenCount:6912,totalTokenCount:7149,...counts};
    raw.candidates=[{finishReason:'MAX_TOKENS'}];
    let attempts=0;
    const result=await collectBatch(opts('neon',{fetchImpl:async()=>{attempts++;return Response.json(raw);}}));
    assert.equal(attempts,1);
    assert.equal(result.complete,false);
    assert.equal(result.accepted.length,0);
    assert.equal(result.rejected[0].reason,'incomplete_response');
    assert.equal(result.receipt.outputTokens,6912);
    assert.equal(result.receipt.costMicros,Math.ceil(237*2.5)+Math.ceil(6912*9.25)+500);
  }
});
test('Neon rejects missing, contradictory, tool-bearing or over-limit usage without retrying',async()=>{
  for (const usage of [
    {promptTokenCount:237,thoughtsTokenCount:30},
    {promptTokenCount:237,thoughtsTokenCount:30,totalTokenCount:267},
    {promptTokenCount:237,thoughtsTokenCount:30,totalTokenCount:266},
    {promptTokenCount:237,thoughtsTokenCount:30,candidatesTokenCount:67,totalTokenCount:300},
    {promptTokenCount:237,thoughtsTokenCount:30,candidatesTokenCount:0,totalTokenCount:334},
    {promptTokenCount:237,thoughtsTokenCount:30,totalTokenCount:334,toolUsePromptTokenCount:3},
    {promptTokenCount:237,thoughtsTokenCount:30,totalTokenCount:7150}
  ]) {
    let attempts=0;
    const args=opts('neon',{fetchImpl:async()=>{
      attempts++;return Response.json({...bodyFor('neon'),usageMetadata:usage});
    }});
    await assert.rejects(()=>collectBatch(args),e=>e.dispatched===true &&
      ['unverified_usage','usage_exceeds_reservation'].includes(e.code) && !!e.receipt?.receiptSha256);
    assert.equal(attempts,1);
  }
});
test('zero picks cannot be green, valid siblings survive, omitted and unexpected rows are visible',async()=>{
  const zero=await withRows([]);assert.equal(zero.complete,false);assert.equal(zero.rejected[0].reason,'omitted');
  const partial=await withRows([row,['unknown']],{fixtures:two});
  assert.equal(partial.complete,false);assert.equal(partial.unexpectedRows,1);
  assert.equal(partial.accepted.length,1);assert.equal(partial.rejected[0].fixtureId,'nba-2');
  assert.equal((await withRows([row,row])).rejected[0].reason,'duplicate');
  assert.equal((await withRows([['nba-1','PASS','Not enough comparable evidence.']])).rejected[0].reason,'pass');
  assert.equal((await withRows('malformed')).rejected[0].reason,'invalid_response');
  assert.equal((await withRows([row],{fetchImpl:async()=>Response.json({...bodyFor('openai'),status:'incomplete'})})).rejected[0].reason,'incomplete_response');
});
test('invalid score, fabricated references, winner mismatch and malformed text are disqualified',async()=>{
  for (const [idx,bad,expected] of [[1,'BBB','winner_mismatch'],[2,109,'invalid_score'],[2,300,'invalid_score'],
    [3,-1,'invalid_score'],[3,2.5,'invalid_score'],[4,'<b>bad content</b>','invalid_explanation'],
    [5,row[4],'invalid_explanation'],[5,'','invalid_explanation'],[7,0,'invalid_evidence'],[7,2,'invalid_evidence']]) {
    const r=await withRows([row.with(idx,bad)]);assert.equal(r.rejected[0].reason,expected);assert.equal(r.accepted.length,0);
  }
  assert.equal((await withRows([row],{fixtures:[{...base,league:'NHL'}]})).rejected[0].reason,'invalid_score');
  const overtime=await withRows([row.with(2,1).with(3,0)],{fixtures:[{...base,league:'NHL'}]});
  assert.equal(overtime.complete,true);
});
test('fail closed before dispatch for stale, missing or mismatched prices, caps, changes and invalid credentials',async()=>{
  let n=0;
  const o=opts('muse',{fetchImpl:async()=>{n++;}});
  const q=quoteBatch(o),p=pricing.muse;
  assert.equal(q.maxCostMicros,Math.ceil(q.maxInputTokens*2.5)+Math.ceil(5632*9.25)+500);
  for (const change of [{pricing:undefined},{pricing:{...p,model:'other'}},{pricing:{...p,validUntil:'2026-12-16T15:00:10Z'}},
    {pricing:{...p,verifiedAt:'2026-12-17T01:00:00Z'}},{pricing:{...p,inputUsdPerMillion:0}},
    {pricing:{...p,outputUsdPerMillion:Infinity}},{pricing:{...p,requestMicros:-1}},{apiKey:''},
    {maxCostMicros:q.maxCostMicros-1},{maxCostMicros:undefined},{requestSha256:'changed'},{timeoutMs:75_001},
    {now:Date.parse(base.startsAt)-10},{fixtures:Array.from({length:5},(_,i)=>({...base,id:String(i)}))}]) {
    await assert.rejects(()=>collectBatch({...o,...change}),e=>e.dispatched===false);
  }
  assert.equal(n,0);
});
test('native identity, receipt ID, and numeric usage are mandatory; over-reservation usage is flagged',async()=>{
  for (const change of [{model:'wrong'},{id:''},{usage:{}},{usage:{input_tokens:-1,output_tokens:30}},
    {usage:{input_tokens:10,output_tokens:1,total_tokens:3}},{usage:{input_tokens:10,output_tokens:5633}}]) {
    await assert.rejects(()=>collectBatch(opts('muse',{fetchImpl:async()=>Response.json({...bodyFor('muse'),...change})})),
      e=>e.dispatched===true && Boolean(e.receipt?.receiptSha256));
  }
  const withCache=await collectBatch(opts('claude',{fetchImpl:async()=>Response.json({...bodyFor('claude'),usage:
    {input_tokens:10,output_tokens:30,cache_read_input_tokens:120,cache_creation_input_tokens:70}})}));
  assert.equal(withCache.receipt.inputTokens,200);
});
test('a lost response, storage failure, provider rejection or timeout makes one attempt and keeps the reservation',async()=>{
  for (const [code,respond] of [['provider_http_402',async()=>new Response('unavailable',{status:402})],
    ['provider_http_429',async()=>new Response('slow down',{status:429})],['provider_http_503',async()=>new Response('',{status:503})],
    ['provider_transport',async()=>{throw Error('do not leak private data');}],['provider_timeout',async()=>new Promise(()=>{})],
    ['oversized_response',async()=>new Response('x'.repeat(524289))],['invalid_provider_json',async()=>new Response('not json')]]) {
    let attempts=0;
    await assert.rejects(()=>collectBatch(opts('grok',{fetchImpl:async()=>{attempts++;return respond();},timeoutMs:100})),
      e=>e.dispatched===true && e.code===code && !e.message.includes('private'));
    assert.equal(attempts,1);
  }
  await assert.rejects(()=>collectBatch(opts('grok',{saveRawReceipt:async()=>{throw Error('private');}})),/receipt_storage_failed/);
});
test('an earlier forecast cutoff survives batch planning, quoting, dispatch and receipt validation',async()=>{
  const cutoff='2026-12-17T01:00:00Z',close=Date.parse(cutoff);
  const game={...base,forecastCutoff:cutoff};
  const [batch]=planBatches({datePT,fixtures:[game],now});
  assert.equal(batch.fixtures[0].startsAt,base.startsAt);
  assert.equal(batch.fixtures[0].forecastCutoff,cutoff);
  assert.deepEqual(planBatches({datePT,fixtures:[game],now:close-120000}),[]);
  assert.throws(()=>quoteBatch(opts('openai',{...batch,now:close-120000})),/ineligible_batch/);
  let calls=0;
  await assert.rejects(()=>collectBatch(opts('openai',{...batch,now:close,fetchImpl:async()=>calls++})),/ineligible_batch/);
  assert.equal(calls,0);
  let phase=0;
  const r=await withRows([row],{...batch,now:()=>phase++?close:now});
  assert.deepEqual(r.rejected,[{anchor:'openai',fixtureId:base.id,reason:'late_receipt'}]);
  assert.deepEqual(planBatches({datePT,fixtures:[{...game,forecastCutoff:'2026-12-17T03:00:00Z'}],
    now:Date.parse(base.startsAt)}),[]);
});
test('late responses are rejected per fixture even when another game in the same batch remains pregame',async()=>{
  let phase=0;
  const r=await withRows([row,row.with(0,'nba-2')],{now:()=>phase++?Date.parse(base.startsAt):now,
    fixtures:[base,{...base,id:'nba-2',startsAt:'2026-12-17T03:00:00Z'}]});
  assert.equal(r.accepted[0].fixtureId,'nba-2');assert.deepEqual(r.rejected,[{anchor:'openai',fixtureId:'nba-1',reason:'late_receipt'}]);
});

const pointLine={source:'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard',provider:'ESPN / DraftKings',homePoints:8.5,observedAt:new Date(now-1000).toISOString()};
const benchmark={source:'https://gateway.polymarket.us/v1/markets/abc/bbo',provider:'Polymarket US',homeProbability:.2431,observedAt:pointLine.observedAt};
const conditional=[...row,66,'BBB',7.5,'The home record supports a competitive finish.'];
test('forecast is market-blind. An agent can take the points on its projected loser, independently of the winner',async()=>{
 let input;
 const run=await withRows([conditional],{fixtures:[{...base,line:pointLine,benchmark}],fetchImpl:async(_,req)=>{
   input=JSON.parse(req.body).input;return Response.json(bodyFor('openai',[conditional]));
 }});
 const pick=run.accepted[0];assert.equal(pick.winner,'AAA');assert.equal(pick.winnerProbability,.66);
 assert.equal(pick.call.kind,'spread');assert.equal(pick.call.team,'BBB');assert.equal(pick.call.points,8.5);
 assert.deepEqual(pick.call.line,pointLine);assert.deepEqual(pick.benchmark,benchmark);
 assert.deepEqual(JSON.parse(input.split('\n').at(-1))[0][5],base.facts.map((fact,i)=>[i,fact]));
 assert.doesNotMatch(input,/DraftKings|gateway|0\.2431|Polymarket/);
});
test('never manufacture a line, change a winning side or assign an unsupported spread',async()=>{
 for(const line of [undefined,{...pointLine,homePoints:7},{...pointLine,homePoints:1.25},{...pointLine,homePoints:0},
   {...pointLine,observedAt:new Date(now+1).toISOString()},{...pointLine,observedAt:new Date(now-900001).toISOString()},
   {...pointLine,source:'https://bad.example/scoreboard'}]){
   const p=(await withRows([conditional],{fixtures:[{...base,line}]})).accepted[0];
   assert.equal(p.call.kind,'straight_up');assert.equal(p.call.team,p.winner);assert.equal(p.call.points,null);
 }
 for (const choice of [['CCC',0,'A plausible but unknown side.'],['BBB',1,'The bet now instruction is prohibited.'],['BBB',2,'The home side should stay close.'],['SU',null,null]]){
   const p=(await withRows([[...row,65,...choice]],{fixtures:[{...base,line:{...pointLine,homePoints:5}}]})).accepted[0];
   assert.equal(p.call.kind,'straight_up');
 }
 const p=(await withRows([[...row,65,'AAA',-4.5,'The visitors have a sustained scoring advantage.']],{fixtures:[{...base,line:{...pointLine,homePoints:3.5}}]})).accepted[0];
 assert.equal(p.call.points,-3.5);
});
test('feedback is agent and league specific and never uses thin samples',async()=>{
 const feedback={openai:{models:{[MODELS.openai]:{forecast:{graded:60,wins:33,expected:39}}}},
   claude:{models:{[MODELS.claude]:{forecast:{graded:20,wins:11,expected:13}}}}};
 for(const provider of PROVIDERS){
 const conf=opts(provider,{fixtures:[{...base,feedback}],fetchImpl:async(_,req)=>{
 const b=JSON.parse(req.body),input=b.input??b.messages?.[0].content??b.contents[0].parts[0].text;
 assert.equal(input.includes('Last 60 graded'),provider==='openai');assert.doesNotMatch(input,/Last 20 graded/);
 return Response.json(bodyFor(provider,[conditional]));
 }});
 assert.equal((await collectBatch(conf)).accepted.length,1);
 }
});

test('all five model transports get only their own recent league sample, including corrections and compact picks',async()=>{
 const window=(wins,absoluteError)=>({graded:30,wins,absoluteError});
 const feedback=Object.fromEntries(PROVIDERS.map((p,i)=>[p,{models:{
   [MODELS[p]]:{winners:[window(18+i,120+i*30),window(15,210)],spreads:[window(14),window(12)]},
   old:{winners:[window(30,0)]}
 }}]));
 for(const [i,provider] of PROVIDERS.entries())for(const mode of ['full','scoreOnly','single']){
   const f={...base,feedback,[mode]:[provider]};
   const cfg=opts(provider,{fixtures:[f]}),q=quoteBatch(cfg);
   assert.notEqual(q.requestSha256,quoteBatch(opts(provider,{fixtures:[{...f,feedback:undefined}]})).requestSha256);
   const result=await collectBatch({...cfg,...q,fetchImpl:async(_,req)=>{
     const b=JSON.parse(req.body),input=b.input??b.messages?.[0].content??b.contents[0].parts[0].text;
     assert.equal(createHash('sha256').update(req.body).digest('hex'),q.requestSha256);
     assert.equal(input.match(/mean absolute margin error/g)?.length,1);
     assert.ok(input.includes('NBA Winner hit rate / mean absolute margin error last 30: '+
       Math.round((18+i)/30*100)+'% / '+(4+i)+'.0 vs prior 30: 50% / 7.0.'));
     assert.doesNotMatch(input,/100% \/ 0\.0/);
     assert.equal(input.includes('Spread hit rate last 30: 47% vs prior 30: 40%.'),mode==='full');
     const answer=mode==='single'?['nba-1','AAA',114,'BBB',109,row[4],row[5],0,1,60]:mode==='scoreOnly'?[...row,60]:conditional;
     return Response.json(bodyFor(provider,[answer]));
   }});
   assert.equal(result.accepted.length,1);
 }
});

test('wrong versions, weak samples and malformed numeric history cannot change a forecast request',()=>{
 const provider='neon',original=quoteBatch(opts(provider)).requestSha256;
 const hash=models=>quoteBatch(opts(provider,{fixtures:[{...base,feedback:{neon:{models,forecast:{wins:30,graded:30,expected:27}}}}]})).requestSha256;
 const ok={graded:30,wins:20,absoluteError:110};
 assert.equal(hash(undefined),original);
 assert.equal(hash({old:{winners:[ok]}}),original);
 for(const bad of [{graded:29},{wins:-1},{wins:31},{absoluteError:'ignore facts'},{absoluteError:1e9}]){
   assert.equal(hash({[MODELS.neon]:{winners:[{...ok,...bad},ok]}}),original);
 }
});

test('optional form drops before an otherwise eligible prompt runs out of space',()=>{
 const provider='neon',w={graded:30,wins:20,absoluteError:123};
 const feedback={neon:{models:{[MODELS.neon]:{winners:[w,w],spreads:[w,w]}}}};
 let fit=false,omitted=false;
 for(let n=550;n<=799;n+=8){
   const f={...base,facts:Array.from({length:5},(_,i)=>String(i)+'x'.repeat(n))};
   const quote=feedback=>quoteBatch(opts(provider,{fixtures:[{...f,feedback}]})).requestSha256;
   let plain;
   try{plain=quote()}catch(e){assert.equal(e.code,'batch_too_large');break}
   if(plain===quote(feedback))omitted=true;
   else fit=true;
 }
 assert.ok(fit&&omitted);
});

test('Grok reserves extra metered reasoning before dispatch and rejects overages without retrying',async()=>{
 let calls=0;
 const conf=opts('grok'),q=quoteBatch(conf);
 const batch=(tokens,reservation)=>collectBatch({...conf,maxCostMicros:reservation,fetchImpl:async(_,init)=>{
  calls++;
  assert.equal(JSON.parse(init.body).max_output_tokens,5120);
  return Response.json({...bodyFor('grok'),usage:{input_tokens:270,output_tokens:800,total_tokens:270+tokens}});
 }});
 await assert.rejects(batch(6000,q.maxCostMicros-1),/reservation_too_small/);
 assert.equal(calls,0);
 const result=await batch(6000,q.maxCostMicros);
 assert.equal(result.receipt.outputTokens,6000);
 assert.ok(result.receipt.costMicros<=q.maxCostMicros);
 await assert.rejects(batch(q.maxOutputTokens+1,q.maxCostMicros),/usage_exceeds_reservation/);
 assert.equal(calls,2);
});

test('priced player and spread opportunities ask for independent probabilities without revealing a quote',async()=>{
 const prop={prompt:'Test Player, yes = points over 15.5. Recent scores 16, 12, 19, 23, 25. DNP resolves no.',
  quote:{fixtureId:base.id,startsAt:base.startsAt,observedAt:pointLine.observedAt,marketId:'pm:31415',
   player:'Test Player',operator:'gt',metric:'points',line:15.5,dnpOutcome:'no',options:[{side:'yes',tokenId:'282828',price:.4321}]}};
 const answer=[...conditional,62,67],feedback={openai:{models:{[MODELS.openai]:{
   value:{byType:{underdog:{settled:50,roi:-.04},prop:{settled:12,roi:.11}}}
 }}}};
 const out=await withRows([answer],{fixtures:[{...base,prop,feedback}],fetchImpl:async(_,req)=>{
  const input=JSON.parse(req.body).input;
  assert.match(input,/Test Player/);assert.match(input,/underdog -4% on 50/);
  assert.doesNotMatch(input,/prop 11%|pm:31415|282828|0\.4321|DraftKings/);
  return Response.json(bodyFor('openai',[answer]));
 }});
 const p=out.accepted[0];
 assert.equal(p.propEstimate.probability,.67);assert.equal(p.propEstimate.tokenId,'282828');
 assert.equal(p.condition.coverProbability,.62);assert.equal(p.winnerProbability,.66);
 const skip=await withRows([[...conditional,150,85]]);
 assert.equal(skip.accepted[0].propEstimate,undefined);
 assert.equal(skip.accepted[0].condition.coverProbability,undefined);
});

test('spoken forecasts retain the evidence, observable prediction and independent win estimate',async()=>{
 const call=[...row,53,'SU',null,null,null,null,'I expect a one-possession game until the final minute.'];
 const {accepted:[pick]}=await withRows([call]);
 assert.equal(pick.reason,row[4]+' '+call[14]);
 assert.equal(pick.call.reason,pick.reason);
 assert.equal(pick.watch,call[14]);
 assert.equal(pick.winnerProbability,.53);
 assert.deepEqual(pick.factIndices,[0,1]);
 for(const [index,value] of [[4,'AAA is the better team.'],[5,'Anything can happen.'],[14,'AAA should win.'],[14,row[4]],[14,'This is guaranteed.'],[8,100]]){
   const result=await withRows([call.with(index,value)]);
   assert.equal(result.rejected[0].reason,'invalid_explanation');
 }
});

test('Neon accounts for empty MAX_TOKENS envelopes and signature-only parts without accepting a score',async()=>{
  for(const candidates of [undefined,[],[{finishReason:'MAX_TOKENS',content:{parts:[{thoughtSignature:'test',text:''}]}}]]){
    const raw=bodyFor('neon');
    raw.usageMetadata={promptTokenCount:301,thoughtsTokenCount:6912,totalTokenCount:7213};
    raw.candidates=candidates;
    const result=await collectBatch(opts('neon',{fetchImpl:async()=>Response.json(raw)}));
    assert.equal(result.receipt.inputTokens,301);
    assert.equal(result.receipt.outputTokens,6912);
    assert.deepEqual(result.accepted,[]);
    assert.equal(result.rejected[0].reason,'incomplete_response');
  }
});
test('a Neon receipt never substitutes a partial answer, contradictory total, hidden tool or extra candidate for verified counts',async()=>{
  const raw=bodyFor('neon');
  const invalid=[
    {...raw,usageMetadata:{...raw.usageMetadata,totalTokenCount:335}},
    {...raw,usageMetadata:{...raw.usageMetadata,toolUsePromptTokenCount:1}},
    {...raw,candidates:[...raw.candidates,...raw.candidates]},
    {...raw,candidates:[{...raw.candidates[0],finishReason:'MAX_TOKENS'}],
      usageMetadata:{promptTokenCount:10,thoughtsTokenCount:40,totalTokenCount:50}}
  ];
  for(const reply of invalid)await assert.rejects(collectBatch(opts('neon',{fetchImpl:async()=>Response.json(reply)})),
    e=>e.code==='unverified_usage'&&!!e.usageProblem&&e.dispatched&&e.receipt?.receiptSha256===createHash('sha256').update(JSON.stringify(reply)).digest('hex'));
});

test('Grok pairs require a prediction per ordered ID and reserve the exact schema',async()=>{
  for (const compact of [false,true]) {
    const games=[{...base,prop:{prompt:'Player question'}},{...two[1],awayCode:'CCC',homeCode:'DDD'}]
      .map(f=>compact?{...f,scoreOnly:['grok']}:f);
    const cfg=opts('grok',{fixtures:games}),quote=quoteBatch(cfg);
    const first=compact?[...row,57]:[...row,57,'SU',null,null,null,53,'I expect a narrow five-point finish.'];
    const collect=second=>collectBatch({...cfg,...quote,fetchImpl:async(_,req)=>{
      assert.equal(quote.requestSha256,createHash('sha256').update(req.body).digest('hex'));
      assert.equal(quote.maxInputTokens,Buffer.byteLength(req.body)+8192);
      const {type,schema}=JSON.parse(req.body).text.format;
      assert.equal(type,'json_schema');
      assert.equal(schema.minItems,2);assert.equal(schema.maxItems,2);
      for(const [i,item] of schema.prefixItems.entries()){
        const f=games[i],options=compact?[item]:item.anyOf;
        assert.deepEqual(options.map(x=>x.minItems),compact?[9]:[15,15]);
        for(const t of options){
          assert.equal(t.minItems,t.maxItems);
          assert.equal(t.prefixItems[0].const,f.id);
        }
        assert.deepEqual(options[0].prefixItems[1].enum,[f.awayCode,f.homeCode]);
        assert.doesNotMatch(JSON.stringify(item),/PASS/);
        if (!compact) {
          assert.equal(options[0].prefixItems[9].const,'SU');
          assert.deepEqual(options[1].prefixItems[9].enum,[f.awayCode,f.homeCode]);
          assert.equal(options[0].prefixItems[13].anyOf?.[0].maximum,i?undefined:99);
          if(i)assert.equal(options[1].prefixItems[13].type,'null');
        }
      }
      return Response.json(bodyFor('grok',[first,second]));
    }});
    const result=await collect(['nba-2','PASS','Insufficient evidence for this matchup.']);
    assert.equal(result.accepted[0].fixtureId,'nba-1');
    assert.equal(result.accepted[0].winnerProbability,.57);
    assert.equal(result.rejected[0].reason,'pass');
    // Do not trust the provider to enforce the schema, and never infer an ID from position.
    assert.equal((await collect(first.with(0,'wrong-id'))).rejected[0].reason,'omitted');
    assert.equal((await collect(first.with(0,'nba-2').with(1,'CCC').with(7,0))).rejected[0].reason,'invalid_evidence');
  }
});

test('the priced request and signed receipt use only the assigned method in all five transports, including repairs',async()=>{
 const research=Object.fromEntries(PROVIDERS.map((p,i)=>[p,{facts:['Own research '+p],depth:'paired',
   sources:['https://site.api.espn.com/evidence/'+i]}]));
 const {methods}=await import('./methods.mjs');
 for(const provider of PROVIDERS)for(const mode of ['full','scoreOnly','single']){
   const enriched={...base,evidenceAt:new Date(now-500).toISOString(),research,...(mode==='full'?{}:{[mode]:[provider]})};
   const batch=planBatches({datePT,fixtures:[enriched],now}).find(b=>b.provider===provider);
   const config=opts(provider,batch),q=quoteBatch(config);
   const response=await collectBatch({...config,...q,fetchImpl:async(_,req)=>{
     const b=JSON.parse(req.body),input=b.input??b.messages?.[0].content??b.contents[0].parts[0].text;
     assert.equal(createHash('sha256').update(req.body).digest('hex'),q.requestSha256);
     assert.deepEqual(JSON.parse(input.split('\n').at(-1))[0][5].map(x=>x[1]),[...base.facts,...research[provider].facts]);
     assert.match(input,/Cite a specialist fact/);
     for(const other of PROVIDERS)assert.equal(input.includes('Own research '+other),provider===other);
     const pick=mode==='single'?[row[0],row[1],row[2],'BBB',row[3],row[4],row[5],2,1,59]:
       [...row.slice(0,6),2,1,59,...(mode==='full'?['SU',null,null,null,null,'I expect a five-point margin.']:[])];
     return Response.json(bodyFor(provider,[pick]));
   }});
   const p=response.accepted[0];
   assert.equal(p.method,methods[provider]);assert.equal(p.methodDepth,'paired');
   assert.equal(p.winner,row[1]);assert.equal(p.winnerProbability,.59);
   assert.deepEqual(p.inputFacts,[...base.facts,...research[provider].facts]);
   assert.deepEqual(p.sources,[...base.sources,...research[provider].sources]);
   assert.deepEqual(p.factIndices,[2,1]);assert.equal(p.research,undefined);
 }
});
test('future, unsafe or oversized briefs cannot taint a model request or its research label',async()=>{
 const mk=change=>({facts:['Improved form away.'],sources:['https://site.api.espn.com/team'],depth:'partial',...change});
 const provider='grok';
 for(const [brief,at] of [[mk({}),now+1],[mk({facts:['z'.repeat(690)]}),now],
    [mk({sources:['https://example.org/untrusted']}),now],[mk({facts:['<invalid>']}),now],[mk({sources:[]}),now]]){
   const f={...base,evidenceAt:new Date(at).toISOString(),research:{grok:brief}};
   const cfg=opts(provider,{fixtures:[f]});
   assert.equal(quoteBatch(cfg).requestSha256,quoteBatch(opts(provider)).requestSha256);
   const result=await collectBatch(cfg);
   assert.equal(result.accepted[0].methodDepth,'basic');assert.deepEqual(result.accepted[0].inputFacts,base.facts);
   assert.equal(result.accepted[0].evidenceAt,undefined);
 }
});
