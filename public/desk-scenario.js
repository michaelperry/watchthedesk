/* On-demand operator scenarios. Each Anchor is a real, independently called model. */
(function(){
'use strict';
const anchors=[{id:'dot',name:'Dot',provider:'OpenAI',color:'#d5fa78'},{id:'grok',name:'Grok',provider:'xAI',color:'#a7c9ff'},{id:'muse',name:'Muse',provider:'Meta',color:'#f5be91'},{id:'claude',name:'Claude',provider:'Anthropic',color:'#d4b1f2'},{id:'neon',name:'Neon',provider:'Google',color:'#9ce4d0'}];
const usd=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
const pct=n=>n!==0&&Math.abs(n)<.0005?(n>0?'<0.1% gain':'<0.1% loss'):(n>0?'+':'')+(n*100).toFixed(1)+'%';
const knownCount=value=>Number.isInteger(value)&&value>=0?String(value):'—';
function acceptedResult(result,run){const global=result?.globalReview===true||run?.packet?.coverage?.modelReviewMode==='global-ballot-v1';return result?.status==='complete'&&(!global||result.selectionConfirmed===true);}
const activityCount=value=>typeof value==='number'&&Number.isFinite(value)&&value>=0?value:null;
const compactCount=value=>activityCount(value)===null?'—':new Intl.NumberFormat('en-US',{notation:value>=10000?'compact':'standard',maximumFractionDigits:1}).format(value);
function elapsedLabel(ms){const seconds=Math.max(0,Math.floor((activityCount(ms)||0)/1000)),minutes=Math.floor(seconds/60);return minutes<60?minutes+':'+String(seconds%60).padStart(2,'0'):Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'m';}
function activityView(run,anchorId,now=Date.now()){
 if(!run)return null;
 const result=run.results?.find(r=>r.id===anchorId),progress=run.progress?.reviews?.[anchorId],activity=progress?.activity||result?.activity||{},finished=!!result||['completed','dispatch_failed'].includes(run.status);
 const stage=finished?(result?.status==='complete'||result?.status==='no_evidence'?'complete':'error'):['capture','prepare','queued','review','final'].includes(activity.stage)?activity.stage:run.status==='starting'||run.progress?.phase==='capture'?'capture':run.status==='queued'?'queued':progress?.total>0&&progress.done===progress.total?'final':'review';
 const started=Date.parse(activity.startedAt||run.createdAt),reported=activityCount(activity.requestElapsedMs)??activityCount(activity.elapsedMs),received=activityCount(run._activityReceivedAt),completed=Date.parse(result?.completedAt||'');
 const elapsed=reported!==null?reported+(!finished&&received!==null?Math.max(0,now-received):0):Number.isFinite(started)?Math.max(0,(finished&&Number.isFinite(completed)?completed:now)-started):0;
 const batches=activity.batches||{completed:progress?.done,total:progress?.total,failed:progress?.failed},capture=run.progress?.capture||{},markets=activity.markets||{eligible:run.packet?.coverage?.eligibleMarkets,reviewed:progress?.markets},usage=activity.usage||{};
 const done=stage==='capture'?activityCount(capture.done):stage==='prepare'?null:activityCount(batches.completed),total=stage==='capture'?activityCount(capture.total):stage==='prepare'?null:activityCount(batches.total),bar=total!==null&&total>0&&done!==null?{done,total}:null;
 const titles={capture:run.status==='starting'?'Opening the market search':'Reading live markets',prepare:'Preparing every available option',queued:'Waiting for a provider slot',review:'Evaluating the opportunities',final:'Building the final paper plan',complete:'Independent analysis returned',error:'Analysis needs attention'};
 const activeItem=(activity.current||[]).find(item=>item.examples?.length)||(activity.current||[])[0],examples=(activeItem?.examples||[]).filter(e=>e&&typeof e.question==='string').slice(0,2),evidence={};
 for(const [key,value] of Object.entries(activeItem?.evidence||{}))if(activityCount(value)!==null)evidence[key]=value;
 const estimate=activity.estimate,remaining=activityCount(estimate?.remainingMs),eta=stage==='review'&&estimate?.isEstimate===true&&remaining!==null&&remaining>0&&estimate.basedOnCompletedBatches>0?{remaining,batches:estimate.basedOnCompletedBatches}:null;
 return {stage,global:run.packet?.coverage?.modelReviewMode==='global-ballot-v1'||run.packet?.coverage?.analysisMode==='global-ballot-v1',title:titles[stage],running:!finished,elapsed,bar,batches,markets,capture,examples,evidence,sharedCapture:activeItem?.sharedCapture===true||activeItem?.evidenceScope==='capture_inventory',usage,eta,starting:run.status==='starting',message:result?.message||null};
}
function terminalPrompt(){
 const prompt=el('span',null,'sl-thinking-prompt');prompt.hidden=true;prompt.setAttribute('aria-hidden','true');
 prompt.append(el('span','›','sl-thinking-chevron'),el('i'),el('i'),el('i'));return prompt;
}
function showTerminalPrompt(run,foreground){
 return !!run&&(!run.readOnly||run._preview===true)&&(foreground||run._preview===true)&&['starting','queued','analyzing'].includes(run.status);
}
function activityPanel(view,anchor){
 const panel=el('section',null,'sl-live-activity'+(view.running?' is-live':''));panel.setAttribute('aria-label',anchor.name+' analysis activity');
 const top=el('div',null,'sl-activity-top'),signal=el('span',null,'sl-activity-signal');signal.setAttribute('aria-hidden','true');const title=el('div');title.append(el('p',view.stage==='capture'?'LIVE MARKET SEARCH':view.stage==='prepare'?'PREPARING THE BOARD':view.stage==='queued'?'IN THE QUEUE':view.stage==='final'?'FINAL COMPARISON':view.running?'INDEPENDENT ANALYSIS':'ANALYSIS RECEIPT','sl-activity-eyebrow'),el('h4',view.title));
 const elapsed=el('span',elapsedLabel(view.elapsed),'sl-activity-elapsed');elapsed.dataset.elapsedMs=String(view.elapsed);elapsed.dataset.elapsedAt=String(Date.now());elapsed.dataset.running=String(view.running);elapsed.setAttribute('aria-label','Elapsed time');elapsed.setAttribute('aria-live','off');top.append(signal,title,elapsed);panel.append(top);
 const copy=view.stage==='capture'?(view.starting?'Requesting the current market universe. Each Anchor will receive the same captured evidence.':'Checking contracts, live order books and matched sports evidence before provider analysis starts.'):view.stage==='prepare'?'Organizing executable contracts, exact settlement rules and matched sports evidence. Provider analysis starts after the complete board is ready.':view.stage==='queued'?'This Anchor is queued. A provider request has not started for the next batch.':view.stage==='review'?'Independent provider calls are in flight. Progress and usage update when responses return.':view.stage==='final'?'Its batch reviews are back. Comparing its own estimates, fees and available depth.':view.stage==='complete'?'The captured analysis and provider receipts are available below.':view.message||'A provider step did not complete. Available progress is preserved.';
 panel.append(el('p',copy,'sl-activity-copy'));
 if(view.bar){const label=view.stage==='capture'?'Market capture batches':'Analysis batches',row=el('div',null,'sl-activity-progress-label');row.append(el('span',label),el('strong',compactCount(view.bar.done)+' / '+compactCount(view.bar.total)));const track=el('div',null,'sl-activity-progress');track.setAttribute('role','progressbar');track.setAttribute('aria-label',label);track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax',String(view.bar.total));track.setAttribute('aria-valuenow',String(Math.min(view.bar.done,view.bar.total)));const fill=el('span');fill.style.width=Math.min(100,100*view.bar.done/view.bar.total)+'%';track.append(fill);panel.append(row,track);}
 const stats=el('div',null,'sl-activity-facts');if(activityCount(view.markets.eligible)!==null)stats.append(el('span',compactCount(view.markets.eligible)+' eligible markets'));if(view.global&&view.stage!=='capture'&&activityCount(view.markets.provided)!==null)stats.append(el('span',compactCount(view.markets.provided)+' supplied for comparison'));else if(!view.global&&view.stage!=='capture'&&activityCount(view.markets.reviewed)!==null)stats.append(el('span',compactCount(view.markets.reviewed)+' model-reviewed'));if(activityCount(view.batches.running)>0)stats.append(el('span',view.batches.running+' batch'+(view.batches.running===1?'':'es')+' in flight'));if(activityCount(view.batches.failed)>0)stats.append(el('span',view.batches.failed+' unavailable','sl-activity-warning'));if(stats.childNodes.length)panel.append(stats);
 if(view.examples.length){const work=el('div',null,'sl-activity-working');work.append(el('p',view.stage==='capture'?'CURRENT CAPTURE INCLUDES':view.stage==='final'?'FINAL COMPARISON INCLUDES':'CURRENT BATCH INCLUDES','sl-activity-eyebrow'));for(const example of view.examples){const row=el('div');row.append(el('strong',example.question));if(example.event&&example.event!==example.question)row.append(el('span',example.event));work.append(row);}panel.append(work);}
 const evidence=[];for(const [field,label] of [['fixtures','fixtures'],['players','player profiles'],['nflversePlayers','NFL workload profiles'],['weatherFixtures','venue forecasts'],['sportsbookMarkets','sportsbook matches']])if(activityCount(view.evidence[field])>0)evidence.push(view.evidence[field]+' '+label);if(evidence.length)panel.append(el('p',(view.sharedCapture?'Shared capture inventory':view.stage==='final'?'Finalist evidence':'Current batch evidence')+' · '+evidence.join(' · '),'sl-activity-evidence'));
 const usage=el('div',null,'sl-activity-usage'),heading=el('div',null,'sl-usage-heading');heading.append(el('span','PROVIDER-REPORTED TOKENS'),el('strong',compactCount(view.usage.totalTokens)));usage.append(heading);
 if(activityCount(view.usage.inputTokens)!==null||activityCount(view.usage.outputTokens)!==null){const split=el('div',null,'sl-usage-split');split.append(el('span','Input '+compactCount(view.usage.inputTokens)),el('span','Output '+compactCount(view.usage.outputTokens)));usage.append(split);}
 const receipts=activityCount(view.usage.receipts)||0,reportedReceipts=activityCount(view.usage.reportedReceipts)||0;let usageNote;
 if(!receipts)usageNote=view.stage==='capture'?'Token usage begins when provider analysis starts.':view.running?'Awaiting the first provider usage receipt.':'No provider usage was reported.';
 else usageNote=(view.usage.partial?'Known subtotal · ':'')+reportedReceipts+' usage receipt'+(reportedReceipts===1?'':'s')+' from '+receipts+' returned call'+(receipts===1?'':'s')+'.'+(view.usage.pending?' More calls are in flight.':'');
 usage.append(el('p',usageNote,'sl-usage-note'));panel.append(usage);if(view.eta)panel.append(el('p','About '+elapsedLabel(view.eta.remaining)+' of batch review remaining · estimate from '+view.eta.batches+' returned batches. Final comparison follows.','sl-activity-eta'));
 return panel;
}
function coverageSummary(c,status){
 if(!c)return '';
 if(c.modelReviewMode==='global-ballot-v1'||c.analysisMode==='global-ballot-v1')return `${knownCount(c.marketsScreened)} screened · ${knownCount(c.quoteAttemptedMarkets)}/${knownCount(c.eligibleMarkets)} eligible contracts checked for prices · ${knownCount(c.modelSuppliedMarkets)} supplied to every Anchor · ${knownCount(c.unavailableMarkets??c.ruleAssessedMarkets)} unavailable under execution/evidence checks. ${c.allInputProvided||c.providedComplete?'Every executable option was included in the independent comparisons.':'The complete comparison board is being prepared and supplied.'}`;
 const screened=knownCount(c.marketsScreened),checked=knownCount(c.quoteAttemptedMarkets),eligible=knownCount(c.eligibleMarkets),modeled=knownCount(c.modelReviewedMarkets??c.selectedMarkets);
 if(!Number.isInteger(c.assessedMarkets))return `${screened} screened · ${checked}/${eligible} eligible markets checked for asks · ${modeled} model-reviewed by every Anchor. ${c.universeComplete?'Available-market review complete; execution and evidence exclusions are listed below.':status==='completed'?'Historical review finished with limited coverage; only the recorded sample was model-reviewed.':'Analysis is in progress; unavailable markets are listed separately.'}`;
 const ruled=knownCount(c.ruleAssessedMarkets),pending=knownCount(c.unassessedMarkets);
 return `${screened} screened · ${checked}/${eligible} eligible markets checked for asks · ${modeled} model-reviewed by every Anchor · ${ruled} unavailable under execution/evidence checks. ${c.assessmentComplete?'Every eligible outcome has a model review or an explicit unavailable disposition.':`${pending} markets still await complete assessment.`}`;
}
const time=x=>new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'}).format(new Date(x));
function el(tag,text,cls){const n=document.createElement(tag);if(text!==null&&text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function link(label,url,cls){const a=el('a',label,cls);a.href=url;return a}
function button(label,fn,cls){const b=el('button',label,cls);b.type='button';b.addEventListener('click',fn);return b}
function safeURL(url){try{const u=new URL(url);return u.protocol==='https:'?u.href:null}catch{return null}}
// Returns are calculated from the captured fill, never from an Anchor's win record.
function payoffFor(f,probability=null){
 const shares=Number.isFinite(f?.shares)?f.shares:f?.payout,spent=f?.spent;
 if(!Number.isFinite(shares)||shares<=0||!Number.isFinite(spent)||spent<=0)return null;
 const known=Number.isFinite(probability)&&probability>0&&probability<1;
 const winProfit=shares-spent,expectedProfit=known?probability*shares-spent:null;
 return {spent,payout:shares,winProfit,winRoi:winProfit/spent,breakEven:spent/shares,expectedProfit,expectedRoi:known?expectedProfit/spent:null};
}
function planReturns(ballot,bankroll){
 if(!Number.isFinite(bankroll)||bankroll<=0||!Array.isArray(ballot?.plays))return null;
 const positions=ballot.plays.map(p=>payoffFor(p.fill,p.probability));if(positions.some(p=>!p))return null;
 const spent=positions.reduce((sum,p)=>sum+p.spent,0),known=positions.every(p=>p.expectedProfit!==null);
 const expectedProfit=known?positions.reduce((sum,p)=>sum+p.expectedProfit,0):null;
 return {spent,cash:Math.max(0,bankroll-spent),expectedProfit,betRoi:spent>0&&known?expectedProfit/spent:null,bankrollRoi:known?expectedProfit/bankroll:null};
}
function marketOutcome(q){
 if(!q?.prop)return q?.outcome||'';const p=q.prop,yes=['Yes','Over'].includes(q.outcome),stat=p.stat.replaceAll('_',' ');
 if(p.operator==='gte')return yes?`${p.line}+ ${stat}`:`Fewer than ${p.line} ${stat}`;
 return `${yes?'Over':'Under'} ${p.line} ${stat}`;
}
function parseStake(text){
 const found=String(text).trim().match(/^(?:(?:i\s+(?:want|would like)\s+to\s+)?(?:bet|simulate|risk)\s+)?\$?([0-9]+(?:,[0-9]{3})*(?:\.[0-9]{1,2})?)(?:\s*(?:dollars|usd))?\s*[.!]?$/i);
 const n=found?Number(found[1].replaceAll(',','')):NaN;return Number.isFinite(n)&&n>=1&&n<=10000?n:null;
}
function scenarioOptions(search){
 const p=new URLSearchParams(search||'');
 return {stake:parseStake(p.get('stake'))||100,hours:[24,72,168].includes(Number(p.get('hours')))?Number(p.get('hours')):72,kind:['All markets','Teams','Spreads','Player props','Totals'].includes(p.get('kind'))?p.get('kind'):'All markets',league:['all','nba','nfl','nhl','ncaab','soccer'].includes(p.get('league'))?p.get('league'):'all'};
}
function operatorURL(opts){const url=new URL('http://127.0.0.1:8789/');for(const k of ['stake','hours','kind','league'])url.searchParams.set(k,String(opts[k]));return url.href}
const FOREGROUND_WAIT_MS=60000;
const BACKGROUND_POLL_MS=10000;
async function timedScenarioFetch(url,options={},ms=10000){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),ms);
 try{const response=await fetch(url,{...options,signal:controller.signal});return {response,data:await response.json()};}
 finally{clearTimeout(timer);}
}
function mount(root){
 if(root.dataset.scenarioMounted)return;root.dataset.scenarioMounted='1';root.classList.add('sl');
 let connected=false,current=null,poll=null,history=[],hostedAction=null,hostedPilot=false,backgroundCompute=false,pendingRequestId=null,capacityTimer=null,capacityNotice=false,configuredSources=[],configuredPolicies=new Map();
 let foregroundUntil=0,viewGeneration=0,invitePreview=false,previewUsed=false;
 const launchedAnalyses=new Set();
 const interestedRuns=new Set();let demandPilot=false,demandSince=Infinity,viewObserver=null,viewRecorded=false;
 const initial=scenarioOptions(window.location.search);
 try{history=JSON.parse(localStorage.getItem('desk-scenarios-v1')||'[]').filter(x=>x&&x.id&&Array.isArray(x.results)).slice(0,15)}catch{}
 const eyebrow=el('p','THE DESK / SCENARIO BETTING','sl-eyebrow'),title=el('h1','What would the Desk do?'),intro=el('p','Name your bankroll. Five Anchors independently analyze available Polymarket team markets and player props and return their paper plans here.','sl-lede');
 title.id=root.id==='simulator'?'game-room-title':'scenario-lab-title';
 if(root.id==='simulator')eyebrow.append(el('span','Beta','sl-beta'));
 const hero=el('section',null,'sl-hero');hero.append(eyebrow,title,intro);
 const indicator=el('span','Checking connections…','sl-connection');hero.append(indicator);
 const sourcePanel=el('details',null,'sl-method'),sourceSummary=el('summary','Evidence sources'),sourceList=el('div');sourcePanel.append(sourceSummary,sourceList);hero.append(sourcePanel);
 function renderSources(rows,frozen=false){sourceList.replaceChildren();if(!Array.isArray(rows)||!rows.length){sourceSummary.textContent='Evidence sources';sourceList.append(el('p','Source coverage is recorded on new simulations.'));return}const labels={on_request:'Captured on request',ready:'Available',partial:'Partial coverage',missing_key:'Not connected',awaiting_refresh:'Awaiting refresh',stale:'Refresh overdue',unavailable:'Unavailable',not_applicable:'Not applicable',empty:'No matched reports',no_matches:'No matched references',capped:'Request budget reached',invalid_config:'Not connected'};sourceSummary.textContent=frozen?'Evidence captured for this run':'Evidence sources';for(const s of rows){const counts=[];if(Number.isFinite(s.playersMatched))counts.push(s.playersMatched+' matched players');if(Number.isFinite(s.available))counts.push(s.available+' applicable forecasts');if(Number.isFinite(s.matchedPlayers))counts.push(s.matchedPlayers+' player reports');if(Number.isFinite(s.matched))counts.push(s.matched+' matched markets');if(Number.isFinite(s.books))counts.push(s.books+' bookmaker comparisons');const row=el('p');row.append(el('strong',s.name+': '),el('span',(labels[s.state]||'Unavailable')+(counts.length?' · '+counts.join(' · '):'')));if(s.observedAt&&!Number.isNaN(Date.parse(s.observedAt)))row.append(el('span',' · '+time(s.observedAt),'sl-fine'));sourceList.append(row)}sourceList.append(el('p','Availability is specific to each fixture and player. Historical workload, forecasts and headline context are dated evidence; confirmed participation can still be unknown.','sl-fine'));}
 const form=el('form',null,'sl-console'),label=el('label','Your hypothetical bankroll','sl-label');label.htmlFor='sl-command';
 const command=el('input');command.id='sl-command';command.value=`I want to bet $${initial.stake}`;command.autocomplete='off';command.maxLength=80;command.setAttribute('aria-describedby','sl-budget-help');
 const run=el('button','Simulate','sl-run');run.type='submit';run.disabled=true;
 const inputRow=el('div',null,'sl-command');inputRow.append(command,run);
 const help=el('p','One bankroll, five alternative plans. Each run uses the existing model APIs.','sl-help');help.id='sl-budget-help';
 const presets=el('div',null,'sl-presets');[25,50,100,250].forEach(n=>presets.append(button(usd(n),()=>{command.value=`I want to bet $${n}`})));
 const filters=el('div',null,'sl-filters');
 function select(text,id,options,defaultValue){const l=el('label',null,'sl-filter');l.append(el('span',text));const s=el('select');s.id=id;for(const [v,t] of options){const o=el('option',t);o.value=v;s.append(o)}s.value=defaultValue;l.append(s);filters.append(l);return s}
 const league=select('Sport','sl-league',[['all','All sports'],['nba','NBA'],['nfl','NFL'],['nhl','NHL'],['ncaab','College basketball'],['soccer','Soccer']],initial.league);
 const kind=select('Markets','sl-kind',['All markets','Teams','Spreads','Player props','Totals'].map(x=>[x,x]),initial.kind);
 const hours=select('Looking ahead','sl-hours',[[24,'Next 24 hours'],[72,'Next 3 days'],[168,'Next 7 days']],initial.hours);
 const timing=el('p','Run time depends on market volume and provider response. Broad searches can take several minutes. Follow each Anchor’s live progress below.','sl-timing');
 const thinking=terminalPrompt(),noticeRow=el('div',null,'sl-notice-row');const notice=el('p','','sl-notice');notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');notice.tabIndex=-1;noticeRow.append(thinking,notice);form.append(label,inputRow,noticeRow,presets,filters,help,timing);
 const tools=el('div',null,'sl-toolbar'),heading=el('div');heading.append(el('p','INDEPENDENT ANALYSIS','sl-eyebrow'),el('h2','Five seats. Five decisions.'));
 tools.append(heading);
 const stopButton=button('Stop',async()=>{if(!current?.id||current.readOnly)return;const stoppingId=current.id;stopButton.disabled=true;try{const response=await fetch('/api/desk-scenario/cancel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:stoppingId})}),data=await response.json();if(!response.ok)throw Error(data.error||'Could not stop this run.');if(current?.id!==stoppingId)return;clearTimeout(poll);viewGeneration++;current={...data,_activityReceivedAt:Date.now()};render();remember();notice.textContent='Stopped early. Completed analysis and receipts are preserved. Select Simulate for a fresh run.';run.disabled=!connected;run.textContent='Simulate';}catch(error){notice.textContent=error.message;}finally{stopButton.disabled=false;}},'sl-secondary');stopButton.hidden=true;tools.append(stopButton);
 const shareButton=button('Share predictions',async()=>{if(!current||current.status!=='completed')return;try{const response=await fetch('/api/desk-scenario/share',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:current.id})}),data=await response.json();if(!response.ok)throw Error(data.error||'Could not share comparison');notice.replaceChildren(el('span','Share this timestamped comparison: '),link('Open shared predictions',data.url));if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(data.url);notice.prepend(el('span','Link copied. '))}catch{/* The visible link remains available when clipboard permission is unavailable. */}}}catch(e){if(e.name!=='AbortError')notice.textContent=e.message}},'sl-secondary');shareButton.disabled=true;tools.append(shareButton);
 const example=button('View completed NFL test',async()=>{if(current&&!['completed','dispatch_failed'].includes(current.status)){notice.textContent='An analysis is running. Its results will appear here.';return}try{const response=await fetch('/desk-scenario-example.json',{cache:'no-store'});if(!response.ok)throw Error('The saved test is unavailable.');current=await response.json();render();notice.textContent='Historical $100 NFL test · five real Anchor responses. These quotes were captured on December 4 and are not current. Start a new scenario for fresh analysis.'}catch(e){notice.textContent=e.message}},'sl-secondary');tools.append(example);
 const cards=el('section',null,'sl-cards');cards.setAttribute('aria-label','Independent Anchor decisions');
 const marketArea=el('section',null,'sl-markets'),searchSummary=el('p','','sl-search-summary');searchSummary.setAttribute('role','status');
 const previewPicks=el('section',null,'sl-method');previewPicks.hidden=true;
 const completionSlot=el('div',null,'sl-completion-slot');completionSlot.dataset.deskCompletionSlot='';
 const leanScope=el('details',null,'sl-method sl-lean-scope');leanScope.hidden=true;
 const betaSchedule=el('p','Beta preview · planned daily edition at 6 a.m. Pacific. New-edition alerts aren’t live yet.','sl-fine');betaSchedule.hidden=true;
 const customInfo=el('p','Planned paid option: choose a different sport, market type or time window for a fresh paper simulation, including NFL player props. You’ll see the price before you run it. Custom runs aren’t open yet.','sl-help');customInfo.hidden=true;
 form.append(customInfo,betaSchedule);
 function renderLeanScope(packet){
  leanScope.replaceChildren();
  const cover=packet?.coverage;
  leanScope.hidden=cover?.universe!=='desk-lean-daily-v1'||!cover.byLeagueAndKind;
  if(leanScope.hidden)return;
  const names={nba:'NBA',nfl:'NFL',ncaab:'College basketball',ncaaf:'College football'},kinds={Teams:'straight-up',Spreads:'main spread','Player props':'player prop'};
  const list=el('ul');
  for(const [key,row] of Object.entries(cover.byLeagueAndKind)){
   const [league,kind]=key.split(':');
   if(!Object.hasOwn(names,league)||!Object.hasOwn(kinds,kind)||!Number.isSafeInteger(row?.selected)||row.selected<1)continue;
   list.append(el('li',names[league]+': '+row.selected+' '+kinds[kind]+' '+(row.selected===1?'market':'markets')));
  }
  const summary=Number.isSafeInteger(cover.shortlistMarkets)?'What this simulation used · '+cover.shortlistMarkets+' markets':'What this simulation used';
  leanScope.append(el('summary',summary),el('p','A shortlist of eligible pregame markets, not the whole board. Unverified lines and unavailable quotes are skipped. Nothing is wagered.','sl-fine'),list);
  if(!cover.byLeagueAndKind['nfl:Player props']?.selected)leanScope.append(el('p','NFL player props are supported when matched to a pregame fixture, player evidence and an available quote. None made this snapshot.','sl-fine'));
  if(typeof packet.createdAt==='string'&&Number.isFinite(Date.parse(packet.createdAt)))leanScope.append(el('p','Snapshot: '+time(packet.createdAt)+'.','sl-fine'));
  if(cover.windowHours===72&&Number.isFinite(Date.parse(cover.windowEndsAt)))leanScope.append(el('p','Next 72 hours at capture · games starting by '+time(cover.windowEndsAt)+'.','sl-fine'));

  const markets=new Map();
  for(const q of packet.quotes||[]){
   if(!q?.marketId||typeof q.question!=='string'||!q.question||markets.has(q.marketId))continue;
   markets.set(q.marketId,q);
   if(markets.size===32)break;
  }
  if(markets.size){
   const detail=el('details'),items=el('ul');
   detail.append(el('summary',markets.size===cover.shortlistMarkets?'See the exact markets':'See the available market details'));
   for(const q of markets.values()){
    const row=el('li',q.question);
    if(typeof q.startsAt==='string'&&Number.isFinite(Date.parse(q.startsAt)))row.append(el('span',' · '+time(q.startsAt),'sl-fine'));
    items.append(row);
   }
   detail.append(items);leanScope.append(detail);
  }
 }
 const historyArea=el('details',null,'sl-history');historyArea.append(el('summary','Saved scenarios on this browser'));const historyList=el('div');historyArea.append(historyList);
 const method=el('details',null,'sl-method');method.append(el('summary','How to read this simulation'));
 const methodText=el('div');methodText.append(el('p','The percentage beside each profile is its all-time graded game-pick win rate from Track Record. Pending picks, ties and voids are excluded. It is separate from the estimated return of this scenario. A best available pick can stay on the watchlist with a PASS decision and zero dollars allocated.'));
 methodText.append(el('p','Each Anchor starts with the same hypothetical bankroll and can split it across up to three positions or hold cash. Their plans are alternatives; $100 does not become $500. They receive no other Anchor’s answer.'));
 methodText.append(el('p','Each run discovers current Polymarket international markets and fresh order books when it starts. Pregame only, at least three minutes before the listed start. Each run reads resting asks directly from Polymarket. The read time is separate from the last order-book state change: an unchanged book can still be available. A missing exit bid or wide spread is shown as a liquidity risk and does not discard a valid ask. Crossed/malformed books, unavailable asks, unknown fees, unmatched evidence and insufficient minimum-size depth cannot fund a recommendation. Paper fills use the full visible ask depth. Weighted prices, slippage, fees and minimum order size determine how much of the bankroll can actually be allocated. Upcoming events are paginated across the selected leagues, including separate NFL player-prop events. Every eligible market receives a price check. Every executable, evidence-linked option is supplied to each Anchor in a compact board, split only when model context limits require it. Each Anchor returns its own best candidates and betting plan; the comparison does not generate an individual probability estimate for every row. No volume-based shortlist removes available options from the board. Coverage, unavailable contracts and provider usage are shown. Earlier runs retain their original batch workflow.'));
 methodText.append(el('p','Profit if a pick wins = settlement payout − all-in cost. ROI if win divides that profit by the all-in bet cost. Expected profit = model win probability × settlement payout − all-in cost. Expected bet ROI divides expected profit by the money bet; expected bankroll return divides it by the full starting bankroll, including cash. A pass has no bet ROI. Fees and depth are included. Probabilities are subjective model estimates, not calibrated forecasts. “If all win” is a payoff scenario, not a prediction. Open positions are never shown as realized returns.'));
 methodText.append(el('p','Each Anchor receives the same dated evidence and works independently. This includes fixture, roster, injury and game-log evidence; matched NFL workload and opponent history from nflverse; applicable venue forecasts from NWS or MET Norway; and matched official headline context when available. Independent sportsbook references are included only when connected and exactly matched. Source coverage is shown above. A matched recorded appearance can support review; samples under five games are explicitly flagged as small, and models may pass when uncertainty is too high. Historical workload and headline context do not confirm participation. Missing evidence remains explicit. Returns use the captured fill, fees and timestamp.'));
 methodText.append(link('Polymarket fee documentation','https://docs.polymarket.com/trading/fees.md'));method.append(methodText);
 const foot=el('footer',null,'sl-foot');foot.append(el('span','SCENARIO BETTING · NO REAL WAGERS'),link('The Desk','https://watchthedesk.com'));
 const feedback=el('section',null,'sl-setup');feedback.hidden=true;
 root.append(hero,form,leanScope,tools,searchSummary,completionSlot,cards,previewPicks,feedback,marketArea,historyArea,method,foot);
 root.deskScenarioPreview=fixture=>{clearTimeout(poll);current={...fixture,readOnly:true,_preview:true,_activityReceivedAt:Date.now()};render();notice.textContent='Interface preview · fixture progress only. No provider request was sent.';};
 const elapsedTimer=setInterval(()=>{if(root.isConnected===false){clearInterval(elapsedTimer);return;}for(const node of root.querySelectorAll('.sl-activity-elapsed[data-running="true"]'))node.textContent=elapsedLabel(Number(node.dataset.elapsedMs)+Math.max(0,Date.now()-Number(node.dataset.elapsedAt)));},1000);
 window.addEventListener('pagehide',()=>clearInterval(elapsedTimer),{once:true});
 async function recordDemand(event,id){
  const r=await fetch('/api/desk-scenario/demand',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify(id?{event,id}:{event})});
  if(!r.ok)throw Error('Could not save feedback. Please try again.');
 }
 function observeDemand(){
  if(viewRecorded||viewObserver||!demandPilot||typeof IntersectionObserver!=='function')return;
  viewObserver=new IntersectionObserver(entries=>{
   if(viewRecorded||document.visibilityState!=='visible'||!entries.some(e=>e.intersectionRatio>=0.35))return;
   viewRecorded=true;viewObserver.disconnect();viewObserver=null;
   recordDemand('view').catch(()=>{viewRecorded=false});
  },{threshold:0.35});
  viewObserver.observe(title);
 }
 function renderFeedback(){
  feedback.hidden=true;feedback.replaceChildren();
  if(!demandPilot||!(Date.parse(current?.createdAt)>=demandSince)||current?.source!=='live-api'||current.readOnly||current.status!=='completed'||current.results.filter(r=>acceptedResult(r,current)).length!==5)return;
  const id=current.id;feedback.hidden=false;
  if(interestedRuns.has(id)){feedback.append(el('p','Thanks for the feedback. Nothing was purchased.'));return}
  const status=el('p','');status.setAttribute('role','status');
  let vote;vote=button('I’d pay $4.99 for two runs',async()=>{
   vote.disabled=true;
   try{await recordDemand('interest',id);interestedRuns.add(id);if(current?.id===id)renderFeedback()}
   catch(e){status.textContent=e.message;vote.disabled=false}
  },'sl-secondary');
  feedback.append(el('h3','Would you pay for fresh custom runs?'),el('p','We’re considering two fresh paper simulations for $4.99. This is an interest check, not a purchase. No account, payment, or email required.'),vote,status);
 }
 function metric(label,value,cls){const d=el('div');d.append(el('dt',label),el('dd',value,cls));return d}
 function render(){
  thinking.hidden=!showTerminalPrompt(current,Date.now()<foregroundUntil);
  stopButton.hidden=!(current?.id&&current.pipeline&&!current.readOnly&&current.status!=='completed'&&current.status!=='dispatch_failed');
  renderFeedback();
  if(current?.packet?.coverage)renderSources(current.packet.coverage.sources||[],true);
  else if(current?.status==='starting')renderSources(configuredSources);
  const sharedPacket=current?.packet||current?.results?.find(r=>r.packet)?.packet,coverage=sharedPacket?.coverage;searchSummary.textContent=coverage?coverageSummary({...coverage,marketsScreened:coverage.marketsScreened??sharedPacket.marketsScanned},current.status):'';
  renderLeanScope(sharedPacket);
  if(!invitePreview)method.hidden=!leanScope.hidden;
  shareButton.disabled=!current||current.status!=='completed'||current.readOnly||current.source!=='live-api';cards.replaceChildren();
  for(const a of anchors){const saved=current?.results?.find(r=>r.id===a.id),r=saved?.status==='complete'&&!acceptedResult(saved,current)?{...saved,status:'selection_unconfirmed',message:'This earlier report did not confirm the exact question and outcome in its answer. Its probability and ROI are withheld. Start a new simulation for confirmed selection labels.'}:saved,activity=activityView(current,a.id),card=el('article',null,'sl-card'+(activity?.running?' sl-card-live':''));card.style.setProperty('--anchor',a.color);if(activity)card.style.setProperty('--activity-offset',-(activity.elapsed%5000)+'ms');
   const head=el('header'),badge=el('span',a.name[0],'sl-avatar'),name=el('div',null,'sl-profile');name.append(el('h3',a.name),el('span',a.provider));const quality=r?.receipt?.qualityPolicy||current?.progress?.reviews?.[a.id]?.activity?.qualityPolicy||(!current||coverage?.qualityProfile===configuredPolicies.get(a.id)?.qualityProfile?configuredPolicies.get(a.id):null);if(quality?.model&&quality.requestedEffort)name.append(el('small',quality.model+' · '+quality.requestedEffort+' reasoning','sl-model-label'));head.append(badge,name);
   const record=window.deskTrackRecord?.forAnchor(a.id),win=link(record?.count?record.displayRate+' wins':'— wins','#track-record','sl-win-rate');
   win.append(el('small',record?.count?record.wl+' · game picks':'Game picks · ungraded'));
   win.setAttribute('aria-label',a.name+' all-time game-pick win rate: '+(record?.count?record.displayRate+', '+record.wl+' wins–losses':'not yet graded'));
   head.append(win);card.append(head);
   const entry=coverage?.universe==='desk-lean-daily-v1'&&r?.status==='complete'&&r.paperEntry?.kind==='required_paper_bet'&&r.paperEntry.recommendation===false?r.paperEntry:null;
   const status=r?.status==='complete'?(r.ballot.decision==='pass'?'HOLD CASH':'ALLOCATE'):r?.status==='selection_unconfirmed'?'LABELS UNCONFIRMED':r?.status==='coverage_incomplete'?'INCOMPLETE':r?.status==='error'?'UNAVAILABLE':r?.status==='rejected'?'BALLOT HELD':r?.status==='quotes_only'?'QUOTES ONLY':r?.status==='not_connected'?'NOT CONNECTED':r?.status==='expired'?'QUOTE EXPIRED':r?.status==='no_markets'?'NO MARKETS':r?.status==='no_evidence'?'NO EVIDENCE':current&&current.status!=='completed'?'ANALYZING':'READY';
   const state=el('div',null,'sl-card-state');state.append(el('span',r?.status==='complete'?'Analysis complete':activity?.running?activity.stage==='capture'?'Capturing the market':activity.stage==='prepare'?'Preparing all options':activity.stage==='queued'?'Queued for provider':activity.stage==='final'?'Final comparison':'Provider analysis':status,'sl-status'));if(r?.status==='complete')state.append(el('strong',entry?'REQUIRED PAPER BET · '+usd(entry.stake):r.ballot.decision==='pass'?'PASS · $0 bet':'BET · '+usd(r.ballot.staked),'sl-action'));else if(activity?.running)state.append(el('span',activity.stage==='queued'?'QUEUED':'LIVE','sl-activity-live-label'));card.append(state);
   if(activity?.running)card.append(activityPanel(activity,a));
   if(r?.status==='complete'){
    if(r.reviewCoverage)card.append(el('p',coverage?.modelReviewMode==='global-ballot-v1'?`${knownCount(r.reviewCoverage.modelSuppliedMarkets??r.reviewCoverage.providedMarkets)} markets supplied across ${knownCount(current.progress?.reviews?.[a.id]?.total)} complete-board inputs. The returned plan contains this Anchor’s chosen positions.`:`${r.reviewCoverage.reviewedMarkets} markets evaluated across ${r.reviewCoverage.batches} independent batches before the final comparison.`,'sl-pass-context'));
    const b=r.ballot,pick=b.bestPick,returns=planReturns(b,current.options.stake),stats=el('dl',null,'sl-stats');if(r.quoteNotice)card.append(el('p',r.quoteNotice,'sl-quote-notice'));
    if(pick){const feature=el('div',null,'sl-best-pick');feature.append(el('p','BEST AVAILABLE PICK','sl-kicker'),el('h4',pick.quote.prop?pick.quote.prop.playerName:pick.quote.outcome),el('p',pick.quote.question,'sl-matchup'));
     if(pick.quote.prop)feature.append(el('p',marketOutcome(pick.quote),'sl-outcome'));
     const price=(pick.quote.book.ask*100).toFixed(1)+'¢',prob=pick.probability===null?'Probability not estimated':(pick.probability*100).toFixed(1)+'% model probability';
     feature.append(el('p',price+' ask · '+prob,'sl-pick-meta'),el('p',pick.reason,'sl-best-reason'));
     const funded=b.plays.find(p=>p.tokenId===pick.tokenId)??(entry?.tokenId===pick.tokenId?entry:null),scenario=payoffFor(funded?.fill??pick.quote.preview,funded?.probability??pick.probability);
     if(scenario){const upside=el('section',null,'sl-return-scenario');upside.append(el('p',`${funded?usd(scenario.spent)+' allocated to this pick':'Hypothetical '+usd(scenario.spent)+' on this pick'} · if it wins`,'sl-fine'));
      const nums=el('dl',null,'sl-upside-stats');nums.append(metric('Total returned',usd(scenario.payout)),metric('Net profit',usd(scenario.winProfit)),metric('ROI if win',pct(scenario.winRoi)));upside.append(nums);
      upside.append(el('p',`Break-even win probability: ${(scenario.breakEven*100).toFixed(1)}% after fees.`,'sl-fine'));
      upside.append(el('p',scenario.expectedRoi===null?'Expected ROI is not estimated: no model win probability was supplied.':`Model expected ROI on this pick: ${pct(scenario.expectedRoi)}. This weights winning and losing outcomes.`,'sl-fine'));feature.append(upside);
     }else feature.append(el('p','Not enough captured depth to price the full bankroll on this pick.','sl-fine'));
     if(entry)feature.append(el('p','Required for the paper contest · the Anchor did not endorse the edge','sl-watchlist'));
     else if(b.decision==='pass')feature.append(el('p','Watchlist only · no paper stake','sl-watchlist'));
     const url=safeURL(pick.quote.url);if(url)feature.append(link('View market',url));const researchURL=(pick.sources||[]).find(u=>u.includes('espn.com')&&u.includes('gamelog'));if(researchURL&&safeURL(researchURL))feature.append(link('Player game log',researchURL,'sl-research-source'));card.append(feature);
    }else if(b.decision==='pass')card.append(el('p','No best pick was filed in this historical run.','sl-reason'));
    if(entry){
     const cash=current.options.stake-entry.fill.spent;
     stats.append(metric('Paper bet',usd(entry.fill.spent)),metric('Cash held',usd(cash)),metric('Projected bet ROI',Number.isFinite(entry.expectedRoi)?pct(entry.expectedRoi):'Not estimated'));card.append(stats);
     card.append(el('p',b.reason,'sl-reason'));
    }else{
    stats.append(metric('Paper bet',usd(returns?.spent??b.staked)),metric('Cash held',usd(returns?.cash??b.cash)),metric('Expected bet ROI',returns?.betRoi==null?'—':pct(returns.betRoi),returns?.betRoi>0?'sl-positive':''));card.append(stats);
    if(b.decision==='pass'){
     const c=(r.packet||sharedPacket)?.coverage,scope=c?(current?.pipeline?c.modelReviewMode==='global-ballot-v1'?`${r.reviewCoverage?.modelSuppliedMarkets??r.reviewCoverage?.providedMarkets??c.modelSuppliedMarkets} executable, evidence-linked markets supplied for comparison after checking ${c.eligibleMarkets} eligible markets. `:`${r.reviewCoverage?.reviewedMarkets??c.modelReviewedMarkets} executable, evidence-linked markets evaluated after checking ${c.eligibleMarkets} eligible markets. `:`${c.selectedMarkets} markets reviewed out of ${c.eligibleMarkets} eligible in the sampled events. `):'';
     card.append(el('p','WHY HOLD CASH?','sl-pass-label'),el('p',b.reason,'sl-reason'),el('p',scope+(current?.pipeline?'This pass applies to the captured market universe, with unavailable contracts listed below. ':'This pass applies to the reviewed sample. ')+((r.reviewCoverage?.byType?.['Player props']?.modelSupplied??c?.byType?.['Player props']?.modelSupplied??c?.byType?.['Player props']?.selected??0)>0?`${r.reviewCoverage?.byType?.['Player props']?.modelSupplied??c.byType['Player props'].modelSupplied??c.byType['Player props'].selected} matched player-prop markets were included.`:'No matched player props were reviewed for this filter and evidence snapshot.'),'sl-pass-context'),el('p',`${usd(returns?.cash??b.cash)} stays in cash. No bet ROI applies; this plan’s bankroll change is $0 (0%).`,'sl-bankroll-note'));
    }else{
     card.append(el('p',returns?.expectedProfit==null?'Expected bankroll return is unavailable.':`Model expected net profit: ${usd(returns.expectedProfit)} · ${pct(returns.bankrollRoi)} of the starting bankroll. Cash held is included.`,'sl-bankroll-note'),el('p',b.reason,'sl-reason'));
    }
    }
    const detail=el('details',null,'sl-allocation-details');detail.append(el('summary','Full analysis'+(b.plays.length?' & allocations':'')));
    for(const p of b.plays){const block=el('div',null,'sl-pick');block.append(el('span',p.quote.kind,'sl-kicker'),el('h4',p.quote.question),el('p',marketOutcome(p.quote),'sl-outcome'));
     const nums=el('dl',null,'sl-pick-stats');nums.append(metric('Allocation',usd(p.stake)),metric('Model probability',(p.probability*100).toFixed(1)+'%'),metric('Estimated profit',usd(p.expectedProfit)));block.append(nums,el('p',p.reason),el('p','Risk: '+p.risk,'sl-risk'));
     const payoff=el('p',`If it wins: ${usd(p.fill.payout)} returned, ${usd(p.fill.winProfit)} net profit (${pct(p.fill.winProfit/p.fill.spent)} ROI on the bet) · If it loses: ${usd(p.fill.loss)} net. Fees: ${usd(p.fill.fees)}.`,'sl-fine');block.append(payoff);const url=safeURL(p.quote.url);if(url)block.append(link('Market and resolution rules',url));detail.append(block);
    }
    detail.append(el('p','Portfolio risk: '+b.risk,'sl-risk'));card.append(detail);
   }else{
    const progress=current?.progress?.reviews?.[a.id];if(!activity?.running)card.append(el('p',r?.message||'Ready to find a best pick and decide what to bet.','sl-empty'));
    const batchIssues=current?.progress?.reviews?.[a.id]?.issues||[];if(batchIssues.length){if(!activity?.running&&batchIssues[0].message!==r?.message)card.append(el('p',batchIssues[0].message,'sl-empty'));const detail=el('details',null,'sl-allocation-details');detail.append(el('summary','Incomplete analysis batches'));for(const issue of batchIssues)detail.append(el('p',issue.message,'sl-fine'));card.append(detail);if(!current.readOnly)card.append(button(batchIssues.some(issue=>issue.canRetryPlanning)?'Retry input sizing':'Retry missing analysis',async()=>{try{const response=await fetch('/api/desk-scenario/retry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:current.id,anchor:a.id})});const d=await response.json();if(!response.ok)throw Error(d.error);current.status='analyzing';current.results=current.results.filter(r=>r.id!==a.id);run.disabled=true;clearTimeout(poll);viewGeneration++;foregroundUntil=Date.now()+FOREGROUND_WAIT_MS;poll=setTimeout(tick,10);notice.textContent=d.replanning?`Preparing a new complete input for ${a.name}. Its first provider analysis starts after input sizing passes.`:`Retrying ${d.retriedBatches} incomplete batches for ${a.name}; completed analysis is retained.`}catch(e){notice.textContent=e.message}},'sl-export'));}
   if(r?.packet)card.append(el('p',`${r.packet.quotes.length} fresh outcomes · ${r.packet.marketsScanned} markets screened`,'sl-fine'));
   }
   if(r?.receipt){const d=el('details',null,'sl-receipt');d.append(el('summary','Analysis receipt'));d.append(el('p',`Served model: ${r.receipt.servedModel}`),el('p',`Sent ${time(r.receipt.sentAt)}`),el('p',`Received ${time(r.receipt.receivedAt)}`),el('p',`Response: ${r.receipt.responseId}`));card.append(d)}
   if(activity&&!activity.running&&(activityCount(activity.usage.receipts)>0||activityCount(activity.usage.totalTokens)!==null)){const detail=el('details',null,'sl-receipt sl-activity-receipt');detail.append(el('summary','Run activity · '+elapsedLabel(activity.elapsed)),activityPanel(activity,a));card.append(detail);}
   cards.append(card);
  }
  const reportState={id:current?.id||null,status:current?.status||null,readOnly:!!current?.readOnly,source:current?.source||null,slot:completionSlot};root.deskScenarioState=reportState;root.dispatchEvent(new CustomEvent('desk-scenario:state',{detail:reportState}));
  marketArea.replaceChildren();const packet=sharedPacket;
  if(packet){marketArea.append(el('h2','The market at this run'),el('p',`${packet.venue} · captured ${time(packet.createdAt)}. Each Anchor receives the same decision snapshot.`,'sl-fine'));
   if(packet.evidence?.length){const observed=packet.evidence.map(e=>e.observedAt).filter(Boolean).sort()[0];if(observed)marketArea.append(el('p','Team evidence observed '+time(observed)+(current.source==='saved-preview'?'. Market prices are historical.':'. Market prices are fetched for this request.'),'sl-fine'));}
   if(packet.coverage){const c=packet.coverage,coverage=el('dl',null,'sl-coverage');coverage.append(metric('Events inspected',knownCount(c.eventsScanned)),metric('Markets screened',knownCount(c.marketsScreened??packet.marketsScanned)),metric('Markets with available asks',knownCount(c.quotedMarkets??c.selectedMarkets)),metric(c.modelReviewMode==='global-ballot-v1'?'Supplied to all five':'Model-reviewed by all five',knownCount(c.modelReviewMode==='global-ballot-v1'?c.modelSuppliedMarkets:c.modelReviewedMarkets??c.selectedMarkets)),metric('Unavailable under checks',knownCount(c.ruleAssessedMarkets)),metric(c.modelReviewMode==='global-ballot-v1'?'Awaiting complete input':'Still awaiting assessment',knownCount(c.modelReviewMode==='global-ballot-v1'?Math.max(0,(c.eligibleMarkets||0)-(c.modelSuppliedMarkets||0)-(c.unavailableMarkets??c.ruleAssessedMarkets??0)):c.unassessedMarkets)),metric(c.modelReviewMode==='global-ballot-v1'?'Player props supplied':'Player props model-reviewed',knownCount(c.modelReviewMode==='global-ballot-v1'?c.byType?.['Player props']?.modelSupplied:c.byType?.['Player props']?.modelReviewed??(current.status==='completed'&&c.universeComplete?c.byType?.['Player props']?.selected:null))),metric('Player profiles',knownCount(c.playerProfiles)));marketArea.append(coverage,el('p',c.scope+' · '+(c.discoveryComplete?'Discovery pagination completed for the selected leagues and window. ':'Discovery is partial. ')+`Excluded rule conflicts: ${c.ruleConflicts??0}; props missing required evidence: ${c.propsMissingEvidence??0}. Only recorded coverage is shown. Supplying an option does not mean an individual probability was returned for it. Model estimates are subjective; returns are not guaranteed.`,'sl-fine'));}
   if(packet.coverage?.byType){const c=packet.coverage,wrap=el('div',null,'sl-table-wrap'),table=el('table'),head=el('tr');['Market type','Eligible',c.modelReviewMode==='global-ballot-v1'?'Supplied to all five':'Model-reviewed by all five','Unavailable under checks',c.modelReviewMode==='global-ballot-v1'?'Awaiting complete input':'Awaiting assessment'].forEach(label=>head.append(el('th',label)));const thead=el('thead');thead.append(head);table.append(thead);const body=el('tbody');for(const [type,counts] of Object.entries(packet.coverage.byType)){const row=el('tr');[type,knownCount(counts.eligible),knownCount(c.modelReviewMode==='global-ballot-v1'?counts.modelSupplied:counts.modelReviewed),knownCount(counts.ruleAssessed),c.modelReviewMode==='global-ballot-v1'?knownCount(Math.max(0,counts.eligible-(counts.modelSupplied||0)-(counts.ruleAssessed||0))):Number.isInteger(counts.assessed)?knownCount(Math.max(0,counts.eligible-counts.assessed)):'—'].forEach(value=>row.append(el('td',value)));body.append(row)}table.append(body);wrap.append(table);marketArea.append(wrap)}
   if(packet.coverage?.captureExclusions){const exclusions=el('details',null,'sl-allocation-details');exclusions.append(el('summary','Execution and evidence gaps'));for(const [reason,count] of Object.entries(packet.coverage.captureExclusions))exclusions.append(el('p',reason.replaceAll('_',' ')+': '+count,'sl-fine'));marketArea.append(exclusions)}
   if(packet.coverage?.exclusions){const d=el('details',null,'sl-allocation-details');d.append(el('summary','Discovery filters and unsupported contracts'));for(const [reason,count] of Object.entries(packet.coverage.exclusions))if(count)d.append(el('p',reason.replaceAll('_',' ')+': '+count,'sl-fine'));for(const [type,count] of Object.entries(packet.coverage.unsupportedMarketTypes||{}))if(count)d.append(el('p','Unsupported contract type '+type.replaceAll('_',' ')+': '+count,'sl-fine'));marketArea.append(d)}
   const wrap=el('div',null,'sl-table-wrap'),table=el('table'),thead=el('thead'),tr=el('tr');['Market / outcome','Type','Best ask','All-in for bankroll','If it wins'].forEach(x=>tr.append(el('th',x)));thead.append(tr);table.append(thead);const tbody=el('tbody');
   for(const q of packet.quotes.slice(0,24)){const row=el('tr'),name=el('td'),url=safeURL(q.url);name.append(url?link(q.question,url):el('span',q.question),el('small',q.outcome));row.append(name,el('td',q.kind),el('td',(q.book.ask*100).toFixed(1)+'¢'),el('td',q.preview?(q.preview.breakEven*100).toFixed(1)+'¢ / share':'Insufficient depth'),el('td',q.preview?usd(q.preview.payout):'—'));tbody.append(row)}table.append(tbody);wrap.append(table);marketArea.append(wrap)}
 }
 function renderHistory(){historyList.replaceChildren();if(!history.length)historyList.append(el('p','Completed runs stay on this browser. Share predictions to keep a link.','sl-fine'));for(const r of history){historyList.append(button(`${usd(r.options.stake)} · ${time(r.createdAt)} · ${r.results.filter(x=>acceptedResult(x,r)).length}/5 decisions`,()=>{clearTimeout(poll);viewGeneration++;foregroundUntil=0;current=r;render();notice.textContent='Saved snapshot — quotes are historical. Run again for current markets.'},'sl-history-item'))}}
 function remember(){if(!current||current.readOnly)return;history=[current,...history.filter(x=>x.id!==current.id)].slice(0,15);try{localStorage.setItem('desk-scenarios-v1',JSON.stringify(history))}catch{notice.textContent+=' Browser storage is unavailable; share predictions to keep a link.'}renderHistory()}
 function detachSharedSnapshot(){const url=new URL(window.location.href);if(url.searchParams.has('scenario')){url.searchParams.delete('scenario');window.history.replaceState(null,'',url.href)}}
 async function tick(){if(!current||['completed','dispatch_failed'].includes(current.status)||current._preview)return;const id=current.id,generation=viewGeneration;try{
  const remaining=foregroundUntil-Date.now(),timeout=remaining>0?Math.max(1,Math.min(8000,remaining)):8000;
  const {response:r,data:d}=await timedScenarioFetch('/api/desk-scenario?id='+encodeURIComponent(id),{cache:'no-store'},timeout);
  if(current?.id!==id||viewGeneration!==generation)return;if(!r.ok)throw Error(d.error||'Run status unavailable.');current={...d,_activityReceivedAt:Date.now()};if(d.ready&&d.status!=='completed')startAnalyses(d.id);render();notice.replaceChildren(el('span',`${usd(d.options.stake)} · requested ${time(d.createdAt)} · ${d.results.filter(r=>acceptedResult(r,d)).length}/5 accepted decisions · ${d.results.length}/5 responses · ${d.status==='completed'?'Run finished':d.pipeline?(d.progress?.phase==='capture'?`Checking every market for current prices (${d.progress.capture.done}/${d.progress.capture.total} batches).`:'Each Anchor is reviewing the captured market. Follow its batches and provider receipts below.'):d.status==='queued'?'Waiting for an analysis worker. Markets are captured when each job starts.':'Anchors are independently analyzing fresh markets.'}`));if(d.error)notice.append(el('p',d.error));
  if(d.status==='completed'&&d.progress?.globalPlan?.status==='error'&&d.progress?.capture?.failed>0){
   notice.replaceChildren(el('span','One or more live price checks did not finish. No Anchor analysis started for this comparison. No old quotes were used.'));
  }
  if(['completed','dispatch_failed'].includes(d.status)){clearTimeout(poll);poll=null;run.disabled=!connected;run.textContent='Simulate';remember();if(d.results.length<5)notice.append(el('p','Some Anchors did not return a result. Their cards show the available status; no decision was assumed.'));return}}catch(e){if(current?.id!==id||viewGeneration!==generation)return;notice.textContent=e.name==='AbortError'?'The status check timed out.':e.message+' Checking again; no duplicate run will be sent.'}
  if(Date.now()>=foregroundUntil){
   const n=current.results?.filter(r=>acceptedResult(r,current)).length||0;
   run.textContent='Waiting in background';thinking.hidden=true;
   notice.replaceChildren(el('span',n?`Showing ${n} of 5 confirmed decisions. Remaining reports will appear automatically. `:'The run is still processing. Reports will appear automatically. '),button('Check status',()=>{foregroundUntil=Date.now()+FOREGROUND_WAIT_MS;thinking.hidden=!showTerminalPrompt(current,true);clearTimeout(poll);void tick();},'sl-secondary'));
   poll=setTimeout(tick,BACKGROUND_POLL_MS);
   return;
  }
  poll=setTimeout(tick,Math.min(foregroundUntil-Date.now(),(current?.packet?.coverage?.eligibleMarkets||0)>2000?5000:2500));
 }
 form.addEventListener('submit',async e=>{e.preventDefault();if(invitePreview){if(previewUsed){showInvite(true);return}await runPreview();return}const stake=parseStake(command.value);if(stake===null){notice.textContent='Enter an amount from $1 to $10,000, for example “bet 100 dollars”.';return}if(hostedAction){if(hostedAction.signInURL)window.location.assign(hostedAction.signInURL);else notice.textContent=hostedAction.message;return}if(!connected){if(hostedPilot){notice.textContent='The Desk APIs are not ready. No sign-in is required.';return}window.location.assign(operatorURL({stake,hours:Number(hours.value),kind:kind.value,league:league.value}));return}detachSharedSnapshot();run.disabled=true;run.textContent='Starting…';notice.textContent='Searching team and player-prop markets, checking current prices and matching sports evidence.';
  const previous=current,options={stake,hours:Number(hours.value),kind:kind.value,league:league.value};clearTimeout(poll);viewGeneration++;foregroundUntil=Date.now()+FOREGROUND_WAIT_MS;current={id:null,status:'starting',createdAt:new Date().toISOString(),results:[],options};render();
  try{const {response:r,data:d}=await timedScenarioFetch('/api/desk-scenario',{method:'POST',headers:{'Content-Type':'application/json','X-Desk-Scenario':document.querySelector('meta[name="desk-scenario-session"]')?.content||''},body:JSON.stringify({...options,...(hostedPilot?{requestId:pendingRequestId||(pendingRequestId=crypto.randomUUID())}:{})})},20000);if(!r.ok){if(d.runId){pendingRequestId=null;current={...(await timedScenarioFetch('/api/desk-scenario?id='+encodeURIComponent(d.runId),{cache:'no-store'})).data,_activityReceivedAt:Date.now()};render();poll=setTimeout(tick,1000);return}pendingRequestId=null;if(r.status===429&&d.code==='pilot_capacity'){current=previous;render();if(showCapacity(d.retryAt))return;}throw Error(d.error||'Could not start this run.')}pendingRequestId=null;current={...d,_activityReceivedAt:Date.now()};render();remember();if(hostedPilot)startAnalyses(d.id);run.textContent='Analyzing…';clearTimeout(poll);poll=setTimeout(tick,1000)}catch(e){current=previous;render();notice.textContent=e.name==='AbortError'?'The start could not be confirmed. Refresh to check for the same run; no duplicate request was sent.':e.message;notice.focus({preventScroll:true});notice.scrollIntoView({block:'nearest'});run.disabled=!connected;run.textContent='Simulate'}
 });
 render();renderHistory();
 function operatorHandoff(){
  connected=false;indicator.textContent='Continue in the operator desk';run.disabled=false;run.textContent='Open operator desk';
  const setup=el('div',null,'sl-setup');setup.append(el('p','Your live provider connections run through the operator desk on this computer. Continue with the button above; your bankroll and filters will carry over.'));
  const details=el('details');details.append(el('summary','If the operator desk is not running'),el('p','Start it from the watchthedesk project:'),el('code','node scripts/desk-scenario-server.mjs'));setup.append(details);form.after(setup);
 }
 function showCapacity(retryAt){
  const retry=Date.parse(retryAt);if(!Number.isFinite(retry))return false;
  const stamp=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(retry);
  capacityNotice=true;indicator.textContent='Public pilot at capacity';run.disabled=true;run.textContent='At capacity';
  notice.replaceChildren(el('span',`No new analysis started. Next estimated opening: ${stamp}. `),button('View past test',()=>example.click(),'sl-secondary'));
  clearTimeout(capacityTimer);capacityTimer=setTimeout(loadConfig,Math.max(15000,Math.min(86460000,retry-Date.now()+1000)));
  return true;
 }
 const invite=el('form',null,'sl-console sl-invite');invite.hidden=true;
 const inviteTitle=el('h2','More simulations are invite-only');inviteTitle.tabIndex=-1;
 const inviteLabel=el('label','Email address','sl-label');inviteLabel.htmlFor='sl-invite-email';
 const inviteEmail=el('input');inviteEmail.id='sl-invite-email';inviteEmail.name='email';inviteEmail.type='email';inviteEmail.autocomplete='email';inviteEmail.required=true;inviteEmail.maxLength=254;inviteEmail.placeholder='you@example.com';
 const inviteButton=el('button','Notify me','sl-run');inviteButton.type='submit';
 const inviteRow=el('div',null,'sl-command');inviteRow.append(inviteEmail,inviteButton);
 const inviteStatus=el('p','','sl-notice');inviteStatus.setAttribute('role','status');inviteStatus.setAttribute('aria-live','polite');
 invite.append(inviteTitle,el('p','Leave your email and we’ll let you know if you get access. This won’t sign you up for the newsletter.','sl-help'),inviteLabel,inviteRow,inviteStatus);
 form.after(invite);
 invite.addEventListener('submit',async event=>{
  event.preventDefault();inviteButton.disabled=true;inviteStatus.textContent='Saving your request…';
  try{
   const {response,data}=await timedScenarioFetch('/api/desk-scenario/invite-list',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:inviteEmail.value,consent:'simulator-access-notice-v1'})});
   if(!response.ok||!data.saved)throw Error(data.error||'Could not save your request.');
   inviteStatus.textContent=data.message;inviteEmail.value='';inviteRow.hidden=true;inviteLabel.hidden=true;
  }catch(error){inviteStatus.textContent=error.name==='AbortError'?'The request could not be confirmed. You can safely retry.':error.message;inviteButton.disabled=false}
 });
 function showInvite(focus=false){
  invite.hidden=false;run.disabled=false;run.textContent='Request early access';
  indicator.textContent='Invite-only · one preview per browser';
  if(focus){inviteLabel.hidden?inviteTitle.focus():inviteEmail.focus({preventScroll:true});invite.scrollIntoView({block:'nearest'});}
 }
 let previewDataPromise=null;
 async function previewData(){
  if(!previewDataPromise)previewDataPromise=(async()=>{
   const {response,data}=await timedScenarioFetch('/desk-scenario-example.json',{cache:'no-store'});
   if(!response.ok||data.status!=='completed'||data.results?.length!==5||!anchors.every(a=>data.results.some(x=>x.id===a.id&&x.status==='complete')))throw Error('The saved preview is temporarily unavailable. Try again shortly.');
   return {...data,readOnly:true,source:'saved-preview'};
  })().catch(error=>{previewDataPromise=null;throw error});
  return previewDataPromise;
 }
 async function showFiledPicks(){
  previewPicks.hidden=false;previewPicks.replaceChildren(el('p','Loading the published game picks…','sl-fine'));
  try{
   const {response,data}=await timedScenarioFetch('/desk-terminal-picks-v1.json',{cache:'no-store'});
   if(!response.ok||!Array.isArray(data.days))throw Error();
   const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
   const day=data.days.find(x=>x.day===today);
   if(!day?.games?.length)throw Error();
   const list=el('details',null,'sl-method');const count=day.games.reduce((n,g)=>n+(g.picks||[]).filter(x=>x.forecast).length,0);
   list.append(el('summary',`Today’s full board · ${count} filed ${count===1?'pick':'picks'} across ${day.games.length} ${day.games.length===1?'game':'games'}`),el('p','Published game forecasts, separate from the historical simulation above. A missing forecast is never filled in.','sl-fine'));
   for(const g of day.games){
    const item=el('details',null,'sl-method');item.append(el('summary',`${g.away} vs. ${g.home}`));
    for(const a of anchors){const f=g.picks?.find(x=>x.anchor===a.id)?.forecast;
     const score=f?.awayScore!=null&&f?.homeScore!=null?` · ${f.awayScore}–${f.homeScore}`:'';
     const line=el('p');line.append(el('strong',a.name+': '),el('span',f?.team?f.team+score:'No published forecast'));
     if(f?.reason)line.append(el('span',' · '+f.reason));item.append(line);
    }list.append(item);
   }
   previewPicks.replaceChildren(list);
  }catch{previewPicks.replaceChildren(el('p','Today’s picks could not load here.', 'sl-fine'),link('Open the Games board','/#games'))}
 }
 function revealPreview(saved){
  current=saved;render();notice.textContent='Saved $100 NFL preview · five recorded Anchor decisions · captured '+time(saved.createdAt)+'. Historical prices, not live quotes. No new model calls.';
  void showFiledPicks();
 }
 async function runPreview(){
  run.disabled=true;notice.textContent='Opening the saved preview…';
  try{
   const saved=await previewData();
   const {response,data}=await timedScenarioFetch('/api/desk-scenario/invite-preview',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
   if(response.status===409&&data.used){previewUsed=true;showInvite(true);notice.textContent='You’ve used this browser’s free preview. More simulations are invite-only.';return}
   if(!response.ok||!data.preview)throw Error(data.error||'Could not open the preview.');
   previewUsed=true;revealPreview(saved);indicator.textContent='Free preview used';run.textContent='Request early access';
  }catch(error){notice.textContent=error.name==='AbortError'?'Could not confirm the preview. Refresh to recover it.':error.message;}
  finally{run.disabled=false}
 }
 async function setupInvitePreview(){
  invitePreview=true;connected=false;clearTimeout(poll);viewGeneration++;demandPilot=false;
  indicator.textContent='One free preview per browser';run.textContent='Run free preview';run.disabled=true;
  intro.textContent='See how five Anchors used the same $100 paper bankroll. One saved preview is open to everyone; more simulations are invite-only.';
  label.hidden=true;command.hidden=true;command.disabled=true;presets.hidden=true;filters.hidden=true;
  help.textContent='Saved NFL analysis, not live odds. Nothing is wagered and no new model calls are made.';
  timing.hidden=true;sourcePanel.hidden=true;method.hidden=true;example.hidden=true;customInfo.hidden=false;betaSchedule.hidden=false;
  try{
   const {response,data}=await timedScenarioFetch('/api/desk-scenario/invite-preview',{cache:'no-store'});
   if(!response.ok)throw Error(data.error||'Preview status unavailable.');
   previewUsed=data.used===true;
   if(previewUsed){
    showInvite();
    if(!new URLSearchParams(location.search).has('report')&&!new URLSearchParams(location.search).has('scenario')){
     notice.textContent='You’ve used this browser’s free preview. More simulations are invite-only.';
     notice.append(' ',button('Review your preview',async()=>{try{revealPreview(await previewData())}catch(error){notice.textContent=error.message}},'sl-secondary'));
    }
   }else{run.disabled=false;notice.textContent='No email required for the first preview.';}
  }catch(error){notice.textContent=error.message;}
 }
 function publicSetup(d){
  configuredSources=Array.isArray(d.sources)?d.sources:[];configuredPolicies=new Map((d.anchors||[]).map(a=>[a.id,a]));
  renderSources(d.sources);
  hostedPilot=true;backgroundCompute=d.execution==='background-worker';hostedAction=null;connected=d.connected===true;demandPilot=d.demandPilot===true;demandSince=Date.parse(d.demandSince);observeDemand();
  indicator.textContent=connected?'Five agent connections configured':'Connecting the Desk APIs';
  run.disabled=!connected;run.textContent='Simulate';
  help.textContent='No account needed. Five independent API analyses. Default window: next 3 days. Searches NBA, NFL and NHL winners, spreads and totals, plus evidence-linked NBA/NFL player props. Coverage is shown for each run.';
  if(d.testing?.unlimited)help.textContent+=d.testing.until?' Unlimited test runs are open.':' Open testing: daily runs are uncapped.';
  for(const option of [...league.options]){if(option.value==='all')option.textContent='NBA · NFL · NHL';if(['ncaab','soccer'].includes(option.value))option.disabled=true}
  for(const option of [...kind.options]){if(option.value==='All markets')option.textContent='All supported markets';if(option.value==='Player props'){option.disabled=false;option.textContent='Player props'}}
  if(['ncaab','soccer'].includes(league.value))league.value='all';
  if(!connected)notice.textContent='The Desk’s provider connections are being prepared. No sign-in or API key is needed from you.';
  else if(d.availability?.state==='full'&&!d.activeRun)showCapacity(d.availability.retryAt);
  else if(capacityNotice){capacityNotice=false;notice.textContent='Capacity is available. Select Simulate to start a new run.';}
  const savedPending=history.find(item=>item.id&&!item.readOnly&&!['completed','dispatch_failed'].includes(item.status)&&Date.now()-Date.parse(item.createdAt)<86400000),resumeId=d.activeRun||savedPending?.id;if(resumeId&&!new URLSearchParams(location.search).has('report')){detachSharedSnapshot();current={id:resumeId,status:'analyzing',createdAt:new Date().toISOString(),results:[],options:{stake:initial.stake},progress:{phase:'capture'}};run.disabled=true;run.textContent='Resuming…';foregroundUntil=Date.now()+FOREGROUND_WAIT_MS;render();clearTimeout(poll);viewGeneration++;poll=setTimeout(tick,10)}
 }
 const activeCapture=new Set();
 async function captureAll(id){if(activeCapture.has(id))return;activeCapture.add(id);try{while(current?.id===id&&current.status!=='completed'&&(!current.progress||current.progress.phase==='capture')){const r=await fetch('/api/desk-scenario/capture',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})});if(!r.ok)break;const status=await r.json();if(status.captureReady)break;await new Promise(resolve=>setTimeout(resolve,200));}}catch{}finally{activeCapture.delete(id)}}
 function startAnalyses(id){if(backgroundCompute)return;if(current?.pipeline&&(!current.progress||current.progress.phase==='capture')){captureAll(id);return}for(const anchor of anchors){const key=id+anchor.id;if(launchedAnalyses.has(key)||current?.results?.some(r=>r.id===anchor.id))continue;launchedAnalyses.add(key);(async()=>{try{do{const r=await fetch('/api/desk-scenario/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,anchor:anchor.id})});if(!r.ok)break;const d=await r.json();if(!current?.pipeline||d.status!=='analyzing')break;await new Promise(resolve=>setTimeout(resolve,d.phase==='prepare'?2500:current.packet?.coverage?.modelReviewMode==='global-ballot-v1'?200:1000));}while(current?.id===id&&current.status!=='completed')}catch{}finally{launchedAnalyses.delete(key)}})();}}

 async function loadConfig(){
  try{const response=await fetch('/api/desk-scenario',{cache:'no-store'}),d=await response.json();
   if(d?.mode==='public'){if(d.invitePreview===true)await setupInvitePreview();else publicSetup(d);const params=new URLSearchParams(location.search),report=params.get('report'),shared=params.get('scenario');if(report||shared&&!d.activeRun){const response=await fetch(report?'/api/desk-scenario/report?token='+encodeURIComponent(report):'/api/desk-scenario/share?id='+encodeURIComponent(shared),{cache:'no-store'}),saved=await response.json();if(!response.ok)throw Error(saved.error||'Saved comparison unavailable');current={...saved,...(report?{readOnly:true}:{})};if(report){const clean=new URL(location.href);clean.searchParams.delete('report');window.history.replaceState(null,'',clean.href);}command.value=`I want to bet $${saved.options.stake}`;league.value=saved.options.league;kind.value=saved.options.kind;hours.value=String(saved.options.hours);render();notice.textContent=(report?'Private email report · ':'Shared historical ')+usd(saved.options.stake)+' comparison · captured '+time(saved.createdAt)+'. Prices and predictions reflect that snapshot.'}return}
   // A hosted simulator never redirects to a development machine or repository.
   if(location.hostname!=='127.0.0.1'&&location.hostname!=='localhost'){run.disabled=true;run.textContent='Connection unavailable';indicator.textContent='Simulator unavailable';notice.textContent='The Desk analysis service is temporarily unavailable. No sign-in is required.';return}
   connected=d?.connected===true;if(connected){indicator.textContent='Operator connected · fresh quotes on every run';run.disabled=false;run.textContent='Simulate'}else operatorHandoff();
  }catch{run.disabled=true;indicator.textContent='Connection unavailable';notice.textContent='Could not connect to the Desk analysis service. Refresh to try again.'}
 }
 loadConfig();
}
window.deskScenario={mount,parseStake,scenarioOptions,operatorURL,payoffFor,planReturns,knownCount,acceptedResult,coverageSummary,activityView,activityPanel,elapsedLabel,terminalPrompt,showTerminalPrompt,previewActivity:(root,fixture)=>root?.deskScenarioPreview?.(fixture)};const root=document.getElementById('scenario-root');if(root)mount(root);
})();
