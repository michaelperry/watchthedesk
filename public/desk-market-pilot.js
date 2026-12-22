"use strict";
(() => {
  const subject="sea-sf-nov29";
  const start=Date.parse("2026-11-29T08:00:00Z");
  // Dated, explicitly reviewed snapshots only. Ordinary cards for later dates
  // still render an honest status without polling an unapproved quote feed.
  const snapshotDays=window.deskMarketDays??{"2026-11-29":{parts:1,end:"2026-11-30T08:00:00Z"},"2026-11-30":{parts:1,end:"2026-12-01T08:00:00Z"}};
  const end=Date.parse(Object.values(snapshotDays).at(-1).end);
  const sundayEnd=Date.parse("2026-11-30T08:00:00Z");
  const params=new URLSearchParams(location.search);
  const qa=params.get("desk_pilot_qa")==="1";
  const storeKey="desk-market-pilot-20261129";
  const sent=new Set();
  const cachedQuotes=new Map(), savedHistory=new Map();
  const freshnessMs=15*60*1000;
  const fmt=new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZone:"America/Los_Angeles",timeZoneName:"short"});
  let memory;
  function channel() {
    const source=(params.get("utm_source")||"").toLowerCase();
    if(["ig","instagram"].includes(source)) return "instagram";
    if(["x","twitter"].includes(source)) return "x";
    if(source) return "other";
    try {
      const host=new URL(document.referrer).hostname.toLowerCase();
      if(/(^|\.)instagram\.com$/.test(host)) return "instagram";
      if(/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(host)) return "x";
      return host===location.hostname?"direct":"other";
    } catch { return "direct"; }
  }
  function visit(now) {
    let previous=memory;
    try { previous=JSON.parse(sessionStorage.getItem(storeKey))||previous; } catch {}
    const active=previous && previous.qa===qa && now-previous.touched<30*60*1000;
    const next=active?{...previous,touched:now}:{id:crypto.randomUUID(),source:channel(),touched:now,qa};
    // Preserve the source on entering another page within the same tab.
    memory=next;
    try { sessionStorage.setItem(storeKey,JSON.stringify(next)); } catch {}
    return next;
  }
  function send(event, target) {
    const now=Date.now();
    if(!qa&&(now<start||now>=end)) return Promise.resolve(false);
    let v;
    try { v=visit(now); } catch { return Promise.resolve(false); }
    const key=[v.id,event,target].join(":");
    if(sent.has(key)) return Promise.resolve(true);
    sent.add(key);
    const body=JSON.stringify({event,subject:target,visit:v.id,source:v.source,qa});
    return fetch("/api/desk-market-pilot",{method:"POST",headers:{"Content-Type":"application/json"},body,keepalive:true})
      .then(r=>{ if(!r.ok) sent.delete(key); return r.ok; })
      .catch(()=>{ sent.delete(key); return false; });
  }
  if(Date.now()<end && (qa || Date.now()>=start)){
    try { visit(Date.now()); } catch {}
  }
  function element(tag,text,className) {
    const e=document.createElement(tag);
    if(text) e.textContent=text;
    if(className) e.className=className;
    return e;
  }
  function marketState(quote, game, now) {
    const starts=Date.parse(game[7]);
    if(!Number.isFinite(starts)) return "Pregame winner price unavailable";
    if(now>=starts) return "Pregame pricing ended";
    if(!quote||quote.away!==game[0]||quote.home!==game[2]||quote.startsAt!==game[7]||
       !(Date.parse(quote.observedAt)<=now && Date.parse(quote.observedAt)<starts)||!/^\/sports\/(nfl|nba|nhl|cbb)\/[a-z0-9-]+$/.test(quote.path))
      return "Pregame winner price unavailable";
    return "open";
  }
  function status(text){
    return element("p","Polymarket US · "+text,"market-pilot-status");
  }
  function pregameSnapshot(game, quotes) {
    const starts=Date.parse(game[7]);
    const rows=quotes.filter(row=>row && row.away===game[0] && row.home===game[2] && row.startsAt===game[7] &&
      Number.isFinite(row.cents) && row.cents>=50 && row.cents<=100 && Date.parse(row.observedAt)<starts && (row.team===null || typeof row.team==="string"));
    return rows.sort((a,b)=>Date.parse(b.observedAt)-Date.parse(a.observedAt))[0];
  }
  function historyLabel(row){
    const text=row.team?row.team+" · "+row.cents+"%":"Even · 50% each";
    return status("Pregame snapshot: "+text+" · "+fmt.format(new Date(row.observedAt)));
  }
  function historyFor(game){
    const id=game[6], original=window.deskMarketQuotes?.[id];
    const history=window.deskMarketHistory?.[id];
    const selected=pregameSnapshot(game,[history,original,
      cachedQuotes.has(id)&&!cachedQuotes.get(id).closed?{...original,...cachedQuotes.get(id)}:null,
      savedHistory.has(id)?{...original,...savedHistory.get(id)}:null]);
    const node=selected?historyLabel(selected):status("No verified pregame snapshot");
    node.dataset.marketHistory=id;
    return node;
  }
  function card(game,dotScore,{historyOnly=false}={}) {
    const now=Date.now();
    const quote=window.deskMarketQuotes?.[game[6]];
    const isPilot=game[6]==="nfl-espn-401873091";
    const state=marketState(quote,game,now);
    if(historyOnly||state==="Pregame pricing ended"){
      return historyFor(game);
    }
    if(state!=="open") return status(state);
    const card=element("section",null,"desk-market-pilot");
    card.dataset.pregameUntil=game[7];
    card.dataset.marketAway=game[1];
    card.dataset.marketHome=game[3];
    const metricId=isPilot?subject:game[6];
    card.dataset.marketFixture=game[6];
    if(isPilot) card.id="desk-market-sea-sf";
    else card.classList.add("market-pilot-compact");
    card.setAttribute("aria-label","Polymarket US market snapshot");
    card.append(element("p","POLYMARKET US","market-pilot-kicker"));
    const market=element("p",null,"market-pilot-favorite");
    market.append(element("span","Winner market · implied chance"),element("strong",null,"market-pilot-reading"));
    card.append(market);
    const stamp=element("time",null,"market-pilot-stamp market-pilot-quote-time");
    const payout=element("p",null,"market-pilot-stamp market-pilot-payout");
    payout.hidden=true;
    card.append(stamp,payout);
    if(isPilot && dotScore && dotScore.awayScore-dotScore.homeScore===1)
      card.append(element("p","Seattle by 2+? Dot has Seattle "+dotScore.awayScore+"–"+dotScore.homeScore+" outright.","market-pilot-take"));
    const link=element("a","View market on Polymarket US ↗","market-pilot-link");
    link.href="https://polymarket.us"+quote.path;link.target="_blank";link.rel="noopener noreferrer";
    link.addEventListener("click",()=>{void send("outbound_click",metricId);});
    card.append(link,element("p","Independent market, not an Anchor pick.","market-pilot-stamp"));
    setQuote(card,cachedQuotes.get(game[6])||quote);
    if(typeof IntersectionObserver==="function"){
      let dwell;
      const watch=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.target===card&&e.isIntersecting&&e.intersectionRatio>=0.5)){
          dwell=setTimeout(()=>{
            if(card.isConnected&&document.visibilityState!=="hidden"){
              void send("card_view",metricId).then(ok=>{if(ok) watch.disconnect();});
            }
          },500);
        } else clearTimeout(dwell);
      },{threshold:.5});
      watch.observe(card);
      card.addEventListener("desk-pilot-close",()=>{watch.disconnect();clearTimeout(dwell);});
    }
    return card;
  }
  function setQuote(panel,row,now=Date.now()){
    const node=panel.querySelector(".market-pilot-reading"), stamp=panel.querySelector(".market-pilot-quote-time");
    const payout=panel.querySelector(".market-pilot-payout");
    if(!node||!stamp||!payout) return;
    const cents=row?.cents, seen=Date.parse(row?.observedAt), kickoff=Date.parse(panel.dataset.pregameUntil);
    const validTime=seen<=now&&seen<kickoff&&now<kickoff;
    const link=panel.querySelector(".market-pilot-link");
    payout.textContent="";
    payout.hidden=true;
    stamp.textContent="";
    stamp.removeAttribute?.("datetime");
    if(link) link.hidden=true;
    if(validTime&&row.closed){
      node.textContent="Winner market not open";
      stamp.textContent="Checked: "+fmt.format(new Date(seen));
      stamp.dateTime=row.observedAt;
      return;
    }
    const validSide=row?.team===null?cents===50:[panel.dataset.marketAway,panel.dataset.marketHome].includes(row?.team);
    if(!validTime||!validSide||!Number.isFinite(cents)||cents<50||cents>100){
      node.textContent="Price not verified yet";
      return;
    }
    if(link) link.hidden=false;
    node.textContent=row.team?row.team+" · "+cents+"%":"Even · 50% each";
    stamp.dateTime=row.observedAt;
    const recent=now-seen<=freshnessMs;
    stamp.textContent=(recent?"Checked: ":"Last verified · not current: ")+fmt.format(new Date(seen))+" · May change.";
    if(!recent)return;
    // This is a conditional payout example, not a model-estimated or realized ROI.
    const profit=Math.round((100-cents)*10)/10;
    payout.textContent="Example: At "+cents+"¢, a win pays $1 total ("+profit+"¢ profit before fees); a loss pays $0. Actual buy price can differ.";
    payout.hidden=false;
  }
  let checkedAt=0;
  const archiveChecks=new Set();
  async function checkQuotes(){
    const now=Date.now();
    if(now-checkedAt<60000||document.visibilityState==="hidden") return;
    if(!window.deskMarketQuotes) return;
    checkedAt=Date.now();
    try {
      const requests=Object.entries(snapshotDays).flatMap(([day,cfg])=>Array.from({length:cfg.parts},(_,part)=>({key:day+(cfg.parts>1?"&part="+part:""),ended:now>=Date.parse(cfg.end)}))).filter(({key,ended})=>!ended||!archiveChecks.has(key));
      if(!requests.length)return;
      const batches=await Promise.all(requests.map(async ({key,ended})=>{
        try{const r=await fetch("/api/desk-market-quotes?day="+key,{cache:"no-store"});if(!r.ok)return null;const b=await r.json();if(ended)archiveChecks.add(key);return b;}catch{return null;}
      }));
      const quotes=Object.assign({},...batches.map(b=>b?.quotes));
      const history=Object.assign({},...batches.map(b=>b?.history));
      for(const [id,row] of Object.entries(history)){
        const original=window.deskMarketQuotes[id];
        if(!original||row.closed||!(Date.now()>=Date.parse(original.startsAt))||!(Date.parse(row.observedAt)<Date.parse(original.startsAt))||
           !Number.isFinite(row.cents)||row.cents<50||row.cents>100||!(row.team===null||typeof row.team==="string"))continue;
        if(!savedHistory.has(id)||Date.parse(row.observedAt)>Date.parse(savedHistory.get(id).observedAt)) savedHistory.set(id,row);
      }
      for(const node of document.querySelectorAll("[data-market-history]")){
        const id=node.dataset.marketHistory, original=window.deskMarketQuotes[id];
        if(original&&savedHistory.has(id)) node.replaceWith(historyFor([original.away,null,original.home,null,null,null,id,original.startsAt]));
      }
      for(const [id,row] of Object.entries(quotes??{})){
        const original=window.deskMarketQuotes[id];
        if(!original||!Number.isFinite(Date.parse(row.observedAt))||Date.parse(row.observedAt)<Date.parse((cachedQuotes.get(id)||original).observedAt)||Date.parse(row.observedAt)>=Date.parse(original.startsAt)||
           (!row.closed&&(typeof row.cents!=="number"||row.cents<50||row.cents>100||!(row.team===null||typeof row.team==="string"))))continue;
        cachedQuotes.set(id,row);
      }
      for(const panel of document.querySelectorAll("[data-market-fixture]")){
        const row=cachedQuotes.get(panel.dataset.marketFixture);
        if(row) setQuote(panel,row);
      }
      window.dispatchEvent(new Event("desk-market-history"));
    } catch { /* Retain the dated, last verified snapshot. */ }
  }
  function watchPlayer(video,episode){
    if(Date.now()>=sundayEnd||!video||!["seahawks-49ers-nov29","76ers-rockets-nov28"].includes(episode)) return;
    const verify=()=>{
      let played=0;
      for(let i=0;i<video.played.length;i++) played+=Math.max(0,video.played.end(i)-video.played.start(i));
      if(played>=.25) void send("episode_start",episode).then(ok=>{if(ok)video.removeEventListener("timeupdate",verify);});
    };
    video.addEventListener("timeupdate",verify);
  }
  function expire(){
    for(const node of document.querySelectorAll(".desk-market-pilot")){
      const now=Date.now();
      if(now<Date.parse(node.dataset.pregameUntil)){
        const id=node.dataset.marketFixture;
        const row=cachedQuotes.get(id)??window.deskMarketQuotes?.[id];
        const payout=node.querySelector(".market-pilot-payout");
        if(payout&&!payout.hidden&&now-Date.parse(row?.observedAt)>freshnessMs)setQuote(node,row,now);
        continue;
      }
      node.dispatchEvent(new Event("desk-pilot-close"));
      const id=node.dataset.marketFixture;
      const original=window.deskMarketQuotes?.[id];
      if(original) node.replaceWith(historyFor([original.away,null,original.home,null,null,null,id,original.startsAt]));
      else node.replaceWith(status("No verified pregame snapshot"));
    }
  }
  if(Object.values(window.deskMarketQuotes??{}).some(row=>Date.parse(row.startsAt)>Date.now())) setInterval(expire,15000);
  document.addEventListener("visibilitychange",()=>{expire();void checkQuotes();});
  window.addEventListener("pageshow",()=>void checkQuotes());
  if(window.deskMarketQuotes&&Date.now()<end) setInterval(()=>void checkQuotes(),5*60*1000);
  void checkQuotes();
  for(const video of document.querySelectorAll("video[data-desk-pilot-episode]")) watchPlayer(video,video.dataset.deskPilotEpisode);
  window.deskMarketPilot={card,watchPlayer,savedPregameQuote(id){
    const row=savedHistory.get(id), fixture=window.deskMarketQuotes?.[id];
    return row&&fixture?{...fixture,...row}:null;
  }};
  if(params.get("market")==="sea-sf") document.addEventListener("DOMContentLoaded",()=>{
    document.getElementById("desk-market-sea-sf")?.scrollIntoView({block:"center"});
  });
})();
