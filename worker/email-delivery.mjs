const BASE = 'https://watchthedesk.com';
const DAY = 86_400_000;
const RETRY_WINDOW = 20 * 60 * 60_000; // below the provider's 24h dedupe window
const LEASE = 120_000;
const ENCODER = new TextEncoder();
const CONFIRM_CONSENT = 'desk-episode-email-v2';

// Native forms on signed-link pages deliberately suppress referrers so the
// token never travels in a Referer header. Browsers can then send Origin: null.
// Only accept that case with browser-supplied proof of the exact same origin.
// Each caller still verifies the signed or single-use token independently.
export function sameOriginEmailForm(request) {
  const origin = request.headers.get('Origin');
  const site = request.headers.get('Sec-Fetch-Site');
  if (site !== null && site !== 'same-origin') return false;
  return origin === new URL(request.url).origin || (origin === 'null' && site === 'same-origin');
}

export function deliveryEnabled(env) {
  return env.DESK_EMAIL_ENABLED === 'true' &&
    typeof env.DESK_RESEND_API_KEY === 'string' && env.DESK_RESEND_API_KEY.length > 0 &&
    typeof env.DESK_EMAIL_LINK_SECRET === 'string' && env.DESK_EMAIL_LINK_SECRET.length >= 32 &&
    typeof env.DESK_EMAIL_ADMIN_SECRET === 'string' && env.DESK_EMAIL_ADMIN_SECRET.length >= 32 &&
    typeof env.DESK_EMAIL_POSTAL_ADDRESS === 'string' && env.DESK_EMAIL_POSTAL_ADDRESS.trim().length > 0;
}

export function dateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

function base64url(value) {
  return btoa(String.fromCharCode(...new Uint8Array(value))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}
function decode(value) {
  return Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
}
async function key(env) {
  if (typeof env.DESK_EMAIL_LINK_SECRET !== 'string' || env.DESK_EMAIL_LINK_SECRET.length < 32) return null;
  return crypto.subtle.importKey('raw', ENCODER.encode(env.DESK_EMAIL_LINK_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
export async function token(env, purpose, cycle, stamp) {
  const data = `${purpose}.${cycle}.${stamp}`;
  const signature = await crypto.subtle.sign('HMAC', await key(env), ENCODER.encode(data));
  return `${cycle}.${stamp}.${base64url(signature)}`;
}
export async function verifyLink(env, purpose, value, now = Date.now()) {
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}\.\d{1,14}\.[A-Za-z0-9_-]{43}$/.test(value ?? '')) return null;
  const [cycle, stamp, signature] = value.split('.');
  const k = await key(env);
  if (!k || (['confirm','morning-confirm'].includes(purpose) && (Number(stamp) > now || now - Number(stamp) >= 3 * DAY))) return null;
  const valid = await crypto.subtle.verify('HMAC', k, decode(signature), ENCODER.encode(`${purpose}.${cycle}.${stamp}`));
  return valid ? cycle : null;
}

function sql(db, q, ...args) {
  const statement = db.prepare(q);
  return args.length ? statement.bind(...args) : statement;
}
async function write(db, q, ...args) {
  const result = await sql(db, q, ...args).run();
  if (!result.success) throw new Error('Database write failed');
  return result.meta.changes;
}

export async function savePreference(env, email, preference, episode, now) {
  const db = env.DB;
  // D1 batches are atomic. Separate first insertion from consent renewal so
  // existing addresses, including eligible renewals, cannot count as new.
  const cycle = crypto.randomUUID();
  const [inserted, renewed] = await db.batch([
    sql(db, `INSERT INTO email_subscribers (email, cycle, preference, episode, status, requested_at, updated_at, consent_version)
      VALUES (?, ?, ?, ?, 'pending', ?, ?, ?) ON CONFLICT(email) DO NOTHING`,
      email, cycle, preference, episode, now, now, CONFIRM_CONSENT),
    sql(db, `UPDATE email_subscribers SET cycle = ?, preference = ?, episode = ?, status = 'pending',
      requested_at = ?, updated_at = ?, confirmed_at = NULL, unsubscribed_at = NULL, consent_version = ?
      WHERE email = ? AND ((status = 'unsubscribed' AND updated_at <= ?) OR (status = 'pending' AND requested_at <= ?))`,
      cycle, preference, episode, now, now, CONFIRM_CONSENT, email, now - DAY, now - 3 * DAY)
  ]);
  if (!inserted.success || !renewed.success) throw new Error('Database write failed');
  const result = { newContact: inserted.meta.changes === 1, cycle: null };
  if (!deliveryEnabled(env)) return result;
  const subscriber = await sql(db, 'SELECT id, cycle, status FROM email_subscribers WHERE email = ?', email).first();
  if (subscriber?.status === 'pending') {
    // One attempt to request confirmation per address per rolling 24 hours.
    // Duplicate submissions never upgrade or change an existing preference.
    const job = 'confirm_' + subscriber.cycle + '_' + now;
    const queued = await write(db, `INSERT OR IGNORE INTO email_outbox
      (id, subscriber_id, cycle, kind, created_at, state, attempts, next_at)
      SELECT ?, id, cycle, 'confirm', ?, 'pending', 0, ? FROM email_subscribers s
      WHERE id = ? AND cycle = ? AND status = 'pending' AND NOT EXISTS (
        SELECT 1 FROM email_outbox o WHERE o.subscriber_id = s.id AND o.kind = 'confirm'
        AND o.created_at > ?
      )`, job, now, now, subscriber.id, subscriber.cycle, now - DAY);
    // Try only this signup's job. No fan-out from a public request. An eventual
    // failed send or retry remains explicit in the durable outbox.
    await drainOutbox(env, { id: job, now });
    // Internal only. This random consent cycle never appears in analytics or responses.
    if (queued) result.cycle = subscriber.cycle;
  }
  return result;
}

export async function getPreference(env, cycle) {
  return sql(env.DB, 'SELECT preference, episode, status FROM email_subscribers WHERE cycle = ?', cycle).first();
}
export async function getPublishedEpisode(env, episode) {
  if (!dateKey(episode)) return null;
  const row = await sql(env.DB, 'SELECT episode, title, path FROM email_episodes WHERE episode = ?', episode).first();
  return validEpisode(row) ? row : null;
}

export async function confirmPreference(env, cycle, now) {
  return write(env.DB, `UPDATE email_subscribers SET status = 'active', confirmed_at = ?, updated_at = ?
    WHERE cycle = ? AND status = 'pending'`, now, now, cycle);
}
export async function unsubscribe(env, cycle, now) {
  return write(env.DB, `UPDATE email_subscribers SET status = 'unsubscribed', unsubscribed_at = ?, updated_at = ?
    WHERE cycle = ? AND status != 'unsubscribed'`, now, now, cycle);
}
export async function managePreference(env, cycle, preference, now) {
  // Existing one-off choice stays intact unless the signed-link holder opts into all releases.
  return write(env.DB, `UPDATE email_subscribers SET preference = ?, episode = CASE WHEN ? = 'all' THEN NULL ELSE episode END, updated_at = ?
    WHERE cycle = ? AND status = 'active' AND (? = 'all' OR episode IS NOT NULL)`, preference, preference, now, cycle, preference);
}

export function validEpisode(payload) {
  return !!payload && dateKey(payload.episode) && typeof payload.title === 'string' &&
    payload.title.trim() === payload.title && payload.title.length > 0 && payload.title.length <= 100 &&
    !/[\u0000-\u001f\u007f]/.test(payload.title) &&
    /^\/[a-z0-9]+(?:-[a-z0-9]+)*\.html$/.test(payload.path ?? '');
}

export async function enqueueEpisode(env, { episode, title, path }, now) {
  const db = env.DB;
  // A repeat publication call cannot change an already queued provider payload,
  // reopen the audience or accidentally create a second blast for the same day.
  const publishKey = crypto.randomUUID();
  const results = await db.batch([
    sql(db, `INSERT OR IGNORE INTO email_episodes (episode, title, path, published_at, publish_key) VALUES (?, ?, ?, ?, ?)`, episode, title, path, now, publishKey),
    sql(db, `INSERT OR IGNORE INTO email_outbox
      (id, subscriber_id, cycle, kind, episode, created_at, state, attempts, next_at)
      SELECT 'episode_' || e.episode || '_' || s.id, s.id, s.cycle, 'episode', e.episode,
        e.published_at, 'pending', 0, e.published_at
      FROM email_subscribers s JOIN email_episodes e ON e.episode = ?
      WHERE e.publish_key = ? AND s.status = 'active' AND (s.preference = 'all' OR s.episode = e.episode)
      AND s.confirmed_at <= e.published_at${env.DESK_MORNING_EMAIL_SCHEDULE_ENABLED === 'true' ? `
      AND NOT EXISTS (SELECT 1 FROM email_morning_contacts c JOIN email_morning_outbox m ON m.contact_id=c.id
        WHERE c.email=s.email AND c.status='active' AND c.withdrawn_at IS NULL AND c.consent_version='desk-morning-email-v1'
        AND m.day=e.episode AND m.kind='edition' AND m.state IN ('pending','sending','accepted'))` : ''}`, episode, publishKey),
  ]);
  if (results.some(r => !r.success)) throw new Error('Episode enqueue failed');
  const record = await sql(db, 'SELECT title, path FROM email_episodes WHERE episode = ?', episode).first();
  if (record.title !== title || record.path !== path) return null;
  return { created: !!results[0].meta.changes, queued: results[1].meta.changes };
}

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

async function message(env, row) {
  const from = 'The Desk <hello@updates.watchthedesk.com>';
  const addr = env.DESK_EMAIL_POSTAL_ADDRESS.trim();
  if (row.kind === 'confirm') {
    const url = BASE + '/email/confirm?t=' + await token(env, 'confirm', row.cycle, row.created_at);
    const body = 'Confirm this address to get the episode alerts you requested from The Desk. If you didn’t sign up, you can ignore this email.';
    return {
      from, to: [row.email], subject: 'Confirm your email for The Desk',
      text: `${body}\n\nConfirm email: ${url}`,
      html: `<p>${body}</p><p><a href="${url}">Confirm email</a></p>`,
    };
  }
  const manage = BASE + '/email/preferences?t=' + await token(env, 'manage', row.cycle, 0);
  const stop = BASE + '/email/unsubscribe?t=' + await token(env, 'unsubscribe', row.cycle, 0);
  const watch = BASE + row.path;
  return {
    from, to: [row.email], subject: `The Desk: ${row.title} is live`,
    text: `${row.title} is live on The Desk.\n\nWatch now: ${watch}\n\nEmail preferences: ${manage}\nUnsubscribe: ${stop}\n\nThe Desk\n${addr}`,
    html: `<p>${escape(row.title)} is live on The Desk.</p><p><a href="${watch}">Watch now</a></p><p><a href="${manage}">Email preferences</a> · <a href="${stop}">Unsubscribe</a></p><p>The Desk<br>${escape(addr)}</p>`,
    headers: { 'List-Unsubscribe': `<${stop}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  };
}

export function resendAdapter(env, fetcher = fetch) {
  return {
    async send(payload, idempotencyKey) {
      const response = await fetcher('https://api.resend.com/emails', {
        method: 'POST', redirect: 'error',
        headers: { Authorization: `Bearer ${env.DESK_RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(4_000),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => null);
        return { status: response.status === 429 || response.status >= 500 || err?.name === 'concurrent_idempotent_requests' ? 'retry' : 'failed', code: `provider_http_${response.status}` };
      }
      const body = await response.json();
      if (typeof body.id !== 'string' || !body.id) return { status: 'retry', code: 'provider_uncertain' };
      return { status: 'accepted', id: body.id };
    },
  };
}

export async function drainOutbox(env, { now = Date.now(), id = null, provider } = {}) {
  if (!deliveryEnabled(env)) return { state: 'disabled' };
  const db = env.DB;
  const selected = id
    ? await sql(db, "SELECT id FROM email_outbox WHERE id = ? AND state IN ('pending', 'sending') AND next_at <= ?", id, now).all()
    : await sql(db, "SELECT id FROM email_outbox WHERE state IN ('pending', 'sending') AND next_at <= ? ORDER BY next_at, id LIMIT 12", now).all();
  if (!selected.success) throw new Error('Outbox read failed');
  const states = {};
  let state = 'idle';
  for (const { id: job } of selected.results) {
    const lease = crypto.randomUUID();
    if (!await write(db, `UPDATE email_outbox SET state = 'sending', attempts = attempts + 1, next_at = ?, lease = ?
      WHERE id = ? AND state IN ('pending', 'sending') AND next_at <= ?`, now + LEASE, lease, job, now)) continue;
    const row = await sql(db, `SELECT o.*, s.email, s.cycle AS current_cycle, s.status, s.preference, s.episode AS wanted_episode,
      e.title, e.path FROM email_outbox o JOIN email_subscribers s ON o.subscriber_id = s.id
      LEFT JOIN email_episodes e ON o.episode = e.episode WHERE o.id = ? AND o.lease = ?`, job, lease).first();
    let outcome;
    if (!row) continue;
    if (row.cycle !== row.current_cycle || (row.kind === 'confirm' && row.status !== 'pending') ||
      (row.kind === 'episode' && (row.status !== 'active' ||
        (row.preference !== 'all' && row.episode !== row.wanted_episode)))) {
      outcome = { status: 'canceled', code: 'preference_changed' };
    } else if (now - row.created_at >= RETRY_WINDOW || row.attempts > 8) {
      outcome = { status: 'failed', code: 'retry_window_closed_review_provider' };
    } else {
      try {
        outcome = await (provider ?? resendAdapter(env)).send(await message(env, row), `the-desk/${row.id}`);
      } catch {
        outcome = { status: 'retry', code: 'provider_uncertain' };
      }
    }
    state = outcome.status;
    states[state] = (states[state] ?? 0) + 1;
    const next = now + Math.min(2 ** row.attempts * 30_000, 60 * 60_000);
    await write(db, `UPDATE email_outbox SET state = ?, next_at = ?, last_error = ?, provider_id = ?, lease = NULL WHERE id = ? AND lease = ?`,
      state === 'retry' ? 'pending' : state, next, outcome.code ?? null, outcome.id ?? null, job, lease);
  }
  return { state, states };
}
