import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {channelBook} from '../worker/trade-watch.mjs';
const script=readFileSync(new URL('../public/desk-trade-watch.js',import.meta.url),'utf8');
const day='2026-12-17',at=day+'T23:25:00Z',start=day+'T22:30:00Z',now=Date.parse(at);
const score={away:51,home:47,period:2,phase:'Play',clock:'1:50',observedAt:at,checkedAt:at,eventId:'23'};
const p={index:0,marketId:'pm:11',league:'nba',fixtureId:'nba-espn-23',startsAt:start,away:'Otters',home:'Oaks',
  status:'open',live:score,liveBid:.51,liveAsk:.53,quoteStatus:'fresh',quoteAt:at,selection:'Otters to win'};
const s={day,asOf:at,bankroll:100,cash:90,realizedPnl:0,equity:100.2,reviewIds:['a','b'],positions:[p],events:[]};
const review={id:'b',at,actions:[{index:0,marketId:p.marketId,action:'hold',live:score,probability:.56,bidNet:.5,
  reason:'The lead still warrants holding.'}]};
test('the spectator feed never links a recycled watch slot or a pending review to the next market',()=>{
 const wrong={...review,id:'a',actions:[{...review.actions[0],marketId:'pm:12'}]};
 const v=channelBook({...s,scanPool:[{secret:'hidden'}]},[{...review,id:'c'},wrong,review],now);
 assert.equal(v.rows.length,1);assert.equal(v.rows[0].key,'b-0');
 assert.equal(v.rows[0].bid,.5);assert.equal(v.rows[0].current.bid,.51);
 assert.doesNotMatch(JSON.stringify(v),/secret|hidden/);
});
class Element{
 children=[];text='';hidden=false;
 set textContent(t){this.text=t;this.children=[];}
 get textContent(){return [this.text,...this.children.map(c=>c.textContent)].join(' ');}
 set innerHTML(v){assert.fail('unsafe content');}
 append(...nodes){this.children.push(...nodes);}
 prepend(...nodes){this.children.unshift(...nodes,{textContent:this.text});this.text='';}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(k,v){this[k]=v;}
 getAttribute(k){return this[k];}
}
test('follow show, latest, pin and comparison are independent from playback and hidden tabs stop reading',async()=>{
 const ui={},window={},timers=new Map();
 const el=id=>ui[id]??=new Element();
 const document={createElement:()=>new Element(),getElementById:el,addEventListener(k,f){this[k]=f;}};
 const v=channelBook(s,[review],now);
 v.rows.unshift({...v.rows[0],key:'other',marketId:'pm:22',fixtureId:'other',eventId:'99',selection:'Other game',action:'buy',missed:'The price moved beyond the limit.'});
 let t=now,reads=0;
 class Clock extends Date{static now(){return t;}}
 el('aw-mode').value='air';
 runInNewContext(script,{document,window,Date:Clock,AbortController,
   setTimeout(fn,ms){timers.set(fn,ms);return fn;},clearTimeout(fn){timers.delete(fn);},
   async fetch(url,opts){reads++;assert.equal(url,'/api/desk-autopilot/trading-now');assert.equal(opts.credentials,'omit');return {ok:true,json:()=>v};}});
 await new Promise(r=>setImmediate(r));
 const air={id:p.fixtureId,startsAt:start,picks:[{who:'grok',team:'Otters'}]},text=()=>el('aw-body').textContent;
 window.deskTradeWatch.onAir(air,day);
 assert.match(text(),/On air.*Held.*Otters to win.*Astra 56%.*Sell 50¢.*In play.*Bid 51¢/);
 assert.match(el('aw-account').textContent,/\+\$0.20 day P&L/);
 el('aw-compare').onclick();
 assert.match(el('aw-picks').textContent,/Pregame forecasts only.*grok · Otters/);
 el('aw-mode').value='latest';el('aw-mode').onchange();
 assert.equal(el('aw-compare').hidden,true);assert.equal(el('aw-picks').hidden,true);
 assert.match(text(),/Elsewhere.*No fill.*Other game.*price moved.*No cash moved/);
 el('aw-older').onclick();
 window.deskTradeWatch.onAir(null,day);
 assert.match(text(),/Pinned.*Otters to win/);
 el('aw-resume').onclick();assert.match(text(),/Other game/);
 delete v.rows[0].live;delete v.rows[0].current;
 el('aw-mode').value='live';el('aw-mode').onchange();
 assert.match(text(),/Otters to win/);assert.doesNotMatch(text(),/Other game/);
 assert.equal(el('aw-older').disabled,true);assert.equal(el('aw-newer').disabled,true);
 assert.ok([...timers.values()].includes(10000));
 document.hidden=true;document.visibilitychange();
 assert.equal(reads,1);assert.ok(![...timers.values()].includes(10000));
 t+=26000;
 document.hidden=false;document.visibilitychange();
 await new Promise(r=>setImmediate(r));assert.equal(reads,2);
 assert.doesNotMatch(text(),/In play|Bid 51¢/);
 assert.match(el('aw-account').textContent,/realized/);
 delete v.rows[1].live;
 el('aw-mode').onchange();
 assert.match(text(),/No recent in-game decisions/);
 assert.doesNotMatch(text(),/Other game|Otters to win/);
});
