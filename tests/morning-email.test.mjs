import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {morningClock,morningPayload,loadMorningPayload,renderMorningEdition} from '../worker/morning-email-content.mjs';
import {morningEmailRoute,runMorningTick} from '../worker/morning-email.mjs';
import {subscriptionRoute} from '../worker/subscriptions.mjs';
import {morningEmailEditions,terminalEditions} from '../scripts/build-terminal-editions.mjs';

const base='https://watchthedesk.com',day='2026-12-09',now=Date.parse(day+'T15:01:00Z'),start='2026-12-10T03:00:00Z';
const fixture='ncaam-ncaa-1',admin='test-no-real-secrets-only-1234567890',subject='Example A at Example B';
const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2l4AAAAASUVORK5CYII=';
const heroImage={ext:'png',base64:png};
const anchors=['dot','grok','muse','claude','neon'];
function inputs(){
 const episode={day,fixture,startsAt:start,visibleFrom:day+'T14:59:00Z',title:'Example matchup: full episode',page:'/example-game',mp4:'/video/example.mp4',poster:'/video/example.png'};
 const game={id:fixture,away:'Example A',home:'Example B',picks:anchors.map(anchor=>({anchor,forecast:{team:'Example B',awayScore:71,homeScore:76,receivedAt:day+'T14:30:00Z'}}))};
 const editions={schemaVersion:1,episodes:[episode]},picks={schemaVersion:1,days:[{day,episode:'example-game',games:[game]}]};
 return {episode,game,editions,picks};
}
function harness(t){
 const sql=new DatabaseSync(':memory:');
 for(const f of ['0000_closed_aqueduct.sql','0001_dapper_mathemanic.sql','0020_desk_morning_email.sql'])sql.exec(readFileSync(new URL('../drizzle/'+f,import.meta.url),'utf8'));
 sql.exec('PRAGMA foreign_keys=ON');
 const db={
  prepare(query){
   const s=sql.prepare(query),make=(...args)=>({bind:(...v)=>make(...v),sync:()=>({success:true,meta:s.run(...args)}),
      async run(){return this.sync();},async first(){return s.get(...args)??null;},async all(){return {success:true,results:s.all(...args)};}});
   return make();
  },
  async batch(statements){sql.exec('BEGIN');try{const o=statements.map(x=>x.sync());sql.exec('COMMIT');return o;}catch(e){sql.exec('ROLLBACK');throw e;}}
 };
 t.after(()=>sql.close());
 const env={DB:db,DESK_MORNING_EMAIL_ENABLED:'true',DESK_MORNING_EMAIL_SCHEDULE_ENABLED:'true',DESK_EMAIL_ADMIN_SECRET:admin,
  DESK_EMAIL_LINK_SECRET:'test-link-secret-only-123456789012',DESK_RESEND_API_KEY:'test-mock',DESK_EMAIL_POSTAL_ADDRESS:'Test Street, No Delivery'};
 const sent=[];let outcome=()=>({status:'accepted',id:'mock-'+sent.length});
 const provider={async send(body,key){sent.push({body,key});return outcome(body,key);}};
 const call=(path,opts={},time=now,envOverride=env)=>morningEmailRoute(new Request(base+path,opts),envOverride,{now:time,provider});
 const signup=(email,time=now-60000,extra={},envOverride=env)=>call('/api/email/morning/subscribe',{method:'POST',body:new URLSearchParams({email,preference:'morning',...extra}),
    headers:{Origin:base,Accept:'application/json'}},time,envOverride);
 const formToken=(action,body)=>{
   const m=body.text.match(new RegExp(base+'/email/morning/'+action+'\\?t=([^\\s]+)'));assert.ok(m);return m[1];
 };
 const confirm=(tok,time=now-10000,method='POST')=>call('/email/morning/confirm'+(method==='GET'?'?t='+tok:''),{method,headers:{Origin:base},...(method==='POST'?{body:new URLSearchParams({t:tok})}:{})},time);
 const ref=inputs();
 const verify=async time=>{const p=morningPayload(ref.editions,ref.picks,time);return p?{...p,heroImage:ref.heroImage??heroImage}:null;};
 const tick=(time=now,extra={})=>runMorningTick(env,{now:time,verify,provider,...extra});
 return {sql,env,sent,provider,signup,formToken,confirm,call,tick,ref,setOutcome(fn){outcome=fn;}};
}

test('morning manifest uses the Terminal fixture and adds its verified start time',()=>{
 const desk=readFileSync(new URL('../public/desk.js',import.meta.url),'utf8'),schedule=readFileSync(new URL('../public/desk-schedule.js',import.meta.url),'utf8');
 const records=terminalEditions(desk);
 const episode=records.find(r=>r.day==='2026-12-08');
 assert.equal(episode.fixture,'ncaam-ncaa-6651424');
 assert.ok(records.every(r=>!('startsAt' in r)));
 const manifest=morningEmailEditions(desk,schedule,new Date('2026-12-08T17:00:00Z'));
 const hou=manifest.episodes.find(x=>x.day==='2026-12-08');assert.equal(hou.fixture,episode.fixture);
 assert.match(hou.page,/houston-alabama-dec08/);assert.equal(hou.startsAt,'2026-12-08T23:30:00Z');
});

test('seasonal 7 a.m. Pacific clock is not a fixed UTC hour',()=>{
 assert.deepEqual(morningClock(now),{day,minute:421});
 assert.deepEqual(morningClock(Date.parse('2026-07-01T14:01:00Z')),{day:'2026-07-01',minute:421});
});
test('content refuses stale, partial, future, mismatched, expired and host-controlled inputs',()=>{
 const a=inputs(),p=morningPayload(a.editions,a.picks,now);
 assert.equal(p.fixture,fixture);assert.deepEqual(p.picks.map(x=>x.anchor),['Dot','Grok','Muse','Claude','Neon']);
 for(const mutate of [
  b=>b.episode.fixture='other', b=>b.game.picks.pop(),b=>b.game.picks.push(b.game.picks[0]),
  b=>b.episode.visibleFrom=day+'T15:02:00Z',b=>b.episode.startsAt=day+'T15:00:00Z',
  b=>b.episode.day='2026-12-08',b=>b.picks.days[0].episode='different',b=>b.episode.page='//evil.example/x',
  b=>b.game.picks[0].forecast.receivedAt='2026-12-05T01:00:00Z',b=>b.game.picks[0].forecast.team='unknown',
  b=>b.game.picks[0].forecast.awayScore=80,
 ]){const b=inputs();mutate(b);assert.equal(morningPayload(b.editions,b.picks,now),null);}
});
test('episode poster opens its exact episode and CTA below picks uses distinct same-day games',()=>{
 const {editions,picks}=inputs();
 const tiny=morningPayload(editions,picks,now);
 const render=e=>renderMorningEdition(e,base+'/preview-only','Private draft');
 assert.equal(tiny.otherGames,0);
 assert.doesNotMatch(render(tiny).html,/other game/);
 picks.days[0].games.push({id:'unique-one'});
 assert.match(render(morningPayload(editions,picks,now)).html,/See 1 other game<\/a>/);
 picks.days[0].games.push(...Array.from({length:53},(_,i)=>({id:'match-'+i})),{id:'unique-one'},{id:'bad id'});
 picks.days.push({day:'2026-12-10',games:[{id:'later-game'}]});
 const e=morningPayload(editions,picks,now),draft=render({...e,heroImage});
 assert.equal(e.otherGames,54);
 assert.match(draft.html,/<a href="https:\/\/watchthedesk\.com\/example-game"[^>]+><img src="cid:desk-episode-hero"/);
 assert.ok(draft.html.indexOf('<img')<draft.html.indexOf('The five picks'));
 assert.ok(draft.html.indexOf('See 54 other games')>draft.html.lastIndexOf('Neon'));
 assert.match(draft.html,/href="https:\/\/watchthedesk\.com\/#games-view"[^>]*>See 54 other games/);
 assert.match(draft.text,/See 54 other games: https:\/\/watchthedesk\.com\/#games-view/);
 assert.doesNotMatch(render({...e,poster:'//outside.example/image.png'}).html,/<img/);
 assert.match(draft.html,/Watch the full episode/);
 assert.deepEqual(draft.attachments,[{filename:'desk-episode-hero.png',content:png,content_type:'image/png',content_id:'desk-episode-hero'}]);
 const without=render(e);assert.doesNotMatch(without.html,/<img/);
 assert.equal(without.attachments,undefined);
 assert.match(without.html,/Watch the full episode/);assert.match(without.html,/See 54 other games/);
 assert.match(without.text,/Watch the full episode: https/);
});
test('anonymous first-party readback verifies HTML, video and poster; missing media blocks content',async()=>{
 const {editions,picks}=inputs();const hits=[];
 function get(problem=''){return async (url,o)=>{
  assert.ok(url.startsWith(base+'/'));assert.equal(o.redirect,'error');assert.equal(o.headers?.Authorization,undefined);hits.push(url);
  if(url.endsWith('desk-email-editions-v1.json'))return Response.json(editions);
  if(url.endsWith('desk-terminal-picks-v1.json'))return Response.json(picks);
  if(url.endsWith('.png')){assert.equal(o.method,undefined);return new Response(problem==='oversize'?new Uint8Array(65537):problem==='notImage'?'not an image':Buffer.from(png,'base64'),{headers:{'Content-Type':'image/png'}});}
  assert.equal(o.method,'HEAD');
  if(url.endsWith('.mp4'))return new Response(null,{status:problem==='missingVideo'?404:200,headers:{'Content-Type':'video/mp4'}});
  return new Response(null,{headers:{'Content-Type':'text/html; charset=utf-8'}});
 };}
 assert.equal((await loadMorningPayload(now,get())).fixture,fixture);
 assert.deepEqual((await loadMorningPayload(now,get())).heroImage,heroImage);
 for(const problem of ['missingVideo','notImage','oversize'])assert.equal(await loadMorningPayload(now,get(problem)),null);
 assert.equal(hits.length,25);
});
test('new branded double opt-in is explicit; scanner GET, duplicate signup, old list and late enrollment are harmless',async t=>{
 const a=harness(t);
 assert.equal((await a.signup('reject.@example.invalid')).status,400);
 assert.equal((await a.signup('old@example.invalid',now-60000,{preference:'all'})).status,400);
 assert.equal((await a.signup('quiet@example.invalid',now-60000,{}, {...a.env,DESK_MORNING_EMAIL_ENABLED:'false'})).status,200);
 assert.equal(a.sent.length,0);
 await a.signup('Reader@Example.Invalid');await a.signup('reader@example.invalid');
 assert.equal(a.sent.length,1);const welcome=a.sent[0].body;
 assert.match(welcome.subject,/Confirm your seat/);assert.match(welcome.html,/<table role="presentation"/);
 assert.match(welcome.text,/7 a.m. Pacific/);assert.match(welcome.html,/Confirm my email/);
 assert.doesNotMatch(welcome.html,/reader@example/);
 const tok=a.formToken('confirm',welcome);
 assert.equal((await a.confirm(tok,now-10000,'GET')).status,200);
 assert.equal(a.sql.prepare("SELECT status FROM email_morning_contacts WHERE email='reader@example.invalid'").get().status,'pending');
 assert.equal((await a.confirm(tok)).status,200);
 assert.equal(a.sql.prepare("SELECT status FROM email_morning_contacts WHERE email='reader@example.invalid'").get().status,'active');
 a.sql.prepare("INSERT INTO email_subscribers(email,cycle,preference,status,requested_at,updated_at,consent_version,confirmed_at) VALUES('legacy@example.invalid','old','all','active',?,?,?,?)").run(now-100,now-100,'desk-episode-email-v2',now-100);
 assert.equal((await a.tick()).queued,1);assert.equal(a.sent.length,2);
 const edition=a.sent[1].body;
 assert.equal(edition.subject,'The Desk this morning: '+subject);assert.deepEqual(edition.to,['reader@example.invalid']);
 assert.equal(edition.headers['List-Unsubscribe-Post'],'List-Unsubscribe=One-Click');
 for(const name of ['Dot','Grok','Muse','Claude','Neon'])assert.ok(edition.html.includes(name));
 const before=a.sent.length;await a.tick(now+60000);assert.equal(a.sent.length,before);
 assert.equal(subscriptionRoute(new Request(base+'/api/owner/subscribers'),a.env),undefined);
});

test('retry keeps exact same frozen content/key; withdrawal cancels retries and another day cannot reuse edition',async t=>{
 const a=harness(t);
 await a.signup('test@example.invalid');const tok=a.formToken('confirm',a.sent[0].body);await a.confirm(tok);
 a.setOutcome(()=>({status:'retry',code:'provider_uncertain'}));
 assert.equal((await a.tick()).outcomes.retry,1);
 a.ref.episode.title='Later edit must not change payload';
 a.ref.heroImage={...heroImage,base64:'differentBytes'};
 assert.equal(a.sent[1].body.attachments[0].content,png);
 assert.equal((await a.tick(now+65000)).outcomes.retry,1);
 assert.deepEqual(a.sent[1],a.sent[2]);
 const stop=a.formToken('unsubscribe',a.sent[1].body),r=await a.call('/email/morning/unsubscribe?t='+stop,
  {method:'POST',body:new URLSearchParams({'List-Unsubscribe':'One-Click'})},now+70000);
 assert.equal(r.status,204);
 assert.equal((await a.tick(now+200000)).outcomes.canceled,1);
 assert.equal(a.sent.length,3);
 assert.equal((await a.tick(now+86400000)).state,'content_unavailable');
 assert.equal(a.sent.length,3);
});
test('tick requires owner-held authorization; dry run only verifies, no DB edition or dispatches',async t=>{
 const a=harness(t);
 async function call(secret){
  return morningEmailRoute(new Request(base+'/api/email/morning/tick?dry_run=1',{method:'POST',headers:{Authorization:'Bearer '+secret}}),a.env,{
   now,provider:()=>assert.fail('no send'),verify:async()=>morningPayload(a.ref.editions,a.ref.picks,now)});
 }
 assert.equal((await call('invalid')).status,403);assert.equal((await (await call(admin)).json()).state,'content_ready');
 assert.equal(a.sql.prepare('SELECT count(*) c FROM email_morning_editions').get().c,0);
 assert.equal((await a.tick(now-120000)).state,'outside_window');
 assert.equal((await a.tick(now+60*60000)).state,'outside_window');
 assert.equal(a.sent.length,0);
});

test('parallel ticks do not duplicate a single email or widen the intended audience',async t=>{
 const a=harness(t);
 for(const n of ['first','second','pending','withdrawn'])await a.signup(n+'@example.invalid');
 for(const i of [0,1,3])await a.confirm(a.formToken('confirm',a.sent[i].body),now-10000);
 const c=a.sql.prepare("SELECT id FROM email_morning_contacts WHERE email='withdrawn@example.invalid'").get();
 a.sql.prepare("UPDATE email_morning_contacts SET status='unsubscribed',withdrawn_at=? WHERE id=?").run(now-5000,c.id);
 const [x,y]=await Promise.all([a.tick(),a.tick()]);
 assert.equal(Number(!!x.created)+Number(!!y.created),1);
 assert.deepEqual(a.sent.slice(4).map(p=>p.body.to[0]).sort(),['first@example.invalid','second@example.invalid']);
 assert.equal(a.sql.prepare('SELECT count(*) AS n FROM email_morning_outbox WHERE kind=?').get('edition').n,2);
});

test('legacy and morning audience freezes suppress an already queued duplicate in either direction',async t=>{
 const a=harness(t), {enqueueEpisode}=await import('../worker/email-delivery.mjs');
 for(const who of ['before','after']){await a.signup(who+'@example.invalid');await a.confirm(a.formToken('confirm',a.sent.at(-1).body));}
 function legacy(who){a.sql.prepare("INSERT INTO email_subscribers(email,cycle,preference,status,requested_at,updated_at,consent_version,confirmed_at) VALUES(?,?,'all','active',?,?,?,?)").run(who+'@example.invalid',who,now-10000,now-10000,'desk-episode-email-v2',now-10000);}
 legacy('before');
 const old=await enqueueEpisode(a.env,{episode:day,title:'One-time alert',path:'/example-game.html'},now-1000);
 assert.equal(old.queued,1);
 assert.equal((await a.tick()).queued,1);
 assert.deepEqual(a.sent[2].body.to,['after@example.invalid']);
 // Releasing an episode on another date when no morning is queued still honors the distinct old consent.
 legacy('after');
 assert.equal((await enqueueEpisode(a.env,{episode:'2026-12-10',title:'Next one-time alert',path:'/example-game.html'},now+86400000)).queued,2);
 // Model the actual ordering race with fresh old-release data on this day:
 // only the address that already got the morning edition must be suppressed.
 a.sql.exec('DELETE FROM email_outbox; DELETE FROM email_episodes');
 const later=await enqueueEpisode(a.env,{episode:day,title:'Later one-time alert',path:'/example-game.html'},now+60000);
 assert.equal(later.queued,1);
 const audience=a.sql.prepare('SELECT s.email FROM email_outbox o JOIN email_subscribers s ON s.id=o.subscriber_id WHERE o.episode=?').all(day);
 assert.deepEqual(audience.map(x=>x.email),['before@example.invalid']);
});

test('Resend transport transmits embedded attachment using raw REST wire keys without network',async()=>{
 const {resendAdapter}=await import('../worker/email-delivery.mjs');
 const {editions,picks}=inputs();
 const payload=renderMorningEdition({...morningPayload(editions,picks,now),heroImage},base+'/preview-only','Test sender');
 const adapter=resendAdapter({DESK_RESEND_API_KEY:'mock'},async (url,request)=>{
  assert.equal(url,'https://api.resend.com/emails');
  assert.equal(request.headers['Idempotency-Key'],'test-key');
  const body=JSON.parse(request.body);
  assert.ok(body.html.includes('cid:desk-episode-hero'));
  assert.equal(body.attachments[0].content_id,'desk-episode-hero');
  assert.equal(body.attachments[0].content,png);
  assert.equal(body.attachments[0].path,undefined);
  return Response.json({id:'mock-provider-id'});
 });
 assert.deepEqual(await adapter.send(payload,'test-key'),{status:'accepted',id:'mock-provider-id'});
});
