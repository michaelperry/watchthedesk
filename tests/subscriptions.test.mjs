import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { subscriptionRoute } from '../worker/subscriptions.mjs';

const migration = readFileSync(new URL('../drizzle/0000_closed_aqueduct.sql', import.meta.url), 'utf8');
const v2 = readFileSync(new URL('../drizzle/0001_dapper_mathemanic.sql', import.meta.url), 'utf8');
const site = 'https://watchthedesk.com';
const endpoint = site + '/api/subscribe';

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(migration);
  sqlite.exec(v2);
  sqlite.exec("PRAGMA foreign_keys=ON");
  const DB = {
    prepare(query) {
      const stmt = sqlite.prepare(query);
      const methods = (...values) => ({
        bind: (...values) => methods(...values),
        async run() { return { success: true, meta: stmt.run(...values) }; },
        async first() { return stmt.get(...values) ?? null; },
        async all() { return { success: true, results: stmt.all(...values) }; },
      });
      return methods();
    },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const results = [];
        for (const s of statements) results.push(await s.run());
        sqlite.exec('COMMIT');
        return results;
      } catch (e) {
        sqlite.exec('ROLLBACK');
        throw e;
      }
    },
  };
  return { sqlite, DB };
}

function signup(email, { origin = site, extra = {}, website = '', ...options } = {}) {
  return new Request(endpoint, {
    method: 'POST',
    headers: { Origin: origin, Accept: 'application/json', ...extra },
    body: new URLSearchParams({ email, website }),
    ...options,
  });
}

test('saves valid consent and returns the same response for a normalized duplicate', async () => {
  const { sqlite, DB } = database();
  const fresh = await subscriptionRoute(signup('reader@example.invalid'), { DB });
  const duplicate = await subscriptionRoute(signup(' Reader@Example.Invalid '), { DB });
  assert.equal(fresh.status, 200);
  assert.equal(duplicate.status, 200);
  assert.deepEqual(await fresh.json(), await duplicate.json());
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM email_outbox').get().n, 0);
  assert.equal(fresh.headers.get('Cache-Control'), 'no-store');
  const rows = sqlite.prepare('SELECT * FROM email_subscribers').all();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].email, 'reader@example.invalid');
  assert.equal(rows[0].consent_version, 'desk-episode-email-v2');
  assert.ok(rows[0].requested_at > 0);
  assert.equal(rows[0].status, 'pending');
  assert.equal(rows[0].confirmed_at, null);
  sqlite.close();
});

test('rejects malformed, unsupported, oversize, honeypot and cross-origin submissions', async () => {
  const { sqlite, DB } = database();
  for (const req of [
    signup('not-an-email'),
    signup('a..b@example.invalid'),
    signup('reader@example.invalid', { website: 'filled by bot' }),
    signup('a'.repeat(2000)),
    signup('reader@example.invalid', { body: 'raw text' }),
    signup('reader@example.invalid', { body: new URLSearchParams('email=reader%40example.invalid&email=another%40example.invalid') }),
    signup('reader@example.invalid', { body: new URLSearchParams('email=reader%40example.invalid&website=&website=spam') }),
  ]) assert.equal((await subscriptionRoute(req, { DB })).status, 400);
  assert.equal((await subscriptionRoute(signup('reader@example.invalid', { origin: 'https://elsewhere.invalid' }), { DB })).status, 403);
  assert.equal((await subscriptionRoute(signup('reader@example.invalid', { extra: { 'Sec-Fetch-Site': 'cross-site' } }), { DB })).status, 403);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM email_subscribers').get().n, 0);
  sqlite.close();
});

test('a no-referrer native form POST requires browser proof of same origin when Origin is null', async t => {
  const { sqlite, DB } = database();
  t.after(() => sqlite.close());
  const native = (origin, siteHeader) => signup('native@example.invalid', {
    origin, extra: { Accept: 'text/html', ...(siteHeader && { 'Sec-Fetch-Site': siteHeader }) },
  });
  for (const request of [
    native('null'), native('null', 'cross-site'), native('null', 'same-site'), native('null', 'none'),
    native('https://elsewhere.invalid', 'same-origin'), native(site, 'same-site'),
  ]) assert.equal((await subscriptionRoute(request, { DB })).status, 403);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM email_subscribers').get().n, 0);
  const response = await subscriptionRoute(native('null', 'same-origin'), { DB });
  assert.equal(response.status, 200);
  assert.match(await response.text(), /request was saved/i);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM email_subscribers').get().n, 1);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM email_outbox').get().n, 0);
});

test('returns no success if D1 is absent, unavailable or reports a failed write', async () => {
  const { sqlite, DB } = database();
  sqlite.exec('DROP TABLE email_subscribers');
  const fake = { prepare: () => ({ bind: () => ({ run: async () => ({ success: false }) }) }) };
  for (const binding of [undefined, DB, fake]) {
    const r = await subscriptionRoute(signup('reader@example.invalid'), { DB: binding });
    assert.equal(r.status, 503);
    assert.equal((await r.json()).ok, false);
  }
  sqlite.close();
});

test('bounds accepted attempts per hour and resets the bucket next hour', async () => {
  const { sqlite, DB } = database();
  const hour = Math.floor(Date.now() / 3600000);
  sqlite.prepare('INSERT INTO signup_limit VALUES (1, ?, 200)').run(hour);
  const limited = await subscriptionRoute(signup('reader@example.invalid'), { DB });
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get('Retry-After')) > 0);
  sqlite.prepare('UPDATE signup_limit SET hour = ?').run(hour - 1);
  assert.equal((await subscriptionRoute(signup('reader@example.invalid'), { DB })).status, 200);
  sqlite.close();
});

test('does not expose a list API; supports readable HTML without JavaScript', async () => {
  const { sqlite, DB } = database();
  assert.equal(subscriptionRoute(new Request(site + '/api/owner/subscribers'), { DB }), undefined);
  const disabled = await subscriptionRoute(new Request(endpoint), { DB });
  assert.equal(disabled.status, 405);
  assert.equal(disabled.headers.get('Allow'), 'POST');
  const nativeForm = new Request(endpoint, {
    method: 'POST',
    headers: { Origin: site, Accept: 'text/html' },
    body: new URLSearchParams({ email: 'reader@example.invalid' }),
  });
  const r = await subscriptionRoute(nativeForm, { DB });
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /href="\/#subscribe"/);
  assert.doesNotMatch(html, /reader@example/);
  sqlite.close();
});

const auth = 'test-admin-secret-not-a-real-credential';
function setup(t) {
  const { sqlite, DB } = database();
  const fetch = globalThis.fetch;
  const sent = [];
  let response = () => new Response(JSON.stringify({ id: 'id_' + sent.length }), { status: 200 });
  globalThis.fetch = async (url, opts) => {
    assert.equal(url, 'https://api.resend.com/emails');
    assert.equal(opts.headers.Authorization, 'Bearer mock');
    const { signal } = opts;
    assert.ok(signal instanceof AbortSignal);
    sent.push({ body: JSON.parse(opts.body), id: opts.headers['Idempotency-Key'] });
    return response();
  };
  t.after(() => { globalThis.fetch = fetch; sqlite.close(); });
  const env = {
    DB,
    DESK_EMAIL_ENABLED: 'true',
    DESK_EMAIL_POSTAL_ADDRESS: 'The Desk, Test Address',
    DESK_EMAIL_ADMIN_SECRET: auth,
    DESK_EMAIL_LINK_SECRET: 'test-link-secret-not-a-real-credential',
    DESK_RESEND_API_KEY: 'mock',
  };
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const next = new Date(Date.parse(today) + 86_400_000).toISOString().slice(0, 10);
  const submit = (email, preference = 'all', episode = '') => subscriptionRoute(signup(email, {
    body: new URLSearchParams({ email, preference, episode }),
  }), env);
  const visit = (url) => subscriptionRoute(new Request(url), env);
  const post = (url, params, oneClick = false) => subscriptionRoute(new Request(url, {
    method: 'POST',
    headers: oneClick ? {} : { Origin: site },
    body: params instanceof FormData ? params : new URLSearchParams(params),
  }), env);
  const admin = (action, fields, secret = auth) => subscriptionRoute(new Request(site + '/api/email/' + action, {
    method: 'POST', headers: { Authorization: 'Bearer ' + secret },
    body: new URLSearchParams(fields),
  }), env);
  const publish = (episode = today, title = 'Dallas at Denver', path = '/dallas-denver.html') => admin('publish', { episode, title, path });
  const fromEmail = (email, purpose = 'confirm') => {
    const match = email.body.text.match(new RegExp('https://watchthedesk.com/email/' + purpose + '\\?t=[^\\s]+'));
    assert.ok(match);
    const url = new URL(match[0]);
    return { url, t: url.searchParams.get('t') };
  };
  const useLink = (email, action, params = {}) => {
    const { url, t } = fromEmail(email, action);
    return post(site + url.pathname, { t, ...params });
  };
  return { sqlite, env, sent, today, next, submit, visit, post, admin, publish, fromEmail, useLink, setResponse(f) { response = f; } };
}

test('quiet capture when disabled, leaves legacy intact and requires a fresh confirmation request', async (t) => {
  const a = setup(t);
  a.sqlite.prepare('INSERT INTO subscribers (email, subscribed_at, consent_version) VALUES (?, ?, ?)').run('older@example.invalid', '2026-11-24', 'desk-updates-v1');
  delete a.env.DESK_RESEND_API_KEY;
  const r = await a.submit('reader@example.invalid', 'next', a.today);
  assert.deepEqual(await r.json(), { ok: true, status: 'saved_no_email', message: 'Your request was saved. Email alerts aren’t available yet, and no email was sent.' });
  assert.equal(a.sent.length, 0);
  assert.equal((await a.publish()).status, 503);
  a.env.DESK_RESEND_API_KEY = 'mock';
  assert.deepEqual(await (await a.publish()).json(), { ok: true, status: 'queued', created: true, queued: 0 });
  assert.equal(a.sent.length, 0);
  const activeRequest = await a.submit('reader@example.invalid', 'all');
  assert.equal((await activeRequest.json()).status, 'check_email');
  assert.equal(a.sent.length, 1);
  assert.equal(a.sent[0].body.from, 'The Desk <hello@updates.watchthedesk.com>');
  assert.doesNotMatch(a.sent[0].body.text, /reader@example/);
  assert.equal(a.sqlite.prepare('SELECT preference FROM email_subscribers').get().preference, 'next');
  assert.equal(a.sqlite.prepare('SELECT consent_version FROM subscribers').get().consent_version, 'desk-updates-v1');
});

test('confirmation needs POST, scope is fixed, wrong scope/date does not produce alerts, duplicate release is idempotent', async (t) => {
  const a = setup(t);
  assert.equal((await a.submit('reader@example.invalid', 'next', '2999-01-01')).status, 400);
  assert.equal((await a.submit('reader@example.invalid', 'next', '2026-02-31')).status, 400);
  await a.submit('Reader@example.invalid', 'next', a.next);
  await a.submit('reader@example.invalid');
  assert.equal(a.sent.length, 1);
  const confirmation = a.fromEmail(a.sent[0]);
  const p = await a.visit(confirmation.url);
  assert.match(await p.text(), new RegExp(a.next));
  assert.equal(p.headers.get('Referrer-Policy'), 'no-referrer');
  assert.equal(a.sqlite.prepare('SELECT status FROM email_subscribers').get().status, 'pending');
  assert.equal((await a.post(confirmation.url.pathname.startsWith('/') ? site + confirmation.url.pathname : confirmation.url, { t: confirmation.t }, true)).status, 403);
  assert.equal((await a.useLink(a.sent[0], 'confirm')).status, 200);
  assert.equal((await a.useLink(a.sent[0], 'confirm')).status, 200);
  assert.equal(a.sqlite.prepare('SELECT status FROM email_subscribers').get().status, 'active');
  assert.equal((await a.admin('publish', {}, 'wrong')).status, 403);
  assert.equal((await a.publish(a.today, 'Bad link', '//bad.net')).status, 400);
  assert.equal((await (await a.publish()).json()).queued, 0);
  assert.equal((await (await a.publish(a.next)).json()).queued, 1);
  assert.equal((await (await a.publish(a.next)).json()).queued, 0);
  assert.equal((await a.publish(a.next, 'Other title')).status, 409);
  assert.deepEqual(await (await a.admin('drain', {})).json(), { ok: true, outcomes: { accepted: 1 } });
  assert.equal(a.sent.length, 2);
  assert.match(a.sent[1].body.text, /https:\/\/watchthedesk.com\/dallas-denver.html/);
  assert.equal(a.sent[1].body.headers['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click');
  assert.equal(a.sent[1].body.headers['List-Unsubscribe'], '<' + a.fromEmail(a.sent[1], 'unsubscribe').url + '>');
  assert.deepEqual(await (await a.admin('drain', {})).json(), { ok: true, outcomes: {} });
});

test('preference update is explicit; one-click POST supports both body encodings, signed GET only displays', async (t) => {
  const a = setup(t);
  await a.submit('one@example.invalid', 'next', a.today);
  await a.submit('two@example.invalid');
  for (const email of a.sent.slice()) await a.useLink(email, 'confirm');
  assert.equal((await (await a.publish()).json()).queued, 2);
  await a.admin('drain', {});
  const mails = a.sent.slice(2);
  const first = mails.find(e => e.body.to[0] === 'one@example.invalid');
  const second = mails.find(e => e.body.to[0] === 'two@example.invalid');
  assert.match(await (await a.visit(a.fromEmail(first, 'preferences').url)).text(), /You asked for one alert/);
  assert.equal((await a.useLink(first, 'preferences', { preference: 'all' })).status, 200);
  assert.equal((await (await a.publish(a.next)).json()).queued, 2);
  for (const [i, email] of [first, second].entries()) {
    const { url, t } = a.fromEmail(email, 'unsubscribe');
    assert.equal((await a.visit(url)).status, 200);
    assert.equal(a.sqlite.prepare('SELECT status FROM email_subscribers WHERE email=?').get(email.body.to[0]).status, 'active');
    const mismatched = new URL(url);
    mismatched.searchParams.set('t', t + 'x');
    assert.equal((await a.post(mismatched, { 'List-Unsubscribe': 'One-Click' }, true)).status, 400);
    const form = i ? new FormData() : new URLSearchParams();
    form.set('List-Unsubscribe', 'One-Click');
    assert.equal((await a.post(url, form, true)).status, 204);
    assert.equal((await a.post(url, form, true)).status, 204);
  }
  assert.deepEqual(await (await a.admin('drain', {})).json(), { ok: true, outcomes: { canceled: 2 } });
  assert.equal(a.sent.length, 4);
});

test('a retry reuses the same provider payload/key; late uncertain results fail closed', async (t) => {
  const a = setup(t);
  a.setResponse(() => new Response('{}', { status: 503 }));
  assert.equal((await a.submit('one@example.invalid')).status, 200);
  const job = a.sqlite.prepare('SELECT * FROM email_outbox').get();
  assert.equal(job.state, 'pending');
  assert.equal(job.last_error, 'provider_http_503');
  a.setResponse(() => new Response('{"id":"accepted-id"}', { status: 200 }));
  a.sqlite.prepare('UPDATE email_outbox SET next_at=0').run();
  assert.deepEqual(await (await a.admin('drain', {})).json(), { ok: true, outcomes: { accepted: 1 } });
  assert.deepEqual(a.sent[0], a.sent[1]);
  assert.equal(a.sqlite.prepare('SELECT provider_id FROM email_outbox').get().provider_id, 'accepted-id');
  a.sqlite.prepare("UPDATE email_outbox SET next_at=0, state='sending', created_at=created_at-86400000").run();
  assert.deepEqual(await (await a.admin('drain', {})).json(), { ok: true, outcomes: { failed: 1 } });
  assert.equal(a.sent.length, 2);
});

test('late confirmation offers the live episode directly, without enrolling in another edition', async (t) => {
  const a = setup(t);
  await a.submit('reader@example.invalid', 'next', a.today);
  assert.equal((await (await a.publish()).json()).queued, 0);
  const confirmed = await a.useLink(a.sent[0], 'confirm');
  const body = await confirmed.text();
  assert.match(body, /is already live/);
  assert.match(body, /href="\/dallas-denver.html"/);
  assert.equal((await (await a.publish(a.next)).json()).queued, 0);
  await a.admin('drain', {});
  assert.equal(a.sent.length, 1);
});

test('private episode links accept native no-referrer forms only with same-origin evidence and a valid token', async t => {
  const a = setup(t);
  await a.submit('form@example.invalid', 'next', a.today);
  async function use(message, action, fields = {}) {
    const { url, t: token } = a.fromEmail(message, action);
    const submit = (origin, siteHeader, value = token) => subscriptionRoute(new Request(site + url.pathname, {
      method: 'POST',
      headers: { Origin: origin, ...(siteHeader && { 'Sec-Fetch-Site': siteHeader }) },
      body: new URLSearchParams({ t: value, ...fields }),
    }), a.env);
    assert.equal((await a.visit(url)).headers.get('Referrer-Policy'), 'no-referrer');
    for (const evidence of [undefined, 'same-site', 'none', 'cross-site']) {
      assert.equal((await submit('null', evidence)).status, 403);
    }
    assert.equal((await submit('https://other.invalid', 'same-origin')).status, 403);
    assert.equal((await submit('null', 'same-origin', 'invalid')).status, 400);
    assert.equal((await submit('null', 'same-origin')).status, 200);
  }
  await use(a.sent[0], 'confirm');
  assert.equal((await (await a.publish()).json()).queued, 1);
  await a.admin('drain', {});
  await use(a.sent[1], 'preferences', { preference: 'all' });
  assert.equal(a.sqlite.prepare('SELECT preference FROM email_subscribers').get().preference, 'all');
  await use(a.sent[1], 'unsubscribe');
  assert.equal(a.sqlite.prepare('SELECT status FROM email_subscribers').get().status, 'unsubscribed');
});
