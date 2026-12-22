import {normalizePlayerName} from './player-research.mjs';
const norm=x=>String(x||'').normalize('NFKD').replace(/[^a-zA-Z0-9 ]/g,' ').toLowerCase().replace(/\s+/g,' ').trim();
const sameTeam=(a,b)=>{a=norm(a);b=norm(b);return !!a&&!!b&&(a===b||a.endsWith(' '+b)||b.endsWith(' '+a))};
export function playerEvidenceFor(market,profiles,now=Date.now()){
 const p=market.prop;if(market.kind!=='Player props'||!p||!['gt','gte'].includes(p.operator))return null;
 const name=normalizePlayerName(p.playerName),matches=(profiles||[]).filter(x=>x.league===market.league&&[x.playerName,...(x.requestedNames||[])].some(n=>normalizePlayerName(n)===name)&&market.teamNames.some(team=>sameTeam(x.teamName,team))&&Number.isFinite(Date.parse(x.observedAt))&&now-Date.parse(x.observedAt)<=20*60000&&Date.parse(x.observedAt)<=now+30000);
 const distinct=new Set(matches.map(x=>x.playerId+':'+x.teamId));if(distinct.size!==1)return null;
 const profile=matches.sort((a,b)=>Date.parse(b.observedAt)-Date.parse(a.observedAt))[0];
 const games=(profile.games||[]).filter(g=>Number.isFinite(Date.parse(g.date))&&Date.parse(g.date)<now&&Date.parse(g.date)<Date.parse(market.startsAt)&&typeof g.stats?.[p.stat]==='number'&&Number.isFinite(g.stats[p.stat]));
 // A short real history can still be reviewed with its uncertainty exposed.
 // No observations, ambiguous identity and stale evidence remain unavailable.
 if(!games.length)return null;
 const values=games.map(g=>g.stats[p.stat]),yes=values.filter(v=>p.operator==='gte'?v>=p.line:v>p.line).length,mean=values.reduce((a,b)=>a+b,0)/values.length,sorted=[...values].sort((a,b)=>a-b);
 return {profile,sample:{stat:p.stat,line:p.line,operator:p.operator,games:values.length,smallSample:values.length<5,sampleWarning:values.length<5?'Only '+values.length+' observed game'+(values.length===1?'':'s')+'; this unstable descriptive sample does not independently support a confident probability.':null,yesHits:yes,noHits:values.length-yes,observedYesRate:yes/values.length,mean:Number(mean.toFixed(3)),median:(sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.ceil((sorted.length-1)/2)])/2,recentValues:values.slice(0,20),availability:profile.availability,injury:profile.injury,sourceAsOf:profile.observedAt,note:'Historical hit rate conditional on recorded participation; not a calibrated forecast. One to four observations are explicitly a small sample, never independent proof of an edge. Apply exact contract inactive-player rules.'}};
}
export function balancedMarkets(markets,limit=180){
 const buckets=new Map();for(const m of [...markets].sort((a,b)=>b.volume-a.volume)){const key=m.league+':'+m.kind;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(m)}
 // Give distinct games and player/stat combinations a turn before alternate lines.
 const queues=[...buckets.values()].map(list=>{const first=[],later=[],seen=new Set();for(const m of list){const k=m.prop?norm(m.prop.playerName)+':'+m.prop.stat:m.eventId+':'+m.kind;if(seen.has(k))later.push(m);else{seen.add(k);first.push(m)}}return [...first,...later]});
 const result=[];for(let i=0;result.length<limit&&queues.some(q=>i<q.length);i++)for(const q of queues)if(q[i]&&result.length<limit)result.push(q[i]);return result;
}
