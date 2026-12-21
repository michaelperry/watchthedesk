// A read-only intraday journal. No model calls, trading controls or client-side fills.
(() => {
  'use strict';
  const active = new WeakMap();
  const clock = new Intl.DateTimeFormat(undefined, {year:'numeric',
    month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
  const timeZone = clock.resolvedOptions().timeZone || 'local time';
  const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
  const compact = new Intl.NumberFormat('en-US',{maximumFractionDigits:4});
  const percent = n => Number((n*100).toFixed(1))+'%';
  const probability = n => Number.isFinite(n)&&n>=0&&n<=1;
  const verbs = {OPEN:'Opened',BUY:'Bought',SELL:'Sold',SETTLE:'Settled'};
  const quotes = {fresh:'Quoted',stale:'Stale quote',missing:'Quote missing',invalid:'Quote rejected',
    thin:'Too little liquidity',started:'Game started',hold_to_final:'Held to final',closed:'Closed'};
  const outcomes = {win:'Won',loss:'Lost',push:'Push',void:'Void'};
  const num = Number.isFinite;
  const has = s => typeof s === 'string' && s.trim().length > 0;
  const when = t => has(t) && num(Date.parse(t));
  const stamp = t => when(t) ? clock.format(new Date(t)) : 'Time unavailable';
  const money = value => num(value) ? usd.format(value) : '—';
  const signed = n => (n>0 ? '+' : '') + money(n);
  const price = n => num(n) ? compact.format(n*100)+'¢' : '—';
  const tone = n => n>0 ? 'dt-gain' : n<0 ? 'dt-loss' : '';
  function el(tag,cls='',text=''){
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text!=='')n.textContent=text;
    return n;
  }
  function group(cls,...children){
    const n=el('div',cls);n.append(...children);return n;
  }
  function metric(title,value,cls=''){
    return group('dt-metric',el('span','dt-label',title),el('strong',cls,value));
  }
  function evidence(p){
    for(const raw of [p.resultSource,p.contractUrl,p.sourceUrl]){
      try{
        const url=new URL(raw);
        if(url.protocol!=='https:'||url.username||url.password||url.port||
          !/(^|\.)(polymarket\.com|espn\.com)$/.test(url.hostname))continue;
        url.hash='';
        for(const key of [...url.searchParams.keys()]){
          const values=url.searchParams.getAll(key);
          if(!['event','gameId','dates','limit'].includes(key)||values.length!==1||!/^\d+$/.test(values[0]))url.searchParams.delete(key);
        }
        const a=el('a','dt-link',url.hostname.includes('polymarket')?'View market':'View source');
        a.target='_blank';a.rel='noopener noreferrer';a.href=url.href;
        a.dataset.dtKey='source-'+p.index;
        return a;
      }catch{ /* A missing URL does not remove the position. */ }
    }
  }
  function valid(s,day){
    if(!s||s.day!==day||s.version!==1||!when(s.asOf)||!num(s.bankroll)||s.bankroll<=0||
      !num(s.cash)||s.cash<0||!num(s.realizedPnl)||![s.equity,s.unrealizedPnl].every(v=>v===null||num(v))||
      !Array.isArray(s.positions)||!Array.isArray(s.events))return false;
    const ids=new Set();
    for(const p of s.positions){
      if(!p||!Number.isInteger(p.index)||ids.has(p.index)||!has(p.selection)||
       !['open','watching','sold','settled'].includes(p.status)||
       (p.status==='open'&&(!num(p.shares)||p.shares<=0||!num(p.costBasis)||p.costBasis<0)))return false;
      ids.add(p.index);
    }
    const seen=new Set();
    for(const e of s.events){
      if(!e||!Object.hasOwn(verbs,e.type)||!has(e.selection)||!has(e.reason)||!when(e.at)||
          !num(e.amount)||e.amount<0||e.id==null||seen.has(e.id))return false;
      seen.add(e.id);
    }
    return true;
  }
  function markable(p){
    const t=Date.parse(p.quoteAt);
    return p.quoteStatus==='fresh' && num(t) && t<=Date.now() && Date.now()-t<=90000 &&
      num(p.markPrice) && num(p.marketValue) && when(p.startsAt)&&Date.now()<Date.parse(p.startsAt);
  }
  const shortTime=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit',timeZoneName:'short'});
  const startTime=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
  const pacificTime=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles',timeZoneName:'short'});
  const shortDate=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
  const shortStamp=t=>when(t)?shortTime.format(new Date(t)):'Time unavailable';
  const priceLabel=n=>num(n)?Number((n*100).toFixed(2))+'¢':'—';
  const roi=n=>(n>0?'+':'')+(n*100).toFixed(2)+'%';
  function control(label,key,run,cls='dt-control'){
    const b=el('button',cls,label);b.type='button';b.dataset.dtKey=key;
    b.addEventListener('click',run);return b;
  }
  function linked(label,url,key,cls='dt-link'){
    const a=el('a',cls,label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.dataset.dtKey=key;return a;
  }
  function disclosureButton(button,detail,key,ui){
    const render=()=>{detail.hidden=!ui.expanded.has(key);button.setAttribute('aria-expanded',String(!detail.hidden));};
    detail.id='trade-detail-'+key;button.setAttribute('aria-controls',detail.id);
    button.addEventListener('click',()=>{if(detail.hidden)ui.expanded.add(key);else ui.expanded.delete(key);render();});
    render();
  }
  function switcher(label,key,choices,ui,change){
    const row=group('dt-switch');row.setAttribute('role','group');row.setAttribute('aria-label',label);
    const buttons=choices.map(([value,name])=>{
      const b=control(name,key+'-'+value,()=>{
        ui[key]=value;buttons.forEach(other=>other.setAttribute('aria-pressed',String(other===b)));change(value);
      },'dt-choice');
      b.setAttribute('aria-pressed',String(value===ui[key]));return b;
    });
    row.append(...buttons);return row;
  }
  function tradeRoute(){
    const here=window.location;
    return ['#simulator','#game-room','#bets'].includes(here?.hash)||
      here?.pathname==='/trades'&&['','#board','#subscribe','#desk-combo-root'].includes(here.hash);
  }
  function shareTrade(e,day){
    if(!new RegExp('^'+day+'-[1-9]\\d{0,4}$').test(e.id))return;
    const url=new URL('https://watchthedesk.com/trades');
    url.searchParams.set('astra',day);url.searchParams.set('fill',e.id);
    const action=e.add?'Added to':e.type==='BUY'?'Opened':verbs[e.type];
    const facts=[action+' '+e.selection,num(e.price)?priceLabel(e.price):null,
      money(e.amount)+(['SELL','SETTLE'].includes(e.type)?' returned':' invested'),num(e.pnl)?'Realized P&L '+signed(e.pnl):null].filter(Boolean);
    const intro='The Desk · Paper trading · '+pacificTime.format(new Date(e.at));
    const text=facts.join(' · ');
    const target=new URL('https://twitter.com/intent/tweet');
    const safe=!/[@#<>]|https?:|www\.|[\w-]+\.[a-z]{2,}|[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/i.test(text);
    target.searchParams.set('text',intro+'\n'+(safe&&text.length<=154?text:'See the recorded paper trade and its price.'));
    target.searchParams.set('url',url.href);
    return linked('Share on X',target.href,'share-'+e.id,'dt-share');
  }
  function eventRow(e,day,ui){
    const inflow=e.type==='SELL'||e.type==='SETTLE';
    const flow=(e.amount===0?'':inflow?'+':'−')+money(e.amount);
    const facts=[];
    if(num(e.shares))facts.push(compact.format(e.shares)+' shares'+(num(e.price)?' at '+price(e.price):''));
    if(when(e.bookAt))facts.push('Quote '+stamp(e.bookAt));
    const key='fill-'+String(e.id).replace(/[^a-z0-9-]/ig,'');
    const title=control('',key,()=>{},'dt-fill-button');
    const badge=el('span','dt-verb dt-'+e.type,e.add?'Added to':verbs[e.type]);
    title.append(group('dt-fill-main',badge,el('strong','dt-selection',e.selection)),
      el('strong','dt-flow',flow+' cash'));
    const sub=group('dt-fill-sub',el('span','dt-meta',shortStamp(e.at)+(num(e.price)?' · '+priceLabel(e.price)+' per share':'')));
    if(inflow&&num(e.pnl))sub.append(el('span','dt-pnl '+tone(e.pnl),'Realized '+signed(e.pnl)));
    title.append(sub);
    const details=group('dt-fill-details',timeNode(e.at),el('p','dt-meta',facts.join(' · ')),el('p','dt-reason',e.reason));
    const share=shareTrade(e,day);if(share)details.append(share);
    disclosureButton(title,details,key,ui);
    const row=group('dt-event dt-fill',title,details);
    if(ui.target===e.id)row.className+=' dt-target';
    row.dataset.fillId=e.id;
    return row;
  }
  const displayedHundredths=n=>Math.round(Number((n*100).toFixed(2))*100);
  function askAvailable(p,offline){
    return !offline&&p?.status==='open'&&markable(p)&&!p.holdToFinal&&
      num(p.askCost)&&p.askCost>0&&p.askCost<1&&num(p.askSize)&&p.askSize>0;
  }
  function position(p,offline,ui,slot){
    const open=p.status==='open',watch=p.status==='watching',marked=open&&!offline&&markable(p);
    const estimate=probability(p.latestProbability)?p.latestProbability:p.discovered?null:p.probability;
    const status=watch?'Watching':p.status==='sold'?'Sold':p.status==='settled'?
      (Object.hasOwn(outcomes,p.result)?outcomes[p.result]:'Settled'):'Open';
    const started=when(p.startsAt)&&Date.parse(p.startsAt)<=Date.now();
    const quote=p.quoteStatus==='fresh'&&(offline||!(open?markable(p):when(p.quoteAt)&&Date.parse(p.quoteAt)<=Date.now()&&Date.now()-Date.parse(p.quoteAt)<=90000&&Date.parse(p.startsAt)>Date.now()))?'Last quote':
      Object.hasOwn(quotes,p.quoteStatus)?quotes[p.quoteStatus]:'Quote unavailable';
    const compactQuote=offline?'Offline':started?'Awaiting result':p.quoteStatus==='thin'?'Low liquidity':
      p.quoteStatus==='hold_to_final'?'Held to final':p.quoteStatus==='stale'||p.quoteStatus==='fresh'?'Quote expired':'No quote';
    const key='position-'+p.index;
    const match=ui.edition?.positions.find(a=>a.marketId===p.marketId&&a.fixtureId===p.fixtureId&&a.selection===p.selection);
    const score=el('span','dt-score');score.hidden=true;
    const game=window.deskTradeGame?.(p.fixtureId,p.startsAt,score);
    const competition=game?.league||match?.league?.toUpperCase();
    const start=when(p.startsAt)?startTime.format(new Date(p.startsAt)):'';
    const caption=[competition,start].filter(Boolean).join(' · ');
    const name=group('dt-instrument',el('strong','dt-selection',p.selection),el('span','dt-game',caption),score);
    const action=control('',key,()=>{},'dt-position-toggle');
    const cost=group('dt-price-block',el('strong','',watch?'—':money(p.costBasis)),el('span','',watch?'No stake':priceLabel(p.entryPrice)+' entry'));
    const model=group('dt-price-block',el('strong','',probability(estimate)?percent(estimate):'—'),el('span','','Astra est.'));
    let value;
    if(open)value=group('dt-price-block dt-mark',el('strong',marked?tone(p.marketValue-p.costBasis):'dt-unpriced',
      marked?signed(p.marketValue-p.costBasis):'—'),el('span','',marked?priceLabel(p.markPrice)+' bid':compactQuote));
    else value=group('dt-price-block dt-mark',el('strong',watch?'':tone(p.realizedPnl),watch?(actionNames[p.latestAction]||'Watch'):signed(p.realizedPnl)),el('span','',watch?'Review':status));
    const available=askAvailable(p,offline);
    const move=available&&num(p.entryPrice)?(displayedHundredths(p.askCost)-displayedHundredths(p.entryPrice))/100:null;
    const comparison=!num(move)?'Buy incl. fees':!move?'At avg. entry':compact.format(Math.abs(move))+'¢ '+(move>0?'above':'below')+' entry';
    const ask=group('dt-price-block dt-ask',el('strong',available?'':'dt-unpriced',available?priceLabel(p.askCost):'—'),
      el('span','',available?comparison:started?'Game started':'No fresh ask'));
    if(open){
      const whenHeld=when(p.addedAt)?'Added '+shortStamp(p.addedAt):when(p.openedAt)?'Opened '+shortStamp(p.openedAt):'';
      if(whenHeld)name.append(el('span','dt-held-since',whenHeld));
      action.append(name,cost,ask,model,value,el('span','dt-caret'));
    }else action.append(name,cost,model,value,el('span','dt-caret'));
    const panel=group('dt-drill');
    const label=match?.away&&match?.home?match.away+' at '+match.home:game?game.away+' at '+game.home:null;
    if(label)panel.append(el('strong','dt-match',label));
    if(open)panel.append(el('p','dt-facts',compact.format(p.shares)+' shares · '+money(p.costBasis)+' cost · '+
      price(p.entryPrice)+' entry'),el('p','dt-facts',marked?'Mark '+price(p.markPrice)+' · '+money(p.marketValue)+' value':'Mark unavailable'));
    else if(!watch&&num(p.realizedPnl))panel.append(el('p','dt-facts','Realized '+signed(p.realizedPnl)+(num(p.exitPrice)?' · Exit '+price(p.exitPrice):'')));
    if(probability(estimate))panel.append(el('p','dt-meta','Astra estimate '+percent(estimate)+
      (!p.discovered&&probability(p.probability)&&p.probability!==estimate?' · Opened at '+percent(p.probability):'')));
    if(available)panel.append(el('p','dt-facts','Latest buy price '+price(p.askCost)+' including fees · '+compact.format(p.askSize)+' shares offered · '+stamp(p.quoteAt)),
      el('p','dt-meta','Price and available size can change. The bid is the price used to value a sale.'));
    if(open&&num(p.shares))panel.append(el('p','dt-meta','If held to settlement · Win '+signed(p.shares-p.costBasis)+' · Loss '+signed(-p.costBasis)+' net'));
    if(when(p.startsAt))panel.append(el('p','dt-meta',(started?'Started ':'Starts ')+stamp(p.startsAt)));
    if(when(p.closedAt))panel.append(el('p','dt-meta',status+' · '+stamp(p.closedAt)));
    if(when(p.latestReviewAt)&&Date.parse(p.latestReviewAt)<=Date.now()&&has(p.latestReason)&&Object.hasOwn(actionNames,p.latestAction)){
      panel.append(el('h4','dt-subhead','Last review · '+actionNames[p.latestAction]+' · '+shortStamp(p.latestReviewAt)),
        el('p','dt-reason',p.latestReason));
    }
    if(has(match?.reason))panel.append(el('h4','dt-subhead','Opening rationale'),el('p','dt-reason',match.reason));
    if(has(match?.risk))panel.append(el('h4','dt-subhead','Risk'),el('p','dt-reason',match.risk));
    const quoteLine=group('dt-inline',el('span','dt-meta',quote+(when(p.quoteAt)?' · '+stamp(p.quoteAt):'')));
    const link=evidence(p);if(link)quoteLine.append(link);
    if(game&&/^[a-z0-9_.-]{1,100}$/i.test(p.fixtureId)){
      const gameLink=el('a','dt-link','Game details');gameLink.href='#game/'+p.fixtureId;gameLink.dataset.dtKey='game-'+p.index;
      quoteLine.append(gameLink);
    }
    panel.append(quoteLine);
    disclosureButton(action,panel,key,ui);
    const card=group('dt-position',action,panel);
    if(open){card.dataset.slot=String(slot);card.className+=' dt-held';}
    card.dataset.position=String(p.index);
    return card;
  }
  function disclosure(key,title,children,opened){
    const d=el('details','dt-details'),summary=el('summary','',title);
    summary.dataset.dtKey=key;d.dataset.dtSection=key;d.open=opened.has(key);
    d.append(summary,...children);return d;
  }
  const actionNames={hold:'Hold',buy:'Buy',sell:'Sell',skip:'Skip'};
  const timeNode=(at,cls='dt-meta')=>{
    const node=el('time',cls,stamp(at));node.dateTime=at;return node;
  };
  function reviews(live){
    const seen=new Set();
    return (Array.isArray(live?.reviews)?live.reviews:[]).filter(r=>{
      if(!r||(!has(r.id)&&!Number.isInteger(r.id))||seen.has(r.id)||r.model!=='gpt-6.3-astra'||!when(r.at)||Date.parse(r.at)>Date.now()||
         !has(r.summary)||!Array.isArray(r.actions)||r.actions.some(a=>!a||!Number.isInteger(a.index)||
         !Object.hasOwn(actionNames,a.action)||!has(a.reason)||!probability(a.probability)))return false;
      seen.add(r.id);return true;
    });
  }
  function reviewRow(review,byIndex,opened){
    const row=group('dt-event dt-review',group('dt-line',el('span','dt-verb dt-review-tag','Model review'),
      timeNode(review.at)),el('p','dt-reason',review.summary));
    const holds=[];
    for(const a of review.actions){
      const name=a.selection || byIndex.get(a.index)?.selection || 'Selection '+(a.index+1);
      const title=[actionNames[a.action],name,percent(a.probability)];
      if(a.action==='buy'&&num(a.amount))title.push(money(a.amount)+' proposed');
      if(['buy','sell'].includes(a.action)&&probability(a.limit))title.push(price(a.limit)+' limit');
      const detail=group('dt-action',el('strong','',title.join(' · ')),el('p','dt-meta',a.reason));
      if(['buy','skip'].includes(a.action)&&num(a.estimatedNetRoi)&&a.askCost>0&&a.askCost<1&&when(a.priceAt)){
        detail.append(el('p','dt-meta','Estimated net ROI '+percent(a.estimatedNetRoi)+' at '+price(a.askCost)+' per share · '+stamp(a.priceAt)));
        if(num(a.riskLimit)&&a.riskLimit>=0&&a.riskLimit<=10)
          detail.append(el('p','dt-meta','Game exposure limit at review · '+money(a.riskLimit)));
      }
      // Preserve the original model response and label any ambiguous venue wording.
      if(/\b\d{1,3}-\d{1,3}(?:-\d{1,3})?\s+(?:at home|on the road|away)\b/i.test(a.reason)){
        detail.append(el('p','dt-meta','Record clarification · Team records include all home and away games this season.'));
      }
      if(a.action==='hold'||a.action==='skip')holds.push(detail);
      else row.append(detail);
    }
    if(holds.length)row.append(disclosure('review-'+review.id,'Hold and skip reasons ('+holds.length+')',holds,opened));
    return row;
  }
  function nextReview(live,offline){
    if(offline)return 'Awaiting an update';
    if(live?.state==='closed')return 'Session closed';
    if(live?.state==='paused')return live.enabled===true&&when(live.nextReviewAt)?stamp(live.nextReviewAt):'Reviews paused';
    if(live?.enabled!==true)return 'No review scheduled';
    if(!when(live.nextReviewAt))return 'No review scheduled';
    if(!['pending','active'].includes(live.state))return 'Time pending';
    return Date.parse(live.nextReviewAt)>Date.now()?stamp(live.nextReviewAt):'Awaiting review';
  }
  function lastDecision(entry){
    if(!entry)return 'No decision recorded';
    if(!entry.review)return verbs[entry.type]+' · '+entry.selection;
    const counts=['buy','sell','hold','skip'].map(a=>[a,entry.actions.filter(x=>x.action===a).length]);
    return counts.filter(([,n])=>n).map(([a,n])=>actionNames[a]+' '+n).join(' · ')||'Portfolio reviewed';
  }
  function decisionStrip(entry,live,offline){
    const last=group('dt-decision',el('span','dt-label',entry?.review?'Model review':entry?'Paper trade':'Decision'),
      el('strong','',lastDecision(entry)));
    if(entry){const time=timeNode(entry.at);time.textContent=shortStamp(entry.at);time.title=stamp(entry.at);last.append(time);}
    const next=group('dt-decision',el('span','dt-label','Next review'),el('strong','',when(live?.nextReviewAt)&&nextReview(live,offline)===stamp(live.nextReviewAt)?shortStamp(live.nextReviewAt):nextReview(live,offline)));
    if(!offline&&live?.enabled===true&&live.state==='active'&&live.intervalMinutes===15&&when(live.nextReviewAt)&&Date.parse(live.nextReviewAt)>Date.now())
      next.append(el('span','dt-meta','Scheduled every 15 minutes'));
    if(live?.state==='paused'&&live.enabled&&when(live.nextReviewAt))next.append(el('span','dt-meta','Last review unavailable. No order carried forward.'));
    return group('dt-decisions',last,next);
  }
  const scanKinds=[['h2h','Game winners'],['spreads','Spreads'],['player_prop','Player props']];
  const scanStates={reviewed:'Reviewed',scanned:'Scan only',held:'Review held'};
  function scanView(scan,offline=false){
    const unavailable=()=>el('p','dt-meta dt-scan-empty','Market scan coverage unavailable.');
    // A scheduled review, trade, or ledger timestamp is never evidence of a scan.
    if(!scan||!Object.hasOwn(scanStates,scan.state)||!when(scan.at)||
       !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(scan.at)||
       Date.parse(scan.at)>Date.now()||new Date(scan.at).toISOString().slice(0,19)!==scan.at.slice(0,19))return unavailable();
    const stats=el('dl','dt-scan-counts');
    let sent=false;
    for(const [key,label] of scanKinds){
      const eligible=scan.eligible?.[key],reviewed=scan.reviewed?.[key];
      if(!Number.isSafeInteger(eligible)||!Number.isSafeInteger(reviewed)||reviewed<0||reviewed>eligible)return unavailable();
      if(reviewed>0)sent=true;
      const value=el('dd');
      value.append(el('strong','',reviewed.toLocaleString()),el('span','',' of '+eligible.toLocaleString()));
      stats.append(group('dt-scan-kind',el('dt','',label),value));
    }
    const section=el('section','dt-scan');
    section.setAttribute('aria-label','Market scan coverage');
    const title=group('dt-inline',el('h3','dt-label',offline?'Last saved scan':'Last market scan'),
      timeNode(scan.at),el('span','dt-scan-state dt-scan-'+(scan.delayed?'held':scan.state),scan.delayed?'Next scan delayed':scanStates[scan.state]));
    const caption=el('span','dt-meta','Sent to Astra out of eligible markets');
    section.append(title,group('dt-scan-row',caption,stats));
    if(scan.state==='reviewed'&&sent)section.append(el('p','dt-meta dt-scan-scope',
      'Counts cover new opportunities. Astra also checks open positions. Estimated net returns compare only the reviewed markets and include trading costs.'));
    return section;
  }
  function recapView(r){
    if(!r||!when(r.at)||Date.parse(r.at)>Date.now()||!has(r.summary)||!num(r.realizedPnl)||!Number.isInteger(r.openCount)||
      !Number.isInteger(r.tradeCount)||r.openCount<0||r.tradeCount<0)return null;
    const facts=[r.tradeCount+(r.tradeCount===1?' trade':' trades'),r.openCount+' open','Realized '+signed(r.realizedPnl)];
    if(num(r.equity))facts.push('Equity at recap '+money(r.equity));
    const recap=group('dt-recap',group('dt-line',el('h3','dt-label','Daily recap'),timeNode(r.at)),
      el('p','dt-reason',r.summary));
    if(!r.summary.includes('simulated trades')||!r.summary.includes('Realized P&L'))recap.append(el('p','dt-meta',facts.join(' · ')));
    return recap;
  }
  function summary(s,open,covered,offline,ui){
    const cost=open.reduce((total,p)=>total+p.costBasis,0);
    const exits=s.events.filter(e=>['SELL','SETTLE'].includes(e.type)).length;
    const priced=offline?0:open.filter(markable).length;
    const capital=metric('Open cost',money(cost));
    const headline=metric('Realized ROI',roi(s.realizedPnl/s.bankroll),tone(s.realizedPnl));
    headline.append(el('span','dt-small',exits?exits+' closed':open.length?'No exits yet':'No trades yet'));
    const ledger=group('dt-ledger',headline,capital,metric('Cash',money(s.cash)),
      metric('Realized P&L',signed(s.realizedPnl),tone(s.realizedPnl)),
      metric('Open P&L',covered?signed(s.unrealizedPnl):'—',covered?tone(s.unrealizedPnl):''),
      metric('Marked equity',covered?money(s.equity):'—'));
    const allocation=group('dt-allocation');
    allocation.setAttribute('aria-label','Open positions at cost and uninvested cash');
    for(const [i,p] of [...open,{costBasis:s.cash,selection:'Cash'}].entries()){
      if(!p.costBasis)continue;
      const bar=el('span','dt-segment');bar.dataset.slot=i===open.length?'cash':String(i);
      bar.style?.setProperty('flex',String(p.costBasis));
      bar.title=p.selection+' · '+money(p.costBasis);allocation.append(bar);
    }
    const explanation=offline?'Showing the last saved balances. Marks are paused until the feed recovers.':
      !open.length?(exits?'All positions closed.':'The full balance is in cash.'):
      covered?'Marked ROI '+roi((s.equity-s.bankroll)/s.bankroll)+' · All '+open.length+' open positions priced.':
      priced+' of '+open.length+' priced · Total return awaits fresh bids or settlement.';
    const meta=group('dt-line dt-balance-meta',el('p',offline?'dt-caution':'dt-meta',explanation),
      el('span','dt-meta dt-asof','Updated '+shortStamp(s.asOf)));
    const hist=control('7-day record','record',()=>{},'dt-record-btn');
    const bar=group('dt-line dt-summary-title',group('dt-inline',el('h2','dt-section','Portfolio'),
      el('span','dt-small',money(s.bankroll)+' start')),hist);
    const box=group('dt-summary',bar,ledger,allocation,meta);
    hist.setAttribute('aria-expanded',String(ui.recordOpen));hist.setAttribute('aria-controls','dt-performance');
    hist.addEventListener('click',()=>{
      ui.recordOpen=!ui.recordOpen;hist.setAttribute('aria-expanded',String(ui.recordOpen));
      ui.history.hidden=!ui.recordOpen;
      if(ui.recordOpen)ui.loadRecord();
    });
    return box;
  }
  function renderRecord(container,days){
    const title=el('h3','dt-section','Last 7 days');
    const sub=el('p','dt-meta','Each Pacific trading day starts with fresh paper cash. Realized ROI divides closed profit or loss by that day’s starting cash. Results can change until every position closes.');
    const grid=group('dt-history-grid');
    const header=group('dt-history-row dt-history-header',...['Trading day','Trades','Open','Realized P&L','Realized ROI'].map(t=>el('span','',t)));
    grid.append(header);
    for(const d of days){
      const link=el('a','dt-history-row');
      link.href='/trades?astra='+d.day;link.dataset.dtKey='day-'+d.day;
      link.append(el('strong','',shortDate.format(new Date(d.day))),el('span','',String(d.tradeCount)),
        el('span','',String(d.openCount)),el('span',tone(d.realizedPnl),signed(d.realizedPnl)),
        el('strong',tone(d.realizedPnl),roi(d.realizedPnl/d.bankroll)));
      grid.append(link);
    }
    container.replaceChildren(title,sub,days.length?grid:el('p','dt-meta','No published ledgers in the past seven days.'));
  }
  function positionsView(s,open,offline,ui){
    const groups={open,closed:s.positions.filter(p=>['sold','settled'].includes(p.status)),
      watch:s.positions.filter(p=>p.status==='watching'&&!p.retired)};
    if(!ui.section)ui.section=!open.length&&groups.closed.length?'closed':'open';
    const content=group('dt-position-body');
    const draw=key=>{
      const items=groups[key];
      const columns=key==='open'?['Selection','Cost / avg. entry','Latest ask','Astra est.','Open P&L','']:
        ['Selection','Cost','Astra est.',key==='closed'?'Realized':'Decision',''];
      const headings=group('dt-table-labels'+(key==='open'?' dt-held':''),...columns.map(t=>el('span','',t)));
      const hints={open:open.some(p=>askAvailable(p,offline))?
          'Entry is what Astra paid on average. The latest ask is the most recent buy price including fees. Prices can change.':
          offline?'Showing saved positions. Live buy prices are unavailable.':'Astra already holds these positions. No fresh buy quotes are available to compare with the entry prices.',
        closed:'These positions were sold or settled. Realized P&L is the gain or loss after the original cost.',
        watch:'Astra is monitoring these markets. No paper money is invested in them.'};
      const empty={open:'No open positions.',closed:'No positions have closed.',watch:'No selections on the watchlist.'};
      const list=group('dt-grid',...items.map((p,i)=>position(p,offline,ui,i)));
      content.replaceChildren(...(items.length?[el('p','dt-meta dt-explain',hints[key]),headings,list]:[el('p','dt-empty',empty[key])]));
    };
    const tabs=switcher('Position status','section',[['open','Open '+open.length],['closed','Closed '+groups.closed.length],['watch','Watching '+groups.watch.length]],ui,draw);
    draw(ui.section);
    return {tabs,content};
  }
  function eventsWithAdds(events){
    const held=new Set();
    return events.map(e=>{
      const add=e.type==='BUY'&&held.has(e.index);
      if(['OPEN','BUY'].includes(e.type))held.add(e.index);else held.delete(e.index);
      return {...e,add,review:false};
    });
  }
  function activityView(timeline,s,ui,opened){
    const byIndex=new Map(s.positions.map(p=>[p.index,p]));
    const row=e=>{
      const item=e.review?reviewRow(e,byIndex,opened):eventRow(e,s.day,ui);
      if(!e.review){
        if(ui.unseen.has(e.id))item.dataset.new='true';
        const p=byIndex.get(e.index);
        const status=p?.status==='open'?'Still open':p?.status==='sold'?'Position sold':p?.status==='settled'?'Position settled':'';
        if(status&&['OPEN','BUY'].includes(e.type)){
          const line=group('dt-receipt-note',el('span','dt-meta',status));
          if(p.status==='open'){
            if(askAvailable(p,ui.offline))line.append(el('span','dt-meta','Latest ask '+priceLabel(p.askCost)+' incl. fees · '+shortStamp(p.quoteAt)));
            line.append(control('View position','goto-'+e.id,()=>ui.goPosition(p.index),'dt-crosslink'));
          }
          item.append(line);
        }
      }
      return item;
    };
    const area=group('dt-tape');
    const draw=value=>{
      const events=timeline.filter(e=>value==='all'||(value==='reviews')===e.review);
      const empty=value==='reviews'?'No verified reviews yet.':'No paper trades recorded.';
      const top=events.slice(0,4);
      const rest=events.filter(e=>!top.includes(e));
      const children=top.map(row);
      if(!events.length||(!s.events.length&&value==='all'))children.unshift(el('p','dt-empty',empty));
      if(rest.length)children.push(disclosure('history','More activity ('+rest.length+')',rest.map(row),opened));
      area.replaceChildren(...children);
    };
    const recent=group('dt-recent');
    const intro=el('p','dt-meta dt-explain');
    const change=value=>{
      intro.textContent=value==='reviews'?'Astra’s reasoning at each review. A proposal only becomes a trade once it appears in Trade history.':
        value==='all'?'Trades and model reviews in time order. Only completed trades change cash.':
        'A record of completed paper trades. An earlier purchase may already have been sold or settled.';
      draw(value);
    };
    recent.append(intro);
    change(ui.feed);
    if(ui.unseen.size){
      const catchup=control(ui.unseen.size+' new '+(ui.unseen.size===1?'trade update':'trade updates')+' since your last visit','unseen',()=>{
        ui.unseen.clear();ui.baseline=s.events.length;
        for(const item of area.querySelectorAll('[data-new]'))delete item.dataset.new;
        catchup.remove();
        ui.clearUnseen?.();
      },'dt-catchup');
      catchup.title='Mark updates as seen';recent.append(catchup);
    }
    recent.append(area,el('p','dt-meta dt-key','Newest first · '+timeZone+'. Only recorded trades and settlements change cash.'));
    return {recent,change};
  }
  const pacificDay=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'America/Los_Angeles'});
  function updatePanel(s,live,open,timeline,offline,ui){
    const archived=s.day!==pacificDay.format(new Date(Date.now()));
    const last=timeline.find(e=>!e.review&&Date.parse(e.at)<=Date.now());
    const review=timeline.find(e=>e.review);
    const batch=last?timeline.filter(e=>!e.review&&e.at===last.at):[];
    const held=open.length?'Astra holds '+open.length+' open position'+(open.length===1?'':'s')+'.':'Astra has no open positions.';
    const recent=last&&Date.now()-Date.parse(last.at)<120000;
    const latest=last?(batch.length>1&&batch.every(e=>e.type==='OPEN')?'Astra opened '+batch.length+' positions':
      batch.length>1?batch.length+' portfolio changes':
      'Astra '+(last.add?'added to':verbs[last.type].toLowerCase())+' '+last.selection):'No trades recorded';
    const reviewAfter=review&&(!last||Date.parse(review.at)>Date.parse(last.at));
    const check=nextReview(live,offline);
    let tag='Latest update',title,copy;
    if(offline){
      tag='Updates paused';title='Showing the last saved portfolio';copy='Live prices are unavailable. The page will retry automatically.';
    }else if(archived){
      tag='Trade archive';title=shortDate.format(new Date(s.day))+' · '+s.events.length+' recorded '+(s.events.length===1?'event':'events');
      copy=held+' This is a past trading day.';
    }else if(recent){
      tag=last.type==='SETTLE'?'Settlement · '+shortStamp(last.at):'New paper trade · '+shortStamp(last.at);
      title=latest;
      copy=batch.length===1&&last.type!=='SETTLE'?money(last.amount)+(last.type==='SELL'?' returned':' invested')+' at '+priceLabel(last.price)+' per share. '+held:held;
    }else if(live?.state==='closed'){
      title='Today’s reviews are finished';copy=held+' Open positions can still settle.';
    }else if(!last){
      title='No trades yet';copy=held+' Watchlist items have no stake.';
    }else if(reviewAfter){
      tag='Last review · '+shortStamp(review.at);
      title='No new trades to follow';
      copy=held+' The last change was at '+shortStamp(last.at)+'.';
    }else{
      tag='Last change · '+shortStamp(last.at);
      title=latest;
      copy=held+(last.type!=='SETTLE'&&batch.length===1?' The recorded price was '+priceLabel(last.price)+' per share.':'');
    }
    const text=group('dt-update-main',el('span','dt-label',tag),el('h2','dt-update-title',title),el('p','dt-meta',copy));
    const time=when(live?.nextReviewAt)&&check===stamp(live.nextReviewAt)?shortStamp(live.nextReviewAt):check;
    const side=group('dt-update-side');
    if(archived){
      const a=el('a','dt-crosslink','Back to today →');a.href='/trades';side.append(a);
    }else{
      side.append(el('span','dt-label','Next review'),el('strong','',time));
      if(last)side.append(control(batch.length>1?'See latest changes →':'See last trade →','last-trade',()=>ui.goReceipt(last),'dt-crosslink'));
    }
    const snapshot=group('dt-today-net',el('span','dt-label','Realized P&L'),el('strong',tone(s.realizedPnl),signed(s.realizedPnl)),
      control('See portfolio ↓','to-portfolio',()=>ui.goPortfolio(),'dt-crosslink'));
    const box=group('dt-update'+(recent&&!archived&&!offline?' dt-just-traded':''),text,snapshot,side);
    if(!archived&&!offline&&last&&recent)box.setAttribute('role','status');
    return box;
  }
  function paint(body,s,live,offline,ui){
    const opened=new Set([...body.querySelectorAll('details[open]')].map(d=>d.dataset.dtSection));
    const focused=body.contains(document.activeElement)?document.activeElement?.dataset.dtKey:null;
    const open=s.positions.filter(p=>p.status==='open').sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt)||a.index-b.index);
    const covered=!offline&&open.every(markable)&&num(s.equity)&&num(s.unrealizedPnl);
    const timeline=[...reviews(live).map(r=>({...r,review:true})),...eventsWithAdds(s.events).reverse()]
      .sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
    const latestReview=timeline.find(e=>e.review);
    const last=latestReview||timeline.find(e=>e.type!=='SETTLE');
    if(!offline){
      if(ui.baseline==null)ui.baseline=s.events.length;
      ui.unseen=new Set(s.events.slice(ui.baseline).map(e=>e.id));
      try{window.localStorage?.setItem('desk.trades.seen.'+s.day,String(s.events.length));}catch{}
    }
    const requested=!ui.routed&&ui.target&&s.events.find(e=>e.id===ui.target);
    if(requested){
      ui.view='fills';ui.feed='fills';opened.add('history');ui.expanded.add('fill-'+requested.id);
    }
    const board=summary(s,open,covered,offline,ui);
    ui.goPortfolio=()=>{
      board.scrollIntoView?.({block:'start'});
      board.querySelector?.('button')?.focus({preventScroll:true});
    };
    const decision=decisionStrip(last,live,offline);
    const positions=positionsView(s,open,offline,ui);
    ui.offline=offline;
    const activity=activityView(timeline,s,ui,opened);
    const review=group('dt-review-card',decision);
    if(latestReview)review.append(el('p','dt-reason dt-brief',latestReview.summary));
    const scan=group('dt-scan-body',scanView(live?.scan,offline),el('p','dt-meta dt-key','New paper positions require at least 5% estimated net ROI after fees, trading friction and a 2¢ stress buffer. Astra risks at most a quarter of the Kelly estimate, capped at $10 per game including additions. Unused funds stay in cash. Older positions may exceed the cap.'));
    const scanBtn=control('Scan & risk rules','scan',()=>{},'dt-scan-btn');
    disclosureButton(scanBtn,scan,'scan',ui);
    review.append(scanBtn,scan);
    const update=updatePanel(s,live,open,timeline,offline,ui);
    const recap=recapView(live?.recap);
    const layout=group('dt-workspace');
    const include=control('Include reviews','feed-all',()=>{
      ui.feed=ui.feed==='all'?'fills':'all';
      include.setAttribute('aria-pressed',String(ui.feed==='all'));
      activity.change(ui.feed);
    },'dt-mix');
    const counts=ui.unseen.size?' · '+ui.unseen.size+' new':'';
    function switchView(view){
      ui.view=view;
      const holdings=view==='positions';
      positions.tabs.hidden=positions.content.hidden=!holdings;
      activity.recent.hidden=holdings;
      include.hidden=view!=='fills';
      review.hidden=view!=='reviews';
      ui.feed=view==='reviews'?'reviews':view==='fills'&&ui.feed==='all'?'all':'fills';
      include.setAttribute('aria-pressed',String(ui.feed==='all'));
      if(!holdings)activity.change(ui.feed);
    }
    function change(view){
      if(view==='fills')ui.feed='fills';
      switchView(view);
    }
    const nav=switcher('Live Trades views','view',[['positions','Positions'],['fills','Trade history'+counts],['reviews','Model reviews']],ui,change);
    nav.className='dt-navigation';
    nav.children[0].dataset.dtKey='feed-positions';
    nav.children[1].dataset.dtKey='feed-fills';
    nav.children[2].dataset.dtKey='feed-reviews';
    ui.clearUnseen=()=>{nav.children[1].textContent='Trade history';};
    const bar=group('dt-switchbar',nav,positions.tabs,include);
    layout.append(bar,positions.content,review,activity.recent);
    switchView(ui.view);
    function selectView(view){
      for(const n of nav.children)n.setAttribute('aria-pressed',String(n.dataset.dtKey==='feed-'+view));
      change(view);
    }
    function revealItem(node){
      node?.querySelector?.('button')?.focus({preventScroll:true});
      node?.scrollIntoView?.({block:'center'});
    }
    ui.goPosition=index=>{
      selectView('positions');
      const button=[...positions.tabs.children].find(n=>n.dataset.dtKey==='section-open');
      button?.click?.();
      const card=positions.content.querySelector?.('[data-position="'+index+'"]');
      const trigger=card?.querySelector('button');
      if(trigger?.getAttribute('aria-expanded')==='false')trigger.click();
      revealItem(card);
    };
    ui.goReceipt=e=>{
      selectView('fills');
      const node=[...layout.querySelectorAll('[data-fill-id]')].find(item=>item.dataset.fillId===String(e.id));
      const details=node?.closest?.('details');if(details)details.open=true;
      if(e.type==='OPEN'&&s.events.filter(item=>item.type==='OPEN'&&item.at===e.at).length>1){
        layout.scrollIntoView?.({block:'start'});nav.children[1].focus?.({preventScroll:true});return;
      }
      const button=node?.querySelector?.('button');
      if(button?.getAttribute('aria-expanded')==='false')button.click();
      revealItem(node);
    };
    body.replaceChildren(update,layout,board,ui.history,...(recap?[recap]:[]));
    if(focused)[...body.querySelectorAll('[data-dt-key]')].find(n=>n.dataset.dtKey===focused)?.focus({preventScroll:true});
    if(requested){
      ui.routed=true;
      // Fragment navigation runs after the first layout. Wait for that jump before
      // centering a specific trade, even when the ledger loads from cache.
      const reveal=()=>window.requestAnimationFrame?.(()=>window.requestAnimationFrame(()=>{
        if(!tradeRoute()||!body.isConnected)return;
        const target=body.querySelector('.dt-target');
        target?.querySelector('button')?.focus({preventScroll:true});
        target?.scrollIntoView({block:'center',behavior:'instant'});
      }));
      if(document.readyState==='complete')reveal();
      else window.addEventListener?.('load',reveal,{once:true});
    }
  }
  function mount(root,day){
    active.get(root)?.();
    if(!/^\d{4}-\d\d-\d\d$/.test(day)||!num(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day){
      root.replaceChildren(el('p','dt-caution','Choose a valid trading day.'));return ()=>{};
    }
    const skip=el('a','dt-link','Original picks');skip.href='#desk-combo-root';
    skip.addEventListener('click',event=>{
      event.preventDefault();
      const combo=document.getElementById('desk-combo-root'),details=combo?.querySelector('.dd-original');
      if(details){details.open=true;details.querySelector('summary')?.focus({preventScroll:true});}
      combo?.scrollIntoView({block:'start'});
    });
    const header=group('dt-head',skip);
    const body=group('dt-body'),status=el('p','dt-note','Checking the paper ledger…');
    status.setAttribute('role','status');
    root.replaceChildren(group('dt-panel',header,status,body));
    const history=group('dt-record');history.id='dt-performance';history.hidden=true;
    let target=null,baseline=null,recordRequest=null;
    try{
      const id=new URL(window.location.href).searchParams.get('fill');
      if(id&&id.startsWith(day+'-')&&/^\d{4}-\d\d-\d\d-[1-9]\d{0,4}$/.test(id))target=id;
    }catch{}
    try{
      const count=window.localStorage?.getItem('desk.trades.seen.'+day);
      if(count!=null&&/^\d{1,6}$/.test(count))baseline=Number(count);
    }catch{}
    const ui={history,target,baseline,expanded:new Set(),unseen:new Set(),view:'positions',feed:'fills',recordOpen:false,loadRecord};
    async function loadRecord(){
      if(recordRequest||stopped)return;
      history.replaceChildren(el('p','dt-meta','Checking the last seven days…'));
      const current=recordRequest=new AbortController();
      const timeout=setTimeout(()=>current.abort(),10000);
      try{
        const res=await fetch('/api/desk-autopilot/trade-history',{signal:current.signal,credentials:'omit',cache:'no-store',redirect:'error'});
        if(!res.ok)throw Error();
        const {days}=await res.json();
        if(stopped)return;
        if(!Array.isArray(days)||days.length>7||days.some(d=>!/^\d{4}-\d\d-\d\d$/.test(d.day)||!when(d.day)||!num(d.bankroll)||d.bankroll<=0||
          !num(d.realizedPnl)||![d.tradeCount,d.openCount].every(x=>Number.isSafeInteger(x)&&x>=0)))throw Error();
        renderRecord(history,days);
      }catch{if(!stopped)history.replaceChildren(el('p','dt-meta','History unavailable. Close and reopen the record to retry.'));}
      finally{clearTimeout(timeout);recordRequest=null;}
    }
    let stopped=false,controller=null,last=null,live=null,fingerprint='',expiry=null;
    function show(snapshot,offline=false){
      clearTimeout(expiry);
      const newest=Math.max(...snapshot.events.map(e=>Date.parse(e.at)).filter(t=>t<=Date.now()));
      const hot=newest+120000>Date.now();
      const boundary=Math.min(hot?newest+120000:Infinity,when(live?.nextReviewAt)&&Date.parse(live.nextReviewAt)>Date.now()?Date.parse(live.nextReviewAt):Infinity,...snapshot.positions.filter(p=>p.status==='open'&&markable(p))
        .flatMap(p=>[Date.parse(p.quoteAt)+90001,Date.parse(p.startsAt)]));
      if(!offline&&num(boundary)&&boundary-Date.now()<2147483647)expiry=setTimeout(()=>{if(!stopped)show(snapshot);},Math.max(1,boundary-Date.now()));
      const next=JSON.stringify([snapshot,live,offline,hot,nextReview(live,offline),snapshot.positions.map(markable)]);
      if(next===fingerprint)return;
      paint(body,snapshot,live,offline,ui);fingerprint=next;
    }
    async function refresh(opening=false){
      if(stopped||document.hidden||controller)return;
      // On direct links the router reveals the panel after the journal mounts.
      // Fetch that first snapshot immediately, without polling inactive tabs.
      const direct=opening===true&&tradeRoute();
      if(!direct&&root.closest?.('[hidden]'))return;
      controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),12000);
      try{
        const response=await fetch('/api/desk-autopilot/trades?day='+day,
          {method:'GET',cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
        if(!response.ok)throw Error('unavailable');
        const payload=await response.json();
        if(stopped)return;
        if(payload?.day!==day||!['pending','published','held'].includes(payload.state))throw Error('invalid');
        if(payload.state!=='published'){
          clearTimeout(expiry);last=null;live=payload.live;fingerprint='';body.replaceChildren();
          if(live){
            const latest=reviews(live).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
            body.append(decisionStrip(latest?{...latest,review:true}:null,live,false),scanView(live.scan));
            const recap=recapView(live.recap);if(recap)body.append(recap);
          }else body.append(scanView(null));
          status.textContent=payload.state==='held'?'Trading is on hold for this slate. No new ledger is published.':'Waiting for the first published paper ledger.';
          return;
        }
        const snapshot=payload.snapshot?.portfolio??payload.snapshot;
        if(!valid(snapshot,day)||last&&Date.parse(snapshot.asOf)<Date.parse(last.asOf))throw Error('invalid');
        const changed=last?.events.length!==snapshot.events.length;
        live=payload.live;show(snapshot);last=snapshot;status.textContent='';
        if(ui.recordOpen && changed)void loadRecord();
      }catch{
        if(stopped)return;
        status.textContent='Trade log unavailable. Retrying automatically.';
        if(last)show(last,true);
        else body.replaceChildren(scanView(live?.scan,true));
      }finally{clearTimeout(timeout);controller=null;}
    }
    function editionUpdate(event){
      if(event.detail?.day!==day||!Array.isArray(event.detail.positions))return;
      ui.edition=event.detail;
      if(last)paint(body,last,live,status.textContent!=='',ui);
    }
    root.addEventListener?.('desk-trades-edition',editionUpdate);
    const timer=setInterval(refresh,30000);
    function onAlert(event){
      if(event.data?.type!=='desk-trade-update'||!tradeRoute())return;
      if(event.data.day&&event.data.day!==day)return;
      void refresh();
    }
    window.navigator?.serviceWorker?.addEventListener('message',onAlert);
    const route=()=>{if(tradeRoute())setTimeout(refresh,0);};
    window.addEventListener?.('popstate',route);
    window.addEventListener?.('hashchange',route);
    document.addEventListener('visibilitychange',refresh);
    root.addEventListener?.('desk-trades-refresh',refresh);
    function cleanup(){
      window.navigator?.serviceWorker?.removeEventListener('message',onAlert);
      stopped=true;recordRequest?.abort();root.removeEventListener?.('desk-trades-edition',editionUpdate);window.removeEventListener?.('hashchange',route);window.removeEventListener?.('popstate',route);clearTimeout(expiry);controller?.abort();clearInterval(timer);document.removeEventListener('visibilitychange',refresh);
      root.removeEventListener?.('desk-trades-refresh',refresh);
      if(active.get(root)===cleanup)active.delete(root);
    }
    active.set(root,cleanup);void refresh(true);
    return cleanup;
  }
  window.deskTrades=Object.freeze({mount});
})();
