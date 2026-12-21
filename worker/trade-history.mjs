// A historical slate can settle after its Pacific publication day. Read the
// latest committed ledger, without refreshing quotes or starting a review.
import {ACTIVE,OPEN_SLOTS} from '../scripts/desk-autopilot/astra/policy.mjs';
const pacific = new Intl.DateTimeFormat('en-CA', {
  timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'
});
const reply = (data,status=200) => Response.json(data,{status,headers:{
  'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
  ...(status===405 ? {Allow:'GET'} : {})
}});
const same = (a,b) => Math.abs(a-b)<1e-5;

function summarize({day,snapshot,result},now) {
  const s=JSON.parse(snapshot),edition=JSON.parse(result);
  if(s?.version!==1||s.day!==day||edition?.day!==day||edition.model!=='gpt-6.3-astra'||
     s.bankroll!==100||edition.bankroll!==s.bankroll||edition.publishedAt!==s.publishedAt||
     !Array.isArray(edition.positions)||s.initialCount!==edition.positions.length||
     !Array.isArray(s.positions)||!Array.isArray(s.events)||!Number.isFinite(s.realizedPnl)||
     !Number.isFinite(s.cash)||s.cash<0)return;
  const published=Date.parse(s.publishedAt),asOf=Date.parse(s.asOf);
  if(!(published<=asOf&&asOf<=now)||pacific.format(published)!==day||
     new Date(asOf).toISOString()!==s.asOf)return;

  // Only fills affect the count. Reconcile the open principal and realized
  // proceeds independently of quotes, model forecasts and end-of-day recaps.
  let openCount=0,tradeCount=0,openCost=0,pnl=0,openings=0;
  const balances=new Map(),closed=new Set();
  for(const [i,e] of s.events.entries()){
    const p=s.positions[e.index],at=Date.parse(e.at);
    if(e.id!==day+'-'+(i+1)||!Number.isInteger(e.index)||!p||!e.marketId||e.marketId!==p.marketId||
       closed.has(e.index)||!(published<=at&&at<=asOf)||!Number.isFinite(e.amount)||e.amount<0)return;
    const cost=balances.get(e.index)||0;
    if(e.type==='OPEN'||e.type==='BUY'){
      if(!e.amount)return;
      if(e.type==='OPEN'){
        const original=edition.positions[openings];
        if(cost||e.index!==openings||original?.marketId!==e.marketId||original.stake!==e.amount)return;
        openings++;
      }
      balances.set(e.index,cost+e.amount);
    }else if(e.type==='SELL'||e.type==='SETTLE'){
      if(!cost||!Number.isFinite(e.pnl)||!same(e.amount-cost,e.pnl)||
         p.status!==(e.type==='SELL'?'sold':'settled'))return;
      closed.add(e.index);
      pnl+=e.pnl;
    }else return;
    if(e.type!=='SETTLE')tradeCount++;
  }
  for(const [index,p] of s.positions.entries()){
    if(p.index!==index||!Number.isFinite(p.costBasis)||!same(p.costBasis,balances.get(index)||0))return;
    if(closed.has(index))continue;
    if(p.status==='open'&&p.costBasis>0){openCount++;openCost+=p.costBasis;}
    else if(p.status!=='watching'||p.costBasis!==0)return;
  }
  if(openings!==s.initialCount||openCount>(s.strategy===ACTIVE?OPEN_SLOTS:4)||!same(pnl,s.realizedPnl)||
     !same(s.cash+openCost,s.bankroll+s.realizedPnl))return;
  return {day,bankroll:s.bankroll,cash:s.cash,openCost:Math.round(openCost*1e8)/1e8,
    realizedPnl:s.realizedPnl,openCount,tradeCount,asOf:s.asOf};
}

export async function tradeHistory(request,env,now=Date.now()){
  if(request.method!=='GET')return reply({state:'unavailable'},405);
  const today=pacific.format(now);
  // Subtract civil dates, not hours from the request time, across DST changes.
  const first=new Date(Date.parse(today+'T12:00Z')-6*86400000).toISOString().slice(0,10);
  try{
    const {results}=await env.DB.prepare(`SELECT b.day,b.snapshot,j.result
      FROM desk_trade_books b JOIN desk_auto_jobs j ON j.day=b.day AND j.job_key='astra:'||b.day
      WHERE b.day BETWEEN ? AND ? AND j.kind='astra' AND j.state='published'
      AND b.snapshot IS NOT NULL ORDER BY b.day DESC LIMIT 7`).bind(first,today).all();
    const days=[];
    for(const row of results){
      try{const day=summarize(row,now);if(day)days.push(day);}
      catch{ /* A malformed row never suppresses the other dates. */ }
    }
    return reply({days});
  }catch{return reply({state:'unavailable'},503);}
}
