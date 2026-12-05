import {createHash} from 'node:crypto';
import {deflateRawSync,inflateRawSync} from 'node:zlib';
import {ANCHORS} from '../lib/desk-scenario.mjs';
import {planCapture,captureBatch} from '../lib/market-capture.mjs';
import {splitReviewBatches,reviewBatch,finalReview,selectCandidates} from '../lib/every-market-review.mjs';
import {protectCredential,compactResult} from './scenario-production.mjs';
const PIPE='full-universe-v1',q=(db,sql,...a)=>db.prepare(sql).bind(...a);
export const fullServices={planCapture,captureBatch,splitReviewBatches,reviewBatch,finalReview};
const digest=ids=>createHash('sha256').update(JSON.stringify([...ids].sort())).digest('hex');
function manifestSummary(value){return {id:value.id,createdAt:value.createdAt,options:value.options,venue:value.venue,coverage:value.coverage,marketCount:value.markets.length,batchCount:value.batches.length,marketIdDigest:digest(value.markets.map(m=>m.marketId)),kindCounts:Object.fromEntries(['Teams','Spreads','Totals','Player props'].map(k=>[k,value.markets.filter(m=>m.kind===k).length]))}}
const manifestFor=row=>{const envelope=JSON.parse(row.packet);return envelope.summary||unpack(envelope)};
const captureCount=m=>m.batchCount??m.batches.length,eligibleCount=m=>m.marketCount??m.markets.length;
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
async function claim(db,id,key,now){try{return !!await q(db,"INSERT INTO desk_public_ballots(run_id,anchor,state,started) VALUES(?,?,'running',?) RETURNING anchor",id,key,now).first()}catch{return false}}
async function save(db,id,key,result,env,raw){const receipt=raw?await protectCredential(pack(raw),env.DESK_SCENARIO_TOKEN_KEY,`receipt:${id}:${key}`):null;await q(db,"UPDATE desk_public_ballots SET state='done',result=?,receipt=? WHERE run_id=? AND anchor=? AND state='running'",pack(result),receipt,id,key).run()}
const safeResult=r=>{const {packet,rawResponse,raw,originalText,...safe}=r;return safe};
export async function makePlan(options,get,policy,services=fullServices){const plan=await services.planCapture(options,get,policy);return {...plan,pipeline:PIPE}}
export async function fullCapture(row,env,get,now,services=fullServices){
 const db=env.DB,manifest=unpack(row.packet),all=await rows(db,row.id);
 const next=manifest.batches.find(b=>!all.some(r=>r.anchor==='capture:'+b.index));
 if(!next)return {status:'analyzing',captureReady:all.filter(r=>r.anchor.startsWith('capture:')&&r.state==='done').length===manifest.batches.length};
 const key='capture:'+next.index;if(!await claim(db,row.id,key,now))return {status:'analyzing'};
 try{const packet=await services.captureBatch(manifest,next.index,get);const expectedIds=new Set(next.marketIds),accounted=new Set((packet.accounting||[]).map(x=>x.marketId));if(accounted.size!==expectedIds.size||packet.accounting.length!==expectedIds.size||[...accounted].some(id=>!expectedIds.has(id)))throw Error('Incomplete capture accounting');const parts=services.splitReviewBatches(packet,{targetBytes:170000,maxMarkets:100});
  for(let i=0;i<parts.length;i++)await q(db,"INSERT INTO desk_public_ballots(run_id,anchor,state,started,result) VALUES(?,?,'done',?,?) ON CONFLICT(run_id,anchor) DO NOTHING",row.id,`packet:${next.index}:${i}`,now,pack(parts[i])).run();
  const reviewMarkets=new Set(parts.flatMap(p=>p.quotes.map(x=>x.marketId))).size;if(reviewMarkets>0)await q(db,"UPDATE desk_public_runs SET packet=json_set(packet,'$.coverage.evidenceLinkedOutcomes',1) WHERE id=? AND COALESCE(json_extract(packet,'$.coverage.evidenceLinkedOutcomes'),0)=0",row.id).run();
  const matchedPlayerIds=[...new Set(parts.flatMap(p=>p.quotes.map(q=>q.playerEvidenceId)).filter(id=>typeof id==='string'&&id.length>0))];
  await save(db,row.id,key,{status:packet.coverage.bookRequestsComplete===false?'partial':'complete',coverage:packet.coverage,accounting:packet.accounting,reviewMarkets,matchedPlayerIds,parts:parts.length,capturedAt:packet.createdAt},env);
 }catch{await save(db,row.id,key,{status:'error',message:'This market batch could not be captured. It is explicitly excluded from complete coverage.',reviewMarkets:0,parts:0},env)}
 return {status:'analyzing'};
}
export async function fullAnalyze(row,anchor,env,get,now,services=fullServices){
 const db=env.DB,all=await rows(db,row.id),manifest=manifestFor(row),done=all.find(r=>r.anchor===anchor);if(done)return read(done)||{status:'analyzing'};if(!row.active)return {id:anchor,status:'error',message:'This run is no longer active; no new provider request was sent.'};
 const captures=all.filter(r=>r.anchor.startsWith('capture:'));
 if(captures.length!==captureCount(manifest)||captures.some(r=>r.state!=='done'))return {status:'analyzing',phase:'capture'};
 const packets=all.filter(r=>r.anchor.startsWith('packet:')).sort((a,b)=>a.anchor.localeCompare(b.anchor));
 const running=all.filter(r=>r.anchor.startsWith(`review:${anchor}:`)&&r.state==='running').length;
 const next=packets.filter(p=>!all.some(r=>r.anchor===`review:${anchor}:${p.anchor}`)).slice(0,Math.max(0,3-running));
 if(next.length){await Promise.all(next.map(async part=>{const key=`review:${anchor}:${part.anchor}`;if(!await claim(db,row.id,key,now))return;
  let result;try{result=await services.reviewBatch(anchor,read(part),{...env,DESK_SCENARIO_INFERENCE_ENABLED:'1',DESK_SCENARIO_PILOT_MODE:'1'},get)}catch{result={id:anchor,status:'error',message:'Provider batch unavailable. No automatic paid retry was sent.',coverage:{complete:false,reviewedMarkets:0}}}
  await save(db,row.id,key,safeResult(result),env,result.rawResponse?{rawResponse:result.rawResponse,receipt:result.receipt}:null);
 }));return {status:'analyzing',phase:'review'};}
 const reviews=all.filter(r=>r.anchor.startsWith(`review:${anchor}:`));if(reviews.some(r=>r.state!=='done'))return {status:'analyzing'};
 if(!await claim(db,row.id,anchor,now))return {status:'analyzing'};
 let result;
 const accounted=captures.flatMap(r=>read(r)?.accounting||[]).map(x=>x.marketId);const completeAccounting=accountingComplete(manifest,accounted);
 const incomplete=!completeAccounting||!manifest.coverage.discoveryComplete||captures.some(r=>read(r)?.status!=='complete')||reviews.length!==packets.length||reviews.some(r=>!read(r)?.coverage?.complete);
 if(incomplete)result={id:anchor,status:'coverage_incomplete',message:'Some markets or analysis batches were unavailable. A best-across-all recommendation cannot be claimed. Completed batches are counted below.'};
 else if(!packets.length)result={id:anchor,status:'no_evidence',message:'Every eligible market was checked, but none had the matched evidence, executable depth and fresh prices required for a recommendation.'};
 else{const entries=[];for(const p of packets){const packet=read(p),review=read(reviews.find(r=>r.anchor===`review:${anchor}:${p.anchor}`));const picks=selectCandidates(review,packet,20),ids=new Set(picks.map(x=>x.tokenId));const quotes=packet.quotes.filter(x=>ids.has(x.tokenId));entries.push({packet:{...packet,quotes},result:review})}
  try{result=await services.finalReview(anchor,entries,{...env,DESK_SCENARIO_INFERENCE_ENABLED:'1',DESK_SCENARIO_PILOT_MODE:'1'},get)}catch{result={id:anchor,status:'error',message:'The final comparison did not complete. No automatic paid retry was sent.'}}
 }
 const safe=compactResult(result);delete safe.packet;await save(db,row.id,anchor,safe,env,result.rawResponse?{rawResponse:result.rawResponse,receipt:result.receipt}:null);return safe;
}
export async function collectFull(db,row,now){
 let all=await rows(db,row.id);for(const r of all){if(r.state==='running'&&now-r.started>480000){await q(db,"UPDATE desk_public_ballots SET state='done',result=? WHERE run_id=? AND anchor=? AND state='running'",pack({id:r.anchor,status:'error',coverage:{complete:false,reviewedMarkets:0},message:'This step was interrupted. No automatic paid retry was sent.'}),row.id,r.anchor).run();r.state='done';r.result=pack({status:'error',coverage:{complete:false,reviewedMarkets:0}})}}
 const manifest=manifestFor(row),captures=all.filter(r=>r.anchor.startsWith('capture:')),packets=all.filter(r=>r.anchor.startsWith('packet:')),results=ANCHORS.map(a=>read(all.find(r=>r.anchor===a.id))).filter(Boolean);
 const accounting=captures.flatMap(r=>read(r)?.accounting||[]),counts={},excluded={};for(const a of accounting){counts[a.state]=(counts[a.state]||0)+1;for(const reason of a.state==='excluded'?[a.primaryReason||a.reasons?.[0]||'unknown_exclusion']:[])excluded[reason]=(excluded[reason]||0)+1}
 const reviewMarkets=captures.reduce((n,r)=>n+(read(r)?.reviewMarkets||0),0),reviewProgress={};
 for(const a of ANCHORS){const batch=all.filter(r=>r.anchor.startsWith(`review:${a.id}:`)),finished=batch.filter(r=>r.state==='done'),ok=finished.map(read).filter(r=>r?.coverage?.complete);reviewProgress[a.id]={total:packets.length,done:finished.length,failed:finished.length-ok.length,issues:finished.filter(r=>!read(r)?.coverage?.complete).map(r=>({batch:r.anchor,message:read(r)?.message||'Incomplete analysis',code:read(r)?.code||null,issue:read(r)?.issue||null,usage:read(r)?.receipt?.usage||null})),markets:ok.reduce((n,r)=>n+(r.coverage.reviewedMarkets||0),0),outcomes:ok.reduce((n,r)=>n+(r.coverage.reviewedOutcomes||0),0)}}
 const captureReady=captures.length===captureCount(manifest)&&captures.every(r=>r.state==='done');
 const completeAccounting=accountingComplete(manifest,accounting.map(x=>x.marketId));
 const allReviewed=completeAccounting&&captureReady&&ANCHORS.every(a=>reviewProgress[a.id].done===packets.length&&reviewProgress[a.id].failed===0)&&captures.every(r=>read(r)?.status==='complete')&&manifest.coverage.discoveryComplete;
 const reviewed=Math.min(...ANCHORS.map(a=>reviewProgress[a.id].markets));
 const coverage={...manifest.coverage,quoteAttemptedMarkets:accounting.length,quotedMarkets:accounting.filter(a=>a.state==='quoted'||a.state==='reviewable').length,reviewableMarkets:reviewMarkets,selectedMarkets:reviewMarkets,modelReviewedMarkets:reviewed,eligibleMarkets:eligibleCount(manifest),universeComplete:allReviewed,allAgentsComplete:allReviewed,analysisMode:PIPE,captureExclusions:excluded,unreviewedMarkets:Math.max(0,reviewMarkets-reviewed),byAgent:reviewProgress};
 // Per-batch accounting is the authority: do not infer quote counts from selected candidates.
 coverage.quotedMarkets=captures.reduce((n,r)=>n+(read(r)?.coverage?.quotedMarkets||0),0);
 coverage.freshOutcomes=captures.reduce((n,r)=>n+(read(r)?.coverage?.freshOutcomes||0),0);
 coverage.evidenceLinkedOutcomes=captures.reduce((n,r)=>n+(read(r)?.coverage?.evidenceLinkedOutcomes||0),0);
 coverage.propsMissingEvidence=manifest.coverage.propsMissingEvidence||0;
 coverage.playerProfiles=matchedPlayerProfiles(captures.map(read));
 const byType={};for(const type of ['Teams','Spreads','Totals','Player props']){byType[type]={eligible:manifest.kindCounts?.[type]??manifest.markets.filter(m=>m.kind===type).length,selected:captures.reduce((n,r)=>n+(read(r)?.coverage?.byType?.[type]?.selected||0),0)}}coverage.byType=byType;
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
