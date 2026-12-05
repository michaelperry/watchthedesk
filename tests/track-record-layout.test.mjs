import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const record=html.slice(html.indexOf('<section id="scoreboard"'),html.indexOf('<section id="desk-archive"'));

test('headline records stay visible while secondary tracks use labeled native disclosures',()=>{
  const [primary,secondary]=record.split('<section class="track-details"');
  assert.match(primary,/id="today-score-date"/);
  assert.match(primary,/id="today-score-rows"/);
  assert.match(primary,/id="score-rows"/);
  assert.doesNotMatch(primary,/<details/);
  const groups=[...secondary.matchAll(/<details ([^>]+)>\s*<summary><span id="([^"]+)">[^<]+<\/span>[\s\S]*?<\/details>/g)];
  assert.equal(groups.length,5);
  const expected={'market-call-title':'market-call-score-rows','paper-score-title':'paper-score-rows',
    'spread-record-title':'spread-score-rows','forecast-score-title':'forecast-score-rows','track-rules-title':null};
  for(const [all,attrs,id] of groups){
    assert.ok(Object.hasOwn(expected,id),id);
    if(id!=="paper-score-title")assert.match(attrs,new RegExp('aria-labelledby="'+id+'"'));
    assert.doesNotMatch(attrs,/\sopen\b/);
    if(expected[id]) assert.match(all,new RegExp('id="'+expected[id]+'"'));
  }
  assert.match(secondary,/id="paper-score-day"/);
  assert.match(secondary,/id="archive-button"/);
  assert.match(secondary,/official NFL finals/);
});

test('past Lock episodes sit below the picks and records as the last section',()=>{
  const lock=html.slice(html.indexOf('<section id="daily-dog"'),html.indexOf('<section id="scoreboard"'));
  const markers=['id="dog-picks"','id="lock-record-heading"','id="dog-record-heading"','id="dog-archive-heading"'];
  const positions=markers.map(marker=>lock.indexOf(marker));
  assert.ok(positions.every((position,i)=>position>=0 && (!i || position>positions[i-1])));
  assert.match(lock,/<ul id="desk-short-show-archive"><\/ul>\s*<\/section>\s*<\/section>\s*$/);
});
