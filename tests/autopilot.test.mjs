// Local integration tests. All receipts, model names and fixture data are test
// inputs. The complete writer path runs against an isolated in-memory database.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {autopilotRoute,readBoard} from '../worker/autopilot.mjs';

const day='2026-12-16',now=Date.parse('2026-12-16T20:05:00.000Z');
const iso=t=>new Date(t).toISOString();
const key='a'.repeat(64),sha=b=>createHash('sha256').update(b).digest('hex');
const sign=data=>createHmac('sha256',key).update(data).digest('hex');
const base='https://watchthedesk.com/api/desk-autopilot/';
const models={openai:'gpt-6.3-astra',grok:'grok-4.7',muse:'muse-wonder-1.0',claude:'claude-fable-5-2',neon:'gemini-4-neon'};
const agents=Object.keys(models);
const migration=readFileSync(new URL('../drizzle/0011_autopilot.sql',import.meta.url),'utf8');
function database(t) {
  const sql=new DatabaseSync(':memory:');t.after(()=>sql.close());
  sql.exec(migration);
  sql.exec(readFileSync(new URL('../drizzle/0013_trades.sql',import.meta.url),'utf8'));
  function prepare(q,args=[]) {
    const s=sql.prepare(q);
    function apply() {
      const results=s.all(...args);
      const info=sql.prepare('SELECT changes() AS changes,last_insert_rowid() AS last_row_id').get();
      return {success:true,results,meta:{...info,rows_written:info.changes}};
    }
    return {
      bind:(...a)=>prepare(q,a),first:async col=>{const r=s.get(...args);return col?r?.[col]??null:r??null;},
      all:async()=>apply(),run:async()=>apply(),raw:async()=>s.all(...args).map(r=>Object.values(r)),apply
    };
  }
  const DB={prepare,exec:async q=>sql.exec(q),batch:async statements=>{
    sql.exec('BEGIN IMMEDIATE');
    try {const result=statements.map(s=>s.apply());sql.exec('COMMIT');return result;}
    catch(e) {sql.exec('ROLLBACK');throw e;}
  }};
  return {sql,DB};
}
function setup(t) {
  const {sql,DB}=database(t),env={DB,DESK_AUTOPILOT_SIGNING_KEY:key};
  const call=async(action,body,{at=now,ts=at,signature,raw=JSON.stringify(body),signedAction=action,
    signedRaw=raw,auth=true,method='POST',runtime=env,onAstraPublished}={})=>{
    const headers={'content-type':'application/json'};
    if (auth) Object.assign(headers,{'X-Desk-Time':String(ts),'X-Desk-Signature':signature??sign(ts+'\n'+signedAction+'\n'+signedRaw)});
    const req=new Request(base+action,{method,headers,...(['HEAD','GET'].includes(method)?{}:{body:raw})});
    const res=await autopilotRoute(req,runtime,at,onAstraPublished);
    assert.ok(res instanceof Response,'route must return a Response for '+action);
    const text=await res.text();
    let json;try{json=JSON.parse(text);}catch{json={};}
    return {status:res.status,json,text,headers:res.headers};
  };
  const post=async(...args)=>(await call(...args)).json;
  const state=async(d=day,at=now)=>post('state',{day:d},{at});
  const slate=async(fixtures=[fixture()],{at=now,date=day,finals=[]}={})=>{
    const reports=[{league:'NBA',state:'ok',scheduled:fixtures.length,eligible:fixtures.length-finals.length,finals:finals.length,
      rejected:0,errors:[],urls:['https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates='+date.replaceAll('-','')+'&limit=500']}];
    const reply=await post('slate',{day:date,fixtures,finals,reports},{at});
    assert.equal(reply.ok,true,'slate: '+JSON.stringify(reply));return reply;
  };
  return {sql,DB,env,call,post,state,slate};
}
function fixture(n=1,offset=0) {
  const espnEventId=String(401000000+n),id='nba-espn-'+espnEventId;
  const f={id,fixtureId:id,league:'NBA',startsAt:iso(Date.parse('2026-12-17T02:00:00Z')+offset*86400000+n*60000),
    away:'Test Away '+n,home:'Test Home '+n,awayCode:'AA'+n,homeCode:'BB'+n,awayTeamId:String(2*n),homeTeamId:String(2*n+1),
    order:'at',sourceFixtureId:espnEventId,espnEventId,state:'scheduled',observedAt:iso(now-3000),
    facts:['The visitors have won three straight.','The home team has a winning record.'],
    source:'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=20261216&limit=500'};
  f.sources=[f.source];return signed(f);
}
function signed(f) {
  const payload=JSON.stringify(['watchthedesk:espn:v1',f.fixtureId,f.league,f.sourceFixtureId,f.espnEventId,
    f.awayTeamId,f.homeTeamId,f.awayCode,f.homeCode,Date.parse(f.startsAt),f.order]);
  return {...f,identitySha256:sha(payload),identitySignature:sign(payload)};
}
function claim(provider='openai',fixtures=[fixture()],maxCents=20,d=day) {
  const slots=fixtures.map(f=>f.fixtureId).sort();
  return {day:d,key:'picks:'+d+':'+provider+':'+sha(JSON.stringify([d,provider,slots])),kind:'picks',provider,slots,maxCents,
    requestSha256:sha(JSON.stringify([d,provider,slots,'bounded test prompt']))};
}
const astraClaim=(maxCents=90)=>({day,key:'astra:'+day,kind:'astra',provider:'astra',slots:[],maxCents,requestSha256:sha('astra test prompt')});
const ref=({day,key,kind,provider})=>({day,key,kind,provider});
function finish(c,fixtures=[fixture()],at=now+1000) {
  const model=models[c.provider],responseId='resp_test_private_'+c.provider;
  const rows=fixtures.map(f=>[f.id,f.awayCode,112,108,'The visitors have won three straight games.','The home team has a winning record.',0,1]);
  const usage={input_tokens:200,output_tokens:100,total_tokens:300},text=JSON.stringify(rows);
  const raw=JSON.stringify({id:responseId,model,status:'completed',service_tier:'default',usage,
    output:[{type:'message',role:'assistant',status:'completed',content:[{type:'output_text',text}]}],privateTrace:'NEVER_SHOW_RAW'});
  const receiptSha256=sha(raw),receivedAt=iso(at);
  const receipt={provider:c.provider,model,providerResponseId:responseId,requestSha256:c.requestSha256,
    requestedFixtureIds:c.slots,startedAt:iso(at-800),receivedAt,receiptSha256,usage,inputTokens:200,outputTokens:100,
    maxInputTokens:2700,maxOutputTokens:1200,costMicros:9600,maxCostMicros:c.maxCents*10000};
  const accepted=rows.map(([fixtureId,winner,awayScore,homeScore,reason,counterpoint],i)=>({
    anchor:c.provider,fixtureId,winner,away:fixtures[i].awayCode,home:fixtures[i].homeCode,awayScore,homeScore,reason,counterpoint,
    model,receivedAt,receiptSha256,factIndices:[0,1],sources:fixtures[i].sources
  }));
  return {...ref(c),receipt,accepted,rejected:[],rawBase64:Buffer.from(raw).toString('base64')};
}
function astraFinish(c,at=now+1000) {
  const model='gpt-6.3-astra',providerResponseId='resp_test_private_astra',receivedAt=iso(at);
  const answer={decision:'pass',summary:'No supported paper position has a sufficient edge today.',positions:[]};
  const raw=JSON.stringify({id:providerResponseId,model,status:'completed',service_tier:'default',
    usage:{input_tokens:300,output_tokens:100,total_tokens:400},output:[{type:'message',role:'assistant',status:'completed',
      content:[{type:'output_text',text:JSON.stringify(answer)}]}]});
  return {...ref(c),rawBase64:Buffer.from(raw).toString('base64'),receipt:{model,provider:'openai',providerResponseId,
    requestSha256:c.requestSha256,receiptSha256:sha(raw),inputTokens:300,outputTokens:100,costMicros:12400,maxCents:c.maxCents,
    startedAt:iso(at-800),receivedAt},edition:{...answer,day,model,publishedAt:receivedAt,capturedAt:iso(at-5000),
      bankroll:100,cash:100,coverage:{screened:5,eligible:3}}};
}
function privateFree(x) {
  const text=JSON.stringify(x);
  assert.doesNotMatch(text,/NEVER_SHOW_RAW|resp_test_private|rawBase64|providerResponseId|identitySignature|receiptSha256|requestSha256|DESK_AUTOPILOT_SIGNING_KEY/);
  assert.ok(!text.includes(key));
}

test('all mutation and private-read actions require a current signature over the action and exact body',async t=>{
  const {call,state}=setup(t);
  for (const action of ['state','slate','claim','finish','fail','hold','settle']) {
    const result=await call(action,{day},{auth:false});
    assert.ok([401,403].includes(result.status),action+' unauthorized returned '+result.status);
    privateFree(result.json);
  }
  for (const bad of [{signature:'0'.repeat(64)},{signedAction:'claim'},{signedRaw:'{"day":"2026-12-15"}'},{ts:now-600000},{ts:now+600000}]){
    const result=await call('state',{day},bad);assert.ok([401,403].includes(result.status));
  }
  const live=await state();
  assert.equal(live.ok,true);assert.equal(live.day,day);assert.equal(live.remainingPickCents,600);
  assert.deepEqual(live.picks,[]);assert.equal(live.astraState,'pending');
});

test('a public board cannot expose receipt data, budget claims, or secret fixture signatures',async t=>{
  const {DB,sql,call,post,slate,state}=setup(t);
  await slate();
  const before=await state();
  for (const p of agents) assert.ok(before.available[p].includes(fixture().id));
  const c=claim();assert.equal((await post('claim',c)).claimed,true);
  const f=finish(c);assert.equal((await post('finish',f,{at:now+1500})).ok,true);
  const published=await readBoard(DB,day);privateFree(published);
  assert.equal(published.picks.length,1);assert.equal(published.picks[0].fixtureId,fixture().id);
  assert.equal(published.picks[0].winner,fixture().awayCode);
  assert.ok(!JSON.stringify(published).includes(f.rawBase64));
  const api=await call('board?day='+day,null,{method:'GET',auth:false,at:now+2000});
  assert.equal(api.status,200);assert.deepEqual(api.json,published);privateFree(api.json);
  assert.match(api.headers.get('cache-control'),/no-store/);
  assert.doesNotMatch(api.text,/"(?:claims|available|receipt|sealed|remainingPickCents|factIndices|facts|errors|urls)":/);
  const row=sql.prepare('SELECT sealed FROM desk_auto_jobs WHERE job_key=?').get(c.key);
  assert.ok(row.sealed);assert.notEqual(row.sealed,f.rawBase64);
  assert.ok(!Buffer.from(row.sealed,'base64').toString().includes('NEVER_SHOW_RAW'));
  assert.equal((await call('state?day='+day,null,{method:'GET',auth:false})).status,404);
});

test('same-key and overlapping parallel claims have a single winner, preserving the other slots',async t=>{
  const {post,slate,state}=setup(t);await slate([fixture(1),fixture(2),fixture(3)]);
  const same=claim(),both=claim('openai',[fixture(1),fixture(2)]);
  const outcomes=await Promise.all([same,same,both,both].map(c=>post('claim',c)));
  assert.equal(outcomes.filter(x=>x.claimed===true&&x.ok===true).length,1);
  const s=await state();assert.equal(s.remainingPickCents,580);
  assert.ok(!s.available.openai.includes(fixture().id));
  assert.ok(s.available.grok.includes(fixture().id));assert.ok(s.available.openai.includes(fixture(3).id));
  assert.equal((await post('claim',same)).claimed===true,false);
});

test('confirmed writes are idempotent and an alternate receipt cannot overwrite a filed forecast',async t=>{
  const {post,state,slate}=setup(t);await slate();
  const c=claim();assert.equal((await post('claim',c)).claimed,true);
  const original=finish(c);
  const acknowledgments=await Promise.all([1,2].map(()=>post('finish',original,{at:now+2000})));
  assert.ok(acknowledgments.some(x=>x.ok));assert.equal((await post('finish',original,{at:now+3000})).ok,true);
  const revised=structuredClone(original);
  revised.accepted[0].reason='A later edit must never replace the original forecast.';
  await post('finish',revised,{at:now+4000});
  await post('fail',{...ref(c),code:'provider_timeout'},{at:now+5000});
  const s=await state(day,now+6000);assert.equal(s.picks.length,1);
  assert.equal(s.picks[0].reason,original.accepted[0].reason);
  assert.equal((await post('claim',c,{at:now+7000})).claimed===true,false);
});

test('unclaimed, forged, post-start and mismatched results cannot reach public storage',async t=>{
  const {post,state,slate}=setup(t);await slate();
  const c=claim(),valid=finish(c);
  assert.notEqual((await post('finish',valid,{at:now+2000})).ok,true);
  assert.equal((await post('claim',c)).claimed,true);
  for (const change of [
    x=>x.receipt.receiptSha256='f'.repeat(64),
    x=>x.receipt.requestSha256='0'.repeat(64),
    x=>x.receipt.costMicros=c.maxCents*10000+1,
    x=>x.accepted[0].sources=[],
    x=>x.accepted[0].sources=['https://invalid.test/wrong-source'],
    x=>x.accepted[0].winner=fixture().homeCode,
    x=>x.accepted[0].fixtureId='not-in-claim',
    x=>x.accepted[0].receivedAt=fixture().startsAt
  ]) {
    const v=structuredClone(valid);change(v);await post('finish',v,{at:now+2000});
    assert.equal((await state(day,now+3000)).picks.length,0);
  }
  await post('finish',valid,{at:Date.parse(fixture().startsAt)+1});
  assert.equal((await state(day,Date.parse(fixture().startsAt)+1)).picks.length,0);
});

test('Astra holds do not consume budget, only one claim wins, and a pass is a valid immutable edition',async t=>{
  const {post,state,slate,call}=setup(t);await slate();
  assert.equal((await post('hold',{day,code:'missing_evidence'})).ok,true);
  const held=await state();assert.equal(held.astraState,'held');assert.equal(held.remainingPickCents,600);
  assert.notEqual((await post('claim',astraClaim(101))).claimed,true);
  const c=astraClaim(100);
  const claimed=await Promise.all([post('claim',c),post('claim',c)]);
  assert.equal(claimed.filter(x=>x.claimed===true).length,1);
  assert.equal((await state()).astraState,'claimed');
  const result=astraFinish(c);assert.equal((await post('finish',result,{at:now+2000})).ok,true);
  await post('hold',{day,code:'no_markets'},{at:now+3000});
  const after=await state(day,now+4000);
  assert.equal(after.astraState,'published');assert.equal(after.edition.decision,'pass');assert.equal(after.edition.cash,100);
  assert.notEqual((await post('claim',c,{at:now+5000})).claimed,true);
  const pub=await call('astra?day='+day,null,{method:'GET',auth:false,at:now+6000});
  assert.equal(pub.status,200);privateFree(pub.json);assert.equal(pub.json.state,'published');
  assert.deepEqual(pub.json.archive,[day]);assert.equal(pub.json.edition.decision,'pass');
  assert.doesNotMatch(pub.text,/no_markets|missing_evidence/);
});
test('only the winning authenticated Astra publication wakes the ledger, independently of its response',async t=>{
  const {post,slate,sql}=setup(t);
  await slate();
  const c=astraClaim(),draft=astraFinish(c),calls=[];
  const {promise,resolve}=Promise.withResolvers();
  const opts={at:now+2000,onAstraPublished:d=>{
    calls.push([d,sql.prepare('SELECT state FROM desk_auto_jobs WHERE job_key=?').get(c.key).state]);
    return promise;
  }};
  assert.equal((await post('claim',c)).claimed,true);
  assert.equal((await post('finish',draft,{...opts,auth:false})).ok,false);
  assert.equal((await post('finish',{...draft,rawBase64:'wrong'},opts)).ok,false);
  assert.deepEqual(calls,[]);
  try{
    assert.equal((await post('finish',draft,opts)).ok,true);
    assert.equal((await post('finish',draft,opts)).ok,true);
    assert.deepEqual(calls,[[day,'published']]);
    const picks=claim();
    assert.equal((await post('claim',picks)).claimed,true);
    assert.equal((await post('finish',finish(picks),opts)).ok,true);
    assert.equal(calls.length,1);
  }finally{resolve();}
});
test('hold does not falsely acknowledge an absent slate',async t=>{
  const {post,state}=setup(t);
  const result=await post('hold',{day,code:'missing_evidence'});
  if (result.ok) assert.equal((await state()).astraState,'held');
  else assert.ok(result.code);
});

function spendHistory(sql,amount) {
  const add=sql.prepare('INSERT INTO desk_auto_jobs(job_key,day,spend_day,kind,provider,slots,request_hash,max_cents,created,state) VALUES(?,?,?,?,?,?,?,?,?,?)');
  for (let i=0;amount>0;i++) {
    const cents=Math.min(20,amount);
    add.run('spent-'+i,day,day,'picks','openai',JSON.stringify(['prior-game-'+i]),sha('old-'+i),cents,now-5000,'failed');
    amount-=cents;
  }
}
test('competing allocations cannot exceed nine dollars for picks or consume the independent dollar for Astra',async t=>{
  const {sql,post,slate,state}=setup(t);await slate([fixture(),fixture(2)]);
  spendHistory(sql,580);assert.equal((await state()).remainingPickCents,20);
  const requests=[claim('openai',[fixture()],20),claim('claude',[fixture(2)],20)];
  const results=await Promise.all(requests.map(c=>post('claim',c)));
  assert.equal(results.filter(r=>r.ok&&r.claimed).length,1);
  assert.equal((await state()).remainingPickCents,0);
  assert.notEqual((await post('claim',claim('muse',[fixture()],1))).claimed,true);
  assert.equal((await post('claim',astraClaim(100))).claimed,true);
  const total=sql.prepare('SELECT sum(max_cents) AS total FROM desk_auto_jobs WHERE spend_day=?').get(day).total;
  assert.equal(total+300,1000); // Includes the reserved legacy wave.
});
test('next-day prep shares the current Pacific spend day, and the budget resets only at Pacific midnight',async t=>{
  const {sql,post,state,slate}=setup(t);
  const future='2026-12-17',f=fixture(1,1),evening=Date.parse('2026-12-17T03:15:00Z');
  f.observedAt=iso(evening-3000);
  await slate([f],{at:evening,date:future});spendHistory(sql,595);
  assert.equal((await state(future,evening)).remainingPickCents,5);
  assert.notEqual((await post('claim',claim('muse',[f],6,future),{at:evening})).claimed,true);
  assert.equal((await post('claim',claim('grok',[f],5,future),{at:evening})).claimed,true);
  assert.equal((await state(day,evening)).remainingPickCents,0);
  assert.equal((await state(future,Date.parse('2026-12-17T08:00:01Z'))).remainingPickCents,900);
});
test('a failed or uncertain provider call remains reserved and cannot be blindly replayed',async t=>{
  const {post,state,slate}=setup(t);await slate();
  const c=claim();assert.equal((await post('claim',c)).claimed,true);
  assert.equal((await post('fail',{...ref(c),code:'provider_timeout'},{at:now+2000})).ok,true);
  const s=await state(day,now+3000);
  assert.equal(s.remainingPickCents,580);assert.ok(!s.available.openai.includes(fixture().id));
  assert.notEqual((await post('claim',c,{at:now+3000})).claimed,true);assert.equal(s.picks.length,0);
});
test('an expired Grok timeout allows a separately funded single game exactly once after a schedule refresh',async t=>{
  const {post,slate,state,sql,call}=setup(t),f=fixture(1),g=fixture(2),h=fixture(3);
  await slate([f,g,h]);
  const omitted=claim('grok',[g]),r=finish(omitted,[]);
  r.rejected=[{fixtureId:g.id,anchor:'grok',reason:'omitted'}];
  assert.ok((await post('claim',omitted)).claimed);
  assert.ok((await post('finish',r,{at:now+1500})).ok);
  assert.equal((await post('claim',claim('grok',[f,g,h]))).code,'invalid_claim');
  const c=claim('grok',[f,g]),started=now+2000,at=started+900001;
  assert.ok((await post('claim',c,{at:started})).claimed);
  assert.ok((await post('fail',{...ref(c),code:'provider_timeout'},{at:started+75000})).ok);
  assert.deepEqual((await state(day,at)).single.grok,[]); // slate predates the failure
  f.observedAt=g.observedAt=iso(at-1000);
  await slate([f,g],{at:at-1000});
  const solo=game=>{
    const x=claim('grok',[game],10);
    return {...x,key:x.key+':score:single:json',requestSha256:sha('winner first '+game.id)};
  };
  const a=solo(f),b=solo(g);
  assert.equal((await post('claim',a,{at:at-1})).code,'duplicate');
  const fresh=await state(day,at);
  assert.deepEqual(fresh.single.grok,[f.id,g.id]);
  assert.equal(fresh.remainingPickCents,560);
  for(const bad of [{...a,requestSha256:c.requestSha256},{...a,key:a.key+':repair'},{...a,key:a.key.slice(0,-5)},
    {...a,slots:c.slots},{...a,key:c.key+':score'},{...a,key:c.key+':repair'}])
    assert.equal((await post('claim',bad,{at})).code,'duplicate');
  assert.equal((await post('claim',{...a,maxCents:561},{at})).code,'budget');
  const race=await Promise.all([1,2].map(()=>post('claim',a,{at})));
  assert.equal(race.filter(x=>x.claimed).length,1);
  assert.ok((await post('claim',b,{at})).claimed);
  assert.equal((await post('finish',finish(c,[f,g],at),{at:at+1000})).code,'invalid_receipt');
  const filed=finish(a,[f],at+2000),p=filed.accepted[0];
  Object.assign(p,{strategy:'independent-v2',winnerProbability:.53,league:f.league,inputFacts:f.facts,
    call:{kind:'straight_up',team:f.awayCode,points:null,reason:p.reason}});
  assert.ok((await post('finish',filed,{at:at+3000})).ok);
  assert.ok((await post('finish',filed,{at:at+4000})).ok);
  assert.ok((await post('fail',{...ref(b),code:'provider_timeout'},{at:at+180000})).ok);
  const later=at+1000000;f.observedAt=g.observedAt=iso(later);
  await slate([f,g],{at:later});
  const end=await state(day,later);
  assert.deepEqual(end.single.grok,[]);assert.equal(end.picks.length,1);
  assert.equal(end.remainingPickCents,540);
  assert.equal((await post('claim',{...b,requestSha256:sha('newer')},{at:later})).code,'duplicate');
  const original=sql.prepare('SELECT state,code,max_cents FROM desk_auto_jobs WHERE job_key=?').get(c.key);
  assert.deepEqual({...original},{state:'failed',code:'provider_timeout',max_cents:20});
  const pub=await call('board?day='+day,null,{method:'GET',auth:false,at:later});
  assert.doesNotMatch(pub.text,/provider_timeout|:score:single|no_response|request_hash/);
});

test('only sealed free-form Grok format or citation rejections after a timeout can migrate to structured output once',async t=>{
  const {post,state,slate,sql}=setup(t),fs=[1,2,3,4,5,6].map(n=>fixture(n));
  const at=now+1000000,later=at+5000;
  const old=fs.map(f=>claim('grok',[f],10));
  await slate(fs);
  for(const [i,c] of old.entries()){
    assert.ok((await post('claim',c)).claimed);
    assert.ok((await post('fail',{...ref(c),code:'provider_timeout'},{at:now+75000})).ok);
    const legacy={...c,key:c.key+':score:single',requestSha256:sha('old '+i)};
    sql.prepare("INSERT INTO desk_auto_jobs(job_key,day,spend_day,kind,provider,slots,request_hash,max_cents,created,state) VALUES(?,?,?,?,?,?,?,?,?,'claimed')")
      .run(legacy.key,day,day,'picks','grok',JSON.stringify(c.slots),legacy.requestSha256,10,at);
    const result=finish(legacy,[],at+1000);
    result.rejected=[{fixtureId:fs[i].id,anchor:'grok',reason:['invalid_evidence','invalid_response','pass','winner_mismatch','invalid_response','invalid_evidence'][i]}];
    assert.ok((await post('finish',result,{at:at+2000})).ok);
    if(i===4)sql.prepare("UPDATE desk_auto_jobs SET sealed=NULL WHERE job_key=?").run(legacy.key);
    if(i===5)sql.prepare("UPDATE desk_auto_jobs SET receipt='{}' WHERE job_key=?").run(legacy.key);
  }
  assert.deepEqual((await state(day,later)).single.grok,[]);
  await slate(fs.map(f=>({...f,observedAt:iso(later)})),{at:later});
  const before=await state(day,later);
  assert.deepEqual(before.single.grok,[fs[0].id,fs[1].id]);
  assert.deepEqual(before.available.grok,before.single.grok);
  const c={...old[0],key:old[0].key+':score:single:json',requestSha256:sha('structured')};
  assert.equal((await post('claim',{...c,requestSha256:sha('old 0')},{at:later})).code,'duplicate');
  const race=await Promise.all([1,2].map(()=>post('claim',c,{at:later})));
  assert.equal(race.filter(r=>r.claimed).length,1);
  const result=finish(c,[],later+1000);
  result.rejected=[{fixtureId:fs[0].id,anchor:'grok',reason:'invalid_evidence'}];
  assert.ok((await post('finish',result,{at:later+2000})).ok);
  const end=later+5000;
  await slate(fs.map(f=>({...f,observedAt:iso(end)})),{at:end});
  assert.deepEqual((await state(day,end)).available.grok,[fs[1].id]);
  assert.equal((await post('claim',{...c,key:c.key+':again',requestSha256:sha('again')},{at:end})).code,'duplicate');
});

test('Grok validation errors and abstentions get one structured review after new evidence',async t=>{
  const {post,state,slate}=setup(t),prep=Date.parse('2026-12-16T04:00Z');
  const [f,g,h]=[1,2,3].map(i=>({...fixture(i),observedAt:iso(prep)}));
  const reject=async(c,time,reasons)=>{
    const r=finish(c,[],time+1000);
    r.rejected=c.slots.map((fixtureId,i)=>({fixtureId,anchor:'grok',reason:reasons[i]}));
    assert.ok((await post('claim',c,{at:time})).claimed);
    assert.ok((await post('finish',r,{at:time+2000})).ok);
  };
  await slate([f,g,h],{at:prep});
  const batch=claim('grok',[f,g]);
  await reject(batch,prep,['invalid_evidence','pass']);
  await reject(claim('grok',[f]),prep+3000,['invalid_response']);
  assert.deepEqual((await state(day,prep+6000)).single.grok,[]);
  await slate([f,g,h].map(x=>({...x,observedAt:iso(now)})));
  const c=claim('grok',[h]);
  await reject(c,now,['invalid_evidence']);
  assert.deepEqual((await state(day,now+3000)).single.grok,[f.id,g.id]);
  const refresh=at=>slate([f,g,h].map(x=>({...x,observedAt:iso(at)})),{at});
  await refresh(now+4000);
  const s=await state(day,now+4000);
  assert.deepEqual(s.single.grok,[f.id,g.id,h.id]);
  assert.deepEqual(s.available.grok,s.single.grok);
  assert.equal((await post('claim',{...c,key:c.key+':repair'},{at:now+4000})).code,'duplicate');
  await reject({...c,key:c.key+':score:single:json',requestSha256:sha('bounded response')},now+5000,['invalid_evidence']);
  await refresh(now+8000);
  assert.deepEqual((await state(day,now+8000)).available.grok,[f.id,g.id]);
});

test('transport ambiguity, unverified receipts, in-flight jobs and unsealed passes never qualify for a single forecast',async t=>{
  const {post,slate,state,sql}=setup(t),fs=[1,2,3,4,5,6].map(n=>fixture(n));
  await slate(fs);
  for(const [i,why] of ['provider_transport','unverified_receipt','provider_timeout','claimed','pass','provider_timeout'].entries()){
    const c=claim(i===5?'openai':'grok',[fs[i]]);
    assert.ok((await post('claim',c)).claimed);
    if(why==='pass'){
      const answer=finish(c,[]);
      answer.rejected=[{fixtureId:fs[i].id,reason:why,anchor:c.provider}];
      assert.ok((await post('finish',answer,{at:now+2000})).ok);
      sql.prepare('UPDATE desk_auto_jobs SET sealed=NULL WHERE job_key=?').run(c.key);
    }else if(why!=='claimed')assert.ok((await post('fail',{...ref(c),code:why},{at:now+80000})).ok);
    if(i===2)sql.prepare("UPDATE desk_auto_jobs SET receipt='{}' WHERE job_key=?").run(c.key);
  }
  const at=now+1000000;
  await slate(fs.map(f=>({...f,observedAt:iso(at)})),{at});
  const s=await state(day,at);
  assert.deepEqual(Object.values(s.single).flat(),[]);
  assert.deepEqual(s.available.grok,[fs[5].id]);
  assert.ok(!s.available.openai.includes(fs[5].id));
});
test('slate ingestion records league reports and retains signed identity privately across safe replays',async t=>{
  const {post,state,slate,DB,sql}=setup(t);await slate();await slate();
  const s=await state();
  assert.equal(s.fixtures.length,1);assert.equal(s.fixtures[0].identitySignature,fixture().identitySignature);
  assert.equal(JSON.parse(sql.prepare('SELECT reports FROM desk_auto_days WHERE day=?').get(day).reports)[0].eligible,1);
  const bad=fixture();bad.startsAt=iso(Date.parse(bad.startsAt)+60000);
  await post('slate',{day,fixtures:[bad],finals:[],reports:[]});
  const after=await state();assert.equal(after.fixtures[0].startsAt,fixture().startsAt);
  const board=await readBoard(DB,day);assert.equal(board.day,day);assert.equal(board.fixtures.length,1);privateFree(board);
});

test('settlement requires a published edition and exact, started markets, and cannot re-grade a result',async t=>{
  const {post,state,slate,call,DB,sql}=setup(t);
  const {refreshTrades}=await import('../worker/trades.mjs');
  const refresh=at=>refreshTrades(DB,day,{clock:()=>at});
  const fixtures=[fixture(),fixture(2)];await slate(fixtures);
  const c=astraClaim(),draft=astraFinish(c);
  const positions=fixtures.map(f=>({
    fixtureId:f.id,marketId:'espn:'+f.espnEventId+':h2h',kind:'h2h',league:'nba',away:f.away,home:f.home,
    startsAt:f.startsAt,selection:f.away,side:'away',source:'ESPN',decimalPrice:2.1,
    sourceUrl:'https://www.espn.com/nba/game/_/gameId/'+f.espnEventId,sourceSeenAt:iso(now-2000),observedAt:iso(now-1500),
    stake:50,probability:0.55,reason:'The visitors have won three straight games.',risk:'The home team has a winning record.',
    game:{fixtureId:f.id,league:'nba',espnEventId:f.espnEventId,date:f.startsAt,teams:[
      {id:f.awayTeamId,side:'away',name:f.away},{id:f.homeTeamId,side:'home',name:f.home}]},
    playerInfo:null,tokenId:null,contractUrl:null,rules:'INTERNAL_RULES'
  }));
  Object.assign(draft.edition,{decision:'allocate',positions,cash:0,summary:'Both visiting teams bring positive recent results.'});
  const raw=JSON.parse(Buffer.from(draft.rawBase64,'base64'));
  raw.output[0].content[0].text=JSON.stringify({decision:'allocate',summary:draft.edition.summary,
    positions:positions.map(({stake,reason,risk,probability},i)=>({id:'C'+i,stake,reason,risk,probability}))});
  draft.rawBase64=Buffer.from(JSON.stringify(raw)).toString('base64');draft.receipt.receiptSha256=sha(JSON.stringify(raw));
  const later=now+86400000,next='2026-12-17';
  const results=positions.map((p,i)=>({fixtureId:p.fixtureId,marketId:p.marketId,result:i?'loss':'win',
    source:'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event='+p.game.espnEventId,
    basis:'espn_final',gradedAt:iso(later)}));
  assert.equal((await post('settle',{day,results})).ok,false);
  assert.equal((await post('claim',c)).claimed,true);
  assert.equal((await post('finish',draft,{at:now+2000})).ok,true);
  assert.equal((await post('settle',{day,results},{at:now+3000})).ok,false);
  const before=await state(next,later);assert.deepEqual(before.unsettled,[day]);
  for (const change of [{marketId:'not-this-market'},{fixtureId:'other-game'},{source:'https://invalid.test/'}]) {
    assert.equal((await post('settle',{day,results:[{...results[0],...change}]},{at:later})).ok,false);
  }
  results[0].source='https://data-api.polymarket.com/v2/resolutions?condition=0x'+'c'.repeat(64);
  assert.equal((await refresh(later-1000)).snapshot.cash,0);
  assert.equal((await post('settle',{day,results:[results[0]]},{at:later})).ok,true);
  assert.equal((await refresh(later)).snapshot.cash,105);
  assert.deepEqual((await state(next,later)).unsettled,[day]);
  const conflict={...results[0],result:'loss'};
  assert.equal((await post('settle',{day,results:[conflict]},{at:later})).ok,false);
  for (let i=0;i<2;i++) assert.equal((await post('settle',{day,results},{at:later})).ok,true);
  assert.deepEqual((await state(next,later)).unsettled,[day],'all results saved but final payout still missing');
  const {snapshot}=await refresh(later+1);
  assert.equal(snapshot.cash,105);assert.equal(snapshot.realizedPnl,5);assert.equal(snapshot.equity,105);
  assert.deepEqual(snapshot.events.map(e=>e.type),['OPEN','OPEN','SETTLE','SETTLE']);
  const revision=()=>sql.prepare('SELECT revision FROM desk_trade_books WHERE day=?').get(day).revision;
  const prior=revision();
  await post('settle',{day,results},{at:later+2});
  assert.deepEqual((await refresh(later+2)).snapshot.events,snapshot.events);
  assert.equal(revision(),prior);
  assert.deepEqual((await state(next,later)).unsettled,[]);
  const saved=await state(day,later);
  assert.deepEqual(saved.results.map(x=>x.result),['win','loss']);
  assert.equal(saved.edition.positions[0].game.espnEventId,fixture().espnEventId);
  const pub=await call('astra?day='+day,null,{method:'GET',auth:false,at:later});
  privateFree(pub.json);assert.equal(pub.status,200);assert.equal(pub.json.state,'published');
  assert.deepEqual(pub.json.edition.positions.map(x=>x.result),['win','loss']);
  assert.doesNotMatch(pub.text,/INTERNAL_RULES|"(?:playerInfo|game|tokenId|contractUrl|rules)":/);
});

test('signed final scores require matching participants and identity and cannot be replaced',async t=>{
  const {post,state,slate,DB}=setup(t);await slate();
  const at=now+86400000;
  const f={...fixture(),state:'final',observedAt:iso(at-2000)};
  const r={...f,away:f.awayCode,home:f.homeCode,awayName:f.away,homeName:f.home,awayScore:111,homeScore:101,winner:f.awayCode};
  for (const change of [{away:f.homeCode},{identitySha256:'f'.repeat(64)},{fixtureId:'other-game'}]) {
    const resp=await post('slate',{day,fixtures:[f],finals:[{...r,...change}],reports:[]},{at});
    assert.equal(resp.ok,false);assert.equal((await state(day,at)).finals.length,0);
  }
  await slate([f],{at,finals:[r]});
  await post('slate',{day,fixtures:[f],finals:[{...r,awayScore:112}],reports:[]},{at:at+2000});
  const board=await readBoard(DB,day);privateFree(board);
  assert.equal(board.finals.length,1);assert.equal(board.finals[0].awayScore,111);
  assert.equal((await state(day,at+2000)).available.openai.length,0);
});

test('old observations, unsigned fixtures and non-pregame events never authorize spend',async t=>{
  const {post,state,slate}=setup(t);
  const f1={...fixture(1),observedAt:iso(now-1900000)};
  const f2={...fixture(2),state:'postponed'};
  const f3={...fixture(3),state:'canceled'};
  const f4=signed({...fixture(4),startsAt:iso(now+60000)});
  const f5=fixture(5);delete f5.identitySignature;
  await slate([f1,f2,f3,f4]);
  await post('slate',{day,fixtures:[f5],finals:[],reports:[]});
  for (const f of [f1,f2,f3,f4,f5]) assert.notEqual((await post('claim',claim('openai',[f]))).claimed,true);
  assert.equal((await state()).remainingPickCents,600);
});

test('the previously published terminal ledger blocks duplicate purchases for all five anchors including Dot',async t=>{
  const {post,state,slate}=setup(t);
  // The generated ledger advances on every build. Exercise the actual published
  // December 16 edition at a fixed time, even after it rolls off that ledger.
  const {baseline}=await import('../worker/terminal-baseline.generated.mjs');
  const {makeTerminalBaseline}=await import('../scripts/build-terminal-picks.mjs');
  const original=baseline.days;
  t.after(()=>{baseline.days=original;});
  baseline.days=makeTerminalBaseline(Date.parse('2026-12-17T07:00:00Z')).days;
  const id='0022600368',f=signed({...fixture(),id,fixtureId:id,sourceFixtureId:id});
  await slate([f]);
  const before=await state();
  for (const provider of agents) {
    assert.deepEqual(before.available[provider],[],provider);
    assert.equal((await post('claim',claim(provider,[f]))).code,'duplicate');
  }
  assert.equal((await state()).remainingPickCents,600);
});

test('before a refresh only omissions can be repaired in a batch with a pick and a pass',async t=>{
  const {post,state,slate}=setup(t);
  const fs=[fixture(1),fixture(2),fixture(3)];await slate(fs);
  const c=claim('openai',fs),first=finish(c,[fs[0]]);
  first.rejected=[{anchor:'openai',fixtureId:fs[1].id,reason:'omitted'},{anchor:'openai',fixtureId:fs[2].id,reason:'pass'}];
  assert.equal((await post('claim',c)).claimed,true);
  assert.equal((await post('finish',first,{at:now+1500})).ok,true);
  const after=await state(day,now+2000);
  assert.deepEqual(after.available.openai,[fs[1].id]);
  assert.equal(after.picks.length,1);assert.equal(after.picks[0].fixtureId,fs[0].id);
  const retry=claim('openai',[fs[1]]),second=finish(retry,[],now+3000);
  assert.equal((await post('claim',retry,{at:now+2500})).claimed,true);
  second.rejected=[{anchor:'openai',fixtureId:fs[1].id,reason:'omitted'}];
  assert.equal((await post('finish',second,{at:now+3500})).ok,true);
  const final=await state(day,now+4000);assert.deepEqual(final.available.openai,[]);
  assert.equal(final.remainingPickCents,560);assert.equal(final.picks.length,1);
  assert.notEqual((await post('claim',{...retry,key:retry.key+':again'},{at:now+4500})).claimed,true);
});

test('a sealed pass gets one new pregame forecast after a refresh, with no replay or replacement',async t=>{
  const {sql,post,state,slate}=setup(t),prep=Date.parse('2026-12-16T03:05:00Z');
  const [f,g,h]=[1,2,3].map(i=>({...fixture(i),observedAt:iso(prep)}));
  const refresh=at=>slate([f,g,h].map(x=>({...x,observedAt:iso(at)})),{at});
  await refresh(prep);
  const c=claim('openai',[f,g,h]),r=finish(c,[h],prep+1000);
  r.rejected=[f,g].map(x=>({anchor:c.provider,fixtureId:x.id,reason:'pass'}));
  assert.ok((await post('claim',c,{at:prep})).claimed);
  assert.ok((await post('finish',r,{at:prep+2000})).ok);
  const readOriginal=()=>sql.prepare('SELECT sealed,receipt,rejected,accepted FROM desk_auto_jobs WHERE job_key=?').get(c.key);
  const original=readOriginal(),at=prep+5000;
  assert.deepEqual((await state(day,at)).available.openai,[]);
  await refresh(at);
  const s=await state(day,at);
  assert.deepEqual(s.single.openai,[f.id,g.id]);
  assert.deepEqual(s.available.openai,s.single.openai);
  const single=x=>{
    const job=claim('openai',[x]);
    return {...job,key:job.key+':score:single',requestSha256:sha('new input '+x.id)};
  };
  assert.equal((await post('claim',claim('openai',[f,g]),{at})).code,'duplicate');
  assert.equal((await post('claim',{...single(f),requestSha256:c.requestSha256},{at})).code,'duplicate');
  assert.equal((await post('claim',single(h),{at})).code,'duplicate');
  const race=await Promise.all([1,2].map(()=>post('claim',single(f),{at})));
  assert.equal(race.filter(r=>r.claimed).length,1);
  assert.ok((await post('claim',single(g),{at})).claimed);
  const lean=finish(single(f),[f],at+1000),p=lean.accepted[0];
  Object.assign(p,{strategy:'independent-v2',winnerProbability:.5,league:f.league,inputFacts:f.facts,
    call:{kind:'straight_up',team:f.awayCode,points:null,reason:p.reason}});
  assert.ok((await post('finish',lean,{at:at+2000})).ok);
  const again=finish(single(g),[],at+1000);
  again.rejected=[r.rejected[1]];
  assert.ok((await post('finish',again,{at:at+2000})).ok);
  await refresh(now);
  const after=await state();
  assert.deepEqual(after.available.openai,[]);
  assert.equal(after.picks.length,2);
  assert.equal(after.picks.find(x=>x.fixtureId===f.id).winnerProbability,.5);
  assert.deepEqual(readOriginal(),original);
  assert.equal(sql.prepare('SELECT count(*) n FROM desk_auto_jobs').get().n,3);
});

test('fresh bowl form retains the compact game-day review of an overnight pass',async t=>{
  const {post,slate,state,call}=setup(t);
  const prep=Date.parse('2026-12-16T04:00Z');
  const f=signed({...fixture(),league:'NCAA football',observedAt:iso(prep)});
  await slate([f],{at:prep});
  const c=claim('openai',[f]),pass=finish(c,[],prep+1000);
  pass.rejected=[{anchor:c.provider,fixtureId:f.id,reason:'pass'}];
  assert.ok((await post('claim',c,{at:prep})).claimed);
  assert.ok((await post('finish',pass,{at:prep+2000})).ok);
  const timeout=claim('grok',[f]);
  assert.ok((await post('claim',timeout,{at:prep})).claimed);
  assert.ok((await post('fail',{...ref(timeout),code:'provider_timeout'},{at:prep+80000})).ok);
  f.observedAt=iso(now);
  await slate([f]);
  assert.deepEqual((await state()).single.openai,[f.id]);
  f.collegeEvidence='bowl';
  f.facts=f.facts.map(x=>x+' Verified regular-season scoring.');
  f.sources.push(...[f.awayTeamId,f.homeTeamId].map(id=>'https://site.api.espn.com/apis/site/v2/sports/football/college-football/teams/'+id+'/schedule?season=2026&seasontype=2'));
  await slate([f]);
  const before=await state();
  assert.deepEqual(before.scoreOnly.openai,[f.id]);assert.deepEqual(before.single.grok,[f.id]);
  assert.equal((await post('claim',{...timeout,key:timeout.key+':score',requestSha256:sha('new')})).code,'duplicate');
  assert.equal((await post('claim',{...c,key:c.key+':score'})).code,'duplicate');
  const review={...c,key:c.key+':score',requestSha256:sha('new packet')};
  assert.equal((await post('claim',{...review,key:c.key+':other'})).code,'duplicate');
  const race=await Promise.all([review,{...review,key:c.key+':rebatch:score'}].map(b=>post('claim',b)));
  assert.equal(race.filter(x=>x.claimed).length,1);
  const chosen=race[0].claimed?review:{...review,key:c.key+':rebatch:score'};
  const result=finish(chosen,[f]),pick=result.accepted[0];
  assert.equal((await post('finish',result,{at:now+2000})).code,'invalid_pick');
  Object.assign(pick,{strategy:'independent-v2',winnerProbability:.55,league:f.league,inputFacts:f.facts,
    call:{kind:'straight_up',team:f.awayCode,points:null,reason:pick.reason}});
  assert.equal((await post('finish',result,{at:now+2000})).ok,true);
  assert.equal((await post('finish',result,{at:now+3000})).ok,true);
  const after=await state(day,now+4000);
  assert.deepEqual(after.available.openai,[]);assert.equal(after.picks.length,1);
  assert.equal(after.remainingPickCents,before.remainingPickCents-review.maxCents);
  const pub=await call('board?day='+day,null,{method:'GET',auth:false,at:now+5000});
  assert.doesNotMatch(pub.text,/scoreOnly|collegeEvidence|request_hash|inputFacts|:score/);
});

test('only a contradictory first bowl score after an overnight pass has one validation correction',async t=>{
  const {post,slate,state}=setup(t),prep=Date.parse('2026-12-16T04:00Z');
  const f=signed({...fixture(),league:'NCAA football',observedAt:iso(prep)});
  const reject=async(c,at,reason)=>{
    const r=finish(c,[],at+1000);
    r.rejected=[{anchor:c.provider,fixtureId:f.id,reason}];
    assert.ok((await post('claim',c,{at})).claimed);
    assert.ok((await post('finish',r,{at:at+2000})).ok);
  };
  await slate([f],{at:prep});
  const first=claim('openai',[f]),other=claim('neon',[f]);
  await reject(first,prep,'pass');await reject(other,prep,'pass');
  f.observedAt=iso(now);f.collegeEvidence='bowl';
  f.sources.push(...[f.awayTeamId,f.homeTeamId].map(id=>'https://site.api.espn.com/apis/site/v2/sports/football/college-football/teams/'+id+'/schedule?season=2026&seasontype=2'));
  await slate([f]);
  const review={...first,key:first.key+':score',requestSha256:sha('new season scores')};
  await reject(review,now,'winner_mismatch');
  await reject({...other,key:other.key+':score',requestSha256:sha('another read')},now,'pass');
  const s=await state(day,now+3000);
  assert.deepEqual(s.available.neon,[]);assert.deepEqual(s.available.openai,[f.id]);
  assert.deepEqual(s.scoreOnly.openai,[f.id]);assert.ok(s.repair.includes(review.key));
  assert.equal(s.picks.length,0);
  const repair={...review,key:review.key+':repair',requestSha256:sha('verify winner and score')};
  await reject(repair,now+4000,'winner_mismatch');
  assert.deepEqual((await state(day,now+7000)).available.openai,[]);
  assert.equal((await post('claim',{...repair,key:repair.key+':again'},{at:now+7000})).code,'duplicate');
  f.observedAt=iso(now+8000);await slate([f],{at:now+8000});
  const after=await state(day,now+8000);
  assert.deepEqual(after.single.openai,[f.id]);assert.deepEqual(after.single.neon,[]);
  assert.equal((await post('claim',{...repair,key:repair.key+':again'},{at:now+8000})).code,'duplicate');
  const single={...first,key:first.key+':score:single',requestSha256:sha('team-labelled score')};
  await reject(single,now+9000,'winner_mismatch');
  f.observedAt=iso(now+12000);await slate([f],{at:now+12000});
  assert.deepEqual((await state(day,now+12000)).available.openai,[]);
});

test('only exhausted overnight Muse truncations can receive one compact review, even if it fails',async t=>{
  const {post,slate,state}=setup(t),prep=Date.parse('2026-12-16T04:00Z');
  const f={...fixture(),observedAt:iso(prep)},c=claim('muse',[f]);
  const reject=async(b,at,reason)=>{
    const result=finish(b,[],at+1000);
    result.rejected=[{anchor:'muse',fixtureId:f.id,reason}];
    assert.ok((await post('claim',b,{at})).claimed);
    assert.ok((await post('finish',result,{at:at+2000})).ok);
  };
  await slate([f],{at:prep});
  await reject(c,prep,'winner_mismatch');
  assert.deepEqual((await state(day,prep+2500)).scoreOnly.muse,[f.id]);
  await reject({...c,key:c.key+':repair'},prep+3000,'incomplete_response');
  assert.deepEqual((await state(day,prep+6000)).available.muse,[]);
  assert.deepEqual((await state()).available.muse,[]);
  await slate([fixture()]);
  assert.deepEqual((await state()).scoreOnly.muse,[f.id]);
  const review={...c,key:c.key+':score',requestSha256:sha('compact')};
  assert.equal((await post('claim',{...review,maxCents:601})).code,'budget');
  await reject(review,now,'incomplete_response');
  assert.deepEqual((await state(day,now+3000)).available.muse,[]);
  assert.equal((await post('claim',{...review,key:c.key+':again:score'},{at:now+3000})).code,'duplicate');
});

test('the 6am–8pm Pacific simulation window and 7pm next-day prep gate are enforced in storage',async t=>{
  const {post,state,slate}=setup(t);
  const future='2026-12-17',f=fixture(1,1),beforePrep=Date.parse('2026-12-17T02:59:59Z');
  f.observedAt=iso(beforePrep-2000);await slate([f],{at:beforePrep,date:future});
  const c=claim('openai',[f],10,future);
  assert.notEqual((await post('claim',c,{at:beforePrep})).claimed,true);
  assert.equal((await post('claim',c,{at:beforePrep+1000})).claimed,true);
  for (const stamp of ['2026-12-16T13:59:59Z','2026-12-17T04:00:00Z'])
    assert.notEqual((await post('claim',astraClaim(),{at:Date.parse(stamp)})).claimed,true);
  assert.equal((await state(day,beforePrep+2000)).astraState,'pending');
  assert.equal((await post('claim',astraClaim(),{at:Date.parse('2026-12-16T14:00:00Z')})).claimed,true);
});

test('a whole-batch omission can be repaired once using its private repair key and eligible slots',async t=>{
  const {post,state,slate,call}=setup(t);await slate();
  const f=fixture(),c=claim(),first=finish(c,[]);
  first.rejected=[{anchor:c.provider,fixtureId:f.id,reason:'omitted'}];
  assert.equal((await post('claim',c)).claimed,true);
  assert.equal((await post('finish',first,{at:now+2000})).ok,true);
  const s=await state(day,now+2500);
  assert.deepEqual(s.available.openai,[f.id]);assert.ok(s.repair.includes(c.key));
  assert.notEqual((await post('claim',c,{at:now+2600})).claimed,true);
  const retry={...c,key:c.key+':repair'};
  const race=await Promise.all([1,2].map(()=>post('claim',retry,{at:now+3000})));
  assert.equal(race.filter(x=>x.claimed).length,1);
  assert.equal((await post('finish',finish(retry,[f],now+4000),{at:now+5000})).ok,true);
  const live=await state(day,now+6000);
  assert.equal(live.picks.length,1);assert.equal(live.remainingPickCents,560);assert.deepEqual(live.available.openai,[]);
  const pub=await call('board?day='+day,null,{method:'GET',auth:false,at:now+6000});
  assert.doesNotMatch(pub.text,/"repair"|picks:2026-12-16:openai/);
});

test('a canceled fixture between claim and receipt cannot be published or reclaimed',async t=>{
  const {post,state,slate}=setup(t);await slate();
  const c=claim();
  assert.equal((await post('claim',c)).claimed,true);
  await slate([{...fixture(),state:'canceled',observedAt:iso(now+500)}],{at:now+500});
  assert.equal((await post('finish',finish(c),{at:now+2000})).ok,false);
  const s=await state(day,now+3000);
  assert.equal(s.picks.length,0);assert.deepEqual(s.available.openai,[]);assert.equal(s.remainingPickCents,580);
});

test('a received Grok usage exception retains its spend and allows just one separately funded correction',async t=>{
 const {post,slate,state}=setup(t);await slate();
 const c=claim('grok',[fixture()],2);assert.equal((await post('claim',c)).claimed,true);
 assert.equal((await post('fail',{...ref(c),code:'usage_exceeds_reservation'})).ok,true);
 const before=await state();assert.equal(before.remainingPickCents,598);
 assert.deepEqual(before.available.grok,[fixture().id]);assert.ok(before.repair.includes(c.key));
 const retry={...c,key:c.key+':repair',requestSha256:sha('larger')};
 assert.equal((await post('claim',retry)).code,'insufficient_reservation');
 assert.equal((await post('claim',{...retry,maxCents:5})).claimed,true);
 assert.equal((await state()).remainingPickCents,593);
 assert.equal((await post('fail',{...ref(retry),code:'usage_exceeds_reservation'})).ok,true);
 assert.deepEqual((await state()).available.grok,[]);
 assert.equal((await post('claim',{...retry,key:retry.key+'2',maxCents:5})).ok,false);
});

test('followers share one priced trade journal, including changes, exit proceeds and final grading',async t=>{
 const {refreshTrades}=await import('../worker/trades.mjs');
 const {DB,sql}=setup(t);sql.exec(readFileSync(new URL('../drizzle/0013_trades.sql',import.meta.url),'utf8'));
 sql.exec(readFileSync(new URL('../drizzle/0014_quote_samples.sql',import.meta.url),'utf8'));
 const position=n=>({fixtureId:'fixture-'+n,marketId:'pm:'+n,selection:'Team '+n,startsAt:iso(now+3600000),
    stake:50,probability:.55,decimalPrice:2,tokenId:'NEVER_SHOW_RAW',sourceUrl:'https://polymarket.com/event/abc'});
 const edition={day,model:'gpt-6.3-astra',publishedAt:iso(now-60000),bankroll:100,decision:'allocate',
    positions:[position(1),position(2)],watchlist:[{...position(3),stake:35,probability:.7}]};
 sql.prepare("INSERT INTO desk_auto_jobs(job_key,day,spend_day,kind,provider,slots,request_hash,max_cents,created,state,result) VALUES(?,?,?,'astra','astra','[]',?,90,?,'published',?)").run('astra:'+day,day,day,sha('request'),now-60000,JSON.stringify(edition));
 let calls=0,at=now;const refresh=()=>refreshTrades(DB,day,{clock:()=>at,quotes:async rows=>{
   calls++;const q={bid:.49,ask:.5,bidNet:.48,askCost:.51,bidSize:500,askSize:500,minSize:5,at:iso(at-100)};
   return [{...q,bid:.62,ask:.63,bidNet:.61,askCost:.64},q,q];
 }});
 await Promise.all([refresh(),refresh(),refresh()]);
 const r=await refresh();assert.equal(calls,1);assert.equal(r.state,'published');
 assert.deepEqual(r.snapshot.events.map(e=>e.type),['OPEN','OPEN','SELL','BUY']);privateFree(r);
 assert.equal(r.snapshot.events.at(-1).amount,7.14);assert.equal(r.snapshot.cash,53.86);assert.equal(r.snapshot.realizedPnl,11);
 at+=25000;assert.deepEqual((await refresh()).snapshot.events,r.snapshot.events);assert.equal(calls,2);
 const results=[2,3].map(n=>({fixtureId:'fixture-'+n,marketId:'pm:'+n,result:'win',source:'https://polymarket.com',gradedAt:iso(now+4000000)}));
 sql.prepare("UPDATE desk_auto_jobs SET results=? WHERE kind='astra'").run(JSON.stringify(results));at=now+4000000;
 const final=(await refresh()).snapshot;assert.equal(final.events.filter(e=>e.type==='SETTLE').length,2);
 assert.equal(final.equity,final.cash);assert.equal(final.positions[0].status,'sold');
 assert.equal(sql.prepare("SELECT result FROM desk_auto_jobs WHERE kind='astra'").get().result,JSON.stringify(edition));
});

test('price relay is authenticated, binds exact contracts and cannot alter the opening record',async t=>{
 const {priceFeed,refreshTrades}=await import('../worker/trades.mjs');
 const {DB,sql}=setup(t);
 for(const name of ['0013_trades','0014_quote_samples'])sql.exec(readFileSync(new URL('../drizzle/'+name+'.sql',import.meta.url),'utf8'));
 const env={DB,DESK_SCENARIO_RUNNER_SECRET:key};
 const call=(data,secret=key)=>priceFeed(new Request(base+'price-feed',{method:'POST',headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify(data)}),env,now);
 assert.equal((await call({action:'contracts'},'bad')).status,403);
 const e={day,model:'gpt-6.3-astra',publishedAt:iso(now-60000),bankroll:100,decision:'allocate',positions:[1,2].map(i=>({
   tokenId:'300'+i,marketId:'pm:'+i,fixtureId:'g-'+i,startsAt:iso(now+3600000),selection:'Team '+i,stake:50,probability:.55,decimalPrice:2}))};
 sql.prepare("INSERT INTO desk_auto_jobs(job_key,day,spend_day,kind,provider,slots,request_hash,max_cents,created,state,result) VALUES(?,?,?,'astra','astra','[]',?,90,?,'published',?)").run('astra:'+day,day,day,sha('request'),now-60000,JSON.stringify(e));
 const positions=(await (await call({action:'contracts'})).json()).sets[0].positions;
 const samples=positions.map(p=>({...p,quote:{bid:.49,ask:.5,bidNet:.48,askCost:.51,bidSize:500,askSize:500,minSize:5,at:iso(now-100)}}));
 const send=rows=>call({action:'samples',day,samples:rows});
 assert.equal((await send([{...samples[0],tokenId:'wrong'},samples[1]])).status,400);
 assert.equal((await send(samples.map(s=>({...s,quote:{...s.quote,at:iso(now-92000)}})))).status,400);
 assert.equal((await send(samples)).status,200);
 const journal=await refreshTrades(DB,day,{clock:()=>now,quotes:async()=>[null,null]});
 assert.equal(journal.snapshot.equity,96);assert.equal(journal.snapshot.priceChecks.relay,2);privateFree(journal);
});

test('conditional pick locks the source and handicap, grades separately and hides internal evidence',async t=>{
 const {call,post,slate,DB}=setup(t),f=fixture();
 await slate([f]);
 const line={provider:'ESPN / DraftKings',homePoints:5.5,source:f.source,observedAt:iso(now-60000)};
 const benchmark={provider:'Polymarket US',homeProbability:.61,source:'https://polymarket.us/sports/nba/nba-test',observedAt:iso(now-30000)};
 for(const a of agents){
  const c=claim(a);assert.equal((await post('claim',c)).claimed,true);
  const body=finish(c),p=body.accepted[0],reason='The home defense can keep this game close.';
  Object.assign(p,{strategy:'independent-v2',league:f.league,winnerProbability:.57,inputFacts:f.facts,offeredLine:line,benchmark,
   condition:{team:f.homeCode,minPoints:5,reason},call:{kind:'spread',team:f.homeCode,points:5.5,line,reason}});
  for(const change of [{call:{...p.call,points:-5.5}},{benchmark:{...benchmark,observedAt:iso(now+99999)}},
    {condition:{...p.condition,minPoints:6}},{offeredLine:{...line,observedAt:iso(now-950000)}}]){
   const bad=await post('finish',{...body,accepted:[{...p,...change}]},{at:now+2000});
   assert.equal(bad.code,'invalid_pick');
  }
  assert.equal((await post('finish',body,{at:now+2000})).ok,true);
 }
 const board=await readBoard(DB,day);
 assert.equal(board.picks[0].call.points,5.5);privateFree(board);
 assert.doesNotMatch(JSON.stringify(board.picks),/inputFacts|offeredLine|condition|minPoints/);
 const at=Date.parse(f.startsAt)+3600000;
 const final={...f,state:'final',observedAt:iso(at)};
 await slate([final],{at,finals:[{...final,away:f.awayCode,home:f.homeCode,awayScore:110,homeScore:107,winner:f.awayCode}]});
 const api=await call('forecast-record',null,{method:'GET',auth:false,at:at+3000});
 assert.equal(api.status,200);privateFree(api.json);
 const a=api.json.agents.openai;
 assert.equal(a.winner.wins,1);assert.equal(a.straight_up.graded,0);assert.equal(a.spread.wins,1);
 assert.equal(a.forecast.expected,.57);assert.equal(a.gained,1);assert.equal(a.favorite.losses,1);
 assert.equal(api.json.leagues.NBA.openai.spread.wins,1);assert.equal(api.json.majority.gained,1);
 assert.doesNotMatch(api.text,/inputFacts|http|fixtureId|receiptSha/);
});

test('the $15 forecast cap counts prior reservations and protects the last cent across concurrent claims',async t=>{
 const {post,state,slate}=setup(t),d='2026-12-21',at=now+5*86400000;
 const f=fixture(1,5);f.observedAt=iso(at-3000);
 await slate([f],{at,date:d});
 const balance=async()=> (await state(d,at+3000)).remainingPickCents;
 assert.equal(await balance(),1500);
 assert.equal((await post('claim',claim('openai',[f],901,d),{at})).code,'invalid_claim');
 assert.equal((await post('claim',claim('openai',[f],900,d),{at})).claimed,true);
 assert.equal(await balance(),600);
 assert.equal((await post('claim',claim('claude',[f],601,d),{at})).code,'budget');
 assert.equal((await post('claim',claim('claude',[f],599,d),{at})).claimed,true);
 assert.equal(await balance(),1);
 const race=await Promise.all(['grok','muse'].map(p=>post('claim',claim(p,[f],1,d),{at:at+1000})));
 assert.equal(race.filter(r=>r.claimed).length,1);
 assert.equal(race.filter(r=>r.code==='budget').length,1);
 assert.equal(await balance(),0);
});

test('a sealed, price-verified receipt releases only unused cents and concurrent claims share that balance',async t=>{
 const {sql,post,state,slate}=setup(t),d='2026-12-17',at=now+86400000;
 const f=fixture(1,1);f.observedAt=iso(at-3000);
 await slate([f],{at,date:d});
 const c=claim('openai',[f],13,d),b=finish(c,[f],at+1000);
 b.receipt.maxCostMicros=2700*28+1200*40;
 const remaining=async()=> (await state(d,at+3000)).remainingPickCents;
 assert.equal((await post('claim',c,{at})).claimed,true);
 assert.equal(await remaining(),887);
 assert.equal((await post('finish',b,{at:at+2000})).ok,true);
 assert.equal(await remaining(),899); // 9,600 microdollars round up to one cent
 assert.equal(sql.prepare('SELECT max_cents FROM desk_auto_jobs').get().max_cents,13);
 const race=await Promise.all(['grok','muse'].map(p=>post('claim',claim(p,[f],899,d),{at:at+4000})));
 assert.equal(race.filter(r=>r.claimed).length,1);
 assert.equal(race.filter(r=>r.code==='budget').length,1);
 assert.equal(await remaining(),0);
 const a={...astraClaim(100),day:d,key:'astra:'+d};
 assert.equal((await post('claim',a,{at:at+5000})).claimed,true);
 assert.equal(await remaining(),0);
});

test('incomplete, mismatched, unsealed and failed receipts keep the entire reservation',async t=>{
 const {sql,post,state,slate}=setup(t),d='2026-12-17',at=now+86400000;
 const f=fixture(1,1);f.observedAt=iso(at-3000);
 await slate([f],{at,date:d});
 const c=claim('openai',[f],13,d),b=finish(c,[f],at+1000);
 b.receipt.maxCostMicros=123600;
 assert.equal((await post('claim',c,{at})).claimed,true);
 assert.equal((await post('finish',b,{at:at+2000})).ok,true);
 const remaining=async()=> (await state(d,at+3000)).remainingPickCents;
 const setReceipt=sql.prepare('UPDATE desk_auto_jobs SET receipt=?');
 for(const invalid of [null,'{','{}',...[{model:'other'},{provider:'neon'},{requestSha256:sha('wrong')},
  {inputTokens:201},{outputTokens:0},{costMicros:1},{maxCostMicros:5000},{usage:null}]
  .map(change=>JSON.stringify({...b.receipt,...change}))]){
   setReceipt.run(invalid);
   assert.equal(await remaining(),887);
 }
 setReceipt.run(JSON.stringify(b.receipt));
 assert.equal(await remaining(),899);
 sql.exec("UPDATE desk_auto_jobs SET state='failed'");
 assert.equal(await remaining(),887);
 sql.exec("UPDATE desk_auto_jobs SET state='published',sealed=null");
 assert.equal(await remaining(),887);
 assert.equal((await post('claim',claim('grok',[f],888,d),{at:at+4000})).code,'budget');
});

function valued(c,f,extra={}){
 const payload=finish(c,[f]),p=payload.accepted[0];
 Object.assign(p,{strategy:'independent-v2',league:f.league,winnerProbability:.55,inputFacts:f.facts,
  call:{kind:'straight_up',team:p.winner,reason:p.reason,points:null}},extra);
 return payload;
}
function prices(f,odds=[-215,180],kind='straight_up',line=null){
 return {fixtureId:f.id,identitySha256:f.identitySha256,offers:odds.map((a,i)=>({kind,team:i?f.homeCode:f.awayCode,points:line==null?null:i?line:-line,
   americanOdds:a,decimalOdds:a<0?1-100/a:1+a/100,observedAt:iso(now+1000),source:f.source,provider:'ESPN / DraftKings'}))};
}
test('authenticated price decisions can prefer a projected loser, lock the first price and never rewrite a receipt',async t=>{
 const {DB,post,slate,sql,call}=setup(t),f=fixture(),c=claim();await slate();
 assert.equal((await post('claim',c)).claimed,true);
 assert.deepEqual(await post('finish',valued(c,f),{at:now+1000}),{ok:true});
 const original=sql.prepare('SELECT accepted,sealed,receipt FROM desk_auto_jobs').get();
 const quotes=[prices(f)],at=now+3000;
 assert.equal((await call('paper',{day,quotes},{auth:false,at})).status,403);
 assert.equal((await post('paper',{day,quotes},{at:now+130000})).picks,0);
 const bad=structuredClone(quotes);bad[0].offers[1].decimalOdds=10;
 assert.equal((await post('paper',{day,quotes:bad},{at})).picks,0);
 assert.equal((await post('paper',{day,quotes},{at})).picks,1);
 const b=await readBoard(DB,day),p=b.picks[0];assert.equal(p.paper.category,'underdog');
 assert.equal(p.paper.team,f.homeCode);assert.equal(p.winner,f.awayCode);
 assert.equal(p.paper.baseline.team,f.awayCode);assert.equal(p.paper.americanOdds,180);
 assert.ok(p.paper.netRoi>=.05);assert.equal(p.paper.outcome,undefined);
 assert.equal((await post('paper',{day,quotes:[prices(f,[-110,-110])]},{at:at+1})).picks,0);
 assert.deepEqual((await readBoard(DB,day)).picks,b.picks);
 assert.deepEqual(sql.prepare('SELECT accepted,sealed,receipt FROM desk_auto_jobs').get(),original);
 const end=Date.parse(f.startsAt)+7200000;
 await slate([{...f,state:'final',observedAt:iso(end)}],{at:end,finals:[{fixtureId:f.id,home:f.homeCode,away:f.awayCode,
   homeScore:110,awayScore:105,source:f.source,identitySha256:f.identitySha256}]});
 assert.equal((await readBoard(DB,day)).picks[0].paper.outcome,'win');
 const record=(await call('forecast-record',null,{method:'GET',auth:false,at:end})).json;
 assert.equal(record.value.byType.underdog.wins,1);assert.equal(record.agents.openai.winner.losses,1);
 assert.equal(record.agents.openai.value.profit,1.786);
});
test('prop grading requires registered token, actual contract, start time and final result, and is idempotent',async t=>{
 const {DB,post,slate,state}=setup(t),f=fixture(),c=claim();await slate();
 const propEstimate={marketId:'pm:443',player:'Test Player',metric:'points',line:15.5,operator:'gt',dnpOutcome:'no',
   side:'yes',tokenId:'111',probability:.69,observedAt:iso(now)};
 assert.equal((await post('claim',c)).claimed,true);
 assert.equal((await post('finish',valued(c,f,{propEstimate}),{at:now+1000})).ok,true);
 assert.equal((await state(day,now+2000)).picks[0].propMarketId,'pm:443');
 const {marketId,side,tokenId}=propEstimate;
 const prop={...propEstimate,fixtureId:f.id,startsAt:f.startsAt,question:'Test Player: Points O/U 15.5',
  samples:[20,21,23,25,17,18,19,5,9,7],availability:'active',observedAt:iso(now+2000),expiresAt:iso(now+100000),
  contractUrl:'https://gamma-api.polymarket.com/markets/443',options:['yes','no'].map((s,i)=>({side:s,tokenId:i?'222':tokenId,
   decimalPrice:1/.51,price:.50,feePerShare:.01,bidNet:.48,minStake:2,maxStake:10}))};
 const quotes=[{...prices(f),offers:[],prop}];
 assert.equal((await post('paper',{day,quotes},{at:now+3000})).picks,1);
 const receipt=(await readBoard(DB,day)).picks[0];
 assert.equal(receipt.paper.category,'prop');assert.equal(receipt.paper.tokenId,undefined);assert.equal(receipt.propEstimate,undefined);
 const x={fixtureId:f.id,marketId,side,tokenId,outcome:'win',source:prop.contractUrl},at=Date.parse(f.startsAt)+600000;
 assert.deepEqual((await post('pending-paper',{day})).positions,[]);
 assert.equal((await post('pending-paper',{day},{at})).positions[0].tokenId,tokenId);
 const put=(row,when=at)=>post('grade-paper',{day,results:[row]},{at:when});
 assert.equal((await put(x,now+5000)).graded,0);assert.equal((await put({...x,tokenId:'222'})).graded,0);
 assert.equal((await put({...x,source:'https://example.org'})).ok,false);
 assert.equal((await put(x)).graded,1);assert.equal((await put(x)).graded,0);
 assert.equal((await put({...x,outcome:'loss'})).ok,false);
 assert.deepEqual((await post('pending-paper',{day},{at})).positions,[]);
 assert.equal((await readBoard(DB,day)).picks[0].paper.outcome,'win');
});
test('paper price comparison rejects adverse line changes, a stale pair and weak estimates',async()=>{
 const {paperDecision}=await import('../worker/paper-value.mjs');
 const f=fixture(),p=valued(claim(),f).accepted[0],at=now+3000;
 const price=(q,change={},time=at)=>paperDecision({...p,...change},f,q,time);
 assert.equal(price(prices(f,[-110,-110])).decision,'pass');
 assert.equal(price(prices(f,[-160,140]),{winnerProbability:.8}).category,'favorite');
 assert.equal(price(prices(f),{},Date.parse(f.startsAt)),null);
 assert.equal(price({...prices(f),identitySha256:'not a match'}),null);
 assert.equal(price(prices(f,[-1000,650]),{winnerProbability:.53}).decision,'pass');
 const condition={minPoints:6.5,team:f.homeCode,coverProbability:.68};
 assert.equal(price(prices(f,[-110,-110],'spread',7.5),{condition}).category,'spread');
 assert.equal(price(prices(f,[-110,-110],'spread',6),{condition}),null);
 assert.equal(price(prices(f,[-110,-110],'spread',7.5)),null);
});

for(const accepted of [5,100])test('the signed writer enforces the minimum and day budget and accepts $'+accepted,async t=>{
  const {post,slate,state}=setup(t),f=fixture(),c=astraClaim();
  await slate([f]);assert.equal((await post('claim',c)).claimed,true);
  const publish=stake=>{
    const draft=astraFinish(c);
    const p={fixtureId:f.id,marketId:'pm:21',kind:'h2h',startsAt:f.startsAt,selection:f.away,
      source:'Polymarket international',sourceUrl:'https://polymarket.com/event/test',sourceSeenAt:iso(now-2000),
      stake,probability:.75,decimalPrice:2,bidNet:.47,reason:'The visitors have won three straight games.',risk:'The hosts can defend.'};
    const summary='The visiting record supports a paper entry.';
    Object.assign(draft.edition,{decision:'allocate',riskPolicy:'active-v2',positions:[p],cash:100-stake,summary});
    const raw=JSON.parse(Buffer.from(draft.rawBase64,'base64'));
    raw.output[0].content[0].text=JSON.stringify({decision:'allocate',summary,positions:[
      {id:'C1',stake,probability:p.probability,reason:p.reason,risk:p.risk}],watchlist:[]});
    draft.rawBase64=Buffer.from(JSON.stringify(raw)).toString('base64');draft.receipt.receiptSha256=sha(JSON.stringify(raw));
    return post('finish',draft,{at:now+2000});
  };
  assert.equal((await publish(4)).code,'invalid_edition');
  assert.equal((await state(day,now+2000)).astraState,'claimed');
  assert.equal((await publish(101)).code,'invalid_edition');
  assert.equal((await publish(accepted)).ok,true);
  assert.equal((await state(day,now+3000)).edition.cash,100-accepted);
});
