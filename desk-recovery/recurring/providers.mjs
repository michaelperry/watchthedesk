import {MODELS} from './coordinator.mjs';
const config=Object.freeze({
 dot:{key:'OPENAI_API_KEY',url:'https://api.openai.com/v1/responses'},
 grok:{key:'XAI_API_KEY',url:'https://api.x.ai/v1/responses'},
 muse:{key:'MUSE_API_KEY',url:'https://api.meta.ai/v1/responses'},
 claude:{key:'ANTHROPIC_API_KEY',url:'https://api.anthropic.com/v1/messages'},
 neon:{key:'GEMINI_API_KEY',url:'https://generativelanguage.googleapis.com/v1beta/models/gemini-4-neon:generateContent'},
});
async function boundedJson(response) {
 const reader=response.body?.getReader(), chunks=[];
 if(!reader)throw Error('missing_body');
 let n=0;
 try{for(;;){const {value,done}=await reader.read();if(done)break;
  n+=value.byteLength;if(n>1800000){void reader.cancel().catch(()=>{});throw Error('oversized_body');}chunks.push(value);}
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
 }finally{reader.releaseLock();}
}
// Only exact endpoints; one fetch; redirects always fail. Error prose, raw
// receipts, and keys never return from this transport or appear in logs.
export function picksTransport({keys,get=fetch}){
 return async ({anchor,body,signal})=>{
  const cfg=config[anchor], key=cfg&&keys?.[cfg.key];
  if(!cfg||typeof key!=='string'||key.length<10||signal.aborted)return {state:'unaccepted',code:'provider_not_configured'};
  const claude=anchor==='claude',neon=anchor==='neon';
  const headers={...(claude?{'x-api-key':key,'anthropic-version':'2023-06-01'}:neon?{'x-goog-api-key':key}:{Authorization:'Bearer '+key}),'Content-Type':'application/json'};
  const r=await get(cfg.url,{method:'POST',headers,body,signal,redirect:'error'});
  const requestId=r.headers.get('x-request-id')??r.headers.get('request-id');
  if(!r.ok)return {state:[400,401,402,403,404,413,422,429].includes(r.status)?'unaccepted':'unknown',requestId,code:'http_'+r.status};
  let raw;try{raw=await boundedJson(r);}catch{return {state:'unaccepted',requestId,code:'invalid_response'};}
  const model=neon?raw.modelVersion:raw.model,id=(neon?raw.responseId:requestId??raw.id);
  if(model!==MODELS[anchor]||!(claude?raw.stop_reason==='end_turn':neon?raw.candidates?.[0]?.finishReason==='STOP':raw.status==='completed'))return {state:'unaccepted',requestId:id,code:'incomplete_or_wrong_model'};
  const text=claude?(raw.content??[]).filter(x=>x.type==='text').map(x=>x.text).join(''):
   neon?(raw.candidates[0]?.content?.parts??[]).filter(x=>!x.thought).map(x=>x.text).join(''):
   raw.output_text??(raw.output??[]).filter(x=>x.type==='message').flatMap(x=>x.content??[]).filter(x=>['output_text','text'].includes(x.type)).map(x=>x.text).join('');
  return {state:'complete',model,requestId:id,usage:neon?raw.usageMetadata:raw.usage,text};
 };
}

