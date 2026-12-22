import { protectCredential } from './scenario-production.mjs';

export const INVITE_PREVIEW = '/api/desk-scenario/invite-preview';
export const INVITE_LIST = '/api/desk-scenario/invite-list';
export const INVITE_CONSENT = 'simulator-access-notice-v1';
const HOUR = 3600000;
const MAX_BYTES = 1024;
const q = (db, sql, ...args) => db.prepare(sql).bind(...args);
const reply = (body, status = 200, headers = {}) => Response.json(body, {status, headers: {
  'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', ...headers,
}});
const used = (env, owner) => q(env.DB, 'SELECT 1 AS used FROM desk_invite_preview_v1 WHERE owner=?', owner).first();
const ready = new WeakMap();
function schema(db) {
  if (!ready.has(db)) ready.set(db, db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS desk_invite_preview_v1 (owner TEXT PRIMARY KEY, claimed_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS desk_invite_waitlist_v1 (email_id TEXT PRIMARY KEY, recipient TEXT NOT NULL, requested_at INTEGER NOT NULL, consent_version TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS desk_invite_rate_v1 (scope TEXT PRIMARY KEY, hour INTEGER NOT NULL, attempts INTEGER NOT NULL)'),
  ]).then(results => { if (!results.every(x => x.success)) throw Error('Invite storage unavailable'); }).catch(error => {
    ready.delete(db); throw error;
  }));
  return ready.get(db);
}
async function payload(request) {
  if (!request.body || Number(request.headers.get('Content-Length')) > MAX_BYTES) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', {fatal:true});
  let body = '', size = 0;
  try {
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) { await reader.cancel(); return null; }
      body += decoder.decode(value, {stream:true});
    }
    return JSON.parse(body + decoder.decode());
  } catch { return null; }
  finally { reader.releaseLock(); }
}
export function normalizeInviteEmail(v) {
  if (typeof v !== 'string') return null;
  const email = v.trim().toLowerCase();
  const [local] = email.split('@');
  return email.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(email)
    && !local.startsWith('.') && !local.endsWith('.') && !local.includes('..') ? email : null;
}
async function emailId(email, secret) {
  const bytes = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', bytes.encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, bytes.encode('desk-invite-email-id-v1:'+email));
  return [...new Uint8Array(sig)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function allow(db, scope, now, cap) {
  const r = await q(db, 'INSERT INTO desk_invite_rate_v1(scope,hour,attempts) VALUES(?,?,1) ON CONFLICT(scope) DO UPDATE SET hour=excluded.hour, attempts=CASE WHEN desk_invite_rate_v1.hour=excluded.hour THEN desk_invite_rate_v1.attempts+1 ELSE 1 END WHERE desk_invite_rate_v1.hour<excluded.hour OR (desk_invite_rate_v1.hour=excluded.hour AND desk_invite_rate_v1.attempts<?)', scope, Math.floor(now/HOUR), cap).run();
  if (!r.success) throw Error('Invite rate unavailable');
  return r.meta.changes > 0;
}
export async function inviteRoute(request, env, {path, owner, rawCookie, setCookie, now}) {
  const preview = path === INVITE_PREVIEW;
  const getPreview = preview && request.method === 'GET';
  if (!getPreview && request.method !== 'POST') return reply({error:'Method not allowed.'},405,{Allow:preview?'GET, POST':'POST'});
  const origin = new URL(request.url).origin;
  if (request.headers.get('Sec-Fetch-Site') === 'cross-site' ||
      (!getPreview && (request.headers.get('Origin') !== origin || request.headers.get('Content-Type') !== 'application/json'))) {
    return reply({error:'Open The Desk directly and try again.'},403);
  }
  if (!rawCookie) return getPreview ? reply({used:false},200,setCookie) : reply({error:'Refresh to open your preview.'},409,setCookie);
  try {
    await schema(env.DB);
    if (getPreview) return reply({used:!!await used(env,owner)});
    if (preview) {
      const r = await q(env.DB,'INSERT INTO desk_invite_preview_v1(owner,claimed_at) VALUES(?,?) ON CONFLICT(owner) DO NOTHING',owner,now).run();
      if (!r.success) throw Error('Preview claim unavailable');
      return r.meta.changes ? reply({used:true,preview:true},200,{'Set-Cookie':`desk_scenario_browser=${rawCookie}; Path=/api/desk-scenario; HttpOnly; Secure; SameSite=Strict; Max-Age=31536000`}) : reply({used:true,error:'Additional runs are invite-only.'},409);
    }
    if (!await used(env,owner)) return reply({error:'Open your preview first.'},403);
    const data = await payload(request), email = normalizeInviteEmail(data?.email);
    if (!email || data?.consent !== INVITE_CONSENT || data?.website) return reply({error:'Enter a valid email address and try again.'},400);
    if (!await allow(env.DB,'browser:'+owner,now,4) || !await allow(env.DB,'global',now,200)) return reply({error:'Too many requests. Try again later.'},429);
    const id = await emailId(email,env.DESK_SCENARIO_TOKEN_KEY);
    const recipient = await protectCredential(email,env.DESK_SCENARIO_TOKEN_KEY,'desk-invite:'+id);
    const r = await q(env.DB,'INSERT INTO desk_invite_waitlist_v1(email_id,recipient,requested_at,consent_version) VALUES(?,?,?,?) ON CONFLICT(email_id) DO NOTHING',id,recipient,now,INVITE_CONSENT).run();
    if (!r.success) throw Error('Invite signup unavailable');
    return reply({saved:true,message:'You’re on the list. We’ll email you if access opens for you. No newsletter signup.'});
  } catch { return reply({error:'Simulator access requests are temporarily unavailable. Try again shortly.'},503); }
}
