import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {dispatchTradeAlerts} from '../worker/trade-alerts.mjs';
import {notifyTrades} from '../worker/trade-notify.mjs';

const day='2026-12-17',now=Date.parse('2026-12-18T07:15:00Z'); // Dec 17, 11:15 pm PT
const at=(ms=-60000)=>new Date(now+ms).toISOString();
const empty={sent:0,failed:0,expired:0};
const event=(type,n,more={})=>({type,id:day+'-'+n,index:n,at:at(),price:.55,amount:22,
  selection:'Otters under 12.5 points',reason:'DO NOT RELAY THIS COMMENT',probability:.96,...more});
const recap={at:at(),tradeCount:3,openCount:1,realizedPnl:-4,equity:null,summary:'private summary'};
function fixture(t){
  const conn=new DatabaseSync(':memory:');
  t.after(()=>conn.close());
  conn.exec(`PRAGMA foreign_keys=ON;
    CREATE TABLE desk_trade_books(day TEXT PRIMARY KEY,snapshot TEXT,updated INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE desk_trade_recaps(day TEXT PRIMARY KEY,recap TEXT);
    CREATE TABLE desk_push_subscriptions(id TEXT PRIMARY KEY,endpoint TEXT UNIQUE,p256dh TEXT,auth TEXT,created INTEGER,cadence TEXT);
    CREATE TABLE desk_push_deliveries(subscriber TEXT REFERENCES desk_push_subscriptions(id) ON DELETE CASCADE,
      event_id TEXT,attempted INTEGER,state TEXT,PRIMARY KEY(subscriber,event_id));`);
  const calls=[],queries=[];
  const DB={prepare(sql){
    queries.push(sql);
    const st=conn.prepare(sql);
    return {bind:(...args)=>({first:async()=>st.get(...args),all:async()=>({results:st.all(...args)}),run:async()=>st.run(...args)})};
  }};
  const env={DB,DESK_PUSH_PUBLIC_KEY:'public',DESK_PUSH_PRIVATE_KEY:'private'};
  function subscribe(id,cadence='all',created=now-86400000){
    conn.prepare('INSERT INTO desk_push_subscriptions VALUES(?,?,?,?,?,?)').run(id,
      'https://fcm.googleapis.com/wp/'+id,'receiver-'+id,'secret-'+id,created,cadence);
  }
  function book(events,summary=null,d=day,updated=0){
    conn.prepare('INSERT INTO desk_trade_books VALUES(?,?,?)').run(d,JSON.stringify({
      day:d,events,bankroll:100,latestAction:'sell',scanPool:[{tokenId:'private-token'}]}),updated);
    if(summary)conn.prepare('INSERT INTO desk_trade_recaps VALUES(?,?)').run(d,JSON.stringify(summary));
  }
  const run=(time=now,respond=()=>201,options={})=>dispatchTradeAlerts(env,{now:time,clock:()=>time,...options,send:async(sub,payload,vapid,timing)=>{
    calls.push({sub,payload,vapid,timing});return respond(sub.endpoint.split('/').at(-1),payload);
  }});
  return {env,conn,calls,queries,subscribe,book,run};
}

test('no credentials or no opt-ins do not poll the ledger',async t=>{
  const f=fixture(t);
  assert.deepEqual(await dispatchTradeAlerts({DB:f.env.DB},{now}),empty);
  assert.equal(f.queries.length,0);
  assert.deepEqual(await f.run(),empty);assert.equal(f.queries.length,1);
  assert.match(f.queries[0],/FROM desk_push_subscriptions LIMIT 1/);
});
test('one opening, actual fills, separate settlements and opt-in recaps, never predictions',async t=>{
  const f=fixture(t);f.subscribe('one');f.subscribe('two','recap');f.subscribe('late','all',now-30000);
  f.book([event('OPEN',1),event('OPEN',2),event('BUY',3,{index:1}),event('BUY',4),
    event('SELL',5,{index:2,pnl:3.5,amount:25.5}),event('SETTLE',6,{index:1,pnl:-44,amount:0,price:0}),
    event('SETTLE',7,{index:4,pnl:18,amount:40,price:1}),event('REVIEW',8)],recap);
  assert.deepEqual(await f.run(),{...empty,sent:8});
  const all=f.calls.filter(c=>c.sub.endpoint.endsWith('/one')).map(c=>c.payload);
  assert.equal(all.length,7);
  assert.equal(f.calls.find(c=>c.sub.endpoint.endsWith('/two')).payload.tag,'desk-'+day+'-recap');
  assert.equal(f.calls.some(c=>c.sub.endpoint.endsWith('/late')),false);
  assert.equal(new Set(all.map(p=>p.tag)).size,7);
  assert.match(all[0].title,/2 opening positions .*\$44\.00/);
  assert.match(all[0].body,/Otters under 12\.5 points at 55\.00¢ .*Otters under 12\.5 points at 55\.00¢/);
  assert.equal(all[0].url,'/trades?astra='+day);
  assert.match(all[1].title,/Added/);assert.match(all[2].title,/New position/);
  assert.match(all[3].body,/\$25\.50 returned .*Net \+\$3\.50/);
  assert.match(all[3].body,/Otters under 12\.5 points at 55\.00¢/);
  assert.match(all[4].body,/\$0\.00 returned .*Net -\$44\.00/);
  assert.equal(all[5].url,'/trades?astra='+day+'&fill='+day+'-7');
  assert.equal(all[6].url,'/trades?astra='+day);
  assert.deepEqual(f.calls.filter(c=>c.sub.endpoint.endsWith('/one')).map(c=>c.timing.urgentUntil),
    [now+60000,now+60000,now+60000,now+60000,undefined,undefined,undefined]);
  assert.match(all[6].body,/Realized P&L -\$4.00 .*1 open/);
  assert.deepEqual(f.calls[0].vapid,{publicKey:'public',privateKey:'private'});
  assert.ok(f.calls.every(c=>c.sub.keys.auth&&c.sub.keys.p256dh));
  for(const p of all){
    assert.deepEqual(Object.keys(p).sort(),['body','tag','title','url']);
    assert.match(p.title,/Paper/);assert.match(p.body,/11:14:00 PM PST/);
    assert.doesNotMatch(JSON.stringify(p),/COMMENT|96%|private|secret|http/);
  }
  assert.deepEqual(await f.run(),empty);
});
test('validates event age, Pacific publication date and subscriber creation, including late settlements',async t=>{
  const f=fixture(t);f.subscribe('a');f.subscribe('b','all',now-60000);
  const prior='2026-12-14',old='2026-12-13';
  f.book([event('BUY',1,{at:at(-900001)}),event('BUY',2,{at:at(1)}),event('BUY',3,{at:'not a date'}),
    event('BUY',4,{at:'2026-11-31T23:45:00Z'}),event('SELL',5),event('OPEN',6,{amount:-7}),
    event('SETTLE',7,{pnl:5,id:day+'-7&admin=1'})],{...recap,at:at(-43200001)});
  f.book([event('SETTLE',1,{pnl:-2,id:prior+'-1',selection:'<bad> @handle https://example.org'})],null,prior);
  f.book([event('SETTLE',1,{pnl:-2,id:old+'-1'})],null,old);
  f.conn.prepare('INSERT INTO desk_trade_books(day,snapshot) VALUES(?,?)').run('2026-12-16','{');
  assert.deepEqual(await f.run(),{...empty,sent:1});
  assert.equal(f.calls[0].payload.url,'/trades?astra='+prior+'&fill='+prior+'-1');
  assert.match(f.calls[0].payload.body,/See journal/);
  assert.doesNotMatch(f.calls[0].payload.body,/https|bad|handle/);
});
test('concurrent dispatches claim a pair once and new heartbeats reach subscribers beyond the initial limit',async t=>{
  const f=fixture(t);
  for(let i=0;i<53;i++)f.subscribe('s'+i);
  f.book([event('BUY',1)]);
  let running=0,peak=0;
  const slow=async()=>{peak=Math.max(peak,++running);await new Promise(resolve=>setImmediate(resolve));running--;return 202;};
  assert.equal((await f.run(now,slow)).sent,20);assert.equal(peak,4);
  const rest=await Promise.all([f.run(now+1,slow),f.run(now+1,slow),f.run(now+1,slow)]);
  assert.equal(rest.reduce((n,r)=>n+r.sent,0),33);
  assert.equal(f.calls.length,53);assert.equal(new Set(f.calls.map(x=>x.sub.endpoint)).size,53);
  assert.deepEqual(await f.run(),empty);
});
test('expired endpoints are dropped, ambiguous failures are not replayed and explicit transient responses retry once',async t=>{
  const f=fixture(t);
  for(const k of ['404','410','400','429','503','throw','201'])f.subscribe(k);
  f.book([event('BUY',1)]);
  const respond=k=>{if(k==='throw')throw Error('sensitive transport detail');return Number(k);};
  assert.deepEqual(await f.run(now,respond),{sent:1,failed:4,expired:2});
  assert.equal(f.conn.prepare('SELECT count(*) n FROM desk_push_subscriptions').get().n,5);
  assert.deepEqual(await f.run(now+14999),empty);
  assert.deepEqual(await f.run(now+15000,k=>k==='429'?200:503),{sent:1,failed:1,expired:0});
  assert.deepEqual(await f.run(now+30000),empty);
  assert.equal(f.calls.length,9);
  assert.equal(f.conn.prepare("SELECT count(*) n FROM desk_push_deliveries WHERE state='failed'").get().n,3);
  await f.run(now+49*3600000);
  assert.equal(f.conn.prepare('SELECT count(*) n FROM desk_push_deliveries').get().n,0);
});
test('a fresh registration reporting gone can recover on the one scheduled retry',async t=>{
  const f=fixture(t);
  f.subscribe('new','all',now-8000);
  f.book([event('BUY',1,{at:at(-4000)})]);
  assert.deepEqual(await f.run(now,()=>410),{...empty,failed:1});
  assert.deepEqual(await f.run(now+10000),empty);
  assert.deepEqual(await f.run(now+15000),{...empty,sent:1});
  assert.deepEqual(await f.run(now+240000),empty);
});
test('a cadence change during dispatch blocks already claimed subsequent fills',async t=>{
  const f=fixture(t);f.subscribe('one');f.book([event('BUY',1),event('BUY',2)]);
  const result=await f.run(now,()=>{
    f.conn.prepare("UPDATE desk_push_subscriptions SET cadence='recap',created=?").run(now);return 201;
  });
  assert.deepEqual(result,{...empty,sent:1});
  assert.equal(f.calls.length,1);
});
test('a targeted commit sends only its day, including late settlements, and the heartbeat recovers recent older books',async t=>{
  const f=fixture(t);f.subscribe('one');
  const targeted='2026-12-08',recent='2026-12-05',unchanged='2026-12-04';
  f.book([event('BUY',1)]);
  for(const d of [targeted,recent,unchanged]){
    f.book([event('SETTLE',1,{id:d+'-1',amount:7,pnl:2})],null,d,d===recent?now:0);
  }
  assert.deepEqual(await f.run(now,undefined,{day:targeted}),{...empty,sent:1});
  assert.equal(f.calls[0].payload.url,'/trades?astra='+targeted+'&fill='+targeted+'-1');
  assert.equal(f.calls[0].timing.urgentUntil,undefined);
  assert.deepEqual(await f.run(now),{...empty,sent:2});
  assert.deepEqual(f.calls.map(c=>c.payload.tag),[targeted,day,recent].map(d=>'desk-'+d+'-1'));
  assert.deepEqual(await f.run(now,undefined,{day:recent}),empty);
  assert.deepEqual(await f.run(now,undefined,{day:'not-a-day'}),empty);
});
test('openings omit entire unsafe or oversized selections while retaining complete names and prices',async t=>{
  const f=fixture(t);f.subscribe('one');
  f.book([event('OPEN',1,{selection:'Hawks -2.5',price:.4731}),event('OPEN',2,{selection:'Bears over '+ 'x'.repeat(74)}),
    event('OPEN',3,{selection:'unsafe @link'}),event('OPEN',4,{selection:'Rovers under 25.5',price:.61})]);
  await f.run();
  const [{payload}]=f.calls;
  assert.match(payload.body,/Hawks -2\.5 at 47\.31¢ .*Rovers under 25\.5 at 61\.00¢ .*\+2 more in journal/);
  assert.doesNotMatch(payload.body,/Bears|@link|unsafe/);
  assert.ok(payload.body.length<400);
});
test('a two-minute lifetime applies at claim, immediately before send and across all retries',async t=>{
  const f=fixture(t);f.subscribe('one');
  f.book([event('OPEN',1,{at:at(-120000)}),event('BUY',2,{at:at(-120001)}),event('SELL',3,{at:at(-120000),pnl:2}),
    event('BUY',4,{at:at(-118000)}),event('BUY',5,{at:at(-117000)}),event('SETTLE',6,{at:at(-200000),pnl:-1})]);
  let elapsed=0;
  const result=await f.run(now,(_,p)=>{
    if(p.tag.endsWith('-4')){elapsed+=3000;return 503;}
    return 201;
  },{clock:()=>now+elapsed});
  assert.deepEqual(result,{...empty,sent:1,failed:2});
  assert.deepEqual(f.calls.map(c=>c.payload.tag),['desk-'+day+'-4','desk-'+day+'-6']);
  assert.equal(f.conn.prepare("SELECT count(*) AS n FROM desk_push_deliveries WHERE state='retry'").get().n,0);
  assert.deepEqual(await f.run(now+20000),empty);
});
test('a retry waits 15 seconds from the transient response and keeps the original deadline',async t=>{
  const f=fixture(t);f.subscribe('one');f.book([event('BUY',1,{at:at(-70000)})]);
  let elapsed=0;
  assert.deepEqual(await f.run(now,()=>{elapsed=4000;return 429;},{clock:()=>now+elapsed}),{...empty,failed:1});
  assert.deepEqual(await f.run(now+18999),empty);
  assert.deepEqual(await f.run(now+19000),{...empty,sent:1});
  assert.deepEqual(f.calls.map(c=>c.timing.urgentUntil),[now+50000,now+50000]);
  assert.equal(f.calls[1].timing.urgentUntil-f.calls[1].timing.now,31000);
});
test('a burst drains three batches, reports only aggregate event-to-acceptance lag, and can resume',async t=>{
  const f=fixture(t),logs=[],attempted=[];
  for(let i=0;i<64;i++)f.subscribe('device-'+i);
  f.book([event('BUY',1,{at:at(-840)})]);
  let elapsed=0;
  const run=()=>notifyTrades(f.env,{now:now+elapsed,day,clock:()=>now+elapsed,log:line=>logs.push(JSON.parse(line)),
    send:async(sub,payload,vapid,options)=>{
      attempted.push(sub.endpoint);elapsed+=5;
      assert.equal(options.urgentUntil,now-840+120000);
      return 201;
    }});
  assert.deepEqual(await run(),{...empty,sent:60});
  assert.deepEqual(await run(),{...empty,sent:4});
  assert.deepEqual(await run(),empty);
  assert.equal(new Set(attempted).size,64);
  assert.equal(logs.length,2);
  assert.deepEqual(logs[1],{event:'desk_live_push_provider_accepted',count:4,minMs:1160,meanMs:1160,maxMs:1160});
  assert.equal(logs[0].count,60);assert.ok(logs[0].minMs>=840&&logs[0].maxMs<=1140);
  assert.doesNotMatch(JSON.stringify(logs),/device|endpoint|secret|private|Otters|2026|googleapis/);
});
test('slow bursts stop before a second batch and recaps, settlements and rejected requests never skew fill timing',async t=>{
  const f=fixture(t);for(let i=0;i<24;i++)f.subscribe('sub-'+i);
  f.book([event('BUY',1),event('SETTLE',2,{pnl:-10})],recap);
  let elapsed=0,count=0;
  const logs=[];
  const run=()=>notifyTrades(f.env,{now:now+elapsed,clock:()=>now+elapsed,log:l=>logs.push(l),
    send:async(_,payload)=>{count++;elapsed+=500;return payload.tag.endsWith('-1')?400:200;}});
  assert.deepEqual(await run(),{...empty,failed:20});
  assert.equal(count,20);
  assert.deepEqual(await run(),{...empty,failed:4,sent:16});
  assert.deepEqual(logs,[]);
});
