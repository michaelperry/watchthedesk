// Private current-time QA uses the existing operational bearer. It never opens
// visitor simulations, creates a daily-edition row, or requests delivery.
import {DAILY_OPTIONS,DAILY_SCOPE,dailyRunReady} from './daily-edition.mjs';
import {runnerAuthorized} from './scenario-notifications.mjs';
const PATH='/api/desk-scenario/operator',UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const q=(env,sql,...args)=>env.DB.prepare(sql).bind(...args);
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
export function isOperatorRun(row){
 if(typeof row?.id!=='string'||!UUID.test(row.id)||row.owner!=='operator:'+row.id||!Number.isSafeInteger(row.created)||row.created<0)return false;
 try{const o=JSON.parse(row.options);return o.stake===250&&o.hours===null&&o.league==='all'&&o.kind==='All markets'&&o.universe===DAILY_SCOPE&&o.operatorQA===true&&o.noDelivery===true&&o.operatorRequestedAt===new Date(row.created).toISOString();}catch{return false;}
}
async function boundedBody(request){if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json'||!request.body)throw Error('invalid_body');const reader=request.body.getReader(),parts=[];let length=0;while(true){const {value,done}=await reader.read();if(done)break;length+=value.byteLength;if(length>1024){await reader.cancel();throw Error('invalid_body');}parts.push(value);}const bytes=new Uint8Array(length);let at=0;for(const part of parts){bytes.set(part,at);at+=part.length;}return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}
export function scenarioOperatorRoute(request,env,{collectRun}={},now=Date.now()){
 const url=new URL(request.url);if(url.pathname!==PATH)return;
 return (async()=>{
  if(!['GET','POST'].includes(request.method))return json({error:'Method not allowed'},405);
  if(!await runnerAuthorized(request,env))return json({error:'Not authorized'},403);
  if(!env.DB||typeof collectRun!=='function'||!Number.isSafeInteger(now)||now<0)return json({error:'Operator QA is unavailable'},503);
  const respond=async(row,status=200)=>{const run=await collectRun(row,now);return json({...run,operatorQA:true,noDelivery:true,strictReady:dailyRunReady(run)},status);};
  if(request.method==='GET'){
   const id=url.searchParams.get('id');if(typeof id!=='string'||!UUID.test(id)||url.searchParams.getAll('id').length!==1||[...url.searchParams.keys()].some(k=>k!=='id'))return json({error:'Invalid operator run ID'},400);
   const row=await q(env,'SELECT * FROM desk_public_runs WHERE id=?',id).first();return isOperatorRun(row)?respond(row):json({error:'Operator run not found'},404);
  }
  let b;try{b=await boundedBody(request);}catch{return json({error:'Invalid operator request'},400);}
  if(!b||typeof b!=='object'||Array.isArray(b)||Object.keys(b).length!==2||b.action!=='start'||typeof b.requestId!=='string'||!UUID.test(b.requestId)||Object.keys(b).some(k=>!['action','requestId'].includes(k)))return json({error:'Use a fixed operator QA request ID; options cannot be changed'},400);
  let existing=await q(env,'SELECT * FROM desk_public_runs WHERE id=?',b.requestId).first();if(existing)return isOperatorRun(existing)?respond(existing):json({error:'This request ID cannot be used for operator QA'},409);
  const options={...DAILY_OPTIONS,operatorQA:true,noDelivery:true,operatorRequestedAt:new Date(now).toISOString()};
  const inserted=await q(env,"INSERT INTO desk_public_runs(id,owner,created,active,options) SELECT ?,?,?,1,? WHERE NOT EXISTS(SELECT 1 FROM desk_public_runs WHERE active=1) ON CONFLICT(id) DO NOTHING RETURNING id",b.requestId,'operator:'+b.requestId,now,JSON.stringify(options)).first();
  existing=await q(env,'SELECT * FROM desk_public_runs WHERE id=?',b.requestId).first();if(!isOperatorRun(existing))return json({error:'Another run is active. No new operator analysis was started'},409);
  return respond(existing,inserted?202:200);
 })().catch(()=>json({error:'Operator QA is temporarily unavailable. The existing request ID and recorded claims are preserved'},503));
}
