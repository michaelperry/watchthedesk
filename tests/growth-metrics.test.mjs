import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {runInNewContext} from 'node:vm';
import {growthRoute} from '../worker/growth-metrics.mjs';
import {subscriptionRoute} from '../worker/subscriptions.mjs';
const site='https://watchthedesk.com',endpoint=site+'/api/desk-growth';
const context={visit:crypto.randomUUID(),page:'lakers-wolves-dec16',landing:'home',source:'instagram',medium:'organic_social',campaign:'lakers_wolves_1216',content:'story_link'};
const event={...context,event:'page_view'};
const post=(value=event,headers={})=>new Request(endpoint,{method:'POST',headers:{Origin:site,'Content-Type':'application/json',...headers},body:JSON.stringify(value)});
function database(t) {
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const dir=new URL('../drizzle/',import.meta.url);
  for(const f of readdirSync(dir).filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync(new URL(f,dir),'utf8'));
  const DB={prepare(sql){const stmt=db.prepare(sql);
    const result=(...v)=>({bind:result,async run(){return {success:true,meta:stmt.run(...v)};},async first(){return stmt.get(...v);},async all(){return {results:stmt.all(...v),success:true};}});
    return result();},
    async batch(statements){db.exec('BEGIN');try{const out=[];for(const s of statements)out.push(await s.run());db.exec('COMMIT');return out;}catch(e){db.exec('ROLLBACK');throw e;}}
  };
  return {DB,db,events:()=>db.prepare('select * from desk_growth_events order by rowid').all()};
}
const signup=(ctx,scope='all',email='test@example.invalid')=>new Request(site+'/api/subscribe',{method:'POST',
  headers:{Origin:site,Accept:'application/json','X-Desk-Metrics':JSON.stringify(ctx)},body:new URLSearchParams({email,preference:scope,
    ...(scope==='next'?{episode:new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(new Date())}:{})})});
test('growth endpoint is write-only, rejects spoofed outcomes, unbounded inputs and extra identifiers',async t=>{
 const env=database(t);
 assert.equal((await growthRoute(new Request(endpoint),env)).status,405);
 assert.equal((await growthRoute(post(event,{Origin:'https://other.invalid'}),env)).status,403);
 assert.equal((await growthRoute(post(event,{'Content-Type':'text/plain'}),env)).status,415);
 for(const extras of [{email:'test@example.invalid'},{visit:'anonymous'},{scope:'next'},{content:'example@example.invalid'},{campaign:'a'.repeat(900)},{source:'unknown'},
  {page:'home?private=true'},{event:'confirmed'},{event:'check_email'},{event:'saved_no_email'}]){
  assert.equal((await growthRoute(post({...event,...extras}),env)).status,400);
 }
 for(const headers of [{'DNT':'1'},{'Sec-GPC':'1'},{'X-Desk-QA':'1'},{'User-Agent':'Googlebot/2.1'}])assert.equal((await growthRoute(post(event,headers),env)).status,204);
 assert.deepEqual(env.events(),[]);
 assert.equal((await growthRoute(post(),{})).status,503);
});
test('deduplicates visits by event, route and scope, retains no raw session IDs and prunes older rows',async t=>{
 const env=database(t),now=Date.now();
 for(const extra of [{},{},{page:'game/0022600367'},{event:'video_start'},{event:'video_half'},{event:'share_intent'},{event:'cta_view'},
   {event:'signup_attempt',scope:'all'},{event:'signup_attempt',scope:'next'}])assert.equal((await growthRoute(post({...event,...extra}),env,now)).status,204);
 assert.equal(env.events().length,8);assert.equal(new Set(env.events().map(x=>x.visit)).size,1);
 assert(!JSON.stringify(env.events()).includes(context.visit));
 await growthRoute(post({...event,visit:crypto.randomUUID()}),env,now+36*86400000);
 assert.equal(env.events().length,1);
});
test('waitlist successes stay separate from confirms, including with a missing migration or invalid analytics header',async t=>{
 const env=database(t);
 for(const scope of ['all','all','next'])assert.equal((await (await subscriptionRoute(signup(context,scope),env)).json()).status,'saved_no_email');
 assert.deepEqual(env.events().map(e=>e.scope),['all','next']);
 assert(env.events().every(e=>e.event==='saved_no_email'&&!e.confirmation_key));
 assert(!JSON.stringify(env.events()).includes('test@example.invalid'));
 assert.equal((await subscriptionRoute(signup({email:'reader@example.invalid'}),env)).status,200);
 env.db.exec('drop table desk_growth_events');
 assert.equal((await subscriptionRoute(signup(context,'all','another@example.invalid'),env)).status,200);
 assert.equal(env.db.prepare('select count(*) n from email_subscribers').get().n,2);
 assert.equal(env.db.prepare('select count(*) n from email_outbox').get().n,0);
});
test('only a signed POST transitioning consent from pending to active counts, once, with original scope and source',async t=>{
 const env={...database(t),DESK_EMAIL_LINK_SECRET:'test-only-private-link-key-0123456789',DESK_EMAIL_ADMIN_SECRET:'test-only-admin-key-0123456789-ABC',DESK_EMAIL_ENABLED:'true',DESK_RESEND_API_KEY:'mock',DESK_EMAIL_POSTAL_ADDRESS:'Testing only'};
 const out=[],original=globalThis.fetch;t.after(()=>{globalThis.fetch=original;});
 globalThis.fetch=async(url,init)=>{out.push(JSON.parse(init.body));return Response.json({id:'mocked'});};
 for(const scope of ['next','all']){
   const visit={...context,visit:crypto.randomUUID()}, email=scope+'@example.invalid';
   const tasks=[],ctx={waitUntil(task){tasks.push(task);}};
   assert.equal((await (await subscriptionRoute(signup(visit,scope,email),env,ctx)).json()).status,'check_email');
   await Promise.all(tasks);const url=new URL(out.at(-1).text.match(/https:\/\/watchthedesk.com\/email\/confirm\?t=\S+/)[0]);
   assert.equal((await subscriptionRoute(new Request(url),env)).status,200);
   const logged=env.events().at(-1);assert.equal(logged.event,'check_email');assert.equal(logged.scope,scope);assert(logged.confirmation_key);
   const use=()=>subscriptionRoute(new Request(site+'/email/confirm',{method:'POST',headers:{Origin:site},body:url.searchParams}),env);
   assert.equal((await use()).status,200);await use();
   const events=env.events().filter(e=>e.scope===scope);assert.deepEqual(events.map(e=>e.event),['check_email','confirmed']);
   assert(events.every(e=>e.visit===logged.visit&&e.source==='instagram'&&e.confirmation_key===null));assert(!JSON.stringify(events).includes(url.searchParams.get('t').split('.')[0]));
 }
});
const script=readFileSync(new URL('../public/desk-metrics.js',import.meta.url),'utf8');
function browser(href,overrides={},store=new Map()){
 const hooks={},bodies=[],loc=new URL(href),on=(type,fn)=>{hooks[type]=fn;};
 const doc={hidden:false,referrer:'',addEventListener:on,querySelectorAll:()=>[]};
 const window={addEventListener:on,crypto,document:doc,navigator:overrides,location:loc,fetch:async(_,init)=>{assert.equal(init.credentials,'omit');assert.equal(init.referrerPolicy,'no-referrer');bodies.push(JSON.parse(init.body));return {ok:true};},
   IntersectionObserver:class{constructor(cb){hooks.expose=cb;}observe(){}},sessionStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}};
 runInNewContext(script,{window,...window,URL,URLSearchParams,TextEncoder,setTimeout});
 return {window,hooks,bodies,loc};
}
const tick=()=>new Promise(done=>setTimeout(done,15));
test('browser captures actual play time, CTA, route, share and signup intent without query parameters or form values',async()=>{
 const store=new Map(),{window,hooks,bodies,loc}=browser(site+'/lakers-wolves-dec16?utm_source=ig&utm_campaign=lakers_wolves_1216&utm_content=story_link&unrelated=secret',{},store);
 await tick();
 const info=JSON.parse(window.deskMetrics.signupHeaders()['X-Desk-Metrics']);assert.equal(info.source,'instagram');assert.equal(info.content,'story_link');
 assert.equal(info.page,'lakers-wolves-dec16');
 hooks.expose([{isIntersecting:true,intersectionRatio:0.6}]);hooks.expose([{isIntersecting:true,intersectionRatio:1}]);
 const video={tagName:'VIDEO',duration:30,played:{length:1,start:()=>0,end:()=>1},currentTime:23};
 hooks.timeupdate({target:video});await tick();assert(!bodies.some(x=>x.event==='video_half'));
 video.played.end=()=>16;hooks.timeupdate({target:video});
 hooks.submit({target:{getAttribute:()=>'/api/subscribe',elements:{preference:{value:'next'},email:{value:'hidden@example.invalid'}}}});
 window.deskMetrics.share();
 loc.pathname='/';loc.hash='#track-record';hooks.hashchange();await tick();
 assert.deepEqual(bodies.map(x=>x.event),['page_view','cta_view','video_start','video_half','signup_attempt','share_intent','page_view']);
 assert.equal(bodies.at(-1).page,'track-record');assert.equal(bodies.at(-1).landing,'lakers-wolves-dec16');
 assert(!/secret|example.invalid/.test(JSON.stringify(bodies)));
 const next=browser(site+'/#simulator',{},store);await tick();
 assert.equal(next.bodies[0].visit,info.visit);assert.equal(next.bodies[0].campaign,info.campaign);
});
test('test tabs and private pages are excluded and custom campaign names are pseudonymous',async()=>{
 const store=new Map();
 const cases=[browser(site+'/?desk_qa=1',{},store),browser(site+'/',{},store),browser(site+'/?report=secret'),browser(site+'/',{doNotTrack:'1'}),browser(site+'/',{globalPrivacyControl:true}),browser('https://localhost:1234/')];
 const custom=browser(site+'/?utm_source=x&utm_campaign=campaign_2026&utm_content=user%40example.invalid');
 await tick();for(const c of cases){assert.equal(c.bodies.length,0);assert(!c.window.deskMetrics);}
 assert.match(custom.bodies[0].campaign,/^h_[a-f0-9]{16}$/);assert.equal(custom.bodies[0].content,'other');
});

test('episode library and legacy videos have explicit page labels, private paths remain generic',async()=>{
 for(const [path,expected] of [['trades','simulator'],['episodes','episodes'],['dallas-denver','dallas-denver'],['dallas-denver-full','dallas-denver'],['packers-rams','packers-rams-nov25'],['something-unknown','other']]){
   const session=browser(site+'/'+path);await tick();
   assert.equal(session.bodies[0].landing,expected);
   assert.equal(session.bodies[0].page,expected);
 }
});

import {reelLinks,reelRoute} from '../worker/reel-links.mjs';
import {summarize} from '../scripts/reel-funnel.mjs';
test('each placement has a permanent same-origin public landing and discards arbitrary query data',()=>{
 assert.equal(reelLinks.length,9);
 assert.equal(new Set(reelLinks.map(x=>x.path)).size,9);
 for(const row of reelLinks){
  for(const method of ['GET','HEAD']){
   const r=reelRoute(new Request(site+row.path.toUpperCase()+'/?utm_source=spoof&desk_qa=1&token=private&next=https://other.invalid',{method}));
   assert.equal(r.status,302);assert.equal(r.headers.get('cache-control'),'no-store');
   const u=new URL(r.headers.get('location'));
   assert.equal(u.origin,site);assert.equal(u.pathname,'/');assert.equal(u.hash,'#game/0022600380');
   assert.deepEqual(Object.fromEntries(u.searchParams),{utm_source:row.source,utm_medium:row.medium,utm_campaign:'split01',utm_content:row.content,desk_qa:'1'});
  }
  assert.equal(reelRoute(new Request(site+row.path,{method:'POST'})).status,405);
 }
 assert.equal(reelRoute(new Request(site+'/unrelated')),undefined);
});
test('preexisting Reel links upgrade without hijacking ordinary episode traffic or dropping test exclusions',async()=>{
 const loc=new URL(site+'/lakers-wolves-dec16?utm_source=instagram&utm_campaign=split01&utm_content=hook_b&desk_qa=1');
 let target='';loc.replace=x=>{target=x;};
 runInNewContext(script,{window:{},location:loc,URLSearchParams});
 assert.equal(target,'/r/lal-min-ig-b?desk_qa=1');
 const normal=browser(site+'/lakers-wolves-dec16');await tick();assert.equal(normal.bodies[0].page,'lakers-wolves-dec16');
});
test('a new tagged placement starts its own visit and preserves its game through ordinary navigation',async()=>{
 const store=new Map(),orig=browser(site+'/',{},store);await tick();
 const href=path=>reelRoute(new Request(site+path)).headers.get('location');
 const a=browser(href('/la1'),{},store),first=JSON.parse(a.window.deskMetrics.signupHeaders()['X-Desk-Metrics']);
 assert.deepEqual([first.source,first.medium,first.campaign,first.content,first.landing],['other','video','split01','video_a','game/0022600380']);
 assert.notEqual(first.visit,orig.bodies[0].visit);await tick();
 const second=browser(site+'/episodes',{},store);await tick();
 assert.equal(second.bodies[0].visit,first.visit);assert.equal(second.bodies[0].landing,first.landing);
 const b=browser(href('/r/lal-min-ig-b'),{},store);await tick();assert.notEqual(b.bodies[0].visit,first.visit);
 assert.deepEqual([b.bodies[0].source,b.bodies[0].content],['instagram','story_b']);
 const reload=browser(href('/r/lal-min-ig-b'),{},store);await tick();assert.equal(reload.bodies[0].visit,b.bodies[0].visit);
});
test('real redirect → visit → form → private report across every placement, excluding duplicates, repeat consent and one-offs',async t=>{
 const env=database(t);
 async function testJourney(row,index,scope='all'){
  const session=browser(reelRoute(new Request(site+row.path)).headers.get('location'));
  session.hooks.expose([{isIntersecting:true,intersectionRatio:1}]);
  session.hooks.submit({target:{getAttribute:()=>'/api/subscribe',elements:{preference:{value:scope}}}});
  await tick();
  for(const body of session.bodies)assert.equal((await growthRoute(post(body),env)).status,204);
  const d=JSON.parse(session.window.deskMetrics.signupHeaders()['X-Desk-Metrics']);
  const r=await subscriptionRoute(signup(d,scope,'sample'+index+'@example.invalid'),env);
  assert.equal(r.status,200);return r.json();
 }
 const first=await testJourney(reelLinks[0],0);
 for(const [i,item] of reelLinks.entries())if(i)await testJourney(item,i);
 const again=await testJourney(reelLinks[0],0);assert.deepEqual(again,first);
 env.db.exec("UPDATE email_subscribers SET requested_at=0 WHERE email='sample0@example.invalid'");
 assert.deepEqual(await testJourney(reelLinks[0],0),first);
 await testJourney(reelLinks[1],777,'next');
 const rows=env.events(),report=summarize(rows);
 assert.equal(report.totals.visits,12);assert.equal(report.totals.gameDetails,12);
 assert.equal(report.totals.newContacts,9);assert.equal(report.totals.recurringRequests,11);
 assert.equal(report.totals.oneOffSuccess,1);assert.equal(report.totals.confirmed,0);
 assert.equal(report.groups.length,9);
 for(const item of reelLinks){
  const g=report.groups.find(x=>x.source===item.source&&x.content===item.content);
  assert.equal(g.newContacts,1);assert.equal(g.landing,'game/0022600380');
 }
 assert.equal(rows.filter(r=>r.new_contact===0).length,2);
 assert(!JSON.stringify(rows).includes('@'));assert(!JSON.stringify(report).includes(rows[0].visit));
});
