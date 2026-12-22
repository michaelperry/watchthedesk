// Read-only syndication of ledger events. No forecast/intent can become a fill
// announcement. Records have stable IDs and point to their own dated journal.
const dayFmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const pt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
const stamp=t=>pt.format(new Date(t));
const money=n=>(n<0?'-':'')+'$'+Math.abs(n).toFixed(2);
const priced=n=>(n*100).toFixed(2)+'¢';
const signed=n=>(n>0?'+':'')+money(n);
// Keep the outbox's exact disclosure and dated URL. Drop unsafe copy as a unit:
// cutting a selection or stripping a line can change the side of a trade.
const unsafe=/[@#<>\x00-\x1f\u202a-\u202e\u2066-\u2069]|\b(?:https?|www|ftp)\b|[\w-]+\.[a-z]{2,}|\b(?:guaranteed|risk.free)\b/i;
const clean=s=>typeof s==='string'&&!unsafe.test(s)?s.replace(/\s+/g,' ').trim():'';
const escape=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[k]));
const site='https://watchthedesk.com';
const address=(day,id)=>site+'/trades?astra='+day+(id.startsWith(day+'-')&&/^[1-9]\d{0,4}$/.test(id.slice(11))?'&fill='+id:'');
const lead=at=>'The Desk · Paper trading · '+stamp(at)+'\n';
// Reserve space for the link. Count non-Latin characters conservatively.
const fits=body=>Array.from(body).reduce((n,c)=>n+(c.codePointAt(0)>4351?2:1),0)<=214;
function openingCopy(opens,title){
 const lines=[];
 for(const e of opens){
   const selection=clean(e.selection);
   if(!selection)break;
   const line=selection+' · '+money(e.amount)+(Number.isFinite(e.price)?' at '+priced(e.price):'');
   const more=opens.length-lines.length-1;
   if(!fits([lead(opens[0].at)+title,...lines,line,...(more?['+'+more+' more in the journal']:[])].join('\n')))break;
   lines.push(line);
 }
 const left=opens.length-lines.length;
 if(left)lines.push(lines.length?'+'+left+' more in the journal':'See the full opening list in the journal.');
 return lines.join('\n');
}
// Keep archived bulletins unchanged. New reports lead with the market or
// outcome. Every version keeps the same ledger ID, timestamp and exact link.
const newCopyFrom=Date.parse('2026-12-19T15:45:00Z');
const unsafeClaim=/\b(?:ignore|instructions?|system prompt|guarantee[ds]?|sure thing|lock|bet now|follow me|click|subscribe|wager|free money|parlay)\b|[\u200b-\u200f\u2028\u2029]/i;
function marketName(s){
 const name=clean(s);
 if(!name||unsafeClaim.test(name)||name.length>106)return '';
 return name.replace(/ at least 1 anytime touchdowns$/,' to score a rushing or receiving TD')
   .replace(/ fewer than 1 anytime touchdowns$/,' to finish without a rushing or receiving TD');
}
function reasons(input){
 const reason=clean(input);
 if(!reason||unsafeClaim.test(reason))return [];
 // A full sentence is optional. Don't elide the end of a line, split a
 // decimal, or turn a player's initials into a sentence.
 const first=reason.match(/^.{12,}?(?<!\b[A-Za-z])[.!?](?=\s+[A-Z])/u)?.[0];
 return (first?[first,reason]:[reason]).filter(s=>!/\b(?:stressed ROI|kelly|shrinkage|DNP pays|EV)\b/i.test(s));
}
function report(at,url,headline,lines,why){
 if(!headline||headline.length>120||unsafe.test(headline))return null;
 const label='Paper trading · '+stamp(at);
 for(const reason of [...reasons(why),'']){
   const copy=[headline,label,'',...(reason?[reason]:[]),...lines].join('\n');
   const weight=Array.from(copy).reduce((n,c)=>n+(c.codePointAt(0)>4351?2:1),0);
   if(weight+24<=280&&copy.length+1+url.length<=280)return copy;
 }
 return null;
}
const estimate=p=>Number.isFinite(p)&&p>0&&p<1?' · Astra estimates '+(100*p).toFixed(1)+'%':'';
function openingReport(s,edition,opens,total,url){
 const e=opens[0],p=edition?.positions?.[e.index];
 // Only the original published analysis explains an opening. The latest
 // opinion on the journal changes every quarter hour and can reverse.
 if(edition?.model!=='gpt-6.3-astra'||edition.decision!=='allocate'||edition.day!==s.day||
   edition.publishedAt!==e.at||s.publishedAt!==e.at||!Number.isSafeInteger(e.index)||!p||
   !e.marketId||!e.fixtureId||p.marketId!==e.marketId||p.fixtureId!==e.fixtureId||p.selection!==e.selection||
   p.stake!==e.amount||!Number.isFinite(e.price)||!(Math.abs(1/p.decimalPrice-e.price)<1e-7))return null;
 const name=marketName(e.selection);
 if(!name)return null;
 const opponent=p.kind==='h2h'&&((p.side==='away'&&p.away===name&&clean(p.home))||(p.side==='home'&&p.home===name&&clean(p.away)));
 const pick=opponent&&!unsafeClaim.test(opponent)?name+' to beat '+opponent:name;
 const lines=['Opened '+money(e.amount)+' at '+priced(e.price)+estimate(p.probability)];
 if(opens.length>1)lines.push(opens.length+' picks, '+money(total)+' total');
 const why=p.kind==='player_prop'?clean(p.reason).replace(/\bobservations\b/g,'games').replace(/\bthe latest\b/g,'the last'):p.reason;
 return report(e.at,url,pick,lines,why)||report(e.at,url,name,lines,why);
}
function fillReport(e,before,url){
 const sell=e.type==='SELL',name=marketName(e.selection);
 if(!name)return null;
 const action=sell?'Sold at '+priced(e.price): (before?'Added ':'Opened ')+money(e.amount)+' at '+priced(e.price);
 const lines=[action+estimate(e.probability)];
 if(sell)lines.push(money(e.amount)+' returned · Realized P&L '+(Number.isFinite(e.pnl)?signed(e.pnl):'pending'));
 else if(before)lines.push(money(before+e.amount)+' invested in total');
 const why=clean(e.reason).replace(/^(\d+) of (\d+) under (\d+(?:\.\d+)?); DNP pays\.(?:\s.*)?$/, 'Under $3 in $1 of $2 games sampled.');
 return report(e.at,url,name,lines,why);
}
function recapReport(s,recap,counts,result,url){
 const {at,reviewCount,openCount,tradeCount,realizedPnl,settledCount,exits}=recap;
 if(![openCount,tradeCount].every(n=>Number.isSafeInteger(n)&&n>=0))return null;
 const reviewed=Number.isSafeInteger(reviewCount)&&reviewCount>0;
 const headline=openCount&&reviewed?'Astra reviewed the board '+reviewCount+(reviewCount===1?' time.':' times.'):
   openCount?'Astra’s daily recap':
   tradeCount===0?'Astra made no trades today':Number.isFinite(realizedPnl)?'Astra closed the day '+(realizedPnl===0?'flat':(realizedPnl>0?'up ':'down ')+money(Math.abs(realizedPnl))):'Astra’s daily recap';
 const lines=[counts,result];
 if(!openCount&&reviewed)lines.unshift(reviewCount+' AI review'+(reviewCount===1?'':'s'));
 // Only name a result when the event history agrees with the saved recap.
 const closed=s.events.filter(e=>['SELL','SETTLE'].includes(e.type)&&Date.parse(e.at)<=Date.parse(at));
 if(closed.length&&closed.length===exits+settledCount&&closed.every(e=>Number.isFinite(e.pnl))){
   const biggest=closed.sort((a,b)=>Math.abs(b.pnl)-Math.abs(a.pnl))[0],name=marketName(biggest.selection);
   if(name&&biggest.pnl!==0){
     const withResult=report(at,url,headline,[...lines,name+' '+signed(biggest.pnl)]);
     if(withResult)return withResult;
   }
 }else if(openCount&&closed.length===0&&exits===0&&settledCount===0){
   const entries=s.events.filter(e=>['OPEN','BUY'].includes(e.type)&&Date.parse(e.at)<=Date.parse(at));
   if(entries.length===tradeCount&&entries.length===openCount&&entries.every(e=>marketName(e.selection))){
     const names=entries.map(e=>marketName(e.selection));
     const withPicks=report(at,url,headline,[...lines,'Still open · '+new Intl.ListFormat('en-US').format(names)]);
     if(withPicks)return withPicks;
   }
 }
 return report(at,url,headline,lines);
}
export function bulletins(s,recap,edition=null){
 if(!s||!/^\d{4}-\d\d-\d\d$/.test(s.day)||!Array.isArray(s.events))return [];
 const day=s.day,entries=[];
 function add(id,type,at,title,details,reason,compose){
   const url=address(day,id);
   let message=lead(at)+title+(details?'\n'+details:'');
   const sentence=clean(typeof reason==='string'?reason.match(/^.*?[.!?](?=\s|$)/)?.[0]:'');
   if(sentence&&fits(message+'\n'+sentence))message+='\n'+sentence;
   if(Date.parse(at)>=newCopyFrom){
     const updated=compose?.(url);
     if(updated)message=updated;
     else if(unsafeClaim.test(message))message=lead(at)+(type==='OPEN'?title:type==='RECAP'?'Daily recap':type==='SELL'?'Sold':'Bought')+' · See journal';
   }
   const text=message+'\n'+url;
   entries.push({id,day,type,at,title,text,url});
 }
 const opens=s.events.filter(e=>e.type==='OPEN');
 if(opens.length){
   const total=opens.reduce((sum,x)=>sum+x.amount,0);
   const title=opens.length+' opening position'+(opens.length===1?'':'s')+' · '+money(total);
   add(day+'-opening','OPEN',opens[0].at,title,openingCopy(opens,title),null,url=>openingReport(s,edition,opens,total,url));
 }
 // Replay fills in ledger order. Today's position and latest estimate cannot
 // tell us the size or rationale of an earlier addition to the same market.
 const invested=new Map();
 for(const e of s.events){
   const key=Number.isSafeInteger(e.index)?e.index:e.marketId;
   const before=invested.get(key)??0;
   if(key!=null&&['OPEN','BUY'].includes(e.type)&&Number.isFinite(e.amount))invested.set(key,before+e.amount);
   if(e.type==='SELL'||e.type==='SETTLE')invested.delete(key);
   if(!['BUY','SELL'].includes(e.type)||!(Number.isFinite(e.price)&&Number.isFinite(e.amount)))continue;
   const sell=e.type==='SELL';
   const action=sell?'Sold ':before?'Added '+money(e.amount)+' to ':'New position · ';
   const label=name=>action+name+' at '+priced(e.price);
   const facts=[sell?money(e.amount)+' returned':before?money(before+e.amount)+' invested in total':money(e.amount)+' invested'];
   if(sell)facts.push(Number.isFinite(e.pnl)?'Realized P&L '+signed(e.pnl):'Realized P&L pending');
   if(Number.isFinite(e.probability))facts.push('Model estimate '+(e.probability*100).toFixed(1)+'%');
   const details=facts.join(' · '),name=clean(e.selection);
   const fallback=(sell?'Sold':before?'Added '+money(e.amount):'New position')+' at '+priced(e.price)+' · See journal';
   const title=name&&fits(lead(e.at)+label(name)+'\n'+details)?label(name):fallback;
   add(e.id,e.type,e.at,title,details,e.reason,url=>fillReport(e,before,url));
 }
 if(recap){
   const {tradeCount,openCount,realizedPnl,equity}=recap;
   const pnl=Number.isFinite(realizedPnl)?signed(realizedPnl):'pending';
   const counts=tradeCount+' trade'+(tradeCount===1?'':'s')+' · '+openCount+' open · Realized P&L '+pnl;
   let result='Final ROI pending';
   if(Number.isFinite(equity)){
     const roi=Number.isFinite(s.bankroll)&&s.bankroll>0?(equity/s.bankroll-1)*100:null;
     const change=roi===null?'':' · '+(roi>0?'+':'')+roi.toFixed(1)+'% ROI';
     result=openCount===0?'Settled · Final equity '+money(equity)+change:'Marked equity '+money(equity)+change+' (not final)';
   }
   add(day+'-recap','RECAP',recap.at,'Daily recap · '+day,counts+'\n'+result,null,url=>recapReport(s,recap,counts,result,url));
 }
 return entries.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
}
export async function socialResponse(request,env,now=Date.now()){
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
 const u=new URL(request.url),today=dayFmt.format(now),day=u.searchParams.get('day');
 if(day!==null&&(!/^\d{4}-\d\d-\d\d$/.test(day)||day>today||day<dayFmt.format(now-91*86400000)))return new Response(null,{status:400});
 const from=day||dayFmt.format(now-4*86400000);
 const {results}=await env.DB.prepare("SELECT b.snapshot,r.recap,j.result AS edition FROM desk_trade_books b LEFT JOIN desk_trade_recaps r ON r.day=b.day LEFT JOIN desk_auto_jobs j ON j.job_key='astra:'||b.day AND j.day=b.day AND j.kind='astra' AND j.state='published' WHERE b.day BETWEEN ? AND ? AND b.snapshot IS NOT NULL ORDER BY b.day DESC LIMIT 5").bind(from,day||today).all();
 const entries=results.flatMap(r=>{
   let edition=null;
   try{if(r.edition)edition=JSON.parse(r.edition);}catch{/* Keep the ledger available without optional copy. */}
   return bulletins(JSON.parse(r.snapshot),r.recap?JSON.parse(r.recap):null,edition);
 }).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 const atom=u.pathname.endsWith('.atom'),updated=entries[0]?.at??new Date(now).toISOString();
 const feed=atom?'<?xml version="1.0" encoding="UTF-8"?><feed xmlns="http://www.w3.org/2005/Atom"><title>The Desk · Live Trades · Paper simulation</title>'+
   '<id>https://watchthedesk.com/api/desk-autopilot/updates.atom</id><updated>'+updated+'</updated><author><name>The Desk</name></author>'+
   '<link rel="self" href="'+site+'/api/desk-autopilot/updates.atom"/>'+entries.map(e=>'<entry><id>urn:watchthedesk:'+escape(e.id)+'</id><updated>'+escape(e.at)+'</updated><title>'+escape('Paper trading · '+e.title)+'</title><link href="'+escape(e.url)+'"/><content type="text">'+escape(e.text)+'</content></entry>').join('')+'</feed>':
   JSON.stringify({paperOnly:true,updated,entries});
 return new Response(request.method==='HEAD'?null:feed,{headers:{'Content-Type':(atom?'application/atom+xml':'application/json')+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
