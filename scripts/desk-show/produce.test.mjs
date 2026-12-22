import test from 'node:test';
import assert from 'node:assert/strict';
import {showTime} from './produce.mjs';
test('Pacific morning renders one hour before premiere across clock transitions',()=>{
 for(const [day,hour] of [['2026-12-17',16],['2027-03-14',15],['2027-11-07',16]]){
  const time=Date.parse(day+'T'+hour+':00:00Z');
  assert.deepEqual(showTime(time),{day,run:true});
  assert.equal(showTime(time-1).run,false);
  assert.equal(showTime(time+150*60000).run,true);
  assert.equal(showTime(time+5*3600000).run,false);
  assert.equal(showTime(time+5*3600000,true).run,true);
 }
});
