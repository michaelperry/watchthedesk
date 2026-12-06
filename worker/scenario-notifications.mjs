import {protectCredential,unprotectCredential} from './scenario-production.mjs';
import {resendAdapter} from './email-delivery.mjs';

const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
const BASE='https://watchthedesk.com',CONSENT='desk-one-report-v1';
const TOKEN=/^[a-f0-9]{64}$/,LEASE_MS=120000,LINK_MS=7*86400000,SEND_MS=20*3600000;
const names={dot:'Dot',grok:'Grok',muse:'Muse',claude:'Claude',neon:'Neon'};
const hash=async s=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))).toString('hex');
const money=n=>typeof n==='number'&&Number.isFinite(n)?'$'+n.toFixed(2):'not available';
const percent=n=>typeof n==='number'&&Number.isFinite(n)?(n>0?'+':'')+(n*100).toFixed(1)+'%':'not estimated';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const validReportEmail=email=>typeof email==='string'&&email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&!email.startsWith('.')&&!email.includes('..');
export function reportMailConfigured(env){return env.DESK_REPORT_EMAIL_ENABLED==='true'&&typeof env.DESK_RESEND_API_KEY==='string'&&env.DESK_RESEND_API_KEY.length>0&&typeof env.DESK_REPORT_EMAIL_FROM==='string'&&env.DESK_REPORT_EMAIL_FROM.length<254&&!/[\r\n]/.test(env.DESK_REPORT_EMAIL_FROM)&&/@[^\s<>]+\.[^\s<>]+>?$/.test(env.DESK_REPORT_EMAIL_FROM);}
export async function runnerAuthorized(request,env){
 const secret=env.DESK_SCENARIO_RUNNER_SECRET;if(typeof secret!=='string'||secret.length<32)return false;
 const supplied=request.headers.get('authorization')||'';return await hash(supplied)===await hash('Bearer '+secret);
}
export async function runnerHeartbeat(env,now){await q(env.DB,"INSERT INTO desk_scenario_runner(id,seen_at) VALUES('background',?) ON CONFLICT(id) DO UPDATE SET seen_at=excluded.seen_at",now).run();}
export async function reportCapability(env,now){
 if(!reportMailConfigured(env))return {ready:false,reason:'email_not_configured',message:'Email reports are being connected. Keep this tab open to finish.'};
 if(typeof env.DESK_SCENARIO_RUNNER_SECRET!=='string'||env.DESK_SCENARIO_RUNNER_SECRET.length<32)return {ready:false,reason:'background_not_configured',message:'Background reports are being connected. Keep this tab open to finish.'};
 const runner=await q(env.DB,"SELECT seen_at FROM desk_scenario_runner WHERE id='background'").first();
 if(!runner||runner.seen_at>now+30000||now-runner.seen_at>5*60000)return {ready:false,reason:'background_unavailable',message:'Background reports are temporarily unavailable. Keep this tab open to finish.'};
 return {ready:true,reason:null,message:'Get this report by email when all five Anchors finish. You can leave the page after requesting it.'};
}
const safeState=state=>state==='waiting'||state==='retry'?'pending':state;
const stateMessage=state=>({pending:'Your report email is requested. We will send the finished report, including any incomplete analyses.',sending:'Your report is being submitted for email delivery.',sent:'The email provider accepted your report for delivery. Check your inbox or spam folder.',failed:'We could not deliver this report by email. Your results remain available in this browser.'}[state]||null);
export async function reportRequestStatus(env,row,now){
 const capability=await reportCapability(env,now);
 if(!reportMailConfigured(env))return {...capability,status:'none'};
 const request=await q(env.DB,'SELECT state FROM desk_report_requests WHERE run_id=? AND owner=?',row.id,row.owner).first();
 const status=safeState(request?.state)||'none';return {...capability,status,message:stateMessage(status)||capability.message};
}
export async function requestReport(env,row,email,consent,now){
 if(consent!==true||!validReportEmail(email))return {status:400,body:{error:'Enter a valid email and request this one report.'}};
 const capability=await reportCapability(env,now);if(!capability.ready)return {status:503,body:{...capability,error:capability.message}};
 const existing=await q(env.DB,'SELECT state FROM desk_report_requests WHERE run_id=? AND owner=?',row.id,row.owner).first();
 if(existing){const status=safeState(existing.state);return {status:200,body:{status,message:stateMessage(status)}};}
 const id=crypto.randomUUID(),token=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('hex');
 const ciphertext=await protectCredential(JSON.stringify({email:email.trim().toLowerCase(),token}),env.DESK_SCENARIO_TOKEN_KEY,'desk-report:'+id);
 await q(env.DB,"INSERT INTO desk_report_requests(id,run_id,owner,recipient,access_hash,created,expires,consent_version,state,attempts,next_at,ready_at) VALUES(?,?,?,?,?,?,?,?,?,0,?,?) ON CONFLICT(run_id) DO NOTHING",id,row.id,row.owner,ciphertext,await hash(token),now,now+LINK_MS,CONSENT,row.active?'waiting':'pending',now,row.active?null:now).run();
 return {status:202,body:{status:'pending',message:stateMessage('pending')}};
}
export async function reportRunId(env,token,now){
 if(!TOKEN.test(token||''))return null;
 const row=await q(env.DB,'SELECT run_id FROM desk_report_requests WHERE access_hash=? AND expires>?',await hash(token),now).first();return row?.run_id||null;
}
export async function queueCompletedReport(env,run,now){
 if(run.status!=='completed'||!reportMailConfigured(env))return;
 await q(env.DB,"UPDATE desk_report_requests SET state='pending',ready_at=?,next_at=? WHERE run_id=? AND state='waiting'",now,now,run.id).run();
}
export function reportMessage(env,run,recipient,token){
 const accepted=r=>r?.status==='complete'&&(!(r.globalReview||run.packet?.coverage?.modelReviewMode==='global-ballot-v1')||r.selectionConfirmed===true);
 const complete=run.results?.length===5&&run.results.every(r=>accepted(r)||r.status==='no_evidence');
 const lines=['THE DESK · PAPER SIMULATION',complete?'Your report is ready.':'Your report finished with incomplete or unavailable analyses.',`Captured: ${run.packet?.createdAt||run.createdAt}`,`Hypothetical bankroll: ${money(run.options?.stake)} · next ${run.options?.hours||72} hours`, 'Expected ROI is a model estimate, not a realized return or a guarantee. No real bets were placed.',''];
 for(const id of Object.keys(names)){
  const result=run.results?.find(r=>r.id===id),b=result?.ballot;
  lines.push(names[id]);
  if(result?.status==='complete'&&!accepted(result))lines.push('LABELS UNCONFIRMED · This earlier answer did not confirm its exact market and outcome. Probability and ROI are withheld; start a new simulation.');
  else if(accepted(result)&&b){
   const spent=(b.plays||[]).reduce((n,p)=>n+(p.fill?.spent??p.stake??0),0),known=(b.plays||[]).every(p=>typeof p.expectedProfit==='number'&&Number.isFinite(p.expectedProfit)),profit=known?(b.plays||[]).reduce((n,p)=>n+p.expectedProfit,0):null;
   lines.push(`${b.decision==='allocate'?'BET':'PASS'} · paper stake ${money(spent)} · cash held ${money(Number.isFinite(run.options?.stake)?Math.max(0,run.options.stake-spent):b.cash)}`);
   lines.push('Expected bet ROI: '+(spent>0?percent(profit===null?null:profit/spent):'not applicable (no bet)'));
   if(b.bestPick)lines.push('Best available pick: '+(b.bestPick.quote?.question||b.bestPick.quote?.event||b.bestPick.quote?.outcome||'See report')+(b.bestPick.quote?.outcome?' · '+b.bestPick.quote.outcome:''));
   lines.push(String(b.reason||b.bestPick?.reason||'See the full report for the allocation and evidence.').slice(0,1800));
  }else lines.push(`${result?.status==='no_evidence'?'NO SUPPORTED BET':'INCOMPLETE'} · ${String(result?.message||'This Anchor did not return a complete report.').slice(0,1800)}`);
  lines.push('');
 }
 lines.push('Open your private report: '+BASE+'/?report='+encodeURIComponent(token)+'#simulator','This private link expires seven days after the email request. Anyone with the link can read this report.','You requested this one report. This does not subscribe you to marketing emails.');
 const text=lines.join('\n');return {from:env.DESK_REPORT_EMAIL_FROM,to:recipient,subject:complete?'Your Desk simulation report is ready':'Your Desk simulation report · some analyses incomplete',text,html:'<div style="font-family:system-ui;max-width:680px;margin:auto;white-space:pre-wrap">'+escape(text)+'</div>'};
}
export async function drainReportOutbox(env,loadRun,get=fetch,now=Date.now()){
 if(!reportMailConfigured(env))return {accepted:0,failed:0};
 // Completion may race the owner's opt-in insert. Reconcile from durable run
 // state on every independent tick, even if the browser never polls again.
 await q(env.DB,"UPDATE desk_report_requests SET state='pending',ready_at=?,next_at=? WHERE state='waiting' AND run_id IN (SELECT id FROM desk_public_runs WHERE active=0)",now,now).run();
 const due=(await q(env.DB,"SELECT * FROM desk_report_requests WHERE state IN ('pending','retry','sending') AND next_at<=? ORDER BY next_at LIMIT 3",now).all()).results||[];
 let accepted=0,failed=0;
 const provider=resendAdapter(env,(url,init)=>get(url,{...init,redirect:'manual'}));
 for(const item of due){
  if(item.expires<=now||item.ready_at&&now-item.ready_at>=SEND_MS||item.attempts>=8){await q(env.DB,"UPDATE desk_report_requests SET state='failed',last_error='delivery_window_closed' WHERE id=? AND state!='sent'",item.id).run();failed++;continue;}
  const lease=crypto.randomUUID(),claimed=await q(env.DB,"UPDATE desk_report_requests SET state='sending',lease=?,attempts=attempts+1,next_at=? WHERE id=? AND state IN ('pending','retry','sending') AND next_at<=? RETURNING id",lease,now+LEASE_MS,item.id,now).first();if(!claimed)continue;
  let outcome;
  try{
   const run=await loadRun(item.run_id);if(!run||run.status!=='completed')throw Error('report_not_ready');
   const recipient=JSON.parse(await unprotectCredential(item.recipient,env.DESK_SCENARIO_TOKEN_KEY,'desk-report:'+item.id));
   outcome=await provider.send(reportMessage(env,run,recipient.email,recipient.token),'the-desk/report/'+item.id);
  }catch{outcome={status:'retry',code:'provider_uncertain'};}
  const state=outcome.status==='accepted'?'sent':outcome.status==='failed'?'failed':'retry';
  await q(env.DB,'UPDATE desk_report_requests SET state=?,lease=NULL,provider_id=?,last_error=?,next_at=? WHERE id=? AND lease=?',state,outcome.id||null,outcome.code||null,now+Math.min(3600000,30000*2**item.attempts),item.id,lease).run();
  if(state==='sent')accepted++;if(state==='failed')failed++;
 }
 return {accepted,failed};
}
