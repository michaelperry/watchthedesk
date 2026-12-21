// Editorial views of public filings. The board owns identity and receipt validation.
import {conviction,review,describe,describePaper,lineLink,paperBlock} from './desk-primary-calls.js?v=3';
const configuredAnchors = new Set(['grok', 'openai', 'muse', 'claude', 'neon']);
const text = value => typeof value === 'string' ? value.trim() : '';
const pregame = (stamp, now, start) => Date.parse(stamp) <= now && Date.parse(stamp) < start;
const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit'
});
const filed = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
});
function marketNote(choice, game, now, start) {
  if (!choice || !text(choice.reason) || !pregame(choice.receivedAt, now, start)) return null;
  let label;
  if (choice.kind === 'pass' && choice.team == null) label = 'Pass';
  else if ([game[0], game[2]].includes(choice.team)) {
    if (choice.kind === 'straight_up') label = choice.team + ' straight up';
    if (choice.kind === 'spread' && choice.line && Number.isFinite(choice.points)) {
      const line = choice.points > 0 ? '+' + choice.points : choice.points === 0 ? 'PK' : String(choice.points);
      label = choice.team + ' ' + line + ' against the spread';
    }
  }
  return label ? {label, reason: text(choice.reason)} : null;
}

export function buildNotes({games, roster, leagues, predictions, scoreFor, calls, finalFor, isLeader}, now = Date.now()) {
  const notes = [];
  for (const game of games) {
    const [away, awayName, home, homeName, league, , id, startsAt] = game;
    const start = Date.parse(startsAt);
    const picks = predictions(game), markets = calls(game);
    const final = finalFor?.(game);
    const voices = [];
    for (const [key, name] of roster) {
      const pick = picks[key];
      if (!configuredAnchors.has(key) || !text(pick?.reason) || ![away, home].includes(pick.winner) ||
          !pregame(pick.receivedAt, now, start) ||
          (pick.availableAt != null && !(Date.parse(pick.availableAt) <= now))) continue;
      const score = scoreFor(game, pick);
      const forecast = score && pregame(score.receivedAt, now, start)
        ? {away: score.awayScore, home: score.homeScore} : null;
      const primary = describe(game,pick,final),paper=describePaper(pick.paper);
      const confidence=conviction(pick), recap=review(game,pick,forecast?score:null,final);
      voices.push({key, name, ...(confidence?{confidence,leader:!!isLeader?.(game,key)}:{}), ...(recap?{recap}:{}), winner: pick.winner, reason: text(pick.reason), ...(primary ? {primary} : {}),
        ...(paper ? {paper} : {}),
        counter: text(pick.counterpoint), filed: pick.receivedAt, forecast,
        market: marketNote(markets[key], game, now, start)});
    }
    if (!voices.length) continue;
    const awayVotes = voices.filter(row => row.winner === away).length;
    const homeVotes = voices.length - awayVotes;
    const split = Boolean(awayVotes && homeVotes);
    const summary = split ? away + ' ' + awayVotes + ' · ' + home + ' ' + homeVotes :
      voices.length + (voices.length === 1 ? ' pick' : ' picks') + ' for ' + voices[0].winner;
    const scores = voices.filter(v => v.forecast).map(v => v.forecast.away - v.forecast.home);
    const unit = /NHL|UEFA/.test(leagues[league]) ? 'goal' : 'point';
    const wide = Math.max(...scores), narrow = Math.min(...scores);
    const by = n => (n > 0 ? away : home) + ' by ' + Math.abs(n);
    let contrast = '';
    if (scores.length > 1) {
      if (wide > 0 && narrow < 0) contrast = 'Forecasts range from ' + by(wide) + ' to ' + by(narrow) + '.';
      else if (wide !== narrow) contrast = 'Projected margin of ' + Math.min(Math.abs(wide), Math.abs(narrow)) +
        '–' + Math.max(Math.abs(wide), Math.abs(narrow)) + ' ' + unit + 's.';
      else contrast = 'All ' + scores.length + ' score forecasts have ' + by(wide) + '.';
    }
    const matchup = game[9] === 'home-vs' ? homeName + ' vs. ' + awayName :
      awayName + (game[9] === 'at' ? ' at ' : ' vs. ') + homeName;
    notes.push({id, away, home, league: leagues[league], matchup, startsAt,
      voices, awayVotes, homeVotes, split, summary, contrast});
  }
  return notes.sort((a,b) => Number(b.split) - Number(a.split) || Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

export function featuredVoice(note, index, anchor) {
  if (anchor) return note.voices.find(v => v.key === anchor);
  const minority = note.split && note.awayVotes !== note.homeVotes
    ? (note.awayVotes < note.homeVotes ? note.away : note.home) : null;
  const eligible = minority ? note.voices.filter(v => v.winner === minority) : note.voices;
  return eligible[index % eligible.length];
}

function el(tag, content, style) {
  const item = document.createElement(tag);
  if (content != null) item.textContent = content;
  if (style) item.className = 'ac-' + style;
  return item;
}
function button(label, action) {
  const item = el('button', label);
  item.type = 'button';
  item.addEventListener('click', action);
  return item;
}
function filter(label, options, action) {
  const select = el('select');
  select.setAttribute('aria-label', label);
  for (const [key, name] of options) select.add(new Option(name, key));
  select.addEventListener('change', action);
  return select;
}
function voiceBlock(note, row) {
  const block = el('div', null, 'voice');
  block.dataset.anchor = row.key;
  const line = el('div', null, 'line');
  line.append(el('strong', row.name), el('span', row.forecast
    ? note.away + ' ' + row.forecast.away + ' · ' + note.home + ' ' + row.forecast.home
    : 'Winner ' + row.winner));
  block.append(line);
  if(row.confidence)block.append(el('strong',(row.leader?'Pick of the Day · ':'')+row.confidence));
  if(row.recap)block.append(el('p',row.recap,'market'));
  if(row.paper)block.append(paperBlock(row.paper,{compact:true}));
  if (row.primary) {
    const p = row.primary;
    block.append(el('strong', [p.label,p.result].filter(Boolean).join(' · ')),
      el('p', p.reason, 'reason'), el('p', p.projection, 'market'));
    if (p.line) block.append(lineLink(p));
  }
  if (!row.primary&&row.paper)block.append(el('p','Outright projection · '+row.winner,'market'));
  if (row.primary?.reason !== row.reason) block.append(el('p', row.reason, 'reason'));
  if (row.counter) {
    const counter = el('p', null, 'counter');
    counter.append(el('strong', 'What could flip it · '), row.counter);
    block.append(counter);
  }
  if (row.market) {
    const call = el('p', null, 'market');
    call.append(el('strong', 'Market call · ' + row.market.label + ' '), row.market.reason);
    block.append(call);
  }
  const stamp = el('time', 'Filed ' + filed.format(new Date(row.filed)) + ' PT', 'filed');
  stamp.dateTime = row.filed;
  block.append(stamp);
  return block;
}
function gameCard(note, index, anchor, openGame) {
  const card = el('article', null, 'card');
  const top = el('div', null, 'top');
  const stamp = el('time', clock.format(new Date(note.startsAt)) + ' PT');
  stamp.dateTime = note.startsAt;
  top.append(el('span', note.league), stamp);
  const title = el('h3', note.matchup);
  const votes = el('p', null, 'votes');
  votes.append(el('strong', note.split ? 'Split vote' : 'Winner picks'), ' · ' + note.summary);
  card.append(top, title, votes);
  if (note.contrast) card.append(el('p', note.contrast, 'range'));
  const lead = featuredVoice(note, index, anchor);
  const block = voiceBlock(note, lead);
  card.append(block);
  const rest = note.voices.filter(row => row !== lead);
  const details = el('details');
  const action = rest.length ? 'Compare all ' + note.voices.length : 'Read full pick';
  const summary = el('summary', action);
  details.append(summary);
  if (rest.length) details.append(...rest.map(row => voiceBlock(note, row)));
  details.addEventListener('toggle', () => {
    summary.textContent = details.open ? 'Show less' : action;
  });
  const jump = button('Game board ↘', () => openGame(note.id));
  jump.className = 'ac-jump';
  jump.setAttribute('aria-label', 'Open ' + note.matchup + ' on the game board');
  card.append(details, jump);
  return card;
}

export function mountNotes(root, source) {
  let previous = '', previousDay;
  const compact = matchMedia('(max-width: 660px)'), medium = matchMedia('(max-width: 960px)');
  const size = () => compact.matches ? 1 : medium.matches ? 2 : 3;
  let rows = [], page = 0, openGame;
  const header = el('div', null, 'header'), heading = el('div', null, 'heading');
  const title = el('h2', 'Anchor notes');
  title.id = 'commentary-title';
  const tally = el('p', null, 'tally');
  heading.append(title, tally);
  const controls = el('div', null, 'controls');
  const reset = () => { page = 0; paint(); };
  const league = filter('League for Anchor notes', [['', 'All leagues']], reset);
  const anchor = filter('Featured Anchor', [['', 'All Anchors'], ...source.roster.filter(([k]) => configuredAnchors.has(k))], reset);
  const split = button('Split votes', () => {
    split.setAttribute('aria-pressed', String(split.getAttribute('aria-pressed') !== 'true'));
    reset();
  });
  split.setAttribute('aria-pressed', 'false');
  controls.append(league, anchor, split);
  const pager = el('div', null, 'pager');
  const status = el('span');
  status.setAttribute('role', 'status');
  const prev = button('←', () => { page--; paint(); });
  const next = button('→', () => { page++; paint(); });
  prev.setAttribute('aria-label', 'Previous matchups');
  next.setAttribute('aria-label', 'Next matchups');
  pager.append(prev, status, next);
  header.append(heading, controls, pager);
  const cards = el('div', null, 'cards');
  const footer = el('p', null, 'footer');
  const link = el('a', 'See Live Trades →');
  link.href = '/trades';
  const disclosure = el('span');
  footer.append(disclosure, link);
  root.replaceChildren(header, cards, footer);
  function paint() {
    const filtered = rows.filter(n => (!league.value || n.league === league.value) &&
      (!anchor.value || n.voices.some(v => v.key === anchor.value)) &&
      (split.getAttribute('aria-pressed') !== 'true' || n.split));
    const count = filtered.length, step = size(), pages = Math.max(1, Math.ceil(count / step));
    page = (page + pages) % pages;
    const start = page * step;
    cards.replaceChildren(...filtered.slice(start, start + step).map((n,i) =>
      gameCard(n, start + i, anchor.value, openGame)));
    if (!count) {
      const info = el('p', 'No matching notes. ', 'empty');
      info.append(button('Clear filters', () => {
        league.value = anchor.value = '';
        split.setAttribute('aria-pressed', 'false');
        reset();
        league.focus();
      }));
      cards.append(info);
    }
    status.textContent = count ? (step === 1 ? start + 1 : (start + 1) + '–' + Math.min(start + step, count)) + ' of ' + count : '0 games';
    prev.disabled = next.disabled = pages === 1;
  }
  compact.addEventListener('change', reset);
  medium.addEventListener('change', reset);
  return data => {
    const fresh = buildNotes(data);
    const signature = JSON.stringify([data.day, fresh]);
    if (signature === previous) return;
    previous = signature;
    if (data.day !== previousDay) {
      page = 0;
      anchor.value = '';
      split.setAttribute('aria-pressed', 'false');
      league.value = '';
      previousDay = data.day;
    }
    rows = fresh;
    openGame = data.openGame;
    root.hidden = !rows.length;
    if (!rows.length) { cards.replaceChildren(); return; }
    const before = league.value;
    const leagues = [...new Set(rows.map(n => n.league))];
    league.replaceChildren(new Option('All leagues', ''), ...leagues.map(name => new Option(name, name)));
    if (leagues.includes(before)) league.value = before;
    const all = rows.flatMap(n => n.voices);
    const votes = all.length;
    disclosure.textContent = all.some(v => v.market) ?
      'Scores are forecasts. Market calls are shown separately.' :
      'These are game forecasts. No separate market calls were filed for these picks.';
    tally.textContent = votes + ' pregame ' + (votes === 1 ? 'pick' : 'picks') + ' · ' +
      rows.length + (rows.length === 1 ? ' game' : ' games');
    paint();
  };
}

if (typeof window !== 'undefined') {
  let update;
  window.deskCommentary = data => {
    const root = document.querySelector('#anchor-commentary');
    if (!root) return;
    update ??= mountNotes(root, data);
    update(data);
  };
}
