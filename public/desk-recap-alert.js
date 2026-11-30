export function recapRelease(feed, fixture, start, now) {
    if (!Array.isArray(feed?.releases) || !fixture || !Number.isFinite(start) || now < start) return null;
    return feed.releases.find(row => row?.fixture === fixture &&
      row.status === 'published' &&
      /^\/recaps\/[a-z0-9-]+(?:\.html)?$/.test(row.path) &&
      Date.parse(row.publishedAt) >= start && Date.parse(row.publishedAt) <= now) ?? null;
  }

(() => {
  if (typeof document === 'undefined' || typeof fetch !== 'function') return;
  const slot=document.querySelector('#recap-slot');
  if(!slot) return;
  const button=document.querySelector('#recap-watch'), status=document.querySelector('#recap-alert-status');
  const watch=document.querySelector('#recap-link'), heading=document.querySelector('#recap-heading');
  const watched=new Set();
  let active='', pending=false;
  function show(row,fixture) {
    button.hidden=!!row;
    watch.hidden=!row;
    if(row) {
      watch.href=row.path;
      heading.textContent='Recap is live';
      if(watched.delete(fixture)) {
        status.textContent='The recap is ready. Select Watch recap to play it.';
        try {
          if(globalThis.Notification?.permission==='granted') {
            const n=new Notification('The Desk recap is live',{body:'Return to The Desk to watch it.'});
            n.onclick=()=>{window.focus();window.location.assign(row.path);n.close();};
          }
        } catch {}
      }
    } else {
      watch.removeAttribute('href');
      heading.textContent='Coming soon after the game';
      button.textContent=watched.has(fixture)?'Cancel alert':'Notify me in this tab';
    }
  }
  async function check() {
    const fixture=slot.dataset.fixture;
    if(slot.hidden||!fixture||pending)return;
    if(fixture!==active){active=fixture;status.textContent='';show(null,fixture);}
    pending=true;
    try {
      const response=await fetch('./desk-recaps.json',{cache:'no-cache',credentials:'same-origin'});
      if(!response.ok)return;
      const row=recapRelease(await response.json(),fixture,Date.parse(slot.dataset.startsAt),Date.now());
      if(!slot.hidden&&slot.dataset.fixture===fixture)show(row,fixture);
    } catch {} finally {pending=false;}
  }
  button.addEventListener('click',()=>{
    const fixture=slot.dataset.fixture;
    if(!fixture||slot.hidden)return;
    if(watched.has(fixture)){watched.delete(fixture);status.textContent='Alert canceled.';}
    else {
      watched.add(fixture);
      status.textContent='Keep this tab open. We’ll flag the recap here when it’s live.';
    }
    button.textContent=watched.has(fixture)?'Cancel alert':'Notify me in this tab';
    void check();
  });
  new MutationObserver(()=>void check()).observe(slot,{attributes:true,attributeFilter:['hidden','data-fixture']});
  setInterval(()=>void check(),45000);
  window.addEventListener('focus',()=>void check());
  void check();
})();
