import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gradeEdition} from './settle.mjs';

const now=Date.parse('2026-12-17T07:00:00Z'), startsAt='2026-12-17T02:00:00Z';
const fixtureId='nba-001', away='West River Otters',home='East Hill Hawks';
const game={fixtureId,league:'nba',date:startsAt,espnEventId:'225',teams:[
  {name:away,id:'7',side:'away'}, {name:home,id:'8',side:'home'}]};
const h2h={fixtureId,startsAt,game,away,home,kind:'h2h',side:'away',line:null,marketId:'espn:225:h2h'};
const spread={...h2h,kind:'spreads',line:-6,marketId:'espn:225:spreads'};
const player={...h2h,kind:'player_prop',player:'John Doe',playerInfo:{team:away,playerId:'77'},metric:'points',
 operator:'gt',side:'over',dnpOutcome:'Under',line:20.5,marketId:'espn:225:player_prop:77:points'};
const market={...player,marketId:'pm:92',contractUrl:'https://gamma-api.polymarket.com/markets/92',tokenId:'100'};
const contract={id:'92',gameStartTime:startsAt,closed:true,acceptingOrders:false,umaResolutionStatus:'resolved',
  sportsMarketType:'points',question:'John Doe: Points O/U 20.5',line:20.5,
  outcomes:'["Over","Under"]',outcomePrices:'["1","0"]',clobTokenIds:'["100","101"]'};
const result={header:{id:'225',competitions:[{id:'225',date:startsAt,status:{type:{completed:true,state:'post',name:'STATUS_FINAL'}},
 competitors:[{homeAway:'home',team:{id:'8',displayName:home},score:'101',winner:false},
 {homeAway:'away',team:{id:'7',displayName:away},score:'107',winner:true}]}]},
 boxscore:{players:[{team:{id:'7'},statistics:[{keys:['points','totalRebounds','threePointFieldGoalsMade-threePointFieldGoalsAttempted'],
 athletes:[{athlete:{id:'77',displayName:'John Doe'},didNotPlay:false,stats:['21','6','3-7']}]}]}]}};
async function run(positions,update=()=>{},at=now){
 const data={espn:structuredClone(result),gamma:structuredClone(contract),resolution:{}};
 const requests=[];update(data);
 const get=async(url,opts)=>{
  assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');assert.equal(opts.credentials,'omit');
  assert.equal(opts.body,undefined);assert.equal(opts.headers.Authorization,undefined);
  requests.push(url);
  const u=new URL(url);
  assert.ok(['site.api.espn.com','gamma-api.polymarket.com','data-api.polymarket.com'].includes(u.hostname));
  return Response.json(data[u.hostname==='site.api.espn.com'?'espn':u.hostname==='gamma-api.polymarket.com'?'gamma':'resolution']);
 };
 return {...await gradeEdition({positions},{now:at,get}),requests};
}
test('one final read grades signed lines, outright winners, and verified player statistics exactly once',async()=>{
 const data=await run([h2h,spread,player]);
 assert.equal(data.requests.length,1);
 assert.deepEqual(data.results.map(r=>r.result),['win','push','win']);
 assert.equal(data.results[2].actual,21);
 assert.equal(data.results[0].source,'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event=225');
 assert.ok(data.results.every(r=>r.gradedAt===new Date(now).toISOString()));
 assert.deepEqual((await run([{...spread,side:'home',line:5.5},{...h2h,side:'home'}])).results.map(r=>r.result),['loss','loss']);
 assert.equal((await run([{...spread,side:'home',line:6.5}])).results[0].result,'win');
});
test('the exact player ID, team, participation, over/under rule, and made threes are honored',async()=>{
 const picks=[{...player,metric:'threes',line:2.5},{...player,line:21,marketId:player.marketId+'-2'},
   {...player,line:21,operator:'gte',marketId:player.marketId+'-3'}];
 const x=await run(picks);
 assert.deepEqual(x.results.map(r=>[r.actual,r.result]),[[3,'win'],[21,'loss'],[21,'win']]);
 for(const edit of [r=>r.athlete.id='88',r=>r.athlete.displayName='Someone Else',r=>r.stats[0]='--',r=>r.didNotPlay=true]){
  const check=await run([player],d=>edit(d.espn.boxscore.players[0].statistics[0].athletes[0]));
  assert.equal(check.results.length,0);
 }
 const dnp=d=>Object.assign(d.espn.boxscore.players[0].statistics[0].athletes[0],{didNotPlay:true,stats:[]});
 assert.equal((await run([player],dnp)).results[0].result,'loss');
 assert.equal((await run([{...player,side:'under'}],dnp)).results[0].result,'win');
 assert.equal((await run([{...player,dnpOutcome:null}],dnp)).pending[0].reason,'dnp_rule_missing');
 const omitted=await run([player],d=>d.espn.boxscore.players=[]);
 assert.equal(omitted.pending[0].reason,'player_boxscore_missing');
});
test('only rushing plus receiving touchdowns count, no missing component is silently zero-filled',async()=>{
 const prop={...player,game:{...game,league:'nfl'},line:2,operator:'gte',metric:'two_plus_touchdowns',side:'yes'};
 const update=d=>{
  const competition=d.espn.header.competitions[0];competition.competitors[0].score='20';competition.competitors[1].score='27';
  d.espn.boxscore.players[0].statistics=['rushing','receiving','passing'].map(name=>({
    name,keys:['touchdowns'],labels:['TD'],athletes:[{athlete:{id:'77',displayName:'John Doe'},stats:[name==='passing'?'5':'1']}]}));
 };
 const check=await run([prop],update);
 assert.equal(check.results[0].actual,2);
 assert.equal((await run([prop],d=>{update(d);d.espn.boxscore.players[0].statistics.splice(1,1);})).pending[0].reason,'touchdown_components_missing');
});
test('hold postponed, live, ambiguous, conflicting and mismatched games, void explicit cancellation only',async()=>{
 for(const edit of [c=>c.date='2026-12-17T03:00:00Z',c=>c.id='222',c=>c.status.type.name='STATUS_POSTPONED',
  c=>c.status.type.completed=false,c=>c.competitors[0].team.id='12',c=>c.competitors[0].winner=true,
  c=>c.competitors[0].score='',c=>c.competitors.push(c.competitors[0])]){
  const x=await run([h2h],d=>edit(d.espn.header.competitions[0]));assert.equal(x.results.length,0);assert.equal(x.pending.length,1);
 }
 const canceled=await run([h2h],d=>d.espn.header.competitions[0].status.type.name='STATUS_CANCELED');
 assert.equal(canceled.results[0].result,'void');
 assert.equal((await run([h2h,h2h])).pending[0].reason,'duplicate_market');
 assert.equal((await run([h2h],()=>{},Date.parse(startsAt))).requests.length,0);
});
test('match an actual resolved binary contract, including reverse outcomes, signed spreads and payout orientation',async()=>{
 const x=await run([market]);assert.equal(x.results[0].result,'win');assert.equal(x.results[0].source,market.contractUrl);
 const y=await run([{...market,side:'under',tokenId:'101'}]);assert.equal(y.results[0].result,'loss');
 const team={...spread,marketId:'pm:92',contractUrl:market.contractUrl,tokenId:'101',line:-6.5};
 const z=await run([team],d=>Object.assign(d.gamma,{sportsMarketType:'spreads',question:'Spread: Hawks (+6.5)',outcomes:['Hawks','Otters'],line:6.5}));
 assert.equal(z.results[0].result,'loss');assert.equal(z.results[0].resolvedOutcome,'Hawks');
 const win=await run([{...team,kind:'h2h',line:null}],d=>Object.assign(d.gamma,{sportsMarketType:'moneyline',question:'Hawks vs. Otters',outcomes:['Hawks','Otters'],outcomePrices:[0,1]}));
 assert.equal(win.results[0].result,'win');
});
test('college winner aliases preserve the selected token at quote and final settlement',async()=>{
 const {bindPublicPosition}=await import('./quotes.mjs');
 for(const [league,away,home,labels] of [
  ['ncaam','UConn Huskies','Georgetown Hoyas',['Georgetown Hoyas','Connecticut Huskies']],
  ['ncaaf','Liberty Flames','New Mexico Lobos',['New Mexico','Liberty']],
  ['ncaaf','Stanford Cardinal','Oregon State Beavers',['Oregon State','Stanford']]]){
  const question=labels.join(' vs. ');
  const team={...h2h,league,away,home,question,marketId:'pm:92',contractUrl:market.contractUrl,tokenId:'101'};
  const resolved={...contract,sportsMarketType:'moneyline',question,outcomes:labels,outcomePrices:[0,1]};
  assert.equal(bindPublicPosition(team,resolved).tokenId,'101');
  assert.equal((await run([team],d=>d.gamma=resolved)).results[0].result,'win');
  for(const wrong of [{...team,tokenId:'100'},{...team,league:'nba'}]){
   assert.equal(bindPublicPosition(wrong,resolved),null);
   assert.equal((await run([wrong],d=>d.gamma=resolved)).results.length,0);
  }
 }
});
test('never substitute near-certain prices, an unresolved declaration, or a half-payout for settlement',async()=>{
 for(const patch of [{id:'817'},{closed:false},{umaResolutionStatus:'proposed'},{outcomePrices:[0.999,0.001]},
  {outcomePrices:['0.5','0.5']},{outcomePrices:[null,1]},{question:'Another Player: Points O/U 20.5'},
  {clobTokenIds:['101','100']},{line:19.5},{acceptingOrders:true}]){
  const x=await run([market],d=>Object.assign(d.gamma,patch));assert.equal(x.results.length,0);assert.equal(x.pending.length,1);
 }
 const blocked=await run([{...market,contractUrl:'https://example.com/market/92'}]);assert.equal(blocked.requests.length,0);
});
test('exact condition proof can settle a closed contract without a Gamma resolved marker',async()=>{
 const conditionId='0x'+'aa'.repeat(32);
 const x=await run([market],d=>{
  Object.assign(d.gamma,{umaResolutionStatus:null,conditionId,outcomePrices:null});
  d.resolution={data:[{condition_id:conditionId,status:'resolved',resolved_at:'2026-12-17T06:00Z',payouts:[0,1]}]};
 });
 assert.equal(x.requests.length,2);assert.equal(x.results[0].result,'loss');
 assert.equal(x.results[0].basis,'polymarket_resolution');
});
test('v2 millionth payouts require an exact, final, binary condition and the locked token',async()=>{
 const condition='0x'+'de'.repeat(32);
 const setup=(d,patch={})=>{
  Object.assign(d.gamma,{version:'v2',positionIds:['100','101'],conditionId:condition,umaResolutionStatus:null});
  d.resolution={data:[{condition_id:condition,status:'resolved',market_type:'BINARY',
   resolved_at:'2026-12-17T06:00Z',payouts:[1000000,0],...patch}]};
 };
 const win=await run([market],d=>setup(d));
 assert.equal(win.results[0].result,'win');
 assert.equal(win.results[0].source,'https://data-api.polymarket.com/v2/resolutions?condition='+condition);
 const loss=await run([market],d=>{setup(d,{payouts:['0','1000000']});d.gamma.outcomePrices=['0','1'];});
 assert.equal(loss.results[0].result,'loss');
 for(const patch of [{status:'proposed'},{market_type:'SCALAR'},{resolved_at:'2026-12-17T09:00Z'},
   {condition_id:'0x'+'ad'.repeat(32)},...[ [500000,500000],[1000000,1],[0,999999],[null,1000000],
     [0,1000000],[1000000,0,0],['1e6','0'] ].map(payouts=>({payouts}))]){
   assert.equal((await run([market],d=>setup(d,patch))).results.length,0);
 }
 const mismatch=await run([market],d=>{setup(d);d.gamma.positionIds.reverse();});
 assert.equal(mismatch.pending[0].reason,'contract_selection_mismatch');
 assert.equal((await run([market],d=>{d.gamma.outcomePrices=[1000000,0];})).results.length,0);
});
test('neutral-site reordering keeps scores and signed lines on the original team IDs',async()=>{
 const flip=d=>{
   const g=d.espn.header.competitions[0];g.neutralSite=true;
   g.competitors[0].homeAway='away';g.competitors[1].homeAway='home';return g;
 };
 const checked=await run([h2h,spread],flip);
 assert.deepEqual(checked.results.map(r=>[r.result,r.awayScore,r.homeScore]),[['win',107,101],['push',107,101]]);
 for(const edit of [g=>g.neutralSite=false,g=>g.competitors[0].team.id='99',
   g=>g.competitors[1].team.displayName='Unknown',g=>g.competitors[1].homeAway='away']){
   assert.equal((await run([h2h],d=>edit(flip(d)))).results.length,0);
 }
});
test('transient source failures leave only affected markets pending and do not mutate input',async()=>{
 const edition={positions:[h2h,market]},prior=structuredClone(edition);
 const x=await gradeEdition(edition,{get:async u=>{if(u.includes('espn.com'))throw Error('offline');return Response.json(contract);},now});
 assert.deepEqual(edition,prior);assert.equal(x.results[0].marketId,market.marketId);
 assert.equal(x.pending[0].reason,'espn_unavailable');
});

test('totals settle on the exact full-game condition and outcome only',async()=>{
 const question='Otters vs. Hawks: O/U 207.5';
 const rules='This market will resolve to "Over" if the Otters and Hawks combine to score 208 or more points in this game. If the combined total is less than 208, this market will resolve to "Under".';
 const total={...h2h,marketId:market.marketId,contractUrl:market.contractUrl,kind:'totals',side:'under',line:207.5,
   tokenId:'101',question,rules};
 const grade=(p,patch={})=>run([p],d=>Object.assign(d.gamma,{sportsMarketType:'totals',description:rules,question,line:207.5},patch));
 assert.equal((await grade(total)).results[0].result,'loss');
 assert.equal((await grade({...total,tokenId:'100',side:'over'})).results[0].result,'win');
 for(const change of [{line:206.5},{description:rules+' Modified'},{sportsMarketType:'points'},
   {clobTokenIds:['101','100']},{outcomes:['Under','Over']},{outcomePrices:[.5,.5]},{closed:false}])
   assert.equal((await grade(total,change)).results.length,0);
});
