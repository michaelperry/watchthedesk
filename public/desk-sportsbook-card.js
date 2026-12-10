// Separately labeled sportsbook snapshots. No exchange links or visitor-funded requests.
(()=>{
 const insertAfter=window.deskMarketPilot?.card;
 if(!insertAfter)return;
 let quotes=new Map(),last=0,busy=false;
 const label=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles',timeZoneName:'short'});
 const line=x=>x===null?'':(' '+(x>0?'+':'')+x);
 const missing='Polymarket US · Pregame winner price unavailable';
 const missingHistory='Polymarket US · No verified pregame snapshot';
 function el(tag,text,cls){
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(cls)node.className=cls;
  return node;
 }
 function paint(n){
  const start=Date.parse(n.dataset.sportsbookStart);
  const rows=(quotes.get(n.dataset.sportsbookFixture)||[])
   .filter(q=>Number.isFinite(start)&&Date.parse(q.startsAt)===start&&Number.isFinite(Date.parse(q.sourceSeenAt))&&['h2h','spreads'].includes(q.kind)&&q.outcomes?.length===2&&q.outcomes.every(x=>Number.isFinite(x.profitOnTen)))
   .sort((a,b)=>Number(a.kind==='spreads')-Number(b.kind==='spreads'));
  n.hidden=!rows.length;
  // A verified Polymarket card or history is never hidden, including if the legacy
  // loader later replaces an unavailable placeholder with verified history.
  const market=n.previousElementSibling;
  if(market?.classList.contains('market-pilot-status')){
   const unavailable=[missing,missingHistory].includes(market.textContent);
   market.hidden=unavailable&&rows.length>0;
  }
  if(!rows.length)return;
  const summary=n.querySelector('summary'),body=n.querySelector('.desk-sportsbook-body');
  const scope=rows.length>1?'Moneyline & spread':rows[0].kind==='h2h'?'Moneyline':'Spread';
  summary.lastElementChild.textContent=scope;
  const groups=rows.map(q=>{
   const group=el('div',null,'desk-sportsbook-market');
   group.append(el('h5',q.kind==='h2h'?'Moneyline':'Point spread'));
   const list=el('dl');
   for(const x of q.outcomes){
    list.append(el('dt',x.outcome+line(x.line)),el('dd','+$'+x.profitOnTen.toFixed(2)));
   }
   const stamp=el('time',label.format(new Date(q.sourceSeenAt)));
   stamp.dateTime=q.sourceSeenAt;
   const source=el('p',null,'desk-sportsbook-source');
   source.append(q.bookmaker+' · ',stamp);
   group.append(list,source);
   return group;
  });
  const note=el('p','Profit if a hypothetical $10 pick wins. A loss costs $10.','desk-sportsbook-note');
  const pregame=el('p',(Date.now()>=start?'Archived pregame snapshot':'Pregame snapshot, not live')+' · The Odds API','desk-sportsbook-source');
  body.replaceChildren(note,...groups,pregame);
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
  const wrap=el('div');
  const market=insertAfter(game,...args),sportsbook=el('details',null,'desk-sportsbook-details');
  sportsbook.hidden=true;
  sportsbook.dataset.sportsbookFixture=game[6];
  sportsbook.dataset.sportsbookStart=game[7];
  const summary=el('summary');
  summary.append(el('span','Sportsbook odds'),el('span',null,'desk-sportsbook-scope'));
  sportsbook.append(summary,el('div',null,'desk-sportsbook-body'));
  wrap.append(market,sportsbook);paint(sportsbook);
  return wrap;
 };
 void refresh();setInterval(()=>void refresh(),60000);
 document.addEventListener('visibilitychange',()=>void refresh());
})();
