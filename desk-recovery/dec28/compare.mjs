// Owner's December 28 single pregame comparison. No filing, settlement or trade writer.
// Do not log actual responses or key material. Only the owner can open the archive.
import {mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {createWriter} from '../../scripts/desk-autopilot/driver.mjs';
import {enrichEvidence} from '../../scripts/desk-autopilot/picks/evidence.mjs';
import {discoverSlate} from '../../scripts/desk-autopilot/picks/fixtures.mjs';
import {PROVIDERS,KEYS,planBatches,quoteBatch,collectBatch} from '../../scripts/desk-autopilot/picks/collect.mjs';
import {PRICES} from '../../scripts/desk-autopilot/picks/prices.mjs';
const day='2026-12-28';
// Only rejected, fully metered Dot rows in run 52341857326. No accepted calls.
const repair=["ncaam-espn-401926866","ncaam-espn-401926861","nhl-espn-401893016","ncaam-espn-401906799","ncaam-espn-401911530","ncaam-espn-401924726"];
export const manualComparison=()=>process.env.GITHUB_REPOSITORY==='michaelperry/watchthedesk'&&
  process.env.GITHUB_REF==='refs/heads/main'&&process.env.GITHUB_ACTOR==='michaelperry'&&
  process.env.GITHUB_TRIGGERING_ACTOR==='michaelperry'&&process.env.GITHUB_EVENT_NAME==='workflow_dispatch'&&
  process.env.DESK_MODE==='picks'&&process.env.GITHUB_RUN_ATTEMPT==='1'&&process.env.GITHUB_RUN_NUMBER==='2'&&
  Date.now()<Date.parse('2026-12-28T18:00:00Z')&&Date.now()>Date.parse('2026-12-28T16:50:00Z');
const cert=fileURLToPath(new URL('./comparison.crt',import.meta.url));
function save(i,value){
  const data=execFileSync('openssl',['cms','-encrypt','-binary','-outform','DER','-aes-256-cbc',cert],{
    input:gzipSync(JSON.stringify(value)),env:{PATH:process.env.PATH},maxBuffer:4*1024*1024,stdio:['pipe','pipe','ignore']});
  mkdirSync('sealed',{recursive:true});
  writeFileSync('sealed/'+i+'.cms',data,{flag:'wx'});
}
export async function compare(){
  if(!manualComparison())throw Error('closed');
  const key=process.env.DESK_AUTOPILOT_SIGNING_KEY;
  const qa=(url,opt={})=>{
    const u=new URL(url);
    if(u.origin!=='https://watchthedesk.com'||!['/api/desk-autopilot/state','/api/desk-autopilot/forecast-record'].includes(u.pathname))throw Error('read only');
    return fetch(url,{...opt,redirect:'error',headers:{...opt.headers,'X-Desk-QA':'1'}});
  };
  const state=await createWriter({key,get:qa})('state',{day});
  if(!state.ok||state.day!==day||!Number.isSafeInteger(state.remainingPickCents)||state.remainingPickCents<1)throw Error('no authorized balance');
  const {fixtures}=await discoverSlate({datePT:day,identityKey:key,existing:state.fixtures});
  const games=fixtures.filter(f=>repair.includes(f.id)&&state.fixtures.some(g=>g.id===f.id&&g.state==='scheduled'&&g.identitySha256===f.identitySha256&&g.identitySignature===f.identitySignature)&&
    PROVIDERS.every(a=>state.picks.some(p=>p.fixtureId===f.id&&p.anchor===a&&p.away===f.awayCode&&p.home===f.homeCode&&!p.method)));
  if(!games.length||games.length>repair.length)throw Error('invalid comparison');
  const [studies,record]=await Promise.all([enrichEvidence(games),
    qa('https://watchthedesk.com/api/desk-autopilot/forecast-record',{signal:AbortSignal.timeout(12000)}).then(r=>r.json()).catch(()=>null)]);
  const rows=games.map((f,i)=>({...f,research:studies[i].research,evidenceAt:studies[i].evidenceAt,
    busySlate:true,single:['openai'],
    feedback:record?.strategy==='independent-v2'&&record.through===day?record.leagues?.[f.league]:undefined}));
  const tasks=planBatches({datePT:day,fixtures:rows,missing:{openai:rows.map(f=>f.id)}}).map((b,i)=>({...b,i,pricing:PRICES}));
  const budget=Math.min(900,state.remainingPickCents)*10000-5818943;
  if(budget<1||tasks.some(t=>t.provider!=='openai'||t.fixtures.length!==1||!repair.includes(t.fixtures[0].fixtureId)))throw Error('unexpected assessment');
  let spent=0,held=0,count=0;
  const pending=new Set(),blocked=new Set(),claimed=new Set();
  save('start',{games:rows.map(f=>[f.id,f.startsAt,f.awayCode,f.homeCode]),budget,at:new Date().toISOString()});
  console.log('Independent comparison. Eligible games:',rows.length,'Batches:',tasks.length);
  async function next(){
    while(tasks.length){
      const i=tasks.findIndex(x=>!pending.has(x.provider));
      if(i<0)return;
      const b=tasks.splice(i,1)[0],p=b.provider;
      if(blocked.has(p)||!process.env[KEYS[p]])continue;
      let q;
      try{q=quoteBatch(b);}catch{continue;}
      if(spent+held+q.maxCostMicros>budget)continue;
      const ids=b.fixtures.map(f=>p+'-'+f.fixtureId);
      if(ids.some(id=>claimed.has(id)))throw Error('duplicate');
      ids.forEach(id=>claimed.add(id));
      pending.add(p);held+=q.maxCostMicros;
      console.log('Comparison dispatch',b.i,p,ids.length,q.requestSha256,q.maxCostMicros);
      let raw,result,charge=q.maxCostMicros;
      try{
        result=await collectBatch({...b,...q,saveRawReceipt:async bytes=>{raw=bytes.toString('base64');}});
        charge=result.receipt.costMicros;
        count+=result.accepted.length;
      }catch(e){
        result={failure:/^[a-z_]{1,50}$/.test(e.code)?e.code:'unverified',receipt:e.receipt};
        blocked.add(p);
      }
      spent+=charge;held-=q.maxCostMicros;
      save(b.i,{result,raw,ids,charge,request:q});
      pending.delete(p);
      console.log('Comparison processed',b.i,p,result.accepted?.length??0,result.failure||'verified');
    }
  }
  await next();
  save('end',{spent,count,held,budget});
  console.log('Comparison finished',count,'forecasts, reserved cents',Math.ceil(spent/10000));
}

if(manualComparison())await compare().catch(()=>{console.error('Comparison stopped');process.exitCode=1;});else throw Error('closed');
