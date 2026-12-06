// Usage semantics verified against vendor primary references:
// https://developers.openai.com/api/reference/resources/responses/methods/retrieve
// https://docs.grok.com/developers/advanced-api-usage/prompt-caching/usage-and-pricing.md
// https://platform.claude.com/docs/en/build-with-claude/prompt-caching
// https://aistudio.google.com/api-reference/generate-content#Resource:GenerateContentResponse
const count=value=>typeof value==='number'&&Number.isSafeInteger(value)&&value>=0?value:null;
const timestamp=value=>{const n=typeof value==='number'?value:Date.parse(value);return Number.isFinite(n)?n:null};
const sumKnown=values=>values.some(v=>v!==null)?values.reduce((n,v)=>n+(v??0),0):null;
const iso=value=>value===null?null:new Date(value).toISOString();
export function normalizeProviderUsage(receipt){
 const u=receipt?.usage;if(!u||typeof u!=='object')return null;
 const provider=String(receipt.provider||'').toLowerCase();
 if(provider==='google'||'promptTokenCount' in u||'totalTokenCount' in u){
  const inputTokens=count(u.promptTokenCount),outputTokens=count(u.candidatesTokenCount),reasoningTokens=count(u.thoughtsTokenCount),toolInputTokens=count(u.toolUsePromptTokenCount),totalTokens=count(u.totalTokenCount);
  return {inputTokens,outputTokens,totalTokens,reasoningTokens,cachedInputTokens:count(u.cachedContentTokenCount),cacheCreationInputTokens:null,uncachedInputTokens:null,toolInputTokens,reasoningIncludedInOutput:false,totalSource:totalTokens===null?null:'provider_total'};
 }
 const uncached=count(u.input_tokens),outputTokens=count(u.output_tokens),cached=count(u.cache_read_input_tokens),creation=count(u.cache_creation_input_tokens);
 if(provider==='anthropic'||'cache_read_input_tokens' in u||'cache_creation_input_tokens' in u){
  // Claude input_tokens excludes both cache components. Missing cache counters
  // remain unknown; only complete reported components produce a total.
  const inputTokens=uncached!==null&&cached!==null&&creation!==null?uncached+cached+creation:null,reportedTotal=count(u.total_tokens),totalTokens=reportedTotal??(inputTokens!==null&&outputTokens!==null?inputTokens+outputTokens:null);
  return {inputTokens,outputTokens,totalTokens,reasoningTokens:count(u.output_tokens_details?.thinking_tokens)??count(u.output_tokens_details?.reasoning_tokens),cachedInputTokens:cached,cacheCreationInputTokens:creation,uncachedInputTokens:uncached,toolInputTokens:null,reasoningIncludedInOutput:true,totalSource:reportedTotal!==null?'provider_total':totalTokens!==null?'reported_components':null};
 }
 const inputTokens=count(u.input_tokens),reportedTotal=count(u.total_tokens),totalTokens=reportedTotal??(inputTokens!==null&&outputTokens!==null?inputTokens+outputTokens:null);
 return {inputTokens,outputTokens,totalTokens,reasoningTokens:count(u.output_tokens_details?.reasoning_tokens)??count(u.reasoning_tokens),cachedInputTokens:count(u.input_tokens_details?.cached_tokens),cacheCreationInputTokens:count(u.input_tokens_details?.cache_write_tokens),uncachedInputTokens:null,toolInputTokens:null,reasoningIncludedInOutput:true,totalSource:reportedTotal!==null?'provider_total':totalTokens!==null?'reported_components':null};
}
function receiptsFor(result){return [...(result?.receiptHistory||[]),result?.receipt,...(result?.reviewReceipts||[])].filter(r=>r&&typeof r==='object')}
export function aggregateProviderUsage(results,{provider=null,runningCalls=0}={}){
 const unique=new Map(),unidentified=new Set();
 for(const result of results)for(const value of receiptsFor(result)){const receipt={...value,provider:value.provider||provider},id=receipt.responseId||receipt.requestId;
  if(!id){unidentified.add(JSON.stringify({provider:receipt.provider,sentAt:receipt.sentAt,receivedAt:receipt.receivedAt,usage:receipt.usage}));continue;}
  const key=String(receipt.provider||'')+':'+id,previous=unique.get(key),usage=normalizeProviderUsage(receipt),score=usage?Object.values(usage).filter(x=>typeof x==='number').length:0;
  if(!previous||score>previous.score||score===previous.score&&(timestamp(receipt.receivedAt)||0)>(timestamp(previous.receipt.receivedAt)||0))unique.set(key,{receipt,usage,score});
 }
 const entries=[...unique.values()],usages=entries.map(e=>e.usage).filter(Boolean),updated=entries.map(e=>timestamp(e.receipt.receivedAt)).filter(n=>n!==null),reported=usages.filter(u=>['totalTokens','inputTokens','outputTokens','reasoningTokens'].some(k=>u[k]!==null)).length;
 const counters={};for(const field of ['totalTokens','inputTokens','outputTokens','reasoningTokens','cachedInputTokens','cacheCreationInputTokens','uncachedInputTokens','toolInputTokens'])counters[field]=sumKnown(usages.map(u=>u[field]));
 const reasoningFlags=new Set(usages.map(u=>u.reasoningIncludedInOutput));
 return {...counters,receipts:entries.length,reportedReceipts:reported,unknownReceipts:entries.length-reported+unidentified.size,unidentifiedReceipts:unidentified.size,totalReportedReceipts:usages.filter(u=>u.totalTokens!==null).length,pending:runningCalls>0,partial:runningCalls>0||usages.filter(u=>u.totalTokens!==null).length<entries.length||unidentified.size>0,reasoningIncludedInOutput:reasoningFlags.size===1?[...reasoningFlags][0]:null,source:'completed_provider_receipts',totalsAreKnownSubtotal:true,updatedAt:updated.length?iso(Math.max(...updated)):null};
}
export function packetActivity(packet){
 const quotes=packet?.quotes||[],ids=new Set(quotes.map(q=>q.marketId)),players=packet?.players||[],evidence=packet?.evidence||[],examples=[...new Map(quotes.map(q=>[q.marketId,{question:q.question,event:q.event,kind:q.kind}])).values()].slice(0,3);
 return {markets:ids.size,outcomes:quotes.length,examples,evidence:{fixtures:evidence.length,players:players.length,playerHistories:players.filter(p=>p.games?.length).length,nflversePlayers:players.filter(p=>p.nflverse).length,nflverseFixtures:evidence.filter(e=>e.nflverse).length,weatherFixtures:evidence.filter(e=>e.weather?.forecast||e.weather?.available===true).length,newsPlayers:players.filter(p=>p.news?.length).length,sportsbookMarkets:new Set(quotes.filter(q=>q.sportsbookReferences?.length).map(q=>q.marketId)).size}};
}
const activeKey=(key,anchor)=>key===anchor||key.startsWith(`review:${anchor}:`);
const ownedKey=(key,anchor)=>activeKey(key.replace(/^archived:\d+:/,''),anchor);
function batchDuration(result){const receipts=receiptsFor(result),starts=receipts.map(r=>timestamp(r.sentAt)).filter(t=>t!==null),ends=receipts.map(r=>timestamp(r.receivedAt)).filter(t=>t!==null);if(!starts.length||!ends.length)return null;const ms=Math.max(...ends)-Math.min(...starts);return ms>0&&ms<86400000?ms:null}
export function reviewTimeEstimate(completedResults,running,queued,now){
 const durations=completedResults.map(batchDuration).filter(n=>n!==null);if(durations.length<2)return null;
 const mean=durations.reduce((n,x)=>n+x,0)/durations.length;
 // An in-flight call beyond the observed average has no defensible countdown.
 if(running.some(r=>now-r.started>=mean))return null;
 const slots=running.map(r=>Math.max(0,mean-(now-r.started)));while(slots.length<3)slots.push(0);
 for(let i=0;i<queued;i++){slots.sort((a,b)=>a-b);slots[0]+=mean}
 const remainingMs=Math.round(Math.max(...slots));if(!remainingMs)return null;
 return {remainingMs,estimatedFinishAt:iso(now+remainingMs),basedOnCompletedBatches:durations.length,meanCompletedBatchMs:Math.round(mean),method:'completed_batch_durations',scope:'remaining_review_batches',includesFinalComparison:false,isEstimate:true};
}
export function buildAgentActivity({anchor,provider,row,manifest,all,captures,packets,progress,now,read}){
 const own=all.filter(r=>activeKey(r.anchor,anchor)),reviews=own.filter(r=>r.anchor.startsWith(`review:${anchor}:`)),running=reviews.filter(r=>r.state==='running').slice(0,3),done=reviews.filter(r=>r.state==='done'),final=own.find(r=>r.anchor===anchor),finalResult=final?.state==='done'?read(final):null;
 const captureReady=captures.length===(manifest.batchCount??manifest.batches?.length??0)&&captures.every(r=>r.state==='done'),queued=Math.max(0,packets.length-reviews.length),failed=done.filter(r=>!read(r)?.coverage?.complete).length;
 let stage=!captureReady?'capture':final?.state==='running'?'final':finalResult?(['complete','no_evidence'].includes(finalResult.status)?'complete':'error'):running.length?'review':queued?'queued':failed?'error':'queued';
 const ownedResults=all.filter(r=>ownedKey(r.anchor,anchor)&&r.state==='done').map(read),usage=aggregateProviderUsage(ownedResults,{provider,runningCalls:running.length+(final?.state==='running'?1:0)});
 const ownStarts=own.map(r=>timestamp(r.started)).filter(t=>t!==null),started=ownStarts.length?Math.min(...ownStarts):row.created,workEnds=own.filter(r=>r.state==='done').map(r=>timestamp(read(r)?.completedAt)||timestamp(read(r)?.receipt?.receivedAt)).filter(t=>t!==null),finalEnd=finalResult?(timestamp(finalResult.completedAt)||timestamp(finalResult.receipt?.receivedAt)||now):stage==='error'&&workEnds.length?Math.max(...workEnds):null,end=finalEnd??now;
 const active=stage==='capture'?captures.filter(r=>r.state==='running').slice(0,3):stage==='final'?[final]:running;
 const current=active.map(r=>{let input=read(r)?.activityInput;if(!input&&stage==='review'){const key=r.anchor.slice(`review:${anchor}:`.length),part=packets.find(p=>p.anchor===key);if(part)input=packetActivity(read(part))}return {batch:r.anchor,startedAt:iso(r.started),elapsedMs:Math.max(0,now-r.started),sharedCapture:stage==='capture',...(input||{markets:null,outcomes:null,examples:[],evidence:{}})}});
 const lastCaptureEnd=captures.map(c=>timestamp(read(c)?.completedAt)).filter(t=>t!==null),stageStart=stage==='final'?final.started:active.length?Math.min(...active.map(r=>r.started)):captureReady&&(lastCaptureEnd.length||workEnds.length)?Math.max(...lastCaptureEnd,...workEnds):row.created;
 return {stage,requestAt:iso(row.created),startedAt:iso(started),elapsedMs:Math.max(0,end-started),requestElapsedMs:Math.max(0,end-row.created),stageStartedAt:iso(stageStart),stageElapsedMs:Math.max(0,end-stageStart),waitStartedAt:['capture','queued'].includes(stage)?iso(stageStart):null,batches:{completed:done.length,total:packets.length,totalKnown:captureReady,running:running.length,failed,queued},capture:{completed:captures.filter(r=>r.state==='done').length,total:manifest.batchCount??manifest.batches?.length??0,running:captures.filter(r=>r.state==='running').length},markets:{eligible:manifest.marketCount??manifest.markets?.length??null,reviewable:progress.reviewableMarkets??null,reviewed:progress.markets??0},outcomes:{eligible:manifest.outcomeCount??null,reviewable:progress.reviewableOutcomes??null,reviewed:progress.outcomes??0},current,usage,estimate:stage==='review'||stage==='queued'?reviewTimeEstimate(done.filter(r=>read(r)?.coverage?.complete).map(read),running,queued,now):null};
}
