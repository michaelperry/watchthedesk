/**
 * Pure paper competition arithmetic, with no execution, provider or network I/O.
 * Trusted ingestion owns instrument orientation, quote provenance and receivedAt.
 * Timestamps are UTC epoch ms; prices are millionths of one dollar; shares are
 * whole units. The results at asOf are reconstructed from immutable trade events.
 */
export const PAPER_PLAYERS = Object.freeze(['dot','grok','muse','claude','neon']);
export const PAPER_START_CENTS = 10_000;
const MAX_SHARES = 1_000_000;
const MICROS_PER_CENT = 10_000;
const MAX_FRESH_MS = 300_000;
const finiteInt = (v,min,max=Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v)&&v>=min&&v<=max;
const boundedId = s => typeof s==='string'&&/^[a-zA-Z0-9._:-]{1,100}$/.test(s);
const sides = ['yes','no'];
const keyFor = ({marketId,outcome}) => marketId+'|'+outcome;
const fail = (code,id) => {const e=new Error(code+(id?' ('+id+')':''));e.code=code;throw e;};
function validateOrientation(instrument) {
  if(!instrument||!boundedId(instrument.marketId)||!sides.includes(instrument.outcome))fail('invalid_instrument');
}
function point(value,id) {
  if(value===null)return;
  if(!value||!finiteInt(value.priceMicros,1,999_999)||!finiteInt(value.shares,1,MAX_SHARES))fail('invalid_quote_side',id);
}
function checkWindow(window,asOf) {
  if(!window||!finiteInt(window.opensAt,0)||!finiteInt(window.cutoffAt,window.opensAt+1)
    ||!finiteInt(window.maxQuoteAgeMs,1,MAX_FRESH_MS)||!finiteInt(asOf,window.opensAt))fail('invalid_window');
}
function buildQuotes(quotes) {
  if(!Array.isArray(quotes))fail('invalid_quotes');
  const ids=new Map(), instruments=new Map();
  for(const q of quotes) {
    validateOrientation(q);
    if(!boundedId(q.id)||ids.has(q.id)||!finiteInt(q.observedAt,0)||!finiteInt(q.receivedAt,q.observedAt))fail('invalid_quote',q.id);
    point(q.ask,q.id);point(q.bid,q.id);
    if(q.ask&&q.bid&&q.bid.priceMicros>q.ask.priceMicros)fail('crossed_quote',q.id);
    ids.set(q.id,q);
    const instrument=keyFor(q);
    if(!instruments.has(instrument))instruments.set(instrument,[]);
    instruments.get(instrument).push(q);
  }
  for(const rows of instruments.values())rows.sort((a,b)=>b.observedAt-a.observedAt||b.receivedAt-a.receivedAt);
  return {ids,instruments};
}
function latestAt(rows= [],asOf) {
  // At any time, only a received observation is eligible. Two versions of the
  // same observed timestamp are ambiguous rather than silently picking one.
  const eligible=rows.filter(q=>q.receivedAt<=asOf);
  const first=eligible[0];
  return first&&eligible[1]?.observedAt!==first.observedAt?first:null;
}
const fresh=(q,at,maxAge)=>q&&at-q.observedAt<=maxAge;
function notional(shares,price,round) {
  return round(shares*price/MICROS_PER_CENT);
}
function portfolio(player) {return {player,cashCents:PAPER_START_CENTS,realizedCents:0,positions:new Map(),fills:[],used:new Map()};}
function marketable(trade,portfolio,quotes,window) {
  const q=quotes.ids.get(trade.quoteId), side=trade.action==='buy'?'ask':'bid';
  const quote=latestAt(quotes.instruments.get(keyFor(trade)),trade.timestamp);
  if(!q||q!==quote||!fresh(q,trade.timestamp,window.maxQuoteAgeMs)||!q[side])fail('no_executable_quote',trade.id);
  if(q[side].priceMicros!==trade.priceMicros)fail('quote_price_mismatch',trade.id);
  const slot=q.id+'|'+side;
  const used=portfolio.used.get(slot)??0;
  if(trade.shares+used>q[side].shares)fail('insufficient_quote_size',trade.id);
  return {px:q[side].priceMicros,slot,used};
}
function fill(trade,p,book,window) {
  const key=keyFor(trade);
  const {px,slot,used}=marketable(trade,p,book,window);
  const pos=p.positions.get(key)??{marketId:trade.marketId,outcome:trade.outcome,shares:0,costCents:0};
  let grossCents,fillRealizedCents=0;
  if(trade.action==='buy') {
    grossCents=notional(trade.shares,px,Math.ceil);
    const paid=grossCents+trade.feeCents;
    if(paid>p.cashCents)fail('insufficient_cash',trade.id);
    if(pos.shares+trade.shares>MAX_SHARES)fail('position_limit',trade.id);
    p.cashCents-=paid;
    pos.shares+=trade.shares;
    pos.costCents+=paid;
  } else {
    if(trade.shares>pos.shares)fail('insufficient_inventory',trade.id);
    grossCents=notional(trade.shares,px,Math.floor);
    const received=grossCents-trade.feeCents;
    if(p.cashCents+received<0)fail('insufficient_cash',trade.id);
    const basis=trade.shares===pos.shares?pos.costCents:Math.floor(pos.costCents*trade.shares/pos.shares);
    p.cashCents+=received;
    pos.shares-=trade.shares;
    pos.costCents-=basis;
    fillRealizedCents=received-basis;
    p.realizedCents+=fillRealizedCents;
  }
  p.used.set(slot,used+trade.shares);
  if(pos.shares)p.positions.set(key,pos);else p.positions.delete(key);
  p.fills.push({...trade,grossCents,realizedCents:fillRealizedCents});
}
function mark(p,book,window,markAt,markFeeCents) {
  const positions=[];
  for(const [key,pos] of p.positions) {
    const q=latestAt(book.instruments.get(key),markAt);
    const bid=fresh(q,markAt,window.maxQuoteAgeMs)?q.bid:null;
    // Sales on this exact snapshot reduce the remaining simulated liquidity.
    const executable=bid&&bid.shares-(p.used.get(q.id+'|bid')??0)>=pos.shares;
    const amount=executable?Math.max(0,notional(pos.shares,bid.priceMicros,Math.floor)-markFeeCents):null;
    positions.push({...pos,markCents:amount,markQuoteId:executable?q.id:null,unrealizedCents:amount===null?null:amount-pos.costCents});
  }
  const provisional=positions.some(x=>x.markCents===null);
  const knownMarkCents=positions.reduce((total,x)=>total+(x.markCents??0),0);
  const equityCents=provisional?null:p.cashCents+knownMarkCents;
  return {player:p.player,cashCents:p.cashCents,realizedCents:p.realizedCents,
    markAt,provisional,knownMarkCents,equityCents,netCents:equityCents===null?null:equityCents-PAPER_START_CENTS,
    unrealizedCents:provisional?null:positions.reduce((total,x)=>total+x.unrealizedCents,0),positions,fills:p.fills};
}
/**
 * window: {opensAt, cutoffAt, maxQuoteAgeMs} with trades in [open, cutoff).
 * quotes: [{id,marketId,outcome,observedAt,receivedAt,ask,bid}] ask/bid nullable
 *         or {priceMicros,shares}. Source/exact market validation belongs upstream.
 * trades: [{id,player,marketId,outcome,timestamp,action,shares,priceMicros,feeCents,quoteId}].
 * Amendments are never edits: append a new marketable event. An invalid journal
 * throws with a reason code; callers should not publish partially applied events.
 * At/after cutoff, all marks freeze at cutoff using the last received fresh bid,
 * full position size, simulated residual liquidity and a caller-supplied fee
 * allowance. Missing, thin or stale bids yield an explicitly provisional book
 * with no total equity/ROI. No settlement, parlay math or actual order execution.
 */
export function replayPaperLedger({window,quotes,trades,asOf,markFeeCents=0}) {
  checkWindow(window,asOf);
  if(!Array.isArray(trades)||!finiteInt(markFeeCents,0,PAPER_START_CENTS))fail('invalid_journal');
  const book=buildQuotes(quotes);
  const portfolios=new Map(PAPER_PLAYERS.map(player=>[player,portfolio(player)]));
  const seen=new Set();
  let last=window.opensAt;
  for(const t of trades) {
    validateOrientation(t);
    if(!boundedId(t.id)||seen.has(t.id)||!boundedId(t.quoteId)||!portfolios.has(t.player)
      ||!['buy','sell'].includes(t.action)||!finiteInt(t.shares,1,MAX_SHARES)||!finiteInt(t.priceMicros,1,999_999)||!finiteInt(t.feeCents,0,PAPER_START_CENTS))fail('invalid_trade',t.id);
    if(!finiteInt(t.timestamp,last,Math.min(asOf,window.cutoffAt-1)))fail('trade_outside_window_or_sequence',t.id);
    fill(t,portfolios.get(t.player),book,window);
    last=t.timestamp;seen.add(t.id);
  }
  const markAt=Math.min(asOf,window.cutoffAt);
  return [...portfolios.values()].map(p=>mark(p,book,window,markAt,markFeeCents));
}
