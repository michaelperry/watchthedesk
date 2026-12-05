// A recently read, unchanged book can still contain executable resting asks.
// Preserve the provider's state timestamp separately from HTTP observation time.
function time(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? (value < 1e12 ? value * 1000 : value) : NaN;
  if (typeof value !== 'string' || !value.trim()) return NaN;
  const number = Number(value);
  return Number.isFinite(number) ? (number < 1e12 ? number * 1000 : number) : Date.parse(value);
}
export function normalizeExecutableBook(value, observedAt, now = Date.now()) {
  if (!value || !Array.isArray(value.asks) || !Array.isArray(value.bids)) return {reason: 'missing_or_malformed_book'};
  const observed = typeof observedAt === 'number' ? observedAt : time(observedAt);
  if (!Number.isFinite(observed) || observed > now || now - observed > 120000) return {reason: 'stale_or_invalid_book_observation'};
  const hasStateTime = value.timestamp !== null && value.timestamp !== undefined;
  const stateAt = hasStateTime ? time(value.timestamp) : null;
  if (hasStateTime && (!Number.isFinite(stateAt) || stateAt <= 0 || stateAt > now)) return {reason: 'invalid_or_future_book_state_time'};
  const levels = input => input.map(level => ({price: Number(level?.price), size: Number(level?.size)}));
  const asks = levels(value.asks), bids = levels(value.bids);
  if ([...asks,...bids].some(level => !Number.isFinite(level.price) || !Number.isFinite(level.size) || level.price <= 0 || level.price >= 1 || level.size <= 0)) return {reason: 'malformed_book_levels'};
  if (!asks.length) return {reason: 'no_executable_asks'};
  const ask = Math.min(...asks.map(level => level.price)), bid = bids.length ? Math.max(...bids.map(level => level.price)) : null;
  if (bid !== null && bid > ask) return {reason: 'crossed_book'};
  const minSize = Number(value.min_order_size ?? value.minOrderSize ?? 5);
  if (!Number.isFinite(minSize) || minSize <= 0) return {reason: 'invalid_min_order_size'};
  const spread = bid === null ? null : ask-bid, warnings = [];
  if (bid === null) warnings.push('no_exit_bid');
  if (spread !== null && spread > 0.10+1e-9) warnings.push('wide_spread');
  if (!hasStateTime) warnings.push('unknown_book_state_time');
  return {book: {at: new Date(observed).toISOString(), observedAt: new Date(observed).toISOString(), updatedAt: hasStateTime ? new Date(stateAt).toISOString() : null, bookStateAt: hasStateTime ? new Date(stateAt).toISOString() : null, bookStateTimeKnown: hasStateTime, ask, bid, midpoint: bid === null ? null : (ask+bid)/2, spread, warnings, hash: value.hash, minSize, asks, fillPolicy: {executionPolicy: 'visible_ask_depth', note: 'Paper fills consume visible asks from cheapest upward, including fees and actual weighted slippage; they cannot exceed the captured available depth.'}}};
}
