import {test} from 'node:test';
import assert from 'node:assert/strict';
import {captureMarkets,shortlistBooks,collectPlayerResearch} from './markets.mjs';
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
async function run({change=()=>{},updateBooks=b=>b,fixtures=[f],badFeed=false,offline=false,age=false,snapshots=false}={}){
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
  if(u.pathname.endsWith('/gamelog'))return Response.json({names:['points','minutes'],events:{'1':{gameDate:iso(T-86400000)},'2':{gameDate:iso(T+86400000)},'3':{gameDate:iso(T-172800000)}},seasonTypes:[{displayName:'Regular Season',categories:[{type:'event',events:[{eventId:'1',stats:[23,30]},{eventId:'2',stats:[99,35]},{eventId:'3',stats:[0,9]}]}]}]});
  if(u.pathname==='/books'){
   const books=JSON.parse(init.body).map(({token_id},i)=>({asset_id:token_id,timestamp:String(T-5000),min_order_size:'5',asks:[{price:i%2?'.51':'.52',size:'500'}],bids:[{price:'.49',size:'500'}]}));
   return Response.json(updateBooks(books));
  }
  throw Error('unexpected endpoint');
 };
 const result=await captureMarkets({fixtures,clock:()=>T,get});
 assert.ok(requests.every(([host,path,method])=>['site.api.espn.com','site.web.api.espn.com','gamma-api.polymarket.com','clob.polymarket.com'].includes(host)&&(method==='GET'||method==='POST'&&path==='/books')));
 return {...result,pm:result.markets.filter(x=>x.source==='Polymarket international'),espn:result.markets.filter(x=>x.source==='ESPN / DraftKings')};
}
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
 const deep=shortlistBooks([...teams,...props],fixtures,T,5000);
 assert.equal(deep.length,800);assert.equal(new Set(deep.map(m=>m.id)).size,800);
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
