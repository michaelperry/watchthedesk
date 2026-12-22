import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {autopilotRoute} from '../worker/autopilot.mjs';
import {forecastRecord} from '../worker/forecast-record.mjs';

const policy='net-roi-v1',today='2026-12-17',now=Date.parse('2026-12-18T07:59:00Z');
const migration=readFileSync(new URL('../drizzle/0011_autopilot.sql',import.meta.url),'utf8');
const game=(fixtureId,league='NBA')=>({fixtureId,league,home:'B',away:'A',winner:'B',strategy:'independent-v2',
 inputFacts:['private evidence'],receiptSha256:'private receipt',call:{kind:'straight_up',team:'B'}});
const score=(fixtureId,a,h)=>({fixtureId,away:'A',home:'B',awayScore:a,homeScore:h});
const dog={policy,decision:'pick',team:'A',category:'underdog',decimalOdds:2.5,baseline:{team:'B',decimalOdds:1.5}};
const prop={policy,decision:'pick',category:'prop',decimalOdds:2.1,tokenId:'private token',question:'private question',
 baseline:dog.baseline,marketId:'pm:123',side:'yes'};
function setup(t){
 const sql=new DatabaseSync(':memory:');t.after(()=>sql.close());sql.exec(migration);
 const reads=[];let n=0;
 const DB={prepare(query){
   assert.match(query,/^SELECT /i);
   return {bind(...args){return {all:async()=>{
    reads.push({query,args});
    return {results:sql.prepare(query).all(...args)};
   }};}};
 }};
 function job(day,picks,result,{agent='openai',kind='picks',state='published'}={}){
  const key='j'+(++n);
  sql.prepare('INSERT INTO desk_auto_jobs(job_key,day,spend_day,kind,provider,slots,request_hash,max_cents,created,state,accepted,result) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)')
   .run(key,day,day,kind,agent,'[]','hash',1,n,state,JSON.stringify(picks),typeof result==='string'?result:JSON.stringify(result));
  return key;
 }
 const settle=(day,...scores)=>sql.prepare('INSERT INTO desk_auto_days(day,finals,updated) VALUES(?,?,0)').run(day,JSON.stringify(scores));
 const request=(path='agent-rankings',at=now,method='GET')=>autopilotRoute(
  new Request('https://watchthedesk.com/api/desk-autopilot/'+path,{method}),{DB},at);
 async function ranks(at){
  const response=await request('agent-rankings',at);assert.equal(response.status,200);
  const text=await response.text();assert.doesNotMatch(text,/private|tokenId|contractUrl|receiptSha|inputFacts/);
  return JSON.parse(text);
 }
 return {DB,sql,reads,job,settle,request,ranks};
}
test('full net history spans more than 90 days, uses Pacific slate days and keeps the 28-day record intact',async t=>{
 const {job,settle,ranks,request}=setup(t);
 job('2026-07-01',[game('old')],{old:{...dog,policy:'retired'}});
 job('2026-08-02',[game('id.with.dots','NBA Cup')],{'id.with.dots':dog});
 settle('2026-08-02',score('id.with.dots',104,103));
 job('2026-11-30',[game('id.with.dots','NFL')],{'id.with.dots':dog});
 settle('2026-11-30',score('id.with.dots',13,21));
 job(today,[game('id.with.dots','NHL')],{'id.with.dots':dog},{agent:'muse'});
 job('2026-12-18',[game('tomorrow')],{tomorrow:dog});
 const before=await (await request('forecast-record')).json();
 assert.equal(before.from,'2026-11-20');assert.equal(before.agents.openai.entries,1);
 assert.deepEqual(await ranks(),{policy,from:'2026-08-02',through:today,rows:[
  ['2026-08-02','NBA Cup','openai','underdog',1,0,1.4875,0,0,0,1,1.4875,-1.0075],
  ['2026-11-30','NFL','openai','underdog',0,1,-1.0125,0,0,0,1,-1.0125,.4925],
  [today,'NHL','muse','underdog',0,0,0,1,0,0,0,0,0]
 ]});
 assert.deepEqual(await (await request('forecast-record')).json(),before);
 const tomorrow=await ranks(now+60000);
 assert.equal(tomorrow.through,'2026-12-18');assert.equal(tomorrow.rows.length,4);
});
test('each league, agent and pick type reconciles with the original journal including matched-only profits',async t=>{
 const {job,settle,ranks,DB}=setup(t);
 const tickets={one:dog,two:dog,three:{...dog,category:'spread',points:3},four:{...dog,category:'spread',points:-2.5},
  five:{...prop,outcome:'win'},six:{...prop,outcome:'loss'},seven:{...prop,outcome:'void'},eight:prop,
  nine:{...dog,category:'favorite',decimalOdds:1.5,team:'B'},ten:{...dog,category:'even',decimalOdds:1.9,baseline:null},
  eleven:{...dog,category:'spread',points:2.5,outcome:'void'},twelve:{...dog,outcome:'win'},thirteen:{...dog,decision:'pass'}};
 const picks=Object.keys(tickets).map(id=>game(id));
 job(today,picks,tickets);
 job(today,[game('one')],{one:{...dog,decimalOdds:4}}); // same agent and game never counted twice
 job(today,[game('one')],{one:dog},{agent:'neon'});
 job(today,[game('baseball','MLB')],{baseball:{...dog,baseline:null}});
 settle(today,score('one',6,3),score('two',1,3),score('three',101,104),score('four',112,109),
   score('five',75,80),score('seven',3,4),score('eight',8,4),score('nine',4,9),score('ten',7,8),
   {...score('twelve',11,5),home:'Other'},score('baseball',2,1));
 const data=await ranks(),record=await forecastRecord(DB,today,today,now);
 assert.equal(data.rows.length,7);
 for(const [day,sport,agent,type,...values] of data.rows){
  assert.equal(day,today);
  const v=record.leagues[sport][agent].value.byType[type],m=v.paired;
  assert.deepEqual(values,[v.wins,v.losses,v.profit,v.pending,v.pushes,v.voids,m.settled,m.profit,m.baselineProfit]);
 }
 const values=k=>data.rows.find(r=>r[1]==='NBA'&&r[2]==='openai'&&r[3]===k).slice(4);
 assert.deepEqual(values('prop'),[1,1,.1,1,0,1,1,1.1,.4925]);
 assert.deepEqual(values('underdog'),[1,1,.475,1,0,0,2,.475,-.515]);
 assert.deepEqual(values('spread'),[1,0,1.4875,0,1,1,1,1.4875,-1.0075]);
 assert.deepEqual(values('even'),[0,1,-1.0095,0,0,0,0,0,0]);
});
test('only matching, signed-policy paper picks qualify and errors cannot manufacture a history start',async t=>{
 const {job,request,ranks}=setup(t);
 job(today,[game('x')],{x:dog},{state:'claimed'});
 job(today,[game('x')],{x:dog},{kind:'astra'});
 job(today,[game('x')],{x:dog},{agent:'unknown'});
 job(today,[game('x')],{other:dog});
 job(today,[game('x')],'{broken');
 job(today,[game('x')],{x:{...dog,decision:'pass'}});
 job(today,[{...game('x'),strategy:'old'}],{x:dog});
 job(today,[game('x')],{x:{...dog,policy:undefined}});
 job(today,[game('x')],{x:{...prop,fixtureId:'wrong'}});
 for(const invalid of [null,'unexpected',{...dog,team:'not a side'},{...dog,decimalOdds:1},{...dog,category:'spread',points:1.25}]){
  job(today,[game('x')],{x:invalid});
 }
 assert.deepEqual(await ranks(),{policy,from:null,through:today,rows:[]});
 assert.equal((await request('agent-rankings',now,'POST')).status,404);
 assert.equal((await request('agent-rankings?day=2026-12-17')).status,404);
});
test('cache isolates bindings, reuses settled blocks and refreshes a pending prop when only the ticket changes',async t=>{
 const a=setup(t),b=setup(t);
 a.job('2026-10-01',[game('old')],{old:dog});
 a.settle('2026-10-01',score('old',2,3));
 const key=a.job('2026-11-01',[game('prop')],{prop});
 a.job(today,[game('latest')],{latest:dog});
 const first=await a.ranks(),count=a.reads.length;
 assert.equal(first.rows[1][7],1);assert.equal(first.rows[1][10],0);
 assert.deepEqual(await a.ranks(now+30000),first);assert.equal(a.reads.length,count);
 assert.deepEqual((await b.ranks()).rows,[]);
 a.sql.prepare('UPDATE desk_auto_jobs SET result=? WHERE job_key=?').run(JSON.stringify({prop:{...prop,outcome:'win'}}),key);
 const refreshed=await a.ranks(now+90000);
 assert.equal(refreshed.rows[1][4],1);assert.equal(refreshed.rows[1][6],1.1);
 assert.equal(refreshed.rows[1][7],0);assert.equal(refreshed.rows[1][10],0);
 assert.equal(a.reads.slice(count).some(x=>x.args[0]==='2026-10-01'),false);
 assert.ok(a.reads.slice(count).some(x=>x.args[0]==='2026-10-29'));
});
