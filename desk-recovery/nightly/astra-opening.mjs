// The independent morning check only wakes the signed GitHub job. The Site's
// unique astra:<Pacific day> claim remains the sole authority to spend.
import {execFile} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {promisify} from 'node:util';
import {pathToFileURL} from 'node:url';
import {setTimeout as sleep} from 'node:timers/promises';
import {VALID_UNTIL} from '../../scripts/desk-autopilot/astra/analyze.mjs';
import {dayAt,inspectOpening} from './readiness.mjs';

const pt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',hourCycle:'h23'});
const repo='michaelperry/watchthedesk', workflow='desk-autopilot.yml';
const actions='repos/'+repo+'/actions', job=actions+'/workflows/'+workflow;
const link=id=>'https://github.com/'+repo+'/actions/runs/'+id;
const validId=id=>Number.isSafeInteger(id)&&id>0;
const minute=60000, expiry=Date.parse(VALID_UNTIL);
const gh=promisify(execFile);

// Pin the API version that returns the dispatch's own run ID. Never infer
// which request won from the newest run or execute data from a response.
export function github(exec=gh){
  async function api(path,...args){
    const {stdout}=await exec('gh',['api','--hostname','github.com','-H','X-GitHub-Api-Version: 2026-03-10',path,...args],
      {timeout:20000,maxBuffer:2*1024*1024});
    return JSON.parse(stdout);
  }
  return {
    async busy(){
      const items=await api(job+'/runs?branch=main&per_page=50','--jq',
        '[.workflow_runs[] | {id,head_branch,status}]');
      if(!Array.isArray(items)||!items.every(r=>validId(r.id)&&r.head_branch==='main'&&r.status))
        throw Error('unknown_queue');
      return items.find(r=>r.status!=='completed')?.id??null;
    },
    async dispatch(){
      const {workflow_run_id:id}=await api(job+'/dispatches','--method','POST','-f','ref=main','-f','inputs[mode]=astra');
      if(!validId(id))throw Error('unknown_receipt');
      return id;
    },
    async completed(id){
      const r=await api(actions+'/runs/'+id);
      if(r.id!==id||r.head_branch!=='main'||r.path!=='.github/workflows/'+workflow||r.event!=='workflow_dispatch')
        throw Error('unexpected_run');
      return r.status==='completed'?r.conclusion:null;
    }
  };
}

// This local marker only de-duplicates wake-ups. A timeout could mean the
// request succeeded, so never remove it to authorize a second dispatch.
export async function reserveWake(day,dir=new URL('../../work/astra-mornings/',import.meta.url)){
  await mkdir(dir,{recursive:true});
  try{await writeFile(new URL(day+'.attempt',dir),day+'\n',{flag:'wx'});return true;}
  catch(error){if(error.code==='EEXIST')return false;throw error;}
}

export async function checkMorning({ensure=false,now=Date.now,wait=sleep,inspect=inspectOpening,
  runner=github(),reserve=reserveWake}={}){
  const start=now(),day=dayAt(start),deadline=start+22*minute;
  const mayDispatch=t=>t<deadline&&t<expiry&&dayAt(t)===day&&Number(pt.format(t))>=6&&Number(pt.format(t))<20;
  let attempted=false,run,active,problem,observed,completed;
  const result=state=>({day,...state,...(run||active?{workflow:link(run||active)}:{}),
    ...(problem?{problem}:{}),...(start>=expiry-7*86400000?{pricingReviewBy:VALID_UNTIL}:{})});
  do{
    if(dayAt(now())!==day)return result({state:'day_changed'});
    observed=await inspect(day);
    if(run&&!completed){
      try{completed=await runner.completed(run);}
      catch{problem='run_status_unavailable';}
      if(completed&&completed!=='success')problem='workflow_not_successful';
      if(completed==='success')problem=undefined;
    }
    if(!ensure||observed.state==='cash_fallback')return result(observed);
    if(observed.state==='verified'&&(!run||completed)){
      if(!run)problem=undefined;
      return result(observed);
    }
    if(!attempted&&observed.state==='pending'){
      if(now()>=expiry)return result({state:'pricing_expired'});
      const hour=Number(pt.format(now()));
      if(hour<6||hour>=20)return result({state:'outside_window'});
      try{active=await runner.busy();problem=undefined;}
      catch{problem='queue_unavailable';}
      if(!active&&!problem){
        // A queued job may have published while we were checking GitHub.
        observed=await inspect(day);
        if(observed.state==='verified')return result(observed);
        if(observed.state==='pending'){
          if(!mayDispatch(now()))return result({state:'window_closed'});
          attempted=true;
          if(await reserve(day)){
            if(!mayDispatch(now()))return result({state:'window_closed'});
            try{run=await runner.dispatch();}
            catch{problem='dispatch_unconfirmed';}
          }else problem='already_requested';
        }
      }
    }
    // A held claim or partial publication can finish without intervention.
    // Never attempt a second opening on a book we have already seen.
    if(!['pending','read_unavailable'].includes(observed.state))attempted=true;
    await wait(15000);
  }while(now()<deadline);
  return result({...observed,problem:problem??(run&&!completed?'run_still_pending':active?'workflow_busy':'opening_not_verified')});
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  checkMorning({ensure:process.argv.length===3&&process.argv[2]==='--ensure'}).then(report=>{
    console.log(JSON.stringify(report));
    if(report.state!=='verified'||report.problem)process.exitCode=2;
  }).catch(()=>{console.error('Morning opening check unavailable');process.exitCode=3;});
}
