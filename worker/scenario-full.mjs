import {createHash} from 'node:crypto';
import {deflateRawSync,inflateRawSync} from 'node:zlib';
import {ANCHORS} from '../lib/desk-scenario.mjs';
import {planCapture,captureBatch} from '../lib/market-capture.mjs';
import {splitReviewBatches,reviewBatch,finalReview,selectCandidates} from '../lib/every-market-review.mjs';
import {protectCredential,compactResult} from './scenario-production.mjs';
import {packetActivity,buildAgentActivity} from '../lib/scenario-progress.mjs';
const PIPE='full-universe-v1',q=(db,sql,...a)=>db.prepare(sql).bind(...a);
export const fullServices={planCapture,captureBatch,splitReviewBatches,reviewBatch,finalReview};
const digest=ids=>createHash('sha256').update(JSON.stringify([...ids].sort())).digest('hex');
function manifestSummary(value){return {id:value.id,createdAt:value.createdAt,options:value.options,venue:value.venue,coverage:value.coverage,marketCount:value.markets.length,outcomeCount:value.markets.every(m=>Array.isArray(m.tokenIds))?value.markets.reduce((n,m)=>n+m.tokenIds.length,0):null,outcomeIdDigest:value.markets.every(m=>Array.isArray(m.tokenIds))?digest(value.markets.flatMap(m=>m.tokenIds)):null,kindOutcomeCounts:Object.fromEntries(['Teams','Spreads','Totals','Player props'].map(k=>[k,value.markets.filter(m=>m.kind===k).reduce((n,m)=>n+(m.tokenIds?.length||0),0)])),batchCount:value.batches.length,marketIdDigest:digest(value.markets.map(m=>m.marketId)),kindCounts:Object.fromEntries(['Teams','Spreads','Totals','Player props'].map(k=>[k,value.markets.filter(m=>m.kind===k).length]))}}
const manifestFor=row=>{const envelope=JSON.parse(row.packet);return envelope.summary||unpack(envelope)};
const captureCount=m=>m.batchCount??m.batches.length,eligibleCount=m=>m.marketCount??m.markets.length;
const outcomeAccountingComplete=(m,accounting)=>{const ids=accounting.flatMap(a=>(a.outcomes||[]).map(o=>o.tokenId));return new Set(ids).size===ids.length&&(!m.outcomeIdDigest||ids.length===m.outcomeCount&&digest(ids)===m.outcomeIdDigest)};
const accountingComplete=(m,ids)=>ids.length===eligibleCount(m)&&new Set(ids).size===ids.length&&(m.marketIdDigest?digest(ids)===m.marketIdDigest:ids.every(id=>m.markets.some(x=>x.marketId===id)));
export function pack(value){const raw=Buffer.from(JSON.stringify(value));if(raw.length>32000000)throw Error('Capture storage bound exceeded');const payload=deflateRawSync(raw,{level:9}).toString('base64');if(payload.length>1850000)throw Error('Compressed capture storage bound exceeded');return JSON.stringify({pipeline:value.pipeline,...(value.pipeline?{summary:manifestSummary(value)}:{}),coverage:value.coverage,encoding:'deflate-base64-v1',payload})}
export function unpack(value){const d=typeof value==='string'?JSON.parse(value):value;return d.encoding==='deflate-base64-v1'?JSON.parse(inflateRawSync(Buffer.from(d.payload,'base64'),{maxOutputLength:32000000}).toString()):d}
export const isFull=row=>!!row.packet&&JSON.parse(row.packet).pipeline===PIPE;
const rows=async(db,id)=>(await q(db,'SELECT anchor,state,result,started FROM desk_public_ballots WHERE run_id=?',id).all()).results||[];
const read=r=>r?.result?unpack(r.result):null;
export function matchedPlayerProfiles(captures){
 if(!captures.length||captures.some(c=>!Array.isArray(c?.matchedPlayerIds)))return null;
 return new Set(captures.flatMap(c=>c.matchedPlayerIds).filter(id=>typeof id==='string'&&id.length>0)).size;
}
const RULE_ENGINE='execution-and-evidence-rules-v1';
const hasMissingEvidence=(outcome,market)=>[outcome.reason,...(market.reasons||[])].some(r=>typeof r==='string'&&/evidence/.test(r));
export function ruleAssessment(accounting,anchor){
 const evaluations=[];for(const market of accounting||[])for(const outcome of market.outcomes||[])if(outcome.state==='excluded')evaluations.push({tokenId:outcome.tokenId,marketId:market.marketId,probability:null,reasonCode:hasMissingEvidence(outcome,market)?'insufficient_evidence':'unfillable',reason:outcome.reason||market.primaryReason||'unavailable',assessmentType:'rules',fundable:false});
 return {id:anchor,status:'complete',assessmentType:'rules',engine:RULE_ENGINE,providerCalled:false,evaluations,coverage:{complete:true,ruleAssessedOutcomes:evaluations.length}};
}
function validateCaptureOutcomes(manifest,next,packet){
 const expectedMarkets=manifest.markets.filter(m=>next.marketIds.includes(m.marketId)),actual=new Map(),quoteIds=new Set();
 for(const market of packet.accounting||[])for(const outcome of market.outcomes||[]){if(!outcome.tokenId||actual.has(outcome.tokenId)||!['reviewable','excluded'].includes(outcome.state)||outcome.state==='excluded'&&!outcome.reason)throw Error('Invalid outcome accounting');actual.set(outcome.tokenId,{...outcome,marketId:market.marketId})}
 if(expectedMarkets.every(m=>Array.isArray(m.tokenIds)))for(const market of expectedMarkets){if(market.tokenIds.length!==(packet.accounting.find(a=>a.marketId===market.marketId)?.outcomes?.length||0))throw Error('Missing outcome accounting');for(const tokenId of market.tokenIds)if(actual.get(tokenId)?.marketId!==market.marketId)throw Error('Missing outcome accounting')}
 for(const quote of packet.quotes||[]){if(quoteIds.has(quote.tokenId)||actual.get(quote.tokenId)?.marketId!==quote.marketId||actual.get(quote.tokenId)?.state!=='reviewable'||quote.fundable===false)throw Error('Quote does not match executable accounting');quoteIds.add(quote.tokenId)}
 if([...actual].some(([id,o])=>o.state==='reviewable'&&!quoteIds.has(id)))throw Error('Reviewable outcome was omitted');
}
export function assessmentSummary(accounting,reviewResults,ruleResults,expectedMarkets=accounting.length,expectedOutcomes=null){
 const expected=new Map(),markets=new Map(),model=new Map(),rules=new Map(),errors=[];
 for(const m of accounting){if(markets.has(m.marketId))errors.push('duplicate_market');markets.set(m.marketId,m);for(const o of m.outcomes||[]){if(expected.has(o.tokenId))errors.push('duplicate_outcome');expected.set(o.tokenId,{...o,market:m})}}
 for(const r of reviewResults){if(!r?.coverage?.complete)continue;for(const e of r.evaluations||[]){const o=expected.get(e.tokenId);if(!o||o.market.marketId!==e.marketId||o.state!=='reviewable'||model.has(e.tokenId)){errors.push('invalid_model_disposition');continue}model.set(e.tokenId,e)}}
 for(const r of ruleResults){if(r?.assessmentType!=='rules'||!r?.coverage?.complete){errors.push('invalid_rule_batch');continue}for(const e of r.evaluations||[]){const o=expected.get(e.tokenId);if(!o||o.market.marketId!==e.marketId||o.state!=='excluded'||rules.has(e.tokenId)||e.probability!==null||e.fundable!==false||e.assessmentType!=='rules'||!['unfillable','insufficient_evidence'].includes(e.reasonCode)){errors.push('invalid_rule_disposition');continue}rules.set(e.tokenId,e)}}
 const totalOutcomes=expectedOutcomes??expected.size,assessed=new Set([...model.keys(),...rules.keys()]);
 const byType={};for(const kind of ['Teams','Spreads','Totals','Player props'])byType[kind]={eligible:0,assessed:0,modelReviewed:0,ruleAssessed:0,estimated:0,mixed:0,eligibleOutcomes:0,assessedOutcomes:0,modelReviewedOutcomes:0,ruleAssessedOutcomes:0,estimatedOutcomes:0};
 let assessedMarkets=0,ruleAssessedMarkets=0,mixedMarkets=0;const modelMarkets=new Set(),estimatedMarkets=new Set();let estimatedOutcomes=0;
 for(const m of accounting){const t=byType[m.kind]||(byType[m.kind]={eligible:0,assessed:0,modelReviewed:0,ruleAssessed:0,estimated:0,mixed:0,eligibleOutcomes:0,assessedOutcomes:0,modelReviewedOutcomes:0,ruleAssessedOutcomes:0,estimatedOutcomes:0}),outcomes=m.outcomes||[],all=outcomes.length>0&&outcomes.every(o=>assessed.has(o.tokenId)),hasModel=outcomes.some(o=>model.has(o.tokenId)),allRules=outcomes.length>0&&outcomes.every(o=>rules.has(o.tokenId)),mixed=all&&hasModel&&outcomes.some(o=>rules.has(o.tokenId)),estimated=outcomes.filter(o=>model.get(o.tokenId)?.probability!=null);
  t.eligible++;t.eligibleOutcomes+=outcomes.length;if(all){assessedMarkets++;t.assessed++}if(hasModel){modelMarkets.add(m.marketId);t.modelReviewed++}if(allRules){ruleAssessedMarkets++;t.ruleAssessed++}if(mixed){mixedMarkets++;t.mixed++}if(estimated.length){estimatedMarkets.add(m.marketId);t.estimated++}estimatedOutcomes+=estimated.length;t.estimatedOutcomes+=estimated.length;
  for(const o of outcomes){if(assessed.has(o.tokenId))t.assessedOutcomes++;if(model.has(o.tokenId))t.modelReviewedOutcomes++;if(rules.has(o.tokenId))t.ruleAssessedOutcomes++}
 }
 const assessmentComplete=errors.length===0&&accounting.length===expectedMarkets&&assessedMarkets===expectedMarkets&&expected.size===totalOutcomes&&assessed.size===totalOutcomes;
 return {eligibleMarkets:expectedMarkets,eligibleOutcomes:totalOutcomes,assessedMarkets,assessedOutcomes:assessed.size,modelReviewedMarkets:modelMarkets.size,modelReviewedOutcomes:model.size,ruleAssessedMarkets,ruleAssessedOutcomes:rules.size,unavailableMarkets:ruleAssessedMarkets,unavailableOutcomes:rules.size,estimatedMarkets:estimatedMarkets.size,estimatedOutcomes,mixedMarkets,unassessedMarkets:Math.max(0,expectedMarkets-assessedMarkets),unassessedOutcomes:Math.max(0,totalOutcomes-assessed.size),assessmentComplete,byType,errors};
}
async function storeRuleAssessment(db,id,captureKey,accounting,anchor,now){const result=ruleAssessment(accounting,anchor);await q(db,"INSERT INTO desk_public_ballots(run_id,anchor,state,started,result) VALUES(?,?,'done',?,?) ON CONFLICT(run_id,anchor) DO NOTHING",id,`assessment:${anchor}:${captureKey}`,now,pack(result)).run()}
async function claim(db,id,key,now,activityInput=null){try{return !!await q(db,"INSERT INTO desk_public_ballots(run_id,anchor,state,started,result) VALUES(?,?,'running',?,?) RETURNING anchor",id,key,now,activityInput?pack({status:'analyzing',activityInput}):null).first()}catch{return false}}
async function save(db,id,key,result,env,raw){const receipt=raw?await protectCredential(pack(raw),env.DESK_SCENARIO_TOKEN_KEY,`receipt:${id}:${key}`):null;await q(db,"UPDATE desk_public_ballots SET state='done',result=?,receipt=? WHERE run_id=? AND anchor=? AND state='running'",pack({...result,completedAt:new Date().toISOString()}),receipt,id,key).run()}
const safeResult=r=>{const {packet,rawResponse,raw,originalText,...safe}=r;return safe};
export async function makePlan(options,get,policy,services=fullServices){const plan=await services.planCapture(options,get,policy);return {...plan,pipeline:PIPE}}
export async function fullCapture(row,env,get,now,services=fullServices){
 const db=env.DB,manifest=unpack(row.packet),all=await rows(db,row.id);
 const next=manifest.batches.find(b=>!all.some(r=>r.anchor==='capture:'+b.index));
 if(!next)return {status:'analyzing',captureReady:all.filter(r=>r.anchor.startsWith('capture:')&&r.state==='done').length===manifest.batches.length};
 const key='capture:'+next.index,selected=manifest.markets.filter(m=>next.marketIds.includes(m.marketId)),inventory=packetActivity({...manifest,quotes:[]});
 const activityInput={markets:selected.length,outcomes:selected.every(m=>Array.isArray(m.tokenIds))?selected.reduce((n,m)=>n+m.tokenIds.length,0):null,examples:selected.slice(0,3).map(m=>({question:m.question,event:m.event,kind:m.kind})),evidence:inventory.evidence,evidenceScope:'capture_inventory'};
 if(!await claim(db,row.id,key,now,activityInput))return {status:'analyzing'};
 try{const packet=await services.captureBatch(manifest,next.index,get);const expectedIds=new Set(next.marketIds),accounted=new Set((packet.accounting||[]).map(x=>x.marketId));if(accounted.size!==expectedIds.size||packet.accounting.length!==expectedIds.size||[...accounted].some(id=>!expectedIds.has(id)))throw Error('Incomplete capture accounting');validateCaptureOutcomes(manifest,next,packet);const parts=services.splitReviewBatches(packet,{targetBytes:170000,maxMarkets:100});
  for(let i=0;i<parts.length;i++)await q(db,"INSERT INTO desk_public_ballots(run_id,anchor,state,started,result) VALUES(?,?,'done',?,?) ON CONFLICT(run_id,anchor) DO NOTHING",row.id,`packet:${next.index}:${i}`,now,pack(parts[i])).run();
  const reviewMarkets=new Set(parts.flatMap(p=>p.quotes.map(x=>x.marketId))).size;if(reviewMarkets>0)await q(db,"UPDATE desk_public_runs SET packet=json_set(packet,'$.coverage.evidenceLinkedOutcomes',1) WHERE id=? AND COALESCE(json_extract(packet,'$.coverage.evidenceLinkedOutcomes'),0)=0",row.id).run();
  for(const a of ANCHORS)await storeRuleAssessment(db,row.id,key,packet.accounting,a.id,now);
  const matchedPlayerIds=[...new Set(parts.flatMap(p=>p.quotes.map(q=>q.playerEvidenceId)).filter(id=>typeof id==='string'&&id.length>0))];
  await save(db,row.id,key,{status:packet.coverage.bookRequestsComplete===false?'partial':'complete',coverage:packet.coverage,accounting:packet.accounting,reviewMarkets,matchedPlayerIds,parts:parts.length,capturedAt:packet.capturedAt||packet.createdAt},env);
 }catch{await save(db,row.id,key,{status:'error',message:'This market batch could not be captured. It is explicitly excluded from complete coverage.',reviewMarkets:0,parts:0},env)}
 return {status:'analyzing'};
}
export async function fullAnalyze(row,anchor,env,get,now,services=fullServices){
 const db=env.DB,all=await rows(db,row.id),manifest=manifestFor(row),done=all.find(r=>r.anchor===anchor);if(done)return done.state==='done'?(read(done)||{status:'analyzing'}):{status:'analyzing',phase:'final'};if(!row.active)return {id:anchor,status:'error',message:'This run is no longer active; no new provider request was sent.'};
 const captures=all.filter(r=>r.anchor.startsWith('capture:'));
 if(captures.length!==captureCount(manifest)||captures.some(r=>r.state!=='done'))return {status:'analyzing',phase:'capture'};
 const missingAssessments=captures.filter(c=>!all.some(r=>r.anchor===`assessment:${anchor}:${c.anchor}`));if(missingAssessments.length){for(const c of missingAssessments.slice(0,6))await storeRuleAssessment(db,row.id,c.anchor,read(c)?.accounting||[],anchor,now);return {status:'analyzing',phase:'assessment'}}
 const packets=all.filter(r=>r.anchor.startsWith('packet:')).sort((a,b)=>a.anchor.localeCompare(b.anchor));
 const running=all.filter(r=>r.anchor.startsWith(`review:${anchor}:`)&&r.state==='running').length;
 const next=packets.filter(p=>!all.some(r=>r.anchor===`review:${anchor}:${p.anchor}`)).slice(0,Math.max(0,3-running));
 if(next.length){await Promise.all(next.map(async part=>{const key=`review:${anchor}:${part.anchor}`,packet=read(part);if(!await claim(db,row.id,key,now,packetActivity(packet)))return;
  let result;try{result=await services.reviewBatch(anchor,packet,{...env,DESK_SCENARIO_INFERENCE_ENABLED:'1',DESK_SCENARIO_PILOT_MODE:'1'},get)}catch{result={id:anchor,status:'error',message:'Provider batch unavailable. No automatic paid retry was sent.',coverage:{complete:false,reviewedMarkets:0}}}
  await save(db,row.id,key,safeResult(result),env,result.rawResponse?{rawResponse:result.rawResponse,receipt:result.receipt}:null);
 }));return {status:'analyzing',phase:'review'};}
 const reviews=all.filter(r=>r.anchor.startsWith(`review:${anchor}:`));if(reviews.some(r=>r.state!=='done'))return {status:'analyzing'};
 if(!await claim(db,row.id,anchor,now,{markets:null,outcomes:null,examples:[],evidence:{},scope:'own_global_finalists'}))return {status:'analyzing'};
 let result;
 const accounted=captures.flatMap(r=>read(r)?.accounting||[]).map(x=>x.marketId);const completeAccounting=accountingComplete(manifest,accounted);
 const assessments=all.filter(r=>r.anchor.startsWith(`assessment:${anchor}:`)).map(read),summary=assessmentSummary(captures.flatMap(readCapture=>read(readCapture)?.accounting||[]),reviews.map(read),assessments,eligibleCount(manifest),manifest.outcomeCount??null);
 const incomplete=!summary.assessmentComplete||!outcomeAccountingComplete(manifest,captures.flatMap(r=>read(r)?.accounting||[]))||!completeAccounting||!manifest.coverage.discoveryComplete||captures.some(r=>read(r)?.status!=='complete')||reviews.length!==packets.length||reviews.some(r=>!read(r)?.coverage?.complete);
 if(incomplete)result={id:anchor,status:'coverage_incomplete',message:'Some markets or analysis batches were unavailable. A best-across-all recommendation cannot be claimed. Completed batches are counted below.'};
 else if(!packets.length)result={id:anchor,status:'no_evidence',message:'Every eligible market was checked, but none had the matched evidence, executable depth and fresh prices required for a recommendation.'};
 else{const entries=[];for(const p of packets){const packet=read(p),review=read(reviews.find(r=>r.anchor===`review:${anchor}:${p.anchor}`));const picks=selectCandidates(review,packet,20),ids=new Set(picks.map(x=>x.tokenId));const quotes=packet.quotes.filter(x=>ids.has(x.tokenId));entries.push({packet:{...packet,quotes},result:review})}
  const nomineeQuotes=entries.flatMap(e=>e.packet.quotes),nomineePlayers=[...new Map(entries.flatMap(e=>e.packet.players||[]).map(p=>[p.id,p])).values()],nomineeEvidence=[...new Map(entries.flatMap(e=>e.packet.evidence||[]).map(e=>[e.source,e])).values()];
  const nominees={...entries[0].packet,quotes:nomineeQuotes,players:nomineePlayers,evidence:nomineeEvidence},finalists=selectCandidates({status:'complete',coverage:{complete:true},evaluations:entries.flatMap(e=>e.result.evaluations)},nominees,20).map(c=>c.quote),finalPlayerIds=new Set(finalists.map(q=>q.playerEvidenceId)),finalSources=new Set(finalists.flatMap(q=>q.matchedSources||[]));
  await q(db,"UPDATE desk_public_ballots SET result=? WHERE run_id=? AND anchor=? AND state='running'",pack({status:'analyzing',activityInput:{...packetActivity({quotes:finalists,players:nomineePlayers.filter(p=>finalPlayerIds.has(p.id)),evidence:nomineeEvidence.filter(e=>finalSources.has(e.source))}),scope:'own_global_finalists'}}),row.id,anchor).run();
  try{result=await services.finalReview(anchor,entries,{...env,DESK_SCENARIO_INFERENCE_ENABLED:'1',DESK_SCENARIO_PILOT_MODE:'1'},get)}catch{result={id:anchor,status:'error',message:'The final comparison did not complete. No automatic paid retry was sent.'}}
 }
 result.reviewCoverage={...result.reviewCoverage,...summary,reviewedMarkets:summary.modelReviewedMarkets,reviewedOutcomes:summary.modelReviewedOutcomes,complete:!incomplete,availableUniverseReviewed:!incomplete};result.canFund=!incomplete&&result.status==='complete'&&result.ballot?.decision==='allocate'&&result.ballot.plays.every(p=>p.quote.fundable!==false);
 const safe=compactResult(result);delete safe.packet;await save(db,row.id,anchor,safe,env,result.rawResponse?{rawResponse:result.rawResponse,receipt:result.receipt}:null);return safe;
}
export async function collectFull(db,row,now){
 const readCache=new Map(),read=r=>{if(!r?.result)return null;if(!readCache.has(r))readCache.set(r,unpack(r.result));return readCache.get(r)};
 let all=await rows(db,row.id);for(const r of all){if(r.state==='running'&&now-r.started>480000){await q(db,"UPDATE desk_public_ballots SET state='done',result=? WHERE run_id=? AND anchor=? AND state='running'",pack({id:r.anchor,status:'error',completedAt:new Date(now).toISOString(),coverage:{complete:false,reviewedMarkets:0},message:'This step was interrupted. No automatic paid retry was sent.'}),row.id,r.anchor).run();r.state='done';r.result=pack({status:'error',completedAt:new Date(now).toISOString(),coverage:{complete:false,reviewedMarkets:0}})}}
 const manifest=manifestFor(row),captures=all.filter(r=>r.anchor.startsWith('capture:')),packets=all.filter(r=>r.anchor.startsWith('packet:')),results=ANCHORS.map(a=>read(all.find(r=>r.anchor===a.id&&r.state==='done'))).filter(Boolean);
 const accounting=captures.flatMap(r=>read(r)?.accounting||[]),counts={},excluded={};for(const a of accounting){counts[a.state]=(counts[a.state]||0)+1;for(const reason of a.state==='excluded'?[a.primaryReason||a.reasons?.[0]||'unknown_exclusion']:[])excluded[reason]=(excluded[reason]||0)+1}
 const reviewMarkets=captures.reduce((n,r)=>n+(read(r)?.reviewMarkets||0),0),reviewableOutcomes=captures.reduce((n,r)=>n+(read(r)?.coverage?.reviewableOutcomes??read(r)?.coverage?.evidenceLinkedOutcomes??0),0),reviewProgress={};
 for(const a of ANCHORS){const batch=all.filter(r=>r.anchor.startsWith(`review:${a.id}:`)),finished=batch.filter(r=>r.state==='done'),ok=finished.map(read).filter(r=>r?.coverage?.complete);reviewProgress[a.id]={total:packets.length,done:finished.length,failed:finished.length-ok.length,issues:finished.filter(r=>!read(r)?.coverage?.complete).map(r=>({batch:r.anchor,message:read(r)?.message||'Incomplete analysis',code:read(r)?.code||null,issue:read(r)?.issue||null,usage:read(r)?.receipt?.usage||null})),markets:ok.reduce((n,r)=>n+(r.coverage.reviewedMarkets||0),0),outcomes:ok.reduce((n,r)=>n+(r.coverage.reviewedOutcomes||0),0)}}
 for(const a of ANCHORS){const summary=assessmentSummary(accounting,all.filter(r=>r.anchor.startsWith(`review:${a.id}:`)).map(read),all.filter(r=>r.anchor.startsWith(`assessment:${a.id}:`)).map(read),eligibleCount(manifest),manifest.outcomeCount??null);Object.assign(reviewProgress[a.id],summary,{markets:summary.modelReviewedMarkets,outcomes:summary.modelReviewedOutcomes});}
 for(const a of ANCHORS)reviewProgress[a.id].activity=buildAgentActivity({anchor:a.id,provider:a.provider,row,manifest,all,captures,packets,progress:{...reviewProgress[a.id],reviewableMarkets:reviewMarkets,reviewableOutcomes},now,read});
 const captureReady=captures.length===captureCount(manifest)&&captures.every(r=>r.state==='done');
 const completeAccounting=accountingComplete(manifest,accounting.map(x=>x.marketId));
 const allReviewed=outcomeAccountingComplete(manifest,accounting)&&ANCHORS.every(a=>reviewProgress[a.id].assessmentComplete)&&completeAccounting&&captureReady&&ANCHORS.every(a=>reviewProgress[a.id].done===packets.length&&reviewProgress[a.id].failed===0)&&captures.every(r=>read(r)?.status==='complete')&&manifest.coverage.discoveryComplete;
 const reviewed=Math.min(...ANCHORS.map(a=>reviewProgress[a.id].markets));const minimum=field=>Math.min(...ANCHORS.map(a=>reviewProgress[a.id][field]||0));
 const coverage={...manifest.coverage,quoteAttemptedMarkets:accounting.length,quotedMarkets:accounting.filter(a=>a.state==='quoted'||a.state==='reviewable').length,reviewableMarkets:reviewMarkets,selectedMarkets:reviewMarkets,modelReviewedMarkets:reviewed,eligibleMarkets:eligibleCount(manifest),universeComplete:allReviewed,allAgentsComplete:allReviewed&&results.length===5&&results.every(r=>['complete','no_evidence'].includes(r.status)),analysisMode:PIPE,captureExclusions:excluded,unreviewedMarkets:Math.max(0,reviewMarkets-reviewed),byAgent:reviewProgress,eligibleOutcomes:manifest.outcomeCount??accounting.reduce((n,m)=>n+(m.outcomes?.length||0),0),assessedMarkets:minimum('assessedMarkets'),assessedOutcomes:minimum('assessedOutcomes'),modelReviewedOutcomes:minimum('modelReviewedOutcomes'),ruleAssessedMarkets:minimum('ruleAssessedMarkets'),ruleAssessedOutcomes:minimum('ruleAssessedOutcomes'),unavailableMarkets:minimum('ruleAssessedMarkets'),unavailableOutcomes:minimum('ruleAssessedOutcomes'),estimatedMarkets:minimum('estimatedMarkets'),estimatedOutcomes:minimum('estimatedOutcomes'),mixedMarkets:minimum('mixedMarkets'),unassessedMarkets:Math.max(0,eligibleCount(manifest)-minimum('assessedMarkets')),unassessedOutcomes:Math.max(0,(manifest.outcomeCount??accounting.reduce((n,m)=>n+(m.outcomes?.length||0),0))-minimum('assessedOutcomes')),assessmentComplete:allReviewed,availableUniverseReviewed:allReviewed};
 // Per-batch accounting is the authority: do not infer quote counts from selected candidates.
 coverage.quotedMarkets=captures.reduce((n,r)=>n+(read(r)?.coverage?.quotedMarkets||0),0);
 coverage.freshOutcomes=captures.reduce((n,r)=>n+(read(r)?.coverage?.freshOutcomes||0),0);
 coverage.evidenceLinkedOutcomes=captures.reduce((n,r)=>n+(read(r)?.coverage?.evidenceLinkedOutcomes||0),0);
 coverage.propsMissingEvidence=manifest.coverage.propsMissingEvidence||0;
 coverage.playerProfiles=matchedPlayerProfiles(captures.map(read));
 const byType={};for(const type of ['Teams','Spreads','Totals','Player props']){byType[type]={eligible:manifest.kindCounts?.[type]??manifest.markets.filter(m=>m.kind===type).length,selected:captures.reduce((n,r)=>n+(read(r)?.coverage?.byType?.[type]?.selected||0),0)};for(const field of ['assessed','modelReviewed','ruleAssessed','estimated','mixed','eligibleOutcomes','assessedOutcomes','modelReviewedOutcomes','ruleAssessedOutcomes','estimatedOutcomes'])byType[type][field]=Math.min(...ANCHORS.map(a=>reviewProgress[a.id].byType[type]?.[field]||0));}coverage.byType=byType;
 if(results.length===5&&row.active){await q(db,'UPDATE desk_public_runs SET active=0 WHERE id=?',row.id).run();row.active=0}
 const quoteMap=new Map();for(const r of results){for(const p of r.ballot?.plays||[])quoteMap.set(p.quote.tokenId,p.quote);if(r.ballot?.bestPick)quoteMap.set(r.ballot.bestPick.quote.tokenId,r.ballot.bestPick.quote)}
 const phase=!captureReady?'capture':results.length===5?'completed':'review';
 return {id:row.id,createdAt:new Date(row.created).toISOString(),options:JSON.parse(row.options),status:row.active?'analyzing':'completed',ready:true,pipeline:PIPE,source:'live-api',pilot:true,shareId:row.share_id||null,results,progress:{phase,capture:{total:captureCount(manifest),done:captures.filter(r=>r.state==='done').length,failed:captures.filter(r=>r.state==='done'&&read(r)?.status!=='complete').length},reviews:reviewProgress},packet:{id:manifest.id,createdAt:manifest.createdAt,venue:'Polymarket international',options:manifest.options,coverage,marketsScanned:coverage.marketsScreened,quotes:[...quoteMap.values()],evidence:[],players:[],audit:[]}};
}

export async function retryFull(row,anchor,env,now){
 if(!isFull(row)||!ANCHORS.some(a=>a.id===anchor))return {error:'Invalid full review'};
 const db=env.DB,all=await rows(db,row.id),failed=all.filter(r=>r.anchor.startsWith(`review:${anchor}:`)&&r.state==='done'&&!read(r)?.coverage?.complete),final=all.find(r=>r.anchor===anchor);
 if(!failed.length)return {error:'No incomplete review batches to retry'};
 if(all.some(r=>r.anchor.startsWith(`review:${anchor}:`)&&r.state==='running'))return {error:'This Anchor still has a review in progress'};
 if(!row.active){const active=await q(db,'SELECT id FROM desk_public_runs WHERE active=1').first();if(active)return {error:'Another comparison is running. Retry this analysis when it finishes.'};await q(db,'UPDATE desk_public_runs SET active=1 WHERE id=?',row.id).run()}
 // Archive failed attempts and their encrypted receipts; never erase them.
 for(const r of [...failed,...(final?[final]:[])])await q(db,'UPDATE desk_public_ballots SET anchor=? WHERE run_id=? AND anchor=?',`archived:${now}:${r.anchor}`,row.id,r.anchor).run();
 return {status:'analyzing',retriedBatches:failed.length,id:row.id,anchor};
}
