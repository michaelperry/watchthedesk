import test from 'node:test';
import assert from 'node:assert/strict';
import {deskFunds} from './pacing.mjs';

test('an exchange fee below a cent cannot cross a release or restore spending power',()=>{
  const plan={day:'2026-12-27',pregameLimit:40,released:60};
  const book={day:plan.day,cash:112,events:[{type:'BUY',amount:5.0016},{type:'SETTLE',amount:12}]};
  assert.deepEqual(deskFunds(book,plan),{pregameAvailable:34.99,liveAvailable:54.99,liveReserved:60});
  book.events.push({type:'BUY',amount:34.99},{type:'BUY',amount:20,live:true});
  assert.deepEqual(deskFunds(book,plan),{pregameAvailable:0,liveAvailable:0,liveReserved:40});
  assert.deepEqual(deskFunds({...book,events:[{type:'BUY',amount:39.99}]},plan),
    {pregameAvailable:.01,liveAvailable:20.01,liveReserved:60});
});
