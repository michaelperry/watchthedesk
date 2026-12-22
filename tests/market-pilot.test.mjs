import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { slate } from '../worker/market-pilot-slate.mjs';
import { marketPilotRoute } from '../worker/market-pilot.mjs';

const now = Date.parse('2026-11-29T20:00:00Z');
const ids=['10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000003'];
const request=(p={},headers={})=>new Request('https://watchthedesk.com/api/desk-market-pilot',{
  method:'POST',headers:{origin:'https://watchthedesk.com','content-type':'application/json',...headers},
  body:JSON.stringify({visit:ids[0],event:'card_view',subject:'sea-sf-nov29',source:'instagram',...p})
});
function makeDB(){
  const sql=new DatabaseSync(':memory:');
  const adapt=(query,params=[])=>({bind:(...p)=>adapt(query,p),run:()=>sql.prepare(query).run(...params)});
  return {DB:{prepare:adapt,batch:async statements=>{sql.exec('BEGIN');try{statements.forEach(x=>x.run());sql.exec('COMMIT');}catch(e){sql.exec('ROLLBACK');throw e;}}},sql};
}
test('immediate click implies one view; repeat click and later observer are deduplicated',async()=>{
  const env=makeDB();
  const post=async p=>assert.equal((await marketPilotRoute(request(p),env,now)).status,204);
  await post({event:'outbound_click'});await post({event:'outbound_click'});await post({});
  await post({visit:ids[1],source:'x'}); // Third visit never saw/clicked the card.
  await post({event:'outbound_click',qa:true,visit:ids[2]});
  await post({event:'episode_start',subject:'seahawks-49ers-nov29'});
  await post({event:'episode_start',subject:'seahawks-49ers-nov29'});
  const count=(bucket,event)=>env.sql.prepare('SELECT count(*) AS n FROM desk_market_pilot_events WHERE bucket=? AND event=?').get(bucket,event).n;
  assert.equal(count('pilot','card_view'),2);
  assert.equal(count('pilot','outbound_click'),1);
  assert.equal(count('pilot','episode_start'),1);
  assert.equal(count('qa','outbound_click'),1);
  assert.equal(env.sql.prepare("SELECT source FROM desk_market_pilot_events WHERE visit=? AND event='outbound_click'").get(ids[0]).source,'instagram');
});
test('request is same-origin, tightly validated, and stops counting market interactions at kickoff',async()=>{
  const env=makeDB();
  assert.equal((await marketPilotRoute(request({},{origin:'https://unrelated.test'}),env,now)).status,403);
  assert.equal((await marketPilotRoute(request({source:'untrusted.example'}),env,now)).status,400);
  assert.equal((await marketPilotRoute(request({url:'https://elsewhere.example'}),env,now)).status,400);
  assert.equal((await marketPilotRoute(request({subject:'unmatched'}),env,now)).status,400);
  assert.equal((await marketPilotRoute(request(),{},now)).status,503);
  assert.equal((await marketPilotRoute(request(),env,Date.parse('2026-11-29T21:25:00Z'))).status,204);
  assert.equal((await marketPilotRoute(request(),env,Date.parse('2026-11-29T07:00:00Z'))).status,204);
  assert.equal(env.sql.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name='desk_market_pilot_events'").get().n,0);
});

test('market snapshot covers the exact opted-in Sunday slate, with verified pregame metadata', async()=>{
  const { readFileSync }=await import('node:fs');
  const { runInNewContext }=await import('node:vm');
  const read=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
  const fixtures=runInNewContext(read('desk-schedule.js')+'\n;publishedFixtures',{})
    .filter(f=>f.startsAt>='2026-11-29T08:00:00Z'&&f.startsAt<'2026-11-30T08:00:00Z');
  const w={window:{}};
  runInNewContext(read('desk-market-quotes.js'),w);
  const q=w.window.deskMarketQuotes;
  const scheduleOnlySources=new Set(['ncaam29official','mercer29']);
  const inPilot=fixtures.filter(f=>!scheduleOnlySources.has(f.source));
  assert.equal(inPilot.length,25);
  assert.ok(inPilot.every(f=>q[f.id]));
  for(const f of inPilot){
    const row=q[f.id];
    assert.deepEqual([row.away,row.home,row.startsAt],[f.awayCode,f.homeCode,f.startsAt]);
    assert.ok(row.team===null||[f.away,f.home].includes(row.team));
    assert.match(row.path,/^\/sports\/(nfl|nba|nhl|cbb)\/[a-z0-9-]+-2026-11-29$/);
    assert.ok(row.cents>=50&&row.cents<=100);
    assert.ok(Date.parse(row.observedAt)<Date.parse(f.startsAt));
  }
});

test('every market records separately and its own kickoff stops the counter',async()=>{
  const env=makeDB(), a='nfl-espn-401873084', b='nfl-espn-401873091';
  const early=Date.parse('2026-11-29T16:00:00Z');
  for(const subject of [a,'sea-sf-nov29']) for(let i=0;i<2;i++)
    assert.equal((await marketPilotRoute(request({subject,event:'outbound_click'}),env,early)).status,204);
  assert.equal(env.sql.prepare("SELECT count(*) AS n FROM desk_market_pilot_events WHERE event='outbound_click'").get().n,2);
  await marketPilotRoute(request({subject:a,event:'outbound_click',visit:ids[1]}),env,now);
  await marketPilotRoute(request({subject:'sea-sf-nov29',event:'outbound_click',visit:ids[1]}),env,now);
  await marketPilotRoute(request({subject:b,event:'outbound_click',visit:ids[1]}),env,now);
  assert.deepEqual(env.sql.prepare("SELECT subject FROM desk_market_pilot_events WHERE visit=? AND event='outbound_click'").all(ids[1]).map(x=>x.subject),['sea-sf-nov29']);
});

test('shared quote cache checks verified open contracts, refreshes at five minutes, retains last good numbers on errors',async()=>{
  const {marketQuoteRoute}=await import('../worker/market-quotes.mjs');
  const {DB,sql}=makeDB();
  const adapt=(query,params=[])=>({bind:(...p)=>adapt(query,p),run:()=>sql.prepare(query).run(...params),first:()=>sql.prepare(query).get(...params)});
  DB.prepare=adapt;
  let pulls=0, broken=false;
  const transport=async url=>{
    assert.match(url,/^https:\/\/gateway\.polymarket\.us\/v1\/markets\/[a-z0-9-]+\/bbo$/);
    pulls++;
    const marketSlug=url.split('/').at(-2);
    return broken?new Response(null,{status:503}):Response.json({marketData:{marketSlug,state:'MARKET_STATE_OPEN',currentPx:{currency:'USD',value:'0.5005'}}});
  };
  const req=new Request('https://watchthedesk.com/api/desk-market-quotes?day=2026-11-29');
  const sundayCount=Object.values(slate).filter(x=>x.path.endsWith('2026-11-29')&&Date.parse(x.startsAt)>Date.parse('2026-11-29T17:00:00Z')).length;
  const t=Date.parse('2026-11-29T17:00:00Z');
  const get=async when=>(await (await marketQuoteRoute(req,{DB},when,transport)).json()).quotes;
  const [initial]=await Promise.all([get(t),get(t)]);
  assert.equal(pulls,sundayCount);
  assert.equal(initial['nfl-espn-401873091'].observedAt,new Date(t).toISOString());
  assert.equal(initial['nfl-espn-401873091'].team,'Seattle Seahawks');
  await get(t+299999);
  assert.equal(pulls,sundayCount);
  broken=true;
  assert.equal((await get(t+300001))['nfl-espn-401873091'].observedAt,new Date(t).toISOString());
  assert.equal(pulls,2*sundayCount);
});

test('market snapshot separates a 74.1% market view from a 74.1¢ example payout and refreshes both',async()=>{
  const {readFileSync}=await import('node:fs');
  const {runInNewContext}=await import('node:vm');
  const src=readFileSync(new URL('../public/desk-market-pilot.js',import.meta.url),'utf8');
  const body=src.match(/  function setQuote\(panel,row,now=Date\.now\(\)\)\{[\s\S]*?\n  \}/)[0];
  const write=runInNewContext(body+';setQuote',{freshnessMs:15*60*1000,fmt:new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles'})});
  const q=Object.fromEntries(['reading','quote-time','payout'].map(x=>['.market-pilot-'+x,{}]));
  const panel={querySelector:k=>q[k],dataset:{pregameUntil:'2026-11-29T04:00:00Z',marketAway:'Minnesota Vikings',marketHome:'New England Patriots'}};
  const source={team:'Minnesota Vikings',cents:74.1,observedAt:'2026-11-29T03:25:00Z'};
  const at=(clock,row)=>write(panel,row,Date.parse('2026-11-29T'+clock+':00Z'));
  at('03:35',source);
  assert.equal(q['.market-pilot-reading'].textContent,'Minnesota Vikings · 74.1%');
  assert.match(q['.market-pilot-payout'].textContent,/74\.1¢, a win pays \$1 total \(25\.9¢ profit before fees\); a loss pays \$0\. Actual buy price can differ\./);
  assert.equal(q['.market-pilot-payout'].hidden,false);
  at('03:35',{team:null,cents:50,observedAt:'2026-11-29T03:30:00Z'});
  assert.equal(q['.market-pilot-reading'].textContent,'Even · 50% each');
  assert.match(q['.market-pilot-payout'].textContent,/50¢ profit/);
  at('03:41',source);
  assert.match(q['.market-pilot-quote-time'].textContent,/Last verified · not current/);
  assert.equal(q['.market-pilot-payout'].hidden,true);
  for(const [time,row] of [['04:00',source],['03:35',{...source,team:'Wrong side'}],
    ['03:35',{...source,cents:42}],['03:35',{...source,observedAt:'2026-11-29T03:36:00Z'}],
    ['03:35',{...source,closed:true}],['03:35',null]]){
    at(time,row);
    assert.equal(q['.market-pilot-payout'].textContent,'');
    assert.equal(q['.market-pilot-payout'].hidden,true);
  }
});

test('market status distinguishes open, unmatched and started games and labels unmatched dates',async()=>{
  const {readFileSync}=await import('node:fs');
  const {runInNewContext}=await import('node:vm');
  const src=readFileSync(new URL('../public/desk-market-pilot.js',import.meta.url),'utf8');
  const body=src.match(/  function marketState\(quote, game, now\) \{[\s\S]*?\n  \}/)[0];
  const start=Date.parse('2026-11-29T08:00:00Z'),end=Date.parse('2026-12-01T08:00:00Z');
  const choose=runInNewContext(body+';marketState',{start,end});
  const fixture=['CAR',null,'TB',null,null,null,'f','2026-12-01T01:15:00Z'];
  const quote={away:'CAR',home:'TB',startsAt:fixture[7],observedAt:'2026-11-29T20:30:00Z',path:'/sports/nfl/nfl-car-tb-2026-11-30'};
  assert.equal(choose(quote,fixture,Date.parse('2026-11-30T18:00:00Z')),'open');
  assert.equal(choose(null,fixture,start),'Pregame winner price unavailable');
  assert.equal(choose({...quote,home:'TEN'},fixture,start),'Pregame winner price unavailable');
  assert.equal(choose(quote,fixture,Date.parse(fixture[7])),'Pregame pricing ended');
  assert.equal(choose(null,fixture.map((x,i)=>i===7?'2026-12-02T00:00:00Z':x),start),'Pregame winner price unavailable');
});

test('a cached price is not served after its fixture starts',async()=>{
  const {marketQuoteRoute}=await import('../worker/market-quotes.mjs');
  const req=new Request('https://watchthedesk.com/api/desk-market-quotes');
  const now=Date.parse('2026-11-29T21:26:00Z');
  const items=(await (await marketQuoteRoute(req,{},now)).json()).quotes;
  assert.equal(items['nfl-espn-401873091'],undefined);
  assert.ok(items['nfl-espn-401873086']);
});

test('Monday verified contracts cover NFL, NBA and NHL, one college game, and no invented markets',async()=>{
  const {readFileSync}=await import('node:fs');
  const {runInNewContext}=await import('node:vm');
  const load=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
  const all=runInNewContext(load('desk-schedule.js')+'\n;publishedFixtures',{}).filter(f=>f.startsAt>='2026-11-30T08:00:00Z'&&f.startsAt<'2026-12-01T08:00:00Z');
  const w={window:{}};runInNewContext(load('desk-market-quotes.js'),w);const q=w.window.deskMarketQuotes;
  const mapped=all.filter(f=>q[f.id]);
  assert.ok(mapped.length>=15);
  assert.ok(mapped.some(f=>f.league.startsWith('NCAA')));
  assert.ok(all.filter(f=>!f.league.startsWith('NCAA')).every(f=>q[f.id]));
  for(const f of mapped){
    const row=q[f.id];assert.deepEqual([row.away,row.home,row.startsAt],[f.awayCode,f.homeCode,f.startsAt]);
    assert.ok(row.team===null||[f.away,f.home].includes(row.team));
    assert.match(row.path,/^\/sports\/(nfl|nba|nhl|cbb)\/[a-z0-9-]+-2026-11-30$/);
  }
  const id=mapped.find(f=>f.league==='NFL').id;
  const env=makeDB();
  assert.equal((await marketPilotRoute(request({subject:id,event:'outbound_click'}),env,Date.parse('2026-11-30T16:00:00Z'))).status,204);
  assert.equal(env.sql.prepare("SELECT bucket FROM desk_market_pilot_events WHERE event='outbound_click'").get().bucket,'pilot-nov30');
});

test('historical prices match their fixtures and are strictly pregame',async()=>{
  const {readFileSync}=await import('node:fs');
  const {runInNewContext}=await import('node:vm');
  const load=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
  const all=new Map(runInNewContext(load('desk-schedule.js')+'\n;publishedFixtures',{}).map(f=>[f.id,f]));
  const w={window:{}};runInNewContext(load('desk-market-quotes.js'),w);
  const h=w.window.deskMarketHistory,q=w.window.deskMarketQuotes;
  assert.ok(Object.keys(h).some(id=>!q[id]));
  for(const [id,row] of Object.entries(h)){
    const f=all.get(id);assert.ok(f);
    assert.deepEqual([row.away,row.home,row.startsAt],[f.awayCode,f.homeCode,f.startsAt]);
    assert.ok(Date.parse(row.observedAt)<Date.parse(f.startsAt));
    assert.ok(row.team===null||[f.away,f.home].includes(row.team));
  }
  const src=load('desk-market-pilot.js');
  const matcher=src.match(/  function pregameSnapshot\(game, quotes\) \{[\s\S]*?\n  \}/)[0];
  const choose=runInNewContext(matcher+';pregameSnapshot',{});
  const [id,record]=Object.entries(h)[0];
  const game=[record.away,'',record.home,'','','',id,record.startsAt];
  assert.equal(choose(game,[record,{...record,observedAt:record.startsAt,cents:99}]).cents,record.cents);
  assert.equal(choose(game,[{...record,home:'wrong'}]),undefined);
  assert.ok(src.indexOf('return historyFor(game)')<src.indexOf('const link=element("a"'));
});

test('latest fetched pregame mark survives kickoff, a cache write for other games, and the pilot end',async()=>{
  const {marketQuoteRoute}=await import('../worker/market-quotes.mjs');
  const {DB,sql}=makeDB();
  const adapt=(query,params=[])=>({bind:(...p)=>adapt(query,p),run:()=>sql.prepare(query).run(...params),first:()=>sql.prepare(query).get(...params)});
  DB.prepare=adapt;
  let simulateHalt=false, calls=0;
  const id='nfl-espn-401873091';
  const transport=async url=>{
    calls++;
    const marketSlug=url.split('/').at(-2);
    return Response.json({marketData:{marketSlug,state:simulateHalt&&marketSlug===slate[id].market?'MARKET_STATE_CLOSED':'MARKET_STATE_OPEN',currentPx:{currency:'USD',value:'0.580'}}});
  };
  const req=new Request('https://watchthedesk.com/api/desk-market-quotes?day=2026-11-29');
  const get=async when=>(await marketQuoteRoute(req,{DB},Date.parse(when),transport)).json();
  const live=await get('2026-11-29T21:10:00Z');
  assert.equal(live.quotes[id].cents,58);
  assert.equal(live.history[id],undefined);
  simulateHalt=true;
  assert.equal((await get('2026-11-29T21:20:00Z')).quotes[id].closed,true);
  const atKickoff=await get('2026-11-29T21:25:00Z');
  assert.equal(atKickoff.quotes[id],undefined);
  assert.deepEqual(atKickoff.history[id],live.quotes[id]);
  const before=calls;
  const archived=await get('2026-12-01T08:30:00Z');
  assert.deepEqual(archived.quotes,{});
  assert.deepEqual(archived.history[id],live.quotes[id]);
  assert.equal(calls,before);
});

for(const day of ['2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05'])
test(day+' exact matches are separately tracked, partitioned, and freeze at kickoff',async()=>{
  const {readFileSync}=await import('node:fs');
  const {runInNewContext}=await import('node:vm');
  const {marketQuoteRoute}=await import('../worker/market-quotes.mjs');
  const {marketDays}=await import('../worker/market-pilot-slate.mjs');
  const w={window:{}};
  const read=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
  runInNewContext(read('desk-market-quotes.js'),w);
  assert.equal(JSON.stringify(w.window.deskMarketDays),JSON.stringify(marketDays));
  const fixtures=runInNewContext(read('desk-schedule.js')+'\n;publishedFixtures',{});
  const matches=fixtures.filter(f=>(w.window.deskMarketQuotes[f.id]?.day??w.window.deskMarketQuotes[f.id]?.path.slice(-10))===day);
  assert.ok(matches.length>=(day==="2026-12-05"?6:day>="2026-12-03"?25:60));
  for(const f of matches){
    const q=slate[f.id];
    assert.deepEqual(JSON.parse(JSON.stringify(w.window.deskMarketQuotes[f.id])),q);
    assert.deepEqual([q.away,q.home,q.startsAt],[f.awayCode,f.homeCode,f.startsAt]);
    assert.ok(q.team===null||[f.away,f.home].includes(q.team));
    assert.ok(Date.parse(q.observedAt)<Date.parse(f.startsAt));
  }
  const env=makeDB(),{DB,sql}=env;
  const adapt=(query,params=[])=>({bind:(...p)=>adapt(query,p),run:()=>sql.prepare(query).run(...params),first:()=>sql.prepare(query).get(...params)});
  DB.prepare=adapt;
  const t=Date.parse('2026-12-01T15:00:00Z');
  const pulled=new Set();
  const get=async url=>{
    const marketSlug=url.split('/').at(-2);pulled.add(marketSlug);
    return Response.json({marketData:{marketSlug,state:'MARKET_STATE_OPEN',currentPx:{currency:'USD',value:'0.55'}}});
  };
  const req=part=>new Request('https://watchthedesk.com/api/desk-market-quotes?day='+day+'&part='+part);
  const quotes=async(part,at)=>(await (await marketQuoteRoute(req(part),env,at,get)).json());
  const [a,b]=await Promise.all([quotes(0,t),quotes(1,t)]);
  const ka=Object.keys(a.quotes),kb=Object.keys(b.quotes);
  assert.ok(ka.length<=42&&kb.length<=42);
  assert.equal(new Set([...ka,...kb]).size,matches.length);
  assert.equal(pulled.size,matches.length);
  assert.equal((await marketQuoteRoute(req(2),env,t,get)).status,400);
  const id=ka[0],kick=Date.parse(slate[id].startsAt);
  assert.equal((await marketPilotRoute(request({subject:id,event:'outbound_click'}),env,t)).status,204);
  assert.equal(sql.prepare("SELECT bucket FROM desk_market_pilot_events WHERE event='outbound_click'").get().bucket,'pilot-'+day);
  const atKick=await quotes(0,kick);
  assert.equal(atKick.quotes[id],undefined);
  assert.equal(atKick.history[id].observedAt,new Date(t).toISOString());
  const end=await quotes(0,Date.parse(marketDays[day].end));
  assert.deepEqual(end.quotes,{});
  assert.equal(end.history[id].observedAt,new Date(t).toISOString());
});

test('every game card shows a Polymarket state beyond the pilot calendar, without relying on Anchor picks', async()=>{
  const {readFileSync}=await import('node:fs');
  const {runInNewContext}=await import('node:vm');
  const src=readFileSync(new URL('../public/desk-market-pilot.js',import.meta.url),'utf8');
  const now=Date.parse('2026-12-09T20:00:00Z');
  class Clock extends Date {static now(){return now;}}
  const make=(tag)=>({tag,children:[],dataset:{},classList:{add(){}},append(...items){this.children.push(...items);},
    querySelector(){return null;},setAttribute(){},addEventListener(){}});
  const window={deskMarketDays:{'2026-12-05':{parts:1,end:'2026-12-06T08:00:00Z'}},deskMarketQuotes:{},addEventListener(){}};
  const document={createElement:make,addEventListener(){},querySelectorAll(){return [];}};
  runInNewContext(src,{window,document,Date:Clock,location:{search:''},URLSearchParams,setInterval(){},fetch:async()=>({ok:false})});
  const game=['AWAY','Away','HOME','Home',null,null,'some-future-game','2026-12-10T00:00:00Z'];
  assert.match(window.deskMarketPilot.card(game).textContent,/Polymarket US · Pregame winner price unavailable/);
  const market={away:'AWAY',home:'HOME',startsAt:game[7],path:'/sports/nba/test-match-2026-12-09',
    team:'Home',cents:63,observedAt:'2026-12-09T19:55:00Z'};
  window.deskMarketQuotes[game[6]]={...market,home:'OTHER'};
  assert.match(window.deskMarketPilot.card(game).textContent,/Pregame winner price unavailable/);
  window.deskMarketQuotes[game[6]]={...market,observedAt:'2026-12-09T21:00:00Z'};
  assert.match(window.deskMarketPilot.card(game).textContent,/Pregame winner price unavailable/);
  window.deskMarketQuotes[game[6]]=market;
  assert.equal(window.deskMarketPilot.card(game).children.find(x=>x.tag==='a').href,'https://polymarket.us'+market.path);
  const played=[...game.slice(0,7),'2026-12-08T00:00:00Z'];
  assert.match(window.deskMarketPilot.card(played).textContent,/No verified pregame snapshot/);
  window.deskMarketQuotes[game[6]]={...market,startsAt:played[7],observedAt:'2026-12-07T23:59:00Z'};
  assert.match(window.deskMarketPilot.card(played).textContent,/Pregame snapshot: Home · 63%/);
  assert.equal(window.deskMarketPilot.card(played).children.length,0);
});

test('post-pilot Pacific dates roll indefinitely as status only, without DB or provider access',async()=>{
  const {marketQuoteRoute}=await import('../worker/market-quotes.mjs');
  const {marketDays}=await import('../worker/market-pilot-slate.mjs');
  const denied=()=>assert.fail('unreviewed dates must not access DB or provider');
  const env={get DB(){return denied();}};
  const req=(query,method='GET')=>new Request('https://watchthedesk.com/api/desk-market-quotes?'+query,{method});
  const checks=[
    ['2026-12-10T07:59:59Z','2026-12-10','2026-12-11'], // Dec 9 Pacific
    ['2026-12-10T08:00:00Z','2026-12-11','2026-12-12'], // Pacific rollover
    ['2027-03-15T06:59:59Z','2027-03-15','2027-03-16'], // PDT / DST
    ['2027-03-15T07:00:00Z','2027-03-16','2027-03-17'],
    ['2027-01-01T07:59:59Z','2027-01-01','2027-01-02'],
  ];
  for(const [time,day,notYet] of checks){
    const at=Date.parse(time);
    const res=await marketQuoteRoute(req('day='+day),env,at,denied);
    assert.equal(res.status,200);
    assert.equal(res.headers.get('Cache-Control'),'no-store');
    assert.deepEqual(await res.json(),{quotes:{},history:{},availability:{day,state:'unavailable',reason:'no_verified_public_snapshot'}});
    assert.equal((await marketQuoteRoute(req('day='+notYet),env,at,denied)).status,400);
  }
  const now=Date.parse('2026-12-10T16:00:00Z');
  assert.deepEqual(await (await marketQuoteRoute(req('day=2026-12-10'),env,now,denied)).json(),{
    quotes:{},history:{},availability:{day:'2026-12-10',state:'unavailable',reason:'no_verified_public_snapshot'},
  });
  for(const q of ['day=2026-12-10&part=0','day=2026-02-30','day=2026-12-10&day=2026-12-09','day=','day=2026-12-10&part=-1','day=2026-11-28']){
    assert.equal((await marketQuoteRoute(req(q),env,now,denied)).status,400);
  }
  assert.equal((await marketQuoteRoute(req('day=2026-12-10','POST'),env,now,denied)).status,405);
  assert.equal(Object.hasOwn(marketDays,'2026-12-10'),false);
  assert.equal(Object.hasOwn(marketDays,'2026-12-11'),false);
});
