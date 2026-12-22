const leagues = new Map([
  ['NFL','football/nfl'], ['NBA','basketball/nba'], ['NBA Cup','basketball/nba'],
  ['NHL','hockey/nhl'], ['NCAA men’s basketball','basketball/mens-college-basketball'],
  ['NCAA football','football/college-football'], ['UEFA Champions League','soccer/uefa.champions'],
  ['UEFA Europa League','soccer/uefa.europa']
]);
const root='https://site.api.espn.com/apis/site/v2/sports/';
const norm=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]/g,'');
const sides=c=>['away','home'].map(side=>c?.competitors?.find(t=>t.homeAway===side));
const matches=(t,code,name)=>t && (norm(t.team?.abbreviation)===norm(code) ||
  [t.team?.displayName,t.team?.shortDisplayName].some(v=>v && norm(v)===norm(name)));
export async function gameLiveFeedJson(url, get){
  const r=await get(url,{signal:AbortSignal.timeout(5000),cf:{cacheEverything:true,cacheTtl:15}});
  if(!r.ok)throw Error('Feed unavailable');
  return r.json();
}
export function snapshot(summary,event){
  const c=summary.header?.competitions?.[0];
  const board=event.competitions[0];
  if(!c || String(c.id)!==String(board.id))return null;
  const teams=sides(c);
  if(!teams.every((t,i)=>t?.team?.id && t.team.id===sides(board)[i]?.team?.id))return null;
  const state=c.status?.type?.state;
  if(!['pre','in','post'].includes(state))return null;
  const pairs=teams.map(t=>summary.boxscore?.teams?.find(b=>b.team?.id===t.team.id)?.statistics??[]);
  const stats=pairs[0].flatMap(a=>{
    const b=pairs[1].find(v=>v.name===a.name);
    return a.label && a.displayValue!=null && b?.displayValue!=null ?
      [{label:a.label,away:String(a.displayValue),home:String(b.displayValue)}]:[];
  }).slice(0,10);
  const last=summary.plays?.at(-1)??summary.drives?.current?.plays?.at(-1);
  const p=summary.winprobability?.at(-1);
  const scores=teams.map(t=>/^\d+$/.test(String(t.score))?Number(t.score):null);
  const clock=c.status?.displayClock, period=c.status?.period;
  const aligned=state==='in' && p?.playId && String(p.playId)===String(last?.id)
    && last.period?.number===period && last.clock?.displayValue===clock
    && last.awayScore===scores[0] && last.homeScore===scores[1];
  return {state,phase:c.status.type.shortDetail??c.status.type.description,clock,period,scores,stats,
    lastPlay:last?.text??null,playTime:last?.wallclock??null,
    homeProbability:aligned && Number.isFinite(p.homeWinPercentage) && p.homeWinPercentage>0 &&
      p.homeWinPercentage<1?p.homeWinPercentage:null};
}
export function gameLiveRoute(req,get=fetch,now=Date.now(),key=null){
  const u=new URL(req.url);
  if(u.pathname!=='/api/desk-game-live')return;
  const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
  if(req.method!=='GET')return reply({},405);
  const q=u.searchParams, league=leagues.get(q.get('league')), start=Date.parse(q.get('start'));
  if(!league || !Number.isFinite(start) || ['away','home','awayName','homeName'].some(k=>!q.get(k)||q.get(k).length>100))return reply({},400);
  if(now<start-30*60000 || now>start+16*3600000)return reply({status:'outside'});
  return (async()=>{
    try{
      const date=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(start).replaceAll('-','');
      const board=await gameLiveFeedJson(root+league+'/scoreboard?dates='+date+'&limit=500'+(league.includes('college-basketball')?'&groups=50':''),get);
      const events=(board.events??[]).filter(e=>{
        const c=e.competitions?.[0], [away,home]=sides(c);
        return Math.abs(Date.parse(c?.date??e.date)-start)<=3*3600000 &&
          matches(away,q.get('away'),q.get('awayName')) && matches(home,q.get('home'),q.get('homeName'));
      });
      if(events.length!==1 || !/^\d+$/.test(events[0].id))return reply({status:'unmatched'});
      const e=events[0], detail=await gameLiveFeedJson(root+league+'/summary?event='+e.id,get);
      const game=snapshot(detail,e);
      if(game && league==='basketball/nba')game.quote=await nbaQuote(game,q,start,key,get,now);
      return reply(game?{status:'ok',game,checkedAt:new Date(now).toISOString()}:{status:'unavailable'});
    }catch{return reply({status:'unavailable'},503);}
  })();
}

export async function nbaQuote(game,fixture,start,key,get,now){
  if(!key || game.state!=='in')return null;
  const read=async path=>{
    const r=await get('https://api.balldontlie.io/'+path,{headers:{Authorization:key},signal:AbortSignal.timeout(2200),cf:{cacheEverything:true,cacheTtl:12}});
    if(!r.ok)throw Error('Market feed unavailable');
    return (await r.json()).data;
  };
  try{
    const day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(start);
    const rows=await read('v1/games?dates[]='+day);
    const team=(v,side)=>v && (norm(v.abbreviation)===norm(fixture.get(side))||norm(v.full_name)===norm(fixture.get(side+'Name')));
    const matched=rows.filter(r=>team(r.visitor_team,'away') && team(r.home_team,'home') &&
      Math.abs(Date.parse(r.datetime)-start)<3600000 && r.home_team_score===game.scores[1] &&
      r.visitor_team_score===game.scores[0] && r.period===game.period && r.time?.trim()===game.clock);
    if(matched.length!==1 || !Number.isSafeInteger(matched[0].id))return null;
    const id=matched[0].id, odds=await read('v2/odds?game_ids[]='+id+'&per_page=100');
    const validOdd=n=>Number.isSafeInteger(n)&&Math.abs(n)>=100;
    const lastPlay=Date.parse(game.playTime);
    const fresh=odds.filter(row=>{
      const t=Date.parse(row.updated_at);
      return row.game_id===id && typeof row.vendor==='string' && t>=start && t<=now &&
        now-t<=45000 && (!Number.isFinite(lastPlay)||t>=lastPlay) &&
        validOdd(row.moneyline_away_odds) && validOdd(row.moneyline_home_odds);
    }).sort((a,b)=>Date.parse(b.updated_at)-Date.parse(a.updated_at))[0];
    if(!fresh)return null;
    return {book:fresh.vendor,asOf:fresh.updated_at,odds:[fresh.moneyline_away_odds,fresh.moneyline_home_odds],
      total:Number(fresh.total_value)>0 && validOdd(fresh.total_over_odds)?Number(fresh.total_value):null};
  }catch{return null;}
}
