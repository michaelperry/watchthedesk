/* Paper-only Anchor competition. No provider calls or order execution. */
(() => {
  const START = 10000;
  const players = Object.freeze([
    {id:"dot",name:"Dot"}, {id:"grok",name:"Grok"}, {id:"muse",name:"Muse"},
    {id:"claude",name:"Claude"}, {id:"neon",name:"Neon",guest:true}
  ].map(Object.freeze));
  const id = x => typeof x==="string" && /^[a-zA-Z0-9._:-]{1,120}$/.test(x);
  const label = x => typeof x==="string" && x.trim().length>0 && x.length<=240;
  const whole = x => Number.isSafeInteger(x) && x>=0;
  const iso = x => typeof x==="string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(x) && (() => {
    const date = new Date(x);
    return Number.isFinite(+date) && date.toISOString() === (x.includes(".") ? x : x.replace(/Z$/, ".000Z"));
  })();
  const pacific = new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"});
  const dayFor = x => {
    const parts = Object.fromEntries(pacific.formatToParts(new Date(x)).map(({type,value})=>[type,value]));
    return parts.year+"-"+parts.month+"-"+parts.day;
  };
  const source = x => typeof x==="string" && x.length<=2048 && /^https:\/\/[^/]+\/[^\s]+$/.test(x) && (() => {
    try { const u = new URL(x); return !u.username && !u.password && u.protocol==="https:"; } catch { return false; }
  })();
  function verifiedQuotes(raw, day) {
    const quotes = new Map(), seen = new Set();
    for (const q of Array.isArray(raw)?raw:[]) {
      if (!q || !id(q.id)) continue;
      if (seen.has(q.id)) { quotes.delete(q.id); continue; }
      seen.add(q.id);
      if (!id(q.gameId)||!label(q.event)||!label(q.label)||!source(q.source)||!iso(q.startsAt)||dayFor(q.startsAt)!==day||!iso(q.quotedAt)||Date.parse(q.quotedAt)>=Date.parse(q.startsAt)) continue;
      // Decimal odds expressed in millionths, so payout rounding only occurs at settlement.
      if (!whole(q.decimalOddsMicros)||q.decimalOddsMicros<=1000000||q.decimalOddsMicros>1000000000) continue;
      if (q.kind==="spread" && (!["away","home"].includes(q.side)||!Number.isInteger(q.line*2)||typeof q.line!=="number"||Math.abs(q.line)>500)) continue;
      if (q.kind==="prop" && (!id(q.playerId)||!label(q.player)||!id(q.stat)||!label(q.statLabel)||!["over","under"].includes(q.side)||typeof q.line!=="number"||!Number.isInteger(q.line*2)||Math.abs(q.line)>10000)) continue;
      if (q.kind==="moneyline" && (!["away","home"].includes(q.side)||q.line!==0)) continue;
      if (!["moneyline","spread","prop"].includes(q.kind)) continue;
      quotes.set(q.id,q);
    }
    return quotes;
  }
  function verifiedFinals(raw) {
    const results=new Map(), seen=new Set();
    for(const f of Array.isArray(raw)?raw:[]) {
      if(!f||!id(f.gameId)) continue;
      if(seen.has(f.gameId)) {results.delete(f.gameId);continue;}
      seen.add(f.gameId);
      if(!source(f.source)||!iso(f.officialAt)||!["final","void"].includes(f.status)) continue;
      if(f.status==="final"&&(!whole(f.home)||!whole(f.away))) continue;
      results.set(f.gameId,f);
    }
    return results;
  }
  function grade(q,f) {
    if(!f||Date.parse(f.officialAt)<Date.parse(q.startsAt))return "pending";
    if(f.status==="void")return "void";
    let margin;
    if(q.kind==="moneyline"||q.kind==="spread") {
      margin=(q.side==="home"?f.home-f.away:f.away-f.home)+q.line;
      if (q.kind==="moneyline"&&margin===0)return "pending";
    } else {
      const rows=(Array.isArray(f.props)?f.props:[]).filter(p=>p&&p.playerId===q.playerId&&p.stat===q.stat);
      if(rows.length!==1)return "pending";
      if(rows[0].status==="void")return "void";
      if(rows[0].status!=="official"||!Number.isFinite(rows[0].value))return "pending";
      margin=(rows[0].value-q.line)*(q.side==="over"?1:-1);
    }
    return margin===0?"push":margin>0?"win":"loss";
  }
  function edition(raw,day,now=Date.now()) {
    const qMap=verifiedQuotes(raw?.quotes,day);
    const finals=verifiedFinals(raw?.finals);
    const seen=new Map();
    for(const card of Array.isArray(raw?.cards)?raw.cards:[]) {
      if (!card || !players.some(p=>p.id===card.player)) continue;
      seen.set(card.player,seen.has(card.player)?null:card);
    }
    const cards=players.map(player=>{
      const c=seen.get(player.id);
      const empty={...player,filed:false,legs:[],risked:0,settledRisked:0,returned:0,pending:0,profit:0,balance:START};
      if(!c||!iso(c.filedAt)||dayFor(c.filedAt)>day||Date.parse(c.filedAt)>now||!Array.isArray(c.plays))return empty;
      if(!c.plays.length)return c.pass===true?{...empty,filed:true,passed:true,filedAt:c.filedAt}:empty;
      if(c.pass===true||c.plays.length>100)return empty;
      const legs=[], used=new Set(); let risked=0,settledRisked=0,returned=0,pending=0;
      for(const p of c.plays) {
        const q=qMap.get(p?.quoteId);
        if(!q||used.has(q.id)||!label(p.reason)||!whole(p.stakeCents)||p.stakeCents<1||Date.parse(q.quotedAt)>Date.parse(c.filedAt)||Date.parse(c.filedAt)>=Date.parse(q.startsAt))return empty;
        const market=q.kind==="prop"?q.gameId+":"+q.playerId+":"+q.stat:q.gameId+":"+q.kind;
        if(used.has(market))return empty;
        used.add(market); used.add(q.id); risked+=p.stakeCents;
        if(risked>START) return empty;
        const f=finals.get(q.gameId);
        const result=f&&Date.parse(f.officialAt)<=now?grade(q,f):"pending";
        const paid=result==="win"?Math.round(p.stakeCents*q.decimalOddsMicros/1000000):["push","void"].includes(result)?p.stakeCents:0;
        if(result==="pending")pending+=p.stakeCents;
        else {settledRisked+=p.stakeCents;returned+=paid;}
        legs.push({...p,q,result,paid});
      }
      const profit=returned-settledRisked;
      return {...player,filed:true,filedAt:c.filedAt,legs,risked,settledRisked,returned,pending,profit,balance:START+profit};
    });
    const complete=cards.every(c=>c.filed&&c.pending===0);
    // A sweep of passes has no daily winner; a pass can beat losing cards after settlement.
    const hasPlays=cards.some(c=>c.risked>0);
    const ranked=cards.slice().sort((a,b)=>b.profit-a.profit);
    return {cards,ranked,complete,hasPlays,winners:complete&&hasPlays?ranked.filter(c=>c.profit===ranked[0].profit).map(c=>c.id):[]};
  }
  function scoreboard(feeds,today,now=Date.now()) {
    const byDay=feeds&&typeof feeds==="object"?feeds:{};
    const current=edition(byDay[today],today,now);
    const totals=players.map(p=>({...p,profit:0,days:0,settledRisked:0,returned:0,positions:0}));
    let days=0;
    for(const [day,raw] of Object.entries(byDay)) {
      if(!/^\d{4}-\d\d-\d\d$/.test(day)||day>today)continue;
      const daily=edition(raw,day,now);
      if(!daily.complete||!daily.hasPlays)continue;
      days++;
      for(const p of totals) {
        const c=daily.cards.find(x=>x.id===p.id);
        p.profit+=c.profit;p.settledRisked+=c.settledRisked;p.returned+=c.returned;p.positions+=c.legs.length;p.days++;
      }
    }
    return {current,days,totals:totals.sort((a,b)=>b.profit-a.profit)};
  }
  const money=cents=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Math.abs(cents)/100);
  const net=cents=>cents===0?"Flat "+money(0):(cents>0?"Profit +":"Loss −")+money(cents);
  const roi=(cents,risked)=>risked?(100*cents/risked).toFixed(1)+"%":"—";
  const stamp=new Intl.DateTimeFormat("en-US",{dateStyle:"medium",timeStyle:"short",timeZone:"America/Los_Angeles"});
  const pt=x=>stamp.format(new Date(x))+" PT";
  const side=q=>q.kind==="moneyline"?q.label+" to win":q.kind==="prop"?q.player+" · "+q.statLabel+" "+(q.side==="over"?"over":"under")+" "+q.line:q.label+" "+(q.line>0?"+":"")+q.line;
  function n(tag,content,cls) {
    const el=document.createElement(tag);
    if(content!==null&&content!==undefined)el.textContent=content;
    if(cls)el.className=cls;
    return el;
  }
  function agentAccent(el,card) {
    el.dataset.agent=card.id;
    return el;
  }
  const FOLLOW_KEY="desk-simulator-follow-v1";
  const FEED_PAGE=12;
  const allResults=Object.freeze({pending:"Pending",win:"Won",loss:"Lost",push:"Push",void:"Voided"});
  const activityClock=new Intl.DateTimeFormat("en-US",{
    timeZone:"America/Los_Angeles",month:"short",day:"numeric",year:"numeric",
    hour:"numeric",minute:"2-digit",second:"2-digit",fractionalSecondDigits:3
  });
  let transientPrefs={ids:[],only:false};
  function sanitizePrefs(input) {
    const ids=players.filter(p=>Array.isArray(input?.ids)&&input.ids.includes(p.id)).map(p=>p.id);
    return {ids,only:input?.only===true};
  }
  function readPrefs() {
    try {
      const storage=window.localStorage;
      if(storage)return sanitizePrefs(JSON.parse(storage.getItem(FOLLOW_KEY))??transientPrefs);
    } catch {}
    return transientPrefs;
  }
  function writePrefs(pref) {
    transientPrefs=sanitizePrefs(pref);
    try {
      const storage=window.localStorage;
      if(storage) {storage.setItem(FOLLOW_KEY,JSON.stringify(transientPrefs));return true;}
    } catch {}
    return false;
  }
  function feedRows(feeds,today,now) {
    return Object.entries(feeds??{}).flatMap(([day,raw])=>{
      if(!/^\d{4}-\d\d-\d\d$/.test(day)||day>today)return [];
      return edition(raw,day,now).cards.flatMap(card=>card.legs.map(leg=>({card,leg,day})));
    }).sort((a,b)=>Date.parse(b.card.filedAt)-Date.parse(a.card.filedAt)||b.day.localeCompare(a.day)||a.card.name.localeCompare(b.card.name)||a.leg.q.id.localeCompare(b.leg.q.id));
  }
  function exactPrice(q) {
    return whole(q.priceCents)&&q.priceCents>0&&q.priceCents<100&&Math.round(100000000/q.priceCents)===q.decimalOddsMicros
      ? q.priceCents+"¢"
      : (q.decimalOddsMicros/1000000).toFixed(6).replace(/0+$/,"").replace(/\.$/,"")+" decimal odds";
  }
  function activityTime(value) {
    const time=n("time",activityClock.format(new Date(value))+" PT");
    time.dateTime=value;
    return time;
  }
  function renderActivity(feeds,day,now,follows) {
    const entries=feedRows(feeds,day,now);
    const pref=follows.pref;
    let limit=FEED_PAGE;
    const section=n("section",null,"gr-section gr-activity");
    section.setAttribute("aria-label","Paper trade activity");
    const filterBox=n("details",null,"gr-filter-box");
    const summary=n("summary","Filter & follow","gr-follow-button");
    const filterBody=n("div",null,"gr-filter-body");
    filterBox.append(summary,filterBody);
    const controls=n("div",null,"gr-activity-controls");
    controls.setAttribute("role","group");
    controls.setAttribute("aria-label","Follow participants");
    const label=n("p","Follow participants","gr-activity-label");
    const storageNote=n("p","Follows are saved in this browser only. No email or push alerts.","gr-note");
    const follow=players.map(p=> {
      const button=n("button","Follow "+p.name,"gr-follow-button");
      button.type="button";
      button.addEventListener("click",()=>{
        follows.toggle(p.id);
      });
      controls.append(button);
      return [p,button];
    });
    const views=n("div",null,"gr-activity-controls gr-activity-views");
    views.setAttribute("role","group");
    views.setAttribute("aria-label","Activity filter");
    const all=n("button","All activity","gr-follow-button");
    const following=n("button","Following only","gr-follow-button");
    all.type=following.type="button";
    all.addEventListener("click",()=>filter(false));
    following.addEventListener("click",()=>filter(true));
    views.append(all,following);
    const status=n("p",null,"gr-note gr-activity-status");
    status.setAttribute("aria-live","polite");
    const list=n("ol",null,"gr-activity-list");
    list.setAttribute("aria-label","Locked paper entries");
    const more=n("button","Show more","gr-follow-button");
    more.type="button";
    more.addEventListener("click",()=>{limit+=FEED_PAGE;draw();});
    function storageStatus(saved) {
      storageNote.textContent=saved
        ?"Follows are saved in this browser only. No email or push alerts."
        :"Browser storage is unavailable. Follows are kept for this session only. No email or push alerts.";
    }
    function filter(only) {pref.only=only;limit=FEED_PAGE;storageStatus(writePrefs(pref));draw();}
    function draw() {
      for(const [p,button] of follow)button.setAttribute("aria-pressed",String(pref.ids.includes(p.id)));
      all.setAttribute("aria-pressed",String(!pref.only));
      following.setAttribute("aria-pressed",String(pref.only));
      summary.textContent="Filter & follow"+(pref.only?" · Following":pref.ids.length?" · "+pref.ids.length+" followed":"");
      const visible=pref.only?entries.filter(({card})=>pref.ids.includes(card.id)):entries;
      status.textContent=visible.length
        ? "Showing "+Math.min(visible.length,limit)+" of "+visible.length+" paper "+(visible.length===1?"entry":"entries")+"."
        : pref.only&&!pref.ids.length?"Follow a participant to see their paper entries here."
        : pref.only?"No locked paper entries from the participants you follow.":"No paper entries have been filed yet.";
      list.replaceChildren();
      for(const {card,leg} of visible.slice(0,limit)) {
        const row=n("li",null,"gr-activity-entry");
        const primary=n("div",null,"gr-activity-main");
        primary.append(agentAccent(n("p",card.name+" · Paper entry","gr-role gr-agent-name"),card),n("strong",side(leg.q)),n("p",leg.q.event,"gr-note"));
        const figures=n("div",null,"gr-activity-figures");
        figures.append(n("strong",money(leg.stakeCents)),n("span",exactPrice(leg.q)+" locked price","gr-note"),
          n("span",allResults[leg.result],"gr-note gr-state-"+leg.result));
        const chronology=n("p",null,"gr-note gr-activity-chronology");
        chronology.append(n("span","Filed "),activityTime(card.filedAt),n("span"," · Quoted "),activityTime(leg.q.quotedAt));
        row.append(primary,figures,chronology);list.append(row);
      }
      list.hidden=visible.length===0;
      more.hidden=visible.length<=limit;
    }
    filterBody.append(views,label,controls,storageNote);
    section.append(filterBox,status,list,more);
    follows.onChange(saved=>{storageStatus(saved);draw();});
    draw();
    return section;
  }
  function followControls() {
    const pref=readPrefs(), callbacks=[];
    return {
      pref,
      toggle(id) {
        pref.ids=pref.ids.includes(id)?pref.ids.filter(x=>x!==id):[...pref.ids,id];
        const saved=writePrefs(pref);
        callbacks.forEach(fn=>fn(saved));
      },
      onChange(fn){callbacks.push(fn);}
    };
  }
  function signedPnl(c) {
    return c.profit>0?{sign:"gain",text:"+"+money(c.profit)+" profit"}
      :c.profit<0?{sign:"loss",text:"−"+money(c.profit)+" loss"}
      :c.settledRisked||c.passed?{sign:"flat",text:money(0)+" flat"}:{sign:"open",text:"Awaiting settlement"};
  }
  function lineItem(entry,card) {
    const item=n("li",null,"gr-position");
    item.append(n("strong",side(entry.q)),
      n("p",entry.q.event+" · "+money(entry.stakeCents)+" stake · "+exactPrice(entry.q)+" locked price"),
      n("p",entry.result==="pending"?"Pending":allResults[entry.result]+" · "+money(entry.paid)+" returned","gr-note"),
      n("p",entry.reason),
      n("p","Filed "+pt(card.filedAt)+" · Quoted "+pt(entry.q.quotedAt),"gr-note"));
    return item;
  }
  const MARK_MAX_AGE_MS=60000;
  function paperMovement(card,day,payload,now) {
    if(!card.filed)return {sign:"flat",text:"Not filed",label:"No paper portfolio filed"};
    const sides=card.legs.filter(leg=>leg.result==="pending");
    if(!sides.length) {
      const pnl=signedPnl(card);
      return {...pnl,label:card.passed?"Passed · no positions":"Settled P&L"};
    }
    const missing={sign:"open",text:"Quote unavailable",label:"Open positions are not fully priced"};
    const asOf=iso(payload?.asOf)?Date.parse(payload.asOf):NaN;
    if(payload?.date!==day||!["ok","partial"].includes(payload.state)||!(asOf<=now&&now-asOf<=MARK_MAX_AGE_MS))return missing;
    let total=card.profit, oldest=asOf;
    for(const leg of sides) {
      const mark=payload.marks?.[card.id]?.[leg.q.id];
      const checked=iso(mark?.checkedAt)?Date.parse(mark.checkedAt):NaN;
      if(!whole(mark?.valueCents)||(!Number.isSafeInteger(mark.netCents))||
         mark.valueCents-leg.stakeCents!==mark.netCents||
         !(Date.parse(card.filedAt)<=checked&&checked<=asOf&&now-checked<=MARK_MAX_AGE_MS))return missing;
      total+=mark.netCents;
      oldest=Math.min(oldest,checked);
    }
    if(!Number.isSafeInteger(total))return missing;
    return {sign:total>0?"gain":total<0?"loss":"flat",text:(total>0?"+":total<0?"−":"")+money(total),label:"Estimated paper P&L",checkedAt:new Date(oldest).toISOString()};
  }
  function movementStrip(day,feeds,now,provided) {
    const section=n("section",null,"gr-movement");
    section.setAttribute("aria-labelledby","gr-movement-label");
    const heading=n("h2","Today’s paper P&L");
    heading.id="gr-movement-label";
    const row=n("ul",null,"gr-movement-strip");
    const cards=edition(feeds?.[day],day,now).cards;
    const items=cards.map(card=>{
      const item=n("li",null,"gr-movement-item");
      const link=n("a",null,"gr-movement-link");
      link.href="#track-record/simulator/"+card.id;
      const value=n("strong"), stampNode=n("span",null,"gr-movement-status");
      link.append(agentAccent(n("span",card.name,"gr-movement-name gr-agent-name"),card),value,stampNode);
      item.append(link);row.append(item);
      return {card,link,value,stampNode};
    });
    section.append(heading,row);
    let latest=provided;
    function draw(clock) {
      for(const {card,link,value,stampNode} of items) {
        const pnl=paperMovement(card,day,latest,clock);
        value.textContent=pnl.text;
        value.className="gr-pnl gr-pnl-"+pnl.sign;
        stampNode.replaceChildren(n("span",pnl.label));
        if(pnl.checkedAt) {
          const time=n("time",pt(pnl.checkedAt));
          time.dateTime=pnl.checkedAt;
          stampNode.append(time);
        }
        link.setAttribute("aria-label",card.name+": "+pnl.text+". "+pnl.label+
          (pnl.checkedAt?" as of "+pt(pnl.checkedAt):"")+". View today’s paper portfolio.");
      }
    }
    draw(now);
    if(provided===undefined&&typeof window.fetch==="function"&&cards.some(c=>c.legs.some(leg=>leg.result==="pending"))) {
      let inflight=false;
      const refresh=async()=>{
        if(!section.isConnected){window.clearInterval(timer);return;}
        draw(Date.now()); // Expire marks even if the next request fails or takes longer.
        if(inflight||section.closest("[hidden]")||document.hidden)return;
        inflight=true;
        try {
          const response=await window.fetch("/api/desk-simulator-marks?date="+encodeURIComponent(day),{cache:"no-store"});
          if(response.ok)latest=await response.json();
          else {latest=null;if(response.status===404||response.status===410)window.clearInterval(timer);}
        } catch {latest=null;}
        finally {inflight=false;if(section.isConnected)draw(Date.now());}
      };
      const timer=window.setInterval(refresh,30000);
      window.setTimeout(refresh,0);
    }
    return section;
  }
  function renderFeed(panel,day,feeds=window.deskGameRoomEditions,now=Date.now(),marks) {
    if(!panel)return;
    panel.dataset.edition=day;
    const header=n("header",null,"gr-feed-head");
    const title=n("h1","Simulator");
    title.id="game-room-title";
    const nameplate=n("div",null,"gr-feed-nameplate");
    nameplate.append(title,n("small","Beta","gr-beta-badge"));
    const performance=n("a","Performance","gr-performance-link");
    performance.href="#track-record/simulator";
    performance.setAttribute("aria-label","Simulator performance in Track Record");
    const top=n("div",null,"gr-feed-top");
    top.append(nameplate,performance);
    header.append(top,n("p","Verified paper positions · Live trading not enabled","gr-note"));
    panel.replaceChildren(header,movementStrip(day,feeds,now,marks),renderActivity(feeds,day,now,followControls()));
  }
  function renderPerformance(panel,day,feeds=window.deskGameRoomEditions,now=Date.now(),participant) {
    if(!panel)return;
    const {current,days,totals}=scoreboard(feeds,day,now);
    panel.dataset.edition=day;
    const header=n("header",null,"gr-performance-intro");
    header.append(n("h2","Simulator performance"),n("p","Five competitors. $100 in play money each day.","gr-note"));
    const date=new Intl.DateTimeFormat("en-US",{dateStyle:"medium",timeZone:"America/Los_Angeles"}).format(new Date(day+"T19:00:00Z"));
    const filters=n("div",null,"gr-filters");
    filters.setAttribute("role","group");
    filters.setAttribute("aria-label","Scoreboard period");
    const todayButton=n("button","Today"), historyButton=n("button","All Time");
    todayButton.type=historyButton.type="button";
    todayButton.setAttribute("aria-controls","gr-today");
    historyButton.setAttribute("aria-controls","gr-all-time");
    filters.append(todayButton,historyButton);
    const today=n("section",null,"gr-section");
    today.id="gr-today";
    const dailyTitle=n("h2","Today · "+date);
    today.append(dailyTitle,n("p",current.winners.length?
      "Daily winner"+(current.winners.length>1?"s":"")+": "+current.cards.filter(c=>current.winners.includes(c.id)).map(c=>c.name).join(" & "):
      current.cards.some(c=>c.filed)?current.complete?"No paper plays on this slate.":"In progress · Daily winner appears after all five cards are filed and all plays settle.":"Awaiting today’s paper cards. No results yet.","gr-note"));
    const snapshot=feeds?.[day]?.entrySnapshot;
    if(snapshot&&iso(snapshot.at)&&whole(snapshot.contracts)&&whole(snapshot.games))today.append(n("p","Locked-entry test · "+snapshot.contracts+" verified contracts across "+snapshot.games+" games · prices frozen "+pt(snapshot.at)+" · no live trading","gr-note"));
    const follows=followControls();
    const grid=n("div",null,"gr-grid gr-entrant-grid");
    const detail=n("section",null,"gr-agent-detail");
    detail.id="gr-agent-detail";
    detail.setAttribute("aria-labelledby","gr-agent-title");
    detail.hidden=true;
    const cardButtons=[];
    let detailFollow=null;
    const currentCards=current.complete?current.ranked:current.cards;
    function showAgent(key,focus=false) {
      const c=current.cards.find(x=>x.id===key);
      panel.dataset.selectedParticipant=c?.id??"";
      for(const [player,button] of cardButtons)button.setAttribute("aria-expanded",String(player.id===c?.id));
      detail.hidden=!c;
      detail.replaceChildren();
      detailFollow=null;
      if(!c)return;
      const bar=n("div",null,"gr-agent-detail-bar");
      const heading=agentAccent(n("h3",c.name+" · Paper portfolio","gr-agent-name"),c);
      heading.id="gr-agent-title";
      heading.tabIndex=-1;
      const close=n("button","Close details","gr-follow-button");
      close.type="button";
      close.addEventListener("click",()=>{
        showAgent("");
        cardButtons.find(([p])=>p.id===c.id)?.[1].focus?.();
      });
      bar.append(heading,close);
      const follow=n("button","Follow "+c.name,"gr-follow-button");
      follow.type="button";
      follow.setAttribute("aria-pressed",String(follows.pref.ids.includes(c.id)));
      follow.addEventListener("click",()=>follows.toggle(c.id));
      detailFollow=follow;
      detail.append(bar,follow,n("p","Follows stay on this browser. No email or push alerts.","gr-note"));
      if(c.filed) {
        const metrics=n("dl",null,"gr-metrics");
        const pnl=signedPnl(c);
        for(const [label,value] of [["Cash on hand",money(c.balance-c.pending)],["Settled P&L",pnl.text],["Starting balance",money(START)],["Risked",money(c.risked)],["Pending stake",money(c.pending)],["Returned",money(c.returned)],["Settled ROI",roi(c.profit,c.settledRisked)]]) {
          const valueCell=n("dd",value,label==="Settled P&L"?"gr-pnl gr-pnl-"+pnl.sign:null);
          metrics.append(n("dt",label),valueCell);
        }
        detail.append(metrics);
        const positions=n("h4","Today’s paper positions");
        detail.append(positions);
        if(c.passed)detail.append(n("p","Passed · all cash","gr-note"));
        else {
          const list=n("ul",null,"gr-position-list");
          for(const leg of c.legs)list.append(lineItem(leg,c));
          detail.append(list);
        }
      } else detail.append(n("p","No verified paper card filed today.","gr-note"));
      const past=feedRows(feeds,day,now).filter(row=>row.day<day&&row.card.id===c.id);
      const previous=n("details",null,"gr-plays gr-previous");
      previous.append(n("summary","Earlier paper entries"+(past.length?" ("+past.length+")":"")));
      if(past.length) {
        const list=n("ul",null,"gr-position-list");
        for(const {card,leg} of past)list.append(lineItem(leg,card));
        previous.append(list);
      } else previous.append(n("p","No earlier paper entries published.","gr-note"));
      detail.append(previous);
      if(focus)heading.focus?.();
    }
    follows.onChange(()=>detailFollow?.setAttribute("aria-pressed",String(follows.pref.ids.includes(panel.dataset.selectedParticipant))));
    for(const c of currentCards) {
      const card=n("article",null,"gr-card gr-entrant-card");
      if(current.winners.includes(c.id))card.classList.add("gr-winner");
      const button=n("button",null,"gr-card-trigger");
      button.type="button";
      button.setAttribute("aria-label","View "+c.name+" paper positions");
      button.setAttribute("aria-controls","gr-agent-detail");
      const line=n("span",null,"gr-card-line");
      const title=agentAccent(n("strong",c.name,"gr-agent-name"),c);
      line.append(title,n("span",current.winners.includes(c.id)?"Winner":null,current.winners.includes(c.id)?"gr-card-link":"gr-card-link gr-card-arrow"));
      button.append(line,n("span",c.guest?"Gemini · Analyst":"Desk Anchor","gr-role"));
      if(c.filed) {
        const pnl=signedPnl(c);
        const open=c.legs.filter(leg=>leg.result==="pending").length;
        const positions=c.passed?"No positions":c.legs.length+(c.legs.length===1?" pick":" picks")+" · "+open+" open";
        button.append(n("span","Cash on hand","gr-card-label"),n("strong",money(c.balance-c.pending),"gr-cash"),
          n("span","Settled P&L","gr-card-label"),n("span",pnl.text,"gr-pnl gr-pnl-"+pnl.sign),n("span",positions,open?"gr-card-label gr-state-pending":"gr-card-label"));
      } else button.append(n("span","Cash / settled P&L unavailable","gr-card-label"),n("span","Not filed","gr-pnl gr-pnl-flat"));
      button.addEventListener("click",()=>showAgent(panel.dataset.selectedParticipant===c.id?"":c.id,true));
      cardButtons.push([c,button]);
      card.append(button);grid.append(card);
    }
    today.append(grid,detail);
    showAgent(participant??panel.dataset.selectedParticipant);
    const history=n("section",null,"gr-section");
    history.id="gr-all-time";
    history.append(n("h2","All Time"),n("p",days?days+" fully settled competition day"+(days===1?"":"s")+" · net paper profit, not winner-pick accuracy":"No fully settled competition days yet.","gr-note"));
    if(days) {
      const list=n("ol",null,"gr-history");
      let rank=1;
      totals.forEach((p,i)=>{
        if(i&&p.profit<totals[i-1].profit)rank=i+1;
        const row=n("li");
        row.append(n("span",rank+". "+p.name+(p.guest?" · Gemini":"")),n("strong",net(p.profit)),n("span",p.positions+" prediction"+(p.positions===1?"":"s")+" placed","gr-note"));
        list.append(row);
      });
      history.append(list);
    }
    const rules=n("details",null,"gr-rules");
    rules.append(n("summary","How it’s scored"),n("p","Competitors may pick a winner, spread, or player prop, hold cash, or pass. Lines and prices are locked before the game. Official scores and box scores settle plays; pushes and voids return the stake. Daily winners and all-time standings use settled net profit. All Time counts only completed rounds. ROI divides net profit by settled stakes."));
    function select(view) {
      const isHistory=view==="all-time";
      panel.dataset.scoreboardView=isHistory?"all-time":"today";
      todayButton.setAttribute("aria-pressed",String(!isHistory));
      historyButton.setAttribute("aria-pressed",String(isHistory));
      today.hidden=isHistory;
      history.hidden=!isHistory;
    }
    todayButton.addEventListener("click",()=>select("today"));
    historyButton.addEventListener("click",()=>select("all-time"));
    select(participant?"today":panel.dataset.scoreboardView);
    panel.replaceChildren(header,filters,today,history,rules);
    if(participant)detail.querySelector?.("h3")?.focus?.();
  }
  window.deskGameRoom=Object.freeze({edition,scoreboard,renderFeed,renderPerformance});
})();
