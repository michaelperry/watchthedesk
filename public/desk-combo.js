// A read-only projection of Astra's published paper positions. Scenario choices stay in this tab.
(() => {
  'use strict';
  const zone = 'America/Los_Angeles';
  const model = 'gpt-6.3-astra';
  const types = { h2h: 'Straight up', spreads: 'Spread', player_prop: 'Player prop' };
  const results = { win: 'Won', loss: 'Lost', push: 'Push', void: 'Void' };
  const colors = ['#d5fa78', '#89caff', '#ffbb89', '#c6a9ff', '#78dbc5', '#ff96ae'];
  const active = new WeakMap();
  const iso = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' });
  const calendar = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const time = new Intl.DateTimeFormat('en-US', { timeZone: zone, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
  const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  function today() {
    const parts = Object.fromEntries(iso.formatToParts(new Date()).map(({ type, value }) => [type, value]));
    return parts.year + '-' + parts.month + '-' + parts.day;
  }
  const dateOK = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
  const dateLabel = d => calendar.format(new Date(d));
  const stamp = value => validTime(value) ? time.format(new Date(value)) : 'Time unavailable';
  const validTime = value => typeof value === 'string' && Number.isFinite(Date.parse(value));
  const amount = cents => dollars.format(cents / 100);
  const delta = cents => (cents > 0 ? '+' : '') + amount(cents);
  const percent = value => Number((value * 100).toFixed(1)) + '%';
  const cents = n => Math.round(n * 100);
  const hasText = s => typeof s === 'string' && s.trim().length > 0;
  const count = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
  const tone = n => n > 0 ? 'dc-up' : n < 0 ? 'dc-down' : '';
  const swatch = i => i == null ? '#70766f' : colors[i % colors.length];
  const signed = n => n > 0 ? '+' + n : String(n);
  const validResult = p => p.result == null || Object.hasOwn(results, p.result);
  function node(tag, cls = '', text = '') {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== '') el.textContent = text;
    return el;
  }
  function block(cls, ...children) {
    const el = node('div', cls);
    el.append(...children);
    return el;
  }
  function button(label, run, cls = 'dc-button') {
    const b = node('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', run);
    return b;
  }
  function metric(label, value, accent = '') {
    return block('dc-metric', node('span', 'dc-caption', label), node('strong', accent, value));
  }
  function source(p) {
    const name = hasText(p.source) ? p.source : 'Source unavailable';
    try {
      const url = new URL(p.sourceUrl);
      if (url.protocol === 'https:' && !url.username && !url.password && !url.port &&
          /(^|\.)(espn\.com|polymarket\.com)$/.test(url.hostname) && hasText(p.source)) {
        for (const key of [...url.searchParams.keys()]) {
          if (!['dates', 'limit', 'event', 'gameId'].includes(key) || !/^\d+$/.test(url.searchParams.get(key))) url.searchParams.delete(key);
        }
        url.hash = '';
        const a = node('a', 'dc-link', name + ' ↗');
        a.href = url.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        return a;
      }
    } catch { /* Attribution remains readable without a URL. */ }
    return node('span', '', name);
  }
  function label(p) {
    if (p.kind === 'player_prop') {
      const stat = p.metric.replaceAll('_', ' ');
      const positive = /^(yes|over)$/i.test(p.side);
      const comparison = p.operator === 'gte' ? (positive ? 'at least' : 'fewer than') :
        (positive ? 'over' : p.operator === 'gt' && Number.isInteger(p.line) ? 'at most' : 'under');
      return p.player + ' ' + comparison + ' ' + p.line + ' ' + stat;
    }
    if (p.kind === 'spreads') {
      const team = ['away', 'home'].includes(p.side) ? p[p.side] : p.selection;
      const line = signed(p.line);
      return team.endsWith(' ' + line) ? team : team + ' ' + line;
    }
    return p.selection;
  }
  // Each single settles to cents before it contributes to the portfolio.
  function payout(p, result) {
    if (result === 'win') return Math.round(cents(p.stake) * p.decimalPrice + 1e-8);
    if (result === 'push' || result === 'void') return cents(p.stake);
    return 0;
  }
  function validEdition(e, day) {
    if (!e || e.model !== model || e.day !== day || e.bankroll !== 100 || !Array.isArray(e.positions)
        || !validTime(e.publishedAt) || !validTime(e.capturedAt)) return false;
    let allocated = 0;
    for (const p of e.positions) {
      if (!p || !Object.hasOwn(types, p.kind) || !hasText(p.selection) || !hasText(p.home) || !hasText(p.away)
          || !validTime(p.startsAt) || !validResult(p) || !Number.isFinite(p.stake) || cents(p.stake) <= 0
          || Math.abs(p.stake * 100 - cents(p.stake)) > 1e-6 || !Number.isFinite(p.decimalPrice) || p.decimalPrice <= 1
          || !Number.isSafeInteger(payout(p, 'win')) || !Number.isFinite(p.probability) || p.probability < 0 || p.probability > 1
          || (p.kind !== 'h2h' && !Number.isFinite(p.line))
          || (p.kind === 'player_prop' && (!hasText(p.player) || !hasText(p.metric) || !/^(over|under|yes|no)$/i.test(p.side)
            || (/^(yes|no)$/i.test(p.side) && !['gt', 'gte'].includes(p.operator))))) return false;
      allocated += cents(p.stake);
    }
    return allocated <= 10000;
  }
  function total(rows, fn) { return rows.reduce((sum, row, index) => sum + fn(row, index), 0); }
  function number(i) {
    const el = node('span', 'dc-number', String(i + 1).padStart(2, '0'));
    el.style.setProperty('--dc-color', swatch(i));
    return el;
  }
  function allocation(rows, cash, cards) {
    const bar = block('dc-bar');
    bar.setAttribute('aria-hidden', 'true');
    const legend = block('dc-legend');
    function segment(i, value, text) {
      const color = swatch(i);
      const fill = node('span');
      fill.style.width = value / 100 + '%';
      fill.style.backgroundColor = color;
      bar.append(fill);
      const chip = i == null ? node('span', 'dc-key') : button('', () => {
        cards[i].focus({ preventScroll: true });
        cards[i].scrollIntoView({ block: 'start' });
      }, 'dc-key');
      chip.style.setProperty('--dc-color', color);
      chip.append(node('span', '', text), node('b', '', amount(value)));
      legend.append(chip);
    }
    rows.forEach((p, i) => segment(i, cents(p.stake), label(p)));
    if (cash) segment(null, cash, 'Cash');
    return block('dc-allocation', bar, legend);
  }
  function position(p, i) {
    const card = node('article', 'dc-position');
    card.tabIndex = -1;
    const tag = node('span', 'dc-type', types[p.kind]);
    const state = node('span', 'dc-result dc-' + (p.result || 'open'), results[p.result] || 'Open');
    const title = node('h4', 'dc-choice', label(p));
    const matchup = node('p', 'dc-sub', p.away + ' at ' + p.home + '  ·  ' + stamp(p.startsAt));
    const info = block('dc-identity', block('dc-tags', number(i), tag, state), title, matchup);
    const returned = payout(p, p.result || 'win');
    const net = returned - cents(p.stake);
    const price = p.decimalPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
    const quote = metric('Decimal price', price + '×');
    quote.title = 'Recorded price ' + p.decimalPrice;
    const stats = block('dc-pick-stats', metric('Stake', amount(cents(p.stake))), quote,
      metric(p.result ? 'Returned' : 'Win return', amount(returned)),
      metric(p.result ? 'Net' : 'Win profit', delta(net), tone(net)));
    const explain = (caption, text) => block('dc-explanation', node('strong', '', caption), node('p', '', hasText(text) ? text : 'No note recorded.'));
    const copy = block('dc-notes', explain('Astra’s read', p.reason), explain('Key risk', p.risk));
    const facts = block('dc-facts',
      node('span', '', 'Astra estimate ' + percent(p.probability) + '  ·  Break-even ' + percent(1 / p.decimalPrice)),
      block('dc-source', source(p), node('span', '', 'Quoted ' + stamp(p.sourceSeenAt))));
    card.append(block('dc-pick-head', info, stats), copy, facts);
    return card;
  }
  function scenarios(rows, cash) {
    const box = node('section', 'dc-scenarios');
    const choices = rows.map(p => p.result || 'loss');
    const controls = [];
    const output = node('output', 'dc-output');
    output.setAttribute('aria-live', 'polite');
    const update = () => {
      const gross = cash + total(rows, (p, i) => payout(p, choices[i]));
      output.replaceChildren(metric('Ending balance', amount(gross)), metric('Net change', delta(gross - 10000), tone(gross - 10000)));
      for (const { i, b, result } of controls) b.setAttribute('aria-pressed', String(choices[i] === result));
    };
    const set = result => { rows.forEach((p, i) => { if (!p.result) choices[i] = result; }); update(); };
    const presets = block('dc-tools', button('All open win', () => set('win')), button('All open lose', () => set('loss')));
    const top = block('dc-wrap', node('h3', '', 'What if the results split?'), presets);
    box.append(top, node('p', 'dc-sub', 'Try a result for each open position. These scenarios keep settled results and cash fixed. They never change the record.'));
    rows.forEach((p, i) => {
      if (p.result) return;
      const buttons = block('dc-toggle');
      buttons.setAttribute('role', 'group');
      buttons.setAttribute('aria-label', 'Hypothetical result for ' + label(p));
      for (const result of ['win', 'loss', 'push']) {
        const b = button(result === 'win' ? 'Win' : result === 'loss' ? 'Loss' : 'Refund',
          () => { choices[i] = result; update(); }, 'dc-toggle-button');
        b.dataset.outcome = result;
        controls.push({ b, i, result });
        buttons.append(b);
      }
      box.append(block('dc-scenario-row', block('dc-scenario-name', number(i), node('span', '', label(p))), buttons));
    });
    update();
    box.append(output);
    return box;
  }
  function coverage(e) {
    const box = block('dc-coverage');
    const c = { ...e.coverage?.byKind, ...e.coverage };
    if (c && ['fixtureCount', ...Object.keys(types)].every(k => Number.isSafeInteger(c[k]) && c[k] >= 0)) {
      box.append(node('p', '', 'Screened ' + count(c.fixtureCount, 'game') + '  ·  ' + c.h2h + ' straight up  ·  ' + count(c.spreads, 'spread') + '  ·  ' + count(c.player_prop, 'player prop')));
    }
    box.append(node('p', '', 'Prices captured ' + stamp(e.capturedAt) + '  ·  Published ' + stamp(e.publishedAt)));
    return box;
  }
  function published(e, journal) {
    const rows = e.positions;
    const open = rows.filter(p => !p.result);
    const settled = rows.filter(p => p.result);
    const cash = 10000 - total(rows, p => cents(p.stake));
    const locked = cash + total(settled, p => payout(p, p.result));
    const top = locked + total(open, p => payout(p, 'win'));
    const actualNet = total(settled, p => payout(p, p.result) - cents(p.stake));
    const cards = rows.map(position);
    const head = block('dc-summary');
    const stats = block('dc-overview');
    const title = journal ? 'Opening budget' : !rows.length ? 'All $100 held in cash' : !open.length ? 'Final balance' : 'Paper portfolio';
    const value = open.length ? 10000 : locked;
    const bankroll = block('dc-bank', node('span', 'dc-caption', title), node('b', '', amount(journal ? 10000 : value)));
    const games = new Set(rows.map(p => p.fixtureId || [p.home, p.away, p.startsAt].join('|'))).size;
    const subtitle = !rows.length ? 'No positions selected' : count(rows.length, 'single') + ' across ' + count(games, 'game');
    bankroll.append(node('span', 'dc-sub', subtitle));
    stats.append(bankroll);
    if (journal) {
      stats.append(metric('Opening stakes', amount(10000 - cash)), metric('Opening cash', amount(cash)));
    } else if (open.length) {
      const prefix = settled.length ? 'Open' : 'All';
      stats.append(metric('Cash held', amount(cash)), metric(prefix + ' win', amount(top), 'dc-up'), metric(prefix + ' lose', amount(locked), 'dc-down'));
    } else if (settled.length) {
      stats.append(metric('Starting balance', amount(10000)), metric('Cash held', amount(cash)), metric('Final net', delta(actualNet), tone(actualNet)));
    }
    head.append(stats, allocation(rows, cash, cards));
    if (journal) head.append(node('p', 'dc-sub', 'These are the original picks and their results if held to final. The account above includes later buys and sales.'));
    else if (rows.length) head.append(node('p', 'dc-sub', 'Each single settles separately. Balances include unallocated cash and returned stakes. A loss costs the stake. A push or void refunds it.'));
    if (settled.length && !journal) {
      const n = result => rows.filter(p => p.result === result).length;
      const record = [n('win') + ' won', n('loss') + ' lost', n('push') + ' pushed', n('void') + ' void', open.length + ' open'];
      head.append(block('dc-record', node('span', '', record.join('  ·  ')), node('b', tone(actualNet), 'Settled net ' + delta(actualNet))));
    }
    const body = block('dc-paper', head);
    if (hasText(e.summary)) body.append(block('dc-brief', node('h3', '', 'Astra’s approach'), node('p', '', e.summary)));
    body.append(coverage(e));
    if (rows.length) body.append(node('h3', 'dc-section-label', 'Position breakdown'), ...cards);
    if (open.length && !journal) body.append(scenarios(rows, cash));
    body.append(node('p', 'dc-fine', 'Paper simulation only. Model probabilities are estimates. Returns use the recorded prices, including quoted Polymarket fees where applicable. Prices may have changed.'));
    return body;
  }

  const reasons = {
    pricing_expired: 'The model price check is due for renewal. New editions are paused until the rate is verified.',
    insufficient_fixtures: 'There were too few eligible games at verified prices for a complete allocation.',
    game_started: 'A selected game began before the portfolio could be published.',
    no_markets: 'No eligible markets were available for this date.',
    no_fixtures: 'No eligible upcoming games were available.',
    no_prices: 'The desk could not verify current prices.',
    stale_prices: 'Prices expired before publication. A fresh snapshot is needed.',
    market_data_unavailable: 'The market feed did not return a verified snapshot.',
    missing_evidence: 'The available evidence did not meet the publication checks.',
    validation_failed: 'The proposed allocation failed the publication checks.',
    invalid_plan: 'The proposed allocation failed the publication checks.',
    model_unavailable: 'Astra 6.3 did not return a verified decision.',
    model_timeout: 'Astra 6.3 did not finish before the deadline.',
    paused: 'The daily simulator is paused.',
    budget_limit: 'The simulator reached its daily run limit.'
  };
  function notice(title, text) {
    const panel = block('dc-notice', node('h3', '', title), node('p', '', text));
    panel.setAttribute('role', 'status');
    return panel;
  }
  function dayFromURL() {
    const day = new URL(window.location.href).searchParams.get('astra');
    return dateOK(day) && day <= today() ? day : null;
  }
  function mount(root,journal) {
    if (active.has(root)) return active.get(root);
    let pinned = dayFromURL(), selected = pinned || today(), generation = 0, previous = '', archive = [];
    let controller, busy = false, journalDay, stopJournal;
    const heading = node('h2', 'dc-title');
    const description = node('p', 'dc-eyebrow', 'ASTRA 6.3  /  PAPER ONLY');
    const dates = node('select', 'dc-date');
    dates.setAttribute('aria-label', 'Choose an Astra portfolio date');
    const refresh = button('Refresh', () => load());
    const nav = block('dc-nav', block('', description, heading), block('dc-tools', dates, refresh));
    const content = block('dc-content');
    const error = node('p', 'dc-warning');
    error.setAttribute('role', 'status');
    root.replaceChildren(nav, error, content);
    function setDates() {
      heading.textContent = selected === today() ? 'Today’s combination' : dateLabel(selected);
      const all = [...new Set([today(), selected, ...archive])].sort().reverse();
      dates.replaceChildren(...all.map(day => {
        const option = node('option', '', (day === today() ? 'Today · ' : '') + dateLabel(day) + (journal ? ' PT' : ''));
        option.value = day;
        return option;
      }));
      dates.value = selected;
    }
    async function load() {
      const day = pinned || today();
      if(journal && journalDay!==day && window.deskTrades?.mount){
        try{stopJournal?.();stopJournal=window.deskTrades.mount(journal,day);journalDay=day;}
        catch{journal.textContent='The intraday log is temporarily unavailable.';}
      }
      const id = ++generation;
      if (day !== selected) { selected = day; previous = ''; }
      if (!previous) content.replaceChildren(notice('Checking the desk…', 'Looking for a published paper portfolio.'));
      setDates();
      busy = true;
      refresh.disabled = true;
      content.setAttribute('aria-busy', 'true');
      controller?.abort();
      const request = controller = new AbortController();
      const timeout = setTimeout(() => request.abort(), 15000);
      try {
        const response = await fetch('/api/desk-autopilot/astra?day=' + day, { cache: 'no-store', signal: request.signal });
        if (!response.ok) throw new Error('unavailable');
        const data = await response.json();
        if (id !== generation) return;
        if (!data || data.day !== day || !['published', 'held', 'pending'].includes(data.state)) throw new Error('invalid response');
        if (Array.isArray(data.archive)) archive = data.archive.filter(d => dateOK(d) && d <= today());
        setDates();
        const next = JSON.stringify([data.state, data.code, data.edition]);
        error.textContent = '';
        if (next === previous) return;
        let panel;
        if (data.state === 'published') {
          if (!validEdition(data.edition, day)) throw new Error('invalid edition');
          panel = published(data.edition, !!journalDay);
          if(journal?.dispatchEvent)journal.dispatchEvent(new CustomEvent('desk-trades-edition',{detail:data.edition}));
        } else if (data.state === 'held') {
          panel = notice('Publication on hold', Object.hasOwn(reasons, data.code) ? reasons[data.code] : 'A verified Astra portfolio is unavailable for this date. Check again later or choose a published date.');
        } else if (day !== today()) {
          panel = notice('No edition for this date', 'Choose a published date or return to today’s combination.');
        } else {
          panel = notice('Awaiting today’s combination', 'Astra’s $100 paper allocation will appear here after verification. This view checks for updates automatically.');
        }
        content.replaceChildren(panel);
        previous = next;
      } catch {
        if (id !== generation) return;
        if (previous) error.textContent = 'Refresh failed. Showing the last verified update for this date.';
        else content.replaceChildren(notice('Portfolio unavailable', 'The desk could not verify this date’s report. Refresh to retry or choose another date.'));
      } finally {
        clearTimeout(timeout);
        if (id === generation) {
          busy = false;
          refresh.disabled = false;
          content.setAttribute('aria-busy', 'false');
        }
      }
    }
    dates.addEventListener('change', () => {
      if (!dateOK(dates.value) || dates.value > today()) return;
      pinned = dates.value === today() ? null : dates.value;
      const url = new URL(window.location.href);
      url.searchParams.delete('fill');
      url.pathname = '/trades';
      url.hash = '';
      if (pinned) url.searchParams.set('astra', pinned); else url.searchParams.delete('astra');
      window.history.replaceState(window.history.state, '', url);
      error.textContent = '';
      return load();
    });
    function tick() {
      if (!root.isConnected) {
        clearInterval(timer);
        document.removeEventListener('visibilitychange', tick);
        window.removeEventListener?.('hashchange', route);
        window.removeEventListener?.('popstate', route);
        stopJournal?.(); active.delete(root);
      } else if (!document.hidden && !busy && !root.closest('[hidden]')) load();
    }
    function route() {
      const url = new URL(window.location.href);
      if (url.pathname !== '/trades' && !['#simulator','#game-room','#bets'].includes(url.hash)) return;
      pinned = dayFromURL();
      if ((pinned || today()) !== selected) load();
      else tick();
    }
    const timer = setInterval(tick, 120000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener?.('hashchange', route);
    window.addEventListener?.('popstate', route);
    const initial = load();
    active.set(root, initial);
    return initial;
  }
  window.DeskCombo = Object.freeze({ mount });
})();
