import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,mkdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
import {compactSnapshot,snapshots,packageDallasEpisode,packageRecordings} from '../scripts/compact-board-data.mjs';

function mediaFixture(t){
 const root=pathToFileURL(mkdtempSync(join(tmpdir(),'desk-pack-'))+'/');
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const source=new URL('public/',root),client=new URL('client/',root);
 for(const dir of [source,client])mkdirSync(dir);
 return {source,client};
}

test('source-only builds omit recordings but still check for stale audio references',t=>{
 const {source,client}=mediaFixture(t);
 assert.equal(packageRecordings(client,source),false);
 writeFileSync(new URL('desk.js',client),'audio/dal-den/01.mp3');
 assert.throws(()=>packageRecordings(client,source),/Legacy Dallas audio/);
});

test('missing copied media or an incomplete set cannot silently pass as source-only',t=>{
 const {source,client}=mediaFixture(t);
 mkdirSync(new URL('video/',source));
 assert.throws(()=>packageRecordings(client,source),/01\.mp3/);
});

test('packaging validates the entire recording set before removing old clips',t=>{
 const {client,source}=mediaFixture(t);
 const file=name=>new URL(name,client);
 for(const dir of ['video','audio/dal-den','audio/dal-den-v2'])mkdirSync(file(dir),{recursive:true});
 const old=file('audio/dal-den/01.mp3');
 writeFileSync(old,'original');
 const manifest='desk-cinematic-edition-dal-den-v2.js';
 writeFileSync(file(manifest),readFileSync(new URL('../public/'+manifest,import.meta.url)));
 for(const n of ['mp4','en.vtt'])writeFileSync(file('video/dal-den-nov24-full-v2.'+n),'fixture');
 for(let i=1;i<=7;i++)writeFileSync(file('audio/dal-den-v2/0'+i+'.mp3'),'clip');
 const last=file('audio/dal-den-v2/08.mp3');
 assert.throws(()=>packageRecordings(client,source),/08\.mp3/);
 writeFileSync(last,'');
 assert.throws(()=>packageRecordings(client,source),/08\.mp3/);
 assert.ok(existsSync(old));
 assert.ok(!existsSync(file('desk-cinematic-edition.js')));
 writeFileSync(last,'clip');
 assert.equal(packageRecordings(client,source),true);
 assert.ok(!existsSync(old));
 assert.ok(existsSync(last));
 assert.equal(readFileSync(file('desk-cinematic-edition.js'),'utf8'),readFileSync(file(manifest),'utf8'));
});

test('the previous Dallas player receives the current video and matching captions as a pair',t=>{
 const dir=pathToFileURL(mkdtempSync(join(tmpdir(),'desk-media-'))+'/');
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 mkdirSync(new URL('video/',dir));
 const manifest=readFileSync(new URL('../public/desk-cinematic-edition-dal-den-v2.js',import.meta.url),'utf8');
 writeFileSync(new URL('desk-cinematic-edition-dal-den-v2.js',dir),manifest);
 const path=key=>new URL('video/dal-den-nov24-full-'+key,dir);
 for(const key of ['v1.mp4','v1.en.vtt','v2.mp4','v1.jpg'])writeFileSync(path(key),key);
 assert.throws(()=>packageDallasEpisode(dir));
 assert.ok(existsSync(path('v1.mp4')));
 writeFileSync(path('v2.en.vtt'),'v2.en.vtt');
 packageDallasEpisode(dir);
 packageDallasEpisode(dir);
 assert.equal(readFileSync(new URL('desk-cinematic-edition.js',dir),'utf8'),manifest);
 for(const key of ['v2.mp4','v2.en.vtt','v1.jpg'])assert.equal(readFileSync(path(key),'utf8'),key);
 for(const key of ['v1.mp4','v1.en.vtt'])assert.ok(!existsSync(path(key)));
});

test('the shipped archives have identical picks, scores, quotes and sources with less whitespace',()=>{
 let saved=0;
 for(const name of snapshots){
   const source=readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
   const names=[...source.matchAll(/^(?:const )?((?:window\.)?\w+)\s*=\s*Object\.freeze\(/gm)].map(m=>m[1]);
   assert.ok(names.length);
   const evaluate=code=>runInNewContext(code+'\nJSON.stringify(['+names.join(',')+'])',{window:{}});
   const out=compactSnapshot(source);
   assert.equal(evaluate(out),evaluate(source));
   assert.equal(out,compactSnapshot(out));
   saved+=Buffer.byteLength(source)-Buffer.byteLength(out);
 }
 assert.ok(saved>140000,'Leave deployment room for the live board');
});

test('Dallas playback and manifests refer only to the retained v2 recordings',()=>{
 for(const file of ['desk.js','desk-dallas-audio.js','desk-dallas-mouth-cues.js']){
  const body=readFileSync(new URL('../public/'+file,import.meta.url),'utf8');
  assert.ok(body.includes('audio/dal-den-v2/'));
  assert.ok(!body.includes('audio/dal-den/'));
 }
 const publicDir=new URL('../public/',import.meta.url);
 const hasMedia=['audio','video'].some(name=>existsSync(new URL(name,publicDir)));
 const player=readFileSync(new URL('desk-dallas-audio.js',publicDir),'utf8');
 for(let n=1;n<=8;n++){
  const clip='audio/dal-den-v2/0'+n+'.mp3';
  assert.ok(player.includes(clip));
  if(hasMedia)assert.ok(readFileSync(new URL(clip,publicDir)).length);
 }
});
