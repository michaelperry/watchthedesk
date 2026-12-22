import test from 'node:test';
import assert from 'node:assert/strict';
import {getQuotes,bindPublicPosition} from './quotes.mjs';
const now=Date.parse('2026-12-16T21:00:00Z'),iso=t=>new Date(t).toISOString();
const gamma='https://gamma-api.polymarket.com/markets/';
function fixture(kind='h2h',id=11){
 const key=String(id),conditionId='0x'+key.padStart(64,'0'),tokens=[key+'200',key+'201'];
 const m={id:key,conditionId,question:'Wizards vs. Celtics',description:'Full game with overtime.',active:true,closed:false,
  enableOrderBook:true,acceptingOrders:true,gameStartTime:iso(now+300000),endDate:iso(now+1800000),
  feesEnabled:true,feeSchedule:{rate:.05,exponent:1},sportsMarketType:'moneyline',outcomes:JSON.stringify(['Celtics','Wizards']),clobTokenIds:JSON.stringify(tokens)};
 const p={marketId:'pm:'+key,kind,home:'Boston Celtics',away:'Washington Wizards',side:'away',line:null,
  startsAt:m.gameStartTime,contractUrl:gamma+key,tokenId:tokens[1],price:.57,feePerShare:.012255};
 if(kind==='spreads'){
  Object.assign(m,{question:'Spread: Celtics (-3.5)',sportsMarketType:'spreads',line:3.5,outcomes:['Celtics -3.5','Wizards +3.5']});
  p.line=3.5;
 }
 if(kind==='player_prop'){
  Object.assign(m,{question:'Example Player: Points O/U 19.5',sportsMarketType:'points',line:19.5,outcomes:['Yes','No'],version:'v2',positionIds:tokens});
  Object.assign(p,{metric:'points',operator:'gt',player:'Example Player',side:'no',line:19.5});
 }
 Object.assign(p,{question:m.question,rules:m.description});
 const b={asset_id:p.tokenId,market:conditionId,timestamp:String(now-5000),min_order_size:'5',
   bids:[{price:'.41',size:'100'},{price:'.48',size:'3'},{price:'.48',size:'9'}],
   asks:[{price:'.52',size:'22'},{price:'.50',size:'13'},{price:'.50',size:'2'}]};
 return {p,m,b};
}
async function run(rows,{time=now,books=x=>x,headers={},failMarket=null,failBooks=false}={}){
 const calls=[];
 const get=async (url,init)=>{
  calls.push([url,init.method]);assert.equal(init.credentials,undefined);assert.equal(init.redirect,'manual');
  assert.equal(init.headers.authorization,undefined);assert.equal(init.cache,undefined);
  if(url.startsWith(gamma)){
   const id=url.slice(gamma.length);if(failMarket===id)throw Error('offline');
   const row=rows.find(x=>x.p.marketId==='pm:'+id);
   return Response.json(row.m,{headers});
  }
  if(url!=='https://clob.polymarket.com/books'||init.method!=='POST')throw Error('unexpected endpoint');
  if(failBooks)throw Error('book offline');
  const tokens=JSON.parse(init.body).map(x=>x.token_id);
  assert.equal(tokens.length,new Set(tokens).size);
  const b=tokens.map(token=>rows.find(x=>x.p.tokenId===token).b).reverse();
  return Response.json(books(b),{headers});
 };
 const quotes=await getQuotes(rows.map(x=>x.p),{now:time,get});
 return {quotes,calls};
}
test('fresh fees, opposite sides, unsorted best depth, exact timestamps, deduplicated reads and output order',async()=>{
 const rows=[fixture('h2h',10),fixture('spreads',11),fixture('player_prop',12)];
 rows[0].m.gameStartTime='2026-12-16 21:05:00+00';
 rows[1].m.feeSchedule.rate=.03;rows[2].m.feesEnabled=false;
 const original=structuredClone(rows);
 const {quotes,calls}=await run([...rows,rows[0]]);
 assert.deepEqual(rows,original);
 assert.equal(calls.length,4);assert.equal(calls.at(-1)[0],'https://clob.polymarket.com/books');
 assert.deepEqual(quotes[0],{bid:.48,ask:.5,bidNet:.48-.05*.48*.52,askCost:.5125,bidSize:12,askSize:15,minSize:5,at:iso(now-5000)});
 assert.equal(quotes[1].askCost,.5075);assert.equal(quotes[2].bidNet,.48);assert.equal(quotes[2].askCost,.50);
 assert.deepEqual(quotes[0],quotes[3]);
});
test('an omitted internal token never falls back to an inferred side, public smoke can restore exact identity separately',async()=>{
 for(const kind of ['player_prop','spreads','h2h']){
  const row=fixture(kind),redacted={...row.p};delete redacted.tokenId;delete redacted.contractUrl;delete redacted.rules;
  const bound=bindPublicPosition(redacted,row.m);
  assert.equal(bound.tokenId,row.p.tokenId);assert.equal(bound.contractUrl,row.p.contractUrl);
  assert.equal(bindPublicPosition({...redacted,question:'Changed'},row.m),null);
  const result=await run([{...row,p:redacted}]);assert.deepEqual(result.quotes,[null]);assert.equal(result.calls.length,0);
 }
});
test('reject event, team, token, question, condition, rule, side or threshold drift',async()=>{
 for(const edit of [x=>x.m.id='99',x=>x.p.tokenId='999',x=>x.m.gameStartTime=iso(now+301000),x=>x.m.description='New rules',
  x=>x.m.outcomes=['Elsewhere','Wizards'],x=>x.m.question='Another matchup',x=>x.b.asset_id='909',x=>x.b.market='0x'+'8'.repeat(64),
  x=>x.m.clobTokenIds=JSON.stringify([x.p.tokenId,x.p.tokenId]),x=>x.m.sportsMarketType='totals',x=>x.p.side='home']){
   const row=fixture();edit(row);assert.deepEqual((await run([row])).quotes,[null]);
 }
 for(const kind of ['spreads','player_prop']){
  const x=fixture(kind);x.p.line=-x.p.line;assert.deepEqual((await run([x])).quotes,[null]);
 }
});
test('reject inactive, suspended, started, settled, non-PM and stale or ambiguous market states',async()=>{
 for(const edit of [x=>x.m.active=false,x=>x.m.closed=true,x=>x.m.suspended=true,x=>x.m.acceptingOrders=false,x=>x.m.enableOrderBook=false,
   x=>x.m.events=[{live:true}],x=>x.m.endDate=iso(now),x=>x.p.startsAt=iso(now-1),x=>x.p.result='loss',x=>x.p.marketId='espn:1:h2h',
   x=>x.p.contractUrl='https://example.invalid/',x=>x.m.feeSchedule=null,x=>x.m.feeSchedule.rate=-.1,
   x=>x.m.feeSchedule.exponent=2,x=>x.b.timestamp=String(now-90001),x=>x.b.timestamp=String(now+1),x=>delete x.b.timestamp]){
   const x=fixture();edit(x);const out=await run([x]);assert.deepEqual(out.quotes,[null]);
 }
 assert.deepEqual((await run([fixture()],{headers:{Age:'121'}})).quotes,[null]);
 let count=0;
 assert.deepEqual((await run([fixture()],{time:()=>++count<5?now:now+300001})).quotes,[null]);
});
test('both sides must be executable at valid, non-crossed prices without adding worse levels',async()=>{
 for(const edit of [b=>b.bids=[],b=>b.asks=[],b=>b.min_order_size=14,b=>delete b.min_order_size,
  b=>b.asks[1].price=.44,b=>b.bids[1].price=.50,b=>b.bids[1].size='0',b=>b.asks[0].price='1',
  b=>b.bids=[{price:'.1',size:900}],b=>b.asks[1].size=.1,b=>b.asks[0].size='-20']){
  const x=fixture();edit(x.b);assert.deepEqual((await run([x])).quotes,[null]);
 }
});
test('partial failure isolates positions, duplicate book is rejected and a whole-book outage fails closed',async()=>{
 const rows=[fixture('h2h',11),fixture('spreads',12),fixture('player_prop',13)];
 assert.deepEqual((await run(rows,{failMarket:'11'})).quotes.map(Boolean),[false,true,true]);
 assert.deepEqual((await run(rows,{books:x=>[...x,x[0]]})).quotes.map(Boolean),[true,true,false]);
 assert.deepEqual((await run(rows,{failBooks:true})).quotes,[null,null,null]);
 assert.deepEqual((await run([])).calls,[]);
});
test('even an oversized portfolio stays under 20 reads and never hits order or wallet endpoints',async()=>{
 const rows=Array.from({length:54},(_,i)=>fixture('h2h',i+20));
 const {calls,quotes}=await run(rows);
 assert.equal(calls.length,20);assert.equal(quotes.length,54);assert.equal(quotes.filter(Boolean).length,19);
 assert.ok(calls.every(([url,method])=>method==='GET'&&/^https:\/\/gamma-api\.polymarket\.com\/markets\/\d+$/.test(url)||method==='POST'&&url==='https://clob.polymarket.com/books'));
});
test('relay checks current contracts as a batch, verifies each side and rejects stale or duplicate records',async()=>{
 const a=fixture('player_prop',11),b=fixture('spreads',12),c=fixture('h2h',13);
 async function check(rows,age='0'){
  const get=async(url,init)=>{
   const u=new URL(url);
   if(u.origin==='https://gamma-api.polymarket.com'){
    assert.equal(u.pathname,'/markets');assert.equal(init.method,'GET');
    assert.deepEqual(u.searchParams.getAll('id'),['11','12','13']);
    assert.equal(u.searchParams.get('end_date_min'),iso(now));
    assert.equal(u.searchParams.get('active'),'true');assert.equal(u.searchParams.get('closed'),'false');
    return Response.json(rows,{headers:{age}});
   }
   assert.equal(url,'https://clob.polymarket.com/books');
   return Response.json([c.b,a.b,b.b]);
  };
  return (await getQuotes([a.p,null,b.p,c.p],{now,get,activeBatch:true})).map(Boolean);
 }
 assert.deepEqual(await check([c.m,b.m,a.m]),[true,false,true,true]);
 assert.deepEqual(await check([a.m,a.m,c.m]),[false,false,false,true]);
 assert.deepEqual(await check([c.m,b.m,a.m],'121'),[false,false,false,false]);
 assert.deepEqual(await check([{...a.m,closed:true},b.m,{...c.m,question:'Wrong event'}]),[false,false,true,false]);
});

function running(kind='h2h'){
 const {p,m,b}=fixture(kind),start=iso(now-600000);
 Object.assign(m,{gameStartTime:start,endDate:start,events:[{live:true}]});
 Object.assign(p,{startsAt:start,inPlay:true,league:'nba',fixtureId:'basketball-1',
  game:{league:'nba',fixtureId:'basketball-1',date:start,espnEventId:'44',
   teams:['away','home'].map((side,i)=>({id:String(i+1),name:p[side],side}))},
  playerInfo:{playerId:'17',team:p.away}});
 const competition={id:'44',date:start,status:{period:2,displayClock:'3:15',
    type:{name:'STATUS_IN_PROGRESS',state:'in',completed:false}},
    competitors:['away','home'].map((side,i)=>({homeAway:side,team:{id:String(i+1),displayName:p[side]},score:String(40+i)}))};
 const athlete={athlete:{id:'17',displayName:'Example Player'},stats:['14','7']};
 const data={header:{id:'44',competitions:[competition]},boxscore:{players:[
   {team:{id:'1'},statistics:[{keys:['points','assists'],athletes:[athlete]}]}]}};
 const run=async(age=0)=>{
   const get=async(url,options)=>{
     assert.ok(!options.headers.authorization);
     const body=url.endsWith('/books')?[b]:url.includes('summary?event=44')?data:[m];
     return Response.json(body,{headers:{Date:new Date(now-age).toUTCString()}});
   };
   return (await getQuotes([p],{now,get,activeBatch:true}))[0];
 };
 return {p,m,b,competition,data,athlete,run};
}
test('only a fresh verified live score can accompany a matching post-start order book',async()=>{
 const f=running();
 assert.equal((await f.run()).live.away,40);
 assert.equal((await f.run()).live.clock,'3:15');
 assert.equal(await f.run(30000),null);
 for(const change of [
   f=>{delete f.p.inPlay;},f=>{f.m.acceptingOrders=false;},f=>{f.m.suspended=true;},
   f=>{f.m.events[0].ended=true;},f=>{f.b.timestamp=String(now-27000);},
   f=>{f.m.conditionId=null;},f=>{f.b.market='wrong-condition';},
   f=>{f.competition.status.type.completed=true;},f=>{f.competition.status.type.name='STATUS_DELAYED';},
   f=>{f.competition.status.type.state='post';},f=>{f.competition.status.displayClock='0:00';},
   f=>{f.competition.competitors[0].team.id='2';},f=>{f.competition.competitors[0].score=null;},
   f=>{f.data.header.id='445';},f=>{f.competition.date=iso(now-540000);}
 ]){
  const x=running();change(x);
  assert.equal(await x.run(),null,String(change));
 }
});
test('in-play player props need a positive player identity and a verified stat still below the trigger',async()=>{
 const f=running('player_prop');
 const live=(await f.run()).live;
 assert.deepEqual([live.playerId,live.metric,live.actual],['17','points',14]);
 for(const change of [
   f=>{f.athlete.athlete.id='18';},f=>{f.athlete.stats=['20','12'];},
   f=>{f.athlete.stats=['--','12'];},f=>{f.athlete.didNotPlay=true;},
   f=>{f.data.boxscore.players[0].team.id='2';},f=>{delete f.data.boxscore;}
 ]){
   const x=running('player_prop');change(x);
   assert.equal(await x.run(),null,String(change));
 }
});
test('successive live polls advance the market window before cached metadata expires',async()=>{
 const {p,m,b,data}=running(),cache=new Map();
 for(const offset of [0,10000,20000,30000,40000,50000]){
   const t=now+offset;
   const get=async url=>{
     if(url.includes('summary?event=44'))return Response.json(data,{headers:{date:new Date(t).toUTCString()}});
     if(url.endsWith('/books'))return Response.json([{...b,timestamp:String(t-500)}]);
     if(!cache.has(url))cache.set(url,t);
     const seen=cache.get(url);
     return Response.json([m],{headers:{date:new Date(seen).toUTCString(),age:String((t-seen)/1000)}});
   };
   const [q]=await getQuotes([p],{now:t,get,activeBatch:true});
   assert.equal(q?.live?.clock,'3:15');
 }
 assert.equal(cache.size,6);
});
