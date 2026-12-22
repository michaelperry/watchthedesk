// A release is one Pacific edition. Reels share its date and never inflate the episode count.
const date = new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
const pacific = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
export const showDate = day => date.format(Date.parse(day+'T12:00:00Z'));
export const watchPath = (day,reel=false) => '/morning-picks?day='+day+(reel?'&clip=reel':'');
export const matchup = title => title.replace(/^Morning Picks\s*[·:—-]\s*/i,'');
export function runtime(seconds) {
  const n=Math.max(1,Math.round(seconds));
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
function validDay(day) {
  if(typeof day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(day))return false;
  const stamp=Date.parse(day+'T12:00:00Z');
  return Number.isFinite(stamp)&&new Date(stamp).toISOString().slice(0,10)===day;
}
const media={episode:'episode.mp4',poster:'poster.jpg',captions:'episode.vtt'};
const clips={reel:'reel.mp4',reelPoster:'reel.jpg',reelCaptions:'reel.vtt'};
export function released(row,day,now=Date.now()){
  if(!validDay(day)||row?.day!==day||day>pacific.format(now)||typeof row.title!=='string'||!row.title.trim()||
    !(Date.parse(row.publishedAt)<=now))return null;
  const valid=(items,seconds)=>Number.isFinite(seconds)&&seconds>0&&
    Object.entries(items).every(([field,name])=>row[field]==='/shows/'+day+'/'+name);
  if(!valid(media,row.duration))return null;
  return {...row,hasReel:valid(clips,row.reelDuration)};
}
export function catalog(data,now=Date.now()){
  if(!Array.isArray(data?.episodes))return [];
  const days=new Map();
  for(const row of data.episodes){
    const item=released(row,row?.day,now);
    if(item&&(!days.has(item.day)||Date.parse(item.publishedAt)>Date.parse(days.get(item.day).publishedAt)))days.set(item.day,item);
  }
  return [...days.values()].sort((a,b)=>b.day.localeCompare(a.day));
}
export async function readRelease(day,read=fetch){
  if(day!==undefined&&!validDay(day))return null;
  const response=await read('/api/morning-picks'+(day?'?day='+day:''),{
    cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(6500)
  });
  if(!response.ok)return null;
  const now=Date.parse(response.headers.get('date'))||Date.now();
  const data=await response.json();
  return day?released(data,day,now):catalog(data,now);
}
export function asFeature(show){
  return {title:show.title,matchup:matchup(show.title),page:watchPath(show.day),video:show.episode,poster:show.poster,
    captions:show.captions,fixture:show.fixtureId,visibleFrom:show.publishedAt,length:runtime(show.duration),
    morning:true,reelPage:show.hasReel?watchPath(show.day,true):null,reelLength:show.hasReel?runtime(show.reelDuration):null,
    date:showDate(show.day)};
}
// Refresh visible pages around release time. Never discard cached editions on a failed request.
export function watchMorning(changed,doc=document,win=window,read=readRelease){
  let pending=false,last=-Infinity;
  const known=new Map();
  async function check(){
    if(doc.hidden||pending||Date.now()-last<15000)return;
    pending=true;last=Date.now();
    try{
      const items=await read();
      if(!items)return;
      const updates=items.filter(item=>known.get(item.day)!==item.publishedAt);
      if(!updates.length)return;
      changed(updates);
      for(const item of updates)known.set(item.day,item.publishedAt);
    }catch{/* Keep the existing schedule and retry on the next tick. */}
    finally{pending=false;}
  }
  const timer=win.setInterval(check,60000);
  doc.addEventListener('visibilitychange',check);win.addEventListener('pageshow',check);win.addEventListener('focus',check);
  void check();
  return ()=>{win.clearInterval(timer);doc.removeEventListener('visibilitychange',check);
    win.removeEventListener('pageshow',check);win.removeEventListener('focus',check);};
}
function tile(item,first){
  const make=(tag,cls,value)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(value)el.textContent=value;
    return el;
  };
  const row=make('li'),link=make('a','ep-watch'),art=make('div','ep-art'),img=make('img');
  row.dataset.morningDay=item.day;
  link.href=watchPath(item.day);img.src=item.poster;img.alt='';img.width=640;img.height=360;
  img.loading=first?'eager':'lazy';img.decoding='async';
  art.append(img,make('span','',runtime(item.duration)));
  const copy=make('div','ep-caption'),stamp=make('time','',showDate(item.day));
  stamp.dateTime=item.day;
  copy.append(stamp,make('h2','',item.title),make('span','ep-action','Watch episode →'));
  link.append(art,copy);row.append(link);return row;
}
function updateArchive(grid,items){
  for(const item of items){
    const previous=grid.querySelector('[data-morning-day="'+item.day+'"]');
    const card=tile(item,item===items[0]);
    if(previous)previous.replaceWith(card);
    else {
      const before=Array.from(grid.children).find(row=>row.querySelector('time')?.dateTime<=item.day);
      grid.insertBefore(card,before||null);
    }
  }
  document.querySelector('.ep-heading > span').textContent=grid.children.length+' videos';
  const first=grid.querySelector('[data-morning-day]'),slot=document.querySelector('.morning-slot');
  if(first&&slot){
    const current=first.dataset.morningDay===pacific.format(Date.now());
    slot.href=current?watchPath(first.dataset.morningDay):'/morning-picks';
    slot.querySelector('span').textContent=current?'Watch now · '+showDate(first.dataset.morningDay):'Daily at 9 AM PT / noon ET';
  }
}
if(typeof window!=='undefined'&&typeof document!=='undefined'){
  if(document.getElementById('daily-feature'))window.deskMorning={watchMorning,asFeature};
  const archive=document.querySelector('.ep-index .ep-grid');
  if(archive)watchMorning(items=>updateArchive(archive,items));
}
