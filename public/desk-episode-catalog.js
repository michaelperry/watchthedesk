// The publisher and open tabs accept the same narrow set of owner-controlled media URLs.
export const mediaOrigin = 'https://watch-the-desk-media.open-panda-1520.chatgpt.site';
const formats = {poster: /\.(?:webp|png|jpe?g)$/, mp4: /\.mp4$/, stream: /\.m3u8$/,
  audio: /\.mp3$/, captions: /\.vtt$/};
function media(value, kind, day) {
  if (typeof value !== 'string' || !formats[kind].test(value)) return;
  const remote = value.startsWith(mediaOrigin + '/');
  const path = remote ? value.slice(mediaOrigin.length) : value.replace(/^\.\//, '/');
  if (!path.startsWith('/video/') && !(remote && path.startsWith('/assets/' + day + '/'))) return;
  // Test the original bytes before a URL parser can collapse traversal components.
  if (!/^\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)+$/.test(path)) return;
  return remote ? value : path;
}

export function checkedEpisode(row) {
  const {day, title, visibleFrom, page} = row ?? {};
  const when = Date.parse(visibleFrom);
  if (!/^\d{4}-\d\d-\d\d$/.test(day) || !Number.isFinite(Date.parse(day)) ||
      new Date(day).toISOString().slice(0, 10) !== day || typeof title !== 'string' || !title.trim() ||
      !Number.isFinite(when) || typeof page !== 'string' || !/^\/[a-z0-9-]+$/.test(page)) return null;
  const result = {day, title, visibleFrom, page, description: typeof row.description === 'string' ? row.description : ''};
  for (const kind of Object.keys(formats)) {
    if (row[kind] == null && kind !== 'mp4' && kind !== 'poster') continue;
    const file = media(row[kind], kind, day);
    if (!file) return null;
    result[kind] = file;
  }
  if (typeof row.fixture === 'string' && /^[a-zA-Z0-9-]+$/.test(row.fixture)) result.fixture = row.fixture;
  if (typeof row.length === 'string' && /^\d+:\d{2}$/.test(row.length)) result.length = row.length;
  return result;
}

export function latestEpisode(feed, day, now = Date.now()) {
  if (feed?.schemaVersion !== 1 || !Array.isArray(feed.episodes)) return null;
  const entries = feed.episodes.filter(e => e?.day === day);
  if (entries.length !== 1) return null;
  const episode = checkedEpisode(entries[0]);
  if (!episode || !(Date.parse(episode.visibleFrom) <= now)) return null;
  const {mp4, stream, ...fields} = episode;
  return {...fields, video: mp4, hls: stream};
}

// Revalidate one small, already-public JSON file. No providers or private APIs.
export function watchEpisodes({getDay, changed, doc = document, win = window, read = fetch, now = Date.now}) {
  let loading = false, previous = '', lastCheck = -Infinity;
  const check = async () => {
    if (doc.hidden || loading || now() - lastCheck < 15000) return;
    lastCheck = now();
    loading = true;
    try {
      const response = await read('/desk-terminal-editions-v1.json', {
        cache: 'no-cache', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) return;
      const day = getDay();
      const release = latestEpisode(await response.json(), day, now());
      if (!release || day !== getDay()) return;
      const revision = JSON.stringify(release);
      if (revision !== previous) {
        changed(day, release);
        previous = revision;
      }
    } catch {
      // Keep the last known approved edition on a failed refresh. Retry on the next tick.
    } finally { loading = false; }
  };
  const timer = win.setInterval(check, 120000);
  doc.addEventListener('visibilitychange', check);
  win.addEventListener('pageshow', check);
  win.addEventListener('focus', check);
  void check();
  return () => {
    win.clearInterval(timer);
    doc.removeEventListener('visibilitychange', check);
    win.removeEventListener('pageshow', check);
    win.removeEventListener('focus', check);
  };
}
if (typeof window !== 'undefined') window.deskWatchEpisodes = watchEpisodes;
