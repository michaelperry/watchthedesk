import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as calls from '../public/desk-primary-calls.js';
import {feedRows} from '../public/desk-anchor-feed.js';

const game=['LAL','Los Angeles Lakers','MIN','Minnesota Timberwolves',0,'7 PM','game1','2026-12-17T03:00:00Z','source','at'];
const roster=[['openai','Dot'],['neon','Neon']];
const final={status:'final',winner:'MIN',awayScore:107,homeScore:110};
const tie={status:'tie',winner:null,awayScore:100,homeScore:100};
const line={homePoints:-4.5,provider:'Pregame source',source:'https://example.org/line',observedAt:'2026-12-16T13:00:00Z'};
const spread={kind:'spread',team:'LAL',points:4.5,reason:'LAL can keep the margin close.',line};
const straight={kind:'straight_up',team:'MIN',points:null,reason:'Home advantage.'};
const pick={winner:'MIN',reason:'Minnesota has an extra rest day.',receivedAt:'2026-12-16T14:00:00Z',call:spread};
const read=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8');

test('LAL loses by 3 but covers +4.5. The outright projection and locked side are independent.',()=>{
  const p=calls.describe(game,pick,final);
  assert.equal(p.label,'Spread · LAL +4.5');
  assert.equal(p.projection,'Outright projection · MIN');
  assert.equal(p.result,'Won');
  assert.equal(p.line.href,line.source);
  assert.match(p.line.label,/Locked line · Pregame source/);
  assert.equal(calls.describe(game,{...pick,call:straight},final).label,'Straight up · MIN');
  assert.equal(calls.grade(game,{...spread,team:'MIN',points:-4.5},final),'loss');
  assert.equal(calls.grade(game,{...spread,team:'MIN',points:-4.5},{...final,homeScore:112}),'win');
  assert.equal(calls.grade(game,{...spread,points:3,line:{...line,homePoints:-3}},final),'push');
  assert.equal(calls.grade(game,straight,final),'win');
  assert.equal(calls.grade(game,{...straight,team:'LAL'},final),'loss');
});
test('ties, voids and missing scores never turn into manufactured wins or losses',()=>{
  assert.equal(calls.grade(game,straight,tie),'void');
  assert.equal(calls.grade(game,spread,tie),'win');
  assert.equal(calls.grade(game,{...spread,points:0,line:{...line,homePoints:0}},tie),'push');
  for(const call of [spread,straight]){
    assert.equal(calls.grade(game,call,{status:'void'}),'void');
    assert.equal(calls.grade(game,call,null),'pending');
    assert.equal(calls.grade(game,call,{...final,status:'live'}),'pending');
  }
  assert.equal(calls.grade(game,spread,{status:'final',winner:'MIN'}),'pending');
  assert.equal(calls.describe(game,{...pick,call:null},final),null);
  for(const patch of [{points:-4.5},{points:null},{team:'XYZ'},{kind:'other'}]){
    assert.equal(calls.describe(game,{...pick,call:{...spread,...patch}},final),null);
  }
  for(const patch of [{source:'javascript:alert(1)'},{source:'https://alice@example.org/'},{observedAt:game[7]}]){
    assert.equal(calls.describe(game,{...pick,call:{...spread,line:{...line,...patch}}},final).line,null);
  }
});
test('Anchor feed grades the declared side even when the projected winner is correct and the side loses',()=>{
  const rows=feedRows({games:[game],roster,leagues:['NBA'],predictions:()=>({openai:pick,neon:{...pick,call:undefined}}),
    scoreFor:()=>null,calls:()=>({}),finalFor:()=>({...final,homeScore:118})},{now:Date.parse('2026-12-17T07:00:00Z')});
  const dot=rows.find(r=>r.voice.key==='openai'),neon=rows.find(r=>r.voice.key==='neon');
  assert.equal(dot.voice.primary.label,'Spread · LAL +4.5');
  assert.equal(dot.result,'Lost');
  assert.equal(dot.voice.winner,'MIN');
  assert.equal(neon.result,'Correct');
  assert.equal(neon.voice.primary,undefined);
  assert.equal(neon.winner,'Minnesota Timberwolves');
});
test('Game Center retains the original score and winner result alongside the call grade',()=>{
  const code=read('desk.js'),start=code.indexOf('function gameCenterView(');
  const view=runInNewContext(code.slice(start,code.indexOf('\n}',start)+2)+'\ngameCenterView(game)',{
    game,window:{deskPrimaryCalls:calls},predictors:roster,finalFor:()=>({...final,homeScore:118,source:line.source}),
    predictionPicks:()=>({openai:pick}),anchorChoices:()=>({}),windows:['NBA'],
    validScoreForecast:()=>({awayScore:108,homeScore:111}),closestScoreForecasts:()=>null,
    fullDateFormat:{format:()=>''},pacificDay:()=> '2026-12-16'
  });
  assert.equal(view.picks[0].primary.result,'Lost');
  assert.equal(view.picks[0].result,'Correct');
  assert.equal(view.picks[0].forecast,'LAL 108 · MIN 111');
  assert.equal(view.picks[0].primary.reason,spread.reason);
  assert.equal(view.picks[0].reason,pick.reason);
});
test('board tiles display all locked calls and expose them to screen readers. A live feed cannot grade a pick',()=>{
  const el=()=>({
    dataset:{},children:[],classList:{add(){}},setAttribute(name,value){this[name]=value;},
    append(...nodes){this.children.push(...nodes);},replaceChildren(...nodes){this.children=nodes;}
  });
  const document={createElement:el,getElementById:el,addEventListener(){}},window={deskPrimaryCalls:calls};
  runInNewContext(read('desk-clarity.js'),{window,document});
  const picks={openai:pick,neon:{...pick,call:straight}};
  const text=target=>[target.textContent,...target.children.map(text)].join(' ');
  const draw=(official,feed)=>window.deskClarity.tile(game,picks,official,'NBA',false,0,roster,feed).children[0];
  const tile=draw(final);
  for(const label of ['Spread · LAL +4.5','Straight up · MIN','Outright projection · MIN','Dot','Neon','Won']){
    assert.ok(text(tile).includes(label));assert.ok(tile['aria-label'].includes(label));
  }
  const preview=draw(null,{bind:(_,g,paint)=>paint({...final,provider:'ESPN'})});
  assert.doesNotMatch(text(preview),/\b(?:Won|Lost|Push|Void)\b/);
  assert.match(text(draw({status:'void'})),/\bVoid\b/);
});

test('paper cards distinguish prices, stressed estimates, passes and independent settlement',t=>{
 const paper={decision:'pick',category:'spread',selection:'LAL +4.5',americanOdds:-110,decimalOdds:1+100/110,
  provider:'ESPN / DraftKings',observedAt:'2026-12-16T15:00:00Z',pricedAt:'2026-12-16T15:02:00Z',probability:.58,
  breakEven:110/210+.005,netRoi:.062,reason:'The quoted spread covers our expected margin.'};
 const el=()=>({children:[],append(...nodes){this.children.push(...nodes);}});
 const previous=globalThis.document;globalThis.document={createElement:el};
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 const text=node=>[node.textContent,...node.children.map(text)].filter(Boolean).join(' ');
 const render=(p,compact=false)=>text(calls.paperBlock(calls.describePaper(p),{compact}));
 const detail=render(paper);
 assert.match(detail,/Paper pick · Spread Pending LAL \+4.5 · -110/);
 assert.match(detail,/Estimated net ROI after stress \+6.2%/);
 assert.match(detail,/Estimated chance 58% · Break-even 52.9%/);
 assert.match(detail,/ESPN \/ DraftKings · Quoted Dec 16/);
 for(const [outcome,grade] of [['win','Won'],['loss','Lost'],['push','Push'],['void','Void']]){
   assert.ok(render({...paper,outcome},true).includes(grade));
 }
 assert.match(render({...paper,category:'prop',selection:'Example over 11.5',americanOdds:null,decimalOdds:2.15},true),/Example over 11.5 · 2.15 decimal/);
 const pass=render({decision:'pass',reason:'No qualifying price.',pricedAt:paper.pricedAt});
 assert.match(pass,/Paper decision · Pass No qualifying price./);assert.doesNotMatch(pass,/Pending|ROI|Won|Lost|Break-even/);
});

test('conviction follows outright probability, never a line, live score or missing estimate',()=>{
 for(const [pct,label] of [[50,'Slight lean'],[54,'Slight lean'],[55,'Lean'],[60,'Confident'],[70,'Strong conviction'],[80,'Highest conviction'],[99,'Highest conviction']]){
   assert.equal(calls.conviction({...pick,winnerProbability:pct/100}),'MIN to win · '+pct+'% · '+label);
 }
 for(const p of [undefined,null,'0.70',.49,1])assert.equal(calls.conviction({...pick,winnerProbability:p}),'');
});
test('one daily leader per anchor across the slate, independent of ordering, with a score and risk required',()=>{
 const games=['a','b','c','d','e'].map((id,i)=>game.with(6,id).with(7,i===4?'2026-12-18T03:00:00Z':game[7]));
 const predictions=g=>({openai:{...pick,winnerProbability:g[6]==='a'?.71:.8,counterpoint:g[6]==='b'?'':'Home foul trouble.'},
   neon:{...pick,winnerProbability:.69,counterpoint:'Home foul trouble.'}});
 for(const order of [games,[...games].reverse()]){
  const leader=calls.dailyLeaders(order,predictions,g=>g[6]!=='d',date=>date.toISOString().slice(0,10));
  assert.deepEqual(games.filter(g=>leader(g,'openai')).map(g=>g[6]),['c','e']);
  assert.ok(games.every(g=>!leader(g,'neon')));
 }
});
test('winner review uses signed margins and verified finals only',()=>{
 const forecast={awayScore:110,homeScore:107};
 assert.match(calls.review(game,{winner:'LAL'},forecast,final),/Winner missed, margin off by 6/);
 assert.match(calls.review(game,pick,final,final),/Winner right, exact score/);
 assert.match(calls.review(game,pick,{awayScore:100,homeScore:103},final),/exact margin/);
 assert.match(calls.review(game,pick,forecast,tie),/Tie, margin off by 3/);
 for(const result of [null,{status:'void'},{...final,status:'live'}])assert.equal(calls.review(game,pick,forecast,result),'');
});
