// A public, read-only supplement to the embedded board. Never replace a filed row.
import {fixtureSlot} from './desk-fixture-aliases.js';
const anchors = new Set(['grok','openai','claude','muse','neon']);
const caps = new Map([['NBA',240],['NBA Cup',240],['NHL',30],['NFL',120],
  ['NCAA football',160],['NCAA men’s basketball',240]]);
const stamp = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value)) return NaN;
  const t = Date.parse(value);
  return Number.isFinite(t) && new Date(t).toISOString().slice(0,19) === value.slice(0,19) ? t : NaN;
};
const label = v => typeof v === 'string' && v.trim() && v.length <= 1000 &&
  !/[<>\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(v);
const link = value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch { return false; }
};
function scores(row, league) {
  const limit = caps.get(league);
  return !!limit && [row.awayScore, row.homeScore].every(n => Number.isSafeInteger(n) &&
    n >= 0 && n <= limit && !(n === 0 && limit === 240) && !(n === 1 && /football|NFL/.test(league)));
}
// Reject competing identities in a single response, regardless of their order.
function unique(rows, key) {
  const byKey = new Map();
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const id = key(row);
    if (!byKey.has(id)) byKey.set(id, row);
    else if (JSON.stringify(byKey.get(id)) !== JSON.stringify(row)) byKey.set(id, null);
  }
  return byKey;
}

function publicCall(row) {
  const c=row.call;
  if (!c || !label(c.reason) || ![row.away,row.home].includes(c.team)) return null;
  if (c.kind==='straight_up' && c.team===row.winner && c.points===null)
    return Object.freeze({kind:c.kind,team:c.team,points:null,reason:c.reason});
  const l=c.line,age=stamp(row.receivedAt)-stamp(l?.observedAt);
  if (c.kind!=='spread'||!(age>=0&&age<=900000)||!link(l?.source)||new URL(l.source).hostname!=='site.api.espn.com'||
      l.provider!=='ESPN / DraftKings'||!Number.isFinite(l.homePoints)||!Number.isInteger(l.homePoints*2)||
      !l.homePoints||Math.abs(l.homePoints)>80||c.points!==(c.team===row.home?l.homePoints:-l.homePoints))return null;
  return Object.freeze({kind:c.kind,team:c.team,points:c.points,reason:c.reason,
    line:Object.freeze({homePoints:l.homePoints,source:l.source,provider:l.provider,observedAt:l.observedAt})});
}

// A price decision can arrive after the forecast. Only the server can grade it,
// including props, which cannot be settled from a game's final score.
function publicPaper(row,game,now) {
  const p=row.paper,start=stamp(game[7]),at=stamp(p?.pricedAt);
  if(!p||!label(p.reason)||!(at>=stamp(row.receivedAt)&&at<=now&&at<start))return null;
  if(p.decision==='pass')return Object.freeze({decision:'pass',reason:p.reason,pricedAt:p.pricedAt});
  const observed=stamp(p.observedAt);
  // Permit the public prop threshold syntax (e.g. "Player > 17.5 points")
  // without widening the normal text gate to allow markup.
  const selectionText=p.category==='prop'&&typeof p.selection==='string'?
    p.selection.replace(/ [<>] (?=\d)/,' compared with '):p.selection;
  if(p.decision!=='pick'||!['favorite','underdog','spread','prop','even'].includes(p.category)||
     !label(selectionText)||p.selection.length>250||!(observed<=at&&at-observed<=120000)||
     !Number.isFinite(p.decimalOdds)||p.decimalOdds<=1||p.decimalOdds>1001||
     ![p.probability,p.breakEven].every(n=>Number.isFinite(n)&&n>0&&n<1)||
     Math.abs(p.breakEven-1/p.decimalOdds-(p.category==='prop'?0:.005))>.000001||
     !Number.isFinite(p.netRoi)||p.netRoi<.05||p.netRoi>p.decimalOdds-1+.001)return null;
  if(p.category==='prop'){
    if(p.provider!=='Polymarket international'||p.team!=null||p.americanOdds!=null||p.points!=null)return null;
  }else{
    const a=p.americanOdds;
    if(p.provider!=='ESPN / DraftKings'||![row.away,row.home].includes(p.team)||!Number.isSafeInteger(a)||
       Math.abs(a)<100||Math.abs(a)>100000||Math.abs(p.decimalOdds-(a<0?1-100/a:1+a/100))>1e-7)return null;
    if(p.category==='spread'? !Number.isFinite(p.points)||!p.points||!Number.isInteger(p.points*2)||Math.abs(p.points)>80:p.points!=null)return null;
  }
  const {category,selection,team,points,americanOdds,decimalOdds,provider,observedAt,pricedAt,probability,breakEven,netRoi,reason}=p;
  const outcome=now>start&&['win','loss','void','push'].includes(p.outcome)?p.outcome:null;
  return Object.freeze({decision:'pick',category,selection,team:team??null,points:points??null,americanOdds:americanOdds??null,
    decimalOdds,provider,observedAt,pricedAt,probability,breakEven,netRoi,reason,...(outcome?{outcome}:{})});
}
function canEnrich(previous,entry,paper) {
  if(!paper)return false;
  const {paper:prior,...receipt}=previous;
  if(JSON.stringify(receipt)!==JSON.stringify(entry))return false;
  if(!prior)return true;
  if(prior.outcome||!paper.outcome)return false;
  const {outcome,...terms}=paper;
  return JSON.stringify(prior)===JSON.stringify(terms);
}

export function mergeBoard(state, packet, day, now = Date.now()) {
  if (packet?.day !== day || ![packet.fixtures,packet.picks,packet.finals].every(Array.isArray)) return false;
  const {games, leagues, dayOf, timeOf, picks, finals, sources, hasPick, hasFinal} = state;
  const known = new Map(games.map(g => [g[6],g]));
  const inventory = games.filter(g=>dayOf(new Date(g[7]))===day).map(g=>({
    awayCode:g[0],away:g[1],homeCode:g[2],home:g[3],league:leagues[g[4]],id:g[6],startsAt:g[7],order:g[9]
  }));
  let changed = false;
  const rejected = new Set();
  for (const [id, f] of unique(packet.fixtures, f => f.id)) {
    rejected.add(id);
    if (!f || typeof id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(id) ||
        !caps.has(f.league) || !leagues.includes(f.league) || !Number.isFinite(stamp(f.startsAt)) ||
        dayOf(new Date(f.startsAt)) !== day || ![f.awayCode,f.homeCode,f.away,f.home].every(label) ||
        f.awayCode === f.homeCode || !['at','vs','home-vs'].includes(f.order)) continue;
    const g = known.get(id);
    if (g) {
      if (g[0] !== f.awayCode || g[2] !== f.homeCode || stamp(g[7]) !== stamp(f.startsAt) ||
          leagues[g[4]] !== f.league) continue;
    } else {
      if (!link(f.source)) continue;
      const {conflict,replace} = fixtureSlot(f,inventory,packet);
      if (conflict) continue;
      if (replace && (picks.has(replace.id) || finals.has(replace.id) || state.eligibility?.has(replace.id) ||
          [...anchors].some(key=>hasPick(replace.id,key)) ||
          (state.hasFiling ? state.hasFiling(replace.id) : hasFinal(replace.id)))) continue;
      const origin = 'live-' + id;
      const game = Object.freeze([f.awayCode,f.away,f.homeCode,f.home,leagues.indexOf(f.league),
        timeOf(new Date(f.startsAt)),id,f.startsAt,origin,f.order]);
      if (replace) {
        games[games.indexOf(known.get(replace.id))]=game;
        inventory[inventory.indexOf(replace)]=f;
        known.delete(replace.id);
      } else {
        games.push(game);
        inventory.push(f);
      }
      known.set(id,game);
      sources.set(origin,['Schedule source',f.source]);
      changed = true;
    }
    const status=f.state==='canceled'&&f.forecastStatus==='closed'?'canceled':f.forecastStatus;
    if(state.eligibility && ['eligible','closed','insufficient_evidence','locked'].includes(f.forecastStatus) &&
       state.eligibility.get(id)!==status) {
      state.eligibility.set(id,status); changed=true;
    }
    rejected.delete(id);
  }
  const match = row => {
    const g = known.get(row?.fixtureId);
    return g && !rejected.has(g[6]) && g[0] === row.away && g[2] === row.home &&
      dayOf(new Date(g[7])) === day && scores(row, leagues[g[4]]) ? g : null;
  };
  for (const row of unique(packet.picks,p => JSON.stringify([p.fixtureId,p.anchor])).values()) {
    const game = match(row);
    if (!game || !anchors.has(row.anchor) || hasPick(row.fixtureId,row.anchor) ||
        !label(row.model) || !label(row.reason) ||
        (row.counterpoint != null && !label(row.counterpoint)) ||
        !(stamp(row.receivedAt) <= now && stamp(row.receivedAt) < stamp(game[7])) ||
        (row.startsAt != null && stamp(row.startsAt) !== stamp(game[7])) ||
        row.awayScore === row.homeScore || row.winner !== (row.awayScore > row.homeScore ? game[0] : game[2]) ||
        (row.anchor === 'neon' && row.model !== 'gemini-4-neon')) continue;
    const {fixtureId,anchor,away,home,awayScore,homeScore,receivedAt,winner,model,reason,counterpoint} = row;
    const scoreForecast = Object.freeze({fixtureId,away,home,awayScore,homeScore,receivedAt});
    const call=publicCall(row);
    const entry = Object.freeze({winner,model,reason,counterpoint,receivedAt,availableAt:receivedAt,scoreForecast,
      ...(call?{call}:{}),...(Number.isFinite(row.winnerProbability)&&row.winnerProbability>=.5&&row.winnerProbability<1?{winnerProbability:row.winnerProbability}:{}),
      sources:Array.isArray(row.sources) ? row.sources.filter(link) : []});
    const previous=picks.get(fixtureId)?.[anchor],paper=publicPaper(row,game,now);
    if(previous&&!canEnrich(previous,entry,paper))continue;
    const enriched=paper?Object.freeze({...(previous??entry),paper}):entry;
    picks.set(fixtureId, Object.freeze({...picks.get(fixtureId), [anchor]:enriched}));
    changed = true;
  }
  for (const row of unique(packet.finals, x=>x.fixtureId).values()) {
    const game = match(row);
    if (!game || hasFinal(row.fixtureId) || finals.has(row.fixtureId) || !link(row.source) ||
        stamp(row.startsAt) !== stamp(game[7]) || !(stamp(row.startsAt) < now) ||
        (row.awayScore === row.homeScore && leagues[game[4]] !== 'NFL')) continue;
    const {fixtureId,away,home,awayScore,homeScore,source} = row;
    const winner = awayScore === homeScore ? null : awayScore > homeScore ? away : home;
    finals.set(fixtureId,Object.freeze({fixtureId,away,home,awayScore,homeScore,source,winner,status:winner?'final':'tie'}));
    changed = true;
  }
  if (changed) state.days.add(day);
  return changed;
}

export function watchBoard(state, {win=window, doc=document, read=fetch, now=Date.now}={}) {
  const last = new Map();
  let pending = false, again = false, active = "";
  async function check() {
    const today = state.dayOf(new Date(now()));
    if (doc.hidden) return;
    if (pending) { again=true; return; }
    if (active!==today) { last.clear(); active=today; }
    const past=state.pastDay?.(today);
    const requested=[today,state.nextDay(today,1)];
    if (past && /^\d{4}-\d\d-\d\d$/.test(past) && past<today && past>=state.nextDay(today,-90)) requested.push(past);
    const days=requested.filter(day=>now()-(last.get(day)??-Infinity)>=180000);
    if (!days.length) return;
    for(const day of days) last.set(day,now());
    pending = true;
    try {
      const payloads = await Promise.allSettled(days.map(async day => {
        const res = await read('/api/desk-autopilot/board?day=' + encodeURIComponent(day), {
          credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000)
        });
        if (!res.ok) return null;
        return res.json();
      }));
      if (today !== state.dayOf(new Date(now()))) return;
      const changed = [];
      for (let i=0;i<days.length;i++) {
        if (payloads[i].status === 'fulfilled' && mergeBoard(state,payloads[i].value,days[i],now())) changed.push(days[i]);
      }
      if (changed.length) state.changed(changed);
    } finally {
      pending = false;
      if(again){again=false;void check();}
    }
  }
  const timer = win.setInterval(check, 15000);
  doc.addEventListener('visibilitychange',check);
  win.addEventListener('focus',check);
  win.addEventListener('pageshow',check);
  win.addEventListener('hashchange',check);
  state.archiveDate?.addEventListener('change',check);
  void check();
  return () => {
    win.clearInterval(timer);
    doc.removeEventListener('visibilitychange',check);
    win.removeEventListener('focus',check);
    win.removeEventListener('pageshow',check);
    win.removeEventListener('hashchange',check);
    state.archiveDate?.removeEventListener('change',check);
  };
}
if (typeof window !== 'undefined') window.deskWatchBoard = watchBoard;
