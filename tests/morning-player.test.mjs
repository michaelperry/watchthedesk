import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {premiere} from '../public/desk-morning.mjs';
test('9 AM Pacific premieres stay at noon Eastern across both clock changes',()=>{
  for(const [d,h] of [['2026-12-17',17],['2027-03-14',16],['2027-07-04',16],['2027-11-07',17]]){
    const target=premiere(d);
    assert.equal(target,Date.parse(d+'T'+h+':00:00Z'));
    assert.equal(new Intl.DateTimeFormat('en-US',{hour:'numeric',timeZone:'America/New_York'}).format(target),'12 PM');
  }
  for(const d of ['2026-02-31','2026-24-01','today',''])assert.equal(Number.isFinite(premiere(d)),false);
});
test('the board, archive and player expose the same show and simulator hours',()=>{
 const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
 for(const f of ['public/index.html','scripts/build-growth-pages.mjs']){
  assert.match(read(f),/href="\/morning-picks".*9 AM PT \/ noon ET/);
 }
 const html=read('public/morning-picks.html');
 for(const marker of ['id="morning-player"','/desk-morning.mjs','6 AM–8 PM PT','11 PM PT','No real purchases']) assert.ok(html.includes(marker));
});
