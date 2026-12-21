// Read only numerical evidence from accepted, pregame forecasts. No forecast
// can issue an instruction, change the original pick or substitute for a quote.
const leagues={nba:['NBA','NBA Cup'],nhl:['NHL'],nfl:['NFL'],ncaam:['NCAA men’s basketball',"NCAA men's basketball"],ncaaf:['NCAA football']};
const agents=new Set(['openai','claude','neon','muse','grok']);
const median=values=>{
 const sorted=values.slice().sort((a,b)=>a-b),mid=Math.floor(sorted.length/2);
 return Number(((sorted[mid]+sorted[sorted.length-1-mid])/2).toFixed(6));
};
function estimate(p,f,pick){
 const team=p.side==='away'?f.awayCode:f.homeCode;
 if(p.kind==='h2h'&&['home','away'].includes(p.side)){
   const prob=pick.winnerProbability;
   if(Number.isFinite(prob)&&prob>=.5&&prob<1)return pick.winner===team?prob:1-prob;
 }
 // Only use an explicitly assessed handicap on this exact side and line.
 if(p.kind==='spreads'&&pick.condition?.team===team&&pick.condition.minPoints===p.line)
   return pick.condition.coverProbability;
 const x=pick.propEstimate;
 if(p.kind!=='player_prop'||!x||x.marketId!==p.marketId||x.player!==p.player||x.metric!==p.metric||
   x.operator!==p.operator||x.line!==p.line||x.dnpOutcome!==p.dnpOutcome?.toLowerCase())return;
 if(x.side===p.side&&x.tokenId===p.tokenId)return x.probability;
 if(({yes:'no',over:'under'})[x.side]===p.side&&x.tokenId!==p.tokenId)return 1-x.probability;
}
export function forecastFor(p,fixtures,picks,now){
 const event=String(p.game?.espnEventId??'');
 if(!/^\d+$/.test(event)||Date.parse(p.startsAt)<=now)return;
 const matched=fixtures.filter(f=>leagues[p.league]?.includes(f.league)&&String(f.espnEventId)===event&&
   Date.parse(f.startsAt)===Date.parse(p.startsAt)&&f.state==='scheduled'&&
   ['home','away'].every(side=>{
     const team=p.game.teams?.find(t=>t.side===side);
     return team?.id!=null?String(f[side+'TeamId'])===String(team.id):f[side]===p[side];
   }));
 if(matched.length!==1)return;
 const [f]=matched,rows=picks.filter(x=>x.fixtureId===f.id&&x.strategy==='independent-v2'&&
   x.away===f.awayCode&&x.home===f.homeCode&&agents.has(x.anchor)&&Date.parse(x.receivedAt)<=now&&
   Date.parse(x.receivedAt)<Date.parse(f.startsAt)&&Number.isInteger(x.homeScore)&&Number.isInteger(x.awayScore));
 if(rows.length<3||new Set(rows.map(x=>x.anchor)).size!==rows.length)return;
 const estimates=rows.map(x=>estimate(p,f,x)).filter(v=>Number.isFinite(v)&&v>0&&v<1);
 const signal={};
 if(estimates.length>=3)Object.assign(signal,{estimates:estimates.length,medianProbability:median(estimates)});
 if(p.kind==='totals'&&['over','under'].includes(p.side)&&Number.isFinite(p.line)){
   const totals=rows.map(x=>x.awayScore+x.homeScore);
   Object.assign(signal,{forecasts:rows.length,medianTotal:median(totals),
     favor:totals.filter(t=>p.side==='over'?t>p.line:t<p.line).length});
 }
 if(p.kind==='h2h'||p.kind==='spreads'){
   const margins=rows.map(x=>(x.awayScore-x.homeScore)*(p.side==='away'?1:-1));
   Object.assign(signal,{forecasts:rows.length,favor:margins.filter(m=>m+(p.line??0)>0).length,medianMargin:median(margins)});
 }
 return Object.keys(signal).length?signal:undefined;
}
async function evidence(db,day){
 const end=new Date(Date.parse(day+'T12:00Z')+3*86400000).toISOString().slice(0,10);
 const select=async query=>(await db.prepare(query).bind(day,end).all()).results;
 const [days,jobs]=await Promise.all([
   select('SELECT fixtures FROM desk_auto_days WHERE day BETWEEN ? AND ?'),
   select("SELECT accepted FROM desk_auto_jobs WHERE day BETWEEN ? AND ? AND kind='picks' AND state='published'")
 ]);
 const fixtures=days.flatMap(d=>JSON.parse(d.fixtures)),picks=jobs.flatMap(j=>JSON.parse(j.accepted));
 return {fixtures,picks};
}
export async function tradeForecasts(db,edition,now){
 const markets=[...edition.positions,...(edition.watchlist??[])];
 if(!markets.some(p=>p.game?.espnEventId))return [];
 const {fixtures,picks}=await evidence(db,edition.day);
 return markets.map(p=>forecastFor(p,fixtures,picks,now));
}

// Help the scanner compare both sides before narrowing the universe. Send
// only public aggregate probabilities and exact identities, never raw jobs.
export async function winnerSignals(db,day,now){
 const {fixtures,picks}=await evidence(db,day);
 const signals=[];
 for(const f of fixtures){
   const league=Object.keys(leagues).find(k=>leagues[k].includes(f.league));
   if(!league||!f.homeTeamId||!f.awayTeamId||Date.parse(f.startsAt)<=now)continue;
   const game={espnEventId:f.espnEventId,teams:['home','away'].map(side=>({side,id:f[side+'TeamId']}))};
   const s=forecastFor({league,kind:'h2h',game,startsAt:f.startsAt,side:'away'},fixtures,picks,now);
   if(s?.estimates){
     const totals=forecastFor({league,kind:'totals',game,startsAt:f.startsAt,side:'over',line:0},fixtures,picks,now);
     signals.push({league,event:String(f.espnEventId),startsAt:f.startsAt,away:String(f.awayTeamId),
       home:String(f.homeTeamId),awayProbability:s.medianProbability,count:s.estimates,
       awayMargin:s.medianMargin,total:totals?.medianTotal});
   }
 }
 return signals;
}
