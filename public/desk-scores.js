// Read-only scoreboard. Provider results never enter the Desk's settlement ledger.
(() => {
  'use strict';
  const competitions = new Map([['NBA','NBA'],['NBA Cup','NBA'],['NHL','NHL'],['NFL','NFL'],
    ['NCAA men’s basketball','NCAAM'],['NCAA football','NCAAF']]);
  const interruptions = {postponed:'Postponed', delayed:'Delayed', suspended:'Suspended', canceled:'Canceled'};
  const clock = new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'2-digit',second:'2-digit'});
  const scoreNumber = n => Number.isSafeInteger(n) && n >= 0 && n <= 300;
  function normalize(game, league, row, now) {
    const start = Date.parse(game[7]), checked = Date.parse(row?.checkedAt);
    if (!row || row.source !== 'ESPN' || row.id !== game[6] || !competitions.has(league) ||
        row.league !== competitions.get(league) || start !== Date.parse(row.startsAt) ||
        row.away !== game[0] || row.home !== game[2] || !Number.isFinite(checked) || checked > now+10000) return null;
    const base = {provider:'ESPN', checked, stamp:clock.format(checked)+' PT'};
    if (Object.hasOwn(interruptions,row.state)) return {...base,status:row.state,label:interruptions[row.state]};
    const {awayScore,homeScore} = row;
    if (checked < start || now < start || !scoreNumber(awayScore) || !scoreNumber(homeScore)) return null;
    const points = {...base,awayScore,homeScore};
    if (row.state === 'final') {
      const cap = {NBA:240,NCAAM:240,NHL:30,NFL:120,NCAAF:160}[row.league];
      if ((awayScore === homeScore && league !== 'NFL') || Math.max(awayScore,homeScore)>cap ||
          (cap===240 && Math.min(awayScore,homeScore)===0)) return null;
      const winner = awayScore === homeScore ? null : awayScore > homeScore ? game[0] : game[2];
      return {...points,status:winner?'final':'tie',winner};
    }
    if (row.state !== 'live') return null;
    const phase = typeof row.phase === 'string' && row.phase.length <= 40 && !/[<>\x00-\x1f]/.test(row.phase) ? row.phase : '';
    if (row.stale || now-checked >= 60000) return {...points,status:'last'};
    const {away,home,tie}=row.chance??{};
    const valid=[away,home,tie].every(n=>Number.isFinite(n)&&n>=0&&n<=1) &&
      Math.abs(away+home+tie-1)<=.0001 && (tie===0||league==='NFL');
    return {...points,phase,status:'live',...(valid?{chance:{away,home,tie}}:{})};
  }
  function create({games,leagueOf,dayOf,official,now=Date.now,read=fetch,doc=document}) {
    const batches = new Map(), views = new WeakMap();
    const last = ({chance,phase,...score}) => ({...score,status:'last'});
    function forGame(game) {
      const final = official(game);
      if (final) return final;
      const batch = batches.get(dayOf(new Date(game[7])));
      // On a cold visit, the scores can arrive before the daily slate does.
      let score = batch?.scores.get(game[6]);
      if (!score && batch?.rows?.has(game[6])) {
        score = normalize(game,leagueOf(game),batch.rows.get(game[6]),now()) ?? undefined;
        if (score) batch.scores.set(game[6],score);
      }
      if (!score || (score.status !== 'live' && score.status !== 'last')) return score;
      return batch.failed || now()-score.checked >= 60000 ? last(score) : score;
    }
    // One fixture can have simultaneous board, feature and detail views. Keep the link,
    // focus, open analysis and media intact as the clock and points change.
    function bind(host,game,paint) {
      let previous;
      const update = () => {
        const score = forGame(game), key = JSON.stringify(score ?? null);
        if (key === previous) return;
        previous = key;
        paint(score);
      };
      host.dataset.scoreWatch = game[6];
      views.set(host,update);
      update();
    }
    function paint() {
      for (const host of doc.querySelectorAll('[data-score-watch]')) views.get(host)?.();
    }
    async function refresh(day) {
      if (doc.hidden || !day) return;
      const time = now();
      const slate = games().filter(g=>competitions.has(leagueOf(g)) && Date.parse(g[7])<=time+600000 && dayOf(new Date(g[7]))===day);
      if (!slate.length) return;
      const batch = batches.get(day) ?? {scores:new Map(),due:0};
      if (batch.busy || time < batch.due) return;
      batches.set(day,batch);
      batch.busy=true;
      batch.due=time+15000;
      try {
        const response=await read('/api/desk-scoreboard?day='+encodeURIComponent(day),{
          cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(10000)
        });
        if (!response.ok) throw Error('Score service unavailable');
        const data=await response.json();
        if (data.day!==day || !Array.isArray(data.games) || data.state==='unavailable') throw Error('No current feed');
        const rows = new Map();
        for (const r of data.games) if (typeof r?.id==='string') rows.set(r.id,rows.has(r.id)?null:r);
        batch.rows=rows;
        for (const g of games()) {
          const row=rows.get(g[6]), prior=batch.scores.get(g[6]);
          if ((!row && !prior) || dayOf(new Date(g[7]))!==day) continue;
          const next=normalize(g,leagueOf(g),row,now());
          if (!next) {
            if (prior?.status==='live') batch.scores.set(g[6],last(prior));
            continue;
          }
          if (prior?.checked===next.checked) {
            if (prior.status==='live' && next.status==='last') batch.scores.set(g[6],last(prior));
            continue;
          }
          if (prior && (prior.checked>next.checked ||
             (['final','tie'].includes(prior.status) && !['final','tie'].includes(next.status)))) continue;
          batch.scores.set(g[6],next);
        }
        batch.failed=false;
      } catch {
        batch.failed=true;
      } finally {batch.busy=false;}
    }
    return {bind,refresh,paint,forGame};
  }
  window.deskScores = Object.freeze({create,normalize});
})();
