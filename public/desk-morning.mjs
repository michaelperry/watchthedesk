import {buildStory} from './desk-morning-story.mjs';
import {readRelease,watchPath,matchup,runtime} from './desk-morning-feed.mjs';
const zone='America/Los_Angeles';
const localDay=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
const localHour=new Intl.DateTimeFormat('en-US',{timeZone:zone,hourCycle:'h23',hour:'numeric'});
const dateLabel=new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'short',month:'short',day:'numeric',year:'numeric'});
export function premiere(day) {
  if(!/^\d{4}-\d\d-\d\d$/.test(day))return NaN;
  const reference=Date.parse(day+'T17:00:00Z');
  if(!Number.isFinite(reference)||localDay.format(reference)!==day)return NaN;
  return reference+(9-Number(localHour.format(reference)))*3600000;
}
const id=name=>document.getElementById(name);
const text=(name,value)=>{id(name).textContent=value;};
const duration=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
const supportsSpeech=()=>typeof window.speechSynthesis?.speak==='function' && typeof window.SpeechSynthesisUtterance==='function';
function createPlayer(){
  let list=[],n=0,playing=false,ended=false,sound=supportsSpeech(),elapsed=0,last=0,handle=0,serial=0,waiting=false;
  const controls=id('controls'),play=id('play'),audio=id('sound'),timeline=id('timeline');
  function cancel(){
    serial++;waiting=false;
    if(supportsSpeech()){window.speechSynthesis.cancel();if(window.speechSynthesis.paused)window.speechSynthesis.resume();}
    clearInterval(handle);
  }
  function toggleAudio(){
    audio.hidden=!supportsSpeech();
    audio.setAttribute('aria-pressed',String(sound));
    audio.textContent=sound?'Sound on':'Sound off';
  }
  function speak(){
    if(!sound||!playing)return;
    const ticket=++serial;
    const quiet=()=>{if(serial===ticket)waiting=false;};
    const failed=()=>{
      if(ticket!==serial)return;
      waiting=false;sound=false;toggleAudio();
      text('notice','Voice unavailable on this device. The episode continues with captions.');
    };
    try{
      const u=new SpeechSynthesisUtterance(list[n].voice);
      u.lang='en-US';u.rate=1.03;
      const voices=speechSynthesis.getVoices().filter(v=>v.localService&&v.lang.startsWith('en'));
      const i=['Desk','Dot','Muse','Grok','Neon','Claude'].indexOf(list[n].anchor);
      if(voices.length)u.voice=voices[Math.max(0,i)%voices.length];
      u.onstart=()=>{if(serial===ticket)waiting=true;};
      u.onerror=failed;u.onend=quiet;
      speechSynthesis.speak(u);
    }catch{failed();}
  }
  function progress(){
    const length=list[n].seconds;
    const current=Math.min(elapsed,length);
    text('position',duration(Math.floor(list.slice(0,n).reduce((a,s)=>a+s.seconds,0)+current))+' / '+duration(list.reduce((a,s)=>a+s.seconds,0)));
    timeline.children[n].style.setProperty('--played',String(current/length));
  }
  function tick(){
    const now=performance.now();
    elapsed+=(now-last)/1000;last=now;
    progress();
    if(elapsed<list[n].seconds || waiting&&elapsed<list[n].seconds+8)return;
    if(n+1<list.length)go(n+1,true);
    else {cancel();playing=false;ended=true;play.textContent='Replay';text('badge','REPLAY');}
  }
  function go(index,run){
    cancel();playing=run;ended=false;n=index;elapsed=0;
    const s=list[n],preview=list.length===1;
    for(const k of ['kicker','headline','score','body'])text(k,s[k]||'');
    text('badge',preview?'PREVIEW':run?'MORNING PICKS':'THE DESK');
    text('chapter',preview?'9 AM PT / NOON ET':String(n+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0'));
    const panel=id('caption');panel.classList.remove('enter');void panel.offsetWidth;panel.classList.add('enter');
    play.textContent=playing?'Pause':preview?'Play preview':'Read along';
    id('next').hidden=n===list.length-1;
    Array.from(timeline.children).forEach((b,i)=>{
      b.setAttribute('aria-current',i===n?'step':'false');b.style.setProperty('--played',i<n?'1':'0');
    });
    progress();
    if(playing){last=performance.now();speak();handle=setInterval(tick,150);}
  }
  function pause(){
    if(!playing)return;
    playing=false;clearInterval(handle);
    if(sound&&supportsSpeech())speechSynthesis.pause();
    play.textContent='Resume';text('badge','PAUSED');
  }
  play.onclick=()=>{
    if(playing)return pause();
    if(ended||elapsed===0)return go(ended?0:n,true);
    playing=true;play.textContent='Pause';text('badge',list.length===1?'PREVIEW':'MORNING PICKS');
    if(sound&&supportsSpeech())speechSynthesis.resume();
    last=performance.now();handle=setInterval(tick,150);
  };
  audio.onclick=()=>{
    sound=!sound;toggleAudio();
    if(!sound){serial++;waiting=false;speechSynthesis.cancel();}
    else if(playing)go(n,true);
  };
  id('next').onclick=()=>{if(n+1<list.length)go(n+1,playing);};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('pagehide',()=>{pause();cancel();});
  return {
    get playing(){return playing;},
    reset(){cancel();playing=false;controls.hidden=true;id('script').hidden=true;},
    show(segments){
      list=segments;timeline.replaceChildren();id('lines').replaceChildren();toggleAudio();
      list.forEach((s,i)=>{
        const b=document.createElement('button');b.type='button';
        b.setAttribute('aria-label','Chapter '+(i+1)+' · '+s.headline);b.onclick=()=>go(i,playing);timeline.append(b);
        const item=document.createElement('li');item.textContent=s.voice;id('lines').append(item);
      });
      controls.hidden=false;id('script').hidden=list.length===1;go(0,false);
    }
  };
}
// Use the edited cut's own WebVTT. The pick board can differ from the recorded dialogue.
export function dialogue(vtt){
  const rows=[];
  for(const cue of vtt.trim().split(/\r?\n\s*\r?\n/)){
    if(!cue.includes(' --> '))continue;
    const raw=cue.split(/\r?\n/).slice(1).join(' ').trim();
    const speaker=raw.match(/^<v ([^>]+)>/)?.[1]||'';
    const line=raw.replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').trim();
    if(!line)continue;
    if(rows.at(-1)?.speaker===speaker)rows.at(-1).line+=' '+line;
    else rows.push({speaker,line});
  }
  return rows;
}
function transcript(lines,label){
  const container=id('lines');
  container.replaceChildren();
  for(const row of lines){
    const item=document.createElement('li');
    if(row.speaker){
      const actor=document.createElement('strong');
      actor.textContent=row.speaker+' ';
      item.append(actor);
    }
    item.append(row.line);container.append(item);
  }
  id('script').hidden=!lines.length;
  id('script').querySelector('summary').textContent=label;
}
function showFilm(show,wantReel){
  const extra=show.extra,base='/shows/'+show.day+'/';
  const hasExtra=extra?.video===base+'extra.mp4'&&extra.poster===base+'extra.jpg'&&extra.captions===base+'extra.vtt'&&extra.duration>0;
  const bonus=hasExtra&&new URL(location.href).searchParams.get('clip')==='extra';
  const extraPath=watchPath(show.day)+'&clip=extra';
  if(bonus){
    show={...show,title:extra.title,segments:extra.segments,reel:extra.video,reelPoster:extra.poster,
      reelCaptions:extra.captions,reelDuration:extra.duration};
    document.querySelector('.heading h1').firstChild.textContent='The Split';
    id('morning-player').setAttribute('aria-label','The Split player');
  }else if(hasExtra){
    const link=document.createElement('a');link.href=extraPath;
    link.textContent='The Split · '+runtime(extra.duration);id('switch-cut').after(link);
  }
  const reel=bonus||wantReel&&show.hasReel;
  const card=id('recording'),film=id('show-film'),other=id('switch-cut'),share=id('share-show');
  const src=reel?show.reel:show.episode,captions=reel?show.reelCaptions:show.captions;
  const path=bonus?extraPath:watchPath(show.day,reel),url='https://watchthedesk.com'+path;
  document.title=show.title+(reel?' · Reel':'')+' · '+dateLabel.format(premiere(show.day));
  document.querySelector('link[rel="canonical"]').href=url;
  id('dated').href=path;text('dated',reel?'Reel link':'Episode link');
  id('read-along').hidden=true;
  card.classList.toggle('reel',reel);card.hidden=false;
  text('cut',reel?'REEL':'FULL EPISODE');text('runtime',runtime(reel?show.reelDuration:show.duration));
  text('matchup',bonus?show.title.replace('The Split · ',''):matchup(show.title));
  if(show.hasReel){
    other.hidden=false;other.href=watchPath(show.day,!reel);
    other.textContent=bonus?'Morning Picks · '+runtime(show.duration):(reel?'Full episode · ':'Watch reel · ')+runtime(reel?show.duration:show.reelDuration);
  }
  share.textContent=reel?'Share reel':'Share episode';
  share.onclick=async()=>{
    const manual=id('copy-share');manual.hidden=true;text('shared','');
    if(navigator.share){
      try{await navigator.share({title:document.title,url});return;}
      catch(error){if(error.name==='AbortError')return;}
    }
    try{await navigator.clipboard.writeText(url);text('shared','Link copied');}
    catch{manual.value=url;manual.hidden=false;manual.select();text('shared','Copy this link to share.');}
  };
  const published=new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit'}).format(Date.parse(show.publishedAt));
  text('notice','Published at '+published+' PT · Pregame predictions');
  // Keep archived notes available even if the captions or media cannot load.
  transcript((show.segments||[]).filter(s=>s?.voice).map(s=>({line:s.voice})),'Read the original pick notes');
  fetch(captions,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(8000)})
    .then(r=>r.ok?r.text():'').then(dialogue)
    .then(rows=>{if(rows.length)transcript(rows,'Read the '+(reel?'reel':'episode')+' transcript');})
    .catch(()=>{});
  const track=document.createElement('track');
  track.kind='captions';track.srclang='en';track.label='English';track.src=captions;
  film.append(track);film.poster=reel?show.reelPoster:show.poster;film.setAttribute('aria-label',document.title);
  film.addEventListener('error',()=>{
    text('notice','Video unavailable. Read below or ');
    const retry=document.createElement('a');retry.href=path;retry.textContent='try again';
    id('notice').append(retry,'.');id('script').open=true;film.hidden=true;
  },{once:true});
  film.src=src;
}
async function mount(){
  const player=createPlayer();
  const params=new URL(location.href).searchParams,arg=params.get('day'),reel=params.get('clip')==='reel';
  let clockOffset=0,refresh,countdown,ticket=0;
  const now=()=>Date.now()+clockOffset;
  async function tryFilm(day,own){
    const show=await readRelease(day).catch(()=>null);
    if(own!==ticket)return true;
    if(!show)return false;
    if(player.playing){
      const link=document.createElement('a');link.href=watchPath(day,reel&&show.hasReel);
      link.textContent='The video is ready. Watch now';id('notice').replaceChildren(link);
    }else{player.reset();showFilm(show,reel);}
    return true;
  }
  function recheck(day,own){
    refresh=setTimeout(async()=>{
      if(own!==ticket)return;
      if(document.hidden||!await tryFilm(day,own))recheck(day,own);
    },60000);
  }
  function waitForShow(air,story){
    const match=story.segments[0].matchup;
    player.show([{kicker:'Coming up on Morning Picks',headline:match,body:'Hear the Anchors explain their picks and compare their projected scores.',
      voice:'Coming up on Morning Picks. '+match+'. Hear the Anchors make their case at nine Pacific, noon Eastern, here on The Desk.',
      seconds:12,anchor:'Desk'}]);
    function update(){
      const left=Math.ceil((air-now())/1000);
      if(left<=0){clearInterval(countdown);load();return;}
      text('notice','Premieres at 9 AM PT / noon ET · '+(left>=3600?Math.floor(left/3600)+'h ':'')+duration(left%3600)+' to go');
    }
    countdown=setInterval(update,1000);update();
  }
  async function load(){
    const own=++ticket;clearTimeout(refresh);clearInterval(countdown);
    const day=arg??localDay.format(now()),air=premiere(day);
    const valid=Number.isFinite(air)&&day>='2026-12-17'&&day<=localDay.format(now());
    const host=id('morning-player');host.setAttribute('aria-busy','true');
    try{
      if(!valid)throw Error('unavailable');
      text('day',dateLabel.format(air));id('day').dateTime=day;id('dated').href=watchPath(day);
      if(await tryFilm(day,own))return;
      const response=await fetch('/api/desk-autopilot/board?day='+day,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
      if(!response.ok)throw Error('feed');
      const stamp=Date.parse(response.headers.get('date'));
      if(Number.isFinite(stamp))clockOffset=stamp-Date.now();
      const board=await response.json();if(own!==ticket)return;
      const story=board.day===day?buildStory(board,now()):null;
      if(!story)throw Error('no_story');
      document.title=story.title+' · The Desk';
      if(now()<air){waitForShow(air,story);return;}
      player.show(story.segments);
      text('notice','Text edition · '+story.segments[0].matchup+'. Device narration when available. Checking for video.');
      text('dated','Edition link');
      recheck(day,own);
    }catch(e){
      if(own!==ticket)return;
      player.reset();text('kicker','Morning Picks');text('score','');text('chapter','');text('badge','THE DESK');
      text('headline',!valid?'Choose a published date':e.message==='no_story'?'Waiting for verified picks':'Reconnecting to the board');
      text('body',!valid?'Use the episode archive or open today’s show.':'The episode will appear here once the matchup and the Anchors’ forecasts are verified.');
      text('notice',valid?'We’ll check again automatically.':'');
      if(valid)refresh=setTimeout(load,60000);
    }finally{if(own===ticket)host.setAttribute('aria-busy','false');}
  }
  await load();
}
if(typeof document!=='undefined' && id('morning-player'))void mount();
