import {appendFileSync} from 'node:fs';
import {enrichEvidence} from './picks/evidence.mjs';
import {attachProps,settleProps} from './picks/prop-opportunity.mjs';
import {attachLines} from './picks/lines.mjs';
// Recurring Desk driver. Importing this file does not run a job.
// The default mode performs only public reads, authenticated state reads and
// schedule updates. A durable server claim is required for every model call.
import {createHmac} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {discoverSlate,LEAGUES} from './picks/fixtures.mjs';
import {reviewFinals} from './picks/review-finals.mjs';
import {runPicks} from './picks/run-picks.mjs';
import {PRICES} from './picks/prices.mjs';
import {captureMarkets} from './astra/markets.mjs';
import {marketFixture} from './astra/market-start.mjs';
import {prepareAstra,analyzeAstra} from './astra/analyze.mjs';
import {gradeEdition} from './astra/settle.mjs';
import {auditLedger,matches,receiptsApplied} from './astra/ledger.mjs';
import {hostMarketId,reconcileHosts} from './host-settlements.mjs';
import {parseSchedule} from './schedule.mjs';
export {parseSchedule};

const origin='https://watchthedesk.com';
const dateFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const hourFormat=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hourCycle:'h23',hour:'2-digit'});
const dayOf=t=>dateFormat.format(t), hourOf=t=>Number(hourFormat.format(t));
const shift=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const dayOK=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&shift(d,0)===d;
const fail=code=>{throw Object.assign(new Error(code),{code});};
const clean=(x,otherwise='stage_failed')=>typeof x==='string'&&/^[a-z][a-z0-9_]{0,59}$/.test(x)?x:otherwise;
const msg=e=>clean(e?.code);
const actions=new Set(['state','slate','claim','finish','fail','hold','settle','pending-paper','grade-paper','paper',
  'pending-finals','review-finals','pending-hosts','settle-hosts']);
const ok=x=>{if (x?.ok!==true) fail(clean(x?.code,'writer_rejected'));return x;};
const fid=f=>f?.fixtureId??f?.id;
const identity=p=>JSON.stringify([fid(p),p.anchor==='dot'?'openai':p.anchor]);
const isKey=k=>typeof k==='string'&&Buffer.byteLength(k)>=32&&!/[\r\n]/.test(k);

async function readText(res,max=5*1024*1024) {
  if (Number(res.headers?.get?.('content-length'))>max) fail('oversized_response');
  if (res.body?.[Symbol.asyncIterator]) {
    const chunks=[];let n=0;
    for await (const chunk of res.body) {
      n+=chunk.byteLength;if(n>max) fail('oversized_response');chunks.push(chunk);
    }
    return Buffer.concat(chunks,n).toString('utf8');
  }
  const text=await res.text();
  if (Buffer.byteLength(text)>max) fail('oversized_response');
  return text;
}
export function createWriter({key,get=fetch,now=Date.now,sleep=ms=>new Promise(r=>setTimeout(r,ms))}) {
  if (!isKey(key)) fail('missing_signing_key');
  return async (action,body)=>{
    if (!actions.has(action)) fail('unsupported_action');
    const raw=JSON.stringify(body), ts=String(now());
    const signature=createHmac('sha256',key).update(ts+'\n'+action+'\n'+raw).digest('hex');
    // A claim may have committed before a lost ack. Never retry a claim.
    // Only the read and the explicitly idempotent receipt commit can replay.
    const attempts=['state','finish'].includes(action)?2:1;
    for (let attempt=0;attempt<attempts;attempt++) {
      let res,result;
      try {
        res=await get(origin+'/api/desk-autopilot/'+action,{method:'POST',body:raw,cache:'no-store',
          redirect:'error',credentials:'omit',signal:AbortSignal.timeout(action==='settle-hosts'?25000:15000),
          headers:{'Content-Type':'application/json','X-Desk-Time':ts,'X-Desk-Signature':signature}});
        if ([401,403].includes(res.status)) fail('writer_auth');
        if (res.status>=500 || res.status===408) fail('unknown_ack');
        const text=await readText(res);
        try {result=JSON.parse(text);}catch {fail('unknown_ack');}
        if (typeof result?.ok!=='boolean') fail('unknown_ack');
        if (!res.ok && result.ok!==false) fail('writer_http');
        return result;
      } catch(e) {
        if (['writer_auth','writer_http','oversized_response'].includes(e?.code)) throw e;
        if (attempt+1>=attempts || (res && !res.ok && res.status<500 && res.status!==408)) fail('unknown_ack');
        await sleep(300);
      }
    }
  };
}
async function publicText(path,get) {
  const response=await get(origin+path,{method:'GET',redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(12000)});
  if (!response.ok) fail('public_read_failed');
  return readText(response);
}
function mergePrior(published,privateRows,day) {
  const m=new Map(published.filter(f=>dayOf(Date.parse(f.startsAt))===day).map(f=>[fid(f),f]));
  const seen=new Set();
  for (const f of privateRows) {
    const id=fid(f);
    if (!id || seen.has(id) || !Number.isFinite(Date.parse(f.startsAt)) || dayOf(Date.parse(f.startsAt))!==day) fail('invalid_stored_fixture');
    seen.add(id);m.set(id,f);
  }
  return [...m.values()];
}
const operations={discoverSlate,runPicks,enrichEvidence,attachLines,attachProps,settleProps,captureMarkets,prepareAstra,analyzeAstra,gradeEdition};
export async function runDriver({env=process.env,get=fetch,now=Date.now,log=value=>console.log(JSON.stringify(value)),ops={},writer,claimDeadline=Infinity,sleep=ms=>new Promise(r=>setTimeout(r,ms))}={}) {
  const mode=env.DESK_MODE||'check';
  if (!['all','picks','astra','settle','check'].includes(mode)) fail('invalid_mode');
  const started=now(),active={...operations,...ops},day=dayOf(started),tomorrow=shift(day,1),yesterday=shift(day,-1);
  const check=mode==='check', doPicks=check||mode==='all'||mode==='picks',
    doAstra=check||mode==='all'||mode==='astra', doSettle=mode==='all'||mode==='settle';
  const secret=env.DESK_AUTOPILOT_SIGNING_KEY, identityKey=secret;
  if (!isKey(identityKey)) fail('missing_fixture_key');
  const write=writer??createWriter({key:secret,get,now});
  const stages=[];
  const emit=(stage,date,status,fields={})=>{
    const event={stage,day:date,status,...fields};stages.push(event);log(event);
  };
  async function guarded(stage,date,task) {
    try{return await task();}catch(e){emit(stage,date,'error',{code:msg(e)});return null;}
  }
  async function state(date) {
    const x=ok(await write('state',{day:date}));
    if (x.day!==date || !Array.isArray(x.fixtures) || !Array.isArray(x.picks)) fail('invalid_state');
    // Owner comparison runs 52341857326 and 52345717588 used 5,951,759 microdollars
    // outside the public ledger. Round up once for both boards on this spend day only.
    if(day==='2026-12-28'&&Number.isSafeInteger(x.remainingPickCents)&&x.remainingPickCents>=0)
      return {...x,remainingPickCents:Math.max(0,x.remainingPickCents-596)};
    return x;
  }
  const [published,terminal]=await Promise.all([
    guarded('schedule',day,async()=>parseSchedule(await publicText('/desk-schedule.js',get))),
    doPicks?guarded('terminal',day,async()=>{
      const doc=JSON.parse(await publicText('/desk-terminal-picks-v1.json',get));
      if (!Array.isArray(doc?.days)) fail('invalid_terminal');
      return doc.days;
    }):null
  ]);
  // Cache identical adjacent-day schedule reads only for this invocation. Each
  // consumer gets its own Response. Market books and settlement reads stay fresh.
  const snapshots=new Map();
  const scheduleGet=async (url,init)=>{
    if (!snapshots.has(url)) snapshots.set(url,(async()=>{
      const res=await get(url,init);
      if (!res.ok) return {status:res.status,text:''};
      return {status:200,text:await readText(res,16*1024*1024)};
    })());
    const x=await snapshots.get(url);return new Response(x.text,{status:x.status,headers:{'Content-Type':'application/json'}});
  };
  async function refresh(date,persist=true) {
    const prior=persist?await state(date):{fixtures:[]};
    const existing=mergePrior(published??[],prior.fixtures,date);
    const slate=await active.discoverSlate({datePT:date,existing,now,identityKey,fetchImpl:scheduleGet});
    const unavailable=slate.reports.filter(r=>r.state==='unavailable').length;
    if (!slate.reports.length || unavailable===slate.reports.length) fail('all_sources_unavailable');
    let stored=prior;
    if (persist) {
      ok(await write('slate',{day:date,fixtures:slate.scheduled,finals:slate.finals,reports:slate.reports}));
      stored=await state(date);
      const db=new Map(stored.fixtures.map(f=>[fid(f),f]));
      for (const f of slate.fixtures) {
        const record=db.get(fid(f));
        if (!record || !f.identitySha256 || f.identitySha256!==record.identitySha256 ||
            !f.identitySignature || record.identitySignature!==f.identitySignature) fail('slate_readback_mismatch');
      }
    }
    emit(persist?'slate':'lookahead',date,slate.complete?'verified':'partial',{
      listed:slate.scheduled.length,eligible:slate.fixtures.length,finals:slate.finals.length,unavailable,
      excluded:slate.rejected.length,changes:slate.changes.length});
    return {slate,stored};
  }
  const todayTask=guarded('slate',day,()=>refresh(day));
  const nextTask=doPicks||doAstra?guarded('slate',tomorrow,()=>refresh(tomorrow)):Promise.resolve(null);
  const priorTask=doSettle||doPicks?guarded('slate',yesterday,()=>refresh(yesterday)):Promise.resolve(null);
  async function recoverFinals(){
    // Let ordinary final writes finish first. Review older filings even
    // when a current schedule feed was unavailable.
    await Promise.all([todayTask,priorTask]);
    if(dayOf(now())!==day)return;
    const stats=await reviewFinals({day,now,preview:check,write:async(action,body)=>ok(await write(action,body))});
    emit('forecast_finals',day,stats.overdue?'review':stats.waiting.length||stats.deferred?'pending':'checked',stats);
  }
  // At midnight Pacific the terminal immediately exposes a new second day.
  // Stage its signed fixtures in the last hour, even when the static catalog
  // has ended. Only today and tomorrow can enter the forecast loop below.
  const nextBoardDay=shift(day,2);
  const rolloverTask=doPicks && hourOf(started)===23
    ?guarded('slate',nextBoardDay,()=>refresh(nextBoardDay)):null;
  const inWindow=()=>dayOf(now())===day && hourOf(now())>=6 && hourOf(now())<20;
  const paidGet=(url,init)=>{
    if (dayOf(now())!==day) fail('day_changed');
    return get(url,init);
  };
  // A pass stays on record. Only a signed request from the writer can
  // qualify it for a separate, later two-sided reference.
  async function priceBoard(date,after,recheckOnly=false){
    const open=recheckOnly?[]:after.picks.filter(p=>p.strategy==='independent-v2'&&!p.paper&&(p.winnerProbability||p.propMarketId));
    const requested=recheckOnly?after.picks.filter(p=>p.paper?.recheckDue||p.paper?.listingDue):[];
    const watch=new Set(requested.map(fid)),ids=new Set([...open.map(fid),...watch]);
    const due=after.fixtures.filter(f=>ids.has(fid(f))&&f.state==='scheduled'&&f.identitySignature)
      .map(f=>marketFixture(f,now())).filter(f=>f&&Date.parse(f.startsAt)>now()+120000);
    if(!due.length)return;
    const fixtures=due.filter(f=>watch.has(fid(f)));
    const marketIds=[...new Set(open.map(p=>p.propMarketId).filter(Boolean))];
    const [games,props,matched]=await Promise.all([
      active.attachLines(due,{now,fetchImpl:get}),
      marketIds.length?active.attachProps(due,{get,clock:now,marketIds}):[],
      fixtures.length?active.captureMarkets({fixtures,get,clock:now,hours:24,winnersOnly:true,research:false}).catch(()=>null):null
    ]);
    const listings=new Map((matched?.listings??[]).map(m=>[fid(m),m]));
    const indexed=new Map(props.filter(f=>f.prop).map(f=>[fid(f),f.prop.quote]));
    const quotes=games.map(f=>({fixtureId:fid(f),identitySha256:f.identitySha256,offers:f.offers??[],
      prop:indexed.get(fid(f)),listing:listings.get(fid(f))})).filter(x=>x.offers.length||x.prop||x.listing);
    if(!quotes.length||check){emit('paper',date,requested.length?'pending':'checked',{quotes:quotes.length,pending:requested.length});return;}
    if(dayOf(now())!==day)fail('day_changed');
    const result=ok(await write('paper',{day:date,quotes,...(recheckOnly?{recheckOnly:true}:{})}));
    const stored=await state(date);
    const previouslyOpen=new Set(open.map(identity));
    const filed=stored.picks.filter(p=>previouslyOpen.has(identity(p))&&p.paper);
    if(filed.length<result.picks+result.passes)fail('paper_readback_mismatch');
    const counts={};
    if(requested.length){
      const before=new Map(requested.map(p=>[identity(p),p.paper]));
      const reviewed=stored.picks.filter(p=>before.has(identity(p))&&p.paper?.recheck);
      const changed=reviewed.filter(p=>before.get(identity(p)).pricedAt!==p.paper.pricedAt);
      const limits=reviewed.filter(p=>p.paper.entryLimit>0&&p.paper.entryLimit<1);
      if(changed.length!==result.rechecked||recheckOnly&&(result.picks||result.passes))fail('price_readback_mismatch');
      Object.assign(counts,{rechecked:changed.length,limits:limits.length,listed:limits.filter(p=>p.paper.recheck.listed).length,
        riskBlocked:reviewed.filter(p=>p.paper.recheck.status==='blocked').length,
        pending:requested.filter(p=>p.paper.recheckDue).length-changed.length});
    }
    emit('paper',date,counts.pending?'pending':'verified',{quotes:quotes.length,priced:result.picks,passes:result.passes,confirmed:filed.length,...counts});
  }
  async function gradePaper(){
    const {positions,total,truncated}=ok(await write('pending-paper',{day}));
    const paged=total!==undefined||truncated!==undefined;
    if(!Array.isArray(positions)||positions.length>400||
       paged&&(!Number.isSafeInteger(total)||total<positions.length||truncated!==(total>positions.length)))
      fail('invalid_paper_queue');
    if(truncated)emit('paper_queue',day,'partial',{total,returned:positions.length,deferred:total-positions.length});
    if(truncated&&!positions.length)fail('invalid_paper_queue');
    if(!positions.length)return;
    const key=p=>JSON.stringify([p.marketId,p.tokenId,p.side]);
    const due=new Map(),dates=new Map(),blocked=new Set(),seen=new Set();
    // A conflicting or incomplete ticket makes its whole contract unsafe
    // to grade, including the opposite side. Other markets are independent.
    for(const p of positions){
      if(!dayOK(p?.day)||p.day>day||!p.fixtureId||!p.marketId||typeof p.tokenId!=='string'||
         !/^\d{1,100}$/.test(p.tokenId)||!['yes','no','over','under'].includes(p.side)||
         !Number.isFinite(Date.parse(p.startsAt))||seen.has(key(p)))blocked.add(p?.marketId);
      else seen.add(key(p));
    }
    for(const p of positions){
      if(blocked.has(p?.marketId))continue;
      due.set(key(p),p);
      if(!dates.has(p.day))dates.set(p.day,{batch:[],waiting:new Set()});
      dates.get(p.day).waiting.add(p);
    }
    if(blocked.size)emit('paper_grades',day,'error',{code:'invalid_paper_queue',withheld:positions.length-due.size});
    if(!due.size)return;
    const skippedMarkets=new Set(),withheldMarkets=new Set();
    const results=await active.settleProps([...due.values()],{get,clock:now,rotated:paged,
      onSkipped:id=>skippedMarkets.add(id),onWithheld:id=>withheldMarkets.add(id)});
    for(const r of results){
      const p=due.get(key(r));
      if(!p||skippedMarkets.has(p.marketId)||withheldMarkets.has(p.marketId)||
         !dates.get(p.day).waiting.delete(p))fail('invalid_paper_result');
      dates.get(p.day).batch.push({...r,fixtureId:p.fixtureId});
    }
    for(const [d,{batch,waiting}] of dates)await guarded('paper_grades',d,async()=>{
      let graded=0;
      if(batch.length){
        const response=ok(await write('grade-paper',{day:d,results:batch}));
        // The queue combines anchors with identical tickets. Verify every
        // published ticket for each outcome, including concurrent completions.
        const {picks}=await state(d);
        let confirmed=0;
        for(const r of batch){
          const tickets=picks.filter(p=>fid(p)===r.fixtureId&&p.paper?.decision==='pick'&&
            p.paper.category==='prop'&&p.paper.marketId===r.marketId&&p.paper.side===r.side);
          if(!tickets.length||tickets.some(p=>p.paper.outcome!==r.outcome))fail('paper_grade_readback_mismatch');
          confirmed+=tickets.length;
        }
        graded=response.graded;
        if(!Number.isSafeInteger(graded)||graded<0||graded>confirmed)fail('paper_grade_readback_mismatch');
      }
      const overdue=[...waiting].filter(p=>Date.parse(p.startsAt)<=now()-8*3600000).length;
      const skipped=[...waiting].filter(p=>skippedMarkets.has(p.marketId)).length;
      const withheld=[...waiting].filter(p=>withheldMarkets.has(p.marketId)).length;
      const pending=waiting.size-skipped-withheld;
      emit('paper_grades',d,withheld?'error':overdue?'review':skipped?'partial':pending?'pending':'verified',
        {graded,pending,skipped,overdue,...(withheld?{withheld,code:'invalid_paper_queue'}:{})});
    });
  }
  async function picks(date,source) {
    if (!source) fail('missing_slate');
    if (!published || !terminal) fail('missing_public_board');
    const editions=terminal.filter(d=>d.day===date);
    if (editions.length>1 || (editions.length && !Array.isArray(editions[0].games)) ||
        (!editions.length && published.some(f=>dayOf(Date.parse(f.startsAt))===date))) fail('terminal_day_missing');
    let fixtures=source.slate.fixtures;
    if (!fixtures.length) {emit('picks',date,'no_eligible_games');return;}
    // Refresh the live cap and slot allowlist after earlier work, especially
    // tomorrow's preparation, which spends from today's Pacific budget.
    const live=await state(date);
    if (!live.available || typeof live.available!=='object' || !Number.isSafeInteger(live.remainingPickCents) || live.remainingPickCents<0)
      fail('missing_slot_or_budget_state');
    let remainingPickCents=live.remainingPickCents;
    if (date!==day) {
      const today=await state(day);
      if (!Number.isSafeInteger(today.remainingPickCents)||today.remainingPickCents<0) fail('missing_current_budget');
      remainingPickCents=Math.min(remainingPickCents,today.remainingPickCents);
    }
    // Attach research only to unclaimed, eligible pairs. The signed schedule
    // and the independent paper portfolio never inherit these additions.
    const pendingIds=new Set(Object.values(live.available).flatMap(v=>Array.isArray(v)?v:[]));
    const due=fixtures.filter(f=>pendingIds.has(fid(f))&&f.espnEventId&&f.identitySignature);
    if (due.length && remainingPickCents>0) {
      const config={now,fetchImpl:get,get,clock:now};
      const optional=async(fn,base)=>{try{return await fn(base,config);}catch{return base;}};
      const [research,markets,props,record]=await Promise.all([
        optional(active.enrichEvidence,due),optional(active.attachLines,due),optional(active.attachProps,due),
        publicText('/api/desk-autopilot/forecast-record',get).then(JSON.parse).catch(()=>null)
      ]);
      const index=rows=>new Map(rows.map(f=>[fid(f),f]));
      const a=index(research),b=index(markets),c=index(props);
      const history=record?.strategy==='independent-v2'&&record.through===day?record.leagues:null;
      let expanded=0,lines=0,benchmarks=0;
      fixtures=fixtures.map(f=>{
        const data=a.get(fid(f)),market=b.get(fid(f));
        if(!data||!market||data.identitySha256!==f.identitySha256||market.identitySha256!==f.identitySha256)return f;
        const {facts,sources,evidenceAt,research}=data;
        if(facts.length>f.facts.length||research&&Object.keys(research).length)expanded++;
        if(market.line)lines++;
        if(market.benchmark)benchmarks++;
        const feedback=history?.[f.league];
        // Keep the original fixture as the common prefix. The collector adds
        // only the intended provider's independently sourced facts.
        return {...f,...(research?{research}:{facts,sources}),evidenceAt,
          prop:c.get(fid(f))?.prop,line:market.line,benchmark:market.benchmark,feedback};
      });
      emit('forecast_inputs',date,'checked',{eligible:due.length,expanded,lines,benchmarks,props:props.filter(f=>f.prop).length,
        history:!!history});
    }
    const expected=[];let proposedCents=0,proposedSlots=0;
    const proxy=async(action,body)=>{
      if (check) {
        if (action!=='claim') fail('check_mode_write_blocked');
        proposedCents+=body.maxCents; proposedSlots+=body.slots.length;
        return {ok:false,code:'duplicate'};
      }
      if (action==='claim' && (dayOf(now())!==day || (date!==day && hourOf(now())<19))) fail('dispatch_window_closed');
      const result=await write(action,body);
      if (action==='finish' && result?.ok===true) expected.push(...body.accepted);
      return result;
    };
    // Only the filing check needs the ID translation. Never rewrite a saved
    // ballot, its signed event, the provider's receipt or the public schedule.
    const aliases=new Map(source.slate.scheduleAliases);
    const games=(editions[0]?.games??[]).map(g=>{
      const id=aliases.get(fid(g));
      return id?{...g,id,fixtureId:id}:g;
    });
    async function readback(){
      const after=await state(date),filed=new Map();
      for(const p of after.picks){
        const key=identity(p);
        filed.set(key,filed.has(key)?null:p);
      }
      for (const row of expected) {
        const saved=filed.get(identity(row));
        if (!saved || (row.call && ['kind','team','points'].some(k=>row.call[k]!==saved.call?.[k])) ||
            ['winner','awayScore','homeScore','receivedAt','method','methodDepth'].some(k=>row[k]!==saved[k])) fail('pick_readback_mismatch');
      }
      return after;
    }
    async function refreshBoard(){
      if (dayOf(now())!==day) fail('day_changed');
      const fresh=await readback();
      if (date===day) return fresh;
      const today=await state(day);
      if (![today.remainingPickCents,fresh.remainingPickCents].every(Number.isSafeInteger)) fail('missing_current_budget');
      return {...fresh,remainingPickCents:Math.min(fresh.remainingPickCents,today.remainingPickCents)};
    }
    const summary=await active.runPicks({day:date,fixtures,board:{day:date,picks:live.picks,games,
      available:live.available,scoreOnly:live.scoreOnly,single:live.single,repair:live.repair,remainingPickCents},pricing:PRICES,write:proxy,now,env,
      // Each pass must finish in-flight receipts and read them back.
      // Both Pacific dates share this cutoff. Unclaimed work stays available.
      claimDeadline:Math.min(claimDeadline,started+23*60_000),
      refreshBoard:check?undefined:refreshBoard,fetchImpl:check?async()=>fail('check_mode_inference_blocked'):paidGet});
    const after=await readback();
    await guarded('paper',date,()=>priceBoard(date,after));
    // Keep the supplemental write separate from first decisions, grades and
    // tomorrow's board. The ordinary scheduled forecast run also covers it.
    if(!check&&date===day&&dayOf(now())===day)
      await guarded('paper',date,()=>priceBoard(date,after,true));
    const codes=[...new Set([...summary.issues,...summary.jobs].filter(x=>x.code).map(x=>clean(x.code)))].filter(c=>!check||c!=='duplicate');
    const fields={expected:summary.expected,rounds:summary.rounds,alreadyFiled:summary.alreadyFiled,accepted:summary.accepted,rejected:summary.rejected,
      gamesWithPicks:summary.gamesWithPicks,gamesWithoutPicks:summary.gamesWithoutPicks,
      remaining:summary.remaining,reservedCents:summary.reservedCents,confirmed:expected.length,spreads:expected.filter(p=>p.call?.kind==='spread').length,benchmarked:expected.filter(p=>p.benchmark).length,byAnchor:summary.byProvider,rejectionCounts:summary.rejectionCounts,remainingPickCents:after.remainingPickCents,codes};
    const usageFailures=summary.jobs.filter(j=>j.code==='unverified_usage');
    if(usageFailures.length&&usageFailures.every(j=>j.status==='failed'&&j.usageProblem))
      fields.quarantinedUsage=usageFailures.map(j=>({provider:j.provider,reason:j.usageProblem}));
    const delayed=summary.jobs.filter(j=>j.status==='failed'&&j.recheckAt);
    if(delayed.length){
      fields.recheckAt=Math.max(...delayed.map(j=>j.recheckAt));
      if(date!==day)fields.prepReview=true;
    }
    fields.notAttempted=summary.jobs.filter(j=>j.status==='provider_stopped').reduce((n,j)=>n+j.slots.length,0);
    if (check) emit('pick_preflight',date,codes.some(c=>['missing_environment_key','unverified_pricing'].includes(c))?'preflight_blocked':'checked',
      {...fields,proposedCents,proposedSlots,initiallyEmpty:summary.initiallyEmpty,plannedFirstPicks:summary.plannedFirstPicks});
    else emit('picks',date,summary.complete?'verified':'incomplete',fields);
  }
  async function astra() {
    const current=await todayTask;
    if (!current) fail('missing_slate');
    const {astraState}=current.stored;
    if (!check && !['pending','held'].includes(astraState)) {emit('astra',day,astraState==='published'?'skipped':'blocked',{reason:clean(current.stored.astraCode||astraState,'unavailable')});return;}
    if (!check && !inWindow()) {emit('astra',day,'outside_window');return;}
    const more=await Promise.all([nextTask,
      rolloverTask??guarded('lookahead',nextBoardDay,()=>refresh(nextBoardDay,false)),
      guarded('lookahead',shift(day,3),()=>refresh(shift(day,3),false))]);
    const fixtures=[current,...more].filter(Boolean).flatMap(x=>x.slate.fixtures);
    let plan,capture;
    try {
      capture=await active.captureMarkets({fixtures,get,clock:now,hours:72});
      plan=active.prepareAstra(capture,{day,now:now()});
      if (plan.expiresAt && Date.parse(plan.expiresAt)-now()<50000) fail('stale_prices');
      if (!Number.isSafeInteger(plan.maxCents)||plan.maxCents<1||plan.maxCents>100||!/^[0-9a-f]{64}$/.test(plan.requestSha256)) fail('invalid_astra_quote');
      if (!env.OPENAI_API_KEY?.trim() || /\s/.test(env.OPENAI_API_KEY)) fail('missing_environment_key');
    } catch(e) {
      const code=msg(e);
      if (!check) ok(await write('hold',{day,code}));
      emit('astra',day,check?'preflight_blocked':'held',{code,markets:capture?.markets?.length??0});return;
    }
    if (check) {emit('astra',day,'checked',{markets:capture.markets.length,coverage:plan.coverage,propDiagnostics:plan.propDiagnostics,maxCents:plan.maxCents});return;}
    if (!inWindow()) {emit('astra',day,'outside_window');return;}
    const ref={day,key:'astra:'+day,kind:'astra',provider:'astra'};
    const ack=await write('claim',{...ref,slots:[],maxCents:plan.maxCents,requestSha256:plan.requestSha256});
    if (ack?.ok!==true || ack?.claimed!==true) {emit('astra',day,'not_claimed',{code:clean(ack?.code,'claim_denied')});return;}
    let result;
    try {
      if (!inWindow()) fail('dispatch_window_closed');
      result=await active.analyzeAstra(plan,{apiKey:env.OPENAI_API_KEY,get:paidGet,now});
    } catch(e) {
      const code=msg(e);
      ok(await write('fail',{...ref,code}));emit('astra',day,'error',{code});return;
    }
    // Do not issue a failure write after a potentially committed finish.
    ok(await write('finish',{...ref,edition:result.edition,receipt:result.receipt,rawBase64:result.rawBase64}));
    const after=await state(day);
    if (after.astraState!=='published'||after.edition?.day!==day||after.edition?.decision!==result.edition.decision||
       after.edition?.positions?.length!==result.edition.positions.length) fail('astra_readback_mismatch');
    emit('astra',day,'verified',{markets:capture.markets.length,positions:result.edition.positions.length,coverage:plan.coverage,propDiagnostics:plan.propDiagnostics,reservedCents:plan.maxCents});
  }
  async function settle() {
    // A schedule feed outage cannot turn outstanding trades into a successful
    // empty scan. Also audit today's and yesterday's completed books.
    const dates=new Set();
    for(const [d,task] of [[day,todayTask],[yesterday,priorTask]])await guarded('settlement_queue',d,async()=>{
      // The queue includes only open positions. A failed slate refresh must
      // still recover this day's own book, even if the other slate succeeded.
      const s=(await task)?.stored??await state(d);
      if(s.astraState==='published')dates.add(d);
      if(!Array.isArray(s.unsettled)||s.unsettled.some(d=>!dayOK(d)||d>day))fail('invalid_settlement_queue');
      for(const d of s.unsettled)dates.add(d);
    });
    async function book(d){
      const data=JSON.parse(await publicText('/api/desk-autopilot/trades?day='+d,get));
      if(data.state!=='published'||data.day!==d||data.snapshot?.day!==d)fail('trade_book_unavailable');
      return data.snapshot;
    }
    for (const d of [...dates].sort()) await guarded('settle',d,async()=>{
      let snapshot=await book(d);
      const before=await state(d),edition=before.edition;
      if (!edition || edition.day!==d || !Array.isArray(edition.positions)) fail('missing_edition');
      let ledger=auditLedger(snapshot,d,edition);
      if(!Array.isArray(before.results))fail('settle_readback_mismatch');
      const contracts=[...edition.positions,...(edition.watchlist||[])];
      const positions=snapshot.positions.filter(p=>p.status==='open'&&!before.results.some(r=>matches(p,r))).map(p=>{
        const locked=contracts.filter(v=>matches(p,v));
        if(locked.length!==1||locked[0].startsAt!==p.startsAt)fail('trade_contract_mismatch');
        return locked[0];
      });
      const {results,pending}=positions.length?await active.gradeEdition({...edition,positions},{get,now:now()}):{results:[],pending:[]};
      if (results.length)ok(await write('settle',{day:d,results}));
      if(results.length||!receiptsApplied(snapshot,before.results)){
        // An in-flight valuation owns a 22-second lease. Retry only reads.
        const original=snapshot.events;
        let applied=false;
        for(const delay of [0,1500,4500,8000,10000]){
          if(delay)await sleep(delay);
          snapshot=await book(d);
          ledger=auditLedger(snapshot,d,edition);
          if(original.some((e,i)=>JSON.stringify(e)!==JSON.stringify(snapshot.events[i])))fail('trade_history_changed');
          const after=await state(d);
          if(after.edition?.day!==d||!Array.isArray(after.results)||
             results.some(r=>!after.results.some(v=>matches(v,r)&&v.result===r.result)))fail('settle_readback_mismatch');
          applied=receiptsApplied(snapshot,after.results);
          if(applied)break;
        }
        if(!applied)fail('trade_payout_missing');
      }
      const open=snapshot.positions.filter(p=>p.status==='open');
      const codes=[...new Set(pending.filter(r=>open.some(p=>matches(p,r))).map(p=>clean(p.reason,'unknown_result')))];
      const overdue=open.filter(p=>Date.parse(p.startsAt)<=now()-8*3600000).length;
      if(overdue)codes.push('awaiting_final_over_8h');
      emit('settle',d,overdue?'blocked':'checked',{graded:results.length,pending:open.length,overdue,...ledger,codes});
    });
    const reports=stages.filter(s=>s.stage==='settle'||s.stage==='settlement_queue');
    const errors=reports.filter(s=>s.status==='error').length;
    const overdue=reports.reduce((sum,s)=>sum+(s.overdue??0),0);
    emit('settlement_scan',day,errors?'error':overdue?'blocked':'checked',{editions:dates.size,errors,overdue});
  }
  async function forecasts() {
    await guarded('picks',day,async()=>picks(day,await todayTask));
    if (dayOf(now())===day && (check || hourOf(now())>=19)) await guarded('picks',tomorrow,async()=>picks(tomorrow,await nextTask));
  }
  await Promise.all([todayTask,nextTask,priorTask,rolloverTask,doPicks&&forecasts(),doAstra&&guarded('astra',day,astra),
    (doSettle||check)&&guarded('forecast_finals',day,recoverFinals),
    doSettle&&guarded('paper_grades',day,gradePaper),
    doSettle&&guarded('host_settlement_scan',day,()=>reconcileHosts({day,write,now,get,emit,sleep})),
    mode==='settle'&&guarded('paper',day,async()=>{
      const current=await todayTask;
      if(!current)return emit('paper',day,'skipped',{reason:'missing_slate'});
      await priceBoard(day,current.stored);
    }),
    doSettle&&guarded('settlement_scan',day,settle)]);
  return {day,mode,stages,ok:!stages.some(s=>['error','incomplete','held','preflight_blocked','not_claimed','blocked'].includes(s.status))};
}
// Report each component independently. Never put provider replies, account
// details or user-controlled market text into an Actions summary.
export function runSummary({stages}) {
  const n=x=>Number.isSafeInteger(x)&&x>=0?x:'?';
  const lines=['## Watchthedesk results','','| Pacific date | Component | Status | Details |','| --- | --- | --- | --- |'];
  for(const s of stages){
    const details=[];
    if(s.stage==='picks'||s.stage==='pick_preflight'){
      if(Number.isSafeInteger(s.gamesWithPicks)&&Number.isSafeInteger(s.gamesWithoutPicks))
        details.push(n(s.gamesWithPicks)+' of '+n(s.gamesWithPicks+s.gamesWithoutPicks)+' games have picks');
      details.push(n(s.alreadyFiled)+' already filed',n(s.confirmed)+' added',n(s.remaining)+' missing of '+n(s.expected));
      if(s.rejectionCounts?.pass>0)details.push(n(s.rejectionCounts.pass)+' forecast abstentions');
      if(s.rounds>1)details.push(n(s.rounds)+' funding rounds');
      if(s.stage==='pick_preflight' && s.initiallyEmpty>0)details.push(n(s.plannedFirstPicks)+' of '+n(s.initiallyEmpty)+' empty games targeted');
      for(const name of ['openai','grok','muse','claude','neon']){
        const blocked=s.byAnchor?.[name]?.blocked;
        if(blocked>0)details.push(name+' blocked '+n(blocked));
      }
      for(const hold of s.quarantinedUsage??[])details.push(clean(hold.provider)+' held '+clean(hold.reason));
      if(Number.isSafeInteger(s.remainingPickCents))details.push(n(s.remainingPickCents)+' cents available for picks');
    }
    if(s.stage==='astra'&&s.positions!=null)details.push(n(s.positions)+' simulated positions');
    if(s.stage==='paper'&&s.quotes!=null)details.push(n(s.quotes)+' priced games',...(s.priced==null?[]:[n(s.priced)+' paper picks',n(s.passes)+' paper passes']));
    if(s.stage==='paper'&&s.limits!=null)details.push(n(s.rechecked)+' rechecked',n(s.limits)+' limits',
      n(s.listed)+' with listings',n(s.riskBlocked)+' held for risk',n(s.pending)+' waiting for odds');
    if(s.stage==='paper_queue')details.push(n(s.returned)+' of '+n(s.total)+' queue rows returned',n(s.deferred)+' deferred to later passes');
    if(s.stage==='paper_grades'&&s.graded!=null)details.push(n(s.graded)+' prop tickets graded',n(s.pending)+' contracts pending',
      ...(s.skipped?[n(s.skipped)+' not checked']:[]),n(s.overdue)+' overdue');
    if(s.stage==='paper_grades'&&s.withheld)details.push(n(s.withheld)+' queue rows withheld for review');
    if(s.stage==='forecast_finals'&&s.status!=='error'){
      details.push(n(s.checked)+' overdue games checked',n(s.graded)+' finals added',n(s.picks)+' forecasts graded');
      if(s.verified)details.push(n(s.verified)+' ready in check mode');
      if(s.deferred)details.push(n(s.deferred)+' deferred to a later pass');
      if(s.overdue)details.push(n(s.overdue)+' pending over 8h');
      if(s.overdueDeferred)details.push(n(s.overdueDeferred)+' of those deferred');
      for(const g of s.waiting??[])if(dayOK(g.day)&&typeof g.id==='string'&&/^[a-z0-9._-]{1,100}$/i.test(g.id))
        details.push(g.day+' '+g.id+' '+clean(g.code));
    }
    if(s.stage==='coverage'&&s.status!=='error'){
      if(s.status==='not_due')details.push(n(s.eligible)+' games before prep');
      else{
        details.push(n(s.full)+' of '+n(s.eligible)+' games with five picks',n(s.published)+' of '+n(s.expected)+' published');
        for(const name of ['dot','grok','muse','claude','neon']){
          const missing=s.eligible-s.byAnchor?.[name];
          if(missing>0)details.push(name+' missing '+n(missing));
        }
        if(Number.isFinite(Date.parse(s.earliestIncompleteStart)))details.push('earliest incomplete start '+new Date(s.earliestIncompleteStart).toISOString());
      }
      if(s.locked||s.unverified)details.push(n(s.locked)+' locked games',n(s.unverified)+' awaiting evidence');
      if(s.stale)details.push(n(s.stale)+' stale fixtures');
      if(s.publicationAgeSeconds!=null)details.push('board age '+n(s.publicationAgeSeconds)+'s');
      for(const league of LEAGUES){
        const row=s.byLeague?.[league];
        if(!row)continue;
        if(Object.hasOwn(row,'lastCompleteAgeSeconds'))details.push(league+(row.lastCompleteAgeSeconds==null?
          ' no verified complete publication':' last complete publication '+n(row.lastCompleteAgeSeconds)+'s ago'));
        if(row.scheduleIncomplete)details.push(league+' schedule incomplete');
        if(row.unbound)details.push(league+' unmatched rows '+n(row.unbound));
        if(row.oldestEligibleAgeSeconds!=null)details.push(league+' oldest eligible fixture '+n(row.oldestEligibleAgeSeconds)+'s');
        if(row.staleEligible)details.push(league+' stale '+n(row.staleEligible));
        if(row.dueWithoutPicks)details.push(league+' due without picks '+n(row.dueWithoutPicks));
        if(row.pastStart)details.push(league+' '+n(row.pastStart)+' past start ('+n(row.pastStartWithoutPicks)+
          ' without validated picks, '+n(row.pastStartPartial)+' partial)');
      }
    }
    if(s.stage==='coverage_check')for(const f of s.feedFailures??[]){
      const info=[n(f.count)];
      if(Number.isSafeInteger(f.ageSeconds))info.push(n(f.ageSeconds)+'s');
      const leagues=LEAGUES.filter(l=>Array.isArray(f.leagues)&&f.leagues.includes(l));
      if(leagues.length)info.push(leagues.join(' '));
      if(dayOK(f.day))details.push(f.day+' '+clean(f.code)+' ('+info.join(', ')+')');
    }
    if(s.stage==='slate')details.push(n(s.eligible)+' eligible games');
    if(s.stage==='settlement_scan'&&s.editions!=null)details.push(n(s.editions)+' Astra books',n(s.overdue)+' overdue',n(s.errors)+' errors');
    if(s.stage==='host_trading')details.push(n(s.accounts)+' accounts',n(s.listed)+' of '+n(s.targets)+' limits listed',
      n(s.waiting)+' awaiting prices',n(s.held)+' on hold');
    if(s.stage==='host_settlement_scan'&&s.editions!=null)details.push(n(s.editions)+' trader days',n(s.overdue)+' overdue');
    if(s.stage==='host_settle'){
      if(s.accounts!=null)details.push(n(s.accounts)+' accounts',n(s.checked)+' checked',n(s.graded)+' newly settled',
        n(s.settled)+' settled',n(s.sold)+' sold',n(s.pending)+' open',n(s.started)+' started',n(s.overdue)+' overdue');
      for(const x of s.issues??[])details.push((x.who?clean(x.who)+' ':'')+clean(x.code));
      for(const x of s.waiting??[])if(hostMarketId(x.marketId))
        details.push(clean(x.who)+' '+x.marketId+' '+clean(x.reason));
    }
    if(s.stage==='settle'&&Number.isFinite(s.cash))details.push(n(s.graded)+' newly graded',n(s.settled)+' settled',
      n(s.sold)+' sold',n(s.pending)+' open',n(s.overdue)+' overdue','$'+s.cash.toFixed(2)+' cash','$'+s.realizedPnl.toFixed(2)+' realized');
    const codes=[s.code,s.reason,...(Array.isArray(s.codes)?s.codes:[])].filter(Boolean).map(x=>clean(x));
    lines.push('| '+[dayOK(s.day)?s.day:'unknown',clean(s.stage),clean(s.status),[...details,...codes].join(', ')||'—'].join(' | ')+' |');
  }
  return lines.join('\n')+'\n';
}
if (process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  runDriver().then(result=>{
    if(!result.ok)process.exitCode=2;
    if(process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_STEP_SUMMARY)
      appendFileSync(process.env.GITHUB_STEP_SUMMARY,runSummary(result));
  })
    .catch(e=>{console.error(JSON.stringify({stage:'driver',status:'error',code:msg(e)}));process.exitCode=1;});
}
