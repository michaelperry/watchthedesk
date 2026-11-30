import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const code = readFileSync(new URL('../public/desk-episode-media.js', import.meta.url),'utf8');
const ep={video:'/video/show.mp4',hls:'/video/show/index.m3u8'};
function setup(inline=null, button=null) {
  const context = {window:{},document:{querySelector:(q)=>q.startsWith('video')?inline:button}};
  vm.runInNewContext(code,context);
  return context.window.setDeskEpisodeSource;
}
test('native HLS selects streaming and falls back to the approved MP4 on failure',()=>{
  let handler, plays=0;
  const clip={canPlayType:t=>t==='application/vnd.apple.mpegurl'?'probably':'',paused:false,currentTime:1,addEventListener:(e,fn,opts)=>{assert.equal(e,'error');assert.equal(opts.once,true);handler=fn},play:async()=>{plays++}};
  setup()(clip,ep);
  assert.equal(clip.src,ep.hls);
  handler();
  assert.equal(clip.src,ep.video);
  assert.equal(plays,1);
  const other={canPlayType:()=>''};
  setup()(other,ep);
  assert.equal(other.src,ep.video);
});
test('standalone sound control plays synchronously from a user click and unmutes',()=>{
  let click, audible;
  const clip={muted:true,canPlayType:()=>'',dataset:{deskHls:ep.hls},getAttribute:q=>q==='src'?ep.video:null,play:()=>{audible=!clip.muted}};
  const button={hidden:true,addEventListener:(e,fn)=>{assert.equal(e,'click');click=fn}};
  setup(clip,button);
  assert.equal(button.hidden,false);
  assert.equal(clip.src,ep.video);
  click();
  assert.equal(audible,true);
});
