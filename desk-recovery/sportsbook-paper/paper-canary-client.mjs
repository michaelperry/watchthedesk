import {sportsbookPaperProviders} from './sportsbook-paper-provider.mjs';
import {ANCHORS} from './sportsbook-paper-run.mjs';
import {pathToFileURL} from 'node:url';
const ROOT='https://watchthedesk.com/api/desk-paper/v1/';
const unready=code=>({state:'held',code});
export async function paperCanaryClient({env,get=fetch,clock=Date.now}){
 const key=env.DESK_EVIDENCE_SYNC_TOKEN;
 if(typeof key!=='string'||key.length<16)return unready('missing_operator_auth');
 const t=clock(),expected=env.DESK_PAPER_CANARY_DAY;
 const af=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',dateStyle:'short'});
 const day=af.format(t);
 const send=async (action,body,signal,privateRoute=true)=>{
  const r=await get(ROOT+action,{method:body?'POST':'GET',...(body?{body:JSON.stringify(body)}:{}),
   headers:{'content-type':'application/json',...(privateRoute?{authorization:'Bearer '+key}:{})},
   signal:signal?AbortSignal.any([signal,AbortSignal.timeout(8000)]):AbortSignal.timeout(8000),redirect:'error'});
  const data=await r.json();return {ok:r.ok,data};
 };
 let p;
 try {p=await send('preflight');}catch{return unready('preflight_unreachable');}
 if(!p.ok||p.data?.day!==day||p.data?.modelCalls!==0)return unready('preflight_unverified');
 if(env.DESK_PAPER_DISPATCH_MODE!=='live')return {state:'no_send',preflight:p.data};
 if(p.data?.state!=='ready'||expected!==day)return unready('production_not_admitted');
 let rates;
 try{rates=JSON.parse(env.DESK_PAPER_RATE_CEILINGS??'null');}catch{return unready('missing_rate_config');}
 if(!rates||!['OPENAI_API_KEY','ANTHROPIC_API_KEY','XAI_API_KEY','MUSE_API_KEY','GEMINI_API_KEY'].every(k=>typeof env[k]==='string'&&env[k].trim().length>=10))return unready('provider_config_incomplete');
 const receipts=new Map(),ctl=new AbortController();
 const timer=setTimeout(()=>ctl.abort(),50000);
 try{
  const r=await send('reserve',{day},ctl.signal);
  const {runId,packet,maxCents}=r.data;
  if(!r.ok||r.data.state!=='reserved'||runId!=='sportsbook-paper:'+day||
   !Number.isInteger(maxCents)||maxCents<5||maxCents>100||
   packet?.basis!=='sportsbook-moneyline-paper-v1'||packet?.bankroll!==250||
   !Array.isArray(packet?.markets)||packet.markets.length!==1||!(Date.parse(packet.expiresAt)>clock()+45000))return unready('no_fresh_bounded_reservation');
  const transport=sportsbookPaperProviders({env,rates,get,clock,recordReceipt:async r=>{receipts.set(r.anchor,r);return true;}});
  const plans=ANCHORS.map(id=>transport.prepare(id,packet));
  if(plans.reduce((a,p)=>a+p.maxCents,0)>maxCents)return unready('provider_cost_mismatch');
  const ballots=await Promise.all(plans.map(async plan=>{
   try{
    const claim=await send('claim',{runId,packetHash:packet.hash,anchor:plan.anchor,model:plan.model},ctl.signal);
    if(!claim.ok||claim.data.state!=='claimed')return null;
    ctl.signal.throwIfAborted();
    return await transport.dispatch(plan,ctl.signal,packet);
   }catch{return null;}
  }));
  if(ballots.some(x=>!x)||receipts.size!==5||[...receipts.values()].some(x=>x.verdict!=='validated'))return unready('incomplete_model_wave');
  const completed=await send('complete',{runId,packetHash:packet.hash,ballots},ctl.signal);
  if(!completed.ok||completed.data.state!=='published')return unready('publish_rejected');
  const publicRead=await send('latest',null,ctl.signal,false);
  if(!publicRead.ok||publicRead.data.state!=='published'||publicRead.data.edition?.id!==runId||
    publicRead.data.edition?.anchors?.length!==5||JSON.stringify(publicRead.data.edition)!==JSON.stringify(completed.data.edition))return unready('public_readback_failed');
  return {state:'published_verified',id:runId,anchors:5,reservedCents:maxCents};
 }catch{return unready('canary_request_failed');}finally{clearTimeout(timer);ctl.abort();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const out=await paperCanaryClient({env:process.env});console.log('DESK_PAPER '+JSON.stringify(out));
 if(out.state==='held')process.exitCode=1;
}
