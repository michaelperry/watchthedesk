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
  function render(panel, view, id) {
    if(activePanel===panel&&currentId===id)return;
    stop();currentId=id;activePanel=panel;visibleRead=undefined;
    const back=link("Back to Games","#games-view","gc-back");
    const title=tag("h1",view?view.title:"Matchup not found");title.id="game-center-title";title.tabIndex=-1;
    panel.replaceChildren(back);
    if(!view){panel.append(title,tag("p","This matchup isn’t on a published Desk slate."));title.focus();document.title="The Desk · Matchup not found";return;}
    document.title=view.title+" · The Desk";
    const official=view.official??(id===pilot?{label:"Official NBA Game Center",href:officialPilot}:null);
    const score=[tag("span",view.final?.awayScore!=null?String(view.final.awayScore):"—","gc-score"),tag("span",view.final?.homeScore!=null?String(view.final.homeScore):"—","gc-score")];
    const state=tag("strong",view.final?view.final.status==="void"?"Voided":view.final.status==="tie"?"Final · Tie":"Verified final":
      Date.now()<Date.parse(view.startsAt)?"Scheduled":"Awaiting verified result");
    const fresh=tag("span",id===pilot&&!view.final?"Checking score-feed availability…":view.final?"Official result · Desk picks graded separately":"Verified finals only for this matchup");
    const scorebar=tag("div",null,"gc-scorebar");
    const status=tag("p",null,"gc-status");status.setAttribute("role","status");status.append(state,fresh);
    const scores=tag("div",null,"gc-teams");scores.append(teamRow(view.away,"VISITOR",score[0]),teamRow(view.home,"HOME",score[1]));
    scorebar.append(scores,status);panel.append(tag("p","THE DESK  /  GAME CENTER","gc-eyebrow"),title,timed(view.when,view.startsAt),scorebar);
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
        if(item.result)label.append(tag("strong",item.result,"gc-result"));
        card.append(label);
        if(item.pick){
          card.append(tag("p",item.pick,"gc-call"));
          if(item.forecast)card.append(tag("p",item.forecast,"gc-muted"));
          card.append(tag("p",item.reason));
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
    if(id===pilot&&!view.final)visibleRead=poll(view,score,{state,fresh});
    title.focus();
  }
  window.deskGameCenter={
    match(hash){const m=/^#game\/([0-9a-zA-Z-]{1,80})$/.exec(hash);return m?.[1]??null;},
    render,
    clear(){if(!currentId)return;stop();currentId=null;visibleRead=undefined;activePanel=null;}
  };
})();
