import {baseline, mergeBoard} from './terminal-baseline.generated.mjs';

const calendar = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Los_Angeles',
  year:'numeric',month:'2-digit',day:'2-digit'});
const dayOf = date => calendar.format(date);
const leagues = ['NBA','NBA Cup','NHL','NFL','NCAA football','NCAA men’s basketball'];
const anchors = ['grok','openai','muse','claude','neon'];
const alias = key => key === 'openai' ? 'dot' : key;

// Join only pregame, identity-checked filings. The generated validator is the
// same one used by the public board. Never export raw receipts, models or reports.
async function terminalDay(day, now, readBoard, source) {
  const original = source.days.find(d => d.day === day);
  const edition = source.episodes?.find(e => e.day === day);
  const episode = edition ? (Date.parse(edition.visibleFrom) <= now ? edition.page : null)
    : original?.episode ?? null;
  const rows = original?.games ?? [];
  const fallback = () => ({day,games:rows.map(({id,away,home,picks})=>({id,away,home,picks})),episode});
  if (typeof readBoard !== 'function') return fallback();
  try {
    const packet = await readBoard(day);
    const byId = new Map(rows.map(g=>[g.id,g]));
    const games = rows.map(g=>[g.awayCode,g.away,g.homeCode,g.home,leagues.indexOf(g.league),'',
      g.id,g.startsAt,'',g.order]);
    const picks = new Map();
    const state = {games,leagues,dayOf,timeOf:()=>'',picks,finals:new Map(),sources:new Map(),days:new Set(),
      hasFinal:()=>true,
      hasFiling:id=>Boolean(byId.get(id)?.picks.length),
      hasPick:(id,key)=>byId.get(id)?.picks.some(p=>p.anchor===alias(key) && p.forecast)};
    if (!mergeBoard(state,packet,day,now)) return fallback();
    return {day, games:games.map(([awayCode,away,,home,,,id])=>{
      const filed = new Map((byId.get(id)?.picks ?? []).map(p=>[p.anchor,p]));
      const live = picks.get(id);
      for (const key of anchors) {
        const entry = live?.[key];
        if (!entry) continue;
        const anchor = alias(key);
        const prior = filed.get(anchor);
        if (prior?.forecast) continue;
        const {awayScore,homeScore,receivedAt} = entry.scoreForecast;
        const forecast = {team:entry.winner === awayCode ? away : home,awayScore,homeScore,
          reason:entry.reason.trim(),counterpoint:entry.counterpoint?.trim() || null,receivedAt};
        const call=entry.call;
        const selected=call?{kind:call.kind,team:call.team===awayCode?away:home,points:call.points,reason:call.reason,
          ...(call.line?{provider:call.line.provider,observedAt:call.line.observedAt}:{})}:null;
        filed.set(anchor,{anchor,forecast,...(entry.paper?{paper:entry.paper}:{}),...(selected?{call:selected}:{}),market:prior?.market ?? null,spread:prior?.spread ?? null});
      }
      return {id,away,home,picks:[...filed.values()]};
    }),episode};
  } catch {
    // A D1 outage on one day must not hide the other day or the embedded filings.
    return fallback();
  }
}

export async function terminalPayload(readBoard, now=Date.now(), source=baseline) {
  const today = dayOf(new Date(now));
  const tomorrow = new Date(Date.parse(today+'T12:00:00Z')+86400000).toISOString().slice(0,10);
  const days = await Promise.all([today,tomorrow].map(day=>terminalDay(day,now,readBoard,source)));
  return {schemaVersion:1,days};
}

export function terminalLive(request, _env, readBoard) {
  if (new URL(request.url).pathname !== '/desk-terminal-picks-v1.json') return;
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const headers = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff'};
  if (request.method === 'HEAD') return new Response(null,{headers});
  return terminalPayload(readBoard).then(data=>new Response(JSON.stringify(data)+'\n',{headers}));
}
