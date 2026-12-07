import test from 'node:test';
import assert from 'node:assert/strict';
import {DAILY_SPORTS_OPTIONS,discoverDailySportsMarkets} from '../lib/daily-sports-discovery.mjs';
import {planCapture,captureBatch} from '../lib/market-capture.mjs';
import {validOptions,validateBallot} from '../lib/desk-scenario.mjs';
import {buildGlobalBoard,decodeGlobalMarket,partitionGlobalBoard} from '../lib/global-board-codec.mjs';
import {pack,unpack,assessmentSummary} from '../worker/scenario-full.mjs';

const NOW=Date.now(),START=new Date(NOW+86400000).toISOString(),FUTURE='2032-12-31T23:59:59Z';
const SPORTS_TAG='987',NBA_TAG='11',SOCCER_TAG='12',NBA_SERIES='900',SOCCER_SERIES='901';
const SOURCE='https://www.espn.com/nba/game/_/gameId/1';
const catalog=[{sport:'nba',primaryTagId:NBA_TAG,series:NBA_SERIES},{sport:'soccer',primaryTagId:SOCCER_TAG,series:SOCCER_SERIES}];
const evidence=[{league:'nba',source:SOURCE,date:START,teams:[{name:'Away'},{name:'Home'}]}];
const market=(id,extra={})=>({id:String(id),slug:'m'+id,question:'Away at Home',active:true,closed:false,acceptingOrders:true,enableOrderBook:true,sportsMarketType:'moneyline',description:'The exact winner, including overtime, settles the contract. Cancellation resolves 50-50.',gameStartTime:START,endDate:START,outcomes:['Away','Home'],version:'v2',positionIds:[String(id*10+1),String(id*10+2)],feesEnabled:false,...extra});
const event=(id,markets,extra={})=>({id:String(id),slug:'nba-away-home-'+id,title:'Away at Home',tags:[{id:SPORTS_TAG,slug:'sports'},{id:NBA_TAG,slug:'nba'}],series:[{id:NBA_SERIES}],teams:[{name:'Away'},{name:'Home'}],markets,...extra});
const book=id=>({asset_id:id,timestamp:String(Date.now()),asks:[{price:'.4',size:'10000'}],bids:[{price:'.39',size:'10000'}],min_order_size:'5'});
function api(pages,{badMetadata=false}={}){
 const calls=[],bookIds=[];return {calls,bookIds,get:async(url,init={})=>{calls.push({url,init});const u=new URL(url);
  if(u.pathname==='/tags/slug/sports')return Response.json({id:SPORTS_TAG,slug:'sports'});
  if(u.pathname==='/sports')return Response.json(badMetadata?[]:catalog);
  if(u.pathname==='/sports/market-types')return Response.json({marketTypes:['moneyline','points','totals']});
  if(u.pathname==='/events/keyset'){assert.equal(u.searchParams.get('tag_id'),SPORTS_TAG);assert.equal(u.searchParams.get('related_tags'),'true');for(const forbidden of ['offset','start_time_min','start_time_max','end_date_min','end_date_max','series_id'])assert.equal(u.searchParams.has(forbidden),false,forbidden);const cursor=u.searchParams.get('after_cursor'),index=cursor?Number(cursor.slice(1)):0,page=pages[index];if(page instanceof Response)return page;return Response.json(page??{events:[]});}
  assert.equal(url,'https://clob.polymarket.com/books');const ids=JSON.parse(init.body).map(x=>x.token_id);bookIds.push(...ids);return Response.json(ids.map(book));
 }};
}
function pass(q,probability=null){return {decision:'pass',reason:'Independent evidence is unavailable for this contract.',risk:'No calibrated forecast.',plays:[],bestPick:{tokenId:q.tokenId,probability,reason:'Exact contract remains a watchlist option.',risk:'Independent data is missing.',sources:q.matchedSources}};}

test('only the exact named $250 all-open mode accepts a null horizon; existing custom options remain bounded',()=>{
 assert.equal(validOptions(DAILY_SPORTS_OPTIONS),true);for(const change of [{stake:100},{hours:72},{league:'nba'},{kind:'Teams'},{universe:'all-open-politics-v1'},{universe:undefined}])assert.equal(validOptions({...DAILY_SPORTS_OPTIONS,...change}),false);
 assert.equal(validOptions({stake:100,hours:72,league:'nba',kind:'All markets'}),true);assert.equal(validOptions({stake:250,hours:null,league:'all',kind:'All markets'}),false);
});

test('all-date keyset discovery includes live, far-future, other-league and multi-outcome sports contracts without title/rule coercion',async()=>{
 const rawRules='Exact text — source trigger 24.5, settlement 21.5.\nDNP: No. It may settle after 2032. '+('Full retained clause. '.repeat(300));
 const futures=event(2,[market(2,{question:'Will Away win the 2032 championship?',sportsMarketType:undefined,gameStartTime:undefined,endDate:FUTURE,outcomes:['Yes','No'],description:rawRules})]);
 const live=event(3,[market(3,{gameStartTime:new Date(NOW-60000).toISOString(),endDate:START})]);
 const other=event(4,[market(4,{outcomes:['First exact side','Second exact side','Third exact side'],positionIds:['4001','4002','4003'],description:rawRules})],{tags:[{id:SOCCER_TAG,slug:'soccer'}],series:[{id:SOCCER_SERIES}]});
 const service=api([{events:[event(1,[market(1)]),futures],next_cursor:'c1'},{events:[live,other]}]),found=await discoverDailySportsMarkets(DAILY_SPORTS_OPTIONS,service.get,NOW);
 assert.equal(found.coverage.universe,'all-open-sports-v1');assert.equal(found.coverage.discoveryComplete,true);assert.equal(found.coverage.pages,2);assert.equal(found.markets.length,4);assert.equal(found.coverage.eligibleOutcomes,9);assert.equal(found.markets[0].kind,'Teams');assert.equal(found.markets[0].fundable,true);
 for(const m of found.markets.slice(1)){assert.equal(m.kind,'Other sports');assert.equal(m.fundable,false);assert.equal(m.evidenceScope,'contract_only');assert.ok(m.dataMissingReason);}
 assert.equal(found.markets[1].rules,rawRules);assert.equal(found.markets[1].endDate,new Date(FUTURE).toISOString());assert.equal(found.markets[1].startsAt,null);assert.deepEqual(found.markets[3].outcomes,other.markets[0].outcomes);assert.deepEqual(found.markets[3].tokenIds,['4001','4002','4003']);
 assert.equal(service.calls.filter(c=>c.url.includes('/events/keyset')).length,2);
});

test('the public Sports tag is never sufficient to include explicitly unrelated politics or celebrity markets',async()=>{
 const politics=event(1,[market(1,{sportsMarketType:undefined})],{series:[],tags:[{id:SPORTS_TAG,slug:'sports'},{id:'9991',slug:'geopolitics'}]});
 const wedding=event(2,[market(2,{sportsMarketType:undefined})],{series:[],tags:[{id:NBA_TAG,slug:'nba'},{id:'9992',slug:'pop-culture'}]});
 const videoGame=event(3,[market(3,{sportsMarketType:undefined})],{series:[],tags:[{id:'9993',slug:'games'}]});
 const service=api([{events:[politics,wedding,videoGame,event(4,[market(4)])]}]),found=await discoverDailySportsMarkets(DAILY_SPORTS_OPTIONS,service.get,NOW);assert.equal(found.markets.length,1);assert.equal(found.markets[0].marketId,'4');assert.equal(found.coverage.exclusions.non_sport_cross_category,2);assert.equal(found.coverage.exclusions.not_verified_sports_category,1);
});

test('fresh books and every exact outcome are captured while only supported independent pregame evidence can fund',async()=>{
 const service=api([{events:[event(1,[market(1)]),event(2,[market(2,{sportsMarketType:undefined,gameStartTime:undefined,endDate:FUTURE,outcomes:['Yes','No']})]),event(3,[market(3)],{tags:[{id:SOCCER_TAG,slug:'soccer'}],series:[{id:SOCCER_SERIES}]})]}]),plan=await planCapture(DAILY_SPORTS_OPTIONS,service.get,{now:NOW,evidence}),captured=await captureBatch(plan,0,service.get);
 assert.equal(plan.coverage.universe,'all-open-sports-v1');assert.equal(captured.coverage.universe,'all-open-sports-v1');assert.equal(captured.coverage.discoveryComplete,true);assert.equal(captured.accounting.length,3);assert.equal(captured.accounting.flatMap(m=>m.outcomes).length,6);assert.equal(new Set(service.bookIds).size,6);assert.equal(service.bookIds.length,6);assert.equal(captured.quotes.length,2);assert.equal(captured.coverage.fundableOutcomes,2);assert.equal(captured.coverage.contractOnlyOutcomes,4);assert.equal(captured.coverage.byType['Other sports'].eligible,2);
 for(const q of captured.quotes){assert.equal(q.marketId,'1');assert.equal(q.fundable,true);assert.equal(q.evidenceScope,'independent_fixture');assert.ok(q.matchedSources.includes(SOURCE));}
 for(const m of captured.accounting.filter(m=>m.marketId!=='1'))for(const o of m.outcomes){assert.equal(o.state,'excluded');assert.equal(o.reason,'missing_independent_forecast_evidence');assert.equal(o.fundable,false);assert.equal(o.probability,null);assert.equal(o.evidenceScope,'contract_only');assert.ok(o.dataMissingReason);assert.ok(o.bookObservedAt);assert.equal(o.ask,.4);}
 const board=buildGlobalBoard(captured);assert.equal(board.optionMap.size,2);assert.equal(decodeGlobalMarket(board,0).rules,plan.markets[0].rules);assert.equal(decodeGlobalMarket(board,0).execution[0].fundable,true);
 assert.equal(unpack(pack({...plan,pipeline:'full-universe-v1'})).coverage.universe,'all-open-sports-v1');
 const summaries=assessmentSummary(captured.accounting,[],[],3,6);assert.equal(summaries.byType['Other sports'].eligible,2);assert.equal(summaries.byType['Other sports'].eligibleOutcomes,4);
});

test('missing fixture/player data in daily mode stays visible as contract-only and never becomes an invented player forecast',async()=>{
 const rules='This market will resolve to "Yes" if Test Player records more than 20.5 points, and to "No" if Test Player records 20.5 points or fewer.\n\nIf the player does not participate, this market will resolve to "No".';
 const service=api([{events:[event(1,[market(1),market(2,{sportsMarketType:'points',question:'Test Player: Points O/U 20.5',outcomes:['Yes','No'],line:20.5,description:rules})])]}]),plan=await planCapture(DAILY_SPORTS_OPTIONS,service.get,{now:NOW,evidence:[],players:[]}),captured=await captureBatch(plan,0,service.get);assert.equal(captured.quotes.length,0);assert.equal(captured.accounting.flatMap(m=>m.outcomes).length,4);
 for(const m of captured.accounting)for(const o of m.outcomes){assert.equal(o.fundable,false);assert.equal(o.evidenceScope,'contract_only');assert.equal(o.probability,null);const q={tokenId:o.tokenId,kind:m.kind,fundable:false,matchedSources:[o.contractSource]},packet={...captured,quotes:[q],evidence:[{source:o.contractSource}]};assert.equal(validateBallot(pass(q),packet).bestPick.probability,null);assert.throws(()=>validateBallot(pass(q,.75),packet),/null probability/);assert.throws(()=>validateBallot({...pass(q),decision:'allocate',plays:[{...pass(q,.6).bestPick,stake:10}]},packet),/cannot fund/);}

});

test('an independently matched daily player prop remains fundable and still requires its exact game-log citation',async()=>{
 const log='https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/1/gamelog?season=2026',rules='This market will resolve to "Yes" if Test Player records more than 20.5 points, and to "No" if Test Player records 20.5 points or fewer.\n\nIf the player does not participate, this market will resolve to "No".';
 const service=api([{events:[event(1,[market(2,{sportsMarketType:'points',question:'Test Player: Points O/U 20.5',outcomes:['Yes','No'],line:20.5,description:rules})])]}]),players=[{league:'nba',playerId:'1',teamId:'10',teamName:'Away',playerName:'Test Player',sources:[log],observedAt:new Date(NOW).toISOString(),games:[{date:new Date(NOW-86400000).toISOString(),stats:{points:30}}]}],plan=await planCapture(DAILY_SPORTS_OPTIONS,service.get,{now:NOW,evidence,players}),packet=await captureBatch(plan,0,service.get),q=packet.quotes[0];
 assert.equal(q.fundable,true);assert.equal(q.kind,'Player props');assert.equal(q.propSample.games,1);assert.equal(q.propSample.smallSample,true);const raw={...pass(q,.6),decision:'allocate',plays:[{...pass(q,.6).bestPick,stake:10}]};assert.ok(validateBallot(raw,packet).expectedProfit>0);assert.throws(()=>validateBallot({...raw,plays:[{...raw.plays[0],sources:[SOURCE]}]},packet),/Player prop requires its matched player game-log/);
});

test('unknown fees and missing settlement rules are explicit unavailable dispositions with every known token conserved',async()=>{
 const service=api([{events:[event(1,[market(1,{feesEnabled:true,feeSchedule:undefined}),market(2,{description:''}),market(3)])]}]),plan=await planCapture(DAILY_SPORTS_OPTIONS,service.get,{now:NOW,evidence}),captured=await captureBatch(plan,0,service.get);assert.equal(plan.markets.length,3);assert.equal(plan.coverage.discoveryComplete,true);assert.equal(captured.accounting.length,3);assert.equal(captured.accounting.flatMap(m=>m.outcomes).length,6);assert.equal(captured.accounting[0].primaryReason,'unknown_fees');assert.equal(captured.accounting[1].primaryReason,'missing_rules');assert.equal(captured.quotes.length,2);assert.equal(service.bookIds.length,6);assert.equal(plan.markets[0].fee,null);
});

test('metadata failure, repeated cursors, later source failure and malformed mappings never claim a complete universe',async()=>{
 let service=api([],{badMetadata:true});let found=await discoverDailySportsMarkets(DAILY_SPORTS_OPTIONS,service.get,NOW);assert.equal(found.coverage.discoveryComplete,false);assert.equal(found.markets.length,0);assert.ok(!service.calls.some(c=>c.url.includes('/events/keyset')));
 for(const pages of [[{events:[event(1,[market(1)])],next_cursor:'c1'},{events:[event(1,[market(1)])],next_cursor:'c1'}],[{events:[event(1,[market(1)])],next_cursor:'c1'},new Response('',{status:503})],[{events:[event(1,[market(1,{positionIds:['11'],outcomes:['Yes','No']})])]}]]){service=api(pages);found=await discoverDailySportsMarkets(DAILY_SPORTS_OPTIONS,service.get,NOW);assert.equal(found.coverage.discoveryComplete,false);assert.equal(found.markets.length,1);}
 const malformed=found.markets[0];assert.equal(malformed.unavailableReason,'unsupported_token_mapping');assert.deepEqual(malformed.rawTokenIds,['11']);assert.deepEqual(malformed.rawOutcomes,['Yes','No']);assert.equal(found.coverage.unavailableMappings,1);
});

test('context-bound rejection never shortlists the expanded daily universe',async()=>{
 const input=Array.from({length:15},(_,n)=>market(n+1,{question:'Exact supported game '+n,description:'Exact future settlement '+n+' '+('unchanged full clause '+n+' ').repeat(60)})),service=api([{events:[event(1,input)]}]),plan=await planCapture(DAILY_SPORTS_OPTIONS,service.get,{now:NOW,evidence}),captured=await captureBatch(plan,0,service.get),board=buildGlobalBoard(captured),partition=partitionGlobalBoard(board,{maxBytes:100,maxShards:12});assert.equal(board.audit.providedMarkets,15);assert.equal(board.audit.providedOutcomes,30);assert.equal(partition.tooLarge,true);assert.equal(partition.complete,false);assert.deepEqual(partition.boards,[]);assert.equal(partition.providedOutcomes,30);
});
