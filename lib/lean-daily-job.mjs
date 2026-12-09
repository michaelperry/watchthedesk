import {randomUUID} from 'node:crypto';
import {runLeanDaily} from './lean-daily-run.mjs';
import {saveLeanEdition,readCurrentLeanEdition} from './lean-daily-edition.mjs';
import {budgetDay} from './lean-daily-budget.mjs';

const pacificClock=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
export const leanScheduledWindow=now=>{
 if(!Number.isSafeInteger(now))return false;
 const p=Object.fromEntries(pacificClock.formatToParts(now).map(x=>[x.type,x.value]));
 const minute=Number(p.hour)*60+Number(p.minute);
 return minute>=360&&minute<365;
};

// Not an HTTP route. Only the authenticated background coordinator may call
// this. The readiness callback must independently attest production storage,
// all billable entry points and exact account rates; never use browser input.
export async function runLeanEditionJob({db,enabled,authorizeInvocation,checkDeploymentReadiness,
 capture,prepare,dispatch,clock=Date.now,mode='scheduled',allowPrecapturedMs=0,maxReservationCents=1000}){
 const unavailable=code=>({state:'unavailable',code});
 const start=clock();
 if(enabled!==true||!db)return unavailable('disabled');
 if(!['scheduled','one-off'].includes(mode)||!Number.isSafeInteger(start)||!Number.isInteger(allowPrecapturedMs)||allowPrecapturedMs<0||allowPrecapturedMs>12000)return unavailable('invalid_invocation');
 try{
  if(typeof authorizeInvocation!=='function'||await authorizeInvocation(mode,start)!==true)return unavailable('unauthorized');
  if(mode==='scheduled'&&!leanScheduledWindow(start))return unavailable('outside_schedule');
  const published=await readCurrentLeanEdition(db,start);
  if(published)return {state:'already_published',editionId:published.id};
  if(typeof checkDeploymentReadiness!=='function'||await checkDeploymentReadiness(start)!==true)return unavailable('production_not_ready');
  const day=budgetDay(start),alreadyReserved=await db.prepare("SELECT id FROM desk_model_budget_reservations WHERE day=? AND kind='lean-daily'").bind(day).first();
  if(alreadyReserved)return unavailable('already_attempted'); // optimization only; runLeanDaily atomically admits
  const controller=new AbortController();
  let timer;
  let captured;
  try{
   captured=await Promise.race([Promise.resolve().then(()=>capture({days:3,signal:controller.signal})),
    new Promise(resolve=>{timer=setTimeout(()=>{controller.abort();resolve(null)},18000);})]);
  }finally{clearTimeout(timer);controller.abort();}
  const now=clock();
  if(!captured||!Number.isSafeInteger(now)||now<start||budgetDay(now)!==day||now-start>18000||
   !Number.isFinite(Date.parse(captured.createdAt))||Date.parse(captured.createdAt)<start-allowPrecapturedMs||Date.parse(captured.createdAt)>now)return unavailable('capture_unavailable');
  const requestId='lean-'+randomUUID();
  const run=await runLeanDaily({captured,now,clock,db,requestId,prepare,dispatch,maxReservationCents});
  if(run.status!=='complete')return unavailable(run.code);
  const edition=await saveLeanEdition(db,run,{id:requestId,now:clock()});
  if(!edition)return unavailable('not_saved');
  const confirmed=await readCurrentLeanEdition(db,clock());
  return confirmed?.id===edition.id?{state:'published',editionId:edition.id,anchors:confirmed.anchors.length,reservedCents:run.reservedCents}:unavailable('readback_mismatch');
 }catch{return unavailable('job_failed');}
}
