// Native wire formats: https://developers.openai.com/api/docs/guides/streaming-responses
// https://docs.grok.com/developers/model-capabilities/text/streaming
// https://dev.meta.ai/docs/protocols/responses
// https://platform.claude.com/docs/en/build-with-claude/streaming
// https://ai.google.dev/api/generate-content#method:-models.streamgeneratecontent
// Deadlines below are application policy, not promised provider latency.
export const PROVIDER_STREAM_LIMITS=Object.freeze({firstEventMs:180000,inactivityMs:120000,hardWallMs:360000,maxBytes:8*1024*1024,maxFrameBytes:2*1024*1024,maxEvents:100000});
const iso=n=>new Date(n).toISOString(),copy=v=>v===undefined?undefined:structuredClone(v);
function failure(code){const error=Error(code);error.name='ProviderStreamError';error.code=code;return error;}
function timeout(phase,ms){const error=Error('provider_timeout');error.name='TimeoutError';Object.assign(error,{code:'provider_timeout',timeoutPhase:phase,timeoutMs:ms});return error;}
function limitsFor(input={}){const result={...PROVIDER_STREAM_LIMITS,...input};for(const key of Object.keys(PROVIDER_STREAM_LIMITS))if(!Number.isInteger(result[key])||result[key]<=0||result[key]>PROVIDER_STREAM_LIMITS[key])throw Error('Invalid provider streaming bound');return result;}
export function nativeStreamRequest(anchor,spec,model){
 const body=spec.body;
 if(anchor.id==='neon'){const endpoint=new URL(anchor.endpoint);endpoint.pathname=endpoint.pathname.replace(/\/models\/[^/]+:[^/]+$/,'/models/'+encodeURIComponent(model)+':streamGenerateContent');endpoint.searchParams.set('alt','sse');return {endpoint:endpoint.toString(),body};}
 return {endpoint:anchor.endpoint,body:{...body,stream:true}};
}
function assembler(kind){
 let response=null,terminal=false,state='in_progress',usage=null,finalUsageSeen=false;const items=new Map(),blocks=new Map(),openBlocks=new Set(),jsonInputs=new Map(),candidates=new Map();
 const identity=(previous,next,key)=>{if(previous?.[key]&&next?.[key]&&previous[key]!==next[key])throw failure('provider_stream_identity_changed');};
 function event(value,type){
  if(type==='error'||kind==='gemini'&&value.error){state='failed';terminal=true;response={...response,error:copy(value.error||value)};return;}
  if(kind==='responses'){
   if(type==='response.output_item.done'&&Number.isInteger(value.output_index)&&value.item)items.set(value.output_index,copy(value.item));
   if(value.response&&typeof value.response==='object'){identity(response,value.response,'id');response={...response,...copy(value.response)};if(value.response.usage)usage=copy(value.response.usage);}
   if(['response.completed','response.failed','response.incomplete','response.cancelled'].includes(type)){if(!value.response)throw failure('provider_stream_invalid_terminal');terminal=true;state=type.slice(9);if(!Array.isArray(response.output)&&items.size)response.output=[...items].sort((a,b)=>a[0]-b[0]).map(([,v])=>v);}
  }else if(kind==='anthropic'){
   if(type==='message_start'){if(response||!value.message)throw failure('provider_stream_invalid_start');response=copy(value.message);usage=copy(response.usage)||null;}
   else if(type==='content_block_start'){if(!response||!Number.isInteger(value.index)||value.index<0||blocks.has(value.index))throw failure('provider_stream_invalid_block');blocks.set(value.index,copy(value.content_block));openBlocks.add(value.index);}
   else if(type==='content_block_delta'){const block=blocks.get(value.index),delta=value.delta;if(!block||!delta||!openBlocks.has(value.index))throw failure('provider_stream_invalid_block');if(delta.type==='text_delta')block.text=(block.text||'')+delta.text;else if(delta.type==='thinking_delta')block.thinking=(block.thinking||'')+delta.thinking;else if(delta.type==='signature_delta')block.signature=(block.signature||'')+delta.signature;else if(delta.type==='input_json_delta')jsonInputs.set(value.index,(jsonInputs.get(value.index)||'')+delta.partial_json);}
   else if(type==='content_block_stop'){if(!openBlocks.delete(value.index))throw failure('provider_stream_invalid_block');if(jsonInputs.has(value.index)){try{blocks.get(value.index).input=JSON.parse(jsonInputs.get(value.index));}catch{throw failure('provider_stream_invalid_tool_json');}jsonInputs.delete(value.index);}}
   else if(type==='message_delta'){if(!response)throw failure('provider_stream_invalid_start');response={...response,...copy(value.delta)};if(value.usage){usage={...usage,...copy(value.usage)};finalUsageSeen=true;}}
   else if(type==='message_stop'){if(!response||openBlocks.size)throw failure('provider_stream_invalid_terminal');terminal=true;state=finalUsageSeen?'completed':'truncated';}
  }else{
   if(!response)response={};identity(response,value,'responseId');for(const [key,v]of Object.entries(value))if(key!=='candidates'&&key!=='usageMetadata')response[key]=copy(v);if(value.usageMetadata)usage={...usage,...copy(value.usageMetadata)};
   for(const [position,candidate]of (value.candidates||[]).entries()){const index=Number.isInteger(candidate.index)?candidate.index:position,old=candidates.get(index)||{},parts=[...(old.content?.parts||[]),...copy(candidate.content?.parts||[])];candidates.set(index,{...old,...copy(candidate),content:{...old.content,...copy(candidate.content),parts}});}
  }
 }
 function snapshot(eof=false){
  let result=response?copy(response):null;
  if(result&&kind==='anthropic'){result.content=[...blocks].sort((a,b)=>a[0]-b[0]).map(([,v])=>copy(v));result.usage=copy(usage);}
  if(result&&kind==='gemini'){result.candidates=[...candidates].sort((a,b)=>a[0]-b[0]).map(([,v])=>copy(v));if(usage)result.usageMetadata=copy(usage);if(eof&&state!=='failed'){terminal=candidates.size>0&&[...candidates.values()].every(c=>typeof c.finishReason==='string'&&c.finishReason!=='FINISH_REASON_UNSPECIFIED')||!!result.promptFeedback?.blockReason;state=terminal?'completed':'truncated';}}
  return {data:result,terminal,state,usage:copy(usage),responseId:result?.id||result?.responseId||null,servedModel:result?.model||result?.modelVersion||null};
 }
 return {event,snapshot,summary:()=>({terminal,state,usage:copy(usage),responseId:response?.id||response?.responseId||null,servedModel:response?.model||response?.modelVersion||null})};
}
export function createProviderStream({anchor,endpoint,body,headers,get=fetch,bounds,onProgress,signal,clock=Date.now}={}){
 const policy=limitsFor(bounds),kind=anchor.id==='claude'?'anthropic':anchor.id==='neon'?'gemini':'responses',controller=new AbortController(),timers=new Map(),assembly=assembler(kind);let response,reader,openedAt=null,headersAt=null,firstEventAt=null,lastEventAt=null,eventCount=0,bytes=0,done=false,progressPending=null,progressRunning=false,acceptedGemini=false;
 const metadata=state=>({protocol:'sse',state,complete:state==='completed',eventCount,bytes,openedAt:openedAt===null?null:iso(openedAt),headersAt:headersAt===null?null:iso(headersAt),firstEventAt:firstEventAt===null?null:iso(firstEventAt),lastEventAt:lastEventAt===null?null:iso(lastEventAt),firstEventLatencyMs:firstEventAt===null?null:firstEventAt-openedAt,firstEventPolicy:acceptedGemini?'accepted_gemini_until_hard_wall':'standard_first_event',firstEventAllowanceMs:headersAt===null?null:Math.max(0,(acceptedGemini?policy.hardWallMs:policy.firstEventMs)-(headersAt-openedAt)),elapsedMs:openedAt===null?0:Math.max(0,clock()-openedAt),limits:{connectionHeaderMs:kind==='gemini'?policy.hardWallMs:policy.firstEventMs,firstEventMs:acceptedGemini?policy.hardWallMs:policy.firstEventMs,inactivityMs:policy.inactivityMs,hardWallMs:policy.hardWallMs}});
 const publish=(eventType,state,extra={})=>{if(typeof onProgress!=='function')return;const snap=assembly.summary();progressPending={...metadata(state),eventType,responseId:snap.responseId,servedModel:snap.servedModel,usage:snap.usage,...extra};if(progressRunning)return;progressRunning=true;queueMicrotask(async()=>{try{while(progressPending){const value=progressPending;progressPending=null;try{await onProgress(value)}catch{}}}finally{progressRunning=false;}});};
 const abort=error=>{if(!controller.signal.aborted)controller.abort(error);};
 function setDeadline(phase,ms,reportedMs=ms){clearTimeout(timers.get(phase));const timer=setTimeout(()=>abort(timeout(phase,reportedMs)),ms);timers.set(phase,timer);}
 function touch(type,valid=true){if(valid){eventCount++;if(eventCount>policy.maxEvents)throw failure('provider_stream_event_bound');if(firstEventAt===null){firstEventAt=clock();clearTimeout(timers.get('first_event'));}lastEventAt=clock();}if(firstEventAt!==null)setDeadline('inactivity',policy.inactivityMs);const status=assembly.summary();publish(type,status.terminal?status.state:'in_progress');}
 const externalAbort=()=>abort(Object.assign(Error('provider_cancelled'),{name:'AbortError',code:'provider_cancelled'}));
 function race(promise){if(controller.signal.aborted)return Promise.reject(controller.signal.reason);return new Promise((resolve,reject)=>{const stop=()=>reject(controller.signal.reason);controller.signal.addEventListener('abort',stop,{once:true});Promise.resolve(promise).then(resolve,reject).finally(()=>controller.signal.removeEventListener('abort',stop));});}
 function close(){for(const timer of timers.values())clearTimeout(timer);timers.clear();signal?.removeEventListener('abort',externalAbort);if(reader){void reader.cancel().catch(()=>{});reader=null;}done=true;}
 async function open(){openedAt=clock();if(kind!=='gemini')setDeadline('first_event',policy.firstEventMs);setDeadline('hard_wall',policy.hardWallMs);if(signal?.aborted)externalAbort();else signal?.addEventListener('abort',externalAbort,{once:true});try{const pending=get(endpoint,{method:'POST',headers:{...headers,'Content-Type':'application/json',Accept:'text/event-stream'},body,redirect:'manual',signal:controller.signal});body=null;response=await race(pending);headersAt=clock();
  // Gemini may withhold both headers and its first SSE event while thinking.
  // Both share the original hard wall; headers never restart that deadline.
  // JSON/error responses retain only the elapsed standard first-event budget.
  acceptedGemini=kind==='gemini'&&response.status===200&&response.headers?.get?.('content-type')?.split(';')[0].trim()==='text/event-stream';if(kind==='gemini'&&!acceptedGemini){const remaining=policy.firstEventMs-(clock()-openedAt);if(remaining<=0)abort(timeout('first_event',policy.firstEventMs));else setDeadline('first_event',remaining,policy.firstEventMs);}
  publish('http.headers','connected',{httpStatus:response.status});return response;}catch(error){close();throw error;}}
 async function read(){
  if(!response)throw Error('Provider stream was not opened');const sse=response.headers?.get?.('content-type')?.split(';')[0].trim()==='text/event-stream';
  try{
   if(!sse){let data;if(response.body?.getReader&&!Object.hasOwn(response,'json')){reader=response.body.getReader();const parts=[];while(true){const chunk=await race(reader.read());if(chunk.done)break;bytes+=chunk.value.byteLength;if(bytes>policy.maxBytes)throw failure('provider_stream_response_bound');parts.push(chunk.value);}const all=new Uint8Array(bytes);let offset=0;for(const part of parts){all.set(part,offset);offset+=part.length;}data=JSON.parse(new TextDecoder().decode(all));}else data=await race(response.json());return {data,stream:{...metadata('completed'),protocol:'json',complete:true}};}
   if(!response.body?.getReader)throw failure('provider_stream_missing_body');reader=response.body.getReader();const decoder=new TextDecoder();let buffer='',dataLines=[],eventName='',frameBytes=0,comment=false,terminalSeen=false;
   const dispatch=()=>{if(!dataLines.length){if(comment)touch('heartbeat',false);eventName='';comment=false;frameBytes=0;return;}const text=dataLines.join('\n');dataLines=[];if(text==='[DONE]'){terminalSeen=assembly.summary().terminal;eventName='';comment=false;frameBytes=0;return;}let value;try{value=JSON.parse(text)}catch{throw failure('provider_stream_invalid_json');}if(!value||typeof value!=='object'||Array.isArray(value))throw failure('provider_stream_invalid_event');const type=typeof value.type==='string'?value.type:eventName;if(eventName&&value.type&&eventName!==value.type)throw failure('provider_stream_event_mismatch');if(kind!=='gemini'&&!type)throw failure('provider_stream_missing_event_type');assembly.event(value,type);touch(type||'generate_content');terminalSeen=assembly.summary().terminal;eventName='';comment=false;frameBytes=0;};
   const line=value=>{if(value.endsWith('\r'))value=value.slice(0,-1);if(!value){dispatch();return;}frameBytes+=value.length;if(frameBytes>policy.maxFrameBytes)throw failure('provider_stream_frame_bound');if(value.startsWith(':')){comment=true;return;}const at=value.indexOf(':'),field=at<0?value:value.slice(0,at),rest=at<0?'':value.slice(at+1).replace(/^ /,'');if(field==='data')dataLines.push(rest);else if(field==='event')eventName=rest;};
   while(true){const chunk=await race(reader.read());if(chunk.done)break;bytes+=chunk.value.byteLength;if(bytes>policy.maxBytes)throw failure('provider_stream_response_bound');buffer+=decoder.decode(chunk.value,{stream:true});let at;while((at=buffer.indexOf('\n'))>=0){const value=buffer.slice(0,at);buffer=buffer.slice(at+1);line(value);}if(buffer.length>policy.maxFrameBytes)throw failure('provider_stream_frame_bound');if(terminalSeen&&kind!=='gemini')break;}
   buffer+=decoder.decode();if(buffer)line(buffer);if(dataLines.length||comment)dispatch();const final=assembly.snapshot(true),complete=final.terminal&&final.state==='completed';publish('stream.end',complete?'completed':final.state==='failed'?'failed':'truncated');return {data:final.data||{},stream:metadata(complete?'completed':final.state==='failed'?'failed':final.terminal?final.state:'truncated')};
  }catch(error){publish('stream.error',error?.name==='TimeoutError'?'timed_out':error?.name==='AbortError'?'cancelled':'failed',{...(error?.timeoutPhase?{timeoutPhase:error.timeoutPhase,timeoutMs:error.timeoutMs}:{})});throw error;}finally{close();}
 }
 return {open,read,close};
}
