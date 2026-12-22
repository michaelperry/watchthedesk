import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {forPacificDay,terminalEditions} from '../scripts/build-terminal-editions.mjs';

test('Terminal feed derives from the exact published episode inventory', () => {
  const episodes = terminalEditions(readFileSync(new URL('../public/desk.js',import.meta.url),'utf8'));
  const result = forPacificDay(episodes,new Date('2026-12-06T02:00:00Z'));
  assert.equal(result.today,'2026-12-05');
  assert.equal(result.featured.title,'Celtics at Pistons');
  assert.equal(result.featured.stream,'/video/celtics-pistons-dec05-hls/index.m3u8');
  assert.equal(result.archive[0].title,'Spurs at Mavericks');
});
test('Future and unreleased episodes never appear; after Pacific midnight archive is not featured', () => {
  const episodes = terminalEditions(readFileSync(new URL('../public/desk.js',import.meta.url),'utf8'));
  assert.equal(forPacificDay(episodes,new Date('2026-12-05T17:00:00Z')).featured,null);
  const result = forPacificDay(episodes,new Date('2026-12-06T08:00:00Z'));
  assert.equal(result.featured,null);
  assert.equal(result.archive[0].day,'2026-12-05');
});
