// Supplemental read-only NBA evidence. Only called after the ordinary
// shortlist and its paired study have been acknowledged. No model API,
// account information, market prices, or credentials enter public requests.
import {collectPlayerResearch,normalizePlayerName} from './astra/markets.mjs';
import {completedBox,contextFor,metrics} from './astra/prop-context.mjs';
import {teamForm} from './paper-evidence.mjs';
import {gamePhase,inWindow} from './astra/inplay.mjs';

const api='https://site.api.espn.com/apis/site/v2/sports/basketball/nba';
const summary=event=>api+'/summary?event='+event;
const hour=3600000;
const id=x=>typeof x==='string'&&/^\d{1,20}$/.test(x);
const valid=t=>/^[a-f0-9]{64}$/.test(t?.key)&&[t.playerId,t.event,t.teamId,t.homeId,t.awayId].every(id)&&
 t.homeId!==t.awayId&&[t.homeId,t.awayId].includes(t.teamId)&&t.fixtureId==='nba-espn-'+t.event&&metrics.includes(t.metric)&&
 [t.home,t.away,t.player].every(v=>typeof v==='string'&&v.trim().length&&v.length<=120)&&
 t.home!==t.away&&Number.isSafeInteger(Date.parse(t.startsAt));
const readJson=async (read,url)=>{
 const r=await read(url);
 if(!r.ok||Number(r.headers.get('content-length'))>5000000)throw Error('prop_read');
 return r.json();
};
const boxCache=new Map();
async function runLimited(tasks,limit){
 let i=0;
 async function next(){
   while(i<tasks.length){
     const task=tasks[i++];
     await task().catch(()=>{});
   }
 }
 await Promise.all(Array.from({length:Math.min(limit,tasks.length)},next));
}

function scheduled(t,data,now){
 const h=data?.header,c=h?.competitions?.[0],start=Date.parse(t.startsAt);
 if(h?.id!==t.event||h.season?.type!==2||!Number.isInteger(h.season.year)||h.season.year<2000||h.season.year>2100||
    h.competitions?.length!==1||c.id!==t.event||c.timeValid===false||Date.parse(c.date)!==start||
    c.status?.type?.completed!==false||c.competitors?.length!==2||start>now+72*hour||
    !(start>now?c.status.type.name==='STATUS_SCHEDULED'&&c.status.type.state==='pre':inWindow(start,now)&&gamePhase(c.status)))return;
 const teams=['away','home'].map(side=>({id:t[side+'Id'],name:t[side],side}));
 if(teams.some(v=>!c.competitors.some(w=>w.homeAway===v.side&&w.team?.id===v.id&&w.team.displayName===v.name)))return;
 return {league:'nba',fixtureId:t.fixtureId,espnEventId:t.event,source:summary(t.event),date:t.startsAt,
   inPlay:start<=now,season:h.season.year,teams};
}

function verifiedGames(data,id,game,at){
 const season=game.season,form=teamForm(data,id,season,at);
 const other=game.teams.find(t=>t.id!==id)?.id,start=Date.parse(game.date);
 if(!form||!form.pending.some(v=>v[0]===game.espnEventId&&v[1]===start&&v[2]===other))return;
 const cut=Math.min(start,at);
 const recent=form.games.filter(r=>r[1]<=cut-8*hour&&r[1]>=cut-60*24*hour).slice(0,6);
 if(recent.length<4)return;
 return recent;
}

async function loadFinal(row,teamId,read,cache){
 const [event,t,points,against,opponent]=row;
 const key=[event,t,...[teamId,opponent].sort()].join(':');
 let box=cache.get(key);
 if(!box){
   const data=await readJson(read,summary(event));
   const c=data.header?.competitions?.[0];
   const team=s=>c?.competitors?.find(v=>v.homeAway===s)?.team?.id;
   box=completedBox(data,event,t,team('home'),team('away'));
 }
 if(!box||box.event!==event||box.t!==t||!box.teams.some(v=>v.id===teamId&&v.stats.points===points)||
    !box.teams.some(v=>v.id===opponent&&v.stats.points===against))return;
 if(cache.size>=360&&!cache.has(key))cache.delete(cache.keys().next().value);
 cache.set(key,box);
 return box;
}

export function logRows(player,metric,at){
 const rows=[],cut=Math.min(at,Date.parse(player.fixtureAt));
 for(const g of player.games){
   const when=Date.parse(g.date),s=g.stats;
   if(g.eventId===player.fixtureId||when>cut-8*hour)continue;
   if(g.teamId!==player.teamId||when<cut-60*24*hour||!Number.isSafeInteger(when))break;
   if(![s.minutes,s[metric],s.field_goal_attempts,s.three_point_attempts,s.free_throw_attempts].every(Number.isFinite))break;
   rows.push([g.eventId,when,s.minutes,s[metric],s.field_goal_attempts,s.three_point_attempts,s.free_throw_attempts]);
   if(rows.length===20)break;
 }
 return rows;
}

// A missing box or changed fixture never silently becomes a zero. Return
// an explicit reason bound to the opaque request, preserving other targets.
export async function propResearch(packet,request,{read,clock=Date.now,cache=boxCache}){
 const at=clock(),targets=request?.targets;
 if(request?.version!==1||!Array.isArray(targets)||!targets.length||targets.length>16||!targets.every(valid)||
    new Set(targets.map(t=>t.key)).size!==targets.length)throw Error('prop_targets');
 const games=new Map(),summaries=new Map(),schedules=new Map(),boxes=new Map();
 await runLimited([...new Map(targets.map(t=>[t.event,t])).values()].map(t=>async()=>{
   const r=await read(summary(t.event));
   const date=r.headers.get('date'),age=r.headers.get('age');
   if(!r.ok||date&&!(Date.parse(date)>=clock()-120000&&Date.parse(date)<=clock()+10000)||
     age!=null&&!(Number(age)>=0&&Number(age)<=120)||Number(r.headers.get('content-length'))>5000000)return;
   const data=await r.json(),game=scheduled(t,data,at);
   if(game){games.set(t.event,game);summaries.set(game.source,data);}
 }),3);
 const matched=targets.filter(t=>games.has(t.event)&&scheduled(t,summaries.get(summary(t.event)),at));
 const props=matched.map(t=>({league:'nba',playerName:t.player,stat:t.metric,fixtureId:t.fixtureId,
   teamNames:[t.away,t.home],startsAt:t.startsAt}));
 const get=(url,options)=>summaries.has(url)?{ok:true,status:200,json:async()=>summaries.get(url)}:read(url,options);
 const {players}=await collectPlayerResearch([...games.values()],props,get,at);
 const ordered=[...games.values()].flatMap(g=>g.teams.map(t=>[g,t.id]));
 await runLimited(ordered.map(([game,team])=>async()=>{
   const url=api+'/teams/'+team+'/schedule?season='+game.season+'&seasontype=2';
   const recent=verifiedGames(await readJson(read,url),team,game,at);
   if(recent)schedules.set(game.espnEventId+':'+team,recent);
 }),3);
 const tasks=new Map();
 for(const [key,rows] of schedules){
   const team=key.split(':')[1];
   for(const row of rows)tasks.set(row[0],async()=>{
     const box=await loadFinal(row,team,read,cache);
     if(box)boxes.set(row[0],box);
   });
 }
 await runLimited([...tasks.values()],4);
 function finals(t,id){
   const rows=schedules.get(t.event+':'+id);
   if(!rows)return;
   return rows.map(r=>boxes.get(r[0])).filter((b,i)=>b&&b.t===rows[i][1]&&
     b.teams.some(x=>x.id===id&&x.stats.points===rows[i][2])&&b.teams.some(x=>x.id===rows[i][4]&&x.stats.points===rows[i][3]));
 }
 const items=targets.map(t=>{
   const team=t.teamId,opponent=team===t.homeId?t.awayId:t.homeId;
   const meta={key:t.key,event:t.event,start:Date.parse(t.startsAt),player:t.playerId,team,opponent,metric:t.metric,at};
   if(!matched.includes(t))return {...meta,unverified:'schedule'};
   const player=players.find(p=>p.playerId===t.playerId&&p.teamId===team&&p.fixtureId===t.event&&
      normalizePlayerName(p.playerName)===normalizePlayerName(t.player)&&p.requestedStats.includes(t.metric));
   if(!player)return {...meta,unverified:'evidence'};
   const own=finals(t,team),opp=finals(t,opponent);
   if(!own||!opp||own.length!==schedules.get(t.event+':'+team).length||opp.length!==schedules.get(t.event+':'+opponent).length)
     return {...meta,unverified:'schedule'};
   const reports=summaries.get(summary(t.event)).injuries;
   const listed=Array.isArray(reports)?reports.filter(v=>v.team?.id===team):[];
   const injuries=listed[0]?.injuries;
   const status=listed.length===1&&Array.isArray(injuries)?player.availability:'unknown';
   return {...meta,status,rows:logRows(player,t.metric,at),...contextFor(t.playerId,team,opponent,t.metric,own,opp,injuries)};
 });
 return {action:'prop-research',version:1,day:packet.day,slot:packet.slot,items};
}
