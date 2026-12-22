import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import { subscriptionRoute } from '../worker/subscriptions.mjs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const script = read('public/desk-subscribe.js');
const site = 'https://watchthedesk.com';
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Los_Angeles' }).format(new Date());
const address = 'Reader+Waitlist@example.invalid';
const saved = { ok: true, status: 'saved_no_email', message: 'Saved. No email was sent.' };

function database(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  for (const migration of ['0000_closed_aqueduct','0001_dapper_mathemanic','0012_growth_metrics','0015_growth_new_contact']) {
    db.exec(read('drizzle/' + migration + '.sql'));
  }
  const DB = {
    prepare(sql) {
      const stmt = db.prepare(sql);
      const bind = (...args) => ({ bind, async run() { return { success: true, meta: stmt.run(...args) }; } });
      return bind();
    },
    async batch(batch) {
      db.exec('BEGIN');
      try {
        const rows = [];
        for (const stmt of batch) rows.push(await stmt.run());
        db.exec('COMMIT');
        return rows;
      } catch (error) { db.exec('ROLLBACK'); throw error; }
    },
  };
  const post = (url, init) => subscriptionRoute(new Request(url, {
    ...init, headers: { ...init.headers, Origin: site, 'Sec-Fetch-Site': 'same-origin' },
  }), { DB });
  return { db, post };
}

function render({ invite = false, post = async () => Response.json(saved), metrics } = {}) {
  const requests = [];
  const events = () => ({
    hooks: {}, attrs: {},
    addEventListener(key, listener) { this.hooks[key] = listener; },
    setAttribute(key, value) { this.attrs[key] = value; },
    removeAttribute(key) { delete this.attrs[key]; },
  });
  const email = { ...events(), value: address, validity: { valid: true }, focus() { this.focused = true; } };
  const fields = { email, preference: { value: 'all' }, website: { value: '' } };
  if (!invite) fields.episode = { value: '', disabled: true };
  const button = { disabled: false }, status = { textContent: '' }, title = { textContent: 'New episode waitlist' };
  const option = { hidden: true }, future = invite ? null : { ...events(), checked: false };
  const form = {
    ...events(), action: site + '/api/subscribe', elements: fields,
    querySelector(key) {
      return ({ 'button[type=submit]': button, '[role=status]': status, '.desk-subscribe-choice': option, '#subscribe-future': future })[key];
    },
    reset() { email.value = ''; if (future) future.checked = false; },
  };
  const document = {
    ...events(),
    querySelector(key) {
      return ({ '#subscribe form': invite ? null : form, '#subscribe-title': title, '[data-desk-growth="episode"] form': invite ? form : null })[key];
    },
  };
  const fetch = async (url, init) => { requests.push(init); return post(url, init); };
  const window = { ...events(), fetch, deskMetrics: metrics, location: { hash: '#subscribe' }, AbortSignal };
  runInNewContext(script, { document, window, fetch, URLSearchParams, FormData: function (source) {
    assert.equal(source, form);
    return Object.entries(fields).filter(([, input]) => !input.disabled).map(([key, input]) => [key, input.value]);
  } });
  return {
    window, document, email, fields, button, status, title, option, future, form, requests,
    type(value) { email.value = value; email.hooks.input(); },
    click(day, extras = {}) {
      document.hooks.click({ ...extras, target: { closest: () => ({ dataset: day ? { subscribeEpisode: day } : { subscribeReset: '' } }) } });
    },
    submit() { return form.hooks.submit({ preventDefault() {} }); },
  };
}

test('board, archive and video signups use one worker, preserve attribution and dedupe without sending', async t => {
  const { db, post } = database(t);
  const attribution = { visit: crypto.randomUUID(), page: 'subscribe', landing: 'home', source: 'instagram',
    medium: 'organic_social', campaign: 'lakers_wolves_1216', content: 'story_link' };
  const metrics = { signupHeaders: () => ({ 'X-Desk-Metrics': JSON.stringify(attribution) }) };
  const board = render({ post, metrics });
  const invite = render({ post, metrics, invite: true });
  for (const ui of [board, invite]) {
    ui.type(ui === board ? address : '  ' + address.toUpperCase() + ' ');
    await ui.submit();
    assert.match(ui.status.textContent, /saved.*no email was sent/i);
    assert.equal(ui.email.value, '');
    assert.equal(ui.button.disabled, false);
    const init = ui.requests[0];
    assert.equal(init.mode, 'same-origin');
    assert.equal(init.referrerPolicy, 'strict-origin');
    assert.equal(init.redirect, 'error');
    assert.equal(init.body.get('preference'), 'all');
    assert.equal(init.body.has('episode'), false);
    assert.deepEqual(JSON.parse(init.headers['X-Desk-Metrics']), attribution);
    assert.equal(init.signal instanceof AbortSignal, true);
  }
  assert.equal(board.status.textContent, invite.status.textContent);
  const rows = db.prepare('SELECT * FROM email_subscribers').all();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].email, address.toLowerCase());
  assert.equal(rows[0].status, 'pending');
  assert.equal(db.prepare('SELECT count(*) n FROM email_outbox').get().n, 0);
  const events = db.prepare('SELECT * FROM desk_growth_events').all();
  assert.equal(events.length, 1);
  assert.equal(events[0].new_contact, 1);
  assert.equal(events[0].source, attribution.source);
  assert.equal(events[0].campaign, attribution.campaign);
  assert.doesNotMatch(JSON.stringify(events), /example\.invalid/);
});

test('specific episode, explicit future consent and generic CTA are isolated across navigation and dialog moves', async t => {
  const { db, post } = database(t);
  const ui = render({ post });
  const day = today();
  ui.click(day);
  assert.match(ui.title.textContent, /this episode/);
  assert.equal(ui.option.hidden, false);
  assert.equal(ui.fields.preference.value, 'next');
  await ui.submit();
  assert.equal(ui.requests[0].body.get('episode'), day);
  assert.equal(db.prepare('SELECT episode FROM email_subscribers').get().episode, day);
  ui.type('second@example.invalid');
  ui.future.checked = true;
  ui.future.hooks.change();
  await ui.submit();
  assert.equal(ui.requests[1].body.has('episode'), false);
  assert.equal(ui.requests[1].body.get('preference'), 'all');
  assert.equal(ui.future.checked, true);
  ui.click(day);
  ui.click('', { ctrlKey: true });
  assert.equal(ui.fields.preference.value, 'next');
  ui.click('', { defaultPrevented: true });
  assert.equal(ui.option.hidden, true);
  assert.equal(ui.fields.preference.value, 'all');
  assert.equal(ui.title.textContent, 'New episode waitlist');
  ui.click(day);
  ui.window.location.hash = '#games-panel';
  ui.window.hooks.hashchange();
  assert.equal(ui.fields.episode.disabled, true);
  assert.equal(ui.fields.episode.value, '');
  ui.click(day);
  ui.document.hooks['desk:subscribe-close']();
  assert.equal(ui.fields.preference.value, 'all');
  assert.equal(ui.fields.episode.disabled, true);
});

test('native and stricter validation are announced, corrected addresses can be submitted', async () => {
  const ui = render();
  ui.email.hooks.invalid();
  assert.equal(ui.email.attrs['aria-invalid'], 'true');
  for (const bad of ['', 'plain', 'a@localhost', 'a..b@example.invalid', '.abc@example.invalid', 'abc.@example.invalid', 'x'.repeat(65) + '@example.invalid']) {
    ui.type(bad);
    await ui.submit();
    assert.equal(ui.email.value, bad);
    assert.match(ui.status.textContent, /valid email/i);
    assert.equal(ui.email.focused, true);
  }
  assert.equal(ui.requests.length, 0);
  ui.type(address);
  assert.equal(ui.email.attrs['aria-invalid'], undefined);
  assert.equal(ui.status.textContent, '');
  await ui.submit();
  assert.equal(ui.requests.length, 1);
  assert.equal(ui.status.textContent, saved.message);
});

test('late responses cannot clear new drafts or new scopes, and one click cannot double-submit', async () => {
  for (const change of ['input', 'scope', 'dialog', 'history']) {
    let resolve;
    const ui = render({ post: () => new Promise(done => { resolve = done; }) });
    const pending = ui.submit();
    await ui.submit();
    assert.equal(ui.requests.length, 1);
    assert.equal(ui.button.disabled, true);
    assert.equal(ui.form.attrs['aria-busy'], 'true');
    if (change === 'input') ui.type('new@example.invalid');
    if (change === 'scope') ui.click(today());
    if (change === 'dialog') ui.document.hooks['desk:subscribe-close']();
    if (change === 'history') ui.window.hooks.pageshow({ persisted: true });
    resolve(Response.json(saved));
    await pending;
    assert.equal(ui.email.value, change === 'input' ? 'new@example.invalid' : address);
    assert.equal(ui.status.textContent, '');
    assert.equal(ui.button.disabled, false);
    assert.equal(ui.form.attrs['aria-busy'], undefined);
  }
});

test('errors retain the address, allow retry, and never display an unconfirmed success', async () => {
  const failures = [
    () => Response.json({ ok: false, message: 'Too many signup requests. Please try again later.' }, { status: 429 }),
    () => Response.json({ ok: false, message: 'Signup is temporarily unavailable. Please try again later.' }, { status: 503 }),
    () => new Response('not JSON'),
    () => Response.json(saved, { status: 500 }),
    () => Response.json({ ok: true, message: 'Saved without a status' }),
    () => { throw new Error('offline'); },
    () => { throw new DOMException('time limit', 'TimeoutError'); },
  ];
  const ui = render({ post: () => failures.length ? failures.shift()() : Response.json(saved),
    metrics: { signupHeaders() { throw new Error('offline analytics'); } } });
  while (failures.length) {
    await ui.submit();
    assert.match(ui.status.textContent, /try again/i);
    assert.doesNotMatch(ui.status.textContent, /saved/i);
    assert.equal(ui.email.value, address);
    assert.equal(ui.button.disabled, false);
    assert.equal(ui.requests.at(-1).headers['X-Desk-Metrics'], undefined);
  }
  await ui.submit();
  assert.equal(ui.status.textContent, saved.message);
  assert.equal(ui.email.value, '');
});

test('the generated invite has the same form contract and no second submit listener', () => {
  const script = read('public/desk-growth.js');
  assert.match(script, /<form action="\/api\/subscribe" method="post"/);
  for (const name of ['email', 'website', 'preference']) assert.match(script, new RegExp('name="' + name + '"'));
  assert.match(script, /aria-describedby="invite-note invite-status"/);
  assert.match(script, /id="invite-status" role="status"/);
  assert.doesNotMatch(script, /addEventListener\(['"]submit['"]/);
});
