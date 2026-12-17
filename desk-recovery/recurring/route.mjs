import {runnerAuthorized} from '../../worker/scenario-notifications.mjs';
import {picksWindow,runPicksWave,matchesReservedSpend,requestSpendBound} from './coordinator.mjs';
import {releasePicksInbox} from './release.mjs';
import {liveReadiness} from '../nightly/readiness.mjs';
import {picksTransport} from './providers.mjs';
const ROOT='/api/desk-picks/runner/';
const ACTIONS=new Map([[ROOT+'stage-tomorrow','tomorrow'],[ROOT+'recover-today','today']]);
const RELEASES=new Map([[ROOT+'release-today','today'],[ROOT+'release-tomorrow','tomorrow']]);
const respond=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const hasBaseline=b=>Array.isArray(b?.publishedKeys)&&Array.isArray(b?.canonical);
function scheduleIdentity(canonical){
 if(!Array.isArray(canonical)||canonical.length===0)return null;
 const seen=new Set(),tuples=[];
 for(const f of canonical){
  if(!f||typeof f.id!=='string'||seen.has(f.id))return null;
  seen.add(f.id);
  tuples.push([f.id,f.startsAt,f.awayCode,f.homeCode,f.league,f.source]);
 }
 return JSON.stringify(tuples.sort((a,b)=>a[0].localeCompare(b[0])));
}
export function recurringPicksRoute(req,env,{clock=Date.now,authorizeReadiness,verifyBillableBound,loadInputs,loadProviderKeys,publish,readPublished,loadBaseline,get=fetch,checkPublic=liveReadiness}={}){
 const url=new URL(req.url),releaseOnly=RELEASES.has(url.pathname),mode=ACTIONS.get(url.pathname)??RELEASES.get(url.pathname);
 if(!mode)return;
 return (async()=>{
  if(req.method!=='POST')return respond({state:'method_not_allowed'},405);
  if(!await runnerAuthorized(req,{DESK_SCENARIO_RUNNER_SECRET:env.DESK_PICKS_RUNNER_SECRET}))return respond({state:'not_authorized'},403);
  if(env.DESK_PICKS_RECURRING_ENABLED!=='1'&&(!releaseOnly||env.DESK_PICKS_RELEASE_ENABLED!=='1'))return respond({state:'disabled'});
  if(req.body||url.search)return respond({state:'body_not_allowed'},400);
  const gate=picksWindow(clock(),mode);
  if(releaseOnly){
   // Recover a previous accepted receipt even if spend proof or provider keys
   // are unavailable. This lane never invokes the paid coordinator.
   if(!env.DB||![loadBaseline,publish,readPublished].every(fn=>typeof fn==='function'))return respond({state:'publication_not_configured',modelCalls:0},503);
   try{
    const fresh=await loadBaseline({target:gate.target,now:clock(),signal:AbortSignal.timeout(15000)});
    if(!hasBaseline(fresh))return respond({state:'public_baseline_unavailable',modelCalls:0},503);
    const release=await releasePicksInbox({db:env.DB,target:gate.target,canonical:fresh.canonical,publicKeys:fresh.publishedKeys,publish,readPublished,clock});
    return respond({release,modelCalls:0});
   }catch{return respond({state:'temporarily_unavailable',modelCalls:0},503);}
  }
  if(!gate.wave)return respond({state:'outside_schedule'});
  if(![authorizeReadiness,verifyBillableBound,loadInputs,loadProviderKeys,loadBaseline,publish,readPublished].every(f=>typeof f==='function'))return respond({state:'production_not_attested'},503);
  let inputs,sender,run;
  try{
   run=await runPicksWave({db:env.DB,enabled:true,clock,mode,authorizeReadiness,verifyBillableBound,
    loadInputs:async c=>(inputs=await loadInputs(c)),
    send:async request=>{sender??=picksTransport({keys:await loadProviderKeys(),get});
     try{if(!matchesReservedSpend(requestSpendBound(verifyBillableBound,request,clock()),request.spendBound))return {state:'not_dispatched'};}catch{return {state:'not_dispatched'};}
     return sender(request);}});
  }catch{return respond({state:'temporarily_unavailable'},503);}
  if(!inputs||!['staged_not_public','no_missing_eligible'].includes(run.state))return respond({run});
  // Collection has finished. Late outages must not erase its receipt or invite
  // another charged wave. Recover by the existing no-model release lane.
  let fresh;
  try{fresh=await loadBaseline({target:gate.target,now:clock(),signal:AbortSignal.timeout(15000)});}catch{}
  if(!hasBaseline(fresh))return respond({run,release:{state:'release_pending',reason:'public_baseline_unavailable'}});
  const original=scheduleIdentity(inputs.canonical);
  if(!original||original!==scheduleIdentity(fresh.canonical))return respond({run,release:{state:'release_pending',reason:'schedule_changed'}});
  let release;
  try{
   release=await releasePicksInbox({db:env.DB,target:gate.target,canonical:fresh.canonical,publicKeys:fresh.publishedKeys,publish,readPublished,clock});
  }catch{return respond({run,release:{state:'publication_unverified'}});}
  let coverage;
  try{const observed=await checkPublic({now:clock(),get,postRollover:true});coverage=observed?.status?.find(s=>s.day===gate.target);}catch{}
  return respond({run,release,coverage:coverage??{state:'coverage_unavailable'}});
 })();
}


