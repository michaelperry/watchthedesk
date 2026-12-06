// Independent driver. Queue, provider keys and execution claims remain on the Site.
// This process can stop/restart safely; it never requests a paid analysis retry.
import {pathToFileURL} from 'node:url';

export function runnerConfig(env=process.env){
 const base=new URL(env.DESK_SCENARIO_BASE_URL||'https://watchthedesk.com');
 if(base.protocol!=='https:'||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error('Use an HTTPS Site origin for DESK_SCENARIO_BASE_URL.');
 const secret=env.DESK_SCENARIO_RUNNER_SECRET;if(typeof secret!=='string'||secret.length<32)throw Error('A dedicated DESK_SCENARIO_RUNNER_SECRET of at least 32 characters is required.');
 return {url:base.origin+'/api/desk-scenario/runner',secret,pollMs:3000,idleMs:15000};
}
export async function runBackground({env=process.env,get=fetch,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),signal,log=console.log,maxSteps=Infinity}={}){
 const config=runnerConfig(env);let steps=0;
 while(!signal?.aborted&&steps<maxSteps){
  let wait=config.idleMs;
  try{
   const response=await get(config.url,{method:'POST',redirect:'manual',headers:{Authorization:'Bearer '+config.secret,'Content-Type':'application/json'},body:JSON.stringify({action:'tick'}),signal:AbortSignal.timeout(420000)});
   if(!response.ok)throw Error('runner_http_'+response.status);
   const data=await response.json();if(data.ok!==true)throw Error('runner_invalid_response');
   if(data.work)wait=config.pollMs;
   if(data.delivery?.accepted||data.delivery?.failed)log(`Report delivery: ${data.delivery.accepted||0} accepted, ${data.delivery.failed||0} failed.`);
  }catch(error){log('Background step unavailable: '+(error?.message?.startsWith('runner_')?error.message:'network_or_timeout')+'. Existing execution claims are preserved.');wait=30000;}
  steps++;if(!signal?.aborted&&steps<maxSteps)await sleep(wait);
 }
 return {steps};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const controller=new AbortController();process.once('SIGTERM',()=>controller.abort());process.once('SIGINT',()=>controller.abort());
 runBackground({signal:controller.signal}).catch(error=>{console.error(error.message);process.exitCode=1;});
}
