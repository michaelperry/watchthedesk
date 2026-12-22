import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../public/desk-combo.js', import.meta.url), 'utf8');
const day = '2026-12-16', earlier = '2026-12-15', date = '2026-12-16T18:00:00Z';
const fixture = {
  fixtureId: 'a', away: 'Otters', home: 'Tigers', startsAt: '2026-12-16T23:00:00Z',
  selection: 'Otters', decimalPrice: 2.25, kind: 'h2h', side: 'away', stake: 40, probability: 0.49,
  source: 'Sports feed', sourceUrl: 'https://www.espn.com/fixture', sourceSeenAt: date,
  reason: 'A stronger road record against similar teams.', risk: 'The starting lineup is still uncertain.'
};
function report(selected = day) {
  return {
    day: selected, state: 'published', archive: [earlier, day],
    edition: {
      day: selected, model: 'gpt-6.3-astra', capturedAt: date, publishedAt: date, bankroll: 100,
      summary: 'Three independent positions with a cash reserve.', coverage: { h2h: 4, spreads: 3, player_prop: 2, fixtureCount: 5 },
      positions: [
        { ...fixture },
        { ...fixture, fixtureId: 'b', away: 'Stars', home: 'Cats', selection: 'Cats', side: 'home', line: 2.5, kind: 'spreads', stake: 30, decimalPrice: 1.95 },
        { ...fixture, fixtureId: 'c', away: 'Eagles', home: 'Jays', player: 'Taylor North', metric: 'points', line: 12.5, selection: 'Over', side: 'over', kind: 'player_prop', stake: 15, decimalPrice: 1.9 }
      ]
    }
  };
}
class Element {
  constructor(tag) {
    this.tag = tag; this.children = []; this.text = ''; this.attrs = {}; this.handlers = {};
    this.style = { setProperty() {} }; this.className = ''; this.dataset = {}; this.isConnected = true;
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.text = ''; this.children = children; }
  set textContent(v) { this.replaceChildren(); this.text = v; }
  get textContent() { return [this.text, ...this.children.map(child => child.textContent)].filter(Boolean).join(' '); }
  set innerHTML(_) { assert.fail('Untrusted HTML'); }
  setAttribute(key, value) { this.attrs[key] = value; }
  addEventListener(key, handler) { this.handlers[key] = handler; }
  closest() { return null; }
}
const descendants = el => el.children.flatMap(c => [c, ...descendants(c)]);
const cls = (el, name) => descendants(el).filter(n => n.className.split(' ').includes('dc-' + name));
const find = (el, name) => cls(el, name)[0];
const click = (el, text) => descendants(el).find(n => n.tag === 'button' && n.textContent === text).handlers.click();
function testView(get, search = '') {
  const root = new Element('section');
  const calls = [];
  let tick, now = Date.parse(date);
  const document = { createElement: tag => new Element(tag), addEventListener() {}, removeEventListener() {} };
  const window = {
    location: { href: 'https://desk.example/' + search + '#simulator' },
    history: { replaceState(_, __, url) { window.location.href = String(url); } }
  };
  const fetch = async (url, options) => {
    calls.push({ url, options });
    const value = await get(url.slice(-10));
    return { ok: !!value, json: () => value };
  };
  class Clock extends Date { constructor(...args) { super(...(args.length ? args : [now])); } }
  runInNewContext(script, { Date: Clock, URL, document, window, fetch, AbortController, setTimeout, clearTimeout, setInterval(fn) { tick = fn; }, clearInterval() {} });
  return { root, mount: journal => window.DeskCombo.mount(root,journal), window, calls, tick: () => tick(), time(t) { now = Date.parse(t); } };
}

test('the live journal takes over scenarios and rolls once to a separate Pacific book', async () => {
  const v=testView(d=>d===day?report():{day:d,state:'pending'}),mounted=[],stopped=[];
  v.window.deskTrades={mount:(_,d)=>{mounted.push(d);return ()=>stopped.push(d);}};
  await v.mount(new Element('section'));
  assert.match(v.root.textContent,/Opening budget \$100.00.*Opening stakes \$85.00 Opening cash \$15.00/);
  assert.equal(cls(v.root,'scenarios').length,0);
  v.time('2026-12-17T07:59:00Z');v.tick();await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(mounted,[day]);
  v.time('2026-12-17T08:00:00Z');v.tick();await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(mounted,[day,'2026-12-17']);assert.deepEqual(stopped,[day]);
  assert.match(v.root.textContent,/Awaiting today/);assert.doesNotMatch(v.root.textContent,/Otters|Opening stakes/);
});

test('single positions show exact lines, quote times, risk, model odds, cash and independent payouts', async () => {
  const view = testView(report), { root } = view;
  await view.mount();
  await view.mount();
  assert.equal(view.calls.length, 1);
  assert.equal(view.calls[0].url, '/api/desk-autopilot/astra?day=' + day);
  assert.equal(view.calls[0].options.cache, 'no-store');
  assert.equal(view.calls[0].options.method, undefined);
  assert.deepEqual(cls(root, 'choice').map(x => x.textContent), ['Otters', 'Cats +2.5', 'Taylor North over 12.5 points']);
  assert.deepEqual(find(root, 'bar').children.map(x => x.style.width), ['40%', '30%', '15%', '15%']);
  assert.match(find(root, 'overview').textContent, /\$100.00 3 singles across 3 games Cash held \$15.00 All win \$192.00 All lose \$15.00/);
  assert.match(find(root, 'position').textContent, /Win return \$90.00 Win profit \+\$50.00/);
  assert.match(root.textContent, /Astra estimate 49%.*Break-even 44.4%/);
  assert.match(root.textContent, /Quoted Dec 16, 10:00 AM PST/);
  assert.match(root.textContent, /Screened 5 games.*4 straight up.*3 spreads.*2 player props/);
  assert.equal(find(root, 'link').href, fixture.sourceUrl);
  assert.equal(find(root, 'link').rel, 'noopener noreferrer');
  assert.match(root.textContent, /starting lineup/);
  assert.ok(!root.textContent.includes('parlay'));
});

test('what-if edits never write, preserve actual results and round each single to cents', async () => {
  const r = report(), rows = r.edition.positions;
  rows[0].result = 'loss';
  rows[2].decimalPrice = 1.911;
  const { root, mount, calls } = testView(() => r);
  await mount();
  assert.equal(cls(root, 'toggle').length, 2);
  assert.match(find(root, 'record').textContent, /1 lost.*2 open Settled net -\$40.00/);
  assert.match(find(root, 'output').textContent, /\$15.00.*-\$85.00/);
  click(root, 'All open win');
  assert.match(find(root, 'output').textContent, /\$102.17.*\+\$2.17/);
  click(find(root, 'toggle'), 'Refund');
  assert.match(find(root, 'output').textContent, /\$73.67.*-\$26.33/);
  assert.equal(cls(root, 'toggle-button')[2].attrs['aria-pressed'], 'true');
  await click(root, 'Refresh');
  assert.match(find(root, 'output').textContent, /\$73.67/);
  click(root, 'All open lose');
  assert.match(find(root, 'output').textContent, /\$15.00/);
  assert.equal(calls.length, 2);
  assert.equal(rows[1].result, undefined);
});

test('settlements lock the final balance and a published pass keeps all cash', async () => {
  const r = report();
  r.edition.positions.forEach((p, i) => { p.result = ['win', 'push', 'void'][i]; });
  const { root, mount } = testView(() => r);
  await mount();
  assert.match(find(root, 'overview').textContent, /Final balance \$150.00.*Final net \+\$50.00/);
  assert.match(find(root, 'record').textContent, /1 won.*1 pushed.*1 void.*0 open/);
  assert.equal(cls(root, 'scenarios').length, 0);
  r.edition.positions = [];
  r.edition.summary = 'No verified edge.';
  await click(root, 'Refresh');
  assert.match(root.textContent, /All \$100 held in cash.*No positions selected.*No verified edge/);
  assert.equal(cls(root, 'record').length, 0);
});

test('contract Yes and No preserve strict or inclusive player thresholds in the visible label', async () => {
  const data = report(), prop = data.edition.positions[2];
  prop.side = 'yes'; prop.operator = 'gt';
  const view = testView(() => data);
  await view.mount();
  assert.match(view.root.textContent, /Taylor North over 12.5 points/);
  prop.side = 'no'; prop.line = 2; prop.operator = 'gte';
  await click(view.root, 'Refresh');
  assert.match(view.root.textContent, /Taylor North fewer than 2 points/);
  prop.operator = 'gt';
  await click(view.root, 'Refresh');
  assert.match(view.root.textContent, /Taylor North at most 2 points/);
});

test('only verified Astra data renders, with no raw errors or HTML from the API', async () => {
  for (const edit of [
    x => { x.day = earlier; }, x => { x.edition.day = earlier; }, x => { x.edition.model = 'other'; },
    x => { x.edition.bankroll = 250; }, x => { x.edition.positions[0].stake = 60; },
    x => { x.edition.positions[1].line = null; }, x => { x.edition.positions[0].result = 'pending-settlement'; },
    x => { x.edition.positions[2].probability = 101; }, x => { x.edition.positions[0].decimalPrice = 0; }
  ]) {
    const r = report(); edit(r);
    const { root, mount } = testView(() => r);
    await mount();
    assert.match(root.textContent, /Portfolio unavailable/);
    assert.equal(cls(root, 'paper').length, 0);
  }
  const r = report();
  r.edition.positions[0].sourceUrl = 'javascript:alert(1)';
  r.edition.summary = '<img onerror="alert(1)">';
  const { root, mount } = testView(() => r);
  await mount();
  assert.equal(cls(root, 'link').length, 2);
  assert.match(root.textContent, /<img onerror/);
  r.state = 'held';
  r.code = 'unpublished-sensitive-text';
  await click(root, 'Refresh');
  assert.match(root.textContent, /Publication on hold/);
  assert.doesNotMatch(root.textContent, /sensitive|\$100|<img/);
  r.code = 'stale_prices';
  await click(root, 'Refresh');
  assert.match(root.textContent, /Prices expired/);
});

test('explicit archive dates, stale requests and refresh failures cannot relabel old data as today', async () => {
  let defer, delayed = false;
  const view = testView(d => delayed && d === earlier ? new Promise(resolve => { defer = resolve; }) : report(d), '?astra=' + earlier);
  const { root } = view;
  await view.mount();
  assert.equal(view.calls[0].url.slice(-10), earlier);
  const date = find(root, 'date');
  delayed = true;
  const old = click(root, 'Refresh');
  date.value = day;
  await date.handlers.change();
  assert.equal(view.window.location.href, 'https://desk.example/trades');
  defer({ day: earlier, state: 'held' });
  await old;
  assert.match(root.textContent, /Today’s combination.*Otters/);
  date.value = earlier;
  const next = date.handlers.change();
  assert.doesNotMatch(root.textContent, /Otters/);
  defer(null);
  await next;
  assert.match(root.textContent, /Portfolio unavailable/);
  assert.doesNotMatch(root.textContent, /Otters/);
});

test('Pacific day rollover and missing responses never manufacture a portfolio', async () => {
  const view = testView(d => ({ day: d, state: 'pending', archive: [earlier, '2026-02-31', 'bad', '2050-01-01'] }));
  view.time('2026-12-17T07:59:00Z');
  await view.mount();
  assert.match(view.root.textContent, /Awaiting today/);
  assert.equal(find(view.root, 'date').children.length, 2);
  assert.equal(cls(view.root, 'paper').length, 0);
  view.time('2026-12-17T08:01:00Z');
  view.tick();
  assert.equal(view.calls.at(-1).url.slice(-10), '2026-12-17');
});

test('a failed refresh preserves a labeled same-day snapshot until the feed recovers', async () => {
  let data = report();
  const view = testView(() => data);
  await view.mount();
  data = null;
  await click(view.root, 'Refresh');
  assert.match(view.root.textContent, /Refresh failed.*Otters/);
  data = report();
  data.edition.positions[2].result = 'loss';
  await click(view.root, 'Refresh');
  assert.doesNotMatch(view.root.textContent, /Refresh failed/);
  assert.match(view.root.textContent, /1 lost/);
});

test('legitimate feed links preserve fixture filters and omit credentials, unrelated sites, and fragments', async () => {
  const r = report();
  r.edition.positions[0].sourceUrl = 'https://site.api.espn.com/game?dates=20261216&apiKey=private#private';
  r.edition.positions[1].sourceUrl = 'https://espn.com.example.invalid/quote';
  r.edition.positions[2].sourceUrl = 'https://polymarket.com/event/a?token=private';
  r.edition.coverage = { fixtureCount: 5, byKind: { h2h: 4, spreads: 3, player_prop: 2 } };
  const view = testView(() => r);
  await view.mount();
  assert.deepEqual(cls(view.root, 'link').map(a => a.href), [
    'https://site.api.espn.com/game?dates=20261216', 'https://polymarket.com/event/a'
  ]);
  assert.match(view.root.textContent, /Screened 5 games/);
});

// Optional local Chrome integration. All assets and API responses are intercepted in memory.
if (process.env.DESK_TEST_PLAYWRIGHT) {
  test('responsive simulator integrates with the real daily mount and stays read-only', async () => {
    const { chromium } = await import(process.env.DESK_TEST_PLAYWRIGHT);
    const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-networking'] });
    try {
      const index = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
      const styles = index.match(/<link rel="stylesheet" href="\.\/desk[^"]+">/g).join('\n');
      const html = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">' +
        styles + (styles.includes('desk-combo.css') ? '' : '<link rel="stylesheet" href="/desk-combo.css">') +
        '<main class="shell" id="board"><section id="simulator" class="gr"></section></main>' +
        '<script src="/desk-combo.js"></script><script src="/desk-daily.js"></script>';
      for (const width of [1280, 820, 390, 320]) {
        const page = await browser.newPage({ viewport: { width, height: 880 }, timezoneId: 'America/Los_Angeles' });
        page.setDefaultTimeout(5000);
        const errors = [], requests = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.clock.setFixedTime(new Date(date));
        await page.route('**/*', async route => {
          const req = route.request(), url = new URL(req.url());
          if (url.origin !== 'https://desk.test') return route.abort();
          if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
          if (url.pathname === '/api/desk-autopilot/astra') {
            requests.push(req.method());
            const data = report(url.searchParams.get('day'));
            data.edition.positions[2].player = 'Taylor North-Robinson';
            return route.fulfill({ json: data });
          }
          if (/^\/desk[-a-z0-9]*\.(css|js)$/.test(url.pathname)) {
            const body = readFileSync(new URL('../public' + url.pathname, import.meta.url));
            return route.fulfill({ contentType: url.pathname.endsWith('.js') ? 'text/javascript' : 'text/css', body });
          }
          return route.fulfill({ status: 404, json: {} });
        });
        await page.goto('https://desk.test/#simulator');
        const root = page.locator('#desk-combo-root');
        await root.locator('.dc-paper').waitFor();
        assert.equal(await root.locator('.dc-position').count(), 3);
        assert.equal(await page.locator('.dd-reports').getAttribute('open'), null);
        assert.equal(await root.evaluate(el => el.scrollWidth <= el.clientWidth + 1), true, 'overflow at ' + width);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, 'page overflow at ' + width);
        assert.equal(await root.locator('.dc-pick-stats').first().evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), width <= 390 ? 2 : 4);
        await root.locator('button.dc-key').last().click();
        assert.equal(await page.evaluate(() => document.activeElement.className), 'dc-position');
        await root.getByRole('button', { name: 'All open win' }).click();
        await root.locator('.dc-toggle').first().getByRole('button', { name: 'Loss' }).click();
        assert.match(await root.locator('output').innerText(), /\$102.00/);
        await root.locator('select').selectOption(earlier);
        await root.locator('h2').filter({ hasText: 'Dec 15' }).waitFor();
        await root.locator('.dc-paper').waitFor();
        assert.deepEqual(requests, ['GET', 'GET']);
        assert.deepEqual(errors, []);
        await page.close();
      }
    } finally { await browser.close(); }
  });
}
