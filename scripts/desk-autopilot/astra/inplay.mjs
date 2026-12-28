import {gameTimeMatches} from './nhl-time.mjs';
// A score is evidence for a decision, never proof of a contract's payout.
// The same limits apply on the relay, at review and again at execution.
export const LIVE_TTL=25000, LIVE_INTERVAL=10000, LIVE_WINDOW=6*3600000;
const caps={nba:240,ncaam:240,nfl:120,ncaaf:160,nhl:30};
const playing=new Set(['STATUS_IN_PROGRESS','STATUS_HALFTIME','STATUS_END_PERIOD','STATUS_INTERMISSION','STATUS_END_OF_PERIOD','STATUS_OVERTIME']);
const stamp=s=>typeof s==='string'&&s.endsWith('Z')?Date.parse(s):NaN;
export const inWindow=(start,t)=>Number.isFinite(start)&&start<=t&&t-start<LIVE_WINDOW;
export function gamePhase(status){
 const type=status?.type;
 if(type?.state!=='in'||type.completed!==false||!playing.has(type.name))return;
 return type.name==='STATUS_HALFTIME'?'Half':/END|INTERMISSION/.test(type.name)?'Break':'Play';
}
export function liveScore(p,data,now){
 const g=p?.game,start=Date.parse(p?.startsAt),l=p?.league;
 if(!inWindow(start,now)||!Object.hasOwn(caps,l)||!g||!data||g.league!==l||g.fixtureId!==p.fixtureId||
   !gameTimeMatches(p,g)||!/^\d+$/.test(data.eventId)||data.eventId!==String(g.espnEventId)||
   !Array.isArray(g.teams)||g.teams.length!==2||data.awayId===data.homeId)return;
 for(const side of ['away','home']){
   const id=data[side+'Id'],score=data[side];
   if(typeof id!=='string'||!/^\d+$/.test(id)||!g.teams.some(t=>t?.side===side&&String(t.id)===id)||
     !Number.isSafeInteger(score)||score<0||score>caps[l])return;
 }
 const {eventId,awayId,homeId,away,home,period,clock,phase,observedAt,checkedAt}=data;
 const seen=stamp(observedAt),check=stamp(checkedAt);
 if(!(seen>=start&&seen<=now&&now-seen<=LIVE_TTL&&check>=start&&check<=now&&now-check<=LIVE_TTL)||
   !Number.isSafeInteger(period)||period<1||period>15||!['Play','Half','Break'].includes(phase)||
   typeof clock!=='string'||!/^([0-1]?\d|20):[0-5]\d(?:\.\d)?$/.test(clock))return;
 const seconds=Number(clock.split(':')[0])*60+Number(clock.split(':')[1]);
 if(seconds>1200||seconds===0&&phase==='Play')return;
 const out={eventId,awayId,homeId,away,home,period,clock,phase,observedAt,checkedAt};
 if(p.kind==='totals'&&(!Number.isFinite(p.line)||away+home>=p.line))return;
 if(p.kind==='player_prop'){
   const {actual,playerId,metric}=data;
   if(!Number.isSafeInteger(actual)||actual>1000||actual<(/_yards$/.test(metric)?-100:0)||
     !/^\d+$/.test(playerId)||playerId!==String(p.playerInfo?.playerId)||metric!==p.metric||
     !Number.isFinite(p.line)||!['gt','gte'].includes(p.operator)||(p.operator==='gte'?actual>=p.line:actual>p.line))return;
   Object.assign(out,{actual,playerId,metric});
 }
 return out;
}
export function tradableLive(p,q,now){
 const at=stamp(q?.at);
 if(!/^pm:\d+$/.test(p?.marketId)||!q?.live||!(at>=Date.parse(p.startsAt)&&at<=now&&now-at<=LIVE_TTL))return;
 return liveScore(p,q.live,now);
}
export function samePlay(a,b){
 return !!a&&!!b&&['eventId','awayId','homeId','away','home','period','phase','playerId','metric','actual'].every(k=>a[k]===b[k]);
}
export function liveOrderValid(action,review,score,quote,now){
 const at=stamp(review?.at),first=stamp(action?.priceAt);
 if(!score||!samePlay(action?.live,score)||!(now>=at&&now-at<=30000&&first<=at&&at-first<=LIVE_TTL+23000&&
    stamp(score.checkedAt)>=at&&stamp(score.observedAt)>=stamp(action.live.observedAt)&&stamp(quote.at)>=first))return false;
 const secs=s=>{const [m,v]=s.split(':');return Number(m)*60+Number(v);};
 if(typeof action.live.clock!=='string')return false;
 const elapsed=secs(action.live.clock)-secs(score.clock);
 return elapsed>=0&&elapsed<=40;
}
