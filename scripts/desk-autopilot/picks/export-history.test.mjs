import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readHistory,metrics} from './export-history.mjs';

const today='2026-12-22',older='2026-12-14',prior={openai:{wins:3,losses:1}};
function page(day=today){
  const at=day+'T18:00:00Z';
  const pick={agent:'neon',model:'gemini-4-neon',at,score:[101,108],winner:'BBB',probability:.75,
    strategy:'independent-v2',result:'win',marginError:2,
    call:{kind:'spread',team:'BBB',points:-5,at,result:'push'},
    paper:{category:'prop',selection:'over',at,result:'loss'}};
  const game={day,id:'g-'+day,startsAt:day+'T20:00:00Z',league:'NBA',away:'AAA',home:'BBB',
    divisions:['NBA · Pacific','NBA · Central'],picks:[pick],
    final:{score:[99,104],winner:'BBB',at:day+'T23:00:00Z'}};
  return {version:1,today,from:day,through:day,previous:null,prior,games:[game]};
}

test('history follows filing-day cursors, keeps conclusions out of inputs and separates grades',async()=>{
  const first=page(),last=page(older);
  first.previous=older;
  const pending=first.games[0];
  pending.final=null;
  Object.assign(pending.picks[0],{result:'pending',marginError:null,call:null,paper:null});
  const visits=[];
  const snapshot=await readHistory(async(url,options)=>{
    assert.equal(options.credentials,'omit');
    visits.push(new URL(url).searchParams.get('through'));
    return Response.json(visits.length===1?first:last);
  });
  assert.deepEqual(visits,[null,older]);
  assert.deepEqual(snapshot.prior,prior);
  const [a,b]=snapshot.rows;
  assert.equal(a.day,older);
  assert.equal(a.prediction.margin,7);
  assert.equal(a.prediction.call.points,-5);
  assert.equal(a.prediction.call.result,undefined);
  assert.equal(a.prediction.paper.result,undefined);
  assert.equal(a.outcome.observedAt,last.games[0].final.at);
  assert.equal(a.outcome.margin,5);
  assert.equal(b.outcome.marginError,null);
  assert.equal(b.outcome.brier,null);
  const groups=metrics(snapshot.rows);
  const league=groups.filter(x=>x.division===null);
  assert.equal(league.length,3);
  assert.equal(groups.length,9);
  const winner=league.find(x=>x.category==='winner');
  assert.equal(winner.wins,1);
  assert.equal(winner.pending,1);
  assert.equal(winner.winRate,1);
  assert.equal(winner.meanAbsoluteMarginError,2);
  assert.equal(winner.meanMarginError,2);
  assert.equal(winner.brier,.0625);
  assert.equal(league.find(x=>x.category==='spread').push,1);
  assert.equal(league.find(x=>x.category==='spread').winRate,null);
  assert.equal(league.find(x=>x.category==='paper:prop').losses,1);
});

test('different model generations and unscored archived predictions keep their own denominators',async()=>{
  const p=page(),g=structuredClone(p.games[0]);
  g.id='archived';
  Object.assign(g.picks[0],{model:null,winner:'AAA',result:'loss',score:null,marginError:null,
    call:null,paper:null,probability:null});
  p.games.push(g);
  const {rows}=await readHistory(async()=>Response.json(p));
  const groups=metrics(rows).filter(x=>x.division===null&&x.category==='winner');
  assert.equal(groups.length,2);
  const old=groups.find(x=>x.model===null);
  assert.equal(old.losses,1);
  assert.equal(old.brier,null);
  assert.equal(old.meanAbsoluteMarginError,null);
});

test('a missing page, cursor loop, duplicate, late filing or contradictory grade aborts the snapshot',async()=>{
  await assert.rejects(readHistory(async url=>url.includes('?')?new Response('',{status:503}):
    Response.json({...page(),previous:older})),/history_unavailable/);
  await assert.rejects(readHistory(async()=>Response.json({...page(),previous:today})),/invalid_history_page/);
  const p=page(),game=p.games[0];
  game.picks.push(game.picks[0]);
  await assert.rejects(readHistory(async()=>Response.json(p)),/duplicate_forecast/);
  for(const [change,expected] of [[{at:game.startsAt},/invalid_forecast/],
      [{marginError:-2},/margin_mismatch/],[{result:'loss'},/grade_mismatch/]]){
    const data=page();
    Object.assign(data.games[0].picks[0],change);
    await assert.rejects(readHistory(async()=>Response.json(data)),expected);
  }
});

test('the same model under a new method starts a separate result series',async()=>{
  const first=page(),last=page(older);
  first.previous=older;
  Object.assign(first.games[0].picks[0],{method:'strength-v1',methodDepth:'partial'});
  const {rows}=await readHistory(async url=>Response.json(new URL(url).searchParams.has('through')?last:first));
  assert.equal(rows[1].methodDepth,'partial');
  const league=metrics(rows).filter(r=>r.division===null&&r.category==='winner');
  assert.deepEqual(league.map(r=>r.method).sort(),[null,'strength-v1']);
});
