import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {asFeature,catalog,readRelease,released,runtime,watchMorning,watchPath} from '../public/desk-morning-feed.mjs';
import {dialogue} from '../public/desk-morning.mjs';

const day='2026-12-17',now=Date.parse(day+'T17:01:00Z');
function edition(date=day){
  const path='/shows/'+date+'/';
  return {day:date,title:'Morning Picks · Home vs. Away',fixtureId:'test-1',publishedAt:date+'T17:00:00Z',
    episode:path+'episode.mp4',poster:path+'poster.jpg',captions:path+'episode.vtt',duration:61.14,
    reel:path+'reel.mp4',reelPoster:path+'reel.jpg',reelCaptions:path+'reel.vtt',reelDuration:22.9};
}
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
test('release must be public, dated and use the exact same-day media paths',()=>{
  const row=edition();
  assert.ok(released(row,day,now));
  for(const change of [{day:'2026-12-16'},{publishedAt:'invalid'},{duration:0},{duration:'61'},
    {episode:'https://untrusted.invalid/episode.mp4'},{poster:'/shows/2026-12-16/poster.jpg'},
    {captions:row.captions+'?private=1'},{title:''}]){
    assert.equal(released({...row,...change},day,now),null);
  }
  assert.equal(released(row,day,now-61000),null);
  assert.equal(released(edition('2026-11-31'),'2026-11-31',now),null);
  const noReel=released({...row,reel:'//elsewhere.invalid/reel.mp4'},day,now);
  assert.equal(noReel.hasReel,false);
  assert.equal(asFeature(noReel).reelPage,null);
});
test('archive de-duplicates daily editions, sorts newest first and excludes future shows',()=>{
  const items=catalog({episodes:[edition('2026-12-16'),edition(),edition(),edition('2026-12-18'),null]},now);
  assert.deepEqual(items.map(s=>s.day),[day,'2026-12-16']);
  const item=asFeature(items[0]);
  assert.equal(item.length,'1:01');assert.equal(item.reelLength,'0:23');assert.equal(runtime(59.6),'1:00');
  assert.equal(item.date,'Dec 17, 2026');
  assert.equal(item.page,'/morning-picks?day=2026-12-17');
  assert.equal(item.reelPage,'/morning-picks?day=2026-12-17&clip=reel');
  assert.equal(item.matchup,'Home vs. Away');
});
test('dated player cannot silently switch to another day and needs no live board for archived video',async()=>{
  let calls=0;
  const response=async(path,options)=>{
    calls++;assert.equal(path,'/api/morning-picks?day='+day);assert.equal(options.credentials,'omit');
    return Response.json(edition(),{headers:{date:new Date(now).toUTCString()}});
  };
  assert.equal((await readRelease(day,response)).episode,edition().episode);
  assert.equal(await readRelease(day+'&private=1',response),null);
  assert.equal(calls,1);
  assert.equal(await readRelease(day,async()=>new Response(null,{status:404})),null);
  assert.equal(await readRelease(day,async()=>Response.json(edition('2026-12-16'))),null);
  const player=read('public/morning-picks.html');
  assert.match(player,/<video id="show-film" controls playsinline/);
  assert.match(player,/id="switch-cut"/);assert.match(player,/id="share-show"/);
  for(const target of ['public/index.html','scripts/build-growth-pages.mjs'])assert.match(read(target),/desk-morning-feed\.mjs/);
});
test('the transcript follows the selected cut, grouping consecutive lines by speaker',()=>{
  const vtt='WEBVTT\n\n00:00:00.000 --> 00:00:01.833\n<v Desk>Four picks.</v>\n\n'+
    '00:00:01.833 --> 00:00:03.000\n<v Desk>Who wins?</v>\n\n'+
    '00:00:03.000 --> 00:00:04.000\n<v Dot>The visitors.</v>\n';
  assert.deepEqual(dialogue(vtt.replaceAll('\n','\r\n')),[{speaker:'Desk',line:'Four picks. Who wins?'},{speaker:'Dot',line:'The visitors.'}]);
  assert.deepEqual(dialogue(''),[]);
});
test('home renders the released video with both dated links and keeps it playing through board refreshes',()=>{
  const source=read('public/desk.js'),from=source.indexOf('function renderFeature(day,now)');
  const node=(tag,label)=>({tag,label,children:[],setAttribute(){},querySelectorAll(){return [];},
    addEventListener(){},append(...items){this.children.push(...items);},replaceChildren(){this.children=[];}});
  const row=asFeature(released(edition(),day,now));
  const ctx=vm.createContext({node,selectedOffset:0,plannedGameOfDay:{},todayGames:[],studio:{},window:{location:{pathname:'/',hash:'#games-panel'}},
    featureMedia:node('div'),featureCopy:node('div'),featuredEditionKey:'',refreshRamsEpisodeNote(){},releasedEpisode:()=>row});
  vm.runInContext(source.slice(from,source.indexOf('function fadeEdition()',from)),ctx);
  ctx.renderFeature(day,new Date(now));
  const film=ctx.featureMedia.children[0],actions=ctx.featureCopy.children.at(-1);
  assert.equal(film.src,edition().episode);assert.equal(film.children[0].src,edition().captions);
  assert.equal(film.controls,true);assert.equal(film.playsInline,true);
  assert.deepEqual(actions.children.map(a=>a.href),[watchPath(day),watchPath(day,true)]);
  ctx.renderFeature(day,new Date(now+60000));
  assert.equal(ctx.featureMedia.children[0],film);
});
test('open tabs retry failed reads, ignore duplicates and pause updates when hidden',async t=>{
  let time=now,tick,count=0;
  const doc=new EventTarget(),win=new EventTarget(),seen=[];
  t.mock.method(Date,'now',()=>time);
  win.setInterval=fn=>{tick=fn;return 1;};win.clearInterval=()=>{};
  const stop=watchMorning(items=>seen.push(items),doc,win,async()=>{
    if(!count++)throw Error('offline');
    return [edition()];
  });
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(seen.length,0);
  time+=60000;await tick();assert.equal(seen.length,1);
  time+=60000;await tick();assert.equal(seen.length,1);
  time+=60000;doc.hidden=true;await tick();assert.equal(count,3);
  stop();
});
