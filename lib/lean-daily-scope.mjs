// Offline candidate, not an admission guard or production routing change.
const games=new Set(['nfl','ncaaf','ncaab','nba']);
const canonicalLeague=q=>{const v=String(q?.league||'').toLowerCase();return v==='cfb'?'ncaaf':v;};
const families=['Teams','Spreads','Player props'];
const bucket=q=>canonicalLeague(q)+':'+q.kind;
export function inScope(q) {
 const league=canonicalLeague(q);
 const type=String(q?.sportsMarketType||'').toLowerCase();
 if(league==='nfl'&&q.kind==='Player props')return Boolean(type);
 return games.has(league)&&((q.kind==='Teams'&&type==='moneyline')||(q.kind==='Spreads'&&type==='spreads'));
}
// The same deterministic slate goes to all Anchors. Rotate families, and
// within each family rotate leagues. Empty lanes surrender their slots.
function* balanced(ranked) {
 const lanes=new Map(families.map(k=>[k,new Map()]));
 for(const candidate of ranked){
  const q=candidate.quotes?.[0],lane=lanes.get(q?.kind);
  if(!lane||!inScope(q))continue;
  const key=canonicalLeague(q);
  if(!lane.has(key))lane.set(key,{rows:[],index:0});
  lane.get(key).rows.push(candidate);
 }
 for(;;){
  let offered=false;
  for(const kind of families){
   const lane=lanes.get(kind),next=lane.entries().next();
   if(next.done)continue;
   const [key,queue]=next.value;lane.delete(key);
   const value=queue.rows[queue.index++];
   if(queue.index<queue.rows.length)lane.set(key,queue);
   offered=true;yield value;
  }
  if(!offered)return;
 }
}
function validPair(quotes){
 if(!Array.isArray(quotes)||quotes.length!==2)return false;
 const [q,r]=quotes;
 return quotes.every(inScope)&&!!q.marketId&&q.marketId===r.marketId&&!!q.tokenId&&!!r.tokenId&&q.tokenId!==r.tokenId&&
  !!q.outcome&&!!r.outcome&&q.outcome!==r.outcome&&canonicalLeague(q)===canonicalLeague(r)&&
  q.kind===r.kind&&q.sportsMarketType===r.sportsMarketType&&!!q.eventId&&q.eventId===r.eventId&&q.startsAt===r.startsAt;
}
export function shortlist(ranked,limit=32,propLimit=8) {
 const kept=[],seenMarket=new Set(),seenGameType=new Set(),seenTokens=new Set();let props=0;
 const available=ranked.filter(({quotes})=>validPair(quotes));
 for(const {quotes} of balanced(available)) {
  if(kept.length>=limit)break;
  const [q]=quotes;
  if(seenMarket.has(q.marketId)||quotes.some(q=>seenTokens.has(q.tokenId)))continue;
  if(q.kind==='Player props') {if(props>=propLimit)continue;props++;}
  else {const id=bucket(q)+':'+q.eventId;if(seenGameType.has(id))continue;seenGameType.add(id);}
  seenMarket.add(q.marketId);quotes.forEach(q=>seenTokens.add(q.tokenId));kept.push({quotes});
 }
 return kept;
}

export const LEAN_DAILY_SCOPE='desk-lean-daily-v1';
export const LEAN_DAILY_HOURS=72;
const windowMs=LEAN_DAILY_HOURS*3600000;
// “Available” means represented in the captured in-scope input, not the entire venue catalog.
export function leanPacket(packet,now) {
 if(packet?.options?.stake!==250||!Number.isSafeInteger(now)||now<0||
  !Array.isArray(packet.quotes)||!Array.isArray(packet.players)||!Array.isArray(packet.evidence))throw Error('Invalid captured paper slate');
 const fixtures=new Set(packet.evidence.map(e=>e.source).filter(Boolean));
 const profiles=new Set(packet.players.map(p=>p.id).filter(Boolean));
 const groups=new Map(),outsideHorizon=new Set();
 for(const q of packet.quotes){
  if(!inScope(q)||!q.marketId||!q.eventId)continue;
  const starts=Date.parse(q.startsAt);
  if(Number.isFinite(starts)&&starts>now+windowMs){outsideHorizon.add(q.marketId);continue;}
  if(!Number.isFinite(starts))continue;
  const rows=groups.get(q.marketId)??[];rows.push(q);groups.set(q.marketId,rows);
 }
 const candidates=[...groups.values()];
 const eligible=candidates.filter(quotes=>validPair(quotes)&&quotes.every(q=>{
  const observed=Date.parse(q.book?.observedAt??q.book?.at);
  return q.fundable===true&&(q.kind!=='Spreads'||q.mainLine===true)&&Date.parse(q.startsAt)>now+180000&&observed<=now&&observed>=now-60000&&
   Array.isArray(q.book?.asks)&&q.book.asks.some(a=>Number(a.price)>0&&Number(a.price)<1&&Number(a.size)>0)&&
   q.matchedSources?.some(s=>fixtures.has(s))&&
   (q.kind!=='Player props'||profiles.has(q.playerEvidenceId)&&q.propSample&&q.playerSources?.length);
 }));
 const price=q=>q.book.asks.reduce((best,a)=>Number(a.price)>0&&Number(a.price)<1&&Number(a.size)>0?Math.min(best,Number(a.price)):best,Infinity);
 const spread=qs=>Math.abs(price(qs[0])-price(qs[1]));
 const ranked=eligible.map(quotes=>({quotes,gap:spread(quotes)}))
  .sort((a,b)=>a.gap-b.gap||String(a.quotes[0].marketId).localeCompare(String(b.quotes[0].marketId),'en'));
 const picked=shortlist(ranked);
 const byLeagueAndKind={};
 for(const [field,rows] of [['available',candidates],['qualified',eligible],['selected',picked.map(m=>m.quotes)]]){
  for(const [q] of rows){const key=bucket(q);const row=byLeagueAndKind[key]??={available:0,qualified:0,selected:0};row[field]++;}
 }
 const quotes=picked.flatMap(m=>m.quotes),sources=new Set(quotes.flatMap(q=>q.matchedSources||[])),players=new Set(quotes.map(q=>q.playerEvidenceId));
 return {id:packet.id,venue:packet.venue,options:{...packet.options,hours:LEAN_DAILY_HOURS,universe:LEAN_DAILY_SCOPE},createdAt:packet.createdAt,pilot:true,quotes,
  evidence:packet.evidence.filter(e=>sources.has(e.source)),players:packet.players.filter(p=>players.has(p.id)),
  coverage:{universe:LEAN_DAILY_SCOPE,windowHours:LEAN_DAILY_HOURS,windowStartsAt:new Date(now).toISOString(),windowEndsAt:new Date(now+windowMs).toISOString(),outsideHorizonMarkets:outsideHorizon.size,eligibleMarkets:eligible.length,shortlistMarkets:picked.length,shortlistOutcomes:quotes.length,byLeagueAndKind}};
}
