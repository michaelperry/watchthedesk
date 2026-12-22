// End-to-end persistence and accounting using the production SQL migrations.
// All markets, credentials and model responses are simulated. No external I/O.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {advance} from '../worker/portfolio.mjs';
import {maybeReview,markApplied,pendingReview,liveView,recapDue,makeRecap,timing,model} from '../worker/trade-reviews.mjs';

const routes=()=>import('../worker/trades.mjs');
const migrations=['0011_autopilot','0013_trades','0014_quote_samples','0016_live_trades']
  .map(name=>readFileSync(new URL('../drizzle/'+name+'.sql',import.meta.url),'utf8'));
const day='2026-12-17',ms=Date.parse,iso=t=>new Date(t).toISOString();
const now=ms('2026-12-17T18:01:00Z'),quarter=900000,slot=t=>Math.floor(t/quarter)*quarter;
const nightly=ms('2026-12-18T07:01:00Z'),nextDay=ms('2026-12-18T08:04:00Z');
const key='offline-integration-only';
function setup(t,{starts=ms('2026-12-18T10:00:00Z')}={}){
  const sqlite=new DatabaseSync(':memory:');
  t.after(()=>sqlite.close());
  for(const migration of migrations)sqlite.exec(migration);
  let external=0;
  t.mock.method(globalThis,'fetch',async()=>{external++;throw Error('network_forbidden');});
  t.after(()=>assert.equal(external,0,'all transport must be stubbed'));
  const one=(sql,...args)=>sqlite.prepare(sql).get(...args);
  const run=(sql,...args)=>sqlite.prepare(sql).run(...args);
  const DB={prepare(sql){return {bind(...args){
    const s=sqlite.prepare(sql);
    return {async first(col){const r=s.get(...args);return col?r?.[col]??null:r??null;},
      async all(){return {success:true,results:s.all(...args)};},
      async run(){return {success:true,meta:s.run(...args)};}};
  }};}};
  const positions=[0,1].map(i=>({
    fixtureId:'nba-espn-'+(101+i),marketId:'pm:'+(310+i),tokenId:'internal-token-'+i,
    selection:'Test visitors '+i,league:'nba',away:'Test visitors '+i,home:'Test hosts '+i,kind:'h2h',
    probability:.55,stake:50,decimalPrice:2,startsAt:iso(starts),source:'Polymarket international',
    sourceUrl:'https://polymarket.com/event/test-'+i,reason:'The visitors have a strong road record.',risk:'The hosts are rested.'
  }));
  const edition={day,model,bankroll:100,publishedAt:iso(now-180000),decision:'allocate',positions,cash:0};
  run("INSERT INTO desk_auto_jobs(job_key,day,spend_day,kind,provider,slots,request_hash,max_cents,created,state,result) VALUES(?,?,?,'astra','astra','[]',?,100,?,'published',?)",
    'astra:'+day,day,day,'a'.repeat(64),now-200000,JSON.stringify(edition));
  const getBook=()=>JSON.parse(one('SELECT snapshot FROM desk_trade_books WHERE day=?',day)?.snapshot??'null');
  const getReview=(at=now)=>one('SELECT * FROM desk_trade_reviews WHERE day=? AND slot=?',day,slot(at));
  const observe=(at=now,qs=books(at))=>{
    const samples=positions.map((p,i)=>qs[i]&&({marketId:p.marketId,tokenId:p.tokenId,quote:qs[i]}));
    run('INSERT OR REPLACE INTO desk_quote_samples(day,samples,observed) VALUES(?,?,?)',day,JSON.stringify(samples),at);
  };
  const emptyScan=(at=now)=>run("UPDATE desk_trade_books SET snapshot=json_set(snapshot,'$.marketScan',json(?)) WHERE day=?",
    JSON.stringify({at:iso(at),slot:slot(at),eligible:{player_prop:0,h2h:0,spreads:0},entries:[]}),day);
  const refresh=async(at=now,qs=books(at),onCommit)=>{
    const {refreshTrades}=await routes();
    return refreshTrades(DB,day,{clock:()=>at,managed:true,onCommit,quotes:async ps=>ps.map((p,i)=>p?qs[i]:null)});
  };
  const build=(at=now,qs=books(at))=>({day,edition,snapshot:advance(null,edition,qs,at,{managed:true}),quotes:qs});
  const settle=(at,results=['win','loss'])=>run('UPDATE desk_auto_jobs SET results=? WHERE day=? AND kind=\'astra\'',
    JSON.stringify(positions.map((p,i)=>({fixtureId:p.fixtureId,marketId:p.marketId,result:results[i],
      gradedAt:iso(at),source:'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event='+(i+101)}))),day);
  return {one,run,DB,env:{DB},edition,refresh,observe,emptyScan,getBook,getReview,build,settle};
}
function books(at){
  const q={bid:.49,ask:.50,bidNet:.48,askCost:.51,bidSize:200,askSize:200,minSize:5,at:iso(at-1000)};
  return [{...q,bid:.62,ask:.63,bidNet:.61,askCost:.64},q];
}
function provider({clock=()=>now,fail=false,prepare,cost=22000,onDispatch=()=>{},limit=.60}={}){
  const calls=[];
  const options={clock,keyFor:async()=>key,...(prepare?{prepare}:{}),
    run:async(plan,opts)=>{
      assert.equal(opts.key,key);calls.push({id:plan.id,max:plan.maxMicros});
      await onDispatch(plan);
      if(fail)throw Object.assign(Error('untrusted provider text'),{code:'provider_timeout'});
      const actions=(plan.indices??[0,1]).map(index=>({index,action:index===0?'sell':'hold',probability:index===0?.45:.55,
        reason:index===0?'The bid beats the revised outlook after fees.':'The revised outlook supports staying invested.',
        limit:index===0?limit:null,amount:null}));
      return {review:{id:plan.id,at:iso(clock()),summary:'Reduce the first exposure and retain the second.',actions},
        costMicros:cost,inputTokens:1000,outputTokens:350};
    }};
  return {calls,options,invoke:(env,context)=>maybeReview(env,context,options)};
}

test('a fresh Pacific day gets $100 while late payouts stay in the fully invested prior book',async t=>{
  const x=setup(t,{starts:ms('2026-12-18T01:00:00Z')}),{refreshTrades}=await routes();
  const first=(await x.refresh()).snapshot;
  assert.equal(first.cash,0);
  assert.equal(first.positions.reduce((sum,p)=>sum+p.costBasis,0),100);
  const tomorrow='2026-12-18',edition={day:tomorrow,model,bankroll:100,publishedAt:iso(nextDay),
    decision:'pass',positions:[],cash:100,riskPolicy:'net-roi-v1'};
  x.run("INSERT INTO desk_auto_jobs(job_key,day,spend_day,kind,provider,slots,request_hash,max_cents,created,state,result) VALUES(?,?,?,'astra','astra','[]',?,100,?,'published',?)",
    'astra:'+tomorrow,tomorrow,tomorrow,'b'.repeat(64),nextDay,JSON.stringify(edition));
  const fresh=at=>refreshTrades(x.DB,tomorrow,{clock:()=>at,managed:true});
  const second=(await fresh(nextDay)).snapshot;
  assert.equal(second.cash,100);assert.equal(second.realizedPnl,0);assert.deepEqual(second.events,[]);
  x.settle(nextDay+1000,['win','win']);
  const paid=(await x.refresh(nextDay+2000)).snapshot;
  assert.equal(paid.cash,200);assert.equal(paid.realizedPnl,100);
  assert.deepEqual(paid.events.slice(0,2),first.events);
  assert.deepEqual((await x.refresh(nextDay+200000)).snapshot.events,paid.events);
  const unchanged=(await fresh(nextDay+200000)).snapshot;
  assert.equal(unchanged.cash,100);assert.equal(unchanged.equity,100);assert.deepEqual(unchanged.events,[]);
});

test('a held or pending publication cannot masquerade as a new cash balance',async t=>{
  const x=setup(t),{refreshTrades}=await routes();
  const read=()=>refreshTrades(x.DB,day,{clock:()=>now,managed:true});
  x.run("UPDATE desk_auto_jobs SET state='failed',result=NULL,code='private_failure' WHERE day=?",day);
  assert.deepEqual(await read(),{day,state:'held',snapshot:null});
  x.run("DELETE FROM desk_auto_jobs WHERE day=?",day);
  assert.deepEqual(await read(),{day,state:'pending',snapshot:null});
  x.run("INSERT INTO desk_auto_days(day,hold_code,updated) VALUES(?,?,?)",day,'private_failure',now);
  assert.deepEqual(await read(),{day,state:'held',snapshot:null});
  assert.equal(x.getBook(),null);
});

test('concurrent quarter-hour claims produce one model dispatch and one immutable decision',async t=>{
  const x=setup(t),input=x.build(),p=provider();
  const results=await Promise.all(Array.from({length:9},()=>p.invoke(x.env,input)));
  assert.equal(p.calls.length,1);assert.equal(results.filter(Boolean).length,1);
  const row=x.getReview(),id=day+':'+slot(now);
  assert.equal(row.id,id);assert.equal(row.state,'ready');assert.equal(row.micros,22000);
  assert.ok(p.calls[0].max>row.micros);assert.equal(row.input_tokens,1000);assert.equal(row.output_tokens,350);
  assert.equal(x.one('SELECT count(*) AS n FROM desk_trade_reviews').n,1);
  const decision=await pendingReview(x.DB,day,now);assert.equal(decision.id,id);
  assert.deepEqual((await liveView(x.DB,day,input.snapshot,now)).reviews,[]);
  await markApplied(x.DB,decision,input.snapshot);assert.equal(x.getReview().state,'ready');
  await p.invoke(x.env,input);assert.equal(p.calls.length,1);
  assert.deepEqual(x.getReview(),row);
});

test('a timeout or an invalid usage receipt keeps the entire reservation and blocks a second dispatch',async t=>{
  const x=setup(t);
  for(const [i,fields] of [{fail:true},{cost:9_000_000}].entries()){
    const at=now+i*quarter,p=provider({...fields,clock:()=>at}),input=x.build(at);
    await p.invoke(x.env,input);await p.invoke(x.env,input);
    const row=x.getReview(at);assert.equal(p.calls.length,1);assert.equal(row.state,'failed');
    assert.equal(row.micros,p.calls[0].max);assert.equal(row.decision,null);
    assert.equal(row.code,i===0?'provider_timeout':'invalid_receipt');
    assert.equal(await pendingReview(x.DB,day,at),null);
    const v=await liveView(x.DB,day,input.snapshot,at);
    assert.equal(v.state,'paused');assert.equal(v.reviews.length,0);assert.doesNotMatch(JSON.stringify(v),/untrusted provider|offline-integration/);
  }
});

test('parallel reservations cannot exceed $10 for reviews, $11 for Astra and $20 across the daily ledger',async t=>{
  const x=setup(t);
  x.run("INSERT INTO desk_auto_jobs(job_key,day,spend_day,kind,provider,slots,request_hash,max_cents,created,state) VALUES(?,?,?,'picks','openai','[]',?,900,?,'failed')",
    'picks:prior',day,day,'b'.repeat(64),now-1);
  const first=ms('2026-12-17T14:00:00Z');
  for(let i=0;i<50;i++)x.run("INSERT INTO desk_trade_reviews(id,day,slot,state,micros,created) VALUES(?,?,?,'failed',198000,?)",
    day+':'+(first+i*quarter),day,first+i*quarter,first+i*quarter);
  const at=ms('2026-12-18T03:30:10Z'),times=[at,at+quarter];
  const contenders=times.map(v=>provider({clock:()=>v,fail:true,prepare:({id})=>({id,maxMicros:100000})}));
  await Promise.all(contenders.map((p,i)=>p.invoke(x.env,x.build(times[i]))));
  assert.equal(contenders.flatMap(p=>p.calls).length,1);
  const reviews=x.one('SELECT sum(micros) AS n FROM desk_trade_reviews WHERE day=?',day).n;
  const opening=x.one("SELECT sum(max_cents)*10000 AS n FROM desk_auto_jobs WHERE spend_day=? AND kind='astra'",day).n;
  const picks=x.one("SELECT sum(max_cents)*10000 AS n FROM desk_auto_jobs WHERE spend_day=? AND kind='picks'",day).n;
  assert.equal(reviews,10_000_000);assert.equal(reviews+opening,11_000_000);assert.equal(reviews+opening+picks,20_000_000);
  const v=await liveView(x.DB,day,x.build(at).snapshot,at+quarter);
  assert.equal(v.state,'paused');assert.equal(v.enabled,false);assert.equal(v.nextReviewAt,null);
});

test('missing credentials, empty markets, an elapsed window or a stale rate card never reserve money',async t=>{
  const x=setup(t),p=provider(),input=x.build();
  await maybeReview(x.env,input,{...p.options,keyFor:async()=>null});
  await p.invoke(x.env,{...input,quotes:[null,null]});
  const off=ms('2026-12-18T04:00:00Z');
  await maybeReview(x.env,x.build(off),{...p.options,clock:()=>off});
  const expired=ms('2027-01-16T16:00:00Z');
  await maybeReview(x.env,{...input,day:'2027-01-16',edition:{...x.edition,day:'2027-01-16'},
    snapshot:{...input.snapshot,day:'2027-01-16'}},{...p.options,clock:()=>expired});
  assert.equal(p.calls.length,0);assert.equal(x.one('SELECT count(*) AS n FROM desk_trade_reviews').n,0);
});

test('review slots follow the Pacific 06:00–20:00 window and a missed slot is never backfilled',async t=>{
  const x=setup(t),early=ms('2026-12-17T13:59:59Z'),start=early+1000,end=ms('2026-12-18T04:00:00Z');
  assert.equal(timing(day,early).active,false);assert.equal(timing(day,early).next,iso(start));
  assert.equal(timing(day,start).active,true);assert.equal(timing(day,start).next,iso(start+quarter));
  assert.equal(timing(day,end-1).active,true);assert.equal(timing(day,end-1).next,null);
  assert.equal(timing(day,end).closed,true);assert.equal(timing(day,end).next,null);
  assert.equal(timing('2027-03-14',ms('2027-03-14T12:59:00Z')).next,'2027-03-14T13:00:00.000Z');
  assert.equal(timing('2027-11-07',ms('2027-11-07T13:59:00Z')).next,'2027-11-07T14:00:00.000Z');
  let at=now;
  const p=provider({clock:()=>at});await p.invoke(x.env,x.build(at));at+=3*quarter;
  await p.invoke(x.env,x.build(at));
  assert.deepEqual(p.calls.map(c=>c.id),[day+':'+slot(now),day+':'+slot(at)]);
  assert.equal(x.getReview(now+quarter),undefined);
});

async function applySale(x,at=now,{limit=.60}={}){
  const {modelHeartbeat}=await routes();
  const p=provider({clock:()=>at,limit});
  const first=await x.refresh(at);
  assert.deepEqual(first.snapshot.events.map(e=>e.type),['OPEN','OPEN']);
  assert.equal(first.snapshot.cash,0);assert.equal(first.snapshot.equity,109);
  x.emptyScan(at);x.observe(at);
  const invoke=()=>modelHeartbeat(x.env,{clock:()=>at,review:p.invoke});
  await Promise.all([invoke(),invoke(),invoke()]);
  assert.equal(p.calls.length,1);assert.equal(x.getReview(at).state,'ready');
  assert.deepEqual((await liveView(x.DB,day,x.getBook(),at)).reviews,[]);
  assert.equal(x.one('SELECT next_check FROM desk_trade_books WHERE day=?',day).next_check,0);
  // Reuse the checked relay samples while the direct markets are absent.
  const commits=[];
  const refresh=()=>x.refresh(at+2000,[null,null],d=>commits.push([d,x.getBook().events.at(-1).type]));
  await Promise.all([refresh(),refresh(),refresh()]);
  const snapshot=x.getBook();
  assert.deepEqual(commits,snapshot.events.length>first.snapshot.events.length?[[day,'SELL']]:[]);
  assert.equal(snapshot.priceChecks.relay,2);assert.equal(x.getReview(at).state,'applied');
  assert.equal(snapshot.reviewIds.length,1);assert.equal(snapshot.lastReviewId,p.calls[0].id);
  assert.equal(await pendingReview(x.DB,day,at+2000),null);
  await invoke();assert.equal(p.calls.length,1);
  return {snapshot,p,first:first.snapshot};
}
const apiUrl=path=>'https://watchthedesk.com/api/desk-autopilot/'+path+'?day='+day;
test('one actual applied review is visible via the public journal and one sale returns paper cash',async t=>{
  const x=setup(t),{snapshot:s,p,first}=await applySale(x);
  assert.deepEqual(s.events.slice(0,2),first.events);
  assert.deepEqual(s.events.map(e=>e.type),['OPEN','OPEN','SELL']);
  assert.equal(s.cash,61);assert.equal(s.realizedPnl,11);assert.equal(s.equity,109);
  assert.equal(s.positions[0].status,'sold');assert.equal(s.positions[1].status,'open');
  assert.equal(s.events[2].reviewId,p.calls[0].id);
  assert.equal(s.events[2].amount,61);assert.equal(s.events[2].price,.61);
  assert.equal(s.positions[0].probability,.55);assert.equal(s.positions[0].latestProbability,.45);
  const api=await routes();
  t.mock.method(Date,'now',()=>now+3000);
  const read=async path=>{
    const response=await api.tradeRoute(new Request(apiUrl(path)),x.env,{});
    assert.equal(response.status,200);assert.match(response.headers.get('cache-control'),/no-store/);
    const raw=await response.text();
    assert.doesNotMatch(raw,/internal-token|offline-integration|provider_timeout|input_tokens|output_tokens|request_hash|rawBase64|micros/);
    return JSON.parse(raw);
  };
  const publicView=await read('trades');assert.deepEqual(publicView.snapshot,s);
  assert.equal(publicView.live.reviews.length,1);assert.equal(publicView.live.reviews[0].id,p.calls[0].id);
  const [sale,hold]=publicView.live.reviews[0].actions;
  assert.equal(sale.bidNet,.61);assert.equal(hold.bidNet,.48);
  assert.equal(hold.priceAt,books(now)[1].at);assert.equal(hold.estimatedNetRoi,undefined);
  assert.equal(publicView.live.state,'active');assert.equal(publicView.live.intervalMinutes,15);
  assert.equal(publicView.live.nextReviewAt,iso(slot(now)+quarter));
  const feed=await read('updates');assert.equal(feed.paperOnly,true);
  assert.deepEqual(feed.entries.map(e=>e.type),['SELL','OPEN']);
  assert.equal(feed.entries[0].id,s.events[2].id);assert.match(feed.entries[0].text,/61\.00/);
  assert.deepEqual((await read('updates')).entries,feed.entries);
  const replay=await x.refresh(now+31000);assert.deepEqual(replay.snapshot.events,s.events);
  assert.equal(replay.snapshot.cash,61);assert.equal(p.calls.length,1);
  assert.deepEqual(JSON.parse(x.one("SELECT result FROM desk_auto_jobs WHERE kind='astra'").result),x.edition);
});

test('a limit miss remains a decision with no fill announcement and cannot execute at a later price',async t=>{
  const x=setup(t),{snapshot:s}=await applySale(x,now,{limit:.63});
  assert.equal(s.positions[0].latestAction,'sell');assert.equal(s.positions[0].status,'open');assert.equal(s.cash,0);
  const active=await liveView(x.DB,day,s,now+2500);assert.equal(active.reviews.length,1);
  const at=now+50000,qs=books(at);Object.assign(qs[0],{bid:.66,bidNet:.65,ask:.67,askCost:.68});
  const next=await x.refresh(at,qs);assert.deepEqual(next.snapshot.events,s.events);assert.equal(next.snapshot.events.length,2);
  assert.equal(next.snapshot.equity,113);assert.equal(next.snapshot.cash,0);
  const {socialResponse}=await import('../worker/trade-social.mjs');
  const news=await (await socialResponse(new Request(apiUrl('updates')),x.env,at)).json();
  assert.deepEqual(news.entries.map(e=>e.type),['OPEN']);
});

test('unverified or stale samples cannot reach model dispatch through the server heartbeat',async t=>{
  const x=setup(t),{modelHeartbeat}=await routes(),p=provider();
  await x.refresh();
  const tick=()=>modelHeartbeat(x.env,{clock:()=>now,review:p.invoke});
  await tick();x.observe();await tick();assert.equal(p.calls.length,0,'no review before discovery');
  x.emptyScan();x.observe(now-90001);await tick();
  x.observe();x.run("UPDATE desk_quote_samples SET samples=json_set(samples,'$[0].tokenId','wrong','$[1].marketId','wrong') WHERE day=?",day);
  await tick();assert.equal(p.calls.length,0);assert.equal(x.getReview(),undefined);
  x.observe();await tick();assert.equal(p.calls.length,1);
  const old=await liveView(x.DB,day,x.getBook(),now+181000);
  assert.equal(old.reviews.length,0);assert.equal(await pendingReview(x.DB,day,now+181000),null);
  const refreshed=await x.refresh(now+181000);
  assert.equal(refreshed.snapshot.events.length,2);assert.equal(refreshed.snapshot.cash,0);
});

test('the nightly recap is written once with fresh marks and is never recomputed from a later book',async t=>{
  const x=setup(t);await applySale(x);
  const before=nightly-120000;
  await recapDue(x.DB,before);assert.equal(x.one('SELECT count(*) AS n FROM desk_trade_recaps').n,0);
  const {snapshot}=await x.refresh(nightly);
  assert.equal(snapshot.equity,109);
  await Promise.all([recapDue(x.DB,nightly),recapDue(x.DB,nightly),recapDue(x.DB,nightly)]);
  const saved=x.one('SELECT * FROM desk_trade_recaps WHERE day=?',day),recap=JSON.parse(saved.recap);
  assert.equal(saved.created,nightly);assert.equal(recap.at,iso(nightly));
  assert.equal(recap.cash,61);assert.equal(recap.realizedPnl,11);assert.equal(recap.equity,109);
  assert.equal(recap.tradeCount,3);assert.equal(recap.openCount,1);assert.equal(recap.reviewCount,1);
  assert.equal(recap.exits,1);assert.equal(recap.settledCount,0);assert.match(recap.summary,/Marked equity/);
  const stale=makeRecap(snapshot,nightly+91000);
  assert.equal(stale.equity,null);assert.match(stale.summary,/pending/i);
  const changed=books(nextDay);changed[1]={...changed[0]};
  const later=await x.refresh(nextDay,changed);assert.equal(later.snapshot.equity,122);
  await recapDue(x.DB,nextDay);
  assert.equal(x.one('SELECT count(*) AS n FROM desk_trade_recaps').n,1);
  assert.deepEqual(x.one('SELECT * FROM desk_trade_recaps WHERE day=?',day),saved);
  const publicView=await liveView(x.DB,day,later.snapshot,nextDay);
  assert.deepEqual(publicView.recap,recap);assert.equal(publicView.state,'closed');assert.equal(publicView.nextReviewAt,null);
  const {socialResponse}=await import('../worker/trade-social.mjs');
  const news=await (await socialResponse(new Request(apiUrl('updates')),x.env,nextDay)).json();
  assert.deepEqual(news.entries.map(e=>e.type),['RECAP','SELL','OPEN']);
  assert.equal(news.entries[0].id,day+'-recap');
});

test('a settled portfolio closes at cash; after-midnight catch-up writes only the prior Pacific recap',async t=>{
  const x=setup(t,{starts:ms('2026-12-18T01:00:00Z')});await applySale(x);
  const finalAt=ms('2026-12-18T05:30:00Z');
  x.settle(finalAt);
  const {snapshot:s}=await x.refresh(finalAt);
  assert.deepEqual(s.events.map(e=>e.type),['OPEN','OPEN','SELL','SETTLE']);
  assert.equal(s.cash,61);assert.equal(s.equity,61);assert.equal(s.realizedPnl,-39);
  assert.equal(s.positions[0].status,'sold');assert.equal(s.positions[1].status,'settled');
  await recapDue(x.DB,nextDay);await recapDue(x.DB,nextDay+60000);
  const recaps=x.one('SELECT count(*) AS n,day,recap FROM desk_trade_recaps');
  assert.equal(recaps.n,1);assert.equal(recaps.day,day);
  const recap=JSON.parse(recaps.recap);
  assert.equal(recap.openCount,0);assert.equal(recap.tradeCount,3);assert.equal(recap.exits,1);
  assert.equal(recap.settledCount,1);assert.equal(recap.equity,61);assert.equal(recap.cash,61);
  assert.equal(recap.realizedPnl,-39);assert.match(recap.summary,/Closing equity/);
  assert.match(recap.summary,/Largest gain/);assert.match(recap.summary,/Largest loss/);
  assert.deepEqual((await x.refresh(nextDay)).snapshot.events,s.events);
});

test('the full reservation exists before dispatch, and a late receipt never becomes a visible review',async t=>{
  const x=setup(t),input=x.build();let at=now,seen;
  const p=provider({clock:()=>at,onDispatch:plan=>{
    const row=x.getReview();seen={state:row.state,micros:row.micros,max:plan.maxMicros};at+=180001;
  }});
  assert.equal(await p.invoke(x.env,input),null);
  assert.equal(seen.state,'claimed');assert.equal(seen.micros,seen.max);
  assert.equal(x.getReview().state,'expired');assert.equal(x.getReview().micros,22000);
  assert.equal(await pendingReview(x.DB,day,at),null);
  const view=await liveView(x.DB,day,input.snapshot,at);
  assert.deepEqual(view.reviews,[]);assert.equal(view.state,'paused');
  await p.invoke(x.env,input);assert.equal(p.calls.length,1);
});

test('public or incorrectly signed price reports cannot schedule a review or insert quotes',async t=>{
  const x=setup(t),{priceFeed}=await routes();let deferred=0;
  const env={...x.env,DESK_SCENARIO_RUNNER_SECRET:'offline-runner-'.repeat(4)};
  const q=books(now),samples=x.edition.positions.map((p,i)=>({marketId:p.marketId,tokenId:p.tokenId,quote:q[i]}));
  for(const authorization of ['', 'Bearer obsolete']){
    const req=new Request(apiUrl('price-feed'),{method:'POST',headers:{authorization,'Content-Type':'application/json'},
      body:JSON.stringify({action:'samples',day,samples})});
    const response=await priceFeed(req,env,now,{waitUntil(){deferred++;}});
    assert.equal(response.status,403);
  }
  assert.equal(deferred,0);assert.equal(x.one('SELECT count(*) AS n FROM desk_quote_samples').n,0);
  assert.equal(x.one('SELECT count(*) AS n FROM desk_trade_reviews').n,0);
});

function research(n,kind,at=now){
 const fixtureId='nba-espn-'+n,startsAt=iso(now+7200000),prop=kind==='player_prop';
 const player='Player '+n,away='Visitors '+n,home='Hosts '+n;
 return {fixtureId,marketId:'pm:'+n,kind,league:'nba',away,home,startsAt,
   selection:prop?player+' over 15.5 points':away+(kind==='spreads'?' -2.5':''),
   side:prop?'yes':'away',line:prop?15.5:kind==='spreads'?-2.5:null,
   player:prop?player:null,metric:prop?'points':null,operator:prop?'gt':null,dnpOutcome:prop?'No':null,
   price:.5,feePerShare:.01,decimalPrice:1/.51,stake:35,probability:.54,
   source:'Polymarket international',sourceUrl:'https://polymarket.com/event/game-'+n,observedAt:iso(at-50),sourceSeenAt:iso(at-200),
   game:{fixtureId,league:'nba',espnEventId:String(n),date:startsAt,observedAt:iso(at-100),
     source:'https://site.api.espn.com/scoreboard',teams:[{side:'away',record:'15-9'},{side:'home',record:'10-12'}]},
   playerInfo:prop?{playerId:'1045',availability:'not_listed',observedAt:iso(at-10),team:away,
     samples:[20,12,19,28,17,15].map((value,i)=>({date:iso(at-(i+1)*86400000),value})),
     sourceUrls:['https://www.espn.com/nba/player/gamelog/1045']}:null,
   tokenId:'1000000'+n,contractUrl:'https://gamma-api.polymarket.com/markets/'+n,
   question:'Test question '+n,rules:'Complete test market rules '+n,reason:'Screen only. Mock evidence.',risk:'The estimate can be wrong.'};
}
function packet(candidates,at=now){
 return {action:'scan',day,slot:slot(at),eligible:{h2h:40,spreads:93,player_prop:72},candidates};
}
async function relay(x,data,at=now,secret='z'.repeat(64),ctx){
 const {priceFeed}=await routes();
 const request=new Request(apiUrl('price-feed'),{method:'POST',headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify(data)});
 const res=await priceFeed(request,{...x.env,DESK_SCENARIO_RUNNER_SECRET:'z'.repeat(64)},at,ctx);
 return {status:res.status,...await res.json()};
}
test('fresh discovery is slot-bound, authenticated and immutable, with independent post-scan prices required',async t=>{
 const x=setup(t);await x.refresh();
 const prop=research(301,'player_prop'),ask={action:'discovery'};
 assert.equal((await relay(x,ask,now,'bad')).status,403);
 const {scan}=await relay(x,ask);
 assert.equal(scan.slot,slot(now));assert.equal(scan.day,day);
 assert.deepEqual(scan.exclude,['pm:310','pm:311']);
 assert.ok(scan.excludedFixtures.includes('nba-espn-101'));
 for(const bad of [packet([prop,prop]),packet([{...prop,marketId:'pm:310'}]),packet([research(101,'spreads')]),
    packet([{...prop,observedAt:iso(now-150000)}]),packet([{...prop,tokenId:'bad'}]),packet([{...prop,playerInfo:null}]),
    packet([{...prop,sourceUrl:'https://other.invalid/event/1'}]),packet([prop],now-quarter),
    {...packet([prop]),eligible:{h2h:1,spreads:1,player_prop:0}}]){
   assert.equal((await relay(x,bad)).ok,false);
 }
 const original=x.getBook();
 const a=packet([prop,research(302,'h2h'),research(303,'spreads')]);
 const concurrent=await Promise.all([relay(x,a),relay(x,a)]);
 assert.equal(concurrent.filter(r=>r.ok).length,1);
 assert.equal((await relay(x,ask)).scan,null);
 assert.deepEqual(x.getBook().events,original.events);
 assert.equal(x.getBook().positions.length,5);
 const stale=provider();x.observe(now-500);
 await (await routes()).modelHeartbeat(x.env,{clock:()=>now,review:stale.invoke});
 assert.equal(stale.calls.length,0);
 const passive=await x.refresh(now+50,[]);
 assert.equal(passive.snapshot.events.length,2);
 assert.doesNotMatch(JSON.stringify(passive),/1000000301|gamelog|scanPool|Complete test market/);
 const live=await liveView(x.DB,day,passive.snapshot,now+60);
 assert.deepEqual(live.scan,{at:iso(now),eligible:a.eligible,state:'scanned',reviewed:{player_prop:0,h2h:0,spreads:0}});
});
test('a real review plan can swap into a fresh prop, retain the fill across scans and grade it without rewriting the opening',async t=>{
 const x=setup(t);await x.refresh();
 const {modelHeartbeat}=await routes();
 const {runReview}=await import('../worker/trade-model.mjs');
 const {funded}=await import('../worker/trade-discovery.mjs');
 const before=x.one("SELECT result FROM desk_auto_jobs WHERE kind='astra'").result;
 const candidates=[research(381,'h2h'),research(382,'player_prop'),research(383,'spreads')];
 assert.equal((await relay(x,packet(candidates))).accepted,3);
 const contracts=(await relay(x,{action:'contracts'})).sets[0].positions;
 assert.equal(contracts[3].tokenId,candidates[1].tokenId);
 const samples=contracts.map((p,i)=>({marketId:p.marketId,tokenId:p.tokenId,quote:books(now)[i?1:0]}));
 assert.equal((await relay(x,{action:'samples',day,samples},now+10)).accepted,5);
 const clock=()=>now+100;
 let calls=0;
 const review=(env,context)=>maybeReview(env,context,{clock,keyFor:async()=>key,run:(plan,o)=>runReview(plan,{...o,get:async(_url,init)=>{
   calls++;
   const body=JSON.parse(init.body);
   assert.match(body.input,/Player 382 over 15.5 points/);assert.match(body.input,/20,12,19,28,17,15/);
   assert.equal(body.model,model);assert.ok(plan.maxMicros<=200000);
   const actions=Object.fromEntries(plan.indices.map(i=>['position_'+i,{action:['sell','hold','skip','buy','skip'][i],
     probability:i===3?.70:.51,reason:'The test evidence supports this decision after costs.',
     amount:i===3?7.14:null,limit:i===3?.52:i===0?.60:null}]));
   return Response.json({id:'resp_test',model,status:'completed',usage:{input_tokens:2000,output_tokens:450},
     output:[{type:'message',role:'assistant',content:[{type:'output_text',text:JSON.stringify({summary:'Reallocate paper capital to the stronger estimated return.',actions})}]}]});
 }})});
 await Promise.all([modelHeartbeat(x.env,{clock,review}),modelHeartbeat(x.env,{clock,review})]);
 assert.equal(calls,1);assert.equal(x.getReview().state,'ready');
 const {snapshot}=await x.refresh(now+500,[null,null,null,null,null]);
 assert.deepEqual(snapshot.events.map(e=>e.type),['OPEN','OPEN','SELL','BUY']);
 assert.equal(snapshot.events.at(-1).marketId,'pm:382');assert.equal(snapshot.cash,53.86);
 assert.equal(snapshot.positions[3].kind,'player_prop');
 assert.equal(snapshot.positions[3].home,'Hosts 382');
 const v=await liveView(x.DB,day,snapshot,now+1000);
 assert.equal(v.scan.state,'reviewed');assert.deepEqual(v.scan.reviewed,{player_prop:1,h2h:1,spreads:1});
 assert.equal(v.reviews[0].actions.find(a=>a.index===2).selection,'Visitors 381');
 const entry=v.reviews[0].actions.find(a=>a.index===3);
 assert.equal(entry.askCost,.51);assert.ok(Math.abs(entry.estimatedNetRoi-.14/.51)<1e-8);
 assert.equal(entry.bidNet,.48);assert.equal(entry.riskLimit,7.14);
 assert.equal(v.reviews[0].actions[0].estimatedNetRoi,undefined);
 const next=now+quarter;
 const {scan}=await relay(x,{action:'discovery'},next);
 assert.ok(scan.exclude.includes('pm:382'));assert.ok(scan.exclude.includes('pm:381'));
 const cooled=(await relay(x,{action:'discovery'},now+3*quarter)).scan;
 assert.ok(cooled.exclude.includes('pm:382'));assert.ok(!cooled.exclude.includes('pm:381'));
 assert.ok(scan.excludedFixtures.includes('nba-espn-382'));
 assert.equal((await relay(x,packet([research(384,'h2h',next)],next),next)).ok,true);
 const second=(await x.refresh(next+10,[])).snapshot;
 assert.equal(second.positions[2].marketId,'pm:384');assert.equal(second.positions[3].marketId,'pm:382');
 assert.deepEqual(second.events,snapshot.events);
 assert.deepEqual((await funded(x.DB,day)).map(p=>p.marketId),['pm:382']);
 const history=await liveView(x.DB,day,second,next+100);
 assert.equal(history.reviews[0].actions.find(a=>a.index===2).selection,'Visitors 381');
 assert.equal(history.scan.state,'scanned');
 const {autopilotRoute}=await import('../worker/autopilot.mjs'),{createHmac}=await import('node:crypto');
 const signed=async(action,data,at)=>{
   const secret='x'.repeat(64),raw=JSON.stringify(data);
   const sig=createHmac('sha256',secret).update(at+'\n'+action+'\n'+raw).digest('hex');
   const req=new Request(apiUrl(action).split('?')[0],{method:'POST',headers:{'content-type':'application/json','x-desk-time':String(at),'x-desk-signature':sig},body:raw});
   return (await autopilotRoute(req,{DB:x.DB,DESK_AUTOPILOT_SIGNING_KEY:secret},at)).json();
 };
 const final=now+7500000;
 const state=await signed('state',{day},final);
 assert.deepEqual(state.edition.watchlist.map(p=>p.marketId),['pm:382']);
 const result={marketId:'pm:382',fixtureId:'nba-espn-382',result:'win',source:'https://polymarket.com/event/game-382',gradedAt:iso(final)};
 assert.equal((await signed('settle',{day,results:[result]},final)).ok,true);
 const end=(await x.refresh(final+10,[])).snapshot;
 assert.equal(end.events.at(-1).type,'SETTLE');assert.equal(end.positions[3].result,'win');
 assert.equal(x.one("SELECT result FROM desk_auto_jobs WHERE kind='astra'").result,before);
});
test('after a cash-only opening, new priced opportunities can initiate a managed paper trade',async t=>{
 const x=setup(t),pass={...x.edition,decision:'pass',positions:[],cash:100};
 x.run("UPDATE desk_auto_jobs SET result=? WHERE kind='astra'",JSON.stringify(pass));
 await x.refresh(now,[]);
 assert.equal((await relay(x,packet([research(501,'player_prop')]))).ok,true);
 const {augmented}=await import('../worker/trade-discovery.mjs');
 const {prepareReview}=await import('../worker/trade-model.mjs');
 const snapshot=x.getBook(),edition=augmented(pass,snapshot),quotes=[books(now)[1]];
 const plan=prepareReview({edition,snapshot,quotes,now,id:'pass:test'});
 assert.deepEqual(plan.indices,[0]);
 const review={id:'pass:test',at:iso(now),summary:'Test cash entry.',actions:[{index:0,action:'buy',probability:.7,reason:'Test entry after costs.',limit:.52,amount:20}]};
 assert.equal(advance(snapshot,edition,quotes,now,{managed:true}).events.length,0);
 const filled=advance(snapshot,edition,quotes,now,{managed:true,review});
 assert.equal(filled.events[0].type,'BUY');assert.equal(filled.cash,92.86);
 assert.equal(filled.events[0].amount,7.14);
});

test('the relay starts an untouched book and a decision applies without a visitor or a scenario heartbeat',async t=>{
 const x=setup(t);
 assert.equal(x.getBook(),null);
 const tasks=[],ctx={waitUntil:promise=>tasks.push(promise)};
 assert.equal((await relay(x,{action:'discovery'},now,undefined,ctx)).scan.slot,slot(now));
 assert.equal(tasks.length,1);
 await Promise.all(tasks);
 await relay(x,{action:'discovery'},now,undefined,ctx);
 assert.equal(tasks.length,1);
 assert.deepEqual(x.getBook().events.map(e=>e.type),['OPEN','OPEN']);
 assert.equal((await relay(x,packet([]))).ok,true);
 x.observe();
 const {reviewAndApply}=await routes(),p=provider();
 const sent=[];
 const fill=()=>reviewAndApply(x.env,{clock:()=>now,review:p.invoke,quotes:async()=>[null,null],
   notify:async(env,options)=>sent.push([env===x.env,options,x.getBook().events.at(-1).type])});
 await Promise.all([fill(),fill()]);
 assert.deepEqual(sent,[[true,{now,day},'SELL']]);
 assert.equal(x.getReview().state,'applied');assert.equal(p.calls.length,1);
 assert.deepEqual(x.getBook().events.map(e=>e.type),['OPEN','OPEN','SELL']);
 const late=now+quarter+181000,old=x.getBook();
 const delayed=await liveView(x.DB,day,old,late);
 assert.equal(delayed.scan.delayed,true);assert.equal(delayed.state,'paused');
 assert.equal(delayed.scan.at,iso(now));
 const crossed=provider({clock:()=>late});
 await crossed.invoke(x.env,{day,edition:x.edition,snapshot:old,quotes:books(late)});
 assert.equal(crossed.calls.length,0);assert.equal(x.getReview(late),undefined);
});
function contractFeed(x){
 const markets=new Map();
 for(const p of x.edition.positions){
   p.side='away';p.contractUrl='https://gamma-api.polymarket.com/markets/'+p.marketId.slice(3);
   markets.set(p.contractUrl,{id:p.marketId.slice(3),gameStartTime:p.startsAt,sportsMarketType:'moneyline',
     outcomes:[p.away,p.home],clobTokenIds:[p.tokenId,'other'],outcomePrices:[1,0],closed:true,umaResolutionStatus:'resolved'});
 }
 x.run("UPDATE desk_auto_jobs SET result=? WHERE kind='astra'",JSON.stringify(x.edition));
 return markets;
}
test('a heartbeat waits for proof, retries after midnight, and books one payout across concurrent checks',async t=>{
 const x=setup(t),markets=contractFeed(x),{tradeHeartbeat}=await routes();
 const [a,b]=[...markets.values()];
 a.umaResolutionStatus='proposed';b.outcomePrices=[0,1];
 await x.refresh();
 let at=now+5*86400000,offline=true;
 const reads=[],deliveries=[];
 const get=async url=>{
   reads.push(url);
   if(offline)throw Error('timeout');
   return Response.json(markets.get(url));
 };
 const beat=()=>tradeHeartbeat(x.env,{clock:()=>at,get,notify:async(_,r)=>{if(r.day)deliveries.push(r.day);}});
 // A request at the exact deadline must not keep the runner from polling.
 await x.refresh(at);assert.equal(reads.length,0);
 await Promise.all([beat(),beat()]);
 assert.equal(reads.length,2);
 assert.equal(x.getBook().events.length,2);assert.equal(x.getBook().cash,0);
 offline=false;at+=179999;await beat();assert.equal(reads.length,2);
 at++;await beat();
 assert.deepEqual(x.getBook().positions.map(p=>p.status),['open','settled']);
 assert.equal(x.getBook().realizedPnl,-50);assert.equal(x.getBook().cash,0);
 a.umaResolutionStatus='resolved';at+=180000;
 await Promise.all([beat(),beat()]);
 const s=x.getBook();
 assert.equal(s.cash,100);assert.equal(s.realizedPnl,0);
 assert.deepEqual(s.events.map(e=>[e.type,e.index,e.amount]),[['OPEN',0,50],['OPEN',1,50],['SETTLE',1,0],['SETTLE',0,100]]);
 assert.equal(s.positions[0].resultSource,x.edition.positions[0].contractUrl);
 assert.equal(reads.length,5);assert.deepEqual(deliveries,[day,day]);
 at+=240000;await beat();assert.deepEqual(x.getBook(),s);assert.equal(reads.length,5);
});
test('the runner skips sales and never spends an unfilled watchlist stake',async t=>{
 const x=setup(t),markets=contractFeed(x),{tradeHeartbeat}=await routes();
 x.edition.watchlist=[{...x.edition.positions[0],marketId:'pm:312',fixtureId:'unused',contractUrl:'https://gamma-api.polymarket.com/markets/312'}];
 x.run("UPDATE desk_auto_jobs SET result=? WHERE kind='astra'",JSON.stringify(x.edition));
 await applySale(x);
 const reads=[];
 await tradeHeartbeat(x.env,{clock:()=>now+2*86400000,notify:async()=>{},get:async url=>{
   reads.push(url);return Response.json(markets.get(url));
 }});
 assert.deepEqual(reads,[x.edition.positions[1].contractUrl]);
 const s=x.getBook();
 assert.deepEqual(s.positions.map(p=>p.status),['sold','settled','watching']);
 assert.deepEqual(s.events.map(e=>e.type),['OPEN','OPEN','SELL','SETTLE']);
 assert.equal(s.cash,161);assert.equal(s.realizedPnl,61);
});
test('a signed result arriving under the valuation lease wakes immediate ledger replay',async t=>{
 const x=setup(t),{tradeHeartbeat}=await routes();
 contractFeed(x);await x.refresh();
 const at=now+2*86400000,options={clock:()=>at,notify:async()=>{},get:async()=>{
   x.settle(at);return new Response(null,{status:503});
 }};
 await tradeHeartbeat(x.env,options);
 assert.equal(x.one('SELECT next_check FROM desk_trade_books WHERE day=?',day).next_check,0);
 await tradeHeartbeat(x.env,{...options,get:async()=>assert.fail('already graded')});
 assert.equal(x.getBook().events.filter(e=>e.type==='SETTLE').length,2);
 assert.equal(x.getBook().cash,100);
});
test('a delayed contract result settles after the four-day price window with no public request',async t=>{
 const x=setup(t);await x.refresh();
 const delayed=now+5*86400000;
 x.settle(delayed);
 const {tradeHeartbeat}=await routes();
 const sent=[],notify=async(_,options)=>sent.push(options);
 await tradeHeartbeat(x.env,{clock:()=>delayed,notify});
 assert.deepEqual(sent,[{now:delayed,day}]);
 const s=x.getBook();
 assert.equal(s.events.filter(e=>e.type==='SETTLE').length,2);
 assert.equal(s.cash,100);assert.equal(s.equity,100);
 await tradeHeartbeat(x.env,{clock:()=>delayed+240000,notify});
 assert.deepEqual(sent,[{now:delayed,day},{now:delayed+240000}]);
 assert.deepEqual(x.getBook(),s);
});
test('a better executable quote unlocks one new Astra purchase without replaying a skipped order',async t=>{
 const x=setup(t),{modelHeartbeat}=await routes();
 const p=research(502,'h2h');
 const pass={...x.edition,decision:'pass',positions:[],cash:100};
 x.run("UPDATE desk_auto_jobs SET result=? WHERE kind='astra'",JSON.stringify(pass));
 await x.refresh(now,[]);
 assert.ok((await relay(x,packet([p]))).ok);
 let at=now+1000,calls=0;
 const options={clock:()=>at,keyFor:async()=>key,run:async plan=>{
   calls++;
   const action=calls===1?'skip':'buy';
   return {review:{id:plan.id,at:iso(at),summary:'The new price changes the risk estimate.',
     actions:[{index:0,action,probability:.64,reason:'Projected margin compared with the current offer.',
       limit:calls===1?null:.46,amount:calls===1?null:5.06}]},
     costMicros:25000,inputTokens:1000,outputTokens:400};
 }};
 const beat=()=>modelHeartbeat(x.env,{clock:options.clock,review:(env,input)=>maybeReview(env,input,options)});
 const send=async (improved=false)=>{
   const quote={...books(at)[1],...(improved?{bid:.44,bidNet:.43,ask:.45,askCost:.46}:{})};
   assert.equal((await relay(x,{action:'samples',day,samples:[{marketId:p.marketId,tokenId:p.tokenId,quote}]},at)).accepted,1);
   return quote;
 };
 const high=await send();
 await beat();await x.refresh(at+100,[high]);
 assert.equal(x.getBook().cash,100);assert.equal(calls,1);
 at+=299999;await send(true);await beat();assert.equal(calls,1);
 at+=5000;await send();await beat();assert.equal(calls,1,'unchanged quotes do not trigger spend');
 at+=1000;const low=await send(true);await Promise.all([beat(),beat(),beat()]);
 assert.equal(calls,2);
 await x.refresh(at+200,[low]);at+=300000;await send();await beat();
 assert.equal(calls,2);
 const s=x.getBook(),v=await liveView(x.DB,day,s,at);
 assert.deepEqual(s.events.map(e=>e.type),['BUY']);
 assert.equal(s.cash,94.94);assert.equal(s.positions[0].shares,11);
 assert.deepEqual(v.reviews.map(r=>r.trigger),['price_move','scheduled']);
 assert.equal(v.scan.reviewed.h2h,1,'same contract is counted only once');
 assert.ok(v.reviews[1].actions[0].requiredProbability>.64);
 assert.ok(v.reviews[0].actions[0].requiredProbability<.64);
 assert.equal(v.reviews[0].actions[0].minimumCost,5);
 assert.equal(v.reviews[1].actions[0].minimumCost,5);
 assert.equal(v.reviews[0].actions[0].minimumShares,5);
});
test('the extra review reserve cannot consume the regular review budget',async t=>{
 const x=setup(t);await applySale(x);
 const {modelHeartbeat}=await routes();
 const past=slot(now)-quarter+300000;
 x.run("INSERT INTO desk_trade_reviews(id,day,slot,state,micros,created) VALUES(?,?,?,'failed',2500000,?)",
   day+':'+past,day,past,past);
 const at=now+310000,q=books(at);
 Object.assign(q[1],{bid:.58,bidNet:.57,ask:.59,askCost:.60});
 x.observe(at,q);
 const extra=provider({clock:()=>at});
 await modelHeartbeat(x.env,{clock:()=>at,review:extra.invoke});
 assert.equal(extra.calls.length,0);
 const next=now+quarter;x.emptyScan(next);x.observe(next);
 const regular=provider({clock:()=>next,fail:true});
 await modelHeartbeat(x.env,{clock:()=>next,review:regular.invoke});
 assert.equal(regular.calls.length,1);
});
test('publication bootstraps the journal without quote calls and only the committed writer sends an opening',async t=>{
 const x=setup(t),{startTradeBook,refreshTrades}=await routes(),calls=[];
 const notify=async(_,opts)=>calls.push([opts,x.getBook().events.map(e=>e.type)]);
 const start=()=>startTradeBook(x.env,day,{clock:()=>now,notify});
 await Promise.all([start(),start()]);
 assert.deepEqual(calls,[[{now,day},['OPEN','OPEN']]]);
 await refreshTrades(x.DB,day,{clock:()=>now+30000,quotes:async()=>books(now+30000),managed:true,
   onCommit:()=>calls.push('quote only')});
 assert.equal(calls.length,1);
});
test('a late publication task leaves a previously priced viewer book untouched even when a refresh is due',async t=>{
 const x=setup(t),{startTradeBook}=await routes(),calls=[];
 await x.refresh();
 const before=x.one('SELECT * FROM desk_trade_books WHERE day=?',day);
 assert.equal(JSON.parse(before.snapshot).equity,109);
 assert.ok(before.next_check<now+60000);
 await startTradeBook(x.env,day,{clock:()=>now+60000,notify:async()=>calls.push('unexpected')});
 assert.deepEqual(x.one('SELECT * FROM desk_trade_books WHERE day=?',day),before);
 assert.deepEqual(calls,[]);
});
test('a publisher clock ahead of the site cannot create a premature opening or hold a valuation lease',async t=>{
 const x=setup(t),{startTradeBook}=await routes(),calls=[];
 const at=now+15000,edition={...x.edition,publishedAt:iso(at)};
 x.run("UPDATE desk_auto_jobs SET result=? WHERE kind='astra'",JSON.stringify(edition));
 const notify=async(_,options)=>calls.push(options);
 const early=await startTradeBook(x.env,day,{clock:()=>now,notify});
 assert.equal(early.state,'pending');
 assert.equal(x.one('SELECT * FROM desk_trade_books WHERE day=?',day),undefined);
 assert.deepEqual(calls,[]);
 const ready=await startTradeBook(x.env,day,{clock:()=>at,notify});
 assert.equal(ready.snapshot.events[0].at,iso(at));
 assert.deepEqual(calls,[{now:at,day}]);
});
test('a lost snapshot lease cannot announce a fill and a queue failure cannot undo a winning fill',async t=>{
 const x=setup(t),{refreshTrades}=await routes(),calls=[];
 const warn=t.mock.method(console,'warn',()=>{});
 const onCommit=d=>{calls.push(d);throw Error('private failure details');};
 await refreshTrades(x.DB,day,{clock:()=>now,managed:true,onCommit,quotes:async()=>{
   x.run("UPDATE desk_trade_books SET lease='another-writer' WHERE day=?",day);
   return books(now);
 }});
 assert.equal(x.getBook(),null);assert.deepEqual(calls,[]);
 const r=await refreshTrades(x.DB,day,{clock:()=>now+30000,managed:true,onCommit,quotes:async()=>books(now+30000)});
 assert.equal(r.state,'published');assert.deepEqual(calls,[day]);
 assert.deepEqual(warn.mock.calls.map(c=>c.arguments),[['Trade alerts deferred']]);
 assert.equal(x.getBook().events.length,2);
});
test('only a committed new fill on a journal read registers a nonblocking delivery task',async t=>{
 const x=setup(t,{starts:now+5000}),{tradeRoute}=await routes(),tasks=[];
 const at=now+30000;
 await x.refresh();
 x.settle(at);
 t.mock.method(Date,'now',()=>at);
 const get=()=>tradeRoute(new Request(apiUrl('trades')),x.env,{waitUntil:promise=>tasks.push(promise)});
 const response=await get();
 assert.equal(response.status,200);
 assert.equal((await response.json()).snapshot.events.at(-1).type,'SETTLE');
 assert.equal(tasks.length,1);
 await Promise.all(tasks);
 await get();
 assert.equal(tasks.length,1);
});
test('a legacy fixture alias and a newly discovered line cannot double the same game risk',async t=>{
 const x=setup(t);
 const original=x.edition.positions[1];
 original.fixtureId='legacy-home-visitor';
 original.game={espnEventId:'102'};
 const suggestion=research(102,'spreads');
 const edition={...x.edition,watchlist:[suggestion]};
 const quotes=[...books(now),books(now)[1]],snapshot=advance(null,edition,quotes,now,{managed:true});
 const {prepareReview}=await import('../worker/trade-model.mjs');
 const plan=prepareReview({edition,snapshot,quotes,now,id:'same-game'});
 assert.deepEqual(plan.indices,[0,1]);
 const review={id:'same-game',at:iso(now),summary:'Check simultaneous sale and duplicate game.',actions:[
  {index:0,action:'sell',amount:null,probability:.4,limit:.60,reason:'Sale clears the minimum bid.'},
  {index:2,action:'buy',probability:.7,amount:30,limit:.52,reason:'Duplicate game must be blocked.'}]};
 const result=advance(snapshot,edition,quotes,now,{managed:true,review});
 assert.equal(result.positions[2].status,'watching');assert.equal(result.cash,61);
});

test('an existing $2 opening can diversify on the next scan, across totals and players, without rewriting the opening',async t=>{
 const x=setup(t);
 const original={...research(301,'h2h'),stake:2,probability:.6,bidNet:.48};
 const e={...x.edition,positions:[original],cash:98,riskPolicy:'net-roi-v1'};
 x.run("UPDATE desk_auto_jobs SET result=? WHERE kind='astra'",JSON.stringify(e));
 await x.refresh(now,[]);
 const first=x.getBook().events[0];
 const {scan}=await relay(x,{action:'discovery'});
 assert.equal(scan.totals,true);assert.deepEqual(scan.excludedFixtures,[]);
 assert.deepEqual(scan.occupied,['nba-espn-301|team']);
 const prop={...research(301,'player_prop'),marketId:'pm:901',tokenId:'999901',stake:100,
   contractUrl:'https://gamma-api.polymarket.com/markets/901'};
 const total={...research(301,'h2h'),kind:'totals',marketId:'pm:902',tokenId:'999902',
   selection:'Visitors 301 at Hosts 301 · over 210.5',question:'Visitors 301 vs. Hosts 301: O/U 210.5',
   side:'over',line:210.5,contractUrl:'https://gamma-api.polymarket.com/markets/902',
   rules:'This market will resolve to "Over" if the Visitors 301 and Hosts 301 combine to score 211 or more points in this game. If the combined total is less than 211, this market will resolve to "Under".'};
 const data=packet([prop,total,...[400,401,402,403,404].map(i=>research(i,'h2h'))]);
 data.eligible.totals=1;
 assert.equal((await relay(x,packet([{...prop,stake:100.01}]))).ok,false);
 assert.equal((await relay(x,data)).accepted,7);
 const {positions}= (await relay(x,{action:'contracts'})).sets[0];
 const samples=positions.map(p=>({marketId:p.marketId,tokenId:p.tokenId,quote:books(now)[1]}));
 assert.equal((await relay(x,{action:'samples',day,samples},now+20)).accepted,8);
 const {reviewAndApply}=await routes();
 const {runReview}=await import('../worker/trade-model.mjs');
 const {auditLedger}=await import('../scripts/desk-autopilot/astra/ledger.mjs');
 const clock=()=>now+200;
 const review=(env,input)=>maybeReview(env,input,{clock,keyFor:async()=>key,run:(plan,opts)=>
   runReview(plan,{...opts,get:async()=>{
     const actions=Object.fromEntries(plan.indices.map(i=>['position_'+i,{action:i?'buy':'hold',amount:i?10:0,probability:i===1?.57:.75,reason:'The current test probability supports this decision.'}]));
     return Response.json({model,id:'resp_portfolio',status:'completed',usage:{input_tokens:1800,output_tokens:500},
       output:[{type:'message',role:'assistant',content:[{type:'output_text',text:JSON.stringify({summary:'Compare the new prices with the estimates.',actions})}]}]});
   }})});
 const options={clock,review,quotes:async ps=>ps.map(()=>null),notify:async()=>{}};
 await Promise.all([reviewAndApply(x.env,options),reviewAndApply(x.env,options)]);
 const s=x.getBook();
 assert.equal(s.strategy,'active-v2');
 assert.deepEqual(s.events[0],first);
 assert.equal(s.positions[0].costBasis,2);
 assert.equal(s.positions[2].costBasis,10);assert.equal(s.positions[1].costBasis,10);
 assert.equal(s.cash,28);assert.equal(s.reviewIds.length,1);
 assert.equal(auditLedger(s,day,e).open,8);
 const view=await liveView(x.DB,day,s,clock());
 assert.equal(view.scan.reviewed.totals,1);
 assert.equal(view.reviews[0].actions.find(a=>a.marketId===prop.marketId).availableToBuy,98);
 const {tradeHistory}=await import('../worker/trade-history.mjs');
 const history=await (await tradeHistory(new Request(apiUrl('trade-history')),x.env,clock())).json();
 assert.equal(history.days[0].openCount,8);assert.equal(history.days[0].openCost,72);
 const next=await relay(x,{action:'discovery'},now+quarter);
 assert.ok(!next.scan.excludedFixtures.includes('nba-espn-301'));
 assert.ok(next.scan.occupied.includes('nba-espn-301|total'));
 assert.equal((await relay(x,packet([],now+quarter),now+quarter)).ok,true);
 assert.deepEqual(x.getBook().events,s.events);
});

test('a timed-out active review keeps its reservation and can use one fresh, budgeted follow-up',async t=>{
 const x=setup(t),{reviewAndApply}=await routes();
 const p=research(512,'h2h');
 const e={...x.edition,decision:'pass',riskPolicy:'active-v2',positions:[],cash:100};
 x.run("UPDATE desk_auto_jobs SET result=? WHERE kind='astra'",JSON.stringify(e));
 await x.refresh(now,[]);
 assert.equal((await relay(x,packet([p]))).accepted,1);
 let at=now+1000,calls=0;
 const send=async()=>{
   const samples=[{marketId:p.marketId,tokenId:p.tokenId,quote:books(at)[1]}];
   assert.equal((await relay(x,{action:'samples',day,samples},at)).accepted,1);
 };
 const clock=()=>at;
 const review=(env,input)=>maybeReview(env,input,{clock,keyFor:async()=>key,run:async plan=>{
   if(++calls===1){at+=23000;throw Object.assign(Error('timeout'),{code:'review_timeout'});}
   assert.equal(plan.id,day+':'+(slot(now)+300000));
   return {review:{id:plan.id,at:iso(at),summary:'The updated offer passes the entry threshold.',actions:[
     {index:0,action:'buy',probability:.70,amount:10,limit:.51,reason:'The current price allows an entry.'}]},
     costMicros:34000,inputTokens:1600,outputTokens:520};
 }});
 const step=()=>reviewAndApply(x.env,{clock,review,quotes:async()=>[null],notify:async()=>{}});
 await send();await step();
 const first=x.getReview();
 assert.equal(first.code,'review_timeout');assert.equal(first.state,'failed');
 assert.ok(first.micros>34000);assert.equal(first.decision,null);
 assert.equal(x.getBook().events.length,0);
 at+=299999;await send();await step();assert.equal(calls,1);
 at+=100000;await step();assert.equal(calls,1,'the old quote is stale');
 await send();await Promise.all([step(),step(),step()]);
 assert.equal(calls,2);
 at+=300000;await send();await step();assert.equal(calls,2);
 const s=x.getBook(),v=await liveView(x.DB,day,s,at);
 assert.equal(s.events.length,1);assert.equal(s.cash,90);
 assert.equal(s.events[0].reviewId,day+':'+(slot(now)+300000));
 assert.equal(v.state,'active');assert.equal(v.scan.state,'reviewed');
 assert.equal(v.scan.reviewed.h2h,1);assert.equal(v.reviews.length,1);
 assert.equal(v.reviews[0].trigger,'new_quotes');
 assert.deepEqual(x.getReview(),first);
 assert.equal(x.one('SELECT sum(micros) total FROM desk_trade_reviews WHERE day=?',day).total,first.micros+34000);
});

async function inGame(t,{codes=['buy','sell'],at=now,started=at-900000}={}){
 const x=setup(t),{reviewAndApply}=await routes();
 const p=research(714,'h2h',at);
 p.startsAt=p.game.date=iso(started);
 p.game.inPlay=true;
 p.game.teams.forEach((team,i)=>team.id=String(i+10));
 const e={...x.edition,decision:'pass',riskPolicy:'active-v2',positions:[],cash:100};
 x.run("UPDATE desk_auto_jobs SET result=? WHERE kind='astra'",JSON.stringify(e));
 await x.refresh(at,[]);
 assert.equal((await relay(x,{action:'discovery'},at)).scan.inPlay,true);
 assert.equal((await relay(x,packet([p],at),at)).accepted,1);
 const contracts=(await relay(x,{action:'contracts'},at)).sets;
 assert.equal(contracts[0].positions[0].game.espnEventId,'714');
 let calls=0;
 const send=async(time,patch={},prices={})=>{
   const live={eventId:'714',awayId:'10',homeId:'11',period:2,phase:'Play',away:43,home:38,
     clock:'8:12',observedAt:iso(time-500),checkedAt:iso(time-600),...patch};
   const quote={...books(time)[1],live,...prices};
   const samples=[patch===null?null:{marketId:p.marketId,tokenId:p.tokenId,quote}];
   const response=await relay(x,{action:'samples',day,samples},time);
   assert.equal(response.status,200);
   return response.accepted;
 };
 const step=time=>{
   const clock=()=>time;
   const review=(env,input)=>maybeReview(env,input,{clock,keyFor:async()=>key,run:async plan=>{
     const action=codes[calls++];
     assert.ok(action,'unexpected model call');
     assert.match(JSON.parse(plan.body).input,/IN-PLAY/);
     return {review:{id:plan.id,at:iso(time),summary:'Game clock and score checked against the order book.',actions:[
       {index:0,action,probability:action==='buy'?.73:.35,amount:action==='buy'?10:null,limit:action==='buy'?.51:action==='sell'?.48:null,
         reason:'The remaining time changes the value of this lead.'}]},costMicros:32000,inputTokens:1700,outputTokens:460};
   }});
   return reviewAndApply(x.env,{clock,review,playing:true,bookDay:day,quotes:async()=>assert.fail('direct pregame read'),notify:async()=>{}});
 };
 return {...x,p,e,send,step,calls:()=>calls};
}

test('in-play buy and score-triggered sale each need a later book, close exactly once and cannot settle again',async t=>{
 const x=await inGame(t);
 await x.send(now+1000);await x.step(now+1500);
 assert.equal(x.calls(),1);
 assert.equal(x.getBook().cash,100);
 await x.refresh(now+9000,[]);
 assert.equal(x.getBook().events.length,0,'a viewer cannot execute from the pre-decision quote');
 await x.send(now+18000,{clock:'8:00'});
 await x.step(now+18100);
 const bought=x.getBook();
 assert.equal(bought.cash,90);assert.equal(bought.positions[0].live.clock,'8:00');
 assert.equal(bought.events[0].live.away,43);
 const score={away:43,home:51,clock:'6:01'};
 await x.send(now+30000,score);await x.step(now+30200);
 assert.equal(x.calls(),1,'an early update only marks the holding');
 await x.send(now+150000,score);
 await Promise.all([x.step(now+150200),x.step(now+150200)]);
 assert.equal(x.calls(),2);
 assert.equal(x.getBook().events.length,1);
 await x.send(now+160000,score);await x.step(now+160200);
 const s=x.getBook(),summary=await liveView(x.DB,day,s,now+160300);
 assert.deepEqual(s.events.map(e=>e.type),['BUY','SELL']);
 assert.equal(s.cash,99.41176471);
 assert.equal(summary.reviews[0].trigger,'in_play');
 assert.equal(summary.reviews[0].actions[0].live.home,51);
 const {auditLedger}=await import('../scripts/desk-autopilot/astra/ledger.mjs');
 assert.equal(auditLedger(s,day,x.e).sold,1);
 const result={marketId:x.p.marketId,fixtureId:x.p.fixtureId,result:'win',gradedAt:iso(now+300000),source:x.p.contractUrl};
 x.run("UPDATE desk_auto_jobs SET results=? WHERE kind='astra'",JSON.stringify([result]));
 await x.refresh(now+600000,[]);
 assert.deepEqual(x.getBook().events,s.events);
});
for(const [reason,score,quote] of [
 ['score changed',{away:46},{}],['period changed',{period:3},{}],['book suspended',null,{}],
 ['reprice above limit',{}, {ask:.54,askCost:.55}],['quote expired',{}, {at:iso(now-70000)}],
 ['stale game clock',{observedAt:iso(now-60000)},{}],['wrong team',{awayId:'99'},{}],
 ['wrong game',{eventId:'715'},{}],['clock jumped',{clock:'6:00'},{}]
])test('live proposal is consumed without a fill when '+reason,async t=>{
 const x=await inGame(t);
 await x.send(now+1000);await x.step(now+1200);
 await x.send(now+12000,score,quote);
 await x.step(now+13000);
 const s=x.getBook();
 assert.equal(s.events.length,0);assert.equal(s.cash,100);
 assert.equal(s.reviewIds.length,1);
 const publicView=await liveView(x.DB,day,s,now+13000);
 assert.match(publicView.reviews[0].actions[0].missed,/score|period|clock|price|quote/);
 await x.send(now+23000);await x.step(now+23200);
 assert.equal(x.getBook().cash,100);assert.equal(x.calls(),1);
});

test('after 8 PM only confirmed live games can still enter, and next-day reviews can only exit',async t=>{
 const x=await inGame(t,{at:nightly});
 await x.send(nightly+1000);await x.step(nightly+1200);
 assert.equal(x.calls(),1);
 await x.send(nightly+12000);await x.step(nightly+12300);
 assert.equal(x.getBook().cash,90);
 await x.send(nextDay,{period:4,clock:'8:00',home:90,away:83});
 await x.step(nextDay+200);
 assert.equal(x.calls(),2);
 await x.send(nextDay+12000,{period:4,clock:'7:58',home:90,away:83});
 await x.step(nextDay+12200);
 const s=x.getBook();
 assert.deepEqual(s.events.map(e=>e.type),['BUY','SELL']);
 assert.equal(s.day,day);assert.equal(s.cash,99.41176471);
});

test('watching the channel reads only committed receipts, withholding pending buys and expiring stale quotes',async t=>{
 const {tradingNow}=await import('../worker/trade-watch.mjs');
 const x=await inGame(t);
 await x.send(now+1000);await x.step(now+1500);
 const before=await tradingNow(x.DB,day,now+1600);
 assert.equal(before.rows.length,0);assert.equal(before.cash,100);
 await x.send(now+12000);await x.step(now+12300);
 const s=x.getBook(),read=()=>tradingNow(x.DB,day,now+13000);
 const [view]=await Promise.all([read(),read(),read()]);
 assert.deepEqual(s,x.getBook());assert.equal(x.calls(),1);
 assert.equal(view.rows.length,1);const [row]=view.rows;
 assert.equal(view.cash,90);assert.equal(view.watching,true);
 assert.equal(row.fill.amount,10);assert.equal(row.current.bid,.48);
 assert.equal(row.live.away,43);assert.equal(row.fill.live.home,38);
 assert.equal(row.marketId,x.p.marketId);
 assert.doesNotMatch(JSON.stringify(view),/tokenId|playerInfo|scanPool|provider|rules/);
 const stale=await tradingNow(x.DB,day,now+39000);
 assert.equal(stale.rows[0].current,undefined);assert.equal(stale.equity,null);
 assert.equal(stale.watching,false);assert.equal(stale.cash,90);
});

test('live passes explain the decision, suppress repeated spending on a quiet game, and react to a changed quote',async t=>{
 const x=await inGame(t,{codes:['skip','skip']});
 await x.send(now+1000);await x.step(now+1500);
 assert.equal(x.getBook().positions[0].latestAction,'skip');
 await x.send(now+150000);await x.step(now+150300);
 assert.equal(x.calls(),1);
 await x.send(now+170000,{},{ask:.54,askCost:.55});await x.step(now+170200);
 assert.equal(x.calls(),2);assert.equal(x.getBook().cash,100);
});
