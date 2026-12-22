// Web Push (RFC 8291 / RFC 8292). Only Web Crypto and Workers APIs.
// Subscription URLs are capabilities. Never log them or follow redirects.
const signing={name:'ECDSA',namedCurve:'P-256'};
const agreement={name:'ECDH',namedCurve:'P-256'};
const encoder=new TextEncoder();
const bytes=s=>encoder.encode(s);
function concat(...parts){
  const result=new Uint8Array(parts.reduce((n,p)=>n+p.byteLength,0));
  let offset=0;
  for(const part of parts){result.set(new Uint8Array(part),offset);offset+=part.byteLength;}
  return result;
}
function encode(b){
  return btoa(String.fromCharCode(...new Uint8Array(b))).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
}
function decode(s){
  if(typeof s!=='string'||s.length>256||!/^[A-Za-z0-9_-]+$/.test(s))throw Error('invalid_push_key');
  const b=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  if(encode(b)!==s)throw Error('invalid_push_key');
  return b;
}
function endpointAllowed(endpoint){
  if(typeof endpoint!=='string'||endpoint.length>2048||!/^[!-~]+$/.test(endpoint))return false;
  const u=new URL(endpoint);
  if(u.protocol!=='https:'||u.username||u.password||u.port||u.href!==endpoint||endpoint.includes('#'))return false;
  // Only actual push routes on the browser vendors' HTTPS origins. Match the
  // serialized authority as well, so even explicit :443 or empty userinfo fails.
  if(!endpoint.startsWith('https://'+u.hostname+'/'))return false;
  if(/^[a-z0-9-]+\.notify\.windows\.com$/.test(u.hostname)){
    return /^\/(?:w\/?)?$/.test(u.pathname)&&/^\?token=(?:[\w.+~=-]|%[a-f\d]{2})+$/i.test(u.search)&&
      !/%(?:0[ad]|00)/i.test(u.search);
  }
  if(endpoint.includes('?'))return false;
  if(u.hostname==='fcm.googleapis.com')return /^\/(?:wp|fcm\/send)\/[A-Za-z0-9_:.-]+$/.test(u.pathname);
  if(u.hostname==='updates.push.services.mozilla.com')return /^\/wpush\/v[12]\/[\w-]+=*$/.test(u.pathname);
  return /^[a-z0-9-]+\.push\.apple\.com$/.test(u.hostname)&&/^\/[\w-]+=*$/.test(u.pathname);
}
export function validSubscription(s){
  try{
    if(!endpointAllowed(s?.endpoint))return false;
    const point=decode(s.keys.p256dh);
    return point.length===65&&point[0]===4&&decode(s.keys.auth).length===16;
  }catch{return false;}
}
const importReceiver=raw=>crypto.subtle.importKey('raw',raw,agreement,false,[]);
export async function usableSubscription(s){
  if(!validSubscription(s))return false;
  try{await importReceiver(decode(s.keys.p256dh));return true;}catch{return false;}
}
export async function generateVapidKeys(){
  const pair=await crypto.subtle.generateKey(signing,true,['sign','verify']);
  return {publicKey:encode(await crypto.subtle.exportKey('raw',pair.publicKey)),
    privateKey:encode(await crypto.subtle.exportKey('pkcs8',pair.privateKey))};
}
async function authorize(endpoint,{publicKey,privateKey},now){
  const point=decode(publicKey);
  if(point.length!==65||point[0]!==4||!Number.isFinite(now))throw Error('invalid_push_config');
  const key=await crypto.subtle.importKey('pkcs8',decode(privateKey),signing,false,['sign']);
  const jwtPart=o=>encode(bytes(JSON.stringify(o)));
  const header=jwtPart({typ:'JWT',alg:'ES256'});
  const claims=jwtPart({aud:new URL(endpoint).origin,exp:Math.floor(now/1000)+3600,sub:'https://watchthedesk.com/'});
  const input=header+'.'+claims;
  const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,bytes(input));
  if(sig.byteLength!==64)throw Error('invalid_push_signature');
  return 'vapid t='+input+'.'+encode(sig)+', k='+publicKey;
}
async function hkdf(ikm,salt,info,bits){
  const base=await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']);
  return crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},base,bits);
}
async function encrypt(keys,payload){
  if(!payload||typeof payload!=='object'||Array.isArray(payload))throw Error('invalid_push_payload');
  const plain=bytes(JSON.stringify(payload));
  if(plain.length>3993)throw Error('push_payload_too_large');
  const ua=decode(keys.p256dh),receiver=await importReceiver(ua);
  // The one-use ECDH key is independent of the long-lived VAPID signing key.
  const ephemeral=await crypto.subtle.generateKey(agreement,true,['deriveBits']);
  const sender=await crypto.subtle.exportKey('raw',ephemeral.publicKey);
  const shared=await crypto.subtle.deriveBits({name:'ECDH',public:receiver},ephemeral.privateKey,256);
  const ikm=await hkdf(shared,decode(keys.auth),concat(bytes('WebPush: info\0'),ua,sender),256);
  const salt=crypto.getRandomValues(new Uint8Array(16));
  const cek=await hkdf(ikm,salt,bytes('Content-Encoding: aes128gcm\0'),128);
  const iv=await hkdf(ikm,salt,bytes('Content-Encoding: nonce\0'),96);
  const aes=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']);
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,tagLength:128},aes,concat(plain,Uint8Array.of(2)));
  // RFC 8188 header: salt, big-endian record size (4096), key length, public key.
  return concat(salt,Uint8Array.of(0,0,16,0,65),sender,ciphertext);
}
export async function sendWebPush(subscription,payloadObject,vapid,send=fetch,now=Date.now(),{urgentUntil,clock=Date.now}={}){
  if(!validSubscription(subscription))throw Error('invalid_push_subscription');
  const {endpoint,keys}=subscription;
  const body=await encrypt(keys,payloadObject);
  const authorization=await authorize(endpoint,vapid,now);
  // Recheck after crypto. The provider may store a live alert only for the
  // remaining whole seconds of its original lifetime, including on a retry.
  const live=urgentUntil!==undefined;
  const remaining=live?urgentUntil-clock():900000;
  if(live&&(!Number.isSafeInteger(urgentUntil)||!Number.isFinite(remaining)||remaining<=0))return 0;
  const ttl=live?Math.min(120,Math.floor(remaining/1000)):900;
  try{
    // Workers supports manual redirects. Never forward VAPID headers to a Location.
    const response=await send(endpoint,{method:'POST',redirect:'manual',credentials:'omit',signal:AbortSignal.timeout(8000),
      headers:{Authorization:authorization,'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',
        TTL:String(ttl),Urgency:live?'high':'normal'},body});
    if(response.body)await response.body.cancel().catch(()=>{});
    return response.status;
  }catch{throw Error('push_transport_failed');}
}
