(() => {
  'use strict';
  const endpoint = '/api/desk-autopilot/push', scope = '/desk-alerts/', script = '/desk-push-sw.js';
  const mounted = new WeakSet();
  let serial = 0;
  const element = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  function bell() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    path.setAttribute('d','M18.2 9a6.2 6.2 0 0 0-12.4 0c0 4.3-1.8 6-2.5 7.2a.9.9 0 0 0 .8 1.3h15.8a.9.9 0 0 0 .8-1.3c-.7-1.2-2.5-2.9-2.5-7.2ZM9.6 20a2.7 2.7 0 0 0 4.8 0');
    svg.append(path);
    return svg;
  }
  function button(cls, label, action) {
    const node = element('button', 'dt-alerts-' + cls, label);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }
  function link(label, href) {
    const a = element('a', '', label);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }
  function applicationKey(key) {
    const raw = atob(key.replace(/-/g,'+').replace(/_/g,'/'));
    if (raw.length !== 65 || raw.charCodeAt(0) !== 4) throw Error('Invalid notification key');
    return Uint8Array.from(raw, c => c.charCodeAt(0));
  }
  async function request(action, sub, cadence) {
    const options = {method:'GET', credentials:'omit', mode:'same-origin', referrerPolicy:'same-origin', cache:'no-store', redirect:'error'};
    if (action) {
      const {endpoint, keys:{p256dh, auth}} = sub.toJSON();
      options.method = 'POST';
      options.headers = {'Content-Type':'application/json', 'X-Desk-Intent':'trade-alerts'};
      options.body = JSON.stringify({action, subscription:{endpoint, keys:{p256dh,auth}}, cadence});
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const result = await fetch(endpoint, {...options,signal:controller.signal});
      if (!result.ok) throw Object.assign(Error('Alerts unavailable'),{status:result.status});
      const payload = await result.json();
      if (action && !(payload.subscribed === true && ['all','recap'].includes(payload.cadence) ||
          payload.subscribed === false && payload.cadence === null)) throw Error('Invalid alert state');
      return payload;
    } finally { clearTimeout(timer); }
  }
  // The page is outside the push-only scope. serviceWorker.ready would wait
  // for a registration controlling this page, so watch our own worker instead.
  async function registration() {
    const reg = await navigator.serviceWorker.register(script, {scope});
    if (reg.active?.state === 'activated') return reg;
    const worker = reg.installing || reg.waiting || reg.active;
    if (!worker) throw Error('Worker unavailable');
    await new Promise((resolve,reject) => {
      const timer = setTimeout(() => finish(false), 12000);
      function finish(ok) {
        clearTimeout(timer);
        worker.removeEventListener('statechange', changed);
        if (ok) resolve(); else reject(Error('Worker inactive'));
      }
      function changed() {
        if (worker.state === 'activated' || worker.state === 'redundant') finish(worker.state === 'activated');
      }
      worker.addEventListener('statechange',changed);
      changed();
    });
    return reg;
  }
  function mount(host) {
    if (!host || mounted.has(host)) return;
    mounted.add(host);
    const id = 'dt-alerts-' + (++serial);
    const open = button('open','',show), label = element('span','','Get alerts');
    open.append(bell(),label);
    open.setAttribute('aria-label','Get alerts for live paper trades');
    open.setAttribute('aria-haspopup','dialog');
    open.setAttribute('aria-controls',id);
    const panel = element('dialog','dt-alerts-dialog');
    panel.id = id;
    const head = element('div','dt-alerts-head'), title = element('h2','','Trade alerts');
    const close = button('close','×',() => panel.close());
    close.setAttribute('aria-label','Close trade alerts');
    title.id = id + '-title';
    const about = element('p','dt-alerts-about','Follow The Desk’s paper trades on this device, even when the tab is closed. Alerts can arrive late and prices can change.');
    about.id = id + '-about';
    panel.setAttribute('aria-labelledby',title.id);
    panel.setAttribute('aria-describedby',about.id);
    head.append(bell(),title,close);
    const settings = element('fieldset','dt-alerts-options');
    settings.append(element('legend','','What would you like to receive?'));
    function option(value,name,description) {
      const line = element('label'), radio = element('input'), copy = element('span');
      radio.type = 'radio';
      radio.name = id + '-cadence';
      radio.value = value;
      radio.addEventListener('change',render);
      copy.append(element('strong','',name),element('span','',description));
      line.append(radio,copy);
      settings.append(line);
      return radio;
    }
    const all = option('all','Trades and daily recap','Openings, buys, sales, settlements and the nightly recap.');
    const recap = option('recap','Daily recap only','Around 11 p.m. Pacific, including any positions still open.');
    all.checked = true;
    const status = element('p','dt-alerts-status');
    status.setAttribute('role','status');
    status.setAttribute('aria-live','polite');
    const actions = element('div','dt-alerts-actions');
    const save = button('save','Turn on alerts',subscribe);
    const test = button('test','Test notification',testNotification);
    const stop = button('stop','Turn off alerts',unsubscribe);
    const retry = button('retry','Try again',check);
    actions.append(save,test,stop,retry);
    const other = element('div','dt-alerts-links');
    other.append(link('Follow on X','https://x.com/watchthedesk'),link('Atom feed','/api/desk-autopilot/updates.atom'));
    const privacy = element('p','dt-alerts-privacy','We store this device’s push subscription and alert preference until you turn alerts off or the subscription expires.');
    panel.append(head,about,settings,status,actions,privacy,other);
    host.classList.add('dt-alerts-host');
    host.replaceChildren(open,panel);

    let reg, key, sub, saved = null, busy = false, canRetry = false, opened = false;
    let testReadyAt = 0, testTimer = null;
    function updateTest() {
      clearTimeout(testTimer);
      const seconds = Math.ceil((testReadyAt - Date.now()) / 1000);
      test.textContent = seconds > 0 ? 'Test available in ' + seconds + 's' : 'Test notification';
      test.disabled = busy || seconds > 0;
      if (!test.hidden && seconds > 0) testTimer = setTimeout(updateTest,1000);
    }
    const cadence = () => recap.checked ? 'recap' : 'all';
    function render() {
      const ready = !!key && !!reg && window.Notification?.permission !== 'denied';
      const active = !!saved && !!sub && window.Notification?.permission === 'granted';
      label.textContent = active ? 'Alerts on' : 'Get alerts';
      open.setAttribute('aria-label',active ? 'Alerts on. Manage paper trade alerts' : 'Get alerts for live paper trades');
      settings.hidden = save.hidden = !ready;
      settings.disabled = busy;
      save.textContent = active ? 'Save changes' : 'Turn on alerts';
      save.disabled = busy || (active && saved === cadence());
      stop.hidden = !sub;
      test.hidden = !active || !reg;
      retry.hidden = !canRetry;
      stop.disabled = retry.disabled = busy;
      updateTest();
    }
    function state(message, pending=false, retryable=false) {
      busy = pending;
      canRetry = retryable;
      status.textContent = message;
      render();
    }
    function show() {
      opened = true;
      if (!panel.open) panel.showModal();
      if (!busy) check();
    }
    const blocked = 'Notifications are blocked. Allow notifications for The Desk in your browser or device settings, then try again.';
    const prompt = 'Choose Turn on alerts, then allow notifications if your browser asks. You can turn them off here anytime.';
    const on = () => saved === 'recap' ? 'Daily recaps are on for this device.' : 'Trade alerts and daily recaps are on for this device.';
    async function check() {
      if (busy) return;
      const mobileApple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const installed = navigator.standalone || window.matchMedia?.('(display-mode: standalone)').matches;
      if (mobileApple && !installed) {
        state('On iPhone or iPad, open this site in Safari. Tap Share, then Add to Home Screen. Open The Desk from its new icon and choose Get alerts.');
        return;
      }
      if (!window.isSecureContext || !navigator.serviceWorker || !window.Notification || !window.PushManager ||
          typeof window.Notification.requestPermission !== 'function') {
        state('This browser can’t receive push notifications here. You can still follow every update on X or in the Atom feed.');
        return;
      }
      key = null;
      state('Checking alerts on this device…',true);
      try {
        const existing = await navigator.serviceWorker.getRegistration(scope);
        reg = existing?.scope === new URL(scope,window.location.href).href ? existing : null;
        sub = reg ? await reg.pushManager.getSubscription() : null;
        saved = null;
        if (window.Notification.permission === 'denied') return state(blocked,false,true);
        const config = await request();
        if (config.enabled !== true) return state('Browser alerts are temporarily unavailable. Follow the journal on X or in the Atom feed.',false,true);
        const publicKey = applicationKey(config.publicKey);
        reg = await registration();
        sub = await reg.pushManager.getSubscription();
        if (sub) {
          const current = await request('status',sub,cadence());
          if (current.subscribed) saved = current.cadence;
        }
        all.checked = saved !== 'recap';
        recap.checked = saved === 'recap';
        key = publicKey;
        state(saved ? on() : prompt);
      } catch { state('We couldn’t check your alert settings. Check your connection and try again.',false,true); }
    }
    async function subscribe() {
      if (busy || !key || !reg) return;
      const wanted = cadence();
      state('Saving your alert settings…',true);
      try {
        // The permission request must run directly from this button gesture.
        const permission = window.Notification.permission === 'default' ?
          await window.Notification.requestPermission() : window.Notification.permission;
        if (permission !== 'granted') return state(permission === 'denied' ? blocked : 'Permission was dismissed. Alerts are still off.',false,permission === 'denied');
        if (!sub) {
          sub = await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:key});
          testReadyAt = Date.now() + 10000;
        }
        const result = await request('subscribe',sub,wanted);
        if (!result.subscribed || result.cadence !== wanted) throw Error('Not saved');
        saved = wanted;
        state(on());
      } catch {
        state(window.Notification.permission === 'denied' ? blocked : 'We couldn’t confirm the change. Try again to check your settings.',false,true);
      }
    }
    async function unsubscribe() {
      if (busy || !sub) return;
      state('Turning off alerts…',true);
      let removed = false;
      try { removed = !(await request('unsubscribe',sub,saved || cadence())).subscribed; } catch { /* stop local delivery even when offline */ }
      if (removed) saved = null;
      try {
        if (!await sub.unsubscribe() && await reg.pushManager.getSubscription()) throw Error('Still subscribed');
        sub = saved = null;
        state(removed ? 'Alerts are off for this device.' : 'Alerts are off on this device. We couldn’t confirm removal on the server.',false,!key);
      } catch {
        state(removed ? 'Delivery is off. Try again to remove this browser’s subscription.' : 'We couldn’t turn off alerts. Try again or block notifications in your browser settings.',false,true);
      }
    }
    async function testNotification() {
      if (busy || !saved || !sub || Date.now() < testReadyAt) return;
      state('Sending a test to this device…',true);
      try {
        const result = await request('test',sub,saved);
        if (!result.subscribed || result.testAccepted !== true) throw Error('Test not accepted');
        state('Test sent. Check this device’s notifications. If it’s missing, check Focus mode.');
      } catch (error) {
        if (error.status === 425) {
          testReadyAt = Date.now() + 60000;
          return state('Your browser is still connecting. Your settings are saved. Try a test again in a minute.');
        }
        if (error.status === 404 || error.status === 410) {
          saved = null;
          try {
            if (!await sub.unsubscribe() && await reg.pushManager.getSubscription()) throw Error('Still registered');
            sub = null;
          } catch {
            key = null;
            return state('This registration expired. Turn off alerts to clear it, then try again.',false,true);
          }
          return state('This device’s registration expired. Choose Turn on alerts to reconnect.');
        }
        state(error.status === 429 ? 'One test per minute. Wait a minute, then try again.' :
          'We couldn’t send the test. Check your connection and alert settings, then try again.',false,error.status !== 429);
      }
    }
    // Restore the bell for returning subscribers. Never prompt or register on mount.
    async function restore() {
      if (window.Notification?.permission !== 'granted' || !navigator.serviceWorker) return;
      const existing = await navigator.serviceWorker.getRegistration(scope);
      if (opened || existing?.scope !== new URL(scope,window.location.href).href) return;
      const current = await existing.pushManager.getSubscription();
      if (!current || opened) return;
      existing.update?.().catch(() => {});
      const result = await request('status',current);
      if (opened || !result.subscribed) return;
      reg = existing;
      sub = current;
      saved = result.cadence;
      render();
    }
    render();
    restore().catch(() => { /* Opening settings retries the check. */ });
  }
  window.deskTradeAlerts = {mount};
})();
