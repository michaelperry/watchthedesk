import {test} from 'node:test';import assert from 'node:assert/strict';
import {MODEL_PROFILES as profiles,sportsbookRequest as req,responseStatus as stop,missingForFreshRepair as repair,snapshotDigest} from '../lib/sportsbook-response-policy.mjs';
const anchors=['dot','grok','muse','claude','neon'];
test('change only the three that truncated; provider-specific controls are preserved',()=>{
 assert.deepEqual(req('dot','paper'),{model:'gpt-6.2-sol',max_output_tokens:850,reasoning:{effort:'low'},input:'paper',store:false,service_tier:'default'});
 assert.equal(req('grok','paper').max_output_tokens,850);assert.equal(profiles.grok.requiresIndependentCostCeiling,true);
 assert.equal(req('muse','paper').reasoning.effort,'minimal');
 assert.deepEqual(req('claude','paper').thinking,{type:'adaptive'});assert.equal(req('claude','paper').output_config.effort,'low');
 assert.deepEqual(req('neon','paper').generationConfig.thinkingConfig,{thinkingLevel:'LOW'});
 for(const a of anchors.slice(2)){assert.ok(profiles[a].cap>850&&profiles[a].cap<=1700);}
 assert.throws(()=>req('toString','paper'));assert.throws(()=>req('dot','x'.repeat(3201)));
});
test('explicit provider output stops distinguish reasoning saturation from a malformed or filtered answer',()=>{
 assert.equal(stop('claude',{stop_reason:'max_tokens',usage:{output_tokens:850,output_tokens_details:{thinking_tokens:850}}}).classification,'reasoning_exhausted_output');
 assert.equal(stop('muse',{incomplete_details:{reason:'max_output_tokens'},usage:{output_tokens:850,output_tokens_details:{reasoning_tokens:848}}}).classification,'reasoning_exhausted_output');
 assert.equal(stop('neon',{candidates:[{finishReason:'MAX_TOKENS'}],usageMetadata:{totalTokenCount:1450,promptTokenCount:600,thoughtsTokenCount:850}}).classification,'reasoning_exhausted_output');
 assert.equal(stop('neon',{candidates:[{finishReason:'SAFETY'}],usageMetadata:{totalTokenCount:102,promptTokenCount:100,thoughtsTokenCount:1}}).classification,'incomplete_response');
});
const now=Date.parse('2026-12-10T18:51:00Z');
const markets=[{sourceSeenAt:'2026-12-10T18:49:00Z',startsAt:'2026-12-11T01:15:00Z'}];
const evidence={markets,sharedPrompt:'Starting QB out; full game including overtime.',settlementRulesRevision:'paper-v1',ballotSchemaRevision:'schema-v1'};
const snapshot={...evidence,digest:snapshotDigest(evidence)};
const locked={digest:snapshot.digest,ballots:anchors.map((anchor,i)=>({anchor,status:i<2?'verified':'reasoning_exhausted_output',modelId:profiles[anchor].model,result:i<2?{paperOnly:true,picks:[]}:null}))};
test('cash-only DONE is preserved and only deficient Anchors are queued for approval on the same data',()=>assert.deepEqual(repair({snapshot,locked,now,identities:anchors}),{state:'approval_required',pending:['muse','claude','neon']}));
test('stale, changed, malformed or duplicate data cannot reuse or trigger provider calls',()=>{
 assert.equal(repair({snapshot,locked,now:now+240000,identities:anchors}).state,'stale');
 assert.equal(repair({snapshot:{...snapshot,digest:'new'},locked,now,identities:anchors}).state,'unverified');
 assert.equal(repair({snapshot:{...snapshot,markets:[{...markets[0],line:42}]},locked,now,identities:anchors}).state,'unverified');
 assert.equal(repair({snapshot:{...snapshot,markets:[]},locked,now,identities:anchors}).state,'unverified');
 assert.equal(repair({snapshot,locked:{...locked,ballots:[...locked.ballots.slice(0,4),locked.ballots[0]]},now,identities:anchors}).state,'unverified');
});

test('completed Grok pass with 1119 output / 1088 reasoning remains eligible for validation',()=>{
 const u=stop('grok',{status:'completed',usage:{output_tokens:1119,output_tokens_details:{reasoning_tokens:1088}}});
 assert.equal(u.classification,'completed_payload_pending_validation');assert.equal(u.overRequestedOutput,true);
 assert.equal(stop('grok',{status:'incomplete',incomplete_details:{reason:'content_filter'},usage:{output_tokens:1119}}).classification,'incomplete_response');
});
test('same prices cannot excuse changed injury facts or paper rules',()=>{
 assert.equal(repair({snapshot:{...snapshot,sharedPrompt:'Starting QB cleared'},locked,now,identities:anchors}).state,'unverified');
 assert.equal(repair({snapshot:{...snapshot,settlementRulesRevision:'different'},locked,now,identities:anchors}).state,'unverified');
});
test('same slate still fresh but too little dispatch time rejects repair',()=>{
 assert.deepEqual(repair({snapshot,locked,now:now+120000,identities:anchors}),{state:'insufficient_time',pending:[]});
});
