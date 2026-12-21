// Keep the winner leaderboard independent of a primary call's settlement.
(() => {
  const panel=document.getElementById('forecast-record');
  if(!panel)return;
  const status=panel.querySelector('[role=status]'),content=panel.querySelector('.forecast-results');
  const names={openai:'Dot',claude:'Claude',grok:'Grok',muse:'Muse',neon:'Neon'};
  const el=(tag,text,cls)=>{
    const item=document.createElement(tag);if(text!=null)item.textContent=text;if(cls)item.className=cls;return item;
  };
  const score=x=>x.graded?x.wins+'–'+x.losses+' · '+(100*x.wins/x.graded).toFixed(1)+'%':'—';
  const net=x=>x.matched.graded?(x.gained>x.givenUp?'+':'')+(x.gained-x.givenUp):'—';
  function table(title,columns,entries) {
    const wrap=el('div',null,'score-table-wrap'),grid=el('table',null,'score-table forecast-table');
    const head=el('thead'),header=el('tr'),body=el('tbody');
    for(const col of columns){const cell=el('th',col);cell.scope='col';header.append(cell);}
    head.append(header);
    for(const data of entries){
      const tr=el('tr');
      data.forEach((value,i)=>{const c=el(i?'td':'th',value);if(!i)c.scope='row';else c.dataset.heading=columns[i];tr.append(c);});
      body.append(tr);
    }
    grid.append(el('caption',title,'sr'),head,body);wrap.append(grid);
    return wrap;
  }
  const signed=(x,digits)=>x>0?'+'+x.toFixed(digits):x.toFixed(digits);
  const percent=x=>Number.isFinite(x)?signed(100*x,1)+'%':'—';
  const units=x=>x?.risk?signed(x.profit,2):'—';
  const passes=x=>x?.decisions?x.passes+' · '+(100*x.passRate).toFixed(1)+'%':'—';
  function returns(data,players){
    const pooled=data.value;
    content.append(el('h3','Paper returns by Anchor'));
    if(!pooled?.decisions){
      content.append(el('p','No priced decisions have been filed yet. Earlier forecasts keep their original accuracy records.','score-note'));
      return;
    }
    const agentValues=players.map(([name,row])=>[name,row.value]);
    const n=agentValues.reduce((sum,[,v])=>sum+v.decisions,0);
    const total=players.reduce((sum,[,r])=>sum+r.entries,0);
    content.append(el('p',n+' of '+total+' forecasts had a price and a matching probability. A pass means the Anchor evaluated a price and declined it. Unpriced forecasts count only toward accuracy.','score-note'));
    content.append(table('Paper profit and return on settled stakes',
      ['Anchor','Settled','Net units','Net ROI','Passes','Pending'],
      agentValues.map(([name,v])=>[name,v.settled,units(v),percent(v.roi),passes(v),v.pending])),
      el('p','Each pick risks one paper unit. Net ROI divides profit by settled units. Pass rates use all filed paper decisions. A push or void refunds the stake. Pending picks and refunds stay out of ROI.','score-note'));
    const labels={favorite:'Favorites',underdog:'Underdogs',even:'Even odds',spread:'Spreads',prop:'Player props'};
    content.append(el('h3','Returns by pick type'),table('Distinct paper picks across all five Anchors',
      ['Pick type','Settled','Wins–losses','Net units','Net ROI','Pending'],
      Object.entries(labels).map(([key,label])=>{
        const v=pooled.byType[key];
        return [label,v.settled,v.settled?v.wins+'–'+v.losses:'—',units(v),percent(v.roi),v.pending];
      })),
      el('p','If several Anchors chose the same side and line, this table counts it once at the first filed price. Sportsbook returns include a cost of 0.005 × decimal odds per settled unit on wins and losses. Player prop prices already include costs.','score-note'));
    const f=pooled.allFavorites;
    content.append(el('h3','Against the favorite'),
      el('p',f.settled?'Taking the favorite on every priced game, including games the Anchors passed, returned '+percent(f.roi)+' across '+f.settled+' settled '+(f.settled===1?'game.':'games.'):
        'No verified favorites have settled yet.','score-note'));
    if(agentValues.some(([,v])=>v.paired.settled)){
      content.append(table('Matched paper returns versus the same-game favorite',
        ['Anchor','Matched','Pick ROI','Favorite ROI','Difference'],
        agentValues.map(([name,{paired:v}])=>[name,v.settled,percent(v.roi),percent(v.baselineRoi),
          v.settled?signed((v.roi-v.baselineRoi)*100,1)+' pp':'—'])),
        el('p','Each row compares the Anchor’s paper picks with backing the outright favorite on the same games at the saved prices. Both bets must have settled. Differences are in percentage points.','score-note'));
    }
    content.append(el('p','Moneylines and spreads use ESPN’s DraftKings quotes. Props use fee-adjusted Polymarket international prices. We require an estimated 5% return after costs and a two-percentage-point cut to the probability, then check that the pick still beats cash when we give the market more weight.','score-note'));
    content.append(el('p','These results simulate past picks. Small samples can swing sharply. Future returns are uncertain.','score-note'));
  }
  function draw(data){
    const players=Object.entries(names).map(([id,name])=>[name,data.agents[id]]);
    const sum=fn=>players.reduce((n,[,a])=>n+fn(a),0);
    const total=sum(a=>a.entries),offers=sum(a=>a.offered);
    const end=new Date(data.through+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric'});
    status.textContent=total?total+' primary picks · '+offers+' with a verified line · Last 28 days through '+end+' PT':
      'The new record starts with the next eligible forecasts. Earlier winner picks stay in the main standings.';
    content.replaceChildren();
    returns(data,players);
    if(!total)return;
    const calibrated=players.filter(([,a])=>a.forecast?.graded);
    if(calibrated.length){
      const rate=(n,total)=>(100*n/total).toFixed(1)+'%';
      content.append(el('h3','Confidence vs. results'),
        table('Outright forecasts over the last 28 days',['Anchor','Games','Avg. estimate','Actual wins'],
          calibrated.map(([name,{forecast:f}])=>[name,f.graded,rate(f.expected,f.graded),rate(f.wins,f.graded)])),
        el('p','Only graded outright picks with a pregame probability count. If the estimate exceeds the win rate, the Anchor was overconfident on average. Small samples can swing sharply.','score-note'));
    }
    content.append(el('h3','Primary pick accuracy'));
    const primary=players.map(([name,a])=>[name,score(a.straight_up),score(a.spread),a.spread.pushes,a.spread.pending+a.straight_up.pending]);
    content.append(table('Primary calls for the last 28 days',['Anchor','Straight up','Spread','Pushes','Pending'],primary),
      el('p','Each Anchor gets one primary result per game. A spread adds the locked points to the selected team’s final score. A tie after adjustment is a push. Pushes and voids are excluded from win rates.','score-note'));
    const all=[...players,['Majority',data.majority]];
    content.append(el('h3','Outright picks vs. Polymarket US'));
    if(!all.some(([,a])=>a.matched.graded)){
      content.append(el('p','No graded games with a matched pregame favorite yet.','score-note'));return;
    }
    content.append(table('Winner forecasts with a verified market favorite',['Anchor','Outright','Favorite','Net wins','Games'],
      all.map(([name,a])=>[name,score(a.matched),score(a.favorite),net(a),a.matched.graded])),
      el('p','Net wins count correct upsets minus winning favorites the Anchor passed over. Both records use the same games. The majority requires five forecasts with the same quote. Even or missing prices are excluded.','score-note'));
  }
  let pending=false,last=0;
  async function refresh(){
    if(pending||document.hidden||location.hash!=='#track-record/markets'||Date.now()-last<90000)return;
    pending=true;
    try{
      const result=await fetch('/api/desk-autopilot/forecast-record',{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000)});
      const data=await result.json();
      if(!result.ok||data.strategy!=='independent-v2')throw Error();
      draw(data);last=Date.now();
    }catch{
      status.textContent='Recent returns and picks are temporarily unavailable. The earlier records below are still available.';
      content.replaceChildren();
    }finally{pending=false;}
  }
  window.addEventListener('hashchange',refresh);
  document.addEventListener('visibilitychange',refresh);
  setInterval(refresh,120000);refresh();
})();
