import {getQuotes} from './astra/quotes.mjs';
import {setTimeout as wait} from 'node:timers/promises';

const endpoint='https://watchthedesk.com/api/desk-autopilot/price-feed';
export async function sample({secret,signal,get=fetch,read=getQuotes}){
 if(typeof secret!=='string'||secret.length<32)throw Error('feed_auth_unavailable');
 const post=async data=>{
   const response=await get(endpoint,{method:'POST',redirect:'error',cache:'no-store',credentials:'omit',
     headers:{authorization:'Bearer '+secret,'content-type':'application/json'},body:JSON.stringify(data),
     signal:AbortSignal.any([signal,AbortSignal.timeout(10000)])});
   if(!response.ok)throw Error('feed_http_'+response.status);
   const result=await response.json();if(!result.ok)throw Error('invalid_feed');
   return result;
 };
 const {sets}=await post({action:'contracts'});
 if(!Array.isArray(sets)||sets.length>4)throw Error('invalid_contracts');
 let accepted=0,requested=0;
 for(const {day,positions} of sets){
   if(signal.aborted)break;
   if(!Array.isArray(positions)||positions.length>9||!/^\d{4}-\d\d-\d\d$/.test(day))throw Error('invalid_contracts');
   requested+=positions.filter(Boolean).length;
   const quotes=await read(positions,{get,activeBatch:true});
   const samples=quotes.map((quote,i)=>quote&&positions[i]?{marketId:positions[i].marketId,tokenId:positions[i].tokenId,quote}:null);
   if(!samples.some(Boolean))continue;
   const x=await post({action:'samples',day,samples});
   accepted+=x.accepted;
 }
 return {requested,accepted};
}
export async function runFeed({signal}){
 const secret=process.env.DESK_SCENARIO_RUNNER_SECRET;
 let round=0,previous='';
 while(!signal.aborted){
   const t=Date.now();let status;
   try{status=await sample({secret,signal});}catch(e){status={error:/^feed_http_\d{3}$/.test(e?.message)?e.message:'price_read_failed'};}
   const line=JSON.stringify({event:'paper_price_samples',...status});
   if(round++%20===0||previous!==line)console.log(line);
   previous=line;
   await wait(Math.max(1000,30000-(Date.now()-t)),undefined,{signal}).catch(()=>{});
 }
}
