import {LIVE_INTERVAL} from './astra/inplay.mjs';
import {getQuotes} from './astra/quotes.mjs';
import {postFeed,runDiscovery} from './discovery.mjs';
import {setTimeout as wait} from 'node:timers/promises';

export async function sample({secret,signal,get=fetch,read=getQuotes,follow}){
 const post=data=>postFeed(data,{secret,signal,get});
 const {sets,research,propTracking}=await post({action:'contracts'});
 if(!Array.isArray(sets)||sets.length>4)throw Error('invalid_contracts');
 let accepted=0,requested=0,live=false;
 const scoreCache=new Map();
 for(const {day,positions,supplement} of sets){
   if(signal.aborted)break;
   if(!Array.isArray(positions)||positions.length>100||!positions.some(Boolean)||!/^\d{4}-\d\d-\d\d$/.test(day))throw Error('invalid_contracts');
   const playing=positions.some(p=>p?.inPlay===true);
   if(playing)live=true;
   requested+=positions.filter(Boolean).length;
   // The public book adapter verifies at most 19 contracts per batch.
   // Keep null placeholders so the Site can compare every original index.
   const groups=Array.from({length:Math.ceil(positions.length/19)},(_,i)=>positions.slice(i*19,i*19+19));
   const quotes=(await Promise.all(groups.map(async rows=>{
     if(!rows.some(Boolean))return rows.map(()=>null);
     const batch=await read(rows,{get,activeBatch:true,...(playing?{scoreCache}:{})});
     if(!Array.isArray(batch)||batch.length!==rows.length)throw Error('invalid_quotes');
     return batch;
   }))).flat();
   if(signal.aborted)break;
   const samples=quotes.map((quote,i)=>quote&&positions[i]?{marketId:positions[i].marketId,tokenId:positions[i].tokenId,quote}:null);
   // The Site can have its own verified pregame book even when every
   // international quote is missing. This is only a wake-up. The signed
   // packet has the original slot count and never carries other prices.
   if(!samples.some(Boolean)&&!playing&&supplement!==true)continue;
   const packet={action:'samples',day,samples};
   if(propTracking===1&&playing&&samples.some((s,i)=>s?.quote?.live&&positions[i].kind==='player_prop'&&positions[i].league==='nba')){
     // No extra live reads. If the supplement is unavailable or would push
     // the acknowledged contracts over the wire limit, send ordinary quotes.
     try{
       const {attachTracking}=await import('./astra/prop-context.mjs');
       const copy=samples.map(s=>s&&{...s});
       await attachTracking(copy,positions,scoreCache,Date.now());
       if(Buffer.byteLength(JSON.stringify({...packet,samples:copy}))<=64000)packet.samples=copy;
     }catch{/* Optional evidence cannot suppress the sampler. */}
   }
   const x=await post(packet);
   if(!Number.isSafeInteger(x.accepted)||x.accepted<0||x.accepted>samples.filter(Boolean).length)throw Error('invalid_feed');
   accepted+=x.accepted;
 }
 if(follow&&research?.length&&!signal.aborted)follow(research);
 return {requested,accepted,...(live?{live:true}:{})};
}
// Funded research-only contracts have no slot in the control inventory.
 // They can be marked after rotation, never opened from this auxiliary feed.
export async function researchMarks(sets,{secret,signal,get=fetch,read=getQuotes}){
 if(!Array.isArray(sets)||sets.length>4)throw Error('invalid_research');
 const scoreCache=new Map();
 for(const {day,positions} of sets){
   if(signal.aborted)break;
   if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Array.isArray(positions)||positions.length>120)throw Error('invalid_research');
   for(let i=0;i<positions.length;i+=19){
     const rows=positions.slice(i,i+19);
     const quotes=await read(rows,{get,activeBatch:true,scoreCache});
     if(!Array.isArray(quotes)||quotes.length!==rows.length)throw Error('invalid_research');
     const samples=quotes.flatMap((quote,j)=>quote?[{marketId:rows[j].marketId,tokenId:rows[j].tokenId,quote}]:[]);
     if(samples.length)await postFeed({action:'paper-marks',day,samples},{secret,signal,get});
   }
 }
}
async function runSamples({signal,secret,get,log,clock,sleep}){
 let busy=false;
 const follow=sets=>{
   if(busy)return;
   busy=true;
   researchMarks(sets,{secret,signal,get}).catch(()=>log(JSON.stringify({event:'paper_comparison',deferred:true})))
     .finally(()=>{busy=false;});
 };
 let round=0,previous='';
 while(!signal.aborted){
   const t=clock();let status;
   try{status=await sample({secret,signal,get,follow});}catch(e){status={error:/^feed_http_\d{3}$/.test(e?.message)?e.message:'price_read_failed'};}
   const line=JSON.stringify({event:'paper_price_samples',...status});
   if(round++%20===0||previous!==line)log(line);
   previous=line;
   if(!signal.aborted)await sleep(Math.max(1000,(status.live?LIVE_INTERVAL:30000)-(clock()-t))).catch(()=>{});
 }
}

export async function runFeed({signal,secret=process.env.DESK_SCENARIO_RUNNER_SECRET,get=fetch,
 log=console.log,clock=Date.now,sleep=ms=>wait(ms,undefined,{signal}),scan}){
 const options={signal,secret,get,log,clock,sleep};
 // Never await schedule, research or discovery from the price sampler.
 await Promise.all([runSamples(options),runDiscovery({...options,scan})]);
}
