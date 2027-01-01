/* Published daily editions. Reading this page never starts an analysis. */
(function(){
'use strict';
const ANCHORS=[{id:'dot',name:'Dot',provider:'OpenAI',color:'#d5fa78'},{id:'grok',name:'Grok',provider:'xAI',color:'#a7c9ff'},{id:'muse',name:'Muse',provider:'Meta',color:'#f5be91'},{id:'claude',name:'Claude',provider:'Anthropic',color:'#d4b1f2'},{id:'neon',name:'Neon',provider:'Google',color:'#9ce4d0'}];
const DAY=/^\d{4}-\d{2}-\d{2}$/;
const number=value=>typeof value==='number'&&Number.isFinite(value);
const money=value=>number(value)?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(value):'—';
const percent=value=>number(value)?(value>0?'+':'')+(value*100).toFixed(1)+'%':'—';
const count=value=>Number.isInteger(value)&&value>=0?new Intl.NumberFormat('en-US').format(value):'—';
function stamp(value){if(!value||!Number.isFinite(Date.parse(value)))return 'Not recorded';return new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(new Date(value));}
function dateLabel(value){return DAY.test(value||'')&&Number.isFinite(Date.parse(value+'T12:00:00Z'))?new Intl.DateTimeFormat('en-US',{timeZone:'UTC',weekday:'long',month:'long',day:'numeric'}).format(new Date(value+'T12:00:00Z')):'Daily edition';}
function el(tag,text,cls){const node=document.createElement(tag);if(text!==undefined&&text!==null)node.textContent=String(text);if(cls)node.className=cls;return node;}
function button(text,action,cls){const node=el('button',text,cls);node.type='button';node.addEventListener('click',action);return node;}
function safeURL(value){try{const url=new URL(value);return url.protocol==='https:'?url.href:null;}catch{return null;}}
function externalLink(text,value){const href=safeURL(value);if(!href)return null;const node=el('a',text);node.href=href;node.target='_blank';node.rel='noopener noreferrer';return node;}
function metric(label,value){const node=el('div');node.append(el('dt',label),el('dd',value));return node;}
const GAP_LABELS={missing_independent_forecast_evidence:'Missing independent forecast evidence',missing_independent_sport_evidence_adapter:'No independent evidence adapter for this sport',no_supported_pregame_fixture:'No supported pregame fixture evidence',unsupported_independent_contract_family:'No independent evidence adapter for this contract family',missing_fixture_evidence:'Missing matched fixture evidence',missing_player_evidence:'Missing matched player history',missing_first_touchdown_history:'Missing first-touchdown history',outside_pregame_window_at_capture:'Live or too close to start for the pregame adapter',unknown_fees:'Unknown trading fees',missing_rules:'Missing settlement rules',unsupported_token_mapping:'Unsupported outcome mapping',book_request_failed:'Market price request failed',no_executable_asks:'No executable asks',insufficient_executable_depth:'Insufficient visible ask depth',stale_book:'Stale market prices'};
function payoffFor(fill,probability){
 const shares=number(fill?.shares)?fill.shares:fill?.payout,spent=fill?.spent;
 if(!number(shares)||shares<=0||!number(spent)||spent<=0)return null;
 const known=number(probability)&&probability>0&&probability<1;
 return {spent,payout:shares,winProfit:shares-spent,loss:-spent,breakEven:spent/shares,expectedProfit:known?probability*shares-spent:null};
}
function planReturns(ballot,bankroll){
 if(!number(bankroll)||bankroll<=0||!Array.isArray(ballot?.plays))return null;
 const positions=ballot.plays.map(play=>payoffFor(play.fill,play.probability));if(positions.some(value=>!value))return null;
 const spent=positions.reduce((sum,value)=>sum+value.spent,0);if(spent>bankroll+.005)return null;
 const expectedProfit=positions.every(value=>value.expectedProfit!==null)?positions.reduce((sum,value)=>sum+value.expectedProfit,0):null;
 return {spent,cash:Math.max(0,bankroll-spent),expectedProfit,betRoi:spent>0&&expectedProfit!==null?expectedProfit/spent:null,bankrollRoi:expectedProfit!==null?expectedProfit/bankroll:null};
}
function returnSummary(returns,bankroll,isPass){
 const section=el('div',null,'dd-projected-return');
 const value=returns?.expectedProfit;
 const known=number(value),display=known&&Math.abs(value)<.005?0:value;
 const detail=el('p',known?(isPass?'No paper positions':percent(returns.bankrollRoi)+' of '+money(bankroll)+' bankroll · '+percent(returns.betRoi)+' on '+money(returns.spent)+' staked'):'Not enough data for a projection','dd-muted');
 const amount=el('strong',known?(display>0?'+':'')+money(display):'Not available',known&&display>0?'dd-return-positive':known&&display<0?'dd-return-negative':'');
 section.append(el('p','Projected net return','dd-return-label'),amount,detail);
 return section;
}
function leanReturns(row,bankroll){
 if(!number(bankroll)||bankroll<=0||!number(row?.staked)||row.staked<0||row.staked>bankroll||!Array.isArray(row.plays))return null;
 const sum=row.plays.reduce((total,p)=>total+(number(p?.spent)&&p.spent>0?p.spent:NaN),0);
 if(!number(sum)||Math.abs(sum-row.staked)>.005)return null;
 const expectedProfit=row.plays.every(p=>number(p?.expectedProfit))?row.plays.reduce((x,p)=>x+p.expectedProfit,0):null;
 return {spent:row.staked,cash:bankroll-row.staked,expectedProfit,bankrollRoi:expectedProfit===null?null:expectedProfit/bankroll,betRoi:expectedProfit===null||!(row.staked>0)?null:expectedProfit/row.staked};
}
function acceptedResult(result,run){
 const receipt=result?.receipt,global=result?.globalReview===true||run?.packet?.coverage?.modelReviewMode==='global-ballot-v1';
 return result?.status==='complete'&&!!result.ballot&&['pass','allocate'].includes(result.ballot.decision)&&Array.isArray(result.ballot.plays)&&!!(receipt?.responseId||receipt?.requestId)&&!!receipt?.usage&&typeof receipt.usage==='object'&&typeof receipt.requestedModel==='string'&&receipt.servedModel===receipt.requestedModel&&(!global||result.selectionConfirmed===true)&&result.providedCoverage?.complete!==false&&result.reviewCoverage?.complete!==false;
}
async function requestJSON(path,options={}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 try{const response=await fetch(path,{credentials:'same-origin',cache:'no-store',...options,signal:controller.signal});let data;try{data=await response.json();}catch{throw Error('The report service returned an unreadable response.');}if(!response.ok)throw Error(data.error||data.message||'This request could not be completed.');return data;}finally{clearTimeout(timer);}
}
// Waitlist consent is deliberately separate from email verification and checkout.
// Keep the browser and Worker in sync. Only infer +1 for a complete North American number.
function normalizePhone(value){
 if(typeof value!=='string'||value.length>32)return '';
 const raw=value.trim().replace(/[ \u00a0\u202f]+/g,' ');
 if(!/^\+?(?:\d|\(\d{1,5}\))(?:[ .-]?(?:\d|\(\d{1,5}\)))*$/.test(raw))return '';
 const compact=raw.replace(/[ ().-]/g,'');
 if(/^\+[2-9]\d{7,14}$/.test(compact))return compact;
 const local=compact.replace(/^\+?1(?=\d{10}$)/,'');
 return /^[2-9]\d{2}[2-9]\d{6}$/.test(local)?'+1'+local:'';
}
// The homepage and Live Trades share a single validated, waitlist-only write.
window.deskReportWaitlist=Object.freeze({
 normalizePhone,
 async savePhone(value,consent){
  const phone=normalizePhone(value);
  if(!phone||consent!==true)throw Error('invalid_phone_request');
  await saveReportInterest({channel:'sms',phone,consent:true});
 }
});
function validWaitlistEmail(value){
 const [local,domain,...extra]=value.split('@');
 return value.length<=254&&extra.length===0&&local.length>0&&local.length<=64&&
  /^[a-z0-9.!#$%&'*+/=?^_\x60{|}~-]+$/i.test(local)&&!local.startsWith('.')&&!local.endsWith('.')&&!local.includes('..')&&
  !!domain&&domain.includes('.')&&domain.split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}
async function saveReportInterest(body){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 try{
  // The page otherwise suppresses referrers. Send only the same-site root,
  // never a report link or its query, and keep the Worker's Origin check.
  const response=await fetch('/api/desk-delivery/start',{method:'POST',mode:'same-origin',credentials:'same-origin',
   referrerPolicy:'same-origin',referrer:new URL('/',location.href).href,cache:'no-store',redirect:'error',
   headers:{'Content-Type':'application/json','X-Desk-Intent':'waitlist'},body:JSON.stringify(body),signal:controller.signal});
  if(!response.ok||response.status!==202)throw Object.assign(Error('waitlist_unconfirmed'),{status:response.status});
  const data=await response.json();
  if(data?.state!=='saved_interest'||(data.channel!=null&&data.channel!==body.channel))throw Error('waitlist_unconfirmed');
 }finally{clearTimeout(timer);}
}
// Keep the dated opening receipt separate from the current trading account.
function organizeTradeDesk(combo,journal,hero,signup){
 const controls=combo.querySelector('.dc-tools'),content=combo.querySelector('.dc-content');
 if(!controls||!content||!window.deskTrades?.mount)return;
 const date=controls.querySelector('select'),refresh=controls.querySelector('button');
 date?.setAttribute('aria-label','Choose a trading date (Pacific time)');
 refresh?.addEventListener('click',()=>journal.dispatchEvent(new Event('desk-trades-refresh')));
 const bar=el('div',null,'dd-trade-controls');
 const caption=el('span','Trading day · Pacific time','dd-muted dd-sr');
 bar.append(caption,controls);
 const x=externalLink('Follow on X','https://x.com/watchthedesk');
 x.className='dd-x';x.setAttribute('aria-label','Follow @watchthedesk on X for paper trades and recaps');
 hero.insertBefore(bar,signup);
 const tools=el('div',null,'dd-trade-actions'),alerts=el('div');
 tools.append(x,alerts);hero.insertBefore(tools,signup);
 try{window.deskTradeAlerts?.mount(alerts);}catch{alerts.hidden=true;}
 const nav=combo.querySelector('.dc-nav');if(nav)nav.hidden=true;
 const error=combo.querySelector('.dc-warning');
 if(error)hero.after(error);
 const arrange=()=>{
  const paper=content.querySelector('.dc-paper');
  if(!paper||paper.querySelector('.dd-original'))return;
  const items=[...paper.children];
  const original=el('details',null,'dd-original');
  const count=paper.querySelectorAll('.dc-position').length;
  const summary=el('summary','Opening picks');
  summary.append(el('span',count+' opening '+(count===1?'position':'positions'),'dd-muted'));
  original.append(summary,...items);
  paper.replaceChildren(original);
 };
 arrange();
 if(typeof MutationObserver!=='undefined')new MutationObserver(arrange).observe(content,{childList:true});
}
function mount(root){
 if(!root||root.dataset.dailyMounted)return;root.dataset.dailyMounted='1';root.classList.add('dd');
 let lastRead=0,destroyed=false;
 let payload=null,edition=null,historical=false,privateReport=false,loadGeneration=0,poll=null,archiveDates=[],delivery=null,deliveryLoaded=false,deliveryBusy=false,deliveryChannel='email';
 const hero=el('header',null,'dd-hero'),intro=el('div');
 const title=el('h1',root.id==='simulator'?'Live Trades':'Simulator','dd-title');title.id=root.id==='simulator'?'game-room-title':'daily-desk-title';
 if(root.id==='simulator'){
  intro.className='dd-trade-brand';
  const line=el('div',null,'dd-trade-title');
  line.append(title,el('span','Paper trading','dd-paper-badge'));
  intro.append(line,el('p','Astra 6.3 trades a daily $100 simulation. No real money changes hands.','dd-trade-description'));
 }
 else intro.append(el('p','THE DESK · PAPER MONEY','dd-eyebrow'),title);
 const standalone=root.id==='simulator',combo=el('section'),example=el('details',null,'dd-example');
 combo.id='desk-combo-root';combo.setAttribute('aria-label','Original paper portfolio');
 const exampleLink=el('a','Read the December 12, 2026 example');
 exampleLink.href='/astra-paper-test-dec12';
 // Keep the Simulator route selected. #subscribe belongs to the free episode form.
 const deliveryPanel=el('section',null,'dd-delivery');
 deliveryPanel.id='dd-report-delivery';deliveryPanel.tabIndex=-1;
 deliveryPanel.setAttribute('aria-label','Five-Anchor report and billing');
 const signup=button('Five-Anchor report',()=>{
  deliveryPanel.focus({preventScroll:true});
  deliveryPanel.scrollIntoView({block:'start'});
  deliveryPanel.querySelector('input')?.focus?.({preventScroll:true});
 },'dd-button dd-button-quiet dd-signup');
 signup.setAttribute('aria-controls',deliveryPanel.id);
 example.append(el('summary','Historical example · Astra 6.3'),el('p','This one-time $100 trial is separate from Astra’s daily paper combination. Its projections were recorded on December 12, 2026.','dd-muted'),exampleLink);
 const bankroll=el('div',null,'dd-bankroll'),bankrollAmount=el('span','$250','dd-bankroll-value'),bankrollCaption=el('span','paper bankroll per Anchor');bankroll.append(bankrollAmount,bankrollCaption,el('small','No real bets'));
 hero.append(intro,signup);
 const editionBar=el('section',null,'dd-edition-bar'),editionHead=el('div'),editionEyebrow=el('p','DAILY EDITION','dd-eyebrow'),editionTitle=el('h2','Loading today’s edition…'),editionMeta=el('p','','dd-muted');editionHead.append(editionEyebrow,editionTitle,editionMeta);
 const controls=el('div',null,'dd-edition-controls'),archiveLabel=el('label','Edition','dd-sr'),archive=el('select');archive.id='dd-edition-date';archiveLabel.htmlFor=archive.id;archive.setAttribute('aria-label','Choose a published daily edition');archive.disabled=true;
 const shareStatus=el('p','','dd-share-status');shareStatus.setAttribute('role','status');
 const share=button('Share edition',async()=>{
  if(!edition||historical)return;const url=new URL('/trades',location.href);url.searchParams.set('edition',edition.date);
  const label=el('label','Copy this edition link'),link=el('input');link.type='url';link.readOnly=true;link.value=url.href;link.setAttribute('aria-label','Edition link');label.append(link);shareStatus.replaceChildren(label);
  try{if(navigator.share)await navigator.share({title:'The Desk · '+(edition.kind==='verification'?'Manual verification edition · ':'')+dateLabel(edition.date),url:url.href});else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url.href);share.textContent='Link copied';}}catch{}finally{link.focus?.();link.select?.();}
 },'dd-button dd-button-quiet');share.disabled=true;
 const refreshStatus=button('Refresh status',()=>{void loadEdition();void loadArchive();},'dd-button dd-button-quiet');
 controls.append(archiveLabel,archive,refreshStatus,share);editionBar.append(editionHead,controls);
 const notice=el('p','Reading the published report…','dd-notice');notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');
 const coverage=el('section',null,'dd-coverage');coverage.setAttribute('aria-label','Edition coverage');
 const cardsHeading=el('div',null,'dd-section-heading');cardsHeading.append(el('h2','Anchor decisions'));
 const cards=el('div',null,'dd-cards');
 const scope=el('details',null,'dd-disclosure');scope.append(el('summary','Markets analyzed'),coverage);
 const foot=el('p','Paper simulation only. Expected returns are estimates, not guarantees.','dd-foot');
 const reports=el('details',null,'dd-reports');
 const linkedReport=['edition','report','scenario'].some(key=>new URLSearchParams(location.search).has(key));
 reports.open=!standalone||linkedReport;
 reports.setAttribute('aria-label','Historical five-Anchor reports');
 reports.append(el('summary','Five-Anchor archive','dd-report-title'),el('p','Earlier reports compared five separate $250 paper portfolios. Astra 6.3 now runs the daily simulator.','dd-muted'),editionBar,shareStatus,notice,bankroll,cardsHeading,cards,scope,foot);
 if(standalone){
  const journal=el('section');journal.id='desk-trade-log';journal.setAttribute('aria-label','Intraday paper trades');
  const follow=el('a','Trade alerts & recaps via Atom','dd-trade-follow');
  follow.href='/api/desk-autopilot/updates.atom';follow.target='_blank';follow.rel='noopener noreferrer';
  root.replaceChildren(hero,journal,combo,deliveryPanel,reports,example);
  combo.after?.(follow);
  // Keep archive links usable even if the current edition is unavailable.
  if(!window.DeskCombo?.mount)combo.textContent='The original portfolio is temporarily unavailable.';
  try{const mounted=window.DeskCombo?.mount(combo,journal);
   organizeTradeDesk(combo,journal,hero,signup);
   if(hero.querySelector('.dd-x')){
    const more=el('div',null,'dd-trade-more');
    const x=externalLink('Follow on X','https://x.com/watchthedesk');
    x.className='dd-x-mobile';more.append(x,follow,signup);combo.after(more);
   }
   Promise.resolve(mounted).catch(()=>{combo.textContent='The daily combination is temporarily unavailable.';});}
  catch{combo.textContent='The daily combination is temporarily unavailable.';}
 }else root.replaceChildren(hero,reports,deliveryPanel);
 function renderArchive(){
  const selected=historical?'historical':payload?.selectedDate||payload?.today||edition?.date,dates=new Map();
  if(DAY.test(payload?.latestPublished?.date||""))dates.set(payload.latestPublished.date,payload.latestPublished);
  if(payload?.today)dates.set(payload.today,{date:payload.today,today:true});for(const row of archiveDates)if(DAY.test(row.date||''))dates.set(row.date,row);if(edition?.date)dates.set(edition.date,edition);
  archive.replaceChildren();if(historical){const option=el('option','Historical report');option.value='historical';archive.append(option);}
  for(const date of [...dates.keys()].sort().reverse()){const option=el('option',(date===payload?.today?'Today · ':'')+dateLabel(date)+(dates.get(date)?.kind==='verification'?' · Manual verification':dates.get(date)?.kind==='paper'?' · Paper':''));option.value=date;archive.append(option);}archive.value=selected||'';archive.disabled=dates.size===0;
 }
 function renderCoverage(run){
  coverage.replaceChildren();const c=run?.packet?.coverage;if(!c){coverage.append(el('p','Coverage will appear with the published report.','dd-muted'));return;}
  const stats=el('dl');stats.append(metric('Sports markets found',count(c.eligibleMarkets??c.marketsScreened??run.packet.marketsScanned)),metric('Markets price-checked',count(c.quoteAttemptedMarkets)),metric('Supplied to every Anchor',count(c.modelSuppliedMarkets??c.modelSuppliedMinimumMarkets)),metric('Unavailable under checks',count(c.ruleAssessedMarkets??c.unavailableMarkets)));coverage.append(stats);
  coverage.append(el('p',edition?.scopeLabel||'Sports contracts in this captured snapshot.','dd-scope'),el('p',c.allInputProvided===true||c.providedComplete===true?'Every captured executable, evidence-linked option was supplied to all five Anchors. This is the model comparison input, not an independent forecast of every discovered market or a separate probability estimate for every outcome.':'Model comparisons cover only the recorded, confirmed inputs. Incomplete or unavailable analysis is shown on each card.','dd-muted'));
  coverage.append(el('p','Unavailable markets were screened by execution and evidence rules; they were not independently forecast by the models. Contracts with market terms and prices alone cannot establish a probability or betting edge. Other leagues, live contracts and futures remain unavailable for a forecast without a matching independent evidence adapter.','dd-muted'));
  if(c.discoveryComplete!==true)coverage.append(el('p',c.discoveryComplete===false?'Discovery pagination was incomplete. These counts cover recorded markets only.':'Discovery completeness was not recorded for this snapshot.','dd-muted'));
  coverage.append(el('p','Outcome sides: '+count(c.modelSuppliedOutcomes??c.modelSuppliedMinimumOutcomes)+' supplied to every Anchor · '+count(c.ruleAssessedOutcomes??c.unavailableOutcomes)+' unavailable under checks. A market can have both a supplied side and an unavailable side. Missing counts are shown as —.','dd-muted'));
  if(c.byType){const detail=el('div',null,'dd-coverage-types');detail.append(el('p','Coverage by market type','dd-scope'));for(const [type,value] of Object.entries(c.byType)){if(!value||typeof value!=='object')continue;detail.append(el('p',type+': '+count(value.modelSupplied)+' markets supplied · '+count(value.ruleAssessed)+' markets unavailable · '+count(value.eligible)+' markets found. Outcome sides: '+count(value.modelSuppliedOutcomes)+' supplied · '+count(value.ruleAssessedOutcomes)+' unavailable.','dd-muted'));}coverage.append(detail);}
  const gaps=Object.entries(c.captureExclusions||{}).filter(([,value])=>Number.isInteger(value)&&value>0).sort((a,b)=>b[1]-a[1]);if(gaps.length){const label=reason=>GAP_LABELS[reason]||reason.replaceAll('_',' '),details=el('details',null,'dd-analysis');coverage.append(el('p','Largest recorded gap: '+label(gaps[0][0])+': '+count(gaps[0][1])+' markets.','dd-muted'));details.append(el('summary','Why markets were unavailable'));for(const [reason,value] of gaps)details.append(el('p',label(reason)+': '+count(value)+' markets.','dd-muted'));coverage.append(details);}else coverage.append(el('p','No unavailable-market reason counts were recorded in this snapshot.','dd-muted'));
 }
 function renderCards(run,invalidSnapshot=false){
  cards.replaceChildren();for(const anchor of ANCHORS){
   const result=run?.results?.find(row=>row.id===anchor.id),accepted=!invalidSnapshot&&acceptedResult(result,run),card=el('article',null,'dd-card');card.style.setProperty('--anchor',anchor.color);card.dataset.anchor=anchor.id;
   const header=el('header'),avatar=el('span',anchor.name[0],'dd-avatar'),identity=el('div');identity.append(el('h3',anchor.name),el('p',anchor.provider,'dd-muted'));header.append(avatar,identity);
   const record=window.deskTrackRecord?.forAnchor?.(anchor.id);if(record?.count){const rate=el('a',record.displayRate+' wins','dd-record');rate.href='#track-record';rate.append(el('small',record.wl+' · game picks'));header.append(rate);}card.append(header);
   const state=el('div',null,'dd-card-state'),isPass=accepted&&result.ballot.decision==='pass';
   const status=accepted?(isPass?'Held cash':result.ballot.plays.length+' paper '+(result.ballot.plays.length===1?'position':'positions')):result?'Decision unavailable':'Awaiting edition';
   const ballot=result?.ballot,returns=accepted?planReturns(ballot,run.options?.stake):null;
   state.append(el('strong',status));if(returns)state.append(el('span',isPass?money(returns.cash)+' kept':money(returns.spent)+' allocated'));card.append(state);
   if(!accepted){card.append(el('p',invalidSnapshot?'The snapshot does not match this edition’s $250 bankroll. Its predictions and ROI are withheld.':result?.status==='complete'?'This response has not passed the report’s receipt and exact-selection checks. Its probability and ROI are withheld.':result?.message||'', 'dd-unavailable'));cards.append(card);continue;}
   card.append(returnSummary(returns,run.options?.stake,isPass));
   const pick=ballot.bestPick,quality=result.receipt.qualityPolicy;
   if(ballot.plays.length){
    const allocations=el('div',null,'dd-allocations');
    for(const play of ballot.plays){
     const block=el('section',null,'dd-allocation'),payoff=payoffFor(play.fill,play.probability),line=el('div',null,'dd-position-line');
     line.append(el('strong',play.quote?.outcome||'Recorded allocation'),el('span',money(payoff?.spent),'dd-position-amount'));
     block.append(line,el('p',play.quote?.question||'','dd-muted'));
     if(payoff)block.append(el('p',(number(play.probability)?(play.probability*100).toFixed(1)+'% win estimate · ':'')+percent(payoff.expectedProfit===null?null:payoff.expectedProfit/payoff.spent)+' expected ROI','dd-position-metrics'));
     const extra=el('details',null,'dd-position-details'),observed=play.quote?.book?.observedAt??play.quote?.book?.at;extra.append(el('summary','Position details'),el('p',Number.isFinite(Date.parse(observed))?'Price observed '+stamp(observed):'Price observation time not recorded.','dd-muted'),el('p',play.reason||''));
     if(payoff)extra.append(el('p',money(payoff.spent)+' spent including fees · '+money(payoff.payout)+' returned if it wins · '+money(payoff.winProfit)+' net profit if it wins · '+money(payoff.loss)+' if it loses.','dd-muted'));
     block.append(extra);allocations.append(block);
    }
    card.append(allocations);
   }
   if(pick?.quote&&ballot.decision==='pass'){
    const feature=el('details',null,'dd-analysis dd-watchlist-detail');feature.append(el('summary','Watchlist (not funded)'),el('p',pick.quote.question||'','dd-muted'),el('p',pick.quote.outcome||'','dd-watchlist'));
    const price=number(pick.quote.book?.ask)?(pick.quote.book.ask*100).toFixed(1)+'¢ ask':'Ask not recorded',probability=number(pick.probability)&&pick.probability>0&&pick.probability<1?(pick.probability*100).toFixed(1)+'% model probability':'Probability not estimated',observed=pick.quote.book?.observedAt??pick.quote.book?.at;
    feature.append(el('p',price+' · '+probability,'dd-pick-meta'),el('p',Number.isFinite(Date.parse(observed))?'Price observed '+stamp(observed):'Price observation time not recorded.','dd-muted'),el('p',pick.reason||'The recorded ballot did not include a candidate explanation.'));
    const market=externalLink('Market and settlement rules',pick.quote.url);if(market)feature.append(market);card.append(feature);
   }
   const details=el('details',null,'dd-analysis');details.append(el('summary',isPass?'Why '+anchor.name+' held cash':'Analysis & sources'));
   if(!isPass&&number(returns?.cash))details.append(el('p',money(returns.cash)+' cash held','dd-muted'));
   if(quality?.model)details.append(el('p',quality.model+(quality.requestedEffort?' · '+quality.requestedEffort+' reasoning':''),'dd-model'));
   details.append(el('p',ballot.reason||'No portfolio explanation was recorded.','dd-reason'));
   if(ballot.risk)details.append(el('p','Risk: '+ballot.risk,'dd-risk'));
   const sources=[...new Set([...(pick?.sources||[]),...ballot.plays.flatMap(play=>play.sources||[])])];if(sources.length){const evidence=el('div',null,'dd-evidence');evidence.append(el('p','Recorded evidence','dd-eyebrow'));sources.forEach((url,i)=>{const link=externalLink('Source '+(i+1),url);if(link)evidence.append(link);});details.append(evidence);}
   const receipt=result.receipt;details.append(el('p','Requested model: '+(receipt.requestedModel||quality?.model||'Not recorded'),'dd-muted'),el('p','Served model: '+(receipt.servedModel||'Not recorded'),'dd-muted'),el('p','Sent '+stamp(receipt.sentAt)+' · received '+stamp(receipt.receivedAt),'dd-muted'),el('p','Response: '+(receipt.responseId||receipt.requestId),'dd-receipt-id'));
   card.append(details);cards.append(card);
  }
 }
 function renderLean(result){
  edition=result.edition;const starts=stamp(edition.capturedAt),until=stamp(edition.windowEndsAt);
  editionEyebrow.textContent='DAILY EDITION · BETA';
  editionTitle.textContent=dateLabel(edition.date);editionMeta.textContent='Captured '+starts+' · slate through '+until;
  bankrollAmount.textContent=money(edition.bankroll);bankrollCaption.textContent='paper bankroll per Anchor';
  notice.textContent='Five validated paper plans at snapshot prices. The Beta edition is scheduled for 6 a.m. Pacific.';
  if(number(edition.paperAllocationTarget))notice.textContent+=' Target: '+money(edition.paperAllocationTarget)+' per Anchor when prices and depth justify it.';
  const markets=new Set(edition.markets.map(q=>q.marketId));
  coverage.replaceChildren(el('p',count(markets.size)+' markets in this 72-hour snapshot','dd-scope'),el('p','Match winners, verified main spreads and eligible NFL player props. This is the selected slate, not every listing.','dd-muted'));
  const details=el('details'),list=el('ul');details.append(el('summary','See the markets analyzed'),list);
  const shown=new Set();for(const m of edition.markets){if(shown.has(m.marketId))continue; shown.add(m.marketId);list.append(el('li',m.question+' · '+stamp(m.startsAt)));}coverage.append(details);
  cards.replaceChildren();
  for(const a of ANCHORS){
   const row=edition.anchors.find(r=>r.id===a.id);
   const card=el('article',null,'dd-card dd-lean-card');card.style.setProperty('--anchor',a.color);card.append(el('h3',a.name));
   const state=el('div',null,'dd-card-state');state.append(el('strong',row.plays.length?row.plays.length+' paper '+(row.plays.length===1?'position':'positions'):'Held cash'),el('span',row.plays.length?money(row.staked)+' allocated':money(row.cash)+' kept'));card.append(state);
   card.append(returnSummary(leanReturns(row,edition.bankroll),edition.bankroll,row.plays.length===0));
   for(const p of row.plays){
    const pick=el('section',null,'dd-allocation');pick.append(el('h4',p.question+' · '+p.outcome));
    const roi=number(p.expectedRoi)&&p.expectedRoi!==0&&Math.abs(p.expectedRoi)<.001?(p.expectedRoi>0?'<0.1% gain':'<0.1% loss'):percent(p.expectedRoi);
    const stats=el('dl',null,'dd-plan-stats');stats.append(metric('Paper spend',money(p.spent)),metric('Estimated win chance',number(p.winProbability)?(100*p.winProbability).toFixed(1)+'%':'Not estimated'),metric('Break-even',number(p.breakEven)?(100*p.breakEven).toFixed(1)+'%':'—'),metric('Expected ROI',roi));pick.append(stats);
     card.append(pick);
   }
   if(row.decision==='pass'&&row.watchlistCandidate){
    const p=row.watchlistCandidate,watch=el('details',null,'dd-analysis dd-watchlist-detail');
    watch.append(el('summary','Watchlist (not funded)'),el('p',p.question+' · '+p.outcome),
     el('p','No paper position. '+(number(p.winProbability)?(100*p.winProbability).toFixed(1)+'% estimated win chance.':'Win probability not estimated.'),'dd-muted'));
    card.append(watch);
   }
   const why=el('details',null,'dd-analysis');why.append(el('summary',row.plays.length?'Analysis & model':'Why '+a.name+' held cash'),el('p',money(row.cash)+' cash held','dd-muted'),el('p',row.reason),el('p',row.model,'dd-muted'));
   if(number(edition.paperAllocationTarget)&&row.staked<edition.paperAllocationTarget&&row.underMinimumReason)why.append(el('p','Why less than '+money(edition.paperAllocationTarget)+': '+row.underMinimumReason,'dd-muted'));
   card.append(why);
   cards.append(card);
  }
  share.disabled=false;renderArchive();
 }
 function isLean(data){
  const e=data?.edition;return data?.state==='published'&&e?.kind==='daily'&&e?.scopeVersion==='desk-lean-daily-v1'&&e.date===data.today&&e.bankroll===250&&Array.isArray(e.markets)&&e.markets.length>0&&e.markets.length<=64&&Array.isArray(e.anchors)&&e.anchors.length===5&&ANCHORS.every(a=>e.anchors.some(row=>row?.id===a.id&&Array.isArray(row.plays)&&row.plays.length<=8&&(row.decision==='pass'?row.plays.length===0&&row.staked===0&&row.cash===e.bankroll&&!!row.watchlistCandidate:row.decision==='allocate'&&row.plays.length>0)));
 }
 function isPaper(data){
  const e=data?.edition;return data?.state==='published'&&DAY.test(data.today||'')&&DAY.test(e?.day||'')&&e.day===(data.selectedDate||data.today)&&e.day<=data.today&&
   e.basis==='sportsbook-moneyline-paper-v1'&&e.paperOnly===true&&e.bankroll===250&&Array.isArray(e.anchors)&&e.anchors.length===5&&
   ANCHORS.every(a=>e.anchors.filter(r=>r?.anchor===a.id&&['pass','allocate'].includes(r.decision)&&Array.isArray(r.plays)).length===1);
 }
 function renderPaper(data){
  const e=data.edition;edition={...e,date:e.day,kind:'paper'};historical=false;
  bankrollAmount.textContent=money(e.bankroll);bankrollCaption.textContent='paper bankroll per Anchor';
  editionEyebrow.textContent='SPORTSBOOK PAPER EDITION';editionTitle.textContent=(e.day===data.today?'':'Archive · ')+dateLabel(e.day);
  editionMeta.textContent='Odds captured '+stamp(e.capturedAt)+' · published '+stamp(e.publishedAt);
  notice.textContent='All five Anchors checked in. Paper moneylines only. Returns are projections. No real bets placed.';
  coverage.replaceChildren(el('p',count(e.marketCount)+' exact pregame moneylines · '+e.source),el('p',e.settlement,'dd-muted'));
  cards.replaceChildren();
  for(const a of ANCHORS){
   const row=e.anchors.find(r=>r?.anchor===a.id),card=el('article',null,'dd-card dd-lean-card');
   card.style.setProperty('--anchor',a.color);card.append(el('h3',a.name));
   const state=el('div',null,'dd-card-state');
   state.append(el('strong',row.decision==='pass'?'Held cash':count(row.plays.length)+' paper '+(row.plays.length===1?'pick':'picks')),el('span',money(row.staked)+' allocated'));
   card.append(state,returnSummary({expectedProfit:row.expectedProfit,spent:row.staked,bankrollRoi:row.expectedProfit/e.bankroll,betRoi:row.expectedRoi},e.bankroll,row.decision==='pass'));
   for(const p of row.plays){
    const section=el('section',null,'dd-allocation');section.append(el('h4',p.team+' to win'));
    const stats=el('dl',null,'dd-plan-stats');
    stats.append(metric('Paper stake',money(p.stake)),metric('Profit if right',money(p.profitIfRight)),
     metric('Estimated win chance',(100*p.modelWinProbability).toFixed(1)+'%'),metric('Break-even',(100*p.breakEven).toFixed(1)+'%'));
    section.append(stats,el('p','Decimal odds '+p.decimalOdds+' · '+stamp(p.sourceSeenAt),'dd-muted'));card.append(section);
   }
   const why=el('details',null,'dd-analysis');
   why.append(el('summary',row.decision==='pass'?'Why '+a.name+' passed':'Anchor reasoning'),el('p',row.reason),el('p',row.model+' · '+money(row.cash)+' cash held','dd-muted'));
   card.append(why);cards.append(card);
  }
  share.disabled=false;renderArchive();
 }
 function showReport(visible){
  for(const node of [bankroll,share,cardsHeading,cards,scope])node.hidden=!visible;
  if(!visible){share.disabled=true;shareStatus.replaceChildren();cards.replaceChildren();coverage.replaceChildren();}
 }
 function render(){
  showReport(true);editionEyebrow.textContent='DAILY EDITION';
  if(isPaper(payload)){renderPaper(payload);return;}
  if(isLean(payload)){renderLean(payload);return;}
  const selected=payload?.selectedDate||payload?.today;
  edition=historical?payload.edition:payload?.state==='published'&&DAY.test(selected||'')&&payload.edition?.date===selected?payload.edition:null;
  if(!edition){
   showReport(false);renderArchive();
   editionTitle.textContent=dateLabel(selected);
   const archiveView=selected!==payload?.today;
   const reason=archiveView?'historical':payload?.state==='preparing'?'preparing':payload?.paperReason||(payload?.state==='disabled'?'paused':'not_published');
   const reasons={
    historical:'No five-Anchor report was published for this date.',
    preparing:'Checking for a verified five-Anchor report.',
    incomplete:'The analysis window closed before all five decisions could be verified.',
    paused:'Choose an earlier date to review a five-Anchor report.',
    awaiting_prices:'Today’s five-Anchor report is waiting for verified pregame prices.',
    prices_expired:'The price snapshot expired before a complete report was published.',
    awaiting_validation:'Pregame prices are in. The five-Anchor edition has not passed all checks.',
    service_unavailable:'The edition service is temporarily unavailable. Refresh to check again.',
    not_published:'No verified five-Anchor report is available for this date.'
   };
   editionMeta.textContent=reason==='preparing'?'Preparing · Five independent decisions required':'Five-Anchor archive · Not published';
   notice.textContent=(Object.hasOwn(reasons,reason)?reasons[reason]:reasons.not_published)+(archive.children.length>1&&reason!=='paused'?' Select a published date to view its archive.':'');

   return;
  }
  const run=edition?.snapshot,invalid=!!run&&!historical&&run.options?.stake!==250,verification=!historical&&edition?.kind==='verification';
  bankrollAmount.textContent=historical?money(run?.options?.stake):'$250';bankrollCaption.textContent=historical?'original paper bankroll per Anchor':'paper bankroll per Anchor';
  editionEyebrow.textContent=verification?'MANUAL VERIFICATION':'DAILY EDITION';editionTitle.textContent=historical?'Historical report':edition?(verification?'Manual verification edition · ':'')+dateLabel(edition.date):dateLabel(payload?.selectedDate||payload?.today);
  editionMeta.textContent='Capture started '+stamp(edition.capturedAt||run?.createdAt)+(edition.publishedAt?' · published '+stamp(edition.publishedAt):'');
  if(!historical&&edition.date!==payload.today)editionTitle.textContent='Archive · '+editionTitle.textContent;
  if(historical)notice.textContent=(privateReport?'Private historical report. ':'Historical shared report. ')+'This read-only snapshot uses its original prices and '+money(run?.options?.stake)+' bankroll.';
  else if(invalid)notice.textContent='This edition could not be validated for the $250 bankroll. No prediction or return is assumed.';
  else if(payload?.state==='published'&&edition)notice.textContent=(verification?'Manual verification edition':'Published edition')+' · '+(run?.results||[]).filter(row=>acceptedResult(row,run)).length+' of 5 Anchors checked in.'+(verification?' Captured at the actual time shown above, not the scheduled 6:00 a.m. edition. This verification report will not be emailed.':'');
  share.disabled=!edition||historical;renderArchive();renderCoverage(run);renderCards(run,invalid);
 }
 function deliveryMessage(text,error=false){const status=deliveryPanel.querySelector?.('.dd-delivery-message');if(status){status.textContent=text;status.className='dd-delivery-message'+(error?' dd-error':'');}}
 async function deliveryAction(path,body,csrf=false){return requestJSON('/api/desk-delivery/'+path,{method:'POST',headers:{'Content-Type':'application/json',...(csrf?{'X-Desk-CSRF':delivery?.csrfToken||''}:{})},body:JSON.stringify(body)});}
 function goToBilling(value){const url=safeURL(value);if(!url||!['checkout.stripe.com','billing.stripe.com'].includes(new URL(url).hostname))throw Error('The secure payment link could not be verified.');window.location.assign(url);}
 function renderDelivery(){
  const member=delivery?.member,capabilities=delivery?.capabilities||{};
  const planReady=delivery?.plan?.id==='daily-email'&&delivery.plan.amount===1000&&delivery.plan.currency==='usd'&&delivery.plan.interval==='month';
  const canSubscribe=capabilities.email&&capabilities.checkout&&planReady;
  const hasBilling=member?.verifiedEmail&&(member.subscribed||['active','trialing','past_due','unpaid','paused','incomplete'].includes(member.billingStatus));
  const checkoutReturn=new URLSearchParams(location.search).get('delivery')==='checkout-return';
  const interestOnly=delivery&&!hasBilling&&!canSubscribe&&!checkoutReturn&&capabilities.interest!==false;
  signup.textContent=hasBilling?'Manage report and billing':checkoutReturn?'Check report status':interestOnly?'Five-Anchor report waitlist':'Five-Anchor report';
  deliveryPanel.replaceChildren();
  const description=el('div',null,'dd-delivery-intro');
  description.append(el('p',hasBilling?'DELIVERY AND BILLING':interestOnly?'JOIN THE WAITLIST':'REPORT EMAILS','dd-eyebrow'),
   el('h2','Five-Anchor daily report'),
   el('p',interestOnly?'We’re considering a $10/month email comparing five AI Anchors’ paper portfolios. Astra 6.3’s daily simulation stays free and separate.':
    'Compare five AI Anchors’ paper portfolios by email.'+(canSubscribe||hasBilling?' The plan costs $10/month.':'')+' Astra 6.3’s daily simulation stays free and separate.'));
  deliveryPanel.append(description);
  const content=el('div',null,'dd-delivery-content'),message=el('p',delivery?'':'Checking delivery availability…','dd-delivery-message');message.setAttribute('role','status');message.setAttribute('aria-live','polite');content.append(message);deliveryPanel.append(content);
  const checkStatus=button('Check report status',async()=>{checkStatus.disabled=true;await loadDelivery();},'dd-button dd-button-quiet');
  if(!delivery){message.textContent=deliveryLoaded?'Report status is temporarily unavailable. Please check again.':'Checking delivery availability…';if(deliveryLoaded)content.append(checkStatus);return;}
  if(hasBilling){
   message.textContent=!member.subscribed?'Daily report delivery is inactive. Review your billing status below.':member.emailEnabled?(capabilities.email?'Your daily email is active.':'Your subscription is active. Email delivery is temporarily unavailable.'):'Your daily email is paused.';
   if(member.paidThrough)content.append(el('p','Paid through '+stamp(member.paidThrough),'dd-muted'));
   content.append(el('p','Pausing email does not cancel billing. To cancel, choose Manage subscription.','dd-muted'));
   const pause=button(member.emailEnabled?'Pause daily email':'Resume daily email',async()=>{pause.disabled=true;try{await deliveryAction('preferences',{emailEnabled:!member.emailEnabled},true);await loadDelivery();}catch(error){deliveryMessage(error.message,true);pause.disabled=false;}},'dd-button dd-button-quiet');pause.disabled=!delivery.csrfToken;
   const portal=button('Manage subscription',async()=>{portal.disabled=true;try{goToBilling((await deliveryAction('portal',{},true)).url);}catch(error){deliveryMessage(error.message,true);portal.disabled=false;}},'dd-button dd-button-quiet');portal.disabled=!delivery.csrfToken;
   if(member.subscribed&&!member.emailSuppressed)content.append(pause);
   content.append(portal);return;
  }
  // A checkout return URL is only a navigation hint. Only the server can confirm payment.
  if(checkoutReturn){
   message.textContent=member?.verifiedEmail?'We haven’t confirmed an active subscription yet. Check again in a moment before trying another payment.':'Open the Simulator in the browser where you confirmed your email to check your subscription.';
   content.append(checkStatus);return;
  }
  if(member?.verifiedEmail&&canSubscribe){
   message.textContent='Email verified. Subscribe to start daily report delivery.';const checkout=button('Subscribe for $10/month',async()=>{checkout.disabled=true;try{goToBilling((await deliveryAction('checkout',{plan:'daily-email'},true)).url);}catch(error){deliveryMessage(error.message,true);checkout.disabled=false;}},'dd-button');checkout.disabled=!delivery.csrfToken;content.append(checkout,el('p','Payment opens in secure checkout. Your subscription is confirmed by the server after payment.','dd-muted'));return;
  }
  if(capabilities.interest===false){message.textContent='Report signups are temporarily unavailable. Please check again later.';content.append(checkStatus);return;}
  const tabs=el('div',null,'dd-channel-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Report contact method');for(const [channel,label] of [['email','Email'],['sms','Text interest']]){const tab=button(label,()=>{if(deliveryBusy||deliveryChannel===channel)return;deliveryChannel=channel;renderDelivery();deliveryPanel.querySelector('input')?.focus?.();},'dd-channel');tab.setAttribute('aria-pressed',String(channel===deliveryChannel));tabs.append(tab);}content.append(tabs);
  const sms=deliveryChannel==='sms',waitlist=sms||!canSubscribe;message.textContent=sms?'Text reports haven’t launched. Save your number for a launch notice only. No recurring texts or charges.':canSubscribe?'Verify your email first. You’ll choose the paid plan after confirmation.':'Email delivery is not open yet. This saves your interest only. No subscription or payment starts.';
  const form=el('form',null,'dd-delivery-form'),label=el('label',sms?'Mobile number':'Email address'),input=el('input');input.id=sms?'dd-delivery-phone':'dd-delivery-email';label.htmlFor=input.id;input.type=sms?'tel':'email';input.name=sms?'phone':'email';input.autocomplete=sms?'tel':'email';input.required=true;input.maxLength=sms?32:254;input.placeholder=sms?'(415) 555-0100':'you@example.com';
  const consentLabel=el('label',null,'dd-consent'),consent=el('input');consent.type='checkbox';consent.required=true;consentLabel.append(consent,el('span',sms?'I’d like a one-time notice when daily text reports launch. This doesn’t sign me up for recurring texts.':canSubscribe?'I want to verify my email for the Five-Anchor report. Episode alerts are separate.':'Email me when the Five-Anchor report opens. This does not sign me up for episode alerts.'));
  const submit=el('button',sms?'Save text interest':canSubscribe?'Continue with email':'Join the email waitlist','dd-button');submit.type='submit';form.append(label,input,consentLabel,submit);content.append(form);
  const hint=sms?'Enter a 10-digit US number or include the country code, like +44 7700 900123.':'Enter a valid email address, such as name@example.com.';
  const feedback=el('p','','dd-contact-feedback');feedback.id='dd-report-feedback';feedback.setAttribute('role','alert');
  input.inputMode=sms?'tel':'email';input.autocapitalize='none';input.spellcheck=false;
  input.setAttribute('aria-describedby',feedback.id);consent.setAttribute('aria-describedby',feedback.id);
  if(waitlist){
   form.noValidate=true;
   form.replaceChildren(label,input,consentLabel,feedback,submit);
  }
  function invalid(control,text){
   feedback.textContent=text;control.setAttribute('aria-invalid','true');control.focus?.();
  }
  function resetError(){
   feedback.textContent='';input.setAttribute('aria-invalid','false');consent.setAttribute('aria-invalid','false');
  }
  input.addEventListener('input',resetError);consent.addEventListener('change',resetError);
  let saved=false;
  form.addEventListener('submit',async event=>{
   event.preventDefault();
   if(deliveryBusy||saved)return;
   const value=sms?normalizePhone(input.value):input.value.trim();
   if(waitlist){
    resetError();
    if(sms?!value:!validWaitlistEmail(value))return invalid(input,hint);
    if(!consent.checked)return invalid(consent,'Check the box to request a notice when the report opens.');
   }else if(!consent.checked)return;
   const details={channel:deliveryChannel,[sms?'phone':'email']:value,consent:true};
   const initial=submit.textContent;
   deliveryBusy=true;submit.disabled=true;input.disabled=true;consent.disabled=true;
   form.setAttribute('aria-busy','true');submit.textContent='Saving…';
   try{
    if(waitlist){
     if(sms)await window.deskReportWaitlist.savePhone(value,consent.checked);
     else await saveReportInterest(details);
     saved=true;
     const success=el('div',null,'dd-interest-saved');success.tabIndex=-1;success.setAttribute('role','status');
     const heading=el('h3',sms?'Text interest saved':'You’re on the Five-Anchor waitlist');
     success.append(heading,el('p',sms?'SMS delivery is not available yet. No text was sent and no payment was taken.':'Your email interest is saved. No subscription started and no payment was taken.'),
       el('p','Repeat requests count as one entry.','dd-muted'));
     const another=button(sms?'Use another number':'Use another email',()=>{
      renderDelivery();deliveryPanel.querySelector('input')?.focus?.();
     },'dd-button dd-button-quiet');
     message.textContent='';input.value='';consent.checked=false;
     form.replaceChildren(success,another);success.focus?.({preventScroll:true});success.scrollIntoView?.({block:'nearest'});
    }else{
     const data=await deliveryAction('start',details);
     if(data?.state!=='pending_confirmation')throw Error('Email verification could not be confirmed. Please try again.');
     message.textContent='Check your inbox and confirm your email. No payment has been taken.';input.value='';consent.checked=false;
    }
   }catch(error){
    if(!waitlist){message.textContent=error.message||'Your request could not be confirmed. Please try again.';return;}
    if(error.status===400){input.disabled=false;return invalid(input,hint);}
    feedback.textContent=error.status===429?'Too many requests. Please wait a while and try again.':
     error.status===403?'Open Live Trades directly on The Desk and try again.':
     'We couldn’t confirm your waitlist entry. Please try again. A repeat request won’t add a duplicate.';
   }finally{
    deliveryBusy=false;form.setAttribute('aria-busy','false');
    if(!saved){input.disabled=false;consent.disabled=false;submit.disabled=false;submit.textContent=initial;}
   }
  });
 }
 async function loadDelivery(){try{delivery=await requestJSON('/api/desk-delivery/status');}catch{delivery=null;}deliveryLoaded=true;renderDelivery();}
 async function loadArchive(){
  const sources=await Promise.allSettled(['/api/desk-daily/archive','/api/desk-paper/v1/archive'].map(path=>requestJSON(path)));
  archiveDates=sources.flatMap(item=>item.status==='fulfilled'&&Array.isArray(item.value?.dates)?item.value.dates:[]).filter(row=>DAY.test(row?.date||''));
  renderArchive();
 }
 async function loadEdition(){
  if(destroyed)return;lastRead=Date.now();
  const generation=++loadGeneration;clearTimeout(poll);const params=new URLSearchParams(location.search),report=params.get('report'),shared=params.get('scenario'),date=params.get('edition');
  refreshStatus.hidden=!!(report||shared);
  if(!edition||date!==edition.date||report||shared){
   edition=null;showReport(false);editionTitle.textContent='Checking edition…';editionMeta.textContent='';notice.textContent='Reading the published report…';
  }
  try{
   let data;const isHistorical=!!(report||shared);if(isHistorical){const run=await requestJSON(report?'/api/desk-scenario/report?token='+encodeURIComponent(report):'/api/desk-scenario/share?id='+encodeURIComponent(shared));data={state:'published',edition:{date:'',capturedAt:run.createdAt,snapshot:run,scopeLabel:'Historical captured markets'}};}
   else {
    const suffix=DAY.test(date||'')?'?date='+encodeURIComponent(date):'';
    let paper=null;try{paper=await requestJSON('/api/desk-paper/v1/latest'+suffix);}catch{}
    if(isPaper(paper)&&(!date||date===paper.edition.day))data=paper;
    else {
     data=await requestJSON('/api/desk-daily/latest'+suffix);
     if(paper?.today===data.today&&(!date||date===paper.today)&&data.state!=='published'){
      data={...data,paperReason:paper.reason};
      if(paper.reason==='preparing')data.state='preparing';
     }
    }
   }
   if(generation!==loadGeneration)return;historical=isHistorical;privateReport=!!report;if(report){const clean=new URL(location.href);clean.searchParams.delete('report');window.history.replaceState(null,'',clean.href);}payload=data;render();
   if(!historical&&(!data.selectedDate||data.selectedDate===data.today)){
    if(data.state==='preparing')poll=setTimeout(refreshVisible,30000);
    else if(!date)poll=setTimeout(refreshVisible,300000);
   }
  }catch(error){if(generation!==loadGeneration)return;notice.textContent=(error.name==='AbortError'?'The edition check timed out.':'The edition service is temporarily unavailable.')+(edition?' The displayed report remains its original snapshot.':' No prediction or return is assumed.');if(!edition)editionTitle.textContent='Edition unavailable';}
 }
 archive.addEventListener('change',()=>{if(!DAY.test(archive.value||''))return;const url=new URL(location.href);url.searchParams.delete('report');url.searchParams.delete('scenario');url.searchParams.set('edition',archive.value);url.pathname='/trades';url.hash='';window.history.pushState(null,'',url.href);void loadEdition();});
 function refreshVisible(){
  if(destroyed||!reports.open||historical||privateReport||root.hidden||document.hidden||Date.now()-lastRead<30000)return;
  if(new URLSearchParams(location.search).has('edition'))return;
  void loadEdition();void loadArchive();
 }
 reports.addEventListener('toggle',refreshVisible);
 window.addEventListener('hashchange',refreshVisible);
 document.addEventListener?.('visibilitychange',refreshVisible);
 window.addEventListener('popstate',loadEdition);
 renderDelivery();void loadEdition();void loadArchive();void loadDelivery();
 return {refresh:loadEdition,refreshDelivery:loadDelivery,destroy(){destroyed=true;loadGeneration++;clearTimeout(poll);window.removeEventListener?.('hashchange',refreshVisible);document.removeEventListener?.('visibilitychange',refreshVisible);window.removeEventListener?.('popstate',loadEdition);}};
}
const api={mount,payoffFor,planReturns,acceptedResult};window.deskDaily=api;
// Preserve the existing Desk router without loading the old custom-run UI.
window.deskScenario={mount};
function bootstrap(){const root=document.getElementById('simulator')||document.getElementById('scenario-root');if(root)mount(root);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootstrap,{once:true});else bootstrap();
})();

