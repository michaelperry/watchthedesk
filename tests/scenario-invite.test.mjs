import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {scenarioPublicRoute} from '../worker/scenario-public.mjs';
import {unprotectCredential} from '../worker/scenario-production.mjs';
import {INVITE_CONSENT} from '../worker/scenario-invite.mjs';

const NOW=Date.parse('2026-12-06T23:40:00Z'), BASE='https://watchthedesk.com', key='2a'.repeat(32);
const cookie='desk_scenario_browser='+'b'.repeat(64), another='desk_scenario_browser='+'c'.repeat(64);
const noFetch=()=>assert.fail('Hosted invite flow cannot call a provider');
const noServices={snapshot:noFetch,analyze:noFetch};
function database(t){
 const conn=new DatabaseSync(':memory:');
 for(const f of ['0003_wandering_omega_flight.sql','0004_flowery_fixer.sql','0005_outgoing_roulette.sql'])conn.exec(readFileSync(new URL('../drizzle/'+f,import.meta.url),'utf8'));
 const stmt=(sql,args=[])=>({
  run:async()=>{const {changes}=conn.prepare(sql).run(...args);return {success:true,meta:{changes}}},
  first:async()=>conn.prepare(sql).get(...args)||null,
  bind:(...args)=>stmt(sql,args),
 });
 t.after(()=>conn.close());
 const db={prepare:sql=>stmt(sql),batch:async steps=>Promise.all(steps.map(s=>s.run()))};
 return {conn, env:{DB:db,DESK_SCENARIO_INTERNAL_TEST_CUSTOM:'1',DESK_SCENARIO_TOKEN_KEY:key,DESK_SCENARIO_PUBLIC_ENABLED:'0',DESK_SCENARIO_TESTING_UNCAPPED:'1',DESK_SCENARIO_LOCAL_PROVIDERS:{OPENAI_API_KEY:'fake-only'}}};
}
function request(suffix,method='GET',session=cookie,data,origin=BASE){
 return new Request(BASE+'/api/desk-scenario'+suffix,{method,headers:{Origin:origin,'Content-Type':'application/json',...(session?{Cookie:session}:{})},...(data!==undefined?{body:JSON.stringify(data)}:{})});
}
test('paused config offers one no-provider preview; simultaneous claims and direct paid runs are blocked',async t=>{
 const {env,conn}=database(t);
 const route=r=>scenarioPublicRoute(r,env,noFetch,NOW,noServices);
 const config=await route(request('','GET',null));
 assert.match(config.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Strict/);
 const c=await config.json();assert.equal(c.connected,false);assert.equal(c.invitePreview,true);
 assert.equal((await (await route(request('/invite-preview'))).json()).used,false);
 const claims=await Promise.all([route(request('/invite-preview','POST')),route(request('/invite-preview','POST'))]);
 assert.deepEqual(claims.map(x=>x.status).sort(),[200,409]);
 assert.equal((await (await route(request('/invite-preview'))).json()).used,true);
 assert.equal((await (await route(request('/invite-preview','GET',another))).json()).used,false);
 const paid=await route(request('','POST',cookie,{stake:100,hours:72,kind:'All markets',league:'all',requestId:'7f3326b3-9c2d-45f7-8890-5c717c9f0117'}));
 assert.equal(paid.status,503);
 assert.equal(conn.prepare('SELECT count(*) AS n FROM desk_public_runs').get().n,0);
});
test('access consent is private, distinct from newsletter, deduplicated, and sends no mail',async t=>{
 const {env,conn}=database(t);
 const route=r=>scenarioPublicRoute(r,env,noFetch,NOW,noServices);
 const email='test@example.invalid', opt={email,consent:INVITE_CONSENT};
 assert.equal((await route(request('/invite-list','POST',cookie,opt))).status,403);
 assert.equal((await route(request('/invite-preview','POST'))).status,200);
 assert.equal((await route(request('/invite-list','POST',cookie,opt,'https://other.test'))).status,403);
 assert.equal((await route(request('/invite-list','POST',cookie,{email,consent:'newsletter'}))).status,400);
 assert.equal((await route(request('/invite-list','POST',cookie,{...opt,website:'bot'}))).status,400);
 assert.equal((await route(request('/invite-list','POST',cookie,{...opt,email:'a'.repeat(1550)}))).status,400);
 const first=await (await route(request('/invite-list','POST',cookie,opt))).json();
 assert.deepEqual(await (await route(request('/invite-list','POST',cookie,{...opt,email:' TEST@Example.INVALID '}))).json(),first);
 assert.equal(first.saved,true);assert.match(first.message,/No newsletter signup/);
 const rows=conn.prepare('SELECT * FROM desk_invite_waitlist_v1').all();assert.equal(rows.length,1);
 assert.equal(rows[0].consent_version,INVITE_CONSENT);
 assert.ok(!JSON.stringify(rows).includes(email));
 assert.equal(await unprotectCredential(rows[0].recipient,key,'desk-invite:'+rows[0].email_id),email);
 assert.equal((await route(request('/invite-list'))).status,405);
 for(let i=0;i<2;i++)assert.equal((await route(request('/invite-list','POST',cookie,opt))).status,200);
 assert.equal((await route(request('/invite-list','POST',cookie,opt))).status,429);
});
