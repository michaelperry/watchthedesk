import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareAstra,prepareIntraday} from './analyze.mjs';
import {bindPublicPosition} from './quotes.mjs';

const now=Date.parse('2026-12-16T20:00:00Z'),iso=offset=>new Date(now+offset).toISOString();
const scan=(markets,options={})=>prepareIntraday({markets,capturedAt:iso(-1000)},{now,slot:now,...options});
function market(i,kind='h2h',gameId=i){
 const fixtureId='game-'+gameId,startsAt=iso(3600000),league='nba',away='Away '+gameId,home='Home '+gameId;
 const source='https://site.api.espn.com/scoreboard',observedAt=iso(-5000),sourceSeenAt=iso(-6000);
 const game={fixtureId,league,espnEventId:String(gameId),date:startsAt,source,observedAt,
  teams:[{id:'10',name:away,side:'away',record:'15-8'},{id:'11',name:home,side:'home',record:'12-11'}]};
 const prop=kind==='player_prop',spread=kind==='spreads',player='Player '+i;
 const m={id:'pm:'+i,kind,fixtureId,startsAt,league,away,home,paperOnly:true,
  source:'Polymarket international',sourceUrl:'https://polymarket.com/event/'+i,
  contractUrl:'https://gamma-api.polymarket.com/markets/'+i,sourceSeenAt,expiresAt:iso(80000),
  rules:'Full game including overtime.',question:prop?player+': Points O/U 18.5':spread?'Spread: '+away+' (-2.5)':away+' vs '+home,
  evidence:{game},fee:{rate:.04,exponent:1},
  outcomes:(prop?['Over','Under']:[away,home]).map((outcome,j)=>({
   outcome,side:prop?outcome.toLowerCase():j?'home':'away',tokenId:String(i*10+j),line:prop?18.5:spread?j?2.5:-2.5:null,
   bid:.49,price:.5,feePerShare:.01,decimalPrice:1/.51,minStake:2.55,maxStake:58,observedAt,sourceSeenAt
  }))};
 if(prop){
  Object.assign(m,{player,operator:'gt',metric:'points',dnpOutcome:'Under'});
  m.evidence.player={playerId:String(i),team:home,availability:'not_listed',observedAt,
   sourceUrls:['https://www.espn.com/nba/player/gamelog/_/id/'+i],
   samples:Array.from({length:15},(_,j)=>({date:iso(-(j+1)*86400000),value:j%2?17:11}))};
 }
 return m;
}
function reference(m){
 const dk=structuredClone(m);
 Object.assign(dk,{id:'espn:'+dk.evidence.game.espnEventId+':'+dk.kind,source:'ESPN / DraftKings',sourceUrl:dk.evidence.game.source});
 dk.outcomes.forEach((o,i)=>Object.assign(o,{decimalPrice:i?1.5:3,americanOdds:i?-200:200}));
 return dk;
}
test('one eligible contract per market, both sides screened, exact identity retained for re-pricing',()=>{
 const p=market(1,'player_prop'),h=market(2),s=market(3,'spreads'),dk=reference(s);
 const {eligible,candidates}=scan([h,s,dk,p]);
 assert.deepEqual(eligible,{h2h:1,spreads:1,player_prop:1});
 assert.equal(candidates.length,3);
 const prop=candidates.find(c=>c.kind==='player_prop'),spread=candidates.find(c=>c.kind==='spreads');
 assert.equal(prop.selection,'Player 1 under 18.5 points');
 assert.equal(prop.side,'under');assert.equal(prop.tokenId,'11');
 assert.equal(prop.playerInfo.samples.length,12);assert.equal(p.evidence.player.samples.length,15);
 assert.equal(prop.stake,58);assert.equal(prop.probability,.642857);
 assert.match(prop.reason,/Screen only.*12 of 12/);assert.match(prop.risk,/DNP resolves to Under/);
 assert.equal(spread.side,'home');assert.match(spread.reason,/66.7%/);
 assert.equal(spread.selection,'Home 3 +2.5');
 for(const c of candidates){
  const m=[h,s,p].find(m=>m.id===c.marketId);
  assert.equal(c.game.fixtureId,m.fixtureId);
  assert.ok(Buffer.byteLength(JSON.stringify(c))<5000);
  assert.ok(bindPublicPosition(c,{id:m.id.slice(3),question:m.question,description:m.rules,gameStartTime:m.startsAt,
    sportsMarketType:m.metric||(m.kind==='h2h'?'moneyline':'spreads'),line:m.outcomes[0].line,
    outcomes:m.outcomes.map(o=>o.outcome),clobTokenIds:m.outcomes.map(o=>o.tokenId)}));
 }
});
test('mismatched comparison lines never provide false evidence, and minimum/maximum stakes are enforced',()=>{
 const s=market(1,'spreads'),dk=reference(s);
 dk.outcomes[0].line=-4.5;dk.outcomes[1].line=4.5;
 s.outcomes[0].minStake=100.01;s.outcomes[0].maxStake=120;s.outcomes[1].maxStake=13.78;
 const {candidates}=scan([s,dk]);
 assert.equal(candidates.length,1);assert.equal(candidates[0].side,'home');
 assert.equal(candidates[0].stake,13.78);assert.equal(candidates[0].probability,.5);
 assert.doesNotMatch(candidates[0].reason,/DraftKings/);
 s.outcomes[1].maxStake=5.8;
 assert.equal(scan([s,dk]).candidates[0].stake,5.8,'intraday capacity can still include fractional dollars');
 s.outcomes[1].maxStake=5;
 assert.equal(scan([s,dk]).candidates[0].stake,5);
 s.outcomes[1].maxStake=4.99;
 assert.equal(scan([s,dk]).eligible.spreads,0);
});
test('unaffordable minimums cannot crowd tradable markets out of the eight review slots',()=>{
 const markets=Array.from({length:12},(_,i)=>market(100+i));
 const first=new Set(scan(markets).candidates.map(p=>p.marketId));
 assert.equal(first.size,8);
 for(const m of markets)if(first.has(m.id))for(const o of m.outcomes)Object.assign(o,{minStake:100.20,maxStake:140});
 const {eligible,candidates}=scan(markets);
 assert.equal(eligible.h2h,4);assert.equal(candidates.length,4);
 assert.ok(candidates.every(p=>!first.has(p.marketId)&&p.stake===58));
 for(const o of markets[0].outcomes)Object.assign(o,{minStake:100,maxStake:140});
 assert.ok(scan([markets[0]]).candidates.some(p=>p.stake===100));
});
test('verified history and both books are mandatory; duplicates, held games and ESPN-only lines are excluded',()=>{
 const a=market(1,'player_prop'),b=market(2,'player_prop'),c=market(3),d=market(4),e=market(5),f=market(6),g=market(7),h=market(8);
 a.evidence.player.samples.length=4;b.evidence.player.availability='unavailable';
 c.outcomes[1].bid=.20;d.outcomes[0].observedAt=iso(-91000);
 g.fee.exponent=2;
 const result=scan([a,b,c,d,e,f,g,h,h,reference(d),null],{exclude:['pm:5'],excludedFixtures:['game-6']});
 assert.deepEqual(result,{eligible:{h2h:0,spreads:0,player_prop:0},candidates:[]});
 assert.throws(()=>prepareIntraday({markets:[market(9)],capturedAt:iso(-91000)},{now}),{code:'stale_prices'});
 assert.throws(()=>scan([],{limit:17}),{code:'invalid_scan'});
});
test('larger scans compare the exact matching side against signed desk estimates, without manufacturing an edge',()=>{
 const markets=Array.from({length:30},(_,i)=>market(i+1));
 const signal={event:'30',league:'nba',away:'10',home:'11',count:5,startsAt:markets[29].startsAt,awayProbability:.2};
 const plan=scan(markets,{limit:16,signals:[signal]});
 assert.equal(plan.candidates.length,16);assert.equal(plan.eligible.h2h,30);
 const [first]=plan.candidates;
 assert.equal(first.marketId,'pm:30');assert.equal(first.side,'home');
 assert.equal(first.probability,.5);
 for(const change of [{home:'10'},{event:'99'},{league:'nhl'},{count:2},{startsAt:iso(60000)}]){
   assert.deepEqual(scan(markets,{signals:[{...signal,...change}]}),scan(markets));
 }
 assert.deepEqual(scan([market(30,'spreads')],{signals:[signal]}),scan([market(30,'spreads')]));
});
test('the slate is re-ranked per slot with broad category coverage and rotating alternatives',()=>{
 const many=Array.from({length:36},(_,i)=>market(i+1,i%2?'h2h':'player_prop'));
 many.push(market(37,'spreads'),market(38,'player_prop',2));
 const a=scan(many),b=scan(many,{slot:now+900000});
 assert.deepEqual(a.eligible,{h2h:18,spreads:1,player_prop:19});
 assert.equal(a.candidates.length,8);assert.equal(new Set(a.candidates.map(c=>c.fixtureId)).size,8);
 assert.deepEqual(new Set(a.candidates.map(c=>c.kind)),new Set(['player_prop','h2h','spreads']));
 assert.deepEqual(scan(many.toReversed()),a);
 assert.notDeepEqual(a.candidates.map(c=>c.marketId),b.candidates.map(c=>c.marketId));
 assert.deepEqual(scan(many,{limit:0}),{eligible:a.eligible,candidates:[]});
 assert.equal(new Set(scan(many,{limit:3}).candidates.map(c=>c.kind)).size,3);
});
test('high volumes of alternate spreads leave two props and two winners, rotating distinct athletes and games',()=>{
 const m=Array.from({length:80},(_,i)=>market(100+i,'spreads'));
 for(let i=0;i<6;i++)m.push(market(i+1,'player_prop',500),market(i+11,'h2h'));
 const a=scan(m,{slot:0,limit:5}),b=scan(m,{slot:1,limit:5});
 for(const list of [a,b]){
  assert.equal(list.candidates.length,5);
  assert.equal(new Set(list.candidates.filter(c=>c.kind==='player_prop').map(c=>c.playerInfo.playerId)).size,2);
  assert.equal(new Set(list.candidates.filter(c=>c.kind==='h2h').map(c=>c.fixtureId)).size,2);
  assert.equal(list.candidates.filter(c=>c.kind==='spreads').length,1);
 }
 assert.notEqual(a.candidates[3].marketId,b.candidates[3].marketId);
 assert.notEqual(a.candidates[4].marketId,b.candidates[4].marketId);
});
test('skip impossible net returns, stale sides and normalized aliases of games already held',()=>{
 const m=market(123),[a,b]=m.outcomes;
 function reprice(o,price){
  const fee=.04*price*(1-price);
  Object.assign(o,{price,bid:price-.01,decimalPrice:1/(price+fee),feePerShare:fee,minStake:Math.ceil(500*(price+fee))/100});
 }
 reprice(a,.96);reprice(b,.05);
 assert.equal(scan([m]).candidates[0].side,'home','the cheap side has enough depth even at more than 30 shares');
 reprice(a,.84);reprice(b,.17);
 a.sourceSeenAt=iso(-91000);
 assert.equal(scan([m]).candidates[0].side,'home');
 for(const alias of ['nba-espn-123','espn:123','123',123])assert.equal(scan([m],{excludedFixtures:[alias]}).eligible.h2h,0);
 b.sourceSeenAt=iso(-91000);
 assert.equal(scan([m]).eligible.h2h,0);
});
test('exact matching evidence beats midpoint-only ties and a large favorite receives no automatic priority',()=>{
 const favorite=market(1),balanced=market(2),supported=market(3);
 for(const [j,o] of favorite.outcomes.entries()){
  const price=j?.16:.85,fee=.04*price*(1-price);
  Object.assign(o,{price,bid:price-.01,decimalPrice:1/(price+fee),feePerShare:fee,minStake:Math.ceil(500*(price+fee))/100});
 }
 assert.equal(scan([favorite,balanced],{slot:0,limit:1}).candidates[0].marketId,balanced.id);
 assert.equal(scan([favorite,balanced,supported,reference(supported)],{slot:0,limit:1}).candidates[0].marketId,supported.id);
});
test('the same line can change sides with fresh evidence, including exact threshold semantics',()=>{
 const p=market(1,'player_prop');
 p.outcomes.forEach(o=>o.line=18);p.evidence.player.samples.forEach(s=>s.value=18);
 assert.equal(scan([p]).candidates[0].side,'under');
 p.operator='gte';
 assert.equal(scan([p]).candidates[0].side,'over');
});
test('a verified NBA timing threshold never replaces the winning line in analysis',()=>{
 const p=market(1,'player_prop');
 p.outcomes.forEach((o,j)=>{o.outcome=j?'No':'Yes';o.side=o.outcome.toLowerCase();});
 Object.assign(p,{dnpOutcome:'No',sourceTriggerDiffers:true,sourceTriggerLine:21.5,rules:[
  'In the upcoming NBA game between Away 1 and Home 1, originally scheduled for Wednesday, December 16, 2026 at 4:00 PM ET (as of creation of the first market related to the event):',
  'This market will resolve to "Yes" if Player 1 scores more than 18.5 points during the game.',
  'This market will resolve to "No" if Player 1 scores 18.5 points or fewer during the game.',
  'The entire game including all overtime periods will be considered.',
  "If this market's outcome was definitively determined under its rules by the listed resolution sources before abandonment, that outcome will stand. Otherwise, the following no-result provisions apply. If the game is canceled, does not start by Wednesday, December 23, 2026, 11:59 PM ET, or is abandoned with no official result by that time, this market will resolve 50-50.",
  'If the player is listed as inactive or otherwise does not take the court at any point, the market will resolve "No".',
  'The resolution source will be the earlier of (1) Player 1 scoring more than 21.5 points during the game, based on the official NBA.com box score, and (2) the first official game book released by the NBA after the game concludes. Stat corrections after resolution is triggered will not count.'
 ].join('\n\n')});
 p.evidence.player.samples.forEach(s=>s.value=19);
 const r=scan([p]);
 assert.equal(r.eligible.player_prop,1);assert.equal(r.candidates[0].selection,'Player 1 over 18.5 points');
 assert.match(r.candidates[0].risk,/timing/);
 const opening=prepareAstra({capturedAt:iso(-1000),markets:[p,market(2)]},{day:'2026-12-16',now});
 assert.equal(opening.coverage.player_prop,1);assert.match(opening.prompt,/first official NBA game book/);
 p.rules=p.rules.replace('first official game book','unverified source');
 assert.equal(scan([p]).eligible.player_prop,0);
});
