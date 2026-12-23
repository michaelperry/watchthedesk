import {test} from 'node:test';
import assert from 'node:assert/strict';
import {captureMarkets,shortlistBooks,collectPlayerResearch,hasVerifiedPropTiming} from './markets.mjs';
const T=Date.parse('2026-12-16T18:40:00Z'),iso=t=>new Date(t).toISOString();
const f={id:'game1',league:'NBA',away:'West River Otters',home:'East Hill Hawks',startsAt:iso(T+18000000)};
const base={active:true,closed:false,acceptingOrders:true,enableOrderBook:true,gameStartTime:f.startsAt,endDate:f.startsAt,
 feeSchedule:{rate:.035,exponent:1},feesEnabled:true,description:'Official full game result.',outcomes:['Hawks','Otters']};
const ml={...base,id:'10',sportsMarketType:'moneyline',clobTokenIds:'["100","101"]',question:'Otters vs Hawks'};
const spread={...base,id:'20',sportsMarketType:'spreads',line:3.5,question:'Spread: Otters (-3.5)',clobTokenIds:['200','201']};
const prop={...base,id:'30',sportsMarketType:'points',line:20.5,question:'Test Player: Points O/U 20.5',positionIds:['300','301'],version:'v2',
 outcomes:['Over','Under'],description:'This market will resolve to "Over" if Test Player records more than 20.5 points, and to "Under" if Test Player records 20.5 points or fewer.\n\nIf the player does not participate, this market will resolve to "Under".'};
const events=[{id:'nba-001',slug:'sample',teams:[{name:f.home},{name:f.away}],markets:[ml,spread]},
 {id:'prop-001',slug:'sample-props',parentEventId:'nba-001',markets:[prop]}];
const competitors=[{team:{displayName:f.home,id:'1'},homeAway:'home'},{team:{displayName:f.away,id:'2'},homeAway:'away'}];
const odds={provider:{name:'DraftKings'},homeTeamOdds:{team:competitors[0].team},awayTeamOdds:{team:competitors[1].team},
 moneyline:{home:{close:{odds:'-133'}},away:{close:{odds:'+110'}}},
 pointSpread:{home:{close:{odds:'-110',line:'-3.5'}},away:{close:{odds:'-105',line:'+3.5'}}}};
const espn={id:'902',date:f.startsAt,status:{type:{state:'pre',name:'STATUS_SCHEDULED'}},competitions:[{competitors,odds:[odds]}]};
const responses=()=>({events:structuredClone(events),espn:structuredClone(espn)});
test('winner-only discovery binds exact college aliases, rejects duplicate listings and never prices a catalog entry',async()=>{
 for(const [league,away,home,labels] of [
  ['ncaam','SE Louisiana Lions','UConn Huskies',['Connecticut Huskies','Southeastern Louisiana Lions']],
  ['ncaaf','Louisiana Ragin\' Cajuns','Jacksonville State Gamecocks',['Jacksonville State','Louisiana']]]){
  const game={...f,id:league+'-espn-902',league,away,home,espnEventId:'902',homeTeamId:'1',awayTeamId:'2'};
  const event=structuredClone(espn);
  for(const c of event.competitions[0].competitors)c.team.displayName=game[c.homeAway];
  const money={...ml,outcomes:labels};
  const scan=async(markets,teams=labels)=>captureMarkets({fixtures:[game],winnersOnly:true,clock:()=>T,get:async url=>{
    if(url.includes('scoreboard'))return Response.json({events:[event]});
    assert.ok(url.includes('gamma-api.polymarket.com/events'));
    assert.ok(Date.parse(new URL(url).searchParams.get('start_time_max'))>Date.parse(game.startsAt));
    return Response.json([{id:'92',slug:'game',teams:teams.map(name=>({name})),markets}]);
  }});
  const {listings,coverage}=await scan([money,spread,prop]);
  assert.equal(coverage.requests,2);assert.equal(listings.length,1);
  assert.equal(listings[0].fixtureId,game.id);assert.equal(listings[0].price,undefined);
  assert.deepEqual(listings[0].outcomes,[{side:'home',tokenId:'100'},{side:'away',tokenId:'101'}]);
  assert.equal((await scan([money,{...money,id:'11',clobTokenIds:['104','105']}])).listings.length,0);
  assert.equal((await scan([{...money,outcomes:[labels[0],labels[1]+' Tech']}])).listings.length,0);
  assert.equal((await scan([{...money,gameStartTime:iso(T+18100000)}])).listings.length,0);
 }
});
async function run({change=()=>{},updateBooks=b=>b,fixtures=[f],badFeed=false,offline=false,age=false,snapshots=false,intraday=null,playerLog}={}){
 const d=responses();change(d);const requests=[];
 const get=async(url,init={})=>{
  const u=new URL(url);requests.push([u.host,u.pathname,init.method||'GET']);
  if(offline)throw Error('no network');
  if(u.host==='gamma-api.polymarket.com')return Response.json(badFeed?{data:null}:{data:d.events,pagination:{hasMore:false}});
  if(u.pathname.endsWith('/scoreboard'))return Response.json({events:[d.espn]},{headers:age?{'Age':'600'}:{}});
  if(u.pathname.endsWith('/roster')){
   const id=u.pathname.split('/').at(-2);
   return Response.json({team:{id},season:{year:2027},athletes:id==='2'?[{id:'601',displayName:'Test Player'}]:[]});
  }
  if(u.pathname.endsWith('/summary'))return Response.json({injuries:[]});
  if(u.pathname.endsWith('/gamelog')&&playerLog)return Response.json(playerLog);
  if(u.pathname.endsWith('/gamelog'))return Response.json({names:['points','minutes'],events:{'1':{gameDate:iso(T-86400000)},'2':{gameDate:iso(T+86400000)},'3':{gameDate:iso(T-172800000)}},seasonTypes:[{displayName:'Regular Season',categories:[{type:'event',events:[{eventId:'1',stats:[23,30]},{eventId:'2',stats:[99,35]},{eventId:'3',stats:[0,9]}]}]}]});
  if(u.pathname==='/books'){
   const books=JSON.parse(init.body).map(({token_id},i)=>({asset_id:token_id,timestamp:String(T-5000),min_order_size:'5',asks:[{price:i%2?'.51':'.52',size:'500'}],bids:[{price:'.49',size:'500'}]}));
   const result=updateBooks(books);
   return result instanceof Response?result:Response.json(result);
  }
  throw Error('unexpected endpoint');
 };
 const result=await captureMarkets({fixtures,clock:()=>T,get,intraday});
 assert.ok(requests.every(([host,path,method])=>['site.api.espn.com','site.web.api.espn.com','gamma-api.polymarket.com','clob.polymarket.com'].includes(host)&&(method==='GET'||method==='POST'&&path==='/books')));
 return {...result,pm:result.markets.filter(x=>x.source==='Polymarket international'),espn:result.markets.filter(x=>x.source==='ESPN / DraftKings')};
}
test('intraday props can cost above $10 but must fit the daily budget before research',async()=>{
 const deep=await run({intraday:{slot:T},updateBooks:books=>books.map(b=>({...b,min_order_size:'20'}))});
 assert.equal(deep.coverage.props.requestedPlayers,1);
 const x=await run({intraday:{slot:T},updateBooks:books=>books.map(b=>({...b,min_order_size:'250'}))});
 assert.equal(x.coverage.props.researchExclusions.no_intraday_fill,1);
 assert.equal(x.coverage.props.requestedPlayers,0);assert.equal(x.coverage.props.researchRequests,0);
});
test('exact event, opposite sides, fee-adjusted visible depth and confirmed roster/game logs',async()=>{
 const x=await run();assert.equal(x.pm.length,3);assert.equal(x.espn.length,2);
 const winner=x.pm.find(m=>m.kind==='h2h'),line=x.pm.find(m=>m.kind==='spreads'),p=x.pm.find(m=>m.kind==='player_prop');
 assert.deepEqual(winner.outcomes.map(o=>o.side),['home','away']);assert.deepEqual(line.outcomes.map(o=>o.line),[3.5,-3.5]);
 assert.equal(p.player,'Test Player');assert.equal(p.metric,'points');assert.equal(p.dnpOutcome,'Under');assert.equal(p.operator,'gt');
 assert.deepEqual(p.evidence.player.samples.map(s=>s.value),[23,0]);assert.equal(p.evidence.player.team,f.away);
 assert.deepEqual(p.outcomes.map(o=>o.line),[20.5,20.5]);assert.equal(p.outcomes[0].price,.52);assert.equal(p.outcomes[0].decimalPrice,1/(.52+.035*.52*.48));
 assert.equal(p.outcomes[0].minStake,2.65);assert.equal(p.outcomes[0].maxStake,264.36);
 assert.equal(p.sourceSeenAt,iso(T-5000));assert.equal(p.expiresAt,iso(T+120000));
 assert.equal(x.espn[0].timeBasis,'observed_on_espn');assert.equal(x.espn[0].providerUpdatedAt,null);
 assert.equal(x.espn[0].outcomes[0].decimalPrice,2.1);assert.equal(x.espn[0].outcomes[1].decimalPrice,1+100/133);
});
test('full NBA form is intraday-only and requires twenty recent same-team appearances',async()=>{
 const rows=Array.from({length:20},(_,i)=>({eventId:String(2000+i),stats:[i,20+i]}));
 const playerLog={names:['points','minutes'],events:Object.fromEntries(rows.map((x,i)=>[x.eventId,
  {gameDate:iso(T-(i+1)*86400000),team:{id:'2'}}])),
  seasonTypes:[{displayName:'Regular Season',categories:[{type:'event',events:rows}]}]};
 const evidence=async opts=>(await run({playerLog,intraday:{study:1},...opts})).pm.find(x=>x.kind==='player_prop').evidence.player;
 const full=await evidence();
 assert.equal(full.samples.length,20);
 assert.equal(full.form20.rows.length,20);
 assert.deepEqual(full.form20.rows[0],[T-86400000,0,20]);
 assert.equal(full.form20.eventId,'902');
 assert.equal((await evidence({intraday:{}})).form20,undefined);
 const shots=structuredClone(playerLog);
 shots.names.push('fieldGoalsAttempted','threePointFieldGoalsAttempted','freeThrowsAttempted');
 shots.seasonTypes[0].categories[0].events[0].stats.push(16,5,3);
 const form=(await evidence({playerLog:shots})).form20;
 assert.deepEqual(form.attempts[0],[16,5,3]);
 assert.deepEqual(form.attempts[1],[null,null,null]);
 assert.equal(form.games[0],'2000');
 assert.equal((await evidence({intraday:null})).form20,undefined);
 for(const edit of [v=>v.events[2012].team.id='3',v=>v.events[2019].gameDate=iso(T-62*86400000),
  v=>v.events[2000].gameDate=iso(T-3600000),v=>v.seasonTypes[0].categories[0].events.pop()]){
  const copy=structuredClone(playerLog);edit(copy);
  assert.equal((await evidence({playerLog:copy})).form20,undefined);
 }
});
test('missing rule, name, DNP terms or wrong threshold excludes the prop',async()=>{
 for(const edit of [p=>p.description='',p=>p.question='Different Player: Points O/U 20.5',p=>p.line=19.5,p=>p.description=p.description.split('\n')[0],p=>p.description=p.description.replaceAll('20.5','21.5')]){
  const r=await run({change:d=>edit(d.events[1].markets[0])});assert.equal(r.pm.length,2);assert.ok(!r.pm.some(m=>m.kind==='player_prop'));
 }
});
test('mismatched dates, teams, ambiguous schedule IDs, starts and cancellations are rejected',async()=>{
 for(const opts of [{fixtures:[f,{...f,id:'g2'}]},{fixtures:[f,f]},{fixtures:[{...f,startsAt:iso(T+18000000+60000)}]},{fixtures:[{...f,away:'Incorrect Team'}]},{fixtures:[{...f,startsAt:iso(T+120000)}]},{change:d=>d.espn.status.type.name='STATUS_POSTPONED'}]){
  assert.equal((await run(opts)).markets.length,0);
 }
});
test('one missing leg, stale state, crossed bids, insufficient depth or duplicate token removes the entire pair',async()=>{
 for(const fn of [a=>a.filter(x=>x.asset_id!=='300'),a=>[...a,a.find(x=>x.asset_id==='300')],a=>{a.find(x=>x.asset_id==='300').timestamp=String(T-310000);return a;},a=>{a.find(x=>x.asset_id==='300').timestamp=String(T+1000);return a;},a=>{a.find(x=>x.asset_id==='300').bids[0].price='.90';return a;},a=>{a.find(x=>x.asset_id==='300').asks[0].size='1';return a;}]){
  const r=await run({updateBooks:fn});assert.equal(r.pm.length,2);assert.ok(!r.pm.some(m=>m.kind==='player_prop'));
 }
});
test('joins and lines are exact, unknown fees, unpaired prices and stale HTTP state fail closed',async()=>{
 const {pm,espn}=await run({change:d=>{d.events[0].markets[0].feeSchedule=undefined;d.events[0].markets[1].line=6.5;
  d.espn.competitions[0].odds[0].moneyline.home.close.odds=null;d.espn.competitions[0].odds[0].pointSpread.away.close.line='-3.5';}});
 assert.equal(pm.length,1);assert.equal(espn.length,0);
 const stale=await run({age:true});assert.equal(stale.espn.length,0);assert.equal(stale.pm.at(-1).evidence.player,null);
});
test('a failed source only removes that source, and zero evidence never creates mock prices',async()=>{
 const fallback=await run({badFeed:true});assert.equal(fallback.pm.length,0);assert.equal(fallback.espn.length,2);assert.deepEqual(fallback.coverage.incompleteLeagues,['nba']);
 const none=await run({offline:true});assert.equal(none.markets.length,0);assert.equal(none.coverage.failedReads,none.coverage.requests);
});
test('book quota prioritizes distinct players in near games and keeps distant and team coverage',()=>{
 const fixtures=Array.from({length:22},(_,i)=>({fixtureId:'fixture'+i}));
 const teams=fixtures.flatMap(({fixtureId})=>Array.from({length:12},(_,i)=>({kind:i?'spreads':'h2h',id:fixtureId+'t'+i,fixtureId,volume:900-i})));
 const props=fixtures.flatMap(({fixtureId},i)=>Array.from({length:60},(_,j)=>({
   kind:'player_prop',id:fixtureId+'p'+j,fixtureId,player:'Athlete '+(j<25?'Common':j),volume:j<25?500:100,
   hints:{bid:.5,ask:.52,liquidity:90},startsAt:iso(T+(i<9?8:48)*3600000)
 })));
 const deep=shortlistBooks([...teams,...props],fixtures,T,800);
 assert.equal(deep.length,800);assert.equal(new Set(deep.map(m=>m.id)).size,800);
 assert.equal(shortlistBooks([...teams,...props],fixtures,T,5000).length,teams.length+props.length);
 const all=shortlistBooks([...teams,...props],fixtures,T);
 assert.equal(all.length,240);assert.equal(new Set(all.map(m=>m.id)).size,240);
 const shortlisted=all.filter(m=>m.kind==='player_prop');
 assert.equal(shortlisted.length,192);
 assert.equal(new Set(shortlisted.map(m=>m.fixtureId+'-'+m.player)).size,192);
 assert.equal(shortlisted.filter(m=>Date.parse(m.startsAt)<T+86400000).length,154);
 assert.equal(new Set(all.filter(m=>m.kind!=='player_prop').map(m=>m.fixtureId+m.kind)).size,44);
 const illiquid=props.map(m=>({...m,volume:1e10,hints:{bid:0,ask:1,liquidity:0},id:m.id+'-thin'}));
 assert.ok(!shortlistBooks([...illiquid,...props,...teams],fixtures,T).some(m=>m.id.endsWith('-thin')));
});
function manyProps(n){
 return d=>{
  const original=d.events[1].markets[0];
  d.events[1].markets=Array.from({length:n},(_,i)=>({...original,id:String(100000+i),
   positionIds:[String(200000+2*i),String(200001+2*i)],bestBid:.48,bestAsk:.51}));
 };
}
test('up to 4,000 complete market pairs per scan, including valid props outside the old 800-market limit',async()=>{
 const sizes=[],tokens=new Set();
 const got=await run({change:manyProps(4100),updateBooks:books=>{
  sizes.push(books.length);
  for(const book of books){
   assert.ok(!tokens.has(book.asset_id));tokens.add(book.asset_id);
   if(Number(book.asset_id)>=200000&&book.asset_id!=='202000'&&book.asset_id!=='202001')book.timestamp=String(T-310000);
  }
  return books;
 }});
 assert.equal(got.coverage.bookReads,16);assert.equal(sizes.length,16);
 assert.ok(sizes.every(n=>n===500));assert.equal(tokens.size,8000);
 assert.equal(got.coverage.excluded.discovery_shortlist,102);
 assert.equal(got.coverage.props.books,3998);
 assert.equal(got.coverage.props.bookExclusions.stale,3997);
 assert.equal(got.coverage.props.requestedPlayers,1);
 assert.deepEqual(got.pm.map(m=>m.id).sort(),['pm:10','pm:101000','pm:20']);
 assert.equal(got.pm.find(m=>m.kind==='player_prop').evidence.player.playerId,'601');
});
test('oversized bulk requests split only on explicit 413, and a missing page cannot erase subsequent books',async()=>{
 const sizes=[];
 const split=await run({change:manyProps(350),updateBooks:books=>{
  sizes.push(books.length);
  if(books.length>100)return new Response('',{status:413});
  return books;
 }});
 assert.equal(sizes[0],500);assert.ok(sizes.slice(1).every(n=>n<=100&&n%2===0));
 assert.equal(split.coverage.bookReads,9);assert.equal(split.coverage.excluded.book_batch_size_rejected,1);
 assert.equal(split.coverage.props.priced,350);assert.equal(split.pm.length,352);
 const attempts=[];
 const partial=await run({change:manyProps(300),updateBooks:books=>{
  attempts.push(books.length);if(attempts.length===1)throw Error('transient timeout');
  return books;
 }});
 assert.deepEqual(attempts,[500,104]);assert.equal(partial.coverage.excluded.book_read_failed,1);
 assert.equal(partial.coverage.props.priced,52);assert.equal(partial.coverage.props.bookExclusions.missing,248);
});
test('declared market condition must match both book sides, and suspended props stay out',async()=>{
 const condition='0x'+'ab'.repeat(32);
 const change=d=>{d.events[1].markets[0].conditionId=condition;};
 for(const market of [undefined,'0x'+'cd'.repeat(32),condition]){
  const result=await run({change,updateBooks:books=>books.map(b=>({...b,market:b.asset_id==='300'?market:condition}))});
  assert.equal(result.coverage.props.priced,Number(market===condition));
  if(market!==condition)assert.equal(result.coverage.props.bookExclusions.condition_mismatch,1);
 }
 const halted=await run({change:d=>{d.events[1].markets[0].suspended=true;}});
 assert.equal(halted.coverage.props.books,0);assert.equal(halted.coverage.excluded.closed_or_live,1);
});
test('a marginal quote may be displayed, but does not consume a game-log slot past the analysis cutoff',async()=>{
 const result=await run({updateBooks:books=>books.map(b=>({...b,timestamp:String(T-260000)}))});
 assert.equal(result.coverage.props.priced,1);assert.equal(result.coverage.props.requestedPlayers,0);
 assert.equal(result.coverage.props.researchExclusions.near_expiry,1);
 assert.equal(result.coverage.props.researchRequests,0);assert.equal(result.coverage.playerMarketsWithHistory,0);
});
function nbaTrigger(d){
 const p=d.events[1].markets[0];
 p.outcomes=['Yes','No'];
 p.description=[
  'In the upcoming NBA game between Otters and Hawks, originally scheduled for Wednesday, December 16, 2026 at 6:40 PM ET (as of creation of the first market related to the event):',
  'This market will resolve to "Yes" if Test Player scores more than 20.5 points during the game.',
  'This market will resolve to "No" if Test Player scores 20.5 points or fewer during the game.',
  'The entire game including all overtime periods will be considered.',
  "If this market's outcome was definitively determined under its rules by the listed resolution sources before abandonment, that outcome will stand. Otherwise, the following no-result provisions apply. If the game is canceled, does not start by Friday, December 18, 2026, 11:59 PM ET, or is abandoned with no official result by that time, this market will resolve 50-50.",
  'If the player is listed as inactive or otherwise does not take the court at any point, the market will resolve "No".',
  'The resolution source will be the earlier of (1) Test Player scoring more than 23.5 points during the game, based on the official NBA.com box score, and (2) the first official game book released by the NBA after the game concludes. Stat corrections after resolution is triggered will not count.'
 ].join('\n\n');
 return p;
}
test('an exact higher immediate NBA trigger preserves the actual winning threshold and official final-game fallback',async()=>{
 const result=await run({change:nbaTrigger});
 const row=result.pm.find(m=>m.kind==='player_prop');
 assert.ok(hasVerifiedPropTiming(row));assert.equal(row.sourceTriggerDiffers,true);assert.equal(row.sourceTriggerLine,23.5);
 assert.deepEqual(row.outcomes.map(o=>[o.side,o.line]),[['yes',20.5],['no',20.5]]);
 assert.equal(result.coverage.props.verifiedLaterTriggers,1);
 assert.equal(result.coverage.props.requestedPlayers,1);assert.equal(row.evidence.player.playerId,'601');
 for(const changed of [{sourceTriggerLine:24.5},{league:'nfl'},{player:'Other Player'},{dnpOutcome:'Yes'},
   {metric:'rebounds'},{away:'South Otters Club'},{question:'Test Player: Points O/U 21.5'},
   {source:'ESPN / DraftKings'},{contractUrl:'https://gamma-api.polymarket.com/markets/99'},
   {startsAt:iso(Date.parse(f.startsAt)+60000)},{outcomes:row.outcomes.map(x=>({...x,line:23.5}))}]){
  assert.equal(hasVerifiedPropTiming({...row,...changed}),false);
 }
});
test('higher source trigger exceptions cannot admit a different metric, source, player, date or extra rule',async()=>{
 for(const [before,after] of [
  ['23.5 points','23.5 rebounds'],['Test Player scoring','Another Player scoring'],
  ['NBA.com box score','third-party box score'],['official game book','estimated game book'],
  ['Otters and Hawks','Bears and Hawks'],['6:40 PM','6:41 PM'],['scores 20.5 points','scores 20.5 assists'],
  ['will not count.','will not count. A tie will resolve Yes.'],['all overtime periods','no overtime periods']
 ]){
  const result=await run({change:d=>{const p=nbaTrigger(d);p.description=p.description.replace(before,after);}});
  assert.equal(result.coverage.props.researchExclusions.unverified_resolution_trigger,1,before);
  assert.equal(result.coverage.playerMarketsWithHistory,0);assert.equal(result.coverage.props.researchRequests,0);
 }
 for(const [before,after] of [['23.5 points','19.5 points'],['scores 20.5 points','scores 21.5 points']]){
  const r=await run({change:d=>{const p=nbaTrigger(d);p.description=p.description.replace(before,after);}});
  assert.equal(r.coverage.props.books,0);assert.equal(r.coverage.props.researched,0);
 }
});
test('multiple priced props share one player-game research slot and one log read',async()=>{
 const x=await run({change:d=>{
  const original=d.events[1].markets[0];
  d.events[1].markets=Array.from({length:35},(_,i)=>({...original,id:String(9000+i),positionIds:[String(400+2*i),String(401+2*i)]}));
 }});
 assert.equal(x.coverage.props.books,35);
 assert.equal(x.coverage.props.requestedPlayers,1);assert.equal(x.coverage.props.researched,1);
 assert.equal(x.coverage.props.researchRequests,4);
 assert.equal(x.coverage.playerMarketsWithHistory,35);
});
test('Los Angeles aliases retain exact game identity and reject a different start or fixture',async()=>{
 const fixture={league:'nba',espnEventId:'100',fixtureId:'match',date:iso(T+3600000),teams:[{name:'LA Lakers',id:'1'},{name:'Boston Celtics',id:'2'}]};
 const request={league:'nba',playerName:'Test Player',teamNames:['Los Angeles Lakers','Boston Celtics'],fixtureId:'match',startsAt:fixture.date,marketId:'100',stat:'points'};
 const r=await collectPlayerResearch([fixture],[request,{...request,fixtureId:'other'},{...request,startsAt:iso(T+3610000)}],async()=>new Response('',{status:404}),T);
 assert.equal(r.coverage.matchedFixtures,1);assert.equal(r.coverage.failureCounts.fixture_not_matched,2);
 assert.equal(r.coverage.failureCounts.roster_unavailable,1);
});

test('intraday research skips held games and reserved markets before player lookups, while still checking both books',async()=>{
 for(const intraday of [{excludedFixtures:['nba-espn-902']},{excludedFixtures:['game1']},{exclude:['pm:30']}]){
  const r=await run({intraday});
  assert.equal(r.coverage.props.books,1);
  assert.equal(r.coverage.props.researchExclusions.already_covered,1);
  assert.equal(r.coverage.props.requestedPlayers,0);
  assert.equal(r.coverage.props.researchRequests,0);
 }
 const r=await run({intraday:{excludedFixtures:['nba-espn-903'],exclude:['pm:31']}});
 assert.equal(r.coverage.props.requestedPlayers,1);
 const stale=await run({intraday:{},updateBooks:b=>b.map(x=>({...x,timestamp:String(T-100000)}))});
 assert.equal(stale.coverage.props.researchExclusions.no_intraday_fill,1);
 assert.equal(stale.coverage.props.requestedPlayers,0);
});

test('verified half-point game totals require matching teams, both outcomes and written payout thresholds',async()=>{
 const total={...base,id:'40',sportsMarketType:'totals',line:211.5,question:'Otters vs. Hawks: O/U 211.5',
   outcomes:['Over','Under'],clobTokenIds:['400','401'],
   description:'This market will resolve to "Over" if the Otters and Hawks combine to score 212 or more points in this game. If the combined total is less than 212, this market will resolve to "Under".'};
 const scan=async patch=>(await run({change:d=>d.events[0].markets.push({...total,...patch})})).pm.filter(p=>p.kind==='totals');
 const [m]=await scan({});
 assert.deepEqual(m.outcomes.map(o=>[o.side,o.line,o.tokenId]),[['over',211.5,'400'],['under',211.5,'401']]);
 for(const patch of [{question:'Otters vs. Bears: O/U 211.5'},{line:212.5},{outcomes:['Yes','No']},
   {description:total.description.replace('less than 212','less than 215')},{description:total.description.replace('Otters','Others')},
   {question:'1H Otters vs. Hawks: O/U 211.5'}])assert.deepEqual(await scan(patch),[]);
});

test('the paired research path recognizes the current ESPN provider without changing any control market',async()=>{
 const change=d=>{d.espn.competitions[0].odds[0].provider={id:'100',name:'Draft Kings'};};
 const ordinary=await run({change,intraday:{slot:T}});
 const compared=await run({change,intraday:{slot:T,study:1}});
 assert.deepEqual(compared.markets,ordinary.markets);
 assert.deepEqual(compared.coverage,ordinary.coverage);
 assert.equal(ordinary.studyPrices,undefined);
 assert.equal(ordinary.espn.length,0);
 assert.deepEqual(compared.studyPrices.map(m=>m.kind),['h2h','spreads']);
 for(const invalidate of [
   row=>row[0].provider.id='101',
   row=>row[0].provider.name='Other',
   row=>row[0].awayTeamOdds.team={...row[0].awayTeamOdds.team,id:'404'},
   row=>row.push(structuredClone(row[0])),
   row=>row[0].homeTeamOdds.team={...row[0].homeTeamOdds.team,displayName:'Unrelated'}
 ]){
   const out=await run({change:d=>{change(d);invalidate(d.espn.competitions[0].odds);},intraday:{slot:T,study:1}});
   assert.deepEqual(out.studyPrices,[]);
 }
});
