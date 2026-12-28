import test from 'node:test';
import assert from 'node:assert/strict';
import {methods,researchFor,simulate,styleEvidence} from './methods.mjs';

const at=Date.parse('2026-12-17T01:00:00Z');
const site='https://site.api.espn.com/';
const game={awayCode:'AAA',homeCode:'BBB',startsAt:new Date(at).toISOString(),
  facts:['AAA overall 4-4','BBB overall 6-2','BBB at home'],sources:[site+'scoreboard'],
  playStyle:['threes 20/60','threes 15/80']};
const teams=[0,1].map(i=>({
  total:{n:8,pf:800+i*32,pa:800},opponent:String(2-i),target:{city:'Boston'},uninterrupted:true,
  scheduleURL:site+'schedule/'+i,tableURL:site+'standings',
  games:Array.from({length:8},(_,j)=>{
    const margin=i?(j?-2:46):3;
    return {t:at-(2*j+1)*86400000,opp:j?'3':String(2-i),margin,pf:100+margin,pa:100,
      city:i?'Boston':'Atlanta',neutral:false,side:i?'home':'away',leader:'Player A led with 22 points'};
  }),adjusted:i?[43,-4,-4,-4,-4,-4,-4,-4]:[5,5,5,5,5,5,5,5]
}));
const injuries=[{fact:'AAA reports a player Out.',sources:[site+'injuries']},null];
test('the same schedule can favor the home team on season form and the visitor on robust form and simulated wins',()=>{
  const packets=researchFor(game,teams,injuries);
  assert.deepEqual(Object.keys(packets),Object.keys(methods));
  const text=k=>packets[k].facts.join(' ');
  assert.match(text('neon'),/BBB 8 games, margin \+4.0, shrunk \+2.3/);
  assert.match(text('neon'),/vs this opponent/);
  assert.match(text('claude'),/threes 20\/60/);assert.match(text('claude'),/led with 22/);
  assert.match(text('grok'),/BBB last 8 margin \+4.0, without best result -2.0/);
  assert.match(text('grok'),/opponent-adjusted/);
  assert.match(text('muse'),/24h between starts.*Atlanta to Boston/);
  assert.match(text('openai'),/64 pairings.*AAA 87.5%, BBB 12.5%/);
  for(const [k,entry] of Object.entries(packets)){
    assert.equal(entry.depth,'paired');assert.ok(entry.sources.includes(site+'scoreboard'));
    assert.equal(entry.sources.includes(site+'injuries'),['claude','muse'].includes(k));
    assert.equal(text(k).includes('player Out'),['claude','muse'].includes(k));
    assert.equal(text(k).includes('simulation'),k==='openai');
    assert.equal(text(k).includes('opponent-adjusted'),k==='grok');
    assert.equal(text(k).includes('between starts'),k==='muse');
    assert.equal(text(k).includes('threes'),k==='claude');
    assert.equal(text(k).includes('shrunk'),k==='neon');
  }
});

test('simulation is reproducible and symmetric, splits ties and withholds insufficient samples',()=>{
  const [a,b]=teams.map(t=>t.games);
  assert.deepEqual(simulate(a,b),simulate(a,b));
  assert.equal(simulate(a,b).awayShare+simulate(b,a).awayShare,1);
  assert.equal(simulate(a,a).awayShare,.5);assert.equal(simulate(a,a).ties,64);
  assert.equal(simulate(a.slice(0,5),b),undefined);
  assert.equal(simulate(a.concat({pf:-1,pa:0}),b),undefined);
  assert.equal(simulate(Array(55).fill(a[0]),b).n,320);
  const thin=[{...teams[0],games:[],total:undefined,adjusted:[]},teams[1]];
  const partial=researchFor(game,thin,[]);
  assert.equal(partial.openai.depth,'partial');
  assert.doesNotMatch(partial.openai.facts.join(' '),/simulation|%/);
  assert.equal(partial.neon.depth,'partial');
});

test('an interrupted calendar cannot create a rest or travel claim, and optional facts never crowd out the common facts',()=>{
  const data=researchFor(game,teams.map(t=>({...t,uninterrupted:false})),[]);
  assert.equal(data.muse,undefined);
  assert.deepEqual(researchFor({...game,facts:[...game.facts,'x'.repeat(630)]},teams,injuries),{});
});
test('shot mix and save rates must be attached to the right team and pass arithmetic and bounds checks',()=>{
  const input=values=>({id:'1',team:{id:'1'},statistics:Object.entries(values).map(([name,v])=>({name,displayValue:String(v)}))});
  const stats={fieldGoalsMade:240,fieldGoalsAttempted:500,threePointFieldGoalsMade:60,threePointFieldGoalsAttempted:150,
    freeThrowsMade:60,freeThrowsAttempted:80,points:600,avgPoints:100,rebounds:240,avgRebounds:40};
  const c=input(stats);
  assert.match(styleEvidence(c,'NBA'),/threes 60\/150 \(30% of attempts\)/);
  assert.equal(styleEvidence({...c,id:'2'},'NBA'),undefined);
  assert.equal(styleEvidence(input({...stats,points:601}),'NBA'),undefined);
  assert.equal(styleEvidence(input({...stats,threePointFieldGoalsMade:154}),'NBA'),undefined);
  assert.match(styleEvidence(input({saves:600,savePct:'.890'}),'NHL'),/89%/);
  assert.equal(styleEvidence(input({saves:600,savePct:'89'}),'NHL'),undefined);
});
