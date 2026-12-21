import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {clearStaticTerminal, makeTerminalBaseline, nativePicks} from '../scripts/build-terminal-picks.mjs';
import {terminalLive, terminalPayload} from '../worker/terminal-live.mjs';

const day='2026-12-16', tomorrow='2026-12-17', now=Date.parse('2026-12-16T20:00:00Z');
const fixture={id:'abc',awayCode:'WAS',homeCode:'BOS',away:'Washington Wizards',home:'Boston Celtics',
  league:'NBA',startsAt:'2026-12-17T00:00:00Z',order:'at',source:'https://example.org/abc'};
const entry={fixtureId:'abc',away:'WAS',home:'BOS',anchor:'openai',model:'model-1',winner:'BOS',
  reason:'Boston has the rebounding advantage.',counterpoint:'Washington can score in transition.',
  awayScore:101,homeScore:109,receivedAt:'2026-12-16T19:00:00Z',receipt:'private'};
const packet={day,fixtures:[fixture],picks:[entry],finals:[],reports:[{receipt:'private'}]};
const blank={days:[],episodes:[]};
const json=x=>JSON.parse(JSON.stringify(x));

test('without D1 the two public days, historical filings and episode link match the original v1 feed',async()=>{
  const expected=json(nativePicks(now));
  const source=json(makeTerminalBaseline(now));
  assert.equal(expected.days[0].episode,'lakers-wolves-dec16');
  assert.deepEqual(await terminalPayload(async()=>{throw Error('unavailable');},now,source),expected);
  assert.deepEqual(await terminalPayload(undefined,now,source),expected);
});

test('a new validated game and all five filings are projected into the public schema, no synthesized markets',async()=>{
  const reads=[];
  const data=await terminalPayload(async d=>{
    reads.push(d);
    if(d!==day)throw Error('isolated outage');
    return {...packet,picks:['openai','grok','muse','neon','claude'].map(anchor=>({...entry,anchor,
      model:anchor==='neon'?'gemini-4-neon':'model-1'}))};
  },now,blank);
  assert.deepEqual(reads,[day,tomorrow]);
  const [game]=data.days[0].games;
  assert.deepEqual(Object.keys(game),['id','away','home','picks']);
  assert.deepEqual(game.picks.map(p=>p.anchor),['grok','dot','muse','claude','neon']);
  assert.ok(game.picks.every(p=>p.market===null && p.spread===null && p.forecast.team==='Boston Celtics'));
  assert.equal(game.picks[1].forecast.counterpoint,entry.counterpoint);
  assert.doesNotMatch(JSON.stringify(data),/private|model-1|receipt|reports|awayCode|startsAt/);
  assert.deepEqual(data.days[1].games,[]);
});

test('a filed forecast never changes and a new forecast preserves an existing spread and market',async()=>{
  const first={anchor:'dot',forecast:{team:'Washington Wizards'},market:null,spread:null};
  const second={anchor:'muse',forecast:null,market:{kind:'winner',team:'Boston Celtics'},spread:{points:-4}};
  const source={days:[{day,games:[{...fixture,picks:[first,second]}],episode:'lakers-wolves-dec16'}]};
  const before=JSON.stringify(source);
  const data=await terminalPayload(async()=>({...packet,picks:[entry,{...entry,anchor:'muse'}]}),now,source);
  const {games,episode}=data.days[0];
  assert.equal(episode,'lakers-wolves-dec16');
  assert.equal(games.length,1);
  assert.deepEqual(games[0].picks[0],first);
  assert.deepEqual(games[0].picks[1].market,second.market);
  assert.deepEqual(games[0].picks[1].spread,second.spread);
  assert.equal(games[0].picks[1].forecast.homeScore,109);
  assert.equal(JSON.stringify(source),before);
});

test('conflicts, late calls, wrong model, wrong day and mismatched teams cannot enter the feed',async()=>{
  for(const picks of [[entry,{...entry,awayScore:103}],[{...entry,receivedAt:fixture.startsAt}],
    [{...entry,anchor:'neon'}],[{...entry,away:'MIA'}],[{...entry,winner:'WAS'}]]) {
    const {days}=await terminalPayload(async()=>({...packet,picks}),Date.parse('2026-12-17T02:00:00Z'),blank);
    assert.equal(days[0].games[0].picks.length,0);
    assert.equal(days[1].games.length,0);
  }
  const {days}=await terminalPayload(async()=>({...packet,fixtures:[fixture,{...fixture,homeCode:'LAL'}]}),now,blank);
  assert.equal(days[0].games.length,0);
});

test('Pacific rollover and release times work without redeploying, including daylight saving transitions',async()=>{
  const source={days:[],episodes:[{day,page:'show',visibleFrom:new Date(now).toISOString()}]};
  assert.equal((await terminalPayload(null,now-1,source)).days[0].episode,null);
  assert.equal((await terminalPayload(null,now,source)).days[0].episode,'show');
  for (const [stamp,expected] of [['2026-12-17T07:59:59Z',[day,tomorrow]],
    ['2026-12-17T08:00:00Z',[tomorrow,'2026-12-18']],['2027-03-15T07:00:00Z',['2027-03-15','2027-03-16']],
    ['2027-11-08T07:59:59Z',['2027-11-07','2027-11-08']]]) {
    assert.deepEqual((await terminalPayload(null,Date.parse(stamp),source)).days.map(d=>d.day),expected);
  }
});

test('route only claims its own pathname, does not fetch, and supports GET and HEAD',async()=>{
  const url='https://example.org/desk-terminal-picks-v1.json';
  assert.equal(terminalLive(new Request('https://example.org/desk-schedule.js')),undefined);
  assert.equal(terminalLive(new Request(url,{method:'POST'})).status,405);
  assert.equal(await terminalLive(new Request(url,{method:'HEAD'})).text(),'');
  const original=globalThis.fetch;
  let hits=0;
  globalThis.fetch=()=>{hits++;throw Error('unexpected network');};
  try{
    const res=await terminalLive(new Request(url+'?day=2000-01-01'),{},async()=>{throw Error('D1 not bound');});
    assert.equal(res.headers.get('cache-control'),'no-store');
    assert.match(res.headers.get('content-type'),/application\/json/);
    const result=await res.json();
    assert.equal(result.schemaVersion,1);
    assert.equal(result.days.length,2);
    assert.notEqual(result.days[0].day,'2000-01-01');
    assert.equal(hits,0);
  }finally{globalThis.fetch=original;}
});

test('postbuild removes stale static variants without touching schedule or episode catalog',()=>{
  const dir=mkdtempSync(join(tmpdir(),'desk-terminal-'));
  try{
    for(const f of ['desk-terminal-picks-v1.json','desk-terminal-picks-v1.json.br','desk-terminal-picks-v1.json.gz',
      'desk-schedule.js','desk-terminal-editions-v1.json'])writeFileSync(join(dir,f),'');
    clearStaticTerminal(pathToFileURL(dir+'/'));
    assert.deepEqual(readdirSync(dir).sort(),['desk-schedule.js','desk-terminal-editions-v1.json']);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('the terminal preserves a selected spread and separate outright winner, rejecting flipped or stale points',async()=>{
 const line={provider:'ESPN / DraftKings',homePoints:-9.5,source:'https://site.api.espn.com/nba',observedAt:'2026-12-16T18:58:00Z'};
 const call={kind:'spread',points:9.5,team:'WAS',reason:'Washington can keep the margin close.',line};
 async function pick(c){
  const reply=await terminalPayload(async()=>({...packet,picks:[{...entry,call:c}]}),now,blank);
  return reply.days[0].games[0].picks[0];
 }
 const p=await pick(call);
 assert.equal(p.forecast.team,fixture.home);assert.equal(p.call.team,fixture.away);assert.equal(p.call.points,9.5);
 assert.equal((await pick({...call,points:-9.5})).call,undefined);
 assert.equal((await pick({...call,line:{...line,observedAt:'2026-12-16T18:38:00Z'}})).call,undefined);
});
