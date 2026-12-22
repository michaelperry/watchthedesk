import {readFileSync, writeFileSync, mkdtempSync, rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

export const MODEL = 'grok-4.7';
const validId = (v) => typeof v === 'string' && /^[a-z0-9-]{1,90}$/i.test(v);
const parseDate = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\dT.*Z$/.test(v) ? Date.parse(v) : NaN;
const usable = (s,n) => typeof s === 'string' && s.trim().length > 0 && s.length<=n && !/[<>\x00-\x1f]/.test(s);
const pacific = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',dateStyle:'short'});
const dayOf = (ms) => pacific.format(ms);
const errors = new Set(['timeout','transport','rate_limited','provider_5xx','auth','provider_rejected','bad_receipt','incomplete','malformed']);
const stopErrors = new Set(['auth','provider_rejected','bad_receipt']);
const angles = Object.freeze({
  attack:'I expect that to matter for scoring.',
  defense:'I expect that to matter for limiting scoring.',
  possession:'I think extra possessions could decide it.',
  uncertainty:'That is the factor I would watch most closely.',
});
const batches = (a,n) => Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n));

export function validateManifest(input) {
  if (!input || !/^\d{4}-\d\d-\d\d$/.test(input.date) || !Number.isFinite(parseDate(input.date+'T12:00:00Z')) ||
      !Array.isArray(input.fixtures) || input.fixtures.length<1 || input.fixtures.length>200) throw Error('invalid-manifest');
  const seen=new Set();
  return input.fixtures.map(f=>{
    const {id,away,home,start,cutoff=start,evidence=[],state='eligible'}=f??{};
    const tip=parseDate(start), deadline=parseDate(cutoff);
    if(!validId(id)||seen.has(id)||!usable(away,80)||!usable(home,80)||away===home||
      !Number.isFinite(tip)||!Number.isFinite(deadline)||deadline>tip||dayOf(tip)!==input.date||
      !['eligible','hold','filed'].includes(state)||!Array.isArray(evidence)||evidence.length>10) throw Error('invalid-fixture');
    seen.add(id);
    const keys=new Set();
    const facts=evidence.map(e=>{
      const sources=e?.sources??[e?.source];
      if(!validId(e?.id)||keys.has(e.id)||!usable(e.text,175)||!Array.isArray(sources)||sources.length<1||sources.length>8||sources.some(v=>typeof v!=='string'||!/^https:\/\/\S+$/.test(v)||v.length>400))
        throw Error('invalid-evidence');
      keys.add(e.id);
      return {id:e.id,text:e.text.trim(),sources:[...new Set(sources)]};
    });
    return {id,away,home,tip,deadline,facts,state};
  });
}

export async function collect(input,{request,archive,now=Date.now,maxCalls=0,batchSize=4,minLeadMs=135000}={}) {
  const rows=validateManifest(input);
  if(!Number.isInteger(maxCalls)||maxCalls<0||maxCalls>80||!Number.isInteger(batchSize)||batchSize<1||batchSize>4||
     !Number.isFinite(minLeadMs)||minLeadMs<0||typeof request!=='function'||typeof archive!=='function') throw Error('invalid-run-config');
  const states=new Map(rows.map(f=>[f.id,{fixtureId:f.id,status:f.state==='filed'?'already_filed':
    f.state==='hold'?'classification_hold':f.facts.length===0?'evidence_missing':'pending',attempts:0}]));
  let calls=0, halted=null;
  const run=async (fixtures)=>{
    const active=[];
    for(const f of fixtures) {
      const s=states.get(f.id);
      if(now()+minLeadMs>=f.deadline){s.lastStatus=s.status;s.status='cutoff';}
      else if(halted||calls>=maxCalls){s.lastStatus=s.status;s.status=halted?'provider_blocked':'call_budget';}
      else active.push(f);
    }
    if(!active.length)return;
    const began=now();
    for(const f of active) states.get(f.id).attempts++;
    calls++;
    let receipt;
    try { receipt=await request(active.map(({id,away,home,facts,deadline})=>({id,away,home,facts,deadline})), {retry:active.length===1&&states.get(active[0].id).attempts===2}); }
    catch(e){
      const status=errors.has(e?.message)?e.message:'transport';
      if(stopErrors.has(status)) halted=status;
      for(const f of active) states.get(f.id).status=status;
      return;
    }
    const stamp=parseDate(receipt?.stamp);
    if(receipt?.model!==MODEL || typeof receipt.id!=='string' || !receipt.id || !Number.isFinite(stamp) || stamp<began || stamp>now()){
      halted='bad_receipt';
      for(const f of active) states.get(f.id).status='bad_receipt';
      return;
    }
    const picks=[];
    const array=Array.isArray(receipt.output)?receipt.output:null;
    const hasUnexpected=array?.some(x=>!Array.isArray(x)||!active.some(f=>f.id===x[0]));
    for(const f of active) {
      const s=states.get(f.id);
      if(stamp>=f.deadline){s.status='cutoff';continue;}
      if(!array){s.status='malformed';continue;}
      const matches=array.filter(x=>Array.isArray(x)&&x[0]===f.id);
      if(matches.length===0){s.status=hasUnexpected?'wrong_fixture':'omitted';continue;}
      if(matches.length!==1){s.status='duplicate';continue;}
      const [,awayScore,homeScore,factId,angle]=matches[0];
      if(matches[0].length!==5 || ![awayScore,homeScore].every(v=>Number.isInteger(v)&&v>=0&&v<=200)||awayScore===homeScore){
        s.status='invalid_pick';continue;
      }
      const fact=f.facts.find(e=>e.id===factId);
      if(!fact||typeof angle!=='string'||!Object.hasOwn(angles,angle)){s.status='unsupported_rationale';continue;}
      picks.push({fixtureId:f.id,away:f.away,home:f.home,winner:awayScore>homeScore?f.away:f.home,awayScore,homeScore,
        reason:fact.text+' '+angles[angle],sources:fact.sources,receivedAt:receipt.stamp});
    }
    await archive({...receipt,provider:'grok',picks,requestedFixtureIds:active.map(f=>f.id)});
    for(const p of picks) states.get(p.fixtureId).status='verified_new';
  };
  const pending=rows.filter(f=>states.get(f.id).status==='pending').sort((a,b)=>a.deadline-b.deadline);
  // Try every bounded initial batch before spending the remaining budget on missing pairs.
  for(const group of batches(pending,batchSize)) await run(group);
  const retryable=new Set(['timeout','transport','rate_limited','provider_5xx','incomplete','malformed',
    'wrong_fixture','omitted','duplicate','invalid_pick','unsupported_rationale']);
  for(const f of pending) {
    const s=states.get(f.id);
    if(s.attempts===1&&retryable.has(s.status)){
      s.firstStatus=s.status;
      await run([f]);
    }
  }
  const outcomes=[...states.values()];
  const eligible=rows.filter(f=>f.state!=='hold').length;
  const verified=outcomes.filter(x=>['already_filed','verified_new'].includes(x.status)).length;
  return {date:input.date,eligible,verified,complete:eligible>0&&eligible===verified,calls,halted,
    holds:rows.length-eligible,missing:outcomes.filter(x=>!['already_filed','verified_new','classification_hold'].includes(x.status)),outcomes};
}

export async function requestGrok(fixtures,{retry},{key,fetchFn=fetch,clock=Date.now}={}) {
  const input=JSON.stringify(fixtures.map(({id,away,home,facts})=>({id,away,home,evidence:facts.map(({id,text})=>({id,text}))})));
  const prompt='Give one independent sports forecast per listed fixture. Respond with a JSON array only: each entry is [fixture ID, away score integer, home score integer, evidence ID from that fixture, angle]. Angle must be attack, defense, possession or uncertainty. No ties. Do not write free-text facts or suggest wagers. If the evidence is truly insufficient omit only the affected fixture. '+(retry?'Exactly one fixture is requested; include its exact ID if you can support a prediction. ':'')+input;
  if(Buffer.byteLength(prompt)>14000)throw Error('provider_rejected');
  let r,raw;
  try{
    r=await fetchFn('https://api.x.ai/v1/responses',{method:'POST',headers:{authorization:'Bearer '+key,'content-type':'application/json'},
      body:JSON.stringify({model:MODEL,reasoning:{effort:'low'},max_output_tokens:2500,input:prompt}),
      redirect:'error',signal:AbortSignal.timeout(125000)});
    if(r.ok) raw=await r.text();
  } catch(e){throw Error(e?.name==='TimeoutError'?'timeout':'transport');}
  if(r.status===401||r.status===403)throw Error('auth');
  if(r.status===429)throw Error('rate_limited');
  if(r.status===408)throw Error('timeout');
  if(r.status>=500)throw Error('provider_5xx');
  if(!r.ok)throw Error('provider_rejected');
  const stamp=new Date(clock()).toISOString();
  let body;
  try{body=JSON.parse(raw);}catch{throw Error('malformed');}
  const id=r.headers.get('request-id')||r.headers.get('x-request-id')||body?.id;
  if(body?.model!==MODEL||!id||!body.usage)throw Error('bad_receipt');
  if(body.status!=='completed')throw Error('incomplete');
  const outputText=(Array.isArray(body.output)?body.output:[]).filter(x=>x?.type==='message')
    .flatMap(x=>Array.isArray(x.content)?x.content:[]).filter(x=>x?.type==='output_text').map(x=>x.text).join('');
  let output=null;
  try{output=JSON.parse(outputText);}catch{}
  return {model:body.model,id,stamp,output,raw};
}

export function fromEvidencePacket(packet, filedIds=[]) {
  if(!Array.isArray(packet?.fixtures)||!Array.isArray(filedIds)||!filedIds.every(validId)) throw Error('invalid-packet');
  const ids=new Set(filedIds);
  const oneSide=(items,side)=>(Array.isArray(items)?items:[])
    .filter(x=>usable(x?.text,175)&&((Array.isArray(x.sources)&&x.sources.length)||typeof x.source==='string'))
    .slice(0,4).map((x,i)=>({id:side+'-'+(i+1),text:x.text,sources:x.sources??[x.source]}));
  const output={date:packet.day,fixtures:packet.fixtures.map(f=>{
    const away=oneSide(f.evidence?.away,'away'),home=oneSide(f.evidence?.home,'home');
    return {id:f.id,away:f.awayCode||f.away,home:f.homeCode||f.home,start:f.startsAt,cutoff:f.cutoff??f.filingCutoff??f.startsAt,
      state:f.classification!=='eligible'?'hold':ids.has(f.id)?'filed':'eligible',
      evidence:away.length&&home.length?[...away,...home]:[]};
  })};
  validateManifest(output);
  return output;
}

async function cli(){
  const arg=process.argv[2];
  if(arg==='--build-manifest' && (process.argv.length===4||process.argv.length===5)){
    const read=p=>JSON.parse(readFileSync(p,'utf8'));
    console.log(JSON.stringify(fromEvidencePacket(read(process.argv[3]),process.argv[4]?read(process.argv[4]):[])));
    return;
  }
  if(process.argv.length!==3||!arg) throw Error('missing-manifest');
  const input=JSON.parse(readFileSync(arg,'utf8'));
  validateManifest(input);
  const key=process.env.XAI_API_KEY;
  const cert=process.env.DESK_RECEIPT_CERT;
  const limit=Number(process.env.DESK_GROK_MAX_CALLS??0);
  if(!key||!cert||!Number.isInteger(limit)||limit<1||limit>80)throw Error('missing-runtime-config');
  const dir=mkdtempSync(join(tmpdir(),'desk-grok-'));
  try{
    const path=join(dir,'receipt.crt');writeFileSync(path,cert,{mode:0o600});
    // Validate the receipt destination before making any paid request.
    execFileSync('openssl',['x509','-in',path,'-noout','-checkend','0'],{stdio:'ignore'});
    const result=await collect(input,{maxCalls:limit,request:(f,o)=>requestGrok(f,o,{key}),archive:async receipt=>{
      const encrypted=execFileSync('openssl',['cms','-encrypt','-binary','-outform','DER','-aes-256-cbc',path],
        {input:JSON.stringify(receipt),stdio:['pipe','pipe','ignore']});
      console.log('DESK_ENCRYPTED_RECEIPT '+encrypted.toString('base64'));
    }});
    console.log('DESK_GROK_COVERAGE '+JSON.stringify(result));
    if(!result.complete) process.exitCode=2;
  }finally{rmSync(dir,{recursive:true,force:true});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  cli().catch(()=>{console.error('Grok coverage stopped before a report could be verified.');process.exitCode=1;});
