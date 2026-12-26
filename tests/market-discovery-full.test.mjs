import test from 'node:test';import assert from 'node:assert/strict';
import {discoverSportsMarkets} from '../lib/market-discovery.mjs';
const page=(data,totalResults)=>discoverSportsMarkets({league:'nba',hours:72},async()=>
 Response.json({data,pagination:{hasMore:false,totalResults}}),now);
const now=Date.now(),start=new Date(now+86400000).toISOString();
const event=i=>({id:String(i),slug:'nba-test-'+i,title:'Away at Home',teams:[{name:'Away'},{name:'Home'}],markets:[{id:String(i),question:'Away at Home',slug:'m'+i,sportsMarketType:'moneyline',active:true,closed:false,acceptingOrders:true,enableOrderBook:true,gameStartTime:start,endDate:start,feesEnabled:false,description:'Exact unit test winner contract',version:'v2',positionIds:[String(i*2+1),String(i*2+2)],outcomes:['Away','Home']}]});
test('discovery continues after ten pages and reads the final eligible market',async()=>{let calls=0;const d=await discoverSportsMarkets({league:'nba',hours:72},async url=>{const offset=Number(new URL(url).searchParams.get('offset'));calls++;return Response.json({data:Array.from({length:offset<200?20:1},(_,i)=>event(offset+i)),pagination:{hasMore:offset<200,totalResults:201}})},now);assert.equal(calls,11);assert.equal(d.markets.length,201);assert.equal(d.markets.at(-1).marketId,'200');assert.equal(d.coverage.discoveryComplete,true);assert.equal(d.coverage.byLeague.nba.capped,false);});
test('a repeated non-advancing page ends as partial instead of looping or claiming completion',async()=>{let calls=0;const d=await discoverSportsMarkets({league:'nba',hours:72},async()=>{calls++;return Response.json({data:[event(1)],pagination:{hasMore:true,totalResults:2}})},now);assert.equal(calls,2);assert.equal(d.markets.length,1);assert.equal(d.coverage.discoveryComplete,false);assert.equal(d.coverage.exclusions.repeated_discovery_page,1)});
test('an empty page with hasMore is a source inconsistency, not completed discovery',async()=>{const d=await discoverSportsMarkets({league:'nba',hours:72},async()=>Response.json({data:[],pagination:{hasMore:true,totalResults:20}}),now);assert.equal(d.coverage.discoveryComplete,false);assert.equal(d.coverage.exclusions.empty_page_with_more,1)});

test('a final page must account for the distinct events advertised for its league',async()=>{
 for(const rows of [[],[event(1)],[event(1),event(1)]]){
  const {coverage}=await page(rows,2);
  assert.equal(coverage.discoveryComplete,false);
  assert.equal(coverage.byLeague.nba.failed,true);
  assert.equal(coverage.exclusions.incomplete_event_count,1);
 }
 const {coverage}=await discoverSportsMarkets({league:'all',hours:72},async url=>{
  const series=new URL(url).searchParams.get('series_id');
  const data=series==='12185'?[event(3)]:series==='10345'?[event(1),event(2)]:[event(4),event(5)];
  return Response.json({data,pagination:{hasMore:false,totalResults:'2'}});
 },now);
 assert.equal(coverage.byLeague.nba.complete,true);
 assert.equal(coverage.byLeague.nfl.complete,false);
 assert.equal(coverage.byLeague.nhl.complete,true);
 assert.equal(coverage.discoveryComplete,false);
});

test('a replayed league and an ambiguous pagination flag cannot establish complete coverage',async()=>{
 const repeated=await discoverSportsMarkets({league:'all'},async()=>
  Response.json({data:[event(1)],pagination:{hasMore:false,totalResults:1}}),now);
 assert.equal(repeated.coverage.discoveryComplete,false);
 assert.equal(repeated.coverage.byLeague.nfl.failed,true);
 const unclear=await discoverSportsMarkets({league:'nba'},async()=>
  Response.json({data:[event(1)],pagination:{hasMore:'true'}}),now);
 assert.equal(unclear.coverage.discoveryComplete,false);
});

test('malformed inventories fail closed while explicit empty lists and encoded markets remain valid',async()=>{
 for(const row of [null,{markets:[]},...[undefined,null,{},'bad','{}',[null],[{}]].map(markets=>({...event(1),markets}))]){
  assert.equal((await page([row],1)).coverage.discoveryComplete,false,JSON.stringify(row));
 }
 for(const invalid of [-1,2.1,'many',false]){
  assert.equal((await page([event(1)],invalid)).coverage.discoveryComplete,false);
 }
 assert.equal((await page([],0)).coverage.discoveryComplete,true);
 assert.equal((await page([{...event(1),markets:[]}])).coverage.discoveryComplete,true);
 const encoded=await page([{...event(1),markets:JSON.stringify(event(1).markets)}],1);
 assert.equal(encoded.coverage.discoveryComplete,true);
 assert.equal(encoded.markets.length,1);
});
