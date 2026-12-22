"use strict";
(() => {
  const pilot = "0022600331";
  const officialPilot = "https://www.nba.com/game/nyk-vs-mil-0022600331";
  const context = {
    "ncaam-ncaa-6651422": {
      title:"The rematch starts on the glass",
      copy:"Miami won the first meeting 87–81 on a neutral floor. Alabama made 14 threes, but Miami won the rebounding battle 47–30 and the second-chance scoring 21–6.",
      lines:[["Rebounds","Miami 47 · Alabama 30"],["Second-chance points","Miami 21 · Alabama 6"],["Alabama from three","14 of 35"]],
      source:"https://rolltide.com/game-center/21849",sourceLabel:"First meeting · official box score"
    }
  };
  const recordedHalftime = {
    "nfl-espn-401873091": {
      headline:"Second quarter: Seattle strikes from 56 yards",
      play:"Sam Darnold hit Jaxon Smith-Njigba for a 56-yard touchdown. Seattle scored 17 in the second quarter, despite San Francisco getting to Darnold four times by halftime.",
      playSource:"https://www.espn.com/nfl/playbyplay/_/gameId/401873091",
      call:"Dot held Seattle with the Seahawks ahead 17–3. Dot was the only Anchor to file a fresh halftime call in this test.",
      episode:"/seahawks-49ers-nov29#hold-or-flip"
    }
  };
  let currentId, activeRequest, timer, activePanel;
  const names={scheduled:"Scheduled",in_progress:"In progress",final:"Final reported · official verification pending",
    postponed:"Postponed",canceled:"Canceled",delayed:"Delayed",suspended:"Suspended",abandoned:"Abandoned"};
  const safeURL=value=>{try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null;}catch{return null;}};
  const tag=(type,text,style)=>{const n=document.createElement(type);if(text!=null)n.textContent=text;if(style)n.className=style;return n;};
  const link=(text,href,style)=>{const n=tag("a",text,style);n.href=href;return n;};
  const heading=(text)=>tag("h2",text);
  const points=x=>Number.isInteger(x)&&x>=0&&x<=300;
  const displayTime=iso=>new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",hour:"numeric",minute:"2-digit",second:"2-digit",timeZoneName:"short"}).format(new Date(iso));
  function timed(text,iso){const n=tag("time",text);n.dateTime=iso;return n;}
  function stop(){clearTimeout(timer);activeRequest?.abort();activeRequest=null;}
  function teamRow(team,side,score){const n=tag("div",null,"gc-team");n.append(tag("span",side,"gc-eyebrow"),tag("strong",team),score);return n;}
  function poll(view, score, bars) {
    const kick=Date.parse(view.startsAt);
    const retry=()=>{if(!done&&currentId===pilot&&!document.hidden)timer=setTimeout(read,20_000);};
    let done=false,lastGood=null;
    async function read(){
      if(currentId!==pilot||document.hidden||done||activeRequest)return;
      if(Date.now()>kick+5*3600_000){bars.fresh.textContent=lastGood?"Pilot ended · showing the last score check.":"The score-feed test window has ended.";return;}
      if(Date.now()<kick-10*60_000){
        bars.fresh.textContent="Score-feed checks are limited to the game window.";
        timer=setTimeout(read,Math.min(kick-10*60_000-Date.now(),600_000));return;
      }
      const ctl=new AbortController();
      activeRequest=ctl;
      const limit=setTimeout(()=>ctl.abort(),7_000);
      try{
        const r=await fetch("/api/desk-game-score?fixture="+pilot,{signal:ctl.signal,cache:"no-store"});
        if(!r.ok)throw new Error();
        const {fixture,state,snapshot,stale}=await r.json();
        if(currentId!==pilot||ctl.signal.aborted||fixture!==pilot)return;
        if(!snapshot){
          if(lastGood){bars.fresh.textContent="Feed unavailable · showing last score check.";return;}
          bars.fresh.textContent=state==="not_configured"?"Score feed not connected.":state==="unavailable"?"Score feed unavailable. Retrying during the game window.":"Waiting for the first provider update.";
          if(state==="not_configured")done=true;
          return;
        }
        if(!Object.hasOwn(names,snapshot.phase)||!Number.isFinite(Date.parse(snapshot.checkedAt)))throw new Error();
        lastGood=snapshot;
        const {phase,period,clock,halftime,awayScore,homeScore,checkedAt}=snapshot;
        const periodName=Number.isInteger(period)&&period>0?(period<=4?"Q"+period:period===5?"OT":"OT "+(period-4)):"";
        const clockLabel=typeof clock==="string"&&/^\d{1,2}:\d{2}(?:\.\d)?$/.test(clock)?clock:"";
        bars.state.textContent=names[phase]+(phase==="in_progress"?(halftime?" · Halftime":(periodName?" · "+periodName:"")+(clockLabel?" · "+clockLabel:"")):"");
        score[0].textContent=points(awayScore)?String(awayScore):"—";
        score[1].textContent=points(homeScore)?String(homeScore):"—";
        bars.fresh.replaceChildren(document.createTextNode((stale?"Stale · ":"Score feed pilot · ")+"checked "),timed(displayTime(checkedAt),checkedAt));
        if(Number.isFinite(Date.parse(snapshot.scoreChangedAt))){
          bars.fresh.append(document.createTextNode(" · score or halftime last changed "),timed(displayTime(snapshot.scoreChangedAt),snapshot.scoreChangedAt));
        }
        done=["final","postponed","canceled","abandoned"].includes(phase);
      }catch{
        if(currentId===pilot)bars.fresh.textContent=lastGood?"Feed unavailable · showing last score check.":"Score feed unavailable. Retrying during the game window.";
      }finally{
        clearTimeout(limit);
        if(activeRequest===ctl){activeRequest=null;retry();}
      }
    }
    void read();
    return read;
  }
  let visibleRead;
  document.addEventListener("visibilitychange",()=>{
    clearTimeout(timer);
    if(document.hidden){activeRequest?.abort();return;}
    if(visibleRead)void visibleRead();
  });
  window.addEventListener("pagehide",stop);
  window.addEventListener("pageshow",event=>{if(event.persisted&&visibleRead)void visibleRead();});
  const featured = {
    "nhl-2026020461": {
      label:"GAME CENTER / SCOUTING REPORT",
      matchup:"Can Chicago make St. Louis pay for penalties?",
      setup:"Chicago’s power play is the cleanest way to beat the panel’s St. Louis lean. The Blackhawks played in Nashville last night, so watch whether they can still draw penalties and get set up on the power play. If the first period stays at five-on-five, that route narrows.",
      facts:[
        ["25.3%","Chicago power play","Sixth in the NHL entering the game."],
        ["6–0","Chicago’s last game","Lost in Nashville Thursday after winning six straight."]
      ],
      source:"https://www.nhl.com/blackhawks/news/topic/game-previews/preview-blackhawks-close-out-three-game-road-trip-against-blues",
      sourceLabel:"Blackhawks scouting report",
      official:"https://www.nhl.com/gamecenter/chi-vs-stl/2026/12/04/2026020461",
      watchTitle:"First-period tell",
      watchCopy:"Count Chicago’s power-play chances. At even strength, watch whether Roman Kantserov’s line can get to the inside without Connor Bedard.",
      extraSource:"https://www.nhl.com/news/chicago-blackhawks-st-louis-blues-game-preview-december-4-2026",
      extraLabel:"Projected lines and injuries"
    },
    "0022601203": {
      matchup:"Can Flagg make Wemby defend two things at once?",
      setup:"Watch what happens when Cooper Flagg gets into the lane. If he can draw Victor Wembanyama off a teammate and find the next pass, Dallas has a way to score without repeatedly challenging him at the rim.",
      facts:[
        ["51.5%","Spurs opponents at the rim","Best mark in NBA Cup group play."],
        ["20 / 8 / 8","Flagg in group play","At least 20 points, 8 rebounds and 8 assists per game."]
      ],
      source:"https://www.nba.com/news/visualizing-the-game-nba-cup-8-teams-quarterfinals",
      official:"https://www.nba.com/game/0022601203",
      video:"/spurs-mavs-dec04?play=1"
    }
  };
  const badge=(text)=>tag("p",text,"gcx-kicker");
  function appendPrimary(node,item){
    const p=item.primary;
    node.append(tag("p",[p.projection,item.forecast].filter(Boolean).join(" · "),"gc-muted"));
    if(p.line)node.append(window.deskPrimaryCalls.lineLink(p));
    node.append(tag("p",p.reason));
    if(item.reason&&item.reason!==p.reason)node.append(tag("p","Why "+item.winner+" outright · "+item.reason));
  }
  function featureCard(label,value,note,style=""){
    const box=tag("div",null,"gcx-stat"+(style?" "+style:""));
    box.append(badge(label),tag("strong",value));
    if(note)box.append(tag("p",note));
    return box;
  }
  function renderFeatured(panel, title, view, content) {
    const final=view.final, pastStart=Date.now()>=Date.parse(view.startsAt);
    const isFinal=final?.status==="final";
    const staged=view.picks.filter(p=>p.pick);
    const unique=new Set(staged.map(p=>p.winner));
    const margins=staged.map(p=>p.margin).filter(Number.isFinite);
    const oneSide=staged.length>1&&unique.size===1;
    const winnerCode=oneSide?staged[0].winner:null;
    const winnerName=winnerCode===view.awayCode?view.away:winnerCode===view.homeCode?view.home:"";
    const heroes=tag("header",null,"gcx-hero");
    const top=tag("div",null,"gcx-top");
    top.append(badge(content.label??"GAME CENTER / FEATURED"),tag("span",final?final.status==="void"?"VOIDED":final.status==="tie"?"FINAL · TIE":"VERIFIED FINAL":pastStart?"AWAITING VERIFIED RESULT":"PREGAME","gcx-phase"));
    heroes.append(top,title,timed(view.when,view.startsAt));
    if(final&&final.status!=="void"){
      const teams=tag("div",null,"gcx-final-teams");
      teams.append(featureCard(view.awayCode,String(final.awayScore),view.away,final.winner===view.awayCode?"gcx-win":""),
        featureCard(view.homeCode,String(final.homeScore),view.home,final.winner===view.homeCode?"gcx-win":""));
      heroes.append(teams);
    }
    panel.append(heroes);
    const grid=tag("div",null,"gcx-grid");
    const focus=tag("section",null,"gcx-card gcx-focus");
    if(final) {
      focus.append(badge("POSTGAME"),heading("The Receipts"));
      const result=tag("div",null,"gcx-stats");
      const correct=staged.filter(p=>p.result==="Correct").map(p=>p.name);
      result.append(featureCard("Winner pick",isFinal?correct.join(", ")||"None":final.status==="tie"?"No winner · tie":"Not graded",
        isFinal?correct.length+" of "+staged.length+" called the winner.":null));
      const c=view.closest;
      result.append(featureCard("Closest score",c?c.leaders.join(", "):"Not available",
        c?c.error===0?"Exact final score":c.error+" total points off across both teams.":null,"gcx-closest"));
      focus.append(result);
      focus.append(link("Official final and box score",safeURL(final.source)||content.official,"gcx-link"));
    }else{
      focus.append(badge("MATCHUP TO WATCH"),heading(content.matchup),tag("p",content.setup,"gcx-deck"));
      const facts=tag("div",null,"gcx-stats");
      for(const [value,label,note] of content.facts)facts.append(featureCard(label,value,note));
      focus.append(facts,link(content.sourceLabel??"NBA Cup matchup analysis",content.source,"gcx-link"));
    }
    const watch=tag("aside",null,"gcx-card gcx-watch");
    if(content.video){
      watch.append(badge("FROM THE STUDIO"),tag("h2","Alex sets the table"),
        tag("p",final?"Revisit what Alex and the panel saw before tipoff.":"Hear why the panel likes San Antonio and what Alex thinks Dallas can do about it."),
        link("Watch the pregame episode",content.video,"gcx-btn"));
    }else if(!final){
      watch.append(badge("WHAT TO WATCH"),tag("h2",content.watchTitle),tag("p",content.watchCopy));
      if(content.extraSource)watch.append(link(content.extraLabel,content.extraSource,"gcx-link"));
    }else{
      watch.append(badge("THE RECORD"),tag("h2","Pregame calls are locked"),
        tag("p","Winner accuracy and closest score are separate. The final grades the original calls below."));
    }
    if(!final)watch.append(link(content.video?"Official NBA Game Center":"Official game coverage",content.official,"gcx-link"));
    grid.append(focus,watch);panel.append(grid);
    const board=tag("section",null,"gcx-card gcx-board");
    board.append(badge("LOCKED BEFORE TIPOFF"),heading("The panel’s picks"));
    if(oneSide){
      const low=Math.min(...margins), high=Math.max(...margins);
      board.append(tag("p",staged.length+" of "+staged.length+" filed picks: "+winnerName+
        (margins.length?" by "+(low===high?low:low+"–"+high)+".":"."),"gcx-consensus"));
    }else if(staged.length){
      const awayVotes=staged.filter(p=>p.winner===view.awayCode).length;
      board.append(tag("p",view.awayCode+" "+awayVotes+" picks · "+view.homeCode+" "+(staged.length-awayVotes)+" picks","gcx-consensus"));
    }
    board.append(tag("p","Tap a pick for the reasoning and the model that filed it.","gcx-help"));
    const table=tag("div",null,"gcx-picks");
    for(const item of view.picks){
      const row=tag("details",null,"gcx-pick");row.setAttribute("name","featured-forecasts");
      const head=tag("summary");
      const anchor=tag("span",item.name,"gcx-anchor");
      if(item.key==="neon")anchor.append(tag("small","Benchmark"));
      head.append(anchor,tag("span",item.primary?.label??item.forecast??(item.pick||"Market call"),"gcx-forecast"));
      const result=item.primary?item.primary.result:item.result;
      if(result)head.append(tag("span",result,["Won","Correct"].includes(result)?"gcx-grade gcx-correct":"gcx-grade"));
      const detail=tag("div",null,"gcx-detail");
      if(item.primary)appendPrimary(detail,item);
      else if(item.reason)detail.append(tag("p",item.reason));
      if(item.counterpoint)detail.append(tag("p","What could flip it: "+item.counterpoint));
      if(item.model)detail.append(tag("small",item.model));
      if(item.market)detail.append(item.market);
      for(const [i,src] of item.sources.entries())if(safeURL(src))detail.append(link("Pick source "+(i+1),src,"gcx-link"));
      row.append(head,detail);table.append(row);
    }
    board.append(table);panel.append(board);
    if(final)panel.append(link("Compare all Anchor records","#track-record","gcx-link gcx-record"));
    else if(pastStart)panel.append(tag("p","The Desk will grade these calls after the final is verified.","gcx-help"));
  }
  let featuredRenderKey, stopLive, liveGeneration=0;
  function attachLive(panel, view){
    const generation=liveGeneration;
    import('/desk-live-read.js?v=dec09-score-panel').then(({mount})=>{
      if(generation===liveGeneration)stopLive=mount(panel,view);
    }).catch(()=>{});
  }
  function render(panel, view, id) {
    const enhanced=featured[id]&&view;
    const key=JSON.stringify([enhanced&&Date.now()>=Date.parse(view.startsAt),view?.final,view?.picks.map(p=>[p.name,p.forecast,p.result,p.primary])]);
    if(activePanel===panel&&currentId===id&&featuredRenderKey===key)return;
    const same=activePanel===panel&&currentId===id;
    featuredRenderKey=key;
    ++liveGeneration;stopLive?.();stopLive=undefined;
    stop();currentId=id;activePanel=panel;visibleRead=undefined;
    const back=link("Back to Games","#games-view","gc-back");
    const title=tag("h1",view?view.title:"Matchup not found");title.id="game-center-title";title.tabIndex=-1;
    panel.replaceChildren(back);
    if(!view){panel.append(title,tag("p","This matchup isn’t on a published Desk slate."));title.focus();document.title="The Desk · Matchup not found";return;}
    document.title=view.title+" · The Desk";
    if(enhanced){renderFeatured(panel,title,view,featured[id]);attachLive(panel,view);if(!same)title.focus();return;}
    const official=view.official??(id===pilot?{label:"Official NBA Game Center",href:officialPilot}:null);
    const score=[tag("span",view.final?.awayScore!=null?String(view.final.awayScore):"—","gc-score"),tag("span",view.final?.homeScore!=null?String(view.final.homeScore):"—","gc-score")];
    const state=tag("strong",view.final?view.final.status==="void"?"Voided":view.final.status==="tie"?"Final · Tie":"Verified final":
      Date.now()<Date.parse(view.startsAt)?"Scheduled":"Awaiting verified result");
    const fresh=tag("span",id===pilot&&!view.final?"Checking score-feed availability…":view.final?"Official result · Desk picks graded separately":"Verified finals only for this matchup");
    const scorebar=tag("div",null,"gc-scorebar");
    const status=tag("p",null,"gc-status");status.setAttribute("role","status");status.append(state,fresh);
    const scores=tag("div",null,"gc-teams");scores.append(teamRow(view.away,"VISITOR",score[0]),teamRow(view.home,"HOME",score[1]));
    if(view.outcome)scorebar.append(tag("p",view.outcome,"gc-status"),status);
    else scorebar.append(scores,status);
    panel.append(tag("p","THE DESK  /  GAME CENTER","gc-eyebrow"),title,timed(view.when,view.startsAt),scorebar);
    const switcher=tag("div",null,"gc-switcher");switcher.setAttribute("role","group");switcher.setAttribute("aria-label","Game Center sections");
    const sections=["Overview","Plays","Desk Picks"].map((label,i)=>{
      const section=tag("section",null,"gc-card");section.id="gc-section-"+i;section.hidden=i!==0;
      const btn=tag("button",label);btn.type="button";btn.setAttribute("aria-controls",section.id);btn.setAttribute("aria-pressed",String(i===0));
      switcher.append(btn);return {section,btn};
    });
    sections.forEach(({btn,section})=>btn.addEventListener("click",()=>{
      for(const item of sections){item.section.hidden=item.section!==section;item.btn.setAttribute("aria-pressed",String(!item.section.hidden));}
    }));
    const [overview,plays,picks]=sections.map(x=>x.section);
    const sourced=context[id];
    overview.append(heading(sourced?.title??"Matchup overview"));
    if(sourced){
      overview.append(tag("p",sourced.copy));
      const list=tag("dl",null,"gc-stats");
      sourced.lines.forEach(([k,v])=>{const row=tag("div");row.append(tag("dt",k),tag("dd",v));list.append(row);});
      overview.append(list,link(sourced.sourceLabel,sourced.source,"gc-source"));
    } else if(view.angles.length){
      const list=tag("ul",null,"gc-angles");
      for(const angle of view.angles){const item=tag("li");item.append(tag("strong",angle.name),tag("p",angle.reason));list.append(item);}
      overview.append(tag("p","Pregame angles filed by The Desk’s Anchors. Read risks and exact calls in Desk Picks.","gc-muted"),list);
    } else overview.append(tag("p","No matchup analysis has been published by The Desk yet.","gc-muted"));
    if(official&&safeURL(official.href))overview.append(link(official.label,official.href,"gc-source"));
    const recorded=recordedHalftime[id];
    plays.append(heading("Key plays"));
    if(recorded){
      plays.append(tag("p",recorded.headline,"gc-call"),tag("p",recorded.play),
        link("Recorded play-by-play",recorded.playSource,"gc-source"));
    } else plays.append(tag("p","Play-by-play isn’t available on The Desk for this matchup.","gc-muted"));
    if(official&&safeURL(official.href))plays.append(link(official.label,official.href,"gc-source"));
    picks.append(heading("Locked pregame picks"),tag("p","These are the original calls. A score-feed update never edits or grades a pick.","gc-muted"));
    if(view.picks.length){
      const list=tag("div",null,"gc-pick-grid");
      for(const item of view.picks){
        const card=tag("article",null,"gc-pick"), h=tag("h3",item.name);
        const label=tag("div",null,"gc-pick-head");label.append(h);
        const result=item.primary?item.primary.result:item.result;
        if(result)label.append(tag("strong",result,"gc-result"));
        card.append(label);
        if(item.pick){
          card.append(tag("p",item.primary?.label??item.pick,"gc-call"));
          if(item.primary)appendPrimary(card,item);
          else{
            if(item.forecast)card.append(tag("p",item.forecast,"gc-muted"));
            card.append(tag("p",item.reason));
          }
          if(item.counterpoint)card.append(tag("p","What could flip it: "+item.counterpoint,"gc-muted"));
          if(item.model)card.append(tag("p",item.model,"gc-receipt"));
          if(Number.isFinite(Date.parse(item.filed)))card.append(timed("Filed "+displayTime(item.filed),item.filed));
        }
        if(item.market)card.append(item.market);
        for(const [i,src] of item.sources.entries())if(safeURL(src))card.append(link("Pick source "+(i+1),src,"gc-source"));
        list.append(card);
      }
      picks.append(list);
    } else picks.append(tag("p","No Desk picks have been published for this game.","gc-muted"));
    if(recorded){
      const halftime=tag("aside",null,"gc-halftime");
      halftime.append(tag("h3","Recorded halftime check"),tag("p",recorded.call),
        link("See the original halftime segment",recorded.episode,"gc-source"));
      picks.append(halftime);
    }
    panel.append(switcher,overview,plays,picks);
    attachLive(panel,view);
    if(id===pilot&&!view.final)visibleRead=poll(view,score,{state,fresh});
    title.focus();
  }
  window.deskGameCenter={
    match(hash){const m=/^#game\/([0-9a-zA-Z-]{1,80})$/.exec(hash);return m?.[1]??null;},
    render,
    clear(){if(!currentId)return;++liveGeneration;stopLive?.();stopLive=undefined;stop();currentId=null;visibleRead=undefined;activePanel=null;}
  };
})();
