import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const local=new URL('./desk-trades.js',import.meta.url);
const script=readFileSync(existsSync(local)?local:new URL('../public/desk-trades.js',import.meta.url),'utf8');
const day='2026-12-16', date='2026-12-16T20:00:00Z', now=Date.parse(date);
const position={index:0,selection:'Otters to win',status:'open',startsAt:'2026-12-16T23:00:00Z',
  probability:.57,shares:100,costBasis:45,entryPrice:.45,marketValue:49,markPrice:.49,quoteStatus:'fresh',quoteAt:date,
  sourceUrl:'https://www.espn.com/game?gameId=1256&private=secret#token'};
const first={id:'1',index:0,selection:position.selection,type:'OPEN',at:date,reason:'Published allocation.',price:.45,amount:45,shares:100};
const report=()=>({day,state:'published',snapshot:{version:1,day,bankroll:100,asOf:date,cash:55,realizedPnl:0,
  equity:104,unrealizedPnl:4,positions:[{...position}],events:[{...first}]}});
const walk=node=>node.children.flatMap(n=>[n,...walk(n)]);
class Element {
  constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.className='';this.text='';}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;this.text='';}
  set textContent(v){this.text=String(v);this.children=[];}
  get textContent(){return [this.text,...this.children.map(x=>x.textContent)].filter(Boolean).join(' ');}
  set innerHTML(v){assert.fail('unsafe HTML');}
  setAttribute(k,v){this[k]=v;}
  addEventListener(k,fn){this['on'+k]=fn;}
  contains(el){return !!el&&walk(this).includes(el);}
  querySelectorAll(q){return walk(this).filter(n=>q==='details[open]'?n.tag==='details'&&n.open:n.dataset.dtKey);}
}
const find=(r,c)=>walk(r).filter(n=>n.className.split(' ').includes('dt-'+c));
const choose=(v,key)=>walk(v.root).find(n=>n.dataset.dtKey===key).onclick();
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function view(data=report(),route){
  let t=now,tick,visible,stopped=false;
  const root=new Element('section'),window={},calls=[],timers=new Map();
  if(route){window.location=route.startsWith('/')?new URL(route,'https://desk.test'):{hash:route};root.closest=()=>({hidden:true});}
  const document={createElement:tag=>new Element(tag),hidden:false,
    addEventListener:(k,h)=>{visible=h;},removeEventListener:(k,h)=>{if(h===visible)visible=null;}};
  class Clock extends Date{static now(){return t;}}
  runInNewContext(script,{window,document,URL,Date:Clock,AbortController,
    setInterval(fn,ms){assert.ok([10000,30000].includes(ms));calls.interval=ms;tick=fn;return fn;},clearInterval(){stopped=true;},
    setTimeout(fn,ms){timers.set(fn,ms);return fn;},clearTimeout(fn){timers.delete(fn);},
    fetch:async(url,opts)=>{calls.push({url,opts});return {ok:data!==null,json:async()=>structuredClone(data)};}});
  const stop=window.deskTrades.mount(root,day);
  return {root,calls,document,stop,timers,tick:()=>tick(),visible:()=>visible?.(),set:v=>{data=v;},
    move:ms=>{t+=ms;},clean:()=>stopped&&!visible&&!timers.size};
}
test('direct trade links populate before the router reveals the journal without background polling',async()=>{
 for(const route of ['/trades','/trades?astra='+day,'#simulator','#game-room','#bets','#games','#track-record']){
  const v=view(report(),route);await flush();
  const expected=route.startsWith('/trades')||['#simulator','#game-room','#bets'].includes(route)?1:0;
  assert.equal(v.calls.length,expected);
  if(expected)assert.match(v.root.textContent,/Cash \$55.00/);
  await v.tick();assert.equal(v.calls.length,expected);
  v.root.closest=()=>null;await v.tick();assert.equal(v.calls.length,expected+1);v.stop();
 }
});
test('reads the selected daily snapshot, separates cash, realized, unrealized and equity, and keeps original picks in reach',async()=>{
 const v=view();await flush();const {root,calls}=v;
 assert.equal(calls[0].url,'/api/desk-autopilot/trades?day='+day);
 assert.equal(calls[0].opts.method,'GET');assert.equal(calls[0].opts.credentials,'omit');assert.equal(calls[0].opts.cache,'no-store');
 assert.match(find(root,'summary')[0].textContent,/Paper balance \$104.00 Marked equity Day P&L \+\$4.00.*Cash \$55.00.*Open cost \$45.00.*Realized P&L \$0.00.*Open P&L \+\$4.00/);
 assert.equal(find(root,'body')[0].children[0],find(root,'summary')[0]);
 assert.match(root.textContent,/100 shares · \$45.00 cost · 45¢ entry Mark 49¢ · \$49.00 value Astra estimate 57%/);
 const localClock=new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
 assert.ok(root.textContent.includes('Quoted · '+localClock.format(new Date(date))));
 assert.ok(root.textContent.includes('Newest first · '+localClock.resolvedOptions().timeZone));
 const links=walk(root).filter(n=>n.tag==='a');
 assert.equal(links[0].href,'#desk-combo-root');assert.equal(links[1].href,'/desk?trades=1');assert.equal(links[2].href,'https://www.espn.com/game?gameId=1256');
 assert.equal(links[2].rel,'noopener noreferrer');v.stop();
});
test('each quote expires at 90 seconds or at game start without waiting for another network read',async()=>{
 for(const boundary of [90001,12001]){
  const r=report();if(boundary<90001)r.snapshot.positions[0].startsAt=new Date(now+boundary).toISOString();
  const v=view(r);await flush();
  const [fn,ms]=[...v.timers][0];assert.equal(ms,boundary);v.move(ms);fn();
  assert.match(v.root.textContent,/Paper balance \$100.00 At cost Day P&L Pending.*Open P&L —/);assert.doesNotMatch(v.root.textContent,/\$104.00|\$49.00 value|Marked equity/);
  assert.equal(v.calls.length,1);v.stop();
 }
});
test('unpriced, started and illiquid positions never produce a false mark',async()=>{
 const v=view();await flush();
 for(const quoteStatus of ['hold_to_final','started','thin','missing','invalid','stale']){
  const r=report();Object.assign(r.snapshot.positions[0],{quoteStatus,marketValue:null,markPrice:null});
  r.snapshot.unrealizedPnl=null;r.snapshot.equity=null;v.set(r);await v.tick();
  assert.match(v.root.textContent,/Day P&L Pending.*Open P&L —/);assert.match(v.root.textContent,/Mark unavailable/);
  assert.doesNotMatch(v.root.textContent,/Marked equity|Exit at /);
 }
 v.stop();
});
test('newest trade leads, history stays open on refresh, and a cash return is distinct from profit',async()=>{
 const r=report();const x=r.snapshot;
 x.events.push({...first,id:'2',type:'SELL',price:.6,amount:60,pnl:15,reason:'Net bid exceeds the daily estimate.',bookAt:date});
 Object.assign(x.positions[0],{status:'sold',realizedPnl:15,sourceUrl:'https://espn.com.attacker.example/x'});
 Object.assign(x,{cash:115,realizedPnl:15,equity:115,unrealizedPnl:0});
 const v=view(r);await flush();
 assert.match(find(v.root,'event')[0].textContent,/Sold Otters to win \+\$60.00 cash.*Realized \+\$15.00.*Net bid/);
 assert.equal(walk(v.root).filter(n=>n.tag==='a'&&n.href!=='/desk?trades=1').length,1);
 find(v.root,'fill-button')[0].onclick();x.asOf=new Date(now+1).toISOString();v.set(r);await v.tick();
 assert.equal(find(v.root,'fill-button')[0]['aria-expanded'],'true');
 v.set(null);await v.tick();
 assert.match(v.root.textContent,/Paper balance \$115.00 All cash Day P&L \+\$15.00.*Last saved/);
 assert.doesNotMatch(v.root.textContent,/0 of 0 priced/);v.stop();
});
test('a failed or wrong-day refresh preserves balances, hides marks and recovers without duplicate polling',async()=>{
 const v=view();await flush();v.document.hidden=true;await v.tick();assert.equal(v.calls.length,1);
 v.document.hidden=false;v.set(null);await v.visible();assert.match(v.root.textContent,/Retrying.*Day P&L Pending.*Cash \$55.00.*Open P&L —/);
 v.set({...report(),day:'2026-12-17'});await v.tick();assert.match(v.root.textContent,/last saved balances/);
 v.set(report());await v.tick();assert.match(v.root.textContent,/\$104.00 Marked equity/);
 v.stop();assert.equal(v.clean(),true);await v.tick();assert.equal(v.calls.length,4);
});
test('pending, held and a genuine all-cash slate remain distinct from a publication error',async()=>{
 const v=view({day,state:'pending'});await flush();assert.match(v.root.textContent,/Waiting for/);
 v.set({day,state:'held'});await v.tick();assert.match(v.root.textContent,/on hold/);
 const p=report();Object.assign(p.snapshot,{positions:[],events:[],cash:100,equity:100,unrealizedPnl:0});
 v.set(p);await v.tick();assert.match(v.root.textContent,/Cash \$100.00.*No open positions.*No paper trades recorded/);v.stop();
});

function review(id,at,action='hold'){
 return {id,at,summary:'Review '+id,model:'gpt-6.3-astra',actions:[{index:0,action,reason:'Evidence for '+id,probability:.61}]};
}
const iso=ms=>new Date(now+ms).toISOString();
test('ambiguous home records get a visible explanation without changing the saved decision',async()=>{
 const r=report(),entry=review('test',iso(-10000));
 entry.actions[0].reason='The Otters are 21-9-0 at home against a strong opponent.';
 r.live={enabled:true,state:'active',reviews:[entry]};
 const v=view(r);await flush();choose(v,'feed-reviews');
 assert.match(v.root.textContent,/21-9-0 at home.*Team records include all home and away games this season/);
 entry.actions[0].reason='The Otters are 21-9-0 overall.';
 v.set(r);await v.tick();assert.doesNotMatch(v.root.textContent,/Record clarification/);v.stop();
});
test('the journal interleaves executions and verified reviews by time and preserves collapsed reasoning',async()=>{
 const r=report(),x=r.snapshot;
 x.positions[0].latestProbability=.61;
 x.events[0].at=iso(-600000);
 x.events.push({...first,id:'2',at:iso(-120000),type:'BUY'}, {...first,id:'3',type:'SETTLE',shares:200,price:0,amount:0,pnl:-90,at:iso(-30000)});
 Object.assign(x.positions[0],{status:'settled',shares:0,costBasis:90,result:'loss',realizedPnl:-90});
 Object.assign(x,{cash:10,realizedPnl:-90,equity:10,unrealizedPnl:0});
 r.live={enabled:true,state:'active',intervalMinutes:15,nextReviewAt:iso(600000),
   reviews:[review('new',iso(-60000)),review('old',iso(-300000),'buy')]};
 const v=view(r);await flush();
 choose(v,'feed-all');const rows=find(v.root,'event');
 assert.equal(rows.length,5);
 assert.match(rows[0].textContent,/Settled/);assert.match(rows[1].textContent,/Review new/);
 assert.match(rows[2].textContent,/Added to/);assert.match(rows[3].textContent,/Review old/);
 assert.match(rows[4].textContent,/Opened/);
 assert.match(find(v.root,'decisions')[0].textContent,/Model review Hold 1.*Next review.*Scheduled every 15 minutes/);
 assert.match(v.root.textContent,/Astra estimate 61%.*Opened at 57%/);
 const details=find(v.root,'details').find(d=>d.dataset.dtSection==='review-new');
 assert.equal(details.open,false);assert.match(details.textContent,/Hold · Otters to win · 61%.*Evidence for new/);
 details.open=true;r.live.nextReviewAt=iso(500000);v.set(r);await v.tick();
 assert.equal(find(v.root,'details').find(d=>d.dataset.dtSection==='review-new').open,true);
 v.stop();
});
test('absent, paused, closed and overdue reviews never advertise a running review cadence',async()=>{
 const v=view();await flush();assert.doesNotMatch(v.root.textContent,/15 minutes/);
 for(const [state,text,delay] of [['paused','Last review unavailable',10000],['closed','Session closed',10000],['active','Awaiting review',-10000]]){
  const r=report();r.live={enabled:true,intervalMinutes:15,state,nextReviewAt:iso(delay),
     reviews:[review('future',iso(60000)),{...review('invalid',iso(-20000)),model:'other'}]};
  v.set(r);await v.tick();assert.ok(v.root.textContent.includes(text));
  assert.doesNotMatch(v.root.textContent,/15 minutes|Review future|Review invalid/);
 }
 v.stop();
});
test('every open position is visible while the daily recap remains distinct from marked equity',async()=>{
 const r=report();r.snapshot.positions=Array.from({length:4},(_,i)=>({...position,index:i,selection:'Selection '+i,shares:50,costBasis:22.5,marketValue:24.5}));
 r.snapshot.events=r.snapshot.positions.map(p=>({...first,index:p.index,id:String(p.index+1),selection:p.selection,amount:p.costBasis,shares:p.shares}));
 Object.assign(r.snapshot,{cash:10,equity:108,unrealizedPnl:8});
 r.live={state:'closed',enabled:true,reviews:[],recap:{at:date,summary:'The afternoon session closed.',
   equity:null,realizedPnl:-3,tradeCount:7,openCount:4}};
 const v=view(r);await flush();
 assert.equal(find(v.root,'position').length,4);assert.equal(find(v.root,'details').length,0);
 assert.match(find(v.root,'recap')[0].textContent,/Daily recap.*afternoon session closed.*7 trades · 4 open · Realized -\$3.00/);
 assert.doesNotMatch(find(v.root,'recap')[0].textContent,/Equity at recap/);
 v.stop();
});

test('activity separates repeat reviews from markets and explains a missed entry without claiming a fill',async()=>{
 const r=report(),entry=review('repriced',iso(-2000),'skip'),old=review('earlier',iso(-120000),'skip');
 entry.trigger='price_move';
 for(const x of [entry,old])Object.assign(x.actions[0],{selection:'Otters',marketId:'pm:123',
   forecasts:{forecasts:5,favor:4,medianProbability:.58,estimates:5},requiredProbability:.65});
 r.live={reviews:[entry,old]};
 const v=view(r);await flush();
 assert.match(v.root.textContent,/2 reviews across 1 contract\. Closest pass was Otters.*61%.*65%/);
 choose(v,'feed-reviews');
 assert.match(v.root.textContent,/Price move review/);
 assert.match(v.root.textContent,/4 of 5 Desk score forecasts.*Median estimate from 5 agents · 58%.*Minimum win probability for entry · 65%/);
 v.stop();
});
test('a positive return with too little buying capacity explains the market minimum in dollars',async()=>{
 const r=report(),entry=review('size',iso(-2000),'skip');
 Object.assign(entry.actions[0],{marketId:'pm:42',selection:'St. Louis Blues',estimatedNetRoi:.05647,
   askCost:.320695,priceAt:iso(-4000),minimumCost:1.61,minimumShares:5,riskLimit:.66,
   probability:.39,requiredProbability:.415638});
 r.live={reviews:[entry]};
 const v=view(r);await flush();
 assert.match(v.root.textContent,/smallest order cost \$1.61 and Astra’s risk limit was \$0.66/);
 choose(v,'feed-reviews');
 assert.match(v.root.textContent,/Minimum order · 5 shares for \$1.61 including fees/);
 v.stop();
});
test('new entry estimates are attached to the original price and a missed scan is labeled',async()=>{
 const r=report(),entry=review('prop',iso(-2000),'skip');
 Object.assign(entry.actions[0],{selection:'Player over 10.5',estimatedNetRoi:.035,askCost:.50,priceAt:iso(-4000)});
 r.live={reviews:[entry],scan:{...scanData(),delayed:true}};
 const v=view(r);await flush();
 choose(v,'feed-reviews');assert.match(v.root.textContent,/Player over 10.5.*Estimated net ROI 3.5% at 50¢ per share/);
 assert.match(find(v.root,'scan')[0].textContent,/Next scan delayed/);
 v.stop();
});
const scanData=()=>({at:iso(-72000),state:'reviewed',eligible:{h2h:14,spreads:8,player_prop:126},
 reviewed:{h2h:6,spreads:0,player_prop:7}});
test('scan coverage shows its own exact local timestamp, all market categories and actual review scope',async()=>{
 const data=report();data.live={scan:scanData(),reviews:[review('scan',iso(-30000))]};
 const v=view(data);await flush();
 const panel=find(v.root,'scan')[0];
 assert.equal(panel['aria-label'],'Market scan coverage');
 const t=walk(panel).find(n=>n.tag==='time');
 assert.equal(t.dateTime,data.live.scan.at);
 const display=new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
 assert.equal(t.textContent,display.format(new Date(data.live.scan.at)));
 assert.match(panel.textContent,/Last market scan.*Reviewed.*Sent to Astra out of eligible markets/);
 const rows=find(panel,'scan-kind').map(n=>n.textContent.replace(/\s+/g,' '));
 assert.deepEqual(rows,['Game winners 6 of 14','Spreads 0 of 8','Player props 7 of 126']);
 assert.match(panel.textContent,/only the reviewed markets.*trading costs/);
 assert.equal(find(v.root,'ledger').length,1);assert.equal(find(v.root,'event').length,1);choose(v,'feed-all');assert.equal(find(v.root,'event').length,2);
 assert.equal(v.calls.length,1);v.stop();
});
test('scan-only and held states display reported zeros without claiming a completed model review or a return',async()=>{
 const data={day,state:'pending',live:{scan:{...scanData(),state:'scanned',reviewed:{h2h:0,spreads:0,player_prop:0}}}};
 const v=view(data);await flush();
 assert.match(find(v.root,'scan')[0].textContent,/Scan only.*Game winners 0\s+of 14/);
 assert.doesNotMatch(v.root.textContent,/Estimated net returns|Reviewed|Marked equity/);
 data.state='held';data.live.scan.state='held';data.live.scan.eligible.player_prop=0;
 v.set(data);await v.tick();assert.match(find(v.root,'scan')[0].textContent,/Review held.*Player props 0\s+of 0/);
 assert.doesNotMatch(v.root.textContent,/Estimated net returns|Reviewed|Marked equity/);
 v.stop();
});
test('missing, future or impossible scan receipts leave the journal intact without fabricated counts',async()=>{
 const v=view();await flush();
 assert.match(v.root.textContent,/Market scan coverage unavailable/);
 for(const patch of [{at:iso(1000)},{at:'2026-02-31T20:00:00Z'},{state:'invalid'},
    {reviewed:{h2h:4,spreads:1,player_prop:127}},{reviewed:{h2h:-1,spreads:2,player_prop:1}},
    {eligible:{h2h:1,spreads:0}},{reviewed:{h2h:.5,spreads:2,player_prop:7}}]){
   const data=report();data.live={scan:{...scanData(),...patch}};
   v.set(data);await v.tick();
   assert.equal(find(v.root,'scan').length,0);assert.equal(find(v.root,'scan-empty').length,1);
   assert.equal(find(v.root,'scan-kind').length,0);assert.match(v.root.textContent,/\$104.00 Marked equity.*Cash \$55.00/);
 }
 v.stop();
});
test('an offline refresh labels saved scan data and a later response updates coverage independently of the ledger',async()=>{
 const data=report();data.live={scan:scanData()};const v=view(data);await flush();
 v.set(null);await v.tick();assert.match(find(v.root,'scan')[0].textContent,/Last saved scan/);
 data.live.scan.at=iso(-1000);data.live.scan.reviewed.spreads=3;
 v.set(data);await v.tick();const panel=find(v.root,'scan')[0];
 assert.match(panel.textContent,/Last market scan.*Spreads 3\s+of 8/);
 assert.equal(walk(panel).find(n=>n.tag==='time').dateTime,iso(-1000));v.stop();
});

test('return is realized profit over starting cash and excludes held risk, with distinct state filters',async()=>{
 const data=report(),s=data.snapshot;
 s.positions.push({...position,index:1,selection:'Sold position',status:'sold',costBasis:22,realizedPnl:-10,shares:0},
   {...position,index:2,selection:'Zero stake',status:'watching',costBasis:0,shares:0});
 Object.assign(s,{cash:45,realizedPnl:-10,equity:94,unrealizedPnl:4});
 s.events.push({...first,id:day+'-1',index:1,amount:22,price:.22,selection:'Sold position'},
   {...first,id:day+'-2',type:'SELL',index:1,pnl:-10,amount:12,price:.12,selection:'Sold position'});
 const v=view(data);await flush();
 assert.match(v.root.textContent,/\$94.00 Marked equity Day P&L -\$6.00 -6.00% return.*Open cost \$45.00.*-10.00% realized ROI/);
 assert.match(find(v.root,'position')[0].textContent,/Otters/);
 choose(v,'section-closed');assert.match(find(v.root,'position')[0].textContent,/Sold position.*-\$10.00/);
 choose(v,'section-watch');assert.match(find(v.root,'position')[0].textContent,/Zero stake.*No stake/);
 choose(v,'section-open');choose(v,'position-0');
 assert.equal(find(v.root,'drill')[0].hidden,false);
 s.asOf=iso(1);v.set(data);await v.tick();
 assert.equal(find(v.root,'drill')[0].hidden,false);
 const a=find(v.root,'share')[0],intent=new URL(a.href);
 assert.equal(intent.searchParams.get('url'),'https://watchthedesk.com/trades?astra='+day+'&fill='+day+'-2');
 assert.match(intent.searchParams.get('text'),/Paper trading.*\nSold Sold position.*\$12.00 returned.*-\$10.00/);
 assert.equal(a.rel,'noopener noreferrer');v.stop();
});
test('new events are flagged on refresh and stale prices never get a total ROI',async()=>{
 const data=report(),v=view(data);await flush();
 assert.equal(find(v.root,'catchup').length,0);
 data.snapshot.events.push({...first,id:day+'-2',type:'BUY',amount:3,shares:6,price:.5});
 Object.assign(data.snapshot.positions[0],{costBasis:48,shares:106,entryPrice:48/106,marketValue:51.94});
 Object.assign(data.snapshot,{cash:52,equity:103.94,unrealizedPnl:3.94});
 v.set(data);await v.tick();
 assert.match(find(v.root,'catchup')[0].textContent,/1 new trade update/);
 assert.match(find(v.root,'event')[0].textContent,/Added to/);
 v.move(90001);await v.tick();
 assert.doesNotMatch(v.root.textContent,/Marked equity/);
 assert.match(v.root.textContent,/0 of 1 priced/);v.stop();
});

test('the current paper risk policy explains unused cash and older holdings, with the original review limit',async()=>{
 const r=report(),entry=review('limit',iso(-2000),'skip');
 Object.assign(entry.actions[0],{estimatedNetRoi:.064,askCost:.51,riskLimit:3.06,priceAt:iso(-4000)});
 r.live={reviews:[entry]};
 const v=view(r);await flush();choose(v,'feed-reviews');
 assert.match(v.root.textContent,/5% estimated net ROI after fees.*quarter of the Kelly estimate.*\$10 per game including additions/);
 assert.match(v.root.textContent,/Unused funds stay in cash.*Older positions may exceed the cap/);
 assert.match(v.root.textContent,/Game exposure limit at review · \$3.06/);
 assert.match(v.root.textContent,/\$45.00 cost/);v.stop();
});

test('the page distinguishes a new trade from a later review and separates holdings from history',async()=>{
 const data=report(),v=view(data);await flush();
 assert.match(find(v.root,'update')[0].textContent,/New paper trade.*Astra opened Otters to win.*45¢/);
 assert.equal(find(v.root,'recent')[0].hidden,true);
 assert.equal(find(v.root,'position-body')[0].hidden,false);
 choose(v,'feed-fills');
 assert.equal(find(v.root,'recent')[0].hidden,false);
 assert.equal(find(v.root,'position-body')[0].hidden,true);
 assert.match(find(v.root,'recent')[0].textContent,/Still open.*View position/);
 v.move(150000);data.live={state:'active',reviews:[review('latest',iso(100000),'buy')]};
 v.set(data);await v.tick();
 assert.match(find(v.root,'update')[0].textContent,/Buy 1 · No fill.*Review latest/);
 assert.equal(find(v.root,'recent')[0].hidden,false);
 choose(v,'feed-reviews');assert.equal(find(v.root,'review-card')[0].hidden,false);
 assert.match(find(v.root,'recent')[0].textContent,/A proposal only becomes a trade/);
 v.stop();
});
test('the buy comparison uses fresh asks only, hides expired prices, and never substitutes the exit bid',async()=>{
 const data=report();
 Object.assign(data.snapshot.positions[0],{askCost:.53125,askSize:23.5});
 const v=view(data);await flush();
 assert.match(find(v.root,'ask')[0].textContent,/53.13¢.*8.13¢ above entry/);
 assert.match(find(v.root,'drill')[0].textContent,/23.5 shares offered/);
 assert.match(find(v.root,'receipt-note')[0].textContent,/Latest ask 53.13¢/);
 v.move(90001);await v.tick();
 assert.match(find(v.root,'ask')[0].textContent,/No fresh ask/);
 assert.doesNotMatch(v.root.textContent,/53.13¢|23.5 shares offered/);v.stop();
});

function intraday(){
 const r=report(),s=r.snapshot;
 const exit={...position,index:1,selection:'Hawks',status:'sold',shares:0,costBasis:10,realizedPnl:2};
 const pick={...position,index:2,selection:'Visitors +3',shares:8,costBasis:4,entryPrice:.5,
   holdToFinal:true,quoteStatus:'hold_to_final',marketValue:null,markPrice:null,quoteAt:null};
 const watch={...position,index:3,selection:'Never funded',status:'watching',shares:0,costBasis:0};
 Object.assign(s.positions[0],{costBasis:48,shares:106,entryPrice:48/106,marketValue:51.94});
 s.positions.push(exit,pick,watch);
 Object.assign(s,{cash:50,realizedPnl:2,equity:null,unrealizedPnl:null});
 s.events.push({...first,id:'2',index:1,selection:exit.selection,amount:10,price:.1},
   {...first,id:'3',index:1,selection:exit.selection,type:'SELL',amount:12,price:.12,pnl:2},
   {...first,id:'4',type:'BUY',amount:3,price:.5,shares:6,reviewId:'add'},
   {...first,id:'5',index:2,type:'BUY',selection:pick.selection,amount:4,price:.5,shares:8});
 return r;
}
test('mixed outcomes use current shares, preserve exits and cash, and clear only a stale bid',async()=>{
 const r=intraday(),v=view(r);await flush();
 const summary=()=>find(v.root,'summary')[0].textContent,projected=()=>find(v.root,'projection')[0].textContent;
 assert.match(summary(),/Paper balance \$102.00 At cost Day P&L Pending 1 of 2 priced.*Cash \$50.00.*Open cost \$52.00.*Realized P&L \+\$2.00.*Priced positions only · \+\$3.94/);
 assert.match(summary(),/All lose \$50.00 \(-\$50.00\).*All win \$164.00 \(\+\$64.00\)/);
 choose(v,'try-outcomes');
 const choices=find(v.root,'scenarios')[0];
 assert.equal(choices.hidden,false);assert.doesNotMatch(choices.textContent,/Hawks|Never funded/);
 assert.equal(find(v.root,'scenario-row').length,2);
 assert.match(projected(),/\$50.00 to \$164.00/);
 choose(v,'all-win');assert.match(projected(),/Ending cash \$164.00 Day P&L \+\$64.00 Day return \+64.00%/);
 choose(v,'all-lose');assert.match(projected(),/Ending cash \$50.00 Day P&L -\$50.00/);
 choose(v,'outcome-2-refund');choose(v,'outcome-0-bid');
 assert.match(projected(),/Ending cash \$105.94 Day P&L \+\$5.94/);
 assert.equal(v.calls.length,1);
 assert.equal(r.snapshot.cash,50);
 r.snapshot.asOf=iso(50000);v.move(50000);v.set(r);await v.tick();
 assert.match(projected(),/Ending cash \$105.94/);
 assert.equal(find(v.root,'scenarios')[0].hidden,false);
 const [expire,ms]=[...v.timers][0];v.move(ms);expire();
 assert.doesNotMatch(find(v.root,'scenarios')[0].textContent,/Exit at/);
 assert.match(projected(),/\$54.00 to \$160.00/);
 choose(v,'clear-outcomes');assert.match(projected(),/\$50.00 to \$164.00/);
 assert.ok(v.calls.every(x=>x.opts.method==='GET'));v.stop();
});
test('the replay follows receipt order through simultaneous fills, additions, and a zero-return loss',async()=>{
 const r=intraday(),s=r.snapshot,v=view(r);await flush();choose(v,'feed-fills');
 const readout=()=>find(v.root,'readout')[0].textContent;
 assert.match(readout(),/Cash \$50.00 Open cost \$52.00 Realized P&L \+\$2.00/);
 choose(v,'step-0');assert.match(readout(),/Starting balance.*Cash \$100.00 Open cost \$0.00/);
 choose(v,'replay-next');assert.match(readout(),/Opened Otters.*Cash \$55.00 Open cost \$45.00/);
 choose(v,'step-3');assert.match(readout(),/Sold Hawks.*Cash \$57.00.*Realized P&L \+\$2.00/);
 assert.match(find(v.root,'event')[1].textContent,/Added to.*Cash \$57.00 → \$54.00/);
 Object.assign(s.positions[2],{status:'settled',shares:0,result:'loss',realizedPnl:-4});
 Object.assign(s,{realizedPnl:-2,equity:101.94,unrealizedPnl:3.94});
 s.events.push({...s.events.at(-1),id:'6',type:'SETTLE',amount:0,pnl:-4,price:0});
 v.set(r);await v.tick();assert.match(readout(),/Sold Hawks/);
 choose(v,'replay-latest');assert.match(readout(),/Settled Visitors.*Cash \$50.00 Open cost \$48.00 Realized P&L -\$2.00/);
 assert.match(find(v.root,'event')[0].textContent,/Cash \$50.00 → \$50.00/);
 assert.match(find(v.root,'summary')[0].textContent,/Paper balance \$101.94 Marked equity Day P&L \+\$1.94/);
 assert.equal(find(v.root,'scenario-row').length,1);v.stop();
});
test('an applied proposal links only to the corresponding fill and preserves its actual amount',async()=>{
 const r=intraday(),a=review('add',iso(-1000),'buy'),b=review('miss',date,'buy');
 Object.assign(a.actions[0],{amount:8,limit:.52,selection:position.selection});
 r.live={reviews:[b,a]};
 const v=view(r);await flush();choose(v,'feed-reviews');
 const rows=find(v.root,'action');assert.match(rows[0].textContent,/No fill recorded/);
 assert.match(rows[1].textContent,/\$8.00 proposed.*Filled \$3.00 at 50¢ · Cash \$54.00/);
 assert.equal(find(v.root,'step').length,6);
 choose(v,'decision-4');assert.equal(find(v.root,'replay')[0].hidden,false);v.stop();
});
test('a published ledger survives a transient pending response and rejects rewritten or unbalanced receipts',async()=>{
 const v=view();await flush();
 for(const edit of [r=>r.state='pending',r=>r.snapshot.cash=5,r=>r.snapshot.positions[0].shares=101,
   r=>r.snapshot.events[0].selection='Wrong pick',
   r=>r.snapshot.events[0].amount=43,r=>r.snapshot.events[0].reason='Edited in place']){
   const r=report();edit(r);v.set(r);await v.tick();
   assert.match(v.root.textContent,/Retrying automatically.*Cash \$55.00.*Showing the last saved balances/);
   assert.doesNotMatch(v.root.textContent,/Marked equity|Wrong pick|Edited in place/);
 }
 v.set(report());await v.tick();assert.match(v.root.textContent,/\$104.00 Marked equity/);v.stop();
});
test('watchlist counts expire at kickoff and settled positions retain exact resolution links',async()=>{
 const r=intraday(),rows=r.snapshot.positions;
 rows[3].startsAt=iso(1000);
 const source='https://data-api.polymarket.com/v2/resolutions?condition=0x'+'9'.repeat(64);
 Object.assign(rows[1],{status:'settled',result:'win',resultSource:source+'&private=secret'});
 Object.assign(r.snapshot.events[1],{price:10/12,shares:12});
 Object.assign(r.snapshot.events[2],{type:'SETTLE',price:1,shares:12});
 const v=view(r);await flush();assert.match(v.root.textContent,/Watching 1/);
 const [fn,ms]=[...v.timers][0];assert.equal(ms,1000);v.move(ms);fn();
 assert.match(v.root.textContent,/Watching 0/);choose(v,'section-closed');
 assert.equal(find(v.root,'link').find(n=>n.textContent==='Verify result').href,source);
 v.stop();
});

test('active book shows turnover, closed ROI and market breakdown even with more than four open contracts',async()=>{
 const data=report(),s=data.snapshot;
 Object.assign(s,{strategy:'active-v2',cash:52,equity:101,unrealizedPnl:-1,realizedPnl:2,positions:[],events:[]});
 for(let i=0;i<6;i++){
   const p={...position,index:i,kind:i?'totals':'player_prop',marketId:'pm:'+i,fixtureId:'game'+i,
     selection:'Selection '+i,costBasis:10,shares:20,entryPrice:.50,marketValue:9.8,markPrice:.49};
   s.positions.push(p);
   s.events.push({...first,type:'BUY',index:i,id:day+'-'+(i+1),marketId:p.marketId,fixtureId:p.fixtureId,selection:p.selection,price:.5,amount:10,shares:20});
 }
 Object.assign(s.positions[0],{status:'sold',shares:0,marketValue:0,realizedPnl:2});
 s.events.push({...s.events[0],id:day+'-7',type:'SELL',amount:12,price:.6,pnl:2});
 const v=view(data);await flush();
 const [summary]=find(v.root,'summary');
 assert.match(summary.textContent,/Day P&L \+\$1.00 \+1.00% return/);
 assert.match(summary.textContent,/49% deployed \$60.00 in buys \$12.00 returned \+20.00% closed ROI/);
 assert.ok(summary.textContent.includes('Game totals $50.00 $0.00 $50.00 -$1.00 -2.00% $0.00 — —'));
 assert.ok(summary.textContent.includes('Player props $10.00 $12.00 $0.00 — — $10.00 +$2.00 +20.00%'));
 assert.match(v.root.textContent,/Up to 20 open positions/);
 assert.equal(find(v.root,'performance-detail')[0].hidden,true);
 choose(v,'returns');assert.equal(find(v.root,'performance-detail')[0].hidden,false);
 await v.tick();assert.equal(find(v.root,'performance-detail')[0].hidden,false);
 v.stop();
});

test('the current quote gap explains the mark without a second charge and disappears with shallow or expired quotes',async()=>{
 const data=report(),s=data.snapshot;
 Object.assign(s.positions[0],{kind:'player_prop',askCost:.52,askSize:100});
 const v=view(data);await flush();
 const summary=()=>find(v.root,'summary')[0].textContent;
 assert.ok(summary().includes('Buying the same shares now would cost $52.00. Selling would return $49.00. The $3.00 gap includes spreads and fees.'));
 assert.ok(summary().includes('Paper balance $104.00 Marked equity Day P&L +$4.00'));
 assert.ok(summary().includes('Player props $45.00 $0.00 $45.00 +$4.00 +8.89% $0.00 — —'));
 s.positions[0].askSize=99;
 await v.tick();
 assert.doesNotMatch(summary(),/Buying the same shares/);
 assert.ok(summary().includes('Open P&L +$4.00'));
 v.move(90001);await v.tick();
 assert.ok(summary().includes('Player props $45.00 $0.00 $45.00 Pending — $0.00 — —'));
 assert.doesNotMatch(summary(),/8.89%|Buying the same shares/);
 v.stop();
});

test('one missing bid hides the portfolio mark but preserves returns for fully priced markets',async()=>{
 const data=report(),s=data.snapshot;
 Object.assign(s,{cash:45,equity:null,unrealizedPnl:null});
 s.positions[0].kind='h2h';
 s.positions.push({...position,index:1,kind:'spreads',shares:20,costBasis:10,entryPrice:.5,
   quoteStatus:'missing',markPrice:null,marketValue:null,quoteAt:null});
 s.events.push({...first,index:1,id:'2',amount:10,price:.5,shares:20});
 const v=view(data);await flush();
 const text=find(v.root,'summary')[0].textContent;
 assert.ok(text.includes('Day P&L Pending'));
 assert.ok(text.includes('Game winners $45.00 $0.00 $45.00 +$4.00 +8.89% $0.00 — —'));
 assert.ok(text.includes('Spreads $10.00 $0.00 $10.00 Pending — $0.00 — —'));
 assert.ok(text.includes('All markets $55.00 $0.00 $55.00 Pending — $0.00 — —'));
 v.stop();
});

test('in-play marks update every ten seconds and expire even when a request is still pending',async()=>{
 const r=report();r.live={inPlay:1};
 Object.assign(r.snapshot.positions[0],{startsAt:new Date(now-1800000).toISOString(),league:'nba',
   live:{away:88,home:87,clock:'4:23',period:4,phase:'Play',observedAt:date,checkedAt:date}});
 const v=view(r);await flush();
 assert.equal(v.calls.interval,10000);
 assert.match(v.root.textContent,/In play · 88–87 · Q4 4:23/);
 assert.match(v.root.textContent,/Marked equity/);
 const [fn,ms]=[...v.timers][0];assert.equal(ms,25001);
 v.move(ms);fn();
 assert.doesNotMatch(v.root.textContent,/Marked equity|In play · 88–87/);
 v.stop();
});
