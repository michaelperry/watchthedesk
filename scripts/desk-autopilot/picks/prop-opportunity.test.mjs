import assert from 'node:assert/strict';
import {test} from 'node:test';
import {attachProps,settleProps} from './prop-opportunity.mjs';

const at=Date.parse('2026-12-17T15:00:00Z'),iso=t=>new Date(t).toISOString();
const fixture={id:'game1',fixtureId:'game1',league:'NBA',state:'scheduled',away:'West River Otters',home:'East Hill Hawks',
  startsAt:iso(at+6*3600000),espnEventId:'902',awayTeamId:'2',homeTeamId:'1',facts:['a','b']};
function contract(id='30') {
  return {id,active:true,closed:false,acceptingOrders:true,enableOrderBook:true,
    gameStartTime:fixture.startsAt,endDate:fixture.startsAt,feeSchedule:{rate:.035,exponent:1},feesEnabled:true,
    sportsMarketType:'points',line:20.5,question:'Test Player: Points O/U 20.5',
    positionIds:[id+'0',id+'1'],version:'v2',outcomes:['Under','Over'],
    description:'This market will resolve to "Over" if Test Player records more than 20.5 points, and to "Under" if Test Player records 20.5 points or fewer.\n\nIf the player does not participate, this market will resolve to "Under".'};
}
function feed() {
  const competitors=['home','away'].map(side=>({team:{displayName:fixture[side],id:fixture[side+'TeamId']},homeAway:side,
    records:[{type:'total',summary:'12-8'}]}));
  const game={id:'902',date:fixture.startsAt,status:{type:{state:'pre',name:'STATUS_SCHEDULED'}},competitions:[{competitors}]};
  const events=[{id:'title',slug:'game',teams:[{name:fixture.home},{name:fixture.away}],markets:[]},
    {id:'props',slug:'game-props',parentEventId:'title',markets:[contract()]}];
  const input={events,game,news:[],samples:[23,20,25,12,14,22],calls:[],book:b=>b};
  input.get=async(url,init={})=>{
    const u=new URL(url);
    input.calls.push({url,init});
    if(u.hostname==='gamma-api.polymarket.com') return Response.json({data:events,pagination:{hasMore:false}});
    if(u.pathname.endsWith('/scoreboard'))return Response.json({events:[game]});
    if(u.pathname.endsWith('/roster')){
      const id=u.pathname.split('/').at(-2);
      return Response.json({team:{id},season:{year:2027},athletes:id==='2'?[{id:'601',displayName:'Test Player'}]:[]});
    }
    if(u.pathname.endsWith('/summary'))return Response.json({injuries:input.news});
    if(u.pathname.endsWith('/gamelog')){
      const history=input.samples.map((value,i)=>({eventId:String(i+1),stats:[value,31]}));
      const dates=Object.fromEntries(history.map(x=>[x.eventId,{gameDate:iso(at-86400000*Number(x.eventId))}]));
      return Response.json({names:['points','minutes'],events:dates,
        seasonTypes:[{displayName:'Regular Season',categories:[{type:'event',events:history}]}]});
    }
    if(u.pathname==='/books'){
      const books=JSON.parse(init.body).map(({token_id})=>({
        asset_id:token_id,timestamp:String(at-3000),min_order_size:'5',
        asks:[{price:token_id.endsWith('0')?'.53':'.51',size:'200'}],bids:[{price:'.48',size:'200'}]}));
      return Response.json(input.book(books));
    }
    throw Error('unexpected endpoint');
  };
  return input;
}
async function snap(data=feed(),options={}) {
  return (await attachProps([fixture],{get:data.get,clock:()=>at,...options}))[0];
}
test('attach a verified prop with a price-free prompt and exactly paired fee-inclusive quotes',async()=>{
  const d=feed(), original=structuredClone(fixture);
  const {prop:{prompt,quote:q}}=await snap(d);
  assert.deepEqual(fixture,original);
  assert.equal(q.marketId,'pm:30');assert.equal(q.fixtureId,fixture.id);
  assert.equal(q.contractUrl,'https://gamma-api.polymarket.com/markets/30');
  assert.equal(q.availability,'not_listed');assert.deepEqual(q.samples,d.samples);
  assert.equal(q.dnpOutcome,'under');assert.equal(q.operator,'gt');
  assert.match(prompt,/Test Player.*over.*20.5/);assert.match(prompt,/DNP resolves under/);
  assert.ok(!/0\.51|0\.53|price|token|commission|https|decimal|pm:|\$/i.test(prompt));
  assert.deepEqual(q.options.map(o=>[o.side,o.tokenId]),[['over','301'],['under','300']]);
  const o=q.options[0];assert.equal(o.price,.51);assert.equal(o.decimalPrice,1/(.51+.035*.51*.49));
  assert.equal(o.bidNet,.48-.035*.48*.52);assert.equal(o.minStake,3);assert.equal(o.maxStake,10);
  assert.equal(q.observedAt,iso(at));assert.equal(q.expiresAt,iso(at+120000));
  assert.ok(d.calls.every(({url,init})=>init.credentials==='omit'&&init.redirect==='error'&&
    ((init.method??'GET')==='GET'||(init.method==='POST'&&url==='https://clob.polymarket.com/books'))));
});
test('prefer the requested market only when freshly eligible and return one per fixture',async()=>{
  const d=feed();d.events[1].markets.push(contract('31'));
  assert.equal((await snap(d)).prop.quote.marketId,'pm:30');
  assert.equal((await snap(d,{marketIds:['pm:31']})).prop.quote.marketId,'pm:31');
  d.events[1].markets[1].closed=true;
  assert.equal((await snap(d,{marketIds:['pm:31']})).prop.quote.marketId,'pm:30');
});
test('reject stale, incomplete, ambiguous or unpriceable research without affecting the game forecast',async()=>{
  for(const change of [
    (d,m)=>m.feeSchedule=undefined,(d,m)=>m.feeSchedule.exponent=2,
    (d,m)=>m.description=m.description.split('\n')[0],(d,m)=>m.line=19.5,
    (d,m)=>m.description=m.description.replace('does not participate','has two points'),
    (d,m)=>m.description+=' If the player does not play, the market will resolve to "Over".',
    (d,m)=>m.positionIds[0]=m.positionIds[1],(d,m)=>m.gameStartTime=iso(at-3600000),
    d=>d.game.id='903',d=>d.game.competitions[0].competitors[0].team.id='42',
    d=>d.news=[{injuries:[{athlete:{id:'601'},status:'Out'}]}], d=>d.samples=[1,2,3,4],
    d=>d.book=b=>b.slice(1), d=>d.book=b=>b.map(x=>({...x,timestamp:String(at-301000)})),
    d=>d.book=b=>b.map(x=>({...x,bids:[]})), d=>d.book=b=>b.map(x=>({...x,min_order_size:99})),
    d=>d.book=b=>b.map(x=>({...x,bids:[{price:'.64',size:10}]}))
  ]) {
    const d=feed();change(d,d.events[1].markets[0]);
    assert.deepEqual(await snap(d),fixture,change.toString());
  }
  const previous=await snap(), offline=async()=>{throw Error('offline')};
  assert.deepEqual(await attachProps([previous],{get:offline,clock:at}),[fixture]);
  const f={...fixture,league:'NHL'};
  assert.deepEqual(await attachProps([f],{get:offline,clock:at}),[f]);
});
const resolved=()=>({...contract(),closed:true,acceptingOrders:false,umaResolutionStatus:'resolved',outcomePrices:['0','1']});
const position=(q,i=0)=>({...q,side:q.options[i].side,tokenId:q.options[i].tokenId});
test('one authoritative read settles both sides and multiple agents holding the same contract',async()=>{
  const {prop:{quote:q}}=await snap(), p=position(q), other=position(q,1);
  const calls=[];
  const get=async(url,init)=>{calls.push([url,init.method]);return Response.json(resolved())};
  const result=await settleProps([p,other,p,other],{get,clock:at+7*3600000});
  assert.deepEqual(calls,[[p.contractUrl,'GET']]);
  assert.deepEqual(result.sort((a,b)=>a.tokenId.localeCompare(b.tokenId)),[
    {marketId:'pm:30',tokenId:'300',side:'under',outcome:'loss',source:p.contractUrl},
    {marketId:'pm:30',tokenId:'301',side:'over',outcome:'win',source:p.contractUrl}
  ]);
});
test('unresolved, conflicting, misidentified and nonbinary contracts are never treated as a loss or refund',async()=>{
  const q=(await snap()).prop.quote, p=position(q), clock=()=>at+7*3600000;
  for(const change of [
    m=>m.id='31',m=>m.umaResolutionStatus='proposed',m=>m.closed=false,m=>m.question='A: Points O/U 20.5',
    m=>m.positionIds.reverse(),m=>m.line=21.5,m=>m.outcomePrices=[.5,.5],m=>m.sportsMarketType='assists',
    m=>m.gameStartTime=iso(at)
  ]) {
    const m=resolved();change(m);
    assert.deepEqual(await settleProps([p],{get:async()=>Response.json(m),clock}),[],change.toString());
  }
  const get=async()=>Response.json(resolved());
  assert.deepEqual(await settleProps([p],{get,clock:at}),[]);
  assert.deepEqual(await settleProps([p,{...p,tokenId:'123'}],{get,clock}),[]);
  assert.deepEqual(await settleProps([p,{...position(q,1),fixtureId:'different'}],{get,clock}),[]);
  assert.deepEqual(await settleProps([{...p,contractUrl:'https://other.example/30'}],{get,clock}),[]);
  assert.deepEqual(await settleProps([p],{get:async()=>{throw Error('offline')},clock}),[]);
});
