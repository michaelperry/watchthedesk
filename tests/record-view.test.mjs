import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';

const read = name => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');
const script = read('desk-record-view.js');
const html = read('index.html');
const record = html.slice(html.indexOf('<section id="scoreboard"'),html.indexOf('<section id="desk-archive"'));

// Minimal DOM for the record fragment, matching the site's dependency-free archive tests.
class Element {
  constructor(tag) {
    this.tagName=tag; this.children=[]; this.dataset={}; this.attrs={}; this.hidden=false;
    this.handlers={}; this.className='';this.text='';this.style={setProperty:(key,value)=>{this.style[key]=value;}};
    this.classList={add:name=>{this.className+=' '+name;}};
  }
  get rows(){return this.children;}
  get cells(){return this.children;}
  get textContent(){return this.text+this.children.map(c=>c.textContent).join('');}
  set textContent(value){this.text=value;this.children=[];}
  append(...nodes){
    for(const node of nodes){
      if(node.parentElement)node.parentElement.children=node.parentElement.children.filter(n=>n!==node);
      this.children.push(node);node.parentElement=this;
    }
  }
  prepend(...nodes){this.append(...nodes);this.children=[...nodes,...this.children.filter(n=>!nodes.includes(n))];}
  replaceChildren(...nodes){this.children=[];this.append(...nodes);}
  all(){return [this,...this.children.flatMap(n=>n.all())];}
  querySelector(s){return this.all().find(n=>s[0]==='.'?n.className.split(' ').includes(s.slice(1)):n.tagName===s);}
  closest(s){return this.tagName===s?this:this.parentElement?.closest(s);}
  setAttribute(k,v){this.attrs[k]=String(v);}
  addEventListener(k,h){this.handlers[k]=h;}
  focus(){this.focused=(this.focused||0)+1;}
  scrollIntoView(){this.scrolled=true;}
}

function board(hash='#track-record'){
  const dom=new Element('main');let parent=dom;
  // Parse the actual progressive-enhancement markup, including the table and select IDs.
  for(const [token] of record.matchAll(/<[^>]+>|[^<]+/g)){
    if(token.startsWith('</')){parent=parent.parentElement;continue;}
    if(!token.startsWith('<')){parent.text+=token.trim();continue;}
    if(token.startsWith('<!'))continue;
    const node=new Element(token.match(/^<(\w+)/)[1]);
    node.id=token.match(/ id="([^"]+)"/)?.[1];
    node.className=token.match(/ class="([^"]+)"/)?.[1]??'';
    node.hidden=/\shidden\b/.test(token);
    parent.append(node);
    if(!['br','img','input'].includes(node.tagName))parent=node;
  }
  const archive=new Element('section');archive.id='desk-archive';archive.hidden=true;dom.append(archive);
  const id=key=>dom.all().find(n=>n.id===key);
  const rows=(key,values)=>id(key).replaceChildren(...values.map(cells=>{
    const tr=new Element('tr');
    for(const [i,value] of cells.entries()){
      const cell=new Element(i?'td':'th');tr.append(cell);
      if(!i){const button=new Element('button');button.textContent=value;cell.append(button);}
      else cell.textContent=value;
    }
    return tr;
  }));
  rows('score-rows',[['Dot','67.2%','515–251','766','16'],['Claude','66.3%','490–249','739','16']]);
  rows('today-score-rows',[['Dot','—','—','0','16'],['Claude','—','—','0','17']]);
  id('today-score-date').textContent='Wed, Dec 16 · PT';
  const originalSelect=id('paper-score-day'), originalRows=id('market-call-score-rows');
  const window={location:{hash}},document={readyState:'complete',getElementById:id,createElement:tag=>new Element(tag)};
  runInNewContext(script,{window,document});
  const render=()=>window.deskRecordView.render();
  id('scoreboard').hidden=false;render();
  function navigate(next){window.location.hash=next;archive.hidden=next!=='#archive';render();}
  return {dom,id,rows,navigate,render,originalSelect,originalRows,window};
}

test('All Time leads, uses verified rows, and Today has an accessible pending state',()=>{
  const {dom,id,render,window}=board();
  assert.equal(id('rv-panel-all').hidden,false);assert.equal(id('rv-panel-today').hidden,true);
  assert.equal(dom.querySelector('.rv-lead').textContent,'Dot leads at 67.2%');
  assert.match(dom.querySelector('.rv-meta').textContent,/1,505 graded winner picks/);
  assert.equal(id('rv-tab-all').attrs['aria-selected'],'true');
  id('rv-tab-all').handlers.keydown({key:'ArrowRight',preventDefault(){}});
  assert.equal(id('rv-tab-today').attrs['aria-selected'],'true');
  assert.equal(id('rv-panel-all').hidden,true);assert.ok(id('rv-tab-today').focused);
  assert.equal(dom.querySelector('.rv-lead').textContent,'33 pending picks');
  assert.match(dom.querySelector('.rv-meta').textContent,/Dec 16.*PT.*verified result/);
  assert.equal(window.location.hash,'#track-record');
  const focused=id('track-record').focused;render();assert.equal(id('track-record').focused,focused);
  id('rv-tab-today').handlers.keydown({key:'Home',preventDefault(){}});
  assert.equal(id('rv-panel-all').hidden,false);
});

test('rounding cannot create a false tie and the selected tab updates without remounting',()=>{
  const {dom,id,rows,render}=board();
  id('rv-tab-today').handlers.click();
  rows('today-score-rows',[['Muse','50%','501–500','1001','0'],['Claude','50%','5–5','10','0']] );render();
  assert.equal(dom.querySelector('.rv-lead').textContent,'Muse leads at 50%');
  rows('today-score-rows',[['Muse','50%','6–6','12','0'],['Claude','50%','5–5','10','0']]);render();
  assert.equal(dom.querySelector('.rv-lead').textContent,'2 Anchors tied at 50%');
  rows('today-score-rows',[]);render();
  assert.equal(dom.querySelector('.rv-lead').textContent,'No winner picks yet');
  assert.equal(id('rv-panel-today').hidden,false);
});

test('each record detail has a dedicated route, back link and the original controls',()=>{
  const {dom,id,navigate,originalSelect,originalRows}=board('#track-record/accuracy');
  const links=dom.all().filter(n=>n.dataset.recordDetail);
  assert.equal(links.length,4);assert.equal(id('track-record').textContent,'Score accuracy');
  assert.equal(dom.all().filter(n=>n.tagName==='details').length,0);
  const back=dom.all().find(n=>n.dataset.backToRecord!==undefined);
  assert.equal(back.href,'#track-record');
  for(const link of links){
    assert.equal(link.href,'#track-record/'+link.dataset.recordDetail);
    navigate(link.href);
    assert.equal(dom.querySelector('.rv-dashboard').hidden,true);assert.equal(back.hidden,false);
    assert.deepEqual(dom.all().filter(n=>n.dataset.recordPage&&!n.hidden).map(n=>n.dataset.recordPage),[link.dataset.recordDetail]);
    assert.equal(id('market-call-score-rows'),originalRows);assert.equal(id('paper-score-day'),originalSelect);
    assert.equal(id('spread-record').hidden,true);
    navigate(back.href);assert.equal(back.hidden,true);
    assert.equal(dom.querySelector('.rv-dashboard').hidden,false);
  }
  navigate('#archive');assert.equal(dom.querySelector('.rv-dashboard').hidden,true);assert.equal(id('desk-archive').hidden,false);
  navigate('#scoreboard');assert.equal(dom.querySelector('.rv-dashboard').hidden,false);
  assert.equal(id('archive-button').id,'archive-button');
});

test('an inactive view cannot interfere with simulator navigation or steal keyboard focus',()=>{
  const {id,navigate,render}=board();
  const n=id('track-record').focused;
  id('scoreboard').hidden=true;navigate('#simulator');render();
  assert.equal(id('track-record').focused,n);
  id('scoreboard').hidden=false;id('track-sports-record').hidden=true;navigate('#track-record/simulator');
  assert.equal(id('track-record').focused,n);
});
