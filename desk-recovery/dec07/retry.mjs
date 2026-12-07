import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const here=path.dirname(fileURLToPath(import.meta.url));
const cfg={
 muse:{key:'MUSE_API_KEY',url:'https://api.meta.ai/v1/responses',model:'muse-wonder-1.0'},
 claude:{key:'ANTHROPIC_API_KEY',url:'https://api.anthropic.com/v1/messages',model:'claude-fable-5-2'}
};
const scope={
 muse:['ncaam-ncaa-6653756','ncaam-ncaa-6654109','0022601214','ncaam-ncaa-6653397'],
 claude:['ncaam-ncaa-6649230','ncaam-ncaa-6654485','ncaam-ncaa-6653756','ncaam-ncaa-6654109','0022601214','0022601215','ncaam-ncaa-6653397','nfl-2026-13-dal-sea']
};
const stamp = x=>new Date(x).toISOString();
const day = x=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(x));
const utc=x=>typeof x==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(x) ? Date.parse(x) : NaN;
const hash=x=>createHash('sha256').update(x).digest('hex');
const readManifest=()=>{
 const raw=fs.readFileSync(path.join(here,'monday-manifest.json'));
 return {raw,m:JSON.parse(raw),digest:hash(raw)};
};
function makePlan(m,now,missing=null) {
 if(!m || !/^\d{4}-\d\d-\d\d$/.test(m.datePT)||!Array.isArray(m.fixtures)||
    m.fixtures.length<1||m.fixtures.length>150||m.expectedFixtures!==m.fixtures.length||
    new Set(m.fixtures.map(r=>r.fixtureId)).size!==m.fixtures.length||
    !Number.isFinite(utc(m.observedAt))||utc(m.observedAt)>now||now-utc(m.observedAt)>86400000)
  throw Error('invalid_manifest');
 for(const r of m.fixtures){
  if(!/^[A-Za-z0-9._-]{3,80}$/.test(r.fixtureId)||![r.away,r.home].every(x=>typeof x==='string'&&/^[A-Z0-9 .&-]{1,30}$/.test(x))||
    r.away===r.home||!Number.isFinite(utc(r.startsAt))||day(utc(r.startsAt))!==m.datePT||!Array.isArray(r.facts)||r.facts.length<3||
    !r.facts.every(f=>typeof f==='string'&&f.length>0&&f.length<800)||!r.sources?.length||!r.sources.every(x=>typeof x==='string'&&x.startsWith('https://')))
   throw Error('invalid_manifest_fixture');
 }
 if(missing!==null)assert(Object.keys(missing).every(p=>p in cfg)&&Object.values(missing).every(ids=>Array.isArray(ids)&&ids.every(id=>m.fixtures.some(r=>r.fixtureId===id))));
 const pre=m.fixtures.filter(x=>utc(x.startsAt)>now+120000).sort((a,b)=>a.startsAt.localeCompare(b.startsAt)||a.fixtureId.localeCompare(b.fixtureId));
 return Object.keys(cfg).flatMap(p=>{
  const set=missing===null?null:new Set(missing[p]??[]);
  const ready=pre.filter(x=>!set||set.has(x.fixtureId));
  return Array.from({length:Math.ceil(ready.length/7)},(_,slot)=>({provider:p,slot,fixtures:ready.slice(7*slot,7*slot+7)}));
 });
}
function parse(s,rows,received) {
 const all=JSON.parse(s.trim().replace(/^```(?:json)?\s*|\s*```$/gi,'').trim());
 if(!Array.isArray(all)||all.length>rows.length*2)throw Error('invalid_response');
 const f=new Map(rows.map(r=>[r.fixtureId,r])), seen=new Map();
 for(const a of all)if(Array.isArray(a))seen.set(a[0],(seen.get(a[0])??0)+1);
 return all.flatMap(a=>{
  if(!Array.isArray(a)||a.length!==6)return [];
  const [fixtureId,awayCode,awayScore,homeCode,homeScore,reason]=a,r=f.get(fixtureId);
  if(!r||awayCode!==r.away||homeCode!==r.home)return [];
  const winner=awayScore>homeScore?awayCode:homeCode;
  if(!r||seen.get(fixtureId)!==1||utc(r.startsAt)<=received||
     ![awayScore,homeScore].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=200)||awayScore===homeScore||
     winner!==(awayScore>homeScore?r.away:r.home)||typeof reason!=='string'||!reason.trim()||reason.length>230||/[<>\u0000-\u001f]/.test(reason))return [];
  return [{fixtureId,away:r.away,home:r.home,winner,awayScore,homeScore,reason:reason.trim(),startsAt:r.startsAt,receivedAt:stamp(received),sources:r.sources}];
 });
}
function validateOneWave(m,plan,now) {
 if(process.env.GITHUB_REPOSITORY!=='michaelperry/watchthedesk'||process.env.GITHUB_REF!=='refs/heads/main'||
   process.env.GITHUB_EVENT_NAME!=='push'||process.env.GITHUB_ACTOR!=='michaelperry'||
   process.env.GITHUB_TRIGGERING_ACTOR!=='michaelperry'||process.env.GITHUB_RUN_ATTEMPT!=='1'||
   process.env.GITHUB_RUN_NUMBER!=='1'||!process.env.GITHUB_RUN_ID||
   m.datePT!=='2026-12-07'||day(now)!==m.datePT||now>=Date.parse('2026-12-07T18:00:00Z')||
   plan.length>3||plan.some(j=>j.slot>1||j.fixtures.length>7)||
   plan.reduce((n,j)=>n+j.fixtures.length,0)>12) throw Error('one_wave_not_authorized');
}
function receiptInfo(raw,res,provider,requested){
 const claude=provider==='claude',neon=provider==='neon';
 const served=neon?raw.modelVersion:raw.model, usage=neon?raw.usageMetadata:raw.usage;
 const id=neon?raw.responseId:res.headers.get('request-id')||res.headers.get('x-request-id')||raw.id;
 if(served!==requested||typeof id!=='string'||!id.trim()||!usage||typeof usage!=='object'||!Object.values(usage).some(x=>Number.isSafeInteger(x)&&x>0))
  throw Error('unverified_receipt');
 if(!(neon?raw.candidates?.[0]?.finishReason==='STOP':claude?raw.stop_reason==='end_turn':raw.status==='completed'))throw Error('incomplete_response');
 const text=neon?raw.candidates[0].content.parts.filter(x=>!x.thought).map(x=>x.text??'').join(''):claude?raw.content.filter(x=>x.type==='text').map(x=>x.text??'').join(''):raw.output_text??raw.output.filter(x=>x.type==='message').flatMap(x=>x.content).filter(x=>x.type==='output_text'||x.type==='text').map(x=>x.text??'').join('');
 if(!text?.trim())throw Error('invalid_response');
 return {served,usage,id,text};
}

async function main(){
 const cmd=process.argv[2];
 if(cmd==='--test')return test();
 const {m,digest}=readManifest(), now=Date.now();
 const missing=scope;
 const plan=makePlan(m,now,missing);
 if(cmd==='--one-wave-plan'){
  validateOneWave(m,plan,now);
  const live=JSON.parse(fs.readFileSync('live.json')).days.find(x=>x.day===m.datePT);
  assert(live);
  for(const j of plan)for(const f of j.fixtures){
    const game=live.games.find(x=>x.id===f.fixtureId);
    const anchor=j.provider==='muse'?'Muse':'Claude';
    assert(game&&Array.isArray(game.picks)&&!game.picks.some(x=>String(x.anchor??x.agent??x.name??x.id??'').toLowerCase()===anchor.toLowerCase()));
  }
  console.log(JSON.stringify({datePT:m.datePT,manifestSha256:digest,plannedAt:stamp(now),fixtures:m.fixtures.length,jobs:plan.map(j=>({provider:j.provider,slot:j.slot,ids:j.fixtures.map(r=>r.fixtureId)}))}));return;
 }
 if(cmd!=='--collect')throw Error('arguments');
 if(process.env.GITHUB_REPOSITORY!=='michaelperry/watchthedesk'||process.env.GITHUB_REF!=='refs/heads/main'||
   process.env.GITHUB_ACTOR!=='michaelperry'||process.env.GITHUB_TRIGGERING_ACTOR!=='michaelperry'||
   process.env.GITHUB_RUN_ATTEMPT!=='1'||!process.env.GITHUB_RUN_ID||process.env.GITHUB_RUN_NUMBER!=='1')
  throw Error('owner_first_dispatch_required');
 const provider=process.env.PROVIDER, job=cfg[provider];
 const locked=JSON.parse(process.env.DESK_EXECUTION_PLAN_JSON??'null');
 const planned=utc(locked?.plannedAt);
 assert(locked?.manifestSha256===digest&&locked.datePT===m.datePT&&planned<=now&&now-planned<=600000);
 const frozen=makePlan(m,planned,missing);
 validateOneWave(m,frozen,now);
 assert(JSON.stringify(frozen.map(j=>({provider:j.provider,slot:j.slot,ids:j.fixtures.map(r=>r.fixtureId)})))===JSON.stringify(locked.jobs));
 const slot=Number(process.env.SLOT);
 const selected=frozen.find(j=>j.provider===provider&&j.slot===slot);
 if(!selected||!job)throw Error('unknown_slot');
 const rows=selected.fixtures.filter(r=>utc(r.startsAt)>now+120000);
 if(!rows.length){console.log('No remaining pregame fixtures for this slot.');return;}
 const key=process.env[job.key];if(!key)throw Error('missing_environment_key');
 const prompt='For each game decide an independent score forecast using ONLY the supplied facts as evidence. No browsing, wagers, or invented facts. Reply ONLY with JSON rows [fixtureId, exactAwayCode, integerAwayPoints, exactHomeCode, integerHomePoints, reason<=200 characters]. Pair EACH team code with its own score; copy codes exactly in the listed order. Do not include a separate winner field: the higher score is the pick. No ties. A reason may be conditional. Omit if no defensible forecast. Example: input away VIS, home HME; if HME wins 105–101, row ["example","VIS",101,"HME",105,"Home rebounding is the edge."]. Games [fixtureId,away,home,UTC start,league,facts]:\n'+JSON.stringify(rows.map(r=>[r.fixtureId,r.away,r.home,r.startsAt,r.league,r.facts]));
 if(Buffer.byteLength(prompt)>6500)throw Error('prompt_size');
 const claude=provider==='claude',neon=provider==='neon';
 const headers=claude?{'x-api-key':key,'anthropic-version':'2023-06-01'}:neon?{'x-goog-api-key':key}:{authorization:'Bearer '+key};
 const body=claude?{model:job.model,max_tokens:2100,thinking:{type:'adaptive'},output_config:{effort:'low'},messages:[{role:'user',content:prompt}]}:neon?{contents:[{parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:3200,thinkingConfig:{thinkingLevel:'LOW'},responseMimeType:'application/json'}}:{model:job.model,max_output_tokens:2200,reasoning:{effort:'low'},input:prompt};
 const began=Date.now();
 const res=await fetch(job.url,{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(75000)}).catch(()=>{throw Error('provider_transport')});
 if(!res.ok)throw Error('provider_http_'+res.status);
 const raw=await res.json();const receipt=Date.now();
 const {served,id,text,usage}=receiptInfo(raw,res,provider,job.model);
 const picks=parse(text,rows,receipt);
 const encrypted=execFileSync('openssl',['cms','-encrypt','-binary','-outform','DER','-aes-256-cbc',path.join(here,'receipt.crt')],{input:JSON.stringify({datePT:m.datePT,provider,slot,requested:job.model,actual:served,providerResponseId:id,usage,startedAt:stamp(began),receivedAt:stamp(receipt),manifestSha256:digest,requestedFixtureIds:rows.map(r=>r.fixtureId),picks,output:text,providerRaw:raw}),maxBuffer:2000000});
 console.log('DESK_ENCRYPTED_RECEIPT '+encrypted.toString('base64'));
 console.log('Validated '+picks.length+'/'+rows.length+' exact pregame picks');
}
function test(){
 const t=Date.parse('2026-12-07T16:00:00Z');
 const row={fixtureId:'fixture-1',away:'VIS',home:'HME',startsAt:'2026-12-07T17:00:00Z',league:'NBA',facts:['A','B','venue'],sources:['https://example.org']};
 const req='[["fixture-1","VIS",101,"HME",105,"Test rationale"]]';
 assert.equal(parse(req,[row],t)[0].winner,'HME');
 assert.equal(parse(req,[row],Date.parse(row.startsAt)).length,0);
 assert.equal(parse('[["fixture-1","HME",105,"VIS",101,"Swapped"]]',[row],t).length,0);
 assert.equal(parse('[["fixture-1","VIS",105,"HME",105,"Tied"]]',[row],t).length,0);
 assert.equal(parse(JSON.stringify([...JSON.parse(req),...JSON.parse(req)]),[row],t).length,0);
 assert.deepEqual(Object.fromEntries(Object.entries(scope).map(([p,x])=>[p,x.length])),{muse:4,claude:8});
 console.log('Offline guardrails passed; no provider was called.');
}
main().catch(e=>{console.error(/^(arguments|no_eligible_fixtures|invalid_manifest|invalid_manifest_fixture|owner_first_dispatch_required|unverified_or_insufficient_shared_budget|one_wave_not_authorized|unknown_slot|missing_environment_key|prompt_size|provider_transport|provider_http_\d{3}|unverified_receipt|incomplete_response|invalid_response)$/.test(e.message)?e.message:'invalid_plan_or_receipt');process.exitCode=1;});
