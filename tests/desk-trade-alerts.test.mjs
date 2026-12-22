import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source = file => readFileSync(new URL('../public/'+file,import.meta.url),'utf8');
const ui = source('desk-trade-alerts.js'), worker = source('desk-push-sw.js');
const origin = 'https://watchthedesk.com';
const key = Buffer.alloc(65,255);
key[0] = 4;
const publicKey = key.toString('base64url');
const data = {endpoint:'https://push.example.test/id',keys:{auth:'token',p256dh:'key'}};
const flush = () => new Promise(resolve=>setImmediate(resolve));
class Node {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.classList = {add:name=>this.className=name};
    this.hidden = this.disabled = false;
  }
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;}
  setAttribute(key,value){this[key]=value;}
  addEventListener(event,fn){this['on'+event]=fn;}
  showModal(){this.open=true;}
  close(){this.open=false;}
  click(){assert.ok(!this.disabled && !this.hidden);return this.onclick();}
  set innerHTML(html){assert.fail('no innerHTML');}
}
const walk = node => [node,...node.children.flatMap(walk)];
function page(options={}) {
  const host = new Node('div'), calls = [], posts = [], subscriptions = [];
  const find = name => walk(host).find(n=>n.className==='dt-alerts-'+name);
  const radios = () => walk(host).filter(n=>n.tag==='input');
  let saved = options.saved || null, existing = !!saved, prompts = 0, removed = 0;
  const sub = {
    toJSON:()=>({...data,expirationTime:999,privateField:'omit'}),
    async unsubscribe(){removed++;existing=false;return true;}
  };
  const reg = {scope:origin+'/desk-alerts/',active:{state:'activated'},pushManager:{
    getSubscription:async()=>existing?sub:null,
    async subscribe(opts){subscriptions.push(opts);existing=true;return sub;}
  }};
  if(options.installing) {
    reg.active = null;
    reg.installing = {
      state:'installing',removeEventListener(){},
      addEventListener(_,change){setImmediate(()=>{reg.active=this;this.state='activated';change();});}
    };
  }
  const navigator = {
    userAgent:options.ios?'iPhone':'Other',standalone:!!options.installed,
    serviceWorker:{
      async getRegistration(path){calls.push(['lookup',path]);return existing?reg:null;},
      async register(script,config){calls.push(['register',script,config.scope]);return reg;},
      get ready(){assert.fail('out-of-scope page cannot wait on serviceWorker.ready');}
    }
  };
  const window = {
    isSecureContext:true,location:{href:origin+'/#simulator'},PushManager:options.unsupported?null:{},
    Notification:{
      permission:options.permission || (existing?'granted':'default'),
      async requestPermission(){prompts++;return this.permission=options.answer || 'granted';}
    }
  };
  const document = {createElement:tag=>new Node(tag),createElementNS:(_,tag)=>new Node(tag)};
  async function fetch(url,opts) {
    calls.push([opts.method,url]);
    assert.equal(url,'/api/desk-autopilot/push');
    assert.equal(opts.credentials,'omit');
    assert.equal(opts.mode,'same-origin');
    assert.equal(opts.referrerPolicy,'same-origin');
    assert.equal(opts.redirect,'error');
    if (opts.method==='GET') return {ok:true,json:async()=>({enabled:!options.off,publicKey:options.key||publicKey})};
    assert.equal(opts.headers['X-Desk-Intent'],'trade-alerts');
    assert.equal(opts.headers['Content-Type'],'application/json');
    const entry=JSON.parse(opts.body);
    assert.deepEqual(entry.subscription,data);
    posts.push(entry);
    const {action,cadence}=entry;
    if (action===options.fail) return {ok:false,status:options.status||503};
    if (action==='subscribe') saved=cadence;
    if (action==='unsubscribe') saved=null;
    return {ok:true,json:async()=>({subscribed:!!saved,cadence:saved,testAccepted:action==='test'&&!options.rejectTest})};
  }
  let now=Date.now(),serial=0;
  const timers=new Map();
  function schedule(callback,ms){timers.set(++serial,{callback,at:now+ms});return serial;}
  function advance(ms){
    now+=ms;
    for(const [id,timer] of [...timers])if(timer.at<=now&&timers.delete(id))timer.callback();
  }
  runInNewContext(ui,{window,navigator,document,fetch,URL,AbortController,atob,Date:class extends Date{static now(){return now;}},
    setTimeout:schedule,clearTimeout:id=>timers.delete(id)});
  window.deskTradeAlerts.mount(host);
  window.deskTradeAlerts.mount(host);
  return {host,calls,posts,subscriptions,find,window,radios,advance,prompts:()=>prompts,removed:()=>removed,
    open:async()=>{find('open').click();await flush();if(options.installing)await flush();},
    choose:value=>{for(const n of radios())n.checked=n.value===value;radios().find(n=>n.checked).onchange();}};
}

test('mount is idempotent and passive, and the native dialog keeps both alternatives available',async()=>{
  const v=page();
  assert.deepEqual(v.calls,[]);
  assert.equal(v.host.children.length,2);
  assert.equal(v.prompts(),0);
  assert.equal(v.find('open')['aria-haspopup'],'dialog');
  await v.open();
  assert.equal(v.find('dialog').open,true);
  assert.ok(v.find('dialog')['aria-labelledby']&&v.find('dialog')['aria-describedby']);
  assert.match(v.find('privacy').textContent,/subscription expires/);
  assert.equal(v.prompts(),0);
  assert.equal(v.subscriptions.length,0);
  assert.deepEqual(v.posts,[]);
  assert.deepEqual(v.calls.at(-1),['register','/desk-push-sw.js','/desk-alerts/']);
  assert.equal(v.find('test').hidden,true);
  assert.deepEqual(walk(v.host).filter(n=>n.tag==='a').map(n=>n.href),['https://x.com/watchthedesk','/api/desk-autopilot/updates.atom']);
  v.find('close').click();assert.equal(v.find('dialog').open,false);
});

test('waits for the scoped worker, enrolls on a user gesture, tests on the server and disables both ends',async()=>{
  const v=page({installing:true});
  await v.open();
  v.choose('recap');
  const pending=v.find('save').click();
  assert.equal(v.prompts(),1);
  assert.equal(v.find('save').disabled,true);
  await pending;
  assert.equal(v.subscriptions[0].userVisibleOnly,true);
  assert.deepEqual(Buffer.from(v.subscriptions[0].applicationServerKey),key);
  assert.equal(v.posts[0].cadence,'recap');
  assert.equal(v.find('test').hidden,false);
  assert.equal(v.find('test').disabled,true);
  assert.match(v.find('test').textContent,/10s/);
  v.advance(9000);
  assert.match(v.find('test').textContent,/1s/);
  v.advance(1000);
  assert.equal(v.find('test').disabled,false);
  assert.equal(v.find('save').disabled,true);
  await v.find('test').click();
  assert.match(v.find('status').textContent,/Test sent/);
  v.choose('all');await v.find('save').click();
  assert.equal(v.posts.at(-1).cadence,'all');
  assert.equal(v.subscriptions.length,1);
  assert.equal(v.prompts(),1);
  await v.find('stop').click();
  assert.equal(v.removed(),1);
  assert.equal(v.find('stop').hidden,true);
  assert.equal(v.find('test').hidden,true);
  assert.match(v.find('status').textContent,/off for this device/);
  assert.deepEqual(v.posts.map(x=>x.action),['subscribe','test','subscribe','unsubscribe']);
});

test('a returning subscriber sees Alerts on without opening the dialog or registering again',async()=>{
  const v=page({saved:'recap'});
  await flush();
  assert.match(v.find('open')['aria-label'],/Alerts on/);
  assert.deepEqual(v.posts.map(x=>x.action),['status']);
  assert.equal(v.calls.some(([action])=>action==='register'),false);
  assert.equal(v.prompts(),0);
  assert.equal(v.subscriptions.length,0);
  assert.ok(!v.find('dialog').open);
});
test('an unpropagated device can retry while a genuinely expired one offers reconnection',async()=>{
  const settings={saved:'recap',fail:'test',status:425};
  const v=page(settings);
  await v.open();
  await v.find('test').click();
  assert.match(v.find('status').textContent,/still connecting/);
  assert.equal(v.removed(),0);
  assert.equal(v.find('test').disabled,true);
  v.advance(60000);
  settings.status=410;
  await v.find('test').click();
  assert.equal(v.removed(),1);
  assert.equal(v.find('test').hidden,true);
  assert.match(v.find('status').textContent,/expired/);
  assert.equal(v.find('save').textContent,'Turn on alerts');
  assert.equal(v.find('save').disabled,false);
  assert.equal(v.subscriptions.length,0);
  await v.find('save').click();
  assert.equal(v.subscriptions.length,1);
  assert.equal(v.posts.at(-1).cadence,'recap');
});

test('existing settings restore without prompting, test results are never faked, and local opt-out survives server errors',async()=>{
  const settings={saved:'recap',fail:'test',status:429};
  const v=page(settings);
  await v.open();
  assert.deepEqual(v.posts.map(x=>x.action),['status']);
  assert.equal(v.radios()[1].checked,true);
  await v.find('test').click();
  assert.match(v.find('status').textContent,/One test per minute/);
  settings.fail='unsubscribe';settings.rejectTest=true;
  await v.find('test').click();
  assert.match(v.find('status').textContent,/couldn’t send/);
  await v.find('stop').click();
  assert.match(v.find('status').textContent,/couldn’t confirm removal/);
  assert.equal(v.removed(),1);
  assert.equal(v.prompts(),0);
});

test('blocked, dismissed, unsupported and unconfigured browsers never enroll',async()=>{
  for (const [opts,message] of [
    [{ios:true},/Add to Home Screen/],[{unsupported:true},/can’t receive/],
    [{permission:'denied'},/blocked/],[{off:true},/temporarily unavailable/],[{key:'bad'},/couldn’t check/]
  ]) {
    const v=page(opts);await v.open();
    assert.match(v.find('status').textContent,message);assert.equal(v.find('save').hidden,true);
    assert.equal(v.prompts(),0);assert.equal(v.subscriptions.length,0);assert.deepEqual(v.posts,[]);
  }
  for(const answer of ['denied','default']) {
    const v=page({ios:true,installed:true,answer});await v.open();await v.find('save').click();
    assert.match(v.find('status').textContent,/blocked|dismissed/);
    assert.equal(v.subscriptions.length,0);assert.deepEqual(v.posts,[]);
  }
  const v=page({saved:'all',off:true});await v.open();
  assert.equal(v.find('stop').hidden,false);await v.find('stop').click();
  assert.equal(v.removed(),1);
});

test('a rejected save never offers a test or claims success, and a retry reuses the same endpoint',async()=>{
  const settings={fail:'subscribe'};
  const v=page(settings);await v.open();await v.find('save').click();
  assert.match(v.find('status').textContent,/couldn’t confirm/);
  assert.equal(v.find('test').hidden,true);
  settings.fail=null;await v.find('retry').click();await v.find('save').click();
  assert.equal(v.prompts(),1);
  assert.equal(v.subscriptions.length,1);
  assert.equal(v.find('test').hidden,false);
});

test('worker never intercepts fetch, validates the day and fill on push and on click, and always displays a notification',async()=>{
  const handlers={},shown=[],opened=[];
  const self={location:{origin},addEventListener:(event,fn)=>handlers[event]=fn,
    registration:{showNotification:async(title,opts)=>shown.push({title,...opts})},
    clients:{openWindow:async url=>opened.push(url)}};
  runInNewContext(worker,{self});
  assert.deepEqual(Object.keys(handlers),['push','notificationclick']);
  function fire(name,event){
    let task;
    handlers[name]({...event,waitUntil(p){task=p;}});
    assert.ok(task);return task;
  }
  const day='/trades?astra=2026-12-16',fill=day+'&fill=2026-12-16-10';
  for(const input of [day,origin+fill,'/trades']) {
    await fire('push',{data:{json:()=>({title:'Paper sale',body:'$4 returned',url:input,tag:'event-5'})}});
    const {title,body,tag,icon,data}=shown.at(-1);
    assert.equal(title,'Paper sale');assert.equal(body,'$4 returned');assert.equal(tag,'event-5');
    assert.equal(icon,'/share/desk-touch.png');assert.equal(data.url,new URL(input,origin).href);
    let closed=false;
    await fire('notificationclick',{notification:{data,close(){closed=true;}}});
    assert.equal(closed,true);assert.equal(opened.at(-1),data.url);
  }
  await fire('push',{data:{json:()=>({url:'/?astra=2026-12-16&fill=2026-12-16-10#simulator'})}});
  assert.equal(shown.at(-1).data.url,origin+fill);
  for (const url of ['https://bad.example'+fill,origin+'.bad.example'+fill,'//bad.example'+fill,'javascript:alert(1)',
    day+'&fill=2026-12-15-1#simulator',day+'&redirect=other#simulator','/?astra=2026-02-31#simulator',day+'#elsewhere']) {
    await fire('push',{data:{json:()=>({url})}});
    const safe=shown.at(-1).data.url;
    assert.match(safe,/^https:\/\/watchthedesk\.com\/trades\?astra=\d{4}-\d\d-\d\d$/);
    assert.notEqual(safe,origin+url);
    await fire('notificationclick',{notification:{data:{url},close(){}}});
    assert.equal(opened.at(-1),safe);
  }
  await fire('push',{data:{json:()=>{throw Error('invalid JSON');}}});
  assert.equal(shown.at(-1).title,'The Desk · Paper trading');
});
