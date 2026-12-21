import test from 'node:test';
import assert from 'node:assert/strict';
import {summarize} from '../worker/forecast-record.mjs';
const base={day:'2026-12-17',game:'g',sport:'NBA',home:'B',away:'A',team:'A',w:'B',kind:'spread',points:3,market:.41,prob:.64,agent:'openai'};
const final=(a,h)=>new Map([[base.day+'|g',{a,h,home:'B',away:'A'}]]);
const score=(rows,fin)=>summarize(rows,fin,base.day,base.day);
test('a push, pending game or tie cannot improve win percentage',()=>{
 const a=score([base,base],final(104,107)).agents.openai;
 assert.equal(a.spread.graded,0);assert.equal(a.spread.pushes,1);assert.equal(a.winner.wins,1);
 assert.equal(score([base],new Map()).agents.openai.spread.pending,1);
 const tie=score([base],final(102,102)).agents.openai;
 assert.equal(tie.spread.wins,1);assert.equal(tie.winner.voids,1);assert.equal(tie.matched.graded,0);
});
test('same-line comparisons exclude missing, conflicting or even markets and keep both majority and individual records',()=>{
 const votes=['openai','grok','claude','neon','muse'].map((agent,i)=>({...base,agent,w:i<3?'B':'A'}));
 const s=score(votes,final(100,99));
 assert.equal(s.majority.givenUp,1);assert.equal(s.majority.favorite.wins,1);
 assert.equal(s.agents.muse.winner.wins,1);assert.equal(s.agents.openai.spread.wins,1);
 assert.equal(s.agents.openai.winner.losses,1);
 assert.equal(score(votes.slice(1),final(100,99)).majority.entries,0);
 for(const market of [.5,null,.42]){
   const x=score([{...votes[0],market},...votes.slice(1)],final(100,99));
   assert.equal(x.majority.matched.graded,0);assert.equal(x.majority.winner.graded,1);
 }
});

import {forecastRecord} from '../worker/forecast-record.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const favorite={team:'B',decimalOdds:1.5};
const priced={decision:'pick',category:'underdog',team:'A',points:null,decimalOdds:2.5,baseline:favorite};
const prop={decision:'pick',category:'prop',marketId:'pm:73',tokenId:'44',side:'yes',decimalOdds:2.1,baseline:favorite};
const withPaper=(paper,rest={})=>({...base,paper,...rest});
test('one-unit prices include a charge on both outcomes and preserve matched and all-favorite records',()=>{
 const s=score([withPaper(JSON.stringify(priced))],final(101,100)),v=s.agents.openai.value;
 assert.equal(v.risk,1);assert.equal(v.settled,1);assert.equal(v.profit,1.4875);assert.equal(v.roi,1.4875);
 assert.equal(v.paired.baselineProfit,-1.0075);assert.equal(v.paired.baselineRoi,-1.0075);
 assert.equal(v.allFavorites.profit,-1.0075);assert.equal(v.byType.underdog.wins,1);
 assert.deepEqual(v,s.leagues.NBA.openai.value);assert.deepEqual(v,s.value);
 assert.ok(!('value' in s.majority));
 const loss=score([withPaper(priced)],final(99,100)).agents.openai.value;
 assert.equal(loss.profit,-1.0125);assert.equal(loss.allFavorites.profit,.4925);
 assert.equal(loss.byType.underdog.paired.profit,-1.0125);
 assert.equal(loss.paired.settled,1);
});
test('pushes, voids, passes, unsigned historical calls and unmatched finals never earn returns',()=>{
 const spread={...priced,category:'spread',points:3};
 const push=score([withPaper(spread)],final(101,104)).value;
 assert.equal(push.pushes,1);assert.equal(push.risk,0);assert.equal(push.roi,null);
 assert.equal(push.paired.settled,0);assert.equal(push.allFavorites.settled,1);
 const voided=score([withPaper({...priced,outcome:'void'})],new Map()).value;
 assert.equal(voided.voids,1);assert.equal(voided.allFavorites.voids,1);assert.equal(voided.risk,0);
 const pass=score([withPaper({decision:'pass',baseline:favorite})],final(101,104)).value;
 assert.equal(pass.passes,1);assert.equal(pass.passRate,1);assert.equal(pass.settled,0);
 assert.equal(pass.roi,null);assert.equal(pass.allFavorites.profit,.4925);assert.equal(pass.paired.settled,0);
 const fin=final(110,102);fin.get(base.day+'|g').away='Other team';
 const unverified=score([withPaper({...priced,outcome:'win'})],fin).value;
 assert.equal(unverified.pending,1);assert.equal(unverified.profit,0);
 for(const invalid of [undefined,null,'{invalid',{}, {...priced,team:'X'},{...priced,decimalOdds:1},{...priced,decimalOdds:'5'},{...spread,points:null}]){
  const s=score([withPaper(invalid)],final(110,102));
  assert.equal(s.value.decisions,0);assert.equal(s.agents.openai.winner.graded,1);
 }
});
test('a signed player result can settle before the final and never incurs a second cost',()=>{
 const result=outcome=>score([withPaper({...prop,outcome})],new Map()).value;
 assert.equal(result('win').profit,1.1);assert.equal(result('loss').profit,-1);
 assert.equal(result('void').voids,1);assert.equal(result('void').risk,0);
 assert.equal(result('win').paired.settled,0);assert.equal(result('win').allFavorites.pending,1);
 assert.equal(result('push').pending,1);
 const v=score([withPaper(prop)],final(94,105)).value;
 assert.equal(v.pending,1);assert.equal(v.byType.prop.pending,1);assert.equal(v.allFavorites.settled,1);
 const paired=score([withPaper({...prop,outcome:'win'})],final(94,105)).value;
 assert.equal(paired.paired.profit,1.1);assert.equal(paired.paired.baselineProfit,.4925);
});
test('repeat votes cannot multiply aggregate profits or turn one priced game into five favorite bets',()=>{
 const agents=['openai','grok','claude','muse','neon'];
 const votes=agents.map((agent,i)=>withPaper({...priced,decimalOdds:i?4:2.5},{agent,filed:'2026-12-17T11:0'+i+':00Z'}));
 const s=score([...votes].reverse(),final(100,99));
 assert.equal(s.value.byType.underdog.profit,1.4875);assert.equal(s.value.settled,1);
 assert.equal(s.value.decisions,1);assert.equal(s.value.allFavorites.settled,1);
 assert.equal(s.agents.grok.value.profit,2.98);assert.equal(s.majority.winner.graded,1);
 const extra=[withPaper({...priced,category:'spread',points:4},{agent:'muse'}),
  withPaper({decision:'pass',baseline:favorite},{agent:'neon'})];
 const x=score([...votes.slice(0,3),...extra],final(100,99));
 assert.equal(x.value.settled,2);assert.equal(x.value.allFavorites.settled,1);
 assert.equal(x.value.byType.spread.settled,1);assert.equal(x.value.passes,0);
 assert.equal(x.agents.neon.value.passRate,1);
 const props=agents.map((agent,i)=>withPaper({...prop,outcome:'win',tokenId:i===2?'99':'44'},{agent}));
 assert.equal(score(props,final(100,99)).value.byType.prop.settled,2);
});
test('reads the journal by exact fixture key in SQLite, keeping unmatched picks and private data separate',async()=>{
 const sql=new DatabaseSync(':memory:');
 sql.exec('CREATE TABLE desk_auto_jobs(day TEXT,provider TEXT,kind TEXT,state TEXT,accepted TEXT,result TEXT); CREATE TABLE desk_auto_days(day TEXT,finals TEXT)');
 const put=sql.prepare('INSERT INTO desk_auto_jobs VALUES (?,?,?,?,?,?)');
 const pick=fixtureId=>({fixtureId,league:'NBA',home:'B',away:'A',winner:'B',strategy:'independent-v2',inputFacts:['private raw research'],call:{kind:'straight_up',team:'B'}});
 put.run(base.day,'openai','picks','published',JSON.stringify([pick('g'),pick('other')]),JSON.stringify({g:priced,missing:priced}));
 put.run(base.day,'claude','picks','published',JSON.stringify([pick('g')]),null);
 put.run(base.day,'neon','picks','claimed',JSON.stringify([pick('g')]),JSON.stringify({g:priced}));
 sql.prepare('INSERT INTO desk_auto_days VALUES (?,?)').run(base.day,JSON.stringify([{fixtureId:'g',home:'B',away:'A',awayScore:110,homeScore:109}]));
 const db={prepare(query){const q=sql.prepare(query);return {bind(...params){return {all:async()=>({results:q.all(...params)})};}};}};
 const s=await forecastRecord(db,base.day,'2026-11-20',Date.parse(base.day));
 assert.equal(s.agents.openai.entries,2);assert.equal(s.agents.openai.value.settled,1);
 assert.equal(s.agents.claude.entries,1);assert.equal(s.agents.claude.value.decisions,0);
 assert.equal(s.agents.neon.entries,0);assert.equal(s.value.profit,1.4875);
 assert.doesNotMatch(JSON.stringify(s),/private raw research/);
 sql.close();
});
test('the public view puts net returns, prices and matched comparisons ahead of accuracy',async()=>{
 const script=readFileSync(new URL('../public/desk-forecast-record.js',import.meta.url),'utf8');
 const element=()=>({dataset:{},children:[],append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;}});
 const status=element(),content=element(),panel={querySelector:k=>k==='[role=status]'?status:content};
 const data=score([withPaper(priced)],final(103,102));
 runInNewContext(script,{document:{getElementById:()=>panel,createElement:element,addEventListener(){}},
  location:{hash:'#track-record/markets'},window:{addEventListener(){}},setInterval(){},AbortSignal,
  fetch:async()=>({ok:true,json:async()=>data})});
 await new Promise(resolve=>setImmediate(resolve));
 const view=JSON.stringify(content);
 assert.match(view,/Confidence vs. results/);assert.match(view,/64.0%/);
 assert.match(view,/Paper returns by Anchor/);assert.match(view,/Underdogs/);
 assert.match(view,/\+148\.8%/);assert.match(view,/Against the favorite/);
 assert.ok(view.indexOf('Returns by pick type')<view.indexOf('Primary pick accuracy'));
 assert.match(view,/Pushes and voids/);assert.match(view,/first filed price/);
});
