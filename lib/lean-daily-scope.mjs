// Offline candidate, not an admission guard or production routing change.
const games=new Set(['nfl','ncaaf','cfb','ncaab','nba']);
export function inScope(q) {
 const league=String(q?.league||'').toLowerCase();
 const type=String(q?.sportsMarketType||'').toLowerCase();
 if(league==='nfl'&&q.kind==='Player props')return Boolean(type);
 return games.has(league)&&((q.kind==='Teams'&&type==='moneyline')||(q.kind==='Spreads'&&type==='spreads'));
}
// Input contract: grouped, pregame live-quote and evidence checked, ranked main-line first.
// Keep complete markets together. Restrict to one main spread and one winner per game.
export function shortlist(ranked,limit=32,propLimit=8) {
 const kept=[], seenMarket=new Set(),seenGameType=new Set(),seenTokens=new Set();let props=0;
 for(const {quotes} of ranked) {
  if(kept.length>=limit)break;
  if(!Array.isArray(quotes)||quotes.length!==2)continue;
  const [q,other]=quotes;
  if(!quotes.every(inScope)||!q.marketId||q.marketId!==other.marketId||
   !q.tokenId||!other.tokenId||q.tokenId===other.tokenId||
   q.league!==other.league||q.kind!==other.kind||q.sportsMarketType!==other.sportsMarketType||!q.eventId||q.eventId!==other.eventId||seenMarket.has(q.marketId)||quotes.some(q=>seenTokens.has(q.tokenId)))continue;
  if(q.kind==='Player props') { if(props>=propLimit)continue; props++; }
  else {const id=q.league+':'+q.eventId+':'+q.kind;if(seenGameType.has(id))continue;seenGameType.add(id);}
  seenMarket.add(q.marketId);quotes.forEach(q=>seenTokens.add(q.tokenId));kept.push({quotes});
 }
 return kept;
}

export const LEAN_DAILY_SCOPE='desk-lean-daily-v1';
// Coverage counts reflect only eligible, quote- and evidence-linked pairs, not all discovered markets.
export function leanPacket(packet,now) {
 if(packet?.options?.stake!==250||!Number.isSafeInteger(now)||now<0||
  !Array.isArray(packet.quotes)||!Array.isArray(packet.players)||!Array.isArray(packet.evidence))throw Error('Invalid captured paper slate');
 const fixtures=new Set(packet.evidence.map(e=>e.source).filter(Boolean));
 const profiles=new Set(packet.players.map(p=>p.id).filter(Boolean));
 const groups=new Map();
 for(const q of packet.quotes){
  if(!inScope(q)||!q.marketId||!q.eventId)continue;
  const rows=groups.get(q.marketId)??[];rows.push(q);groups.set(q.marketId,rows);
 }
 const eligible=[...groups.values()].filter(quotes=>quotes.length===2&&quotes.every(q=>{
  const observed=Date.parse(q.book?.observedAt??q.book?.at);
  return q.fundable===true&&(q.kind!=='Spreads'||q.mainLine===true)&&Date.parse(q.startsAt)>now+180000&&observed<=now&&observed>=now-60000&&
   Array.isArray(q.book?.asks)&&q.book.asks.some(a=>Number(a.price)>0&&Number(a.price)<1&&Number(a.size)>0)&&
   q.matchedSources?.some(s=>fixtures.has(s))&&
   (q.kind!=='Player props'||profiles.has(q.playerEvidenceId)&&q.propSample&&q.playerSources?.length);
 }));
 const spread=qs=>Math.abs(Number(qs[0].book.ask)-Number(qs[1].book.ask));
 // Require the scope adapter's verified main-line marker rather than
 // guessing which alternate line is the main spread.
 eligible.sort((a,b)=>Number(b.every(q=>q.mainLine===true))-Number(a.every(q=>q.mainLine===true))||
  spread(a)-spread(b)||String(a[0].marketId).localeCompare(String(b[0].marketId)));
 const picked=shortlist(eligible.map(quotes=>({quotes})));
 const quotes=picked.flatMap(m=>m.quotes),sources=new Set(quotes.flatMap(q=>q.matchedSources||[])),players=new Set(quotes.map(q=>q.playerEvidenceId));
 return {id:packet.id,options:{...packet.options,universe:LEAN_DAILY_SCOPE},createdAt:packet.createdAt,pilot:true,quotes,
  evidence:packet.evidence.filter(e=>sources.has(e.source)),players:packet.players.filter(p=>players.has(p.id)),
  coverage:{universe:LEAN_DAILY_SCOPE,eligibleMarkets:eligible.length,shortlistMarkets:picked.length,shortlistOutcomes:quotes.length}};
}
