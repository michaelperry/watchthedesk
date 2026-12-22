// Paper-only prop research. The prompt and tradable quote are separate by design.
// The only non-GET request is captureMarkets' public bulk book lookup.
import {captureMarkets} from '../astra/markets.mjs';
import {eligibleMarket, openingMarketTerms} from '../astra/analyze.mjs';
import {gradeEdition} from '../astra/settle.mjs';

const asClock=clock=>typeof clock==='function'?clock:()=>clock;
const leagueOf=league=>({'NBA':'nba','NBA Cup':'nba','NFL':'nfl'})[league];
const above=side=>side==='over'||side==='yes';
const fixtureId=f=>f.fixtureId??f.id;
const numeric=id=>/^\d{1,24}$/.test(String(id??''));
const cleanName=name=>typeof name==='string' && /^[\p{L}\p{M}\d .'’\-]{1,100}$/u.test(name);
const supported=Object.freeze({
  nba:new Set(['points','rebounds','assists','threes','steals','blocks']),
  nfl:new Set(['passing_yards','rushing_yards','receiving_yards','receptions','passing_touchdowns',
    'anytime_touchdowns','two_plus_touchdowns','longest_reception'])
});
const contractUrl=id=>'https://gamma-api.polymarket.com/markets/'+id.slice(3);
const marketId=id=>typeof id==='string' && /^pm:\d{1,24}$/.test(id);
function confirmedDnp(m) {
  const clauses=[...m.rules.matchAll(/\bIf the player\b[^.\n]{0,180}\b(?:inactive|does not (?:participate|play|take the court))\b[^.\n]{0,100}\bwill resolve\b(?:\s+to)?\s*["“']?(yes|no|over|under)\b/gi)];
  return clauses.length===1 && clauses[0][1].toLowerCase()===m.dnpOutcome?.toLowerCase();
}
function boundedRead(get,timeout,limit){
  const deadline=AbortSignal.timeout(timeout);
  return async(url,init={})=>{
    if(deadline.aborted || --limit<0)throw Error('research_limit');
    const signal=init.signal?AbortSignal.any([deadline,init.signal]):deadline;
    return get(url,{...init,signal,credentials:'omit',redirect:'error'});
  };
}
function candidate(f,m,at) {
  if(!f||m.kind!=='player_prop'||!marketId(m.id)||m.id!=='pm:'+m.marketId||
     m.source!=='Polymarket international'||m.contractUrl!==contractUrl(m.id)||
     m.league!==leagueOf(f.league)||!supported[m.league]?.has(m.metric)||
     Date.parse(m.startsAt)!==Date.parse(f.startsAt)||Date.parse(m.expiresAt)<at+52000||
     !cleanName(m.player)||!m.question.startsWith(m.player+':')||!confirmedDnp(m))return;
  const row=eligibleMarket(m,at), checked=row && openingMarketTerms(row);
  if(!checked||checked.options.some(o=>o.maxStake<o.minStake))return;
  const {game,player}=m.evidence;
  if(String(game.espnEventId)!==String(f.espnEventId)||!cleanName(player.team)||
     !['home','away'].every(side=>String(game.teams.find(t=>t.side===side)?.id)===String(f[side+'TeamId'])))return;
  const options=checked.options.map(({outcome:o,bidNet,minStake,maxStake})=>({
    side:o.side,tokenId:o.tokenId,decimalPrice:o.decimalPrice,bidNet,price:o.price,feePerShare:o.feePerShare,
    minStake,maxStake
  })).sort((a,b)=>Number(above(b.side))-Number(above(a.side)));
  const samples=checked.samples.map(s=>s.value);
  const line=m.outcomes[0].line, dnpOutcome=m.dnpOutcome.toLowerCase();
  const observedAt=new Date(Math.min(...m.outcomes.map(o=>Date.parse(o.observedAt)))).toISOString();
  const quote={fixtureId:m.fixtureId,marketId:m.id,player:m.player,metric:m.metric,operator:m.operator,
    line,startsAt:m.startsAt,question:m.question,contractUrl:m.contractUrl,sourceUrl:m.sourceUrl,
    observedAt,expiresAt:m.expiresAt,dnpOutcome,samples,availability:player.availability,options};
  const stat=['anytime_touchdowns','two_plus_touchdowns'].includes(m.metric)?
    'rushing + receiving touchdowns':m.metric.replaceAll('_',' ');
  const prompt=m.player+' ('+player.team+'), '+options[0].side+' = '+stat+
    (m.operator==='gte'?' at least ':' over ')+line+'. Last games, newest first: '+samples.join(', ')+
    '. Status '+player.availability+' (participation not assured). DNP resolves '+dnpOutcome+'. Estimate if playing.';
  return {prompt,quote};
}
const friction=q=>Math.max(...q.options.map(o=>1/o.decimalPrice-o.bidNet));
/** Capture once per scheduled batch, not once per provider or individual game.
 * Prefer an already-modelled contract during review, then tight two-sided books.
 * Quotes which cannot be reverified are never retained from the input.
 */
export async function attachProps(fixtures,{get=fetch,clock=Date.now,marketIds=[]}={}) {
  const result=fixtures.map(({prop,...f})=>f), now=asClock(clock), start=now();
  const preferred=new Set(Array.isArray(marketIds)||marketIds instanceof Set ? [...marketIds].filter(marketId) : []);
  const slate=result.filter(f=>leagueOf(f.league)&&f.state==='scheduled'&&numeric(f.espnEventId)&&
    numeric(f.awayTeamId)&&numeric(f.homeTeamId)&&String(f.awayTeamId)!==String(f.homeTeamId)&&
    Date.parse(f.startsAt)>start+180000&&Date.parse(f.startsAt)<=start+72*3600000);
  if(!slate.length)return result;
  const byId=new Map(slate.map(f=>[fixtureId(f),f]));
  const hours=Math.max(1,Math.ceil((Math.max(...slate.map(f=>Date.parse(f.startsAt)))-start)/3600000));
  let capture;
  try {
    capture=await captureMarkets({fixtures:slate,get:boundedRead(get,18000,100),clock:now,hours,research:true});
  }catch{return result;}
  const at=now(), choices=[];
  for(const m of capture.markets){
    try {
      const f=byId.get(m.fixtureId), entry=candidate(f,m,at);
      if(entry)choices.push(entry);
    }catch{ /* Isolate malformed source rows. */ }
  }
  choices.sort(({quote:a},{quote:b})=>Number(preferred.has(b.marketId))-Number(preferred.has(a.marketId))||
    friction(a)-friction(b)||b.samples.length-a.samples.length||a.marketId.localeCompare(b.marketId));
  for(const entry of choices) byId.get(entry.quote.fixtureId).prop??=entry;
  return result;
}

// Only the exact registered contract and outcome token may be graded.
// gradeEdition admits one selection per market. Split positive and negative
// entries into two groups and share the same resolution snapshot across both.
export async function settleProps(positions,{get=fetch,clock=Date.now}={}) {
  const at=asClock(clock)(), groups=[new Map(),new Map()], conflicts=new Set();
  const read=boundedRead(get,15000,128), responses=new Map();
  const lookup=async(url,init)=>{
    if(!responses.has(url))responses.set(url,read(url,init));
    const r=await responses.get(url);
    return typeof r.clone==='function'?r.clone():r;
  };
  for(const p of positions??[]){
    if(!marketId(p?.marketId)||p.contractUrl!==contractUrl(p.marketId)||
       typeof p.fixtureId!=='string'||!/^[-a-zA-Z0-9:._]{1,160}$/.test(p.fixtureId)||
       !cleanName(p.player)||!(supported.nba.has(p.metric)||supported.nfl.has(p.metric))||
       !Number.isFinite(p.line)||p.line<0||p.line>1000||typeof p.question!=='string'||
       !p.question.startsWith(p.player+':')||!['yes','no','over','under'].includes(p.side)||
       typeof p.tokenId!=='string'||!/^\d{1,100}$/.test(p.tokenId)||!(Date.parse(p.startsAt)<at))continue;
    const group=groups[Number(above(p.side))], prior=group.get(p.marketId);
    if(prior&&['fixtureId','player','metric','question','startsAt','line','tokenId','side'].some(k=>prior[k]!==p[k]))
      conflicts.add(p.marketId);
    const other=groups[Number(!above(p.side))].get(p.marketId);
    if(other&&(other.tokenId===p.tokenId||['fixtureId','player','metric','question','startsAt','line'].some(k=>other[k]!==p[k])))
      conflicts.add(p.marketId);
    group.set(p.marketId,{...p,kind:'player_prop'});
  }
  const settled=[];
  for(const group of groups){
    const due=[...group.values()].filter(p=>!conflicts.has(p.marketId));
    if(!due.length)continue;
    const {results}=await gradeEdition({positions:due},{get:lookup,now:at});
    for(const {marketId,result,source} of results){
      const {tokenId,side}=group.get(marketId);
      settled.push({marketId,tokenId,side,outcome:result,source});
    }
  }
  return settled;
}
