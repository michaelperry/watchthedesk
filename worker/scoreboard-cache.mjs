import {refreshBatch} from '../lib/scoreboard-cache.mjs';
import {gameLiveFeedJson} from './game-live.mjs';
const path='/api/desk-scoreboard';
const period = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
function dayKey(now){
 const fields=Object.fromEntries(period.formatToParts(now).map(({type,value})=>[type,value]));
 return fields.year+'-'+fields.month+'-'+fields.day;
}
const pathways={nba:'basketball/nba',nhl:'hockey/nhl',nfl:'football/nfl',ncaaf:'football/college-football',ncaam:'basketball/mens-college-basketball'};
const leagueNames={nba:'NBA',nhl:'NHL',nfl:'NFL',ncaaf:'NCAAF',ncaam:'NCAAM'};
const boardLeagues=new Map([['NBA','nba'],['NBA Cup','nba'],['NHL','nhl'],['NFL','nfl'],
 ['NCAA football','ncaaf'],['NCAA men’s basketball','ncaam']]);
const aliases={nba:{NY:'NYK',NO:'NOP',GS:'GSW',UTAH:'UTA',SA:'SAS',WSH:'WAS'},nfl:{WSH:'WAS'},nhl:{TB:'TBL',NJ:'NJD',LA:'LAK',SJ:'SJS',MON:'MTL'}};
const team=(league,t)=>{
 const c=t?.team?.abbreviation;
 return aliases[league]?.[c]??c;
};
const score=x=>typeof x==='string'&&/^\d{1,3}$/.test(x)?Number(x):Number.isSafeInteger(x)?x:null;
const matchKey=(away,home,start)=>[away,home,Date.parse(start)].join('|');
// Provider IDs are a display-only join. Never alter the canonical schedule.
const verifiedDisplayBindings=Object.freeze({
 '401892904':{league:'nhl',fixtureId:'2026020509',away:'WSH',home:'SEA',scheduled:'2026-12-11T02:30:00Z'}
});
const school=s=>String(s??'').normalize('NFKD').toLowerCase()
 .replace(/['’]/g,'').replace(/^university of\s+/,'').replace(/\s+university$/,'')
 .replace(/\bst\.?$/,'state').replace(/[^a-z0-9]/g,'');
const schoolAlias=Object.freeze({
 umes:'marylandeasternshore',stthomasmn:'stthomas',calstfullerton:'calstatefullerton',
 southeasternla:'selouisiana',armywestpoint:'army',northernky:'northernkentucky',
 westernill:'westernillinois',nccentral:'northcarolinacentral',prairieview:'prairieviewam',uni:'northerniowa'
});
const schoolKey=(s)=>{const key=school(s);return schoolAlias[key]??key;};
const schoolIs=(label,provider)=>{
 const a=schoolKey(label),b=schoolKey(provider?.team?.location);
 if(a==="miamifl")return b==="miami"&&String(provider?.team?.id)==="2390";
 return a.length>1&&b.length>1&&a===b;
};
const college=(league)=>league==='ncaaf'||league==='ncaam';

// The daily slate adds games after the site build. Use only its server-stored
// identities, never a caller-supplied fixture or upstream URL.
async function dayFixtures(db,day,fixtures){
 const embedded=fixtures.filter(f=>dayKey(Date.parse(f.start))===day);
 let daily;
 try{
  const row=await db.prepare('SELECT fixtures FROM desk_auto_days WHERE day=?').bind(day).first();
  daily=JSON.parse(row?.fixtures??'[]');
 }catch{return embedded;}
 if(!Array.isArray(daily))return embedded;
 const index=new Map(embedded.map(f=>[f.publicId,f]));
 for(const f of daily){
  const league=boardLeagues.get(f?.league), start=Date.parse(f?.startsAt);
  if(!league||!Number.isFinite(start)||dayKey(start)!==day||f.fixtureId!==f.id||
     typeof f.id!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,99}$/.test(f.id)||
     ![f.espnEventId,f.awayTeamId,f.homeTeamId].every(id=>typeof id==='string'&&/^\d{1,18}$/.test(id))||
     f.awayTeamId===f.homeTeamId||!['at','vs'].includes(f.order)||
     ![f.awayCode,f.homeCode].every(code=>typeof code==='string'&&/^[A-Z0-9][A-Z0-9 .&'/-]{0,39}$/.test(code))||
     f.awayCode===f.homeCode)continue;
  const prior=index.get(f.id);
  if(prior&&(prior.league!==league||prior.away!==f.awayCode||prior.home!==f.homeCode||
     Date.parse(prior.start)!==start||prior.neutral!==(f.order==='vs')||prior.id!==f.sourceFixtureId))continue;
  const game=prior??{league,id:f.id,publicId:f.id,start:f.startsAt,away:f.awayCode,home:f.homeCode,neutral:f.order==='vs'};
  index.set(f.id,{...game,espnEventId:f.espnEventId,awayTeamId:f.awayTeamId,homeTeamId:f.homeTeamId});
 }
 return [...index.values()];
}

// Construct a short display label from numeric period/clock data. Do not pass
// through provider descriptions, which can contain unrelated commentary.
function livePhase(league,{type,period,displayClock}){
 if(type.name==='STATUS_HALFTIME')return 'Halftime';
 if(!Number.isInteger(period)||period<1||period>20)return;
 const regulation=league==='ncaam'?2:league==='nhl'?3:4;
 const part=period>regulation?(period===regulation+1?'OT':(period-regulation)+'OT'):
   league==='ncaam'?period+'H':(league==='nhl'?'P':'Q')+period;
 if(type.name==='STATUS_END_PERIOD')return 'End '+part;
 const clock=typeof displayClock==='string'&&/^(?:\d{1,2}:[0-5]\d(?:\.\d)?|\d{1,2}\.\d)$/.test(displayClock);
 return clock?part+' · '+displayClock:part;
}

// ESPN attaches its model to the most recent play, not the running clock.
// Keep the three probabilities distinct (an NFL game can end tied).
function playChance(c,eventId,league,swap,a,h){
 const play=c.situation?.lastPlay, p=play?.probability;
 if(!p||String(c.id)!==eventId||!/^\d+$/.test(play.id)||!String(play.id).startsWith(eventId)||
    String(play.id).length<=eventId.length)return;
 if(play.team?.id!=null&&![a.team?.id,h.team?.id].includes(play.team.id))return;
 if((play.awayScore!=null&&score(play.awayScore)!==score(a.score))||
    (play.homeScore!=null&&score(play.homeScore)!==score(h.score))||
    (play.period?.number!=null&&play.period.number!==c.status.period))return;
 const {homeWinPercentage:home,awayWinPercentage:away,tiePercentage:tie}=p;
 if(![away,home,tie].every(n=>Number.isFinite(n)&&n>=0&&n<=1)||
    Math.abs(away+home+tie-1)>.0001||(tie>0&&league!=='nfl'))return;
 return swap?{away:home,home:away,tie}:{away,home,tie};
}

export function scoreboardRows(body,league,fixtures){
 const exact=new Map(),events=new Map();
 for(const f of fixtures){
  if(f.espnEventId){
   events.set(f.espnEventId,events.has(f.espnEventId)?null:f);
   continue;
  }
  const key=matchKey(f.away,f.home,f.start);
  exact.set(key,exact.has(key)?null:f);
 }
 const rows=[];
 for(const e of body?.events??[]){
  if(!/^\d+$/.test(String(e?.id??''))||e.competitions?.length!==1)continue;
  const c=e.competitions[0];
  const a=c?.competitors?.find(x=>x.homeAway==='away'),h=c?.competitors?.find(x=>x.homeAway==='home');
  if(c?.competitors?.length!==2||!a||!h)continue;
  const away=team(league,a),home=team(league,h),eventId=String(e.id);
  let f=exact.get(matchKey(away,home,c.date)),swap=false;
  if(events.has(eventId)){
   f=events.get(eventId);
   if(!f||f.league!==league||String(c.id)!==eventId||Date.parse(c.date)!==Date.parse(f.start)||
      (e.date!=null&&Date.parse(e.date)!==Date.parse(f.start))||f.neutral!==(c.neutralSite===true))continue;
   const direct=String(a.team?.id)===f.awayTeamId&&String(h.team?.id)===f.homeTeamId;
   swap=f.neutral&&String(h.team?.id)===f.awayTeamId&&String(a.team?.id)===f.homeTeamId;
   if(!direct&&!swap)continue;
  }else if(college(league)){
   const possible=fixtures.flatMap(x=>{
    if(x.espnEventId||Date.parse(c.date)!==Date.parse(x.start))return [];
    if(schoolIs(x.awayName,a)&&schoolIs(x.homeName,h))return [{x,swap:false}];
    if(x.neutral&&c.neutralSite===true&&schoolIs(x.awayName,h)&&schoolIs(x.homeName,a))return [{x,swap:true}];
    return [];
   });
   if(possible.length!==1)continue;
   [{x:f,swap}]=possible;
  }
  const known=verifiedDisplayBindings[eventId];
  if(known){
   if(known.league!==league||String(c.id)!==eventId||known.away!==away||known.home!==home||
      !Number.isFinite(Date.parse(c.date))||dayKey(Date.parse(c.date))!==dayKey(Date.parse(known.scheduled)))continue;
   const bound=fixtures.filter(x=>x.id===known.fixtureId&&x.away===away&&x.home===home&&x.start===known.scheduled);
   if(bound.length!==1||(f&&f!==bound[0]))continue;
   f=bound[0];
  }
  if(!f||Object.entries(verifiedDisplayBindings).some(([id,b])=>b.league===league&&b.fixtureId===f.id&&id!==eventId))continue;
  const type=c.status?.type;
  if(!type||e.status?.type&&['name','state','completed'].some(k=>e.status.type[k]!==type[k]))continue;
  const state=type.state==='post'&&type.completed===true&&['STATUS_FINAL','STATUS_FINAL_OVERTIME','STATUS_FINAL_SHOOTOUT'].includes(type.name)?'final':
    type.state==='in'&&type.completed===false&&['STATUS_IN_PROGRESS','STATUS_HALFTIME','STATUS_END_PERIOD'].includes(type.name)?'live':
    ({STATUS_SCHEDULED:'scheduled',STATUS_POSTPONED:'postponed',STATUS_CANCELED:'canceled',STATUS_CANCELLED:'canceled',STATUS_DELAYED:'delayed',STATUS_SUSPENDED:'suspended'})[type.name];
  if(!state)continue;
  const phase=state==='live'?livePhase(league,c.status):null;
  const chance=state==='live'?playChance(c,eventId,league,swap,a,h):null;
  rows.push({id:f.id,start:f.start,away:f.away,home:f.home,awayScore:score((swap?h:a).score),homeScore:score((swap?a:h).score),
    state,...(phase?{phase}:{}),...(chance?{chance}:{})});
 }
 return rows;
}
async function sourceRows(league,day,fixtures,get){
 const group=league==='ncaam'?'&groups=50':league==='ncaaf'?'&groups=80':'';
 const url='https://site.api.espn.com/apis/site/v2/sports/'+pathways[league]+'/scoreboard?dates='+day.replaceAll('-','')+'&limit=500'+group;
 const body=await gameLiveFeedJson(url,get);
 return scoreboardRows(body,league,fixtures);
}
const json=(body,status=200)=>Response.json(body,{status,headers:{
 'Cache-Control':status===200?'public, max-age=0, s-maxage=5':'no-store','X-Content-Type-Options':'nosniff'
}});
export function scoreboardCacheRoute(request,env,fixtures,now=Date.now(),get=fetch){
 const u=new URL(request.url);
 if(u.pathname!==path)return;
 if(request.method!=='GET')return json({state:'method_not_allowed'},405);
 if([...u.searchParams].some(([k])=>k!=='day')||u.searchParams.getAll('day').length>1)return json({state:'invalid_date'},400);
 const today=dayKey(now),previous=new Date(Date.parse(today+'T12:00:00Z')-86400000).toISOString().slice(0,10),day=u.searchParams.get('day')??today;
 if(day!==today&&day!==previous)return json({state:'outside_window',day,games:[]});
 if(!env.DB)return json({state:'unavailable',day,games:[]},503);
 return (async()=>{
  const slate=await dayFixtures(env.DB,day,fixtures);
  const eligible=slate.filter(f=>Date.parse(f.start)<=now+600_000);
  if(!eligible.length)return json({state:'waiting',day,games:[]});
  const leagues=Object.keys(pathways);
  const results=await Promise.all(leagues.map(async league=>{
   const group=eligible.filter(f=>f.league===league);
   if(!group.length)return {games:[],status:'not_scheduled'};
   // When every started game has ended, cap the long cache at the next tip.
   const nextStart=Math.min(...slate.filter(f=>f.league===league&&Date.parse(f.start)>now+600_000).map(f=>Date.parse(f.start)));
   let snapshot,status,detail;
   try{
    ({snapshot,state:status,detail}=await refreshBatch({db:env.DB,key:league+':'+day,fixtures:group,now,
      intervalMs:15_000,nextStart,fetchRows:()=>sourceRows(league,day,group,get)}));
   }catch{return {games:[],status:'unavailable',detail:'storage_error'};}
   const games=group.flatMap(f=>{
    const g=snapshot?.games?.[f.id];
    if(!g||!['live','final','postponed','canceled','suspended','delayed'].includes(g.state)||
       g.start!==f.start||g.away!==f.away||g.home!==f.home)return [];
    const stale=g.state==='live'&&Boolean(snapshot.failedAt||g.checkedAt!==snapshot.checkedAt||now-Date.parse(g.checkedAt)>=60_000);
    return [{id:f.publicId,startsAt:g.start,away:g.away,home:g.home,awayScore:g.awayScore,homeScore:g.homeScore,
      state:g.state,league:leagueNames[league],source:"ESPN",checkedAt:g.checkedAt,stale,...(g.phase?{phase:g.phase}:{}),
      ...(g.state==='live'&&!stale&&g.chance?{chance:g.chance}:{})}];
   });
   return {games,status,detail};
  }));
  const games=results.flatMap(r=>r.games);
  return json({state:games.length?'available':results.some(r=>r.status==='unavailable'||r.status==='stale')?'unavailable':'waiting',day,games,coverage:Object.fromEntries(results.map((r,i)=>[leagueNames[leagues[i]],{count:r.games.length,status:r.status,...(r.detail?{detail:r.detail}:{})}]))});
 })();
}
