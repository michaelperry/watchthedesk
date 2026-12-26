import test from 'node:test';
import assert from 'node:assert/strict';
import {PRICES,VERIFIED_AT,REVIEWED_AT,VALID_UNTIL} from './prices.mjs';
import {MODEL,VALID_UNTIL as astraDeadline} from '../astra/analyze.mjs';

test('the fixed rate review covers the five current short-context transports and Astra',()=>{
  assert.equal(Date.parse(VALID_UNTIL)-Date.parse(REVIEWED_AT),30*86400000);
  assert.ok(Date.parse(REVIEWED_AT)>=Date.parse(VERIFIED_AT));
  assert.equal(VALID_UNTIL,astraDeadline);
  assert.equal(MODEL,PRICES.openai.model);
  for(const rate of Object.values(PRICES)){
    assert.equal(rate.reviewedAt,REVIEWED_AT);
    assert.equal(rate.verifiedUntil,Date.parse(VALID_UNTIL));
    assert.equal(rate.includesWorstCase,true);
    assert.ok(Object.isFrozen(rate));
  }
  assert.deepEqual(Object.fromEntries(Object.entries(PRICES).map(([who,r])=>
    [who,[r.model,r.inputUsdPerMillion,r.outputUsdPerMillion]])),{
    openai:['gpt-6.3-astra',8+20,40],muse:['muse-wonder-1.0',4,20],claude:['claude-fable-5-2',16,40],
    neon:['gemini-4-neon',3*1.25,15],grok:['grok-4.7',2,6]
  });
});
