import test from 'node:test';
import assert from 'node:assert/strict';
import {enrichEvidence} from './evidence.mjs';

const hour=3600000,now=Date.parse('2026-12-12T02:00:00Z'),iso=h=>new Date(now+h*hour).toISOString();
const source='https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=20261212';
const upcoming={fixtureId:'game',league:'NBA',espnEventId:'99',state:'scheduled',order:'at',
  awayTeamId:'1',homeTeamId:'2',awayCode:'A',homeCode:'B',startsAt:iso(24),observedAt:iso(-0.05),
  facts:['A overall 5-4.','B overall 4-5.','B listed at home.'],sources:[source]};
function entry(id,pf=900,pa=900,w=5,l=4){
  const stats=Object.entries({pointsfor:pf,pointsagainst:pa,pointdifferential:pf-pa,wins:w,losses:l})
    .map(([type,value])=>({type,value}));
  return {team:{id},stats};
}
function match(id,offset,opp,pf,pa){
  const status=pf==null?{state:'pre',name:'STATUS_SCHEDULED',completed:false}:{state:'post',name:'STATUS_FINAL',completed:true};
  const team=(id,homeAway,value)=>({id,homeAway,team:{id},score:{value}});
  return {id,date:iso(offset),season:{year:2027},seasonType:{type:2},competitions:[{id,date:iso(offset),neutralSite:false,
    status:{type:status},competitors:[team('1','away',pf),team(opp,'home',pa)]}]};
}
function report(id,displayName,status,offset,team='1'){
  return {id,athlete:{team:{id:team},displayName},status,date:iso(offset),
    longComment:'An untrusted betting recommendation and market quote must never be included.'};
}
function sample(){
  const table={uid:'s:40~l:46~g:7',season:{year:2027},children:[{standings:{entries:[
    entry('1',990,900),entry('2',810,900),entry('3',920,870),entry('4',920,870),entry('5',920,870)
  ]}}]};
  const schedule={status:'success',timestamp:iso(0),season:{year:2027},team:{id:'1'},
    events:[match('1',-90,'3',100,90),match('2',-70,'4',100,90),match('3',-24,'5',100,90),match('99',24,'2')]};
  const injuries={status:'success',timestamp:iso(0),season:{year:2027},injuries:[{id:'1',injuries:[
    report('100','A. Pro','Out',-2),report('101','Unknown Update','Out',2),report('102','Too Old','Out',-100),
    report('103','Wrong Club','Questionable',-1,'9'),report('104','Unsafe <b>','Questionable',-1),
    report('105','Rumor','Probably injured',-1)]}]};
  return {table,schedule,injuries};
}
const response=x=>new Response(JSON.stringify(x));
function transport({table,schedule,injuries},calls=[]){
  return async(url,opts)=>{
    calls.push(url);
    assert.equal(new URL(url).hostname,'site.api.espn.com');
    assert.equal(opts.redirect,'error');
    assert.equal(opts.credentials,'omit');
    assert.ok(opts.signal);
    if(url.endsWith('/standings'))return response(table);
    if(url.endsWith('/injuries'))return response(injuries);
    if(url.endsWith('/1/schedule'))return response(schedule);
    return new Response('Missing schedule',{status:404});
  };
}
async function run(x,fixture=upcoming){
  const [row]=await enrichEvidence([fixture],{now:()=>now,fetchImpl:transport(x)});
  return row;
}

test('combines verified team IDs, scoring, adjusted margins, rest and dated injury reports without mutating signed data',async()=>{
  const inputs=sample(),calls=[],orig=structuredClone(upcoming);
  const [row,other]=await enrichEvidence([upcoming,{...upcoming,fixtureId:'alias'}],{now,fetchImpl:transport(inputs,calls)});
  assert.deepEqual(upcoming,orig);
  assert.deepEqual(row.facts.slice(0,3),upcoming.facts);
  assert.equal(row.evidenceAt,iso(0));
  assert.deepEqual(other.facts,row.facts);
  assert.equal(calls.length,4);
  assert.deepEqual(row.sources,[source,calls[0],calls[2],calls[1]]);
  assert.ok(Buffer.byteLength(JSON.stringify(row.facts))<=680);
  assert.match(row.facts[3],/110.0 scored, 100.0 allowed/);
  // Each opponent is +50 including its loss by 10 in our sample. Remove
  // that game and shrink the remaining +60 over (8+4) games to +5.
  assert.match(row.facts[3],/margin \+10\.0, opponent-adjusted \+15\.0, 48h between starts/);
  assert.match(row.facts[4],/^B season 9 games: 90\.0 scored, 100\.0 allowed/);
  assert.equal(row.facts[5],'A ESPN reports (UTC): A. Pro Out 12-12.');
  const [again]=await enrichEvidence([row],{now,fetchImpl:transport(inputs,calls)});
  assert.equal(again,row);
  assert.equal(calls.length,4);
});
test('accepts only the current event, orientation, final scores and regular season controls',async()=>{
  for(const change of [
    x=>x.schedule.events.pop(),x=>x.schedule.events.push(structuredClone(x.schedule.events[2])),
    x=>x.schedule.events[3].competitions[0].competitors[1].team.id='44',
    x=>x.schedule.events[3].competitions[0].neutralSite=true,
    x=>x.schedule.events[3].competitions[0].status.type.state='in',
    x=>x.schedule.timestamp=iso(-7),x=>x.schedule.timestamp=iso(1),
    x=>x.schedule.team.id='2',x=>x.schedule.season.year=2025
  ]){
    const x=sample();change(x);
    const result=await run(x);
    assert.doesNotMatch(result.facts.join(' '),/margin|between starts/);
  }
  const x=sample();x.schedule.events.push(match('100',10,'3',200,1));
  x.schedule.events[0].seasonType.type=1;
  x.schedule.events[1].competitions[0].status.type.completed=false;
  const y=await run(x);
  assert.doesNotMatch(y.facts.join(' '),/margin|between starts/);
});
test('skips duplicate opponents in standings, unrelated leagues, stale injuries and records with wrong season',async()=>{
  const x=sample();x.table.children[0].standings.entries.push(entry('3'));
  x.injuries.timestamp=iso(-7);
  const result=await run(x);
  assert.match(result.facts[3],/mean margin/);
  assert.doesNotMatch(result.facts.join(' '),/adjusted|reports/);
  x.table.uid='s:40~l:41~g:50';
  assert.doesNotMatch((await run(x)).facts.join(' '),/scored|adjusted/);
  x.table.uid='s:40~l:46~g:7';x.table.season.year=2026;
  assert.doesNotMatch((await run(x)).facts.join(' '),/scored|adjusted/);
});
test('clearly identifies a partial adjusted sample and leaves non-rated games out of the calculation',async()=>{
  const x=sample();
  x.schedule.events.push(match('8',-55,'66',140,40));
  const result=await run(x);
  assert.match(result.facts[3],/last 4 mean margin \+32\.5, opponent-adjusted \+15\.0 \(3 rated games only\)/);
});
test('injury reports never imply fitness from missing or conflicting player updates',async()=>{
  const x=sample();x.injuries.injuries[0].injuries.push(report('499','A. Pro','Active',-1));
  assert.doesNotMatch((await run(x)).facts.join(' '),/reports|healthy|Active|Out/);
});
test('only eligible games trigger reads, with malformed or unavailable feeds leaving them intact',async()=>{
  const fixtures=[{...upcoming,state:'live'},{...upcoming,league:'UFC'},{...upcoming,startsAt:iso(-1)},
    {...upcoming,startsAt:iso(1/60)},{...upcoming,awayTeamId:'../../test'}];
  const calls=[];
  assert.deepEqual(await enrichEvidence(fixtures,{now,fetchImpl:transport(sample(),calls)}),fixtures);
  assert.equal(calls.length,0);
  for(const fetchImpl of [async()=>{throw Error('unavailable');},async()=>response({}),
    async()=>new Response('invalid json'),async()=>new Response('{}',{headers:{'content-length':50000000}}),
    async()=>new Response(JSON.stringify(sample().table),{headers:{date:iso(1)}})]){
    assert.deepEqual(await enrichEvidence([upcoming],{now,fetchImpl}),[upcoming]);
  }
  let t=now;
  const [late]=await enrichEvidence([upcoming],{now:()=>t,fetchImpl:async(...args)=>{
    const result=await transport(sample())(...args);t=now+24*hour;return result;
  }});
  assert.equal(late,upcoming);
});
test('bounds fanout, concurrency, fact size and source count on a full slate',async()=>{
  let reads=0,inFlight=0,peak=0;
  const fixtures=Array.from({length:500},(_,i)=>({...upcoming,fixtureId:String(i),awayTeamId:String(2*i+1),homeTeamId:String(2*i+2)}));
  await enrichEvidence(fixtures,{now,fetchImpl:async()=>{
    reads++;peak=Math.max(peak,++inFlight);
    await Promise.resolve();inFlight--;
    return response({});
  }});
  assert.equal(peak,8);
  assert.equal(reads,180);
  const f={...upcoming,facts:[...upcoming.facts,'x'.repeat(600)]};
  const result=await run(sample(),f);
  assert.ok(Buffer.byteLength(JSON.stringify(result.facts))<=680);
  assert.ok(result.facts.length<=10);
  assert.ok(result.sources.length<=8);
});
