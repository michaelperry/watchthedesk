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
    setInterval(fn,ms){assert.equal(ms,30000);tick=fn;return fn;},clearInterval(){stopped=true;},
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
 assert.match(root.textContent,/Cash \$55.00 Realized P&L \$0.00 Open P&L \+\$4.00 Marked equity \$104.00/);
 assert.match(root.textContent,/100 shares · \$45.00 cost · 45¢ entry Mark 49¢ · \$49.00 value Astra estimate 57%/);
 const localClock=new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
 assert.ok(root.textContent.includes('Quoted · '+localClock.format(new Date(date))));
 assert.ok(root.textContent.includes('Newest first · '+localClock.resolvedOptions().timeZone));
 const links=walk(root).filter(n=>n.tag==='a');
 assert.equal(links[0].href,'#desk-combo-root');assert.equal(links[1].href,'https://www.espn.com/game?gameId=1256');
 assert.equal(links[1].rel,'noopener noreferrer');v.stop();
});
test('each quote expires at 90 seconds or at game start without waiting for another network read',async()=>{
 for(const boundary of [90001,12001]){
  const r=report();if(boundary<90001)r.snapshot.positions[0].startsAt=new Date(now+boundary).toISOString();
  const v=view(r);await flush();
  const [fn,ms]=[...v.timers][0];assert.equal(ms,boundary);v.move(ms);fn();
  assert.match(v.root.textContent,/Open P&L — Marked equity —/);assert.doesNotMatch(v.root.textContent,/\$104.00|\$49.00 value/);
  assert.equal(v.calls.length,1);v.stop();
 }
});
test('unpriced, started and illiquid positions never produce a false mark',async()=>{
 const v=view();await flush();
 for(const quoteStatus of ['hold_to_final','started','thin','missing','invalid','stale']){
  const r=report();Object.assign(r.snapshot.positions[0],{quoteStatus,marketValue:null,markPrice:null});
  r.snapshot.unrealizedPnl=null;r.snapshot.equity=null;v.set(r);await v.tick();
  assert.match(v.root.textContent,/Open P&L — Marked equity —/);assert.match(v.root.textContent,/Mark unavailable/);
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
 assert.equal(walk(v.root).filter(n=>n.tag==='a').length,1);
 find(v.root,'fill-button')[0].onclick();x.asOf=new Date(now+1).toISOString();v.set(r);await v.tick();
 assert.equal(find(v.root,'fill-button')[0]['aria-expanded'],'true');v.stop();
});
test('a failed or wrong-day refresh preserves balances, hides marks and recovers without duplicate polling',async()=>{
 const v=view();await flush();v.document.hidden=true;await v.tick();assert.equal(v.calls.length,1);
 v.document.hidden=false;v.set(null);await v.visible();assert.match(v.root.textContent,/Retrying.*Cash \$55.00.*Marked equity —/);
 v.set({...report(),day:'2026-12-17'});await v.tick();assert.match(v.root.textContent,/last saved balances/);
 v.set(report());await v.tick();assert.match(v.root.textContent,/Marked equity \$104.00/);
 v.stop();assert.equal(v.clean(),true);await v.tick();assert.equal(v.calls.length,4);
});
test('pending, held and a genuine all-cash slate remain distinct from a publication error',async()=>{
 const v=view({day,state:'pending'});await flush();assert.match(v.root.textContent,/Waiting for/);
 v.set({day,state:'held'});await v.tick();assert.match(v.root.textContent,/on hold/);
 const p=report();Object.assign(p.snapshot,{positions:[],events:[],cash:100,equity:100,unrealizedPnl:0});
 v.set(p);await v.tick();assert.match(v.root.textContent,/No open positions.*No paper trades recorded.*Cash \$100.00/);v.stop();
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
 x.events.push({...first,id:'2',at:iso(-120000),type:'BUY'}, {...first,id:'3',type:'SETTLE',at:iso(-30000)});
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
 const r=report();r.snapshot.positions=Array.from({length:4},(_,i)=>({...position,index:i,selection:'Selection '+i}));
 r.live={state:'closed',enabled:true,reviews:[],recap:{at:date,summary:'The afternoon session closed.',
   equity:null,realizedPnl:-3,tradeCount:7,openCount:4}};
 const v=view(r);await flush();
 assert.equal(find(v.root,'position').length,4);assert.equal(find(v.root,'details').length,0);
 assert.match(find(v.root,'recap')[0].textContent,/Daily recap.*afternoon session closed.*7 trades · 4 open · Realized -\$3.00/);
 assert.doesNotMatch(find(v.root,'recap')[0].textContent,/Equity at recap/);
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
   assert.equal(find(v.root,'scan-kind').length,0);assert.match(v.root.textContent,/Cash \$55.00.*Marked equity \$104.00/);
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
 s.events.push({...first,id:day+'-2',type:'SELL',index:1,pnl:-10,amount:12,selection:'Sold position'});
 const v=view(data);await flush();
 assert.match(v.root.textContent,/Realized ROI -10.00%.*Open cost \$45.00.*Marked ROI -6.00%/);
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
 data.snapshot.events.push({...first,id:day+'-2',type:'BUY',amount:3});
 v.set(data);await v.tick();
 assert.match(find(v.root,'catchup')[0].textContent,/1 new trade update/);
 assert.match(find(v.root,'event')[0].textContent,/Added to/);
 v.move(90001);await v.tick();
 assert.doesNotMatch(v.root.textContent,/Marked ROI/);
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
 assert.match(find(v.root,'update')[0].textContent,/No new trades to follow/);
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
