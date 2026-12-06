// Native clients have no ambient browser cookie. An expiring bearer proves
// possession of the native session without relaxing the browser origin check.
const encode=new TextEncoder();
const hex=bytes=>Buffer.from(bytes).toString('hex');
const validity=7*86400000;
const keyFor=secret=>crypto.subtle.importKey('raw',encode.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
const message=part=>encode.encode('desk-scenario-native-session:v1:'+part);
export async function issueNativeSession(secret,now){
 const nonce=hex(crypto.getRandomValues(new Uint8Array(32)));
 const payload=nonce+'.'+String(now+validity);
 const signature=await crypto.subtle.sign('HMAC',await keyFor(secret),message(payload));
 return payload+'.'+hex(signature);
}
export async function verifyNativeSession(request,secret,now){
 const match=request.headers.get('authorization')?.match(/^Bearer ([a-f0-9]{64})\.([0-9]{13})\.([a-f0-9]{64})$/);
 if(!match)return null;
 const [,nonce,expires,signature]=match;
 if(Number(expires)<=now||Number(expires)>now+validity)return null;
 const verified=await crypto.subtle.verify('HMAC',await keyFor(secret),Buffer.from(signature,'hex'),message(nonce+'.'+expires));
 return verified?'native-v1:'+nonce:null;
}
