// Only the subscription worker may produce outcomes. No reporting route.
const MS_DAY = 86400000;
const MAX_BYTES = 768;
const publicEvents = new Set(['page_view','video_start','video_half','cta_view','share_intent','signup_attempt']);
const sources = new Set(['direct','instagram','x','tiktok','reddit','youtube','facebook','threads','bluesky','partner','email','search','other']);
const media = new Set(['','organic_social','social','organic','referral','email','cpc','paid_social','video','other']);
const labels = new Set(['','other','lakers_wolves_1216','nba_picks_1215','houston_bama_1208','pregame_split','story_link',
  'split01','hook_a','hook_b','story_a','story_b','video_a','video_b','profile_link','newsletter','story','profile','bio','bio_link','reel','result','pregame','recap','clip','split','launch','evergreen','pinned','share','organic']);
const tag = x => typeof x === 'string' && (labels.has(x) || /^h_[0-9a-f]{16}$/.test(x));
const pages = new Set(['episodes','dallas-denver','home','games','archive','track-record','daily-dog','simulator','subscribe','other','video','game']);
const page = x => typeof x === 'string' && x.length<=72 && (pages.has(x) ||
  /^(?:[a-z0-9]{1,16}-){1,6}(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\d\d(?:-full|-reel)?$/.test(x) ||
  /^game\/(?:00\d{8}|(?:nhl|nfl|ncaam|ncaaf|nba|ufc)-[a-z0-9-]{1,55})$/.test(x));
const fields = ['visit','page','landing','source','medium','campaign','content'];
function valid(d) {
  return d && typeof d==='object' && Object.keys(d).length===fields.length && fields.every(k=>typeof d[k]==='string') &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(d.visit) &&
    page(d.page) && page(d.landing) && sources.has(d.source) && media.has(d.medium) && tag(d.campaign) && tag(d.content);
}
function excluded(request) {
  const url = new URL(request.url), h=request.headers;
  return !['https://watchthedesk.com','https://www.watchthedesk.com'].includes(url.origin) ||
    h.get('DNT')==='1' || h.get('Sec-GPC')==='1' || h.get('X-Desk-QA')==='1' ||
    url.searchParams.get('desk_qa')==='1' || url.searchParams.get('desk_pilot_qa')==='1' ||
    /bot\b|crawler|spider|headless|lighthouse|preview|facebookexternalhit|slurp|curl\/|wget\//i.test(h.get('User-Agent')||'');
}
const bytes = s => new TextEncoder().encode(s);
const hex = buffer => Array.from(new Uint8Array(buffer),n=>n.toString(16).padStart(2,'0')).join('');
async function matchKey(env,cycle) {
  if (!cycle || !env.DESK_EMAIL_LINK_SECRET) return null;
  const key=await crypto.subtle.importKey('raw',bytes(env.DESK_EMAIL_LINK_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',key,bytes('desk-growth-v1/'+cycle)));
}
async function save(db,d,event,scope,now,key=null,newContact) {
  const visit=hex(await crypto.subtle.digest('SHA-256',bytes('desk-growth-v1/'+d.visit))).slice(0,32);
  const insert=db.prepare(
    'INSERT INTO desk_growth_events (visit,event,page,landing,source,medium,campaign,content,scope,occurred_ms,confirmation_key) '+
    'VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(visit,event,page,scope) DO NOTHING'
  ).bind(visit,event,d.page,d.landing,d.source,d.medium,d.campaign,d.content,scope,now,key);
  // Indexed cleanup on writes. No subscriber records are modified or retained here.
  const results=await db.batch([
    db.prepare('DELETE FROM desk_growth_events WHERE occurred_ms < ?').bind(now-35*MS_DAY),
    db.prepare('UPDATE desk_growth_events SET confirmation_key=NULL WHERE confirmation_key IS NOT NULL AND occurred_ms < ?').bind(now-7*MS_DAY),
    insert
  ]);
  if (results.some(x=>!x.success)) throw Error('metric_write_failed');
  // A deduplicated outcome can include a repeat request followed by a new
  // address in the same visit. Never downgrade an already recorded first insert.
  // Older databases still retain the outcome above while the migration rolls out.
  if(typeof newContact==='boolean'){
    await db.prepare('UPDATE desk_growth_events SET new_contact=MAX(COALESCE(new_contact,0),?) WHERE visit=? AND event=? AND page=? AND scope=?')
      .bind(Number(newContact),visit,event,d.page,scope).run();
  }
}
function response(status) {
  return new Response(null,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex',...(status===405?{Allow:'POST'}:{})}});
}
async function readPayload(request) {
  if (!request.body || Number(request.headers.get('Content-Length'))>MAX_BYTES) return null;
  const reader=request.body.getReader(), decoder=new TextDecoder('utf-8',{fatal:true});
  let text='',size=0;
  try {
    for (;;) {
      const {done,value}=await reader.read();
      if(done) break;
      size+=value.byteLength;
      if(size>MAX_BYTES){await reader.cancel();return null;}
      text+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(text+decoder.decode());
  } catch {return null;} finally {reader.releaseLock();}
}
async function ingest(request,env,now) {
  if(request.method!=='POST')return response(405);
  if(request.headers.get('Origin')!==new URL(request.url).origin ||
     ![null,'same-origin'].includes(request.headers.get('Sec-Fetch-Site')))return response(403);
  if(request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return response(415);
  if(excluded(request))return response(204);
  const d=await readPayload(request);
  if(!d||!publicEvents.has(d.event))return response(400);
  const {event,scope='',...context}=d;
  if(!valid(context)||!(event==='signup_attempt'?['all','next'].includes(scope):scope===''))return response(400);
  try {await save(env.DB,context,event,scope,now);return response(204);}
  catch {return response(503);}
}
export function growthRoute(request,env,now=Date.now()) {
  if(new URL(request.url).pathname==='/api/desk-growth')return ingest(request,env,now);
}
// Never let an analytics failure change a subscriber's response or send behavior.
export async function signupMetric(request,env,scope,outcome,cycle,now,newContact) {
  try {
    const header=request.headers.get('X-Desk-Metrics');
    if(!header || header.length>MAX_BYTES || excluded(request))return;
    const d=JSON.parse(header);
    if(!valid(d)||!['all','next'].includes(scope)||!['check_email','saved_no_email'].includes(outcome))return;
    const key=outcome==='check_email'?await matchKey(env,cycle):null;
    await save(env.DB,d,outcome,scope,now,key,newContact);
  } catch { /* Measurement is optional. */ }
}
export async function confirmedMetric(request,env,cycle,scope,now) {
  try {
    if(excluded(request))return;
    const key=await matchKey(env,cycle);
    if(!key)return;
    // Credit the earliest eligible offer. Use the actual confirmed preference, never the submitted one.
    await env.DB.batch([
      env.DB.prepare(
        "INSERT OR IGNORE INTO desk_growth_events (visit,event,page,landing,source,medium,campaign,content,scope,occurred_ms) "+
        "SELECT visit,'confirmed',page,landing,source,medium,campaign,content,?,? FROM desk_growth_events "+
        "WHERE confirmation_key=? AND event='check_email' AND scope=? AND occurred_ms BETWEEN ? AND ? ORDER BY occurred_ms LIMIT 1"
      ).bind(scope,now,key,scope,now-7*MS_DAY,now),
      env.DB.prepare('UPDATE desk_growth_events SET confirmation_key=NULL WHERE confirmation_key=?').bind(key)
    ]);
  } catch { /* A signed confirmation is still valid when analytics are unavailable. */ }
}

