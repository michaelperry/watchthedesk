// Pregame-only evidence. Read the current season from ESPN without selecting
// any market, projection, commentary or betting fields. No model calls.
import {researchFor} from './methods.mjs';
// Reuse a schedule only for the exact object discovered in this run.
// Never serialize provider calendars, players or scouting notes into the
// signed slate, another job's inputs, or any public response.
const scouting=new WeakMap();
export function rememberScouting(f,playStyle,verified){
  scouting.set(f,{playStyle,verified,identity:f.identitySha256});
}
const sports = [
  ['basketball/nba',46,240,['NBA','NBA Cup']],
  ['hockey/nhl',90,30,['NHL']],
  ['football/nfl',28,120,['NFL']],
  ['basketball/mens-college-basketball',41,240,['NCAAM','NCAAB','NCAA men’s basketball',"NCAA men's basketball"]],
  ['football/college-football',23,160,['NCAAF','NCAA football']]
];
const definitions = new Map(sports.flatMap(([path,league,max,labels])=>
  labels.map(label=>[label,{path,league,max,base:'https://site.api.espn.com/apis/site/v2/sports/'+path}])));
const sides=['away','home'], hour=3600000, maxBytes=10*1024*1024;
const clock=now=>typeof now==='function'?now():now;
const numeric=v=>/^\d{1,18}$/.test(String(v??''));
const date=s=>typeof s==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?Z$/.test(s)?Date.parse(s):NaN;
const signed=n=>Math.abs(n)<0.05?'0.0':(n>0?'+':'')+n.toFixed(1);
const sum=(rows,key)=>rows.reduce((v,r)=>v+r[key],0);
const fresh=(ms,at,limit)=>ms<=at&&ms>=at-limit;
const seasonFor=(d,f)=>d.path.startsWith('football/')?
  new Date(date(f.startsAt)-120*24*hour).getUTCFullYear():
  new Date(date(f.startsAt)+120*24*hour).getUTCFullYear();
const standingsUrl=d=>'https://site.api.espn.com/apis/v2/sports/'+d.path+'/standings';

// Bound transport, memory and wall time. An absent or malformed feed never
// erases existing pregame evidence or creates a synthetic stat.
async function read(url,fetchImpl,now,deadline) {
  try {
    const signal=AbortSignal.any([deadline,AbortSignal.timeout(5500)]);
    const res=await fetchImpl(url,{method:'GET',redirect:'error',credentials:'omit',cache:'no-store',
      signal,headers:{Accept:'application/json'}});
    if(!res.ok || Number(res.headers?.get?.('content-length'))>maxBytes)return;
    let data;
    if(res.body?.[Symbol.asyncIterator]){
      const chunks=[];let n=0;
      for await(const chunk of res.body){
        n+=chunk.byteLength;
        if(n>maxBytes)return;
        chunks.push(chunk);
      }
      data=JSON.parse(Buffer.concat(chunks,n).toString('utf8'));
    }else data=await res.json();
    const nowMs=clock(now),serverDate=res.headers?.get?.('date');
    if(signal.aborted || (serverDate && !fresh(Date.parse(serverDate),nowMs,6*hour)) ||
       (data?.timestamp && !fresh(date(data.timestamp),nowMs,6*hour)))return;
    return data;
  }catch{return;}
}
function standings(data,d) {
  if(!data?.uid?.includes('~l:'+d.league+'~')||!Array.isArray(data.children))return;
  const teams=new Map();
  for(const group of data.children){
    if(!Array.isArray(group?.standings?.entries))continue;
    for(const entry of group.standings.entries){
      const id=String(entry?.team?.id);
      if(!numeric(id)||!Array.isArray(entry.stats))continue;
      if(teams.has(id)){teams.set(id,null);continue;}
      // School feeds repeat names for venue/conference splits. Only accept
      // types for the unsplit season totals.
      const get=key=>{
        const list=entry.stats.filter(s=>s?.type===key);
        return list.length===1?list[0].value:NaN;
      };
      const w=get('wins'),l=get('losses'),extra=d.league===90?get('otlosses'):d.league===28?get('ties'):0;
      const n=w+l+extra, pf=get('pointsfor'),pa=get('pointsagainst');
      if(![w,l,extra,pf,pa].every(x=>Number.isSafeInteger(x)&&x>=0) ||
         n<2||n>100||Math.max(pf,pa)>n*d.max||pf-pa!==get('pointdifferential')||
         (d.league===90&&get('gamesplayed')!==n)||
         (d.max===240&&Math.min(pf,pa)<n))continue;
      teams.set(id,{n,pf,pa});
    }
  }
  return {season:data.season?.year,teams};
}
function recentLeader(own,d){
  const field=d.max===240?'points':d.max===120||d.max===160?'passingLeader':null;
  if(!field||!Array.isArray(own.leaders))return;
  const records=own.leaders.filter(x=>x?.name===field);
  if(records.length!==1||!Array.isArray(records[0].leaders)||records[0].leaders.length!==1)return;
  const {athlete,value}=records[0].leaders[0]??{};
  if(!numeric(athlete?.id)||!Number.isSafeInteger(value)||value<=0||value>(field==='points'?d.max:900)||
    !/^[\p{L}][\p{L}\p{M} .’'-]{1,36}$/u.test(athlete.displayName??'')||
    (athlete.team?.id!=null&&String(athlete.team.id)!==String(own.id)))return;
  return athlete.displayName+' led with '+value+(field==='points'?' points':' passing yards');
}
function schedule(data,id,d,at) {
  if(String(data?.team?.id)!==id||data.status!=='success'||!Array.isArray(data.events)||
     !fresh(date(data.timestamp),at,6*hour)||data.events.length>160)return;
  const events=new Map(),games=[];
  for(const e of data.events){
    if(!numeric(e?.id)||e.competitions?.length!==1)continue;
    const c=e.competitions[0],t=date(e.date),key=String(e.id);
    if(events.has(key))return; // Ambiguous or duplicate game.
    if(!Number.isFinite(t)||String(c?.id)!==key||date(c.date)!==t||
       !Array.isArray(c.competitors)||c.competitors.length!==2||e.season?.year!==data.season?.year)continue;
    const own=c.competitors.find(x=>String(x?.team?.id)===id),other=c.competitors.find(x=>String(x?.team?.id)!==id);
    if(!own||!numeric(other?.team?.id)||String(own.id)!==id||String(other.id)!==String(other.team.id)||
       !['home','away'].includes(own.homeAway)||other.homeAway!==(own.homeAway==='away'?'home':'away'))continue;
    const status=c.status?.type, opp=String(other.team.id);
    const pre=status?.state==='pre'&&status.completed===false&&status.name==='STATUS_SCHEDULED';
    const row={key,t,opp,pre,city:c.venue?.address?.city,neutral:c.neutralSite===true,side:own.homeAway,phase:e.seasonType?.type};
    events.set(key,row);
    if(t>=at||e.seasonType?.type!==2||status?.state!=='post'||status.completed!==true||
       !['STATUS_FINAL','STATUS_FINAL_OVERTIME','STATUS_FINAL_SHOOTOUT'].includes(status.name))continue;
    const pf=own.score?.value,pa=other.score?.value;
    if(![pf,pa].every(v=>Number.isSafeInteger(v)&&v>=(d.max===240?1:0)&&v<=d.max)||
       (pf===pa&&d.league!==28)|| (typeof own.winner==='boolean'&&own.winner!==(pf>pa))||
       (typeof other.winner==='boolean'&&other.winner!==(pa>pf)))continue;
    games.push({...row,pf,pa,leader:recentLeader(own,d),margin:pf-pa,teamCode:own.team.abbreviation,teamName:own.team.displayName});
  }
  return {season:data.season?.year,events,games:games.sort((a,b)=>b.t-a.t)};
}
// A bowl feed can contain just the upcoming bowl. Request the regular
// season explicitly and reconcile the final scores with the scoreboard.
function seasonScoring(games,team) {
  const n=games.length,w=games.filter(g=>g.pf>g.pa).length;
  if(n<2||!team.records.includes('overall '+w+'-'+(n-w)))return;
  const recent=games.slice(0,5);
  return n+' regular-season finals, '+(sum(games,'pf')/n).toFixed(1)+' scored and '+
    (sum(games,'pa')/n).toFixed(1)+' allowed per game, last '+recent.length+' mean margin '+signed(sum(recent,'margin')/recent.length);
}
// Only the scoreboard can establish the game. Team schedules can add facts
// to that exact fixture, never create or change an identity or kickoff.
export async function collegeEvidence({f,a,h,year,kind},{fetchImpl,now,deadline}) {
  const d=definitions.get(f.league),bowl=kind==='bowl';
  if(!d||year!==seasonFor(d,f)||d.league!==(bowl?23:41))return;
  const sources=[a,h].map(team=>d.base+'/teams/'+team.teamId+'/schedule'+
    (bowl?'?season='+year+'&seasontype=2':''));
  const data=await Promise.all(sources.map(url=>read(url,fetchImpl,now,deadline)));
  const at=clock(now),facts=[],verified=[];
  if(!(date(f.startsAt)>at+120000))return;
  for(const [i,team] of [a,h].entries()){
    const raw=data[i],s=schedule(raw,team.teamId,d,at);
    if(!s||s.season!==year)return;
    // A schedule header can abbreviate a team differently (AF vs AFA).
    // The team ID is already checked by schedule(). Require the full name
    // and every scored game to corroborate the scoreboard before using it.
    if(raw.team.abbreviation!==team.abbr&&!(bowl&&/^[A-Z0-9]{1,8}$/.test(raw.team.abbreviation??'')&&
       raw.team.displayName===team.name&&s.games.length>=2&&
       s.games.every(g=>g.teamCode===team.abbr&&g.teamName===team.name)))return;
    verified.push({id:team.teamId,source:sources[i],at,calendar:s});
    if(!bowl){
      const target=s.events.get(f.espnEventId);
      if(!target?.pre||target.phase!==2||target.t!==date(f.startsAt)||target.opp!==(i?a:h).teamId||
         target.neutral||target.side!==sides[i])return;
      // ESPN men's basketball group 50 is Division I, 51 is Non-NCAA
      // Division I. Do not infer a division or a 0-0 record from absence.
      const group=raw.team.groups;
      if(i===0){
        if(group?.id!=='51'||group.parent?.id!=='52'||group.isConference!==false||raw.team.recordSummary)return;
        const game=s.games[0];
        facts.push('ESPN lists this opponent outside Division I. Overall record unavailable'+
          (game?'. Latest ESPN-tracked final '+new Date(game.t).toISOString().slice(0,10)+': '+game.pf+'-'+game.pa:''));
        continue;
      }
      if(group?.parent?.id!=='50'||group.isConference!==true)return;
    }
    const form=seasonScoring(s.games,team);
    if(!form||!team.records.includes('overall '+raw.team.recordSummary))return;
    facts.push((bowl?'':'Division I, ')+form);
  }
  return {facts,sources,verified};
}
function profile(f,side,d,table,history) {
  const id=String(f[side+'TeamId']),opponent=String(f[side==='home'?'awayTeamId':'homeTeamId']);
  const code=f[side+'Code'],target=history?.events.get(String(f.espnEventId)),start=date(f.startsAt);
  const year=seasonFor(d,f),teams=table?.season===year?table.teams:null,total=teams?.get(id);
  // The current bowl schedule may contain only the postseason. Reuse the
  // regular-season scores already reconciled with both team records. Do
  // not infer rest or travel from a partial calendar.
  const regular=f.collegeEvidence==='bowl'&&history?.season===year&&history.games.length>=2&&
    history.games.every(g=>g.t<start&&g.teamName===f[side])&&history.regularURL;
  const info=[],sources=[];
  const study={total,games:[],adjusted:[],target,opponent,uninterrupted:false,
    tableURL:standingsUrl(d),scheduleURL:d.base+'/teams/'+id+'/schedule'};
  if(regular){
    study.games=history.games;
    study.regularOnly=true;
    study.scheduleURL=regular;
    if(!total){
      study.tableURL=regular;
      study.total={n:history.games.length,pf:sum(history.games,'pf'),pa:sum(history.games,'pa')};
    }
  }
  if(total){
    info.push('season '+total.n+' games: '+(total.pf/total.n).toFixed(1)+' scored, '+(total.pa/total.n).toFixed(1)+' allowed/game');
    sources.push(standingsUrl(d));
  }
  if(!regular&&history?.season===year&&target?.pre&&target.t===start&&target.opp===opponent&&
     target.neutral===(f.order==='vs')&&(target.neutral||target.side===side)&&history.games.length){
    const games=history.games, recent=games.slice(0,8),adjusted=study.adjusted;
    study.games=games;
    // Add each opponent's season margin in OTHER games. Remove every
    // head-to-head game, then shrink toward zero by four neutral games.
    for(const g of recent){
      const opp=teams?.get(g.opp);
      if(!opp)continue;
      const meetings=games.filter(x=>x.opp===g.opp),remaining=opp.n-meetings.length;
      const scored=opp.pf-sum(meetings,'pa'),allowed=opp.pa-sum(meetings,'pf');
      if(remaining<3||Math.min(scored,allowed)<0||Math.max(scored,allowed)>d.max*remaining)continue;
      adjusted.push(g.margin+(scored-allowed)/(remaining+4));
    }
    if(recent.length>=2)info.push('last '+recent.length+' mean margin '+signed(sum(recent,'margin')/recent.length));
    if(adjusted.length>=3&&adjusted.length*2>=recent.length){
      const sample=adjusted.length===recent.length?'':' ('+adjusted.length+' rated games only)';
      info.push('opponent-adjusted '+signed(adjusted.reduce((a,b)=>a+b,0)/adjusted.length)+sample);
      if(!sources.length)sources.push(standingsUrl(d));
    }
    // Do not call the gap "rest" when a game intervenes or is ongoing.
    const latest=games[0].t;
    study.uninterrupted=![...history.events.values()].some(r=>r.t>latest&&r.t<start);
    if(study.uninterrupted)
      info.push(Math.round((start-latest)/hour)+'h between starts');
    if(info.length>Number(!!total))sources.push(d.base+'/teams/'+id+'/schedule');
  }
  return {study,...(info.length?{fact:code+' '+info.join(', ')+'.',sources}:{})};
}
function injuryReport(f,side,d,data,at){
  if(data?.status!=='success'||!Array.isArray(data.injuries)||data.season?.year!==seasonFor(d,f)||
     !fresh(date(data.timestamp),at,6*hour))return;
  const id=String(f[side+'TeamId']),rows=data.injuries.filter(r=>String(r?.id)===id);
  if(rows.length!==1||!Array.isArray(rows[0].injuries))return;
  const seen=new Map();
  for(const report of rows[0].injuries){
    const name=report?.athlete?.displayName,when=date(report?.date);
    if(!numeric(report?.id)||String(report?.athlete?.team?.id)!==id||typeof name!=='string'||
       !/^[\p{L}][\p{L}\p{M} .’'-]{1,36}$/u.test(name)||!fresh(when,date(data.timestamp),72*hour))continue;
    if(seen.has(name)){seen.set(name,null);continue;}
    const status=report.status;
    seen.set(name,['Out','Doubtful','Questionable','Day-To-Day','Injured Reserve','Suspension','Probable'].includes(status)?
      {name,when,status}:null);
  }
  const latest=[...seen.values()].filter(Boolean).sort((a,b)=>b.when-a.when).slice(0,2);
  if(latest.length)return {fact:f[side+'Code']+' ESPN reports (UTC): '+latest.map(r=>
    r.name+' '+r.status+' '+new Date(r.when).toISOString().slice(5,10)).join(', ')+'.',sources:[d.base+'/injuries']};
}
export async function enrichEvidence(fixtures,{now=Date.now,fetchImpl=fetch}={}) {
  const start=clock(now),jobs=new Map(),data=new Map(),usable=[];
  for(const f of fixtures){
    const d=definitions.get(f?.league);
    if(!d||f.state!=='scheduled'||!(date(f.startsAt)>start+120000)||!numeric(f.espnEventId)||
       !sides.every(s=>numeric(f[s+'TeamId'])&&typeof f[s+'Code']==='string')||
       String(f.awayTeamId)===String(f.homeTeamId)||!Array.isArray(f.facts)||!Array.isArray(f.sources)||
       f.evidenceAt||f.facts.length>=10||f.sources.length>=8)continue;
    usable.push(f);
    // The signed slate already read and checked both college schedules.
    // Reuse those exact snapshots in this invocation to leave the bounded
    // team-read queue available for other games on large slates.
    const prior=scouting.get(f);
    const verified=prior?.identity===f.identitySha256?prior?.verified:undefined;
    for(const r of verified??[]){
      if(!fresh(r.at,start,6*hour)||!f.sources.includes(r.source)||!numeric(r.id)||
        !sides.some(s=>String(f[s+'TeamId'])===r.id)||r.calendar?.season!==seasonFor(d,f))continue;
      const url=d.base+'/teams/'+r.id+'/schedule';
      if(f.collegeEvidence==='interdivision'&&r.source===url)data.set(url,r.calendar);
      if(f.collegeEvidence==='bowl'&&r.source===url+'?season='+r.calendar.season+'&seasontype=2')
        data.set(url,{...r.calendar,regularURL:r.source});
    }
    jobs.set(standingsUrl(d),x=>standings(x,d));
    if([28,46,90].includes(d.league))jobs.set(d.base+'/injuries',x=>x);
  }
  // Shared feeds get priority. Cap the optional per-team reads for big slates.
  for(const f of usable){
    if(jobs.size+2>180)break;
    const d=definitions.get(f.league);
    for(const side of sides){
      const id=String(f[side+'TeamId']);
      const url=d.base+'/teams/'+id+'/schedule';
      if(!data.has(url))jobs.set(url,x=>schedule(x,id,d,clock(now)));
    }
  }
  const queue=jobs.entries(),deadline=AbortSignal.timeout(12000);
  await Promise.all(Array.from({length:Math.min(jobs.size,8)},async()=>{
    while(!deadline.aborted){
      const task=queue.next();
      if(task.done)return;
      const [url,parse]=task.value,body=await read(url,fetchImpl,now,deadline);
      if(body)try{data.set(url,parse(body));}catch{/* Discard an invalid provider response. */}
    }
  }));
  const at=clock(now),eligible=new Set(usable);
  return fixtures.map(f=>{
    if(!eligible.has(f)||!(date(f.startsAt)>at+120000))return f;
    const d=definitions.get(f.league),facts=[...f.facts],sources=new Set(f.sources);
    const entries=sides.map(side=>profile(f,side,d,data.get(standingsUrl(d)),data.get(d.base+'/teams/'+f[side+'TeamId']+'/schedule')));
    const injuries=sides.map(side=>injuryReport(f,side,d,data.get(d.base+'/injuries'),at));
    const prior=scouting.get(f);
    const playStyle=prior?.identity===f.identitySha256?prior?.playStyle:null;
    const research=researchFor({...f,playStyle},entries.map(x=>x.study),injuries);
    for(const item of [...entries,...injuries]){
      if(!item?.fact||facts.length>=10||new Set([...sources,...item.sources]).size>8||
         Buffer.byteLength(JSON.stringify([...facts,item.fact]))>680)continue;
      facts.push(item.fact);
      for(const source of item.sources)sources.add(source);
    }
    return facts.length===f.facts.length&&!Object.keys(research).length?f:
      {...f,facts,sources:[...sources],evidenceAt:new Date(at).toISOString(),research};
  });
}
