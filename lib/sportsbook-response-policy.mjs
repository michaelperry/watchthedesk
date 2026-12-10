import {createHash} from 'node:crypto';
export const marketDigest=markets=>createHash('sha256').update(JSON.stringify(markets)).digest('hex');
// Provider-specific model controls for a bounded, paper-only Simulator run.
// A requested output cap is not a billable ceiling unless independently verified against provider behavior.
export const MODEL_PROFILES=Object.freeze({
 dot:Object.freeze({model:'gpt-6.2-sol',cap:850,effort:'low'}),
 grok:Object.freeze({model:'grok-4.7',cap:850,effort:'low',requiresIndependentCostCeiling:true}),
 muse:Object.freeze({model:'muse-wonder-1.0',cap:1400,effort:'minimal'}),
 claude:Object.freeze({model:'claude-fable-5-2',cap:1700,effort:'low'}),
 neon:Object.freeze({model:'gemini-4-neon',cap:1700,effort:'LOW'})
});
export function sportsbookRequest(anchor,prompt){
 const profile=MODEL_PROFILES[anchor];
 if(!Object.hasOwn(MODEL_PROFILES,anchor)||typeof prompt!=='string'||!prompt.trim()||new TextEncoder().encode(prompt).length>3200)throw new Error('request scope exceeds the reviewed paper ballot limit');
 const {model,cap,effort}=profile;
 if(anchor==='claude')return {model,max_tokens:cap,thinking:{type:'adaptive'},output_config:{effort},messages:[{role:'user',content:prompt}]};
 if(anchor==='neon')return {contents:[{parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:cap,thinkingConfig:{thinkingLevel:effort},responseMimeType:'application/json'}};
 return {model,max_output_tokens:cap,reasoning:{effort},input:prompt,store:false,...(anchor==='dot'?{service_tier:'default'}:{})};
}
export function truncatedStatus(anchor,answer){
 const p=MODEL_PROFILES[anchor];
 if(!Object.hasOwn(MODEL_PROFILES,anchor))throw new Error('unreviewed provider');
 const u=anchor==='neon'?answer?.usageMetadata:answer?.usage;
 const stop=anchor==='neon'?answer?.candidates?.[0]?.finishReason:anchor==='claude'?answer?.stop_reason:answer?.incomplete_details?.reason;
 const used=anchor==='neon'?u?.totalTokenCount-u?.promptTokenCount:u?.output_tokens;
 const reasoning=anchor==='neon'?u?.thoughtsTokenCount:anchor==='claude'?u?.output_tokens_details?.thinking_tokens:u?.output_tokens_details?.reasoning_tokens;
 const sound=[used,reasoning].every(n=>Number.isSafeInteger(n)&&n>=0)&&reasoning<=used;
 const capped=['MAX_TOKENS','max_tokens','max_output_tokens'].includes(stop)||Number.isSafeInteger(used)&&used>=p.cap;
 const classification=capped?(sound&&used>0&&reasoning/used>=.9?'reasoning_exhausted_output':'output_limit'):'incomplete_response';
 return {classification,stop:typeof stop==='string'&&/^[A-Z_a-z]{1,35}$/.test(stop)?stop:null,used:Number.isSafeInteger(used)&&used>=0?used:null,thinking:sound?reasoning:null};
}
// A repair reuses verified results only when every call sees the exact same still-fresh snapshot.
// It never automatically switches to a newer slate or silently asks paid providers again.
export function missingForFreshRepair({snapshot,locked,now,identities}){
 if(!snapshot||snapshot.digest!==locked?.digest||!Array.isArray(snapshot.markets)||snapshot.markets.length===0||marketDigest(snapshot.markets)!==snapshot.digest||!Array.isArray(locked.ballots)||!Number.isFinite(now)||!Array.isArray(identities)||identities.length!==5||new Set(identities).size!==5||identities.some(a=>!Object.hasOwn(MODEL_PROFILES,a)))return {state:'unverified',pending:[]};
 if(snapshot.markets.some(m=>{
  const stamped=Date.parse(m.sourceSeenAt),start=Date.parse(m.startsAt);
  return !Number.isFinite(stamped)||!Number.isFinite(start)||stamped>now||now-stamped>5*60000||start<=now+180000;
 }))return {state:'stale',pending:[]};
 if(locked.ballots.length!==5||new Set(locked.ballots.map(b=>b.anchor)).size!==5||locked.ballots.some(b=>!identities.includes(b.anchor)))return {state:'unverified',pending:[]};
 const pending=identities.filter(a=>!locked.ballots.some(b=>b.anchor===a&&b.status==='verified'&&b.modelId===MODEL_PROFILES[a].model&&b.result?.paperOnly===true&&Array.isArray(b.result.picks)));
 return {state:pending.length?'approval_required':'complete',pending};
}
