import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {ANCHORS,validOptions,analyze,snapshot} from '../lib/desk-scenario.mjs';
export function publicResult(result,scenarioId){
 const {originalText,rawResponse,raw,...safe}=result;
 return {schemaVersion:1,scenarioId,...safe};
}
export async function run(env=process.env){
 const opts={stake:Number(env.SCENARIO_STAKE||100),hours:Number(env.SCENARIO_HOURS||72),kind:env.SCENARIO_KIND||'All markets',league:env.SCENARIO_LEAGUE||'all'};
 if(!validOptions(opts))throw Error('Invalid scenario options.');
 const anchor=ANCHORS.find(a=>a.id===env.SCENARIO_ANCHOR);if(!anchor)throw Error('Unknown Anchor.');
 const scenarioId=env.SCENARIO_ID||crypto.randomUUID();
 if(!/^[a-zA-Z0-9-]{1,80}$/.test(scenarioId))throw Error('Invalid scenario ID.');
 const directory=env.SCENARIO_OUTPUT||'work/scenario-results';await fs.mkdir(directory,{recursive:true,mode:0o700});
 let result;
 try{
  if(env.DESK_SCENARIO_INFERENCE_ENABLED!=='1')result={id:anchor.id,status:'quotes_only',message:'Quote-only verification; no provider inference requested.',packet:await snapshot(opts,fetch,{pilot:env.DESK_SCENARIO_PILOT_MODE==='1'}),completedAt:new Date().toISOString()};
  else {
   const cert=fileURLToPath(new URL('./desk-scenario-receipt.crt',import.meta.url));
   execFileSync('openssl',['x509','-in',cert,'-noout','-checkend','0'],{stdio:'ignore'});
   result=await analyze(anchor.id,opts,env);
   if(result.rawResponse){const encrypted=execFileSync('openssl',['cms','-encrypt','-binary','-outform','DER','-aes-256-cbc',cert],{input:JSON.stringify(result),stdio:['pipe','pipe','ignore'],maxBuffer:10*1024*1024});await fs.writeFile(`${directory}/${anchor.id}.receipt.enc`,encrypted,{mode:0o600});}
  }
 }catch(e){
  // Never print provider bodies, request headers, credentials or arbitrary errors.
  const m=e instanceof Error?e.message:'';
  const safe=/^(Data source returned HTTP \d{3}|(?:OpenAI|xAI|Meta|Anthropic|Google) returned HTTP \d{3}\. No retry was sent\.|The served model did not match the configured model\.|Provider response was incomplete\. No ballot accepted\.|The provider returned an invalid ballot\.|Ballot .+|Proposed position has no positive net expected return\.|Not enough fresh depth for the proposed stake\.)$/.test(m);
  result={id:anchor.id,status:'error',message:safe?m:'Provider, market data or validation unavailable. No accepted allocation.',completedAt:new Date().toISOString()};
 }
 const file=`${directory}/${anchor.id}.json`;await fs.writeFile(file,JSON.stringify(publicResult(result,scenarioId),null,2)+'\n',{mode:0o600});
 console.log(`${anchor.name}: ${result.status}. Result saved; no real wager submitted.`);
 return result;
}
if(process.argv[1]===fileURLToPath(import.meta.url))run().catch(()=>{console.error('Scenario setup failed. No provider response or credentials logged.');process.exitCode=1});
