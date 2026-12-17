// Production and release are separate jobs. Only publish sees a signing key.
import {readFileSync,writeFileSync,appendFileSync,mkdirSync,existsSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash,createHmac,sign} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
const home='https://watchthedesk.com';
const root=fileURLToPath(new URL('.',import.meta.url));
const zone='America/Los_Angeles';
const clock=new Intl.DateTimeFormat('en-US',{timeZone:zone,hourCycle:'h23',hour:'numeric',minute:'2-digit'});
const date=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
const names=['episode.mp4','reel.mp4','poster.jpg','reel.jpg','episode.vtt','reel.vtt'];
const bonus=['extra.mp4','extra.jpg','extra.vtt'];
const sha=b=>createHash('sha256').update(b).digest('hex');
const check=(condition,message)=>{if(!condition)throw Error(message);};
const readJSON=file=>JSON.parse(readFileSync(file,'utf8'));
export function showTime(now,manual=false){
 const [h,m]=clock.format(now).split(':').map(Number),minutes=h*60+m;
 return {day:date.format(now),run:minutes>=480&&minutes<=(manual?960:660)};
}
function setOutput(key,value){
 if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,key+'='+value+'\n');
}
async function request(path,options={}){
 const res=await fetch(home+path,{...options,redirect:'error',signal:AbortSignal.timeout(60000)});
 if(!res.ok)throw Error('Show service '+res.status+' '+path+' '+(await res.text()).slice(0,115).replace(/[^a-z0-9_": {},.-]/gi,''));
 return res;
}
function info(day){return request('/api/morning-picks?prepare=1&day='+day).then(r=>r.json());}
export function validateFile(path,stem){
 const args=['-hide_banner','-nostdin','-xerror','-i',path+stem+'.mp4','-map','0:v:0','-map','0:a:0','-af','volumedetect','-f','null','-'];
 const run=spawnSync(process.env.FFMPEG||'ffmpeg',args,{encoding:'utf8',timeout:120000});
 const log=run.stderr||'',dim=log.match(/Video: h264[^\n]*?yuv420p[^\n]*? (\d{3,4})x(\d{3,4})\b/);
 const [,h,m,s]=log.match(/Duration: (\d+):(\d+):([\d.]+)/)||[];
 const duration=Number((3600*Number(h)+60*Number(m)+Number(s)).toFixed(2));
 const level=Number(log.match(/mean_volume: ([-.\d]+) dB/)?.[1]);
 const vtt=readFileSync(path+stem+'.vtt','utf8');
 const [,hh,mm,ss]=[...vtt.matchAll(/--> (\d+):(\d+):([\d.]+)/g)].at(-1)||[];
 check(run.status===0&&dim&&/Audio: aac/.test(log)&&level>-50&&duration>=5&&duration<=(stem==='reel'?90:210)&&
   (stem==='episode'?Number(dim[1])>Number(dim[2]):Number(dim[1])<Number(dim[2]))&&
   vtt.startsWith('WEBVTT')&&Math.abs(3600*Number(hh)+60*Number(mm)+Number(ss)-duration)<2,'Media decode, orientation, audio or caption check failed for '+stem);
 const data=readFileSync(path+stem+'.mp4');
 check(data.indexOf('moov')>0&&data.indexOf('moov')<data.indexOf('mdat')&&data.length<20000000,'MP4 must be streamable and below 20 MB');
 return duration;
}
async function probe(day,state){
 check(state.day===day&&['staged','published'].includes(state.state),'Release not committed');
 for(const name of state.state==='published'?names:['reel.mp4']){
  const result=await request('/shows/'+day+'/'+name,{headers:{range:'bytes=0-31'}});
  const b=Buffer.from(await result.arrayBuffer());
  check(result.status===206&&b.length===32&&(!name.endsWith('.mp4')||b.toString('ascii',4,8)==='ftyp'),'Unreadable '+name);
 }
 if(state.state==='published'){
  const list=await request('/api/morning-picks').then(r=>r.json());
  check(list.episodes.some(x=>x.day===day&&x.episode===state.episode),'Archive missing release');
 }
 console.log(day,state.state,state.publishedAt,home+'/morning-picks?day='+day);
}
async function prepare(day,dir,manual){
 setOutput('day',day);
 const smoke=manual&&process.env.DESK_SHOW_SMOKE==='1';
 if(!smoke&&!showTime(Date.now(),manual).run){setOutput('ready','false');return console.log('Outside Pacific production window');}
 let data=await info(day);
 if(smoke&&data.state==='published'){
  const {day:date,title,segments,fixtureId,startsAt,extra}=await request('/api/morning-picks?day='+day).then(r=>r.json());
  data={state:'ready',story:{day:date,title,segments,fixtureId,startsAt},cutAt:Date.now(),extra};
 }
 if(['staged','published'].includes(data.state)){await probe(day,data);setOutput('ready','false');return;}
 if(data.state==='waiting'&&Number(clock.format(Date.now()).split(':')[0])<9){setOutput('ready','false');return console.log('Waiting for confirmed picks');}
 check(data.state==='ready'&&data.story?.day===day&&data.story?.segments?.filter(x=>x.score).length>=2,'No verifiable episode. Retry on next run.');
 check(smoke||Date.parse(data.story.startsAt)>Date.now(),'Pregame window closed');
 mkdirSync(dir,{recursive:true});
 if(existsSync(dir+'story.json'))check(JSON.stringify(readJSON(dir+'story.json'))===JSON.stringify(data.story),'Changed story. Preserve any existing render and verify before continuing.');
 writeFileSync(dir+'story.json',JSON.stringify(data.story));
 if(data.extra){
  const {day:date,title,segments,fixtureId,startsAt}=data.extra;
  writeFileSync(dir+'extra.json',JSON.stringify({day:date,title,segments,fixtureId,startsAt}));
 }
 writeFileSync(dir+'cut.json',JSON.stringify({cutAt:data.cutAt}));
 console.log(day,'Preparing',data.story.fixtureId);
 setOutput('ready','true');
}
function validate(day,dir){
 const story=readJSON(dir+'story.json');
 check(story.day===day,'Wrong day');
 const files=Object.fromEntries(names.map(name=>[name,sha(readFileSync(dir+name))]));
 const manifest={files,storyHash:sha(JSON.stringify(story)),cutAt:readJSON(dir+'cut.json').cutAt,
  duration:validateFile(dir,'episode'),reelDuration:validateFile(dir,'reel')};
 if(existsSync(dir+'extra.json')){
  try{
   const extra=readJSON(dir+'extra.json');
   const extraDuration=validateFile(dir,'extra');
   const more=Object.fromEntries(bonus.map(n=>[n,sha(readFileSync(dir+n))]));
   Object.assign(files,more);
   Object.assign(manifest,{extraDuration,extraHash:sha(JSON.stringify(extra))});
  }catch{console.warn('::warning::Secondary cut unavailable. Retaining main episode and reel.');}
 }
 writeFileSync(dir+'manifest.json',JSON.stringify(manifest));
 console.log(day,'Ready',manifest.duration,manifest.reelDuration);
}
async function publish(day,dir){
 const cloud=process.env.GITHUB_ACTIONS==='true';
 const local=!cloud&&process.env.DESK_SHOW_LOCAL_KEY;
 const key=local?readFileSync(local):process.env.DESK_AUTOPILOT_SIGNING_KEY;
 check(key?.length>=32,'Missing show signing key');
 const manifest=readJSON(dir+'manifest.json');
 const data=await info(day);
 if(['staged','published'].includes(data.state))return probe(day,data);
 check(data.story?.day===day&&data.story?.fixtureId===readJSON(dir+'story.json').fixtureId&&Date.parse(data.story.startsAt)>Date.now(),'Source mismatch or expired forecast');
 check(process.env.DESK_SHOW_SMOKE!=='1','Smoke runs cannot publish');
 for(const name of [...names,...(manifest.extraHash?bonus:[]),'manifest.json']){
  const body=readFileSync(dir+name),digest=sha(body);
  if(name!=='manifest.json')check(digest===manifest.files[name],'Changed media');
  for(let attempt=0;attempt<3;attempt++){
   try{
    const time=String(Date.now()),message=['watchthedesk-morning-v1',time,day,name,digest].join('\n');
    const signature=local?'local:'+sign('sha256',Buffer.from(message),{key,dsaEncoding:'ieee-p1363'}).toString('hex'):
      createHmac('sha256',key).update(message).digest('hex');
    const r=await request('/api/morning-picks/upload?day='+day+'&name='+name,{method:'POST',body,headers:{
     'content-type':'application/octet-stream','x-show-time':time,'x-show-signature':signature,'x-show-sha256':digest}});
    const ack=await r.json();
    check(name==='manifest.json'?ack.day===day:ack.sha256===digest,'Bad write receipt');
    console.log('Verified upload',name,body.length);break;
   }catch(e){
    const observed=await info(day).catch(()=>null);
    if(['published','staged'].includes(observed?.state))return probe(day,observed);
    if(attempt===2||/service 4(00|03|09|13)/.test(e.message))throw e;
    await sleep(3000*(attempt+1));
   }
  }
 }
 await probe(day,await info(day));
}
async function checkDelivery(day,dir){
 const release=await info(day);
 check(release.state==='published','Requires a released edition');
 await probe(day,release);
 const manifest=readJSON(dir+'manifest.json');
 for(const name of [...names,...(manifest.extraHash?bonus:[])])
  check(sha(readFileSync(dir+name))===manifest.files[name],'Changed artifact '+name);
 const key=process.env.DESK_AUTOPILOT_SIGNING_KEY;
 check(key?.length>=32,'Publisher unavailable');
 // An empty manifest is invalid even on a fresh day. An authenticated request
 // on an existing date must reach the immutable-release guard with no write.
 const body='{}',time=String(Date.now()),digest=sha(body);
 const message=['watchthedesk-morning-v1',time,day,'manifest.json',digest].join('\n');
 const signature=createHmac('sha256',key).update(message).digest('hex');
 const r=await fetch(home+'/api/morning-picks/upload?day='+day+'&name=manifest.json',{method:'POST',body,
  redirect:'error',signal:AbortSignal.timeout(30000),headers:{'content-type':'application/octet-stream',
  'x-show-time':time,'x-show-signature':signature,'x-show-sha256':digest}});
 check(r.status===409&&(await r.json()).state==='exists','Cannot verify protected publisher. Status '+r.status);
 console.log('Artifact hashes matched. Cloud signature accepted and duplicate blocked.');
}
async function main(){
 const cmd=process.argv[2],manual=process.env.GITHUB_EVENT_NAME==='workflow_dispatch'||process.env.GITHUB_ACTIONS!=='true';
 const day=date.format(Date.now()),dir=root+day+'/';
 if(process.env.DESK_SHOW_DAY)check(day===process.env.DESK_SHOW_DAY,'Different Pacific date');
 if(cmd==='prepare')return prepare(day,dir,manual);
 if(cmd==='validate')return validate(day,dir);
 if(cmd==='publish')return publish(day,dir);
 if(cmd==='check-delivery')return checkDelivery(day,dir);
 if(cmd==='verify')return probe(day,await info(day));
 throw Error('Expected prepare, validate, publish or verify');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main();
