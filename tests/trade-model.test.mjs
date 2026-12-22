import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,entryThreshold,tradeRiskLimit} from '../worker/portfolio.mjs';
import {prepareReview,reviewChanges,runReview} from '../worker/trade-model.mjs';
import {forecastFor} from '../worker/trade-forecasts.mjs';
const model='gpt-6.3-astra',now=Date.parse('2026-12-16T21:00:00Z'),iso=t=>new Date(t).toISOString();
function position(i,stake){
 return {marketId:'pm:'+(100+i),fixtureId:'game'+i,source:'Polymarket international',tokenId:'private-'+i,
  sourceUrl:'https://polymarket.com/event/example',league:'nba',kind:'h2h',away:'Away '+i,home:'Home '+i,
  selection:'Away '+i,stake,probability:.55,decimalPrice:2,startsAt:iso(now+7200000),
  reason:'The road team has a stronger record.',risk:'The small sample could exaggerate that edge.',
  game:{teams:[{side:'away',record:'19-7'},{side:'home',record:'12-12'}]}};
}
function book(extra={}){
 return {at:iso(now-1000),bid:.49,ask:.50,bidNet:.48,askCost:.51,minSize:5,bidSize:300,askSize:300,...extra};
}
function state(){
 const edition={model,day:'2026-12-16',bankroll:100,decision:'allocate',publishedAt:iso(now-3600000),
   positions:[position(0,60),position(1,40)],watchlist:[position(2,35)]};
 const quotes=[book({bid:.62,ask:.64,bidNet:.61,askCost:.65}),null,book()];
 const snapshot=advance(null,edition,quotes,now,{managed:true});
 return {edition,snapshot,quotes,now,id:'desk:review-1'};
}
const hold={index:0,action:'hold',probability:.62,reason:'The latest bid leaves little advantage to selling given the record.',amount:null,limit:null};
const skip={index:2,action:'skip',probability:.54,reason:'The spread and uncertainty outweigh the small estimated gain.',amount:null,limit:null};
const sell={...hold,action:'sell',probability:.54,reason:'The bid exceeds the revised estimate despite uncertainty in the record.',limit:.60};
const buy={...skip,action:'buy',probability:.66,reason:'The revised estimate clears the spread despite sample risk.',limit:.52,amount:5.10};
const answer=(actions=[hold,skip])=>({summary:'Preserve paper cash or move it only when the estimate clears costs.',actions:structuredClone(actions)});
function provider(a){
 return {model,id:'resp_mock',status:'completed',service_tier:'default',usage:{input_tokens:1010,output_tokens:370,total_tokens:1380},
  output:[{type:'reasoning'},{type:'message',role:'assistant',status:'completed',content:[{type:'output_text',text:JSON.stringify(a)}]}]};
}
function simulate(plan,a=answer(),other={}){
 return runReview(plan,{key:'test-credential',now:()=>now+100,get:async()=>Response.json(provider(a)),...other});
}
test('forecast evidence requires matching identities, independent agents and the specific market',()=>{
 const {edition}=state(),p={...edition.watchlist[0],side:'away',game:{espnEventId:'123',teams:[
   {side:'away',id:'11'},{side:'home',id:'12'}]}};
 const f={id:'alias',espnEventId:'123',state:'scheduled',league:'NBA',startsAt:p.startsAt,homeCode:'B',awayCode:'A',
   awayTeamId:'11',homeTeamId:'12'};
 const picks=['openai','grok','muse','neon','claude'].map((anchor,i)=>({
   anchor,fixtureId:'alias',strategy:'independent-v2',away:'A',home:'B',awayScore:i===0?89:101,
   homeScore:100,winner:i?'A':'B',winnerProbability:.60+.01*i,receivedAt:iso(now-1000)
 }));
 const evidence=forecastFor(p,[f],picks,now);
 assert.deepEqual(evidence,{forecasts:5,favor:4,medianMargin:1,estimates:5,medianProbability:.62});
 assert.equal(forecastFor(p,[f],picks.slice(0,2),now),undefined);
 assert.equal(forecastFor(p,[f],[...picks,picks[1]],now),undefined);
 assert.equal(forecastFor(p,[f],picks.map(x=>({...x,receivedAt:iso(now+100)})),now),undefined);
 assert.equal(forecastFor(p,[{...f,homeTeamId:'13'}],picks,now),undefined);
 assert.equal(forecastFor(p,[{...f,startsAt:iso(now+5000)}],picks,now),undefined);
 const line={...p,kind:'spreads',line:-2.5};
 assert.deepEqual(forecastFor(line,[f],picks,now),{forecasts:5,favor:0,medianMargin:1});
 const prop={...p,kind:'player_prop',player:'Test',metric:'points',line:15.5,operator:'gt',side:'no',dnpOutcome:'No'};
 assert.equal(forecastFor(prop,[f],picks,now),undefined);
 const fixed=picks.map(x=>({...x,propEstimate:{...prop,side:'yes',tokenId:'yes-token',dnpOutcome:'no',probability:.41}}));
 assert.deepEqual(forecastFor(prop,[f],fixed,now),{estimates:5,medianProbability:.59});
 assert.equal(forecastFor({...prop,line:14.5},[f],fixed,now),undefined);
 const plan=prepareReview({...state(),signals:[null,null,evidence]});
 assert.match(JSON.parse(plan.body).input,/"medianProbability":0.62/);
});
test('the entry floor covers both the return test and a whole minimum lot including existing cost',()=>{
 for(const q of [book(),book({askCost:.15,bidNet:.13}),book({askCost:.80,bidNet:.77,minSize:1})]){
   for(const basis of [0,1.25]){
     const floor=entryThreshold(q,basis),min=Math.max(5,Math.ceil(q.askCost*q.minSize*100-1e-8)/100);
     assert.ok(tradeRiskLimit(floor,q.askCost,q.bidNet)>=min+basis-1e-8);
     assert.ok(tradeRiskLimit(floor-.00001,q.askCost,q.bidNet)<min+basis);
   }
 }
 assert.equal(entryThreshold(book(),9),null);
});
test('an unreviewed fresh quote can trigger a second look, never a stale or repeated book',()=>{
 const c=state(),q=c.quotes[2],p=c.snapshot.positions[2];
 const old={at:iso(now-350000),actions:[]};
 const check=()=>reviewChanges(c.snapshot,[null,null,q],old,now);
 assert.equal(check().trigger,'new_quotes');
 p.latestReviewAt=old.at;assert.equal(check(),null);
 old.actions=[{index:2,marketId:p.marketId,priceAt:old.at,askCost:.57,bidNet:.54,probability:.61,requiredProbability:.67}];
 assert.equal(check().trigger,'price_move');
 q.at=iso(now-91000);assert.equal(check(),null);
});
test('one standard-tier tool-free request, exact budget, fresh evidence, no credentials in payload and no duplicate dispatch',async()=>{
 const context=state(),before=structuredClone(context),plan=prepareReview(context);
 assert.deepEqual(context,before);
 assert.deepEqual(plan.indices,[0,2]);
 assert.equal(plan.maxMicros,(new TextEncoder().encode(plan.body).length+1000)*8+1550*40);
 assert.ok(plan.maxMicros<=200000);
 const request=JSON.parse(plan.body);
 assert.equal(request.model,model);assert.equal(request.service_tier,'default');
 assert.equal(request.store,false);assert.deepEqual(request.tools,[]);assert.equal(request.reasoning.effort,'low');
 assert.deepEqual(request.prompt_cache_options,{mode:'explicit'});assert.equal(request.max_output_tokens,1550);
 assert.equal(request.text.format.type,'json_schema');assert.equal(request.text.format.strict,true);
 assert.match(request.input,/overall season totals across all venues/);
 assert.match(request.input,/favorites, underdogs, spreads and player props/);
 assert.match(request.input,/quarter-Kelly/);assert.match(request.input,/No allocation or category quota/);
 const fields=request.text.format.schema.properties.actions.properties;
 assert.equal(fields.position_2.properties.amount.maximum,10);
 assert.equal(fields.position_2.properties.amount.minimum,5);
 assert.deepEqual(fields.position_0.properties.action.enum,['hold','sell']);
 assert.match(request.input,/awayTeamOverall,homeTeam,homeTeamOverall/);
 assert.match(request.input,/19-7/);assert.match(request.input,/0.61,0.65/);assert.match(request.input,/Away 0/);
 assert.doesNotMatch(request.input,/private-|test-credential|polymarket\.com/);
 assert.match(request.input,/Away 1.*no executable quote/);
 let calls=0,received,start=now+200;
 const get=async(url,options)=>{calls++;received={url,...options};start+=400;return Response.json(provider(answer()));};
 const result=await simulate(plan,undefined,{get,now:()=>start});
 assert.equal(received.url,'https://api.openai.com/v1/responses');
 assert.equal(received.headers.authorization,'Bearer test-credential');assert.equal(received.method,'POST');
 assert.equal(received.redirect,'manual');assert.equal('cache' in received,false);assert.equal('credentials' in received,false);
 assert.equal(received.body,plan.body);assert.ok(received.signal instanceof AbortSignal);
 assert.deepEqual(result,{review:{id:context.id,at:iso(start),...answer()},inputTokens:1010,outputTokens:370,costMicros:22880});
 assert.ok(result.costMicros<=plan.maxMicros);
 await assert.rejects(simulate(plan,undefined,{get}),{code:'invalid_or_used_plan'});assert.equal(calls,1);
 const after=advance(context.snapshot,context.edition,context.quotes,start,{managed:true,review:result.review});
 assert.equal(after.lastReviewId,context.id);assert.equal(after.lastReviewAt,iso(start));
 assert.equal(after.positions[0].latestAction,'hold');assert.equal(after.positions[1].latestAction,undefined);
 assert.equal(after.positions[1].status,'open');assert.equal(after.positions[2].latestAction,'skip');
 assert.equal(after.events.length,2);
});
test('validated full sale can fund a distinct new position, ledger rechecks limits and never repeats review',async()=>{
 const c=state(),{review}=await simulate(prepareReview(c),answer([sell,buy]));
 const after=advance(c.snapshot,c.edition,c.quotes,now+100,{managed:true,review});
 assert.deepEqual(after.events.map(e=>e.type),['OPEN','OPEN','SELL','BUY']);
 assert.equal(after.positions[0].status,'sold');assert.equal(after.positions[2].costBasis,5.1);
 assert.equal(after.cash,68.1);assert.equal(after.events[2].reviewId,c.id);
 assert.equal(prepareReview({...c,snapshot:after,now:now+200}),null);
 const withheld=advance(c.snapshot,c.edition,[book(),null,book()],now+100,{managed:true,review});
 assert.equal(withheld.events.length,2);assert.equal(withheld.lastReviewId,c.id);
});
test('unquoted slots may be omitted or explicitly held, and can never generate an order',async()=>{
 const c=state(),missing={...hold,index:1,reason:'No current quote is available for this position.'};
 const result=await simulate(prepareReview(c),answer([hold,missing,skip]));
 const updated=advance(c.snapshot,c.edition,c.quotes,now+100,{managed:true,review:result.review});
 assert.equal(updated.positions[1].latestAction,'hold');assert.equal(updated.events.length,2);
 await assert.rejects(simulate(prepareReview(c),answer([hold,{...sell,index:1},skip])),{code:'unquoted_action'});
 await assert.rejects(simulate(prepareReview(c),answer([missing,skip])),{code:'invalid_review'});
 c.quotes=[book(),null,null];
 const allHold=await simulate(prepareReview(c),answer([hold,missing]));
 assert.equal(allHold.review.actions.length,2);
});
test('a single addition to an existing position respects its total cost and minimum share size',async()=>{
 const c=state();c.edition.positions[0].stake=96;c.edition.positions[1].stake=4;
 c.quotes=[c.quotes[0],book(),null];c.snapshot=advance(null,c.edition,c.quotes,now,{managed:true});
 const action={...buy,index:1,amount:6,probability:.80};
 const {review}=await simulate(prepareReview(c),answer([sell,action]));
 const next=advance(c.snapshot,c.edition,c.quotes,now+100,{managed:true,review});
 assert.equal(next.positions[1].costBasis,10);assert.ok(next.positions[1].addedAt);
 await assert.rejects(simulate(prepareReview(c),answer([sell,{...action,amount:6.01}])),{code:'invalid_purchase'});
 await assert.rejects(simulate(prepareReview(c),answer([sell,{...action,amount:2.54}])),{code:'invalid_purchase'});
});
test('ineligible marks, prior fills, wrong identities and empty positions trigger no model request',()=>{
 for(const change of [
  c=>c.quotes.fill(null),c=>c.quotes.pop(),c=>c.quotes.reverse().pop(),
  c=>c.quotes=c.quotes.map(q=>q&&{...q,at:iso(now-90001)}),c=>c.quotes=c.quotes.map(q=>q&&{...q,at:iso(now+1)}),
  c=>c.quotes=c.quotes.map(q=>q&&{...q,bidSize:1}),c=>c.quotes=c.quotes.map(q=>q&&{...q,askSize:0}),
  c=>c.quotes=c.quotes.map(q=>q&&{...q,askCost:.1}),c=>c.edition.positions[0].marketId='pm:999',
  c=>c.snapshot.positions[0].index=4,c=>c.edition.model='other',c=>c.snapshot.reviewIds=[c.id],
  c=>c.edition.positions[0].result='win',c=>c.snapshot.positions[0].status='sold',
  c=>c.snapshot.positions[0].holdToFinal=true,c=>c.edition.positions=[],
  c=>c.snapshot.positions[0].quoteAt=iso(now),
  c=>{c.edition.positions[0].startsAt=c.snapshot.positions[0].startsAt=iso(now);},
 ]){
  const c=state();change(c);assert.equal(prepareReview(c),null,String(change));
 }
});
test('no calls for stale or tampered plans, missing key or expired rate card',async()=>{
 let count=0;const get=async()=>{count++;throw Error('not expected');};
 const plan=prepareReview(state());
 await assert.rejects(simulate(plan,undefined,{get,key:''}),{code:'missing_review_key'});
 await assert.rejects(simulate(plan,undefined,{get,now:now+90001}),{code:'stale_review'});
 await assert.rejects(simulate({...plan,body:'{}'},undefined,{get}),{code:'invalid_or_used_plan'});
 const cutoff=Date.parse('2027-01-15T19:01:46Z');
 await assert.rejects(simulate(plan,undefined,{get,now:cutoff}),{code:'pricing_expired'});
 assert.throws(()=>prepareReview({...state(),now:cutoff}),{code:'pricing_expired'});
 assert.equal(count,0);
});
test('rejects missing, extra, duplicate and invented instructions, claimed fills, illegal sides and unfinanced orders',async()=>{
 for(const rows of [
  [],[hold],[hold,hold],[hold,skip,buy],[{...hold,index:1},skip],[hold,{...skip,index:5}],
  [{...hold,probability:1},skip],[{...hold,amount:1},skip],[hold,{...skip,action:'hold'}],
  [{...hold,reason:'We sold all the shares.'},skip],[{...hold,marketId:'other'},skip],
  [hold,buy],[{...sell,limit:1},skip],[{...sell,amount:10},skip],[hold,{...sell,index:2}],
  [sell,{...buy,amount:10.01}],[sell,{...buy,amount:3.333}],[sell,{...buy,probability:.52}],
  [{...sell,limit:.80},buy],[sell,{...buy,limit:null}],[{...hold,reason:'See https://example.invalid now.'},skip]
 ]){
  await assert.rejects(simulate(prepareReview(state()),answer(rows)));
 }
});
test('checks exact model, bounded usage, assistant-only output, postgame response, timeout and safe transport errors',async()=>{
 for(const edit of [v=>v.model='gpt-6.2-astra',v=>v.id='',v=>v.status='incomplete',v=>v.service_tier='priority',
   v=>v.usage.output_tokens=1551,v=>v.usage.input_tokens=90000,v=>v.usage.total_tokens=1,
   v=>v.output.push({type:'web_search_call'}),v=>v.output[1].content[0].type='refusal']){
   const r=provider(answer());edit(r);
   await assert.rejects(simulate(prepareReview(state()),undefined,{get:async()=>Response.json(r)}));
 }
 let clock=now;
 await assert.rejects(simulate(prepareReview(state()),undefined,{now:()=>clock,get:async()=>{clock=now+7200001;return Response.json(provider(answer()));}}),{code:'game_started'});
 await assert.rejects(simulate(prepareReview(state()),undefined,{get:async()=>new Response('secret',{status:429})}),{message:'provider_http_429'});
 await assert.rejects(simulate(prepareReview(state()),undefined,{get:async()=>new Response('secret',{status:302,headers:{Location:'https://example.invalid/'}})}),{message:'provider_http_302'});
 await assert.rejects(simulate(prepareReview(state()),undefined,{get:async()=>new Response('x'.repeat(170000))}),{message:'oversized_response'});
 let calls=0;
 const plan=prepareReview(state());
 await assert.rejects(simulate(plan,undefined,{get:async()=>{calls++;throw Error('test-credential');}}),{message:'provider_transport'});
 assert.equal(calls,1);
 await assert.rejects(simulate(plan),{code:'invalid_or_used_plan'});
});
test('timer covers a hanging response body and cancels the request without another attempt',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});let calls=0,signal;
 const get=async(_,init)=>{calls++;signal=init.signal;return new Response(new ReadableStream({start(){}}));};
 const pending=simulate(prepareReview(state()),undefined,{get});
 const rejected=assert.rejects(pending,{code:'review_timeout'});
 t.mock.timers.tick(16000);assert.equal(signal.aborted,false);
 t.mock.timers.tick(7000);await rejected;
 assert.equal(calls,1);assert.equal(signal.aborted,true);
});

test('concurrent heartbeats reserve once and publish a passive review through the real ledger',async t=>{
 const {DatabaseSync}=await import('node:sqlite'),{readFileSync}=await import('node:fs');
 const {maybeReview,pendingReview,markApplied,liveView}=await import('../worker/trade-reviews.mjs');
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 for(const name of ['0013_trades','0016_live_trades'])db.exec(readFileSync(new URL('../drizzle/'+name+'.sql',import.meta.url),'utf8'));
 const DB={prepare:q=>({bind:(...a)=>({first:async()=>db.prepare(q).get(...a)??null,
  all:async()=>({results:db.prepare(q).all(...a)}),run:async()=>db.prepare(q).run(...a)})})};
 const {edition,snapshot,quotes}=state(),day=edition.day;let calls=0;
 const options={clock:()=>now,keyFor:async()=> 'test-only-value',run:(plan,opts)=>runReview(plan,{...opts,
   get:async()=>{calls++;return Response.json(provider(answer()));}})};
 const heartbeat=()=>maybeReview({DB},{day,edition,snapshot,quotes},options);
 await Promise.all([heartbeat(),heartbeat()]);
 const review=await pendingReview(DB,day,now);
 assert.equal(calls,1);assert.equal(review.summary,answer().summary);
 const next=advance(snapshot,edition,quotes,now+10,{managed:true,review});
 await markApplied(DB,review,next);
 const view=await liveView(DB,day,next,now+20);
 assert.equal(view.reviews.length,1);assert.equal(view.state,'active');assert.equal(next.events.length,2);
 assert.deepEqual({...db.prepare('SELECT state,micros FROM desk_trade_reviews').get()},{state:'applied',micros:22880});
});
test('position keys prevent renumbering and reject unknown identities in sparse portfolios',async()=>{
 const x=state(),plan=prepareReview(x),schema=JSON.parse(plan.body).text.format.schema.properties.actions;
 const {index:unused,...h}=hold,{index:unused2,...k}=skip;
 assert.deepEqual(schema.required,['position_0','position_1','position_2']);
 assert.deepEqual(schema.properties.position_1.properties.action.enum,['hold']);
 const data={...answer(),actions:{position_2:k,position_0:h,position_1:{...h,reason:'There is no quote for this game.'}}};
 const reply=await simulate(plan,data);
 assert.deepEqual(reply.review.actions.map(a=>a.index),[0,1,2]);
 await assert.rejects(simulate(prepareReview(x),{...data,actions:{...data.actions,position_3:k}}),{code:'invalid_action_keys'});
 await assert.rejects(simulate(prepareReview(x),{...data,actions:{...data.actions,position_1:hold}}),{code:'invalid_fields'});
});

test('a historical $4 opening is preserved and only a qualifying addition can fill',async()=>{
 const c=state(),p={...position(0,4),probability:.62,bidNet:.48};
 c.edition={...c.edition,riskPolicy:'net-roi-v1',positions:[p],watchlist:[],cash:96};
 c.quotes=[book()];c.snapshot=advance(null,c.edition,c.quotes,now,{managed:true});
 const plan=prepareReview(c),fields=JSON.parse(plan.body).text.format.schema.properties.actions.properties;
 assert.deepEqual(fields.position_0.properties.action.enum,['hold','sell','buy']);
 assert.equal(fields.position_0.properties.amount.maximum,6);
 const {review}=await simulate(plan,answer([{...buy,index:0,amount:6,probability:.70}]));
 const held=advance(c.snapshot,c.edition,c.quotes,now+100,{managed:true,review});
 assert.equal(held.cash,96);assert.equal(held.positions[0].costBasis,4);
 assert.deepEqual(held.events,c.snapshot.events);
 const larger=await simulate(prepareReview(c),answer([{...buy,index:0,amount:6,probability:.74}]));
 const updated=advance(c.snapshot,c.edition,c.quotes,now+100,{managed:true,review:larger.review});
 assert.equal(updated.positions[0].costBasis,9.18);
 assert.equal(updated.cash,90.82);assert.equal(updated.events[1].amount,5.18);
 assert.deepEqual(updated.events.map(x=>x.type),['OPEN','BUY']);
});
