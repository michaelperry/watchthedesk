import {createHash} from 'node:crypto';
const ROUTES=Object.freeze({
 dot:['OPENAI_API_KEY','https://api.openai.com/v1/responses','gpt-6.2-sol'],
 grok:['XAI_API_KEY','https://api.x.ai/v1/responses','grok-4.7'],
 muse:['MUSE_API_KEY','https://api.meta.ai/v1/responses','muse-wonder-1.0'],
 claude:['ANTHROPIC_API_KEY','https://api.anthropic.com/v1/messages','claude-fable-5-2'],
 neon:['GEMINI_API_KEY','https://generativelanguage.googleapis.com/v1beta/models/gemini-4-neon:generateContent','gemini-4-neon'],
});
const maxOutputTokens=1800, maxBodyBytes=12000;
const code=x=>typeof x==='string'&&/^[\w.:-]{1,128}$/.test(x);
const int=x=>Number.isSafeInteger(x)&&x>=0;
const sha=x=>createHash('sha256').update(x).digest('hex');
const textOut=x=>x?.output_text??x?.output?.flatMap(i=>i.type==='message'?i.content??[]:[]).filter(x=>x.type==='output_text').map(x=>x.text).join('');
const safeParse=x=>JSON.parse(String(x).trim().replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/gi,''));
async function boundedJSON(response) {
 if(!response.ok||!response.body||Number(response.headers.get('content-length')??0)>192000)throw Error('provider_response_rejected');
 const reader=response.body.getReader(),chunks=[];let count=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if((count+=value.byteLength)>192000){void reader.cancel().catch(()=>{});throw Error('provider_response_bound');}chunks.push(Buffer.from(value));}}
 finally{reader.releaseLock();}
 return JSON.parse(Buffer.concat(chunks,count).toString('utf8'));
}
function spec(anchor,model,input) {
 if(anchor==='claude')return {model,max_tokens:maxOutputTokens,thinking:{type:'adaptive'},output_config:{effort:'low'},messages:[{role:'user',content:input}]};
 if(anchor==='neon')return {contents:[{parts:[{text:input}]}],generationConfig:{maxOutputTokens,thinkingConfig:{thinkingLevel:'LOW'},responseMimeType:'application/json'}};
 return {model,max_output_tokens:maxOutputTokens,reasoning:{effort:'low'},input,store:false,...(anchor==='dot'?{service_tier:'default'}:{})};
}
export function sportsbookPaperProviders({env,rates,get=fetch,clock=Date.now,recordReceipt}){
 if(!env||!rates||typeof recordReceipt!=='function')throw Error('trusted_dependencies_missing');
 const prepared=new Map();
 const key=a=>env[ROUTES[a][0]];
 function prepare(anchor,packet){
  const [,url,model]=ROUTES[anchor]??[], at=clock(),rate=rates[anchor];
  if(!url||typeof key(anchor)!=='string'||key(anchor).trim().length<10||!rate||rate.model!==model||
   !int(rate.verifiedUntil)||rate.verifiedUntil<at+60000||!Number.isFinite(rate.inputUsdPerMillion)||
   !Number.isFinite(rate.outputUsdPerMillion)||rate.inputUsdPerMillion<=0||rate.outputUsdPerMillion<=0||rate.includesWorstCase!==true)
   throw Error('unverified_provider_key_or_worst_case_rate');
  const input='Estimate the full-game official winner probability independently, conditional on a winner being declared. Use provided sportsbook decimal prices as a paper payout reference, not a calibrated probability or an executable quote. No tools. Do not invent injury or form facts. $250 fake cash, at most 3 separate games. Allocate only when justified and positive expected profit; if no edge or uncertainty, pass. JSON only with keys decision (allocate or pass), reason (120 chars max), plays (array of {marketId,side:away or home,stake,modelWinProbability}). Report stake in USD with cents.\n'+JSON.stringify(packet.markets);
  const body=JSON.stringify(spec(anchor,model,input)),bytes=Buffer.byteLength(body);
  if(bytes>maxBodyBytes)throw Error('input_byte_limit');
  // The verified rate includes cache-write and reasoning pricing where applicable;
  // conservative byte-to-token upper bound plus server framing.
  const maxCents=Math.ceil(((bytes+4096)*rate.inputUsdPerMillion+maxOutputTokens*rate.outputUsdPerMillion)/10000);
  const row={anchor,model,body,maxCents,maxOutputTokens,digest:sha(body),expiresAt:rate.verifiedUntil,url,packetHash:packet.hash};
  prepared.set(anchor,row);return {...row};
 }
 async function dispatch(plan,signal,packet){
  const trusted=prepared.get(plan.anchor);
  if(!trusted||trusted.digest!==plan.digest||sha(plan.body)!==trusted.digest||plan.model!==trusted.model||
   plan.packetHash!==packet.hash||plan.packetHash!==trusted.packetHash||clock()>=trusted.expiresAt||signal.aborted)throw Error('unverified_dispatch');
  prepared.delete(plan.anchor); // no retries, even if transport is uncertain
  const a=plan.anchor,k=key(a);
  const headers={'content-type':'application/json',...(a==='claude'?{'x-api-key':k,'anthropic-version':'2023-06-01'}:
   a==='neon'?{'x-goog-api-key':k}:{authorization:'Bearer '+k})};
  let status=null,usage=null,verdict='transport_unknown',responseId=null,servedModel=null;
  try{
   const res=await get(trusted.url,{method:'POST',headers,body:trusted.body,redirect:'error',signal});
   status=res.status;
   const x=await boundedJSON(res);verdict='provider_envelope_rejected';
   const gem=a==='neon',cl=a==='claude';
   servedModel=gem?x.modelVersion:x.model;
   const done=gem?x.candidates?.length===1&&x.candidates[0].finishReason==='STOP':cl?x.stop_reason==='end_turn':x.status==='completed';
   responseId=gem?x.responseId:x.id??res.headers.get('x-request-id');
   const u=gem?x.usageMetadata:x.usage;
   usage=gem?{inputTokens:u?.promptTokenCount,outputTokens:(u?.candidatesTokenCount??0)+(u?.thoughtsTokenCount??0)}:{inputTokens:u?.input_tokens,outputTokens:u?.output_tokens};
   if(!done){verdict='provider_output_incomplete';throw Error(verdict);}
    if(servedModel!==trusted.model||!code(responseId)||!int(usage.inputTokens)||!int(usage.outputTokens)||
    usage.inputTokens<1||usage.outputTokens<1||usage.outputTokens>maxOutputTokens)throw Error(verdict);
   const text=gem?x.candidates[0].content.parts.filter(p=>!p.thought&&typeof p.text==='string').map(p=>p.text).join(''):
    cl?x.content.filter(p=>p.type==='text').map(p=>p.text).join(''):textOut(x);
   verdict='provider_ballot_rejected';
   const v=safeParse(text);
   if(!v||Object.keys(v).sort().join(',')!=='decision,plays,reason'||!Array.isArray(v.plays))throw Error(verdict);
   verdict='validated';
   return {...v,anchor:a,status:'complete',requestedModel:trusted.model,servedModel,responseId,usage};
  }finally{
   if(await recordReceipt({anchor:a,requestedModel:trusted.model,servedModel:code(servedModel)?servedModel:null,
     responseId:code(responseId)?responseId:null,usage,status,verdict,at:clock()})!==true)throw Error('provider_receipt_not_saved');
  }
 }
 return {prepare,dispatch};
}

