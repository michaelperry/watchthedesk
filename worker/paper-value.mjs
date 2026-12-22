// One prospective price decision per accepted forecast. Neither the forecast
// nor the reference midpoint is an order. The paper book risks one unit.
const bounded=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
const clean=(s,n=240)=>typeof s==='string'&&s.trim().length>0&&s.length<=n&&!/[<>\x00-\x1f\u202a-\u202e\u2066-\u2069]/u.test(s);
const iso=t=>new Date(t).toISOString();
const fresh=(t,now)=>bounded(now-Date.parse(t),0,120000);
const cents=v=>Math.round(v*1e6)/1e6;
const signed=n=>(n>0?'+':'')+n;
const policy='net-roi-v1';
export function validEstimates(p){
 const x=p.propEstimate,d=p.condition;
 return p.paper==null&&(!d||d.coverProbability==null||bounded(d.coverProbability,.5,.99))&&
  (!x||(p.strategy==='independent-v2'&&/^pm:\d{1,30}$/.test(x.marketId)&&/^\d{1,100}$/.test(x.tokenId)&&
   ['yes','over'].includes(x.side)&&bounded(x.probability,.01,.99)&&bounded(x.line,0,1000)&&clean(x.player,100)&&clean(x.metric,80)&&
   ['gt','gte'].includes(x.operator)&&['yes','no','over','under'].includes(x.dnpOutcome)&&
   Date.parse(x.observedAt)<=Date.parse(p.receivedAt)));
}
function teamPair(rows,kind,p,now){
 const pair=rows.filter(x=>x?.kind===kind);
 if(pair.length!==2||pair[0].team===pair[1].team||pair[0].source!==pair[1].source||pair[0].observedAt!==pair[1].observedAt)return [];
 for(const x of pair){
  const a=x.americanOdds;
  if(![p.away,p.home].includes(x.team)||!Number.isInteger(a)||!bounded(Math.abs(a),100,100000)||
   !bounded(x.decimalOdds,1.000001,1001)||Math.abs(x.decimalOdds-(a<0?1-100/a:1+a/100))>1e-7||
   !fresh(x.observedAt,now)||x.provider!=='ESPN / DraftKings'||!clean(x.source,1024)||
   !/^https:\/\/site\.api\.espn\.com\/apis\/site\/v2\/sports\/[a-z/-]+\/scoreboard\?dates=\d{8}&limit=500(?:&groups=\d+)?$/.test(x.source)||
   (kind==='straight_up'?x.points!==null:!(x.points&&Number.isInteger(x.points*2)&&Math.abs(x.points)<=80&&pair[0].points===-pair[1].points)))return [];
 }
 const total=pair.reduce((s,x)=>s+1/x.decimalOdds,0);
 if(!bounded(total,.999,1.30))return [];
 return pair.map(x=>({team:x.team,points:x.points,decimalOdds:x.decimalOdds,americanOdds:x.americanOdds,provider:x.provider,
  observedAt:x.observedAt,source:x.source,prior:(1/x.decimalOdds)/total}));
}
function propPair(q,p,f,now){
 const x=p.propEstimate;
 if(!q||!x||q.fixtureId!==f.id||Date.parse(q.startsAt)!==Date.parse(f.startsAt)||!fresh(q.observedAt,now)||!(Date.parse(q.expiresAt)>now)||
  !['marketId','player','metric','line','operator','dnpOutcome'].every(k=>x[k]===q[k])||
  q.contractUrl!=='https://gamma-api.polymarket.com/markets/'+q.marketId.slice(3)||!clean(q.question,450)||
  !Array.isArray(q.samples)||q.samples.length<5||q.samples.length>12||!q.samples.every(n=>bounded(n,0,1000))||
  !Array.isArray(q.options)||q.options.length!==2||q.options[0]?.tokenId!==x.tokenId||q.options[0]?.side!==x.side||
  q.options[1]?.side!==(x.side==='yes'?'no':'under')||q.options[1]?.tokenId===x.tokenId||
  !q.options.some(o=>o.side===q.dnpOutcome))return [];
 const weights=[];
 for(const o of q.options){
  if(!/^\d{1,100}$/.test(o.tokenId)||!bounded(o.decimalPrice,1.000001,1001)||!bounded(o.feePerShare,0,.10)||
   !bounded(o.price,.001,.999)||Math.abs(1/o.decimalPrice-o.price-o.feePerShare)>1e-7||
   !bounded(o.bidNet,.000001,o.price)||!bounded(o.minStake,.01,1e8)||!bounded(o.maxStake,.01,1e10))return [];
  weights.push((o.price+o.bidNet)/2);
 }
 if(!bounded(q.options.reduce((s,o)=>s+1/o.decimalPrice,0),.999,1.30))return [];
 return q.options.flatMap((o,i)=>{
  if(o.maxStake<Math.max(o.minStake,1)||o.minStake>10)return [];
  const prior=weights[i]/(weights[0]+weights[1]);
  const hits=q.samples.filter(n=>(q.operator==='gte'?n>=q.line:n>q.line)===(i===0)).length;
  const adjusted=Math.min(.75*(i?1-x.probability:x.probability)+.25*prior,(hits+4*prior)/(q.samples.length+4));
  const probability=adjusted*(o.side===q.dnpOutcome?1:q.availability==='not_listed'?.95:.98);
  const op=q.operator==='gt'?(i?'≤':'>'):(i?'<':'≥');
  return [{category:'prop',selection:q.player+' '+op+' '+q.line+' '+q.metric.replaceAll('_',' '),team:null,points:null,americanOdds:null,decimalOdds:o.decimalPrice,
   provider:'Polymarket international',observedAt:q.observedAt,source:q.contractUrl,marketId:q.marketId,tokenId:o.tokenId,side:o.side,
   player:q.player,metric:q.metric,line:q.line,operator:q.operator,dnpOutcome:q.dnpOutcome,startsAt:f.startsAt,fixtureId:f.id,
   question:q.question,contractUrl:q.contractUrl,prior,probability,friction:1/o.decimalPrice-o.bidNet,observations:q.samples.length}];
 });
}
export function paperDecision(p,f,quote,now){
 if(!p||p.strategy!=='independent-v2'||!f?.identitySignature||f.state!=='scheduled'||!quote||
    ![p.fixtureId,quote.fixtureId].every(id=>id===f.id)||p.home!==f.homeCode||p.away!==f.awayCode||
    quote.identitySha256!==f.identitySha256||!(Date.parse(f.startsAt)>now+120000)||!(Date.parse(p.receivedAt)<=now)||
    !Array.isArray(quote.offers)||quote.offers.length>4||!validEstimates(p))return null;
 const offers=quote.offers.filter(o=>o?.source===f.source);
 const su=teamPair(offers,'straight_up',p,now),sp=teamPair(offers,'spread',p,now);
 const favorite=su.find(x=>x.prior>.5);
 const baseline=favorite?{team:favorite.team,decimalOdds:favorite.decimalOdds,americanOdds:favorite.americanOdds,
    observedAt:favorite.observedAt,provider:favorite.provider,source:favorite.source}:null;
 const facts={policy,pricedAt:iso(now),baseline};
 const candidates=propPair(quote.prop,p,f,now);
 if(bounded(p.winnerProbability,.5,.99))for(const x of su){
   const estimate=x.team===p.winner?p.winnerProbability:1-p.winnerProbability;
   candidates.push({...x,category:x.prior===.5?'even':x.prior>.5?'favorite':'underdog',selection:x.team+' straight up',
    probability:.75*estimate+.25*x.prior,friction:.005});
 }
 const d=p.condition;
 for(const x of sp){
  if(x.team!==d?.team||!bounded(d.coverProbability,.5,.99)||x.points<d.minPoints||
     (x.team===p.home?p.homeScore-p.awayScore:p.awayScore-p.homeScore)+d.minPoints<=0)continue;
  // A more generous handicap preserves the original lower bound. A tougher
  // line cannot borrow this probability. On whole lines a push returns stake.
  candidates.push({...x,category:'spread',selection:x.team+' '+signed(x.points),
   probability:.75*d.coverProbability+.25*x.prior,friction:.005});
 }
 if(!candidates.length)return null;
 const ranked=[];
 for(const c of candidates){
  const ask=1/c.decimalOdds,stress=c.probability-.02-c.friction;
  // Do not rely on an extreme divergence or a thin long-shot tail. Rank
  // survivors by expected log growth at capped quarter-Kelly, with no quota.
  if(c.prior<.10||Math.abs(c.probability-c.prior)>.165||stress<1.05*ask)continue;
  // Re-test with half of the estimate's weight on the price prior.
  // This second scenario must still beat cash after the same stress.
  const cautious=c.prior+(c.probability-c.prior)*2/3-.02-c.friction;
  if(cautious<=ask)continue;
  const fraction=Math.min(.1,.25*(stress-ask)/(1-ask));
  const growth=stress*Math.log1p(fraction*(c.decimalOdds-1))+(1-stress)*Math.log1p(-fraction);
  if(!(growth>0))continue;
  ranked.push({growth,ticket:{...facts,decision:'pick',...c,probability:cents(c.probability),breakEven:cents(ask+(c.category==="prop"?0:.005)),
    netRoi:cents(stress*c.decimalOdds-1),reason:c.category==='prop'?'Based on '+c.observations+' recent games. A missed appearance resolves to '+c.dnpOutcome+'.':
     c.category==='spread'?'The quoted line meets the Anchor’s minimum of '+signed(d.minPoints)+' points.':
     c.team!==p.winner?'The Anchor expects '+p.winner+' to win, but the price on '+c.team+' compensates for its lower chance.':
     'The price still clears the return test after costs and a two-point probability cut.'}});
 }
 ranked.sort((a,b)=>b.growth-a.growth);
 return ranked[0]?.ticket??{...facts,decision:'pass',reason:'No priced side cleared the return and risk checks.'};
}
export function publicTicket(t,final,p){
 if(!t)return;
 const {tokenId,question,contractUrl,...out}=t;
 if(t.decision==='pick'&&t.category!=='prop'&&final&&final.home===p.home&&final.away===p.away){
  const margin=(t.team===p.home?1:-1)*(final.homeScore-final.awayScore)+(t.points??0);
  out.outcome=margin>0?'win':margin<0?'loss':t.category==='spread'?'push':'void';
 }
 return out;
}
