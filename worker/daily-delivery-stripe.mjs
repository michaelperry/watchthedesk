// Primary contract: https://docs.stripe.com/webhooks and
// https://docs.stripe.com/billing/subscriptions/webhooks . No paid model calls.
const API='https://api.stripe.com/v1',MAX_BODY=256*1024,MAX_RESPONSE=512*1024;
const enc=new TextEncoder();
export function stripeError(code,status=503){return Object.assign(Error(code),{code,status});}
export function stripeConfigured(env){return /^(?:sk|rk)_(?:test|live)_[A-Za-z0-9_]{8,}$/.test(env.DESK_DELIVERY_STRIPE_SECRET_KEY||'')&&/^price_[A-Za-z0-9]+$/.test(env.DESK_DELIVERY_STRIPE_PRICE_ID||'')&&/^\d{4}-\d{2}-\d{2}(?:\.[a-z]+)?$/.test(env.DESK_DELIVERY_STRIPE_API_VERSION||'');}
async function bytes(body,max){const reader=body?.getReader();if(!reader)return new Uint8Array();const parts=[];let size=0;try{while(true){const item=await reader.read();if(item.done)break;size+=item.value.byteLength;if(size>max)throw stripeError('stripe_body_too_large',413);parts.push(item.value)}}catch(error){await reader.cancel().catch(()=>{});throw error}const result=new Uint8Array(size);let at=0;for(const part of parts){result.set(part,at);at+=part.length}return result;}
export async function stripeRequest(env,path,{method='GET',body,idempotencyKey}={},get=fetch){
 if(!stripeConfigured(env))throw stripeError('stripe_not_configured');
 const url=new URL(API+path);if(!path.startsWith('/')||url.origin!=='https://api.stripe.com'||!/^\/v1\/(?:prices\/price_[A-Za-z0-9]+|subscriptions\/sub_[A-Za-z0-9]+|invoices\/in_[A-Za-z0-9]+|checkout\/sessions(?:\/cs_[A-Za-z0-9_]+)?|billing_portal\/sessions)$/.test(url.pathname)||!['GET','POST'].includes(method))throw stripeError('stripe_operation_invalid',400);
 const headers={Authorization:'Bearer '+env.DESK_DELIVERY_STRIPE_SECRET_KEY,'Stripe-Version':env.DESK_DELIVERY_STRIPE_API_VERSION};if(body)headers['Content-Type']='application/x-www-form-urlencoded';if(idempotencyKey){if(typeof idempotencyKey!=='string'||idempotencyKey.length>255||/[\r\n]/.test(idempotencyKey))throw stripeError('stripe_operation_invalid',400);headers['Idempotency-Key']=idempotencyKey;}
 let response;try{response=await get(url.toString(),{method,headers,...(body?{body:body instanceof URLSearchParams?body.toString():new URLSearchParams(body).toString()}:{}),redirect:'manual',signal:AbortSignal.timeout(20000)})}catch{throw stripeError('stripe_transport_unavailable')}
 let value;try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await bytes(response.body,MAX_RESPONSE)))}catch(error){if(error.code==='stripe_body_too_large')throw error;throw stripeError('stripe_response_invalid')}
 if(!response.ok)throw stripeError('stripe_http_'+response.status,response.status===404?404:503);
 if(!value||typeof value!=='object'||Array.isArray(value))throw stripeError('stripe_response_invalid');return value;
}
export function validMonthlyPrice(price,env){const recurring=price?.recurring;return price?.id===env.DESK_DELIVERY_STRIPE_PRICE_ID&&price.active===true&&price.currency==='usd'&&price.unit_amount===1000&&recurring?.interval==='month'&&recurring.interval_count===1&&price.type==='recurring'&&typeof price.product==='object'&&price.product?.active===true;}
export async function validateMonthlyPrice(env,get=fetch){const price=await stripeRequest(env,'/prices/'+env.DESK_DELIVERY_STRIPE_PRICE_ID+'?expand%5B%5D=product',{},get);if(!validMonthlyPrice(price,env))throw stripeError('stripe_price_mismatch');return price;}
export async function verifyStripeWebhook(request,env,now=Date.now()){
 const secret=env.DESK_DELIVERY_STRIPE_WEBHOOK_SECRET;if(typeof secret!=='string'||!/^whsec_[A-Za-z0-9_]{8,}$/.test(secret))throw stripeError('stripe_webhook_not_configured');
 const header=request.headers.get('stripe-signature')||'';if(header.length>4096)throw stripeError('stripe_signature_invalid',400);
 const values=header.split(',').map(v=>v.trim().split('=')),stamps=values.filter(([k])=>k==='t').map(([,v])=>v),signatures=values.filter(([k])=>k==='v1').map(([,v])=>v);
 if(stamps.length!==1||!/^\d{1,12}$/.test(stamps[0]||'')||signatures.length<1||signatures.length>10||signatures.some(s=>!/^[a-f0-9]{64}$/.test(s||'')))throw stripeError('stripe_signature_invalid',400);
 const stamp=Number(stamps[0])*1000;if(!Number.isFinite(now)||Math.abs(now-stamp)>300000)throw stripeError('stripe_signature_expired',400);
 const raw=await bytes(request.body,MAX_BODY),prefix=enc.encode(stamps[0]+'.'),signed=new Uint8Array(prefix.length+raw.length);signed.set(prefix);signed.set(raw,prefix.length);
 const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);let matched=false;for(const signature of signatures){const sig=Uint8Array.from(signature.match(/../g),b=>parseInt(b,16));if(await crypto.subtle.verify('HMAC',key,sig,signed))matched=true;}if(!matched)throw stripeError('stripe_signature_invalid',400);
 let event;try{event=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw))}catch{throw stripeError('stripe_event_invalid',400)}
 if(!/^evt_[A-Za-z0-9]+$/.test(event?.id||'')||typeof event.type!=='string'||event.type.length>100||!event.data?.object||event.livemode!==/^(?:sk|rk)_live_/.test(env.DESK_DELIVERY_STRIPE_SECRET_KEY||'')||event.api_version!==env.DESK_DELIVERY_STRIPE_API_VERSION)throw stripeError('stripe_event_invalid',400);
 return event;
}
