// Extra observations for the isolated NBA prop accounts. Never infer a zero
// from a missing player, a stale scoreboard, a DNP or a missing column.
import {normalizePlayerName} from './markets.mjs';
import {verifyGame,observeGame} from './settle.mjs';
import {gamePhase,liveScore,samePlay} from './inplay.mjs';

export const metrics=['points','rebounds','assists','threes','steals','blocks'];
const id=v=>typeof v==='string'&&/^\d{1,20}$/.test(v);
const integer=x=>/^(?:0|[1-9]\d{0,2})$/.test(String(x))?Number(x):NaN;
const time=x=>{
 const match=String(x).match(/^(\d{1,2}):([0-5]\d)$/);
 return match?Number(match[1])+Number(match[2])/60:integer(x);
};
const pair=x=>{
 const m=String(x).match(/^(\d{1,3})-(\d{1,3})$/);
 return m&&+m[1]<=+m[2]?[+m[1],+m[2]]:[NaN,NaN];
};
const unique=(rows,predicate)=>{
 const result=Array.isArray(rows)?rows.filter(predicate):[];
 return result.length===1?result[0]:undefined;
};
const round=x=>Number(x.toFixed(5));

export function boxPlayer(group,row){
 const a=row?.athlete,stats=row?.stats;
 if(!id(a?.id)||row.didNotPlay!==false||!Array.isArray(group?.keys)||!Array.isArray(stats)||
    group.keys.length!==stats.length||new Set(group.keys).size!==group.keys.length)return;
 const get=k=>stats[group.keys.indexOf(k)];
 const [fg,fga]=pair(get('fieldGoalsMade-fieldGoalsAttempted'));
 const [threes,tpa]=pair(get('threePointFieldGoalsMade-threePointFieldGoalsAttempted'));
 const [ft,fta]=pair(get('freeThrowsMade-freeThrowsAttempted'));
 const [points,rebounds,assists,steals,blocks,turnovers,fouls]=
   ['points','rebounds','assists','steals','blocks','turnovers','fouls'].map(k=>integer(get(k)));
 const minutes=time(get('minutes'));
 if(![points,rebounds,assists,steals,blocks,turnovers,fouls,fg,fga,threes,tpa,ft,fta,minutes].every(Number.isFinite)||
    minutes>80||points!==2*fg+threes+ft||fg<threes||fga<tpa||fg-threes>fga-tpa||fouls>8)return;
 return {id:a.id,minutes,points,assists,rebounds,steals,blocks,threes,fga,tpa,fta,turnovers,fouls,
   ...(typeof row.active==='boolean'?{onCourt:row.active}:{}),starter:row.starter===true};
}

const workload=p=>p.fga+.44*p.fta+p.turnovers;
function teamBox(data,id){
 const team=unique(data.boxscore?.teams,t=>t.team?.id===id);
 const players=unique(data.boxscore?.players,t=>t.team?.id===id);
 if(!team||players?.statistics?.length!==1)return;
 const group=players.statistics[0],list=group.athletes?.filter(a=>a.didNotPlay===false);
 if(!list?.length)return;
 const get=k=>unique(team.statistics,s=>s.name===k)?.displayValue;
 const [fg,fga]=pair(get('fieldGoalsMade-fieldGoalsAttempted'));
 const [threes,tpa]=pair(get('threePointFieldGoalsMade-threePointFieldGoalsAttempted'));
 const [ft,fta]=pair(get('freeThrowsMade-freeThrowsAttempted'));
 const [rebounds,assists,steals,blocks,turnovers,orb]=
   ['totalRebounds','assists','steals','blocks','totalTurnovers','offensiveRebounds'].map(k=>integer(get(k)));
 const points=2*fg+threes+ft;
 const pace=fga+.44*fta-orb+turnovers;
 const roster=list.map(a=>boxPlayer(group,a));
 if(roster.some(p=>!p)||new Set(roster.map(p=>p.id)).size!==roster.length||
    ![points,rebounds,assists,steals,blocks,turnovers,orb,tpa,pace].every(Number.isFinite)||
    pace<60||pace>175||roster.reduce((s,p)=>s+p.points,0)!==points)return;
 return {id,roster,stats:{points,rebounds,assists,steals,blocks,threes},pace:round(pace),usage:round(fga+.44*fta+turnovers)};
}

// Require an exact regular season result, including both final scores.
export function completedBox(data,event,t,home,away){
 const h=data?.header,c=unique(h?.competitions,v=>v.id===event);
 if(!id(event)||h?.id!==event||h.season?.type!==2||!c||c.status?.type?.completed!==true||
    c.status.type.state!=='post'||!/^STATUS_FINAL/.test(c.status.type.name)||Date.parse(c.date)!==t||
    c.competitors?.length!==2||!id(home)||!id(away)||home===away)return;
 const teams=[];
 for(const [side,team] of [['home',home],['away',away]]){
   const v=unique(c.competitors,r=>r.homeAway===side&&r.team?.id===team);
   const parsed=teamBox(data,team);
   if(!v||!parsed||integer(v.score)!==parsed.stats.points)return;
   teams.push(parsed);
 }
 if(new Set(teams.flatMap(x=>x.roster.map(p=>p.id))).size!==teams.reduce((s,q)=>s+q.roster.length,0))return;
 return {event,t,teams};
}

// Context uses only games completed before the observation. Keep the
// teammate effect tied to actual recent ball use, with absences counted
// across all six games so long-standing injuries carry little or no weight.
export function contextFor(player,team,opponent,metric,ownGames,oppGames,injuries){
 const missing=new Map();
 for(const entry of injuries??[]){
   const who=entry?.athlete?.id;
   if(!id(who)||who===player)continue;
   const status=entry.status;
   const tag=/^(?:out|inactive|suspended|injured reserve)$/i.test(status)?'out':
     /doubtful|questionable|day.to.day|probable/i.test(status)?'uncertain':null;
   if(tag)missing.set(who,missing.has(who)&&missing.get(who)!==tag?'uncertain':tag);
 }
 const usage=[],defense=[];
 for(const x of ownGames){
   const side=x.teams.find(v=>v.id===team),p=side?.roster.find(v=>v.id===player);
   if(!side)continue;
   let out=0,uncertain=0;
   for(const mate of side.roster){
     const weight=workload(mate)/side.usage;
     if(missing.get(mate.id)==='out')out+=weight;
     if(missing.get(mate.id)==='uncertain')uncertain+=weight;
   }
   usage.push([x.event,x.t,p?.minutes??0,p?.[metric]??null,p?round(workload(p)/side.usage):null,
     round(out),round(uncertain),p?.starter??null]);
 }
 for(const x of oppGames){
   if(!x.teams.some(v=>v.id===opponent))continue;
   const side=x.teams.find(v=>v.id!==opponent);
   if(side)defense.push([x.event,x.t,side.stats[metric],side.pace]);
 }
 return {usage,defense};
}

// A box can show five active players while still naming the wrong five.
// An explicit substitution for this player in this period can veto that
// flag. Never carry a lineup across quarters or invent one from missing plays.
function agreesWithSubstitution(plays,live,player){
 if(!Array.isArray(plays))return true;
 const last=plays.findLast(e=>e?.type?.text==='Substitution'&&e.period?.number===live.period&&
   Array.isArray(e.participants)&&e.participants.some(p=>p?.athlete?.id===player.id));
 if(!last)return true;
 const ids=last.participants.map(p=>p?.athlete?.id);
 const seconds=clock=>{
   const m=/^(?:(\d{1,2}):)?([0-5]?\d(?:\.\d+)?)$/.exec(clock);
   return m?Number(m[1]??0)*60+Number(m[2]):NaN;
 };
 const left=seconds(last.clock?.displayValue);
 return last.team?.id===player.teamId&&ids.length===2&&ids.every(id)&&ids[0]!==ids[1]&&
   (ids[0]===player.id)===player.onCourt&&left<=720&&left>=seconds(live.clock)&&
   (last.wallclock==null||Date.parse(last.wallclock)<=Date.parse(live.observedAt));
}

// Reuse the exact timestamped ESPN response that produced the signed live
// score. The normal quote and its independent validation stay unchanged.
export function trackFor(p,q,box,now){
 const l=q?.live,info=p?.playerInfo;
 if(!l||p.league!=='nba'||p.kind!=='player_prop'||!metrics.includes(p.metric)||
    box?.observedAt!==l.observedAt||!box?.data)return;
 const state=observeGame(p,box.data);
 if(!state)return;
 const confirmed=liveScore(p,{...state,phase:gamePhase(state.status),observedAt:box.observedAt,checkedAt:l.checkedAt},now);
 if(!confirmed||!samePlay(confirmed,l)||confirmed.clock!==l.clock)return;
 const team=unique(p.game.teams,t=>t.name===info?.team);
 if(!team)return;
 const rows=box.data.boxscore?.players;
 if(!Array.isArray(rows)||rows.length!==2)return;
 let selected;
 const totals=[];
 for(const side of ['home','away']){
   const teamId=l[side+'Id'],group=unique(rows,r=>r.team?.id===teamId);
   if(group?.statistics?.length!==1)return;
   const stats=group.statistics[0];
   let minuteSum=0,points=0,active=0;
   const seen=new Set();
   for(const a of stats.athletes??[]){
     if(a.didNotPlay===true){if(a.athlete?.id===l.playerId)return;continue;}
     const v=boxPlayer(stats,a);
     if(!v||seen.has(v.id))return;
     seen.add(v.id);
     minuteSum+=v.minutes;points+=v.points;if(v.onCourt)active++;
     if(v.id===l.playerId){
       if(selected||team.id!==teamId||v[p.metric]!==l.actual||a.ejected!==false||
          typeof v.onCourt!=='boolean'||typeof a.starter!=='boolean'||!v.minutes||
          normalizePlayerName(a.athlete.displayName)!==normalizePlayerName(p.player))return;
       selected={...v,teamId};
     }
   }
   if(points!==l[side]||active!==5)return;
   totals.push(round(minuteSum));
 }
 if(!selected||!agreesWithSubstitution(box.data.plays,l,selected))return;
 const {id:playerId,teamId,minutes,fga,tpa,fta,turnovers,fouls,onCourt,starter}=selected;
 return {playerId,teamId,event:l.eventId,metric:p.metric,actual:l.actual,clock:l.clock,period:l.period,
   observedAt:l.observedAt,minutes,fga,tpa,fta,turnovers,fouls,onCourt,starter,totals};
}

export async function attachTracking(samples,positions,cache,now){
 for(const [i,sample] of samples.entries()){
   const p=positions[i];
   if(!sample?.quote?.live||p?.league!=='nba'||p.kind!=='player_prop')continue;
   try{
     const src=verifyGame(p)?.source;
     if(!src||!cache.has(src))continue;
     const track=trackFor(p,sample.quote,await cache.get(src),now);
     if(track)sample.track=track;
   }catch{/* Missing tracking evidence must never block an ordinary price. */}
 }
}
