import test from 'node:test';import assert from 'node:assert/strict';
import {ANCHORS,providerRequestSpec,tokenCountRequestSpec,GLOBAL_BALLOT_SCHEMA,GLOBAL_BALLOT_SCHEMA_NAME,GLOBAL_BALLOT_SELECTION_SCHEMA,GLOBAL_BALLOT_SELECTION_SCHEMA_NAME} from '../lib/desk-scenario.mjs';
const env={DESK_SCENARIO_QUALITY_PROFILE:'interactive-high-v1'},limits={jsonSchema:GLOBAL_BALLOT_SCHEMA,promptVersion:'global-ballot-v1'};
function assertClosedObjects(schema){if(!schema||typeof schema!=='object')return;if(schema.type==='object'){assert.equal(schema.additionalProperties,false);assert.deepEqual(schema.required,Object.keys(schema.properties));}for(const item of Object.values(schema))if(Array.isArray(item))item.forEach(assertClosedObjects);else assertClosedObjects(item);}
test('the compact ballot schema has one best pick, at most three plays, exact codec source indexes and no per-outcome matrix',()=>{
 assertClosedObjects(GLOBAL_BALLOT_SCHEMA);assert.equal(GLOBAL_BALLOT_SCHEMA.properties.plays.maxItems,3);assert.equal(GLOBAL_BALLOT_SCHEMA.properties.bestPick.type,'object');assert.equal(GLOBAL_BALLOT_SCHEMA.properties.bestPick.properties.option.type,'string');assert.equal(GLOBAL_BALLOT_SCHEMA.properties.bestPick.properties.option.pattern,undefined);assert.equal(GLOBAL_BALLOT_SCHEMA.properties.bestPick.properties.sources.items.type,'integer');assert.equal(GLOBAL_BALLOT_SCHEMA.properties.plays.items.properties.sources.items.type,'integer');assert.deepEqual(GLOBAL_BALLOT_SCHEMA.properties.bestPick.properties.probability.type,['number','null']);assert.equal(GLOBAL_BALLOT_SCHEMA.properties.evaluations,undefined);assert.equal(Object.isFrozen(GLOBAL_BALLOT_SCHEMA.properties.plays.items),true);
});
test('all providers receive their documented schema field while preserving independent high reasoning and generation headroom',()=>{
 for(const anchor of ANCHORS){const spec=providerRequestSpec(anchor,env,'complete global board',limits);assert.equal(spec.totalGenerationBudget,32768);assert.equal(spec.qualityPolicy.requestedEffort,'high');assert.equal(spec.structuredOutput.name,GLOBAL_BALLOT_SCHEMA_NAME);
  if(['dot','grok','muse'].includes(anchor.id)){assert.equal(spec.body.text.format.type,'json_schema');assert.equal(spec.body.text.format.strict,true);assert.equal(spec.body.text.format.name,GLOBAL_BALLOT_SCHEMA_NAME);assert.deepEqual(spec.body.text.format.schema,GLOBAL_BALLOT_SCHEMA);}
  else if(anchor.id==='claude'){assert.equal(spec.body.output_config.format.type,'json_schema');assert.equal(spec.body.output_config.effort,'high');assert.deepEqual(spec.body.thinking,{type:'adaptive'});assert.equal(spec.body.output_config.format.schema.properties.plays.maxItems,undefined);assert.match(spec.body.output_config.format.schema.properties.plays.description,/At most three/);assert.deepEqual(spec.structuredOutput.serverOnlyConstraints,['maxItems']);}
  else{assert.deepEqual(spec.body.generationConfig.responseJsonSchema,GLOBAL_BALLOT_SCHEMA);assert.equal(spec.body.generationConfig.responseMimeType,'application/json');assert.equal(spec.body.generationConfig.thinkingConfig.thinkingLevel,'high');}
 }
 assert.equal(GLOBAL_BALLOT_SCHEMA.properties.plays.maxItems,3,'Claude adaptation must not mutate the shared strict schema');
});
test('counter preflight includes native schema overhead where supported and labels Grok framing as estimated',()=>{
 for(const anchor of ANCHORS){const spec=tokenCountRequestSpec(anchor,env,'board',limits);
  if(['dot','muse'].includes(anchor.id))assert.deepEqual(spec.body.text.format.schema,GLOBAL_BALLOT_SCHEMA);
  else if(anchor.id==='claude')assert.equal(spec.body.output_config.format.type,'json_schema');
  else if(anchor.id==='neon'){assert.deepEqual(spec.body.generateContentRequest.generationConfig.responseJsonSchema,GLOBAL_BALLOT_SCHEMA);assert.equal(spec.body.generateContentRequest.model,'models/gemini-4-neon');assert.equal(spec.scope,'rendered-input');}
  else{assert.match(spec.body.text,/OUTPUT_FORMAT_SCHEMA/);assert.ok(spec.body.text.includes(GLOBAL_BALLOT_SCHEMA_NAME));assert.equal(spec.scope,'text-plus-format-proxy');assert.equal(spec.isEstimate,true);assert.equal(spec.safetyMarginTokens,4096);}
 }
});
test('legacy requests keep their existing response fields and malformed optional schemas fail before inference',()=>{
 for(const anchor of ANCHORS){const spec=providerRequestSpec(anchor,{},'legacy');assert.equal(spec.body.text,undefined);assert.equal(spec.body.output_config?.format,undefined);assert.equal(spec.body.generationConfig?.responseJsonSchema,undefined);assert.equal(spec.structuredOutput,null);assert.equal(spec.qualityPolicy.structuredOutput,undefined);}
 assert.throws(()=>providerRequestSpec(ANCHORS[0],env,'board',{jsonSchema:{type:'array'}}),/plain object/);assert.throws(()=>providerRequestSpec(ANCHORS[0],env,'board',{...limits,jsonSchemaName:'invalid schema name'}),/Invalid response schema name/);
});
test('v3 selection grammar requires exact question and outcome echoes in generation and native preflight without changing v2',()=>{
 assertClosedObjects(GLOBAL_BALLOT_SELECTION_SCHEMA);
 for(const selected of [GLOBAL_BALLOT_SELECTION_SCHEMA.properties.bestPick,GLOBAL_BALLOT_SELECTION_SCHEMA.properties.plays.items]){assert.equal(selected.properties.question.type,'string');assert.equal(selected.properties.outcome.type,'string');assert.ok(selected.required.includes('question'));assert.ok(selected.required.includes('outcome'));assert.equal(Object.isFrozen(selected),true);}
 assert.equal(GLOBAL_BALLOT_SCHEMA.properties.bestPick.properties.question,undefined);assert.equal(GLOBAL_BALLOT_SCHEMA.properties.plays.items.properties.outcome,undefined);
 const v3={jsonSchema:GLOBAL_BALLOT_SELECTION_SCHEMA,jsonSchemaName:GLOBAL_BALLOT_SELECTION_SCHEMA_NAME,promptVersion:'global-ballot-v3'};
 for(const anchor of ANCHORS){
  const spec=providerRequestSpec(anchor,env,'explicit complete question and outcome labels',v3),count=tokenCountRequestSpec(anchor,env,'explicit complete question and outcome labels',v3);
  const generated=spec.body.text?.format.schema||spec.body.output_config?.format.schema||spec.body.generationConfig?.responseJsonSchema;
  assert.equal(generated.properties.bestPick.properties.question.type,'string');assert.equal(generated.properties.plays.items.properties.outcome.type,'string');assert.equal(spec.structuredOutput.name,GLOBAL_BALLOT_SELECTION_SCHEMA_NAME);
  const counted=count.body.text?.format?.schema||count.body.output_config?.format.schema||count.body.generateContentRequest?.generationConfig?.responseJsonSchema;
  if(anchor.id==='grok')assert.ok(count.body.text.includes('Copy the complete exact outcome label'));else assert.deepEqual(counted,generated);
 }
});
