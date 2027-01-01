import {providerBallotSchema,GLOBAL_BALLOT_SCHEMA_NAME} from './scenario-ballot-schema.mjs';
// Profiles are opt-in per captured run; a global deployment flag must never
// upgrade an already-running legacy review halfway through its paid work.
export const LEGACY_QUALITY_PROFILE='legacy-low-v1';
export const INTERACTIVE_QUALITY_PROFILE='interactive-high-v1';
export const BALANCED_QUALITY_PROFILE='interactive-balanced-v1';
export const RESEARCH_QUALITY_PROFILE='research-max-v1';
const models={dot:'gpt-6.2-astra',grok:'grok-4.7',muse:'muse-wonder-1.0',claude:'claude-fable-5-2',neon:'gemini-4-neon'};
const constraints={
 dot:{contextWindowTokens:1050000,maxInputTokens:922000,maxOutputTokens:128000},
 grok:{contextWindowTokens:500000,maxInputTokens:null,maxOutputTokens:null},
 muse:{contextWindowTokens:1048576,maxInputTokens:null,maxOutputTokens:null,backgroundMaxRequestBytes:1048576},
 claude:{contextWindowTokens:1000000,maxInputTokens:null,maxOutputTokens:128000},
 neon:{contextWindowTokens:1048576,maxInputTokens:null,maxOutputTokens:65536},
};
const legacyBudget={dot:3000,grok:3000,muse:3000,claude:8000,neon:6000};
// Same exact frontier models and output cap; reasoning effort is tuned per
// provider for a short interactive ballot. Existing high-profile runs retain
// their original controls. Supported settings are documented at:
// docs.grok.com/developers/grok-4-7
// platform.claude.com/docs/en/build-with-claude/effort
// docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-4-neon
const balancedEffort={dot:'high',grok:'medium',muse:'high',claude:'medium',neon:'medium'};
export function profileFor(anchor,env={},limits={}){
 if(!models[anchor?.id])throw Error('Unknown Anchor quality profile');
 const id=env.DESK_SCENARIO_QUALITY_PROFILE||LEGACY_QUALITY_PROFILE;
 if(![LEGACY_QUALITY_PROFILE,INTERACTIVE_QUALITY_PROFILE,BALANCED_QUALITY_PROFILE,RESEARCH_QUALITY_PROFILE].includes(id))throw Error('Unknown scenario quality profile');
 const research=id===RESEARCH_QUALITY_PROFILE,legacy=id===LEGACY_QUALITY_PROFILE;
 const model=research&&anchor.id==='neon'?'gemini-4-carbon':env[anchor.modelKey]||anchor.model;
 if(!legacy&&model!==(research&&anchor.id==='neon'?'gemini-4-carbon':models[anchor.id]))throw Error('Configured model is not verified for this scenario quality profile');
 const generationBudget=legacy?limits.maxOutputTokens||legacyBudget[anchor.id]:Math.max(32768,limits.maxOutputTokens||32768);
 if(!Number.isInteger(generationBudget)||generationBudget<1||constraints[anchor.id].maxOutputTokens&&generationBudget>constraints[anchor.id].maxOutputTokens)throw Error('Unsupported scenario generation budget');
 return {qualityProfile:id,model,requestedEffort:legacy?'low':research?({dot:'max',grok:'xhigh',muse:'max',claude:'max',neon:'high'}[anchor.id]):id===BALANCED_QUALITY_PROFILE?balancedEffort[anchor.id]:'high',reasoningMode:anchor.id==='dot'?research?'pro':'standard':null,generationBudget,promptVersion:limits.promptVersion||(legacy?'legacy-unversioned':'global-ballot-v1'),requiresDurableExecution:research,...constraints[anchor.id]};
}
export function qualityMetadata(anchor,env={},limits={}){
 const p=profileFor(anchor,env,limits);return {qualityProfile:p.qualityProfile,model:p.model,requestedEffort:p.requestedEffort,reasoningMode:p.reasoningMode,generationBudget:p.generationBudget,promptVersion:p.promptVersion};
}
export function providerRequestSpec(anchor,env,prompt,limits={}){
 const p=profileFor(anchor,env,limits);if(p.requiresDurableExecution)throw Error('Research maximum quality requires durable provider execution; it is not enabled on the interactive request path');
 const legacy=p.qualityProfile===LEGACY_QUALITY_PROFILE,anthropic=anchor.id==='claude',neon=anchor.id==='neon';
 const body=anthropic?{model:p.model,max_tokens:p.generationBudget,thinking:{type:'adaptive'},output_config:{effort:p.requestedEffort},messages:[{role:'user',content:prompt}]}:neon?{contents:[{parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:p.generationBudget,responseMimeType:'application/json',thinkingConfig:{thinkingLevel:p.requestedEffort}}}:{model:p.model,input:[{role:'user',content:prompt}],max_output_tokens:p.generationBudget,store:false,tools:[],reasoning:{effort:p.requestedEffort,...(!legacy&&anchor.id==='dot'?{mode:p.reasoningMode}:{})}};
 if(anchor.id==='dot'&&legacy&&env.DESK_LEAN_DOT_STANDARD===true)body.service_tier='default';
 if(neon&&p.qualityProfile===BALANCED_QUALITY_PROFILE)body.generationConfig.thinkingConfig.thinkingLevel='MEDIUM';
 let structuredOutput=null;
 if(limits.jsonSchema){
  if(typeof limits.jsonSchema!=='object'||limits.jsonSchema.type!=='object')throw Error('A plain object response schema is required');
  const name=limits.jsonSchemaName||GLOBAL_BALLOT_SCHEMA_NAME;if(!/^[A-Za-z0-9_-]{1,64}$/.test(name))throw Error('Invalid response schema name');
  const adapted=providerBallotSchema(anchor.id,limits.jsonSchema);
  if(anthropic)body.output_config.format={type:'json_schema',schema:adapted.schema};
  else if(neon)body.generationConfig.responseJsonSchema=adapted.schema;
  else body.text={format:{type:'json_schema',name,strict:true,schema:adapted.schema}};
  structuredOutput={name,providerSchema:true,serverOnlyConstraints:adapted.serverOnlyConstraints};
 }
 const requestBytes=new TextEncoder().encode(JSON.stringify(body)).length;
 const inputLimit=p.contextWindowTokens?Math.min(p.maxInputTokens??Infinity,p.contextWindowTokens-p.generationBudget):null;
 if(limits.tokenCountVerified===true&&(!Number.isInteger(limits.inputTokens)||limits.inputTokens<0||limits.inputTokens>inputLimit))throw Error('Complete input plus generation budget exceeds the provider context');
 return {body,endpoint:anchor.endpoint,requestBytes,qualityPolicy:{...qualityMetadata(anchor,env,limits),...(structuredOutput?{structuredOutput}:{})},structuredOutput,contextWindowTokens:p.contextWindowTokens,maxInputTokens:p.maxInputTokens,maxOutputTokens:p.maxOutputTokens,totalGenerationBudget:p.generationBudget,inputBudgetTokens:inputLimit,maxRequestBytes:null,backgroundMaxRequestBytes:p.backgroundMaxRequestBytes??null,inputTokenCountPolicy:'provider-native-count-for-verified',generationLimitDocumented:p.maxOutputTokens!==null};
}
