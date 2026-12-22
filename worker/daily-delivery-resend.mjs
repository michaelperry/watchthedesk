// https://resend.com/docs/webhooks/verify-webhooks-requests
// Svix signs the original body with id.timestamp.body; no payload logging.
export async function verifyDeliveryEmailWebhook(request,env,now=Date.now()){
 const error=(code,status=400)=>Object.assign(Error(code),{code,status}),secret=env.DESK_DELIVERY_RESEND_WEBHOOK_SECRET;
 if(typeof secret!=='string'||!/^whsec_[A-Za-z0-9+/=]{16,}$/.test(secret))throw error('mail_webhook_not_configured',503);
 const id=request.headers.get('svix-id'),timestamp=request.headers.get('svix-timestamp'),signature=request.headers.get('svix-signature')||'';
 if(!/^[A-Za-z0-9_-]{1,150}$/.test(id||'')||!/^\d{1,12}$/.test(timestamp||'')||signature.length>4096||Math.abs(now-Number(timestamp)*1000)>300000)throw error('mail_signature_invalid');
 const reader=request.body?.getReader();if(!reader)throw error('mail_event_invalid');const chunks=[];let length=0;while(true){const item=await reader.read();if(item.done)break;length+=item.value.byteLength;if(length>256*1024){await reader.cancel();throw error('mail_event_too_large',413)}chunks.push(item.value)}const prefix=new TextEncoder().encode(id+'.'+timestamp+'.'),signed=new Uint8Array(prefix.length+length);signed.set(prefix);let at=prefix.length;for(const chunk of chunks){signed.set(chunk,at);at+=chunk.length}
 let rawKey;try{rawKey=Buffer.from(secret.slice(6),'base64')}catch{throw error('mail_signature_invalid')};if(rawKey.length<16)throw error('mail_signature_invalid');const key=await crypto.subtle.importKey('raw',rawKey,{name:'HMAC',hash:'SHA-256'},false,['verify']),signatures=signature.trim().split(/\s+/);if(signatures.length>10)throw error('mail_signature_invalid');let valid=false;for(const entry of signatures){const [version,value]=entry.split(',');if(version!=='v1'||!value||value.length>200)continue;try{if(await crypto.subtle.verify('HMAC',key,Buffer.from(value,'base64'),signed))valid=true}catch{}}if(!valid)throw error('mail_signature_invalid');
 let value;try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(signed.subarray(prefix.length)))}catch{throw error('mail_event_invalid')};return {id,value};
}
