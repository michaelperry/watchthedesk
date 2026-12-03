// Display-only pilot. Official verified finals and standings never use this cache.
export const NBA_SCORE_PILOT = Object.freeze({
  fixture:'0022600331', away:'NYK', home:'MIL', startsAt:'2026-12-03T01:00:00Z',
  date:'2026-12-02', official:'https://www.nba.com/game/nyk-vs-mil-0022600331'
});
const base='https://api.balldontlie.io/v1/games';
const interval=20_000, staleAfter=60_000, timeout=4_000, maxBackoff=3600_000;
const start=Date.parse(NBA_SCORE_PILOT.startsAt);
const reply=(state, snapshot=null,status=200,now=Date.now())=>Response.json({
  fixture:NBA_SCORE_PILOT.fixture,state,snapshot,stale:!!snapshot&&snapshot.phase!=='final'&&now-Date.parse(snapshot.checkedAt)>=staleAfter
},{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const points=x=>Number.isSafeInteger(x)&&x>=0&&x<=300;
const sameFixture=g=>g&&Number.isSafeInteger(g.id)&&g.id>0&&g.visitor_team?.abbreviation===NBA_SCORE_PILOT.away&&
  g.home_team?.abbreviation===NBA_SCORE_PILOT.home&&Date.parse(g.datetime)===start;
function phaseOf(g){
  if(g.postponed===true)return 'postponed';
  const valid=['scheduled','in_progress','final','postponed','canceled','delayed','suspended','abandoned'];
  if(g.status_state!==undefined)return valid.includes(g.status_state)?g.status_state:null;
  if(g.status==='Final')return 'final';
  if(g.status==='Halftime'||/^(?:[1-4](?:st|nd|rd|th) Qtr|(?:\d+)?OT)$/.test(g.status))return 'in_progress';
  return /^\d{1,2}:\d{2}\s*(?:am|pm)\s*ET$/i.test(g.status)?'scheduled':null;
}
export function normalizeScore(g,previous,now){
  if(!sameFixture(g))return null;
  const phase=phaseOf(g);
  if(!phase)return null;
  const hasScore=phase==='in_progress'||phase==='final'||phase==='suspended';
  if(hasScore&&(!points(g.visitor_team_score)||!points(g.home_team_score)||!Number.isSafeInteger(g.period)||g.period<1||g.period>20))return null;
  if(phase==='final'&&g.visitor_team_score===g.home_team_score)return null;
  const period=hasScore?g.period:null;
  const halftime=phase==='in_progress'&&g.status==='Halftime';
  const clock=phase==='in_progress'&&!halftime&&typeof g.time==='string'&&/^(?:[0-9]|1[0-2]):[0-5][0-9](?:\.\d)?$/.test(g.time.trim())?g.time.trim():null;
  const checkedAt=new Date(now).toISOString();
  const awayScore=hasScore?g.visitor_team_score:null,homeScore=hasScore?g.home_team_score:null;
  const changed=!previous||['phase','period','halftime','clock','awayScore','homeScore'].some(k=>previous[k]!==({phase,period,halftime,clock,awayScore,homeScore})[k]);
  const scoreChanged=!previous||previous.awayScore!==awayScore||previous.homeScore!==homeScore||previous.halftime!==halftime;
  return {phase,period,halftime,clock,awayScore,homeScore,checkedAt,changedAt:changed?checkedAt:previous.changedAt,
    scoreChangedAt:scoreChanged?checkedAt:previous.scoreChangedAt};
}
export function providerRetryAt(res,now){
  const value=res.headers.get('Retry-After');const seconds=value&&/^\d+$/.test(value)?Number(value)*1000:NaN;
  const ms=Number.isFinite(seconds)?seconds:value?Date.parse(value)-now:NaN;
  return now+Math.max(interval,Math.min(maxBackoff,Number.isFinite(ms)?ms:60_000));
}
async function poll(env,now,get){
  if(env.DESK_SCORE_PILOT_ENABLED!=='1'||!env.DB||typeof env.BALLDONTLIE_API_KEY!=='string'||!env.BALLDONTLIE_API_KEY.trim())return reply('not_configured',null,200,now);
  if(now<start-10*60_000)return reply('waiting',null,200,now);
  const bind=(sql,...args)=>env.DB.prepare(sql).bind(...args);
  const id=NBA_SCORE_PILOT.fixture;
  const terminal=new Set(['final','canceled','postponed','abandoned']);
  try{
    const row=await bind('SELECT due_at, payload FROM desk_score_pilot WHERE id=?',id).first();
    const data=JSON.parse(row?.payload||'{}');
    const snapshot=data.snapshot??null;
    const display=()=>reply(snapshot?'snapshot':data.state??'waiting',snapshot,200,now);
    if(now>start+5*60*60_000||terminal.has(snapshot?.phase)||now<(row?.due_at??0))return display();
    // Atomic across Cloudflare isolates. Never make an upstream request if D1 is unavailable.
    const ticket=now+interval;
    const claim=await bind(`INSERT INTO desk_score_pilot (id,due_at) VALUES (?,?)
      ON CONFLICT(id) DO UPDATE SET due_at=excluded.due_at WHERE desk_score_pilot.due_at<=? RETURNING id`,id,ticket,now).first();
    if(!claim)return display();
    const providerId=Number.isSafeInteger(data.providerId)&&data.providerId>0?data.providerId:null;
    const save=(due,payload)=>bind('UPDATE desk_score_pilot SET due_at=?, payload=? WHERE id=? AND due_at=?',
      due,JSON.stringify(payload),id,ticket).run();
    let res;
    try{
      res=await get(providerId?`${base}/${providerId}`:`${base}?dates%5B%5D=${NBA_SCORE_PILOT.date}&per_page=100`,{
        headers:{Authorization:env.BALLDONTLIE_API_KEY},signal:AbortSignal.timeout(timeout),redirect:'error'});
    }catch{
      await save(ticket,{...data,state:'unavailable'});
      return reply(snapshot?'snapshot':'unavailable',snapshot,200,now);
    }
    if(!res.ok){
      // A vanished provider ID may be replaced. Rebind only by the same exact
      // teams and tip time on the next slot; never serve another matchup.
      await save(res.status===429?providerRetryAt(res,now):res.status===401||res.status===403?now+5*60_000:ticket,
        {...data,...(providerId&&res.status===404?{providerId:null}:{}),state:'unavailable'});
      return reply(snapshot?'snapshot':'unavailable',snapshot,200,now);
    }
    let body;
    try{
      body=await res.json();
    }catch{
      // A malformed HTML/JSON upstream response is not a reason to hide a known score.
      await save(ticket,{...data,state:'unavailable'});
      return reply(snapshot?'snapshot':'unavailable',snapshot,200,now);
    }
    const rows=providerId?[body?.data]:Array.isArray(body?.data)&&!body?.meta?.next_cursor?body.data:[];
    const matched=rows.filter(g=>sameFixture(g)&&(!providerId||g.id===providerId));
    const next=matched.length===1&&normalizeScore(matched[0],snapshot,now);
    if(!next){
      await save(ticket,{...data,state:'unavailable'});
      return reply(snapshot?'snapshot':'unavailable',snapshot,200,now);
    }
    // Same exact fixture can be corrected, but never overwrite underway
    // scoreboard data with a stale upstream pregame replica.
    if(snapshot&&['in_progress','suspended'].includes(snapshot.phase)&&next.phase==='scheduled'){
      await save(ticket,{...data,state:'unavailable'});
      return reply('snapshot',snapshot,200,now);
    }
    await save(ticket,{state:'snapshot',providerId:matched[0].id,snapshot:next});
    return reply('snapshot',next,200,now);
  }catch{return reply('unavailable',null,200,now);}
}
export function gameCenterScoreRoute(request,env,now=Date.now(),get=fetch){
  const url=new URL(request.url);
  if(url.pathname!=='/api/desk-game-score')return;
  if(request.method!=='GET')return new Response(null,{status:405,headers:{Allow:'GET'}});
  if(url.searchParams.getAll('fixture').length!==1||url.searchParams.get('fixture')!==NBA_SCORE_PILOT.fixture)return reply('not_covered',null,404,now);
  return poll(env,now,get);
}
