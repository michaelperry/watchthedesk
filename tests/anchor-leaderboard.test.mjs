import test from 'node:test';
import assert from 'node:assert/strict';
import {readRankings, rankAnchors} from '../public/desk-rankings.mjs';

// Wire format is a sparse daily aggregate, never an individual forecast.
const through = '2026-03-10';
const payload = (rows, from='2026-02-01') => ({policy:'net-roi-v1', from, through, rows});
const row = ({
  day=through, sport='NBA', agent='openai', kind='favorite',
  wins=1, losses=0, profit=.5, pending=0, pushes=0, voids=0,
  matched=0, paired=0, baseline=0,
}={}) => [day,sport,agent,kind,wins,losses,profit,pending,pushes,voids,matched,paired,baseline];
const book = (...entries) => readRankings(payload(entries.map(row)));
const byId = (ranking,id) => ranking.agents.find(a=>a.id===id);
const places = ranking => ranking.agents.filter(a=>a.rank!==null).map(a=>[a.name,a.rank]);

test('empty history keeps every Anchor unranked with unknown rates', () => {
  const result=rankAnchors(readRankings(payload([],null)));
  assert.equal(result.start,null);
  assert.equal(result.end,through);
  assert.deepEqual(result.agents.map(a=>a.name).sort(),['Claude','Dot','Grok','Muse','Neon']);
  assert.ok(result.agents.every(a=>a.rank===null && a.roi===null && a.win===null && !a.settled));
  assert.equal(result.summary.roi,null);
  assert.equal(result.summary.win,null);
});

test('periods use inclusive Pacific slate dates supplied by the server, including the DST change', () => {
  // Spring forward in Los Angeles was March 8. Time-of-day and host timezone must not shift any boundary.
  const days=['2026-02-01','2026-02-08','2026-02-09','2026-03-03','2026-03-04','2026-03-08','2026-03-09',through];
  const ledger=book(...days.map(day=>({day})));
  for (const [period,start,end,expected] of [
    ['all',days[0],through,days],
    ['today',through,through,days.slice(-1)],
    ['yesterday','2026-03-09','2026-03-09',['2026-03-09']],
    ['week','2026-03-04',through,days.slice(4)],
    ['month','2026-02-09',through,days.slice(2)],
  ]) {
    const result=rankAnchors(ledger,{period});
    assert.deepEqual([result.start,result.end],[start,end],period);
    assert.deepEqual(byId(result,'openai').rows.map(r=>r.day),expected,period);
    assert.equal(result.summary.settled,expected.length,period);
  }
  const jan=readRankings({...payload([row({day:'2025-12-31'}),row({day:'2026-01-01'})],'2025-12-31'),through:'2026-01-01'});
  const yesterday=rankAnchors(jan,{period:'yesterday'});
  assert.deepEqual([yesterday.start,yesterday.end,yesterday.summary.settled],['2025-12-31','2025-12-31',1]);
});

test('sport, pick type and period intersect, including NBA Cup and college aliases', () => {
  const ledger=book(
    {sport:'NBA Cup',kind:'spread',profit:.25},
    {sport:'NBA',kind:'spread',agent:'grok',losses:1,profit:-.2},
    {sport:'NHL',kind:'spread',agent:'grok',profit:1.7},
    {sport:'NBA',kind:'prop',agent:'muse'},
    {sport:'NBA',kind:'spread',day:'2026-03-09',agent:'muse'},
    {sport:"NCAA men's basketball",kind:'prop',agent:'neon'},
    {sport:'NCAA men’s basketball',kind:'favorite',agent:'claude'},
    {sport:'NCAA football',kind:'prop',agent:'claude'},
  );
  const result=rankAnchors(ledger,{period:'today',sport:'NBA',type:'spread'});
  assert.deepEqual(places(result),[['Dot',1],['Grok',2]]);
  assert.equal(result.summary.settled,3);
  assert.equal(result.summary.profit,.05);
  assert.equal(result.summary.roi,.05/3);
  assert.equal(byId(result,'openai').rows[0].sport,'NBA');
  assert.equal(rankAnchors(ledger,{sport:'NCAA men’s basketball'}).summary.settled,2);
  assert.deepEqual(places(rankAnchors(ledger,{sport:'NCAA men’s basketball',type:'prop'})),[['Neon',1]]);
  assert.equal(rankAnchors(ledger,{sport:'NFL',type:'prop'}).summary.roi,null);
  assert.equal(rankAnchors(ledger).summary.settled,9,'filtering must not mutate the original ledger');
});

test('straight-up combines favorites, underdogs and even odds, excluding spreads and props', () => {
  const kinds=['favorite','underdog','even','spread','prop'];
  const ledger=book(...kinds.map((kind,i)=>({kind,wins:i+1})));
  const straight=rankAnchors(ledger,{type:'straight'});
  assert.equal(straight.summary.settled,6);
  assert.deepEqual(byId(straight,'openai').rows.map(r=>r.kind),kinds.slice(0,3));
  for (const [i,type] of kinds.entries()) assert.equal(rankAnchors(ledger,{type}).summary.settled,i+1,type);
});

test('profit is pooled over settled stakes, with paired returns restricted to matched tickets', () => {
  const ledger=book(
    {agent:'muse',kind:'underdog',wins:1,losses:0,profit:2,matched:1,paired:2,baseline:-1.01},
    {agent:'muse',kind:'spread',wins:3,losses:6,profit:-3,matched:2,paired:-.25,baseline:1,pending:10,pushes:2,voids:3},
    {agent:'neon',kind:'prop',wins:2,losses:0,profit:2},
  );
  const result=rankAnchors(ledger);
  const m=byId(result,'muse');
  assert.deepEqual([m.settled,m.profit,m.roi,m.win],[10,-1,-.1,.4]);
  assert.deepEqual([m.pending,m.pushes,m.voids],[10,2,3]);
  assert.deepEqual([m.matched,m.paired],[3,1.75]);
  assert.ok(Math.abs(m.baseline+.01)<1e-12);
  assert.ok(Math.abs((m.paired-m.baseline)/m.matched - 1.76/3)<1e-12);
  assert.equal(result.summary.roi,1/12);
  assert.equal(result.summary.win,6/12);
  assert.equal(result.summary.matched,3);
  const spread=rankAnchors(ledger,{type:'spread'}).summary;
  assert.deepEqual([spread.matched,spread.paired,spread.baseline],[2,-.25,1]);
});

test('zero ROI and zero wins are real results, unlike pending-only, refunded and empty rows', () => {
  const ledger=book(
    {agent:'muse',wins:1,losses:1,profit:0},
    {agent:'grok',wins:0,losses:1,profit:-1.01},
    {agent:'neon',wins:0,profit:0,pending:50},
    {agent:'openai',wins:0,profit:0,pushes:5,voids:1},
  );
  for(const metric of ['roi','win']){
    const result=rankAnchors(ledger,{metric});
    assert.deepEqual(places(result),[['Muse',1],['Grok',2]]);
    assert.equal(byId(result,'muse').roi,0);
    assert.equal(byId(result,'grok').win,0);
    for (const id of ['openai','neon','claude']) {
      const a=byId(result,id);
      assert.deepEqual([a.rank,a.win,a.roi],[null,null,null]);
    }
    assert.equal(result.summary.settled,3);
    assert.equal(result.summary.win,1/3);
  }
});

test('switching metrics reorders rows and gives exact ties competition ranks without mutating data', () => {
  const ledger=book(
    {agent:'openai',wins:3,losses:1,profit:.5},
    {agent:'claude',wins:2,losses:2,profit:1},
    {agent:'muse',wins:7,losses:1,profit:2},
    {agent:'grok',wins:3,losses:1,profit:-1},
  );
  const initial=rankAnchors(ledger);
  assert.deepEqual(places(initial),[['Muse',1],['Claude',1],['Dot',3],['Grok',4]]);
  const win=rankAnchors(ledger,{metric:'win'});
  assert.deepEqual(places(win),[['Muse',1],['Dot',2],['Grok',2],['Claude',4]]);
  assert.deepEqual(rankAnchors(ledger),initial);
});

test('sum at ledger precision, but never rank on rounded display percentages', () => {
  const result=rankAnchors(book(
    {agent:'neon',profit:.1},{agent:'neon',profit:.2,kind:'spread'},
    {agent:'openai',wins:2,profit:.3},
    {agent:'muse',wins:2,profit:.300000002},
  ));
  assert.equal(byId(result,'neon').profit,.3);
  assert.equal((100*byId(result,'muse').roi).toFixed(2),(100*byId(result,'neon').roi).toFixed(2));
  assert.deepEqual(places(result),[['Muse',1],['Dot',2],['Neon',2]]);
});

test('invalid policy, dates, duplicate buckets and malformed totals fail closed', () => {
  const good=payload([row()]);
  for (const change of [
    {policy:'legacy'},{through:'2026-02-29'},{from:'2026-03-11'},{from:null},{rows:null},{rows:[row(),row()]},
  ]) assert.throws(()=>readRankings({...good,...change}),/Invalid/);
  for (const change of [
    {day:'2026-02-30'},{day:'2026-01-31'},{day:'2026-03-11'},{sport:' '},{sport:7},
    {agent:'bookie'},{agent:'constructor'},{kind:'pass'},{wins:1.5},{losses:-1},{pending:'0'},
    {pushes:-1},{voids:NaN},{profit:Infinity},{profit:null},{wins:0,losses:0,profit:.1},
    {matched:2},{matched:-1},{paired:NaN},{baseline:Infinity},
  ]) assert.throws(()=>book(change),/Invalid/);
});

test('equivalent ROI fractions tie even when binary division differs by one ULP', () => {
  const result=rankAnchors(book(
    {agent:'muse',wins:2,losses:1,profit:.3},
    {agent:'grok',wins:1,losses:0,profit:.1},
    {agent:'openai',wins:2,losses:1,profit:.299999999},
  ));
  assert.deepEqual(places(result),[['Muse',1],['Grok',1],['Dot',3]]);
});

test('accept only complete legacy or current rows and coherent favorite comparisons', () => {
  const full=row({matched:1,paired:.5,baseline:-1.01});
  const legacy=readRankings(payload([full.slice(0,10)])).data[0];
  assert.deepEqual([legacy.matched,legacy.paired,legacy.baseline],[0,0,0]);
  assert.equal(readRankings(payload([full])).data[0].matched,1);
  for(const invalid of [full.slice(0,9),full.slice(0,11),full.slice(0,12),[...full,0],
    row({agent:['muse']}),row({matched:0,paired:1}),row({matched:0,baseline:-1})]){
    assert.throws(()=>readRankings(payload([invalid])),/Invalid/);
  }
});
