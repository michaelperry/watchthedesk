import {readCurrentLeanEdition} from '../lib/lean-daily-edition.mjs';
import {budgetDay} from '../lib/lean-daily-budget.mjs';

const json=(state,today,edition,status=200)=>Response.json({state,today,edition},{status,
 headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});

// Read only. The native legacy delivery and capture routes remain separate.
export function leanDailyReadRoute(request,env,now=Date.now()){
 if(new URL(request.url).pathname!=='/api/desk-daily/v1/latest')return;
 const today=budgetDay(now);
 if(request.method!=='GET')return json('method_not_allowed',today,null,405);
 if(!env.DB)return json('unavailable',today,null);
 return (async()=>{
  try{
   const edition=await readCurrentLeanEdition(env.DB,now);
   return json(edition?'published':'unavailable',today,edition);
  }catch{return json('unavailable',today,null);}
 })();
}

// The existing daily URL prefers today's valid lean edition. Historical dates
// and delivery still use their original path and semantics.
export function readDailyWithLean(request,env,legacy,now=Date.now()){
 const url=new URL(request.url);
 if(url.pathname!=='/api/desk-daily/latest'||request.method!=='GET'||!env.DB)return legacy(request,env,now);
 const today=budgetDay(now);
 if(
  (url.searchParams.get('date')&&url.searchParams.get('date')!==today))return legacy(request,env,now);
 return (async()=>{
  let edition;try{edition=await readCurrentLeanEdition(env.DB,now);}catch{}
  if(!edition&&env.DESK_DAILY_MODE==='lean-v1')return json('unavailable',today,null);
  return edition?Response.json({state:'published',today,selectedDate:today,edition},{
   headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
  }):legacy(request,env,now);
 })();
}
