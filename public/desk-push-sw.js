// This registration is scoped to /desk-alerts/. It never handles page requests.
'use strict';
function journal(value) {
  const origin = self.location.origin;
  const path = typeof value === 'string' && value.startsWith(origin + '/') ? value.slice(origin.length) : value;
  if (path === '/trades' || path === '/#simulator') return origin + '/trades';
  const canonical = typeof path === 'string' && (path.startsWith('/?astra=') && path.endsWith('#simulator') ?
    '/trades' + path.slice(1,-10) : path);
  const match = canonical && /^\/trades\?astra=(\d{4}-\d\d-\d\d)(?:&fill=\1-[1-9]\d*)?$/.exec(canonical);
  if (match && Number.isFinite(Date.parse(match[1])) && new Date(match[1]).toISOString().slice(0, 10) === match[1]) return origin + canonical;
  // Web Push requires a visible notification even on an empty or malformed push.
  const day = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Los_Angeles', year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date());
  return origin + '/trades?astra=' + day;
}
self.addEventListener('push', event => {
  let item;
  try { item = event.data?.json(); } catch { /* use the public journal */ }
  const text = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
  const url=journal(item?.url);
  const shown=self.registration.showNotification(text(item?.title, 120) || 'The Desk · Paper trading', {
    body:text(item?.body, 400) || 'Open the journal to check the latest paper trades.',
    tag:text(item?.tag, 100) || 'desk-paper-trading',
    icon:'/share/desk-touch.png',
    data:{url}
  });
  // The live dashboard sits outside our push-only service worker scope.
  // A foreground dashboard can fetch its own fresh ledger as soon as push arrives.
  const refresh=async()=>{
    const day=/[?]astra=(\d{4}-\d\d-\d\d)/.exec(url)?.[1];
    if(!day||!self.clients.matchAll)return;
    const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const tab of tabs){
      const page=new URL(tab.url);
      if(page.origin===self.location.origin && page.pathname==='/trades')
        tab.postMessage({type:'desk-trade-update',day});
    }
  };
  event.waitUntil(Promise.all([shown,refresh().catch(()=>{})]));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(journal(event.notification.data?.url)));
});
