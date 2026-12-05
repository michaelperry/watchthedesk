/* On-demand operator scenarios. Each Anchor is a real, independently called model. */
(function(){
'use strict';
const anchors=[{id:'dot',name:'Dot',provider:'OpenAI',color:'#d5fa78'},{id:'grok',name:'Grok',provider:'xAI',color:'#a7c9ff'},{id:'muse',name:'Muse',provider:'Meta',color:'#f5be91'},{id:'claude',name:'Claude',provider:'Anthropic',color:'#d4b1f2'},{id:'neon',name:'Neon',provider:'Google',color:'#9ce4d0'}];
const usd=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
const pct=n=>(n>0?'+':'')+(n*100).toFixed(1)+'%';
const time=x=>new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'}).format(new Date(x));
function el(tag,text,cls){const n=document.createElement(tag);if(text!==null&&text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function link(label,url,cls){const a=el('a',label,cls);a.href=url;return a}
function button(label,fn,cls){const b=el('button',label,cls);b.type='button';b.addEventListener('click',fn);return b}
function safeURL(url){try{const u=new URL(url);return u.protocol==='https:'?u.href:null}catch{return null}}
function parseStake(text){
 const found=String(text).trim().match(/^(?:(?:i\s+(?:want|would like)\s+to\s+)?(?:bet|simulate|risk)\s+)?\$?([0-9]+(?:,[0-9]{3})*(?:\.[0-9]{1,2})?)(?:\s*(?:dollars|usd))?\s*[.!]?$/i);
 const n=found?Number(found[1].replaceAll(',','')):NaN;return Number.isFinite(n)&&n>=1&&n<=10000?n:null;
}
function scenarioOptions(search){
 const p=new URLSearchParams(search||'');
 return {stake:parseStake(p.get('stake'))||100,hours:[24,72,168].includes(Number(p.get('hours')))?Number(p.get('hours')):72,kind:['All markets','Teams','Spreads','Player props','Totals'].includes(p.get('kind'))?p.get('kind'):'All markets',league:['all','nba','nfl','nhl','ncaab','soccer'].includes(p.get('league'))?p.get('league'):'all'};
}
function operatorURL(opts){const url=new URL('http://127.0.0.1:8789/');for(const k of ['stake','hours','kind','league'])url.searchParams.set(k,String(opts[k]));return url.href}
function mount(root){
 if(root.dataset.scenarioMounted)return;root.dataset.scenarioMounted='1';root.classList.add('sl');
 let connected=false,current=null,poll=null,history=[],hostedAction=null,hostedPilot=false,pendingRequestId=null;
 const initial=scenarioOptions(window.location.search);
 try{history=JSON.parse(localStorage.getItem('desk-scenarios-v1')||'[]').filter(x=>x&&x.id&&Array.isArray(x.results)).slice(0,15)}catch{}
 const eyebrow=el('p','THE DESK / SCENARIO BETTING','sl-eyebrow'),title=el('h1','What would the Desk do?'),intro=el('p','Name your bankroll. Five Anchors independently analyze available Polymarket team markets and return their paper plans here.','sl-lede');
 title.id=root.id==='simulator'?'game-room-title':'scenario-lab-title';
 const hero=el('section',null,'sl-hero');hero.append(eyebrow,title,intro);
 const indicator=el('span','Checking operator connection…','sl-connection');hero.append(indicator);
 const form=el('form',null,'sl-console'),label=el('label','Your hypothetical bankroll','sl-label');label.htmlFor='sl-command';
 const command=el('input');command.id='sl-command';command.value=`I want to bet $${initial.stake}`;command.autocomplete='off';command.maxLength=80;command.setAttribute('aria-describedby','sl-budget-help');
 const run=el('button','Run all Anchors','sl-run');run.type='submit';run.disabled=true;
 const inputRow=el('div',null,'sl-command');inputRow.append(command,run);
 const help=el('p','One bankroll, five alternative plans. Each run uses the existing model APIs.','sl-help');help.id='sl-budget-help';
 const presets=el('div',null,'sl-presets');[25,50,100,250].forEach(n=>presets.append(button(usd(n),()=>{command.value=`I want to bet $${n}`})));
 const filters=el('div',null,'sl-filters');
 function select(text,id,options,defaultValue){const l=el('label',null,'sl-filter');l.append(el('span',text));const s=el('select');s.id=id;for(const [v,t] of options){const o=el('option',t);o.value=v;s.append(o)}s.value=defaultValue;l.append(s);filters.append(l);return s}
 const league=select('Sport','sl-league',[['all','All sports'],['nba','NBA'],['nfl','NFL'],['nhl','NHL'],['ncaab','College basketball'],['soccer','Soccer']],initial.league);
 const kind=select('Markets','sl-kind',['All markets','Teams','Spreads','Player props','Totals'].map(x=>[x,x]),initial.kind);
 const hours=select('Looking ahead','sl-hours',[[24,'Next 24 hours'],[72,'Next 3 days'],[168,'Next 7 days']],initial.hours);
 form.append(label,inputRow,presets,filters,help);
 const notice=el('p','','sl-notice');notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');
 const tools=el('div',null,'sl-toolbar'),heading=el('div');heading.append(el('p','INDEPENDENT ANALYSIS','sl-eyebrow'),el('h2','Five seats. Five decisions.'));
 const exportButton=button('Export comparison',()=>{if(!current)return;const blob=new Blob([JSON.stringify(current,null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=link('',u);a.download=`desk-scenario-${current.id}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)},'sl-secondary');exportButton.disabled=true;tools.append(heading,exportButton);
 const example=button('View completed NFL test',async()=>{if(current&&!['completed','dispatch_failed'].includes(current.status)){notice.textContent='An analysis is running. Its results will appear here.';return}try{const response=await fetch('/desk-scenario-example.json',{cache:'no-store'});if(!response.ok)throw Error('The saved test is unavailable.');current=await response.json();render();notice.textContent='Historical $100 NFL test · five real Anchor responses. These quotes were captured on December 4 and are not current. Start a new scenario for fresh analysis.'}catch(e){notice.textContent=e.message}},'sl-secondary');tools.append(example);
 const cards=el('section',null,'sl-cards');cards.setAttribute('aria-label','Independent Anchor decisions');
 const marketArea=el('section',null,'sl-markets');
 const historyArea=el('details',null,'sl-history');historyArea.append(el('summary','Saved scenarios on this browser'));const historyList=el('div');historyArea.append(historyList);
 const method=el('details',null,'sl-method');method.append(el('summary','How to read this simulation'));
 const methodText=el('div');methodText.append(el('p','Each Anchor starts with the same hypothetical bankroll and can split it across up to three positions or hold cash. Their plans are alternatives; $100 does not become $500. They receive no other Anchor’s answer.'));
 methodText.append(el('p','Every job discovers current Polymarket international markets and fresh order books when it starts. Pregame only, at least three minutes before the listed start. Quotes older than two minutes, missing fee schedules, wide spreads and insufficient depth are excluded. Up to 80 events and 12 markets are sampled; this is not a claim of the best bet across every market.'));
 methodText.append(el('p','Expected profit = estimated win probability × shares − all-in cost. Fees and depth are included. Probabilities are subjective model estimates, not calibrated forecasts. “If all win” is a payoff scenario, not a prediction. Open positions are never shown as realized returns.'));
 methodText.append(el('p','The models use supplied current ESPN records/statistics and market rules. Unsupported injuries, player projections or other missing evidence must lead to a pass. Selected quotes are checked again after analysis; moved or expired quotes hold the ballot.'));
 methodText.append(link('Polymarket fee documentation','https://docs.polymarket.com/trading/fees.md'));method.append(methodText);
 const foot=el('footer',null,'sl-foot');foot.append(el('span','SCENARIO BETTING · NO REAL WAGERS'),link('The Desk','https://watchthedesk.com'),link('Source project','https://github.com/michaelperry/watchthedesk'));
 root.append(hero,form,notice,tools,cards,marketArea,historyArea,method,foot);
 function metric(label,value,cls){const d=el('div');d.append(el('dt',label),el('dd',value,cls));return d}
 function render(){
  exportButton.disabled=!current;cards.replaceChildren();
  for(const a of anchors){const r=current?.results?.find(r=>r.id===a.id),card=el('article',null,'sl-card');card.style.setProperty('--anchor',a.color);
   const head=el('header'),badge=el('span',a.name[0],'sl-avatar'),name=el('div');name.append(el('h3',a.name),el('span',a.provider));head.append(badge,name);
   const status=r?.status==='complete'?(r.ballot.decision==='pass'?'HOLD CASH':'ALLOCATE'):r?.status==='error'?'UNAVAILABLE':r?.status==='rejected'?'BALLOT HELD':r?.status==='quotes_only'?'QUOTES ONLY':r?.status==='not_connected'?'NOT CONNECTED':r?.status==='expired'?'QUOTE EXPIRED':r?.status==='no_markets'?'NO MARKETS':r?.status==='no_evidence'?'NO EVIDENCE':current&&current.status!=='completed'?'ANALYZING':'READY';
   head.append(el('span',status,'sl-status'));card.append(head);
   if(r?.status==='complete'){
    const b=r.ballot,stats=el('dl',null,'sl-stats');stats.append(metric('Paper stake',usd(b.staked)),metric('Cash held',usd(b.cash)),metric('Est. bankroll ROI',pct(b.roi),b.roi>0?'sl-positive':''));card.append(stats,el('p',b.reason,'sl-reason'));
    for(const p of b.plays){const block=el('div',null,'sl-pick');block.append(el('span',p.quote.kind,'sl-kicker'),el('h4',p.quote.question),el('p',p.quote.outcome,'sl-outcome'));
     const nums=el('dl',null,'sl-pick-stats');nums.append(metric('Allocation',usd(p.stake)),metric('Model probability',(p.probability*100).toFixed(1)+'%'),metric('Estimated profit',usd(p.expectedProfit)));block.append(nums,el('p',p.reason),el('p','Risk: '+p.risk,'sl-risk'));
     const payoff=el('p',`If it wins: ${usd(p.fill.payout)} back · If it loses: ${usd(p.fill.loss)} net. Fees: ${usd(p.fill.fees)}.`,'sl-fine');block.append(payoff);const url=safeURL(p.quote.url);if(url)block.append(link('Market and resolution rules',url));card.append(block);
    }
    card.append(el('p','Portfolio risk: '+b.risk,'sl-risk'));
   }else{
    card.append(el('p',r?.message||'Will independently assess the available markets, estimate an edge and decide how much to keep in cash.','sl-empty'));
    if(r?.packet)card.append(el('p',`${r.packet.quotes.length} fresh outcomes · ${r.packet.marketsScanned} markets screened`,'sl-fine'));
   }
   if(r?.receipt){const d=el('details',null,'sl-receipt');d.append(el('summary','Analysis receipt'));d.append(el('p',`Served model: ${r.receipt.servedModel}`),el('p',`Sent ${time(r.receipt.sentAt)}`),el('p',`Received ${time(r.receipt.receivedAt)}`),el('p',`Response: ${r.receipt.responseId}`));card.append(d)}
   cards.append(card);
  }
  marketArea.replaceChildren();const packet=current?.results?.find(r=>r.packet)?.packet;
  if(packet){marketArea.append(el('h2','The market at this run'),el('p',`${packet.venue} · captured ${time(packet.createdAt)}. Each Anchor has its own decision snapshot.`,'sl-fine'));
   if(packet.coverage){const c=packet.coverage,coverage=el('dl',null,'sl-coverage');coverage.append(metric('Events inspected',String(c.eventsScanned)),metric('Markets reviewed',`${c.selectedMarkets} / ${c.eligibleMarkets}`),metric('Fresh outcomes',`${c.freshOutcomes} / ${c.requestedOutcomes}`),metric('Evidence linked',String(c.evidenceLinkedOutcomes)));marketArea.append(coverage,el('p',c.scope+' · Sample coverage; no claim of exhaustive market analysis.','sl-fine'));}
   const wrap=el('div',null,'sl-table-wrap'),table=el('table'),thead=el('thead'),tr=el('tr');['Market / outcome','Type','Best ask','All-in for bankroll','If it wins'].forEach(x=>tr.append(el('th',x)));thead.append(tr);table.append(thead);const tbody=el('tbody');
   for(const q of packet.quotes.slice(0,24)){const row=el('tr'),name=el('td'),url=safeURL(q.url);name.append(url?link(q.question,url):el('span',q.question),el('small',q.outcome));row.append(name,el('td',q.kind),el('td',(q.book.ask*100).toFixed(1)+'¢'),el('td',q.preview?(q.preview.breakEven*100).toFixed(1)+'¢ / share':'Insufficient depth'),el('td',q.preview?usd(q.preview.payout):'—'));tbody.append(row)}table.append(tbody);wrap.append(table);marketArea.append(wrap)}
 }
 function renderHistory(){historyList.replaceChildren();if(!history.length)historyList.append(el('p','Completed runs stay on this browser. Export a comparison to keep it.','sl-fine'));for(const r of history){historyList.append(button(`${usd(r.options.stake)} · ${time(r.createdAt)} · ${r.results.filter(x=>x.status==='complete').length}/5 decisions`,()=>{current=r;render();notice.textContent='Saved snapshot — quotes are historical. Run again for current markets.'},'sl-history-item'))}}
 function remember(){if(!current)return;history=[current,...history.filter(x=>x.id!==current.id)].slice(0,15);try{localStorage.setItem('desk-scenarios-v1',JSON.stringify(history))}catch{notice.textContent+=' Browser storage is unavailable; export this run to keep it.'}renderHistory()}
 async function tick(){if(!current||['completed','dispatch_failed'].includes(current.status))return;try{const r=await fetch('/api/desk-scenario?id='+encodeURIComponent(current.id),{cache:'no-store'}),d=await r.json();if(!r.ok)throw Error(d.error||'Run status unavailable.');current=d;render();notice.replaceChildren(el('span',`${usd(d.options.stake)} scenario · ${d.results.filter(r=>r.status==='complete').length}/5 accepted decisions · ${d.results.length}/5 responses · ${d.status==='completed'?'Run finished':d.status==='queued'?'Waiting for an analysis worker. Markets are captured when each job starts.':'Anchors are independently analyzing fresh markets.'}`));if(d.error)notice.append(el('p',d.error));if(['completed','dispatch_failed'].includes(d.status)){run.disabled=!connected;run.textContent='Run all Anchors';remember();if(d.results.length<5)notice.append(el('p','Some Anchors did not return a result. Their cards show the available status; no decision was assumed.'));return}}catch(e){notice.textContent=e.message+' Checking again; no duplicate run will be sent.'}poll=setTimeout(tick,6000)}
 form.addEventListener('submit',async e=>{e.preventDefault();const stake=parseStake(command.value);if(stake===null){notice.textContent='Enter an amount from $1 to $10,000, for example “bet 100 dollars”.';return}if(hostedAction){if(hostedAction.signInURL)window.location.assign(hostedAction.signInURL);else notice.textContent=hostedAction.message;return}if(!connected){if(hostedPilot){notice.textContent='Connect the Desk before starting a run.';return}window.location.assign(operatorURL({stake,hours:Number(hours.value),kind:kind.value,league:league.value}));return}run.disabled=true;run.textContent='Starting…';notice.textContent='Starting five independent jobs using the Desk’s existing provider connections.';
  try{const r=await fetch('/api/desk-scenario',{method:'POST',headers:{'Content-Type':'application/json','X-Desk-Scenario':document.querySelector('meta[name="desk-scenario-session"]')?.content||''},body:JSON.stringify({stake,hours:Number(hours.value),kind:kind.value,league:league.value,...(hostedPilot?{requestId:pendingRequestId||(pendingRequestId=crypto.randomUUID())}:{})})}),d=await r.json();if(!r.ok){if(d.runId){current=await (await fetch('/api/desk-scenario?id='+encodeURIComponent(d.runId),{cache:'no-store'})).json();render();poll=setTimeout(tick,1000);return}pendingRequestId=null;throw Error(d.error||'Could not start this run.')}pendingRequestId=null;current=d;render();run.textContent='Analyzing…';clearTimeout(poll);poll=setTimeout(tick,1000)}catch(e){notice.textContent=e.message;run.disabled=!connected;run.textContent='Run all Anchors'}
 });
 render();renderHistory();
 function operatorHandoff(){
  connected=false;indicator.textContent='Continue in the operator desk';run.disabled=false;run.textContent='Open operator desk';
  const setup=el('div',null,'sl-setup');setup.append(el('p','Your live provider connections run through the operator desk on this computer. Continue with the button above; your bankroll and filters will carry over.'));
  const details=el('details');details.append(el('summary','If the operator desk is not running'),el('p','Start it from the watchthedesk project:'),el('code','node scripts/desk-scenario-server.mjs'));setup.append(details);form.after(setup);
 }
 function hostedSetup(d){
  hostedPilot=true;
  if(d.connected){hostedAction=null;connected=true;indicator.textContent='Production pilot connected';run.disabled=false;run.textContent='Run all Anchors';help.textContent='Weekend pilot: pregame NBA, NFL and NHL team markets. Props excluded. Each click requests five provider analyses.';
   for(const option of [...league.options]){if(option.value==='all')option.textContent='NBA · NFL · NHL';if(['ncaab','soccer'].includes(option.value)){option.disabled=true;option.textContent+=' (research only)'}}
   for(const option of [...kind.options]){if(option.value==='All markets')option.textContent='Team markets';if(option.value==='Player props'){option.disabled=true;option.textContent='Player props (research only)'}}
   if(['ncaab','soccer'].includes(league.value))league.value='all';if(kind.value==='Player props')kind.value='Teams';
   if(d.activeRun){current={id:d.activeRun,status:'queued',results:[],options:{stake:initial.stake}};run.disabled=true;run.textContent='Resuming run…';poll=setTimeout(tick,10)}return;
  }
  connected=false;run.disabled=false;
  if(d.requiresSignIn){hostedAction={signInURL:d.signInURL};run.textContent='Sign in to run';indicator.textContent='Private production pilot';notice.textContent='Sign in with the Desk operator account to start a production scenario.'}
  else {hostedAction={message:d.forbidden?'This pilot is available to the Desk operator only.':'Connect the Desk once below to run scenarios and see results here.'};run.disabled=true;run.textContent=d.forbidden?'Operator access only':'Connect the Desk below';indicator.textContent='Production pilot setup';notice.textContent=hostedAction.message;}
 }
 function showConnection(){
  if(root.querySelector('.sl-connect'))return;
  const panel=el('section',null,'sl-connect sl-setup');panel.append(el('h2','Connect the Desk once'),el('p','Your model keys stay in their existing protected environment. This private connection lets the Desk start analysis and bring every result back here.'));
  const steps=el('ol');for(const text of ['Create a fine-grained GitHub token for michaelperry/watchthedesk only.','Set Actions to read and write, Contents to read, and an expiry after the weekend.','Paste it below. It is encrypted on the server and never saved in this browser.'])steps.append(el('li',text));panel.append(steps);
  const tokenLabel=el('label','Repository connection token');tokenLabel.htmlFor='sl-connection-token';
  const token=el('input');token.type='password';token.id='sl-connection-token';token.autocomplete='off';token.spellcheck=false;token.maxLength=1100;
  const confirmLabel=el('label',null,'sl-connect-confirm'),confirm=el('input');confirm.type='checkbox';confirmLabel.append(confirm,document.createTextNode('Allow The Desk to start requested analyses and read their results in this repository.'));
  const result=el('p');result.setAttribute('role','status');
  const submit=button('Connect securely',async()=>{if(!confirm.checked){result.textContent='Confirm the connection above.';return}submit.disabled=true;result.textContent='Verifying the private connection…';const value=token.value.trim();token.value='';try{const response=await fetch('/api/desk-scenario/connection',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:value,confirm:true})}),data=await response.json();if(!response.ok)throw Error(data.error||'Connection unavailable.');panel.remove();hostedAction=null;notice.textContent='Connected. Your next click starts all five Anchors and displays their results here.';await loadConfig()}catch(e){result.textContent=e.message;submit.disabled=false}},'sl-secondary');
  panel.append(tokenLabel,token,confirmLabel,submit,result);form.after(panel);
 }
 async function loadConfig(){
  try{const response=await fetch('/api/desk-scenario',{cache:'no-store'}),d=await response.json();
   if(d?.mode==='hosted'){hostedSetup(d);if(d.canConnect&&!d.connected)showConnection();return}
   // A hosted simulator never redirects to a development machine or repository.
   if(location.hostname!=='127.0.0.1'&&location.hostname!=='localhost'){run.disabled=true;run.textContent='Connection unavailable';indicator.textContent='Simulator unavailable';notice.textContent='The Desk analysis connection is not configured. Please try again after setup.';return}
   connected=d?.connected===true;if(connected){indicator.textContent='Operator connected · fresh quotes on every run';run.disabled=false;run.textContent='Run all Anchors'}else operatorHandoff();
  }catch{run.disabled=true;indicator.textContent='Connection unavailable';notice.textContent='Could not connect to the Desk analysis service. Refresh to try again.'}
 }
 loadConfig();
}
window.deskScenario={mount,parseStake,scenarioOptions,operatorURL};const root=document.getElementById('scenario-root');if(root)mount(root);
})();
