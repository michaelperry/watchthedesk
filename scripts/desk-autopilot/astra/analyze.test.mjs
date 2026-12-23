import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {prepareAstra,analyzeAstra,MODEL,VALID_UNTIL} from './analyze.mjs';

const day='2026-12-16',t=Date.parse(day+'T18:00:00Z'),iso=x=>new Date(x).toISOString();
const sha=b=>createHash('sha256').update(b).digest('hex');
const now=()=>t+1000;
function market(i,kind='h2h',offset=8){
 const away='Away '+i,home='Home '+i,fixtureId='game-'+i,league='nba',startsAt=iso(t+offset*3600000);
 const sourceUrl='https://site.api.espn.com/scoreboard',observedAt=iso(t-2500),sourceSeenAt=iso(t-4500);
 const game={fixtureId,league,espnEventId:String(1000+i),date:startsAt,teams:[
   {name:away,record:'19-7',id:String(2000+i),side:'away'},{name:home,record:'16-10',id:String(3000+i),side:'home'}],
   source:sourceUrl,observedAt};
 const m={id:'espn:'+game.espnEventId+':'+kind,league,kind,fixtureId,startsAt,home,away,source:'ESPN / DraftKings',
  sourceUrl,question:'Who wins the full game?',rules:'Full game including overtime.',paperOnly:true,sourceSeenAt,
  expiresAt:iso(t+100000),evidence:{game,player:null},outcomes:['away','home'].map((side,j)=>({side,outcome:j?home:away,
    line:kind==='spreads'?(j?2.5:-2.5):null,observedAt,sourceSeenAt,decimalPrice:1+100/110,americanOdds:-110}))};
 if(kind==='player_prop'){
   const player='Avery Example '+i,metric='points';
   Object.assign(m,{id:'pm:'+i,marketId:String(i),source:'Polymarket international',sourceUrl:'https://polymarket.com/event/abc',
     contractUrl:'https://gamma-api.polymarket.com/markets/'+i,fee:{rate:.04,exponent:1},question:player+': Points O/U 18.5',player,metric,operator:'gt',dnpOutcome:'No',
     outcomes:['Yes','No'].map((outcome,j)=>({outcome,side:outcome.toLowerCase(),tokenId:''+i+j,line:18.5,
       minStake:2.57,maxStake:35.75,bid:.49,price:.50,feePerShare:.01,decimalPrice:1/.51,observedAt,sourceSeenAt}))});
   m.evidence.player={playerId:String(4000+i),team:home,availability:'not_listed',observedAt,
     samples:[21,24,22,13,21,19].map((value,k)=>({value,date:iso(t-(k+1)*86400000)})),
     sourceUrls:['https://www.espn.com/nba/player/gamelog/_/id/'+i]};
 }
 return m;
}
function capture(){return {capturedAt:iso(t),markets:[market(1),market(2,'spreads',40),market(3,'player_prop',71)]};}
const prepare=(c=capture())=>prepareAstra(c,{day,now:t});
const validSummary='Three different games with room for uncertainty in each estimate.';
function picks(plan){
 return {decision:'allocate',summary:validSummary,positions:['h2h','spreads','player_prop'].map((kind,i)=>({
   id:plan.choices.find(c=>c.market.kind===kind).id,stake:10,probability:[.70,.68,.8][i],
   reason:'The record and quoted probability leave a small margin.',risk:'A short sample can overstate this advantage.'
 }))};
}
function raw(answer){
 return {model:MODEL,id:'resp_mock123',status:'completed',service_tier:'default',usage:{input_tokens:1500,output_tokens:350,total_tokens:1850},
   output:[{type:'reasoning'},{type:'message',role:'assistant',status:'completed',content:[{type:'output_text',text:JSON.stringify(answer)}]}]};
}
function run(plan,answer=picks(plan),other={}){
 return analyzeAstra(plan,{apiKey:'offline-test',get:async()=>new Response(JSON.stringify(raw(answer))),now,...other});
}
test('balanced slate, both sides, source facts, recent player logs and a conservative capped quote',()=>{
 const c=capture(),plan=prepare(c);
 assert.deepEqual(plan.coverage,{fixtureCount:3,h2h:1,spreads:1,player_prop:1});
 assert.equal(plan.choices.length,6);
 assert.equal(plan.choices[0].minStake,5);assert.equal(plan.choices[0].maxStake,35);
 assert.match(plan.prompt,/21,24,22,13,21,19/);assert.match(plan.prompt,/19-7/);
 assert.match(plan.prompt,/not_listed does not confirm/);
 assert.ok(plan.maxCents<=100);assert.equal(plan.maxCents,Math.ceil((28*plan.maxInputTokens+40*3200)/10000));
 assert.ok(Buffer.byteLength(plan.prompt)<=22600);
 assert.equal(prepare(c).requestSha256,plan.requestSha256);
 assert.throws(()=>{plan.choices[0].outcome.decimalPrice=99;},TypeError);
 c.markets[2].outcomes[0].decimalPrice=1;
 assert.equal(plan.choices[0].outcome.decimalPrice,1/.51);
 const many=prepare({capturedAt:iso(t),markets:Array.from({length:240},(_,i)=>market(i+10,['h2h','spreads','player_prop'][i%3],4+i%64))});
 assert.ok(many.maxCents<=100&&Buffer.byteLength(many.prompt)<=22600);
 assert.ok(many.coverage.h2h>0&&many.coverage.player_prop>0&&many.coverage.spreads>0);
});
test('one exact Responses call binds quote fields, settlement identity, raw receipt and cost',async()=>{
 const plan=prepare(),answer=picks(plan),response=JSON.stringify(raw(answer),null,1)+'\n';
 let call;
 const result=await run(plan,answer,{get:async(url,opts)=>{call={url,opts};return new Response(response);}});
 const {edition,receipt,rawBase64}=result;
 assert.equal(call.url,'https://api.openai.com/v1/responses');
 assert.equal(call.opts.method,'POST');assert.equal(call.opts.redirect,'error');
 const body=JSON.parse(call.opts.body);
 assert.equal(body.model,'gpt-6.3-astra');assert.equal(body.service_tier,'default');assert.deepEqual(body.tools,[]);
 assert.equal(body.store,false);assert.equal(body.reasoning.effort,'low');assert.equal(body.max_output_tokens,3200);
 assert.equal(body.input,plan.prompt);assert.equal(body.text.format.strict,true);
 assert.equal(Buffer.byteLength(call.opts.body)+1000,plan.maxInputTokens);
 assert.equal(receipt.requestSha256,sha(call.opts.body));assert.equal(receipt.receiptSha256,sha(response));
 assert.equal(Buffer.from(rawBase64,'base64').toString(),response);
 assert.equal(receipt.providerResponseId,'resp_mock123');assert.equal(receipt.costMicros,56000);
 assert.equal(edition.positions.length,3);assert.equal(edition.cash,70);assert.equal(edition.bankroll,100);
 assert.deepEqual(edition.positions.map(p=>p.stake),[10,10,10]);
 assert.equal(edition.riskPolicy,'active-v2');
 assert.equal(body.text.format.schema.properties.positions.items.properties.stake.minimum,5);
 assert.equal(body.text.format.schema.properties.positions.items.properties.stake.maximum,100);
 assert.match(body.input,/1 to 8 singles/);assert.match(body.input,/3% return after entry fees/);
 const p=edition.positions[2];
 assert.ok(Math.abs(p.bidNet-.480004)<1e-8);
 assert.ok(Math.abs(p.probability-.665)<=.0000011);
 assert.match(p.risk,/DNP resolves to No/);
 assert.equal(p.side,'yes');assert.equal(p.tokenId,'30');assert.equal(p.game.fixtureId,p.fixtureId);
 assert.equal(p.playerInfo.playerId,'4003');assert.equal(p.operator,'gt');assert.equal(p.marketId,'pm:3');
 assert.equal(p.selection,'Avery Example 3 over 18.5 points');assert.equal(p.decimalPrice,1/.51);
 assert.equal(edition.positions[1].selection,'Away 2 -2.5');
 assert.equal(edition.positions[0].marketId,'espn:1001:h2h');assert.equal(edition.positions[0].result,undefined);
 assert.doesNotMatch(JSON.stringify(result),/offline-test/);
 await assert.rejects(run(plan),{code:'invalid_or_used_plan',dispatched:false});
});
test('an explained full pass preserves cash and never fabricates a published pick',async()=>{
 const {edition}=await run(prepare(),{decision:'pass',summary:'These records give too little support for a complete paper allocation.',positions:[]});
 assert.deepEqual(edition.positions,[]);assert.equal(edition.cash,100);
});
test('sparse, injured, old or ambiguous players and mismatched teams, prices or timestamps are excluded',()=>{
 for(const edit of [
  m=>m.evidence.player.availability='out',m=>m.evidence.player.availability='day_to_day',m=>m.evidence.player.samples.splice(2),
  m=>m.evidence.player.team='Other Club',m=>m.evidence.player.samples[0].date=m.evidence.player.samples[1].date,
  m=>m.evidence.game.teams[0].name='Other Club',m=>m.evidence.game.date=iso(t+60000),m=>m.evidence.game.source='https://espn.com.other.invalid',
  m=>m.outcomes[1].tokenId=m.outcomes[0].tokenId,m=>m.outcomes[0].decimalPrice=2.8,m=>m.outcomes[1].line=16.5,
  m=>m.outcomes[1].observedAt=iso(t-91000),m=>m.startsAt=m.evidence.game.date=iso(t+73*3600000),
  m=>m.expiresAt=iso(t+29000),m=>m.outcomes[1].sourceSeenAt=iso(t+1000),m=>m.paperOnly=false
 ]){
   const c=capture();edit(c.markets[2]);assert.equal(prepare(c).coverage.player_prop,0);
 }
 const c=capture();c.markets.push(structuredClone(c.markets[2]));assert.equal(prepare(c).coverage.player_prop,0);
 assert.equal(prepare({...c,markets:c.markets.slice(0,1)}).coverage.fixtureCount,1);
});
test('reject wrong day, expired pricing, stale quote, absent key and changed plans before dispatch',async()=>{
 assert.throws(()=>prepareAstra(capture(),{day:'2026-12-17',now:t}),{code:'invalid_day'});
 assert.throws(()=>prepareAstra(capture(),{day,now:Date.parse(VALID_UNTIL)}),{code:'pricing_expired'});
 assert.throws(()=>prepareAstra(capture(),{day,now:t+91000}),{code:'stale_prices'});
 let count=0;
 const get=async()=>{count++;throw new Error('should not run');};
 const p=prepare();
 await assert.rejects(run(p,picks(p),{get,now:()=>t+70001}),{code:'stale_prices',dispatched:false});
 await assert.rejects(run(p,picks(p),{get,apiKey:''}),{code:'missing_environment_key'});
 await assert.rejects(run({...p,requestSha256:'modified'},picks(p),{get}),{code:'invalid_or_used_plan'});
 await assert.rejects(run(p,picks(p),{get,now:()=>Date.parse(VALID_UNTIL)}),{code:'pricing_expired'});
 assert.equal(count,0);
});
test('fails closed for invented quotes, invalid allocation, stake limits and weak evidence',async()=>{
 for(const [edit,code] of [
   [a=>a.positions[0].id='C999','unknown_choice'],[a=>a.positions[0].line=4,'invalid_plan'],
   [a=>a.positions[0].stake=4,'invalid_stake'],[a=>a.positions[0].stake=101,'invalid_stake'],[a=>a.positions[2].stake=36,'invalid_stake'],
   [a=>a.positions[2].stake=2,'invalid_stake'],[a=>a.positions[0].probability=0,'invalid_probability'],
   [a=>a.positions[0].probability=1.2,'invalid_probability'],
   [a=>a.positions.length=0,'invalid_plan'],[a=>a.decision='pass','invalid_plan'],[a=>a.summary='Because','invalid_plan'],
   [a=>a.positions[0].reason='Get rich at https://example.com','invalid_plan']
 ]){
   const p=prepare(),a=picks(p);edit(a);await assert.rejects(run(p,a),{code,dispatched:true});
 }
});
test('an expired quote cannot fund a position and game start still rejects the answer',async()=>{
 let calls=0;
 const ok=await run(prepare(),undefined,{now:()=>calls++?t+110000:t});
 assert.equal(ok.edition.decision,'pass');assert.equal(ok.edition.cash,100);assert.equal(ok.edition.capturedAt,iso(t));assert.equal(ok.edition.publishedAt,iso(t+110000));
 calls=0;
 await assert.rejects(run(prepare(),undefined,{now:()=>calls++?t+8*3600000:t}),{code:'game_started',dispatched:true});
});
test('exact model, output shape, standard tier, bounded usage and single-attempt transport',async()=>{
 for(const edit of [r=>r.model='gpt-6.2-astra',r=>r.model='gpt-6.3-astra-other',r=>r.usage.input_tokens=999999,
   r=>r.usage.output_tokens=2500,r=>r.status='incomplete',r=>r.service_tier='priority',r=>r.output.push({type:'web_search_call'}),
   r=>r.id='',r=>r.output[1].content[0].type='refusal']){
   const p=prepare(),r=raw(picks(p));edit(r);await assert.rejects(run(p,undefined,{get:async()=>new Response(JSON.stringify(r))}),{dispatched:true});
 }
 let count=0;
 const p=prepare(),get=async()=>{count++;throw new Error('secret');};
 await assert.rejects(run(p,undefined,{get}),{code:'provider_transport',message:'provider_transport',dispatched:true});
 await assert.rejects(run(p,undefined,{get}),{code:'invalid_or_used_plan'});assert.equal(count,1);
});
test('different eligible players in one game precede duplicate props without a three-player cutoff',()=>{
 const c=capture(),main=c.markets[2];
 for(let i=0;i<8;i++){
   const p=structuredClone(main);
   p.id='pm:'+(100+i);p.contractUrl='https://gamma-api.polymarket.com/markets/'+(100+i);
   if(i>=4){p.player='Other Player '+i;p.evidence.player.playerId=String(5000+i);}
   c.markets.push(p);
 }
 const plan=prepare(c),props=plan.choices.filter(c=>c.market.kind==='player_prop'&&c.outcome.side==='yes');
 assert.equal(plan.propDiagnostics.eligiblePlayers,5);
 assert.equal(plan.propDiagnostics.shortlistedPlayers,5);
 assert.equal(new Set(props.slice(0,5).map(c=>c.market.player)).size,5);
 assert.equal(plan.coverage.player_prop,7);
});
test('verified reserve ideas carry a fair value but never count as opening stakes',async()=>{
 const c=capture();c.markets.push(market(14,'player_prop',12));
 const plan=prepare(c),answer=picks(plan),extra=plan.choices.find(x=>x.market.id==='pm:14');
 answer.positions[2].id=plan.choices.find(x=>x.market.id==='pm:3').id;
 const idea={id:extra.id,probability:.49,reason:'Recent scores support monitoring the total.',risk:'Minutes may change before this game.'};
 answer.watchlist=[idea,idea,{...idea,id:'bogus'},{...idea,id:answer.positions[2].id}];
 const {edition}=await run(plan,answer);assert.equal(edition.positions.length,3);
 assert.equal(edition.positions.reduce((n,p)=>n+p.stake,0),30);assert.equal(edition.watchlist.length,1);
 assert.equal(edition.watchlist[0].marketId,'pm:14');assert.ok(edition.watchlist[0].probability<.49);assert.equal(edition.watchlist[0].stake,35);
});

function solo(plan,probability,id=plan.choices[0].id,stake=10){
 return {decision:'allocate',summary:'This proposal has limited support from the available evidence.',
  positions:[{id,probability,stake,reason:'The evidence supports this side after comparing both prices.',
    risk:'The margin can vanish if the team performs below its recent level.'}],watchlist:[]};
}
test('legacy openings could choose the full daily budget for one pick or leave cash for later',async()=>{
 for(const [estimate,proposal,stake] of [[.7,10,10],[.7,5,5],[.999,100,100],[.61,67,67]]){
   const plan=prepare({capturedAt:iso(t),markets:[market(1)]}),a=solo(plan,estimate,undefined,proposal);
   const {edition:e}=await run(plan,a);
   assert.equal(e.decision,'allocate');assert.equal(e.positions.length,1);
   assert.equal(e.positions[0].stake,stake);assert.equal(e.cash,100-stake);
   assert.equal(e.positions[0].bidNet,null);
   const p=e.positions[0],ask=1/p.decimalPrice,adjusted=p.probability-.01-.25*.005;
   assert.ok(adjusted/ask-1>=.03);
 }
});
test('the signed opening shares a Pacific pregame allowance, even across a gate and after games start',async()=>{
 const date='2026-12-23';
 for(const [utc,limit,first,expected] of [['14:00:00',20,16,[16]],['17:59:59',20,15,[15,5]],
   ['18:00:00',30,30,[30]],['21:59:59',30,23,[23,7]],['22:00:00',40,35,[35,5]]]){
   const at=Date.parse(date+'T'+utc+'Z');
   const input=JSON.parse(JSON.stringify(capture()),(_,x)=>
     typeof x==='string'&&/^2026-.*Z$/.test(x)?iso(Date.parse(x)+at-t):x);
   const plan=prepareAstra(input,{day:date,now:at});
   assert.equal(plan.available,limit);
   assert.ok(plan.prompt.includes('$'+limit+' TOTAL'));
   assert.ok(plan.choices.every(c=>c.maxStake<=limit));
   const answer=picks(plan);
   answer.positions[0].stake=first;
   const {edition,receipt}=await run(plan,answer,{now:()=>at+1500,get:async(_,opts)=>{
     const body=JSON.parse(opts.body);
     assert.equal(body.text.format.schema.properties.positions.items.properties.stake.maximum,limit);
     return new Response(JSON.stringify(raw(answer)));
   }});
   assert.equal(receipt.requestSha256,plan.requestSha256);
   assert.deepEqual(edition.positions.map(p=>p.stake),expected);
   assert.equal(edition.cash,100-expected.reduce((a,b)=>a+b));
 }
});
test('barely positive gross opinions cannot fund an opening, even if all eight slots are free',async()=>{
 for(const probability of [.1,.55,.56]){
   const plan=prepare(),a=solo(plan,probability,plan.choices.find(c=>c.market.kind==='h2h').id);
   a.watchlist=[{...a.positions[0],id:'mystery'}];
   const {edition:e}=await run(plan,a);
   assert.equal(e.riskPolicy,'active-v2');assert.equal(e.decision,'pass');
   assert.deepEqual(e.positions,[]);assert.deepEqual(e.watchlist,[]);assert.equal(e.cash,100);
   assert.match(e.summary,/Holding all paper cash/);
 }
 const plan=prepare(),a=picks(plan);
 a.positions[1].probability=.55;a.positions[2].probability=.56;
 const {edition:e}=await run(plan,a);
 assert.deepEqual(e.positions.map(p=>p.kind),['h2h']);assert.equal(e.cash,90);
 assert.doesNotMatch(e.summary,/Three/);
});
test('a cheap underdog may use the budget even when it buys more than 30 shares',async()=>{
 const m=market(1);
 Object.assign(m.outcomes[0],{decimalPrice:1.05,americanOdds:-2000});
 Object.assign(m.outcomes[1],{decimalPrice:16,americanOdds:1500});
 const next=prepare({capturedAt:iso(t),markets:[m]});
 const e=(await run(next,solo(next,.35,next.choices.find(c=>c.outcome.side==='home').id))).edition;
 assert.equal(e.positions[0].side,'home');assert.equal(e.positions[0].stake,10);assert.equal(e.cash,90);assert.equal(e.positions[0].decimalPrice,16);
});
test('fee schedule, executable bid, cost identity, depth and discount are verified before funding',async()=>{
 for(const edit of [m=>delete m.fee,m=>m.fee.exponent=2,m=>m.fee.rate=.08,m=>delete m.outcomes[0].bid,
    m=>m.outcomes[0].bid=.5,m=>m.outcomes[0].bid=.38,m=>m.outcomes[0].bid='0.49',
    m=>m.outcomes[1].feePerShare=0,m=>m.outcomes.forEach(o=>o.minStake=35.01)]){
   const c=capture();edit(c.markets[2]);assert.equal(prepare(c).coverage.player_prop,0);
 }
 const c=capture();c.markets[2].outcomes[0].bid=.4;
 const p=prepare(c);
 assert.equal((await run(p,solo(p,.61))).edition.decision,'pass');
 const thin=capture();thin.markets[2].outcomes[0].minStake=6;
 const q=prepare(thin);
 await assert.rejects(()=>run(q,solo(q,.8,undefined,5)),/invalid_stake/);
 const constrained=capture();constrained.markets[2].outcomes[0].maxStake=4.80;
 const r=prepare(constrained);
 assert.ok(!r.choices.some(o=>o.outcome.tokenId===constrained.markets[2].outcomes[0].tokenId));
 assert.ok(r.choices.every(o=>o.minStake>=5&&o.maxStake>=o.minStake));
 constrained.markets[2].outcomes[0].maxStake=5;
 const exact=prepare(constrained);
 assert.equal((await run(exact,solo(exact,.8,undefined,5))).edition.positions[0].stake,5);
});
test('a DNP cannot supply an edge and scarce or weak samples cap optimistic player forecasts',async()=>{
 const propCheck=async(edit,side='yes',probability=.8)=>{
   const c=capture(),prop=c.markets[2];edit(prop);
   const plan=prepare(c),choice=plan.choices.find(x=>x.market.kind==='player_prop'&&x.outcome.side===side);
   return (await run(plan,solo(plan,probability,choice.id))).edition;
 };
 const notListed=await propCheck(()=>{}),active=await propCheck(m=>m.evidence.player.availability='active');
 assert.ok(notListed.positions[0].probability<active.positions[0].probability);
 assert.match(notListed.positions[0].risk,/DNP resolves to No/);
 const wrongSide=await propCheck(()=>{},'no',.99);
 assert.equal(wrongSide.decision,'pass');
 const yesDnp=await propCheck(m=>m.dnpOutcome='Yes');
 assert.equal(yesDnp.positions[0].probability,.7);
 assert.match(yesDnp.positions[0].risk,/DNP resolves to Yes/);
 const lowSample=await propCheck(m=>m.evidence.player.samples.forEach(s=>s.value=15),'yes',.99);
 assert.equal(lowSample.decision,'pass');
});
test('one duplicate game cannot be funded twice through different fixture aliases',async()=>{
 const c=capture();c.markets[2].evidence.game.espnEventId=1001;
 const p=prepare(c);
 const {edition}=await run(p,picks(p));
 assert.deepEqual(edition.positions.map(x=>x.fixtureId),['game-1','game-2']);
 assert.equal(edition.cash,80);
 assert.match(edition.summary,/Duplicate selections/);
});

test('opening duplicates preserve the first qualifying side, other games, cash and the original receipt',async()=>{
 const p=prepare(),answer=picks(p),first=answer.positions[0];
 const opposite=p.choices.find(c=>c.market.kind==='h2h'&&c.id!==first.id);
 answer.positions.splice(1,0,{...first,stake:5},{...first,id:opposite.id});
 const {edition,rawBase64,receipt}=await run(p,answer);
 assert.deepEqual(edition.positions.map(x=>[x.fixtureId,x.stake]),[['game-1',10],['game-2',10],['game-3',10]]);
 assert.equal(edition.positions[0].side,p.choices.find(c=>c.id===first.id).outcome.side);
 assert.equal(edition.cash,70);
 const bytes=Buffer.from(rawBase64,'base64');
 assert.deepEqual(JSON.parse(bytes.toString()),raw(answer));
 assert.equal(receipt.receiptSha256,sha(bytes));
});
test('a pick that fails the price test cannot crowd out a later qualifying side',async()=>{
 const p=prepare(),answer=picks(p),first=answer.positions[0];
 const other=p.choices.find(c=>c.market.kind==='h2h'&&c.id!==first.id);
 answer.positions=[{...first,probability:.1},{...first,id:other.id,probability:.84}];
 const {edition}=await run(p,answer);
 assert.equal(edition.positions.length,1);
 assert.equal(edition.positions[0].side,other.outcome.side);
 assert.equal(edition.cash,100-edition.positions[0].stake);
});
test('a diversified daily opening may fund eight independent games and retains the remainder for trading',async()=>{
 const makePlan=()=>prepare({capturedAt:iso(t),markets:Array.from({length:9},(_,i)=>market(i+1))});
 const plan=makePlan();
 const positions=plan.choices.filter(c=>c.outcome.side==='away').map(c=>solo(plan,.7,c.id).positions[0]);
 assert.equal(positions.length,9);
 const {edition}=await run(plan,{...solo(plan,.7),positions:positions.slice(0,8)});
 assert.equal(edition.riskPolicy,'active-v2');
 assert.deepEqual(edition.positions.map(p=>p.stake),Array(8).fill(10));
 assert.equal(edition.cash,20);
 await assert.rejects(()=>run(makePlan(),{...solo(plan,.7),positions}),/invalid_plan/);
});

test('opening commitments consume one budget in rank order and never round up a small remainder',async()=>{
 for(const [first,expected] of [[60,[60,40]],[95,[95,5]],[96,[96]],[100,[100]]]){
   const plan=prepare(),answer=picks(plan);
   answer.positions[0].stake=first;answer.positions[1].stake=75;
   const {edition}=await run(plan,answer);
   assert.deepEqual(edition.positions.map(p=>p.stake),expected);
   assert.equal(edition.cash,100-expected.reduce((n,x)=>n+x,0));
 }
});
