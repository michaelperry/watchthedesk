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
 append(...nodes){this.children.push(...nodes);for(const node of nodes)if(typeof node==='object')node.parent=this;}prepend(...nodes){this.children.unshift(...nodes);}replaceChildren(...nodes){this._text='';this.children=[...nodes];}
 setAttribute(k,v){this.attributes[k]=String(v);}addEventListener(k,v){this.handlers[k]=v;}dispatchEvent(event){this.handlers[event.type]?.(event);}
 querySelectorAll(){return [];}focus(){}scrollIntoView(){}after(...nodes){this.parent.children.splice(this.parent.children.indexOf(this)+1,0,...nodes);for(const node of nodes)node.parent=this;}
}
const descendants=root=>root.children.flatMap(node=>typeof node==='object'?[node,...descendants(node)]:[]);
const byClass=(root,name)=>descendants(root).find(node=>node.className.split(' ').includes(name));
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('one saved public run reveals all five and game picks, then only the invite form',async()=>{
 const root=new Node('section');root.id='simulator';const calls=[];
 const fixture=JSON.parse(readFileSync(new URL('../public/desk-scenario-example.json',import.meta.url),'utf8'));
 const loc={href:'https://watchthedesk.com/#simulator',search:'',hostname:'watchthedesk.com'};
 const window={location:loc,history:{replaceState(){}},addEventListener(){}};
 const fetch=async(path,init={})=>{
  const method=init.method||'GET';calls.push([path,method]);
  const response=(data,status=200)=>({ok:status===200,status,json:async()=>data});
  if(path==='/api/desk-scenario'&&method==='GET')return response({mode:'public',connected:false,invitePreview:true});
  if(path==='/api/desk-scenario/invite-preview')return response(method==='POST'?{preview:true,used:true}:{used:false});
  if(path==='/desk-scenario-example.json')return response(fixture);
  if(path==='/desk-terminal-picks-v1.json')return response({days:[{day:'2026-12-06',games:[{away:'49ers',home:'Giants',picks:[{anchor:'dot',forecast:{team:'49ers',awayScore:27,homeScore:21}}]}]}]});
  if(path==='/api/desk-scenario/invite-list'&&method==='POST'){
   assert.deepEqual(JSON.parse(init.body),{email:'tester@example.invalid',consent:'simulator-access-notice-v1'});
   return response({saved:true,message:'You’re on the list.'});
  }
  assert.fail('Unexpected provider or live-run path: '+path);
 };
 class ClockDate extends Date{constructor(...args){super(...(args.length?args:[START]));}static now(){return START}}
 runInNewContext(source,{window,location:loc,document:{getElementById:()=>null,createElement:tag=>new Node(tag),querySelector:()=>null},localStorage:{getItem:()=>null},fetch,Date:ClockDate,Intl,URL,URLSearchParams,AbortController,CustomEvent:class{constructor(type,{detail}){this.type=type;this.detail=detail}},navigator:{},setTimeout,clearTimeout,setInterval:(fn,ms)=>setInterval(fn,ms).unref(),clearInterval});
 window.deskScenario.mount(root);await flush();
 const main=descendants(root).find(x=>x.tagName==='form'),run=byClass(root,'sl-run'),invite=byClass(root,'sl-invite');
 assert.match(root.textContent,/Planned paid option: choose a different sport/);
 assert.match(root.textContent,/including NFL player props/);
 assert.match(root.textContent,/Custom runs aren’t open yet/);
 assert.match(root.textContent,/planned daily edition at 6 a.m. Pacific/);
 assert.match(root.textContent,/New-edition alerts aren’t live yet/);
 assert.equal(run.textContent,'Run free preview');assert.equal(run.disabled,false);assert.equal(invite.hidden,true);
 await main.handlers.submit({preventDefault(){}});await flush();
 assert.equal(root.deskScenarioState.readOnly,true);assert.equal(root.deskScenarioState.source,'saved-preview');
 assert.match(root.textContent,/five recorded Anchor decisions/);
 assert.equal(byClass(root,'sl-lean-scope').hidden,true);
 assert.match(root.textContent,/1 filed pick across 1 game/);
 assert.match(root.textContent,/Dot:\s+49ers · 27–21/);
 assert.match(root.textContent,/No published forecast/);
 await main.handlers.submit({preventDefault(){}});
 assert.equal(invite.hidden,false);
 const email=descendants(invite).find(x=>x.id==='sl-invite-email');email.value='tester@example.invalid';
 await invite.handlers.submit({preventDefault(){}});
 assert.match(invite.textContent,/You’re on the list/);
 window.deskScenario.previewActivity(root,{status:'completed',options:{stake:250},results:[],packet:{quotes:[],createdAt:new Date(START).toISOString(),coverage:{universe:'desk-lean-daily-v1',shortlistMarkets:3,byLeagueAndKind:{'nba:Teams':{selected:2},'nfl:Player props':{selected:1},'ncaab:Spreads':{selected:0}}}}});
 const scope=byClass(root,'sl-lean-scope');
 assert.equal(scope.hidden,false);
 assert.match(scope.textContent,/What this simulation used · 3 markets/);
 assert.match(scope.textContent,/NBA: 2 straight-up markets/);
 assert.match(scope.textContent,/NFL: 1 player prop market/);
 assert.doesNotMatch(scope.textContent,/College basketball/);
 assert.doesNotMatch(scope.textContent,/None made this snapshot/);
 window.deskScenario.previewActivity(root,{status:'completed',options:{stake:250},results:[],packet:{quotes:[],createdAt:new Date(START).toISOString(),coverage:{universe:'desk-lean-daily-v1',shortlistMarkets:2,byLeagueAndKind:{'nba:Teams':{selected:2}}}}});
 assert.match(scope.textContent,/NFL player props are supported/);
 assert.match(scope.textContent,/None made this snapshot/);
 const example=fixture.results[0].ballot.plays[0],q=example.quote;
 const demo={id:'dot',status:'complete',ballot:{decision:'pass',plays:[],risk:'Small sample',reason:'Too uncertain to recommend.',bestPick:{tokenId:q.tokenId,quote:q,probability:.96,reason:'Best of the reviewed sample',sources:[]}},
 paperEntry:{kind:'required_paper_bet',recommendation:false,tokenId:q.tokenId,quote:q,stake:2,fill:{...example.fill,spent:2},probability:.96,expectedRoi:.00002}};
 window.deskScenario.previewActivity(root,{status:'completed',options:{stake:250},results:[demo],packet:{quotes:[],createdAt:new Date(START).toISOString(),coverage:{universe:'desk-lean-daily-v1',shortlistMarkets:2,byLeagueAndKind:{'nba:Teams':{selected:2}}}}});
 assert.match(root.textContent,/PAPER BET/);
 assert.doesNotMatch(root.textContent,/REQUIRED PAPER BET/);
 assert.match(root.textContent,/96\.0% model probability/);
 assert.match(root.textContent,/Too uncertain to recommend/);
 assert.match(root.textContent,/<0.1% gain/);
 assert.doesNotMatch(root.textContent,/PASS · \$0 bet/);

 assert.deepEqual(calls.filter(([,method])=>method==='POST').map(([path])=>path),['/api/desk-scenario/invite-preview','/api/desk-scenario/invite-list']);
});
