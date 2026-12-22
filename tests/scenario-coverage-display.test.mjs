import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runInNewContext} from 'node:vm';
const window={};
runInNewContext(fs.readFileSync(new URL('../public/desk-scenario.js',import.meta.url),'utf8'),{window,document:{getElementById:()=>null}});
const summary=window.deskScenario.coverageSummary;
test('global answers need exact selection confirmation before being counted as accepted',()=>{
 const accept=window.deskScenario.acceptedResult,run={packet:{coverage:{modelReviewMode:'global-ballot-v1'}}};
 assert.equal(accept({status:'complete',globalReview:true},run),false);
 assert.equal(accept({status:'complete',selectionConfirmed:false},run),false);
 assert.equal(accept({status:'complete',selectionConfirmed:true},run),true);
 assert.equal(accept({status:'rejected',selectionConfirmed:true},run),false);
 assert.equal(accept({status:'complete'},{packet:{coverage:{}}}),true);
});
test('completed coverage separates model reviews from unavailable dispositions',()=>{
 const text=summary({marketsScreened:5343,eligibleMarkets:1853,quoteAttemptedMarkets:1853,modelReviewedMarkets:1730,assessedMarkets:1853,ruleAssessedMarkets:123,unassessedMarkets:0,assessmentComplete:true});
 assert.match(text,/1730 model-reviewed by every Anchor/);
 assert.match(text,/123 unavailable under execution\/evidence checks/);
 assert.match(text,/Every eligible outcome has a model review or an explicit unavailable disposition/);
 assert.doesNotMatch(text,/1853 model-reviewed/);
});
test('incomplete reviews cannot display a complete assessment',()=>{
 const text=summary({marketsScreened:5343,eligibleMarkets:1853,quoteAttemptedMarkets:1853,modelReviewedMarkets:1200,assessedMarkets:1323,ruleAssessedMarkets:123,unassessedMarkets:530,assessmentComplete:false});
 assert.match(text,/530 markets still await complete assessment/);
 assert.doesNotMatch(text,/Every eligible outcome has/);
});
test('older snapshots do not invent unavailable counts or full model coverage',()=>{
 const text=summary({marketsScreened:5343,eligibleMarkets:1853,quoteAttemptedMarkets:1853,modelReviewedMarkets:225,universeComplete:true});
 assert.match(text,/225 model-reviewed/);
 assert.match(text,/execution and evidence exclusions are listed below/);
 assert.doesNotMatch(text,/Every eligible outcome has|1853 model-reviewed|0 unavailable/);
});

test('a finished historical sample cannot be labeled as still analyzing',()=>{const text=summary({marketsScreened:2990,eligibleMarkets:2990,modelReviewedMarkets:12},'completed');assert.match(text,/Historical review finished with limited coverage/);assert.doesNotMatch(text,/Analysis is in progress/);});

test('compact ballots distinguish the complete supplied menu from individual probability judgments',()=>{
 const text=summary({modelReviewMode:'global-ballot-v1',marketsScreened:8722,eligibleMarkets:8694,quoteAttemptedMarkets:8694,modelSuppliedMarkets:7914,unavailableMarkets:780,modelReviewedMarkets:null,allInputProvided:true},'completed');
 assert.match(text,/7914 supplied to every Anchor/);assert.match(text,/780 unavailable/);assert.match(text,/Every executable option was included/);assert.doesNotMatch(text,/model-reviewed|probability estimated for every/);
});
