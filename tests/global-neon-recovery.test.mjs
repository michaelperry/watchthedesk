import test from 'node:test';
import assert from 'node:assert/strict';
import {buildGlobalBoard} from '../lib/global-board-codec.mjs';
import {analyzeGlobalShard,globalRequestSpec,planGlobalShards} from '../lib/global-ballot.mjs';

const SOURCE='https://www.espn.com/nba/game/_/gameId/123',AT='2026-12-07T18:00:00.000Z';
function fixture(){
 const packet={id:'neon-recovery',createdAt:AT,options:{stake:250,hours:null,kind:'All markets',league:'all'},pilot:true,players:[],evidence:[{source:SOURCE,date:AT,league:'nba',teams:[{name:'Home'},{name:'Away'}]}],quotes:[{marketId:'m1',tokenId:'t1',event:'Home vs Away',teamNames:['Home','Away'],startsAt:'2026-12-08T00:00:00.000Z',league:'nba',kind:'Teams',question:'Will Home win?',outcome:'Home',rules:'Home wins including overtime. Canceled games resolve50-50.',url:'https://polymarket.com/event/unit',resolutionSource:'https://nba.com',matchedSources:[SOURCE],fee:{rate:.05,exponent:1},book:{at:AT,observedAt:AT,ask:.4,bid:.39,minSize:5,asks:[{price:.4,size:10000}]},fundable:true}]};
 return {packet,board:buildGlobalBoard(packet,{packetKey:'packet:1:0'}),env:{GEMINI_API_KEY:'private-unit-key',DESK_SCENARIO_QUALITY_PROFILE:'interactive-balanced-v1'}};
}
test('explicit Neon recovery changes only generation headroom while the exact board and prompt stay fixed',()=>{
 const {board,env}=fixture(),before=JSON.stringify(board.input),initial=globalRequestSpec('neon',board,env,{maxOutputTokens:32768}),recovery=globalRequestSpec('neon',board,env,{maxOutputTokens:65536});
 assert.equal(initial.totalGenerationBudget,32768);assert.equal(initial.body.generationConfig.maxOutputTokens,32768);
 assert.equal(recovery.totalGenerationBudget,65536);assert.equal(recovery.requestLimits.maxOutputTokens,65536);assert.equal(recovery.body.generationConfig.maxOutputTokens,65536);
 assert.equal(recovery.prompt,initial.prompt);assert.equal(recovery.promptHash,initial.promptHash);assert.equal(JSON.stringify(board.input),before);
 assert.equal(recovery.qualityPolicy.model,initial.qualityPolicy.model);assert.equal(recovery.qualityPolicy.requestedEffort,'medium');assert.equal(recovery.body.generationConfig.thinkingConfig.thinkingLevel,'MEDIUM');
 const restored=structuredClone(recovery.body);restored.generationConfig.maxOutputTokens=32768;assert.deepEqual(restored,initial.body);
 assert.equal(globalRequestSpec('neon',board,env,{maxOutputTokens:32768}).body.generationConfig.maxOutputTokens,32768);
 assert.throws(()=>globalRequestSpec('neon',board,env,{maxOutputTokens:65537}),/Unsupported scenario generation budget/);
});
test('a single explicit recovery records the actual64k budget and validates the original captured side',async()=>{
 const {packet,board,env}=fixture(),original=globalRequestSpec('neon',board,env),label=board.input.selectionLabels[0],ballot={decision:'pass',reason:'The best candidate remains uncertain.',risk:'Could miss a winner.',bestPick:{option:label[2][0][0],question:label[1],outcome:label[2][0][1],probability:.6,reason:'The same captured evidence supports this estimate.',risk:'Could lose.',sources:[board.input.sources.indexOf(SOURCE)]},plays:[]};let calls=0,loads=0;
 const result=await analyzeGlobalShard('neon',board,packet.options,env,async(url,init)=>{calls++;assert.match(url,/:streamGenerateContent\?alt=sse$/);const body=JSON.parse(init.body);assert.equal(body.generationConfig.maxOutputTokens,65536);assert.equal(body.generationConfig.thinkingConfig.thinkingLevel,'MEDIUM');assert.equal(body.contents[0].parts[0].text,original.prompt);return Response.json({responseId:'actual-recovery-response',modelVersion:original.qualityPolicy.model,candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(ballot)}]}}],usageMetadata:{promptTokenCount:700000,candidatesTokenCount:300,thoughtsTokenCount:33000,totalTokenCount:733300}});},async key=>{loads++;assert.equal(key,'packet:1:0');return packet;},{maxOutputTokens:65536,inputTokenInfo:{inputTokens:700000,isEstimate:false,providerNative:true}});
 assert.equal(calls,1);assert.equal(loads,1);assert.equal(result.status,'complete');assert.equal(result.selectionConfirmed,true);assert.equal(result.receipt.attempts,1);assert.equal(result.receipt.qualityPolicy.generationBudget,65536);assert.equal(result.receipt.qualityPolicy.requestedModel,original.qualityPolicy.model);assert.equal(result.receipt.qualityPolicy.requestedEffort,'medium');assert.equal(result.providedCoverage.promptHash,original.promptHash);assert.equal(result.providedCoverage.inputHash,board.audit.inputHash);
});
test('verified input plus64k generation cannot exceed the native window before dispatch',async()=>{
 const {packet,board,env}=fixture();let calls=0,loads=0;const warn=console.warn;console.warn=()=>{};try{
  const result=await analyzeGlobalShard('neon',board,packet.options,env,()=>{calls++;assert.fail('Over-context recovery cannot dispatch');},()=>{loads++;assert.fail('No candidate packet should be loaded');},{maxOutputTokens:65536,inputTokenInfo:{inputTokens:983041,isEstimate:false,providerNative:true}});
  assert.equal(result.status,'error');assert.equal(result.canFund,false);assert.equal(calls,0);assert.equal(loads,0);assert.equal(result.receipt,undefined);
 }finally{console.warn=warn;}
});
test('future balanced Neon global planning reserves64k while other captured profiles retain their defaults',async()=>{
 const {board,env}=fixture(),balanced=globalRequestSpec('neon',board,env),historicalHigh=globalRequestSpec('neon',board,{}),legacy=globalRequestSpec('neon',board,{DESK_SCENARIO_QUALITY_PROFILE:'legacy-low-v1'});
 assert.equal(balanced.totalGenerationBudget,65536);assert.equal(balanced.qualityPolicy.generationBudget,65536);assert.equal(balanced.body.generationConfig.thinkingConfig.thinkingLevel,'MEDIUM');assert.equal(balanced.inputBudgetTokens,983040);
 assert.equal(historicalHigh.totalGenerationBudget,32768);assert.equal(historicalHigh.body.generationConfig.thinkingConfig.thinkingLevel,'high');assert.equal(legacy.totalGenerationBudget,6000);
 for(const anchor of ['dot','grok','muse','claude'])assert.equal(globalRequestSpec(anchor,board,env).totalGenerationBudget,32768);
 let counts=0;const plan=await planGlobalShards('neon',board,env,()=>assert.fail('Planning cannot send inference'),{countInput:async(anchor,runtime,prompt,get,limits)=>{counts++;assert.equal(anchor.id,'neon');assert.equal(limits.maxOutputTokens,65536);assert.equal(prompt,balanced.prompt);return {inputTokens:100000,providerNative:true,isEstimate:false};}});
 assert.equal(counts,1);assert.equal(plan.boards.length,1);assert.equal(plan.budget,250000);assert.equal(plan.hardInputBudgetTokens,983040);assert.equal(plan.softInputTargetApplied,true);assert.equal(plan.boards[0].audit.inputHash,board.audit.inputHash);
});
function fullFixture(n){const f=fixture(),base=f.packet.quotes[0];f.packet.quotes=Array.from({length:n},(_,i)=>[0,1].map(side=>({...base,marketId:'market-'+i,tokenId:'token-'+i+'-'+side,question:'Will Home win game '+i+'?',outcome:side?'Away':'Home',rules:'Winner of game '+i+' including overtime. Canceled games resolve50-50.'}))).flat();f.board=buildGlobalBoard(f.packet,{packetKey:'packet:1:0'});return f;}
const marketCount=prompt=>JSON.parse(prompt.split('BOARD:\n')[1]).groups.reduce((n,g)=>n+g.rows.length,0);
test('Neon250k context targeting preserves every market and outcome through native planning and actual dispatch',async()=>{
 const {packet,board,env}=fullFixture(24),before=JSON.stringify(board.input),plan=await planGlobalShards('neon',board,env,()=>assert.fail('No generation during planning'),{countInput:async(anchor,runtime,prompt,get,limits)=>{assert.equal(limits.maxOutputTokens,65536);return {inputTokens:marketCount(prompt)*40000,providerNative:true,isEstimate:false};}});
 assert.ok(!plan.error,plan.error);assert.ok(plan.boards.length>1&&plan.boards.length<=12);assert.equal(plan.budget,250000);assert.equal(plan.hardInputBudgetTokens,983040);assert.ok(plan.counts.every(c=>c.inputTokens+4096<=250000));
 const supplied=plan.boards.flatMap(b=>[...b.optionMap.values()]),ids=supplied.map(o=>o.tokenId);assert.equal(new Set(ids).size,packet.quotes.length);assert.deepEqual([...ids].sort(),packet.quotes.map(q=>q.tokenId).sort());assert.equal(new Set(supplied.map(o=>o.marketId)).size,24);assert.equal(JSON.stringify(board.input),before);
 let calls=0;for(const [i,part]of plan.boards.entries()){
  const label=part.input.selectionLabels[0],ballot={decision:'pass',reason:'This candidate remains uncertain.',risk:'May miss a winner.',bestPick:{option:label[2][0][0],question:label[1],outcome:label[2][0][1],probability:.6,reason:'The matched evidence supports this estimate.',risk:'Could lose.',sources:[part.input.sources.indexOf(SOURCE)]},plays:[]};
  const result=await analyzeGlobalShard('neon',part,packet.options,env,async(url,init)=>{calls++;const body=JSON.parse(init.body);assert.equal(body.generationConfig.maxOutputTokens,65536);assert.equal(body.generationConfig.thinkingConfig.thinkingLevel,'MEDIUM');assert.equal(marketCount(body.contents[0].parts[0].text)*40000,plan.counts[i].inputTokens);return Response.json({responseId:'neon-context-'+i,modelVersion:'gemini-4-neon',candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(ballot)}]}}],usageMetadata:{promptTokenCount:plan.counts[i].inputTokens,candidatesTokenCount:200,thoughtsTokenCount:1000,totalTokenCount:plan.counts[i].inputTokens+1200}});},async()=>packet,{inputTokenInfo:plan.counts[i]});
  assert.equal(result.status,'complete');assert.equal(result.selectionConfirmed,true);assert.equal(result.receipt.qualityPolicy.generationBudget,65536);assert.equal(result.providedCoverage.providedOutcomes,part.optionMap.size);
 }
 assert.equal(calls,plan.boards.length);
 const v2={...board,input:{...board.input,version:'global-board-v2'}},old=await planGlobalShards('neon',v2,env,()=>assert.fail('No generation'),{countInput:async()=>({inputTokens:400000,providerNative:true,isEstimate:false})});assert.equal(old.boards.length,1);assert.equal(old.softInputTargetApplied,false);
});
test('more than twelve Neon contexts fails explicitly rather than dropping an available option',async()=>{
 const {board,env}=fullFixture(13),before=JSON.stringify(board.input);let generation=0;const result=await planGlobalShards('neon',board,env,()=>{generation++;assert.fail('Oversized full input cannot dispatch');},{countInput:async(anchor,runtime,prompt)=>({inputTokens:marketCount(prompt)*230000,providerNative:true,isEstimate:false})});
 assert.equal(result.code,'global_context_limit');assert.match(result.error,/No inference was sent|no inference was sent/);assert.ok(!result.boards);assert.equal(generation,0);assert.equal(board.optionMap.size,26);assert.equal(JSON.stringify(board.input),before);
});
