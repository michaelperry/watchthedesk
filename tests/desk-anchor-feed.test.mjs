import test from 'node:test';
import assert from 'node:assert/strict';
import {feedRows} from '../public/desk-anchor-feed.js';
const now=Date.parse('2026-12-16T17:00:00Z');
const at=n=>new Date(now+n*60000).toISOString();
const game=(id,offset=45)=>['AAA','Alpha','BBB','Beta',0,'9 AM',id,at(offset),'source','at'];
const pick=(n,winner='AAA')=>({winner,reason:'Verified reasoning',counterpoint:'Schedule risk',receivedAt:at(n)});
const fixture=(games,predictions,finalFor=()=>null)=>({
  games,predictions,finalFor,roster:[['openai','Dot'],['neon','Neon'],['claude','Claude'],['grok','Grok'],['muse','Muse'],['bookie','Baseline']],
  leagues:['NBA'],scoreFor:(_,p)=>p.scoreForecast,calls:()=>({})
});
test('the feed spans more than a page of games, newest first, with the original counterpoint and correct predictor',()=>{
  const games=Array.from({length:23},(_,i)=>game('g'+i));
  const input=fixture(games,g=>({openai:pick(-30+Number(g[6].slice(1))),neon:pick(-90,'BBB'),bookie:pick(0)}));
  const rows=feedRows(input,{now});
  assert.equal(rows.length,46);assert.equal(rows[0].note.id,'g22');assert.equal(rows[0].voice.name,'Dot');
  assert.equal(rows[0].voice.counter,'Schedule risk');assert.equal(rows.at(-1).winner,'Beta');
  const only=feedRows(input,{anchor:'neon',now});
  assert.equal(only.length,23);assert.ok(only.every(r=>r.voice.name==='Neon'));
});
test('never substitute a market, missing reason, late filing, future score or invalid route for a valid pregame receipt',()=>{
  const rows=feedRows(fixture([game('valid'),game('bad/link')],()=>({
    openai:{...pick(-1),scoreForecast:{receivedAt:at(1),awayScore:101,homeScore:90}},
    muse:pick(1),neon:{...pick(-1),reason:' '},claude:{...pick(-1),availableAt:at(2)},grok:pick(-1,'XYZ')
  })),{now});
  assert.equal(rows.length,1);assert.equal(rows[0].voice.forecast,null);
  assert.equal(feedRows(fixture([game('closed',-2)],()=>({grok:pick(-1)})),{now}).length,0);
  assert.equal(feedRows(fixture([game('empty')],()=>({})),{now}).length,0);
});
test('the upcoming filter excludes games at kickoff and archived outcomes keep their original call',()=>{
  const input=fixture([game('started',0),game('next'),game('final',-5)],()=>({grok:pick(-20)}),g=>
    g[6]==='final'?{status:'final',winner:'BBB'}:null);
  assert.deepEqual(feedRows(input,{now,upcoming:true}).map(x=>x.note.id),['next']);
  const done=feedRows(input,{now}).find(r=>r.note.id==='final');
  assert.equal(done.result,'Missed');assert.equal(done.winner,'Alpha');
});

test('a priced pick, its grade and the original outright forecast stay independent in the feed',()=>{
 const paper={decision:'pick',category:'underdog',team:'BBB',selection:'Beta to win',americanOdds:155,decimalOdds:2.55,
   probability:.45,breakEven:1/2.55,netRoi:.08,provider:'ESPN / DraftKings',observedAt:at(-40),pricedAt:at(-35),
   reason:'The posted odds allow room for uncertainty.',outcome:'win'};
 const input=fixture([game('played',-10)],()=>({
   openai:{...pick(-60),paper,call:{kind:'straight_up',team:'AAA',points:null,reason:'Home form.'}},
   neon:{...pick(-50),paper:{decision:'pass',reason:'The odds leave little margin.',pricedAt:at(-35)}}
 }),()=>({status:'final',winner:'BBB'}));
 const rows=feedRows(input,{now}),dot=rows.find(r=>r.voice.key==='openai'),neon=rows.find(r=>r.voice.key==='neon');
 assert.equal(dot.result,'Lost');assert.equal(dot.voice.primary.projection,'Outright projection · AAA');
 assert.equal(dot.voice.paper.grade,'Won');assert.equal(dot.voice.paper.selection,'Beta to win · +155');
 assert.equal(neon.voice.paper.title,'Paper decision · Pass');assert.equal(neon.voice.paper.grade,undefined);
 assert.equal(neon.voice.winner,'AAA');
});
