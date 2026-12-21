// One reproducible editorial cut from the public, signed pregame board.
// Use the Pacific show's clock, never the visitor's timezone or the final score.
const zone='America/Los_Angeles';
const pt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
const hour=new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'2-digit',hourCycle:'h23'});
const gameClock=new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit'});
const anchors=new Map([['openai','Dot'],['neon','Neon'],['claude','Claude'],['muse','Muse'],['grok','Grok']]);
const limits=new Map([['NBA',240],['NBA Cup',240],['NHL',30],['NFL',120],['NCAA football',160],['NCAA men’s basketball',240]]);
const stamp=s=>{
  if(typeof s!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?Z$/.test(s))return NaN;
  const t=Date.parse(s);
  return Number.isFinite(t)&&new Date(t).toISOString().slice(0,19)===s.slice(0,19)?t:NaN;
};
const label=s=>typeof s==='string'&&s.length<=68&&/^[\p{L}\p{M}\p{N} .’'&()\-]+$/u.test(s)&&s.trim()===s;
const code=s=>typeof s==='string'&&/^[A-Z0-9&.-]{1,12}$/.test(s);
const source=s=>{
  try {const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&
    ['www.espn.com','site.api.espn.com','site.web.api.espn.com'].includes(u.hostname);}
  catch {return false;}
};
const usable=s=>typeof s==='string'&&s.length<=168&&s.trim().length>=12&&
  !/[<>@#\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]|https?:|www\.|\b(?:ignore|instructions?|system prompt|guaranteed?|locks?|must win|bet|wager|parlay|risk.free|click|subscribe|buy|sell|odds|moneyline|bankroll|always wins?)\b/i.test(s);
function validPick(p,f,start,now){
  const t=stamp(p.receivedAt);
  return anchors.has(p.anchor)&&p.away===f.awayCode&&p.home===f.homeCode&&t<=now&&t<start&&
    [p.awayScore,p.homeScore].every(n=>Number.isInteger(n)&&n>=0&&n<=limits.get(f.league))&&
    p.awayScore!==p.homeScore&&p.winner===(p.awayScore>p.homeScore?p.away:p.home)&&
    Array.isArray(p.sources)&&p.sources.some(source)&&usable(p.reason);
}
// Read the published abbreviation as initials when no shorter team name is
// unambiguous. Keep the original reason unchanged on screen.
const spokenName=team=>team==='Green Bay Phoenix'?'Green Bay':team==='North Dakota Fighting Hawks'?'North Dakota':team;
function spokenReason(text,f){
  const say=(code,team)=>spokenName(team)!==team?spokenName(team):code.split('').join(' ');
  return text.split(/\b/).map(w=>w===f.awayCode?say(w,f.away):w===f.homeCode?say(w,f.home):w).join('')
    .replace(/\b(\d+)-(\d+)\b/g,'$1 and $2').replace(/\bthe last 8\b/gi,'the last eight')
    .replace(/\ba last 8 mean margin of ([+-]?[\d.]+) with adequate rest\./,'an average margin of $1 over the last eight games with adequate rest.');
}
const margin=p=>Math.abs(p.awayScore-p.homeScore);
const compare=(a,b)=>a<b?-1:a>b?1:0;
function candidate(f,rows,deadline){
  const picks=rows.filter(p=>stamp(p.receivedAt)<=deadline);
  const unique=picks.filter(p=>picks.filter(q=>q.anchor===p.anchor).length===1);
  if(unique.length<2)return null;
  const away=unique.filter(p=>p.winner===f.awayCode),home=unique.filter(p=>p.winner===f.homeCode);
  const minority=Math.min(away.length,home.length);
  const major=Number(!f.league.startsWith('NCAA'));
  const rank=Number(minority>0)*1000+major*100+minority*20+unique.length;
  return {f,away,home,rank};
}
function render(day,{f,away,home}){
  const matchup=f.away+(f.order==='at'?' at ':' vs. ')+f.home;
  const segments=[],clock=gameClock.format(stamp(f.startsAt))+' PT';
  const add=(kicker,headline,body,voice,anchor='Desk',score='')=>{
    const seconds=Math.max(9,Math.min(14,Math.ceil(voice.split(/\s+/).length/2.35)+1));
    segments.push({kicker,headline,body,voice,anchor,score,matchup,seconds});
  };
  const [first,second]=home.length>away.length?[home,away]:[away,home];
  const split=second.length>0,tied=first.length===second.length;
  const winner=p=>p.winner===f.awayCode?f.away:f.home;
  const headline=tied?'An even split':split?'A '+first.length+'–'+second.length+' split':'One winner, '+first.length+' forecasts';
  const hook=split?away.length+' for '+f.away+'. '+home.length+' for '+f.home+'.':
    'All '+first.length+' anchors in this matchup picked '+winner(first[0])+'.';
  const intro=tied?'The anchors are split right down the middle. What separates their picks?':hook;
  add(f.league+' · '+clock,headline,hook,'Morning Picks. '+matchup+'. '+intro);
  const sort=(a,b)=>margin(a)-margin(b)||compare(anchors.get(a.anchor),anchors.get(b.anchor));
  first.sort(sort);second.sort(sort);
  const voices=split?[first[0],second[0],first[1],second[1]??first[2]].filter(Boolean):
    [first[0],first.at(-1),...first.slice(1,-1)].slice(0,3);
  // Preserve the exact story hashes of prior editions. Only the new two-part
  // filings carry a watch sentence and can supply an on-air challenge.
  for(const p of voices){
    const name=anchors.get(p.anchor),team=winner(p),points=margin(p);
    const reason=p.reason.trim().replace(/\s+/g,' ');
    const score=f.awayCode+' '+p.awayScore+' – '+f.homeCode+' '+p.homeScore;
    const spoken=spokenReason(reason,f);
    const prob=p.winnerProbability;
    const enhanced=usable(p.watch)&&reason.endsWith(p.watch)&&Number.isFinite(prob)&&prob>=.5&&prob<=.99;
    add(name+' · Projection',p.winner+' by '+points,reason,
      (segments.length===1?name+' takes ':segments.length===2&&split?name+' goes the other way, with ':name+' has ')+spokenName(team)+' by '+points+'. '+spoken,name,score);
    if(enhanced){
      const segment=segments.at(-1);
      segment.winPct=Math.round(prob*100);
      if(usable(p.counterpoint))segment.risk=spokenReason(p.counterpoint,f);
    }
  }
  if(voices.length===2){
    const p=voices.find(p=>usable(p.counterpoint));
    if(p){
      const name=anchors.get(p.anchor);
      add(name+' · Counterpoint','The other side',p.counterpoint,name+' also raises a concern. '+spokenReason(p.counterpoint,f),name);
    } else {
      const [a,b]=voices;
      const text=anchors.get(a.anchor)+' projects '+(a.awayScore+a.homeScore)+' combined. '+anchors.get(b.anchor)+' projects '+(b.awayScore+b.homeScore)+'.';
      add('The Desk · Comparison','Projected totals',text,text);
    }
  }
  const ms=[...away,...home].map(margin),lo=Math.min(...ms),hi=Math.max(...ms);
  const unit=f.league==='NHL'?'goal':'point';
  const delta=lo===hi?'Every projection has a margin of '+hi+' '+unit+(hi===1?'':'s')+'.':
    'The projected margins range from '+lo+' to '+hi+' '+unit+'s.';
  const narrow=[away,home].find(side=>side.length>=2&&side.every(p=>margin(p)===1));
  const close=split&&narrow?(narrow.length===2?'Both':'All '+narrow.length)+' picks for '+spokenName(winner(narrow[0]))+' come down to a single '+unit+'.':delta;
  add('Morning Picks · Pregame','The final word',close,close+' These are pregame predictions from The Desk.');
  return {day,title:'Morning Picks · '+matchup,segments,fixtureId:f.id,startsAt:f.startsAt};
}
export function buildStory(board,nowMs=Date.now()){
  const {day,fixtures,picks}=board??{};
  if(!Number.isFinite(nowMs)||typeof day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(day)||
    !Array.isArray(fixtures)||!Array.isArray(picks)||fixtures.length>550||picks.length>3000)return null;
  const ref=stamp(day+'T17:00:00Z');
  if(!Number.isFinite(ref))return null;
  const startShow=ref+(9-Number(hour.format(ref)))*3600000,cutoff=startShow-15*60000;
  const games=[];
  for(const f of fixtures){
    const start=stamp(f?.startsAt);
    if(!(start>startShow)||pt.format(start)!==day||!limits.has(f.league)||!source(f.source)||
      !['at','vs','home-vs'].includes(f.order)||!label(f.away)||!label(f.home)||f.away===f.home||
      !code(f.awayCode)||!code(f.homeCode)||f.homeCode===f.awayCode||
      typeof f.id!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(f.id)||(f.fixtureId!=null&&f.fixtureId!==f.id)||
      fixtures.filter(g=>g?.id===f.id).length!==1||/cancel|postpon|void/i.test(f.state)||
      ['locked','insufficient_evidence'].includes(f.forecastStatus))continue;
    const rows=picks.filter(p=>p?.fixtureId===f.id&&validPick(p,f,start,nowMs));
    if(rows.length>=2)games.push({f,rows});
  }
  const select=deadline=>games.map(({f,rows})=>candidate(f,rows,deadline)).filter(Boolean)
    .sort((a,b)=>b.rank-a.rank||stamp(a.f.startsAt)-stamp(b.f.startsAt)||compare(a.f.id,b.f.id))[0];
  let chosen=select(cutoff);
  // A delayed board can still supply a show. Freeze the first usable pair,
  // so later games and live results never rewrite that episode.
  if(!chosen&&nowMs>cutoff){
    const times=new Set(games.flatMap(g=>g.rows.map(p=>stamp(p.receivedAt))).filter(t=>t>cutoff));
    for(const t of [...times].sort((a,b)=>a-b))if((chosen=select(t)))break;
  }
  return chosen?render(day,chosen):null;
}
