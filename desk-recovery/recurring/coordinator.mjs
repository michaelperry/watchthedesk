import {createHash} from 'node:crypto';
import {attemptRecorder,budgetDay,reserveDeskBudget} from '../../lib/sportsbook-paper/budget.mjs';

const h=value=>createHash('sha256').update(value).digest('hex');
const iso=n=>new Date(n).toISOString();
const PT=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const UTC=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/.test(s)?Date.parse(s):NaN;
const ID=/^[A-Za-z0-9._-]{3,80}$/;
const TEAM=/^[A-Z0-9 .&-]{1,30}$/;
export const MODELS=Object.freeze({dot:'gpt-6.2-astra',grok:'grok-4.7',muse:'muse-wonder-1.0',claude:'claude-fable-5-2',neon:'gemini-4-neon'});
export const PICKS_ENDPOINTS=Object.freeze({
 dot:'https://api.openai.com/v1/responses',
 grok:'https://api.x.ai/v1/responses',
 muse:'https://api.meta.ai/v1/responses',
 claude:'https://api.anthropic.com/v1/messages',
 neon:'https://generativelanguage.googleapis.com/v1beta/models/gemini-4-neon:generateContent',
});
const ANCHORS=Object.keys(MODELS);
const OUTPUT={dot:1800,grok:1800,muse:1800,claude:1800,neon:2400};
const PREGAME_MS=120000;
const MAX_BATCH=7,MAX_FIXTURES=180,MAX_PROMPT=3900;
const offsetDay=(day,offset)=>iso(Date.parse(day+'T12:00:00Z')+offset*86400000).slice(0,10);
const q=(db,sql,...args)=>db.prepare(sql).bind(...args).first();

export const PICKS_STORAGE_SQL=`
CREATE TABLE IF NOT EXISTS desk_picks_waves (
 target_day TEXT NOT NULL, wave TEXT NOT NULL, claimed_ms INTEGER NOT NULL, manifest_sha TEXT NOT NULL,
 PRIMARY KEY(target_day,wave)
);
CREATE TABLE IF NOT EXISTS desk_picks_batches (
 id TEXT PRIMARY KEY REFERENCES desk_model_budget_reservations(id), target_day TEXT NOT NULL,
 wave TEXT NOT NULL, anchor TEXT NOT NULL, state TEXT NOT NULL, request_ids TEXT NOT NULL,
 provider_request TEXT, terminal_ms INTEGER
);
CREATE TABLE IF NOT EXISTS desk_picks_slot_holds (
 target_day TEXT NOT NULL, fixture_id TEXT NOT NULL, anchor TEXT NOT NULL,
 batch_id TEXT NOT NULL REFERENCES desk_picks_batches(id),
 PRIMARY KEY(target_day,fixture_id,anchor)
);
CREATE TABLE IF NOT EXISTS desk_picks_inbox (
 fixture_id TEXT NOT NULL, day TEXT NOT NULL, anchor TEXT NOT NULL, starts_ms INTEGER NOT NULL,
 receipt_ms INTEGER NOT NULL, batch_id TEXT NOT NULL REFERENCES desk_picks_batches(id),
 manifest_sha TEXT NOT NULL, pick_json TEXT NOT NULL, PRIMARY KEY(fixture_id,day,anchor)
);
CREATE INDEX IF NOT EXISTS desk_picks_inbox_by_day ON desk_picks_inbox(day,fixture_id);
`;

export function picksWindow(now,mode='tomorrow'){
 const parts=Object.fromEntries(PT.formatToParts(now).map(x=>[x.type,x.value]));
 const hour=Number(parts.hour);
 const today=budgetDay(now);
 if(mode==='today')return {wave:hour>=5&&hour<18?'same-day':null,today,target:today};
 const wave=mode==='tomorrow'?(hour===18?'primary':hour===20?'repair':null):null;
 return {wave,today,target:offsetDay(today,1)};
}

function safeHTTPS(value){
 try {const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.hash&&!Array.from(u.searchParams.keys()).some(k=>/secret|token|auth|key/i.test(k));}
 catch{return false;}
}

export function validateManifest({manifest,canonical,day,now}){
 const entries=manifest?.fixtures,at=UTC(manifest?.observedAt);
 if(manifest?.datePT!==day||!Array.isArray(entries)||entries.length<1||entries.length>MAX_FIXTURES||
    manifest.expectedFixtures!==entries.length||!Number.isFinite(at)||at>now||at<now-2*3600000||!Array.isArray(canonical))
  throw Error('official_manifest_unavailable');
 const rows=canonical.filter(f=>Number.isFinite(UTC(f.startsAt))&&budgetDay(UTC(f.startsAt))===day);
 const index=new Map(rows.map(f=>[f.id,f])),seen=new Set();
 if(index.size!==rows.length||index.size!==entries.length)throw Error('canonical_fixture_coverage_mismatch');
 for(const r of entries){
  const f=index.get(r.fixtureId),start=UTC(r.startsAt);
  if(!ID.test(r.fixtureId)||seen.has(r.fixtureId)||!f||!safeHTTPS(f.source)||UTC(f.startsAt)!==start||
     f.awayCode!==r.away||f.homeCode!==r.home||!TEAM.test(r.away)||!TEAM.test(r.home)||r.away===r.home||
     typeof r.league!=='string'||r.league!==f.league||r.league.length>40||!Array.isArray(r.facts)||r.facts.length<1||r.facts.length>8||
     r.facts.some(v=>typeof v!=='string'||!v.trim()||v.length>300||/[\x00-\x1f]/.test(v))||
     !Array.isArray(r.sources)||r.sources.length<1||r.sources.length>10||!r.sources.includes(f.source)||r.sources.some(x=>!safeHTTPS(x)))
   throw Error('canonical_fixture_mismatch');
  seen.add(r.fixtureId);
 }
 return {rows:entries.filter(f=>UTC(f.startsAt)>now+PREGAME_MS).sort((a,b)=>a.startsAt.localeCompare(b.startsAt)||a.fixtureId.localeCompare(b.fixtureId)),
   manifestSha:h(JSON.stringify(manifest))};
}

const promptFor=rows=>'Create independent straight-up winner and projected score pregame forecasts only from listed verified facts. Do not browse, give betting advice, or invent details. Return JSON array of [fixtureId,winnerCode,awayScore,homeScore,reason<=220 chars]. Exact codes, no ties; omit unsupported games. Inputs: [fixtureId,away,home,UTC start,league,verified facts].\n'+JSON.stringify(rows.map(f=>[f.fixtureId,f.away,f.home,f.startsAt,f.league,f.facts]));
export function picksRequest(anchor,rows){
 const input=promptFor(rows),model=MODELS[anchor];
 if(!model||Buffer.byteLength(input)>MAX_PROMPT)throw Error('request_bound');
 // Tuesday's validated small Astra wire request, intentionally with no prompt cache object.
 return anchor==='claude'?{model,max_tokens:OUTPUT[anchor],thinking:{type:'adaptive'},output_config:{effort:'low'},messages:[{role:'user',content:input}]}:
  anchor==='neon'?{contents:[{parts:[{text:input}]}],generationConfig:{maxOutputTokens:OUTPUT[anchor],thinkingConfig:{thinkingLevel:'LOW'},responseMimeType:'application/json'}}:
  {model,max_output_tokens:OUTPUT[anchor],reasoning:{effort:'low'},input,store:false};
}

// A rate card is not a bound. The separately injected, reviewed server
// policy must bound the exact HTTP body and every billable category for
// this model, endpoint and project. There is no built-in production policy.
export function requestSpendBound(verifyBillableBound,{anchor,body},now,minValidMs=75000){
 const model=MODELS[anchor],endpoint=PICKS_ENDPOINTS[anchor];
 if(!model||typeof body!=='string'||typeof verifyBillableBound!=='function')throw Error('billable_bound_unverified');
 const bodySha256=h(body);
 const bound=verifyBillableBound(Object.freeze({anchor,model,endpoint,body,bodySha256,now}));
 if(bound?.model!==model||bound?.endpoint!==endpoint||bound?.bodySha256!==bodySha256||
    !ID.test(bound?.policyId??'')||!Number.isSafeInteger(bound?.maxCents)||bound.maxCents<1||
    !Number.isSafeInteger(bound?.verifiedUntil)||bound.verifiedUntil<now+minValidMs)throw Error('billable_bound_unverified');
 return Object.freeze({policyId:bound.policyId,maxCents:bound.maxCents});
}
export function matchesReservedSpend(current,reserved){
 return Boolean(reserved&&current.policyId===reserved.policyId&&current.maxCents<=reserved.maxCents);
}
function safeReceipt(anchor,result,rows,received){
 if(result?.model!==MODELS[anchor]||!/^[-:.A-Za-z0-9_]{4,160}$/.test(result?.requestId??'')||
   typeof result?.text!=='string'||Buffer.byteLength(result.text)>64000||
   !Object.values(result.usage??{}).some(v=>Number.isSafeInteger(v)&&v>0))return null;
 let raw;
 try{raw=JSON.parse(result.text.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''));}catch{return null;}
 if(!Array.isArray(raw)||raw.length>rows.length*2)return null;
 const seen=new Map(),allowed=new Map(rows.map(f=>[f.fixtureId,f]));
 for(const r of raw)if(Array.isArray(r))seen.set(r[0],(seen.get(r[0])??0)+1);
 return raw.flatMap(r=>{
  if(!Array.isArray(r)||r.length!==5)return [];
  const [id,winner,awayScore,homeScore,reason]=r,f=allowed.get(id);
  if(!f||seen.get(id)!==1||UTC(f.startsAt)<=received||![awayScore,homeScore].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=200)||
   awayScore===homeScore||winner!==(awayScore>homeScore?f.away:f.home)||typeof reason!=='string'||!reason.trim()||reason.length>230||/[<>\x00-\x1f]/.test(reason))return [];
  return [{id,away:f.away,home:f.home,winner,awayScore,homeScore,reason:reason.trim(),sources:f.sources,receivedAt:iso(received),startsAt:f.startsAt}];
 });
}

export async function runPicksWave({db,clock=Date.now,enabled,authorizeReadiness,loadInputs,send,verifyBillableBound,mode='tomorrow',concurrency=5,maxWaveCents=300}){
 const start=clock(),{wave,today,target}=picksWindow(start,mode);
 const unavailable=reason=>({state:'unavailable',reason,wave,target});
 if(!enabled||!wave)return unavailable('outside_or_disabled');
 if(!db||typeof authorizeReadiness!=='function'||!Number.isSafeInteger(concurrency)||concurrency<1||concurrency>5||
    !Number.isSafeInteger(maxWaveCents)||maxWaveCents<1||maxWaveCents>300)return unavailable('readiness_unavailable');
 // Source manifest and shared ledger evidence come from the allow-listed
 // server-side collector; never accept subscriber/request-selected rows or spend policies.
 let trusted,input,prepared;
 try{
  trusted=await authorizeReadiness({now:start,budgetDay:today,target,wave});
  if(trusted?.ready!==true||trusted?.day!==today||trusted?.budgetScope!=='all-desk-metered')return unavailable('readiness_unavailable');
  input=await loadInputs({target,wave,signal:AbortSignal.timeout(15000)});
  prepared=validateManifest({...input,day:target,now:clock()});
  if(!prepared.rows.length)return unavailable('no_pregame_fixtures');
 }catch{return unavailable('source_or_readiness_invalid');}
 const existing=(await db.prepare('SELECT fixture_id,anchor FROM desk_picks_inbox WHERE day=?').bind(target).all()).results??[];
 const stagedKeys=new Set(existing.map(r=>r.anchor+'|'+r.fixture_id));
 const publicKeys=new Set(), unknownKeys=new Set();
 for(const p of input.published??[])if(ANCHORS.includes(p.anchor)&&prepared.rows.some(f=>
   f.fixtureId===p.id&&p.away===f.away&&p.home===f.home&&UTC(p.receivedAt)<UTC(f.startsAt)&&UTC(p.receivedAt)<=clock()&&
   [p.awayScore,p.homeScore].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=200)&&p.awayScore!==p.homeScore&&
   p.winner===(p.awayScore>p.homeScore?f.away:f.home)))publicKeys.add(p.anchor+'|'+p.id);
 // Only skipped/budget-blocked or known settled provider replies can be repaired.
 // Missing transport receipt or a crash after dispatch is ambiguous and remains held.
 {
  const prior=(await db.prepare("SELECT anchor,request_ids FROM desk_picks_batches WHERE target_day=? AND state NOT IN ('resolved','unaccepted')").bind(target).all()).results??[];
  for(const r of prior)for(const id of JSON.parse(r.request_ids))unknownKeys.add(r.anchor+'|'+id);
  const holds=(await db.prepare('SELECT anchor,fixture_id FROM desk_picks_slot_holds WHERE target_day=?').bind(target).all()).results??[];
  for(const r of holds)unknownKeys.add(r.anchor+'|'+r.fixture_id);
 }
 // A dispatch hold is not publication. Count each pregame slot once,
 // prioritizing verified public records, then accepted private receipts.
 const byAnchor=Object.fromEntries(ANCHORS.map(anchor=>[
  anchor,{public:0,staged:0,unknown:0,eligibleMissing:0},
 ]));
 const done=new Set();
 for(const a of ANCHORS)for(const f of prepared.rows){
  const key=a+'|'+f.fixtureId;
  const status=publicKeys.has(key)?'public':stagedKeys.has(key)?'staged':unknownKeys.has(key)?'unknown':'eligibleMissing';
  byAnchor[a][status]++;
  if(status!=='eligibleMissing')done.add(key);
 }
 const totals={public:0,staged:0,unknown:0,eligibleMissing:0};
 for(const counts of Object.values(byAnchor))for(const status of Object.keys(totals))totals[status]+=counts[status];
 const pregameAtPlan={expected:prepared.rows.length*ANCHORS.length,totals,byAnchor};
 const batches=[];
 try{
  for(const a of ANCHORS){
   const rows=prepared.rows.filter(f=>!done.has(a+'|'+f.fixtureId));let stack=[],slot=0;
   const finalize=()=>{
    if(!stack.length)return;
    const body=JSON.stringify(picksRequest(a,stack));
    const bound=requestSpendBound(verifyBillableBound,{anchor:a,body},clock(),180000);
    batches.push({id:'picks:'+target+':'+wave+':'+a+':'+slot++,a,rows:stack,body,bound,maxCents:bound.maxCents});
    stack=[];
   };
   for(const row of rows){
    if(stack.length===MAX_BATCH||Buffer.byteLength(promptFor([...stack,row]))>MAX_PROMPT)finalize();
    stack.push(row);
   }
   finalize();
  }
 }catch(error){return {...unavailable(error?.message==='billable_bound_unverified'?'billable_bound_unverified':'unverified_request_cost'),pregameAtPlan};}
 if(!batches.length)return {state:'no_missing_eligible',target,wave,pregameAtPlan};
 // Earliest fixtures first; for an equal time, take the first batch of each
 // Anchor before any second batch. Never send a later cheap batch over an
 // earlier blocked one. Deferred seats stay visible for the bounded repair.
 batches.sort((a,b)=>a.rows[0].startsAt.localeCompare(b.rows[0].startsAt)||a.rows[0].fixtureId.localeCompare(b.rows[0].fixtureId)||a.id.localeCompare(b.id));
 let waveCents=0,limit=0;
 for(const job of batches){
  if(waveCents+job.maxCents>maxWaveCents)break;
  waveCents+=job.maxCents;limit++;
 }
 if(!limit)return {...unavailable('wave_cost_limit'),pregameAtPlan};
 const deferredBatches=batches.length-limit;
 batches.length=limit;
 if(picksWindow(clock(),mode).wave!==wave||budgetDay(clock())!==today)return {...unavailable('window_changed'),pregameAtPlan};
 const claim=await q(db,'INSERT OR IGNORE INTO desk_picks_waves VALUES(?,?,?,?) RETURNING target_day',target,wave,clock(),prepared.manifestSha);
 if(!claim)return {...unavailable('wave_already_claimed'),pregameAtPlan};
 let index=0,accepted=0,calls=0,ambiguous=0,blocked=0;
 async function work(){
  for(;;){
   const job=batches[index++];if(!job)return;
   const at=clock();
   if(budgetDay(at)!==today||picksWindow(at,mode).wave!==wave||at-start>420000||job.rows.some(f=>UTC(f.startsAt)<=at+PREGAME_MS)){blocked++;continue;}
   if(!await reserveDeskBudget(db,{id:job.id,kind:'picks',now:at,maxCents:job.maxCents})){blocked++;continue;}
   const staged=await q(db,"INSERT INTO desk_picks_batches(id,target_day,wave,anchor,state,request_ids) VALUES(?,?,?,?,'unknown',?) RETURNING id",
     job.id,target,wave,job.a,JSON.stringify(job.rows.map(f=>f.fixtureId)));
   if(!staged)continue;
   try{
    const ids=JSON.stringify(job.rows.map(f=>f.fixtureId));
    const holds=await db.prepare(`INSERT OR IGNORE INTO desk_picks_slot_holds(target_day,fixture_id,anchor,batch_id)
      SELECT ?,value,?,? FROM json_each(?)
      WHERE NOT EXISTS (SELECT 1 FROM desk_picks_slot_holds
        WHERE target_day=? AND anchor=? AND fixture_id IN (SELECT value FROM json_each(?)))
      AND NOT EXISTS (SELECT 1 FROM desk_picks_inbox
        WHERE day=? AND anchor=? AND fixture_id IN (SELECT value FROM json_each(?)))
      RETURNING fixture_id`)
      .bind(target,job.a,job.id,ids,target,job.a,ids,target,job.a,ids).all();
    if(holds.results?.length!==job.rows.length){
     // Storage returns no claims if any seat conflicts. Mark this non-call
     // known only with an authoritative zero-row response.
     if(holds.results?.length===0)await q(db,"UPDATE desk_picks_batches SET state='unaccepted',terminal_ms=? WHERE id=? RETURNING id",clock(),job.id);
     blocked++;continue;
    }
    const dispatchAt=clock();
    if(budgetDay(dispatchAt)!==today||picksWindow(dispatchAt,mode).wave!==wave||job.rows.some(f=>UTC(f.startsAt)<=dispatchAt+PREGAME_MS))throw Error('pregame_cutoff');
    await attemptRecorder(db)({runId:job.id,anchor:job.a,stage:'dispatching',at:dispatchAt,model:MODELS[job.a],kind:'picks'});
   }catch{
    // A failed marker may itself have been committed. Conservatively leave
    // this row unknown; it cannot cause a second call in a repair wave.
    blocked++;continue;
   }
   let result;
   try{
    const request={anchor:job.a,body:job.body};
    if(!matchesReservedSpend(requestSpendBound(verifyBillableBound,request,clock()),job.bound))throw Error('billable_bound_changed');
    calls++;
    result=await send({...request,spendBound:job.bound,signal:AbortSignal.timeout(75000)});
   }catch{ambiguous++;continue;}
   const received=clock();
   if(result?.state==='not_dispatched'){calls--;blocked++;result={state:'unaccepted'};}
   // Unknown or possibly billed failures remain held, never reset by the repair wave.
   if(!result||result.state==='unknown'){ambiguous++;continue;}
   const picks=result.state==='complete'?safeReceipt(job.a,result,job.rows,received):null;
   const summary=picks??[];
   const operations=summary.map(p=>db.prepare(`INSERT OR IGNORE INTO desk_picks_inbox
    (fixture_id,day,anchor,starts_ms,receipt_ms,batch_id,manifest_sha,pick_json)
    VALUES(?,?,?,?,?,?,?,?)`).bind(p.id,target,job.a,UTC(p.startsAt),received,job.id,prepared.manifestSha,
      JSON.stringify({...p,model:MODELS[job.a],requestId:result.requestId})));
   operations.push(db.prepare('UPDATE desk_picks_batches SET state=?,provider_request=?,terminal_ms=? WHERE id=? AND state=\'unknown\'').bind(picks?'resolved':'unaccepted',
      /^[-:.A-Za-z0-9_]{4,160}$/.test(result.requestId??'')?result.requestId:null,received,job.id));
   operations.push(db.prepare('DELETE FROM desk_picks_slot_holds WHERE batch_id=?').bind(job.id));
   await db.batch(operations);
   await attemptRecorder(db)({runId:job.id,anchor:job.a,stage:picks?'validated':'unaccepted',at:received,model:MODELS[job.a],providerRequestId:result.requestId,usage:result.usage,kind:'picks'});
   accepted+=summary.length;
  }
 }
 await Promise.all(Array.from({length:Math.min(concurrency,batches.length)},work));
 return {state:'staged_not_public',target,wave,accepted,calls,blocked,ambiguous,deferredBatches,pregameAtPlan};
}

