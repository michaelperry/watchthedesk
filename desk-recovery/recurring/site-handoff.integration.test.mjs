import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {stageDeskSourcePicks} from './source-release.mjs';
import {releasePicksInbox} from './release.mjs';
import {parseLivePicksBaseline} from './live-baseline.mjs';
import {MODELS} from './coordinator.mjs';
import {parseSchedule} from '../nightly/readiness.mjs';

const site=process.env.DESK_SITE_CHECKOUT;
const now=Date.parse('2026-12-15T14:00:00Z'), day='2026-12-15';
const read=f=>readFileSync(join(site,'public',f),'utf8');
function stubRows(canonical){
 return canonical.flatMap(f=>Object.entries(MODELS).map(([anchor,model])=>{
  const p={id:f.id,anchor,model,away:f.awayCode,home:f.homeCode,winner:f.homeCode,startsAt:f.startsAt,
    awayScore:2,homeScore:3,reason:'Synthetic test only. Not a prediction.',receivedAt:'2026-12-15T13:55:00Z'};
  return {fixture_id:p.id,anchor,starts_ms:Date.parse(p.startsAt),receipt_ms:Date.parse(p.receivedAt),pick_json:JSON.stringify(p)};
 }));
}
test('65/65 synthetic seats move through publisher into exact site readback without provider I/O', {skip:!site}, async ()=>{
 const {nativePicks}=await import(pathToFileURL(join(site,'scripts/build-terminal-picks.mjs')));
 const schedule=read('desk-schedule.js'), source=read('desk.js');
 let overlay=source, writes=0;
 const snapshot=()=>parseLivePicksBaseline(schedule,nativePicks(now,n=>n==='desk.js'?overlay:read(n)),{target:day,now});
 const {canonical,publishedKeys}=snapshot();
 assert.equal(canonical.length,13);
 assert.equal(publishedKeys.length,0);
 const result=await releasePicksInbox({db:{prepare:()=>({bind:()=>({all:async()=>({results:stubRows(canonical)})})})},
   target:day,canonical,publicKeys:publishedKeys,clock:()=>now,publish:async r=>{
    writes++;assert.equal(r.requireCurrentBase,true);
    assert.ok(r.mustBeBefore>now);
    overlay=stageDeskSourcePicks({source,picks:r.picks,canonical,now});
    return {accepted:true};
   },readPublished:async()=>snapshot().published});
 assert.equal(writes,1);
 assert.deepEqual(result,{state:'published_and_verified',staged:65,verified:65});
 assert.equal(snapshot().published.filter(p=>p.anchor==='neon').length,13);
 const historic=instant=>JSON.stringify(nativePicks(instant,n=>n==='desk.js'?overlay:read(n)));
 const baseline=instant=>JSON.stringify(nativePicks(instant,read));
 assert.equal(historic(Date.parse('2026-12-13T18:00:00Z')),baseline(Date.parse('2026-12-13T18:00:00Z')));
 assert.equal(read('desk.js'),source);
});

test('rejects records the live board would drop rather than letting publisher report false success',{skip:!site},()=>{
 const source=read('desk.js'), all=parseSchedule(read('desk-schedule.js'));
 const f=all.find(f=>f.id==='0022600366');
 const pick=JSON.parse(stubRows([f])[4].pick_json);
 const invalid=[
  {...pick,receivedAt:'2026-12-15T05:55:00-08:00'},
  {...pick,startsAt:'nonsense'},
  {...pick,startsAt:'2026-12-17T23:00:00Z'}
 ];
 for(const p of invalid)assert.throws(()=>stageDeskSourcePicks({source,picks:[p],canonical:[{...f,startsAt:p.startsAt}],now}),/invalid_source_release_pick/);
 assert.throws(()=>stageDeskSourcePicks({source,picks:[pick],canonical:[f],now:Date.parse(f.startsAt)}),/invalid_source_release_pick/);
});

test('a malformed inbox row and a noncanonical timestamp leave valid picks publishable', {skip:!site}, async ()=>{
 const {nativePicks}=await import(pathToFileURL(join(site,'scripts/build-terminal-picks.mjs')));
 const schedule=read('desk-schedule.js'), source=read('desk.js');
 let overlay=source, writes=0;
 const snapshot=()=>parseLivePicksBaseline(schedule,nativePicks(now,n=>n==='desk.js'?overlay:read(n)),{target:day,now});
 const {canonical,publishedKeys}=snapshot(), rows=stubRows(canonical);
 rows[1].pick_json='{"malformed":';
 rows[2].pick_json=rows[2].pick_json.replace('2026-12-15T13:55:00Z','2026-12-15T05:55:00-08:00');
 const options={db:{prepare:()=>({bind:()=>({all:async()=>({results:rows})})})},canonical,target:day,publicKeys:publishedKeys,clock:()=>now,
  publish:async r=>{writes++;overlay=stageDeskSourcePicks({source,picks:r.picks,canonical,now});return {accepted:true};},
  readPublished:async()=>snapshot().published};
 const result=await releasePicksInbox(options);
 assert.deepEqual(result,{state:'published_and_verified',staged:63,verified:63,invalidRows:2});
 assert.equal(writes,1);
 for(const bad of rows.slice(1,3))assert.ok(!snapshot().published.some(p=>p.id===bad.fixture_id&&p.anchor===bad.anchor));
 assert.equal(read('desk.js'),source);
 writes=0;
 // A live-source revision conflict still blocks the entire write and readback.
 const stale=await releasePicksInbox({...options,publish:async()=>({accepted:false,reason:'stale_base'}),
  readPublished:async()=>{throw Error('unexpected_readback');}});
 assert.deepEqual(stale,{state:'not_published',staged:63,invalidRows:2});
 assert.equal(writes,0);
 rows.push({...rows[0]});
 const collision=await releasePicksInbox(options);
 assert.deepEqual(collision,{state:'inbox_collision'});
 assert.equal(writes,0);
});
