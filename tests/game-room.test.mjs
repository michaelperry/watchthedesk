import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const read=n=>readFileSync(new URL("../public/"+n,import.meta.url),"utf8");
const window={};
runInNewContext(read("desk-game-room.js"),{window,URL});
const {edition,scoreboard}=window.deskGameRoom;
const day="2026-12-02",end=Date.parse("2026-12-03T07:30:00Z");
const common={gameId:"fixture-1",event:"Example away at home",startsAt:"2026-12-03T02:00:00Z",quotedAt:"2026-12-02T20:00:00.000Z",decimalOddsMicros:1910000,source:"https://example.test/verified-quote"};
const spread={...common,id:"market-spread",label:"Away",kind:"spread",side:"away",line:4.5};
const prop={...common,id:"market-prop",label:"Player yards",kind:"prop",side:"over",line:250,playerId:"qb",player:"Quarterback",stat:"pass_yards",statLabel:"passing yards"};
const filedAt="2026-12-02T23:00:00Z";
const play=(quoteId,stakeCents)=>({quoteId,stakeCents,reason:"Original anchor reason."});
const slate={
  quotes:[spread,prop],
  cards:[{player:"dot",filedAt,plays:[play(spread.id,3000),play(prop.id,4000)]},...["grok","muse","claude","neon"].map(player=>({player,filedAt,pass:true,plays:[]}))],
  finals:[{gameId:common.gameId,status:"final",home:27,away:24,officialAt:"2026-12-03T05:00:00Z",source:"https://example.test/official-final",props:[{playerId:"qb",stat:"pass_yards",status:"official",value:250}]}]
};
const card=(raw,now=end)=>edition(raw,day,now).cards[0];

test("spread and prop grade from immutable exact lines; push returns stake; genuine settled net ranks",()=>{
  const d=edition(slate,day,end),c=d.cards[0];
  assert.equal(c.risked,7000);
  assert.equal(c.returned,9730);
  assert.equal(c.profit,2730);
  assert.equal(c.balance,12730);
  assert.equal(c.legs[1].result,"push");
  assert.equal(d.winners.join(","),"dot");
  assert.equal(d.cards[4].guest,true);
});
test("unknown, over-budget, post-start and duplicate markets cannot create paper picks",()=>{
  const cases=[
    [{...slate.cards[0],plays:[play("fake-market",900)]},slate.quotes],
    [{...slate.cards[0],plays:[play(spread.id,10001)]},slate.quotes],
    [{...slate.cards[0],filedAt:common.startsAt},slate.quotes],
    [slate.cards[0],[...slate.quotes,spread]],
    [slate.cards[0],[{...spread,source:"not verified"},prop]],
    [slate.cards[0],[{...spread,quotedAt:"2026-12-03T00:00:00Z"},prop]],
    [{...slate.cards[0],plays:[play(spread.id,3000),play("alternate",1000)]},[spread,{...spread,id:"alternate"}]],
  ];
  for(const [entry,quotes] of cases)assert.equal(card({...slate,cards:[entry],quotes}).filed,false);
});
test("unverified and missing official results stay pending; missing card does not rank",()=>{
  const unknown={...slate,finals:[{...slate.finals[0],props:[]}]};
  const final=edition(unknown,day,end);
  assert.equal(final.cards[0].pending,4000);
  assert.equal(final.cards[0].profit,2730);
  assert.equal(final.winners.length,0);
  assert.equal(card(slate,Date.parse("2026-12-03T04:00:00Z")).pending,7000);
  assert.equal(edition({...slate,cards:slate.cards.slice(0,4)},day,end).winners.length,0);
});
test("all-time includes same fully settled days for all five; losses, voids and stakes are exact",()=>{
  const lost={...slate,finals:[{...slate.finals[0],home:31,props:[{playerId:"qb",stat:"pass_yards",status:"void"}]}]};
  const table=scoreboard({[day]:lost},day,end);
  assert.equal(table.days,1);
  assert.equal(table.totals[4].id,"dot");
  assert.equal(table.totals[4].profit,-3000);
  assert.equal(table.totals[4].returned,4000);
  assert.equal(table.totals[4].positions,2);
  assert.equal(table.totals[0].positions,0);
  assert.equal(table.current.winners.join(","),"grok,muse,claude,neon");
  assert.equal(scoreboard({[day]:{...lost,cards:lost.cards.slice(1)}},day,end).days,0);
  assert.equal(scoreboard({},day,end).days,0);
});
test("actual navigation hook and assets load before Desk routing; editions use date keys",()=>{
  const home=read("index.html");
  assert.match(home,/<a id="tab-game-room" href="#simulator">Simulator<\/a>/);
  assert.match(home,/<section class="gr" id="simulator"[^>]*hidden>/);
  assert.ok(home.indexOf("desk-game-room.js")<home.indexOf("src=\"./desk.js"));
  runInNewContext(read("desk-game-room-editions.js"),{window});
  assert.ok(Object.keys(window.deskGameRoomEditions).every(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)));
});
test("Today and All Time are exclusive and selection survives a refresh",()=>{
  const createElement=()=>({
    dataset:{},attrs:{},children:[],listeners:{},classList:{add(){}},
    setAttribute(k,v){this.attrs[k]=v;},
    addEventListener(k,v){this.listeners[k]=v;},
    append(...c){this.children.push(...c);},
    replaceChildren(...c){this.children=c;},
  });
  const ui={};
  runInNewContext(read("desk-game-room.js"),{window:ui,URL,document:{createElement}});
  const panel=createElement();
  const render=()=>ui.deskGameRoom.renderPerformance(panel,day,{[day]:slate},end);
  render();
  let [today,all]=panel.children[1].children;
  assert.equal(today.textContent,"Today");
  assert.equal(all.textContent,"All Time");
  assert.equal(today.attrs["aria-pressed"],"true");
  assert.equal(panel.children.find(el=>el.id==="gr-today").hidden,false);
  assert.equal(panel.children.find(el=>el.id==="gr-all-time").hidden,true);
  const find=(row,fn)=>fn(row)?row:row.children.map(child=>find(child,fn)).find(Boolean);
  assert.equal(find(panel,el=>el.className==="gr-pnl gr-pnl-gain").textContent,"+$27.30 profit");
  assert.equal(find(panel,el=>el.className==="gr-pnl gr-pnl-flat").textContent,"$0.00 flat");
  assert.ok(find(panel,el=>el.textContent==="2 picks · 0 open"));
  assert.ok(find(panel,el=>el.textContent==="No positions"));
  const negative={...slate,finals:[{...slate.finals[0],home:31}]};
  ui.deskGameRoom.renderPerformance(panel,day,{[day]:negative},end);
  assert.equal(find(panel,el=>el.className==="gr-pnl gr-pnl-loss").textContent,"−$30.00 loss");
  render();
  [today,all]=panel.children[1].children;

  all.listeners.click();
  assert.equal(all.attrs["aria-pressed"],"true");
  assert.equal(panel.children.find(el=>el.id==="gr-today").hidden,true);
  assert.equal(panel.children.find(el=>el.id==="gr-all-time").hidden,false);
  render();
  assert.equal(panel.children.find(el=>el.id==="gr-all-time").hidden,false);
  panel.children[1].children[0].listeners.click();
  assert.equal(panel.children.find(el=>el.id==="gr-today").hidden,false);
  assert.equal(panel.children.find(el=>el.id==="gr-all-time").hidden,true);
});
test("moneyline and spread remain separate calls; a tied winner outcome stays provisional",()=>{
  const ml={...common,id:"winner-away",label:"Away",kind:"moneyline",side:"away",line:0};
  const calls={...slate,quotes:[spread,ml],cards:[{...slate.cards[0],plays:[play(spread.id,3000),play(ml.id,2000)]}]};
  const t=edition({...calls,finals:[{...slate.finals[0],home:24,away:24}]},day,end).cards[0];
  assert.equal(t.legs[0].result,"win");
  assert.equal(t.legs[1].result,"pending");
  const graded=edition({...calls,finals:[{...slate.finals[0],home:20,away:24}]},day,end).cards[0];
  assert.equal(graded.legs[1].result,"win");
});

test("paper P&L strip distinguishes settled, unfiled, stale/unpriced and complete executable marks",()=>{
  const createElement=tag=>({
    tag,dataset:{},attrs:{},children:[],
    setAttribute(k,v){this.attrs[k]=v;},
    addEventListener(){},
    append(...c){this.children.push(...c);},
    replaceChildren(...c){this.children=c;},
  });
  const ui={};
  runInNewContext(read("desk-game-room.js"),{window:ui,URL,document:{createElement}});
  const panel=createElement("section");
  const next=Date.parse("2026-12-02T23:01:00Z");
  const checkedAt="2026-12-02T23:00:30Z";
  const payload={date:day,state:"ok",asOf:checkedAt,marks:{dot:{
    [spread.id]:{valueCents:3200,netCents:200,checkedAt},
    [prop.id]:{valueCents:3500,netCents:-500,checkedAt}
  }}};
  const readStrip=(raw,now,data)=>{
    ui.deskGameRoom.renderFeed(panel,day,{[day]:raw},now,data);
    return panel.children.find(el=>el.className==="gr-movement").children[1].children.map(li=>li.children[0]);
  };
  let links=readStrip(slate,next,payload);
  assert.match(links[0].attrs["aria-label"],/−\$3\.00.*Estimated paper P&L.*as of/);
  assert.equal(links[0].children[1].className,"gr-pnl gr-pnl-loss");
  assert.match(links[0].children[2].children[1].dateTime,/2026-12-02T23:00:30/);
  assert.match(readStrip(slate,next,{...payload,marks:{}})[0].attrs["aria-label"],/Quote unavailable/);
  assert.match(readStrip(slate,next+180000,payload)[0].attrs["aria-label"],/Quote unavailable/);
  assert.match(readStrip(slate,next,{...payload,date:"2026-12-03"})[0].attrs["aria-label"],/Quote unavailable/);
  links=readStrip(slate,end,null);
  assert.match(links[0].attrs["aria-label"],/\+\$27\.30.*Settled P&L/);
  assert.equal(links[0].children[1].className,"gr-pnl gr-pnl-gain");
  assert.match(links[1].attrs["aria-label"],/\$0\.00 flat.*Passed/);
  assert.match(readStrip({},end,null)[0].attrs["aria-label"],/Not filed/);
});
