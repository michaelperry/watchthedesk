import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
const source=read('desk-clarity.js');
class Element{
  constructor(tag='div'){this.tag=tag;this.dataset={};this.attrs={};this.children=[];this.events={};this.textContent='';this.classList={add:()=>{},contains:c=>this.className===c};}
  addEventListener(n,f){this.events[n]=f;}
  setAttribute(k,v){this.attrs[k]=v;}
  append(...e){this.children.push(...e);}
  insertBefore(el,before){if(before)this.children.splice(this.children.indexOf(before),0,el);else this.append(el);}
  get childNodes(){return this.children;}
  get childElementCount(){return this.children.length;}
  replaceChildren(...e){this.children=e;}
  contains(e){return this.children.includes(e);}
  matches(){return false;}
  closest(selector){
    if(selector==='a[href="#subscribe"]'&&this.href==='#subscribe')return this;
    if(selector==='a[data-game-detail]'&&this.dataset.gameDetail)return this;
    return null;
  }
  focus(){this.focused=true;}
  scrollIntoView({block}){this.scrolled=block;}
  text(){return this.textContent+' '+this.children.map(c=>c.text()).join(' ');}
}
function setup(){
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id);};
 const location={hash:''},window={scrollTo({top}){this.scrollTop=top;}},slot=new Element(),footer=new Element(),events={};
 footer.prepend=el=>{slot.children=slot.children.filter(c=>c!==el);footer.children.unshift(el);};
 const document={getElementById:get,createElement:t=>new Element(t),addEventListener(k,v){events[k]=v;},
   querySelector:s=>s==='.desk-footer'?footer:slot,querySelectorAll:()=>[]};
 runInNewContext(source,{document,window,Intl,location,scrollY:320,requestAnimationFrame:fn=>fn()});
 function click(target,options={}){
   const event={target,button:0,preventDefault(){this.defaultPrevented=true;},...options};
   events.click(event);return !!event.defaultPrevented;
 }
 return {api:window.deskClarity,get,slot,footer,click,location,document,window};
}
const game=['LAL','Los Angeles Lakers','MIN','Minnesota Timberwolves',0,'6:30 PM','0022600380','2026-12-17T02:30:00Z',null,'at'];
const picks=Object.fromEntries(['grok','openai','claude','muse','neon'].map(k=>[k,{winner:k==='claude'?'MIN':'LAL',reason:'full rationale'}]));
test('matchup summary links to its exact route without expanding odds, picks, or sources on the board',()=>{
 const {api}=setup();const card=api.tile(game,picks,null,'NBA',false,0);
 assert.equal(card.children.length,1);
 const link=card.children[0];assert.equal(link.href,'#game/0022600380');assert.equal(link.dataset.origin,'board');
 assert.match(link.attrs['aria-label'],/4 picked LAL, 1 picked MIN/);
 assert.match(link.text(),/Split 4–1/);assert.doesNotMatch(link.text(),/full rationale|odds|sources|details>/i);
});
test('archived results, pending and partial votes are distinguished',()=>{
 const {api}=setup();const result=api.tile(game,picks,{status:'final',winner:'MIN',awayScore:107,homeScore:110},'NBA',true,0);
 assert.equal(result.children[0].dataset.origin,'archive');assert.match(result.text(),/1 of 5 correct/);
 assert.match(api.tile(game,{},null,'NBA',false,0).text(),/No picks/);
 assert.doesNotMatch(api.tile(game,{grok:picks.grok},null,'NBA',false,0).text(),/Split|Unanimous|5 picks/);
});
test('the active page survives re-render and a new filter returns to the first page',()=>{
 const {api,get}=setup(),list=Array.from({length:71},(_,i)=>{const a=[...game];a[6]=String(i);return a;});
 const state={filter:'all',day:'2026-12-16',term:'',league:'all',leagues:['NBA'],order:['NBA'],render(){}};
 assert.equal(api.slice(list,state).length,12);
 get('board-pages').children[2].events.click();
 assert.equal(api.slice(list,state)[0][6],'12');
 assert.equal(api.slice(list,{...state,filter:'split'})[0][6],'0');
 assert.equal(api.slice([],state).length,0);assert.ok(get('board-pages').hidden);
});
test('the shared waitlist is only relocated after the growth component is mounted',()=>{
 const {api,get,slot}=setup();
 api.placeSignup();assert.equal(slot.children.length,0);
 slot.className='desk-invite';api.placeSignup();api.placeSignup();
 assert.equal(slot.children.length,1);assert.equal(slot.children[0],get('subscribe'));
});
test('split games link to the shared waitlist between the two lead arguments and remaining picks',()=>{
 const {api,get,slot,footer,click,location,document,window}=setup();
 slot.className='desk-invite';api.placeSignup();
 const signup=get('subscribe'),panel=get('matchup-detail');
 const tile=api.tile(game,picks,null,'NBA',true,0).children[0];
 location.hash='#archive';click(tile);location.hash=tile.href;get('games-panel').hidden=true;
 const view={title:'Lakers at Timberwolves',when:'Dec 16',picks:Object.entries(picks).map(([name,p])=>({...p,name,sources:[]}))};
 api.show(game[6],()=>({game,picks,view,full:()=>({querySelector:()=>null,querySelectorAll:()=>[],removeAttribute(){}})}));
 const [,lead,waitlist,rest]=panel.children.find(el=>el.className==='detail-votes').children;
 assert.equal(lead.className,'lead-cases');assert.equal(lead.childElementCount,2);
 assert.equal(waitlist.tag,'a');assert.equal(waitlist.href,'#subscribe');assert.equal(waitlist.dataset.subscribeReset,'');
 assert.match(waitlist.text(),/waitlist for new episode alerts/);
 assert.equal(rest.className,'more-cases');assert.equal(rest.children.filter(n=>n.tag==='article').length,3);
 assert.deepEqual(footer.children,[signup]);assert.equal(slot.childElementCount,0);
 const header=new Element('a');header.href='#subscribe';header.dataset.subscribeReset='';
 for(const link of [waitlist,header]){
   signup.focused=false;signup.scrolled=null;
   for(const opts of [{button:1},{ctrlKey:true},{metaKey:true},{altKey:true},{shiftKey:true},{defaultPrevented:true}])click(link,opts);
   assert.equal(signup.focused,false);assert.equal(signup.scrolled,null);
   assert.equal(click(link),true);assert.equal(signup.focused,true);assert.equal(signup.scrolled,'center');
   assert.equal(location.hash,'#game/0022600380');assert.equal(panel.hidden,false);
 }
 assert.equal(panel.children[0].children[0].href,'#archive');
 document.querySelectorAll=()=>[tile];location.hash='#archive';api.leave();api.settle(location.hash);
 assert.equal(tile.focused,true);assert.equal(window.scrollTop,320);
 assert.equal(click(header),false);
});

test('live chances are grouped by filed winner and replaced in place by the correct Anchor names',()=>{
 const {api}=setup(),roster=[['grok','Grok'],['openai','Dot'],['claude','Claude'],['muse','Muse'],['neon','Neon']];
 let update;
 const card=api.tile(game,picks,null,'NBA',false,0,roster,{bind(_el,_g,draw){update=draw;draw(null);}});
 const link=card.children[0];
 assert.doesNotMatch(card.text(),/%|correct/);
 update({status:'live',awayScore:101,homeScore:103,phase:'Q4 · 1:10',chance:{away:.314,home:.686,tie:0},stamp:'8:50:00 PM PT'});
 assert.match(card.text(),/Live · Q4 · 1:10/);
 assert.match(card.text(),/Grok, Dot, Muse, Neon\s+LAL · 31.4%/);
 assert.match(card.text(),/Claude\s+MIN · 68.6%/);
 assert.doesNotMatch(card.text(),/correct/);
 update({status:'last',awayScore:101,homeScore:103,stamp:'8:50:00 PM PT'});
 assert.doesNotMatch(card.text(),/%|Live/);
 update({status:'final',winner:'MIN',awayScore:107,homeScore:110});
 assert.equal(card.children[0],link);
 assert.match(card.text(),/1 of 5 correct · Claude/);
 assert.doesNotMatch(card.text(),/%|Grok|Dot|Muse|Neon/);
 assert.match(link.attrs['aria-label'],/1 of 5 correct · Claude/);
 update({status:'final',winner:'LAL',awayScore:111,homeScore:110});
 assert.match(card.text(),/4 of 5 correct · Grok, Dot, Muse, Neon/);
 update({status:'tie',winner:null,awayScore:110,homeScore:110});
 assert.match(card.text(),/No winning picks/);
 assert.doesNotMatch(card.text(),/correct|Claude/);
});
test('a partial panel counts only actual winner picks and keeps 99.9 percent distinct from a win',()=>{
 const {api}=setup(),roster=[['openai','Dot'],['claude','Claude'],['neon','Neon']];
 const partial={openai:picks.openai,claude:{market:true}};
 const tile=s=>api.tile(game,partial,s,'NBA',false,0,roster).text();
 assert.match(tile({status:'live',awayScore:110,homeScore:72,phase:'Q4',chance:{away:.999,home:.001,tie:0}}),/Dot\s+LAL · 99.9%/);
 assert.match(tile({status:'final',winner:'LAL',awayScore:115,homeScore:100}),/1 of 1 correct · Dot/);
 assert.match(tile({status:'final',winner:'MIN',awayScore:115,homeScore:120}),/0 of 1 correct/);
 assert.doesNotMatch(tile({status:'void'}),/correct|Dot/);
});
