import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {episodeRelease,installEpisodeAlerts} from '../public/desk-episode-alerts.js';
const now=Date.now(),day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
const game={kind:'game-of-the-day',day,path:'/example-desk-episode',publishedAt:new Date(now-5).toISOString(),status:'published'};
const dog={...game,kind:'daily-dog',path:'/daily-dog-example'};
test('only exact approved same-day show links are announced; ambiguity and untrusted paths are rejected',()=>{
  for(const r of [{...dog,path:'//external.test/daily-dog-example'},{...dog,status:'draft'},{...dog,publishedAt:new Date(now+60_000).toISOString()},{...dog,path:game.path}])
    assert.equal(episodeRelease({releases:[r]},dog.kind,day,now),null);
  assert.equal(episodeRelease({releases:[dog,dog]},dog.kind,day,now),null);
  assert.equal(episodeRelease({releases:[dog]},game.kind,day,now),null);
  assert.equal(episodeRelease({releases:[dog]},dog.kind,'2026-99-99',now),null);
  assert.deepEqual(episodeRelease({releases:[dog]},dog.kind,day,now),dog);
});
test('watch buttons keep show alerts separate, cancel, and then surface only the requested approved release',async()=>{
  const make=()=>({attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v;},append(x){this.children.push(x);}});
  const reg=make(),status=make(),list=make();
  const gameBtn={...make(),dataset:{deskWatchKind:game.kind,deskWatchDay:day}};
  const dogBtn={...make(),dataset:{deskWatchKind:dog.kind,deskWatchDay:day}};
  const map={'#desk-episode-alerts':reg,'#desk-episode-alert-status':status,'#desk-episode-alert-list':list};
  let click,published=false,calls=0;
  const doc={querySelector:k=>map[k],querySelectorAll:()=>[gameBtn,dogBtn],createElement:make,addEventListener(_,f){click=f;}};
  const controls=installEpisodeAlerts(doc,{addEventListener(){},setInterval(){}},async(path,opts)=>{
    calls++;
    assert.equal(path,'./desk-episode-releases.json');
    assert.equal(opts.credentials,'same-origin');
    return Response.json({releases:published?[game,dog]:[]});
  });
  await controls.check();assert.equal(calls,0);
  click({target:{closest:()=>gameBtn}});
  assert.match(status.textContent,/Keep this tab open/);
  click({target:{closest:()=>gameBtn}});
  assert.match(status.textContent,/canceled/);
  click({target:{closest:()=>dogBtn}});
  assert.match(status.textContent,/The Daily Dog/);
  await new Promise(r=>setTimeout(r,0));
  published=true;
  await controls.check();
  assert.equal(list.children.length,1);
  assert.equal(list.children[0].children[0].href,dog.path);
  assert.equal(dogBtn.disabled,true);
  assert.equal(gameBtn.disabled,false);
  await controls.check();assert.equal(list.children.length,1);
});
test('real site wiring keeps episode alerts separate from email and removes OS/browser alert delivery',()=>{
  const read=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
  assert.match(read('index.html'),/desk-episode-alerts\.js/);
  assert.match(read('desk.js'),/openTabEpisodeButton\(locked\?"the-lock":"daily-dog",day\)/);
  assert.match(read('desk.js'),/openTabEpisodeButton\("game-of-the-day",day\)/);
  assert.match(read('desk.js'),/Join the email waitlist/);
  assert.doesNotMatch(read('desk-recap-alert.js'),/new Notification|requestPermission/);
});
