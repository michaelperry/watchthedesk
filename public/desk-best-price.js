"use strict";
// Same winner contract, two venues: which one costs less after standard fees.
// A price comparison, not a prediction. Never shown after start or when stale.
(()=>{
 const base=window.deskMarketPilot?.card;
 if(!base)return;
 const names={kalshi:'Kalshi',polymarket:'Polymarket US'},stake=10,maxAge=10*60_000,every=2*60_000;
 const games=new Map(),busy=new Set(),checked=new Map();
 const pacific=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
 const clock=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles',timeZoneName:'short'});
 const money=cost=>'$'+(stake/cost-stake).toFixed(2);
 function el(tag,text,cls){
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(cls)node.className=cls;
  return node;
 }
 const side=s=>['kalshi','polymarket','even'].includes(s?.best)&&Object.keys(names).every(v=>s[v]?.cost>0&&s[v].cost<1);
 const hosts={kalshi:'kalshi.com',polymarket:'polymarket.us'};
 function safe(venue,url){
  try{const u=new URL(url);return u.protocol==='https:'&&u.hostname===hosts[venue];}catch{return false;}
 }
 function current(id,startsAt,now=Date.now()){
  const g=games.get(id),start=Date.parse(startsAt),seen=Date.parse(g?.checkedAt);
  return g&&now<start&&Date.parse(g.startsAt)===start&&seen<=now+60_000&&now-seen<=maxAge&&side(g.away)&&side(g.home)&&
   Object.keys(names).every(v=>safe(v,g.links?.[v]))?g:null;
 }
 function summary(g,away,home){
  if(g.away.best==='even'&&g.home.best==='even')return 'Prices about even';
  return 'Best price · '+[[away,g.away],[home,g.home]].map(([code,s])=>code+' '+(s.best==='even'?'about even':names[s.best])).join(' · ');
 }
 function paintTile(n){
  const g=current(n.dataset.bestPriceTile,n.dataset.bestPriceStart);
  n.hidden=!g;
  n.textContent=g?summary(g,n.dataset.away,n.dataset.home):'';
 }
 function paintPanel(n){
  const g=current(n.dataset.bestPriceFixture,n.dataset.bestPriceStart),body=n.querySelector('.desk-best-price-body');
  n.hidden=!g;
  n.parentElement?.classList.toggle('has-best-price',!!g);
  if(!g){body.replaceChildren();return;}
  const table=el('table'),head=el('tr');
  head.append(el('th','Pick'),...Object.values(names).map(v=>el('th',v)));
  for(const th of head.children)th.scope='col';
  table.append(head);
  for(const [name,s] of [[n.dataset.away,g.away],[n.dataset.home,g.home]]){
   const row=el('tr'),label=el('th',name);
   label.scope='row';
   label.append(el('small',s.best==='even'?'About even':'Best price: '+names[s.best]));
   row.append(label,...Object.keys(names).map(v=>el('td',money(s[v].cost),s.best===v?'is-best':'')));
   table.append(row);
  }
  const links=el('p',null,'desk-best-price-links');
  for(const v of Object.keys(names)){
   const a=el('a','View on '+names[v]+' ↗','market-pilot-link');
   a.href=g.links[v];a.target='_blank';a.rel='noopener noreferrer';
   links.append(a);
  }
  const stamp=el('time','Checked '+clock.format(new Date(g.checkedAt)));
  stamp.dateTime=g.checkedAt;
  const note=el('p',null,'desk-sportsbook-source');
  note.append(stamp,' · Prices move, and your fee tier may differ.');
  body.replaceChildren(table,links,note,el('p','Compares price only. It does not say who will win.','desk-sportsbook-source'));
 }
 function paint(){
  for(const n of document.querySelectorAll('[data-best-price-tile]'))paintTile(n);
  for(const n of document.querySelectorAll('[data-best-price-fixture]'))paintPanel(n);
 }
 async function refresh(){
  if(document.visibilityState==='hidden')return;
  const now=Date.now(),today=pacific.format(now),last=pacific.format(now+2*86400000),days=new Set();
  for(const n of document.querySelectorAll('[data-best-price-start]')){
   const start=Date.parse(n.dataset.bestPriceStart);
   if(!(start>now))continue;
   const day=pacific.format(start);
   if(day>=today&&day<=last&&!busy.has(day)&&now-(checked.get(day)??0)>=every)days.add(day);
  }
  await Promise.all([...days].map(async day=>{
   busy.add(day);checked.set(day,now);
   try{
    const r=await fetch('/api/desk-best-price?day='+day,{cache:'no-store'});
    if(!r.ok)return;
    for(const [id,g] of Object.entries((await r.json()).games??{}))games.set(id,g);
   }catch{/* The last dated comparison expires on its own. */}
   finally{busy.delete(day);}
  }));
  paint();
 }
 let queued=false;
 function queue(){
  if(queued)return;
  queued=true;setTimeout(()=>{queued=false;void refresh();},0);
 }
 window.deskMarketPilot.card=function(game,validScore,options={}){
  const market=base(game,validScore,options);
  if(options.historyOnly||!(Date.parse(game[7])>Date.now()))return market;
  const wrap=el('div'),panel=el('section',null,'desk-sportsbook-panel desk-best-price');
  panel.dataset.bestPriceFixture=game[6];panel.dataset.bestPriceStart=game[7];
  panel.dataset.away=game[1];panel.dataset.home=game[3];
  const head=el('div',null,'desk-sportsbook-head');
  head.append(el('h4','Best price'),el('p','Profit if right · $'+stake+' example, after standard fees','desk-sportsbook-note'));
  panel.append(head,el('div',null,'desk-best-price-body'));
  wrap.append(panel,market);
  paintPanel(panel);queue();
  return wrap;
 };
 window.deskBestPrice={
  tile(game){
   if(!(Date.parse(game[7])>Date.now()))return null;
   const n=el('p',null,'tile-best-price');
   n.dataset.bestPriceTile=game[6];n.dataset.bestPriceStart=game[7];
   n.dataset.away=game[0];n.dataset.home=game[2];
   paintTile(n);queue();
   return n;
  }
 };
 setInterval(()=>{paint();void refresh();},30_000);
 document.addEventListener('visibilitychange',()=>{paint();void refresh();});
})();
