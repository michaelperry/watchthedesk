import {leanDailyOperationsRoute,leanDailyOnly} from './lean-daily-operations.mjs';
import {INVITE_PREVIEW,INVITE_LIST,inviteRoute} from './scenario-invite.mjs';
import {issueNativeSession,verifyNativeSession} from './scenario-native-session.mjs';
import {fullServices,makePlan,isFull,fullCapture,fullCaptureParallel,fullAnalyze,collectFull,retryFull,pack,packCaptureManifest,saveCaptureManifestShards,unpack,fullLoadPacket} from './scenario-full.mjs';
import {deflateRawSync,inflateRawSync} from 'node:zlib';
import {DEMAND_START,demandOpen,demandEvent} from './scenario-demand.mjs';
import {ANCHORS,qualityMetadata,countRequestTokens,analyze,snapshot,validOptions} from '../lib/desk-scenario.mjs';
import {globalRequestSpec,restoreGlobalBoard} from '../lib/global-ballot.mjs';
import {protectCredential,unprotectCredential,compactResult} from './scenario-production.mjs';
import {safeEvidenceURL,sourceStatus} from '../lib/evidence-sources.mjs';
import {prepareGlobal} from './scenario-global.mjs';
import {computeGatewayRoute} from './scenario-runner-gateway.mjs';
import {scenarioProviderRelayRoute as museProviderRelayRoute} from './scenario-provider-relay.mjs';
import {reportCapability,reportMailConfigured,reportRequestStatus,requestReport,reportRunId,queueCompletedReport,runnerAuthorized,runnerHeartbeat,drainReportOutbox} from './scenario-notifications.mjs';
import {dailyEditionTick,isEditionReady,loadEdition,DAILY_SCOPE} from './daily-edition.mjs';
import {scenarioOperatorRoute,isOperatorRun} from './scenario-operator.mjs';
const PATH='/api/desk-scenario',UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const q=(DB,sql,...args)=>DB.prepare(sql).bind(...args);
const json=(d,status=200,headers={})=>Response.json(d,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...headers}});
const hash=async s=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))).toString('hex');
const COOKIE='desk_scenario_browser';
const DAY_MS=86400000,HOUR_MS=3600000;
const FUNDED="COALESCE(json_extract(packet,'$.coverage.evidenceLinkedOutcomes'),0)>0";
const dailyLimit=env=>Math.floor(Math.min(100,Math.max(1,Number(env.DESK_SCENARIO_DAILY_LIMIT)||5)));
const unlimitedTestingUntil=(env,now)=>{const until=Date.parse(env.DESK_SCENARIO_UNLIMITED_UNTIL||'');return Number.isFinite(until)&&now<until?new Date(until).toISOString():null;};
async function capacity(DB,owner,now,limit){
 // The Nth newest row is the last one that must expire before there is room.
 // No run IDs, counts, or other visitors’ choices leave the server.
 const a=await q(DB,`SELECT created FROM desk_public_runs WHERE created>? AND ${FUNDED} ORDER BY created DESC LIMIT 1 OFFSET ?`,now-DAY_MS,limit-1).first();
 const b=await q(DB,`SELECT created FROM desk_public_runs WHERE owner=? AND created>? AND ${FUNDED} ORDER BY created DESC LIMIT 1 OFFSET 5`,owner,now-HOUR_MS).first();
 const c=await q(DB,'SELECT created FROM desk_public_runs WHERE owner=? AND created>? ORDER BY created DESC LIMIT 1 OFFSET 29',owner,now-HOUR_MS).first();
 const until=Math.max(a?a.created+DAY_MS:0,b?b.created+HOUR_MS:0,c?c.created+HOUR_MS:0);
 return until>now?{state:'full',retryAt:new Date(Math.ceil(until/60000)*60000).toISOString()}:null;
}
function cookie(request){return request.headers.get('cookie')?.match(/(?:^|; )desk_scenario_browser=([a-f0-9]{64})(?:;|$)/)?.[1]||null}
function sameOrigin(request){return request.headers.get('origin')===new URL(request.url).origin&&request.headers.get('sec-fetch-site')!=='cross-site'&&request.headers.get('content-type')==='application/json'}
async function body(request,max=1500){const bytes=await request.arrayBuffer();if(bytes.byteLength>max)throw Error('size');return JSON.parse(new TextDecoder().decode(bytes))}
export function publicRun(row,results=[]){return {id:row.id,createdAt:new Date(row.created).toISOString(),options:JSON.parse(row.options),status:row.active?'analyzing':'completed',results,shareId:row.share_id||null,source:'live-api',ready:!!row.packet,pilot:true}}
const localCompute=env=>!!env.DESK_SCENARIO_LOCAL_PROVIDERS&&typeof env.DESK_SCENARIO_LOCAL_PROVIDERS==='object';
function canContinue(env){try{return typeof env.DESK_SCENARIO_CAN_CONTINUE!=='function'||env.DESK_SCENARIO_CAN_CONTINUE()!==false;}catch{return false;}}
const remoteCompute=env=>env.DESK_SCENARIO_COMPUTE_MODE==='remote';
async function storedKeys(env){
 if(localCompute(env))return env.DESK_SCENARIO_LOCAL_PROVIDERS;
 const row=await q(env.DB,'SELECT encrypted FROM desk_public_config WHERE id=?','providers').first();if(!row)return null;
 const keys=JSON.parse(await unprotectCredential(row.encrypted,env.DESK_SCENARIO_TOKEN_KEY,'desk-provider-runtime'));
 // An explicitly managed secret repairs this connection without re-provisioning
 // or exposing any of the other four encrypted provider credentials.
 if(env.MUSE_API_KEY!==undefined){const key=typeof env.MUSE_API_KEY==='string'?env.MUSE_API_KEY.trim():'';if(key.length<10||key.length>4000)throw Error('Invalid Muse runtime connection');keys.MUSE_API_KEY=key;}
 return keys;
}
const MAX_PUBLIC_RUN_MS=12*60000;
async function expireOverlongRun(DB,row,now){
 const limit=row&&JSON.parse(row.options).universe===DAILY_SCOPE?26*60000:MAX_PUBLIC_RUN_MS;
 if(!row?.active||!Number.isFinite(row.created)||now-row.created<limit)return;
 // A read, a background tick, or a subsequent admission can close a stale run.
 // None sends a new provider request. Late saved receipts remain readable.
 const updated=await q(DB,"UPDATE desk_public_runs SET active=0,options=json_set(options,'$.timedOutAt',?) WHERE id=? AND active=1 RETURNING options",new Date(now).toISOString(),row.id).first();
 if(updated){row.active=0;row.options=updated.options;}
 else{const saved=await q(DB,'SELECT active,options FROM desk_public_runs WHERE id=?',row.id).first();if(saved){row.active=saved.active;row.options=saved.options;}}
}
function timeoutNotice(run){
 if(run.options?.timedOutAt&&run.results.filter(r=>r.status==='complete'||r.status==='no_evidence').length<5){
  run.code='run_time_limit';run.error='This run exceeded its time limit. Returned decisions are preserved. No automatic retry was sent.';
 }
 return run;
}
async function collect(DB,row,now){
 await expireOverlongRun(DB,row,now);
 if(isFull(row))return timeoutNotice(await collectFull(DB,row,now));
 const slots=await q(DB,"SELECT anchor,state,result,started FROM desk_public_ballots WHERE run_id=? AND anchor NOT LIKE 'manifest:%'",row.id).all();
 const results=[];
 for(const s of slots.results||[]){
  if(s.result)results.push(JSON.parse(s.result));
  else if(s.state==='running'&&now-s.started>240000){const r={id:s.anchor,status:'error',code:'interrupted',message:'This analysis did not complete. No automatic paid retry was sent.',completedAt:new Date(now).toISOString()};await q(DB,"UPDATE desk_public_ballots SET state='done',result=? WHERE run_id=? AND anchor=? AND state='running'",JSON.stringify(r),row.id,s.anchor).run();results.push(r)}
 }
 if(results.length===5&&row.active){
  if(!row.owner.startsWith('native:')&&row.created>=DEMAND_START&&results.every(r=>r.status==='complete'))await demandEvent(DB,'complete',row.owner,now,row.id);
  await q(DB,'UPDATE desk_public_runs SET active=0 WHERE id=?',row.id).run();row.active=0;
 }
 const run=publicRun(row,results);for(const r of run.results)delete r.packet;if(row.packet)run.packet=compactResult({packet:decodePacket(row.packet)}).packet;return timeoutNotice(run);
}
async function collectWithReport(env,row,now){const run=await collect(env.DB,row,now);await queueCompletedReport(env,run,now);return run;}
async function remoteHousekeeping(env,get,now){
 await runnerHeartbeat(env,now);
 const {enqueueDailyDelivery,drainDailyDelivery}=await import('./daily-delivery.mjs');
 const dailyEnv={...env,DESK_DAILY_IS_EDITION_READY:isEditionReady};
 const daily=leanDailyOnly(env)?{state:'disabled'}:await dailyEditionTick(dailyEnv,{createRun:(id,options,time)=>reserveDailyRun(env,id,options,time),loadRun:async(id,time)=>{const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=?',id).first();return row?collect(env.DB,row,time):null;},stopRun:async(id,code,time)=>{await q(env.DB,"UPDATE desk_public_runs SET active=0,options=json_set(options,'$.dailyStoppedAt',?,'$.dailyStopReason',?) WHERE id=? AND active=1",new Date(time).toISOString(),code,id).run();},enqueueDelivery:(edition,time)=>enqueueDailyDelivery(dailyEnv,edition,time),drainDelivery:time=>drainDailyDelivery(dailyEnv,id=>loadEdition(env,id),time,get)},now);
 if(reportMailConfigured(env)){const waiting=(await q(env.DB,"SELECT DISTINCT run_id FROM desk_report_requests WHERE state='waiting' LIMIT 10").all()).results||[];for(const item of waiting){const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=?',item.run_id).first();if(row)await collectWithReport(env,row,now);}}
 return {...await drainReportOutbox(env,async id=>{const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=?',id).first();return row?collectWithReport(env,row,Date.now()):null},get,now),daily};
}
async function nextBackgroundWork(env,row,now){
 // Read only scheduling facts. Keeping collectFull's response alive over a
 // provider await can retain the complete captured universe in the isolate.
 const total=JSON.parse(row.packet).summary?.batchCount;
 let capturePending;
 if(Number.isInteger(total)&&total>=0){
  const captured=await q(env.DB,"SELECT COUNT(*) AS done FROM desk_public_ballots WHERE run_id=? AND anchor LIKE 'capture:%' AND state='done'",row.id).first();
  capturePending=captured.done<total;
 }else{
  // Older envelopes have no compact summary; release this snapshot before
  // returning only its small scheduling decision to the provider-call scope.
  const snapshot=await collectWithReport(env,row,now);capturePending=snapshot.progress.capture.done<snapshot.progress.capture.total;
 }
 if(capturePending)return {capture:true};
 const terminal=(await q(env.DB,"SELECT anchor FROM desk_public_ballots WHERE run_id=? AND anchor IN ('dot','grok','muse','claude','neon')",row.id).all()).results||[];
 const occupied=new Set(terminal.map(r=>r.anchor)),pending=ANCHORS.filter(a=>!occupied.has(a.id));
 const reviewCounts=(await q(env.DB,"SELECT CASE WHEN anchor LIKE 'global-review:%' THEN SUBSTR(anchor,15,INSTR(SUBSTR(anchor,15),':')-1) ELSE SUBSTR(anchor,8,INSTR(SUBSTR(anchor,8),':')-1) END AS id,COUNT(*) AS batches,MAX(started) AS latest FROM desk_public_ballots WHERE run_id=? AND (anchor LIKE 'review:%' OR anchor LIKE 'global-review:%') GROUP BY 1",row.id).all()).results||[];
 const score=new Map(reviewCounts.map(r=>[r.id,r]));
 pending.sort((a,b)=>(score.get(a.id)?.batches||0)-(score.get(b.id)?.batches||0)||(score.get(a.id)?.latest||0)-(score.get(b.id)?.latest||0));
 return {anchor:pending[0]?.id||null};
}
async function drainLocalAnchor(row,anchor,env,get,clock,services){
 const stages=async()=>(await q(env.DB,'SELECT anchor,state FROM desk_public_ballots WHERE run_id=? AND (anchor=? OR anchor LIKE ? OR anchor=?) ORDER BY anchor',row.id,anchor,`global-review:${anchor}:%`,'global-replan:'+anchor).all()).results||[];
 // At most twelve input parts plus planning/finalization. A bound yields to the
 // next tick; it never retries a recorded provider call or omits an input part.
 for(let step=0;step<16;step++){
  if(!canContinue(env))return;
  const current=await q(env.DB,'SELECT active FROM desk_public_runs WHERE id=?',row.id).first();if(!current?.active)return;
  const before=await stages();if(before.some(r=>r.anchor===anchor))return;
  if(!canContinue(env))return;const result=await fullAnalyze({...row,active:current.active},anchor,env,get,clock(),services);if(result.status!=='analyzing')return;
  const after=await stages();if(after.some(r=>r.anchor===anchor)||JSON.stringify(before)===JSON.stringify(after))return;
 }
}
async function backgroundStep(request,env,get,now,services){
 const wallStart=Date.now(),clock=()=>now+Math.max(0,Date.now()-wallStart);
 if(request.method!=='POST')return json({error:'Method not allowed'},405);
 if(!await runnerAuthorized(request,env))return json({error:'Not authorized'},403);
 let b;try{b=await body(request)}catch{return json({error:'Invalid runner step'},400)}
 // Authenticated operations diagnostics contain captured sports inputs only.
 // They never expose provider credentials, browser sessions or report recipients.
 if(b?.action==='input_profile'){
  if(Object.keys(b).some(k=>!['action','anchor','part','includeInput','countFor'].includes(k))||b.anchor!==undefined&&!ANCHORS.some(a=>a.id===b.anchor)||b.countFor!==undefined&&!ANCHORS.some(a=>a.id===b.countFor)||b.part!==undefined&&(!Number.isInteger(b.part)||b.part<0||b.part>15)||b.includeInput!==undefined&&typeof b.includeInput!=='boolean')return json({error:'Invalid input profile'},400);
  const row=await q(env.DB,'SELECT * FROM desk_public_runs ORDER BY created DESC LIMIT 1').first();
  if(!row||!isFull(row)||(JSON.parse(row.packet).summary?.coverage||JSON.parse(row.packet).coverage)?.modelReviewMode!=='global-ballot-v1')return json({error:'No current global input'},404);
  const runCoverage=JSON.parse(row.packet).summary?.coverage||JSON.parse(row.packet).coverage,plan=await fullLoadPacket(env.DB,row.id,'global-plan'),anchor=b.anchor||'muse',part=plan?.byAnchor?.[anchor]?.parts?.[b.part||0],board=part?await fullLoadPacket(env.DB,row.id,part.key):null,size=value=>Buffer.byteLength(JSON.stringify(value??null)),results=[];
  for(const a of ANCHORS){const result=await fullLoadPacket(env.DB,row.id,a.id);if(result)results.push({id:a.id,status:result.status,message:result.message,nominees:result.nominees,bestPick:result.ballot?.bestPick?{tokenId:result.ballot.bestPick.tokenId,question:result.ballot.bestPick.quote?.question,outcome:result.ballot.bestPick.quote?.outcome,probability:result.ballot.bestPick.probability,reason:result.ballot.bestPick.reason}:null});}
  let tokenCount=null;if(b.countFor&&board){const target=ANCHORS.find(a=>a.id===b.countFor),keys=await storedKeys(env),model=runCoverage?.agentModels?.[target.id],runtime={...keys,DESK_SCENARIO_QUALITY_PROFILE:runCoverage?.qualityProfile||'interactive-high-v1',...(model?{[target.modelKey]:model}:{})};try{const spec=globalRequestSpec(target.id,restoreGlobalBoard(board),runtime);tokenCount=await countRequestTokens(target,runtime,spec.prompt,get,spec.requestLimits);}catch(error){tokenCount={error:/^token_count_[a-z0-9_]+$/.test(error.code||error.message)?error.code||error.message:'token_count_failed',...(Number.isInteger(error.httpStatus)?{httpStatus:error.httpStatus}:{})};}}
  return json({id:row.id,createdAt:new Date(row.created).toISOString(),active:!!row.active,planning:plan?Object.fromEntries(ANCHORS.map(a=>[a.id,{error:plan.byAnchor?.[a.id]?.error,parts:plan.byAnchor?.[a.id]?.parts?.map(p=>({markets:p.providedMarkets,outcomes:p.providedOutcomes,inputTokenInfo:p.inputTokenInfo}))}])):null,results,tokenCount,profile:board?{anchor,part:b.part||0,inputBytes:size(board.input),sections:Object.fromEntries(Object.entries(board.input).map(([key,value])=>[key,size(value)])),execution:Object.fromEntries(Object.entries(board.input.execution||{}).map(([key,value])=>[key,size(value)]))}:null,...(b.includeInput&&board?{board}:{})});
 }
 if(!b||!['tick','heartbeat'].includes(b.action)||Object.keys(b).length!==1)return json({error:'Invalid runner step'},400);
 const local=localCompute(env);
 if(!local)await runnerHeartbeat(env,now);if(b.action==='heartbeat')return json({ok:true});
 if(remoteCompute(env)&&!local){const delivery=await remoteHousekeeping(env,get,now),active=await q(env.DB,'SELECT id FROM desk_public_runs WHERE active=1 ORDER BY created LIMIT 1').first();return json({ok:true,delegated:true,work:!!active,runId:active?.id||null,delivery});}
 const keys=await storedKeys(env),row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE active=1 ORDER BY created LIMIT 1').first();
 let run=null;
 await expireOverlongRun(env.DB,row,now);
 const dailyRun=row&&JSON.parse(row.options).universe===DAILY_SCOPE,operatorRun=isOperatorRun(row);
 if(local&&dailyRun&&row.active&&!row.packet&&(operatorRun||env.DESK_SCENARIO_DAILY_ENABLED==='1')&&canContinue(env)){
  await createDailyRun(env,row.id,JSON.parse(row.options),get,now,services);
  return json({ok:true,work:true,runId:row.id,phase:'discovery'});
 }
 if(row?.active&&isFull(row)&&keys&&(operatorRun||(dailyRun?env.DESK_SCENARIO_DAILY_ENABLED==='1':env.DESK_SCENARIO_PUBLIC_ENABLED==='1'))){
  const work=await nextBackgroundWork(env,row,now);
  if(row.active&&canContinue(env)){
   if(work.capture)await (local?fullCaptureParallel:fullCapture)(row,{...env,...keys},get,now,{...fullServices,...services});
   else if((JSON.parse(row.packet).summary?.coverage||JSON.parse(row.packet).coverage)?.modelReviewMode==='global-ballot-v1'){
    const runtime={...env,...keys},globalServices={...fullServices,...services};
    await prepareGlobal(row,runtime,get,now,globalServices);
    const current=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=?',row.id).first();
    if(current?.active&&canContinue(runtime))await Promise.all(ANCHORS.map(a=>local?drainLocalAnchor(current,a.id,runtime,get,clock,globalServices):fullAnalyze(current,a.id,runtime,get,clock(),globalServices)));
   }else if(work.anchor)await fullAnalyze(row,work.anchor,{...env,...keys},get,now,{...fullServices,...services});
  }
  run=local?await collect(env.DB,row,clock()):await collectWithReport(env,row,clock());
 }
 if(local)return json({ok:true,work:!!run&&run.status!=='completed',runId:run?.id||null,status:run?.status||null,phase:run?.progress?.phase||null,delivery:{accepted:0,failed:0}});
 const finishedAt=clock();await runnerHeartbeat(env,finishedAt);
 const delivery=await drainReportOutbox(env,async id=>{const item=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=?',id).first();return item?collectWithReport(env,item,clock()):null},get,finishedAt);
 return json({ok:true,work:!!run&&run.status!=='completed',runId:run?.id||null,status:run?.status||null,phase:run?.progress?.phase||null,delivery});
}
async function bootstrap(request,env,now){
 if(request.method!=='POST')return json({error:'Not found'},404);
 if(!env.DESK_SCENARIO_PROVISION_TOKEN||now>Number(env.DESK_SCENARIO_PROVISION_EXPIRES)||request.headers.get('authorization')!==`Bearer ${env.DESK_SCENARIO_PROVISION_TOKEN}`)return json({error:'Not authorized'},403);
 let b;try{b=await body(request,20000)}catch{return json({error:'Invalid provisioning payload'},400)}
 const values={};for(const a of ANCHORS){if(typeof b[a.key]!=='string'||b[a.key].length<10||b[a.key].length>4000)return json({error:'Incomplete provider configuration'},400);values[a.key]=b[a.key];if(b[a.modelKey])values[a.modelKey]=String(b[a.modelKey]).slice(0,100)}
 const encrypted=await protectCredential(JSON.stringify(values),env.DESK_SCENARIO_TOKEN_KEY,'desk-provider-runtime');
 try{await q(env.DB,'INSERT INTO desk_public_config(id,encrypted,created) VALUES(?,?,?)','providers',encrypted,now).run()}catch{return json({error:'Provider configuration already provisioned'},409)}
 return json({configured:true,providers:ANCHORS.map(a=>a.id)});
}
async function refreshEvidence(request,env,now){
 if(request.method!=='POST'||!env.DESK_EVIDENCE_SYNC_TOKEN||request.headers.get('authorization')!==`Bearer ${env.DESK_EVIDENCE_SYNC_TOKEN}`)return json({error:'Not authorized'},403);
 let b;try{b=await body(request,900000)}catch{return json({error:'Invalid evidence refresh'},400)}
 if(!Array.isArray(b.evidence)||b.evidence.length<1||b.evidence.length>500||Math.abs(Date.parse(b.capturedAt)-now)>300000||!Number.isFinite(Date.parse(b.capturedAt)))return json({error:'Invalid evidence capture'},400);
 const evidence=b.evidence.filter(e=>['nba','nfl','nhl'].includes(e.league)&&Number.isFinite(Date.parse(e.date))&&Date.parse(e.date)>now&&Date.parse(e.date)<=now+8*86400000&&Number.isFinite(Date.parse(e.observedAt))&&Math.abs(now-Date.parse(e.observedAt))<=300000&&typeof e.name==='string'&&Array.isArray(e.teams)&&e.teams.length===2&&e.teams.every(t=>typeof t.name==='string'&&t.name.length<120)&&(()=>{try{const u=new URL(e.source);return u.protocol==='https:'&&(u.hostname==='www.espn.com'||u.hostname==='site.api.espn.com')}catch{return false}})());
 if(!evidence.length)return json({error:'No valid future fixture evidence'},400);
 const encrypted=await protectCredential(JSON.stringify({capturedAt:b.capturedAt,evidence,sourcesStatus:sourceStatus(b.sourcesStatus,b.capturedAt,now)}),env.DESK_SCENARIO_TOKEN_KEY,'desk-evidence-feed');
 await q(env.DB,'INSERT INTO desk_public_config(id,encrypted,created) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET encrypted=excluded.encrypted,created=excluded.created','evidence',encrypted,now).run();
 return json({updated:true,records:evidence.length});
}
async function refreshResearch(request,env,now){
 if(request.method!=='POST'||!env.DESK_EVIDENCE_SYNC_TOKEN||request.headers.get('authorization')!==`Bearer ${env.DESK_EVIDENCE_SYNC_TOKEN}`)return json({error:'Not authorized'},403);
 let b;try{b=await body(request,1400000);if(b.encoding==='deflate-base64-v1'){const d=JSON.parse(inflateRawSync(Buffer.from(b.payload,'base64'),{maxOutputLength:12000000}).toString());b={...b,...d}}}catch{return json({error:'Invalid player research refresh'},400)}
 if(!['nba','nfl'].includes(b.league)||!Array.isArray(b.players)||b.players.length>2000||!Number.isFinite(Date.parse(b.capturedAt))||Math.abs(now-Date.parse(b.capturedAt))>300000)return json({error:'Invalid research capture'},400);
 const source=u=>!!safeEvidenceURL(u);
 const players=b.players.filter(p=>p.league===b.league&&/^\d+$/.test(p.playerId||'')&&/^\d+$/.test(p.teamId||'')&&typeof p.playerName==='string'&&p.playerName.length<120&&typeof p.teamName==='string'&&p.teamName.length<120&&Number.isFinite(Date.parse(p.observedAt))&&Math.abs(now-Date.parse(p.observedAt))<=300000&&Array.isArray(p.sources)&&p.sources.length>0&&p.sources.length<15&&p.sources.every(source)&&Array.isArray(p.games)&&p.games.length>0&&p.games.length<=25&&p.games.every(g=>Number.isFinite(Date.parse(g.date))&&Date.parse(g.date)<now&&g.stats&&Object.keys(g.stats).length<=35&&Object.values(g.stats).every(v=>v===null||(typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<100000))));
 if(!players.length)return json({error:'No valid player research; previous feed preserved'},400);
 const value=JSON.stringify({capturedAt:b.capturedAt,players,coverage:b.coverage||{}});if(new TextEncoder().encode(value).length>12000000)return json({error:'Research league batch too large'},413);
 const encrypted=await protectCredential(pack(JSON.parse(value)),env.DESK_SCENARIO_TOKEN_KEY,'desk-player-research:'+b.league);
 await q(env.DB,'INSERT INTO desk_public_config(id,encrypted,created) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET encrypted=excluded.encrypted,created=excluded.created','research:'+b.league,encrypted,now).run();return json({updated:true,league:b.league,players:players.length});
}
async function researchStatus(env,now){const status={};for(const league of ['nba','nfl']){const row=await q(env.DB,'SELECT created FROM desk_public_config WHERE id=?','research:'+league).first();status[league]={available:!!row&&now-row.created<=20*60000,observedAt:row?new Date(row.created).toISOString():null}}return status}
async function currentResearch(env,now){
 const players=[];for(const league of ['nba','nfl']){const row=await q(env.DB,'SELECT encrypted,created FROM desk_public_config WHERE id=?','research:'+league).first();if(!row||now-row.created>20*60000||row.created>now+30000)continue;const data=unpack(await unprotectCredential(row.encrypted,env.DESK_SCENARIO_TOKEN_KEY,'desk-player-research:'+league));players.push(...data.players)}return players;
}
function encodePacket(packet){const value=JSON.stringify(packet);if(new TextEncoder().encode(value).length>8000000)throw Error('Snapshot exceeds storage bound');return JSON.stringify({coverage:packet.coverage,encoding:'deflate-base64-v1',payload:deflateRawSync(Buffer.from(value)).toString('base64')})}
function decodePacket(value){const d=JSON.parse(value);return d.encoding==='deflate-base64-v1'?JSON.parse(inflateRawSync(Buffer.from(d.payload,'base64'),{maxOutputLength:8000000}).toString('utf8')):d}

async function currentEvidence(env,now){
 const row=await q(env.DB,'SELECT encrypted,created FROM desk_public_config WHERE id=?','evidence').first();
 if(!row||now-row.created>45*60000||row.created>now+30000)return undefined;
 return JSON.parse(await unprotectCredential(row.encrypted,env.DESK_SCENARIO_TOKEN_KEY,'desk-evidence-feed')).evidence;
}
async function currentSources(env,now){
 const row=await q(env.DB,'SELECT encrypted,created FROM desk_public_config WHERE id=?','evidence').first();
 if(!row)return sourceStatus([],null,now);
 const data=JSON.parse(await unprotectCredential(row.encrypted,env.DESK_SCENARIO_TOKEN_KEY,'desk-evidence-feed'));
 return sourceStatus(data.sourcesStatus,data.capturedAt,now);
}
// Site reserves the run; only the authenticated Node worker discovers/captures.
// A durable setup claim prevents overlapping workers from replacing a manifest.
export async function createDailyRun(env,id,options,get=fetch,now=Date.now(),services=fullServices){
 if(!canContinue(env))return;
 const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=?',id).first();
 if(!row?.active||row.packet)return;
 const owner=crypto.randomUUID(),value=JSON.stringify({owner}),stage='manifest:setup';
 let claim=await q(env.DB,"INSERT INTO desk_public_ballots(run_id,anchor,state,started,result) VALUES(?,?,'running',?,?) ON CONFLICT(run_id,anchor) DO NOTHING RETURNING anchor",id,stage,now,value).first();
 if(!claim)claim=await q(env.DB,"UPDATE desk_public_ballots SET started=?,result=? WHERE run_id=? AND anchor=? AND state='running' AND started<? RETURNING anchor",now,value,id,stage,now-10*60000).first();
 if(!claim)return;
 const owned=async()=>{const saved=await q(env.DB,"SELECT result FROM desk_public_ballots WHERE run_id=? AND anchor=? AND state='running'",id,stage).first(),active=await q(env.DB,'SELECT active,packet FROM desk_public_runs WHERE id=?',id).first();return saved?.result===value&&active?.active===1&&!active.packet;};
 try{
  const keys=await storedKeys(env);if(!ANCHORS.every(a=>keys?.[a.key]))throw Error('Daily provider configuration unavailable');
  const policy=localCompute(env)?await env.DESK_DAILY_SETUP_POLICY(id):await dailySetupPolicy(env,id,now),{saveDailyMarketPage}=await import('./scenario-full.mjs');
  policy.marketPagePrefix='manifest:page:'+owner;
  policy.persistMarketPage=async page=>{if(!await owned())throw Error('Daily setup claim expired');return saveDailyMarketPage(env.DB,id,page,now,owner);};
  const packet=await makePlan(options,get,policy,services);
  packet.coverage={...packet.coverage,universe:DAILY_SCOPE,modelReviewMode:'global-ballot-v1',qualityProfile:'interactive-balanced-v1',promptVersion:'global-ballot-v2',agentModels:Object.fromEntries(ANCHORS.map(a=>[a.id,keys[a.modelKey]||a.model]))};
  const plan=packCaptureManifest(packet);if(plan.shards.length)throw Error('Daily paged summary exceeded its bound');
  await q(env.DB,"UPDATE desk_public_runs SET packet=? WHERE id=? AND active=1 AND packet IS NULL AND EXISTS(SELECT anchor FROM desk_public_ballots WHERE run_id=? AND anchor=? AND state='running' AND result=?)",plan.stored,id,id,stage,value).run();
  await q(env.DB,"UPDATE desk_public_ballots SET state='done' WHERE run_id=? AND anchor=? AND result=?",id,stage,value).run();
 }catch(error){
  if(await owned()){await q(env.DB,'UPDATE desk_public_runs SET active=0 WHERE id=? AND packet IS NULL',id).run();await q(env.DB,"UPDATE desk_public_ballots SET state='done' WHERE run_id=? AND anchor=? AND result=?",id,stage,value).run();}
  throw error;
 }
}

async function reserveDailyRun(env,id,options,now){
 const existing=await q(env.DB,'SELECT id FROM desk_public_runs WHERE id=?',id).first();if(existing)return;
 await q(env.DB,'INSERT INTO desk_public_runs(id,owner,created,active,options) VALUES(?,?,?,1,?)',id,'daily:'+id,now,JSON.stringify(options)).run();
}
async function dailySetupPolicy(env,id,now){
 const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=?',id).first();
 if(!row?.active)throw Error('Daily run is not active');
 if(!isOperatorRun(row)){const record=await q(env.DB,"SELECT id FROM desk_daily_editions WHERE run_id=? AND state='preparing'",id).first();if(!record)throw Error('Unknown daily run');}
 return {pilot:true,evidence:await currentEvidence(env,now),players:await currentResearch(env,now),sourcesStatus:await currentSources(env,now)};
}
export function scenarioPublicRoute(request,env,get=fetch,now=Date.now(),services={analyze,snapshot,...fullServices}){
 const url=new URL(request.url);if(!url.pathname.startsWith(PATH))return;
 const lean=leanDailyOperationsRoute(request,env,{getProviders:()=>storedKeys(env),get});
 if(lean)return lean;
 const nativePath=PATH+'/native';
 const native=url.pathname===nativePath||url.pathname.startsWith(nativePath+'/');
 const path=native?PATH+url.pathname.slice(nativePath.length):url.pathname;
 return (async()=>{
  if(leanDailyOnly(env)&&request.method==='POST'&&[PATH,PATH+'/capture',PATH+'/analyze',PATH+'/retry',PATH+'/operator'].includes(path))return json({code:'lean_daily_only',error:'The daily Simulator reads one published edition. New custom runs are closed.'},410);
  if(request.method==='POST'&&[PATH,PATH+'/capture',PATH+'/analyze',PATH+'/retry'].includes(path)&&env.DESK_SCENARIO_INTERNAL_TEST_CUSTOM!=='1')return json({code:'custom_simulations_coming_later',error:'Custom simulations are coming later for paid Desk members. The daily $250 edition is available on the Simulator page.'},410);
  if(!env.DB||!env.DESK_SCENARIO_TOKEN_KEY)return json({mode:'public',connected:false,error:'The analysis service is being connected.'},503);
  let nativeOwner=null;
  if(native){
   if(path===PATH+'/session'){
    if(request.method!=='GET')return json({error:'Method not allowed'},405);
    return json({token:await issueNativeSession(env.DESK_SCENARIO_TOKEN_KEY,now)});
   }
   if(![PATH,PATH+'/capture',PATH+'/analyze'].includes(path))return json({error:'Not found'},404);
   nativeOwner=await verifyNativeSession(request,env.DESK_SCENARIO_TOKEN_KEY,now);
   if(!nativeOwner)return json({error:'This native session is missing or expired.'},401);
  }
  // Never extend website-only unmetered pilots to a new client.
  const testingUntil=native?null:unlimitedTestingUntil(env,now),uncappedTesting=!native&&env.DESK_SCENARIO_TESTING_UNCAPPED==='1',testingOpen=uncappedTesting||!!testingUntil;
  if(path===PATH+'/research')return refreshResearch(request,env,now);
  if(path===PATH+'/evidence')return refreshEvidence(request,env,now);
  if(path===PATH+'/provision')return bootstrap(request,env,now);
  if(path.startsWith(PATH+'/runner/muse/'))return museProviderRelayRoute(request,env,{getProviders:()=>storedKeys(env),get});
  if(path===PATH+'/runner/compute')return computeGatewayRoute(request,env,{getProviders:()=>storedKeys(env),dailySetup:id=>dailySetupPolicy(env,id,now),housekeeping:()=>remoteHousekeeping(env,get,Date.now())},now);
  if(path===PATH+'/runner'&&leanDailyOnly(env)){
   if(request.method!=='POST')return json({error:'Method not allowed'},405);
   if(!await runnerAuthorized(request,env))return json({error:'Not authorized'},403);
   return json({ok:true,work:false,mode:'lean-v1'});
  }
  if(path===PATH+'/runner')return backgroundStep(request,env,get,now,services);
  if(path===PATH+'/operator')return scenarioOperatorRoute(request,env,{collectRun:(row,time)=>collect(env.DB,row,time)},now);
  if(path===PATH+'/report'){
   if(request.method!=='GET')return json({error:'Method not allowed'},405);
   const id=await reportRunId(env,url.searchParams.get('token'),now),row=id?await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=?',id).first():null;
   if(!row)return json({error:'This private report link is invalid or has expired.'},404);
   const run=await collectWithReport(env,row,now);run.readOnly=true;delete run.shareId;return json(run,200,{'Referrer-Policy':'no-referrer'});
  }
  const rawCookie=nativeOwner||cookie(request),session=rawCookie||Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('hex'),owner=(native?'native:':'')+await hash(session);
  const setCookie=rawCookie?{}:{'Set-Cookie':`${COOKIE}=${session}; Path=/api/desk-scenario; HttpOnly; Secure; SameSite=Strict; Max-Age=604800`};
  const invitePreview=!native&&env.DESK_SCENARIO_PUBLIC_ENABLED!=='1';
  if(invitePreview&&(path===INVITE_PREVIEW||path===INVITE_LIST))return inviteRoute(request,env,{path,owner,rawCookie,setCookie,now});
  if(![PATH,PATH+'/analyze',PATH+'/capture',PATH+'/retry',PATH+'/share',PATH+'/demand',PATH+'/notify',PATH+'/cancel'].includes(path))return json({error:'Not found'},404);
  if(request.method==='GET'&&path===PATH+'/share'){
   const id=url.searchParams.get('id');if(!UUID.test(id||''))return json({error:'Invalid comparison'},400);
   const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE share_id=? AND active=0',id).first();if(!row)return json({error:'Comparison not found'},404);
   const run=await collect(env.DB,row,now);run.readOnly=true;delete run.shareId;return json(run);
  }
  if(request.method==='GET'&&path===PATH&&!url.searchParams.has('id')){
   const keys=await storedKeys(env),active=await q(env.DB,'SELECT id FROM desk_public_runs WHERE owner=? AND active=1 AND created>?',owner,now-MAX_PUBLIC_RUN_MS).first();
   const connected=!!keys&&env.DESK_SCENARIO_PUBLIC_ENABLED==='1';
   const availability=connected&&!active&&!testingOpen?await capacity(env.DB,owner,now,dailyLimit(env)):null;
   return json({mode:'public',connected,invitePreview,availability,testing:testingOpen?{unlimited:true,until:uncappedTesting?null:testingUntil}:null,demandPilot:demandOpen(now),demandSince:new Date(DEMAND_START).toISOString(),requiresSignIn:false,pilot:true,execution:remoteCompute(env)?'background-worker':'website',activeRun:active?.id||null,notifications:await reportCapability(env,now),scope:'Pregame NBA/NFL/NHL team markets and evidence-linked NBA/NFL player props',research:await researchStatus(env,now),sources:await currentSources(env,now),anchors:ANCHORS.map(a=>{const quality=qualityMetadata(a,{...keys,DESK_SCENARIO_QUALITY_PROFILE:env.DESK_SCENARIO_MODEL_REVIEW_MODE==='global-ballot-v1'?'interactive-balanced-v1':'legacy-low-v1'},{maxOutputTokens:env.DESK_SCENARIO_MODEL_REVIEW_MODE==='global-ballot-v1'?32768:10000,...(env.DESK_SCENARIO_MODEL_REVIEW_MODE==='global-ballot-v1'?{promptVersion:'global-ballot-v2'}:{})});return {id:a.id,provider:a.provider,...quality,reasoningEffort:quality.requestedEffort,reviewMaxOutputTokens:quality.generationBudget,finalMaxOutputTokens:env.DESK_SCENARIO_MODEL_REVIEW_MODE==='global-ballot-v1'?32768:8000,connected:!!keys?.[a.key]}})},200,setCookie);
  }
  if(!rawCookie)return json({error:'Open the Simulator first to establish this browser’s run session. No account is needed.'},400,setCookie);
  if(request.method==='GET'&&path===PATH+'/notify'){
   const id=url.searchParams.get('id');if(!UUID.test(id||''))return json({error:'Invalid run ID'},400);
   const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=?',id,owner).first();if(!row)return json({error:'Run not found'},404);
   return json(await reportRequestStatus(env,row,now));
  }
  if(request.method==='GET'&&path===PATH){
   const id=url.searchParams.get('id');if(!UUID.test(id||''))return json({error:'Invalid run ID'},400);
   const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=?',id,owner).first();if(!row)return json({error:'Run not found'},404);
   return json(await collectWithReport(env,row,now));
  }
  if(request.method!=='POST')return json({error:'Method not allowed'},405);
  if(native?request.headers.get('content-type')!=='application/json':!sameOrigin(request))return json({error:'Use the Simulator form on this site'},403);
  let b;try{b=await body(request)}catch{return json({error:'Invalid request'},400)}
  if(path===PATH+'/cancel'){
   if(!UUID.test(b.id||'')||Object.keys(b).length!==1)return json({error:'Invalid run ID'},400);
   const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=?',b.id,owner).first();if(!row)return json({error:'Run not found'},404);
   if(!isFull(row))return json({error:'Stopping this older run is unavailable.'},409);
   if(row.active){const options={...JSON.parse(row.options),stoppedAt:new Date(now).toISOString()};await q(env.DB,'UPDATE desk_public_runs SET active=0,options=? WHERE id=? AND owner=?',JSON.stringify(options),row.id,owner).run();row.active=0;row.options=JSON.stringify(options);}
   return json(await collectWithReport(env,row,now));
  }
  if(path===PATH+'/notify'){
   if(!UUID.test(b.id||'')||Object.keys(b).some(k=>!['id','email','consent'].includes(k)))return json({error:'Invalid report request'},400);
   const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=?',b.id,owner).first();if(!row)return json({error:'Run not found'},404);
   if(row.active&&!isFull(row))return json({error:'Email completion is unavailable for this older run. Keep this tab open.'},409);
   const result=await requestReport(env,row,b.email,b.consent,now);return json(result.body,result.status);
  }
  if(path===PATH+'/demand'){
   if(!demandOpen(now))return json({error:'This feedback test has ended.'},410);
   if(b.event==='view'&&Object.keys(b).length===1){
    return await demandEvent(env.DB,'view',owner,now)?json({recorded:true}):json({error:'Feedback temporarily unavailable'},503);
   }
   if(b.event!=='interest'||!UUID.test(b.id||'')||Object.keys(b).length!==2)return json({error:'Invalid feedback'},400);
   const eligible=await q(env.DB,`SELECT id FROM desk_public_runs r WHERE id=? AND owner=? AND active=0 AND created>=?
    AND (SELECT COUNT(*) FROM desk_public_ballots WHERE run_id=r.id AND json_extract(result,'$.status')='complete')=5`,b.id,owner,DEMAND_START).first();
   if(!eligible)return json({error:'A completed live comparison is required.'},409);
   return await demandEvent(env.DB,'interest',owner,now)?json({recorded:true}):json({error:'Feedback temporarily unavailable'},503);
  }
  if(path===PATH+'/share'){
   if(!UUID.test(b.id||''))return json({error:'Invalid run ID'},400);
   const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=? AND active=0',b.id,owner).first();if(!row)return json({error:'Only a completed comparison from this browser can be shared'},404);
   const share=row.share_id||crypto.randomUUID();await q(env.DB,'UPDATE desk_public_runs SET share_id=? WHERE id=?',share,row.id).run();return json({url:`${url.origin}/?scenario=${encodeURIComponent(share)}#simulator`});
  }
  const keys=await storedKeys(env);if(!keys||env.DESK_SCENARIO_PUBLIC_ENABLED!=='1')return json({error:'The provider connections are being prepared. No model request was sent.'},503);
  if(path===PATH+'/retry'){
   if(!UUID.test(b.id||'')||!ANCHORS.some(a=>a.id===b.anchor))return json({error:'Invalid retry request'},400);const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=?',b.id,owner).first();if(!row)return json({error:'Run not found'},404);await expireOverlongRun(env.DB,row,now);if(JSON.parse(row.options).timedOutAt)return json({error:'That snapshot timed out and is no longer current. Start a new run for fresh data.'},409);const result=await retryFull(row,b.anchor,env,now);return json(result,result.error?409:202);
  }
  if(path===PATH+'/capture'){
   if(!UUID.test(b.id||''))return json({error:'Invalid capture request'},400);const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=?',b.id,owner).first();if(!row||!isFull(row)||!row.active)return json({error:'Capture run not found'},404);
   if(remoteCompute(env)&&!localCompute(env))return json({status:'queued',phase:'background',captureReady:false,delegated:true},202);
   return json(await fullCapture(row,{...env,...keys},get,now,{...fullServices,...services}),202);
  }
  if(path===PATH+'/analyze'){
   if(!UUID.test(b.id||'')||!ANCHORS.some(a=>a.id===b.anchor))return json({error:'Invalid analysis request'},400);
   const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=?',b.id,owner).first();if(!row)return json({error:'Run not found'},404);
   if(isFull(row)){if(remoteCompute(env)&&!localCompute(env)){const existing=await fullLoadPacket(env.DB,row.id,b.anchor);return json(existing?.status&&existing.status!=='analyzing'?existing:{status:'queued',phase:'background',id:row.id,anchor:b.anchor},existing?.status&&existing.status!=='analyzing'?200:202);}const result=await fullAnalyze(row,b.anchor,{...env,...keys},get,now,{...fullServices,...services});const global=JSON.parse(row.packet).summary?.coverage?.modelReviewMode==='global-ballot-v1';if(!global||result.status!=='analyzing')await collectWithReport(env,row,now);return json(result);}
   const existing=await q(env.DB,'SELECT state,result FROM desk_public_ballots WHERE run_id=? AND anchor=?',b.id,b.anchor).first();
   if(existing)return existing.result?json(JSON.parse(existing.result)):json({status:'analyzing'},202);
   if(!row.active||!row.packet)return json({error:'This run cannot start another analysis'},409);
   if(now-row.created>300000)return json({error:'The decision snapshot has expired. Start a new run for fresh data.'},409);
   try{await q(env.DB,"INSERT INTO desk_public_ballots(run_id,anchor,state,started) VALUES(?,?,'running',?)",b.id,b.anchor,now).run()}catch{return json({status:'analyzing'},202)}
   let result;
   try{result=await services.analyze(b.anchor,JSON.parse(row.options),{...keys,DESK_SCENARIO_INFERENCE_ENABLED:'1',DESK_SCENARIO_PILOT_MODE:'1'},get,decodePacket(row.packet))}catch{result={id:b.anchor,status:'error',message:'Market data or provider response unavailable. No automatic paid retry was sent.',completedAt:new Date().toISOString()}}
   const safe=compactResult(result);delete safe.packet;
   // Preserve original receipts encrypted; only sanitized ballots leave the backend.
   const receipt=result.rawResponse?await protectCredential(JSON.stringify({encoding:'deflate-base64-v1',payload:deflateRawSync(Buffer.from(JSON.stringify(result))).toString('base64')}),env.DESK_SCENARIO_TOKEN_KEY,`receipt:${b.id}:${b.anchor}`):null;
   await q(env.DB,"UPDATE desk_public_ballots SET state='done',result=?,receipt=? WHERE run_id=? AND anchor=?",JSON.stringify(safe),receipt,b.id,b.anchor).run();
   await collect(env.DB,row,now);return json(safe);
  }
  if(!validOptions(b)||!UUID.test(b.requestId||'')||!['all','nba','nfl','nhl'].includes(b.league)||!['All markets','Teams','Spreads','Totals','Player props'].includes(b.kind))return json({error:'Choose a bankroll and a supported sports market'},400);
  const existing=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=?',b.requestId,owner).first();if(existing)return json(await collect(env.DB,existing,now));
  if(!native)await demandEvent(env.DB,'attempt',owner,now);
  const active=await q(env.DB,'SELECT * FROM desk_public_runs WHERE active=1').first();if(active){
   await collect(env.DB,active,now);
   const latest=isFull(active)?await q(env.DB,'SELECT MAX(started) AS latest FROM desk_public_ballots WHERE run_id=?',active.id).first():null;
   if(active.active&&now-(latest?.latest||active.created)>600000){await q(env.DB,'UPDATE desk_public_runs SET active=0 WHERE id=?',active.id).run();active.active=0}
   if(active.active){if(!native)await demandEvent(env.DB,'busy',owner,now);return json({error:'Another comparison is running. Please try again shortly.',...(active.owner===owner?{runId:active.id}:{})},409);}
  }
  const limit=dailyLimit(env),since=now-DAY_MS;
  const options={stake:b.stake,hours:b.hours,league:b.league,kind:b.kind};
  const inserted=testingOpen?await q(env.DB,'INSERT INTO desk_public_runs(id,owner,created,active,options) VALUES(?,?,?,1,?) RETURNING id',b.requestId,owner,now,JSON.stringify(options)).first():await q(env.DB,`INSERT INTO desk_public_runs(id,owner,created,active,options) SELECT ?,?,?,1,? WHERE (SELECT COUNT(*) FROM desk_public_runs WHERE created>? AND COALESCE(json_extract(packet,'$.coverage.evidenceLinkedOutcomes'),0)>0)<? AND (SELECT COUNT(*) FROM desk_public_runs WHERE owner=? AND created>? AND COALESCE(json_extract(packet,'$.coverage.evidenceLinkedOutcomes'),0)>0)<6 AND (SELECT COUNT(*) FROM desk_public_runs WHERE owner=? AND created>?)<30 RETURNING id`,b.requestId,owner,now,JSON.stringify(options),since,limit,owner,now-3600000,owner,now-3600000).first();
  if(!inserted){
   if(!native)await demandEvent(env.DB,'capacity',owner,now);
   const availability=await capacity(env.DB,owner,now,limit);
   const retryAt=availability?.retryAt??new Date(now+30000).toISOString();
   return json({code:'pilot_capacity',error:'The public pilot is at capacity. No model requests were sent.',retryAt},429,{'Retry-After':String(Math.max(1,Math.ceil((Date.parse(retryAt)-now)/1000)))});
  }
  let packet;try{const policy={pilot:true,evidence:await currentEvidence(env,now),players:await currentResearch(env,now),sourcesStatus:await currentSources(env,now)};packet=await (services.planCapture?makePlan(options,get,policy,services):services.snapshot(options,get,policy))}catch(e){const code=/^Data source returned HTTP \d{3}$/.test(e?.message)?e.message:['TimeoutError','AbortError'].includes(e?.name)?'source_timeout':e?.name||'source_unavailable';const host=['gamma-api.polymarket.com','clob.polymarket.com','site.api.espn.com'].includes(e?.sourceHost)?e.sourceHost:'market_source';console.error(JSON.stringify({event:'desk_scenario_market_failure',host,code}));await q(env.DB,'UPDATE desk_public_runs SET active=0 WHERE id=?',b.requestId).run();return json({error:`Current market data is unavailable (${host}: ${code}). No model request was sent.`},502)}
  if(packet.pipeline&&env.DESK_SCENARIO_MODEL_REVIEW_MODE==='global-ballot-v1')packet.coverage={...packet.coverage,modelReviewMode:'global-ballot-v1',qualityProfile:'interactive-balanced-v1',promptVersion:'global-ballot-v2',agentModels:Object.fromEntries(ANCHORS.map(a=>[a.id,keys?.[a.modelKey]||a.model]))};
  // Admission reserves the single public slot before discovery. If encoding or
  // persistence fails, release only this unpublished row. Do not clear a run
  // whose packet was committed even if the database response was interrupted.
  let setupStage='encode';
  try{
   const plan=packet.pipeline?packCaptureManifest(packet):{stored:encodePacket(packet),shards:[]};
   setupStage='persist';
   await saveCaptureManifestShards(env.DB,b.requestId,plan.shards,now);
   await q(env.DB,'UPDATE desk_public_runs SET packet=? WHERE id=?',plan.stored,b.requestId).run();
  }catch(error){
   const reason=['Capture storage bound exceeded','Compressed capture storage bound exceeded'].includes(error?.message)?'capture_storage_bound':setupStage==='persist'?'capture_write_failed':'capture_encode_failed';
   console.error('desk_scenario_setup_failed',JSON.stringify({stage:setupStage,reason}));
   try{
    const released=await q(env.DB,'UPDATE desk_public_runs SET active=0 WHERE id=? AND owner=? AND packet IS NULL AND active=1 RETURNING id',b.requestId,owner).first();
    if(released){
     try{await q(env.DB,"UPDATE desk_public_ballots SET result=NULL WHERE run_id=? AND anchor LIKE 'manifest:%'",b.requestId).run();}catch{console.error('desk_scenario_setup_shard_cleanup_failed');}
     return json({code:reason,error:'The market snapshot could not be saved. No analysis started and the run slot was released.'},503);
    }
    const committed=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=?',b.requestId,owner).first();
    if(committed?.packet)return json(await collect(env.DB,committed,now),202);
   }catch{console.error('desk_scenario_setup_cleanup_failed');}
   return json({code:reason,error:'The market snapshot could not be saved. The run status could not be confirmed.'},503);
  }
  return json({id:b.requestId,createdAt:new Date(now).toISOString(),options,status:'analyzing',results:[],pilot:true,source:'live-api',ready:true,...(packet.pipeline?{pipeline:packet.pipeline}: {})},202);
 })().catch(error=>{const message=String(error?.message||''),readProperty=/reading ['"]([A-Za-z0-9_.]{1,80})['"]/.exec(message)?.[1],property=['reason','ballot','parts','byAnchor','input','optionMap','selectionLabels','coverage','summary','length','map','model','status','quotes','evidence','players','usage','startsWith','providedCoverage','markets','outcomes','id','state','packet'].includes(readProperty)?readProperty:null,sql=/\b(SQLITE_[A-Z_]+)\b/.exec(message)?.[1],category=/different request|I\/O on behalf/i.test(message)?'request_context':/memory|heap/i.test(message)?'memory':/D1_|SQLITE|SQL/i.test(message)?'database':/Invalid time value/i.test(message)?'invalid_time':'unexpected',frames=String(error?.stack||'').split('\n').slice(1,4).map(line=>({function:/\bat (?:async )?([A-Za-z0-9_.$]{1,100})/.exec(line)?.[1]||'unknown',position:/:([0-9]+):([0-9]+)\)?$/.exec(line)?.slice(1)||[]}));console.error('desk_scenario_route_failed',JSON.stringify({name:['TypeError','RangeError','SyntaxError','Error'].includes(error?.name)?error.name:'Error',category,...(property?{property}:{}),...(sql?{sql}:{}),frames}));return json({mode:'public',connected:false,error:'The analysis service is temporarily unavailable. No success was assumed.'},503);});
}
