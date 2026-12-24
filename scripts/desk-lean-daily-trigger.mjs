import {pathToFileURL} from 'node:url';
const base='https://watchthedesk.com';
export async function triggerLeanDaily({captured,mode='one-off',secret,get=fetch}){
 if(!captured||!['scheduled','one-off'].includes(mode)||typeof secret!=='string'||secret.length<32)throw Error('invalid_lean_invocation');
 const body=JSON.stringify({captured,mode});
 if(Buffer.byteLength(body)>384000)throw Error('lean_capture_too_large');
 const response=await get(base+'/api/desk-scenario/runner/lean-daily',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+secret},body,signal:AbortSignal.timeout(82000)});
 if(!response.ok)throw Error('lean_trigger_http_'+response.status);
 const result=await response.json();
 if(!['published','already_published'].includes(result.state))return {state:'unavailable',code:/^[a-z_]{3,64}$/.test(result.code||'')?result.code:'unknown'};
 if(typeof result.editionId!=='string'||!/^lean-[a-z0-9-]{36}$/.test(result.editionId))throw Error('lean_invalid_receipt');
 const verify=await get(base+'/api/desk-daily/v1/latest',{redirect:'error',signal:AbortSignal.timeout(8000),headers:{'Cache-Control':'no-cache'}});
 if(!verify.ok)throw Error('lean_public_readback_failed');
 const live=await verify.json();
 const ids=live.edition?.anchors?.map(a=>a.id).sort().join(',');
 if(live.state!=='published'||live.edition?.id!==result.editionId||live.edition?.date!==live.today||ids!=='claude,dot,grok,muse,neon')throw Error('lean_public_readback_mismatch');
 return {state:result.state,editionId:result.editionId,anchors:5,reservedCents:result.reservedCents};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const pieces=[];let length=0;
 try{
  const mode=process.argv[2];
  if(!['one-off','scheduled'].includes(mode)||process.argv.length!==3)throw Error('invalid_lean_invocation');
  for await (const chunk of process.stdin){length+=chunk.length;if(length>383900)throw Error('lean_capture_too_large');pieces.push(chunk);}
  const r=await triggerLeanDaily({captured:JSON.parse(Buffer.concat(pieces).toString('utf8')),mode,secret:process.env.DESK_SCENARIO_RUNNER_SECRET});
  console.log(JSON.stringify(r));
  if(r.state==='unavailable')process.exitCode=1;
 }catch(e){console.error(/^lean_[a-z_]+(?:_\d{3})?$|^invalid_lean_invocation$/.test(e.message)?e.message:'lean_trigger_failed');process.exitCode=1;}
}
