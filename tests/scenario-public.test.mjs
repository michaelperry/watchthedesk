import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import fs from 'node:fs';
test('unexpected route errors log only safe categories and stack locations',async()=>{
 const messages=[],original=console.error;console.error=(...args)=>messages.push(args.join(' '));
 try{const e=env({prepare(){throw Error('private-provider-secret-value must stay private');}});const response=await scenarioPublicRoute(request(),e,fetch,NOW);assert.equal(response.status,503);assert.match(messages.join(' '),/desk_scenario_route_failed/);assert.ok(!messages.join(' ').includes('private-provider-secret-value'));assert.ok(!(await response.text()).includes('private-provider-secret-value'));}finally{console.error=original;}
});
import {scenarioPublicRoute} from '../worker/scenario-public.mjs';
const NOW=Date.now(),KEY='2a'.repeat(32),ID='7f3326b3-9c2d-45f7-8890-5c717c9f0117',BASE='https://watchthedesk.com',COOKIE='desk_scenario_browser='+'b'.repeat(64);
function db(){const conn=new DatabaseSync(':memory:');for(const f of ['0003_wandering_omega_flight.sql','0004_flowery_fixer.sql','0005_outgoing_roulette.sql'])conn.exec(fs.readFileSync(new URL('../drizzle/'+f,import.meta.url),'utf8').replaceAll('--> statement-breakpoint',''));return {conn,prepare(sql){const s=conn.prepare(sql);return {bind(...args){return {run:async()=>s.run(...args),first:async()=>s.get(...args)||null,all:async()=>({results:s.all(...args)})}}}}}}
function request(path='',method='GET',b,session=COOKIE){return new Request(BASE+'/api/desk-scenario'+path,{method,headers:{...(session?{Cookie:session}:{}),Origin:BASE,'Content-Type':'application/json'},...(b?{body:JSON.stringify(b)}:{})})}
const values=Object.fromEntries(['OPENAI_API_KEY','XAI_API_KEY','MUSE_API_KEY','ANTHROPIC_API_KEY','GEMINI_API_KEY'].map(k=>[k,'private-key-'+k]));
function env(DB){return {DB,DESK_SCENARIO_INTERNAL_TEST_CUSTOM:'1',DESK_SCENARIO_TOKEN_KEY:KEY,DESK_SCENARIO_PROVISION_TOKEN:'provision-secret',DESK_SCENARIO_PROVISION_EXPIRES:String(NOW+600000),DESK_SCENARIO_PUBLIC_ENABLED:'1',DESK_SCENARIO_DAILY_LIMIT:'5'}}
async function provision(e){const r=request('/provision','POST',values);r.headers.set('Authorization','Bearer provision-secret');return scenarioPublicRoute(r,e,()=>assert.fail('No provider request during provisioning'),NOW)}
const opts={requestId:ID,stake:100,hours:72,kind:'All markets',league:'all'};
const packet={createdAt:new Date(NOW).toISOString(),quotes:[],coverage:{selectedMarkets:1,evidenceLinkedOutcomes:2}};
test('no account is needed; config issues an anonymous secure browser cookie without leaking credentials',async()=>{const DB=db(),e=env(DB);assert.equal((await provision(e)).status,200);const r=await scenarioPublicRoute(request('','GET',null,null),e,fetch,NOW);const d=await r.json();assert.equal(d.mode,'public');assert.equal(d.requiresSignIn,false);assert.equal(d.connected,true);assert.match(r.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Strict/);assert.ok(!JSON.stringify(d).includes('private-key'));DB.conn.close()});
test('provisioning is authenticated, time-bounded, one-use, and encrypts keys at rest',async()=>{const DB=db(),e=env(DB);assert.equal((await scenarioPublicRoute(request('/provision','POST',values),e,fetch,NOW)).status,403);assert.equal((await provision(e)).status,200);assert.equal((await provision(e)).status,409);const row=DB.conn.prepare('SELECT encrypted FROM desk_public_config').get();assert.ok(!row.encrypted.includes('private-key'));const r=request('/provision','POST',values);r.headers.set('Authorization','Bearer provision-secret');assert.equal((await scenarioPublicRoute(r,e,fetch,NOW+700000)).status,403);DB.conn.close()});
test('one shared snapshot, five independent provider requests, idempotent per Anchor, and explicit public sharing',async()=>{const DB=db(),e=env(DB);await provision(e);let snapshots=0,calls=0;const services={snapshot:async()=>{snapshots++;return packet},analyze:async(id,options,keys,get,p)=>{calls++;assert.equal(keys.OPENAI_API_KEY,values.OPENAI_API_KEY);assert.deepEqual(p,packet);return {id,status:'complete',ballot:{decision:'pass',plays:[],cash:100,staked:0},rawResponse:{private:'body'},receipt:{responseId:'real-provider-shaped-receipt'}}}};
 const first=await scenarioPublicRoute(request('','POST',opts),e,fetch,NOW,services);assert.equal(first.status,202);await scenarioPublicRoute(request('','POST',opts),e,fetch,NOW,services);assert.equal(snapshots,1);
 for(const anchor of ['dot','grok','muse','claude','neon']){const r=await scenarioPublicRoute(request('/analyze','POST',{id:ID,anchor}),e,fetch,NOW,services);assert.equal(r.status,200);assert.ok(!JSON.stringify(await r.json()).includes('private'));await scenarioPublicRoute(request('/analyze','POST',{id:ID,anchor}),e,fetch,NOW,services)}assert.equal(calls,5);
 const run=await (await scenarioPublicRoute(request('?id='+ID),e,fetch,NOW)).json();assert.equal(run.status,'completed');assert.equal(run.results.length,5);assert.equal(run.ready,true);
 const other='desk_scenario_browser='+'c'.repeat(64);assert.equal((await scenarioPublicRoute(request('?id='+ID,'GET',null,other),e,fetch,NOW)).status,404);
 const shared=await (await scenarioPublicRoute(request('/share','POST',{id:ID}),e,fetch,NOW)).json();const shareId=new URL(shared.url).searchParams.get('scenario');const read=await (await scenarioPublicRoute(request('/share?id='+shareId,'GET',null,null),e,fetch,NOW)).json();assert.equal(read.results.length,5);assert.equal(read.readOnly,true);assert.ok(!JSON.stringify(read).includes('private'));DB.conn.close()});
test('cross-site submissions, unsupported options, and global usage limit cannot reach providers',async()=>{const DB=db(),e=env(DB);await provision(e);const services={snapshot:async()=>packet,analyze:()=>assert.fail('No inference')};const r=request('','POST',opts);r.headers.set('origin','https://evil.test');assert.equal((await scenarioPublicRoute(r,e,fetch,NOW,services)).status,403);assert.equal((await scenarioPublicRoute(request('','POST',{...opts,kind:'unsupported'}),e,fetch,NOW,services)).status,400);
 await scenarioPublicRoute(request('','POST',opts),{...e,DESK_SCENARIO_DAILY_LIMIT:'1'},fetch,NOW,services);DB.conn.prepare('UPDATE desk_public_runs SET active=0').run();assert.equal((await scenarioPublicRoute(request('','POST',{...opts,requestId:ID.replace('7f','8f')}),{...e,DESK_SCENARIO_DAILY_LIMIT:'1'},fetch,NOW,services)).status,429);DB.conn.close()});
test('a paid provider operation is claimed once even across overlapping requests',async()=>{const DB=db(),e=env(DB);await provision(e);let calls=0,release;const services={snapshot:async()=>packet,analyze:async id=>{calls++;await new Promise(resolve=>release=resolve);return {id,status:'error',message:'fixture failure'}}};await scenarioPublicRoute(request('','POST',opts),e,fetch,NOW,services);const a=scenarioPublicRoute(request('/analyze','POST',{id:ID,anchor:'dot'}),e,fetch,NOW,services);await new Promise(resolve=>setTimeout(resolve,20));const b=await scenarioPublicRoute(request('/analyze','POST',{id:ID,anchor:'dot'}),e,fetch,NOW,services);assert.equal(b.status,202);assert.equal(calls,1);release();await a;DB.conn.close()});

test('authenticated live evidence is used only while fresh, without changing the on-demand quote time',async()=>{
 const DB=db(),e={...env(DB),DESK_EVIDENCE_SYNC_TOKEN:'evidence-feed-secret'};await provision(e);
 const capturedAt=new Date(NOW).toISOString(),record={league:'nba',date:new Date(NOW+86400000).toISOString(),observedAt:capturedAt,name:'Away at Home',source:'https://www.espn.com/nba/game/_/gameId/fixture',teams:[{name:'Away'},{name:'Home'}]};
 const payload={capturedAt,evidence:[record]};assert.equal((await scenarioPublicRoute(request('/evidence','POST',payload),e,fetch,NOW)).status,403);
 const update=request('/evidence','POST',payload);update.headers.set('authorization','Bearer evidence-feed-secret');assert.equal((await scenarioPublicRoute(update,e,fetch,NOW)).status,200);
 let observed;const services={snapshot:async(options,get,policy)=>{observed=policy.evidence;return packet},analyze:()=>assert.fail('No provider needed for source check')};
 await scenarioPublicRoute(request('','POST',opts),e,fetch,NOW,services);assert.deepEqual(observed,[record]);DB.conn.prepare('UPDATE desk_public_runs SET active=0').run();
 await scenarioPublicRoute(request('','POST',{...opts,requestId:ID.replace('7f','9f')}),e,fetch,NOW+46*60000,services);assert.equal(observed,undefined);DB.conn.close();
});

test('failed data checks and no-evidence snapshots do not consume the funded analysis budget',async()=>{
 const DB=db(),e={...env(DB),DESK_SCENARIO_DAILY_LIMIT:'1'};await provision(e);
 const empty={...packet,coverage:{selectedMarkets:0,evidenceLinkedOutcomes:0}};let current=empty;const services={snapshot:async()=>current,analyze:()=>assert.fail('No provider calls during quota checks')};
 for(let i=0;i<5;i++){const id=ID.slice(0,-1)+String(i);const response=await scenarioPublicRoute(request('','POST',{...opts,requestId:id}),e,fetch,NOW,services);assert.equal(response.status,202);DB.conn.prepare('UPDATE desk_public_runs SET active=0').run()}
 current=packet;assert.equal((await scenarioPublicRoute(request('','POST',{...opts,requestId:ID.slice(0,-1)+'8'}),e,fetch,NOW,services)).status,202);DB.conn.prepare('UPDATE desk_public_runs SET active=0').run();
 assert.equal((await scenarioPublicRoute(request('','POST',{...opts,requestId:ID.slice(0,-1)+'9'}),e,fetch,NOW,services)).status,429);DB.conn.close();
});
test('capacity is visible before a submit, honors rolling windows, and does not start work',async()=>{
 const DB=db(),e={...env(DB),DESK_SCENARIO_DAILY_LIMIT:'1'};await provision(e);
 let snapshots=0;const services={snapshot:async()=>{snapshots++;return packet},analyze:()=>assert.fail('No inference')};
 assert.equal((await scenarioPublicRoute(request('','POST',opts),e,fetch,NOW,services)).status,202);
 DB.conn.prepare('UPDATE desk_public_runs SET active=0').run();
 const other='desk_scenario_browser='+'c'.repeat(64);
 const config=await(await scenarioPublicRoute(request('','GET',null,other),e,fetch,NOW+1000,services)).json();
 assert.equal(config.availability.state,'full');
 assert.equal(Date.parse(config.availability.retryAt),Math.ceil((NOW+86400000)/60000)*60000);
 assert.ok(!JSON.stringify(config).includes(ID));
 const blocked=await scenarioPublicRoute(request('','POST',{...opts,requestId:ID.replace('7f','8f')},other),e,fetch,NOW+1000,services);
 assert.equal(blocked.status,429);assert.ok(Number(blocked.headers.get('Retry-After'))>86000);
 assert.equal((await blocked.json()).retryAt,config.availability.retryAt);
 assert.equal((await(await scenarioPublicRoute(request('','GET',null,other),e,fetch,NOW+86400001,services)).json()).availability,null);
 assert.equal(snapshots,1);DB.conn.close();
});

test('demand pilot counts distinct browser-days, accepted comparisons and interest without payment or provider work',async()=>{
 const DB=db(),e=env(DB);await provision(e);
 const t=Date.parse('2026-12-05T18:00:00Z'),post=(b,clock=t,session=COOKIE)=>scenarioPublicRoute(request('/demand','POST',b,session),e,()=>assert.fail('No external requests for demand events'),clock);
 const other='desk_scenario_browser='+'c'.repeat(64);
 assert.equal((await post({event:'view'},t,null)).status,400);
 assert.equal((await post({event:'view'},t-86400000)).status,410);
 assert.equal((await post({event:'view',email:'never-store@example.com'})).status,400);
 assert.equal((await post({event:'interest',id:ID})).status,409);
 for(const clock of [t,t,t+86400000])assert.equal((await post({event:'view'},clock)).status,200);
 const services={snapshot:async()=>packet,analyze:async id=>({id,status:'complete',ballot:{decision:'pass',plays:[],cash:100,staked:0},receipt:{responseId:'test'}})};
 assert.equal((await scenarioPublicRoute(request('','POST',opts),e,fetch,t,services)).status,202);
 for(const anchor of ['dot','grok','muse','claude','neon'])assert.equal((await scenarioPublicRoute(request('/analyze','POST',{id:ID,anchor}),e,fetch,t,services)).status,200);
 assert.equal((await post({event:'interest',id:ID},t,other)).status,409);
 for(const clock of [t,t,t+86400000])assert.equal((await post({event:'interest',id:ID},clock)).status,200);
 const rows=DB.conn.prepare('SELECT * FROM desk_sim_demand').all();
 assert.deepEqual(rows.map(x=>x.event).sort(),['attempt','complete','interest','view','view']);
 assert.equal(new Set(rows.map(x=>x.browser)).size,1);
 assert.equal(new Set(rows.map(x=>x.day)).size,2);
 assert.ok(!JSON.stringify(rows).includes(ID));
 assert.equal((await post({event:'view'},t+8*86400000)).status,410);
 DB.conn.close();
});

test('authorized unlimited testing bypasses all run-count caps and expires automatically',async()=>{
 const DB=db(),until=NOW+60000,e={...env(DB),DESK_SCENARIO_DAILY_LIMIT:'1',DESK_SCENARIO_UNLIMITED_UNTIL:new Date(until).toISOString()};await provision(e);
 let snapshots=0;const services={snapshot:async()=>{snapshots++;return packet},analyze:()=>assert.fail('Quota tests must not invoke providers')};
 const id=i=>ID.slice(0,-12)+i.toString(16).padStart(12,'0');
 for(let i=0;i<35;i++){
  const b={...opts,requestId:id(i)};
  assert.equal((await scenarioPublicRoute(request('','POST',b),e,fetch,NOW,services)).status,202);
  assert.equal((await scenarioPublicRoute(request('','POST',b),e,fetch,NOW,services)).status,200);
  // An actual in-flight comparison still protects against overlapping dispatch.
  if(i===0)assert.equal((await scenarioPublicRoute(request('','POST',{...opts,requestId:id(100)}),e,fetch,NOW,services)).status,409);
  DB.conn.prepare('UPDATE desk_public_runs SET active=0').run();
 }
 assert.equal(snapshots,35);
 const open=await(await scenarioPublicRoute(request(),e,fetch,NOW,services)).json();
 assert.equal(open.availability,null);assert.equal(open.testing.unlimited,true);assert.equal(open.testing.until,new Date(until).toISOString());
 const crossSite=request('','POST',{...opts,requestId:id(101)});crossSite.headers.set('origin','https://evil.test');
 assert.equal((await scenarioPublicRoute(crossSite,e,fetch,NOW,services)).status,403);
 for(const config of [e,{...e,DESK_SCENARIO_UNLIMITED_UNTIL:'invalid'}]){
  const closed=await(await scenarioPublicRoute(request(),config,fetch,until,services)).json();assert.equal(closed.availability.state,'full');assert.equal(closed.testing,null);
  assert.equal((await scenarioPublicRoute(request('','POST',{...opts,requestId:id(102)}),config,fetch,until,services)).status,429);
 }
 assert.equal(snapshots,35);DB.conn.close();
});

test('open daily testing has no weekend expiry and bypasses run-count caps until disabled',async()=>{
 const DB=db(),e={...env(DB),DESK_SCENARIO_DAILY_LIMIT:'1',DESK_SCENARIO_TESTING_UNCAPPED:'1',DESK_SCENARIO_UNLIMITED_UNTIL:new Date(NOW-86400000).toISOString()};await provision(e);
 const services={snapshot:async()=>packet,analyze:()=>assert.fail('Access checks must not invoke providers')};
 for(let i=0;i<35;i++){
  const requestId=ID.slice(0,-12)+i.toString(16).padStart(12,'0');
  assert.equal((await scenarioPublicRoute(request('','POST',{...opts,requestId}),e,fetch,NOW,services)).status,202);
  DB.conn.prepare('UPDATE desk_public_runs SET active=0').run();
 }
 for(const now of [NOW,NOW+30*86400000]){
  const config=await(await scenarioPublicRoute(request(),e,fetch,now,services)).json();assert.equal(config.availability,null);assert.deepEqual(config.testing,{unlimited:true,until:null});
 }
 const closed=await(await scenarioPublicRoute(request(),{...e,DESK_SCENARIO_TESTING_UNCAPPED:'0'},fetch,NOW,services)).json();assert.equal(closed.testing,null);assert.equal(closed.availability.state,'full');DB.conn.close();
});

test('player research refresh is protected, encrypted, fresh and passed to public prop runs without a login',async()=>{
 const DB=db(),e={...env(DB),DESK_EVIDENCE_SYNC_TOKEN:'feed-secret'};await provision(e);const player={league:'nba',playerId:'1',teamId:'2',playerName:'Player',teamName:'Team',observedAt:new Date(NOW).toISOString(),sources:['https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/1/gamelog?season=2027'],games:[{date:new Date(NOW-86400000).toISOString(),stats:{points:0,assists:null}}]},payload={league:'nba',capturedAt:new Date(NOW).toISOString(),players:[player]};
 assert.equal((await scenarioPublicRoute(request('/research','POST',payload),e,fetch,NOW)).status,403);const refresh=request('/research','POST',payload);refresh.headers.set('authorization','Bearer feed-secret');assert.equal((await scenarioPublicRoute(refresh,e,fetch,NOW)).status,200);assert.ok(!DB.conn.prepare("SELECT encrypted FROM desk_public_config WHERE id='research:nba'").get().encrypted.includes('Player'));
 let received;const services={snapshot:async(o,g,p)=>{received=p.players;return packet}};assert.equal((await scenarioPublicRoute(request('','POST',{...opts,kind:'Player props'}),e,fetch,NOW,services)).status,202);assert.deepEqual(received,[player]);DB.conn.prepare('UPDATE desk_public_runs SET active=0').run();await scenarioPublicRoute(request('','POST',{...opts,kind:'Player props',requestId:ID.replace('7f','9f')}),e,fetch,NOW+21*60000,services);assert.deepEqual(received,[]);DB.conn.close();
});

test('native Run uses the shared engine, owner isolation, idempotency and normal funded caps',async()=>{
 const DB=db(),e={...env(DB),DESK_SCENARIO_DAILY_LIMIT:'1',DESK_SCENARIO_UNLIMITED_UNTIL:new Date(NOW+60000).toISOString()};await provision(e);
 let snapshots=0,calls=0;
 const services={snapshot:async()=>{snapshots++;return packet},
  analyze:async id=>{calls++;return {id,status:'complete',ballot:{decision:'pass',plays:[],cash:100,staked:0}}}};
 const noNetwork=()=>assert.fail('No network allowed in native route tests');
 const send=(path='',token,body)=>scenarioPublicRoute(new Request(BASE+'/api/desk-scenario/native'+path,{method:body?'POST':'GET',
  headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},
  ...(body?{body:JSON.stringify(body)}:{})}),e,noNetwork,NOW,services);
 const {token}=await (await send('/session')).json();
 const get=await (await send('',token)).json();
 assert.equal(get.testing,null);
 assert.equal(snapshots+calls,0);
 assert.equal((await send('',token,opts)).status,202);
 assert.equal((await send('',token,opts)).status,200);
 assert.equal(snapshots,1);
 for(const anchor of ['dot','grok','muse','claude','neon']){
  assert.equal((await send('/analyze',token,{id:ID,anchor})).status,200);
  assert.equal((await send('/analyze',token,{id:ID,anchor})).status,200);
 }
 const run=await (await send('?id='+ID,token)).json();
 assert.equal(run.status,'completed');assert.equal(run.results.length,5);assert.equal(calls,5);
 const other=(await (await send('/session')).json()).token;
 assert.equal((await send('?id='+ID,other)).status,404);
 assert.equal((await send('',other,{...opts,requestId:ID.replace('7f','8f')})).status,429);
 assert.equal(snapshots,1);DB.conn.close();
});

test('a capture storage failure releases the slot without analysis or leaking diagnostics',async()=>{
 const DB=db(),e=env(DB);await provision(e);
 const original=DB.prepare.bind(DB);
 DB.prepare=sql=>{
  if(sql==='UPDATE desk_public_runs SET packet=? WHERE id=?')return {bind:()=>({run:async()=>{throw Error('private storage message')}})};
  return original(sql);
 };
 const services={snapshot:async()=>packet,analyze:()=>assert.fail('No model calls when setup fails')};
 const res=await scenarioPublicRoute(request('','POST',opts),e,fetch,NOW,services);
 assert.equal(res.status,503);const answer=await res.json();
 assert.equal(answer.code,'capture_write_failed');
 assert.match(answer.error,/run slot was released/);
 assert.doesNotMatch(JSON.stringify(answer),/private storage message/);
 assert.deepEqual([...DB.conn.prepare('SELECT active,packet FROM desk_public_runs').all()].map(x=>[x.active,x.packet]),[[0,null]]);
 DB.prepare=original;
 const retry=await scenarioPublicRoute(request('','POST',{...opts,requestId:ID.slice(0,-1)+'8'}),e,fetch,NOW+1000,services);
 assert.equal(retry.status,202);
 DB.conn.close();
});

test('a capture encoding failure releases only its own unpublished run',async()=>{
 const DB=db(),e=env(DB);await provision(e);
 const services={planCapture:async()=>({markets:[{marketId:'1'}],batches:[],toJSON(){throw Error('private malformed manifest')}}),analyze:()=>assert.fail('No model calls when encoding fails')};
 const r=await scenarioPublicRoute(request('','POST',opts),e,fetch,NOW,services);
 assert.equal(r.status,503);
 assert.equal((await r.json()).code,'capture_encode_failed');
 assert.equal(DB.conn.prepare('SELECT active FROM desk_public_runs WHERE id=?').get(ID).active,0);
 DB.conn.close();
});

test('an interrupted write acknowledgement does not stop a committed comparison',async()=>{
 const DB=db(),e=env(DB);await provision(e);
 const original=DB.prepare.bind(DB);
 DB.prepare=sql=>sql==='UPDATE desk_public_runs SET packet=? WHERE id=?'
  ?{bind:(...a)=>({run:async()=>{await original(sql).bind(...a).run();throw Error('interrupted write acknowledgement')}})}
  :original(sql);
 const services={snapshot:async()=>packet,analyze:()=>assert.fail('No model calls during setup')};
 const r=await scenarioPublicRoute(request('','POST',opts),e,fetch,NOW,services);
 assert.equal(r.status,202);const answer=await r.json();assert.equal(answer.id,ID);assert.equal(answer.status,'analyzing');assert.equal(answer.ready,true);
 assert.equal(DB.conn.prepare('SELECT active FROM desk_public_runs WHERE id=?').get(ID).active,1);
 DB.conn.close();
});

test('a market manifest wider than one storage cell starts without dropping any data',async()=>{
 const [{randomBytes},{pack,readCaptureManifest,fullStageRows}]=await Promise.all([import('node:crypto'),import('../worker/scenario-full.mjs')]);
 const DB=db(),e=env(DB);await provision(e);
 const manifest={markets:[{kind:'Teams',marketId:'m1',tokenIds:['101','102']}],batches:[{index:0,marketIds:['m1']}],coverage:{},enrichmentBlob:randomBytes(1650000).toString('base64')};
 assert.throws(()=>pack({...manifest,pipeline:'full-universe-v1'}),/Compressed capture storage bound exceeded/);
 const services={planCapture:async()=>manifest,analyze:()=>assert.fail('No models called during capture admission')};
 const r=await scenarioPublicRoute(request('','POST',opts),e,fetch,NOW,services);assert.equal(r.status,202);
 const row=DB.conn.prepare('SELECT * FROM desk_public_runs WHERE id=?').get(ID);
 const head=JSON.parse(row.packet);assert.equal(head.encoding,'desk-manifest-shards-v1');
 assert.equal(head.summary.outcomeCount,2);
 const parts=DB.conn.prepare('SELECT LENGTH(result) AS size FROM desk_public_ballots WHERE run_id=?').all(ID);
 assert.ok(parts.length>=3&&parts.every(p=>p.size<=750002));
 assert.deepEqual(await readCaptureManifest(DB,row),{...manifest,pipeline:'full-universe-v1'});
 assert.deepEqual(await fullStageRows(DB,ID),[]);
 DB.conn.prepare("UPDATE desk_public_ballots SET result='null' WHERE run_id=? AND anchor='manifest:0'").run(ID);
 await assert.rejects(readCaptureManifest(DB,row),/Missing capture manifest shard/);
 DB.conn.close();
});

test('the explicit managed Muse secret repairs only Muse and is never exposed to visitors',async()=>{
 const DB=db(),e=env(DB);await provision(e);const key='verified-replacement-muse-key';e.MUSE_API_KEY=' '+key+'\n';e.DESK_SCENARIO_RUNNER_SECRET='runner-secret-for-managed-muse-'.repeat(2);
 const bootstrap=request('/runner/compute','POST',{action:'bootstrap'});bootstrap.headers.set('authorization','Bearer '+e.DESK_SCENARIO_RUNNER_SECRET);
 const response=await scenarioPublicRoute(bootstrap,e,()=>assert.fail('No generation during key lookup'),NOW);assert.equal(response.status,200);const runtime=await response.json();assert.equal(runtime.providers.MUSE_API_KEY,key);for(const [name,value] of Object.entries(values))if(name!=='MUSE_API_KEY')assert.equal(runtime.providers[name],value);
 const browser=await(await scenarioPublicRoute(request(),e,fetch,NOW)).json();assert.equal(browser.connected,true);assert.ok(!JSON.stringify(browser).includes(key));assert.ok(!DB.conn.prepare('SELECT encrypted FROM desk_public_config').get().encrypted.includes(key));
 e.MUSE_API_KEY='invalid';assert.equal((await scenarioPublicRoute(request(),e,fetch,NOW)).status,503);DB.conn.close();
});
