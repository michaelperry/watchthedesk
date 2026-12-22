import {dispatchTradeAlerts} from './trade-alerts.mjs';

// Called after the ledger commit, and by the runner for missed deliveries.
// A burst can start several batches without waiting for another runner tick.
export async function notifyTrades(env,{now=Date.now(),day,send,clock=Date.now,log=console.log}={}){
  if(!env?.DB||!env.DESK_PUSH_PUBLIC_KEY||!env.DESK_PUSH_PRIVATE_KEY)return;
  const started=clock();
  const totals={sent:0,failed:0,expired:0};
  // Only aggregate live fills. Receipt by the provider does not measure
  // browser display time. Never log subscriber data or the contents of a fill.
  const latencies=[];
  const onAccepted=ms=>latencies.push(ms);
  try{
    for(let i=0;i<3;i++){
      const elapsed=Math.max(0,clock()-started);
      if(i&&elapsed>=10000)break;
      const batch=await dispatchTradeAlerts(env,{now:now+elapsed,day,send,clock,onAccepted});
      for(const key of Object.keys(totals))totals[key]+=batch[key];
      if(batch.sent+batch.failed+batch.expired<20)break;
    }
  }finally{
    if(latencies.length)log(JSON.stringify({event:'desk_live_push_provider_accepted',count:latencies.length,
      minMs:Math.min(...latencies),meanMs:Math.round(latencies.reduce((a,b)=>a+b,0)/latencies.length),
      maxMs:Math.max(...latencies)}));
  }
  return totals;
}
