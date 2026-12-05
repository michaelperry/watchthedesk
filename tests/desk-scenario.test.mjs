import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {ANCHORS,fill,sizingFor,validOptions,snapshot,analyze,validateBallot} from '../lib/desk-scenario.mjs';
import {publicResult} from '../scripts/desk-scenario-run.mjs';
const opts={stake:100,hours:72,kind:'All markets',league:'nba'};
const start=new Date(Date.now()+86400000).toISOString(),end=new Date(Date.now()+90000000).toISOString();
const book=id=>({asset_id:id,timestamp:String(Date.now()),asks:[{price:'.52',size:'1000'},{price:'.51',size:'1000'}],bids:[{price:'.49',size:'1000'}],min_order_size:'5',hash:'test-only'});
const event={title:'Away at Home',slug:'nba-away-home-test',teams:[{name:'Away'},{name:'Home'}],markets:[{id:'m1',slug:'m1',question:'Away at Home',sportsMarketType:'moneyline',active:true,closed:false,acceptingOrders:true,enableOrderBook:true,gameStartTime:start,endDate:end,version:'v2',positionIds:['111','222'],outcomes:'["Away","Home"]',feeSchedule:{rate:.05,exponent:1},feesEnabled:true,description:'Synthetic unit test data only.',resolutionSource:'https://www.nba.com/game/test'}]};
function send(overrides={}){return async(url,init={})=>{
 if(url.includes('gamma-api'))return Response.json(overrides.events||[event]);
 if(url.endsWith('/books'))return Response.json([book('111'),book('222')].map(x=>overrides.book?overrides.book(x):x));
 if(url.includes('/book?')){const b=book(new URL(url).searchParams.get('token_id'));return Response.json(overrides.postBook?overrides.postBook(b):b)}
 if(url.includes('espn.com'))return Response.json({events:[{name:'Away at Home',date:start,status:{type:{name:'STATUS_SCHEDULED'}},links:[{href:'https://www.espn.com/nba/game/_/gameId/test'}],competitions:[{competitors:[{team:{displayName:'Away'},records:[{summary:'10-5',type:'total'}]},{team:{displayName:'Home'},records:[{summary:'8-7',type:'total'}]}]}]}]});
 if(overrides.provider)return overrides.provider(url,init);
 assert.fail('Unexpected request '+url);
}}
const ballot={decision:'allocate',reason:'Synthetic test estimate.',risk:'Test uncertainty.',plays:[{tokenId:'111',stake:100,probability:.60,reason:'Test reason.',risk:'Test risk.',sources:['https://www.nba.com/game/test']}]};
test('all-in fill consumes cheapest depth and includes fees within budget',()=>{
 const f=fill([{price:'.52',size:'1000'},{price:'.50',size:'1000'}],100,{rate:.05,exponent:1},5);
 assert.ok(f);assert.ok(Math.abs(f.spent-100)<1e-8);assert.ok(f.fees>0);assert.equal(f.price,.5);assert.ok(f.breakEven>.5);assert.ok(Math.abs(f.winProfit-(f.shares-100))<1e-8);
});
test('insufficient total depth and minimum-size scenarios never imply a full fill',()=>{
 assert.equal(fill([{price:'.5',size:'1'}],100,{rate:0,exponent:1}),null);
 assert.ok(fill([{price:'.5',size:'1'},{price:'.6',size:'1000'}],100,{rate:0,exponent:1}));
 assert.equal(fill([{price:'.5',size:'1000'}],1,{rate:0,exponent:1},5),null);
});
test('five shares can cross a price gap with exact weighted cost, fees and finite visible depth',()=>{
 const asks=[{price:'.60',size:'4'},{price:'.40',size:'2'}],fee={rate:.05,exponent:1};
 // Two shares cost $0.80, three more $1.80. Their combined taker fee is
 // $0.06, so five shares need $2.66 despite the 20-cent price-level gap.
 const result=fill(asks,2.66,fee,5);assert.ok(result);
 const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-10,`${actual} != ${expected}`);
 near(result.shares,5);near(result.cost,2.60);near(result.fees,.06);near(result.spent,2.66);near(result.price,.52);near(result.slippage,.12);near(result.breakEven,.532);
 assert.equal(result.executionPolicy,'visible_ask_depth');
 assert.equal(fill(asks,4,fee,5),null); // All six visible shares cost only $3.272.
 const sizing=sizingFor({book:{asks,minSize:5},fee},100);
 assert.equal(sizing.minStake,2.66);assert.equal(sizing.maxExecutableStake,3.27);assert.equal(sizing.maxStakeWithinSlippage,3.27);assert.equal(sizing.executionPolicy,'visible_ask_depth');
 assert.ok(sizing.examples.some(x=>x.stake===2.66));assert.ok(sizing.examples.every(x=>x.stake<=3.27));
});
test('options reject invalid bankrolls, cents, sport and horizon',()=>{
 assert.ok(validOptions(opts));for(const b of [{stake:NaN},{stake:0},{stake:10001},{stake:1.001},{hours:999},{league:'unknown'},{kind:'parlay'}])assert.equal(validOptions({...opts,...b}),false);
});
test('fresh snapshot uses exact asset IDs, fee schedules, current evidence and pregame state',async()=>{
 const p=await snapshot(opts,send());assert.equal(p.quotes.length,2);assert.equal(p.quotes[0].tokenId,'111');assert.equal(p.evidence.length,1);assert.equal(p.venue,'Polymarket international');assert.ok(p.quotes[0].preview.fees>0);
 for(const change of [{closed:true},{acceptingOrders:false},{gameStartTime:new Date(Date.now()-1).toISOString()},{feeSchedule:null}])assert.equal((await snapshot(opts,send({events:[{...event,markets:[{...event.markets[0],...change}]}]}))).quotes.length,0);
 const stateAt=Date.now()-180000,observedAfter=Date.now(),unchanged=await snapshot(opts,send({book:b=>({...b,timestamp:String(stateAt)})}));assert.equal(unchanged.quotes.length,2);assert.equal(unchanged.quotes[0].book.bookStateAt,new Date(stateAt).toISOString());assert.ok(Date.parse(unchanged.quotes[0].book.observedAt)>=observedAfter);
 assert.equal((await snapshot(opts,send({book:b=>({...b,timestamp:'invalid'})}))).quotes.length,0);
});
test('ballot rejects over-budget, fabricated contracts/sources, non-positive edge and duplicate opposite outcomes',async()=>{
 const p=await snapshot(opts,send());const v=validateBallot(ballot,p);assert.ok(v.roi>0);assert.equal(v.cash,0);assert.ok(v.plays[0].fill.fees>0);
 for(const change of [{stake:101},{tokenId:'forged'},{sources:['https://forged.test']},{probability:.5},{probability:60},{stake:1.001}])assert.throws(()=>validateBallot({...ballot,plays:[{...ballot.plays[0],...change}]},p));
 assert.throws(()=>validateBallot({...ballot,plays:[{...ballot.plays[0],stake:40},{...ballot.plays[0],tokenId:'222',stake:40}]},p));
 const pass=validateBallot({decision:'pass',reason:'No evidence.',risk:'Unknown.',plays:[]},p);assert.equal(pass.cash,100);assert.equal(pass.roi,0);
});

test('a ledger-only outcome cannot fund a position even if a legacy-shaped quote is present',async()=>{
 const packet=await snapshot(opts,send());packet.quotes[0].fundable=false;
 assert.throws(()=>validateBallot(ballot,packet),/cannot fund/);
});
for(const a of ANCHORS)test(a.name+' independently invokes exact configured provider and preserves receipt',async()=>{
 let calls=0;const env={[a.key]:'unit-test-key',DESK_SCENARIO_INFERENCE_ENABLED:'1'};
 const result=await analyze(a.id,opts,env,send({provider:async(url,init)=>{
  calls++;assert.equal(url,a.endpoint);assert.equal(init.redirect,'manual');assert.ok(JSON.stringify(init.headers).includes('unit-test-key'));const body=JSON.parse(init.body);assert.ok(JSON.stringify(body).includes('Work independently'));if(a.id!=='neon')assert.equal(body.model,a.model);else{assert.equal(body.generationConfig.thinkingConfig.thinkingLevel,'low');assert.equal(body.generationConfig.maxOutputTokens,6000);}
  const txt=JSON.stringify(ballot);return Response.json({id:'test-response',model:a.model,modelVersion:a.model,responseId:'test-response',usage:{input_tokens:1,output_tokens:1},usageMetadata:{promptTokenCount:1},status:'completed',stop_reason:'end_turn',content:[{type:'text',text:txt}],output:[{type:'message',content:[{type:'output_text',text:txt}]}],candidates:[{finishReason:'STOP',content:{parts:[{text:txt}]}}]});
 }}));assert.equal(calls,1);assert.equal(result.status,'complete');assert.equal(result.receipt.servedModel,a.model);assert.ok(result.ballot.roi>0);
 const display=publicResult(result,'test');assert.equal(display.originalText,undefined);assert.equal(display.rawResponse,undefined);assert.equal(display.raw,undefined);assert.ok(!JSON.stringify(display).includes('unit-test-key'));
});
test('missing key and paused dispatch still fetch real snapshots but never call a model',async()=>{
 assert.equal((await analyze('dot',opts,{},send())).status,'not_connected');assert.equal((await analyze('dot',opts,{OPENAI_API_KEY:'test'},send())).status,'paused');
});
test('natural-language bankroll parsing is bounded and unambiguous',()=>{
 const window={};runInNewContext(readFileSync(new URL('../public/desk-scenario.js',import.meta.url),'utf8'),{window,document:{getElementById:()=>null}});
 for(const s of ['100','bet 100 dollars','I want to bet $100','$100.00'])assert.equal(window.deskScenario.parseStake(s),100);
 for(const s of ['bet $100 and $200','-100','1000000','hello','100.123'])assert.equal(window.deskScenario.parseStake(s),null);
});
test('invalid model or output preserves the original receipt without accepting a play',async()=>{
 const a=ANCHORS[0];
 for(const d of [{id:'r',model:'wrong-model',status:'completed',usage:{input_tokens:1},output:[]},{id:'r',model:a.model,status:'completed',usage:{input_tokens:1},output:[{type:'message',content:[{type:'output_text',text:'invalid JSON'}]}]}]){
  const r=await analyze(a.id,opts,{[a.key]:'test',DESK_SCENARIO_INFERENCE_ENABLED:'1'},send({provider:async()=>Response.json(d)}));
  assert.equal(r.status,'rejected');assert.ok(r.rawResponse);assert.equal(r.ballot,undefined);assert.equal(publicResult(r,'test').rawResponse,undefined);
 }
});
test('hosted handoff preserves bankroll and filters without submitting a job',()=>{
 const window={};runInNewContext(readFileSync(new URL('../public/desk-scenario.js',import.meta.url),'utf8'),{window,URL,URLSearchParams,document:{getElementById:()=>null}});
 const opts={stake:50,hours:24,kind:'Player props',league:'nba'},url=new URL(window.deskScenario.operatorURL(opts));
 assert.equal(url.origin,'http://127.0.0.1:8789');
 assert.deepEqual(JSON.parse(JSON.stringify(window.deskScenario.scenarioOptions(url.search))),opts);
 const invalid=window.deskScenario.scenarioOptions('?stake=-4&hours=3&kind=parlay&league=unknown');
 assert.deepEqual(JSON.parse(JSON.stringify(invalid)),{stake:100,hours:72,kind:'All markets',league:'all'});
});
test('funded plays require evidence for both teams and start time; unrecognized props stay excluded',async()=>{
 const p=await snapshot(opts,send(),{pilot:true});assert.equal(p.pilot,true);assert.equal(p.coverage.universeComplete,false);assert.equal(p.quotes[0].matchedSources.length,1);
 assert.throws(()=>validateBallot(ballot,p),/matched fixture evidence/);
 const supported={...ballot,plays:[{...ballot.plays[0],sources:['https://www.espn.com/nba/game/_/gameId/test']}]};assert.ok(validateBallot(supported,p).roi>0);
 const props=await snapshot(opts,send({events:[{...event,markets:[{...event.markets[0],sportsMarketType:'player_points'}]}]}),{pilot:true});assert.equal(props.quotes.length,0);
 const wrong=await snapshot(opts,send({events:[{...event,teams:[{name:'Other'},{name:'Home'}],markets:[{...event.markets[0],outcomes:'["Other","Home"]'}]}]}),{pilot:true});assert.ok(wrong.quotes.every(q=>q.matchedSources.length===0));
});
test('provider timeout is explicit and never automatically retried',async()=>{
 let calls=0;const r=await analyze('grok',opts,{XAI_API_KEY:'test',DESK_SCENARIO_INFERENCE_ENABLED:'1'},send({provider:async()=>{calls++;throw new DOMException('test','TimeoutError')}}));assert.equal(calls,1);assert.equal(r.code,'provider_timeout');assert.equal(r.attempts,1);assert.equal(r.status,'error');
});

test('market and provider redirects are rejected without forwarding credentials to another host',async()=>{
 let calls=0;const rejected=await snapshot(opts,async(url,init)=>{calls++;assert.equal(init.redirect,'manual');return new Response(null,{status:302,headers:{Location:'https://untrusted.test'}})});assert.equal(rejected.quotes.length,0);assert.equal(rejected.coverage.discoveryComplete,false);assert.equal(calls,1);
 let providerCalls=0;const result=await analyze('dot',opts,{OPENAI_API_KEY:'test-private',DESK_SCENARIO_INFERENCE_ENABLED:'1'},send({provider:async(url,init)=>{providerCalls++;assert.equal(url,ANCHORS[0].endpoint);assert.equal(init.redirect,'manual');return new Response(null,{status:307,headers:{Location:'https://untrusted.test'}})}}));assert.equal(providerCalls,1);assert.equal(result.status,'error');assert.match(result.message,/HTTP 307/);
});

test('a trusted timestamped feed matches the exact fixtures without requiring an edge ESPN request',async()=>{
 const source='https://www.espn.com/nba/game/_/gameId/feed',evidence=[{league:'nba',date:start,name:'Away at Home',observedAt:new Date().toISOString(),source,teams:[{name:'Away'},{name:'Home'}]}];
 const live=send();const p=await snapshot(opts,async(url,init)=>{assert.ok(!url.includes('espn.com'));return live(url,init)},{pilot:true,evidence});assert.equal(p.evidence[0].source,source);assert.equal(p.coverage.evidenceLinkedOutcomes,2);
});

test('a passed ballot can name an evidence-backed watchlist pick without inventing probability or allocating money',async()=>{
 const packet=await snapshot(opts,send(),{pilot:true}),source=packet.quotes[0].matchedSources[0];
 const candidate={tokenId:'111',probability:null,reason:'Best candidate in a limited evidence set.',risk:'Missing lineup data prevents a bet.',sources:[source]};
 const pass={decision:'pass',reason:'No supported edge.',risk:'The candidate may lose.',plays:[],bestPick:candidate};
 const result=validateBallot(pass,packet);
 assert.equal(result.bestPick.quote.tokenId,'111');assert.equal(result.bestPick.probability,null);
 assert.equal(result.staked,0);assert.equal(result.cash,100);assert.equal(result.roi,0);assert.deepEqual(result.plays,[]);
 // A ranked candidate may have negative expected value, but a funded play may not.
 assert.equal(validateBallot({...pass,bestPick:{...candidate,probability:.2}},packet).bestPick.probability,.2);
 for(const change of [{tokenId:'forged'},{probability:50},{probability:NaN},{sources:['https://forged.test']},{sources:['https://www.nba.com/game/test']}]){
  assert.throws(()=>validateBallot({...pass,bestPick:{...candidate,...change}},packet));
 }
 const unlinked={...packet,quotes:packet.quotes.map(q=>({...q,matchedSources:[]}))};
 assert.throws(()=>validateBallot(pass,unlinked),/matched fixture evidence/);
});

test('a later price move preserves the valid request-time paper plan with an explicit quote warning',async()=>{const a=ANCHORS[3];const result=await analyze(a.id,opts,{[a.key]:'test',DESK_SCENARIO_INFERENCE_ENABLED:'1'},send({postBook:b=>({...b,asks:[{price:'.61',size:'1000'}],bids:[{price:'.60',size:'1000'}]}),provider:async(url,init)=>{assert.equal(JSON.parse(init.body).max_tokens,8000);return Response.json({id:'test',model:a.model,usage:{output_tokens:4000},stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(ballot)}]})}}));assert.equal(result.status,'complete');assert.equal(result.quoteChecks[0].state,'moved');assert.match(result.quoteNotice,/captured prices/);assert.equal(result.ballot.plays[0].quote.book.ask,.51);assert.ok(result.ballot.plays[0].expectedProfit>0);});
