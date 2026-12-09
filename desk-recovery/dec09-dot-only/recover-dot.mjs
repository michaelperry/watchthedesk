import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dayAt,parseSchedule} from '../nightly/readiness.mjs';

const approvalRef='Sentinel_3e96d3c4ced0819198ebe60f5fe6760c';
const target='2026-12-09', cutoff=Date.parse('2026-12-10T03:00:00Z'), priority='ncaam-ncaa-6650985';
const model='gpt-6.2-astra', promptBytes=2500, output=1800, maxBatches=6, slotsPerBatch=7;
const reserveCents=Math.ceil(((promptBytes+512)*(8+20)+output*40)/10000);
const fixtureDigest='d6025bf5e7c4bd8e8f9ece2ceffee79a3020166023a1ed640d25e62a30ebe00d';
const hash=x=>createHash('sha256').update(x).digest('hex');
const iso=t=>new Date(t).toISOString();
const site='https://watchthedesk.com';
function fixedManifest(){
 const data=readFileSync(new URL('../dec09/wednesday-manifest.json',import.meta.url));
 assert.equal(hash(data),fixtureDigest);
 const m=JSON.parse(data);
 assert.equal(m.datePT,target);
 assert.equal(m.fixtures.length,41);
 return m.fixtures;
}
function runnerGate(){
 const e=process.env;
 if(!/^Sentinel_[a-f0-9]{24,}$/.test(approvalRef)||e.DESK_DOT_OWNER_APPROVAL!==approvalRef||
    e.GITHUB_REPOSITORY!=='michaelperry/watchthedesk'||e.GITHUB_REF!=='refs/heads/main'||e.GITHUB_EVENT_NAME!=='workflow_dispatch'||
    e.GITHUB_ACTOR!=='michaelperry'||e.GITHUB_TRIGGERING_ACTOR!=='michaelperry'||e.GITHUB_RUN_ATTEMPT!=='1'||e.GITHUB_RUN_NUMBER!=='1'||!e.GITHUB_RUN_ID)
  throw Error('one_off_authorization_required');
}
function publicInputs(schedule,board,now){
 const rows=fixedManifest();
 const events=parseSchedule(schedule).filter(x=>dayAt(x.startsAt)===target);
 const vol=board?.days?.find(x=>x.day===target);
 if(!Array.isArray(vol?.games)||events.length!==rows.length||vol.games.length!==rows.length)throw Error('fixture_coverage_changed');
 const forecasts=new Map(vol.games.map(p=>[p.id,p])),current=new Map(events.map(p=>[p.id,p]));
 if(forecasts.size!==rows.length||current.size!==rows.length)throw Error('fixture_coverage_changed');
 return rows.filter(f=>{
  const e=current.get(f.fixtureId), g=forecasts.get(f.fixtureId);
  if(!e||!g||e.awayCode!==f.away||e.homeCode!==f.home||Date.parse(e.startsAt)!==Date.parse(f.startsAt)||
     g.away!==e.away||g.home!==e.home||!Array.isArray(g.picks))
   throw Error('fixture_identity_changed');
  return Date.parse(f.startsAt)>now+120000&&!g.picks.some(p=>p.anchor==='dot'||p.anchor==='openai');
 });
}
async function livePicks(clock=Date.now){
 async function read(path){
  const r=await fetch(site+path,{method:'GET',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw Error('live_source_unavailable');
  const s=await r.text();if(Buffer.byteLength(s)>2500000)throw Error('live_source_oversized');return s;
 }
 const [a,b]=await Promise.all([read('/desk-schedule.js'),read('/desk-terminal-picks-v1.json')]);
 if(a!==await read('/desk-schedule.js'))throw Error('schedule_changed_during_read');
 return publicInputs(a,JSON.parse(b),clock());
}
const promptFor=rows=>'Give independent straight-up winner and projected score for each pregame fixture, using only given facts. Do not browse, make wager recommendations, or invent facts. Listed team codes are exact; no ties. Return JSON array [fixtureId,winnerCode,awayScore,homeScore,reason] rows; reason ≤180 chars. Inputs [fixtureId,away,home,UTC start,league,verified facts]:\n'+JSON.stringify(rows.map(r=>[r.fixtureId,r.away,r.home,r.startsAt,r.league,r.facts]));
function shape(rows){
 // Trim only optional facts from the verified packet, never rewrite evidence
 // or drop a fixture to make an admission budget appear lower.
 const input=rows.map(r=>({...r,facts:r.facts.slice()}));
 while(Buffer.byteLength(promptFor(input))>promptBytes){
  const next=[...input].filter(r=>r.facts.length>2).sort((a,b)=>Buffer.byteLength(JSON.stringify(b.facts))-Buffer.byteLength(JSON.stringify(a.facts)))[0];
  if(!next)throw Error('prompt_budget_limit');
  next.facts.pop();
 }
 return {model,max_output_tokens:output,reasoning:{effort:'low'},input:promptFor(input),store:false,service_tier:'default'};
}
function plan(rows,at){
 if(dayAt(at)!==target||at>=cutoff)throw Error('forecast_day_closed');
 const ready=[...rows].sort((a,b)=>Number(b.fixtureId===priority)-Number(a.fixtureId===priority)||a.startsAt.localeCompare(b.startsAt)||a.fixtureId.localeCompare(b.fixtureId));
 const jobs=Array.from({length:Math.ceil(ready.length/slotsPerBatch)},(_,slot)=>{
  const batch=ready.slice(slot*slotsPerBatch,(slot+1)*slotsPerBatch);
  return {slot,ids:batch.map(f=>f.fixtureId),promptBytes:Buffer.byteLength(shape(batch).input)};
 });
 if(jobs.length>maxBatches||jobs.length*reserveCents>100)throw Error('one_dollar_reservation_exceeded');
 return {target,manifestSha256:fixtureDigest,plannedAt:iso(at),reserveCentsPerBatch:reserveCents,maxReservedCents:jobs.length*reserveCents,jobs};
}
function parsePicks(raw,rows,received){
 const all=JSON.parse(raw.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''));
 if(!Array.isArray(all)||all.length>rows.length*2)throw Error('invalid_response');
 const index=new Map(rows.map(r=>[r.fixtureId,r])),seen=new Map();
 for(const r of all)if(Array.isArray(r))seen.set(r[0],(seen.get(r[0])??0)+1);
 return all.flatMap(r=>{
  if(!Array.isArray(r)||r.length!==5)return [];
  const [fixtureId,winner,awayScore,homeScore,reason]=r,f=index.get(fixtureId);
  if(!f||seen.get(fixtureId)!==1||Date.parse(f.startsAt)<=received||
    ![awayScore,homeScore].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=200)||awayScore===homeScore||
    winner!==(awayScore>homeScore?f.away:f.home)||typeof reason!=='string'||!reason.trim()||reason.length>200||/[<>\x00-\x1f]/.test(reason))
   return [];
  return [{fixtureId,away:f.away,home:f.home,winner,awayScore,homeScore,reason:reason.trim(),startsAt:f.startsAt,receivedAt:iso(received),sources:f.sources}];
 });
}
async function collect(){
 runnerGate();
 const now=Date.now(), frozen=JSON.parse(process.env.DESK_DOT_PLAN??'null'),slot=Number(process.env.SLOT);
 assert.ok(frozen?.target===target&&frozen.manifestSha256===fixtureDigest&&Date.parse(frozen.plannedAt)<=now&&now-Date.parse(frozen.plannedAt)<=600000);
 assert.ok(frozen.maxReservedCents===frozen.jobs.length*reserveCents&&frozen.maxReservedCents<=100&&frozen.jobs.length<=maxBatches);
 assert.ok(frozen.jobs.every((j,i)=>j.slot===i&&j.ids.length>0&&j.ids.length<=slotsPerBatch));
 const all=frozen.jobs.flatMap(j=>j.ids), byId=new Map(fixedManifest().map(f=>[f.fixtureId,f]));
 assert.ok(new Set(all).size===all.length&&all.every(id=>byId.has(id)));
 const job=frozen.jobs.find(j=>j.slot===slot);
 assert.ok(job);
 const first=plan(all.map(id=>byId.get(id)),Date.parse(frozen.plannedAt));
 assert.deepEqual(frozen,first);
 const eligible=new Set((await livePicks()).map(f=>f.fixtureId));
 const starts=Date.now();
 assert.ok(dayAt(starts)===target&&starts<cutoff&&starts-Date.parse(frozen.plannedAt)<=600000);
 const rows=job.ids.filter(id=>eligible.has(id)&&Date.parse(byId.get(id).startsAt)>starts+120000).map(id=>byId.get(id));
 if(!rows.length){console.log('No eligible new Dot prediction in this slot.');return;}
 const key=process.env.OPENAI_API_KEY;
 if(!key)throw Error('missing_environment_key');
 const body=shape(rows);
 const began=Date.now();
 const res=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
    body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(75000)}).catch(()=>{throw Error('provider_transport');});
 if(!res.ok){
  const requestId=res.headers.get('x-request-id');
  console.warn(JSON.stringify({status:res.status,...(/^req_[A-Za-z0-9]{8,100}$/.test(requestId??'')?{requestId}:{})}));
  throw Error('provider_http_'+res.status);
 }
 const raw=await res.json(), receipt=Date.now();
 const id=res.headers.get('x-request-id')||raw?.id,usage=raw?.usage;
 if(raw?.model!==model||!/^[-:.A-Za-z0-9_]{4,160}$/.test(id??'')||
    !Number.isSafeInteger(usage?.output_tokens)||usage.output_tokens<1||usage.output_tokens>output||
    !Number.isSafeInteger(usage?.input_tokens)||usage.input_tokens<1||usage.input_tokens>promptBytes+512||
    !['default','standard'].includes(raw.service_tier??'default'))throw Error('unverified_receipt');
 if(raw.status!=='completed')throw Error('incomplete_response');
 const text=raw.output_text??raw.output?.filter(x=>x.type==='message').flatMap(x=>x.content).filter(x=>x.type==='output_text'||x.type==='text').map(x=>x.text).join('');
 if(typeof text!=='string'||!text.trim())throw Error('invalid_response');
 const picks=parsePicks(text,rows,receipt);
 const receiptBody={datePT:target,provider:'openai',slot,requested:model,actual:raw.model,providerResponseId:id,usage,startedAt:iso(began),receivedAt:iso(receipt),
    manifestSha256:fixtureDigest,requestedFixtureIds:rows.map(r=>r.fixtureId),picks,output:text,providerRaw:raw};
 const encrypted=execFileSync('openssl',['cms','-encrypt','-binary','-outform','DER','-aes-256-cbc',new URL('./receipt.crt',import.meta.url).pathname],
     {input:JSON.stringify(receiptBody),maxBuffer:2000000});
 console.log('DESK_ENCRYPTED_RECEIPT '+encrypted.toString('base64'));
 console.log('Validated '+picks.length+'/'+rows.length+' exact Dot pregame picks before cutoff');
}
function test(){
 const rows=fixedManifest(),now=Date.parse('2026-12-09T17:15:00Z'),p=plan(rows.filter(r=>Date.parse(r.startsAt)>now+120000),now);
 assert.equal(p.jobs[0].ids[0],priority);
 assert.equal(p.jobs.length,6);assert.equal(p.maxReservedCents,96);assert.ok(p.jobs.every(j=>j.promptBytes<=promptBytes));
 const body=shape([rows[0]]);assert.equal(Object.hasOwn(body,'prompt_cache_options'),false);assert.equal(body.service_tier,'default');
 const r=rows.find(f=>f.fixtureId===priority),good=JSON.stringify([[r.fixtureId,r.home,60,65,'Verified evidence edge']]);
 assert.equal(parsePicks(good,[r],now).length,1);assert.equal(parsePicks(good,[r],Date.parse(r.startsAt)).length,0);
 assert.equal(parsePicks(JSON.stringify([...JSON.parse(good),...JSON.parse(good)]),[r],now).length,0);
 assert.throws(runnerGate);
 console.log('Dot-only offline guards passed; no provider was called.');
}
async function main(){
 const cmd=process.argv[2];
 if(cmd==='--test')return test();
 if(cmd==='--offline-plan'){
  const a=readFileSync(process.argv[3],'utf8'),b=JSON.parse(readFileSync(process.argv[4],'utf8')),now=Date.now();
  return console.log(JSON.stringify(plan(publicInputs(a,b,now),now)));
 }
 if(cmd==='--live-plan'){
  runnerGate();
  const rows=await livePicks();return console.log(JSON.stringify(plan(rows,Date.now())));
 }
 if(cmd==='--collect')return collect();
 throw Error('invalid_arguments');
}
main().catch(e=>{const code=/^(one_off_authorization_required|fixture_coverage_changed|fixture_identity_changed|live_source_unavailable|live_source_oversized|schedule_changed_during_read|forecast_day_closed|prompt_budget_limit|one_dollar_reservation_exceeded|missing_environment_key|provider_transport|provider_http_\d{3}|unverified_receipt|incomplete_response|invalid_response|invalid_arguments)$/.test(e.message)?e.message:'plan_or_receipt_invalid';console.error(code);process.exitCode=1;});
