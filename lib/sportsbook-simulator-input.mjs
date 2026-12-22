import {createHash} from 'node:crypto';
// Server-side only. Never infer a spread/prop probability from a winner forecast.
function digest(a){return createHash('sha256').update(JSON.stringify(a)).digest('hex');}
export function prepareSportsbookSimulator({captured,now,settlementRules,limit=32}){
 if(!Number.isFinite(now)||!Number.isInteger(limit)||limit<1||limit>32||!Array.isArray(captured)||!(settlementRules instanceof Map))return {state:'unavailable',markets:[]};
 const identities=new Set(),markets=[];
 let missingRules=0;
 for(const quote of captured){
  const seen=Date.parse(quote?.sourceSeenAt), start=Date.parse(quote?.startsAt);
  if(!(seen<=now&&seen>=now-5*60000&&start>now+180000&&start<=now+72*3600000))continue;
  if(typeof quote.fixtureId!=='string'||typeof quote.bookmaker!=='string'||!['h2h','spreads'].includes(quote.kind)||
   !Array.isArray(quote.outcomes)||quote.outcomes.length!==2||
   !['away','home'].every(s=>quote.outcomes.filter(o=>o?.side===s).length===1))continue;
  if(quote.outcomes.some(o=>!Number.isFinite(o.decimalPrice)||o.decimalPrice<=1||
   (quote.kind==='h2h'?o.line!==null:!Number.isFinite(o.line)))||
   (quote.kind==='spreads'&&quote.outcomes[0].line!==-quote.outcomes[1].line))continue;
  const rule=settlementRules.get(quote.bookmaker+':'+quote.kind);
  if(!rule||typeof rule.revision!=='string'||!rule.revision||rule.stakeReturnedOnVoid!==true||
     rule.includesOvertime!==true||typeof rule.source!=='string'||!rule.source.startsWith('https://')){missingRules++;continue;}
  const sides=quote.outcomes.slice().sort((a,b)=>a.side<b.side?-1:1).map(o=>({...o}));
  const id=digest([quote.fixtureId,quote.bookmaker,quote.kind,quote.startsAt,sides.map(x=>[x.side,x.line]),rule.revision]);
  if(identities.has(id))return {state:'ambiguous',markets:[]};
  identities.add(id);
  markets.push({id,fixtureId:quote.fixtureId,bookmaker:quote.bookmaker,kind:quote.kind,startsAt:quote.startsAt,sourceSeenAt:quote.sourceSeenAt,
   settlement:{source:rule.source,revision:rule.revision,stakeReturnedOnVoid:true},outcomes:sides});
 }
 markets.sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt)||(a.id<b.id?-1:1));
 const scoped=markets.slice(0,limit);
 if(!scoped.length)return {state:missingRules?'settlement_unverified':'no_fresh_quotes',markets:[]};
 return {state:'ready',snapshot:digest(scoped),expiresAt:new Date(Math.min(...scoped.map(q=>Date.parse(q.sourceSeenAt)+5*60000))).toISOString(),markets:scoped};
}
