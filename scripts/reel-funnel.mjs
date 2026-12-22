// Offline only. Pass the private event query's rows, never the subscriber table.
// A visit is the unit of analysis, including for conversions on another route.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const DAY = 86_400_000;
const RETENTION = 35;
const WINDOW = 7 * DAY;
const timeZone = 'America/Los_Angeles';
const datePT = new Intl.DateTimeFormat('en-CA', {
  timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
});

const sources = new Set(['direct','instagram','x','tiktok','reddit','youtube','facebook','threads','bluesky','partner','email','search','other']);
const media = new Set(['','organic_social','social','organic','referral','email','cpc','paid_social','video','other']);
const labels = [
  '','other','lakers_wolves_1216','nba_picks_1215','houston_bama_1208','pregame_split','story_link',
  'profile_link','newsletter','story','profile','bio','bio_link','reel','result','pregame','recap','clip',
  'split','launch','evergreen','pinned','share','organic','split01','hook_a','hook_b','story_a','story_b',
  'video_a','video_b',
];
// Only map digests of known public campaign labels. Never print unknown values.
const tags = new Map();
for (const label of labels) {
  tags.set(label, label);
  const digest = createHash('sha256').update('desk-campaign-v1/' + label).digest('hex');
  tags.set('h_' + digest.slice(0, 16), label);
}

const routes = new Set(['episodes','home','games','archive','track-record','daily-dog','simulator','subscribe','other','video','game',
  'dallas-denver','game/0022600052','game/0022600053','game/0022600054','game/0022600380']);
// Read only public build artifacts, without evaluating board scripts. Preserve real
// public game links and episode slugs, never arbitrary URL parts from event data.
const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
for (const [, slug] of sitemap.matchAll(/<loc>https:\/\/watchthedesk\.com\/([a-z0-9-]{1,72})<\/loc>/g)) routes.add(slug);
const schedule = readFileSync(new URL('../public/desk-schedule.js', import.meta.url), 'utf8');
for (const [, id] of schedule.matchAll(/"id"\s*:\s*"([a-zA-Z0-9-]{1,80})"\s*,\s*"league"/g)) routes.add('game/' + id);

const isGame = page => typeof page === 'string' && (page === 'game' || /^game\/[a-z0-9][a-z0-9._-]{0,99}$/i.test(page));
const safeRoute = page => routes.has(page) ? page : isGame(page) ? 'game' : 'other';
const category = (set, value) => set.has(value) ? value : 'other';
const label = value => tags.get(value ?? '') ?? 'other';
const counts = () => ({
  visits: 0, gameDetails: 0, videoStarts: 0, videoHalf: 0, ctaViews: 0, shareIntents: 0,
  signupAttempts: 0, savedNoEmail: 0, checkEmail: 0, recurringRequests: 0,
  newContacts: 0, confirmed: 0, oneOffSuccess: 0, matureVisits: 0, matureConfirmed: 0,
});
const events = new Map([
  ['video_start','videoStarts'], ['video_half','videoHalf'],
  ['cta_view','ctaViews'], ['share_intent','shareIntents'],
]);

function timestamp(row) {
  const ms = row?.occurred_ms;
  return typeof ms === 'string' && /^\d{1,15}$/.test(ms) ? Number(ms) : ms;
}
function dimensions(row, start) {
  return {
    date: datePT.format(start),
    source: category(sources, row.source),
    medium: category(media, row.medium ?? ''),
    campaign: label(row.campaign),
    content: label(row.content),
    landing: safeRoute(row.landing ?? row.page),
  };
}
function flag(visit, row) {
  const { event, scope, page } = row;
  if (event === 'page_view' && isGame(page)) visit.gameDetails = 1;
  const field = events.get(event);
  if (field) visit[field] = 1;
  const accepted = event === 'saved_no_email' || event === 'check_email';
  if (scope === 'next' && accepted) visit.oneOffSuccess = 1;
  if (scope !== 'all') return;
  if (event === 'signup_attempt') visit.signupAttempts = 1;
  if (accepted) {
    visit.recurringRequests = 1;
    if (row.new_contact === 1 || row.new_contact === '1') visit.newContacts = 1;
    if (event === 'saved_no_email') visit.savedNoEmail = 1;
    else visit.checkEmail = 1;
  }
  if (event === 'confirmed') visit.confirmed = 1;
}

/**
 * Input: raw desk_growth_events rows (timestamps in milliseconds). For exact
 * ties, supply rows ordered by occurred_ms, rowid. Unknown tags become "other".
 * Group dates use Pacific calendar days. Windows use elapsed time, including
 * across daylight-saving changes. No visit keys or contact fields leave here.
 */
export function summarize(rows, now = Date.now()) {
  if (!Array.isArray(rows)) throw new TypeError('Expected an array of growth event rows');
  if (!Number.isSafeInteger(now) || !Number.isFinite(new Date(now).getTime())) throw new TypeError('Expected a millisecond timestamp');
  const oldest = now - RETENTION * DAY;
  const visits = new Map();
  // Determine first touch before looking at channel or date filters. A page
  // viewed later in the tab cannot reassign the visit to a new creative.
  for (const row of rows) {
    if (row?.event !== 'page_view' || typeof row.visit !== 'string' || !row.visit.trim()) continue;
    const start = timestamp(row);
    if (!Number.isSafeInteger(start) || start < 0 || start > now) continue;
    const previous = visits.get(row.visit);
    if (!previous || start < previous.start) visits.set(row.visit, { start, row, flags: counts() });
  }
  for (const row of rows) {
    const visit = visits.get(row?.visit);
    if (!visit || visit.start < oldest) continue;
    const t = timestamp(row);
    // Browser sends first view and visibility in parallel. Server arrival order
    // can reverse, as observed on the landing page. Only accept a matching view
    // signal within five seconds. Never backdate a signup, confirm or visit.
    const earlierExposure = row.event === 'cta_view' && row.page === visit.row.page &&
      row.landing === visit.row.landing && t >= visit.start - 5000 && t >= oldest;
    if (!Number.isSafeInteger(t) || (t < visit.start && !earlierExposure) || t > now || t - visit.start > WINDOW) continue;
    flag(visit.flags, row);
  }
  const totals = counts(), buckets = new Map();
  for (const { start, row, flags } of visits.values()) {
    if (start < oldest) continue;
    flags.visits = 1;
    flags.matureVisits = Number(now - start >= WINDOW);
    flags.matureConfirmed = flags.matureVisits * flags.confirmed;
    const dims = dimensions(row, start);
    const key = JSON.stringify(dims);
    if (!buckets.has(key)) buckets.set(key, { ...dims, ...counts() });
    const group = buckets.get(key);
    for (const field of Object.keys(totals)) {
      totals[field] += flags[field];
      group[field] += flags[field];
    }
  }
  const groups = [...buckets.values()].sort((a,b) => b.date.localeCompare(a.date) ||
    a.source.localeCompare(b.source) || a.medium.localeCompare(b.medium) ||
    a.campaign.localeCompare(b.campaign) || a.content.localeCompare(b.content) || a.landing.localeCompare(b.landing));
  return { asOf: new Date(now).toISOString(), timeZone, retentionDays: RETENTION, totals, groups };
}

