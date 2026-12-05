import test from 'node:test';
import assert from 'node:assert/strict';
import {planCapture,captureBatch,CAPTURE_BATCH_MARKETS} from '../lib/market-capture.mjs';
const now=Date.now(),start=new Date(now+86400000).toISOString();
const options={stake:100,hours:72,kind:'All markets',league:'nba'};
const source='https://www.espn.com/nba/game/_/gameId/1',evidence=[{league:'nba',name:'Away at Home',date:start,source,teams:[{name:'Away'},{name:'Home'}]}];
const market=(i,extra={})=>({id:String(i),slug:'m'+i,question:'Away at Home',sportsMarketType:'moneyline',active:true,closed:false,acceptingOrders:true,enableOrderBook:true,gameStartTime:start,endDate:start,version:'v2',positionIds:[String(i*2+1),String(i*2+2)],outcomes:['Away','Home'],feesEnabled:false,description:'Unit-test exact game winner contract',resolutionSource:'https://www.nba.com/',...extra});
const book=id=>({asset_id:id,timestamp:String(Date.now()),asks:[{price:'.5',size:'1000'}],bids:[{price:'.49',size:'1000'}],min_order_size:'5'});
function gamma(markets){return {id:'event',slug:'nba-away-home',title:'Away at Home',teams:[{name:'Away'},{name:'Home'}],markets}}

test('more than 1,200 markets are preserved, priced once, and accounted for in bounded HTTP batches',async()=>{
 const total=1251,requested=[];let largest=0;
 const get=async(url,init)=>{if(url.includes('gamma-api'))return Response.json({data:[gamma(Array.from({length:total},(_,i)=>market(i)))],pagination:{hasMore:false,totalResults:1}});assert.equal(url,'https://clob.polymarket.com/books');assert.equal(init.redirect,'manual');const ids=JSON.parse(init.body).map(x=>x.token_id);largest=Math.max(largest,ids.length);requested.push(...ids);return Response.json(ids.map(book))};
 const plan=await planCapture(options,get,{evidence});assert.equal(plan.markets.length,total);assert.equal(plan.batches.length,Math.ceil(total/CAPTURE_BATCH_MARKETS));let calls=0;const counts=[];
 for(let i=0;i<plan.batches.length;i++){const before=requested.length;const p=await captureBatch(plan,i,get);calls+=(requested.length-before)/100;assert.equal(p.accounting.length,plan.batches[i].marketIds.length);assert.ok(p.accounting.every(x=>x.state==='reviewable'));counts.push(...p.accounting.map(x=>x.marketId));}
 assert.equal(counts.length,total);assert.equal(new Set(counts).size,total);assert.equal(requested.length,total*2);assert.equal(new Set(requested).size,total*2);assert.ok(largest<=100);
});

test('missing player data never silently removes the prop from discovery or book capture',async()=>{
 const rules='This market will resolve to "Yes" if Test Player records more than 20.5 points, and to "No" if Test Player records 20.5 points or fewer.\n\nIf the player does not participate, this market will resolve to "No".';
 const prop=market(1,{question:'Test Player: Points O/U 20.5',sportsMarketType:'points',line:20.5,outcomes:['Yes','No'],description:rules});let tokens=0;
 const get=async(url,init)=>{if(url.includes('gamma-api'))return Response.json({data:[gamma([market(0),prop])],pagination:{hasMore:false}});const ids=JSON.parse(init.body).map(x=>x.token_id);tokens+=ids.length;return Response.json(ids.map(book))};
 const plan=await planCapture(options,get,{evidence,players:[]});assert.equal(plan.markets.length,2);assert.equal(plan.coverage.propsMissingEvidence,1);
 const p=await captureBatch(plan,0,get);assert.equal(tokens,4);assert.equal(p.coverage.quotedMarkets,2);assert.equal(p.coverage.selectedMarkets,1);assert.equal(p.accounting[1].state,'excluded');assert.deepEqual(p.accounting[1].reasons,['missing_player_evidence']);assert.equal(p.quotes.length,2);
});

test('source failure, stale books and exact minimum-depth failures stay explicit in the ledger',async()=>{
 let count=0;const get=async(url,init)=>{if(url.includes('gamma-api'))return Response.json({data:[gamma(Array.from({length:51},(_,i)=>market(i)))],pagination:{hasMore:false}});count++;const ids=JSON.parse(init.body).map(x=>x.token_id);if(count===2)return new Response('',{status:503});return Response.json(ids.map((id,i)=>({...book(id),...(i===0?{timestamp:String(now-180000)}:{}),...(i===1?{asks:[{price:'.5',size:'1'}],bids:[{price:'.49',size:'1'}]}:{})})))};
 const plan=await planCapture(options,get,{evidence}),p=await captureBatch(plan,0,get);assert.equal(count,2);assert.equal(p.accounting.length,51);assert.equal(p.accounting[0].state,'excluded');assert.deepEqual(p.accounting[0].reasons,['stale_or_invalid_book_time','insufficient_executable_depth']);assert.equal(p.accounting[50].reasons[0],'book_request_failed');assert.equal(p.coverage.outcomeExclusions.book_request_failed,2);assert.equal(p.coverage.requestedOutcomes,102);assert.equal(p.quotes.length,98);
});

test('discovery failure is partial and cannot claim complete universe capture',async()=>{
 const p=await planCapture(options,async()=>new Response('',{status:503}),{evidence});assert.equal(p.markets.length,0);assert.equal(p.coverage.discoveryComplete,false);assert.equal(p.coverage.universeComplete,false);
 await assert.rejects(()=>captureBatch(p,0),/Invalid/);
});
