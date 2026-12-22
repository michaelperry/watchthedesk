import { morningEmailRoute } from './morning-email.mjs';
import { sameOriginEmailForm, confirmPreference, dateKey, deliveryEnabled, drainOutbox, enqueueEpisode, getPreference, getPublishedEpisode, managePreference, savePreference, unsubscribe, validEpisode, verifyLink } from './email-delivery.mjs';
import { signupMetric, confirmedMetric } from './growth-metrics.mjs';

const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const LIMIT_BYTES = 1024;
const HOURLY_CAP = 200;

const responseHeaders = {
  'Cache-Control': 'no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
};
const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { ...responseHeaders, ...extra, 'Content-Type': 'application/json; charset=utf-8' },
});
function page(message, status, extra = {}, form = '') {
  // All interpolations are fixed text or validated, restricted-character tokens and dates.
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>The Desk email</title><main><h1>The Desk</h1><p>${message}</p>${form}<p><a href="/#subscribe">Back to The Desk</a></p></main></html>`, {
    status,
    headers: { ...responseHeaders, ...extra, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'" },
  });
}

function result(request, message, status, extra = {}, flowStatus) {
  if (request.headers.get('Accept')?.includes('application/json')) {
    return json({ ok: status === 200, message, ...(flowStatus && { status: flowStatus }) }, status, extra);
  }
  return page(message, status, extra);
}

async function parseForm(request, allowMultipart = false) {
  const contentType = request.headers.get('Content-Type') ?? '';
  const mediaType = contentType.split(';')[0].trim().toLowerCase();
  const multipart = allowMultipart && mediaType === 'multipart/form-data';
  if (mediaType !== 'application/x-www-form-urlencoded' && !multipart) return null;
  if (Number(request.headers.get('Content-Length')) > LIMIT_BYTES || !request.body) return null;
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const reader = request.body.getReader();
  let count = 0;
  let body = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      count += value.byteLength;
      if (count > LIMIT_BYTES) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
    if (multipart) return await new Response(body, { headers: { 'Content-Type': contentType } }).formData();
    return new URLSearchParams(body);
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

async function backgroundMetric(ctx, task) {
  try {
    if (ctx?.waitUntil) ctx.waitUntil(task);
    else await task;
  } catch { /* Analytics must never change the outcome of a signup. */ }
}

async function subscribe(request, env, ctx) {
  const send = (message, status, extra, flowStatus) => result(request, message, status, extra, flowStatus);
  if (request.method !== 'POST') return send('Use the signup form on The Desk.', 405, { Allow: 'POST' });
  const origin = request.headers.get('Origin');
  const site = request.headers.get('Sec-Fetch-Site');
  // A native POST from the board's no-referrer document can serialize its
  // Origin as "null". Only the browser's same-origin metadata can vouch for it.
  const sameOrigin = origin === new URL(request.url).origin || (origin === 'null' && site === 'same-origin');
  if (!sameOrigin || (site !== null && site !== 'same-origin')) {
    return send('Open The Desk directly and try again.', 403);
  }
  const form = await parseForm(request);
  const email = form?.get('email')?.trim().toLowerCase() ?? '';
  if (form?.getAll('email').length !== 1 || form?.getAll('website').length > 1 || form?.get('website') || email.length > 254 ||
      !EMAIL.test(email) || email.split('@')[0].startsWith('.') ||
      email.split('@')[0].endsWith('.') || email.split('@')[0].includes('..')) {
    return send('Enter a valid email address and try again.', 400);
  }
  const preference = form.get('preference') ?? 'all';
  const episode = form.get('episode');
  if (form.getAll('preference').length > 1 || form.getAll('episode').length > 1 ||
      !['all', 'next'].includes(preference) || (preference === 'next' ? !dateKey(episode) : !!episode)) {
    return send('Choose an episode or all episode alerts.', 400);
  }
  if (preference === 'next') {
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const tomorrow = new Date(Date.parse(today) + 86_400_000).toISOString().slice(0, 10);
    if (episode !== today && episode !== tomorrow) return send('That episode signup is no longer available. Refresh the page for the current schedule.', 400);
  }
  if (!env.DB) return send('Signup is temporarily unavailable. Please try again later.', 503);
  try {
    const ts = new Date();
    const hour = Math.floor(ts.getTime() / 3600000);
    const limit = await env.DB.prepare(
      'INSERT INTO signup_limit (id, hour, attempts) VALUES (1, ?, 1) ON CONFLICT(id) DO UPDATE SET hour = excluded.hour, attempts = CASE WHEN signup_limit.hour = excluded.hour THEN signup_limit.attempts + 1 ELSE 1 END WHERE signup_limit.hour < excluded.hour OR (signup_limit.hour = excluded.hour AND signup_limit.attempts < ?)'
    ).bind(hour, HOURLY_CAP).run();
    if (!limit.success) throw new Error('Limit write failed');
    if (!limit.meta.changes) return send('Too many signup requests. Please try again later.', 429, { 'Retry-After': String(3600 - Math.floor(ts.getTime() / 1000) % 3600) });
    const { cycle, newContact } = await savePreference(env, email, preference, preference === 'next' ? episode : null, ts.getTime());
    const outcome = deliveryEnabled(env) ? 'check_email' : 'saved_no_email';
    await backgroundMetric(ctx, signupMetric(request, env, preference, outcome, cycle, ts.getTime(), newContact));
    // Keep public responses identical for all addresses under the same runtime
    // settings. Configuration failure is distinct from per-address delivery.
    return deliveryEnabled(env)
      ? send('Check your inbox for a confirmation link. You won’t receive new alerts until your email is confirmed.', 200, {}, 'check_email')
      : send('Your request was saved. Email alerts aren’t available yet, and no email was sent.', 200, {}, 'saved_no_email');
  } catch {
    return send('Signup is temporarily unavailable. Please try again later.', 503);
  }
}

function formMarkup(action, token, button, input = '') {
  return `<form method="post" action="/email/${action}"><input type="hidden" name="t" value="${token}">${input}<button type="submit">${button}</button></form>`;
}

async function linkPage(request, env, action, ctx) {
  const url = new URL(request.url);
  const purpose = action === 'preferences' ? 'manage' : action;
  if (!['GET', 'POST'].includes(request.method)) return page('Open the link from your email.', 405, { Allow: 'GET, POST' });
  const oneClick = action === 'unsubscribe' && request.method === 'POST' && url.searchParams.has('t');
  // RFC 8058 providers POST without a browser Origin; the opaque signed URL is
  // the authority. Ordinary browser form submissions are same-origin only.
  if (request.method === 'POST' && !oneClick && !sameOriginEmailForm(request)) {
    return page('Open the link from your email.', 403);
  }
  const fields = request.method === 'POST' ? await parseForm(request, oneClick) : url.searchParams;
  const params = oneClick ? url.searchParams : fields;
  const value = params?.getAll('t').length === 1 ? params.get('t') : null;
  if (oneClick && (fields?.getAll('List-Unsubscribe').length !== 1 || fields.get('List-Unsubscribe') !== 'One-Click')) return page('Open the link from your email.', 400);
  try {
    if (!env.DB) return page('Email settings are temporarily unavailable. Try again later.', 503);
    const now = Date.now();
    const cycle = await verifyLink(env, purpose, value, now);
    if (!cycle) return page('This link is no longer valid. Go back to The Desk to sign up again.', 400);
    const current = await getPreference(env, cycle);
    if (!current) return page('This link is no longer valid. Go back to The Desk to sign up again.', 400);
    if (request.method === 'GET') {
      if (action === 'confirm' && current.status === 'pending') {
        const scope = current.preference === 'next' && dateKey(current.episode)
          ? `Confirm that you want an email when the ${current.episode} episode goes live.`
          : 'Confirm that you want an email when new episodes go live.';
        return page(scope, 200, {}, formMarkup(action, value, 'Confirm email'));
      }
      if (action === 'unsubscribe' && current.status !== 'unsubscribed') {
        return page('Stop all email alerts from The Desk?', 200, {}, formMarkup(action, value, 'Unsubscribe'));
      }
      if (action === 'preferences' && current.status === 'active') {
        const scope = current.preference === 'next' && dateKey(current.episode)
          ? `You asked for one alert for the ${current.episode} episode.` : 'You’re subscribed to all episode alerts.';
        const stop = formMarkup(action, value, 'Turn off all email alerts', '<input type="hidden" name="preference" value="off">');
        const all = current.preference === 'next' ? formMarkup(action, value, 'Get all episode alerts', '<input type="hidden" name="preference" value="all">') : '';
        return page(scope, 200, {}, all + stop);
      }
    }
    if (request.method === 'POST') {
      if (action === 'unsubscribe') {
        await unsubscribe(env, cycle, now);
        return oneClick ? new Response(null, { status: 204, headers: responseHeaders }) : page('You’re unsubscribed from The Desk email alerts.', 200);
      }
      if (action === 'confirm' && current.status === 'pending') {
        if (await confirmPreference(env, cycle, now)) {
          await backgroundMetric(ctx, confirmedMetric(request, env, cycle, current.preference, now));
          if (current.preference === 'next') {
            const release = await getPublishedEpisode(env, current.episode);
            if (release) return page('Email confirmed. The episode you requested is already live, so no alert will be sent for it.', 200, {}, `<p><a href="${release.path}">Watch the episode</a></p>`);
          }
          return page('Email confirmed. You’re subscribed to the alerts you requested.', 200);
        }
        const latest = await getPreference(env, cycle);
        if (latest?.status === 'active') return page('This email is already confirmed.', 200);
        return page('This confirmation link is no longer valid.', 400);
      }
      if (action === 'preferences' && current.status === 'active') {
        const preference = fields.getAll('preference').length === 1 ? fields.get('preference') : null;
        if (preference === 'off') {
          await unsubscribe(env, cycle, now);
          return page('You’re unsubscribed from The Desk email alerts.', 200);
        }
        if (preference === 'all' && await managePreference(env, cycle, preference, now)) return page('You’re subscribed to all episode alerts.', 200);
        return page('Couldn’t update your email preferences. Open the link from your email and try again.', 400);
      }
    }
    if (current.status === 'unsubscribed') return page('You’re unsubscribed from The Desk email alerts.', 200);
    if (action === 'confirm' && current.status === 'active') return page('This email is already confirmed.', 200);
    return page('This link is no longer valid.', 400);
  } catch {
    return page('Email settings are temporarily unavailable. Try again later.', 503);
  }
}

async function authorized(request, env) {
  const secret = env.DESK_EMAIL_ADMIN_SECRET;
  const supplied = request.headers.get('Authorization') ?? '';
  if (typeof secret !== 'string' || secret.length < 32 || supplied.length > 2048) return false;
  const encoder = new TextEncoder();
  const [expected, got] = await Promise.all([`Bearer ${secret}`, supplied].map(s => crypto.subtle.digest('SHA-256', encoder.encode(s))));
  const a = new Uint8Array(expected), b = new Uint8Array(got);
  let diff = 0;
  for (let i = 0; i < a.length; ++i) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function publishAction(request, env, action) {
  if (request.method !== 'POST') return json({ ok: false }, 405, { Allow: 'POST' });
  if (!await authorized(request, env)) return json({ ok: false }, 403);
  if (!env.DB || !deliveryEnabled(env)) return json({ ok: false, status: 'email_disabled' }, 503);
  try {
    const now = Date.now();
    if (action === 'drain') {
      const result = await drainOutbox(env, { now });
      return json({ ok: true, outcomes: result.states ?? {} });
    }
    const fields = await parseForm(request);
    const names = ['episode', 'title', 'path'];
    const payload = fields && names.every(n => fields.getAll(n).length === 1) ? Object.fromEntries(names.map(n => [n, fields.get(n)])) : null;
    if (!validEpisode(payload)) return json({ ok: false, status: 'invalid_episode' }, 400);
    const publication = await enqueueEpisode(env, payload, now);
    return publication
      ? json({ ok: true, status: 'queued', ...publication })
      : json({ ok: false, status: 'episode_already_published_with_different_metadata' }, 409);
  } catch {
    return json({ ok: false, status: 'operation_failed' }, 503);
  }
}

export function subscriptionRoute(request, env, ctx = undefined) {
  const morning = morningEmailRoute(request, env);
  if (morning) return morning;
  const { pathname } = new URL(request.url);
  if (pathname === '/api/subscribe') return subscribe(request, env, ctx);
  if (pathname === '/email/confirm') return linkPage(request, env, 'confirm', ctx);
  if (pathname === '/email/unsubscribe') return linkPage(request, env, 'unsubscribe');
  if (pathname === '/email/preferences') return linkPage(request, env, 'preferences');
  if (pathname === '/api/email/publish') return publishAction(request, env, 'publish');
  if (pathname === '/api/email/drain') return publishAction(request, env, 'drain');
}
