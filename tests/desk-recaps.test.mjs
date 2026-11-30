import {test} from 'node:test';
import {strict as a} from 'node:assert';
import {recapRelease} from '../public/desk-recap-alert.js';
const start=Date.parse('2026-11-29T01:30:00Z');
const now=Date.parse('2026-11-29T04:30:00Z');
const release={fixture:'exact-fixture',status:'published',path:'/recaps/76ers-rockets-nov28.html',publishedAt:'2026-11-29T04:00:00Z'};
test('recap is absent until exact, safe, post-start approved release metadata exists',()=>{
  const read=(r,n=now)=>recapRelease({releases:r},release.fixture,start,n);
  a.equal(read([]),null);
  a.equal(read([release],start-1),null);
  a.equal(read([release],start+1),null);
  a.equal(read([{...release,fixture:'different'}]),null);
  a.equal(read([{...release,status:'draft'}]),null);
  a.equal(read([{...release,path:'//example.com/recaps/anything'}]),null);
  a.equal(read([{...release,publishedAt:'2026-11-29T01:00:00Z'}]),null);
  a.deepEqual(read([release]),release);
});
