import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {pushSettings} from '../worker/push-settings.mjs';
import {generateVapidKeys} from '../worker/web-push.mjs';
const origin='https://watchthedesk.com',path=origin+'/api/desk-autopilot/push';
const start=Date.parse('2026-12-17T14:00:00Z');
async function fixture(t){
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 db.exec('PRAGMA foreign_keys = ON');
 db.exec(readFileSync(new URL('../drizzle/0017_trade_push.sql',import.meta.url),'utf8'));
 const {publicKey,privateKey}=await generateVapidKeys();
 const env={DESK_PUSH_PUBLIC_KEY:publicKey,DESK_PUSH_PRIVATE_KEY:privateKey,
   DB:{prepare(sql){const stmt=db.prepare(sql);return {bind:(...args)=>({first:async()=>stmt.get(...args)??null,run:async()=>stmt.run(...args)})}}}};
 const headers={Origin:origin,'X-Desk-Intent':'trade-alerts','Content-Type':'application/json','Sec-Fetch-Site':'same-origin','CF-Connecting-IP':'192.0.2.5'};
 const subscription={endpoint:'https://fcm.googleapis.com/wp/fakeToken',keys:{p256dh:(await generateVapidKeys()).publicKey,auth:Buffer.alloc(16,2).toString('base64url')}};
 const sent=[];
 const post=(action,patch={},opts={})=>pushSettings(new Request(path,{method:'POST',headers:{...headers,...opts.headers},
   body:JSON.stringify({subscription,action,cadence:'all',...patch})}),env,
   {now:opts.now??start,send:async (...args)=>{sent.push(args);return opts.code??201;}});
 return {db,env,post,subscription,sent,config:()=>pushSettings(new Request(path),env)};
}
test('public configuration, status and updates expose no private keys, endpoints or address',async t=>{
 const x=await fixture(t),{post,env,db}=x;
 assert.deepEqual(await (await x.config()).json(),{enabled:true,publicKey:env.DESK_PUSH_PUBLIC_KEY});
 assert.deepEqual(await (await post('status')).json(),{subscribed:false,cadence:null});
 assert.deepEqual(await (await post('subscribe')).json(),{subscribed:true,cadence:'all'});
 await post('subscribe',{}, {now:start+60});
 assert.equal(db.prepare('SELECT created FROM desk_push_subscriptions').get().created,start);
 assert.equal((await post('subscribe',{cadence:'recap'},{now:start+100})).status,200);
 assert.equal(db.prepare('SELECT created FROM desk_push_subscriptions').get().created,start+100);
 assert.deepEqual(await (await post('status')).json(),{subscribed:true,cadence:'recap'});
 assert.equal(x.sent.length,0);
 assert.ok(!JSON.stringify(db.prepare('SELECT * FROM desk_push_limits').all()).includes('192.0.2.5'));
 const row=db.prepare('SELECT id FROM desk_push_subscriptions').get();
 db.prepare('INSERT INTO desk_push_deliveries VALUES(?,?,?,?)').run(row.id,'one',start,'sent');
 assert.equal((await post('unsubscribe')).status,200);
 assert.equal((await post('unsubscribe')).status,200);
 assert.equal(db.prepare('SELECT * FROM desk_push_deliveries').get(),undefined);
 assert.equal(db.prepare('SELECT * FROM desk_push_subscriptions').get(),undefined);
 delete env.DESK_PUSH_PRIVATE_KEY;
 assert.deepEqual(await (await x.config()).json(),{enabled:false,publicKey:null});
 assert.equal((await post('subscribe')).status,503);
});
test('blocks cross-origin, malformed, oversized and unsupported endpoints before saving',async t=>{
 const {post,subscription,db,sent}=await fixture(t);
 for(const headers of [{'Sec-Fetch-Site':'cross-site'},{Origin:'https://invalid.example'},{'X-Desk-Intent':'unrelated'}]){
  assert.equal((await post('subscribe',{},{headers})).status,403);
 }
 assert.equal((await post('subscribe',{},{headers:{'Content-Type':'text/plain'}})).status,415);
 for(const patch of [{cadence:'other'},{subscription:null},{extra:'z'.repeat(4200)},
  {subscription:{...subscription,endpoint:'https://invalid.example/wp/test'}},
  {subscription:{...subscription,keys:{...subscription.keys,p256dh:Buffer.concat([Buffer.from([4]),Buffer.alloc(64)]).toString('base64url')}}}])
   assert.equal((await post('subscribe',patch)).status,400);
 assert.equal(db.prepare('SELECT * FROM desk_push_subscriptions').get(),undefined);assert.equal(sent.length,0);
});
test('a valid browser key bundle is required for every operation, including unsubscription',async t=>{
 const {post,subscription}=await fixture(t);
 await post('subscribe');
 const other={subscription:{...subscription,keys:{...subscription.keys,auth:Buffer.alloc(16,3).toString('base64url')}}};
 assert.equal((await post('subscribe',other)).status,409);
 assert.equal((await post('test',other)).status,404);
 assert.equal((await (await post('status',other)).json()).subscribed,false);
 await post('unsubscribe',other);
 assert.equal((await (await post('status')).json()).subscribed,true);
});
test('a provider returning gone during registration preserves consent and still limits test rate',async t=>{
 const {post}=await fixture(t);
 await post('subscribe');
 const response=await post('test',{}, {now:start+10000,code:410});
 assert.equal(response.status,425);
 assert.equal(response.headers.get('Retry-After'),'60');
 assert.equal((await (await post('status')).json()).subscribed,true);
 assert.equal((await post('test',{}, {now:start+15000})).status,429);
 assert.equal((await post('test',{}, {now:start+70000})).status,200);
});
test('explicit test uses fixed server copy, limited to once per minute, and removes expired devices',async t=>{
 const {post,sent,db}=await fixture(t);
 assert.equal((await post('test')).status,404);
 await post('subscribe');
 const a=await post('test',{body:'untrusted',url:'https://invalid.example'});
 assert.deepEqual(await a.json(),{subscribed:true,cadence:'all',testAccepted:true});
 assert.equal(sent[0][1].url,'/trades');assert.doesNotMatch(sent[0][1].body,/untrusted/);
 assert.equal((await post('test')).status,429);assert.equal(sent.length,1);
 assert.equal((await post('test',{},{now:start+60000,code:503})).status,502);
 assert.equal((await post('test',{},{now:start+120000,code:410})).status,410);
 assert.equal(db.prepare('SELECT * FROM desk_push_subscriptions').get(),undefined);
});
