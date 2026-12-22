import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const here=path.dirname(fileURLToPath(import.meta.url));
const cfg={
 openai:{key:'OPENAI_API_KEY',url:'https://api.openai.com/v1/responses',model:'gpt-6.2-astra'},
 grok:{key:'XAI_API_KEY',url:'https://api.x.ai/v1/responses',model:'grok-4.7'},
 muse:{key:'MUSE_API_KEY',url:'https://api.meta.ai/v1/responses',model:'muse-wonder-1.0'},
 claude:{key:'ANTHROPIC_API_KEY',url:'https://api.anthropic.com/v1/messages',model:'claude-fable-5-2'},
 neon:{key:'GEMINI_API_KEY',url:'https://generativelanguage.googleapis.com/v1beta/models/gemini-4-neon:generateContent',model:'gemini-4-neon'},
};
const stamp = x=>new Date(x).toISOString();
const day = x=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(x));
const utc=x=>typeof x==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(x) ? Date.parse(x) : NaN;
const hash=x=>createHash('sha256').update(x).digest('hex');
const readManifest=()=>{
 const raw=fs.readFileSync(path.join(here,'fixtures.json'));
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
    r.away===r.home||!Number.isFinite(utc(r.startsAt))||day(utc(r.startsAt))!==m.datePT||!Array.isArray(r.facts)||r.facts.length<2||
    !r.facts.every(f=>typeof f==='string'&&f.length>0&&f.length<800)||!r.sources?.length||!r.sources.every(x=>typeof x==='string'&&x.startsWith('https://')))
   throw Error('invalid_manifest_fixture');
 }
 if(missing!==null)assert(Object.keys(missing).every(p=>p in cfg)&&Object.values(missing).every(ids=>Array.isArray(ids)&&ids.every(id=>m.fixtures.some(r=>r.fixtureId===id))));
 const pre=m.fixtures.filter(x=>utc(x.startsAt)>now+120000).sort((a,b)=>a.startsAt.localeCompare(b.startsAt)||a.fixtureId.localeCompare(b.fixtureId));
 return Object.keys(cfg).flatMap(p=>{
  const set=missing===null?null:new Set(missing[p]??[]);
  const ready=pre.filter(x=>!set||set.has(x.fixtureId));
  const feature=ready.filter(r=>r.fixtureId==='0022600380');
  const others=ready.filter(r=>r.league==='NBA'&&r.fixtureId!=='0022600380');
  return [feature,...Array.from({length:Math.ceil(others.length/4)},(_,i)=>others.slice(i*4,i*4+4)),ready.filter(r=>r.league==='NHL')].flatMap((fixtures,slot)=>fixtures.length?[{provider:p,slot,fixtures}]:[]);
 }).sort((a,b)=>a.slot-b.slot || a.provider.localeCompare(b.provider));
}
function parse(s,rows,received) {
 const all=JSON.parse(s.trim().replace(/^```(?:json)?\s*|\s*```$/gi,'').trim());
 if(!Array.isArray(all)||all.length>rows.length*2)throw Error('invalid_response');
 const f=new Map(rows.map(r=>[r.fixtureId,r])), seen=new Map();
 for(const a of all)if(Array.isArray(a))seen.set(a[0],(seen.get(a[0])??0)+1);
 return all.flatMap(a=>{
  if(!Array.isArray(a)||a.length!==5)return [];
  const [fixtureId,winner,awayScore,homeScore,reason]=a,r=f.get(fixtureId);
  if(!r||seen.get(fixtureId)!==1||utc(r.startsAt)<=received||
     ![awayScore,homeScore].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=200)||awayScore===homeScore||
     winner!==(awayScore>homeScore?r.away.trim():r.home.trim())||typeof reason!=='string'||!reason.trim()||reason.length>230||/[<>\u0000-\u001f]/.test(reason))return [];
  return [{fixtureId,away:r.away,home:r.home,winner:awayScore>homeScore?r.away:r.home,awayScore,homeScore,reason:reason.trim(),startsAt:r.startsAt,receivedAt:stamp(received),sources:r.sources}];
 });
}
function validateOwnRun(now) {
 const expected={GITHUB_REPOSITORY:'michaelperry/watchthedesk',GITHUB_REF:'refs/heads/main',
 GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_ACTOR:'michaelperry',GITHUB_TRIGGERING_ACTOR:'michaelperry',
 GITHUB_RUN_ATTEMPT:'1',GITHUB_RUN_NUMBER:'1'};
 if(Object.keys(expected).some(key=>process.env[key]!==expected[key])||
    !/^\d+$/.test(process.env.GITHUB_RUN_ID??'')||day(now)!=='2026-12-16'||
    now<Date.parse('2026-12-16T11:23:00Z')||now>=Date.parse('2026-12-16T23:45:00Z'))
  throw Error('one_wave_not_authorized');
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
 const {m,digest}=readManifest(), now=Date.now(), cmd=process.argv[2];
 const plan=makePlan(m,now);
 if(m.datePT!=='2026-12-16'||m.expectedFixtures!==17||plan.length>25||plan.some(j=>j.fixtures.length>4))throw Error('invalid_manifest');
 if(cmd==='--plan'){
  console.log(JSON.stringify({datePT:m.datePT,manifestSha256:digest,plannedAt:stamp(now),fixtures:m.fixtures.length,jobs:plan.map(j=>({provider:j.provider,slot:j.slot,ids:j.fixtures.map(r=>r.fixtureId)}))}));return;
 }
 if(cmd!=='--collect')throw Error('arguments');
 validateOwnRun(now);
 const provider=process.env.PROVIDER, job=cfg[provider];
 const locked=JSON.parse(process.env.DESK_EXECUTION_PLAN_JSON??'null');
 const planned=utc(locked?.plannedAt);
 assert(locked?.manifestSha256===digest&&locked.datePT===m.datePT&&planned<=now&&now-planned<=12*60000);
 const frozen=makePlan(m,planned);
 assert(JSON.stringify(frozen.map(j=>({provider:j.provider,slot:j.slot,ids:j.fixtures.map(r=>r.fixtureId)})))===JSON.stringify(locked.jobs));
 const slot=Number(process.env.SLOT);
 const selected=frozen.find(j=>j.provider===provider&&j.slot===slot);
 if(!selected||!job)throw Error('unknown_slot');
 const rows=selected.fixtures.filter(r=>utc(r.startsAt)>now+120000);
 if(!rows.length){console.log('No remaining pregame fixtures for this slot.');return;}
 const key=process.env[job.key];if(!key)throw Error('missing_environment_key');
 const prompt='Give independent straight-up winner and projected numeric score for each eligible pregame game, using only given facts. Do not browse, make wager recommendations or invent facts. Listed code is exact; no ties. Include every game with a defensible lean and omit only truly unsupported games. Return JSON array of [fixtureId,winnerCode,awayScore,homeScore,reason<=220 chars]. Inputs [fixtureId,away,home,UTC start,league,verified facts]:\n'+JSON.stringify(rows.map(r=>[r.fixtureId,r.away.trim(),r.home.trim(),r.startsAt,r.league,r.facts]));
 if(Buffer.byteLength(prompt)>4200)throw Error('prompt_size');
 const claude=provider==='claude',neon=provider==='neon';
 const headers=claude?{'x-api-key':key,'anthropic-version':'2023-06-01'}:neon?{'x-goog-api-key':key}:{authorization:'Bearer '+key};
 const body=claude?{model:job.model,max_tokens:1800,thinking:{type:'adaptive'},output_config:{effort:'low'},messages:[{role:'user',content:prompt}]}:neon?{contents:[{parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:2400,thinkingConfig:{thinkingLevel:'LOW'},responseMimeType:'application/json'}}:{model:job.model,max_output_tokens:2400,reasoning:{effort:'low'},input:prompt,store:false,...(provider==='openai'?{service_tier:'default'}:{})};
 const began=Date.now();
 const res=await fetch(job.url,{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(75000)}).catch(()=>{throw Error('provider_transport')});
 if(!res.ok)throw Error('provider_http_'+res.status);
 const raw=await res.json();const receipt=Date.now();
 const {served,id,text,usage}=receiptInfo(raw,res,provider,job.model);
 const picks=parse(text,rows,receipt);
 const counters=Object.fromEntries(Object.entries(usage).filter(([k,v])=>/^[a-zA-Z_]+$/.test(k)&&Number.isSafeInteger(v)&&v>=0));
 const encrypted=execFileSync('openssl',['cms','-encrypt','-binary','-outform','DER','-aes-256-cbc',path.join(here,'receipt.crt')],{input:JSON.stringify({datePT:m.datePT,provider,slot,requested:job.model,actual:served,providerResponseId:id,usage:counters,startedAt:stamp(began),receivedAt:stamp(receipt),manifestSha256:digest,runId:process.env.GITHUB_RUN_ID,commit:process.env.GITHUB_SHA,requestedFixtureIds:rows.map(r=>r.fixtureId),picks}),maxBuffer:500000});
 console.log('DESK_ENCRYPTED_RECEIPT '+encrypted.toString('base64'));
 console.log('Validated '+picks.length+'/'+rows.length+' exact pregame picks');
}
main().catch(e=>{console.error(/^(arguments|invalid_manifest|invalid_manifest_fixture|one_wave_not_authorized|unknown_slot|missing_environment_key|prompt_size|provider_transport|provider_http_\d{3}|unverified_receipt|incomplete_response|invalid_response)$/.test(e.message)?e.message:'invalid_plan_or_receipt');process.exitCode=1;});
