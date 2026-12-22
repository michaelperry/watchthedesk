import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeProviderUsage,aggregateProviderUsage,packetActivity,reviewTimeEstimate,buildAgentActivity} from '../lib/scenario-progress.mjs';
const NOW=Date.parse('2026-12-05T18:00:00Z'),iso=n=>new Date(n).toISOString();
const receipt=(id,usage={},extra={})=>({provider:'OpenAI',responseId:id,sentAt:iso(NOW-10000),receivedAt:iso(NOW-2000),usage,...extra});
const response=(id,total=110,extra={})=>({receipt:receipt(id,{input_tokens:100,output_tokens:10,total_tokens:total},extra)});

test('Responses usage counts cache and reasoning once, with explicitly reported zero preserved',()=>{
 const u=normalizeProviderUsage(receipt('r',{input_tokens:100,output_tokens:30,total_tokens:130,input_tokens_details:{cached_tokens:80,cache_write_tokens:0},output_tokens_details:{reasoning_tokens:20}}));
 assert.equal(u.totalTokens,130);assert.equal(u.inputTokens,100);assert.equal(u.outputTokens,30);assert.equal(u.cachedInputTokens,80);assert.equal(u.cacheCreationInputTokens,0);assert.equal(u.reasoningTokens,20);assert.equal(u.reasoningIncludedInOutput,true);
 const x=normalizeProviderUsage(receipt('x',{input_tokens:125,output_tokens:48,total_tokens:173,input_tokens_details:{cached_tokens:98},output_tokens_details:{reasoning_tokens:0}},{provider:'xAI'}));assert.equal(x.totalTokens,173);assert.equal(x.reasoningTokens,0);
});
test('Anthropic input totals include uncached, read-cache and cache-write components once',()=>{
 const u=normalizeProviderUsage(receipt('c',{input_tokens:100,cache_read_input_tokens:800,cache_creation_input_tokens:200,output_tokens:50},{provider:'Anthropic'}));assert.equal(u.inputTokens,1100);assert.equal(u.totalTokens,1150);assert.equal(u.cachedInputTokens,800);assert.equal(u.uncachedInputTokens,100);assert.equal(u.cacheCreationInputTokens,200);
 const unknown=normalizeProviderUsage(receipt('c2',{input_tokens:100,output_tokens:50},{provider:'Anthropic'}));assert.equal(unknown.inputTokens,null);assert.equal(unknown.totalTokens,null);assert.equal(unknown.outputTokens,50);
});
test('Gemini generateContent total already includes thoughts and tool prompt tokens',()=>{
 const u=normalizeProviderUsage(receipt('g',{promptTokenCount:100,cachedContentTokenCount:80,candidatesTokenCount:20,thoughtsTokenCount:30,toolUsePromptTokenCount:10,totalTokenCount:160},{provider:'Google'}));assert.equal(u.totalTokens,160);assert.equal(u.inputTokens,100);assert.equal(u.outputTokens,20);assert.equal(u.reasoningTokens,30);assert.equal(u.toolInputTokens,10);assert.equal(u.reasoningIncludedInOutput,false);
 assert.equal(normalizeProviderUsage(receipt('g2',{promptTokenCount:100,candidatesTokenCount:20},{provider:'Google'})).totalTokens,null);
});
test('two schema-correction receipts are counted; duplicate final and archived retry references are not',()=>{
 const first=receipt('first',{input_tokens:100,output_tokens:10,total_tokens:110}),second=receipt('second',{input_tokens:200,output_tokens:20,total_tokens:220}),retry=receipt('explicit-retry',{input_tokens:300,output_tokens:30,total_tokens:330}),final=receipt('final',{input_tokens:400,output_tokens:40,total_tokens:440});
 const u=aggregateProviderUsage([{status:'rejected',receiptHistory:[first,second],receipt:second},{receipt:retry},{receipt:final,reviewReceipts:[first,second,retry]}]);assert.equal(u.receipts,4);assert.equal(u.totalTokens,1100);assert.equal(u.inputTokens,1000);assert.equal(u.outputTokens,100);assert.equal(u.partial,false);assert.equal(u.pending,false);
});
test('unknown and unidentified usage stays unknown, and running calls never invent live tokens',()=>{
 let u=aggregateProviderUsage([],{runningCalls:2});assert.equal(u.totalTokens,null);assert.equal(u.inputTokens,null);assert.equal(u.receipts,0);assert.equal(u.pending,true);assert.equal(u.partial,true);
 u=aggregateProviderUsage([{receipt:receipt('missing',null)},{receipt:receipt(null,{total_tokens:999})}]);assert.equal(u.totalTokens,null);assert.equal(u.unknownReceipts,2);assert.equal(u.unidentifiedReceipts,1);assert.equal(u.partial,true);
 u=aggregateProviderUsage([response('known'),{receipt:receipt('only-input',{input_tokens:15})}]);assert.equal(u.totalTokens,110);assert.equal(u.inputTokens,115);assert.equal(u.totalReportedReceipts,1);assert.equal(u.partial,true);
});
test('dedup selects the most complete actual receipt without mixing token fields across copies',()=>{
 const u=aggregateProviderUsage([{receipt:receipt('same',null)},{receipt:receipt('same',{input_tokens:0,output_tokens:0,total_tokens:0})},{receipt:receipt('same',{input_tokens:99})}]);assert.equal(u.receipts,1);assert.equal(u.totalTokens,0);assert.equal(u.inputTokens,0);assert.equal(u.updatedAt,iso(NOW-2000));
});
test('activity packet descriptions count actual distinct markets and supplied evidence only',()=>{
 const quotes=Array.from({length:5},(_,i)=>({marketId:'m'+Math.floor(i/2),question:'Player '+i,event:'Away vs Home',kind:'Player props',sportsbookReferences:i<2?[{price:.5}]:[]}));const p=packetActivity({quotes,evidence:[{nflverse:{},weather:{forecast:{}}},{weather:{available:false}}],players:[{games:[{}],nflverse:{},news:[{}]},{games:[]}]});assert.equal(p.markets,3);assert.equal(p.outcomes,5);assert.equal(p.examples.length,3);assert.deepEqual(p.evidence,{fixtures:2,players:2,playerHistories:1,nflversePlayers:1,nflverseFixtures:1,weatherFixtures:1,newsPlayers:1,sportsbookMarkets:1});
});
function stageRow(anchor,state,result,started=NOW-1000){return {anchor,state,result,started}}
function activityContext(overrides={}){
 const captures=[stageRow('capture:0','done',{status:'complete',completedAt:iso(NOW-15000)})],packets=Array.from({length:4},(_,i)=>stageRow('packet:0:'+i,'done',{quotes:[{marketId:'m'+i,question:'Player points '+i,event:'Away vs Home',kind:'Player props'}],evidence:[],players:[]}));
 return {anchor:'dot',provider:'OpenAI',row:{created:NOW-20000},manifest:{batchCount:1,marketCount:4,outcomeCount:8},all:[...captures,...packets],captures,packets,progress:{reviewableMarkets:4,reviewableOutcomes:4,markets:0,outcomes:0},now:NOW,read:r=>r?.result,...overrides};
}
test('capture and queued activity never claim that any model reviewed inventory',()=>{
 const c=activityContext();c.captures[0].state='running';c.captures[0].result={status:'analyzing',activityInput:{markets:4,outcomes:8,examples:[{question:'Anytime touchdown'}],evidence:{fixtures:2},evidenceScope:'capture_inventory'}};const a=buildAgentActivity(c);assert.equal(a.stage,'capture');assert.equal(a.markets.reviewed,0);assert.equal(a.usage.totalTokens,null);assert.equal(a.usage.pending,false);assert.equal(a.current[0].sharedCapture,true);assert.equal(a.current[0].evidenceScope,'capture_inventory');assert.equal(a.batches.totalKnown,false);
 const queued=buildAgentActivity(activityContext());assert.equal(queued.stage,'queued');assert.equal(queued.batches.queued,4);assert.equal(queued.batches.totalKnown,true);assert.equal(queued.waitStartedAt,iso(NOW-15000));assert.equal(queued.estimate,null);
});
test('review activity decodes at most three running input packets and separates actual completed usage',()=>{
 const c=activityContext(),reviews=Array.from({length:3},(_,i)=>stageRow('review:dot:packet:0:'+i,'running',null));c.all.push(...reviews);let reads=0;const read=c.read;c.read=r=>{if(r?.anchor.startsWith('packet:'))reads++;return read(r)};const a=buildAgentActivity(c);assert.equal(a.stage,'review');assert.equal(a.current.length,3);assert.equal(reads,3);assert.equal(a.current[0].examples[0].question,'Player points 0');assert.equal(a.batches.running,3);assert.equal(a.batches.queued,1);assert.equal(a.usage.totalTokens,null);assert.equal(a.usage.pending,true);assert.equal(a.markets.reviewed,0);
});
test('final activity is current without appearing as a finished answer; terminal stages end elapsed time',()=>{
 const c=activityContext(),final=stageRow('dot','running',{status:'analyzing',activityInput:{markets:2,outcomes:3,examples:[{question:'Finalist'}],evidence:{fixtures:1},scope:'own_global_finalists'}},NOW-3000);c.all.push(final);let a=buildAgentActivity(c);assert.equal(a.stage,'final');assert.equal(a.current[0].scope,'own_global_finalists');assert.equal(a.usage.pending,true);assert.equal(a.estimate,null);
 final.state='done';final.result={status:'complete',completedAt:iso(NOW-1000),...response('final')};a=buildAgentActivity(c);assert.equal(a.stage,'complete');assert.equal(a.elapsedMs,2000);assert.equal(a.usage.totalTokens,110);assert.equal(a.usage.pending,false);assert.equal(a.current.length,0);
 final.result.status='coverage_incomplete';assert.equal(buildAgentActivity(c).stage,'error');final.result.status='no_evidence';assert.equal(buildAgentActivity(c).stage,'complete');
});
test('archived failed review attempts count tokens but never count as active completed batches',()=>{
 const c=activityContext();c.all.push(stageRow('archived:123:review:dot:packet:0:0','done',{...response('archived'),coverage:{complete:false}}),stageRow('review:dot:packet:0:0','done',{...response('retried'),coverage:{complete:true}}));const a=buildAgentActivity(c);assert.equal(a.batches.completed,1);assert.equal(a.batches.failed,0);assert.equal(a.batches.queued,3);assert.equal(a.usage.receipts,2);assert.equal(a.usage.totalTokens,220);
});
test('ETA requires two actual completed batch durations and excludes unknowable final time',()=>{
 const one=response('one',110,{sentAt:iso(NOW-20000),receivedAt:iso(NOW-10000)}),two=response('two',110,{sentAt:iso(NOW-18000),receivedAt:iso(NOW-8000)});
 assert.equal(reviewTimeEstimate([one],[],4,NOW),null);const e=reviewTimeEstimate([one,two],[{started:NOW-2000}],4,NOW);assert.equal(e.remainingMs,20000);assert.equal(e.basedOnCompletedBatches,2);assert.equal(e.includesFinalComparison,false);assert.equal(e.isEstimate,true);assert.equal(e.scope,'remaining_review_batches');assert.equal(reviewTimeEstimate([one,two],[{started:NOW-12000}],0,NOW),null);
});
