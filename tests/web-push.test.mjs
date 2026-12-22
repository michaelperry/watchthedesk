import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createECDH,createDecipheriv,createPublicKey,hkdfSync,randomBytes,verify} from 'node:crypto';
import {generateVapidKeys,validSubscription,usableSubscription,sendWebPush} from '../worker/web-push.mjs';

const base='https://fcm.googleapis.com/wp/device-token:abc_123';
const now=Date.parse('2026-12-17T15:11:12.950Z');
const payload={title:'The Desk · Paper trading',body:'Added $5.00 at 44.1¢ 🏀',url:'/trades?astra=2026-12-17'};
const encode=b=>b.toString('base64url');
const decode=s=>Buffer.from(s,'base64url');
function fixture(endpoint=base){
  const ecdh=createECDH('prime256v1');
  const ua=ecdh.generateKeys(),auth=randomBytes(16);
  return {ecdh,ua,auth,subscription:{endpoint,keys:{p256dh:encode(ua),auth:encode(auth)}}};
}
// An independent receiver using Node's OpenSSL-backed primitives.
function decrypt({ecdh,ua,auth},body){
  const b=Buffer.from(body);
  assert.equal(b.readUInt32BE(16),4096);
  assert.equal(b[20],65);assert.equal(b[21],4);
  const salt=b.subarray(0,16),sender=b.subarray(21,86);
  const shared=ecdh.computeSecret(sender);
  const ikm=hkdfSync('sha256',shared,auth,Buffer.concat([Buffer.from('WebPush: info\0'),ua,sender]),32);
  const aes=hkdfSync('sha256',ikm,salt,'Content-Encoding: aes128gcm\0',16);
  const iv=hkdfSync('sha256',ikm,salt,'Content-Encoding: nonce\0',12);
  const decryptor=createDecipheriv('aes-128-gcm',aes,iv);
  decryptor.setAuthTag(b.subarray(-16));
  const plain=Buffer.concat([decryptor.update(b.subarray(86,-16)),decryptor.final()]);
  assert.equal(plain.at(-1),2);
  return JSON.parse(plain.subarray(0,-1).toString('utf8'));
}
test('wire format decrypts and the ES256 VAPID signature binds the actual push origin',async()=>{
  const f=fixture(),vapid=await generateVapidKeys(),messages=[];
  const mock=async(url,init)=>{assert.equal(url,base);messages.push(init);return new Response(null,{status:201});};
  for(let i=0;i<2;i++)assert.equal(await sendWebPush(f.subscription,payload,vapid,mock,now),201);
  const [first,second]=messages;
  assert.equal(first.method,'POST');assert.equal(first.redirect,'manual');assert.equal(first.credentials,'omit');
  assert.ok(first.signal instanceof AbortSignal);
  const h=new Headers(first.headers);
  assert.equal(h.get('content-encoding'),'aes128gcm');assert.equal(h.get('content-type'),'application/octet-stream');
  assert.equal(h.get('ttl'),'900');assert.equal(h.get('urgency'),'normal');
  const [,head,claims,signature,publicKey]=/^vapid t=([\w-]+)\.([\w-]+)\.([\w-]+), k=([\w-]+)$/.exec(h.get('authorization'));
  assert.equal(publicKey,vapid.publicKey);assert.equal(decode(publicKey).length,65);assert.equal(decode(publicKey)[0],4);
  assert.deepEqual(JSON.parse(decode(head)),{typ:'JWT',alg:'ES256'});
  assert.deepEqual(JSON.parse(decode(claims)),{aud:'https://fcm.googleapis.com',exp:Math.floor(now/1000)+3600,sub:'https://watchthedesk.com/'});
  const pub=decode(publicKey),verifyKey=createPublicKey({key:{kty:'EC',crv:'P-256',x:encode(pub.subarray(1,33)),y:encode(pub.subarray(33))},format:'jwk'});
  assert.ok(verify('sha256',Buffer.from(head+'.'+claims),{key:verifyKey,dsaEncoding:'ieee-p1363'},decode(signature)));
  assert.equal(decode(signature).length,64);
  assert.ok(!JSON.stringify(first.headers).includes(vapid.privateKey));
  assert.notDeepEqual(first.body.slice(0,16),second.body.slice(0,16));
  assert.notDeepEqual(first.body.slice(21,86),second.body.slice(21,86));
  assert.notDeepEqual(Buffer.from(first.body.slice(21,86)),pub);
  assert.deepEqual(decrypt(f,first.body),payload);assert.deepEqual(decrypt(f,second.body),payload);
  const tampered=first.body.slice();tampered[90]^=1;assert.throws(()=>decrypt(f,tampered));
  assert.throws(()=>decrypt(fixture(),first.body));
});
test('a high priority fill gets only its remaining lifetime, including encryption time, and never sends past expiry',async()=>{
  const f=fixture(),vapid=await generateVapidKeys(),headers=[];
  const send=async(url,init)=>{
    assert.deepEqual(decrypt(f,init.body),payload);
    headers.push([init.headers.Urgency,init.headers.TTL]);return new Response(null,{status:201});
  };
  const attempt=elapsed=>sendWebPush(f.subscription,payload,vapid,send,now,{urgentUntil:now+120000,clock:()=>now+elapsed});
  assert.equal(await attempt(0),201);
  assert.equal(await attempt(55700),201);
  assert.equal(await attempt(119500),201);
  assert.equal(await attempt(120000),0);
  assert.equal(await attempt(127000),0);
  assert.deepEqual(headers,[['high','120'],['high','64'],['high','0']]);
});
test('a redirect is returned as a failure without sending credentials to a second destination',async()=>{
  const {subscription}=fixture(),keys=await generateVapidKeys(),calls=[];
  const status=await sendWebPush(subscription,payload,keys,async(url,init)=>{
    calls.push([url,init.redirect]);
    return new Response(null,{status:302,headers:{Location:'https://other.example/'}});
  });
  assert.deepEqual(calls,[[base,'manual']]);
  assert.equal(status,302);
});
test('only canonical browser push endpoints and canonical browser keys are accepted',async()=>{
  const {subscription:s}=fixture();
  for(const endpoint of [base,'https://fcm.googleapis.com/fcm/send/tok:en-1',
    'https://updates.push.services.mozilla.com/wpush/v2/abc_123-xyz',
    'https://web.push.apple.com/Qj5NBkAu-abc_123',
    'https://wns2-bl2p.notify.windows.com/w/?token=AwY%2fa%2B123%3d']){
    assert.equal(validSubscription({...s,endpoint}),true,endpoint);
    assert.equal(await usableSubscription({...s,endpoint}),true);
  }
  for(const endpoint of [undefined,42,'http://fcm.googleapis.com/wp/a','https://127.0.0.1/foo',
    'https://fcm.googleapis.com.example.org/wp/x','https://example.push.apple.com.attacker.com/a',
    'https://foo@fcm.googleapis.com/wp/t','https://fcm.googleapis.com@evil.test/wp/a',
    'https://fcm.googleapis.com:443/wp/a','https://fcm.googleapis.com:444/wp/a','https://fcm.googleapis.com/other',
    'https://fcm.googleapis.com/wp/../a','https://fcm.googleapis.com/wp/%0a','https://fcm.googleapis.com/wp/abc#',
    base+'?dest=x',base+'\n',base+'#here',base+' '.repeat(100),base+'x'.repeat(2049),
    'https://wns2-a.notify.windows.com/w/?token=abc%0d','https://web.push.apple.com//localhost']){
    assert.equal(validSubscription({...s,endpoint}),false,String(endpoint).slice(0,100));
  }
  for(const keys of [null,{}, {...s.keys,p256dh:encode(Buffer.alloc(65))},{...s.keys,auth:s.keys.auth+'='},
    {...s.keys,auth:encode(randomBytes(15))},{...s.keys,p256dh:'a'.repeat(200000)}])
    assert.equal(validSubscription({...s,keys}),false);
  assert.equal(validSubscription(null),false);
});
test('reject malformed points, unsafe destinations or oversize JSON before attempting a request',async()=>{
  const {subscription:s}=fixture(),vapid=await generateVapidKeys();
  let calls=0;
  const stub=async()=>{calls++;return new Response(null,{status:410});};
  const bad={...s,keys:{...s.keys,p256dh:encode(Buffer.concat([Buffer.from([4]),Buffer.alloc(64)]))}};
  assert.equal(await usableSubscription(bad),false);
  await assert.rejects(sendWebPush(bad,payload,vapid,stub));
  await assert.rejects(sendWebPush({...s,endpoint:'https://localhost/'},payload,vapid,stub),/invalid_push_subscription/);
  await assert.rejects(sendWebPush(s,{msg:'😃'.repeat(1000)},vapid,stub),/too_large/);
  await assert.rejects(sendWebPush(s,{}, {...vapid,publicKey:vapid.publicKey+'\r\n'},stub));
  assert.equal(calls,0);
  assert.equal(await sendWebPush(s,payload,vapid,stub),410);assert.equal(calls,1);
  await assert.rejects(sendWebPush(s,payload,vapid,async()=>{throw Error(s.endpoint);}),e=>e.message==='push_transport_failed');
});
test('largest permitted JSON fits one 4096-byte body, and 429 is returned to the caller',async()=>{
  const f=fixture(),keys=await generateVapidKeys();
  const full={x:'x'.repeat(3993-JSON.stringify({x:''}).length)};
  const result=await sendWebPush(f.subscription,full,keys,async(_,init)=>{
    assert.equal(init.body.byteLength,4096);
    assert.deepEqual(decrypt(f,init.body),full);return new Response('retry',{status:429});
  });
  assert.equal(result,429);
});
