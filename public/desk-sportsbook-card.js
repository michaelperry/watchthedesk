// Separately labeled sportsbook snapshots. No exchange links or visitor-funded requests.
(()=>{
 const insertAfter=window.deskMarketPilot?.card;
 if(!insertAfter)return;
 let quotes=new Map(),last=0,busy=false;
 const label=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles'});
 const fmt=x=>x.line===null?'':(' '+(x.line>0?'+':'')+x.line);
 function paint(n){
  const rows=quotes.get(n.dataset.sportsbookFixture)||[];
  n.replaceChildren();n.hidden=!rows.length;
  for(const q of rows){
   if(Date.parse(q.startsAt)!==Date.parse(n.dataset.sportsbookStart))continue;
   const p=document.createElement('p');p.className='market-pilot-status';
   const status=Date.now()>=Date.parse(q.startsAt)?'Pregame snapshot':'Snapshot';
   p.textContent=q.bookmaker+' '+(q.kind==='h2h'?'moneyline':'spread')+' · '+q.outcomes.map(x=>x.outcome+fmt(x)+' '+'+$'+x.profitOnTen.toFixed(2)+' if $10 wins').join(' / ')+' · '+status+' '+label.format(new Date(q.sourceSeenAt))+' PT · The Odds API';
   n.append(p);
  }
  n.hidden=!n.childElementCount;
 }
 async function refresh(){
  if(busy||Date.now()-last<60000||document.visibilityState==='hidden')return;
  last=Date.now();busy=true;
  try{
   const r=await fetch('/api/desk-sportsbook',{cache:'no-store'});
   if(!r.ok)return;
   const b=await r.json(),next=new Map();
   for(const q of b.quotes??[]){if(!next.has(q.fixtureId))next.set(q.fixtureId,[]);next.get(q.fixtureId).push(q);}
   quotes=next;
   for(const n of document.querySelectorAll('[data-sportsbook-fixture]'))paint(n);
  }catch{}finally{busy=false;}
 }
 window.deskMarketPilot.card=function(game,...args){
  const wrap=document.createElement('div');
  const market=insertAfter(game,...args),sportsbook=document.createElement('div');
  sportsbook.hidden=true;
  sportsbook.dataset.sportsbookFixture=game[6];
  sportsbook.dataset.sportsbookStart=game[7];
  wrap.append(market,sportsbook);paint(sportsbook);
  return wrap;
 };
 void refresh();setInterval(()=>void refresh(),60000);
 document.addEventListener('visibilitychange',()=>void refresh());
})();
