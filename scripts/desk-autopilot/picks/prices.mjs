// Global standard tier, short-context text only. These ceilings apply to the
// direct endpoints and bounded, tool-free request shapes in collect.mjs.
// Recheck prices before changing models, regions, tools or processing tiers.
// The dates are fixed so a redeploy cannot silently renew a stale rate card.
export const VERIFIED_AT = '2026-12-16T19:01:46.000Z';
// Preserve the original effective date for replay of earlier receipts.
// A review is recorded only after checking each model and cache surcharge.
export const REVIEWED_AT = '2026-12-26T03:20:00.000Z';
export const VALID_UNTIL = '2027-01-25T03:20:00.000Z';

function card(model,inputUsdPerMillion,outputUsdPerMillion,source,notes) {
  return Object.freeze({model,inputUsdPerMillion,outputUsdPerMillion,
    verifiedAt:VERIFIED_AT,reviewedAt:REVIEWED_AT,validUntil:VALID_UNTIL,verifiedUntil:Date.parse(VALID_UNTIL),
    includesWorstCase:true,source,notes});
}

export const PRICES=Object.freeze({
  openai:card('gpt-6.3-astra',28,40,
    'https://developers.openai.com/api/docs/models/gpt-6.3-astra',
    'Reserve $8 base plus $20 maximum cache write per million input tokens. Standard service tier, under 272k input.'),
  grok:card('grok-4.7',2,6,
    'https://docs.grok.com/developers/models/grok-4.7',
    'Standard real-time rate under 200k input. No tools or priority processing.'),
  muse:card('muse-wonder-1.0',4,20,
    'https://dev.meta.ai/docs/pricing-rate-limits',
    'Standard Model API pricing, without a discount for cached inputs.'),
  claude:card('claude-fable-5-2',16,40,
    'https://platform.claude.com/docs/en/models/fable-5-2/whats-new-fable-5-2',
    'Use the one-hour cache write ceiling of $16 instead of the $8 base input rate. Global standard processing.'),
  neon:card('gemini-4-neon',3.75,15,
    'https://aistudio.google.com/docs/pricing#gemini-4-neon',
    'Base input $3. Reserve 1.25 times base for implicit cache writes starting January 12, 2027. Output includes thinking.')
});

export const REFERENCES=Object.freeze({
  openai:'https://developers.openai.com/api/docs/pricing',
  grok:'https://docs.grok.com/developers/pricing',
  muse:'https://dev.meta.ai/docs/pricing-rate-limits',
  claude:'https://platform.claude.com/docs/en/api/rate-limits',
  neon:'https://aistudio.google.com/docs/caching#gemini-4-caching-pricing-changes',
  neonLimits:'https://aistudio.google.com/docs/rate-limits'
});

// Public throughput figures are informational. Project-level quotas may differ.
// Never infer an account's available balance or entitlement from these figures.
export const PUBLIC_LIMITS=Object.freeze({
  openai:'Build 5,000 RPM / 1M TPM. Launch 10,000 RPM / 4M TPM. Grow 15,000 RPM / 40M TPM.',
  grok:'150 requests per second and 50M tokens per minute.',
  muse:'3,000 requests and 4M tokens per minute per team for Muse Wonder.',
  claude:'Tier-specific request, input-token and output-token limits. Check the Claude Console.',
  neon:'Project and usage-tier specific. Check the active Google AI Studio rate limits.'
});

export {PRICES as pricing, PRICES as prices};
export default PRICES;
