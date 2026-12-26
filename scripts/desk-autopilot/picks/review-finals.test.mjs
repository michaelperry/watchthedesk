import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewFinals} from './review-finals.mjs';

const day='2026-12-22',at=Date.parse(day+'T18:00:00Z');
const game=(n,d='2026-12-19')=>({day:d,id:'game-'+n,startsAt:d+'T12:00:00Z'});
function plan(games,{preview=false,replies,now=()=>at}={}){
  const calls=[];
  const write=async(action,b)=>{
    if(action==='pending-finals'){assert.deepEqual(b,{day});return {games};}
    assert.equal(action,'review-finals');calls.push(b);
    return {results:replies??b.ids.map(id=>({id,code:preview?'verified':'graded',picks:5}))};
  };
  return {calls,execute:()=>reviewFinals({day,write,preview,now})};
}
test('review is grouped by original slate, capped at three and sends only fixture references',async()=>{
  const games=[1,2,3,4,5].map(i=>({...game(i),score:'untrusted'}));
  const {execute,calls}=plan([...games,game(6,'2026-12-20')]);
  const r=await execute();
  assert.deepEqual(calls.map(c=>c.ids.length),[3,2,1]);
  assert.deepEqual(calls[0],{day,slate:'2026-12-19',ids:['game-1','game-2','game-3'],preview:false});
  assert.equal(calls[2].slate,'2026-12-20');
  assert.equal(r.graded,6);assert.equal(r.picks,30);
});
test('mismatched receipts, unexpected writes in preview and ambiguous identities never report success',async()=>{
  for(const r of [{id:'game-2',code:'graded',picks:5},{id:'game-1',code:'graded',picks:6},
    {id:'game-1',code:'verified',picks:4},{id:'game-1',code:'bad | code',picks:4}])
    await assert.rejects(plan([game(1)],{replies:[r]}).execute(),/invalid_final_receipt/);
  await assert.rejects(plan([game(1)],{preview:true,replies:[{id:'game-1',code:'graded',picks:5}]}).execute(),/invalid_final_receipt/);
  await assert.rejects(plan([game(1),game(1)]).execute(),/invalid_pending_final/);
  await assert.rejects(plan([{...game(1),id:'|PRIVATE'}]).execute(),/invalid_pending_final/);
});
test('a long backlog rotates, with a hard bound on work even when a feed is slow',async()=>{
  const games=Array.from({length:42},(_,i)=>game(i));
  const a=plan(games),b=plan(games,{now:()=>at+1800000});
  const result=await a.execute();
  assert.equal(result.deferred,6);assert.equal((await b.execute()).checked,36);
  assert.equal(result.overdue,6);assert.equal(result.overdueDeferred,6);
  assert.notDeepEqual(a.calls[0].ids,b.calls[0].ids);
  let t=at;
  const c=plan(games,{now:()=>{t+=50000;return t;}});
  assert.equal((await c.execute()).checked,3);
});
test('only still-due games count toward the eight-hour warning when review runs out of time',async()=>{
  const games=[game(1),game(2),game(3),game(4),game(5,day)];
  let t=at;
  const {execute,calls}=plan(games,{now:()=>{t+=50000;return t;}});
  const r=await execute();
  assert.equal(calls.length,1);
  assert.equal(r.deferred,2);assert.equal(r.overdue,1);
  assert.equal(r.overdueDeferred,1);assert.equal(r.graded,3);
});
