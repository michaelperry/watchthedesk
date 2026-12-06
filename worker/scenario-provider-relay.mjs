import {runnerAuthorized} from './scenario-notifications.mjs';

const PREFIX='/api/desk-scenario/runner/muse',MAX_JSON=8*1024*1024;
const ROUTES={models:{method:'GET',url:'https://api.meta.ai/v1/models'},input_tokens:{method:'POST',url:'https://api.meta.ai/v1/responses/input_tokens'},responses:{method:'POST',url:'https://api.meta.ai/v1/responses'}};
const json=(value,status)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const plain=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
const keys=(value,allowed)=>plain(value)&&Object.keys(value).every(k=>allowed.includes(k));
const text=value=>typeof value==='string'&&value.trim().length>0;
function validInput(value){
 if(text(value))return true;
 return Array.isArray(value)&&value.length>0&&value.every(item=>keys(item,['type','role','content'])&&[undefined,'message'].includes(item.type)&&['user','system','developer','assistant'].includes(item.role)&&(text(item.content)||Array.isArray(item.content)&&item.content.length>0&&item.content.every(part=>keys(part,['type','text'])&&part.type==='input_text'&&text(part.text))));
}
function validBody(body,action){
 if(!keys(body,['model','input','reasoning','tools','store','background','stream','max_output_tokens','text'])||body.model!=='muse-wonder-1.0'||!validInput(body.input))return false;
 if(body.tools!==undefined&&(!Array.isArray(body.tools)||body.tools.length)||body.store!==undefined&&body.store!==false||body.background!==undefined&&body.background!==false)return false;
 if(body.reasoning!==undefined&&(!keys(body.reasoning,['effort'])||body.reasoning.effort!=='high'))return false;
 if(body.text!==undefined&&!plain(body.text))return false;
 if(action==='responses'&&(body.stream!==true||body.reasoning?.effort!=='high'||!Number.isInteger(body.max_output_tokens)||body.max_output_tokens<1||body.max_output_tokens>32768))return false;
 return true;
}
async function boundedBody(request){
 if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')throw Error('invalid_json');
 const reader=request.body?.getReader();if(!reader)throw Error('invalid_json');const chunks=[];let length=0;
 while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>MAX_JSON){await reader.cancel();throw Error('too_large')}chunks.push(value)}
 const bytes=new Uint8Array(length);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength}const wire=new TextDecoder().decode(bytes);return {wire,value:JSON.parse(wire)};
}

// Only network egress is relayed. Planning, validation, ballots and receipt
// persistence remain in the authenticated Node executor that owns the request.
export function scenarioProviderRelayRoute(request,env,{getProviders,get=fetch}={}){
 const url=new URL(request.url);if(url.pathname!==PREFIX&&!url.pathname.startsWith(PREFIX+'/'))return;
 return (async()=>{
  if(!await runnerAuthorized(request,env))return json({error:'Not authorized'},403);
  const action=url.pathname.slice(PREFIX.length+1),route=Object.hasOwn(ROUTES,action)?ROUTES[action]:null;if(!route||url.search)return json({error:'Unknown Muse relay route'},404);
  if(request.method!==route.method)return json({error:'Method not allowed'},405);
  let wire;
  if(route.method==='POST'){
   let body;try{body=await boundedBody(request)}catch(error){return json({error:error.message==='too_large'?'Request too large':'Invalid Muse request'},error.message==='too_large'?413:400)}
   if(!validBody(body.value,action))return json({error:'Unsupported Muse request'},400);wire=body.wire;
  }
  const providers=await getProviders?.(),key=providers?.MUSE_API_KEY;if(typeof key!=='string'||key.length<10||key.length>4000)return json({error:'Muse connection unavailable'},503);
  const upstream=await get(route.url,{method:route.method,redirect:'manual',headers:{Authorization:'Bearer '+key,Accept:action==='responses'?'text/event-stream':'application/json',...(wire?{'Content-Type':'application/json'}:{})},...(wire?{body:wire}:{}),signal:request.signal});
  const headers=new Headers({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});for(const name of ['content-type','x-request-id','request-id']){const value=upstream.headers.get(name);if(value)headers.set(name,value)}
  return new Response(upstream.body,{status:upstream.status,headers});
 })().catch(()=>json({error:'Muse relay temporarily unavailable'},502));
}
