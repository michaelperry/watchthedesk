import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = name => readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
const html = read('index.html');
const js = read('desk-signup.js');

function mount(save = async () => {}) {
  const events = () => ({
    handlers:{}, attrs:{}, dataset:{}, textContent:'',
    addEventListener(type,fn) { this.handlers[type] = fn; },
    setAttribute(key,value) { this.attrs[key] = value; },
    removeAttribute(key) { delete this.attrs[key]; },
    focus() { this.focused = true; },
  });
  const controls = new Map();
  function byId(id) {
    if (!controls.has(id)) {
      assert.ok(html.includes('id="'+id+'"'),id);
      controls.set(id,events());
    }
    return controls.get(id);
  }
  const form=byId('signup-phone-form'), mail=byId('signup-email-form'), submit=events();
  const number=byId('signup-phone'), permission=byId('signup-permission'), status=byId('signup-phone-status');
  const calls=[];
  form.hidden=true;
  form.querySelector=()=>submit;
  form.reset=()=>{ number.value=''; permission.checked=false; };
  const document={...events(),getElementById:byId};
  const window={...events(),fetch:()=>{},deskReportWaitlist:{
    normalizePhone:value=>value==='4155550199'?'+14155550199':'',
    savePhone:async (...args)=>{calls.push(args);await save();},
  }};
  runInNewContext(js,{document,window});
  return {form,mail,number,permission,status,calls,document,window,submit,byId,
    choose:method=>byId('signup-by-'+method).handlers.click(),
    request:()=>form.handlers.submit({preventDefault(){}})};
}

test('homepage puts the two independent channels above the feature and keeps phone opt-in unchecked',()=>{
  assert.ok(html.indexOf('data-desk-growth="home"') < html.indexOf('id="daily-feature"'));
  assert.ok(html.indexOf('desk-daily.js?') < html.indexOf('desk-signup.js?'));
  assert.equal((html.match(/id="subscribe-email"/g)||[]).length,1);
  const phone=html.match(/<form id="signup-phone-form"[^]*?<\/form>/)[0];
  assert.match(phone,/method="post"/);assert.match(phone,/type="tel"/);
  assert.match(phone,/type="checkbox" required/);assert.doesNotMatch(phone,/checked|name="email"/);
  assert.ok(phone.indexOf('type="checkbox"') < phone.indexOf('type="submit"'));
});
test('phone submission needs consent for the actual number, then clears it on success',async()=>{
  const x=mount();
  await x.request();assert.equal(x.calls.length,0);
  x.choose('phone');assert.equal(x.mail.hidden,true);
  assert.equal(x.byId('episode-waitlist').attrs['aria-labelledby'],'signup-phone-title');
  x.number.value='12';await x.request();assert.match(x.status.textContent,/10-digit/);
  x.permission.checked=true;x.number.value='4155550199';x.number.handlers.input();
  await x.request();assert.match(x.status.textContent,/Check the box/);assert.equal(x.calls.length,0);
  x.permission.checked=true;await x.request();
  assert.deepEqual(x.calls,[['+14155550199',true]]);
  assert.equal(x.number.value,'');assert.equal(x.permission.checked,false);
  assert.match(x.status.textContent,/No text was sent/);
});
test('one in-flight request cannot leak a late reply across channels, header opens or navigation',async()=>{
  let resolve;
  const x=mount(()=>new Promise(done=>{resolve=done;}));
  x.choose('phone');x.number.value='4155550199';x.permission.checked=true;
  const saved=x.request();await x.request();assert.equal(x.calls.length,1);assert.equal(x.submit.disabled,true);
  x.document.handlers.click({target:{closest:()=>({})}});
  assert.equal(x.mail.hidden,false);assert.equal(x.form.hidden,true);assert.equal(x.permission.checked,false);
  resolve();await saved;assert.equal(x.status.textContent,'');assert.equal(x.submit.disabled,false);
  x.choose('phone');x.document.handlers['desk:subscribe-close']();assert.equal(x.form.hidden,true);
  x.choose('phone');x.window.handlers.hashchange();assert.equal(x.form.hidden,true);
});
test('an unconfirmed write never shows a receipt or erases the draft and can be retried',async()=>{
  let attempt=0;
  const x=mount(async()=>{if(!attempt++)throw Object.assign(new Error(),{status:429});});
  x.choose('phone');x.number.value='4155550199';x.permission.checked=true;
  await x.request();assert.match(x.status.textContent,/try again later/);assert.equal(x.number.value,'4155550199');
  assert.equal(x.submit.disabled,false);await x.request();assert.match(x.status.textContent,/No text was sent/);
});
