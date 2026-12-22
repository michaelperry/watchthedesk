import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {terminalEditions,forPacificDay} from '../scripts/build-terminal-editions.mjs';
import {nativePicks} from '../scripts/build-terminal-picks.mjs';
import {checkedEpisode,latestEpisode,mediaOrigin,watchEpisodes} from '../public/desk-episode-catalog.js';

const day='2026-12-16', visibleFrom='2026-12-16T14:20:00Z', now=Date.parse(visibleFrom);
const release={title:'Lakers at Timberwolves',fixture:'fixture-01',visibleFrom,page:'./lakers-wolves-dec16',
  poster:mediaOrigin+'/assets/2026-12-16/lakers-wolves-cc9f00f09ae5d7ed.jpg',
  video:mediaOrigin+'/video/lakers-wolves-dec16-cc9f00f09ae5d7ed.mp4',captions:'./video/lakers-wolves-dec16.en.vtt'};
const source=row=>'const archivedEpisodes=Object.freeze({'+JSON.stringify(day)+':Object.freeze('+JSON.stringify(row)+')});';
const entries=terminalEditions(source(release));
const packet={schemaVersion:1,episodes:entries};

test('the approved media host publishes a playable episode and a matching terminal picks link',()=>{
  assert.equal(entries[0].poster,release.poster);
  assert.equal(entries[0].mp4,release.video);
  assert.equal(entries[0].captions,'/video/lakers-wolves-dec16.en.vtt');
  assert.equal(forPacificDay(entries,new Date(now-1)).featured,null);
  assert.equal(forPacificDay(entries,new Date(now)).featured.page,'/lakers-wolves-dec16');
  const native = nativePicks(now, name=>{
    const raw = fs.readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
    if(name!=='desk.js')return raw;
    return raw.replace(/const archivedEpisodes\s*=\s*Object\.freeze\(\{[\s\S]*?\n\}\);/,source(release));
  });
  assert.equal(native.days[0].episode,'lakers-wolves-dec16');
});
test('a bad declared release fails the build instead of disappearing, and the browser rejects untrusted media',()=>{
  for(const link of ['https://other.test/video/sample.mp4',mediaOrigin+'.example/video/clip.mp4',
    mediaOrigin+'/video/%2e%2e/clip.mp4',mediaOrigin+'/video/../clip.mp4',mediaOrigin+'/video/x.mp4?token=secret',
    mediaOrigin+'/assets/2026-12-15/video.mp4','//evil.test/video/x.mp4','./video/unsafe.txt','./video/.x.mp4']){
    assert.throws(()=>terminalEditions(source({...release,video:link})),/Invalid published episode/);
    assert.equal(checkedEpisode({...entries[0],mp4:link}),null);
  }
  assert.equal(latestEpisode(packet,day,now-1),null);
  assert.equal(latestEpisode(packet,'2026-12-17',now),null);
  assert.equal(latestEpisode({...packet,episodes:[...entries,...entries]},day,now),null);
  assert.equal(latestEpisode(packet,day,now).video,release.video);
});
test('open tabs recover from failed reads, ignore duplicates, refresh revisions and skip hidden tabs',async()=>{
  let stamp=now, status=503, reads=0, next=packet, tick;
  const win=new EventTarget(),doc=new EventTarget(),seen=[];
  win.setInterval=fn=>{tick=fn;return 1;};win.clearInterval=()=>{};
  const stop=watchEpisodes({getDay:()=>day,doc,win,now:()=>stamp,changed:(d,r)=>seen.push([d,r.video]),
    read:async (path,options)=>{reads++;assert.equal(path,'/desk-terminal-editions-v1.json');assert.equal(options.credentials,'omit');
      return Response.json(next,{status});}});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(seen.length,0);
  status=200;stamp+=120000;await tick();await tick();
  assert.deepEqual(seen,[[day,release.video]]);
  stamp+=120000;await tick();assert.equal(seen.length,1);
  doc.hidden=true;stamp+=120000;await tick();assert.equal(reads,3);
  next={...packet,episodes:[{...entries[0],mp4:'/video/revised.mp4'}]};
  doc.hidden=false;await tick();assert.deepEqual(seen.at(-1),[day,'/video/revised.mp4']);stop();
});
test('the homepage rechecks eligibility across visibleFrom on the same tab without recreating a playing video',()=>{
  const js=fs.readFileSync(new URL('../public/desk.js',import.meta.url),'utf8');
  const from=js.indexOf('function renderFeature(day,now)'), to=js.indexOf('function fadeEdition()',from);
  assert.ok(from>0 && to>from);
  const node=(tag,label)=>({tag,label,children:[],setAttribute(){},querySelectorAll(){return [];},
    events:{},addEventListener(name,handler){this.events[name]=handler;},
    append(...nodes){this.children.push(...nodes);},replaceChildren(){this.children=[];}});
  const ctx=vm.createContext({node,selectedOffset:0,plannedGameOfDay:{},todayGames:[],studio:{},window:{location:{pathname:"/",hash:""}},
    featureMedia:node('div'),featureCopy:node('div'),featuredEditionKey:'',refreshRamsEpisodeNote(){},
    releasedEpisode:(_day,at)=>at>=now?release:null});
  vm.runInContext(js.slice(from,to),ctx);
  ctx.renderFeature(day,new Date(now-1));
  assert.equal(ctx.featureMedia.children[0].tag,'div');
  ctx.renderFeature(day,new Date(now));
  const player=ctx.featureMedia.children[0];
  assert.equal(player.tag,'video');assert.equal(player.src,release.video);
  const sound=ctx.featureMedia.children[1];
  assert.equal(player.muted,true);
  let audible=false;
  player.play=()=>{audible=!player.muted;};
  sound.events.click();
  assert.equal(audible,true);
  player.events.volumechange();
  assert.equal(sound.hidden,true);
  ctx.renderFeature(day,new Date(now+1000));assert.equal(ctx.featureMedia.children[0],player);
  assert.equal(player.muted,false);
  assert.match(js,/if\(!force && current===basePacificDay && !neonChanged\) \{\s*renderFeature\(selectedPacificDay,now\)/);
});
