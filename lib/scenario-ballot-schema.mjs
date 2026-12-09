import {LEAN_DAILY_MAX_PLAYS,LEAN_DAILY_PAPER_TARGET} from './simulator-allocation-policy.mjs';
// Codec aliases are immutable board data. Do not enumerate a whole board or
// infer an option prefix in the output grammar; the server resolves membership.
const object=properties=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
const string=description=>({type:'string',description});
const sources=()=>({type:'array',minItems:1,items:{type:'integer'},description:'Exact zero-based source indexes supplied in this board; cite only sources supporting this candidate.'});
const candidate=()=>({option:string('Exact option alias supplied by board.encoding; do not invent or rewrite the alias.'),probability:{type:['number','null'],description:'Independent win probability between zero and one, or null when the evidence cannot support an estimate.'},reason:string('At most two short sentences explaining this candidate.'),risk:string('One short sentence describing uncertainty.'),sources:sources()});
const schema=object({decision:{type:'string',enum:['allocate','pass']},reason:string('At most three short sentences explaining the plan or why the strongest candidate is not funded.'),risk:string('One short sentence describing the principal portfolio risk.'),bestPick:object(candidate()),plays:{type:'array',maxItems:3,description:'At most three funded plays; PASS requires an empty array. Total stake must not exceed the supplied bankroll.',items:object({...candidate(),probability:{type:'number',description:'Independent probability strictly between zero and one.'},stake:{type:'number',description:'Positive paper stake in dollars and cents, within exact executable depth and the supplied bankroll.'}})}});
function freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
export const GLOBAL_BALLOT_SCHEMA=freeze(schema);
export const GLOBAL_BALLOT_SCHEMA_NAME='desk_global_ballot_v1';
// Version 3 boards expose explicit labels. Requiring their exact echo binds the
// model's selected alias to the question and outcome the server will settle.
// Keep the original grammar unchanged for requests already running on v2.
const selectionSchema=structuredClone(schema);
for(const selected of [selectionSchema.properties.bestPick,selectionSchema.properties.plays.items]){
 selected.properties.question=string('Copy the complete exact question label of this selected market from the board; do not paraphrase.');
 selected.properties.outcome=string('Copy the complete exact outcome label for the selected option alias from the board; do not paraphrase or choose a different side.');
 selected.required=Object.keys(selected.properties);
}
export const GLOBAL_BALLOT_SELECTION_SCHEMA=freeze(selectionSchema);
export const GLOBAL_BALLOT_SELECTION_SCHEMA_NAME='desk_global_ballot_selection_v3';

const lean=structuredClone(GLOBAL_BALLOT_SELECTION_SCHEMA);
lean.properties.plays.maxItems=LEAN_DAILY_MAX_PLAYS;
lean.properties.plays.description='Up to '+LEAN_DAILY_MAX_PLAYS+' funded plays across distinct markets. Cash may remain; PASS has no model-funded plays.';
lean.properties.underMinimumReason={type:['string','null'],description:'If your funded paper stake is below $'+LEAN_DAILY_PAPER_TARGET+' total, give one concrete reason (price, depth, correlation or evidence) in 12 to 280 characters. Otherwise use null.'};
lean.required=Object.keys(lean.properties);
export const LEAN_DAILY_BALLOT_SCHEMA=freeze(lean);
export const LEAN_DAILY_BALLOT_SCHEMA_NAME='desk_lean_daily_portfolio_v2';

// Claude's grammar subset rejects array maxItems and numerical/string bounds.
// Retain the concise limit in descriptions and enforce every financial and
// alias constraint with the existing server validator after generation.
// https://platform.claude.com/docs/en/build-with-claude/structured-outputs
export function providerBallotSchema(anchorId,input){
 const removed=new Set(),unsupported=new Set(['maximum','minimum','exclusiveMaximum','exclusiveMinimum','multipleOf','maxLength','minLength','maxItems']);
 function copy(value){if(Array.isArray(value))return value.map(copy);if(!value||typeof value!=='object')return value;const out={};for(const [key,item] of Object.entries(value)){if(anchorId==='claude'&&(unsupported.has(key)||key==='minItems'&&item>1)){removed.add(key);continue;}out[key]=copy(item);}return out;}
 return {schema:copy(input),serverOnlyConstraints:[...removed]};
}
