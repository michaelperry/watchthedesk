import test from 'node:test';import assert from 'node:assert/strict';
import {discoverSportsMarkets,propDescriptor} from '../lib/market-discovery.mjs';
import {playerEvidenceFor} from '../lib/prop-evidence.mjs';
import {snapshot,validateBallot,promptPacket,sizingFor,fill} from '../lib/desk-scenario.mjs';
const now=Date.now(),start=new Date(now+86400000).toISOString(),source='https://www.espn.com/nba/game/_/gameId/123',log='https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/1/gamelog?season=2027';
const rules='This market will resolve to "Yes" if Test Player records more than 20.5 points, and to "No" if Test Player records 20.5 points or fewer.\n\nIf the player does not participate, this market will resolve to "No".';
const prop={id:'1',question:'Test Player: Points O/U 20.5',sportsMarketType:'points',line:20.5,description:rules,outcomes:['Yes','No'],positionIds:['111','222'],version:'v2',active:true,closed:false,acceptingOrders:true,enableOrderBook:true,gameStartTime:start,endDate:start,feesEnabled:false};
const event={id:'a',title:'Away at Home',slug:'nba-away-home',teams:[{name:'Away'},{name:'Home'}],markets:[prop]};
const profile={league:'nba',playerId:'1',playerName:'Test Player',teamName:'Away',teamId:'2',observedAt:new Date(now).toISOString(),sources:[source,log],availability:'not_listed',games:[19,22,25,17,30,24].map((n,i)=>({date:new Date(now-(i+1)*86400000).toISOString(),stats:{points:n,minutes:30}}))};
const market={kind:'Player props',league:'nba',teamNames:['Away','Home'],startsAt:start,prop:propDescriptor(prop)};
const evidence=[{league:'nba',source,date:start,teams:[{name:'Away'},{name:'Home'}]}];
function get(url,init){if(url.includes('gamma-api'))return Promise.resolve(Response.json({data:[event],pagination:{hasMore:false,totalResults:1}}));if(url.endsWith('/books'))return Promise.resolve(Response.json(JSON.parse(init.body).map(r=>({asset_id:r.token_id,timestamp:String(Date.now()),asks:[{price:'.4',size:'1000'}],bids:[{price:'.39',size:'1000'}],min_order_size:'5'}))));throw Error(url)}
test('prop rules preserve actual threshold, inactive outcome and separate source-trigger timing',()=>{
 assert.equal(market.prop.line,20.5);assert.equal(market.prop.dnpOutcome,'No');
 assert.equal(propDescriptor({...prop,description:rules.replaceAll('20.5','21.5')}).excludedReason,'rule_conflict');
 assert.equal(propDescriptor({...prop,description:rules+'\nThe resolution source will be the earlier of (1) Test Player records more than 19.5 points'}).excludedReason,'premature_resolution_trigger');
 assert.equal(propDescriptor({...prop,description:rules+'\nThe resolution source will be the earlier of (1) Test Player records more than 22.5 points'}).timingDifference,true);
 const td=propDescriptor({...prop,sportsMarketType:'anytime_touchdowns',question:'Test Player: Anytime Touchdown',description:'Test Player records 1 or more rushing or receiving touchdowns. Defensive and special teams touchdowns do not count. If the player does not participate, this market will resolve to "No".'});assert.equal(td.line,1);assert.equal(td.operator,'gte');assert.match(td.countedTouchdowns,/passing/);
});
test('missing, stale, ambiguous or wrong-team histories cannot support a prop; zeroes stay real',()=>{
 assert.equal(playerEvidenceFor(market,[profile],now).sample.yesHits,4);
 for(const p of [{...profile,teamName:'Other'},{...profile,observedAt:new Date(now-21*60000).toISOString()},{...profile,games:[]},{...profile,playerName:'Another Player'}])assert.equal(playerEvidenceFor(market,[p],now),null);
 assert.equal(playerEvidenceFor(market,[profile,{...profile,playerId:'99'}],now),null);
 const zero={...market,prop:{...market.prop,line:.5}};assert.equal(playerEvidenceFor(zero,[{...profile,games:profile.games.map(g=>({...g,stats:{points:0}}))}],now).sample.observedYesRate,0);
});
test('one to four observed stat games remain reviewable with explicit small-sample uncertainty; unknown stats never turn into observations',()=>{
 for(const count of [1,2,3,4]){const found=playerEvidenceFor(market,[{...profile,games:profile.games.slice(0,count)}],now);assert.equal(found.sample.games,count);assert.equal(found.sample.smallSample,true);assert.match(found.sample.sampleWarning,/unstable descriptive sample/);assert.match(found.sample.note,/not a calibrated forecast/);}
 assert.equal(playerEvidenceFor(market,[profile],now).sample.smallSample,false);
 for(const points of [null,undefined,'0',NaN])assert.equal(playerEvidenceFor(market,[{...profile,games:profile.games.map(g=>({...g,stats:{points}}))}],now),null);
 const observedZero=playerEvidenceFor(market,[{...profile,games:[{...profile.games[0],stats:{points:0}}]}],now);assert.equal(observedZero.sample.games,1);assert.equal(observedZero.sample.mean,0);assert.equal(observedZero.sample.smallSample,true);
});
test('paginated discovery includes separate NFL prop children and reports partial failures',async()=>{
 let pages=0;const d=await discoverSportsMarkets({league:'nfl',kind:'Player props',hours:72},async url=>{const page=+new URL(url).searchParams.get('offset');pages++;return Response.json({data:page===0?[{...event,id:'parent',markets:[]}]:[{...event,id:'child',teams:[],parentEventId:'parent'}],pagination:{hasMore:page===0,totalResults:2}})},now);assert.equal(pages,2);assert.equal(d.markets.length,1);assert.equal(d.coverage.discoveryComplete,true);assert.deepEqual(d.markets[0].teamNames,['Away','Home']);
 const fail=await discoverSportsMarkets({league:'nba',hours:72},async()=>Response.json({broken:true}),now);assert.equal(fail.coverage.discoveryComplete,false);assert.equal(fail.coverage.exclusions.invalid_discovery_response,1);
});
test('actual player evidence reaches the model and is required on funded and unfunded recommendations',async()=>{
 const options={stake:100,hours:72,kind:'Player props',league:'nba'},p=await snapshot(options,get,{pilot:true,evidence,players:[profile]});assert.equal(p.quotes.length,2);assert.equal(p.coverage.byType['Player props'].selected,1);assert.equal(promptPacket(p).players[0].games.length,6);
 const play={tokenId:'111',stake:50,probability:.6,reason:'Unit test estimate',risk:'Participation uncertain',sources:[source,log]},ballot={decision:'allocate',reason:'Test',risk:'Test',plays:[play]};assert.ok(validateBallot(ballot,p).expectedProfit>0);
 assert.throws(()=>validateBallot({...ballot,plays:[{...play,sources:[source]}]},p),/game-log evidence/);
 assert.equal((await snapshot(options,get,{pilot:true,evidence,players:[]})).coverage.propsMissingEvidence,1);
 const pass={decision:'pass',reason:'Uncertainty overwhelms estimated edge',risk:'Could miss a winner',plays:[],bestPick:{...play,probability:null}};assert.equal(validateBallot(pass,p).cash,100);assert.throws(()=>validateBallot({...pass,bestPick:{...play,probability:null,sources:[source]}},p),/matched player evidence/);
});

test('all visible ask depth supports exact weighted fills, fees and slippage while insufficient total shares remain unavailable',()=>{
 const quote={book:{asks:[{price:'.4',size:'20'},{price:'.42',size:'10'},{price:'.5',size:'1000'}],minSize:5},fee:{rate:.05,exponent:1}},s=sizingFor(quote,100),full=fill(quote.book.asks,100,quote.fee,5),small=fill(quote.book.asks,5,quote.fee,5);
 assert.equal(s.maxExecutableStake,100);assert.equal(s.maxStakeWithinSlippage,100);assert.equal(s.minStake,2.06);assert.ok(s.examples.some(x=>x.stake===100));assert.ok(Math.abs(full.shares-(30+(100-8.24-4.3218)/.5125))<1e-9);assert.ok(Math.abs(full.cost+full.fees-100)<1e-9);assert.ok(Math.abs(full.breakEven-100/full.shares)<1e-12);assert.ok(full.slippage>.03);assert.ok(full.breakEven>small.breakEven);assert.equal(full.executionPolicy,'visible_ask_depth');assert.equal(sizingFor({...quote,book:{asks:[{price:'.4',size:'1'}],minSize:5}},100).maxExecutableStake,0);
});
