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
  const round = n => Math.round(n*1e8)/1e8;
  const same = (a,b) => Math.abs(a-b)<1e-5;
  const sum = (rows,key) => round(rows.reduce((total,p)=>total+p[key],0));
  const signed = n => Math.abs(n)<.005 ? money(0) : (n>0 ? '+' : '') + money(n);
  const price = n => num(n) ? compact.format(n*100)+'¢' : '—';
  const tone = n => n>=.005 ? 'dt-gain' : n<=-.005 ? 'dt-loss' : '';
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
          if(key==='condition'&&url.hostname==='data-api.polymarket.com'&&url.pathname==='/v2/resolutions'&&
             values.length===1&&/^0x[a-f0-9]{64}$/i.test(values[0]))continue;
          if(!['event','gameId','dates','limit'].includes(key)||values.length!==1||!/^\d+$/.test(values[0]))url.searchParams.delete(key);
        }
        const a=el('a','dt-link',raw===p.resultSource?'Verify result':url.hostname.includes('polymarket')?'View market':'View source');
        a.target='_blank';a.rel='noopener noreferrer';a.href=url.href;
        a.dataset.dtKey='source-'+p.index;
        return a;
      }catch{ /* A missing URL does not remove the position. */ }
    }
  }
  function valid(s,day){
    if(!s||s.day!==day||s.version!==1||!when(s.asOf)||s.bankroll!==100||
      !num(s.cash)||s.cash<0||!num(s.realizedPnl)||![s.equity,s.unrealizedPnl].every(v=>v===null||num(v))||
      !Array.isArray(s.positions)||!Array.isArray(s.events))return false;
    const ids=new Set();
    for(const p of s.positions){
      if(!p||!Number.isInteger(p.index)||ids.has(p.index)||s.positions[p.index]!==p||!has(p.selection)||
       !['open','watching','sold','settled'].includes(p.status)||
       (p.status==='open'&&(!num(p.shares)||p.shares<=0||!num(p.costBasis)||p.costBasis<=0)))return false;
      ids.add(p.index);
    }
    const seen=new Set();
    for(const e of s.events){
      const p=s.positions[e?.index];
      if(!e||!p||!Number.isInteger(e.index)||e.marketId!==p.marketId||e.fixtureId!==p.fixtureId||e.selection!==p.selection||
          !Object.hasOwn(verbs,e.type)||!has(e.reason)||!when(e.at)||Date.parse(e.at)>Date.parse(s.asOf)||
          !num(e.amount)||e.amount<0||e.id==null||seen.has(e.id))return false;
      seen.add(e.id);
    }
    const open=s.positions.filter(p=>p.status==='open');
    return open.length<=(s.strategy==='active-v2'?20:4)&&same(s.cash+sum(open,'costBasis'),s.bankroll+s.realizedPnl);
  }
  const inPlay=p=>p?.live&&p.quoteStatus==='fresh'&&Date.parse(p.startsAt)<=Date.now()&&
    [p.quoteAt,p.live.observedAt,p.live.checkedAt].every(t=>when(t)&&Date.parse(t)<=Date.now()&&Date.now()-Date.parse(t)<=25000);
  function gameLine(l,league){
    const unit=league==='nhl'?'P':league==='ncaam'?'H':'Q';
    const periods=unit==='P'?3:unit==='H'?2:4;
    const period=l.period>periods?'OT'+(l.period-periods):unit+l.period;
    return l.away+'–'+l.home+' · '+period+' '+(l.phase==='Play'?l.clock:l.phase)+
      (num(l.actual)?' · '+l.actual+' '+String(l.metric).replaceAll('_',' '):'');
  }
  function markable(p){
    const t=Date.parse(p.quoteAt);
    return p.status==='open'&&!p.holdToFinal&&p.quoteStatus==='fresh' && num(t) && t<=Date.now() && Date.now()-t<=90000 &&
      probability(p.markPrice)&&p.markPrice>0&&num(p.marketValue)&&same(p.markPrice*p.shares,p.marketValue)&&
      when(p.startsAt)&&(Date.now()<Date.parse(p.startsAt)||inPlay(p));
  }
  const shortTime=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit',timeZoneName:'short'});
  const startTime=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
  const pacificTime=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles',timeZoneName:'short'});
  const shortDate=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
  const shortStamp=t=>when(t)?shortTime.format(new Date(t)):'Time unavailable';
  const priceLabel=n=>num(n)?Number((n*100).toFixed(2))+'¢':'—';
  const roi=n=>Math.abs(n)<.00005?'0.00%':(n>0?'+':'')+(n*100).toFixed(2)+'%';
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
    sub.append(el('span','dt-after','Cash '+money(e.before)+' → '+money(e.cash)));
    title.append(sub);
    const details=group('dt-fill-details',timeNode(e.at),el('p','dt-meta',facts.join(' · ')),el('p','dt-reason',e.reason));
    details.append(el('p','dt-meta','After this trade · '+money(e.invested)+' open cost · '+signed(e.realized)+' realized so far'));
    if(e.live)details.append(el('p','dt-facts','At fill · '+gameLine(e.live,e.league)+' · Score checked '+stamp(e.live.observedAt)));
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
    const quote=p.quoteStatus==='fresh'&&(offline||!(open?markable(p):when(p.quoteAt)&&Date.parse(p.quoteAt)<=Date.now()&&Date.now()-Date.parse(p.quoteAt)<=90000&&(Date.parse(p.startsAt)>Date.now()||inPlay(p))))?'Last quote':
      Object.hasOwn(quotes,p.quoteStatus)?quotes[p.quoteStatus]:'Quote unavailable';
    const compactQuote=offline?'Offline':started?'Awaiting result':p.quoteStatus==='thin'?'Low liquidity':
      p.quoteStatus==='hold_to_final'?'Held to final':p.quoteStatus==='stale'||p.quoteStatus==='fresh'?'Quote expired':'No quote';
    const key='position-'+p.index;
    const match=ui.edition?.positions.find(a=>a.marketId===p.marketId&&a.fixtureId===p.fixtureId&&a.selection===p.selection);
    const score=el('span','dt-score');score.hidden=true;
    const playing=!offline&&inPlay(p);
    const game=playing?null:window.deskTradeGame?.(p.fixtureId,p.startsAt,score);
    if(playing){score.hidden=false;score.textContent='In play · '+gameLine(p.live,p.league)+' · '+stamp(p.live.observedAt);}
    const competition=game?.league||(has(p.league)?p.league.toUpperCase():match?.league?.toUpperCase());
    const start=when(p.startsAt)?startTime.format(new Date(p.startsAt)):'';
    const kind={h2h:'Winner',spreads:'Spread',totals:'Game total',player_prop:'Player prop'}[p.kind??match?.kind];
    const caption=[competition,kind,start].filter(Boolean).join(' · ');
    const name=group('dt-instrument',el('strong','dt-selection',p.selection),el('span','dt-game',caption),score);
    const action=control('',key,()=>{},'dt-position-toggle');
    const cost=group('dt-price-block',el('strong','',watch?'—':money(p.costBasis)),el('span','',watch?'No stake':priceLabel(p.entryPrice)+' entry'));
    const model=group('dt-price-block',el('strong','',probability(estimate)?percent(estimate):'—'),el('span','','Astra est.'));
    let value;
    if(open)value=group('dt-price-block dt-mark',el('strong',marked?tone(p.marketValue-p.costBasis):'dt-unpriced',
      marked?signed(p.marketValue-p.costBasis):'—'),el('span','',marked?priceLabel(p.markPrice)+' bid':compactQuote));
    else value=group('dt-price-block dt-mark',el('strong',watch?'':tone(p.realizedPnl),watch?(p.latestAction==='buy'?'No fill':actionNames[p.latestAction]||'Watch'):signed(p.realizedPnl)),el('span','',watch?'Review':status));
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
    const matchup=match??(p.away&&p.home?p:game);
    const label=matchup?matchup.away+' vs. '+matchup.home:null;
    if(label)panel.append(el('strong','dt-match',label));
    if(playing)panel.append(el('p','dt-facts','ESPN · '+gameLine(p.live,p.league)+' · Checked '+stamp(p.live.observedAt)));
    if(open)panel.append(el('p','dt-facts',compact.format(p.shares)+' shares · '+money(p.costBasis)+' cost · '+
      price(p.entryPrice)+' entry'),el('p','dt-facts',marked?'Mark '+price(p.markPrice)+' · '+money(p.marketValue)+' value':'Mark unavailable'));
    else if(!watch&&num(p.realizedPnl))panel.append(el('p','dt-facts','Realized '+signed(p.realizedPnl)+(num(p.exitPrice)?' · Exit '+price(p.exitPrice):'')));
    if(probability(estimate))panel.append(el('p','dt-meta','Astra estimate '+percent(estimate)+
      (!p.discovered&&probability(p.probability)&&p.probability!==estimate?' · Opened at '+percent(p.probability):'')));
    const profit=marked?p.marketValue-p.costBasis:!open&&!watch?p.realizedPnl:null;
    if(num(profit)&&p.costBasis>0)panel.append(el('p','dt-facts',(open?'Marked':'Realized')+' return on cost · '+roi(profit/p.costBasis)));
    if(available)panel.append(el('p','dt-facts','Latest buy price '+price(p.askCost)+' including fees · '+compact.format(p.askSize)+' shares offered · '+stamp(p.quoteAt)),
      el('p','dt-meta','Price and available size can change. The bid is the price used to value a sale.'));
    if(open&&num(p.shares))panel.append(el('p','dt-meta','If held to settlement · Win '+signed(p.shares-p.costBasis)+' · Loss '+signed(-p.costBasis)+' net'));
    if(when(p.startsAt))panel.append(el('p','dt-meta',(started?'Started ':'Starts ')+stamp(p.startsAt)));
    if(when(p.closedAt))panel.append(el('p','dt-meta',status+' · '+stamp(p.closedAt)));
    const fills=ui.receipts.filter(e=>e.index===p.index);
    if(when(p.latestReviewAt)&&Date.parse(p.latestReviewAt)<=Date.now()&&has(p.latestReason)&&Object.hasOwn(actionNames,p.latestAction)){
      const proposal=['buy','sell'].includes(p.latestAction)&&!fills.some(e=>e.reviewId&&e.reviewId===p.latestReviewId);
      panel.append(el('h4','dt-subhead','Last review · '+actionNames[p.latestAction]+(proposal?' proposed, no fill':'')+' · '+shortStamp(p.latestReviewAt)),
        el('p','dt-reason',p.latestReason));
    }
    if(has(match?.reason))panel.append(el('h4','dt-subhead','Opening rationale'),el('p','dt-reason',match.reason));
    if(has(match?.risk))panel.append(el('h4','dt-subhead','Risk'),el('p','dt-reason',match.risk));
    if(fills.length){
      panel.append(el('h4','dt-subhead','Position history'));
      for(const e of fills){
        const verb=e.add?'Added':verbs[e.type];
        panel.append(control(shortStamp(e.at)+' · '+verb+' '+money(e.amount)+' · Cash '+money(e.cash)+' ↗',
          'receipt-'+e.id,()=>ui.goReceipt(e),'dt-crosslink dt-position-fill'));
      }
    }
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
  const reviewLabel=r=>r?.trigger==='in_play'?'In-game review':r?.trigger==='price_move'?'Price move review':r?.trigger==='new_quotes'?'New quotes review':'Model review';
  function activityBrief(timeline){
    const reviews=timeline.filter(e=>e.review);
    const markets=new Set(reviews.flatMap(r=>r.actions.map(a=>a.marketId).filter(has)));
    const count=reviews.length+' review'+(reviews.length===1?'':'s')+
      (markets.size?' across '+markets.size+' contract'+(markets.size===1?'':'s'):'')+'.';
    const closest=reviews[0]?.actions.filter(a=>a.action==='skip'&&has(a.selection)&&
      probability(a.requiredProbability)&&a.requiredProbability>a.probability)
      .sort((a,b)=>(a.requiredProbability-a.probability)-(b.requiredProbability-b.probability))[0];
    if(closest?.riskLimit>0&&num(closest.riskLimit)&&num(closest.minimumCost)&&closest.minimumCost>closest.riskLimit)
      return count+' Closest pass was '+closest.selection+'. The smallest order cost '+money(closest.minimumCost)+
        ' and Astra’s risk limit was '+money(closest.riskLimit)+'.';
    return count+(closest?' Closest pass was '+closest.selection+'. Astra estimated '+percent(closest.probability)+
      ' and needed '+percent(closest.requiredProbability)+' to cover costs and the minimum order.':
      ' Open a review to compare Astra’s estimates with prices and see which decisions changed cash.');
  }
  function reviewRow(review,byIndex,opened,ui){
    const row=group('dt-event dt-review',group('dt-line',el('span','dt-verb dt-review-tag',reviewLabel(review)),
      timeNode(review.at)),el('p','dt-reason',review.summary));
    const holds=[];
    for(const a of review.actions){
      const name=a.selection || byIndex.get(a.index)?.selection || 'Selection '+(a.index+1);
      const title=[actionNames[a.action],name,percent(a.probability)];
      if(a.action==='buy'&&num(a.amount))title.push(money(a.amount)+' proposed');
      if(['buy','sell'].includes(a.action)&&probability(a.limit))title.push(price(a.limit)+' limit');
      const detail=group('dt-action',el('strong','',title.join(' · ')),el('p','dt-meta',a.reason));
      if(a.live)detail.append(el('p','dt-facts','At review · '+a.away+' at '+a.home+' · '+gameLine(a.live,a.league)+' · '+stamp(a.live.observedAt)));
      if(a.proposedAction==='buy'&&has(a.constraint))
        detail.append(el('p','dt-meta','Buy withheld · '+a.constraint));
      const f=a.forecasts;
      if(num(f?.medianTotal))detail.append(el('p','dt-meta','Median combined score · '+compact.format(f.medianTotal)));
      if(Number.isInteger(f?.forecasts)&&f.forecasts>=3&&f.forecasts<=5&&Number.isInteger(f.favor)&&f.favor>=0&&f.favor<=f.forecasts)
        detail.append(el('p','dt-meta',f.favor+' of '+f.forecasts+' Desk score forecasts favored this side.'));
      if(probability(f?.medianProbability)&&Number.isInteger(f.estimates)&&f.estimates>=3&&f.estimates<=5)
        detail.append(el('p','dt-meta','Median estimate from '+f.estimates+' agents · '+percent(f.medianProbability)));
      if(['buy','skip'].includes(a.action)&&probability(a.requiredProbability))
        detail.append(el('p','dt-meta','Minimum win probability for entry · '+percent(a.requiredProbability)));
      if(['buy','sell'].includes(a.action)){
        const fill=ui.receipts.find(e=>e.reviewId===review.id&&e.index===a.index&&
          (!a.marketId||a.marketId===e.marketId)&&e.type===a.action.toUpperCase());
        if(fill)detail.append(control('Filled '+money(fill.amount)+' at '+price(fill.price)+' · Cash '+money(fill.cash)+' ↗',
          'decision-'+fill.id,()=>ui.goReceipt(fill),'dt-crosslink'));
        else detail.append(el('p','dt-meta',a.missed?'No fill. '+a.missed+' Cash unchanged.':'No fill recorded. Cash unchanged by this proposal.'));
      }
      if(['sell','hold'].includes(a.action)&&probability(a.bidNet)&&when(a.priceAt))
        detail.append(el('p','dt-meta','Net bid at review '+price(a.bidNet)+' · '+stamp(a.priceAt)));
      if(['buy','skip'].includes(a.action)&&num(a.estimatedNetRoi)&&a.askCost>0&&a.askCost<1&&when(a.priceAt)){
        detail.append(el('p','dt-meta','Estimated net ROI '+percent(a.estimatedNetRoi)+' at '+price(a.askCost)+' per share · '+stamp(a.priceAt)));
        if(num(a.minimumShares)&&a.minimumShares>0&&num(a.minimumCost)&&a.minimumCost>0)
          detail.append(el('p','dt-meta','Minimum order · '+compact.format(a.minimumShares)+' '+(a.minimumShares===1?'share':'shares')+
            ' for '+money(a.minimumCost)+' including fees'));
        if(num(a.riskLimit)&&a.riskLimit>=0&&a.riskLimit<=10)
          detail.append(el('p','dt-meta',(review.strategy==='active-v2'?'Contract limit at review · ':'Game exposure limit at review · ')+money(a.riskLimit)));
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
    if(!when(live.nextReviewAt))return live.inPlay?'Watching live prices':'No review scheduled';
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
    const last=group('dt-decision',el('span','dt-label',entry?.review?reviewLabel(entry):entry?'Paper trade':'Decision'),
      el('strong','',lastDecision(entry)));
    if(entry){const time=timeNode(entry.at);time.textContent=shortStamp(entry.at);time.title=stamp(entry.at);last.append(time);}
    const next=group('dt-decision',el('span','dt-label','Next review'),el('strong','',when(live?.nextReviewAt)&&nextReview(live,offline)===stamp(live.nextReviewAt)?shortStamp(live.nextReviewAt):nextReview(live,offline)));
    if(!offline&&live?.enabled===true&&live.state==='active'&&live.intervalMinutes===15&&when(live.nextReviewAt)&&Date.parse(live.nextReviewAt)>Date.now())
      next.append(el('span','dt-meta','Scheduled every 15 minutes · Extra checks on fresh prices'));
    if(live?.inPlay&&live.enabled&&!offline)next.append(el('span','dt-meta','In play · Checking scores and quotes about every 10 seconds. Changes can prompt another review after two minutes.'));
    if(live?.state==='paused'&&live.enabled&&when(live.nextReviewAt))next.append(el('span','dt-meta','Last review unavailable. No order carried forward.'));
    return group('dt-decisions',last,next);
  }
  const scanKinds=[['h2h','Game winners'],['spreads','Spreads'],['totals','Game totals'],['player_prop','Player props']];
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
      if(key==='totals'&&scan.eligible?.totals==null&&scan.reviewed?.totals==null)continue;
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
  function recordButton(ui){
    const button=control('7-day record','record',()=>{
      ui.recordOpen=!ui.recordOpen;button.setAttribute('aria-expanded',String(ui.recordOpen));
      ui.history.hidden=!ui.recordOpen;
      if(ui.recordOpen)ui.loadRecord();
    },'dt-record-btn');
    button.setAttribute('aria-expanded',String(ui.recordOpen));button.setAttribute('aria-controls','dt-performance');
    return button;
  }
  // A dollar can be traded multiple times. Attribute every receipt to
  // its funded contract, never to a watch slot or an unfilled proposal.
  function performance(s,open,priced,covered,ui){
    const empty=label=>({label,bought:0,returned:0,open:0,pnl:0,value:0,priced:true});
    const byKind=new Map([...scanKinds,['other','Other']].map(([k,label])=>[k,empty(label)]));
    const total=empty('All markets');
    total.priced=covered;
    for(const e of ui.receipts){
      const bucket=byKind.get(s.positions[e.index].kind)??byKind.get('other');
      for(const row of [bucket,total]){
        if(e.type==='OPEN'||e.type==='BUY')row.bought+=e.amount;
        else {row.returned+=e.amount;row.pnl+=e.pnl;}
      }
    }
    for(const p of open){
      for(const row of [byKind.get(p.kind)??byKind.get('other'),total]){
        row.open+=p.costBasis;
        if(priced.includes(p))row.value+=p.marketValue;
        else row.priced=false;
      }
    }
    const resources=s.cash+total.open;
    const closed=total.bought-total.open;
    const toggle=control('Returns by market','returns',()=>{},'dt-record-btn');
    const headline=group('dt-line dt-performance-line',group('dt-inline',
      el('strong','',percent(resources?total.open/resources:0)+' deployed'),
      el('span','dt-meta',money(total.bought)+' in buys'),
      el('span','dt-meta',money(total.returned)+' returned'),
      el('span','dt-meta',closed>.00001?roi(total.pnl/closed)+' closed ROI':'No closed trades')),toggle);
    const columns=['Bought','Returned','Open cost','Open P&L','Open ROI','Closed cost','Closed P&L','Closed ROI'];
    const table=el('table','dt-returns');
    table.setAttribute('aria-label','Paper trading returns by market');
    const head=el('thead'),header=el('tr'),body=el('tbody');
    for(const name of ['Market',...columns]){
      const th=el('th','',name);th.scope='col';header.append(th);
    }
    head.append(header);
    for(const [k,row] of [...byKind,['total',total]]){
      if(k==='other'&&!row.bought)continue;
      const tr=el('tr'),th=el('th','',row.label);th.scope='row';tr.append(th);
      const basis=round(row.bought-row.open),done=basis>.00001,holding=row.open>.00001;
      const unrealized=round(row.value-row.open),marked=holding&&row.priced;
      const values=[money(row.bought),money(row.returned),money(row.open),
        marked?signed(unrealized):holding?'Pending':'—',marked?roi(unrealized/row.open):'—',
        money(done?basis:0),done?signed(row.pnl):'—',done?roi(row.pnl/basis):'—'];
      values.forEach((v,i)=>{
        const color=marked&&(i===3||i===4)?tone(unrealized):done&&i>=6?tone(row.pnl):'';
        const cell=el('td',color,v);
        cell.dataset.label=columns[i];
        tr.append(cell);
      });
      body.append(tr);
    }
    table.append(head,body);
    const detail=group('dt-performance-detail',table,
      el('p','dt-meta','Deployed is open cost divided by cash plus open cost. Bought counts every entry and addition, including reused cash. Returned includes principal from sales and payouts. Open ROI uses current bids after fees and requires a fresh price for every holding in that row. Closed ROI divides realized P&L by the cost of closed trades. Day return uses the $100 start.'));
    disclosureButton(toggle,detail,'returns',ui);
    return group('dt-performance',headline,detail);
  }
  function summary(s,open,offline,ui){
    const cost=sum(open,'costBasis'),priced=offline?[]:open.filter(markable);
    const covered=priced.length===open.length&&num(s.equity)&&num(s.unrealizedPnl)&&
      same(s.equity,s.cash+sum(priced,'marketValue'))&&same(s.equity,s.bankroll+s.realizedPnl+s.unrealizedPnl);
    const exits=s.events.filter(e=>['SELL','SETTLE'].includes(e.type)).length;
    const pnl=covered?round(s.equity-s.bankroll):null;
    const balance=metric('Paper balance',money(covered?s.equity:s.cash+cost));
    balance.append(el('span','dt-small',!open.length?'All cash':covered?'Marked equity':'At cost'));
    const day=metric('Day P&L',covered?signed(pnl):'Pending',covered?tone(pnl):'dt-unpriced');
    day.append(el('span','dt-small',covered?roi(pnl/s.bankroll)+' return':priced.length+' of '+open.length+' priced'));
    const realized=metric('Realized P&L',signed(s.realizedPnl),tone(s.realizedPnl));
    realized.append(el('span','dt-small',roi(s.realizedPnl/s.bankroll)+' realized ROI on $100'));
    const invested=metric('Open cost',money(cost));
    invested.append(el('span','dt-small',open.length+' open'));
    const available=metric('Cash',money(s.cash));
    available.append(el('span','dt-small',offline?'Last saved':'Available'));
    const floating=metric('Open P&L',covered?signed(s.unrealizedPnl):'—',covered?tone(s.unrealizedPnl):'');
    floating.append(el('span','dt-small',!open.length?'No exposure':covered?'At net bids':'Incomplete'));
    const ledger=group('dt-ledger',balance,day,available,invested,realized,floating);
    const allocation=group('dt-allocation');
    allocation.setAttribute('aria-label','Open positions at cost and uninvested cash');
    for(const [i,p] of [...open,{costBasis:s.cash,selection:'Cash'}].entries()){
      if(!p.costBasis)continue;
      const bar=el('span','dt-segment');bar.dataset.slot=i===open.length?'cash':String(i%4);
      bar.style?.setProperty('flex',String(p.costBasis));
      bar.title=p.selection+' · '+money(p.costBasis);allocation.append(bar);
    }
    const partial=priced.length&&priced.length<open.length?
      ' Priced positions only · '+signed(sum(priced,'marketValue')-sum(priced,'costBasis'))+'.':'';
    // Compare current two-sided prices for the whole position. The gap is
    // already in the mark. It is never deducted from the account again.
    const twoSided=covered&&open.length>0&&open.every(p=>askAvailable(p,offline)&&
      p.askSize>=p.shares&&p.askCost>p.markPrice);
    const replacement=twoSided?round(open.reduce((v,p)=>v+p.shares*p.askCost,0)):null;
    const proceeds=sum(priced,'marketValue');
    const explanation=offline?'Showing the last saved balances.'+(open.length?' Open positions are shown at cost until the feed recovers.':' The full balance was in cash.'):
      !open.length?(exits?'All positions closed. Cash includes every payout and sale.':'The full balance is in cash.'):
      twoSided?'Buying the same shares now would cost '+money(replacement)+'. Selling would return '+money(proceeds)+'. The '+money(replacement-proceeds)+' gap includes spreads and fees.':
      covered?'Cash plus '+money(proceeds)+' at current bids after fees. The bar shows cash and open cost.':
      'Cash plus open cost until every pick has a fresh bid or final result.'+partial;
    const meta=group('dt-line dt-balance-meta',el('p',offline?'dt-caution':'dt-meta',explanation),
      el('span','dt-meta dt-asof','Updated '+shortStamp(s.asOf)));
    const watch=el('a','dt-crosslink','Watch with the show ↗');
    watch.href='/desk?trades=1';
    const bar=group('dt-line dt-summary-title',group('dt-inline',el('h2','dt-section','Astra’s account'),
      el('span','dt-small',money(s.bankroll)+' start · '+shortDate.format(new Date(s.day))+' PT'),watch),recordButton(ui));
    return group('dt-summary',bar,ledger,allocation,meta,performance(s,open,priced,covered,ui));
  }
  function renderRecord(container,days){
    const title=el('h3','dt-section','Last 7 days');
    const sub=el('p','dt-meta','Each Pacific trading day starts with $100. Later payouts go back to the day that bought the contract. Realized ROI is closed profit or loss divided by starting cash.');
    const grid=group('dt-history-grid');
    const header=group('dt-history-row dt-history-header',...['Trading day','Trades','Cash','Open cost','Realized P&L','ROI'].map(t=>el('span','',t)));
    grid.append(header);
    for(const d of days){
      const link=el('a','dt-history-row');
      link.href='/trades?astra='+d.day;link.dataset.dtKey='day-'+d.day;
      const label=group('dt-history-day',el('strong','',shortDate.format(new Date(d.day))),el('small','',d.openCount?d.openCount+' open':'All cash'));
      link.append(label,el('span','',String(d.tradeCount)),el('span','',money(d.cash)),el('span','',money(d.openCost)),
        el('span',tone(d.realizedPnl),signed(d.realizedPnl)),el('strong',tone(d.realizedPnl),roi(d.realizedPnl/d.bankroll)));
      grid.append(link);
    }
    container.replaceChildren(title,sub,days.length?grid:el('p','dt-meta','No published ledgers in the past seven days.'));
  }
  // Only funded positions participate. Cash already includes every sale and
  // settlement. Shares include additions and pay $1 each on a win.
  function scenarios(s,open,offline,ui){
    const box=group('dt-scenarios');
    if(!open.length){
      box.append(el('p','dt-empty','No open positions to simulate. '+money(s.cash)+' is in paper cash.'));
      return box;
    }
    const outcomes=ui.outcomes;
    const rows=open.map(p=>{
      const key=JSON.stringify([p.index,p.fixtureId,p.marketId,p.selection]);
      const options=[['win','Win',p.shares],['loss','Loss',0]];
      if(p.holdToFinal)options.push(['refund','Refund',p.costBasis]);
      if(!offline&&markable(p))options.push(['bid','Exit at '+priceLabel(p.markPrice),p.marketValue]);
      const buttons=group('dt-switch dt-outcomes');
      buttons.setAttribute('role','group');buttons.setAttribute('aria-label','Scenario for '+p.selection);
      for(const [id,label] of options){
        const b=control(label,'outcome-'+p.index+'-'+id,()=>{
          if(outcomes.get(key)===id)outcomes.delete(key);else outcomes.set(key,id);
          draw();
        },'dt-choice');
        b.dataset.outcome=id;buttons.append(b);
      }
      const info=group('dt-scenario-name',el('strong','dt-selection',p.selection),
        el('span','dt-meta',money(p.costBasis)+' cost · '+compact.format(p.shares)+' shares'));
      const result=group('dt-price-block dt-scenario-return');
      const row=group('dt-scenario-row',info,buttons,result);
      return {p,key,options,buttons,row,result};
    });
    const output=el('output','dt-projection');output.setAttribute('aria-live','polite');
    function draw(){
      let low=s.cash,high=s.cash,remaining=0;
      for(const {p,key,options,buttons,result} of rows){
        const choice=options.find(([id])=>id===outcomes.get(key)&&(id!=='bid'||markable(p)));
        if(!choice)outcomes.delete(key);
        for(const b of buttons.children)b.setAttribute('aria-pressed',String(b.dataset.outcome===choice?.[0]));
        if(choice){
          const returned=choice[2],net=round(returned-p.costBasis);
          low+=returned;high+=returned;
          result.replaceChildren(el('strong',tone(net),signed(net)),el('span','',money(returned)+' back'));
        }else{
          remaining++;high+=p.shares;
          result.replaceChildren(el('strong','',money(0)+' – '+money(p.shares)),el('span','','Possible return'));
        }
      }
      const min=round(low-s.bankroll),max=round(high-s.bankroll);
      const range=(fn,a,b)=>remaining?fn(a)+' to '+fn(b):fn(a);
      const color=remaining?'':tone(min);
      output.replaceChildren(metric(remaining?'Ending cash range':'Ending cash',range(money,low,high)),
        metric('Day P&L',range(signed,min,max),color),metric('Day return',range(roi,min/s.bankroll,max/s.bankroll),color));
    }
    function setAll(result){
      outcomes.clear();
      if(result)for(const row of rows)outcomes.set(row.key,result);
      draw();
    }
    const tools=group('dt-inline',control('All win','all-win',()=>setAll('win'),'dt-preset'),
      control('All lose','all-lose',()=>setAll('loss'),'dt-preset'),control('Reset','clear-outcomes',()=>setAll(null),'dt-crosslink'));
    box.append(group('dt-line',el('h3','dt-section','What if these picks settle?'),tools),
      el('p','dt-meta','Start with '+money(s.cash)+' in '+(offline?'last saved ':'')+'cash, including closed trades. Choose an outcome for each open pick. Unselected picks show the full range.'),
      ...rows.map(x=>x.row),output,
      el('p','dt-meta','Hypothetical only. Wins return $1 per share and losses return $0. '+
        (rows.some(r=>r.options.some(([id])=>id==='bid'))?'An exit uses the current bid after fees and clears when the quote expires. ':'')+
        'Choices stay in this tab and never affect Astra’s ledger.'));
    draw();
    return box;
  }
  const upcoming=p=>p.status==='watching'&&!p.retired&&!p.result&&(Date.parse(p.startsAt)>Date.now()||inPlay(p));
  function positionsView(s,open,offline,ui){
    const past=s.day!==pacificDay.format(Date.now());
    const groups={open,closed:s.positions.filter(p=>['sold','settled'].includes(p.status)),
      watch:s.positions.filter(p=>past?p.status==='watching'&&!p.retired:upcoming(p))};
    if(!ui.section||!ui.manualSection&&!groups[ui.section]?.length)
      ui.section=open.length?'open':groups.closed.length?'closed':groups.watch.length?'watch':'open';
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
        watch:past?'Unfunded picks at the end of this session.':'Markets on the watchlist. No paper cash is invested.'};
      const empty={open:'No open positions.',closed:'No positions have closed.',watch:'No selections on the watchlist.'};
      const list=group('dt-grid',...items.map((p,i)=>position(p,offline,ui,i)));
      content.replaceChildren(...(items.length?[el('p','dt-meta dt-explain',hints[key]),headings,list]:[el('p','dt-empty',empty[key])]));
    };
    const tabs=switcher('Position status','section',[['open','Open '+open.length],['closed','Closed '+groups.closed.length],['watch',(past?'Watched ':'Watching ')+groups.watch.length]],ui,key=>{
      ui.manualSection=true;draw(key);
    });
    draw(ui.section);
    return {tabs,content};
  }
  // Append order is authoritative when several trades share one timestamp.
  // Reconstruct before reversing the tape. A review is never a cash movement.
  function receipts(s){
    let cash=s.bankroll,realized=0;
    const held=new Map(),closed=new Set();
    const rows=s.events.map(e=>{
      const entry=e.type==='OPEN'||e.type==='BUY';
      const prior=held.get(e.index),add=e.type==='BUY'&&!!prior;
      const before=cash,cost=prior?.cost??0;
      if(closed.has(e.index)||!num(e.shares)||e.shares<=0||!probability(e.price)||!same(e.shares*e.price,e.amount))
        throw Error('invalid fill');
      cash=round(cash+(entry?-e.amount:e.amount));
      if(entry){
        if(!e.amount||e.type==='OPEN'&&prior)throw Error('invalid entry');
        held.set(e.index,{cost:round(cost+e.amount),shares:round((prior?.shares??0)+e.shares)});
      }else{
        const p=s.positions[e.index];
        if(!prior||!same(prior.shares,e.shares)||!num(e.pnl)||!same(e.amount-cost,e.pnl)||
           p.status!==(e.type==='SELL'?'sold':'settled')||!same(p.realizedPnl,e.pnl))throw Error('unmatched exit');
        held.delete(e.index);closed.add(e.index);realized=round(realized+e.pnl);
      }
      if(cash<0)throw Error('overspent');
      return {...e,add,review:false,before,cash,realized,invested:round(s.bankroll+realized-cash)};
    });
    const open=s.positions.filter(p=>p.status==='open');
    if(!same(s.cash,cash)||!same(s.realizedPnl,realized)||held.size!==open.length||
       open.some(p=>!same(held.get(p.index)?.cost,p.costBasis)||!same(held.get(p.index)?.shares,p.shares))||
       s.positions.some(p=>['sold','settled'].includes(p.status)&&!closed.has(p.index)))throw Error('balance mismatch');
    return rows;
  }
  function replay(s,events,ui){
    const points=[{cash:s.bankroll,realized:0,invested:0},...events];
    const low=Math.min(...points.map(p=>p.cash)),high=Math.max(...points.map(p=>p.cash));
    const level=n=>high===low?50:10+80*(n-low)/(high-low);
    const plot=group('dt-plot'),readout=group('dt-readout');
    const scroll=group('dt-plot-scroll',plot);
    const scale=group('dt-scale',el('span','',money(high)),el('span','',money(low)));
    plot.setAttribute('role','group');plot.setAttribute('aria-label','Cash after each recorded event');
    readout.setAttribute('aria-live','polite');
    const label=el('span','dt-meta');
    const back=control('←','replay-prev',()=>select(index-1),'dt-preset');
    const next=control('→','replay-next',()=>select(index+1),'dt-preset');
    back.setAttribute('aria-label','Previous balance');next.setAttribute('aria-label','Next balance');
    const end=control('Latest','replay-latest',()=>select(events.length),'dt-crosslink');
    let index;
    const dots=points.map((e,i)=>{
      const step=control('','step-'+i,()=>select(i),'dt-step');
      const name=i?shortStamp(e.at)+' · '+(e.add?'Added to':verbs[e.type])+' '+e.selection:'Start';
      step.title=name+' · '+money(e.cash)+' cash';
      step.setAttribute('aria-label',step.title);
      const current=level(e.cash),after=level(points[i+1]?.cash??e.cash);
      step.style?.setProperty('--level',current+'%');
      step.style?.setProperty('--base',Math.min(current,after)+'%');
      step.style?.setProperty('--move',Math.abs(current-after)+'%');
      step.append(el('span','dt-dot'));return step;
    });
    plot.append(...dots);
    function reveal(){
      if(scroll.scrollWidth>scroll.clientWidth)scroll.scrollLeft=(index+.5)*plot.scrollWidth/points.length-scroll.clientWidth/2;
    }
    function select(i){
      if(i<0||i>=points.length)return;
      index=i;ui.step=i===events.length?null:i;
      const e=points[i];
      label.textContent=i+' / '+events.length;
      back.disabled=i===0;next.disabled=end.disabled=i===events.length;
      dots.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
      reveal();
      const name=i?control((e.add?'Added to':verbs[e.type])+' '+e.selection+' ↘','replay-receipt',()=>ui.goReceipt(e),'dt-crosslink'):
        el('strong','','Starting balance');
      const flow=i?stamp(e.at)+' · '+signed(round(e.cash-e.before))+' cash':'Fresh paper cash for '+shortDate.format(new Date(s.day))+' PT';
      readout.replaceChildren(group('dt-replay-note',name,el('span','dt-meta',flow)),
        metric('Cash',money(e.cash)),metric('Open cost',money(e.invested)),metric('Realized P&L',signed(e.realized),tone(e.realized)));
    }
    select(ui.step??events.length);
    const header=group('dt-line',el('h3','dt-section','Cash by trade'),group('dt-inline',back,label,next,end));
    return {box:group('dt-replay',header,group('dt-plot-row',scale,scroll),readout),reveal};
  }
  function activityView(timeline,s,ui,opened){
    const byIndex=new Map(s.positions.map(p=>[p.index,p]));
    const row=e=>{
      const item=e.review?reviewRow(e,byIndex,opened,ui):eventRow(e,s.day,ui);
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
      const rest=events.slice(4);
      const children=top.map(row);
      if(!events.length||(!s.events.length&&value==='all'))children.unshift(el('p','dt-empty',empty));
      if(rest.length)children.push(disclosure('history','More activity ('+rest.length+')',rest.map(row),opened));
      area.replaceChildren(...children);
    };
    const recent=group('dt-recent');
    const intro=el('p','dt-meta dt-explain');
    let drawn;
    const change=value=>{
      if(drawn===value)return;
      drawn=value;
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
    const reviewAfter=review&&(!last||Date.parse(review.at)>Date.parse(last.at));
    const recent=last&&!reviewAfter&&Date.now()-Date.parse(last.at)<120000;
    const latest=last?(batch.length>1&&batch.every(e=>e.type==='OPEN')?'Astra opened '+batch.length+' positions':
      batch.length>1?batch.length+' portfolio changes':
      'Astra '+(last.add?'added to':verbs[last.type].toLowerCase())+' '+last.selection):'No trades recorded';
    const check=nextReview(live,offline);
    let tag='Latest update',title,copy;
    if(offline){
      tag='Updates paused';title='Showing the last saved portfolio';copy='Live prices are unavailable. The page will retry automatically.';
    }else if(archived){
      tag='Trade archive';title=shortDate.format(new Date(s.day))+' · '+s.events.length+' recorded '+(s.events.length===1?'event':'events');
      copy=open.length?held+' Later results still count toward this day.':'All cash movements for this trading day are shown below.';
    }else if(recent){
      tag=last.type==='SETTLE'?'Settlement · '+shortStamp(last.at):'New paper trade · '+shortStamp(last.at);
      title=latest;
      const realized=sum(batch.filter(e=>num(e.pnl)),'pnl');
      copy=batch.length===1&&last.type!=='SETTLE'?money(last.amount)+(last.type==='SELL'?' returned':' invested')+' at '+priceLabel(last.price)+' per share. '+held:
        batch.every(e=>e.type==='SETTLE')?money(sum(batch,'amount'))+' returned to cash · '+signed(realized)+' realized. '+held:held;
    }else if(live?.state==='closed'){
      title='Today’s reviews are finished';copy=held+(open.length?' Open positions can still settle.':'');
    }else if(reviewAfter){
      tag='Astra’s last review · '+shortStamp(review.at);
      const proposed=review.actions.some(a=>['buy','sell'].includes(a.action));
      title=lastDecision(review)+(proposed?' · No fill':'');
      copy=review.summary;
    }else if(!last){
      title='No trades yet';copy=ui.edition?.summary||held+' Watchlist items have no stake.';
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
      if(reviewAfter)side.append(control('See reasoning →','to-review',()=>ui.goView('reviews'),'dt-crosslink'));
      else if(last)side.append(control(batch.length>1?'See latest changes →':'See last trade →','last-trade',
        ()=>batch.length>1?ui.goView('fills'):ui.goReceipt(last),'dt-crosslink'));
    }
    const box=group('dt-update'+(recent&&!archived&&!offline?' dt-just-traded':''),text,side);
    if(!archived&&!offline&&last&&recent)box.setAttribute('role','status');
    return box;
  }
  function paint(body,s,live,offline,ui){
    const opened=new Set([...body.querySelectorAll('details[open]')].map(d=>d.dataset.dtSection));
    const focused=body.contains(document.activeElement)?document.activeElement?.dataset.dtKey:null;
    const open=s.positions.filter(p=>p.status==='open').sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt)||a.index-b.index);
    const timeline=[...ui.receipts.slice().reverse(),...reviews(live).map(r=>({...r,review:true}))]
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
    const board=summary(s,open,offline,ui);
    const simulator=scenarios(s,open,offline,ui);
    const chart=ui.receipts.length?replay(s,ui.receipts,ui):null;
    if(open.length){
      const top=round(s.cash+sum(open,'shares'));
      const range=group('dt-range',group('dt-inline',el('span','dt-meta','If held to final'),
        el('span','dt-meta','All lose '+money(s.cash)+' ('+signed(s.cash-s.bankroll)+')'),
        el('span','dt-meta','All win '+money(top)+' ('+signed(top-s.bankroll)+')')),
        control('Try a split →','try-outcomes',()=>ui.goView('scenarios'),'dt-crosslink'));
      board.append(range);
    }
    const decision=decisionStrip(last,live,offline);
    const positions=positionsView(s,open,offline,ui);
    ui.offline=offline;
    const activity=activityView(timeline,s,ui,opened);
    const review=group('dt-review-card',decision);
    if(latestReview)review.append(el('p','dt-reason dt-brief',activityBrief(timeline)));
    const scan=group('dt-scan-body',scanView(live?.scan,offline),el('p','dt-meta dt-key',
      s.strategy==='active-v2'?'Astra compares pregame and in-game contracts. In play, a fresh score, clock and market must agree before the order fills. Live props also require the player’s current stat. Entries require 3% after fees, a 1¢ buffer and a quarter of the net bid–ask gap. Target sizes run from $4 to $10, limited by 30 shares, available cash and market depth. Up to 20 open positions can share the $100 account. Each game has $15 across one team position, one total and distinct players. Sales use the full net bid. Cash can be reused until the session ends.':
      'New paper positions require at least 5% estimated net ROI after fees, trading friction and a 2¢ stress buffer. Astra risks at most a quarter of the Kelly estimate, capped at $10 per game including additions. Unused funds stay in cash. Older positions may exceed the cap.'));
    const scanBtn=control('Scan & risk rules','scan',()=>{},'dt-scan-btn');
    disclosureButton(scanBtn,scan,'scan',ui);
    review.append(scanBtn,scan);
    const update=updatePanel(s,live,open,timeline,offline,ui);
    const recap=recapView(live?.recap);
    if(recap&&s.events.some(e=>Date.parse(e.at)>Date.parse(live.recap.at)))
      recap.append(el('p','dt-meta','The account above includes changes recorded after this recap.'));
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
      simulator.hidden=view!=='scenarios';
      if(chart){
        chart.box.hidden=view!=='fills';
        if(!chart.box.hidden)chart.reveal();
      }
      activity.recent.hidden=holdings||view==='scenarios';
      include.hidden=view!=='fills';
      review.hidden=view!=='reviews';
      ui.feed=view==='reviews'?'reviews':view==='fills'&&ui.feed==='all'?'all':'fills';
      include.setAttribute('aria-pressed',String(ui.feed==='all'));
      if(!activity.recent.hidden)activity.change(ui.feed);
    }
    function change(view){
      if(view==='fills')ui.feed='fills';
      switchView(view);
    }
    const nav=switcher('Live Trades views','view',[['positions','Positions'],['fills','Trade history'+counts],['reviews','Model reviews'],['scenarios','Scenarios']],ui,change);
    nav.className='dt-navigation';
    nav.children[0].dataset.dtKey='feed-positions';
    nav.children[1].dataset.dtKey='feed-fills';
    nav.children[2].dataset.dtKey='feed-reviews';
    nav.children[3].dataset.dtKey='feed-scenarios';
    ui.clearUnseen=()=>{nav.children[1].textContent='Trade history';};
    const bar=group('dt-switchbar',nav,positions.tabs,include);
    layout.append(bar,positions.content,review,...(chart?[chart.box]:[]),activity.recent,simulator);
    switchView(ui.view);
    function selectView(view){
      for(const n of nav.children)n.setAttribute('aria-pressed',String(n.dataset.dtKey==='feed-'+view));
      change(view);
    }
    ui.goView=view=>{
      selectView(view);
      layout.scrollIntoView?.({block:'start'});
      [...nav.children].find(n=>n.dataset.dtKey==='feed-'+view)?.focus?.({preventScroll:true});
    };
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
      const button=node?.querySelector?.('button');
      if(button?.getAttribute('aria-expanded')==='false')button.click();
      revealItem(node);
    };
    body.replaceChildren(board,ui.history,update,layout,...(recap?[recap]:[]));
    if(chart&&!chart.box.hidden)chart.reveal();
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
    let target=null,baseline=null,recordRequest=null,recordChecked=0;
    try{
      const id=new URL(window.location.href).searchParams.get('fill');
      if(id&&id.startsWith(day+'-')&&/^\d{4}-\d\d-\d\d-[1-9]\d{0,4}$/.test(id))target=id;
    }catch{}
    try{
      const count=window.localStorage?.getItem('desk.trades.seen.'+day);
      if(count!=null&&/^\d{1,6}$/.test(count))baseline=Number(count);
    }catch{}
    const ui={history,target,baseline,expanded:new Set(),unseen:new Set(),outcomes:new Map(),view:'positions',feed:'fills',recordOpen:false,loadRecord};
    async function loadRecord(){
      if(recordRequest||stopped)return;
      recordChecked=Date.now();
      if(!history.children.length)history.replaceChildren(el('p','dt-meta','Checking the last seven days…'));
      const current=recordRequest=new AbortController();
      const timeout=setTimeout(()=>current.abort(),10000);
      try{
        const res=await fetch('/api/desk-autopilot/trade-history',{signal:current.signal,credentials:'omit',cache:'no-store',redirect:'error'});
        if(!res.ok)throw Error();
        const {days}=await res.json();
        if(stopped)return;
        if(!Array.isArray(days)||days.length>7||days.some(d=>!/^\d{4}-\d\d-\d\d$/.test(d.day)||!when(d.day)||d.bankroll!==100||
          ![d.cash,d.openCost].every(v=>num(v)&&v>=0)||!same(d.cash+d.openCost,d.bankroll+d.realizedPnl)||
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
      const pregame=p=>['watching','open'].includes(p.status)&&!p.retired&&Date.parse(p.startsAt)>Date.now();
      const boundary=Math.min(hot?newest+120000:Infinity,when(live?.nextReviewAt)&&Date.parse(live.nextReviewAt)>Date.now()?Date.parse(live.nextReviewAt):Infinity,
        ...snapshot.positions.filter(pregame).map(p=>Date.parse(p.startsAt)),
        ...snapshot.positions.filter(inPlay).map(p=>Math.min(Date.parse(p.quoteAt),Date.parse(p.live.observedAt),Date.parse(p.live.checkedAt))+25001),
        ...snapshot.positions.filter(p=>markable(p)&&!p.live).map(p=>Date.parse(p.quoteAt)+90001));
      if(!offline&&num(boundary)&&boundary-Date.now()<2147483647)expiry=setTimeout(()=>{if(!stopped)show(snapshot);},Math.max(1,boundary-Date.now()));
      const next=JSON.stringify([snapshot,live,offline,hot,nextReview(live,offline),snapshot.positions.map(p=>[markable(p),pregame(p),inPlay(p)])]);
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
          if(last)throw Error('missing ledger');
          clearTimeout(expiry);last=null;live=payload.live;fingerprint='';body.replaceChildren();
          body.append(group('dt-line',el('p','dt-meta','Each Pacific day starts with a new $100 paper budget. Previous days keep their own results.'),recordButton(ui)),history);
          if(live){
            const latest=reviews(live).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
            body.append(decisionStrip(latest?{...latest,review:true}:null,live,false),scanView(live.scan));
            const recap=recapView(live.recap);if(recap)body.append(recap);
          }else body.append(scanView(null));
          status.textContent=payload.state==='held'?'Trading is on hold for this slate. No new ledger is published.':'Waiting for the first published paper ledger.';
          return;
        }
        const snapshot=payload.snapshot?.portfolio??payload.snapshot;
        if(!valid(snapshot,day)||last&&(Date.parse(snapshot.asOf)<Date.parse(last.asOf)||
          !last.events.every((e,i)=>JSON.stringify(e)===JSON.stringify(snapshot.events[i]))))throw Error('invalid');
        const changed=last?.events.length!==snapshot.events.length;
        ui.receipts=receipts(snapshot);
        live=payload.live;
        const fast=live?.inPlay>0;
        if(fast!==quick){clearInterval(timer);timer=setInterval(refresh,fast?10000:30000);quick=fast;}
        show(snapshot);last=snapshot;status.textContent='';
        // Older days can settle independently while today's event count stays flat.
        if(ui.recordOpen&&(changed||Date.now()-recordChecked>=180000))void loadRecord();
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
    let timer=setInterval(refresh,30000),quick=false;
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
