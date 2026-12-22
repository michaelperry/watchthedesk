import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {models,prompt,verifyBallot} from './scorecard.mjs';
const spec={
 dot:['OPENAI_API_KEY','https://api.openai.com/v1/responses'],
 grok:['XAI_API_KEY','https://api.x.ai/v1/responses'],
 muse:['MUSE_API_KEY','https://api.meta.ai/v1/responses'],
 claude:['ANTHROPIC_API_KEY','https://api.anthropic.com/v1/messages'],
 neon:['GEMINI_API_KEY','https://generativelanguage.googleapis.com/v1beta/models/gemini-4-neon:generateContent']
};
const sha=x=>createHash('sha256').update(x).digest('hex');
const seal='Sentinel_714eefc5c5688191bf97e06666ab3a39';
const max=1200, ceilingByAnchor={dot:20,grok:20,muse:20,claude:20,neon:20};
const sum=Object.values(ceilingByAnchor).reduce((a,b)=>a+b,0);
const bytes=readFileSync(new URL('slate.json',import.meta.url)),s=JSON.parse(bytes);
const digest=sha(bytes), p=prompt(s);
function plans(){
 assert.ok(Buffer.byteLength(p)<2600&&sum<=100&&s.fixtures.length===8);
 const a=Object.keys(spec).map(anchor=>{
  const model=models[anchor];
  const b=anchor==='claude'?{model,max_tokens:max,thinking:{type:'adaptive'},output_config:{effort:'low'},messages:[{role:'user',content:p}]}:anchor==='neon'?{contents:[{parts:[{text:p}]}],generationConfig:{maxOutputTokens:max,thinkingConfig:{thinkingLevel:'LOW'},responseMimeType:'application/json'}}:{model,max_output_tokens:max,reasoning:{effort:'low'},input:p,store:false,...(anchor==='dot'?{service_tier:'default'}:{})};
  return {anchor,body:JSON.stringify(b),reserveCents:ceilingByAnchor[anchor]};
 });
 assert.equal(a.length,5);
 assert.ok(a.every(x=>Buffer.byteLength(x.body)<3200));
 return a;
}
async function collect({anchor,body}){
 const [key,endpoint]=spec[anchor], value=process.env[key];if(!value)return {anchor,status:'missing_key'};
 const headers=anchor==='claude'?{'x-api-key':value,'anthropic-version':'2023-06-01'}:anchor==='neon'?{'x-goog-api-key':value}:{Authorization:'Bearer '+value};
 try{
  if(Date.now()>=Math.min(...s.fixtures.map(f=>Date.parse(f.startsAt)))-180000)return {anchor,status:'closed'};
  const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',...headers},body,signal:AbortSignal.timeout(70000),redirect:'error'});
  if(!r.ok)return {anchor,status:'http_'+r.status};
  const d=await r.json();const receivedAt=Date.now();
  const receipt=anchor==='claude'?d.stop_reason==='end_turn':anchor==='neon'?d.candidates?.[0]?.finishReason==='STOP':d.status==='completed';
  if(!receipt)return {anchor,status:'incomplete_response'};
  const bodyText=anchor==='claude'?d.content?.filter(x=>x.type==='text').map(x=>x.text).join(''):anchor==='neon'?d.candidates?.[0]?.content?.parts?.filter(x=>!x.thought).map(x=>x.text).join(''):d.output_text??d.output?.filter(x=>x.type==='message').flatMap(x=>x.content??[]).filter(x=>x.type==='output_text'||x.type==='text').map(x=>x.text).join('');
  const usage=anchor==='neon'?d.usageMetadata:d.usage,servedModel=anchor==='neon'?d.modelVersion:d.model,attemptId=anchor==='neon'?d.responseId:r.headers.get('request-id')??r.headers.get('x-request-id')??d.id;
  return {anchor,status:'accepted',receivedAt,attemptId,usage,ballot:verifyBallot({s,anchor,body:bodyText,receivedAt,attemptId,servedModel,usage})};
 }catch{return {anchor,status:'unverified_or_transport'};}
}
const args=plans();
if(process.argv[2]==='--plan'){
 console.log(JSON.stringify({digest,requests:args.map(x=>({anchor:x.anchor,wireBytes:Buffer.byteLength(x.body),reservedCents:x.reserveCents})),simulatedMoneyOnly:true,liveRequests:0}));process.exit(0);
}
assert.equal(process.argv[2],'--approved');
assert.match(seal,/^Sentinel_[a-f0-9]{32}$/);
assert.equal(process.env.DESK_APPROVAL_REF,seal);
assert.equal(process.env.DESK_SLATE_DIGEST,digest);
for(const [k,v] of Object.entries({GITHUB_REPOSITORY:'michaelperry/watchthedesk',GITHUB_REF:'refs/heads/main',GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_RUN_ATTEMPT:'1',GITHUB_RUN_NUMBER:'1',GITHUB_ACTOR:'michaelperry',GITHUB_TRIGGERING_ACTOR:'michaelperry'}))assert.equal(process.env[k],v);
assert.ok(process.env.GITHUB_RUN_ID&&Date.now()-Date.parse(s.capturedAt)<45*60000&&Date.now()<Date.parse('2026-12-11T01:15:00Z'));
assert.ok(s.fixtures.every(f=>Date.parse(f.startsAt)>Date.now()+180000));
readFileSync(new URL('receipt.crt',import.meta.url));
const results=await Promise.all(args.map(collect));
const encrypted=execFileSync('openssl',['cms','-encrypt','-binary','-outform','DER','-aes-256-cbc',fileURLToPath(new URL('receipt.crt',import.meta.url))],{input:JSON.stringify({digest,results}),maxBuffer:100000});
console.log('DESK_SIM_PAPER_RECEIPT '+encrypted.toString('base64'));
console.log(JSON.stringify(results.map(({anchor,status})=>({anchor,status}))));
if(results.some(r=>r.status!=='accepted'))process.exitCode=1;
