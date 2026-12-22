import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const config={
  grok:['XAI_API_KEY','https://api.x.ai/v1/responses','grok-4.7'],
  muse:['MUSE_API_KEY','https://api.meta.ai/v1/responses','muse-wonder-1.0'],
  claude:['ANTHROPIC_API_KEY','https://api.anthropic.com/v1/messages','claude-fable-5-2'],
  neon:['GEMINI_API_KEY','https://generativelanguage.googleapis.com/v1beta/models/gemini-4-neon:generateContent','gemini-4-neon']
};
const floor=Date.parse('2026-12-05T08:00:00Z'), ceil=Date.parse('2026-12-06T08:00:00Z');
function modelOk(actual,req){
 return typeof actual==='string'&&(actual===req||actual.startsWith(req+'-')||actual.startsWith(req+'.'))&&/^[A-Za-z0-9.-]{1,80}$/.test(actual);
}
function parse(text,fixtures,stamp){
 const json=JSON.parse(text.replace(/^\x60\x60\x60(?:json)?\s*|\s*\x60\x60\x60$/gi,'').trim());
 assert(Array.isArray(json)&&json.length<=fixtures.length);
 const candidates=new Map(fixtures.map(r=>[r[0],r]));
 const counts=new Map(); for (const row of json) if(Array.isArray(row)) counts.set(row[0],(counts.get(row[0])??0)+1);
 const out=[];
 for (const row of json){
  if(!Array.isArray(row))continue;
  const [id,winner,awayScore,homeScore,reason]=row, f=candidates.get(id);
  if(row.length!==5||!f||counts.get(id)!==1||Date.parse(stamp)>=Date.parse(f[3])||![f[1],f[2]].includes(winner)||typeof reason!=='string'||!reason.trim()||reason.length>250||/[<>\u0000-\u001f]/.test(reason))continue;
  const u=f[4]==='UFC';
  if(u?(awayScore!==null||homeScore!==null):(![awayScore,homeScore].every(s=>Number.isSafeInteger(s)&&s>=0&&s<=200)||awayScore===homeScore||winner!==(awayScore>homeScore?f[1]:f[2])))continue;
  out.push({fixtureId:id,away:f[1],home:f[2],winner,awayScore,homeScore,reason:reason.trim(),receivedAt:stamp,sources:[f[6]]});
 }
 return out;
}
const unwrap=x=>Array.isArray(x)?x.map(v=>v.text??'').join(''):x;
async function run(){
 const provider=process.env.PROVIDER,slot=Number(process.env.SLOT),cfg=config[provider];
 assert(cfg&&Number.isInteger(slot)&&slot>=0&&slot<5);
 const [keyName,url,requested]=cfg, now=Date.now();
 if(now<floor||now>=ceil)throw Error('outside_window');
 const fixtures=JSON.parse(fs.readFileSync('desk-recovery/2026-12-05.json','utf8'));
 assert(Array.isArray(fixtures)&&fixtures.length===35&&new Set(fixtures.map(r=>r[0])).size===35);
 assert(fixtures.every(r=>Array.isArray(r)&&r.length===7&&r.every(s=>typeof s==='string')&&Date.parse(r[3])>=floor&&Date.parse(r[3])<ceil&&r[5].length<270&&r[6].startsWith('https://')));
 const batch=fixtures.slice(slot*7,slot*7+7).filter(r=>Date.parse(r[3])>now+120000);
 if(!batch.length){console.log('No remaining pre-start fixtures in this batch.');return;}
 const key=process.env[keyName];if(!key)throw Error('missing_environment_key');
 const prompt='Make your own winner forecasts from verified pregame facts only, no outside knowledge and no betting advice. For each fixture use [fixtureId,winner_code,awayScore,homeScore,one short rationale]. For UFC provide null for both scores, not invented points. For games score reflects your projection, not a final. Use listed side codes exactly. Omit only if facts contradict or you cannot form a lean; no ties or fabricated injuries, odds or statistics. Return only a JSON array. Inputs [id,away,home,UTC start,sport,pregame evidence]:\n'+JSON.stringify(batch.map(r=>r.slice(0,6)));
 assert(Buffer.byteLength(prompt)<4200);
 const claude=provider==='claude',neon=provider==='neon';
 const headers=claude?{'x-api-key':key,'anthropic-version':'2023-06-01'}:neon?{'x-goog-api-key':key}:{authorization:'Bearer '+key};
 const body=claude?{model:requested,max_tokens:2100,thinking:{type:'adaptive'},output_config:{effort:'low'},messages:[{role:'user',content:prompt}]}:neon?{contents:[{parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:3200,thinkingConfig:{thinkingLevel:'LOW'},responseMimeType:'application/json'}}:{model:requested,max_output_tokens:2200,reasoning:{effort:'low'},input:prompt};
 const start=new Date().toISOString();
 let res;try{res=await fetch(url,{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(75000)});}catch{throw Error('provider_transport')}
 if(!res.ok)throw Error('provider_http_'+res.status);
 const raw=await res.json(), stamp=new Date().toISOString(), actual=neon?raw.modelVersion:raw.model;
 if(!modelOk(actual,requested))throw Error('served_model_not_verified');
 const pickText=claude?unwrap(raw.content?.filter(x=>x.type==='text')):neon?unwrap(raw.candidates?.[0]?.content?.parts?.filter(x=>!x.thought)):raw.output_text??unwrap(raw.output?.flatMap(x=>x.content??[]).filter(x=>x.type==='output_text'||x.type==='text'));
 const picks=parse(pickText,batch,stamp);
 const receipt={provider,requested,actual,startedAt:start,receivedAt:stamp,requestedFixtureIds:batch.map(r=>r[0]),picks,usage:raw.usage??raw.usageMetadata??null,providerResponseId:raw.id??raw.responseId??null,output:pickText};
 const encrypted=execFileSync('openssl',['cms','-encrypt','-binary','-outform','DER','-aes-256-cbc','desk-recovery/dec05-receipt.crt'],{input:JSON.stringify(receipt),maxBuffer:100000});
 console.log('DESK_ENCRYPTED_RECEIPT '+encrypted.toString('base64'));
 console.log('Validated '+picks.length+' of '+batch.length+' requested fixtures.');
}
if(process.argv[2]==='--test'){
 const f=[['x','A','B','2026-12-05T17:00:00Z','UFC','evidence','https://example.test'],['y','C','D','2026-12-05T19:00:00Z','NBA','evidence','https://example.test']];
 const t='2026-12-05T15:00:00Z', row=['x','A',null,null,'Grounded.'], two=['y','C',5,2,'Other.'];
 assert.equal(parse(JSON.stringify([row,two]),f,t).length,2);
 assert.equal(parse(JSON.stringify([row,row]),f,t).length,0);
 assert.equal(parse(JSON.stringify([row]),f,'2026-12-05T17:00:00Z').length,0);
 assert.equal(parse(JSON.stringify([['x','A',1,0,'Invented score'],['y','D',5,2,'Wrong side']]),f,t).length,0);
 assert(modelOk('grok-4.7-2026','grok-4.7')&&!modelOk('grok-4.70','grok-4.7')&&!modelOk(undefined,'grok-4.7'));
 console.log('Recovery validation passed without calling providers.');
}else run().catch(e=>{console.error(/^(outside_window|missing_environment_key|provider_transport|provider_http_\d{3}|served_model_not_verified)$/.test(e.message)?e.message:'invalid_receipt_or_manifest');process.exitCode=1;});
