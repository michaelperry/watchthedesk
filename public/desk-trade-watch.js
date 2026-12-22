// A read-only companion to the channel. Playback never waits on the ledger.
(()=>{
 if(!document.getElementById('astra-watch'))return;
 const byId=id=>document.getElementById('aw-'+id);
 const mode=byId('mode'),older=byId('older'),newer=byId('newer'),body=byId('body');
 const compare=byId('compare'),picks=byId('picks');
 const money=n=>'$'+Math.abs(n).toFixed(2);
 const signed=n=>(n<0?'−':n>0?'+':'')+money(n);
 const price=n=>Number((n*100).toFixed(2))+'¢';
 const pct=n=>Number((n*100).toFixed(1))+'%';
 const time=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit',second:'2-digit'});
 const stamp=at=>time.format(new Date(at));
 const names={buy:'Bought',open:'Opened',sell:'Sold',settle:'Settled',hold:'Held',skip:'Passed'};
 const node=(tag,cls,text)=>{
   const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
 };
 const line=(text,cls='aw-detail')=>node('p',cls,text);
 function score(l,league){
   const unit=league==='ncaam'?'H':league==='nhl'?'P':'Q';
   const periods=unit==='H'?2:unit==='P'?3:4;
   const part=l.period>periods?'OT'+(l.period-periods):unit+l.period;
   return l.away+'–'+l.home+' · '+part+' '+(l.phase==='Play'?l.clock:l.phase)+
     (Number.isFinite(l.actual)?' · '+l.actual+' '+String(l.metric).replaceAll('_',' '):'');
 }
 let data,air,day,pinned,offline=false,busy=false,timer,expiration;
 const matches=r=>!!air&&data.day===day&&(!air.startsAt||Date.parse(air.startsAt)===Date.parse(r.startsAt))&&(air.id===r.fixtureId||
   !!air.eventId&&String(air.eventId)===r.eventId&&Date.parse(air.startsAt)===Date.parse(r.startsAt));
 function decisions(){
   const rows=data?.rows||[];
   return mode.value==='live'?rows.filter(r=>r.live):rows;
 }
 function cursor(){
   const rows=decisions();
   if(pinned)return Math.max(0,rows.findIndex(x=>x.key===pinned));
   if(mode.value==='air'){
     const exact=air?.market?.id&&rows.findIndex(r=>matches(r)&&r.marketId===air.market.id);
     if(Number.isInteger(exact)&&exact>=0)return exact;
     return Math.max(0,rows.findIndex(matches));
   }
   return 0;
 }
 function render(){
   clearTimeout(expiration);
   const now=Date.now(),rows=decisions();
   if(pinned&&!rows.some(x=>x.key===pinned))pinned=null;
   const i=cursor(),r=rows[i];
   older.disabled=i>=rows.length-1;
   newer.disabled=i===0;
   byId('resume').hidden=!pinned;
   body.replaceChildren();
   const account=byId('account');
   account.replaceChildren();
   const related=r&&matches(r)&&!!air.picks?.length;
   compare.hidden=!related;
   if(!related)compare.setAttribute('aria-expanded','false');
   picks.hidden=!related||compare.getAttribute('aria-expanded')!=='true';
   picks.replaceChildren();
   if(!data||data.state!=='published'){
     body.append(line(offline?'Ledger unavailable. Retrying…':'Waiting for today’s $100 paper account.'));
     return;
   }
   const valid=!offline&&Number.isFinite(data.equity)&&(!data.open||data.validUntil>now);
   const pnl=valid?data.equity-data.bankroll:data.realized;
   account.append(node('span','',money(data.cash)+' cash'),node('span',pnl<0?'aw-loss':'',signed(pnl)+(valid?' day P&L':' realized')));
   const current=!offline&&r?.current?.until>now?r.current:null;
   account.title='Paper account updated '+stamp(data.asOf);
   const until=Math.min(current?.until??Infinity,valid&&data.open?data.validUntil:Infinity);
   if(Number.isFinite(until))expiration=setTimeout(render,Math.max(1,until-now+1));
   if(!r){
     body.append(line(mode.value==='live'?'No recent in-game decisions. This view updates automatically.':'No recorded decisions yet.'));
     return;
   }
   const other=air&&!matches(r);
   const where=matches(r)?'On air':other?'Elsewhere':'Astra';
   const title=r.away&&r.home?r.away+' at '+r.home:r.league?.toUpperCase();
   body.append(line([offline?'Last saved':pinned?'Pinned':where,title].filter(Boolean).join(' · '),'aw-game'));
   const order=['buy','sell'].includes(r.action);
   const label=order&&!r.fill?'No fill':names[r.action];
   const instrument=node('h3','',r.selection);
   instrument.prepend(node('span',r.fill?'aw-fill':'aw-call',label+' '));
   body.append(instrument);
   if(r.fill){
     const f=r.fill;
     body.append(line((r.action==='settle'||r.action==='sell'?'Returned ':'Spent ')+money(f.amount)+' at '+price(f.price)+
       (Number.isFinite(f.pnl)?' · '+signed(f.pnl)+' realized':''),'aw-result'));
   }
   const when=r.reviewedAt??r.at;
   if(r.reviewedAt&&r.fill)body.append(line('Filled '+stamp(r.at)+(r.fill.live?' · '+score(r.fill.live,r.league):'')));
   body.append(line((r.reviewedAt?'Reviewed · ':'')+(r.live?score(r.live,r.league):Date.parse(r.startsAt)>Date.parse(when)?'Pregame':'Recorded')+' · '+stamp(when)));
   const exit=['sell','hold'].includes(r.action),cost=exit?r.bid:r.ask;
   const facts=[];
   if(Number.isFinite(r.probability))facts.push('Astra '+pct(r.probability));
   if(Number.isFinite(cost))facts.push((exit?'Sell ':'Buy ')+price(cost));
   if(!exit&&Number.isFinite(r.threshold))facts.push('Needs '+pct(r.threshold));
   if(facts.length)body.append(line(facts.join(' · '),'aw-prices'));
   body.append(line(r.reason,'aw-reason'));
   if(r.constraint)body.append(line('Buy withheld · '+r.constraint,'aw-caution'));
   if(r.missed)body.append(line(r.missed+' No cash moved.','aw-caution'));
   if(current){
     const quote=exit?current.bid:current.ask;
     body.append(line(['In play',score(current.live,r.league),Number.isFinite(quote)?(exit?'Bid ':'Ask ')+price(quote):null,
       stamp(current.at)].filter(Boolean).join(' · '),'aw-now'));
   }else if(r.live&&!['sold','settled'].includes(r.status))body.append(line('Last decision only · No fresh quote'));
   if(!picks.hidden){
     picks.append(line('Panel winner picks · Pregame forecasts only'));
     for(const p of air.picks)picks.append(line(p.who+' · '+p.team,'aw-pick'));
   }
 }
 older.onclick=()=>{pinned=decisions()[cursor()+1]?.key;render();};
 newer.onclick=()=>{pinned=decisions()[cursor()-1]?.key;render();};
 mode.onchange=byId('resume').onclick=()=>{pinned=null;render();};
 compare.onclick=()=>{compare.setAttribute('aria-expanded',String(picks.hidden));render();};
 window.deskTradeWatch={onAir(g,d){
   if(air?.id!==g?.id)compare.setAttribute('aria-expanded','false');
   air=g;day=d;render();
 }};
 async function poll(){
   clearTimeout(timer);
   if(busy||document.hidden)return;
   busy=true;
   const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),8000);
   try{
     const res=await fetch('/api/desk-autopilot/trading-now',{credentials:'omit',cache:'no-store',redirect:'error',signal:ctl.signal});
     if(!res.ok)throw Error();
     const next=await res.json();
     if(!Array.isArray(next.rows)||!['published','pending'].includes(next.state))throw Error();
     data=next;offline=false;
   }catch{offline=true;}
   finally{clearTimeout(timeout);busy=false;}
   render();
   if(!document.hidden)timer=setTimeout(poll,data?.watching||mode.value==='live'?10000:30000);
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();void poll();});
 void poll();
})();
