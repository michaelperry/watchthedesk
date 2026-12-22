import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const markup=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const code=readFileSync(new URL('../public/desk-waitlist.js',import.meta.url),'utf8');
function setup(native=true){
 let location='inline',focused='none',dismissed=0;
 const events=()=>({handlers:{},addEventListener(event,fn){this.handlers[event]=fn;},setAttribute(k,v){this[k]=v;}});
 const opener={...events(),focus(){focused='header';}},panel={before(node){node.isConnected=true;}};
 const close=events(),field={focus(){focused='email';}};
 const dialog={...events(),open:false,querySelector(){return close;},append(p){assert.equal(p,panel);location='modal';},
   showModal:native?function(){this.open=true;}:undefined,close(){this.open=false;this.handlers.close();}};
 const document={querySelector:()=>opener,getElementById:id=>({subscribe:panel,'episode-waitlist':dialog,'subscribe-email':field})[id],
  createComment:()=>({replaceWith(p){assert.equal(p,panel);location='inline';}}),dispatchEvent(e){if(e.type==='desk:subscribe-close')dismissed++;}};
 const window=events();runInNewContext(code,{document,window,Event});
 return {opener,close,dialog,window,state:()=>({location,focused,dismissed})};
}
test('one episode form, independent from the report CTA, with native inline fallback',()=>{
 assert.equal((markup.match(/id="subscribe-email"/g)||[]).length,1);
 assert.match(markup,/class="desk-email-link" href="#subscribe" data-subscribe-reset/);
 assert.match(markup,/id="episode-waitlist" aria-labelledby="subscribe-title"/);
 assert.equal(setup(false).opener.handlers.click,undefined);
});
test('ordinary header clicks isolate one episode form, preserve modified links, and restore after close or route change',()=>{
 const x=setup();let blocked=0;
 const event={button:0,preventDefault(){blocked++;}};
 x.opener.handlers.click({...event,ctrlKey:true});assert.equal(blocked,0);
 x.opener.handlers.click(event);assert.deepEqual(x.state(),{location:'modal',focused:'email',dismissed:0});
 x.close.handlers.click();assert.deepEqual(x.state(),{location:'inline',focused:'header',dismissed:1});
 x.opener.handlers.click(event);x.window.handlers.hashchange();assert.equal(x.dialog.open,false);
 assert.deepEqual(x.state(),{location:'inline',focused:'header',dismissed:2});assert.equal(blocked,2);
});

test('deferred native close never hides the inline signup or steals the next opening',()=>{
  const x=setup(), open=()=>x.opener.handlers.click({button:0,preventDefault(){}});
  x.dialog.close=()=>{x.dialog.open=false;};
  open();
  let canceled=false;
  x.dialog.handlers.cancel({preventDefault(){canceled=true;}});
  assert.equal(canceled,true);
  assert.deepEqual(x.state(),{location:'inline',focused:'header',dismissed:1});
  open();
  x.dialog.handlers.close();
  assert.deepEqual(x.state(),{location:'modal',focused:'email',dismissed:1});
  x.close.handlers.click();x.dialog.handlers.close();
  assert.deepEqual(x.state(),{location:'inline',focused:'header',dismissed:2});
});

test('the header shortcut only appears below the signup, including after closing its dialog',()=>{
  const window={addEventListener(name,fn){this[name]=fn;}};
  let bottom=235;
  const masthead={getBoundingClientRect:()=>({bottom:90})};
  const slot={getBoundingClientRect:()=>({height:55,bottom})};
  const opener={closest:()=>masthead,shown:false,setAttribute(){},focus(){},
    toggleAttribute(name,next){assert.equal(name,'data-past-signup');this.shown=next;},
    hasAttribute(){return this.shown;},addEventListener(name,fn){this[name]=fn;}};
  const close={addEventListener(name,fn){this[name]=fn;}};
  const dialog={open:false,querySelector:()=>close,addEventListener(name,fn){this[name+'Handler']=fn;},
    append(){},showModal(){this.open=true;},close(){this.open=false;}};
  const panel={before(){}};
  const document={querySelector:s=>s.includes('growth')?slot:opener,createComment:()=>({isConnected:true,replaceWith(){}}),
    dispatchEvent(){},getElementById:id=>({subscribe:panel,'episode-waitlist':dialog,'subscribe-email':{focus(){}}})[id]};
  runInNewContext(code,{window,document,Event});
  assert.equal(opener.shown,false);
  bottom=91;window.scroll();assert.equal(opener.shown,false);
  bottom=89;window.scroll();assert.equal(opener.shown,true);
  opener.click({preventDefault(){}});bottom=235;window.scroll();assert.equal(opener.shown,true);
  close.click();assert.equal(opener.shown,false);
  bottom=60;window.resize();assert.equal(opener.shown,true);
  bottom=235;window.pageshow();assert.equal(opener.shown,false);
});
