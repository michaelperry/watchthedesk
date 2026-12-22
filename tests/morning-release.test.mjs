import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac} from 'node:crypto';
import {morningRoute} from '../worker/morning-release.mjs';
class Bucket{
 items=new Map();
 async get(k,opt){const x=this.items.get(k);if(!x)return null;const r=opt?.range;return {...x,body:r?x.body.slice(r.offset,r.offset+r.length):x.body,json:()=>JSON.parse(new TextDecoder().decode(x.body))};}
 async head(k){return this.items.get(k);}
 async put(k,data,opt){
  if(opt.onlyIf.etagDoesNotMatch==='*'&&this.items.has(k))return null;
  const body=typeof data==='string'?new TextEncoder().encode(data):data;
  const value={key:k,body,httpEtag:'"test"',size:body.length,customMetadata:opt.customMetadata};
  this.items.set(k,value);return value;
 }
 async list(opt){return {objects:[...this.items.values()].filter(x=>x.key.startsWith(opt.prefix))};}
}
const day='2026-12-17',base='/api/morning-picks',api=base+'?day='+day,local='/shows/'+day+'/',key='x'.repeat(42);
const nine=Date.parse(day+'T17:00:00Z'),cutAt=nine-30*60000,source='https://www.espn.com/';
const sha=a=>createHash('sha256').update(a).digest('hex');
const fixture={league:'NBA',id:'example',source,order:'at',home:'Home',away:'Away',homeCode:'H',awayCode:'A',startsAt:day+'T23:00:00Z'};
const picks=['grok','neon'].map((anchor,i)=>({anchor,fixtureId:'example',home:'H',away:'A',homeScore:100,awayScore:99+2*i,winner:i?'A':'H',sources:[source],reason:'The home team won four in a row.',receivedAt:day+'T15:00:00Z'}));
function setup(){
 const env={BUCKET:new Bucket(),DESK_AUTOPILOT_SIGNING_KEY:key};
 const call=(path,opt={},now=cutAt)=>morningRoute(new Request('https://example.org'+path,opt),env,now,()=>({day,fixtures:[fixture],picks}));
 const put=(name,body,time=cutAt,signKey=key)=>{
  const hash=sha(body),sig=createHmac('sha256',signKey).update(['watchthedesk-morning-v1',time,day,name,hash].join('\n')).digest('hex');
  return call(base+'/upload?day='+day+'&name='+name,{method:'POST',body,headers:{'content-length':body.length,'x-show-signature':sig,'x-show-sha256':hash,'x-show-time':String(time)}});
 };
 return {call,put};
}
test('requires authorized, current, narrowly scoped media',async()=>{
 const {call,put}=setup();
 assert.equal(call('/trades'),undefined);
 assert.equal((await call(base+'/upload?day='+day+'&name=episode.mp4',{method:'POST'})).status,403);
 for(const args of [[cutAt,'bad'],[cutAt-500000,key]])assert.equal((await put('episode.mp4','bad',...args)).status,403);
 assert.equal((await put('episode.mp4','not a movie')).status,400);
 assert.equal((await put('unknown.html','no')).status,400);
 assert.equal((await call(base+'?day=2026-02-29')).status,400);
 assert.equal((await call(api+'&prepare=1',{},nine-3600001)).status,200);
});
test('only a complete, source-matched cut premieres at nine PT, then survives retries and range seeks',async()=>{
 const {call,put}=setup();
 const {story}=await(await call(api+'&prepare=1')).json();
 const files={},data={duration:58,reelDuration:29,cutAt,storyHash:sha(JSON.stringify(story)),files};
 const commit=()=>put('manifest.json',JSON.stringify(data));
 const jpg=Buffer.concat([Buffer.from([255,216,255]),Buffer.alloc(1200)]);
 const mp4=Buffer.concat([Buffer.from('0000ftyp'),Buffer.alloc(11000)]);
 const vtt='WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nA';
 for(const [name,body] of Object.entries({'episode.mp4':mp4,'reel.mp4':mp4,'episode.vtt':vtt,'reel.vtt':vtt,'poster.jpg':jpg,'reel.jpg':jpg})){
  files[name]=sha(body);
  if(name==='reel.jpg')assert.equal((await commit()).status,409);
  assert.equal((await put(name,body)).status,200);
 }
 assert.equal((await call(api)).status,404);
 assert.equal((await put('manifest.json',JSON.stringify({...data,storyHash:'c'.repeat(64)}))).status,409);
 assert.equal((await commit()).status,201);
 assert.equal((await commit()).status,409);
 assert.equal((await call(local+'episode.mp4')).status,404);
 assert.equal((await call(local+'reel.mp4')).status,200);
 assert.equal((await(await call(api+'&prepare=1')).json()).state,'staged');
 assert.deepEqual((await(await call(base)).json()).episodes,[]);
 const get=(p,opt)=>call(p,opt,nine);
 assert.equal((await(await get(api)).json()).title,story.title);
 const [summary]=(await(await get(base)).json()).episodes;
 assert.equal(summary.episode,local+'episode.mp4');assert.ok(!summary.files&&!summary.segments);
 const movie=await get(summary.episode,{headers:{Range:'bytes=4-7'}});
 assert.equal(movie.status,206);assert.equal(await movie.text(),'ftyp');
 assert.equal((await get(summary.episode,{headers:{Range:'bytes=5000000-'}})).status,416);
 assert.equal((await get(summary.reel,{method:'HEAD'})).headers.get('content-length'),String(mp4.length));
});
