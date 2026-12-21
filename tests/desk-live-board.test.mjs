import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeBoard,watchBoard} from '../public/desk-live-board.js';
import {buildNotes} from '../public/desk-commentary.js';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const day='2026-12-16', now=Date.parse('2026-12-16T21:00:00Z');
const source='https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard';
const f={id:'nba-espn-777',league:'NBA',away:'Los Angeles Lakers',home:'Minnesota Timberwolves',
  awayCode:'LAL',homeCode:'MIN',startsAt:'2026-12-17T03:00:00.000Z',source,order:'at'};
const p={fixtureId:f.id,away:'LAL',home:'MIN',anchor:'openai',model:'gpt-6.2-astra',winner:'LAL',
  receivedAt:'2026-12-16T20:00:00Z',awayScore:115,homeScore:110,reason:'Original reasoning',
  counterpoint:'Minnesota has home court.',sources:[source]};
const final={fixtureId:f.id,away:'LAL',home:'MIN',startsAt:f.startsAt,awayScore:101,homeScore:105,source};
const packet={day,fixtures:[f],picks:[p],finals:[final]};
const days=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const state=()=>({games:[],leagues:['NBA'],picks:new Map(),finals:new Map(),sources:new Map(),days:new Set(),
  hasPick:()=>false,hasFinal:()=>false,dayOf:d=>days.format(d),timeOf:()=> '7:00 PM',
  nextDay:(s,n)=>new Date(Date.parse(s)+n*86400000).toISOString().slice(0,10)});
test('current public facts add once, a final waits for kickoff, no embedded picks or finals are replaced',()=>{
  const store=state();
  assert.ok(mergeBoard(store,packet,day,now));
  assert.equal(store.games.length,1);
  assert.equal(store.picks.get(f.id).openai.scoreForecast.awayScore,115);
  assert.equal(store.finals.size,0);
  assert.equal(mergeBoard(store,{...packet,picks:[{...p,reason:'overwrite'}]},day,now),false);
  assert.equal(store.picks.get(f.id).openai.reason,p.reason);
  const later=Date.parse('2026-12-17T06:00:00Z');
  assert.ok(mergeBoard(store,packet,day,later));
  assert.equal(store.finals.get(f.id).winner,'MIN');
  assert.equal(mergeBoard(store,packet,day,later),false);
  const locked={...state(),games:[store.games[0]],hasPick:()=>true,hasFinal:()=>true};
  assert.equal(mergeBoard(locked,packet,day,later),false);
  assert.equal(locked.picks.size+locked.finals.size,0);
});
test('identity, Pacific date, duplicate side conflicts, scores and receipt times fail closed',()=>{
  const store=state();
  assert.equal(mergeBoard(store,packet,'2026-12-17',now),false);
  assert.equal(mergeBoard(store,{...packet,fixtures:[f,{...f,awayCode:'ABC'}]},day,now),false);
  assert.equal(mergeBoard(store,{...packet,fixtures:[{...f,source:'javascript:1'}]},day,now),false);
  mergeBoard(store,{...packet,picks:[]},day,now);
  for(const patch of [{anchor:'bookie'},{model:''},{away:'MIN'},{home:'NYK'},{winner:'MIN'},
    {receivedAt:f.startsAt},{receivedAt:'2026-12-16T23:00:00Z'},{homeScore:-3},{awayScore:800},{awayScore:110}]) {
    assert.equal(mergeBoard(store,{...packet,picks:[{...p,...patch}]},day,now),false);
  }
  assert.equal(mergeBoard(store,{...packet,picks:[p,{...p,awayScore:116}]},day,now),false);
  assert.equal(mergeBoard(store,{...packet,fixtures:[{...f,startsAt:'2026-12-17T02:00:00Z'}]},day,now),false);
  assert.equal(store.picks.size,0);
  assert.equal(mergeBoard(store,{...packet,fixtures:[{...f,id:'alias'}],picks:[]},day,now),false);
  assert.equal(store.games.length,1);
  for(const bad of [{away:'BOS'},{startsAt:'2026-12-17T02:00:00Z'},{source:'data:,x'},{awayScore:105}]) {
    assert.equal(mergeBoard(store,{...packet,picks:[],finals:[{...final,...bad}]},day,Date.parse('2026-12-17T06:00Z')),false);
  }
});
test('the production board and commentary expose all five validated live forecasts including Neon',()=>{
  const s=state();
  const picks=['openai','grok','muse','claude','neon'].map(anchor=>({...p,anchor,model:anchor==='neon'?'gemini-4-neon':'example-model'}));
  mergeBoard(s,{...packet,picks},day,now);
  const code=readFileSync(new URL('../public/desk.js',import.meta.url),'utf8');
  const definitions=['validPicks','utcMillis','scoreNumber','scoreWinner','matchesScoreFixture','validScoreForecast',
    'visiblePicks','predictionPicks','neonBenchmark','finalFor'].map(name=>{
      const start=code.indexOf('function '+name+'(');
      assert.ok(start>0);
      return code.slice(start,code.indexOf('\n}',start)+2);
    }).join('\n');
  const roster=picks.map(row=>[row.anchor,row.anchor]);
  const api=runInNewContext(definitions+'\n;({predictionPicks,validScoreForecast,finalFor})',{
    liveBoard:s,agents:roster.slice(0,4),windows:s.leagues,pacificDay:s.dayOf,slatePicks:{},neonBenchmarks:{},
    verifiedFinals:{},Date:class extends Date {static now(){return now;}}
  });
  const notes=buildNotes({...s,roster,predictions:api.predictionPicks,scoreFor:api.validScoreForecast,calls:()=>({})},now);
  assert.equal(notes[0].voices.length,5);
  assert.ok(notes[0].voices.every(v=>v.forecast.away===115 && v.market===null));
  mergeBoard(s,packet,day,Date.parse('2026-12-17T06:00Z'));
  assert.equal(api.finalFor(s.games[0]).winner,'MIN');
});
test('the Picks page separates cancellations from missing picks and counts games independently of five-agent coverage',()=>{
  const s={...state(),eligibility:new Map()};
  const canceled={...f,id:'cancel',awayCode:'AAA',homeCode:'BBB',away:'Alpha',home:'Beta',
    startsAt:'2026-12-17T04:00:00.000Z',forecastStatus:'closed',state:'canceled'};
  const data={...packet,fixtures:[{...f,forecastStatus:'eligible',state:'scheduled'},canceled],finals:[]};
  mergeBoard(s,data,day,now);
  const js=readFileSync(new URL('../public/desk.js',import.meta.url),'utf8');
  const block=js.slice(js.indexOf('  const scheduleCoverage='),js.indexOf('  document.querySelector("#archive-context").hidden='));
  const render=()=>{
    const label={},context={selectedPacificDay:day,liveBoard:s,todayGames:s.games,expectsFiveAnchors:()=>true,
      predictors:['openai','grok','muse','neon','claude'].map(k=>[k,k]),predictionPicks:g=>s.picks.get(g[6])||{},
      dayLabelFormat:{format:()=>day},document:{querySelector:()=>label}};
    runInNewContext(block,context);
    return [label.textContent,context.todayGames.length];
  };
  const [notice,count]=render();
  assert.equal(count,1);assert.equal(s.games.length,2);
  assert.match(notice,/Picks cover 1 of 1 game\. 1 of 5 Anchor forecasts published/);
  assert.match(notice,/Alpha vs. Beta was canceled/);
  s.picks.set('cancel',{openai:{}});
  assert.equal(render()[1],2);
  s.picks.delete('cancel');
  mergeBoard(s,{...data,fixtures:[data.fixtures[0],{...canceled,state:'scheduled',forecastStatus:'eligible'}]},day,now);
  assert.equal(render()[1],2);assert.match(render()[0],/Picks cover 1 of 2 games/);
  assert.doesNotMatch(render()[0],/was canceled/);
});
test('polls both Pacific days, leaves old data on transient errors and refreshes at rollover and resume',async()=>{
  const s=state(),win=new EventTarget(),doc=new EventTarget(),requested=[];
  let t=now, tick, changes=0;
  win.setInterval=fn=>{tick=fn;return 1;};win.clearInterval=()=>{};
  const stop=watchBoard({...s,changed(){changes++;}},{win,doc,now:()=>t,read:async(path,opts)=>{
    requested.push(path);assert.equal(opts.credentials,'omit');
    if(path.endsWith(day)&&requested.length===1)return Response.json(packet);
    throw Error('offline');
  }});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(changes,1);assert.equal(requested.length,2);assert.ok(requested[1].endsWith('2026-12-17'));
  t+=179000;await tick();assert.equal(requested.length,2);
  t+=1000;doc.hidden=true;await tick();assert.equal(requested.length,2);
  doc.hidden=false;await tick();assert.equal(requested.length,4);assert.equal(s.games.length,1);
  t=Date.parse('2026-12-17T07:59:59Z');await tick();t+=2000;await tick();
  assert.equal(requested.length,8);assert.ok(requested.at(-1).endsWith('2026-12-18'));
  assert.equal(changes,1);stop();
});

test('archive scores fetch the selected past slate once without refetching current picks',async()=>{
 const s=state(),doc=new EventTarget(),win=new EventTarget(),archiveDate=new EventTarget();
 win.setInterval=()=>1;win.clearInterval=()=>{};
 const seen=[],changed=[];
 let past=null;
 const stop=watchBoard({...s,archiveDate,pastDay:()=>past,changed:days=>changed.push(...days)},
   {doc,win,now:()=>now+86400000,read:async path=>{
     seen.push(path);return Response.json(path.endsWith(day)?packet:{});
   }});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(seen.length,2);
 past=day;archiveDate.dispatchEvent(new Event('change'));
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(seen.length,3);assert.deepEqual(changed,[day]);
 assert.equal(s.finals.get(f.id).winner,'MIN');
 win.dispatchEvent(new Event('hashchange'));
 assert.equal(seen.length,3);
 stop();
});

const baseCollege=['MIDTEN','Middle Tenn.','UAB','UAB',0,'7 PM','ncaam-ncaa-6652427',f.startsAt,'official','vs'];
const school={id:'ncaam-espn-401919026',fixtureId:'ncaam-espn-401919026',league:'NCAA men’s basketball',
  awayCode:'MTSU',away:'Middle Tennessee Blue Raiders',homeCode:'UAB',home:'UAB Blazers',
  awayTeamId:'2393',homeTeamId:'5',espnEventId:'401919026',sourceFixtureId:'401919026',forecastStatus:'eligible',
  startsAt:f.startsAt,order:'at',source:'https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/scoreboard?dates=20261216'};
const schoolPick={...p,fixtureId:school.id,away:'MTSU',home:'UAB',winner:'MTSU'};
const schoolStore=()=>({...state(),games:[baseCollege],leagues:[school.league],eligibility:new Map()});
const schoolPacket={day,fixtures:[school],picks:[schoolPick],finals:[]};
test('a verified, empty school placeholder changes to the live ID once, including future refreshes',()=>{
  const store=schoolStore();
  assert.equal(mergeBoard(store,schoolPacket,day,now),true);
  assert.equal(store.games.length,1);assert.equal(store.games[0][6],school.id);
  assert.equal(store.picks.get(school.id).openai.winner,'MTSU');
  assert.equal(store.eligibility.get(school.id),'eligible');
  assert.equal(mergeBoard(store,schoolPacket,day,now),false);
  assert.equal(mergeBoard(store,{...schoolPacket,picks:[{...schoolPick,anchor:'muse'}]},day,now),true);
  assert.equal(store.games.length,1);assert.equal(store.picks.get(school.id).muse.winner,'MTSU');
});
test('the alias cannot erase a prior filing, absorb a partial match or win by packet order',()=>{
  const other={...school,id:'ncaam-espn-9',fixtureId:'ncaam-espn-9',espnEventId:'9',sourceFixtureId:'9'};
  const unknown=[{awayTeamId:'777'},{away:'Middle Tennessee Test'},{awayCode:'UAB'},
    {order:'home-vs'},{homeCode:'DUKE',homeTeamId:'150',home:'Duke Blue Devils'},{source:'https://example.org/1'}];
  for(const fixtures of [...unknown.map(change=>[{...school,...change}]),[other,school],[school,other]]){
    const store=schoolStore();
    assert.equal(mergeBoard(store,{...schoolPacket,fixtures},day,now),false);
    assert.deepEqual(store.games,[baseCollege]);assert.equal(store.picks.size,0);
  }
  for(const lock of [{hasPick:()=>true},{hasFinal:()=>true},{hasFiling:()=>true},
    {finals:new Map([[baseCollege[6],{}]])},{picks:new Map([[baseCollege[6],{}]])}]){
    const store={...schoolStore(),...lock};
    assert.equal(mergeBoard(store,schoolPacket,day,now),false);
    assert.deepEqual(store.games,[baseCollege]);
  }
  const oldPick={...schoolPick,fixtureId:baseCollege[6],away:baseCollege[0],winner:baseCollege[0]};
  const store=schoolStore();
  mergeBoard(store,{...schoolPacket,picks:[schoolPick,oldPick]},day,now);
  assert.deepEqual(store.games,[baseCollege]);assert.equal(store.picks.has(school.id),false);
});

const paper={decision:'pick',category:'underdog',selection:'MIN to win',team:'MIN',points:null,americanOdds:125,decimalOdds:2.25,
 provider:'ESPN / DraftKings',observedAt:'2026-12-16T20:05:00Z',pricedAt:'2026-12-16T20:06:00Z',
 probability:.51,breakEven:1/2.25+.005,netRoi:.09,reason:'The listed price covers the uncertainty.'};
const withPaper=(value,patch={})=>({...packet,picks:[{...p,paper:value,...patch}],finals:[]});
test('a locked forecast can receive its first paper pick and one settlement without changing the forecast or the price',()=>{
 const s=state(),row=()=>s.picks.get(f.id).openai;
 mergeBoard(s,packet,day,now);
 const original=row();
 assert.equal(mergeBoard(s,withPaper(paper,{reason:'Changed rationale'}),day,now),false);
 assert.equal(mergeBoard(s,withPaper(paper,{awayScore:120}),day,now),false);
 assert.equal(mergeBoard(s,withPaper(paper,{receivedAt:'2026-12-16T19:55:00Z'}),day,now),false);
 assert.equal(mergeBoard(s,withPaper({...paper,outcome:'win'}),day,now),true);
 assert.equal(row().paper.outcome,undefined);assert.ok(Object.isFrozen(row().paper));
 assert.equal(row().scoreForecast,original.scoreForecast);assert.equal(row().sources,original.sources);
 assert.deepEqual(row(),{...original,paper});
 const after=Date.parse(f.startsAt)+7200000;
 for(const patch of [{americanOdds:180},{probability:.65},{selection:'LAL to win'},{team:'LAL'},{netRoi:.13},{reason:'Different reason'}]){
   assert.equal(mergeBoard(s,withPaper({...paper,...patch,outcome:'win'}),day,after),false);
 }
 assert.equal(mergeBoard(s,withPaper({...paper,outcome:'win'}),day,after),true);
 assert.equal(row().paper.outcome,'win');
 assert.equal(mergeBoard(s,withPaper({...paper,outcome:'loss'}),day,after),false);
 assert.equal(mergeBoard(s,withPaper(paper),day,after),false);
 assert.equal(row().paper.outcome,'win');assert.equal(row().winner,'LAL');
});
test('pass and prop receipts remain distinct. Malformed odds or late prices never erase a valid winner forecast',()=>{
 const pass={decision:'pass',reason:'No qualifying price was available.',pricedAt:paper.pricedAt};
 const s=state();mergeBoard(s,withPaper(pass),day,now);
 assert.deepEqual(s.picks.get(f.id).openai.paper,pass);
 assert.equal(mergeBoard(s,withPaper(paper),day,now),false);
 const prop={...paper,breakEven:1/2.25,category:'prop',team:null,americanOdds:null,selection:'Sample player > 21.5 points',points:null,provider:'Polymarket international'};
 const props=state();mergeBoard(props,withPaper(prop),day,now);
 assert.deepEqual(props.picks.get(f.id).openai.paper,prop);
 for(const selection of ['Sample player < 22 points','Sample player ≥ 22 points','Sample player ≤ 21.5 points']){
   const store=state();mergeBoard(store,withPaper({...prop,selection}),day,now);
   assert.equal(store.picks.get(f.id).openai.paper.selection,selection);
 }
 const markup=state();mergeBoard(markup,withPaper({...prop,selection:'<a> > 3 points'}),day,now);
 assert.equal(markup.picks.get(f.id).openai.paper,undefined);
 for(const patch of [{category:'invented'},{team:'XYZ'},{americanOdds:0},{decimalOdds:1},{pricedAt:f.startsAt},
   {observedAt:'2026-12-16T20:08:00Z'},{observedAt:'2026-12-16T20:02:00Z'},{decimalOdds:2.4},{breakEven:.7},
   {reason:'<script>'},{selection:''},{provider:' '},{netRoi:Infinity},{netRoi:.049},
   {probability:1.2},{breakEven:NaN},{category:'spread',points:3.2}]){
   const store=state();assert.ok(mergeBoard(store,withPaper({...paper,...patch}),day,now));
   assert.equal(store.picks.get(f.id).openai.winner,'LAL');
   assert.equal(store.picks.get(f.id).openai.paper,undefined,JSON.stringify(patch));
 }
});
