// Revalidate fast-changing enrichment at each simulation's capture time.
// Completed-game history and the original baseline observation time survive.
import {sportsbookFixtureIdentityMatches,hasVerifiedSportsbookIdentity} from './sportsbook-fixture-identity.mjs';
const timestamp = value => typeof value === 'string' && value.trim() ? Date.parse(value) : NaN;
const fresh = (value, now) => Number.isFinite(timestamp(value)) && timestamp(value) <= now && now - timestamp(value) <= 180000;
const finite = value => typeof value === 'number' && Number.isFinite(value);
function availabilityAtCapture(e,now){if(!e)return e;const observed=timestamp(e.observedAt),expires=timestamp(e.expiresAt);return Number.isFinite(observed)&&observed<=now&&now-observed<=900000&&Number.isFinite(expires)&&expires>now?e:{provider:'SportsDataIO',status:'unknown',reason:'availability_expired_at_capture',scope:'Previous supplemental availability evidence was suppressed; current participation is unknown.'};}
export function freshEnrichmentPlayers(players,now=Date.now()){return (Array.isArray(players)?players:[]).map(p=>p.availabilityEvidence?{...p,availabilityEvidence:availabilityAtCapture(p.availabilityEvidence,now)}:p)}

function validPair(book, now) {
  if (!book || !fresh(book.lastUpdate, now) || !Array.isArray(book.prices) || book.prices.length !== 2) return false;
  const sides = book.prices.map(p => p?.side);
  if (sides.some(s => typeof s !== 'string' || !s.trim()) || sides[0] === sides[1] || book.prices.some(p => !finite(p.decimalOdds) || p.decimalOdds <= 1)) return false;
  const probabilities = book.referenceProbabilities;
  if (!probabilities || typeof probabilities !== 'object' || Object.keys(probabilities).length !== 2 || sides.some(s => !finite(probabilities[s]) || probabilities[s] <= 0 || probabilities[s] >= 1)) return false;
  return Math.abs(probabilities[sides[0]] + probabilities[sides[1]] - 1) <= 1e-6;
}

function validReference(reference, fixture, now, fixtures) {
  if (!reference || !fresh(reference.observedAt, now) || !Array.isArray(reference.books) || !reference.books.length) return false;
  if (!sportsbookFixtureIdentityMatches(reference,fixture)) return false;
  if (hasVerifiedSportsbookIdentity(reference) && fixtures.filter(f=>sportsbookFixtureIdentityMatches(reference,f)).length!==1) return false;
  if (!reference.books.every(b => validPair(b, now))) return false;
  const sides = reference.books[0].prices.map(p => p.side).sort();
  // A collector-derived median must never survive a changed or partial book set.
  if (reference.books.some(b => b.prices.map(p => p.side).sort().some((s,i) => s !== sides[i]))) return false;
  return true;
}

export function freshEnrichmentFixtures(fixtures, now = Date.now()) {
  const inputs=Array.isArray(fixtures)?fixtures:[];
  return inputs.map(original => {
    const fixture = structuredClone(original);
    if(fixture.availabilityEvidence)fixture.availabilityEvidence=availabilityAtCapture(fixture.availabilityEvidence,now);
    const weather = fixture.weather;
    if (weather && (weather.available === true || weather.status === 'available')) {
      const issued = timestamp(weather.issuedAt), expires = timestamp(weather.expiresAt), fixtureAt = timestamp(weather.fixtureAt), start = timestamp(fixture.date || fixture.startsAt);
      const reason = !Number.isFinite(start) || !Number.isFinite(fixtureAt) || fixtureAt !== start ? 'forecast_fixture_mismatch'
        : !Number.isFinite(issued) || issued > now ? 'invalid_forecast_issuance'
        : !Number.isFinite(expires) || expires <= now ? 'forecast_expired_at_capture' : null;
      if (reason) {
        // Do not forward stale temperatures, winds, precipitation, forecast
        // periods or derived values, including nested original provider data.
        fixture.weather = {status: 'unavailable', available: false, reason, checkedAt: new Date(now).toISOString(), note: 'The forecast was suppressed at simulation capture because its time or fixture identity is invalid.'};
      }
    }
    if (Array.isArray(fixture.sportsbookReferences)) {
      const count = fixture.sportsbookReferences.length;
      fixture.sportsbookReferences = fixture.sportsbookReferences.filter(r => validReference(r, fixture, now, inputs));
      if (fixture.sportsbookReferences.length !== count) fixture.sportsbookReferenceStatus = {state: fixture.sportsbookReferences.length ? 'partial' : 'unavailable', reason: 'stale_or_invalid_reference_at_capture', excluded: count - fixture.sportsbookReferences.length, checkedAt: new Date(now).toISOString()};
    }
    return fixture;
  });
}
