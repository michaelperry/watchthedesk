import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../public/desk-scenario.js',import.meta.url),'utf8');
const START=Date.parse('2026-12-06T20:00:00Z'),IDS=['dot','grok','muse','claude','neon'];
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.dataset={};this.attributes={};this.className='';this._text='';this.style={setProperty(){}};this.classList={add:name=>{this.className+=' '+name}};}
 set textContent(value){this._text=String(value??'');this.children=[];}get textContent(){return this._text+this.children.map(n=>n.textContent??String(n)).join(' ');}
 get childNodes(){return this.children;}get options(){return this.children;}
 append(...nodes){this.children.push(...nodes);}prepend(...nodes){this.children.unshift(...nodes);}replaceChildren(...nodes){this._text='';this.children=[...nodes];}
 setAttribute(k,v){this.attributes[k]=String(v);}addEventListener(k,v){this.handlers[k]=v;}dispatchEvent(event){this.handlers[event.type]?.(event);}
 querySelectorAll(){return [];}focus(){}scrollIntoView(){}after(){}
}
const descendants=root=>root.children.flatMap(node=>[node,...descendants(node)]);
const byClass=(root,name)=>descendants(root).find(node=>node.className.split(' ').includes(name));
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function clock(){
 let now=START,next=1;const timers=new Map();
 const add=(fn,ms,interval=false)=>{const id=next++;timers.set(id,{fn,at:now+Math.max(1,ms),interval:interval?ms:0});return id;};
 return {get now(){return now},setTimeout:(fn,ms)=>add(fn,ms),clearTimeout:id=>timers.delete(id),setInterval:(fn,ms)=>add(fn,ms,true),clearInterval:id=>timers.delete(id),async advance(ms){const target=now+ms;for(;;){const entry=[...timers].filter(([,t])=>t.at<=target).sort((a,b)=>a[1].at-b[1].at)[0];if(!entry)break;const [id,timer]=entry;now=timer.at;timers.delete(id);if(timer.interval)timers.set(id,{...timer,at:now+timer.interval});timer.fn();await flush();}now=target;await flush();}};
}
function snapshot(status='analyzing',id='active-run'){
 return {id,status,pipeline:'full-universe-v1',source:'live-api',createdAt:new Date(START).toISOString(),options:{stake:100,hours:72,kind:'All markets',league:'all'},results:status==='completed'?IDS.map(id=>({id,status:'complete',globalReview:true,selectionConfirmed:true,ballot:{decision:'pass',plays:[],staked:0,cash:100,reason:'No positive edge after fees.',risk:'Paper simulation only.'}})):[],progress:{phase:'review',capture:{done:1,total:1},reviews:{}}};
}
async function mounted({statusAt=()=>snapshot(),history=[]}={}){
 const timer=clock(),root=new Node('section');root.id='simulator';let pendingStatus=null;const calls=[];
 class ClockDate extends Date{constructor(...args){super(...(args.length?args:[timer.now]));}static now(){return timer.now}}
 const fetch=async(path,init={})=>{calls.push({path,method:init.method||'GET',at:timer.now});if(path==='/api/desk-scenario')return {ok:true,json:async()=>({mode:'public',connected:true,execution:'background-worker',activeRun:'active-run'})};if(path==='/api/desk-scenario/cancel')return {ok:true,json:async()=>snapshot('completed')};if(path.startsWith('/api/desk-scenario?id=')){if(pendingStatus)return pendingStatus(init);return new Promise((resolve,reject)=>{const id=timer.setTimeout(()=>resolve({ok:true,json:async()=>statusAt(timer.now)}),50);init.signal?.addEventListener('abort',()=>{timer.clearTimeout(id);reject(Object.assign(new Error('aborted'),{name:'AbortError'}));},{once:true});});}throw Error('Unexpected fetch: '+path);};
 const location={href:'https://watchthedesk.com/#simulator',search:'',hostname:'watchthedesk.com'},window={location,history:{replaceState(){}},addEventListener(){}},storage=new Map([['desk-scenarios-v1',JSON.stringify(history)]]);
 runInNewContext(source,{window,location,document:{getElementById:()=>null,createElement:tag=>new Node(tag),querySelector:()=>null},localStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},fetch,Date:ClockDate,Intl,URL,URLSearchParams,AbortController,CustomEvent:class{constructor(type,{detail}){this.type=type;this.detail=detail}},navigator:{},...timer});
 window.deskScenario.mount(root);await flush();
 return {root,timer,calls,setPendingStatus:fn=>{pendingStatus=fn;}};
}

test('slow simulator runs keep polling every ten seconds after a minute and show all five reports without a click or POST',async()=>{
 const ui=await mounted({statusAt:now=>snapshot(now>=START+8*60000?'completed':'analyzing')});
 await ui.timer.advance(61000);
 assert.match(byClass(ui.root,'sl-notice').textContent,/Reports will appear automatically/);
 assert.equal(byClass(ui.root,'sl-thinking-prompt').hidden,true);
 assert.ok(descendants(ui.root).some(node=>node.tagName==='button'&&node.textContent==='Check status'));
 const afterMinute=ui.calls.filter(call=>call.path.includes('?id=')&&call.at>START+60000);
 await ui.timer.advance(30000);
 const later=ui.calls.filter(call=>call.path.includes('?id=')&&call.at>START+60000);
 assert.ok(later.length>=afterMinute.length+3,'background status requests continue');
 for(let index=1;index<later.length;index++)assert.equal(later[index].at-later[index-1].at,10050,'ten-second cadence follows each returned GET');
 await ui.timer.advance(7*60000);
 assert.equal(ui.root.deskScenarioState.status,'completed');
 assert.equal(descendants(ui.root).filter(node=>node.className==='sl-status'&&node.textContent==='Analysis complete').length,5);
 assert.match(byClass(ui.root,'sl-notice').textContent,/5\/5 accepted decisions.*Run finished/);
 assert.equal(ui.calls.filter(call=>call.method==='POST').length,0);
 const stoppedAt=ui.calls.length;await ui.timer.advance(30000);assert.equal(ui.calls.length,stoppedAt,'terminal status clears polling');
});

test('stopping a background run prevents a delayed poll from replacing the stopped result or scheduling more GETs',async()=>{
 const ui=await mounted();await ui.timer.advance(61000);
 let release;ui.setPendingStatus(()=>new Promise(resolve=>{release=()=>resolve({ok:true,json:async()=>snapshot()});}));
 await ui.timer.advance(10000);assert.equal(typeof release,'function');
 const stop=descendants(ui.root).find(node=>node.tagName==='button'&&node.textContent==='Stop');await stop.handlers.click();
 release();await flush();assert.equal(ui.root.deskScenarioState.status,'completed');
 assert.match(byClass(ui.root,'sl-notice').textContent,/Stopped early/);
 const stoppedAt=ui.calls.length;await ui.timer.advance(30000);assert.equal(ui.calls.length,stoppedAt);
});

test('choosing a saved snapshot clears background polling and ignores the old in-flight status response',async()=>{
 const saved=snapshot('completed','saved-run'),ui=await mounted({history:[saved]});await ui.timer.advance(61000);
 let release;ui.setPendingStatus(()=>new Promise(resolve=>{release=()=>resolve({ok:true,json:async()=>snapshot()});}));
 await ui.timer.advance(10000);assert.equal(typeof release,'function');
 const savedButton=descendants(ui.root).find(node=>node.className==='sl-history-item'&&node.textContent.includes('5/5 decisions'));savedButton.handlers.click();
 release();await flush();assert.equal(ui.root.deskScenarioState.id,'saved-run');assert.equal(ui.root.deskScenarioState.status,'completed');
 assert.match(byClass(ui.root,'sl-notice').textContent,/Saved snapshot/);
 const replacedAt=ui.calls.length;await ui.timer.advance(30000);assert.equal(ui.calls.length,replacedAt);
});
