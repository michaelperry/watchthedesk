// Node core HTTPS has no implicit300s parser deadline. The caller's existing
// AbortSignal/stream hard wall and inactivity timers own this one request.
// https://nodejs.org/api/https.html#httpsrequesturl-options-callback
// https://nodejs.org/api/stream.html#streamreadabletowebstreamreadable-options
import {request as httpsRequest,Agent} from 'node:https';
import {Readable} from 'node:stream';
const SAFE_CODES=new Set(['ECONNRESET','ETIMEDOUT','ECONNREFUSED','EPIPE','ENOTFOUND','EAI_AGAIN','ERR_STREAM_PREMATURE_CLOSE']);
function googleURL(input){try{const u=new URL(typeof input==='string'||input instanceof URL?input:input?.url);return u.protocol==='https:'&&u.hostname==='generativelanguage.googleapis.com'&&!u.port&&!u.username&&!u.password&&/^\/v1beta\/models\/[^/]+:(?:streamGenerateContent|generateContent)$/.test(u.pathname)?u:null;}catch{return null;}}
export function createGoogleProviderGet({get=fetch,log=console.warn,request=httpsRequest,createAgent=()=>new Agent({keepAlive:true})}={}){
 let agent;const reported=new WeakSet();
 const report=error=>{if(!error||typeof error!=='object'||reported.has(error)||!SAFE_CODES.has(error.code))return;reported.add(error);try{log(JSON.stringify({event:'desk_google_node_transport_failed',provider:'Google',code:error.code}));}catch{}};
 const googleGet=(input,init={})=>{
  const url=googleURL(input);if(!url)return get(input,init);
  return new Promise((resolve,reject)=>{
   const signal=init.signal??(input instanceof Request?input.signal:undefined);if(signal?.aborted){reject(signal.reason);return;}
   const body=init.body;if(body!=null&&typeof body!=='string'&&!ArrayBuffer.isView(body)&&!(body instanceof ArrayBuffer)){reject(Error('google_transport_unsupported_body'));return;}
   let req,res;const cleanup=()=>signal?.removeEventListener('abort',abort),abort=()=>{const reason=signal.reason??new DOMException('Aborted','AbortError');req?.destroy(reason);res?.destroy(reason);reject(reason);};
   try{
    agent??=createAgent();const headers=Object.fromEntries(new Headers(init.headers));
    // Request only identity bytes. No redirected request, hidden retry or parser
    // timeout is installed; the unchanged application signal bounds all I/O.
    if(!('accept-encoding'in headers))headers['accept-encoding']='identity';
    req=request(url,{method:init.method||'GET',headers,agent,signal},incoming=>{
     res=incoming;res.on('error',report);res.once('close',cleanup);
     try{const status=res.statusCode,headers=new Headers();for(let i=0;i<res.rawHeaders.length;i+=2)headers.append(res.rawHeaders[i],res.rawHeaders[i+1]);if(headers.has('content-encoding')&&!['identity',''].includes(headers.get('content-encoding')))throw Error('google_transport_unsupported_encoding');
      const empty=[204,205,304].includes(status)||init.method==='HEAD';resolve(new Response(empty?null:Readable.toWeb(res),{status,statusText:res.statusMessage,headers}));if(empty)res.resume();
     }catch(error){res.destroy();cleanup();reject(error);}
    });
    req.on('error',error=>{report(error);cleanup();reject(error);});signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted){abort();return;}
    req.end(body instanceof ArrayBuffer?new Uint8Array(body):body);
   }catch(error){cleanup();req?.destroy();reject(error);}
  });
 };
 googleGet.close=async()=>{agent?.destroy();agent=null;};
 return googleGet;
}
