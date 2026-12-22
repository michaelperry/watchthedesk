import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source = readFileSync(new URL('./desk-schedule.js', import.meta.url), 'utf8');
const fixtures = runInNewContext(source + '\n;publishedFixtures');
const pacific = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Los_Angeles'});
test('the public Dec. 17–18 slate contains 81 unique dated games', () => {
  const seen = new Set();
  for (const [day, count] of [['2026-12-17', 26], ['2026-12-18', 55]]) {
    const rows = fixtures.filter(row => pacific.format(new Date(row.startsAt)) === day);
    assert.equal(rows.length, count);
    for (const {id, awayCode, homeCode} of rows) {
      assert.equal(seen.has(id), false);
      assert.notEqual(awayCode, homeCode);
      seen.add(id);
    }
  }
});
