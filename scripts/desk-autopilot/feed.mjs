import {LIVE_INTERVAL} from './astra/inplay.mjs';
import {getQuotes} from './astra/quotes.mjs';
import {postFeed,runDiscovery} from './discovery.mjs';
import {setTimeout as wait} from 'node:timers/promises';

export async function sample({secret,signal,get=fetch,read=getQuotes}){
 const post=data=>postFeed(data,{secret,signal,get});
 const {sets}=await post({action:'contracts'});
 if(!Array.isArray(sets)||sets.length>4)throw Error('invalid_contracts');
 let accepted=0,requested=0,live=false;
 const scoreCache=new Map();
 for(const {day,positions} of sets){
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
   if(!samples.some(Boolean)&&!playing)continue;
   const x=await post({action:'samples',day,samples});
   if(!Number.isSafeInteger(x.accepted)||x.accepted<0||x.accepted>samples.filter(Boolean).length)throw Error('invalid_feed');
   accepted+=x.accepted;
 }
 return {requested,accepted,...(live?{live:true}:{})};
}
async function runSamples({signal,secret,get,log,clock,sleep}){
 let round=0,previous='';
 while(!signal.aborted){
   const t=clock();let status;
   try{status=await sample({secret,signal,get});}catch(e){status={error:/^feed_http_\d{3}$/.test(e?.message)?e.message:'price_read_failed'};}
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
