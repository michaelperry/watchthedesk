import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {validate} from '../scripts/desk-validate-ballots.mjs';
const start='2026-12-03T02:15:00Z', receivedAt='2026-12-02T17:00:00Z';
const receipt=Buffer.from('synthetic unit-test receipt');
const f={id:'x',awayCode:'ALA',homeCode:'MIA',startsAt:start};
const ballot={fixtureId:'x',anchor:'grok',model:'test-only',receivedAt,away:'ALA',home:'MIA',awayScore:71,homeScore:75,winner:'MIA',reason:'Test only',sources:['https://example.com'],receipt:'x',receiptSha256:createHash('sha256').update(receipt).digest('hex')};
const run=(opts={})=>validate({date:'2026-12-02',fixtures:[f],ballots:[ballot],at:Date.parse('2026-12-02T18:00:00Z'),models:{grok:['test-only']},readReceipt:()=>receipt,...opts});
test('Pacific date, real gaps and valid consistent ready row',()=>{const r=run();assert.equal(r.fixtures,1);assert.equal(r.ready.x.grok.winner,'MIA');assert.equal(r.missing.length,4);});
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

test('all five verified agent ballots survive preflight with their own identity',()=>{
  const agents=['openai','grok','claude','neon','muse'];
  const ballots=agents.map(anchor=>({...ballot,anchor,counterpoint:'The opponent is strong on the road.'}));
  const models=Object.fromEntries(agents.map(a=>[a,['test-only']]));
  const result=run({ballots,models});
  assert.deepEqual(Object.keys(result.ready.x).sort(),agents.sort());
  assert.equal(result.rejected.length+result.missing.length,0);
  assert.equal(result.ready.x.neon.counterpoint,ballots[0].counterpoint);
  assert.equal(result.ready.x.neon.availableAt,'2026-12-02T18:00:00.000Z');
  assert.equal(result.coverage.neon.filed,1);
});
test('Dot and openai count as a single agent across incoming and existing ballots',()=>{
  const dot={...ballot,anchor:'dot'}, models={dot:['test-only']};
  assert.equal(run({ballots:[dot],models}).ready.x.openai.winner,'MIA');
  const duplicate=run({ballots:[dot,{...dot,anchor:'openai'}],models});
  assert.equal(duplicate.missing.find(m=>m.anchor==='openai').reason,'Duplicate ballot');
  const existing=run({ballots:[dot],models,existing:{x:{dot:{winner:'ALA'}}}});
  assert.equal(existing.ready.x,undefined);
  assert.equal(existing.coverage.openai.filed,1);
});
test('unknown providers, malformed counterpoints and receipt mismatches do not enter the board',()=>{
  assert.equal(run({ballots:[{...ballot,anchor:'bookie'}]}).rejected.length,1);
  assert.equal(run({ballots:[{...ballot,counterpoint:'<script>'}]}).ready.x,undefined);
  assert.equal(run({ballots:[{...ballot,anchor:'neon'}],models:{neon:['wrong-model']}}).ready.x,undefined);
});
