// The board shows the vote. Only the active matchup builds its detailed receipts.
(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const matchPanel=byId('matchup-detail');
  if(!matchPanel)return;
  const build=(tag,cls='',text)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!==undefined)el.textContent=text;
    return el;
  };
  function anchor(href,text,cls){
    const a=build('a',cls,text);a.href=href;return a;
  }
  function button(text,fn,cls){
    const b=build('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;
  }
  const counts=(game,picks)=>{
    const voters=Object.values(picks).filter(p=>p?.winner===game[0]||p?.winner===game[2]);
    const away=voters.filter(p=>p.winner===game[0]).length,home=voters.length-away;
    return {away,home,n:voters.length,split:!!(away&&home)};
  };
  const title=g=>g[9]==='home-vs'?g[3]+' vs. '+g[1]:g[1]+(g[9]==='at'?' at ':' vs. ')+g[3];
  const fixtureUrl=g=>'#game/'+g[6];
  const focusView=(el,position='start')=>{
    if(!el)return;
    if(!el.matches('a,button,input'))el.tabIndex=-1;
    el.focus({preventScroll:true});
    el.scrollIntoView({block:position,behavior:'instant'});
  };
  function bar(total,left){
    const line=build('span','vote-line');
    line.setAttribute('aria-hidden','true');
    for(let i=0;i<total;i++)line.append(build('i',i<left?'vote-a':'vote-b'));
    return line;
  }
  function tally(g,c){
    const t=build('div','match-tally');
    if(!c.n)return t;
    const a=build('span','',g[0]+' '+c.away),b=build('span','',c.home+' '+g[2]);
    t.append(a,bar(c.n,c.away),b);
    t.setAttribute('aria-label',c.away+' picked '+g[1]+', '+c.home+' picked '+g[3]);
    return t;
  }
  const finished=s=>s?.status==='final'||s?.status==='tie';
  const hasPoints=s=>Number.isInteger(s?.awayScore)&&Number.isInteger(s?.homeScore);
  const phase=s=>s?.status==='live'?['Live',s.phase].filter(Boolean).join(' · '):
    s?.status==='last'?'Last score · '+s.stamp:finished(s)?'Final'+(s.status==='tie'?' · Tie':''):
    s?.status==='void'?'Voided':s?.label;
  function verdict(g,picks,s,roster){
    if(!finished(s))return '';
    const names=roster.length?roster:Object.keys(picks).map(k=>[k,'']);
    const filed=names.filter(([key])=>[g[0],g[2]].includes(picks[key]?.winner));
    if(!filed.length)return 'No winner picks';
    const prefix=filed.some(([key])=>picks[key].call)?'Outright · ':'';
    if(s.status==='tie')return prefix+'Tie · No winning picks';
    const winners=filed.filter(([key])=>picks[key].winner===s.winner).map(([,name])=>name);
    return prefix+(winners.length?winners.length+' of '+filed.length+' correct'+(winners[0]?' · '+winners.join(', '):''):'0 of '+filed.length+' correct');
  }
  function percent(value){
    if(value<.001)return '<0.1%';
    if(value>.999)return '>99.9%';
    return (Math.round(value*1000)/10)+'%';
  }
  function chanceOf(g,s,code){
    if(s?.status!=='live'||!s.chance)return '';
    const value=code===g[0]?s.chance.away:code===g[2]?s.chance.home:null;
    return value===null?'':percent(value);
  }
  function chanceLines(g,picks,s,roster){
    if(s?.status!=='live'||!s.chance)return null;
    const group=build('div','anchor-chances');
    for(const [code] of sidesOf(g,s)){
      const names=roster.filter(([key])=>picks[key]?.winner===code).map(([,name])=>name);
      if(!names.length)continue;
      const row=build('div','anchor-chance');
      row.append(build('span','',names.join(', ')),build('strong','',code+' · '+chanceOf(g,s,code)));
      group.append(row);
    }
    if(!group.childElementCount)return null;
    group.insertBefore(build('div','chance-label','Chance of picking the winner'),group.children[0]);
    return group;
  }
  function sidesOf(g,s){
    const list=[[g[0],s?.awayLabel??g[1],s?.awayScore],[g[2],s?.homeLabel??g[3],s?.homeScore]];
    return g[9]==='home-vs'?list.reverse():list;
  }
  function scoreLabel(g,s){
    return hasPoints(s)?sidesOf(g,s).map(([code,,n])=>code+' '+n).join(' – '):'';
  }
  function lockedPicks(g,picks,roster,final){
    // A live score can update the scoreboard, but only the verified final grades the call.
    const groups=new Map();
    for(const [key,name] of roster){
      const primary=window.deskPrimaryCalls?.describe(g,picks[key],final);
      if(!primary)continue;
      const id=JSON.stringify([primary.label,primary.projection]);
      if(!groups.has(id))groups.set(id,{primary,names:[]});
      groups.get(id).names.push(name);
    }
    if(!groups.size)return null;
    const box=build('div','tile-locked-picks'),labels=[];
    for(const {primary:p,names} of groups.values()){
      const line=build('div','tile-locked-pick');
      line.append(build('strong','',p.label));
      if(p.result)line.append(build('span',p.state==='win'?'reason-hit':p.state==='loss'?'reason-miss':'',p.result));
      line.append(build('small','',names.join(', ')+' · '+p.projection));
      box.append(line);
      labels.push([names.join(', '),p.label,p.result,p.projection].filter(Boolean).join(' · '));
    }
    return {box,labels};
  }
  function tile(g,picks,final,league,archive,spread,roster=[],feed){
    const c=counts(g,picks);
    const locked=lockedPicks(g,picks,roster,final);
    const leaders=roster.filter(([key])=>picks[key]&&window.deskDailyLeader?.(g,key))
      .map(([key,name])=>name+' · '+picks[key].winner);
    const highlight=leaders.length?'Pick of the Day · '+leaders.join(' / '):'';
    const decisions=roster.map(([key])=>picks[key]?.paper?.decision);
    const entered=decisions.filter(d=>d==='pick').length,passed=decisions.filter(d=>d==='pass').length;
    const paper=(entered||passed?'Paper · ':'')+[entered?entered+' '+(entered===1?'pick':'picks'):'',passed?passed+' '+(passed===1?'pass':'passes'):''].filter(Boolean).join(' · ');
    const root=build('article','game match-tile');
    root.dataset.fixture=g[6];root.dataset.league=league;root.dataset.startsAt=g[7];
    const a=anchor(fixtureUrl(g),'','tile-link');
    a.dataset.gameDetail=g[6];a.dataset.origin=archive?'archive':'board';
    const state=c.split?'Split '+Math.max(c.away,c.home)+'–'+Math.min(c.away,c.home):
      c.n>1?c.n+' for '+(c.away?g[0]:g[2]):c.n===1?'1 pick':spread?spread+' spread '+(spread===1?'pick':'picks'):'No picks';
    function draw(s){
      const done=finished(s);
      const time=build('time','',phase(s)||g[5]+' PT');
      time.dateTime=g[7];
      const meta=build('div','tile-meta');
      meta.append(time,build('span',c.split?'split-mark':'',(locked?'Outright · ':'')+state));
      const teams=build('div','tile-teams');
      for(const [code,name,points] of sidesOf(g,s)){
        const row=build('div','tile-team');
        row.append(build('strong','',name));
        if(hasPoints(s))row.append(build('span','tile-points'+(code===s.winner?' tile-winner':''),String(points)));
        else if(done&&s.winner===code)row.append(build('span','tile-winner','Won'));
        else if(!done&&c.n){
          const votes=code===g[0]?c.away:c.home;
          const count=build('span','tile-votes',votes+' '+(locked?(votes===1?'vote':'votes'):(votes===1?'pick':'picks')));
          if(votes>c.n/2)count.classList.add('tile-lead');
          row.append(count);
        }
        teams.append(row);
      }
      const bottom=build('div','tile-bottom');
      const summary=verdict(g,picks,s,roster);
      if(done)bottom.append(build('span','tile-verdict',summary));
      else if(hasPoints(s))bottom.append(build('span','',s.status==='last'?'Feed delayed':'ESPN · '+s.stamp));
      else if(paper)bottom.append(build('span','tile-paper',paper));
      else if(c.n)bottom.append(bar(c.n,g[9]==='home-vs'?c.home:c.away));
      else bottom.append(build('span','',spread?'Spread only':''));
      bottom.append(build('span','tile-action',done?'See results':'View details'));
      root.dataset.scoreState=s?.status||'scheduled';
      const votes=c.n?c.away+' picked '+g[0]+', '+c.home+' picked '+g[2]:state;
      const chances=chanceLines(g,picks,s,roster);
      const probabilities=chances?roster.filter(([key])=>picks[key]?.winner).map(([key,name])=>
        name+' projected '+picks[key].winner+', '+chanceOf(g,s,picks[key].winner)+' to win'):[];
      a.setAttribute('aria-label',[title(g),time.textContent,scoreLabel(g,s),(locked?'Outright votes. ':'')+votes,
        ...(locked?.labels??[]),...probabilities,highlight,paper,summary,'View details'].filter(Boolean).join('. '));
      a.replaceChildren(meta,teams,...(highlight?[build("strong","desk-conviction",highlight)]:[]),...(locked?[locked.box]:[]),...(chances?[chances]:[]),bottom);
    }
    if(feed)feed.bind(a,g,draw);else draw(final);
    root.append(a);
    const price=!archive&&!final&&window.deskBestPrice?.tile(g);
    if(price)root.append(price);
    return root;
  }

  function scoreSummary(host,g,picks,roster,feed,official){
    function draw(s){
      host.hidden=!s;
      if(!s)return;
      host.dataset.state=s.status;
      const summary=verdict(g,picks,s,roster);
      const children=[];
      if(!official){
        children.push(build('span','score-state',phase(s)),build('strong','',scoreLabel(g,s)));
      }
      if(summary)children.push(build('span','score-verdict',summary));
      const chances=chanceLines(g,picks,s,roster);
      if(chances)children.push(chances);
      if(s.provider){
        let note='ESPN · Checked '+s.stamp;
        if(finished(s))note=counts(g,picks).n?'ESPN final · Track Record updates after verification':'ESPN final';
        else if(s.status==='last')note='ESPN feed delayed';
        else if(s.status==='live'&&chances){
          note='ESPN win probability as of the last play'+(s.chance.tie?' · Tie '+percent(s.chance.tie):'')+' · Checked '+s.stamp;
        }else if(s.status==='live'&&!s.chance&&counts(g,picks).n)note+=' · Win probability unavailable';
        children.push(build('small','',note));
      }
      host.replaceChildren(...children);
    }
    if(feed)feed.bind(host,g,draw);else draw(official);
  }
  const pageSize=12;
  let page=0,signature='';
  function slice(selection,options){
    const {term,league,day,filter,leagues,order,render,tomorrow}=options;
    const ordered=order.flatMap(l=>selection.filter(g=>leagues[g[4]]===l));
    const key=JSON.stringify([term,league,day,filter]);
    if(key!==signature){page=0;signature=key;}
    const pages=Math.ceil(ordered.length/pageSize);page=Math.min(page,Math.max(0,pages-1));
    const start=page*pageSize, end=Math.min(ordered.length,start+pageSize);
    const pager=byId('board-pages');
    pager.replaceChildren();pager.hidden=pages<2;
    function go(p){
      page=p;render();
      focusView(byId('games-view'));
    }
    if(pages>1){
      const prev=button('Previous',()=>go(page-1)),next=button('Next games',()=>go(page+1));
      prev.disabled=page===0;next.disabled=page+1>=pages;
      pager.append(prev,build('span','',String(start+1)+'–'+end+' of '+ordered.length),next);
    }
    byId('slate-title').textContent=tomorrow?'Tomorrow’s picks':'Today’s picks';
    byId('daily-date').dateTime=day;
    byId('daily-date').textContent=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));
    byId('games-heading').textContent=filter==='split'?'Split picks':filter==='has'?'Games with picks':'Game board';
    byId('board-hint').textContent=filter==='split'?'The Anchors disagree on the winner. Choose a game to compare their reasons.':'Choose a game to see the picks, projected scores and reasoning.';
    if(pages>1)byId('schedule-count').textContent=(start+1)+'–'+end+' of '+ordered.length;
    return ordered.slice(start,end);
  }
  function placeSignup(){
    const target=byId('subscribe'),slot=document.querySelector('[data-desk-growth="home"]');
    const onBoard=!byId('games-panel').hidden;
    if(!target||target.closest?.('#episode-waitlist[open]')||!slot?.classList.contains('desk-invite'))return;
    if(onBoard){
      if(!slot.contains(target))slot.append(target);
    }else if(slot.contains(target)){
      document.querySelector('.desk-footer').prepend(target);
    }
  }
  function feature({game,ep,copy,media,video,link,league,picks,roster}){
    const c=game?counts(game,picks):{n:0};
    const heading=copy.querySelector('h2'), label=copy.querySelector('.eyebrow');
    const about=copy.querySelector('p:not(.eyebrow)');
    label.textContent=league?league.toUpperCase()+'  /  GAME OF THE DAY':'FEATURED EPISODE';
    heading.textContent=ep.title.replace(/^The Desk:\s*/i,'');
    const actions=build('div','feature-actions');
    if(game){
      if(c.split){
        const minority=c.away<c.home?game[0]:game[2],majority=minority===game[0]?game[3]:game[1];
        const others=roster.filter(([k])=>picks[k]?.winner===minority).map(([,n])=>n);
        const count=Math.max(c.away,c.home);
        const names=new Intl.ListFormat('en-US').format(others);
        const short=name=>name.startsWith('Los Angeles Lakers')?'the Lakers':name.startsWith('Minnesota Timberwolves')?'the Timberwolves':name;
        if(c.home!==c.away&&names)about.textContent=count+' of '+c.n+' Anchors picked '+short(majority)+'. '+names+(others.length===1?' backs ':' back ')+short(minority===game[0]?game[1]:game[3])+'.';
      }
      if(c.n)copy.insertBefore(tally(game,c),link);
      const a=anchor(fixtureUrl(game),c.n>1?'Compare picks':'Game details','desk-primary');
      a.dataset.gameDetail=game[6];a.dataset.origin='feature';actions.append(a);
    }
    link.classList.add('episode-destination');
    if(game){
      link.textContent=heading.textContent;
      link.setAttribute('aria-label',heading.textContent+' episode page');
      heading.replaceChildren(link);
    }else{link.textContent='Episode details';actions.append(link);}
    copy.append(actions);
    const player=button('Watch'+(ep.length?'  '+ep.length:' episode'),()=>{
      video.controls=true;
      video.muted=false;
      const play=video.play();
      if(play?.catch)play.catch(()=>{if(video.error)location.assign(link.href);});
    },'feature-play');
    player.dataset.playFeature='';
    const glyph=document.createElementNS('http://www.w3.org/2000/svg','svg');
    glyph.setAttribute('viewBox','0 0 20 20');glyph.setAttribute('aria-hidden','true');
    glyph.innerHTML='<path fill="currentColor" d="M5 3 L17 10 L5 17Z"/>';
    player.prepend(glyph);media.append(player);
    video.controls=false;
    video.addEventListener('play',()=>{player.hidden=true;video.controls=true;});
    video.addEventListener('ended',()=>{player.hidden=false;video.controls=false;});
    video.addEventListener('error',()=>{player.textContent='Open episode';player.hidden=false;});
  }
  let current=null, origin=null, restoring=null;
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
    if((current||location.hash==='#subscribe')&&e.target.closest?.('a[href="#subscribe"]')){
      const target=byId('subscribe');
      if(!target)return;
      // Keep the game route and its Back destination. The signup listener still handles scope.
      if(current){e.preventDefault();placeSignup();}
      focusView(target,'center');
      return;
    }
    const a=e.target.closest?.('a[data-game-detail]');
    if(!a)return;
    origin={id:a.dataset.gameDetail,source:a.dataset.origin||'board',hash:location.hash||'#games-panel',top:scrollY};
  });
  function nav(id,archived){
    const back=origin?.id===id?origin:null;
    const backLink=anchor(back?.hash||(archived?'#archive':'#games-panel'),back?.source==='archive'||(!back&&archived)?'Back to archive':'Back to picks','return-to-board');
    backLink.dataset.backToPicks='';
    if(back)backLink.addEventListener('click',e=>{
      if(e.button||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
      e.preventDefault();history.back();
    });
    const links=build('nav','detail-actions');links.setAttribute('aria-label','Game links');
    const result=build('span','share-feedback');result.setAttribute('role','status');
    const share=button('Share game',async()=>{
      const url='https://watchthedesk.com/#game/'+id;
      try{
        if(navigator.share){await navigator.share({title:document.title,url});return;}
        await navigator.clipboard.writeText(url);result.textContent='Link copied';
      }catch(error){
        if(error.name==='AbortError')return;
        const input=build('input','manual-share');input.readOnly=true;input.value=url;input.setAttribute('aria-label','Game link to copy');result.replaceChildren(input);input.select();
      }
    },'share-game');
    share.dataset.deskShare='';links.append(backLink,result,share);return links;
  }
  function show(id,load){
    current={id,load,signature:null};
    placeSignup();
    refresh();
    focusView(matchPanel);
  }
  function refresh(){
    if(!current)return;
    const {id,load}=current;
    const data=load();
    const stamp=data?JSON.stringify([id,data.picks,data.view.final,data.view.official,data.view.picks.map(p=>[p.market?.textContent,p.leader])]):'missing';
    if(current.signature===stamp)return;
    current.signature=stamp;
    const head=build('header','detail-head'),h=build('h1');h.id='matchup-name';
    matchPanel.hidden=false;
    matchPanel.replaceChildren(nav(id,data?.archive),head);
    if(!data){
      h.textContent='Game details unavailable';head.append(h,build('p','','We don’t have a verified matchup for this link yet. Check the game board for published picks.'));
      document.title='Game details | The Desk';return;
    }
    const {game:g,view,picks}=data;
    const c=counts(g,picks);
    const hasPrimary=view.picks.some(p=>p.primary);
    const hasPaper=view.picks.some(p=>picks[p.key]?.paper);
    h.textContent=view.title;document.title=view.title+' | The Desk';
    head.append(build('p','detail-when',view.when),h);
    const extras=data.full();
    // Only the selected game instantiates the full market modules and sourced context.
    const table=extras.querySelector(':scope > .picks');
    const rows=new Map(Array.from(table?.children||[]).map(row=>[row.querySelector('button')?.textContent,row]));
    const final=extras.querySelector(':scope > .game-result');
    if(final)head.append(final);
    const summary=build('div','detail-score');
    summary.setAttribute('aria-live','polite');
    summary.setAttribute('aria-atomic','true');
    head.append(summary);
    scoreSummary(summary,g,picks,data.roster||[],data.scoreFeed,view.final);
    const closest=extras.querySelector(':scope > .result-closest');
    if(closest)head.append(closest);
    if(c.n){
      const votes=tally(g,c);
      votes.insertBefore(build('span','vote-caption',hasPrimary?'Outright':'Picks'),votes.children[0]);
      head.append(votes);
    }
    const analysis=build('section','detail-votes');
    analysis.append(build('h2','',hasPrimary?'Locked picks':c.split?'Why the Anchors disagree':c.n?'The Anchors’ picks':'Pregame picks'));
    const scored=view.picks.filter(p=>p.forecast&&Number.isFinite(p.margin));
    if(scored.length>1){
      const order=scored.slice().sort((a,b)=>(a.winner===g[0]?a.margin:-a.margin)-(b.winner===g[0]?b.margin:-b.margin));
      const low=order[0],high=order.at(-1);
      const call=p=>p.name+' has '+p.winner+' by '+p.margin;
      if(low.winner!==high.winner||low.margin!==high.margin)
        analysis.append(build('p','reason-text',call(high)+'. '+call(low)+'.'));
    }
    if(view.picks.some(p=>p.confidence)){
      const note=build('p','muted','Percentages estimate an outright win. Each Anchor’s highest estimate of 70% or more with a score and counterpoint earns Pick of the Day across the Pacific slate so far. ');
      note.append(anchor('#track-record/markets','Compare confidence with results','primary-line-source'));
      analysis.append(note);
    }
    if(hasPaper)analysis.append(build('p','muted','The featured call and projected winner are forecasts. Each Anchor can make a separate paper pick at the quoted odds or pass. Estimated returns can differ from actual results.'));
    else if(hasPrimary)analysis.append(build('p','muted','Each pick is graded on the side shown. Outright projections show who the Anchor expects to win the game.'));
    if(!c.n)analysis.append(build('p','muted','No winner picks have been published for this game.'));
    const sides=[g[0],g[2]];
    const comparison=build('div','lead-cases');
    const rest=build('div','more-cases');
    if(c.split){
      const waitlist=anchor('#subscribe','Join the waitlist for new episode alerts','matchup-waitlist');
      waitlist.dataset.subscribeReset='';
      analysis.append(comparison,waitlist,rest);
    }
    for(const side of [...sides,null]){
      const group=view.picks.filter(p=>(p.winner||null)===side);
      if(!group.length)continue;
      const section=build('section','side-picks');
      const rowTitle=side===null?'Market calls':(hasPrimary?'Projected winner · ':'')+(side===g[0]?g[1]:g[3]);
      const sideTitle=build('h3','',rowTitle);
      sideTitle.append(build('small','',group.length+' '+(group.length===1?'pick':'picks')));
      section.append(sideTitle);
      for(const p of group){
        const detail=build('article','anchor-reason');
        const top=build('div','reason-top');
        const source=rows.get(p.name);
        top.append(source?.querySelector('button')||build('strong','',p.name));
        const primary=p.primary,paper=window.deskPrimaryCalls?.describePaper(picks[p.key]?.paper);
        if(primary){
          top.append(build('strong','reason-primary',(paper?'Featured call · ':'')+primary.label));
          if(primary.result)top.append(build('span',primary.state==='win'?'reason-hit':primary.state==='loss'?'reason-miss':'',primary.result));
        }else{
          if(paper)top.append(build('strong','reason-primary','Outright projection · '+p.winner));
          if(p.forecast)top.append(build('span','reason-score',p.forecast));
        }
        if(!primary&&p.result)top.append(build('span',p.result==='Correct'?'reason-hit':'reason-miss',p.result));
        else if(!primary&&p.winner&&data.scoreFeed&&!view.final){
          const result=build('span');
          data.scoreFeed.bind(result,g,s=>{
            const chance=chanceOf(g,s,p.winner);
            result.hidden=!chance&&s?.status!=='final';
            if(result.hidden){result.textContent='';return;}
            const hit=p.winner===s.winner;
            result.className=chance?'reason-chance':hit?'reason-hit':'reason-miss';
            result.textContent=chance?chance+' to win':hit?'Correct':'Missed';
          });
          top.append(result);
        }
        detail.append(top);
        if(p.leader)detail.append(build('strong','desk-conviction','Pick of the Day'));
        if(p.confidence){
          const estimate=build('p','reason-projection','Pregame · '+p.confidence);
          const meter=build('meter','desk-win-meter');
          meter.min=0;meter.max=100;meter.value=Math.round(picks[p.key].winnerProbability*100);
          meter.setAttribute('aria-label',p.name+' pregame win probability for '+p.winner);
          estimate.append(meter);
          detail.append(estimate);
        }
        if(p.review)detail.append(build('p','reason-text',p.review));
        if(primary){
          detail.append(build('p','reason-projection',[primary.projection,p.forecast].filter(Boolean).join(' · ')));
          if(primary.line)detail.append(window.deskPrimaryCalls.lineLink(primary));
        }
        if(paper)detail.append(window.deskPrimaryCalls.paperBlock(paper));
        if(primary?.reason)detail.append(build('p','reason-text',primary.reason));
        if(p.reason&&p.reason!==primary?.reason)detail.append(build('p','reason-text',(primary?'Why '+p.winner+' outright · ':'')+p.reason));
        if(p.counterpoint)detail.append(build('p','reason-text','What could flip it · '+p.counterpoint));
        if(p.market)detail.append(p.market);
        const tag=source?.querySelector('.pick-score-badge');
        if(tag)detail.append(tag);
        const info=build('div','reason-info');
        if(p.model)info.append(build('span','',p.model));
        if(p.filed&&Number.isFinite(Date.parse(p.filed))){
          const time=build('time','',new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles',timeZoneName:'short'}).format(new Date(p.filed)));
          time.dateTime=p.filed;time.title=p.filed;info.append(time);
        }
        for(const [i,url] of p.sources.entries()){
          if(typeof url==='string'&&/^https:\/\//.test(url))info.append(anchor(url,'Source '+(i+1)));
        }
        if(info.childNodes.length)detail.append(info);
        if(c.split&&side&&p!==group[0]){
          if(!primary)top.insertBefore(build('span','reason-pick',side),top.children[1]??null);
          if(!rest.childElementCount)rest.append(build('h3','','Other predictions'));
          rest.append(detail);
        }else section.append(detail);
      }
      if(c.split&&side)comparison.append(section);else analysis.append(section);
    }
    matchPanel.append(analysis);
    const src=extras.querySelector('.game-sources a');
    for(const el of extras.querySelectorAll(':scope > .game-top, :scope > h4, :scope > .picks, :scope > .show-meta, :scope > .pick-market, :scope > .game-card-actions'))el.remove();
    extras.className='match-context';extras.removeAttribute('data-fixture');
    for(const d of extras.querySelectorAll('details')){
      const text=d.querySelector('summary')?.textContent||'Game information';
      d.querySelector('summary')?.remove();
      const sec=build('section','detail-context');sec.append(build('h3','',text),...d.childNodes);d.replaceWith(sec);
    }
    if(extras.childElementCount)matchPanel.append(extras);
    const foot=build('div','detail-end');
    if(src)foot.append(src);
    else if(view.official?.href)foot.append(anchor(view.official.href,view.official.label,'game-source'));
    foot.append(anchor('#track-record','Compare Anchor records'),anchor('#games-panel','All picks'));
    matchPanel.append(foot);
  }
  function leave(){
    if(!current)return;
    restoring=origin?.id===current.id?origin:null;
    current=null;origin=null;matchPanel.hidden=true;matchPanel.replaceChildren();
  }
  function settle(destination){
    placeSignup();
    const ret=restoring;restoring=null;
    if(!ret||location.hash==='#subscribe'||(ret.hash!==(destination||'#games-panel')&&!(ret.hash==='#games-panel'&&!destination)))return;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(current||location.hash==='#subscribe')return;
      const link=Array.from(document.querySelectorAll('[data-game-detail]')).find(a=>a.dataset.gameDetail===ret.id&&a.dataset.origin===ret.source);
      if(link){link.focus({preventScroll:true});window.scrollTo({top:ret.top,behavior:'instant'});}
      else focusView(byId('games-view'));
    }));
  }
  window.deskClarity=Object.freeze({tile,slice,feature,show,refresh,leave,settle,placeSignup});
})();
