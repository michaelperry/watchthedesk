import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {validate} from '../scripts/desk-validate-ballots.mjs';
const start='2026-12-03T02:15:00Z', receivedAt='2026-12-02T17:00:00Z';
const receipt=Buffer.from('synthetic unit-test receipt');
const f={id:'x',awayCode:'ALA',homeCode:'MIA',startsAt:start};
const ballot={fixtureId:'x',anchor:'grok',model:'test-only',receivedAt,away:'ALA',home:'MIA',awayScore:71,homeScore:75,winner:'MIA',reason:'Test only',sources:['https://example.com'],receipt:'x',receiptSha256:createHash('sha256').update(receipt).digest('hex')};
const run=(opts={})=>validate({date:'2026-12-02',fixtures:[f],ballots:[ballot],at:Date.parse('2026-12-02T18:00:00Z'),models:{grok:['test-only']},readReceipt:()=>receipt,...opts});
test('Pacific date, real gaps and valid consistent ready row',()=>{const r=run();assert.equal(r.fixtures,1);assert.equal(r.ready.x.grok.winner,'MIA');assert.equal(r.missing.length,3);});
test('Never overwrites a previously filed anchor',()=>{const r=run({existing:{x:{grok:{winner:'ALA'}}}});assert.equal(r.ready.x,undefined);assert.equal(r.coverage.grok.filed,1);});
for(const [name,opts] of [
 ['post-start publish',{at:Date.parse(start)}],
 ['duplicate receipt',{ballots:[ballot,ballot]}],
 ['winner-score mismatch',{ballots:[{...ballot,winner:'ALA'}]}],
 ['wrong fixture sides',{ballots:[{...ballot,home:'OTHER'}]}],
 ['wrong model',{models:{grok:['different']}}],
 ['wrong digest',{readReceipt:()=>Buffer.from('incorrect')}],
 ['future timestamp',{ballots:[{...ballot,receivedAt:'2026-12-03T01:00:00Z'}]}],
])test('Rejects '+name,()=>assert.equal(run(opts).ready.x,undefined));
