/* A presentation layer over the existing, verified standings. No second scoring feed. */
(() => {
  'use strict';
  const pages = [
    ['markets', 'market-call-title', 'Paper ROI & picks', 'Favorites, underdogs, spreads, props and Polymarket'],
    ['simulation', 'paper-score-title', '$10 simulation', 'How winner picks performed at saved prices'],
    ['accuracy', 'forecast-score-title', 'Score accuracy', 'Exact scores and average miss by league'],
    ['method', 'track-rules-title', 'How we keep score', 'Grading rules and result sources']
  ];
  const byId = id => document.getElementById(id);
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const plural = (n, word) => n.toLocaleString('en-US') + ' ' + word + (n === 1 ? '' : 's');
  function readRows(body) {
    return Array.from(body.rows, row => {
      const [anchor, rate, record, graded, pending] = row.cells;
      const count = Number(graded.textContent);
      const wins = Number(record.textContent.split(/[–-]/)[0]);
      const ratio = count > 0 && Number.isFinite(wins) ? wins / count : null;
      // Use the exact ratio for ties. Two rounded percentages can look identical.
      if (ratio !== null) rate.style.setProperty('--rv-pct', (100 * ratio) + '%');
      const button = anchor.querySelector('button');
      if (button) button.setAttribute('aria-description', 'Opens the all-time winner record.');
      return {name: anchor.textContent.trim(), label: rate.textContent, count, ratio, pending: Number(pending.textContent)};
    });
  }

  function mount() {
    const root = byId('scoreboard'), sports = byId('track-sports-record'), title = byId('track-record');
    if (!root || !sports || !title) return;
    const header = title.parentElement, standings = sports.querySelector('.track-standings');
    const explore = sports.querySelector('.track-details'), sectionTitle = byId('track-details-title');
    const archiveLink = sports.querySelector('.track-archive-link');
    const periods = [
      {id: 'all', label: 'All Time', body: byId('score-rows')},
      {id: 'today', label: 'Today', body: byId('today-score-rows')}
    ];
    const parts = pages.map(([key, id, label, hint]) => {
      const original = byId(id)?.closest('details');
      return {key, id, label, hint, body: original?.querySelector('.track-detail-body')};
    });
    if (!standings || !explore || !sectionTitle || !archiveLink ||
        parts.some(p => !p.body) || periods.some(p => !p.body?.closest('section'))) return;

    const back = make('a', 'rv-back', '← Track Record');
    back.href = '#track-record';
    back.dataset.backToRecord = '';
    back.hidden = true;
    header.prepend(back);
    const rankings = byId('agent-rankings');
    const dashboard = make('div', 'rv-dashboard');
    const side = make('div', 'rv-side');
    const tabs = make('div', 'rv-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Winner picks by period');
    const summary = make('div', 'rv-summary');
    const headline = make('p', 'rv-lead'), caption = make('p', 'rv-meta');
    summary.setAttribute('role', 'status');
    summary.setAttribute('aria-atomic', 'true');
    summary.append(headline, caption);
    standings.prepend(make('h3', 'rv-outcome-title', 'Outright winner accuracy'), tabs, summary);
    let selected = 0, route = '';
    function updateStandings() {
      for (const [i, p] of periods.entries()) {
        p.button.tabIndex = i === selected ? 0 : -1;
        p.button.setAttribute('aria-selected', String(i === selected));
        p.panel.hidden = i !== selected;
      }
      const rows = readRows(periods[selected].body);
      const ranked = rows.filter(r => r.ratio !== null);
      const count = ranked.reduce((sum, r) => sum + r.count, 0);
      const pending = rows.reduce((sum, r) => sum + r.pending, 0);
      const date = selected ? byId('today-score-date')?.textContent : '';
      let heading, context;
      if (ranked.length) {
        const first = ranked[0], tied = ranked.filter(r => r.ratio === first.ratio);
        heading = tied.length === 1 ? first.name + ' leads at ' + first.label
          : plural(tied.length, 'Anchor') + ' tied at ' + first.label;
        context = plural(count, 'graded winner pick') + ' across ' + plural(ranked.length, 'Anchor');
      } else {
        heading = pending ? plural(pending, 'pending pick') : 'No winner picks yet';
        context = pending ? 'Win rates appear after the first verified result.' : 'Published picks will appear here.';
      }
      const meta = (date ? date + ' · ' : '') + context;
      if (headline.textContent !== heading) headline.textContent = heading;
      if (caption.textContent !== meta) caption.textContent = meta;
      standings.dataset.ungraded = String(!ranked.length);
    }
    function select(index) {
      selected = index;
      updateStandings();
      periods[selected].button.focus({preventScroll: true});
    }
    periods.forEach((p, i) => {
      const button = make('button', 'rv-tab', p.label);
      button.type = 'button';
      button.id = 'rv-tab-' + p.id;
      button.setAttribute('role', 'tab');
      p.button = button;
      p.panel = p.body.closest('section');
      p.panel.id = 'rv-panel-' + p.id;
      p.panel.setAttribute('role', 'tabpanel');
      p.panel.setAttribute('aria-labelledby', button.id);
      button.setAttribute('aria-controls', p.panel.id);
      button.addEventListener('click', () => select(i));
      button.addEventListener('keydown', event => {
        if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        select(event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - i);
      });
      tabs.append(button);
    });

    // Move the original nodes, preserving select values, handlers, table IDs and live updates.
    const links = make('nav', 'rv-links');
    links.setAttribute('aria-labelledby', sectionTitle.id);
    const spread = byId('spread-record');
    for (const part of parts) {
      const link = make('a', 'rv-link');
      link.href = '#track-record/' + part.key;
      link.dataset.recordDetail = part.key;
      link.append(make('strong', '', part.label), make('span', '', part.hint));
      links.append(link);
      const page = make('section', 'rv-page');
      page.dataset.recordPage = part.key;
      page.hidden = true;
      page.setAttribute('aria-labelledby', title.id);
      page.append(part.body);
      if (part.key === 'markets' && spread) {
        const lines = make('section', 'rv-lines');
        lines.id = spread.id;
        lines.hidden = spread.hidden;
        const heading = make('h2', '', 'Against the spread');
        heading.id = 'spread-record-title';
        lines.setAttribute('aria-labelledby', heading.id);
        lines.append(heading, spread.querySelector('.track-detail-body'));
        page.append(lines);
      }
      if (part.key === 'method') {
        const note = make('p', 'score-note', 'Each Anchor gets one result per published winner pick. Several Anchors can pick the same game. Their totals differ because they do not always cover the same games.');
        const context = make('p', 'score-note', 'The leaderboard combines sports and model versions. Dot’s all-time record includes four earlier NFL picks. Score forecasts, spreads and simulated returns are graded separately.');
        part.body.prepend(note);
        part.body.append(context);
      }
      part.page = page;
    }
    sectionTitle.textContent = 'Explore results';
    explore.replaceChildren(sectionTitle, links);
    side.append(explore, archiveLink);
    dashboard.append(standings, side);
    sports.append(dashboard, ...parts.map(p => p.page));
    root.classList.add('rv-ready');
    return function renderView() {
      if (root.hidden || sports.hidden) { route = ''; return; }
      const hash = window.location.hash;
      if (hash === '#subscribe') return;
      const archived = !byId('desk-archive')?.hidden && !!byId('desk-archive');
      const detail = parts.find(p => hash === '#track-record/' + p.key);
      const next = archived ? 'archive' : detail?.key || 'main';
      dashboard.hidden = !!detail || archived;
      if (rankings) rankings.hidden = archived || (!!detail && detail.key !== 'markets');
      back.hidden = !detail && !archived;
      for (const p of parts) p.page.hidden = archived || p !== detail;
      if (!dashboard.hidden) updateStandings();
      if (detail) document.title = detail.label + ' | The Desk';
      if (next === route) return;
      route = next;
      title.textContent = archived ? 'Track Record' : detail?.label || 'Track Record';
      if (!archived) {
        title.focus({preventScroll:true});
        header.scrollIntoView({block:'start'});
      }
    };
  }
  let view;
  function render() { view ||= mount(); view?.(); }
  window.deskRecordView = {render};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render, {once:true});
  else render();
})();
