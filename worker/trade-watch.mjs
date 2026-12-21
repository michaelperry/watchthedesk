// The channel is a spectator. Only show decisions committed to this book,
// never pending orders, private discovery data or raw market tokens.
import {LIVE_TTL} from '../scripts/desk-autopilot/astra/inplay.mjs';

function expiry(p){
 if(p.retired||p.quoteStatus!=='fresh'||!['watching','open'].includes(p.status))return 0;
 const at=Date.parse(p.quoteAt);
 return p.live?Math.min(at,Date.parse(p.live.observedAt),Date.parse(p.live.checkedAt))+LIVE_TTL:
   Math.min(at+90000,Date.parse(p.startsAt));
}
function game(l){
 if(!l)return;
 const {away,home,period,clock,phase,observedAt,actual,metric}=l;
 return {away,home,period,clock,phase,observedAt,actual,metric};
}
export function channelBook(s,reviews,now){
 const open=s.positions.filter(p=>p.status==='open');
 const validUntil=open.length?Math.min(...open.map(expiry)):null;
 const seen=new Set(),rows=[];
 function add(p,a,r,e){
   if(!p||a&&(a.marketId!==p.marketId||a.selection&&a.selection!==p.selection)||
      e&&(e.marketId!==p.marketId||e.selection!==p.selection))return;
   const key=e?.id??r.id+'-'+p.index;
   if(seen.has(key))return;
   seen.add(key);
   const until=expiry(p);
   const current=until>now&&p.live?{live:game(p.live),bid:p.liveBid,ask:p.liveAsk,at:p.quoteAt,until}:undefined;
   const missed=s.missed?.find(x=>x.reviewId===r?.id&&x.index===p.index);
   rows.push({key,fixtureId:p.fixtureId,marketId:p.marketId,eventId:p.eventId??p.live?.eventId??a?.live?.eventId??e?.live?.eventId,
     away:p.away,home:p.home,league:p.league,startsAt:p.startsAt,selection:p.selection,status:p.status,
     at:e?.at??r.at,action:e?.type.toLowerCase()??a.action,probability:a?.probability??e?.probability,
     reason:a?.reason??e?.reason,live:game(a?.live??e?.live),current,
     reviewedAt:r?.at,ask:a?.askCost,bid:a?.bidNet,threshold:a?.requiredProbability,missed:missed?.reason,constraint:a?.constraint,
     fill:e?{amount:e.amount,price:e.price,pnl:e.pnl,live:game(e.live)}:undefined});
 }
 for(const r of reviews){
   if(!s.reviewIds?.includes(r.id))continue;
   for(const a of r.actions){
     const e=s.events.find(e=>e.reviewId===r.id&&e.index===a.index&&e.type===a.action.toUpperCase());
     add(s.positions[a.index],a,r,e);
   }
 }
 for(const e of s.events.slice(-12))add(s.positions[e.index],null,null,e);
 const rank=x=>Number(!!x.fill)*4+Number(!!x.live)*2+Number(x.action==='hold');
 rows.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||rank(b)-rank(a));
 const watching=s.positions.some(p=>p.live&&expiry(p)>now);
 return {state:'published',day:s.day,asOf:s.asOf,bankroll:s.bankroll,cash:s.cash,realized:s.realizedPnl,
   open:open.length,equity:!open.length||validUntil>now?s.equity:null,validUntil,watching,rows:rows.slice(0,32)};
}

export async function tradingNow(db,day,now){
 const [row,reviews]=await Promise.all([
   db.prepare('SELECT snapshot FROM desk_trade_books WHERE day=?').bind(day).first(),
   db.prepare("SELECT decision FROM desk_trade_reviews WHERE day=? AND state='applied' ORDER BY created DESC LIMIT 6").bind(day).all()
 ]);
 if(!row?.snapshot)return {day,state:'pending',rows:[]};
 const s=JSON.parse(row.snapshot);
 if(s.day!==day)throw Error('wrong_book');
 return channelBook(s,reviews.results.filter(x=>x.decision).map(x=>JSON.parse(x.decision)),now);
}
