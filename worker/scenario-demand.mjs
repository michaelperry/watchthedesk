// First-party, seven-day demand measurement. Do not use as an identity or payment system.
export const DEMAND_START=Date.parse('2026-12-05T17:00:00Z');
export const DEMAND_END=Date.parse('2026-12-12T17:00:00Z');
export const demandOpen=now=>now>=DEMAND_START&&now<DEMAND_END;
const slateDay=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
async function digest(s){
 return Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))).toString('hex');
}
export async function demandEvent(DB,event,owner,now,runId=null){
 if(!demandOpen(now))return false;
 const day=slateDay.format(now),browser=await digest('desk-demand-dec05:'+owner);
 const key=event==='interest'?browser:event==='complete'?browser+':'+runId:browser+':'+day;
 const id=await digest(event+':'+key);
 try{
  await DB.prepare('INSERT OR IGNORE INTO desk_sim_demand(id,day,event,browser) VALUES(?,?,?,?)').bind(id,day,event,browser).run();
  return true;
 }catch{
  console.warn(JSON.stringify({event:'scenario_demand_write_failed',type:event}));
  return false;
 }
}
