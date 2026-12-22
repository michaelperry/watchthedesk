// Only the authenticated background runner invokes dailyEditionTick. Reads,
// contact forms, checkout and page refreshes never start provider work.
import {createHash} from 'node:crypto';
export const DAILY_SCOPE='all-open-sports-v1',DAILY_ZONE='America/Los_Angeles';
export const DAILY_OPTIONS=Object.freeze({stake:250,hours:null,league:'all',kind:'All markets',universe:DAILY_SCOPE});
const IDS=['dot','grok','muse','claude','neon'],q=(db,sql,...a)=>db.prepare(sql).bind(...a);
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
const json=(d,status=200)=>Response.json(d,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export function dailyClock(now=Date.now()){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:DAILY_ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,x.value]));
 return {date:`${p.year}-${p.month}-${p.day}`,minutes:Number(p.hour)*60+Number(p.minute)};
}
// Find the actual next IANA midnight; adding 24h is incorrect on DST changes.
export function dailyExpiry(date){
 const midnight=Date.parse(date+'T00:00:00Z');if(!Number.isFinite(midnight)||new Date(midnight).toISOString().slice(0,10)!==date)throw Error('Invalid daily date');
 let lo=midnight+12*3600000,hi=midnight+40*3600000;
 while(hi-lo>1000){const mid=Math.floor((lo+hi)/2000)*1000;if(dailyClock(mid).date<=date)lo=mid;else hi=mid;}
 return new Date(hi).toISOString();
}
const close=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
function selectedPick(p){
 return !!p&&typeof p.tokenId==='string'&&p.tokenId.length>0&&p.quote?.tokenId===p.tokenId&&typeof p.quote.marketId==='string'&&p.quote.marketId.length>0&&typeof p.quote.question==='string'&&p.quote.question.trim().length>0&&typeof p.quote.outcome==='string'&&p.quote.outcome.trim().length>0&&(p.probability===null||Number.isFinite(p.probability)&&p.probability>0&&p.probability<1)&&(p.quote.fundable!==false||p.probability===null);
}
function ballotReady(b){
 if(!['allocate','pass'].includes(b?.decision)||typeof b.reason!=='string'||!b.reason.trim()||!selectedPick(b.bestPick)||!Array.isArray(b.plays)||b.plays.length>3||!Number.isFinite(b.cash)||!Number.isFinite(b.staked)||b.cash<0||b.staked<0||!close(b.cash+b.staked,250))return false;
 if(b.decision==='pass')return b.plays.length===0&&b.staked===0&&b.cash===250&&b.expectedProfit===0&&b.roi===0;
 if(!b.plays.length)return false;
 let staked=0,profit=0;const markets=new Set();
 for(const p of b.plays){
  const f=p?.fill;
  if(!selectedPick(p)||p.probability===null||p.quote.fundable===false||markets.has(p.quote.marketId)||!Number.isFinite(p.stake)||p.stake<=0||Math.abs(p.stake*100-Math.round(p.stake*100))>1e-6||!f||!Number.isFinite(f.spent)||f.spent<=0||!Number.isFinite(f.shares)||f.shares<=0||!Number.isFinite(f.cost)||f.cost<0||!Number.isFinite(f.fees)||f.fees<0||!close(f.spent,f.cost+f.fees)||f.spent>p.stake+1e-8||p.stake-f.spent>0.01000001)return false;
  const expected=p.probability*f.shares-f.spent;
  if(!(expected>0)||!close(p.expectedProfit,expected)||!close(p.roi,expected/p.stake)||f.payout!==undefined&&!close(f.payout,f.shares))return false;
  if(p.tokenId===b.bestPick.tokenId&&(p.probability!==b.bestPick.probability||p.quote.marketId!==b.bestPick.quote.marketId||p.quote.question!==b.bestPick.quote.question||p.quote.outcome!==b.bestPick.quote.outcome))return false;
  markets.add(p.quote.marketId);staked+=p.stake;profit+=expected;
 }
 return staked<=250+1e-8&&close(staked,b.staked)&&close(b.cash,250-staked)&&close(b.expectedProfit,profit)&&close(b.roi,profit/250);
}
export function dailyRunReady(run){
 const o=run?.options,c=run?.packet?.coverage;
 if(run?.status!=='completed'||o?.stake!==250||o?.hours!==null||o?.league!=='all'||o?.kind!=='All markets'||o?.universe!==DAILY_SCOPE||o?.timedOutAt||c?.universe!==DAILY_SCOPE||c?.discoveryComplete!==true||c?.accountingComplete!==true||c?.accountedOutcomes!==c?.eligibleOutcomes||!(c?.eligibleOutcomes>0)||c?.allAgentsComplete!==true||c?.allInputProvided!==true||c?.providedComplete!==true||c?.noAvailableOptions===true||!(c?.modelSuppliedOutcomes>0)||run?.progress?.capture?.failed!==0||run.progress.capture.done!==run.progress.capture.total||!Array.isArray(run.results)||run.results.length!==5)return false;
 if(new Set(run.results.map(r=>r.id)).size!==5)return false;
 return IDS.every(id=>{
  const r=run.results.find(r=>r.id===id),b=r?.ballot,receipt=r?.receipt,coverage=r?.providedCoverage;
  return r?.status==='complete'&&r.selectionConfirmed===true&&coverage?.complete===true&&coverage?.allInputProvided===true&&coverage.providedOutcomes>0&&receipt?.responseId&&receipt?.usage&&receipt.requestedModel===c.agentModels?.[id]&&receipt.servedModel===receipt.requestedModel&&receipt.stream?.complete!==false&&ballotReady(b);
 });
}
function edition(row){if(row?.state!=='published'||!row.snapshot)return null;const snapshot=JSON.parse(row.snapshot);return {id:row.id,date:row.date,runId:row.run_id,state:'published',kind:snapshot.options?.operatorQA===true?'verification':'daily',bankroll:250,scopeVersion:DAILY_SCOPE,scopeLabel:'All open sports contracts',capturedAt:row.captured_at,publishedAt:row.published_at,expiresAt:row.expires_at,snapshotHash:row.snapshot_hash,snapshot};}
export function isEditionReady(ed,now=Date.now()){
 if(!ed||ed.state!=='published'||!datePattern.test(ed.date||'')||ed.bankroll!==250||ed.scopeVersion!==DAILY_SCOPE||!/^[a-f0-9]{64}$/.test(ed.snapshotHash||'')||!dailyRunReady(ed.snapshot)||ed.snapshot.id!==ed.runId||!(Date.parse(ed.capturedAt)<=Date.parse(ed.publishedAt))||!(Date.parse(ed.publishedAt)<=now)||!(Date.parse(ed.expiresAt)>now)||dailyClock(Date.parse(ed.capturedAt)).date!==ed.date)return false;
 return createHash('sha256').update(JSON.stringify(ed.snapshot)).digest('hex')===ed.snapshotHash;
}
export async function loadEdition(env,idOrDate){const row=await q(env.DB,'SELECT * FROM desk_daily_editions WHERE id=? OR date=?',idOrDate,idOrDate).first();return edition(row);}
export async function dailyEditionTick(env,{createRun,loadRun,stopRun,enqueueDelivery,drainDelivery}={},now=Date.now()){
 const clock=dailyClock(now),enabled=env.DESK_SCENARIO_DAILY_ENABLED==='1';
 if(!env.DB)return {state:'disabled'};
 let row=await q(env.DB,'SELECT * FROM desk_daily_editions WHERE date=?',clock.date).first();
 const fail=async code=>{
  await q(env.DB,"UPDATE desk_daily_editions SET state='failed',failure_code=?,lease_until=0 WHERE id=? AND state IN ('reserved','preparing')",code,row.id).run();
  row=await q(env.DB,'SELECT * FROM desk_daily_editions WHERE id=?',row.id).first();
  // Reconcile failed rows on later ticks too if a prior stop callback failed.
  // The callback closes only future claims; accepted provider receipts survive.
  if(row?.state==='failed')await stopRun?.(row.run_id,row.failure_code,now);
 };
 if(enabled&&clock.minutes>=360&&clock.minutes<390&&!row){
  await q(env.DB,"INSERT OR IGNORE INTO desk_daily_editions(id,date,run_id,state,created,expires_at) VALUES(?,?,?,'reserved',?,?)",crypto.randomUUID(),clock.date,crypto.randomUUID(),now,dailyExpiry(clock.date)).run();
  row=await q(env.DB,'SELECT * FROM desk_daily_editions WHERE date=?',clock.date).first();
 }
 if(row?.state==='failed')await stopRun?.(row.run_id,row.failure_code,now);
 if(enabled&&clock.minutes<390&&row&&['reserved','preparing'].includes(row.state)){
  const claimed=await q(env.DB,"UPDATE desk_daily_editions SET state='preparing',lease_until=? WHERE id=? AND state IN ('reserved','preparing') AND lease_until<=? RETURNING id",now+10*60000,row.id,now).first();
  if(claimed){
   try{await createRun(row.run_id,DAILY_OPTIONS,now);await q(env.DB,'UPDATE desk_daily_editions SET lease_until=0 WHERE id=?',row.id).run();}
   catch{await fail('setup_unavailable');}
  }
 }
 if(row&&row.state!=='published'&&row.state!=='failed'){
  const run=await loadRun(row.run_id,now);
  if(dailyRunReady(run)){
   const captured=run.packet.createdAt||run.createdAt,snapshot=JSON.stringify(run);
   if(Number.isFinite(Date.parse(captured))&&Date.parse(captured)<=now&&dailyClock(Date.parse(captured)).date===clock.date&&Date.parse(row.expires_at)>now){
    await q(env.DB,"UPDATE desk_daily_editions SET state='published',captured_at=?,published_at=?,snapshot=?,snapshot_hash=?,failure_code=NULL WHERE id=? AND state IN ('reserved','preparing')",captured,new Date(now).toISOString(),snapshot,createHash('sha256').update(snapshot).digest('hex'),row.id).run();
   }else await fail('invalid_capture_snapshot');
  }else if(run?.status==='completed'||clock.minutes>=390){
   await fail(run?.status==='completed'?'incomplete_five_agent_report':'delivery_deadline');
  }
 }
 // Sending itself rechecks consent, paid entitlement and exact edition expiry.
 row=await q(env.DB,'SELECT * FROM desk_daily_editions WHERE date=?',clock.date).first();const current=edition(row);
 if(clock.minutes>=390&&isEditionReady(current,now))await enqueueDelivery?.(current,now);
 const delivery=await drainDelivery?.(now);
 return {state:current?'published':!enabled?'disabled':row?.state==='failed'?'unavailable':clock.minutes>=390?'unavailable':row?'preparing':'scheduled',date:clock.date,delivery};
}
export function dailyEditionRoute(request,env,now=Date.now()){
 const url=new URL(request.url);if(!['/api/desk-daily/latest','/api/desk-daily/archive'].includes(url.pathname))return;
 return (async()=>{
  if(request.method!=='GET')return json({error:'Method not allowed'},405);
  if(!env.DB)return json({error:'The daily edition is being connected.'},503);
  if(url.pathname.endsWith('/archive')){const rows=(await q(env.DB,"SELECT id,date,captured_at,published_at,json_extract(snapshot,'$.options.operatorQA') AS operator_qa FROM desk_daily_editions WHERE state='published' ORDER BY date DESC LIMIT 90").all()).results||[];return json({dates:rows.map(r=>({id:r.id,date:r.date,kind:r.operator_qa===1?'verification':'daily',capturedAt:r.captured_at,publishedAt:r.published_at,bankroll:250,scopeLabel:'All open sports contracts'}))});}
  const today=dailyClock(now).date,selectedDate=url.searchParams.get('date')||today;if(!datePattern.test(selectedDate)||selectedDate>today)return json({error:'Invalid edition date'},400);
  const row=await q(env.DB,'SELECT * FROM desk_daily_editions WHERE date=?',selectedDate).first(),latest=await q(env.DB,"SELECT * FROM desk_daily_editions WHERE state='published' ORDER BY date DESC LIMIT 1").first();
  return json({today,selectedDate,timezone:DAILY_ZONE,scheduledAt:'06:00',deliveryAt:'06:30',bankroll:250,state:row?.state==='published'?'published':row?.state==='failed'||selectedDate<today||!row&&dailyClock(now).minutes>=390?'unavailable':env.DESK_SCENARIO_DAILY_ENABLED==='1'?'preparing':'disabled',edition:edition(row),latestPublished:edition(latest)});
 })().catch(()=>json({error:'The daily edition is temporarily unavailable.'},503));
}
