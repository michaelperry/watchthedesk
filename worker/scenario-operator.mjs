// Private current-time QA uses the existing operational bearer. Publication is
// a separate explicit action after strict completion and never requests mail.
import {createHash} from 'node:crypto';
import {DAILY_OPTIONS,DAILY_SCOPE,dailyRunReady,dailyClock,dailyExpiry,loadEdition} from './daily-edition.mjs';
import {runnerAuthorized} from './scenario-notifications.mjs';
const PATH='/api/desk-scenario/operator',UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const q=(env,sql,...args)=>env.DB.prepare(sql).bind(...args);
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
const FAILURE_NAMES=new Set(['Error','TypeError','RangeError','SyntaxError','AbortError','TimeoutError']);
const FAILURE_CODES=new Set(['D1_ERROR','D1_EXEC_ERROR','D1_TYPE_ERROR','D1_COLUMN_NOTFOUND','SQLITE_ERROR','SQLITE_TOOBIG','SQLITE_NOMEM','SQLITE_BUSY','SQLITE_LOCKED','SQLITE_MISMATCH','SQLITE_CONSTRAINT','SQLITE_RANGE','SQLITE_FULL','SQLITE_IOERR','ERR_OUT_OF_RANGE','ERR_BUFFER_TOO_LARGE','ERR_INVALID_ARG_TYPE','ERR_INVALID_ARG_VALUE','ERR_STREAM_PREMATURE_CLOSE','ERR_INVALID_STATE','ERR_WORKER_OUT_OF_MEMORY','ERR_ENCODING_INVALID_ENCODED_DATA','ECONNRESET','ETIMEDOUT']);
const FAILURE_PROPERTIES=new Set(['id','state','status','coverage','accounting','markets','length','map','flatMap','filter','reduce','get','has','some','every','results','packet','parts','byType','capture','read','outcomes','tokenIds','anchor','options','createdAt','providedMarkets','all','first','prepare','bind','accountedOutcomes','eligibleOutcomes']);
const FAILURE_FUNCTIONS=new Set(['collect','collectRun','collectFull','collectFullLegacy','collectGlobal','fullStageRows','fullLoadStages','loadStages','loadRuleSummaries','read','loadPlan','unpack','isOperatorRun','respond','scenarioOperatorRoute','dailyRunReady','sameProvided']);
function failureDiagnostic(error){
 const name=FAILURE_NAMES.has(error?.name)?error.name:'Error',message=typeof error?.message==='string'?error.message:'',messageCode=/^([A-Z][A-Z0-9_]{1,63})(?::|\b)/.exec(message)?.[1],code=[error?.code,error?.cause?.code,messageCode].find(value=>FAILURE_CODES.has(value));
 const property=name==='TypeError'?/Cannot read propert(?:ies|y) of (?:undefined|null) \(reading ['"]([A-Za-z_$][A-Za-z0-9_$]{0,63})['"]\)/.exec(message)?.[1]:null;
 const category=code?.startsWith('D1_')||code?.startsWith('SQLITE_')?'database':code==='ERR_WORKER_OUT_OF_MEMORY'||code==='ERR_BUFFER_TOO_LARGE'||code==='ERR_OUT_OF_RANGE'?'resource_limit':name==='TypeError'?'type_error':name==='SyntaxError'?'invalid_serialized_data':name==='RangeError'?'range_error':name==='AbortError'||name==='TimeoutError'?'interrupted':'unexpected_error',frames=[];
 for(const line of (typeof error?.stack==='string'?error.stack:'').split('\n').slice(1,12)){
  const match=/^\s*at\s+(?:async\s+)?(?:(?:Object|Module)\.)?([A-Za-z_$][A-Za-z0-9_$]{0,63})\s+\((?:[^()\n]*\/)?(?:index|worker|_worker|scenario-full|scenario-global|scenario-operator|daily-edition)\.(?:m?js):(\d{1,8}):(\d{1,8})\)\s*$/.exec(line);
  if(match)frames.push({function:FAILURE_FUNCTIONS.has(match[1])?match[1]:'compiled',line:Number(match[2]),column:Number(match[3])});if(frames.length===3)break;
 }
 return {event:'desk_operator_request_failed',name,category,...(code?{code}:{}),...(FAILURE_PROPERTIES.has(property)?{property}:{}),...(frames.length?{frames}:{})};
}
export function isOperatorRun(row){
 if(typeof row?.id!=='string'||!UUID.test(row.id)||row.owner!=='operator:'+row.id||!Number.isSafeInteger(row.created)||row.created<0)return false;
 try{const o=JSON.parse(row.options);return o.stake===250&&o.hours===null&&o.league==='all'&&o.kind==='All markets'&&o.universe===DAILY_SCOPE&&o.operatorQA===true&&o.noDelivery===true&&o.operatorRequestedAt===new Date(row.created).toISOString();}catch{return false;}
}
async function boundedBody(request){if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json'||!request.body)throw Error('invalid_body');const reader=request.body.getReader(),parts=[];let length=0;while(true){const {value,done}=await reader.read();if(done)break;length+=value.byteLength;if(length>1024){await reader.cancel();throw Error('invalid_body');}parts.push(value);}const bytes=new Uint8Array(length);let at=0;for(const part of parts){bytes.set(part,at);at+=part.length;}return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}
export function scenarioOperatorRoute(request,env,{collectRun}={},now=Date.now()){
 const url=new URL(request.url);if(url.pathname!==PATH)return;
 let authorized=false;
 return (async()=>{
  if(!['GET','POST'].includes(request.method))return json({error:'Method not allowed'},405);
  if(!await runnerAuthorized(request,env))return json({error:'Not authorized'},403);
  authorized=true;
  if(!env.DB||typeof collectRun!=='function'||!Number.isSafeInteger(now)||now<0)return json({error:'Operator QA is unavailable'},503);
  const respond=async(row,status=200)=>{const run=await collectRun(row,now);return json({...run,operatorQA:true,noDelivery:true,strictReady:dailyRunReady(run)},status);};
  if(request.method==='GET'){
   const id=url.searchParams.get('id');if(typeof id!=='string'||!UUID.test(id)||url.searchParams.getAll('id').length!==1||[...url.searchParams.keys()].some(k=>k!=='id'))return json({error:'Invalid operator run ID'},400);
   const row=await q(env,'SELECT * FROM desk_public_runs WHERE id=?',id).first();return isOperatorRun(row)?respond(row):json({error:'Operator run not found'},404);
  }
  let b;try{b=await boundedBody(request);}catch{return json({error:'Invalid operator request'},400);}
  if(!b||typeof b!=='object'||Array.isArray(b)||Object.keys(b).length!==2||!['start','publish'].includes(b.action)||typeof b.requestId!=='string'||!UUID.test(b.requestId)||Object.keys(b).some(k=>!['action','requestId'].includes(k)))return json({error:'Use a fixed operator QA request ID; options cannot be changed'},400);
  if(b.action==='publish'){
   const original=await q(env,'SELECT * FROM desk_public_runs WHERE id=?',b.requestId).first();if(!isOperatorRun(original))return json({error:'Operator run not found'},404);
   // Only the server collector supplies the snapshot. No caller-provided
   // decisions, capture dates, timestamps or receipt flags are accepted.
   const run=await collectRun(original,now),current=await q(env,'SELECT * FROM desk_public_runs WHERE id=?',b.requestId).first();
   if(!isOperatorRun(current)||current.active!==0||run?.id!==current.id||run.createdAt!==new Date(current.created).toISOString()||JSON.stringify(run.options)!==JSON.stringify(JSON.parse(current.options))||run.options?.operatorQA!==true||run.options?.noDelivery!==true||run.options?.stoppedAt||!dailyRunReady(run))return json({error:'A completed, strictly validated five-Anchor operator report is required. No edition was published'},409);
   const date=dailyClock(now).date,captured=run.packet?.createdAt,captureTime=Date.parse(captured);
   if(!Number.isFinite(captureTime)||captureTime<current.created||captureTime>now||dailyClock(current.created).date!==date||dailyClock(captureTime).date!==date)return json({error:'Only an actual capture from today can be published. No capture time was changed'},409);
   const snapshot=JSON.stringify(run),snapshotHash=createHash('sha256').update(snapshot).digest('hex'),id=crypto.randomUUID();
   // Atomic insert-only publication. Any reserved, failed or published edition
   // for the date wins; verification never replaces the scheduled report.
   const inserted=await q(env,"INSERT INTO desk_daily_editions(id,date,run_id,state,created,captured_at,published_at,expires_at,snapshot,snapshot_hash) SELECT ?,?,?,'published',?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM desk_daily_editions WHERE date=?) AND EXISTS(SELECT 1 FROM desk_public_runs WHERE id=? AND owner=? AND created=? AND active=0 AND options=?) ON CONFLICT DO NOTHING RETURNING id",id,date,current.id,now,captured,new Date(now).toISOString(),dailyExpiry(date),snapshot,snapshotHash,date,current.id,current.owner,current.created,current.options).first();
   if(!inserted)return json({error:'An edition is already recorded for this date, or the operator report changed. Nothing was replaced'},409);
   return json({published:true,edition:await loadEdition(env,id)},201);
  }
  let existing=await q(env,'SELECT * FROM desk_public_runs WHERE id=?',b.requestId).first();if(existing)return isOperatorRun(existing)?respond(existing):json({error:'This request ID cannot be used for operator QA'},409);
  const options={...DAILY_OPTIONS,operatorQA:true,noDelivery:true,operatorRequestedAt:new Date(now).toISOString()};
  const inserted=await q(env,"INSERT INTO desk_public_runs(id,owner,created,active,options) SELECT ?,?,?,1,? WHERE NOT EXISTS(SELECT 1 FROM desk_public_runs WHERE active=1) ON CONFLICT(id) DO NOTHING RETURNING id",b.requestId,'operator:'+b.requestId,now,JSON.stringify(options)).first();
  existing=await q(env,'SELECT * FROM desk_public_runs WHERE id=?',b.requestId).first();if(!isOperatorRun(existing))return json({error:'Another run is active. No new operator analysis was started'},409);
  return respond(existing,inserted?202:200);
 })().catch(error=>{const diagnostic=authorized?failureDiagnostic(error):null;if(diagnostic)try{console.error(JSON.stringify(diagnostic));}catch{}return json({error:'Operator QA is temporarily unavailable. The existing request ID and recorded claims are preserved',...(diagnostic?{diagnostic}:{})},503);});
}
