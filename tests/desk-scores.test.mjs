import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../public/desk-scores.js',import.meta.url),'utf8');
const window={};
runInNewContext(source,{window,Intl,AbortSignal});
const {create,normalize}=window.deskScores;
const day='2026-12-16', start=Date.parse('2026-12-17T00:00:00Z'), now=start+3600000;
const iso=t=>new Date(t).toISOString();
const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',month:'2-digit',day:'2-digit',year:'numeric'});
const game=Object.freeze(['WAS','Washington Wizards','BOS','Boston Celtics',0,'4:00 PM','0022600368','2026-12-17T00:00:00Z','source','at']);
const row=(time,patch={})=>({id:game[6],away:game[0],home:game[2],startsAt:iso(start),source:'ESPN',
  league:'NBA',state:'live',phase:'Q2 · 3:02',checkedAt:iso(time),awayScore:40,homeScore:45,...patch});

function setup(initial=now){
  let time=initial;
  const hosts=[],calls=[],fixtures=[game],official=new Map();
  const doc={hidden:false,querySelectorAll:selector=>selector==='[data-score-watch]'?hosts:[]};
  const state={doc,calls,fixtures,official,advance(ms=15000){time+=ms;},row:patch=>row(time,patch),
    reply:()=>Response.json({day,state:'available',games:[row(time)]})};
  const feed=create({games:()=>fixtures,leagueOf:g=>['NBA','NFL','UFC'][g[4]],dayOf:d=>calendar.format(d),
    now:()=>time,official:g=>official.get(g[6]),doc,read:async(url,options)=>{
      calls.push({url,options});
      return state.reply();
    }});
  return Object.assign(state,{feed,
    async tick(){await feed.refresh(day);feed.paint();},
    bind(g=game){
      const host={dataset:{}},history=[];
      hosts.push(host);
      feed.bind(host,g,s=>history.push(s));
      return {host,history,remove:()=>hosts.splice(hosts.indexOf(host),1)};
    },
    async send(games,patch={}){
      state.reply=()=>Response.json({day,state:'available',games,...patch});
      await state.tick();
    }
  });
}

test('scores require matching identity, orientation, source, league, numeric points and event time',()=>{
  const valid=normalize(game,'NBA',row(now),now);
  assert.equal(valid.status,'live');
  assert.equal(valid.phase,'Q2 · 3:02');
  assert.match(valid.stamp,/5:00:00 PM PT/);
  assert.equal(normalize(game,'NBA Cup',row(now),now).status,'live');
  assert.equal(normalize(game,'UFC',row(now),now),null);
  for(const change of [{id:'other'},{home:'NYK'},{away:'BOS',home:'WAS'},{startsAt:iso(start+1)},
      {league:'NFL'},{source:'unverified'},{checkedAt:'invalid'},{checkedAt:iso(now+10001)},
      {checkedAt:iso(start-1)},{awayScore:'40'},{homeScore:null},{homeScore:-1},{homeScore:301},
      {homeScore:1.5},{state:'pre'},{state:'final',homeScore:40}]){
    assert.equal(normalize(game,'NBA',row(now,change),now),null,JSON.stringify(change));
  }
  assert.equal(normalize(game,'NBA',row(start),start-1),null);
  assert.equal(normalize(game,'NBA',row(now,{phase:'<a>bad</a>'}),now).phase,'');
  assert.equal(normalize(game,'NBA',row(start,{awayScore:0,homeScore:0}),start).status,'live');
  const tie=normalize(game,'NFL',row(now,{state:'final',league:'NFL',awayScore:14,homeScore:14}),now);
  assert.equal(tie.status,'tie');
  assert.equal(tie.winner,null);
});

test('multiple views update together until detached, corrections require fresh observations, and official results win',async()=>{
  const s=setup(),tile=s.bind(),detail=s.bind();
  assert.equal(tile.host.dataset.scoreWatch,game[6]);
  assert.equal(tile.history[0],undefined);
  await s.tick();
  assert.equal(tile.history.at(-1).status,'live');
  assert.equal(tile.history.at(-1).winner,undefined);
  assert.equal(detail.history.at(-1).homeScore,45);
  const feature=s.bind();
  assert.equal(feature.history[0].awayScore,40);
  s.feed.paint();
  assert.equal(tile.history.length,2);
  tile.remove();
  s.advance();
  await s.send([s.row({awayScore:50})]);
  assert.equal(detail.history.at(-1).awayScore,50);
  assert.equal(feature.history.at(-1).awayScore,50);
  assert.equal(tile.history.length,2);
  s.advance();
  await s.send([s.row({state:'final',awayScore:95,homeScore:94})]);
  assert.equal(detail.history.at(-1).winner,'WAS');
  assert.equal(feature.history.at(-1).status,'final');
  s.advance();
  await s.send([s.row({homeScore:96})]);
  assert.equal(s.feed.forGame(game).winner,'WAS');
  s.advance();
  await s.send([row(now,{state:'final',awayScore:95,homeScore:96})]);
  assert.equal(s.feed.forGame(game).winner,'WAS');
  s.advance();
  await s.send([s.row({state:'final',awayScore:95,homeScore:96})]);
  assert.equal(s.feed.forGame(game).winner,'BOS');
  assert.equal(s.official.size,0);
  const settled=Object.freeze({status:'final',winner:'WAS',awayScore:98,homeScore:96});
  s.official.set(game[6],settled);
  s.feed.paint();
  assert.equal(detail.history.at(-1),settled);
  s.advance();
  await s.send([s.row({state:'final',awayScore:95,homeScore:100})]);
  assert.equal(s.feed.forGame(game),settled);
  assert.equal(feature.history.at(-1),settled);
});

test('unavailable, absent, conflicting or mismatched data never produce a new score, and valid data can recover',async()=>{
  const s=setup(),score=()=>s.feed.forGame(game);
  await s.send([s.row(),s.row({state:'final'})]);
  assert.equal(score(),undefined);
  for(const reply of [()=>{throw Error('offline');},()=>new Response('',{status:503}),()=>new Response('invalid JSON'),
      ()=>Response.json({state:'unavailable',day,games:[s.row()]}),
      ()=>Response.json({state:'available',day:'2026-12-15',games:[s.row()]}),
      ()=>Response.json({state:'waiting',day,games:[]}),
      ()=>Response.json({day,games:[s.row({home:'LAL',state:'final'})]}),
      ()=>Response.json({day,games:[s.row(),s.row({state:'final',awayScore:73})]})]){
    s.advance();
    await s.send([s.row({awayScore:52})]);
    assert.equal(score().status,'live');
    s.advance();
    s.reply=reply;
    await s.tick();
    assert.equal(score().awayScore,52);
    assert.equal(score().status,'last');
    assert.equal(score().winner,undefined);
  }
  s.advance();
  await s.send([s.row({state:'final'})]);
  s.advance();
  await s.send([]);
  assert.equal(score().winner,'BOS');
});

test('a live score ages after one minute without a new request and respects server staleness',async()=>{
  const s=setup(),tile=s.bind();
  await s.tick();
  s.advance(59999);
  s.feed.paint();
  assert.equal(tile.history.at(-1).status,'live');
  s.advance(1);
  s.feed.paint();
  assert.equal(tile.history.at(-1).status,'last');
  assert.equal(tile.history.at(-1).checked,now);
  await s.send([s.row({stale:true})]);
  assert.equal(tile.history.at(-1).status,'last');
  s.advance();
  await s.send([s.row({homeScore:47})]);
  assert.equal(tile.history.at(-1).status,'live');
});

test('delays, cancellations, postponements and suspensions carry no points or winning side',async()=>{
  const s=setup();
  await s.tick();
  for(const state of ['delayed','postponed','suspended','canceled']){
    s.advance();
    await s.send([s.row({state})]);
    const result=s.feed.forGame(game);
    assert.equal(result.status,state);
    assert.equal(result.winner,undefined);
    assert.equal(result.awayScore,undefined);
    assert.equal(result.homeScore,undefined);
  }
});

test('polls one Pacific day at most once per 15 seconds and skips hidden tabs and distant pregames',async()=>{
  const s=setup(start-600001);
  await s.tick();
  assert.equal(s.calls.length,0);
  s.advance(1);
  s.doc.hidden=true;
  await s.tick();
  assert.equal(s.calls.length,0);
  s.doc.hidden=false;
  await s.tick();
  assert.equal(s.calls.length,1);
  assert.equal(s.calls[0].url,'/api/desk-scoreboard?day=2026-12-16');
  const {credentials,redirect,cache}=s.calls[0].options;
  assert.deepEqual([credentials,redirect,cache],['omit','error','no-store']);
  assert.equal(s.feed.forGame(game),undefined);
  s.advance(14999);
  await s.tick();
  assert.equal(s.calls.length,1);
  s.advance(1);
  await s.tick();
  assert.equal(s.calls.length,2);
  s.advance(600000);
  s.doc.hidden=true;
  await s.tick();
  assert.equal(s.calls.length,2);
  s.doc.hidden=false;
  await s.tick();
  assert.equal(s.feed.forGame(game).status,'live');
  await s.feed.refresh('2026-12-17');
  assert.equal(s.calls.length,3);
});

test('overlapping requests coalesce and a fixture loaded during a request can use its matching response',async()=>{
  const s=setup();
  const late=[...game];
  late[6]='nba-espn-123';late[0]='DEN';late[2]='LAL';
  let release;
  s.reply=()=>new Promise(resolve=>{release=resolve;});
  const first=s.tick();
  s.advance(15001);
  await s.tick();
  assert.equal(s.calls.length,1);
  s.fixtures.push(late);
  release(Response.json({day,state:'available',games:[row(now),row(now,{id:late[6],away:'DEN',home:'LAL',awayScore:49})]}));
  await first;
  assert.equal(s.feed.forGame(game).awayScore,40);
  assert.equal(s.feed.forGame(late).awayScore,49);
});

test('percentages expire alongside the live score and never leak to the final',async()=>{
 const s=setup(),chance={away:.095,home:.905,tie:0};
 await s.send([s.row({chance})]);
 assert.equal(s.feed.forGame(game).chance.home,.905);
 s.advance(61000);
 assert.equal(s.feed.forGame(game).chance,undefined);
 await s.send([s.row({chance:{...chance,home:.73}})]);
 assert.equal(s.feed.forGame(game).chance,undefined);
 s.advance();
 const final=s.row({chance,state:'final',awayScore:96,homeScore:102});
 await s.send([final]);
 assert.equal(s.feed.forGame(game).chance,undefined);
 s.advance();
 await s.send([{...final,awayScore:107}]);
 assert.equal(s.feed.forGame(game).winner,'BOS');
 assert.equal(normalize(game,'NBA',{...final,homeScore:0},now+80000),null);
});
test('a later board response can use an already loaded matching score without a second poll',async()=>{
 const s=setup(),late=[...game];late[6]='late';
 await s.send([s.row({id:late[6]})]);s.fixtures.push(late);
 assert.equal(s.feed.forGame(late).status,'live');
 assert.equal(s.calls.length,1);
});
