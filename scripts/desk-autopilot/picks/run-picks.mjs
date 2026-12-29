// A successful durable claim is the only path to a POST.
// The writer additionally owns cross-process slot locks and the shared day cap.
import {createHash} from 'node:crypto';
import {PROVIDERS,KEYS,MODELS,planBatches,quoteBatch,collectBatch} from './collect.mjs';

const CAP=1500; // Daily forecast cents, separate from Astra.
const WIDTH=3;
const time=now=>typeof now==='function'?now():now;
const who=p=>p==='dot'?'openai':p;
const pair=(p,id)=>JSON.stringify([who(p),id]);
const order=(x,y)=>Date.parse(x.startsAt)-Date.parse(y.startsAt)||x.fixtureId.localeCompare(y.fixtureId);
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export function claimKey(day,provider,ids) {
  return 'picks:'+day+':'+provider+':'+digest([day,provider,[...ids].sort()]);
}
function filed(board) {
  const result=new Set();
  const add=(id,anchor)=>{
    if (typeof id!=='string' || !id || typeof anchor!=='string' || !anchor) throw Error('invalid_board_row');
    if (PROVIDERS.includes(who(anchor))) result.add(pair(anchor,id));
  };
  for (const row of board.picks) add(row.fixtureId??row.id,row.anchor??row.provider);
  for (const g of board.games) {
    const id=g.fixtureId??g.id;
    if (g.picks==null) continue;
    if (Array.isArray(g.picks)) {
      for (const row of g.picks) {
        if (row.forecast===null && !row.winner && !row.scoreForecast) continue; // market-only row
        add(id,row.anchor??row.provider);
      }
    } else if (typeof g.picks==='object') {
      for (const [anchor,row] of Object.entries(g.picks)) if (row) add(id,anchor);
    } else throw Error('invalid_game_picks');
  }
  return result;
}
function availability(board) {
  if (!Object.hasOwn(board,'available')) return ()=>true;
  const v=board.available;
  // A malformed or empty explicit allowlist grants zero slots.
  if (!v || typeof v!=='object') return ()=>false;
  const explicit=new Set();
  if (Array.isArray(v)) {
    for (const item of v) {
      if (typeof item==='string') {
        const fields=item.split(/[:|]/);
        if (fields.length===2) {
          const [a,b]=fields;
          if (PROVIDERS.includes(who(a))) explicit.add(pair(a,b));
          else if (PROVIDERS.includes(who(b))) explicit.add(pair(b,a));
        }
      } else if (item && typeof item==='object') {
        const anchor=item.anchor??item.provider, id=item.fixtureId??item.id;
        if (typeof id==='string' && PROVIDERS.includes(who(anchor))) explicit.add(pair(anchor,id));
      }
    }
  } else {
    for (const [k,list] of Object.entries(v)) {
      if (!Array.isArray(list)) continue;
      if (PROVIDERS.includes(who(k))) {
        for (const id of list) if (typeof id==='string') explicit.add(pair(k,id));
      } else for (const p of list) if (PROVIDERS.includes(who(p))) explicit.add(pair(p,k));
    }
  }
  return (p,id)=>explicit.has(pair(p,id));
}
function rateFor(pricing,p,at) {
  const r=pricing?.[p]??(p==='openai'?pricing?.dot:undefined);
  if (!r || r.model!==MODELS[p] || r.includesWorstCase===false) return null;
  if (r.verifiedAt && r.validUntil) return {...r};
  // Existing Desk paper cards assert a verified upper bound through an epoch
  // deadline. Record when this runner checked that assertion, never extend it.
  if (r.includesWorstCase===true && Number.isSafeInteger(r.verifiedUntil) && r.verifiedUntil>at &&
      Number.isFinite(new Date(r.verifiedUntil).getTime())) {
    return {...r,verifiedAt:new Date(at).toISOString(),validUntil:new Date(r.verifiedUntil).toISOString(),
      overheadTokens:Math.max(4096,r.overheadTokens??0)};
  }
  return null;
}
function jobsFor(rows,day,pricing,at) {
  const missing=Object.fromEntries(PROVIDERS.map(p=>[p,rows.filter(r=>r.allowed.includes(p)).map(r=>r.f.fixtureId)]));
  const batches=planBatches({datePT:day,fixtures:rows.map(r=>r.f),missing,now:at});
  return batches.map(batch=>{
    const quote=quoteBatch({...batch,pricing:pricing[batch.provider],now:at});
    const slots=batch.fixtures.map(f=>f.fixtureId).sort();
    const first=batch.fixtures[0],p=batch.provider;
    const suffix=first.single.includes(p)?(p==='grok'?':score:single:json':':score:single'):first.scoreOnly.includes(p)?':score':'';
    return {batch,quote,slots,key:claimKey(day,p,slots)+suffix,maxCents:Math.ceil(quote.maxCostMicros/10000)};
  });
}
// Incompatible formats split a request even when there is room for more
// fixtures. Pack like requests together, but keep start time as the funding
// tie-breaker and dispatch the selected batches in chronological order.
const batchOrder=(a,b)=>a.f.scoreOnly.join().localeCompare(b.f.scoreOnly.join())||
  a.f.single.join().localeCompare(b.f.single.join())||order(a.f,b.f);
const firstStart=(a,b)=>order(a.batch.fixtures[0],b.batch.fixtures[0]);
// Optimize whole-game coverage before allocating any residual budget to games
// where another agent is unavailable. Each option prices every missing provider
// for a prefix of at most four fixtures. Earlier starts break coverage ties.
function allocateGroups(rows,day,rates,at,cap,firstOnly=false) {
  const load=Object.fromEntries(PROVIDERS.map(p=>[p,0]));
  const full=rows.filter(r=>firstOnly||r.allowed.length===r.missing.length)
    .sort((a,b)=>a.missing.length-b.missing.length||batchOrder(a,b));
  const partial=rows.filter(r=>!firstOnly&&r.allowed.length!==r.missing.length)
    .sort(batchOrder);
  const selected=[];
  let left=cap;
  for (const pool of [full,partial]) {
    if (!pool.length || left===0) continue;
    const priority=new Map([...pool].sort((a,b)=>order(a.f,b.f)).map((r,i)=>[r.f.fixtureId,pool.length-i]));
    const dp=Array(left+1); dp[0]={count:0,priority:0,previous:null,jobs:[]};
    for (let i=0;i<pool.length;i+=4) {
      const options=[];
      for (let n=1;n<=Math.min(4,pool.length-i);n++) {
        const part=pool.slice(i,i+n);
        const jobs=firstOnly?firstJobs(part,day,rates,at,load):jobsFor(part,day,rates,at);
        const cents=jobs.reduce((v,j)=>v+j.maxCents,0);
        // Count just the full group, not every overlapping prefix.
        if(firstOnly && n===Math.min(4,pool.length-i))for(const j of jobs)load[j.batch.provider]++;
        if (cents<=left && jobs.length) options.push({jobs,cents,count:n,priority:part.reduce((v,r)=>v+priority.get(r.f.fixtureId),0)});
      }
      // Descending traversal prevents combining two overlapping prefixes.
      for (let cost=left;cost>=1;cost--) {
        for (const opt of options) {
          const prev=dp[cost-opt.cents];
          if (!prev) continue;
          const count=prev.count+opt.count, weight=prev.priority+opt.priority;
          if (!dp[cost] || count>dp[cost].count || (count===dp[cost].count && weight>dp[cost].priority))
            dp[cost]={count,priority:weight,previous:prev,jobs:opt.jobs};
        }
      }
    }
    let best=0;
    for (let i=1;i<=left;i++) if (dp[i] && (dp[i].count>dp[best].count ||
      (dp[i].count===dp[best].count && dp[i].priority>dp[best].priority))) best=i;
    const groups=[];
    for (let p=dp[best];p?.previous;p=p.previous) groups.unshift(p.jobs);
    selected.push(...groups.flat().sort(firstStart)); left-=best;
  }
  return selected;
}
// The cheapest single-game quote can still be a slow, expensive way to
// cover a full slate (e.g. two Grok requests versus one four-game request).
// Spread these first opportunities across authorized providers only when
// the same games fit in fewer requests at no greater total reservation.
function firstJobs(group,day,rates,at,load) {
  const singles=group.map(r=>{
    const agent=r.allowed.reduce((a,b)=>r.costs[b]<r.costs[a]?b:a);
    return {...r,allowed:[agent]};
  });
  const baseline=jobsFor(singles,day,rates,at);
  if (baseline.length<2) return baseline;
  const bound=baseline.reduce((n,j)=>n+j.maxCents,0);
  const alternatives=jobsFor(group,day,rates,at).filter(j=>
    j.slots.length===group.length && j.maxCents<=bound);
  alternatives.sort((a,b)=>load[a.batch.provider]-load[b.batch.provider]||a.maxCents-b.maxCents);
  return alternatives.length?[alternatives[0]]:baseline;
}
// Preserve normal batches when every empty game is already in the plan.
// On tight days, reserve a first opportunity for each uncovered game before
// filling more anchors. Actual group prices, not per-game estimates, set cost.
function allocate(rows,day,rates,at,cap) {
  const standard=allocateGroups(rows,day,rates,at,cap);
  const targeted=new Set(standard.flatMap(j=>j.slots));
  const blank=rows.filter(r=>r.missing.length===PROVIDERS.length);
  if (!cap) return [];
  if (!standard.length && !blank.length) {
    // All games have a forecast, but no game's remaining providers fit
    // together. Quote authorized batches separately. For equal coverage,
    // fund the larger reservation while it still fits. Only the next
    // signed read can make unused headroom available to other providers.
    const separate=PROVIDERS.flatMap(p=>{
      const pool=rows.filter(r=>r.allowed.includes(p)).map(r=>({...r,allowed:[p],missing:[p]}));
      return allocateGroups(pool,day,rates,at,cap);
    });
    separate.sort((a,b)=>b.slots.length-a.slots.length || b.maxCents-a.maxCents ||
      order(a.batch.fixtures[0],b.batch.fixtures[0]));
    let left=cap;
    return separate.filter(job=>{
      if (job.maxCents>left) return false;
      left-=job.maxCents;
      return true;
    });
  }
  if (blank.every(r=>targeted.has(r.f.fixtureId))) return standard;
  const base=allocateGroups(blank,day,rates,at,cap,true);
  const chosen=new Map(base.flatMap(j=>j.slots.map(id=>[id,j.batch.provider])));
  const rest=rows.map(r=>{
    const agent=chosen.get(r.f.fixtureId);
    return {...r,allowed:r.allowed.filter(p=>p!==agent),missing:r.missing.filter(p=>p!==agent)};
  }).filter(r=>r.allowed.length);
  let left=cap-base.reduce((sum,j)=>sum+j.maxCents,0);
  const extras=allocateGroups(rest,day,rates,at,left);
  const selected=new Set(extras.flatMap(j=>j.slots.map(id=>pair(j.batch.provider,id))));
  left-=extras.reduce((sum,j)=>sum+j.maxCents,0);
  // A full five-anchor group may no longer fit. Use any smaller, independently
  // priced batches still affordable, without reserving a pair twice.
  const unused=rest.map(r=>({...r,allowed:r.allowed.filter(p=>!selected.has(pair(p,r.f.fixtureId)))}))
    .filter(r=>r.allowed.length);
  if (left && unused.length) {
    const jobs=jobsFor(unused,day,rates,at).sort((a,b)=>a.maxCents*b.slots.length-b.maxCents*a.slots.length ||
      order(a.batch.fixtures[0],b.batch.fixtures[0]));
    for (const job of jobs) if (job.maxCents<=left) {extras.push(job);left-=job.maxCents;}
  }
  return [...base,...extras];
}
const safeCode=(code,fallback)=>typeof code==='string'&&/^[a-z0-9_]{1,60}$/.test(code)?code:fallback;
export async function runPicks({day,fixtures,board,pricing,write,refreshBoard,now=Date.now,env=process.env,fetchImpl=fetch,claimDeadline=Infinity}) {
  const at=time(now);
  if (typeof write!=='function' || !Array.isArray(fixtures) || fixtures.length>500 || !Number.isSafeInteger(at) ||
      !Array.isArray(board?.picks) || !Array.isArray(board?.games) || !/^\d{4}-\d\d-\d\d$/.test(day) ||
      (board.day!=null && board.day!==day)) throw Error('invalid_run_inputs');
  const budget=Object.hasOwn(board,'remainingPickCents')?board.remainingPickCents:CAP;
  if (!Number.isSafeInteger(budget)||budget<0) throw Error('invalid_remaining_budget');
  const limit=Math.min(CAP,budget);
  const prior=filed(board), available=availability(board), ids=new Set(), rows=[], rates={};
  const byProvider=Object.fromEntries(PROVIDERS.map(p=>[p,{alreadyFiled:0,claimed:0,accepted:0,rejected:0,blocked:0,reservedCents:0}]));
  const summary={day,status:'empty',ok:false,complete:false,expected:fixtures.length*PROVIDERS.length,alreadyFiled:0,
    accepted:0,rejected:0,remaining:0,claimed:0,reservedCents:0,budgetCents:limit,byProvider,jobs:[],issues:[],rejectionCounts:{}};
  const configs={};
  for (const p of PROVIDERS) {
    rates[p]=rateFor(pricing,p,at);
    const key=env?.[KEYS[p]];
    if (typeof key!=='string' || !key.trim() || /\s/.test(key)) configs[p]='missing_environment_key';
    else if (!rates[p]) configs[p]='unverified_pricing';
  }
  for (const f of fixtures) {
    const id=f?.fixtureId??f?.id;
    if (typeof id!=='string' || ids.has(id)) throw Error('invalid_or_duplicate_fixture');
    ids.add(id);
    let fixture;
    try {
      const scoreOnly=PROVIDERS.filter(p=>Array.isArray(board.scoreOnly?.[p])&&board.scoreOnly[p].includes(id));
      const single=PROVIDERS.filter(p=>Array.isArray(board.single?.[p])&&board.single[p].includes(id));
      const first=planBatches({datePT:day,fixtures:[{...f,scoreOnly,single,busySlate:fixtures.length>4}],now:at})[0];
      if (first && (f.state==null || f.state==='scheduled')) fixture=first.fixtures[0];
    } catch {}
    const missing=[],allowed=[],costs={};
    for (const p of PROVIDERS) {
      if (prior.has(pair(p,id))) {summary.alreadyFiled++;byProvider[p].alreadyFiled++;continue;}
      missing.push(p);
      if (!fixture || !available(p,id)) {byProvider[p].blocked++;continue;}
      if (!configs[p]) {
        try {costs[p]=quoteBatch({datePT:day,provider:p,fixtures:[fixture],pricing:rates[p],now:at}).maxCostMicros;}
        catch {configs[p]='unverified_pricing';}
      }
      if (configs[p]) {byProvider[p].blocked++;continue;}
      allowed.push(p);
    }
    if (!fixture && missing.length) summary.issues.push({fixtureId:id,code:'ineligible_or_invalid_fixture'});
    if (allowed.length) rows.push({f:fixture,allowed,missing,costs});
  }
  for (const [provider,code] of Object.entries(configs))
    if (byProvider[provider].blocked) summary.issues.push({provider,code});
  let stop=false;
  const disabled=new Set();
  async function execute(job) {
    const {batch,slots,key,quote,maxCents}=job, provider=batch.provider, stats=byProvider[provider];
    const ref={day,key,kind:'picks',provider};
    const report={provider,key,slots,maxCents,status:'unclaimed'};
    summary.jobs.push(report);
    if (disabled.has(provider)) {report.status='provider_stopped';return;}
    try { quoteBatch({...batch,pricing:rates[provider],now}); }
    catch(e) {report.status='expired';report.code=safeCode(e?.code,'ineligible_batch');return;}
    let ack;
    try {ack=await write('claim',{...ref,slots,maxCents,requestSha256:quote.requestSha256});}
    catch {report.status='claim_unknown'; stop=true;return;}
    if (ack?.ok!==true || ack?.claimed!==true) {
      report.status='not_claimed';report.code=safeCode(ack?.code,'claim_denied');
      if (!['duplicate','locked','already_filed','ineligible','expired'].includes(report.code)) stop=true;
      return;
    }
    summary.claimed++;stats.claimed++;summary.reservedCents+=maxCents;stats.reservedCents+=maxCents;
    const claimedAt=time(now);
    let rawBase64,result;
    try {
      result=await collectBatch({...batch,pricing:rates[provider],apiKey:env[KEYS[provider]]??'',
        now,fetchImpl,maxCostMicros:quote.maxCostMicros,requestSha256:quote.requestSha256,
        saveRawReceipt:async bytes=>{rawBase64=bytes.toString('base64');}});
    } catch(e) {
      report.status='failed';report.code=safeCode(e?.code,'provider_failure');
      disabled.add(provider);
      try {
        // A reply with unverified billing is a terminal failure, never a
        // finish. Keep the original reservation and seal the evidence so
        // the writer can distinguish it from an ambiguous network failure.
        const usageFailure=provider==='neon'&&report.code==='unverified_usage'&&e.receipt&&rawBase64;
        const failure=usageFailure?{receipt:e.receipt,rawBase64,usageProblem:safeCode(e.usageProblem,'invalid_counts')}:{};
        const failed=await write('fail',{...ref,code:report.code,...failure});
        if (failed?.ok!==true) {report.status='fail_unknown';stop=true;}
        else if(usageFailure&&failed.quarantined===true)report.usageProblem=failure.usageProblem;
        if(failed?.ok===true&&!key.includes(':score:single')&&
            (provider==='grok'&&report.code==='provider_timeout'||report.usageProblem&&failed.reviewable===true)){
          // A hint for the scheduler only. The writer checks its own clock,
          // the expired receipt window and a fresh observation before spending.
          const after=claimedAt+15*60_000+5000;
          if(batch.fixtures.some(f=>Date.parse(f.startsAt)>after+120_000))report.recheckAt=after;
        }
      } catch {report.status='fail_unknown';stop=true;}
      return;
    }
    // A missing acknowledgment may follow a committed transaction. Never send
    // a second model request or overwrite an ambiguous completion with "fail".
    let done;
    try {
      done=await write('finish',{...ref,accepted:result.accepted,rejected:result.rejected,receipt:result.receipt,rawBase64});
    } catch {report.status='finish_unknown';stop=true;return;}
    if (done?.ok!==true) {
      report.status='finish_unconfirmed';report.code=safeCode(done?.code,'finish_denied'); stop=true;return;
    }
    for(const pick of result.accepted)empty.delete(pick.fixtureId);
    report.accepted=result.accepted.length; report.rejected=result.rejected.length;
    report.status=result.complete?'complete':'partial';
    if (result.unexpectedRows) report.unexpectedRows=result.unexpectedRows;
    for (const row of result.rejected) {
      const reason=safeCode(row.reason,'other');
      summary.rejectionCounts[reason]=(summary.rejectionCounts[reason]??0)+1;
    }
    summary.accepted+=report.accepted;stats.accepted+=report.accepted;
    summary.rejected+=report.rejected;stats.rejected+=report.rejected;
  }
  // Once a round settles, only the signed writer can release unused money.
  // Never reconsider an attempted pair, even if a partial answer reopens it.
  const empty=new Set([...ids].filter(id=>!PROVIDERS.some(p=>prior.has(pair(p,id)))));
  const targeted=new Set();
  summary.initiallyEmpty=empty.size;
  let pending=rows, balance=limit, current=board;
  summary.rounds=0;
  for (;;) {
    const queue=allocate(pending,day,rates,time(now),balance);
    if (queue.reduce((n,j)=>n+j.maxCents,0)>balance) throw Error('planner_budget_overrun');
    const planned=new Set();
    for (const job of queue) {
      if (Array.isArray(current.repair) && current.repair.includes(job.key)) job.key+=':repair';
      for (const id of job.slots) {
        planned.add(pair(job.batch.provider,id));
        if (empty.has(id)) targeted.add(id);
      }
    }
    pending=pending.map(r=>({...r,allowed:r.allowed.filter(p=>!planned.has(pair(p,r.f.fixtureId)))}))
      .filter(r=>r.allowed.length);
    if (!queue.length) break;
    summary.rounds++;
    const before=summary.claimed;
    // Keep other providers moving while a slow response is in flight. Only
    // one outstanding claim per provider, with the same global width limit.
    const busy=new Set();
    async function drain() {
      while (queue.length && !stop) {
        const index=queue.findIndex(j=>!busy.has(j.batch.provider));
        if (index<0) return;
        if (time(now)>=claimDeadline) {
          stop=true; summary.issues.push({code:'run_deadline'}); return;
        }
        const [job]=queue.splice(index,1);
        busy.add(job.batch.provider);
        try {await execute(job);} finally {busy.delete(job.batch.provider);}
      }
    }
    await Promise.all(Array.from({length:WIDTH},drain));
    if (stop) {summary.issues.push({code:'dispatch_stopped',unclaimedBatches:queue.length});break;}
    if (!pending.length || !refreshBoard || summary.rounds>=3 || summary.claimed===before) break;
    current=await refreshBoard();
    if (current?.day!==day || !Number.isSafeInteger(current.remainingPickCents) ||
        current.remainingPickCents<0 || !current.available || !Array.isArray(current.picks))
      throw Error('invalid_refreshed_board');
    balance=Math.min(balance,current.remainingPickCents);
    const permitted=availability(current), existing=filed({...current,games:board.games});
    pending=pending.map(r=>({...r,missing:r.missing.filter(p=>!existing.has(pair(p,r.f.fixtureId))),
      allowed:r.allowed.filter(p=>!disabled.has(p) &&
      permitted(p,r.f.fixtureId) && !existing.has(pair(p,r.f.fixtureId)))})).filter(r=>r.allowed.length);
    if (!balance || !pending.length) break;
  }
  if (pending.length) summary.issues.push({code:'budget',unplanned:pending.reduce((n,r)=>n+r.allowed.length,0)});
  summary.plannedFirstPicks=targeted.size;
  summary.gamesWithPicks=fixtures.length-empty.size;
  summary.gamesWithoutPicks=empty.size;
  summary.remaining=summary.expected-summary.alreadyFiled-summary.accepted;
  summary.complete=summary.expected>0 && summary.remaining===0 && summary.jobs.every(j=>j.status==='complete');
  summary.ok=summary.complete;
  summary.status=!summary.expected?'empty':summary.complete?'complete':summary.accepted+summary.alreadyFiled?'partial':'blocked';
  return summary;
}
