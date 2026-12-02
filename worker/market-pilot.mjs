import {slate,marketSubject,marketDays} from "./market-pilot-slate.mjs";
const PATH = '/api/desk-market-pilot';
const START = Date.parse('2026-11-29T08:00:00Z');
const KICK = Object.fromEntries(Object.entries(slate).map(([id,row])=>[marketSubject(id),Date.parse(row.startsAt)]));
const SUNDAY_END = Date.parse('2026-11-30T08:00:00Z');
const END = Date.parse(Object.values(marketDays).at(-1).end);
const BUCKET=Object.fromEntries(Object.entries(slate).map(([id,row])=>[marketSubject(id),marketDays[row.day??row.path.slice(-10)]?.bucket]));
const SOURCES = new Set(['instagram','x','direct','other']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const EPISODES = new Set(['seahawks-49ers-nov29','76ers-rockets-nov28','panthers-bucs-nov30']);
const SCHEMA = `CREATE TABLE IF NOT EXISTS desk_market_pilot_events (
  bucket TEXT NOT NULL, visit TEXT NOT NULL, event TEXT NOT NULL,
  subject TEXT NOT NULL, source TEXT NOT NULL, occurred_at TEXT NOT NULL,
  PRIMARY KEY (bucket, visit, event, subject)
)`;
const INSERT = `INSERT OR IGNORE INTO desk_market_pilot_events
  (bucket, visit, event, subject, source, occurred_at) VALUES (?,?,?,?,?,?)`;
const result = status => new Response(null,{status,headers:{'Cache-Control':'no-store'}});

async function readPayload(request) {
  const length = request.headers.get('content-length');
  if (length && (!/^\d+$/.test(length) || Number(length)>400)) return null;
  const body = request.body?.getReader();
  if (!body) return null;
  const bytes = new Uint8Array(400);
  let used=0;
  try {
    while(true){
      const {done,value}=await body.read();
      if(done) break;
      if(used+value.length>bytes.length){await body.cancel();return null;}
      bytes.set(value,used);used+=value.length;
    }
    return JSON.parse(new TextDecoder().decode(bytes.subarray(0,used)));
  } catch { return null; }
}

async function record(request, env, now){
  if(request.method!=='POST') return result(405);
  if(request.headers.get('origin')!==new URL(request.url).origin) return result(403);
  if(request.headers.get('sec-fetch-site')==='cross-site') return result(403);
  if(request.headers.get('content-type')?.split(';')[0]!=='application/json') return result(415);
  const data=await readPayload(request);
  if(!data || typeof data!=='object' || Array.isArray(data)) return result(400);
  const {event, subject, visit, source, qa=false}=data;
  if(typeof visit!=='string'||!UUID.test(visit)||!SOURCES.has(source)||typeof qa!=='boolean'||
     Object.keys(data).some(k=>!['event','subject','visit','source','qa'].includes(k))) return result(400);
  const isEpisode=event==='episode_start' && EPISODES.has(subject);
  const isCard=(event==='card_view'||event==='outbound_click')&&typeof subject==='string'&&Object.hasOwn(KICK,subject);
  if(!isEpisode&&!isCard) return result(400);
  if(!qa&&(now<START||now>=END||(isEpisode&&now>=SUNDAY_END)||(isCard&&now>=KICK[subject]))) return result(204);
  if(qa&&now>=END) return result(204);
  if(!env.DB) return result(503);
  try {
    await env.DB.prepare(SCHEMA).run();
    const make=(name)=>env.DB.prepare(INSERT).bind(qa?'qa':isCard?BUCKET[subject]:'pilot',visit,name,subject,source,new Date(now).toISOString());
    // An outbound action also proves exposure. Store both atomically if the
    // observer and click fire together (including keyboard navigation).
    if(event==='outbound_click') await env.DB.batch([make('card_view'),make(event)]);
    else await make(event).run();
    return result(204);
  } catch { return result(503); }
}

export function marketPilotRoute(request, env, now=Date.now()){
  if(new URL(request.url).pathname!==PATH) return;
  return record(request,env,now);
}
