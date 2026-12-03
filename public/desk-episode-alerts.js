const names={'game-of-the-day':'Game of the Day','daily-dog':'The Daily Dog','the-lock':'The Lock'};
const dayValid=day=>typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)
  &&new Date(day+'T12:00:00Z').toISOString().slice(0,10)===day;
const when=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'America/Los_Angeles'});
const pacific=ms=>Object.fromEntries(when.formatToParts(new Date(ms)).map(x=>[x.type,x.value]));
export function episodeRelease(feed,kind,day,now=Date.now()){
  if(!Object.hasOwn(names,kind)||!Number.isFinite(now)||!Array.isArray(feed?.releases)||!safeDay(day))return null;
  const found=feed.releases.filter(r=>r?.kind===kind&&r.day===day);
  if(found.length!==1)return null;
  const row=found[0],ts=Date.parse(row.publishedAt);
  if(row.status!=='published'||!Number.isFinite(ts)||ts>now||typeof row.path!=='string')return null;
  const p=pacific(ts);
  if(p.year+'-'+p.month+'-'+p.day!==day)return null;
  const safe=kind==='the-lock'?/^\/the-lock-[a-z0-9-]+(?:\.html)?$/:kind==='daily-dog'?/^\/daily-dog-[a-z0-9-]+(?:\.html)?$/:/^\/(?!daily-dog-|the-lock-|desk-|api-)[a-z0-9-]+(?:\.html)?$/;
  return safe.test(row.path)?row:null;
}
function safeDay(day){try{return dayValid(day);}catch{return false;}}
const buttonSelector='button[data-desk-watch-kind][data-desk-watch-day]';
export function installEpisodeAlerts(doc=document,win=window,get=fetch){
  const region=doc.querySelector('#desk-episode-alerts'),status=doc.querySelector('#desk-episode-alert-status'),list=doc.querySelector('#desk-episode-alert-list');
  if(!region||!status||!list)return;
  const watches=new Map(),ready=new Map();
  const keyFor=(kind,day)=>kind+':'+day;
  let pending=false;
  function controls(){
    for(const btn of doc.querySelectorAll(buttonSelector)){
      const key=keyFor(btn.dataset.deskWatchKind,btn.dataset.deskWatchDay);
      btn.disabled=ready.has(key);
      btn.setAttribute('aria-pressed',String(watches.has(key)));
      btn.textContent=ready.has(key)?'Episode ready':watches.has(key)?'Cancel in-tab alert':'Notify me in this tab';
    }
  }
  async function check(){
    if(pending||!watches.size)return;
    pending=true;
    try{
      const response=await get('./desk-episode-releases.json',{cache:'no-cache',credentials:'same-origin'});
      if(!response.ok)return;
      const feed=await response.json();
      for(const [key,w] of watches){
        const row=episodeRelease(feed,w.kind,w.day);
        if(!row)continue;
        watches.delete(key);
        if(ready.has(key))continue;
        ready.set(key,row.path);
        const item=doc.createElement('li'),a=doc.createElement('a');
        a.href=row.path;a.textContent='Watch '+names[w.kind]+' · '+w.day;
        item.append(a);list.append(item);
        status.textContent=names[w.kind]+' is ready to watch.';
        region.hidden=false;
      }
      controls();
    }catch{}finally{pending=false;}
  }
  doc.addEventListener('click',event=>{
    const btn=event.target?.closest?.(buttonSelector);
    if(!btn)return;
    const kind=btn.dataset.deskWatchKind,day=btn.dataset.deskWatchDay,key=keyFor(kind,day);
    if(!Object.hasOwn(names,kind)||!safeDay(day)||ready.has(key))return;
    if(watches.delete(key))status.textContent=names[kind]+' in-tab alert canceled.';
    else{
      if(watches.size>=10)return;
      watches.set(key,{kind,day});
      status.textContent='Keep this tab open. We’ll flag '+names[kind]+' here when it’s published. No email or push.';
    }
    region.hidden=false;controls();void check();
  });
  if(typeof MutationObserver==='function'){
    new MutationObserver(records=>{
      if(records.some(record=>Array.from(record.addedNodes).some(n=>n.matches?.(buttonSelector)||n.querySelector?.(buttonSelector))))controls();
    }).observe(doc.body,{childList:true,subtree:true});
  }
  win.addEventListener('focus',()=>void check());
  win.setInterval(()=>void check(),45000);
  return {check};
}
if(typeof document!=='undefined'&&typeof window!=='undefined')installEpisodeAlerts();
