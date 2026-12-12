import {runnerAuthorized} from '../../worker/scenario-notifications.mjs';
import {picksWindow,runPicksWave} from './coordinator.mjs';
import {releasePicksInbox} from './release.mjs';
import {liveReadiness} from '../nightly/readiness.mjs';
import {picksTransport} from './providers.mjs';
const ROOT='/api/desk-picks/runner/';
const ACTIONS=new Map([[ROOT+'stage-tomorrow','tomorrow'],[ROOT+'recover-today','today']]);
const respond=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export function recurringPicksRoute(req,env,{clock=Date.now,authorizeReadiness,loadInputs,loadProviderKeys,publish,readPublished,get=fetch,checkPublic=liveReadiness}={}){
 const url=new URL(req.url),mode=ACTIONS.get(url.pathname);
 if(!mode)return;
 return (async()=>{
  if(req.method!=='POST')return respond({state:'method_not_allowed'},405);
  if(!await runnerAuthorized(req,{DESK_SCENARIO_RUNNER_SECRET:env.DESK_PICKS_RUNNER_SECRET}))return respond({state:'not_authorized'},403);
  if(env.DESK_PICKS_RECURRING_ENABLED!=='1')return respond({state:'disabled'});
  if(req.body||url.search)return respond({state:'body_not_allowed'},400);
  const gate=picksWindow(clock(),mode);
  if(!gate.wave)return respond({state:'outside_schedule'});
  if(![authorizeReadiness,loadInputs,loadProviderKeys,publish,readPublished].every(f=>typeof f==='function'))return respond({state:'production_not_attested'},503);
  let inputs,sender;
  try{
   const run=await runPicksWave({db:env.DB,enabled:true,clock,mode,authorizeReadiness,
    loadInputs:async c=>(inputs=await loadInputs(c)),
    send:async request=>{sender??=picksTransport({keys:await loadProviderKeys(),get});return sender(request);}});
   if(!inputs||!['staged_not_public','no_missing_eligible'].includes(run.state))return respond({run});
   // Fresh confirmed board and schedule read after collection, before writing.
   const fresh=await loadInputs({target:gate.target,wave:gate.wave,signal:AbortSignal.timeout(15000)});
   if(!Array.isArray(fresh?.publishedKeys)||!Array.isArray(fresh?.canonical))return respond({run,release:{state:'public_baseline_unavailable'}});
   const release=await releasePicksInbox({db:env.DB,target:gate.target,canonical:fresh.canonical,publicKeys:fresh.publishedKeys,publish,readPublished,clock});
   const observed=await checkPublic({now:clock(),get,postRollover:true});
   const coverage=observed.status?.find(s=>s.day===gate.target);
   return respond({run,release,coverage});
  }catch{return respond({state:'temporarily_unavailable'},503);}
 })();
}

