import test from 'node:test';
import assert from 'node:assert/strict';
import {openingPrices,runDiscovery,scanOnce} from './discovery.mjs';
import {runFeed,sample} from './feed.mjs';
const endpoint='https://watchthedesk.com/api/desk-autopilot/price-feed';
const secret='reserved_for_offline_discovery_tests_only';
const morning='2026-12-24',wake=Date.parse(morning+'T14:10:00Z');
test('authenticated idle polls honor a current opening request and ignore malformed or old instructions',async()=>{
 for(const opening of [{day:morning,state:'due'},{day:morning,state:'published'},{day:'2026-12-23',state:'due'},
                      {day:morning,state:'bogus',endpoint:'https://example.invalid/'}]){
   const result=await scanOnce({secret,clock:()=>wake,get:async()=>Response.json({ok:true,scan:null,opening})});
   assert.deepEqual(result,opening.day===morning&&opening.state!=='bogus'?
     {state:'idle',day:morning,opening:opening.state}:{state:'idle'});
 }
});
test('cloud recovery sends only fresh pregame observations to a pinned route, never a decision or key in the payload',async()=>{
 const at=new Date(wake).toISOString(),days=[],sent=[];
 const market={id:'pm:123',outcomes:[]};
 const options={day:morning,clock:()=>wake,secret,signal:new AbortController().signal,
   discover:async({datePT})=>{days.push(datePT);return {fixtures:[{fixtureId:datePT}]};},
   capture:async({get,fixtures,hours,intraday})=>{
     assert.equal(hours,72);assert.equal(intraday,undefined);assert.equal(fixtures.length,4);
     await assert.rejects(get('https://example.invalid/'),/invalid_public_read/);
     await get('https://gamma-api.polymarket.com/markets');
     return {markets:[market,{id:'pm:456'}],capturedAt:at};
   },
   prepare:()=>({choices:[{market},{market}],prompt:'private',expiresAt:new Date(wake+90000).toISOString()}),
   get:async(url,init)=>{
     if(url.startsWith('https://gamma-api.polymarket.com/')){
       assert.equal(init.headers.authorization,undefined);return Response.json({});
     }
     assert.equal(url,'https://watchthedesk.com/api/desk-autopilot/opening-feed');
     assert.equal(init.method,'POST');assert.equal(init.redirect,'error');assert.equal(init.credentials,'omit');
     assert.equal(init.headers.authorization,'Bearer '+secret);
     sent.push(JSON.parse(init.body));return Response.json({day:morning,state:'published'});
   }};
 assert.equal(await openingPrices(options),'published');
 assert.deepEqual(days,['2026-12-24','2026-12-25','2026-12-26','2026-12-27']);
 assert.deepEqual(sent,[{day:morning,capturedAt:at,markets:[market]}]);
 await assert.rejects(openingPrices({...options,clock:()=>wake-1}),/invalid_scan/);
 await assert.rejects(openingPrices({...options,prepare:()=>({choices:[{market}],expiresAt:at})}),/expired_scan/);
 assert.equal(sent.length,1);
});
test('ordinary scans go first, missed replies wait for a fresh server check and never block price sampling',async()=>{
 const controller=new AbortController(),logs=[];
 let t=wake,count=0,attempts=0;
 const scan=async()=>{
   count++;
   if(count===1)return {state:'sent',slot:Math.floor(t/900000)*900000,opening:'due',day:morning};
   return {state:'idle',opening:count===4?'published':'due',day:morning};
 };
 await runDiscovery({signal:controller.signal,secret,clock:()=>t,scan,log:line=>logs.push(line),
   collectOpening:async()=>{assert.equal(count,2);attempts++;throw Error('untrusted failed response');},
   sleep:async()=>{t+=30000;if(count===4)controller.abort();}});
 assert.equal(attempts,1);assert.equal(count,4);assert.doesNotMatch(logs.join(''),/untrusted/);
 assert.equal(JSON.parse(logs.at(-1)).opening,'published');
});
const slot=Date.parse('2026-12-17T06:45:00Z'), day='2026-12-16',clock=()=>slot+20_000;
const scan={day,slot,exclude:['pm:old'],excludedFixtures:['nba-espn-old']};
const fixtures=[{fixtureId:'nba-espn-1'}];
const markets=[{id:'pm:123'}],candidate={fixtureId:'nba-espn-1',marketId:'pm:123'};
const eligible={h2h:3,spreads:2,player_prop:7};
const source={secret,clock,signal:new AbortController().signal,discover:async()=>({fixtures}),
 capture:async()=>({markets}),prepare:()=>({eligible,candidates:[candidate]})};
function transport(job=scan){
 const requests=[];
 const get=async(url,options)=>{
  assert.equal(url,endpoint);assert.equal(options.method,'POST');assert.equal(options.redirect,'error');
  assert.equal(options.credentials,'omit');assert.equal(options.cache,'no-store');
  assert.equal(options.headers.authorization,'Bearer '+secret);
  assert.ok(Buffer.byteLength(options.body)<=64000);assert.ok(!options.body.includes(secret));
  const data=JSON.parse(options.body);requests.push(data);
  return Response.json(data.action==='discovery'?{ok:true,scan:job}:{ok:true});
 };
 return {get,requests};
}

test('four Pacific days run concurrently, use five leagues, and forward only the vetted candidate packet',async()=>{
 const {get,requests}=transport(),days=[];
 let unblock;const barrier=new Promise(resolve=>{unblock=resolve;});
 const run=scanOnce({...source,get,discover:async({datePT,leagues})=>{
  days.push(datePT);assert.deepEqual(leagues,['NBA','NFL','NHL','NCAAM','NCAAF']);
  await barrier;if(days[1]===datePT)throw Error('outage');
  return {fixtures:[{datePT}],reports:[{state:'ok'}]};
 },capture:async({fixtures:rows,intraday})=>{
  assert.deepEqual(intraday,{slot,exclude:scan.exclude,excludedFixtures:scan.excludedFixtures});
  assert.equal(rows.length,3);return {markets,coverage:{requests:7,failedReads:2}};
 },prepare:(data,opts)=>{
  assert.equal(data.markets,markets);assert.deepEqual(opts,{slot,exclude:scan.exclude,excludedFixtures:scan.excludedFixtures,limit:8,now:clock()});
  return {eligible,candidates:[candidate]};
 }});
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(days,['2026-12-16','2026-12-17','2026-12-18','2026-12-19']);unblock();
 const status=await run;
 assert.deepEqual(requests,[{action:'discovery'},{action:'scan',day,slot,eligible,candidates:[candidate]}]);
 assert.equal(status.partial,5);assert.equal(status.failedReads,2);
 assert.equal(status.submitted,1);assert.doesNotMatch(JSON.stringify(status),/pm:123|nba-espn/);
});

test('expanded scan uses server capacity and passes aggregates only to the local screener',async()=>{
 const signals=[{event:'123',awayProbability:.55}],{get,requests}=transport({...scan,limit:16,signals});
 const rows=Array.from({length:16},(_,i)=>({...candidate,marketId:'pm:'+i}));
 const report=await scanOnce({...source,get,prepare:(_,opts)=>{
   assert.equal(opts.limit,16);assert.deepEqual(opts.signals,signals);
   return {eligible:{...eligible,h2h:16},candidates:rows};
 }});
 assert.equal(report.submitted,16);
 assert.deepEqual(requests[1].candidates,rows);assert.equal(requests[1].signals,undefined);
});
test('idle, already acknowledged, wrong-day and stale slots never start market reads or replay a scan',async()=>{
 for(const job of [null,scan,{...scan,slot:slot-900000},{...scan,day:'2026-12-17'},{...scan,exclude:null}]){
  const {get,requests}=transport(job);
  const work=scanOnce({...source,get,priorSlot:slot,discover:assert.fail,capture:assert.fail});
  if(job===null||job===scan)assert.ok(['idle','already_sent'].includes((await work).state));
  else await assert.rejects(work,/invalid_scan/);
  assert.equal(requests.length,1);
 }
 const {get,requests}=transport();let t=clock();
 await assert.rejects(scanOnce({...source,get,clock:()=>t,capture:async()=>{t+=900000;return {markets};}}),/expired_scan/);
 assert.equal(requests.length,1);
});

test('production schedule reader coalesces duplicate scoreboards, isolates league errors and sends no credentials upstream',async()=>{
 const {get:site,requests}=transport(),hits=new Set(),start='2026-12-17T20:00Z',id='401000101';
 const status={type:{name:'STATUS_SCHEDULED',completed:false,state:'pre'}};
 const competitor=(homeAway,id,displayName,abbreviation)=>({homeAway,team:{id,displayName,abbreviation},records:[{type:'total',summary:'14-5'}]});
 const game={id,date:start,status,competitions:[{id,date:start,status,neutralSite:false,competitors:[
  competitor('away','90','Golden State Warriors','GS'),competitor('home','91','New York Knicks','NY')]}]};
 const get=async(url,init)=>{
  if(url===endpoint)return site(url,init);
  const u=new URL(url);assert.ok(!init.headers.authorization);assert.equal(init.credentials,'omit');assert.equal(init.redirect,'error');
  assert.doesNotMatch(JSON.stringify(init),/reserved_for_offline/);
  if(u.pathname==='/books')return Response.json([]);
  assert.equal(u.hostname,'site.api.espn.com');assert.equal(init.method,'GET');
  assert.ok(!hits.has(url));hits.add(url);
  if(u.pathname.includes('/nhl/'))return new Response(null,{status:503});
  return Response.json({events:u.pathname.includes('/nba/')&&u.searchParams.get('dates')==='20261217'?[game]:[]});
 };
 const result=await scanOnce({...source,get,discover:undefined,capture:async({fixtures:rows,get:read})=>{
  assert.equal(rows.length,1);assert.equal(rows[0].fixtureId,'nba-espn-'+id);
  await assert.rejects(read('https://unknown.example/book'),/invalid_public_read/);
  await assert.rejects(read('https://clob.polymarket.com/order',{method:'POST'}),/invalid_public_read/);
  await read('https://clob.polymarket.com/books',{method:'POST',headers:{authorization:secret},body:'[]'});
  return {markets};
 }});
 assert.equal(hits.size,25);assert.equal(result.partial,4);assert.equal(requests.length,2);
});

test('complete schedule or market outages never turn into fabricated zero-count reports',async()=>{
 for(const opts of [
  {discover:async()=>{throw Error('offline');}},
  {discover:async()=>({fixtures:[],reports:[{state:'unavailable'}]})},
  {capture:async()=>({markets:[]})},
  {capture:async()=>({markets,coverage:{requests:3,failedReads:3}})},
  {capture:async()=>({markets:[{id:'espn:1:h2h'}],coverage:{requests:4,failedReads:2,excluded:{book_read_failed:2}}})},
  {capture:async()=>({markets:[{id:'espn:1:h2h'}],coverage:{requests:4,failedReads:1,incompleteLeagues:['nba']}})},
  {capture:async()=>({markets,coverage:{requests:4,failedReads:1,supportedFixtures:2,espnFixtures:0}})},
  {prepare:()=>({eligible:{h2h:1},candidates:[]})},
  {prepare:()=>({eligible,candidates:[{...candidate,marketId:'pm:old'}]})},
  {prepare:()=>({eligible,candidates:[{...candidate,fixtureId:'nba-espn-old'}]})}
 ]){
  const {get,requests}=transport();await assert.rejects(scanOnce({...source,get,...opts}));assert.equal(requests.length,1);
 }
});

test('the real screen forwards a verified market and can legitimately report zero after exclusion',async()=>{
 const iso=ms=>new Date(clock()+ms).toISOString(),observedAt=iso(-2000),sourceSeenAt=iso(-5000);
 const away='Away Team',home='Home Team',fixtureId='nba-espn-1',league='nba',startsAt=iso(3600000);
 const game={fixtureId,league,espnEventId:'1',date:startsAt,source:'https://site.api.espn.com/scoreboard',observedAt,
  teams:[{name:away,side:'away',id:'10',record:'15-8'},{name:home,side:'home',id:'11',record:'12-11'}]};
 const market={id:'pm:123',fixtureId,league,startsAt,away,home,kind:'h2h',paperOnly:true,
  source:'Polymarket international',sourceUrl:'https://polymarket.com/event/away-home',
  contractUrl:'https://gamma-api.polymarket.com/markets/123',sourceSeenAt,expiresAt:iso(80000),
  rules:'Full game including overtime.',question:'Away Team vs Home Team',evidence:{game},fee:{rate:.04,exponent:1},
  outcomes:[away,home].map((outcome,i)=>({outcome,side:i?'home':'away',tokenId:String(30+i),line:null,
   bid:.49,price:.5,feePerShare:.01,decimalPrice:1/.51,minStake:2.55,maxStake:58,observedAt,sourceSeenAt}))};
 for(const exclude of [[],['pm:123']]){
  const {get,requests}=transport({...scan,exclude});
  await scanOnce({...source,get,prepare:undefined,capture:async()=>({markets:[market],capturedAt:iso(0)})});
  assert.deepEqual(requests[1].eligible,{h2h:1-exclude.length,spreads:0,player_prop:0});
  assert.deepEqual(requests[1].candidates.map(p=>p.marketId),exclude.length?[]:['pm:123']);
 }
});

test('UTF-8 wire cap keeps complete candidates, preserves the real eligible counts and rejects a wholly oversized batch',async()=>{
 const {get,requests}=transport();
 const big={...candidate,reason:'🌍'.repeat(10000)};
 const result=await scanOnce({...source,get,prepare:()=>({eligible,candidates:[big,{...big,marketId:'pm:2'}]})});
 assert.deepEqual(requests[1].candidates,[big]);assert.equal(result.trimmed,1);
 assert.deepEqual(requests[1].eligible,eligible);
 await assert.rejects(scanOnce({...source,get,prepare:()=>({eligible,candidates:[{...big,reason:big.reason.repeat(2)}]})}),/feed_too_large/);
 assert.equal(requests.length,3);
});

test('an outage backs off between polls, reacquires scope, sanitizes errors, and never logs remote content',async()=>{
 const ctl=new AbortController(),log=[],delays=[];let reads=0;
 await runDiscovery({secret,signal:ctl.signal,clock,log:s=>log.push(s),get:async()=>{
  reads++;
  if(reads===1)return new Response('private',{status:503});
  if(reads<4)throw Error('gateway returned '+secret+' for private URL');
  return Response.json({ok:true,scan:null,detail:'private'});
 },sleep:async ms=>{delays.push(ms);if(delays.length===4)ctl.abort();}});
 assert.equal(reads,4);assert.deepEqual(delays,[15000,30000,60000,30000]);
 assert.match(log.join(' '),/feed_http_503/);assert.doesNotMatch(log.join(' '),/private|reserved_for_offline/);
 await assert.rejects(scanOnce({...source,secret:'',get:assert.fail}),/feed_auth_unavailable/);
});

test('a slow discovery request cannot block 30-second price checks and both loops shut down on abort',async()=>{
 const ctl=new AbortController();let checks=0,slow=0;
 const get=async(url,opts)=>{assert.equal(url,endpoint);assert.equal(JSON.parse(opts.body).action,'contracts');checks++;return Response.json({ok:true,sets:[]});};
 await runFeed({signal:ctl.signal,secret,get,clock,log:()=>{},
  scan:async({signal})=>{slow++;await new Promise(resolve=>signal.addEventListener('abort',resolve,{once:true}));return {state:'idle'};},
  sleep:async ms=>{assert.equal(ms,30000);if(checks>=3)ctl.abort();}});
 assert.equal(checks,3);assert.equal(slow,1);
});

test('100-slot quote inventory is split below the 19-contract ceiling and reconstructed with nulls intact',async()=>{
 const positions=Array.from({length:100},(_,i)=>i%7?{marketId:'pm:'+i,tokenId:String(i)}:null),batches=[];
 let posted;
 const get=async(url,opts)=>{
  const data=JSON.parse(opts.body);
  if(data.action==='contracts')return Response.json({ok:true,sets:[{day,positions}]});
  posted=data.samples;return Response.json({ok:true,accepted:posted.filter(Boolean).length});
 };
 const read=async rows=>{batches.push(rows.length);return rows.map(p=>p?{index:Number(p.tokenId)}:null);};
 const result=await sample({...source,get,read});
 assert.deepEqual(batches,[19,19,19,19,19,5]);assert.equal(result.accepted,85);assert.equal(posted.length,100);
 assert.ok(posted.every((p,i)=>positions[i]?p?.quote.index===i:p===null));
 positions.push(candidate);
 await assert.rejects(sample({...source,get,read}),/invalid_contracts/);
});

test('the signed research packet follows the unchanged shortlist and cannot displace a control candidate',async()=>{
 const form20={playerId:'21',rows:Array.from({length:20},()=>[slot-86400000,3,32])};
 const prop={...candidate,tokenId:'44',league:'nba',kind:'player_prop',game:{espnEventId:'1'},playerInfo:{playerId:'21'}};
 const second={...candidate,marketId:'pm:2',reason:'x'.repeat(63400)};
 for(const study of [true,false]){
  const requests=[];
  const get=async(url,opts)=>{
   assert.equal(url,endpoint);
   assert.equal(opts.headers.authorization,'Bearer '+secret);
   const data=JSON.parse(opts.body);requests.push(data);
   if(data.action==='discovery')return Response.json({ok:true,scan:{...scan,study:1}});
   if(data.action==='scan')return Response.json({ok:true,accepted:2,study:1});
   assert.equal(data.action,'paper-evidence');
   return study?Response.json({ok:true}):new Response(null,{status:503});
  };
  const withForm={...prop,playerInfo:{...prop.playerInfo,form20}};
  const result=await scanOnce({...source,get,prepare:()=>({eligible,candidates:[withForm,second]})});
  assert.equal(result.state,'sent');assert.equal(result.submitted,2);
  assert.deepEqual(requests[1].candidates,[prop,second]);
  assert.deepEqual(requests[2].items,[{marketId:'pm:123',tokenId:'44',form:form20}]);
  assert.equal(requests.length,3);assert.equal(withForm.playerInfo.form20,form20);
  assert.deepEqual(result.study,study?{teams:0,props:1,prices:0}:{deferred:true});
 }
});

test('only completed season games and the exact observed same-line price are sent',async()=>{
 const {paperEvidence,teamForm}=await import('./paper-evidence.mjs');
 const season=2027,t=clock(),startsAt=new Date(t+3600000).toISOString(),iso=x=>new Date(x).toISOString();
 const game=(id,ts,final=true)=>({id,date:iso(ts),season:{year:season},seasonType:{type:2},
   competitions:[{status:{type:{completed:final,state:final?'post':'pre',name:final?'STATUS_FINAL':'STATUS_SCHEDULED'}},
    competitors:[{team:{id:'44'},score:{value:111}},{team:{id:'12'},score:{value:110}}]}]});
 const data={team:{id:'44'},season:{year:season},events:[game('3',t-86400000),game('4',t+3600000),game('5',t-1000,false)]};
 assert.equal(teamForm(data,'21',season,t),undefined);
 assert.equal(teamForm({...data,events:[...data.events,data.events[0]]},'44',season,t),undefined);
 const form=teamForm(data,'44',season,t);
 assert.deepEqual(form.games,[['3',t-86400000,111,110,'12']]);
 assert.deepEqual(form.pending.map(x=>x[0]),['4','5']);
 const p={...candidate,tokenId:'55',kind:'spreads',side:'home',line:-1.5,home:'B',away:'A',league:'nba',startsAt,
   game:{espnEventId:'4',teams:[{id:'44'},{id:'12'}]}};
 const ref={...p,id:'espn:4:spreads',source:'ESPN / DraftKings',paperOnly:true,outcomes:[
  {side:'away',line:1.5,decimalPrice:1.88,observedAt:iso(t)},{side:'home',line:-1.5,decimalPrice:1.95,observedAt:iso(t)}]};
 const read=async url=>{
  assert.match(url,/^https:\/\/site\.api\.espn\.com\/apis\/site\/v2\/sports\/basketball\/nba\/teams\/(12|44)\/schedule\?season=2027&seasontype=2$/);
  return Response.json(data);
 };
 const get=async m=>paperEvidence({day,slot,candidates:[p]},new Map(),m,{clock,read});
 const out=await get([ref]);
 assert.equal(out.teams.length,1);
 assert.deepEqual(out.items[0].reference,{side:'home',line:-1.5,decimal:[1.95,1.88],at:iso(t)});
 for(const m of [[{...ref,startsAt:iso(t+1000)}],[ref,ref],[{...ref,outcomes:ref.outcomes.map(o=>({...o,line:o.line*3}))}]]){
   assert.equal((await get(m)).items[0].reference,undefined);
 }
});

test('an excluded NBA prop can refresh its history without changing a quote slot or sending a secret',async()=>{
 const startsAt=new Date(clock()+3600000).toISOString(),fixtureId='nba-espn-42';
 const target={fixtureId,player:'Test Player',playerId:'601',team:'West River Otters',metric:'points',startsAt,
   key:'a'.repeat(64),home:'East Hill Hawks',away:'West River Otters'};
 const game={fixtureId,espnEventId:'42',league:'nba',date:startsAt,observedAt:new Date(clock()).toISOString(),
   teams:[{side:'home',name:target.home,id:'1'},{side:'away',name:target.away,id:'2'}]};
 const rows=Array.from({length:20},(_,i)=>({eventId:String(4000+i),stats:[18+i,27]}));
 for(const mode of ['full','short','mismatch','roster','stale','offline']){
   const posted=[],reads=[];
   const get=async(url,init)=>{
     if(url===endpoint){
       const data=JSON.parse(init.body);posted.push(data);
       if(data.action==='discovery')return Response.json({ok:true,scan:{...scan,study:1}});
       if(data.action==='scan')return Response.json({ok:true,study:1,accepted:1,studyProps:[
         mode==='mismatch'?{...target,fixtureId:'nba-espn-55'}:mode==='roster'?{...target,playerId:'605'}:target]});
       return Response.json({ok:true});
     }
     reads.push({url,init,after:posted.length});
     if(mode==='offline')throw Error('no network');
     const path=new URL(url).pathname;
     if(path.endsWith('/roster')){
       const id=path.split('/').at(-2);
       return Response.json({team:{id},season:{year:2027},athletes:id==='2'?[{id:'601',displayName:target.player}]:[]},
         {headers:mode==='stale'?{age:'500'}:{}});
     }
     if(path.endsWith('/summary'))return Response.json({injuries:[]});
     if(path.endsWith('/schedule'))return Response.json({team:{id:'2'},season:{year:2027},events:[]});
     if(path.endsWith('/gamelog'))return Response.json({names:['points','minutes'],
       events:Object.fromEntries(rows.map((x,i)=>[x.eventId,
         {gameDate:new Date(clock()-(mode==='short'&&i===19?61:i+1)*86400000).toISOString(),team:{id:'2'}}])),
       seasonTypes:[{displayName:'Regular Season',categories:[{type:'event',events:rows}]}]});
     throw Error('unexpected read');
   };
   const result=await scanOnce({...source,get,capture:async()=>({markets,studyGames:[game]}),
     prepare:book=>{assert.equal(book.studyGames,undefined);return {eligible,candidates:[candidate]};}});
   assert.equal(result.state,'sent');assert.equal(result.submitted,1);
   assert.deepEqual(posted.map(r=>r.action),['discovery','scan','paper-evidence']);
   assert.deepEqual(posted[1].candidates,[candidate]);
   assert.ok(posted.every(r=>Buffer.byteLength(JSON.stringify(r))<=64000));
   assert.ok(reads.every(({url,init,after})=>after===2&&!JSON.stringify(init).includes(secret)&&
     init.method==='GET'&&init.credentials==='omit'&&new URL(url).hostname.endsWith('.espn.com')));
   if(mode==='mismatch')assert.equal(reads.length,0);
   const x=posted[2].extras?.[0];
   if(mode==='full'){
     assert.equal(x.form.rows.length,20);assert.equal(x.playerInfo.samples.length,12);
     assert.equal(x.form.teamId,'2');assert.equal(x.key,target.key);
     assert.equal(x.team.id,'2');assert.equal(result.study.refreshed,1);
   }else if(mode==='short'){
     assert.equal(x.form,undefined);assert.equal(x.recent,19);
   }else assert.equal(x,undefined);
 }
 const {appendPlayerEvidence}=await import('./paper-evidence.mjs');
 const facts={teams:[],items:[{marketId:'pm:1',retained:'x'.repeat(63830)}]},original=structuredClone(facts);
 await appendPlayerEvidence(facts,[{...target,game,recent:10}],{clock,read:()=>assert.fail('no schedule expected')});
 assert.deepEqual(facts,original);
});

test('only a signed acknowledgement can request the prop supplement and its failure cannot resend an accepted scan',async()=>{
 const target={event:'42',fixtureId:'nba-espn-42',home:'East Bay Storm',away:'West River Otters',player:'Jordan Example',
   teamId:'1',playerId:'100',homeId:'1',awayId:'2',metric:'blocks',key:'b'.repeat(64),startsAt:new Date(clock()+7200000).toISOString()};
 for(const mode of ['supported','rejected','old']){
   const posted=[],reads=[];
   const get=async(url,init)=>{
     if(url!==endpoint){
       reads.push(url);
       assert.equal(init.headers.authorization,undefined);assert.equal(init.method,'GET');
       assert.equal(posted.length,2);
       return Response.json({}, {status:503});
     }
     const data=JSON.parse(init.body);posted.push(data);
     if(data.action==='discovery')return Response.json({ok:true,scan});
     if(data.action==='scan')return Response.json({ok:true,accepted:1,...(mode==='old'?{}:{propResearch:{version:1,targets:[target]}})});
     return mode==='rejected'?new Response(null,{status:409}):Response.json({ok:true});
   };
   const result=await scanOnce({...source,get,prepare:()=>({eligible,candidates:[candidate]})});
   assert.equal(result.submitted,1);assert.equal(result.state,'sent');
   assert.deepEqual(posted[1],{action:'scan',eligible,candidates:[candidate],day,slot});
   assert.equal(posted.length,mode==='old'?2:3);assert.equal(reads.length,mode==='old'?0:1);
   if(mode!=='old'){
     assert.equal(posted[2].action,'prop-research');assert.equal(posted[2].items[0].unverified,'schedule');
     assert.doesNotMatch(JSON.stringify(posted[2]),/Jordan Example|pm:|probability|secret/);
     assert.deepEqual(result.props,mode==='rejected'?{deferred:true}:{requested:1,observed:0,histories:0});
   }
 }
});
