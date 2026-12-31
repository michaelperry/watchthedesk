// Run only on the trusted branch. Public data can stop a pass or prompt
// another signed reconciliation. It never authorizes a model request.
import {appendFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {runDriver,runSummary} from '../../scripts/desk-autopilot/driver.mjs';
import {VALID_UNTIL} from '../../scripts/desk-autopilot/picks/prices.mjs';
import {dayAt,inspectTraders,liveReadiness,tradersDue} from './readiness.mjs';

const minute=60_000;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const recoverableCodes=new Set(['budget','run_deadline','dispatch_stopped','provider_timeout','usage_exceeds_reservation']);
const recoverableRows=new Set(['pass','invalid_response','invalid_score','invalid_shape','invalid_explanation',
  'invalid_evidence','winner_mismatch','incomplete_response','omitted','duplicate']);

// The driver reports "incomplete" when its job deadline interrupted a
// wave. A later successful wave can clear that, never an error elsewhere.
function nextPass(result,report,now,pendingTimeout,lastChance) {
  if(!report.scheduledCheck.healthyFeed||!report.scheduledCheck.verifiedSchedule||
     report.status.some(d=>d.staleEligible)||result.day!==dayAt(now))return;
  if(result.stages.some(s=>s.stage==='picks'&&s.status==='error'))return;
  const short=result.stages.filter(s=>s.stage==='picks'&&s.status==='incomplete');
  // Only an acknowledged, sealed usage failure is isolated. Unknown
  // writes, missing receipts and unconfirmed holds still stop the run.
  if(short.some(s=>s.codes.some(c=>!recoverableCodes.has(c)&&
      !(c==='unverified_usage'&&s.quarantinedUsage?.length&&s.quarantinedUsage.every(h=>h.provider==='neon')))||
     (s.codes.includes('dispatch_stopped')&&!s.codes.includes('run_deadline'))))return;
  const due=short.filter(s=>s.remaining>0&&s.remainingPickCents>0&&
    report.status.some(d=>d.day===s.day&&d.gate==='picks_incomplete'&&d.dueMissing>0));
  if(!due.length)return;
  // A refresh can cover both Pacific boards. For evening preparation,
  // wait only for an explicitly authorized review, never for midnight.
  const later=Math.max(pendingTimeout??0,...due.map(s=>(s.day===result.day||s.prepReview===true)&&Number.isSafeInteger(s.recheckAt)?s.recheckAt:0))||undefined;
  const work=due.some(s=>s.notAttempted>0||s.codes.includes('run_deadline')||
    s.codes.includes('usage_exceeds_reservation')||s.codes.includes('budget')&&s.confirmed>0||
    Object.entries(s.rejectionCounts).some(([why,count])=>count>0&&recoverableRows.has(why)));
  if(!work&&!later)return;
  // Process untouched games first. Leave a slow request's reservation alone
  // while the other games continue. A second timeout in single mode is final.
  const canWait=later&&report.status.every(d=>!d.dueMissing||Date.parse(d.earliestIncompleteStart)>later+120000);
  const at=work&&!(lastChance&&canWait)?now+1500:Math.max(now+1500,later);
  if(dayAt(at)!==result.day)return;
  return {at,pending:later>at?later:undefined};
}

async function readPublished(verify,now,wait,result) {
  for(let attempt=0;attempt<2;attempt++){
    try{
      const report=await verify({now:now(),postRollover:true});
      if(report.status[0].day!==result.day)throw Error('day_changed');
      // A successful private write may precede its public projection.
      // Never buy a second forecast just because the reader is behind.
      if(attempt||report.ready||report.scheduledCheck.healthyFeed&&report.scheduledCheck.verifiedSchedule&&
        result.stages.some(s=>s.stage==='picks'&&s.status==='incomplete'))return report;
    }catch{if(attempt)return null;}
    await wait(3000);
  }
}

export async function runDaily({env=process.env,now=Date.now,wait=sleep,drive=runDriver,
  verify=liveReadiness,log=row=>console.log(JSON.stringify(row))}={}) {
  const mode=env.DESK_MODE||'check';
  if(!['all','picks'].includes(mode))return drive({env,now,log});
  const start=now(),day=dayAt(start),claimDeadline=start+46*minute;
  const stages=[];
  let pendingTimeout,blocked=false;
  for(let pass=1;pass<=3;pass++){
    const result=await drive({env:pass===1?env:{...env,DESK_MODE:'picks'},now,log,claimDeadline});
    stages.push(...result.stages);
    if(result.day!==day)break;
    if(result.stages.some(s=>['error','held','preflight_blocked','not_claimed','blocked'].includes(s.status)))blocked=true;
    const report=await readPublished(verify,now,wait,result);
    if(!report){
      const error={stage:'coverage',day,status:'error',code:'public_readback_failed'};
      stages.push(error);log(error);break;
    }
    for(const d of report.status){
      const row={stage:'coverage',day:d.day,status:d.gate,eligible:d.eligible,expected:d.duePicks,
        published:d.postedValidatedPicks,missing:d.dueMissing,full:d.fullCoverageFixtures,
        earliestIncompleteStart:d.earliestIncompleteStart,byAnchor:d.completeByAnchor,
        publicationAgeSeconds:d.publicationAgeSeconds,byLeague:d.byLeague,
        unverified:d.unverified,locked:d.locked,stale:d.staleEligible,pass};
      stages.push(row);log(row);
    }
    const {healthyFeed,verifiedSchedule,waitingForEvidence}=report.scheduledCheck;
    if(!healthyFeed||!verifiedSchedule||waitingForEvidence||report.status.some(s=>s.staleEligible)){
      const row={stage:'coverage_check',day,status:'blocked',
       ...(!healthyFeed?{feedFailures:report.scheduledCheck.feedFailures??[]}:{}),codes:[
        ...(!healthyFeed?['feed_unavailable_or_stale']:[]),...(!verifiedSchedule?['schedule_unverified']:[]),
        ...(waitingForEvidence?['pregame_evidence_missing']:[]),
        ...(report.status.some(s=>s.staleEligible)?['stale_fixture']:[])
      ]};
      stages.push(row);log(row);
    }
    if(report.ready&&result.ok&&!blocked)return {day,mode,ok:true,stages};
    if(pass===3||dayAt(now())!==day)break;
    const follow=nextPass(result,report,now(),pendingTimeout,pass===2);
    if(!follow||follow.at>=claimDeadline-30_000)break;
    pendingTimeout=follow.pending;
    log({stage:'coverage_followup',day,pass:pass+1,at:new Date(follow.at).toISOString()});
    await wait(Math.max(0,follow.at-now()));
    if(dayAt(now())!==day||now()>=claimDeadline-30_000)break;
  }
  return {day,mode,ok:false,stages};
}

// Check the public books only after the driver and all forecast follow-ups
// finish. This result can flag the run but never start a paid retry.
export async function checkPaperTrading(result,now=Date.now(),inspect=inspectTraders){
  if(!['check','all'].includes(result.mode)||!tradersDue(now))return result;
  const report=await inspect(now).catch(()=>({ready:false,state:'competition_unavailable'}));
  const {agents={},limits={},scanning,pricing,state}=report;
  const counts=Object.values(limits.summary??{});
  const sum=field=>counts.reduce((n,s)=>n+(s[field]??0),0);
  const codes=new Set();
  if(!report.ready){
    if(state)codes.add(state);
    if(scanning===false)codes.add('market_scan_stale');
    if(pricing==='expired'||pricing==='unknown')codes.add('pricing_'+pricing);
    for(const [who,status] of Object.entries(agents))
      if(!['reviewed','no_markets','automatic_fill'].includes(status))codes.add(who+'_'+status);
    if(limits.ready===false)codes.add(limits.state);
    for(const gap of limits.gaps??[])codes.add((gap.who?gap.who+'_':'')+gap.reason);
  }
  const row={stage:'host_trading',day:dayAt(now),status:report.ready?'verified':'error',
    accounts:Object.keys(agents).length,targets:sum('targets'),listed:sum('listed'),
    waiting:limits.prices?.waiting??0,held:limits.prices?.held??0,codes:[...codes]};
  return {...result,ok:result.ok&&report.ready,stages:[...result.stages,row]};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(Date.parse(VALID_UNTIL)-Date.now()<7*86400000)
    console.log('::warning::Verify the forecast rate card before '+VALID_UNTIL+'. Stale rates block purchases.');
  runDaily().then(result=>checkPaperTrading(result)).then(result=>{
    const last=result.stages.at(-1);
    if(last?.stage==='host_trading')console.log(JSON.stringify(last));
    for(const message of coverageWarnings(result.stages))console.log('::warning::'+message);
    for(const s of result.stages)if(s.stage==='forecast_finals'&&s.overdue>0)
      console.log('::warning::'+s.overdue+' games still lack verified finals after 8 hours. See forecast_finals in the run summary. Future runs will retry.');
    if(process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_STEP_SUMMARY)
      appendFileSync(process.env.GITHUB_STEP_SUMMARY,runSummary(result));
    if(!result.ok)process.exitCode=2;
  }).catch(()=>{console.error('Desk reconciliation failed');process.exitCode=1;});
}

// Report the last read of each day only. Historical gaps do not authorize a
// replacement prediction and cannot trigger an extra pass or provider call.
export function coverageWarnings(stages){
 const latest=new Map(),warnings=[];
 for(const s of stages)if(s.stage==='coverage'&&/^\d{4}-\d\d-\d\d$/.test(s.day)&&s.byLeague)latest.set(s.day,s.byLeague);
 for(const [day,leagues] of latest)for(const league of ['NBA','NFL','NHL','NCAAF','NCAAM']){
  const row=leagues[league];
  if(!row)continue;
  const details=[];
  if(row.scheduleIncomplete)details.push('incomplete schedule');
  if(Object.hasOwn(row,'lastCompleteAgeSeconds')){
   if(row.lastCompleteAgeSeconds==null)details.push('no verified complete publication');
   else if(row.lastCompleteAgeSeconds>2700)details.push('last complete publication '+row.lastCompleteAgeSeconds+'s ago');
  }
  for(const [key,label] of [['unbound','unmatched schedule rows'],['dueWithoutPicks','due games without forecasts'],
   ['pastStartWithoutPicks','started games without forecasts'],['pastStartPartial','started games with partial forecasts']]){
   if(Number.isSafeInteger(row[key])&&row[key]>0)details.push(row[key]+' '+label);
  }
  if(details.length)warnings.push([day,league,details.join(', ')].join(' '));
 }
 return warnings;
}
