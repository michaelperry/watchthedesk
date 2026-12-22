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
  const watch=document.querySelector('#recap-link'), heading=document.querySelector('#recap-heading');
  let active='', pending=false;
  function show(row) {
    watch.hidden=!row;
    if(row) {
      watch.href=row.path;
      heading.textContent='Recap is live';
    } else {
      watch.removeAttribute('href');
      heading.textContent='Coming soon after the game';
    }
  }
  async function check() {
    const fixture=slot.dataset.fixture;
    if(slot.hidden||!fixture||pending)return;
    if(fixture!==active){active=fixture;show(null);}
    pending=true;
    try {
      const response=await fetch('./desk-recaps.json',{cache:'no-cache',credentials:'same-origin'});
      if(!response.ok)return;
      const row=recapRelease(await response.json(),fixture,Date.parse(slot.dataset.startsAt),Date.now());
      if(!slot.hidden&&slot.dataset.fixture===fixture)show(row);
    } catch {} finally {pending=false;}
  }
  new MutationObserver(()=>void check()).observe(slot,{attributes:true,attributeFilter:['hidden','data-fixture']});
  setInterval(()=>void check(),45000);
  window.addEventListener('focus',()=>void check());
  void check();
})();
