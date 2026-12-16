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
     contractUrl:'https://gamma-api.polymarket.com/markets/'+i,question:player+': Points O/U 18.5',player,metric,operator:'gt',dnpOutcome:'No',
     outcomes:['Yes','No'].map((outcome,j)=>({outcome,side:outcome.toLowerCase(),tokenId:''+i+j,line:18.5,
       minStake:2.57,maxStake:35.75,price:.50,feePerShare:.01,decimalPrice:1/.51,observedAt,sourceSeenAt}))});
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
   id:plan.choices.find(c=>c.market.kind===kind).id,stake:[40,30,30][i],probability:.55,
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
 assert.equal(plan.choices[0].minStake,3);assert.equal(plan.choices[0].maxStake,35);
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
 assert.equal(edition.positions.length,3);assert.equal(edition.cash,0);assert.equal(edition.bankroll,100);
 const p=edition.positions[2];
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
 assert.throws(()=>prepare({...c,markets:c.markets.slice(0,1)}),{code:'insufficient_fixtures'});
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
test('fails closed for invented quotes, invalid allocation, stake limits, repeated games and weak evidence',async()=>{
 for(const [edit,code] of [
   [a=>a.positions[0].id='C999','unknown_choice'],[a=>a.positions[0].line=4,'invalid_plan'],
   [a=>a.positions[0].stake=41,'invalid_allocation'],[a=>a.positions[2].stake=36,'invalid_stake'],
   [a=>a.positions[2].stake=2,'invalid_stake'],[a=>a.positions[0].probability=.1,'invalid_probability'],
   [a=>a.positions[0].probability=1.2,'invalid_probability'],[a=>a.positions[0].id=a.positions[1].id,'duplicate_game'],
   [a=>a.positions.length=1,'invalid_plan'],[a=>a.decision='pass','invalid_plan'],[a=>a.summary='Because','invalid_plan'],
   [a=>a.positions[0].reason='Get rich at https://example.com','invalid_plan']
 ]){
   const p=prepare(),a=picks(p);edit(a);await assert.rejects(run(p,a),{code,dispatched:true});
 }
});
test('response may finish after a quote expires but never after the selected game starts',async()=>{
 let calls=0;
 const ok=await run(prepare(),undefined,{now:()=>calls++?t+110000:t});
 assert.equal(ok.edition.capturedAt,iso(t));assert.equal(ok.edition.publishedAt,iso(t+110000));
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
 assert.equal(edition.positions.reduce((n,p)=>n+p.stake,0),100);assert.equal(edition.watchlist.length,1);
 assert.equal(edition.watchlist[0].marketId,'pm:14');assert.equal(edition.watchlist[0].probability,.49);
});
