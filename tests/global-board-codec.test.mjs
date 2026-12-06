import test from 'node:test';
import assert from 'node:assert/strict';
import {buildGlobalBoard,createGlobalBoardBuilder,decodeGlobalMarket,decodeGlobalValue,encodeGlobalTemplate,decodeGlobalTemplate,partitionGlobalBoard,resolveGlobalOptions} from '../lib/global-board-codec.mjs';
import {fill,sizingFor} from '../lib/desk-scenario.mjs';

const date='2026-12-06T21:00:00.000Z',observedAt='2026-12-05T20:00:00.000Z',source='https://www.espn.com/nfl/game/_/gameId/123',log='https://site.web.api.espn.com/apis/common/v3/sports/football/nfl/athletes/1/gamelog?season=2026';
function packet(index=0,{count=1,stake=100}={}){
 const name='Exact Player '+index,player={id:'p'+index,league:'nfl',playerId:String(index),playerName:name,teamName:'Away Team',teamId:'1',season:2026,observedAt,sources:[source,log],availability:'unknown',games:[{date:'2026-11-30T01:00:00Z',stats:{yards:0,touchdowns:null},statsProvenance:{yards:{source:log,observedAt}}},{date:'2026-11-22T18:00:00Z',stats:{yards:34},opponent:'Home Team'},{date:'2026-11-15T18:00:00Z',stats:null},{date:'2026-11-08T18:00:00Z'}],nflverse:{sampleBasis:'Verified completed participation games',observedCounts:{targets:1},meanObservedPerGame:{targets:0}}};
 const quotes=Array.from({length:count},(_,n)=>['Yes','No'].map((outcome,i)=>({tokenId:`t${index}-${n}-${i}`,marketId:`market${index}-${n}`,event:'Away Team at Home Team',question:`${name}: Receiving Yards O/U ${20.5+n}`,outcome,kind:'Player props',sportsMarketType:'receiving_yards',league:'nfl',startsAt:date,endDate:date,teamNames:['Away Team','Home Team'],url:`https://polymarket.com/event/example-${index}-${n}`,rules:`If ${name} records more than ${20.5+n} receiving yards, resolve Yes.\nSource trigger: ${24.5+n}; December 6, 2026.\nSigned -3.5, under .5; zero 0; unicode — ${name}. DNP resolves No.`,resolutionSource:'https://www.nfl.com/',prop:{playerName:name,line:20.5+n,sourceTriggerLine:24.5+n,stat:'receiving_yards',operator:'gt',dnpOutcome:'No'},propSample:{games:1,smallSample:true,note:'Descriptive sample, not calibrated',recentValues:[{date:'2026-11-30T01:00:00Z',value:0}],observedYesRate:0},playerEvidenceId:player.id,matchedSources:[source,log],fee:{rate:.05,exponent:1},book:{asks:[{price:.4,size:20},{price:.42,size:10},{price:.5,size:1000}],bid:.39,minSize:5,observedAt,bookStateAt:'2026-12-05T19:56:00Z',warnings:['wide_spread'],fillPolicy:{executionPolicy:'visible_ask_depth'}},fundable:i===0}))).flat();
 return {options:{stake,hours:72,kind:'All markets',league:'all'},createdAt:observedAt,players:[player],evidence:[{league:'nfl',date,source,teams:[{name:'Away Team'},{name:'Home Team'}],weather:{source:'https://api.weather.gov/gridpoints/AAA/1,1/forecast',forecastDate:date,observedAt,temperature:32},sportsbookReferences:[{should:'be attached to exact market instead'}]}],quotes};
}

test('contract factoring retains all literal thresholds, names, newlines and unicode byte for byte',()=>{
 const variables=['Player 27',20.5,null,'A Team','B Team'],text='Player 27 vs A Team: over 20.5; winning 21.5, source 24.5. December 6, 2026\n-3.5 and .5 — B Team';
 assert.equal(decodeGlobalTemplate(encodeGlobalTemplate(text,variables),variables),text);
 const p=packet(),b=buildGlobalBoard(p),m=decodeGlobalMarket(b,0);
 assert.equal(m.question,p.quotes[0].question);assert.equal(m.rules,p.quotes[0].rules);assert.deepEqual(m.outcomes,['Yes','No']);assert.deepEqual(m.prop,p.quotes[0].prop);assert.deepEqual(m.propSample,p.quotes[0].propSample);assert.deepEqual(m.player.games,p.players[0].games);assert.deepEqual(m.player.nflverse,p.players[0].nflverse);assert.deepEqual(m.matchedSources,[source,log]);assert.equal(m.evidence[0].weather.observedAt,observedAt);assert.equal(m.execution[1].fundable,false);
 const absent=packet(1);delete absent.quotes[0].prop.sourceTriggerLine;delete absent.quotes[1].prop.sourceTriggerLine;assert.deepEqual(decodeGlobalMarket(buildGlobalBoard(absent),0).prop,absent.quotes[0].prop);
});

test('streamed pages conserve every canonical identity and retain only projected data',()=>{
 const p=packet(),q=packet(1),builder=createGlobalBoardBuilder({options:p.options,createdAt:observedAt});builder.addPacket(p,{packetKey:'capture:a'});builder.addPacket(q,{packetKey:'capture:b'});const b=builder.finalize();
 assert.deepEqual([...b.optionMap.values()].map(v=>[v.tokenId,v.marketId,v.packetKey]),[...p.quotes.map(v=>[v.tokenId,v.marketId,'capture:a']),...q.quotes.map(v=>[v.tokenId,v.marketId,'capture:b'])]);assert.equal(b.audit.providedMarkets,2);assert.equal(b.audit.providedOutcomes,4);assert.deepEqual(b.audit.byTypeOutcomes,{'Player props':4});assert.equal(b.audit.individuallyEvaluatedOutcomes,null);assert.equal(b.audit.rawBooksRetained,false);assert.equal(b.audit.examples[0].event,p.quotes[0].event);assert.equal(b.audit.examples[0].question,p.quotes[0].question);assert.ok(!JSON.stringify(b).includes('available raw book'));assert.ok(!Object.hasOwn(b,'quotes'));
 // Discard/mutate source packet after projection; canonical input is independent.
 const before=JSON.stringify(b.input);p.quotes[0].book.asks[0].price=.9;p.players[0].games[0].stats.yards=999;assert.equal(JSON.stringify(b.input),before);assert.throws(()=>builder.addPacket(q,{packetKey:'later'}),/finalized/);
});

test('fee-inclusive compact curves preserve every executable cent stake and exact minimum/maximum',()=>{
 for(const asks of [[{price:.4,size:10000}],[{price:.4,size:20},{price:.42,size:10},{price:.5,size:1000}],[{price:.4,size:20},{price:.5,size:10}],[{price:.4,size:1}]]){
  const p=packet();for(const q of p.quotes)q.book.asks=asks;const encoded=decodeGlobalMarket(buildGlobalBoard(p),0).execution[0],q=p.quotes[0],expected=sizingFor(q,100);assert.equal(encoded.minStake,expected.minStake);assert.equal(encoded.maxExecutableStake,expected.maxExecutableStake);
  const compact=typeof encoded.curve==='number'?[{price:encoded.curve,size:1e9}]:encoded.curve.map(([price,size])=>({price,size}));
  for(let cents=Math.round((encoded.minStake??101)*100);cents<=Math.round(encoded.maxExecutableStake*100);cents++){const budget=cents/100,a=fill(asks,budget,q.fee,q.book.minSize),b=fill(compact,budget,encoded.fee,encoded.minSize);assert.equal(!!a,!!b);if(a)for(const field of ['shares','cost','fees','spent','breakEven','slippage'])assert.ok(Math.abs(a[field]-b[field])<1e-8,field);}
 }
 const p=packet();for(const q of p.quotes)q.book.minSize=1000;const e=decodeGlobalMarket(buildGlobalBoard(p),0).execution[0];assert.equal(e.maxExecutableStake,0);assert.equal(e.minStake,null);
});

test('missing identities, malformed fees/books and conflicting contract sides are rejected',()=>{
 for(const mutate of [p=>p.quotes[0].tokenId='',p=>p.quotes[1].tokenId=p.quotes[0].tokenId,p=>p.quotes[1].rules+=' Different!',p=>p.quotes[0].book.asks.push({price:NaN,size:1}),p=>p.quotes[0].fee.rate=NaN,p=>p.players=[],p=>p.quotes[1].prop.line=21.5]){const p=packet();mutate(p);assert.throws(()=>buildGlobalBoard(p));}
 const p=packet(),builder=createGlobalBoardBuilder({options:p.options});builder.addPacket(p,{packetKey:'same'});assert.throws(()=>builder.addPacket(p,{packetKey:'duplicate'}),/more than one/);
});

test('source and option aliases resolve only exact server bindings',()=>{
 const p=packet(),b=buildGlobalBoard(p,{packetKey:'capture:17'}),play={option:'m0o0',stake:10,probability:.6,reason:'Verified source evidence',sources:[b.input.sources.indexOf(log)]},r=resolveGlobalOptions({decision:'allocate',plays:[play],bestPick:play},b);
 assert.equal(r.plays[0].tokenId,p.quotes[0].tokenId);assert.equal(r.plays[0].packetKey,'capture:17');assert.deepEqual(r.plays[0].sources,[log]);assert.throws(()=>resolveGlobalOptions({plays:[{...play,option:'m999o0'}]},b),/Unknown immutable/);assert.throws(()=>resolveGlobalOptions({plays:[{...play,sources:[99999]}]},b),/Unknown source/);
 const escaped={$s:'not an alias',nested:{$a:'also literal'}};const p2=packet();p2.players[0].nflverse=escaped;assert.deepEqual(decodeGlobalMarket(buildGlobalBoard(p2),0).player.nflverse,escaped);
});

test('shards prune unrelated dictionaries and conserve exact contracts, evidence and all aliases',()=>{
 const p=packet(0,{count:3}),builder=createGlobalBoardBuilder({options:p.options,createdAt:observedAt});for(let i=0;i<6;i++){const page=packet(i,{count:3});page.players[0].news={summary:'Distinct historical evidence '+i+' '+('unique-'+i+' ').repeat(1200),source:log,observedAt};builder.addPacket(page,{packetKey:'capture:'+i});}const board=builder.finalize(),result=partitionGlobalBoard(board,{maxBytes:Math.ceil(board.bytes*.67),maxShards:3});assert.equal(result.tooLarge,false);assert.ok(result.boards.length>1);
 const aliases=result.boards.flatMap(b=>[...b.optionMap.keys()]);assert.equal(aliases.length,board.optionMap.size);assert.deepEqual(new Set(aliases),new Set(board.optionMap.keys()));assert.equal(new Set(aliases).size,aliases.length);
 for(const shard of result.boards){assert.ok(shard.bytes<board.bytes*.67);for(const g of shard.input.groups)for(const row of g.rows)assert.deepEqual(decodeGlobalMarket(shard,row[0]),decodeGlobalMarket(board,row[0]));assert.equal(shard.audit.byTypeOutcomes['Player props'],shard.optionMap.size);assert.ok(shard.audit.examples.every(v=>typeof v.question==='string'));}
 const rejected=partitionGlobalBoard(board,{maxBytes:100,maxShards:3});assert.equal(rejected.tooLarge,true);assert.equal(rejected.complete,false);assert.deepEqual(rejected.boards,[]);assert.equal(rejected.providedOutcomes,board.optionMap.size);
});

test('retrieval time and prices stay after static historical research without rewriting original timestamps',()=>{
 const p=packet(),b=buildGlobalBoard(p),changed=structuredClone(p);changed.options.stake=50;for(const q of changed.quotes){q.book.observedAt='2026-12-05T20:01:00Z';q.book.asks[0].price=.41;}const c=buildGlobalBoard(changed);const staticPart=x=>Object.fromEntries(Object.entries(x.input).filter(([k])=>!['execution','bankroll'].includes(k)));assert.deepEqual(staticPart(b),staticPart(c));assert.notDeepEqual(b.input.execution,c.input.execution);assert.equal(decodeGlobalMarket(b,0).player.games[0].date,'2026-11-30T01:00:00Z');assert.equal(decodeGlobalMarket(b,0).execution[0].bookStateAt,'2026-12-05T19:56:00Z');assert.equal(Object.keys(b.input).at(-1),'bankroll');assert.equal(Object.keys(b.input).at(-2),'execution');
});
