import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const source = readFileSync(new URL('../public/desk-dog-player.js', import.meta.url), 'utf8');
function player({standard=false, safari=false, reject=false} = {}) {
  const calls = [];
  let toggle;
  const video = { play(){ calls.push('play'); return Promise.resolve(); } };
  if (standard) video.requestFullscreen = () => {
    calls.push('standard');
    return reject ? Promise.reject(Error('disabled')) : Promise.resolve();
  };
  if (safari) video.webkitEnterFullscreen = () => calls.push('safari');
  const button = { hidden: true, addEventListener(_, handler) { toggle = handler; } };
  runInNewContext(source, {document:{fullscreenEnabled:standard, querySelectorAll:()=>[{querySelector: tag=>tag==='video'?video:button}]}});
  return {button, click:()=>toggle(), calls};
}
test('standard fullscreen requests fullscreen and starts playback on click', () => {
  const p=player({standard:true});
  assert.equal(p.button.hidden,false);
  assert.deepEqual(p.calls,[]);
  p.click();
  assert.deepEqual(p.calls,['standard','play']);
});
test('Safari native fullscreen is used when the standard API is unavailable or rejects', async () => {
  const native=player({safari:true});
  native.click();
  assert.deepEqual(native.calls,['play','safari']);
  const reject=player({standard:true,safari:true,reject:true});
  reject.click();
  await Promise.resolve();
  assert.deepEqual(reject.calls,['standard','play','safari']);
});
test('unsupported browsers keep the explicit control hidden', () => {
  assert.equal(player().button.hidden,true);
});
