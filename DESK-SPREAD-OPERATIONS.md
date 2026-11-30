# Optional against-the-spread picks

Point spreads are a separate market from outright winners and Daily Dog's
moneyline underdogs. Do not infer spread picks from forecasts or winners.
All four Anchors should see the same pinned pregame line for a fixture and
submit independently. An explicit pass is allowed, distinct from a missing
or invalid response. Neither counts toward a grade or Win %.

## Public release contract

`public/desk-spreads.js` is an additive static snapshot; it is intentionally
empty until provenance and provider rights are verified. Map a stable fixture
ID to:

- `line`: `fixtureId`, `away`, `home` (exact normalized schedule IDs/codes),
  `id` (immutable quote ID; unique for that market), `homePoints` (signed,
  finite integer or half-point handicap from home perspective), `provider`,
  `source` (public HTTPS citation), `quotedAt` and `observedAt` (UTC).
- `picks`: keyed by public Anchor ID, each with `lineId`, `team` (fixture
  team code or null for a recorded pass), `model`, `receivedAt` (UTC) and
  `reason` (actual attributable provider output).

This is a full-game point-spread market only, including overtime when counted
in the official final on which the quoted market settles. Use a source whose
settlement rules match; do not publish alternate lines, period-only lines,
Asian quarter handicaps, or lines with incompatible overtime rules. Freeze
one shared line per fixture before asking the Anchors. Keep authenticated
quote and response originals and hashes in the private receipt store. Freeze
the request, model ID and timestamp on the server. The browser validates
fixture, signed line shape, cited HTTPS source, timestamp order and receipt
binding; it does not authenticate the publisher or prove source claims.
Determine actual earlier-start cutoffs in the private release runner and
never publish a pick if not received before that cutoff.

Home and away handicap signs are opposites; a score exactly on the handicap
is a push. A verified scored tie can settle a spread; a void remains ungraded.
The spread section displays on Games and Archive only when attributable
responses are published, and a separate Track Record appears only for
submitted sides. Win % = W/(W+L), pushes excluded. No historical winner record
changes. Public source URLs must not expose secrets or private query values.

## Still required for real publishing

Connect an authorized market feed with reliable quote and observation times
and rights for displaying the line. Implement provider adapters that capture
private raw quote/response provenance plus an editorial pregame cutoff.
Use the existing league-final reconciliation; its actual coverage is separate.
No live feed, new agent call, historical backfill, or deployment is included.

`node --test tests/*.test.mjs` covers empty production data, local fixture-only
records/archival rendering, signs, grading, and invalid quote/receipt rejection.

## Editorial preference inside existing pick notes

New editorial choices use `publishedAnchorChoices` in the same asset, separate
from the legacy spread snapshot above. Each exact fixture stores its normalized
away/home codes, one editorial line reference (source, observation time, fixed
signed home handicap, immutable line ID), and each independent pregame receipt.
Receipts use `kind: straight_up | spread | pass`, exact team for side choices,
and exact signed points plus matching line ID only for a spread. A pass has
neither a side nor a line. For dated first-party editorial line references we
show when observed rather than claiming an unknown sportsbook quote timestamp.
Keep the provider payload private, keep authentic rationale and exact model on
the public note, and do not silently replace the original winner prediction
or publish a second market tab. Missing input is not a pass or a vote.
