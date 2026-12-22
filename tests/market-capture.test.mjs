import test from 'node:test';
import assert from 'node:assert/strict';
import {planCapture,captureBatch,CAPTURE_BATCH_MARKETS,CAPTURE_BATCH_TOKENS} from '../lib/market-capture.mjs';
import {normalizeExecutableBook} from '../lib/executable-book.mjs';
import {pack,unpack} from '../worker/scenario-full.mjs';
const now=Date.now(),start=new Date(now+86400000).toISOString();
const options={stake:100,hours:72,kind:'All markets',league:'nba'};
const source='https://www.espn.com/nba/game/_/gameId/1',evidence=[{league:'nba',name:'Away at Home',date:start,source,teams:[{name:'Away'},{name:'Home'}]}];
const market=(i,extra={})=>({id:String(i),slug:'m'+i,question:'Away at Home',sportsMarketType:'moneyline',active:true,closed:false,acceptingOrders:true,enableOrderBook:true,gameStartTime:start,endDate:start,version:'v2',positionIds:[String(i*2+1),String(i*2+2)],outcomes:['Away','Home'],feesEnabled:false,description:'Unit-test exact game winner contract',resolutionSource:'https://www.nba.com/',...extra});
const book=id=>({asset_id:id,timestamp:String(Date.now()),asks:[{price:'.5',size:'1000'}],bids:[{price:'.49',size:'1000'}],min_order_size:'5'});
function gamma(markets){return {id:'event',slug:'nba-away-home',title:'Away at Home',teams:[{name:'Away'},{name:'Home'}],markets}}

test('more than 1,200 markets are preserved, priced once, and accounted for in bounded HTTP batches',async()=>{
 const total=1251,requested=[];let largest=0,requests=0;
 const get=async(url,init)=>{if(url.includes('gamma-api'))return Response.json({data:[gamma(Array.from({length:total},(_,i)=>market(i)))],pagination:{hasMore:false,totalResults:1}});assert.equal(url,'https://clob.polymarket.com/books');requests++;assert.equal(init.redirect,'manual');const ids=JSON.parse(init.body).map(x=>x.token_id);largest=Math.max(largest,ids.length);requested.push(...ids);return Response.json(ids.map(book))};
 const plan=await planCapture(options,get,{evidence});assert.equal(plan.markets.length,total);assert.equal(plan.batches.length,Math.ceil(total/CAPTURE_BATCH_MARKETS));const counts=[];
 for(let i=0;i<plan.batches.length;i++){const p=await captureBatch(plan,i,get);assert.equal(p.accounting.length,plan.batches[i].marketIds.length);assert.ok(p.accounting.every(x=>x.state==='reviewable'));counts.push(...p.accounting.map(x=>x.marketId));}
 assert.equal(counts.length,total);assert.equal(new Set(counts).size,total);assert.equal(requested.length,total*2);assert.equal(new Set(requested).size,total*2);assert.equal(largest,CAPTURE_BATCH_TOKENS);assert.equal(requests,plan.batches.length);
});

test('large full manifests preserve every contract while omitting ranking-only fields and unrelated fixtures',async()=>{
 const total=8301,input=Array.from({length:total},(_,i)=>market(i,{volume24hr:(i+1)*Math.PI,liquidityNum:(i+1)*Math.E}));
 const unrelated={...evidence[0],name:'Other at Elsewhere',source:'https://www.espn.com/nba/game/_/gameId/2',teams:[{name:'Other'},{name:'Elsewhere'}]};
 const get=async()=>Response.json({data:[gamma(input)],pagination:{hasMore:false,totalResults:1}});
 const plan=await planCapture(options,get,{evidence:[...evidence,unrelated]});
 assert.equal(plan.markets.length,total);assert.equal(plan.evidence.length,1);assert.equal(plan.evidence[0].source,source);
 assert.deepEqual(plan.batches.flatMap(b=>b.marketIds),input.map(m=>m.id));
 for(let i=0;i<total;i++){const actual=plan.markets[i],original=input[i];assert.equal('volume' in actual,false);assert.equal('liquidity' in actual,false);assert.equal(actual.marketId,original.id);assert.deepEqual(actual.tokenIds,original.positionIds);assert.deepEqual(actual.outcomes,original.outcomes);assert.equal(actual.rules,original.description);assert.deepEqual(actual.fee,{rate:0,exponent:1});}
 const envelope=pack({...plan,pipeline:'full-universe-v1'});assert.ok(JSON.parse(envelope).payload.length<1800000);assert.equal(unpack(envelope).markets.length,total);
 // Compaction must not mutate the source records used by legacy ranking.
 assert.equal(input[100].volume24hr,101*Math.PI);assert.equal(input[100].liquidityNum,101*Math.E);
});

test('missing player data never silently removes the prop from discovery or book capture',async()=>{
 const rules='This market will resolve to "Yes" if Test Player records more than 20.5 points, and to "No" if Test Player records 20.5 points or fewer.\n\nIf the player does not participate, this market will resolve to "No".';
 const prop=market(1,{question:'Test Player: Points O/U 20.5',sportsMarketType:'points',line:20.5,outcomes:['Yes','No'],description:rules});let tokens=0;
 const get=async(url,init)=>{if(url.includes('gamma-api'))return Response.json({data:[gamma([market(0),prop])],pagination:{hasMore:false}});const ids=JSON.parse(init.body).map(x=>x.token_id);tokens+=ids.length;return Response.json(ids.map(book))};
 const plan=await planCapture(options,get,{evidence,players:[]});assert.equal(plan.markets.length,2);assert.equal(plan.coverage.propsMissingEvidence,1);
 const p=await captureBatch(plan,0,get);assert.equal(tokens,4);assert.equal(p.coverage.quotedMarkets,2);assert.equal(p.coverage.selectedMarkets,1);assert.equal(p.accounting[1].state,'excluded');assert.deepEqual(p.accounting[1].reasons,['missing_player_evidence']);assert.equal(p.quotes.length,2);
});

test('source failure, malformed state times and exact minimum-depth failures stay explicit in the ledger',async()=>{
 let count=0;const get=async(url,init)=>{if(url.includes('gamma-api'))return Response.json({data:[gamma(Array.from({length:51},(_,i)=>market(i)))],pagination:{hasMore:false}});count++;const ids=JSON.parse(init.body).map(x=>x.token_id);return Response.json(ids.map((id,i)=>({...book(id),...(i===0?{timestamp:'not-a-time'}:{}),...(i===1?{asks:[{price:'.5',size:'1'}],bids:[{price:'.49',size:'1'}]}:{})})))};
 const plan=await planCapture(options,get,{evidence}),p=await captureBatch(plan,0,get);assert.equal(count,1);assert.equal(p.accounting.length,51);assert.equal(p.accounting[0].state,'excluded');assert.deepEqual(p.accounting[0].reasons,['invalid_or_future_book_state_time','insufficient_executable_depth']);assert.equal(p.coverage.requestedOutcomes,102);assert.equal(p.quotes.length,100);
 const failed=await captureBatch(plan,0,async()=>new Response('',{status:503}));assert.equal(failed.accounting.length,51);assert.ok(failed.accounting.every(m=>m.state==='excluded'&&m.primaryReason==='book_request_failed'));assert.equal(failed.coverage.outcomeExclusions.book_request_failed,102);assert.equal(failed.coverage.bookRequestsComplete,false);assert.equal(failed.quotes.length,0);
});

test('discovery failure is partial and cannot claim complete universe capture',async()=>{
 const p=await planCapture(options,async()=>new Response('',{status:503}),{evidence});assert.equal(p.markets.length,0);assert.equal(p.coverage.discoveryComplete,false);assert.equal(p.coverage.universeComplete,false);
 await assert.rejects(()=>captureBatch(p,0),/Invalid/);
});

test('current reads of unchanged old, ask-only and wide books remain executable candidates',async()=>{
 const stateAt=now-3600000;
 const get=async(url,init)=>{if(url.includes('gamma-api'))return Response.json({data:[gamma([market(0)])],pagination:{hasMore:false}});return Response.json(JSON.parse(init.body).map(({token_id},i)=>({...book(token_id),timestamp:String(stateAt),bids:i?[{price:'.1',size:'1000'}]:[],asks:[{price:'.5',size:'1000'},{price:'.8',size:'1000'}]})))};
 const plan=await planCapture(options,get,{evidence}),before=Date.now(),packet=await captureBatch(plan,0,get);
 assert.equal(packet.quotes.length,2);assert.equal(packet.accounting[0].state,'reviewable');
 for(const quote of packet.quotes){assert.equal(quote.fundable,true);assert.equal(quote.book.bookStateAt,new Date(stateAt).toISOString());assert.ok(Date.parse(quote.book.observedAt)>=before);assert.equal(quote.book.at,quote.book.observedAt);assert.equal(quote.book.asks.length,2);assert.equal(quote.book.fillPolicy.executionPolicy,'visible_ask_depth');}
 assert.equal(packet.quotes[0].book.bid,null);assert.equal(packet.quotes[0].book.midpoint,null);assert.ok(packet.quotes[0].book.warnings.includes('no_exit_bid'));assert.ok(packet.quotes[1].book.warnings.includes('wide_spread'));
});

test('optional unknown state time is labeled; malformed, future, crossed and stale observations remain unsafe',()=>{
 const valid=book('token');valid.timestamp=String(now-86400000);
 const unchanged=normalizeExecutableBook(valid,now,now);assert.ok(unchanged.book);assert.equal(unchanged.book.updatedAt,new Date(now-86400000).toISOString());
 const missing={...valid};delete missing.timestamp;const unknown=normalizeExecutableBook(missing,now,now);assert.equal(unknown.book.updatedAt,null);assert.equal(unknown.book.bookStateTimeKnown,false);assert.ok(unknown.book.warnings.includes('unknown_book_state_time'));
 for(const timestamp of ['not-a-time','',String(now+1)])assert.equal(normalizeExecutableBook({...valid,timestamp},now,now).reason,'invalid_or_future_book_state_time');
 assert.equal(normalizeExecutableBook({...valid,bids:[{price:'.6',size:'5'}]},now,now).reason,'crossed_book');
 assert.equal(normalizeExecutableBook({...valid,asks:[{price:'.5',size:'bad'}]},now,now).reason,'malformed_book_levels');
 assert.equal(normalizeExecutableBook({...valid,asks:[]},now,now).reason,'no_executable_asks');
 assert.equal(normalizeExecutableBook(valid,now-120001,now).reason,'stale_or_invalid_book_observation');
 assert.equal(normalizeExecutableBook(valid,now+1,now).reason,'stale_or_invalid_book_observation');
});
test('book responses crossing the three-minute pregame boundary retain every ID and explicitly block funding without waiting',async t=>{
 const plannedAt=Date.parse('2026-12-05T20:00:00Z'),kickoff=plannedAt+300000,fixtureAt=new Date(kickoff).toISOString();let clock=plannedAt;
 t.mock.method(Date,'now',()=>clock);
 for(const elapsed of [119999,120000,300001]){
  clock=plannedAt;const requested=[];
  const get=async(url,init)=>{if(url.includes('gamma-api'))return Response.json({data:[gamma([market(0,{gameStartTime:fixtureAt,endDate:fixtureAt})])],pagination:{hasMore:false}});const ids=JSON.parse(init.body).map(x=>x.token_id);requested.push(...ids);clock=plannedAt+elapsed;return Response.json(ids.map(book));};
  const plan=await planCapture(options,get,{now:plannedAt,evidence:[{...evidence[0],date:fixtureAt}]});assert.equal(plan.markets.length,1);
  const packet=await captureBatch(plan,0,get);assert.equal(packet.accounting.length,1);assert.deepEqual(new Set(packet.accounting[0].outcomes.map(o=>o.tokenId)),new Set(plan.markets[0].tokenIds));assert.equal(requested.length,2);assert.equal(packet.coverage.bookRequestsComplete,true);
  if(elapsed===119999){assert.equal(packet.quotes.length,2);assert.ok(packet.quotes.every(q=>q.fundable));}
  else{assert.equal(packet.quotes.length,0);assert.equal(packet.coverage.selectedMarkets,0);assert.equal(packet.accounting[0].primaryReason,'outside_pregame_window_at_capture');assert.ok(packet.accounting[0].outcomes.every(o=>o.state==='excluded'&&o.reason==='outside_pregame_window_at_capture'));assert.equal(packet.coverage.outcomeExclusions.outside_pregame_window_at_capture,2);}
 }
});

test('one transient book response is retried with identical token scope and no stale quote',async()=>{
 const plan=await planCapture(options,async()=>Response.json({data:[gamma([market(0),market(1)])],pagination:{hasMore:false}}),{evidence});
 const requests=[];
 const result=await captureBatch(plan,0,async(url,init)=>{
  const ids=JSON.parse(init.body).map(x=>x.token_id);requests.push(ids);
  return requests.length===1?new Response('',{status:503}):Response.json(ids.map(book));
 });
 assert.deepEqual(requests[0],requests[1]);assert.equal(requests.length,2);
 assert.equal(result.coverage.bookRequestsComplete,true);assert.equal(result.quotes.length,4);
 assert.deepEqual(result.audit.map(a=>[a.attempt,a.status]),[[1,503],[2,200]]);
});

test('never re-read permanent book failures or ignore a longer provider retry window',async()=>{
 const plan=await planCapture(options,async()=>Response.json({data:[gamma([market(0)])],pagination:{hasMore:false}}),{evidence});
 for(const [status,headers] of [[403,{}],[429,{'Retry-After':'60'}]]){
  let calls=0;const result=await captureBatch(plan,0,async()=>{calls++;return new Response('',{status,headers});});
  assert.equal(calls,1);assert.equal(result.quotes.length,0);assert.equal(result.coverage.bookRequestsComplete,false);
  assert.equal(result.accounting[0].outcomes.length,2);
 }
});
