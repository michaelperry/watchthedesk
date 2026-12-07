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
function manifestSummary(value){if(value.marketPages)return {id:value.id,createdAt:value.createdAt,options:value.options,venue:value.venue,coverage:value.coverage,marketPages:true,batches:value.batches,pageSetDigest:value.pageSetDigest,marketCount:value.marketCount,outcomeCount:value.outcomeCount,outcomeIdDigest:value.outcomeIdDigest,kindOutcomeCounts:value.kindOutcomeCounts,batchCount:value.batches.length,marketIdDigest:value.marketIdDigest,kindCounts:value.kindCounts};return {id:value.id,createdAt:value.createdAt,options:value.options,venue:value.venue,coverage:value.coverage,marketCount:value.markets.length,outcomeCount:value.markets.every(m=>Array.isArray(m.tokenIds))?value.markets.reduce((n,m)=>n+m.tokenIds.length,0):null,outcomeIdDigest:value.markets.every(m=>Array.isArray(m.tokenIds))?digest(value.markets.flatMap(m=>m.tokenIds)):null,kindOutcomeCounts:Object.fromEntries(['Teams','Spreads','Totals','Player props','Other sports'].map(k=>[k,value.markets.filter(m=>m.kind===k).reduce((n,m)=>n+(m.tokenIds?.length||0),0)])),batchCount:value.batches.length,marketIdDigest:digest(value.markets.map(m=>m.marketId)),kindCounts:Object.fromEntries(['Teams','Spreads','Totals','Player props','Other sports'].map(k=>[k,value.markets.filter(m=>m.kind===k).length]))}}
const manifestFor=row=>{const envelope=JSON.parse(row.packet);return envelope.summary||unpack(envelope)};
const captureCount=m=>m.batchCount??m.batches.length,eligibleCount=m=>m.marketCount??m.markets.length;
const outcomeAccountingComplete=(m,accounting)=>{const ids=accounting.flatMap(a=>(a.outcomes||[]).map(o=>o.tokenId));return new Set(ids).size===ids.length&&(!m.outcomeIdDigest||ids.length===m.outcomeCount&&digest(ids)===m.outcomeIdDigest)};
const accountingComplete=(m,ids)=>ids.length===eligibleCount(m)&&new Set(ids).size===ids.length&&(m.marketIdDigest?digest(ids)===m.marketIdDigest:ids.every(id=>m.markets.some(x=>x.marketId===id)));
function stageProjection(value){if(value.pipeline||value.globalPacket===1||Array.isArray(value.quotes)||!value.status)return null;const {candidates,packet,raw,rawResponse,originalText,...projection}=value;return projection}
const CAPTURE_CELL_LIMIT=1850000, CAPTURE_RAW_LIMIT=32000000, MANIFEST_SHARD_SIZE=750000, MAX_MANIFEST_SHARDS=64;
function compress(value){const raw=Buffer.from(JSON.stringify(value));if(raw.length>CAPTURE_RAW_LIMIT)throw Error('Capture storage bound exceeded');return deflateRawSync(raw,{level:9}).toString('base64')}
function envelope(value){return {pipeline:value.pipeline,...(value.pipeline?{summary:manifestSummary(value)}:{}),coverage:value.coverage,...(stageProjection(value)?{progress:stageProjection(value)}:{})}}
export function pack(value){const payload=compress(value);if(payload.length>CAPTURE_CELL_LIMIT)throw Error('Compressed capture storage bound exceeded');return JSON.stringify({...envelope(value),encoding:'deflate-base64-v1',payload})}
// One bounded source page, never an inflated all-sports manifest. The caller
// supplies its durable setup-claim UUID; an attempt cannot write another plan.
export async function saveDailyMarketPage(db,runId,page,now,planId){
 if(typeof planId!=='string'||!/^[-a-f0-9]{36}$/.test(planId)||!Number.isInteger(page?.index)||page.index<0||!Array.isArray(page.markets)||!page.markets.length||page.markets.length>200)throw Error('Invalid daily market page');
 const raw=JSON.stringify(page.markets);if(Buffer.byteLength(raw)>8*1024*1024)throw Error('Daily market page storage bound exceeded');
 const pageKey=`manifest:page:${planId}:${page.index}`,pageHash=createHash('sha256').update(raw).digest('hex'),value={dailyMarketPage:1,planId,index:page.index,pageHash,markets:page.markets};
 await q(db,"INSERT INTO desk_public_ballots(run_id,anchor,state,started,result) VALUES(?,?,'done',?,?) ON CONFLICT(run_id,anchor) DO NOTHING",runId,pageKey,now,pack(value)).run();
 const stored=await loadPacket(db,runId,pageKey);if(stored?.pageHash!==pageHash||stored?.planId!==planId||stored?.index!==page.index)throw Error('The persisted daily market page changed');return {pageKey,pageHash};
}
export function packCaptureManifest(value){
 const payload=compress(value),metadata=envelope(value);
 if(payload.length<=CAPTURE_CELL_LIMIT)return {stored:JSON.stringify({...metadata,encoding:'deflate-base64-v1',payload}),shards:[]};
 const shards=[];for(let start=0;start<payload.length;start+=MANIFEST_SHARD_SIZE)shards.push(payload.slice(start,start+MANIFEST_SHARD_SIZE));
 if(shards.length>MAX_MANIFEST_SHARDS)throw Error('Capture storage bound exceeded');
 return {stored:JSON.stringify({...metadata,encoding:'desk-manifest-shards-v1',shardCount:shards.length,compressedDigest:createHash('sha256').update(payload).digest('hex')}),shards};
}
export async function saveCaptureManifestShards(db,id,shards,now){
 for(let i=0;i<shards.length;i++)await q(db,"INSERT INTO desk_public_ballots(run_id,anchor,state,started,result) VALUES(?,?,'done',?,?)",id,'manifest:'+i,now,JSON.stringify(shards[i])).run();
}
export async function readCaptureManifest(db,row){
 const stored=JSON.parse(row.packet);
 if(stored.encoding!=='desk-manifest-shards-v1')return unpack(stored);
 if(!Number.isInteger(stored.shardCount)||stored.shardCount<1||stored.shardCount>MAX_MANIFEST_SHARDS)throw Error('Invalid capture shard count');
 const shards=[];for(let i=0;i<stored.shardCount;i++){
  const r=await q(db,'SELECT result FROM desk_public_ballots WHERE run_id=? AND anchor=?',row.id,'manifest:'+i).first();
  const value=typeof r?.result==='string'?JSON.parse(r.result):null;
  if(typeof value!=='string'||!value.length||value.length>MANIFEST_SHARD_SIZE)throw Error('Missing capture manifest shard');
  shards.push(value);
 }
 const payload=shards.join('');
 if(createHash('sha256').update(payload).digest('hex')!==stored.compressedDigest)throw Error('Capture manifest shard mismatch');
 return unpack({encoding:'deflate-base64-v1',payload});
}
export function unpack(value){const d=typeof value==='string'?JSON.parse(value):value;return d.encoding==='deflate-base64-v1'?JSON.parse(inflateRawSync(Buffer.from(d.payload,'base64'),{maxOutputLength:32000000}).toString()):d}
export const isFull=row=>!!row.packet&&JSON.parse(row.packet).pipeline===PIPE;
const rows=async(db,id)=>(await q(db,"SELECT anchor,state,started,length(COALESCE(json_extract(result,'$.progress'),result)) AS bytes FROM desk_public_ballots WHERE run_id=? AND anchor NOT LIKE 'manifest:%'",id).all()).results||[];
const read=r=>r?.value??(r?.result?unpack(r.result):null);
// Fetch bounded output pages; never materialize the stored input universe.
async function loadStages(db,id,inventory,{evaluations=true}={}){const loaded=[];let offset=0;while(offset<inventory.length){const keys=[];let bytes=0;while(offset<inventory.length&&keys.length<40&&(keys.length===0||bytes+(inventory[offset].bytes||0)<=1500000)){const r=inventory[offset++];keys.push(r.anchor);bytes+=r.bytes||0}const page=(await q(db,`SELECT anchor,state,started,COALESCE(json_extract(result,'$.progress'),result) AS result FROM desk_public_ballots WHERE run_id=? AND anchor IN (${keys.map(()=>'?').join(',')})`,id,...keys).all()).results||[];for(const r of page){const value=read(r),{candidates,packet,raw,rawResponse,originalText,...slim}=value||{};if(!evaluations)delete slim.evaluations;r.value=value?slim:null;delete r.result;loaded.push(r)}}return loaded}
async function loadPacket(db,id,key){const r=await q(db,'SELECT result FROM desk_public_ballots WHERE run_id=? AND anchor=?',id,key).first();return read(r)}
function reviewPacket(value){return {id:value.id,createdAt:value.createdAt,options:value.options,venue:value.venue,pilot:value.pilot,coverage:value.coverage,quotes:value.quotes,evidence:value.evidence||[],players:value.players||[],marketsScanned:value.marketsScanned,reviewBatch:value.reviewBatch}}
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
// Build the immutable capture identity index once per status poll. Point to
// existing market/outcome rows rather than cloning every outcome for each Anchor.
function assessmentIndex(accounting){
 const expected=new Map(),marketIds=new Set(),errors=[];
 for(const market of accounting){
  if(marketIds.has(market.marketId))errors.push('duplicate_market');
  marketIds.add(market.marketId);
  // Index outcomes in the original order, retaining the last duplicate just
  // as before. A duplicate always prevents complete accounting.
  for(let i=0;i<(market.outcomes?.length||0);i++){const tokenId=market.outcomes[i].tokenId;if(expected.has(tokenId))errors.push('duplicate_outcome');expected.set(tokenId,market)}
 }
 return {expected,errors};
}
function indexedOutcomeState(expected,e){
 const market=expected.get(e.tokenId);if(!market||market.marketId!==e.marketId)return undefined;
 for(let i=market.outcomes.length-1;i>=0;i--)if(market.outcomes[i].tokenId===e.tokenId)return market.outcomes[i].state;
}
export function assessmentSummary(accounting,reviewResults,ruleResults,expectedMarkets=accounting.length,expectedOutcomes=null,index=assessmentIndex(accounting)){
 const {expected}=index,model=new Map(),rules=new Map(),errors=[...index.errors];
 for(const r of reviewResults){if(!r?.coverage?.complete)continue;for(const e of r.evaluations||[]){if(indexedOutcomeState(expected,e)!=='reviewable'||model.has(e.tokenId)){errors.push('invalid_model_disposition');continue}model.set(e.tokenId,e)}}
 for(const r of ruleResults){if(r?.assessmentType!=='rules'||!r?.coverage?.complete){errors.push('invalid_rule_batch');continue}for(const e of r.evaluations||[]){if(indexedOutcomeState(expected,e)!=='excluded'||rules.has(e.tokenId)||e.probability!==null||e.fundable!==false||e.assessmentType!=='rules'||!['unfillable','insufficient_evidence'].includes(e.reasonCode)){errors.push('invalid_rule_disposition');continue}rules.set(e.tokenId,e)}}
 const totalOutcomes=expectedOutcomes??expected.size,assessed=new Set([...model.keys(),...rules.keys()]);
 const byType={};for(const kind of ['Teams','Spreads','Totals','Player props','Other sports'])byType[kind]={eligible:0,assessed:0,modelReviewed:0,ruleAssessed:0,estimated:0,mixed:0,eligibleOutcomes:0,assessedOutcomes:0,modelReviewedOutcomes:0,ruleAssessedOutcomes:0,estimatedOutcomes:0};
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
async function save(db,id,key,result,env,raw){const receipt=raw?await (typeof env.DESK_SCENARIO_PROTECT_RECEIPT==='function'?env.DESK_SCENARIO_PROTECT_RECEIPT(pack(raw),id,key):protectCredential(pack(raw),env.DESK_SCENARIO_TOKEN_KEY,`receipt:${id}:${key}`)):null;if(raw&&(typeof receipt!=='string'||!receipt.length))throw Error('Receipt protection did not return ciphertext');await q(db,"UPDATE desk_public_ballots SET state='done',result=?,receipt=? WHERE run_id=? AND anchor=? AND state='running'",pack({...result,completedAt:new Date().toISOString()}),receipt,id,key).run()}
const safeResult=r=>{const {packet,rawResponse,raw,originalText,...safe}=r;return safe};
const DAILY_PROOF='daily-capture-pages-v1',KINDS=['Teams','Spreads','Totals','Player props','Other sports'];
const hashJSON=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
function dailyPageProof(accounting,next){
 const byType=Object.fromEntries(KINDS.map(k=>[k,{eligible:0,eligibleOutcomes:0,ruleAssessed:0,ruleAssessedOutcomes:0,reviewable:0,reviewableOutcomes:0,mixed:0}])),exclusions={};
 for(const m of accounting){const t=byType[m.kind];if(!t)throw Error('Unknown daily market kind');const excluded=m.outcomes.filter(o=>o.state==='excluded').length,reviewable=m.outcomes.length-excluded;t.eligible++;t.eligibleOutcomes+=m.outcomes.length;t.ruleAssessedOutcomes+=excluded;t.reviewableOutcomes+=reviewable;if(excluded===m.outcomes.length){t.ruleAssessed++;const reason=m.primaryReason||m.outcomes.find(o=>o.reason)?.reason||'unknown_exclusion';exclusions[reason]=(exclusions[reason]||0)+1;}if(reviewable)t.reviewable++;if(excluded&&reviewable)t.mixed++;}
 return {version:DAILY_PROOF,pageKey:next.pageKey,pageHash:next.pageHash,marketCount:accounting.length,outcomeCount:accounting.reduce((n,m)=>n+m.outcomes.length,0),marketIdDigest:digest(accounting.map(m=>m.marketId)),outcomeIdDigest:digest(accounting.flatMap(m=>m.outcomes.map(o=>o.tokenId))),accountingHash:hashJSON(accounting),byType,exclusions};
}
async function saveDailyLedger(db,id,next,accounting,now){
 const proof=dailyPageProof(accounting,next),ledgerKey=next.pageKey.replace('manifest:page:','manifest:ledger:');
 if(proof.marketCount!==next.marketCount||proof.outcomeCount!==next.outcomeCount||proof.marketIdDigest!==next.marketIdDigest||proof.outcomeIdDigest!==next.outcomeIdDigest)throw Error('Daily capture identity did not conserve its source page');
 const payload=JSON.parse(pack({dailyCaptureLedger:1,proof,accounting}));payload.dailyLedgerProof=proof;
 await q(db,"INSERT INTO desk_public_ballots(run_id,anchor,state,started,result) VALUES(?,?,'done',?,?) ON CONFLICT(run_id,anchor) DO NOTHING",id,ledgerKey,now,JSON.stringify(payload)).run();
 const stored=await q(db,"SELECT json_extract(result,'$.dailyLedgerProof.accountingHash') AS hash FROM desk_public_ballots WHERE run_id=? AND anchor=?",id,ledgerKey).first();if(stored?.hash!==proof.accountingHash)throw Error('Daily capture ledger changed');return {...proof,ledgerKey};
}
export async function pagedCaptureAccounting(db,id,manifest,captures){
 const expected=manifest.batches||[],errors=[],byType=Object.fromEntries(KINDS.map(k=>[k,{eligible:0,eligibleOutcomes:0,ruleAssessed:0,ruleAssessedOutcomes:0,reviewable:0,reviewableOutcomes:0,mixed:0}])),exclusions={},valid=new Set();
 if(!manifest.marketPages||expected.length!==captureCount(manifest)||hashJSON(expected)!==manifest.pageSetDigest||new Set(expected.map(p=>p.pageKey)).size!==expected.length||expected.some((p,i)=>p.index!==i))errors.push('invalid_daily_manifest_partition');
 const ledgers=(await q(db,"SELECT anchor,json_extract(result,'$.dailyLedgerProof') AS proof FROM desk_public_ballots WHERE run_id=? AND anchor LIKE 'manifest:ledger:%'",id).all()).results||[],ledgerByKey=new Map(ledgers.map(l=>[l.anchor,typeof l.proof==='string'?JSON.parse(l.proof):l.proof]));let markets=0,outcomes=0;
 for(const capture of captures){if(capture.state!=='done')continue;const value=read(capture),proof=value?.accountingProof,index=Number(capture.anchor.slice('capture:'.length)),page=expected[index],ledger=ledgerByKey.get(proof?.ledgerKey);
  if(!page||proof?.version!==DAILY_PROOF||proof.pageKey!==page.pageKey||proof.pageHash!==page.pageHash||proof.marketCount!==page.marketCount||proof.outcomeCount!==page.outcomeCount||proof.marketIdDigest!==page.marketIdDigest||proof.outcomeIdDigest!==page.outcomeIdDigest||!ledger||hashJSON({...proof,ledgerKey:undefined})!==hashJSON(ledger)||valid.has(index)){errors.push('invalid_daily_capture_proof');continue;}
  let typeMarkets=0,typeOutcomes=0,typeValid=true;for(const kind of KINDS){const t=proof.byType?.[kind];if(!t||Object.values(t).some(n=>!Number.isSafeInteger(n)||n<0)||t.ruleAssessed+t.reviewable!==t.eligible||t.ruleAssessedOutcomes+t.reviewableOutcomes!==t.eligibleOutcomes){typeValid=false;break;}typeMarkets+=t.eligible;typeOutcomes+=t.eligibleOutcomes;}
  if(!typeValid||typeMarkets!==proof.marketCount||typeOutcomes!==proof.outcomeCount){errors.push('invalid_daily_disposition_counts');continue;}
  valid.add(index);markets+=proof.marketCount;outcomes+=proof.outcomeCount;for(const kind of KINDS)for(const [field,count] of Object.entries(proof.byType[kind]))byType[kind][field]+=count;for(const [reason,count]of Object.entries(proof.exclusions||{}))exclusions[reason]=(exclusions[reason]||0)+count;
 }
 const complete=errors.length===0&&valid.size===expected.length&&captures.length===expected.length&&markets===manifest.marketCount&&outcomes===manifest.outcomeCount&&KINDS.every(k=>byType[k].eligible===(manifest.kindCounts?.[k]||0)&&byType[k].eligibleOutcomes===(manifest.kindOutcomeCounts?.[k]||0));return {complete,errors,valid,markets,outcomes,byType,exclusions};
}
export async function makePlan(options,get,policy,services=fullServices){const plan=await services.planCapture(options,get,policy);return {...plan,pipeline:PIPE}}
export async function fullCapture(row,env,get,now,services=fullServices){
 const manifest=await readCaptureManifest(env.DB,row),all=await rows(env.DB,row.id);
 const next=manifest.batches.find(b=>!all.some(r=>r.anchor==='capture:'+b.index));
 if(!next)return {status:'analyzing',captureReady:all.filter(r=>r.anchor.startsWith('capture:')&&r.state==='done').length===manifest.batches.length};
 return captureOne(row,env,get,now,services,manifest,next,packetActivity({...manifest,quotes:[]}));
}
// The Node runner can overlap read-only book I/O without re-decoding the
// large manifest for every batch. Keep edge/client capture at one batch.
export async function fullCaptureParallel(row,env,get,now,services=fullServices){
 const db=env.DB,manifest=await readCaptureManifest(db,row),stages=await rows(db,row.id),taken=new Set(stages.map(s=>s.anchor));
 const pending=manifest.batches.filter(b=>!taken.has('capture:'+b.index));
 if(!pending.length)return;
 const activity=packetActivity({...manifest,quotes:[]});
 let cursor=0;
 await Promise.all(Array.from({length:Math.min(6,pending.length)},async()=>{
  while(cursor<pending.length){
   if(typeof env.DESK_SCENARIO_CAN_CONTINUE==='function'&&env.DESK_SCENARIO_CAN_CONTINUE()===false)return;
   const next=pending[cursor++];
   if(!(await q(db,'SELECT active FROM desk_public_runs WHERE id=?',row.id).first())?.active)return;
   await captureOne(row,env,get,now,services,manifest,next,activity,true);
  }
 }));
}
async function captureOne(row,env,get,now,services,source,next,inventory,activeOnly=false){
 const db=env.DB,key='capture:'+next.index;let selected=[],pageError=false;
 if(source.marketPages){try{const page=await loadPacket(db,row.id,next.pageKey);if(page?.dailyMarketPage!==1||page.index!==next.index||!Array.isArray(page.markets)||page.markets.length>200||page.markets.length!==next.marketCount||createHash('sha256').update(JSON.stringify(page.markets)).digest('hex')!==next.pageHash||digest(page.markets.map(m=>m.marketId))!==next.marketIdDigest||digest(page.markets.flatMap(m=>m.tokenIds))!==next.outcomeIdDigest||page.markets.reduce((n,m)=>n+m.tokenIds.length,0)!==next.outcomeCount)throw Error('Invalid daily market page');selected=page.markets;}catch{pageError=true;}}
 else{const ids=new Set(next.marketIds);selected=source.markets.filter(m=>ids.has(m.marketId));}
 const localNext=source.marketPages?{...next,marketIds:selected.map(m=>m.marketId)}:next,manifest={...source,markets:selected,batches:source.marketPages?source.batches.map(b=>b.index===next.index?localNext:b):source.batches};
 const activityInput={markets:selected.length,outcomes:selected.every(m=>Array.isArray(m.tokenIds))?selected.reduce((n,m)=>n+m.tokenIds.length,0):null,examples:selected.slice(0,3).map(m=>({question:m.question,event:m.event,kind:m.kind})),evidence:inventory.evidence,evidenceScope:'capture_inventory'};
 let claimed;
 if(typeof env.DESK_SCENARIO_CAN_CONTINUE==='function'&&env.DESK_SCENARIO_CAN_CONTINUE()===false)return {status:'analyzing'};
 if(activeOnly){try{claimed=!!await q(db,"INSERT INTO desk_public_ballots(run_id,anchor,state,started,result) SELECT ?,?,'running',?,? FROM desk_public_runs WHERE id=? AND active=1 RETURNING anchor",row.id,key,now,pack({status:'analyzing',activityInput}),row.id).first()}catch{claimed=false}}
 else claimed=await claim(db,row.id,key,now,activityInput);
 if(!claimed)return {status:'analyzing'};
 try{if(pageError)throw Error('The daily source page failed its immutable identity checks');const packet=await services.captureBatch(manifest,next.index,get);const expectedIds=new Set(localNext.marketIds),accounted=new Set((packet.accounting||[]).map(x=>x.marketId));if(accounted.size!==expectedIds.size||packet.accounting.length!==expectedIds.size||[...accounted].some(id=>!expectedIds.has(id)))throw Error('Incomplete capture accounting');validateCaptureOutcomes(manifest,localNext,packet);let parts,packedParts;if(manifest.coverage?.modelReviewMode==='global-ballot-v1'){try{packedParts=[pack(packet)];parts=[packet]}catch{parts=services.splitReviewBatches(packet,{targetBytes:170000,maxMarkets:100})}}else parts=services.splitReviewBatches(packet,{targetBytes:170000,maxMarkets:100});
  if(source.marketPages){parts=parts.filter(p=>p.quotes.length>0);packedParts=undefined;}
  for(let i=0;i<parts.length;i++)await q(db,"INSERT INTO desk_public_ballots(run_id,anchor,state,started,result) VALUES(?,?,'done',?,?) ON CONFLICT(run_id,anchor) DO NOTHING",row.id,`packet:${next.index}:${i}`,now,packedParts?.[i]??pack(parts[i])).run();
  const reviewMarkets=new Set(parts.flatMap(p=>p.quotes.map(x=>x.marketId))).size;if(reviewMarkets>0&&!JSON.parse(row.packet).coverage?.evidenceLinkedOutcomes)await q(db,"UPDATE desk_public_runs SET packet=json_set(packet,'$.coverage.evidenceLinkedOutcomes',1) WHERE id=? AND COALESCE(json_extract(packet,'$.coverage.evidenceLinkedOutcomes'),0)=0",row.id).run();
  const accountingProof=source.marketPages?await saveDailyLedger(db,row.id,localNext,packet.accounting,now):null;
  if(!source.marketPages)await Promise.all(ANCHORS.map(a=>storeRuleAssessment(db,row.id,key,packet.accounting,a.id,now)));
  const matchedPlayerIds=[...new Set(parts.flatMap(p=>p.quotes.map(q=>q.playerEvidenceId)).filter(id=>typeof id==='string'&&id.length>0))];
  const captureCoverage=source.marketPages?Object.fromEntries(['universe','bookRequestsComplete','reviewableOutcomes','evidenceLinkedOutcomes','freshOutcomes','quotedMarkets','contractOnlyMarkets','contractOnlyOutcomes','byType'].map(k=>[k,packet.coverage[k]])):packet.coverage;
  await save(db,row.id,key,{status:packet.coverage.bookRequestsComplete===false?'partial':'complete',coverage:captureCoverage,...(accountingProof?{accountingProof}:{accounting:packet.accounting}),reviewMarkets,matchedPlayerIds,parts:parts.length,capturedAt:packet.capturedAt||packet.createdAt},env);
 }catch{await save(db,row.id,key,{status:'error',message:'This market batch could not be captured. It is explicitly excluded from complete coverage.',reviewMarkets:0,parts:0},env)}
 return {status:'analyzing'};
}
export async function fullAnalyze(row,anchor,env,get,now,services=fullServices){if(manifestFor(row).coverage?.modelReviewMode==='global-ballot-v1')return (await import('./scenario-global.mjs')).globalAnalyze(row,anchor,env,get,now,services);return fullAnalyzeLegacy(row,anchor,env,get,now,services)}
export async function fullAnalyzeLegacy(row,anchor,env,get,now,services=fullServices){
 const db=env.DB,all=await rows(db,row.id),manifest=manifestFor(row),done=all.find(r=>r.anchor===anchor);if(done)return done.state==='done'?((await loadPacket(db,row.id,anchor))||{status:'analyzing'}):{status:'analyzing',phase:'final'};if(!row.active)return {id:anchor,status:'error',message:'This run is no longer active; no new provider request was sent.'};
 const captures=all.filter(r=>r.anchor.startsWith('capture:'));
 if(captures.length!==captureCount(manifest)||captures.some(r=>r.state!=='done'))return {status:'analyzing',phase:'capture'};
 const missingAssessments=captures.filter(c=>!all.some(r=>r.anchor===`assessment:${anchor}:${c.anchor}`));if(missingAssessments.length){for(const c of missingAssessments.slice(0,6))await storeRuleAssessment(db,row.id,c.anchor,(await loadPacket(db,row.id,c.anchor))?.accounting||[],anchor,now);return {status:'analyzing',phase:'assessment'}}
 const packets=all.filter(r=>r.anchor.startsWith('packet:')).sort((a,b)=>a.anchor.localeCompare(b.anchor));
 const running=all.filter(r=>r.anchor.startsWith(`review:${anchor}:`)&&r.state==='running').length;
 const next=packets.filter(p=>!all.some(r=>r.anchor===`review:${anchor}:${p.anchor}`)).slice(0,Math.max(0,3-running));
 if(next.length){await Promise.all(next.map(async part=>{const key=`review:${anchor}:${part.anchor}`,packet=reviewPacket(await loadPacket(db,row.id,part.anchor));if(!await claim(db,row.id,key,now,packetActivity(packet)))return;
  let result;try{result=await services.reviewBatch(anchor,packet,{...env,DESK_SCENARIO_INFERENCE_ENABLED:'1',DESK_SCENARIO_PILOT_MODE:'1'},get)}catch{result={id:anchor,status:'error',message:'Provider batch unavailable. No automatic paid retry was sent.',coverage:{complete:false,reviewedMarkets:0}}}
  await save(db,row.id,key,safeResult(result),env,result.rawResponse?{rawResponse:result.rawResponse,receipt:result.receipt}:null);
 }));return {status:'analyzing',phase:'review'};}
 const reviews=all.filter(r=>r.anchor.startsWith(`review:${anchor}:`));if(reviews.some(r=>r.state!=='done'))return {status:'analyzing'};
 if(!await claim(db,row.id,anchor,now,{markets:null,outcomes:null,examples:[],evidence:{},scope:'own_global_finalists'}))return {status:'analyzing'};
 let result;
 const captureValues=await loadStages(db,row.id,captures),accounting=captureValues.flatMap(r=>read(r)?.accounting||[]),accounted=accounting.map(x=>x.marketId);
 const reviewValues=await loadStages(db,row.id,reviews),reviewByKey=new Map(reviewValues.map(r=>[r.anchor,read(r)])),assessments=(await loadStages(db,row.id,all.filter(r=>r.anchor.startsWith(`assessment:${anchor}:`)))).map(read);
 const summary=assessmentSummary(accounting,[...reviewByKey.values()],assessments,eligibleCount(manifest),manifest.outcomeCount??null);
 const incomplete=!summary.assessmentComplete||!outcomeAccountingComplete(manifest,accounting)||!accountingComplete(manifest,accounted)||!manifest.coverage.discoveryComplete||captureValues.some(r=>read(r)?.status!=='complete')||reviews.length!==packets.length||[...reviewByKey.values()].some(r=>!r?.coverage?.complete);
 // Drop per-capture ledgers before any final provider wait.
 captureValues.length=0;accounting.length=0;assessments.length=0;
 if(incomplete)result={id:anchor,status:'coverage_incomplete',message:'Some markets or analysis batches were unavailable. A best-across-all recommendation cannot be claimed. Completed batches are counted below.'};
 else if(!packets.length)result={id:anchor,status:'no_evidence',message:'Every eligible market was checked, but none had the matched evidence, executable depth and fresh prices required for a recommendation.'};
 else{
  const entries=[],top=[];
  for(const [index,p] of packets.entries()){
   const packet=reviewPacket(await loadPacket(db,row.id,p.anchor)),review=reviewByKey.get(`review:${anchor}:${p.anchor}`),picks=selectCandidates(review,packet,20);
   entries.push({packet:{id:packet.id,createdAt:packet.createdAt,options:packet.options,venue:packet.venue,pilot:packet.pilot,coverage:packet.coverage,quotes:[],evidence:[],players:[]},result:review});
   for(const c of picks){const sources=new Set(c.quote.matchedSources||[]);top.push({...c,index,evidence:(packet.evidence||[]).filter(e=>sources.has(e.source)),players:(packet.players||[]).filter(p=>p.id===c.quote.playerEvidenceId)})}
   top.sort((a,b)=>(b.expectedRoi??-Infinity)-(a.expectedRoi??-Infinity)||(b.expectedProfit??-Infinity)-(a.expectedProfit??-Infinity)||a.tokenId.localeCompare(b.tokenId));top.length=Math.min(top.length,20);
  }
  for(const c of top){const target=entries[c.index].packet;target.quotes.push(c.quote);for(const e of c.evidence)if(!target.evidence.some(x=>x.source===e.source))target.evidence.push(e);for(const p of c.players)if(!target.players.some(x=>x.id===p.id))target.players.push(p)}
  const finalQuotes=top.map(c=>c.quote),finalPlayers=[...new Map(top.flatMap(c=>c.players).map(p=>[p.id,p])).values()],finalEvidence=[...new Map(top.flatMap(c=>c.evidence).map(e=>[e.source,e])).values()];
  await q(db,"UPDATE desk_public_ballots SET result=? WHERE run_id=? AND anchor=? AND state='running'",pack({status:'analyzing',activityInput:{...packetActivity({quotes:finalQuotes,players:finalPlayers,evidence:finalEvidence}),scope:'own_global_finalists'}}),row.id,anchor).run();
  try{result=await services.finalReview(anchor,entries,{...env,DESK_SCENARIO_INFERENCE_ENABLED:'1',DESK_SCENARIO_PILOT_MODE:'1'},get)}catch{result={id:anchor,status:'error',message:'The final comparison did not complete. No automatic paid retry was sent.'}}
 }
 result.reviewCoverage={...result.reviewCoverage,...summary,reviewedMarkets:summary.modelReviewedMarkets,reviewedOutcomes:summary.modelReviewedOutcomes,complete:!incomplete,availableUniverseReviewed:!incomplete};result.canFund=!incomplete&&result.status==='complete'&&result.ballot?.decision==='allocate'&&result.ballot.plays.every(p=>p.quote.fundable!==false);
 const safe=compactResult(result);delete safe.packet;await save(db,row.id,anchor,safe,env,result.rawResponse?{rawResponse:result.rawResponse,receipt:result.receipt}:null);return safe;
}
export async function collectFull(db,row,now){if(manifestFor(row).coverage?.modelReviewMode==='global-ballot-v1')return (await import('./scenario-global.mjs')).collectGlobal(db,row,now);return collectFullLegacy(db,row,now)}
async function collectPagedDaily(db,row,now,manifest,all){
 // Status/publication reads only bounded, verified per-page summaries. The
 // original contract pages and one shared rules ledger remain private rows.
 const captures=await loadStages(db,row.id,all.filter(r=>r.anchor.startsWith('capture:'))),finals=await loadStages(db,row.id,all.filter(r=>ANCHORS.some(a=>a.id===r.anchor))),results=finals.filter(r=>r.state==='done').map(read).filter(Boolean),proof=await pagedCaptureAccounting(db,row.id,manifest,captures);
 for(const r of [...captures,...finals]){const original=all.find(x=>x.anchor===r.anchor);if(original)original.value=read(r)}
 const sum=field=>captures.reduce((n,c)=>n+(read(c)?.coverage?.[field]||0),0),rules=Object.values(proof.byType).reduce((n,t)=>n+t.ruleAssessed,0),ruleOutcomes=Object.values(proof.byType).reduce((n,t)=>n+t.ruleAssessedOutcomes,0),reviewable=Object.values(proof.byType).reduce((n,t)=>n+t.reviewable,0),reviewableOutcomes=Object.values(proof.byType).reduce((n,t)=>n+t.reviewableOutcomes,0),byType={},reviewProgress={};
 for(const kind of KINDS){const t=proof.byType[kind];byType[kind]={eligible:manifest.kindCounts?.[kind]||0,eligibleOutcomes:manifest.kindOutcomeCounts?.[kind]||0,selected:t.reviewable,assessed:t.ruleAssessed,assessedOutcomes:t.ruleAssessedOutcomes,ruleAssessed:t.ruleAssessed,ruleAssessedOutcomes:t.ruleAssessedOutcomes,modelReviewed:null,modelReviewedOutcomes:null,estimated:0,estimatedOutcomes:0,mixed:t.mixed};}
 for(const a of ANCHORS){reviewProgress[a.id]={total:0,done:0,failed:0,issues:[],eligibleMarkets:manifest.marketCount,eligibleOutcomes:manifest.outcomeCount,assessedMarkets:rules,assessedOutcomes:ruleOutcomes,ruleAssessedMarkets:rules,ruleAssessedOutcomes:ruleOutcomes,unavailableMarkets:rules,unavailableOutcomes:ruleOutcomes,modelReviewedMarkets:null,modelReviewedOutcomes:null,estimatedMarkets:0,estimatedOutcomes:0,mixedMarkets:Object.values(proof.byType).reduce((n,t)=>n+t.mixed,0),unassessedMarkets:manifest.marketCount-rules,unassessedOutcomes:manifest.outcomeCount-ruleOutcomes,assessmentComplete:false,byType,errors:proof.errors,markets:0,outcomes:0};reviewProgress[a.id].activity=buildAgentActivity({anchor:a.id,provider:a.provider,row,manifest,all,captures,packets:[],progress:{...reviewProgress[a.id],reviewableMarkets:reviewable,reviewableOutcomes},now,read});}
 const done=captures.filter(r=>r.state==='done').length,failed=captures.filter(r=>r.state==='done'&&(read(r)?.status!=='complete'||!proof.valid.has(Number(r.anchor.slice('capture:'.length))))).length;
 const coverage={...manifest.coverage,eligibleMarkets:manifest.marketCount,eligibleOutcomes:manifest.outcomeCount,quoteAttemptedMarkets:proof.markets,accountedOutcomes:proof.outcomes,accountingComplete:proof.complete,accountingProof:DAILY_PROOF,accountingErrors:proof.errors,quotedMarkets:sum('quotedMarkets'),freshOutcomes:sum('freshOutcomes'),evidenceLinkedOutcomes:sum('evidenceLinkedOutcomes'),reviewableMarkets:reviewable,reviewableOutcomes,selectedMarkets:reviewable,ruleAssessedMarkets:rules,ruleAssessedOutcomes:ruleOutcomes,unavailableMarkets:rules,unavailableOutcomes:ruleOutcomes,contractOnlyMarkets:sum('contractOnlyMarkets'),contractOnlyOutcomes:sum('contractOnlyOutcomes'),assessedMarkets:rules,assessedOutcomes:ruleOutcomes,unassessedMarkets:manifest.marketCount-rules,unassessedOutcomes:manifest.outcomeCount-ruleOutcomes,modelReviewedMarkets:null,modelReviewedOutcomes:null,individuallyEvaluatedOutcomes:null,captureExclusions:proof.exclusions,byType,byAgent:reviewProgress,playerProfiles:matchedPlayerProfiles(captures.map(read)),universeComplete:false,allAgentsComplete:false,analysisMode:PIPE};
 if(results.length===5&&row.active){await q(db,'UPDATE desk_public_runs SET active=0 WHERE id=?',row.id).run();row.active=0;}
 const quoteMap=new Map();for(const r of results){for(const p of r.ballot?.plays||[])quoteMap.set(p.quote.tokenId,p.quote);if(r.ballot?.bestPick)quoteMap.set(r.ballot.bestPick.quote.tokenId,r.ballot.bestPick.quote)}
 return {id:row.id,createdAt:new Date(row.created).toISOString(),options:JSON.parse(row.options),status:row.active?'analyzing':'completed',ready:true,pipeline:PIPE,source:'live-api',pilot:true,shareId:row.share_id||null,results,progress:{phase:done<captureCount(manifest)?'capture':results.length===5?'completed':'review',capture:{total:captureCount(manifest),done,failed},reviews:reviewProgress},packet:{id:manifest.id,createdAt:manifest.createdAt,venue:manifest.venue||'Polymarket international',options:manifest.options,coverage,marketsScanned:coverage.marketsScreened,quotes:[...quoteMap.values()],evidence:[],players:[],audit:[]}};
}
export async function collectFullLegacy(db,row,now){
 const manifest=manifestFor(row),global=manifest.coverage?.modelReviewMode==='global-ballot-v1';
 let all=await rows(db,row.id);for(const r of all){const providerStage=global&&ANCHORS.some(a=>r.anchor===a.id||r.anchor.startsWith(`global-review:${a.id}:`)),orphanAfter=providerStage?720000:480000;if(r.state==='running'&&now-r.started>orphanAfter){const value={id:r.anchor,status:'error',completedAt:new Date(now).toISOString(),coverage:{complete:false,reviewedMarkets:0},message:'This step was interrupted. No automatic paid retry was sent.'};await q(db,"UPDATE desk_public_ballots SET state='done',result=? WHERE run_id=? AND anchor=? AND state='running'",pack(value),row.id,r.anchor).run();r.state='done';r.value=value}}
 if(manifest.marketPages)return collectPagedDaily(db,row,now,manifest,all);
 const captures=await loadStages(db,row.id,all.filter(r=>r.anchor.startsWith('capture:'))),packets=all.filter(r=>r.anchor.startsWith('packet:')),finals=await loadStages(db,row.id,all.filter(r=>ANCHORS.some(a=>a.id===r.anchor))),results=finals.filter(r=>r.state==='done').map(read).filter(Boolean);
 for(const r of [...captures,...finals]){const original=all.find(x=>x.anchor===r.anchor);if(original)original.value=read(r)}
 const accounting=captures.flatMap(r=>read(r)?.accounting||[]),excluded={};for(const a of accounting)if(a.state==='excluded'){const reason=a.primaryReason||a.reasons?.[0]||'unknown_exclusion';excluded[reason]=(excluded[reason]||0)+1}
 const index=assessmentIndex(accounting);
 const reviewMarkets=captures.reduce((n,r)=>n+(read(r)?.reviewMarkets||0),0),reviewableOutcomes=captures.reduce((n,r)=>n+(read(r)?.coverage?.reviewableOutcomes??read(r)?.coverage?.evidenceLinkedOutcomes??0),0),reviewProgress={};
 for(const a of ANCHORS){
  const batch=await loadStages(db,row.id,all.filter(r=>r.anchor.startsWith(`review:${a.id}:`))),finished=batch.filter(r=>r.state==='done'),ok=finished.map(read).filter(r=>r?.coverage?.complete),rules=await loadStages(db,row.id,all.filter(r=>r.anchor.startsWith(`assessment:${a.id}:`)));
  const summary=assessmentSummary(accounting,batch.map(read),rules.map(read),eligibleCount(manifest),manifest.outcomeCount??null,index);
  reviewProgress[a.id]={total:packets.length,done:finished.length,failed:finished.length-ok.length,issues:finished.filter(r=>!read(r)?.coverage?.complete).map(r=>({batch:r.anchor,message:read(r)?.message||'Incomplete analysis',code:read(r)?.code||null,issue:read(r)?.issue||null,usage:read(r)?.receipt?.usage||null})),...summary,markets:summary.modelReviewedMarkets,outcomes:summary.modelReviewedOutcomes};
  // Keep only small receipts/activity for progress; the large evaluation matrices
  // are released before loading the next Anchor's independent results.
  for(const r of batch){const value=read(r);if(value)delete value.evaluations;const original=all.find(x=>x.anchor===r.anchor);if(original)original.value=value}
  const archived=await loadStages(db,row.id,all.filter(r=>r.anchor.startsWith('archived:')&&(r.anchor.endsWith(':'+a.id)||r.anchor.includes(`:review:${a.id}:`))),{evaluations:false});for(const r of archived){const original=all.find(x=>x.anchor===r.anchor);if(original)original.value=read(r)}
  // Legacy running records may lack saved activity. Only their three current
  // input packets can be loaded, never the remaining input universe.
  for(const r of batch.filter(r=>r.state==='running').slice(0,3))if(!read(r)?.activityInput){const key=r.anchor.slice(`review:${a.id}:`.length),packet=await loadPacket(db,row.id,key);r.value={...(read(r)||{}),activityInput:packetActivity(packet)};const original=all.find(x=>x.anchor===r.anchor);if(original)original.value=r.value}
  reviewProgress[a.id].activity=buildAgentActivity({anchor:a.id,provider:a.provider,row,manifest,all,captures,packets,progress:{...reviewProgress[a.id],reviewableMarkets:reviewMarkets,reviewableOutcomes},now,read});
 }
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
 const byType={};for(const type of ['Teams','Spreads','Totals','Player props','Other sports']){byType[type]={eligible:manifest.kindCounts?.[type]??manifest.markets.filter(m=>m.kind===type).length,selected:captures.reduce((n,r)=>n+(read(r)?.coverage?.byType?.[type]?.selected||0),0)};for(const field of ['assessed','modelReviewed','ruleAssessed','estimated','mixed','eligibleOutcomes','assessedOutcomes','modelReviewedOutcomes','ruleAssessedOutcomes','estimatedOutcomes'])byType[type][field]=Math.min(...ANCHORS.map(a=>reviewProgress[a.id].byType[type]?.[field]||0));}coverage.byType=byType;
 if(results.length===5&&row.active){await q(db,'UPDATE desk_public_runs SET active=0 WHERE id=?',row.id).run();row.active=0}
 const quoteMap=new Map();for(const r of results){for(const p of r.ballot?.plays||[])quoteMap.set(p.quote.tokenId,p.quote);if(r.ballot?.bestPick)quoteMap.set(r.ballot.bestPick.quote.tokenId,r.ballot.bestPick.quote)}
 const phase=!captureReady?'capture':results.length===5?'completed':'review';
 return {id:row.id,createdAt:new Date(row.created).toISOString(),options:JSON.parse(row.options),status:row.active?'analyzing':'completed',ready:true,pipeline:PIPE,source:'live-api',pilot:true,shareId:row.share_id||null,results,progress:{phase,capture:{total:captureCount(manifest),done:captures.filter(r=>r.state==='done').length,failed:captures.filter(r=>r.state==='done'&&read(r)?.status!=='complete').length},reviews:reviewProgress},packet:{id:manifest.id,createdAt:manifest.createdAt,venue:'Polymarket international',options:manifest.options,coverage,marketsScanned:coverage.marketsScreened,quotes:[...quoteMap.values()],evidence:[],players:[],audit:[]}};
}

export async function retryFull(row,anchor,env,now){if(manifestFor(row).coverage?.modelReviewMode==='global-ballot-v1')return (await import('./scenario-global.mjs')).retryGlobal(row,anchor,env,now);return retryFullLegacy(row,anchor,env,now)}
export async function retryFullLegacy(row,anchor,env,now){
 if(!isFull(row)||!ANCHORS.some(a=>a.id===anchor))return {error:'Invalid full review'};
 const db=env.DB,all=await rows(db,row.id),own=await loadStages(db,row.id,all.filter(r=>r.anchor.startsWith(`review:${anchor}:`)||r.anchor===anchor),{evaluations:false}),failed=own.filter(r=>r.anchor.startsWith(`review:${anchor}:`)&&r.state==='done'&&!read(r)?.coverage?.complete),final=own.find(r=>r.anchor===anchor);
 if(!failed.length)return {error:'No incomplete review batches to retry'};
 if(all.some(r=>r.anchor.startsWith(`review:${anchor}:`)&&r.state==='running'))return {error:'This Anchor still has a review in progress'};
 if(!row.active){const active=await q(db,'SELECT id FROM desk_public_runs WHERE active=1').first();if(active)return {error:'Another comparison is running. Retry this analysis when it finishes.'};await q(db,'UPDATE desk_public_runs SET active=1 WHERE id=?',row.id).run()}
 // Archive failed attempts and their encrypted receipts; never erase them.
 for(const r of [...failed,...(final?[final]:[])])await q(db,'UPDATE desk_public_ballots SET anchor=? WHERE run_id=? AND anchor=?',`archived:${now}:${r.anchor}`,row.id,r.anchor).run();
 return {status:'analyzing',retriedBatches:failed.length,id:row.id,anchor};
}

export {rows as fullStageRows,loadStages as fullLoadStages,loadPacket as fullLoadPacket,manifestFor as fullManifest,claim as claimFullStage,save as saveFullStage,safeResult as safeFullResult,read as readFullStage};
