# Lean daily Simulator V1
The free edition is one authenticated daily capture with five independent
paper ballots; serving the saved edition must not call a model. Wider
custom simulations are a separate paid product, not enabled in this change.

This implementation is a server-only candidate, not a public route.
It scopes the captured slate to NFL, college football and basketball, and
NBA over a rolling 72-hour window from capture, not a calendar-date filter. Only match winners, verified main spreads, and NFL player props qualify.
Both outcomes, recent executable asks, exact fixture evidence and, for
props, verified player evidence are required. At most 32 markets, including
at most 8 props. Selection rotates winners, spreads and NFL props, and
rotates leagues within each kind; empty lanes do not reserve slots. Capture
reports available (seen in input), qualified (passes checks), and selected
counts by league and kind. Review cannot start without five bounded, rate-checked
requests and a single atomic reservation. A time-out retains the reservation,
and there is no automatic retry or partial publication. Attempt logs carry
only timestamps, internal IDs, model, status, request ID and usage.

## Required before rollout
1. Connect the authorized pregame feed to the scoped capture, including
   college evidence and authoritative main-line markers. Validate exact
   market identities and evidence on a real busy slate with inference off.
   Polymarket's documented market type and numeric line are not a verified
   main-line marker. Don't derive that marker from volume, ask balance, or
   list order. A staged sports schedule alone does not prove market linkage
   or eligibility.
2. Provision the single shared budget ledger for all billable entry points
   including picks and operator paths, install a durable attempt writer,
   and verify rate ceilings for every exact model and processing tier.
   Apply a migration only with that integration; this change does not
   install or alter production storage.
3. Exercise the provider wire and output bounds under the existing budget.
   Compare archived models against the shortlist on identical locked
   contexts and settled outcomes; do not infer accuracy from math checks.
4. Wire complete receipts into a separate edition version with time-stamped
   quotes and a read-only public route. Expired or incomplete editions
   show unavailable; never relabel a legacy all-sports verification result.
5. Leave paid custom runs and checkout off until scoped pricing and verified
   completion (including fail-without-charge) pass end-to-end tests.

## Read-only visitor sizing
The candidate repricer accepts only a verified edition of this scope. It
scales each saved paper position to the requested bankroll, looks up current
quotes in one deduplicated batch, and checks exact contract identity, time,
depth and fees. An expired edition, a moved line, an unavailable book, or a
lost edge never becomes a fill. It finishes without a model call even when
the quote read times out. This is paper sizing of existing selections, not
a new model opinion or selection from the broader board.

## Private Dot Sol canary
Pass the exact `dotModel: 'gpt-6.2-sol'` to the lean-only provider adapter.
No other call path should use that override. The lean Dot request explicitly
uses Standard pricing (`service_tier: 'default'`), with the same frozen board,
structured response and output limit as Astra. Require an exact, current
rate card and an atomic reservation before allowing any dispatch. Never use
a fallback, a retry, or the existing all-sports operator. Reject and log a
missing or different served model. No live test is wired by this change.

## Daily testing
The free edition uses one board per Pacific day, with the next 72 hours locked at capture. Each Anchor can identify its best evidence-backed candidate or decline to endorse an edge. A declined edge stays unfunded and its exact evidence-linked candidate appears in the watchlist. It never contributes to portfolio or contest returns, including when resizing the bankroll. Preserve the original ballot, receipt, and caution. Show win probability separately from expected ROI: a favorite can have a high win probability and still offer a small positive projected return after fees. Do not show an expected portfolio ROI for an unfunded candidate. Do not invent missing probabilities or paper fills. Serving or re-opening the saved result, including resizing the paper bankroll, must not dispatch inference. A previous edition is explicitly dated and is not today’s fresh analysis. The first edition requires complete exact-model receipts from all five Anchors and verified live wiring before release.

The dedicated edition writer is now an isolated, testable storage seam. It
rebuilds public paper math from captured books, strips raw model receipts,
requires the matching same-day ledger reservation, and never overwrites the
day. It is not yet installed or routed in production. The old verification
read path and customer notifications must not consume this until explicitly
wired and proven.

## Production connection and one-off procedure

Target the existing authenticated Render background runner and the Site
Worker, not the ChatGPT verification schedule. The current runner path invokes
the legacy all-open-sports publisher. Add a distinctly scoped invocation to
the same authenticated coordinator for `runLeanEditionJob`; never point a
manual force flag at the legacy publisher. Use the existing Site D1 for the
reservation, append-only attempt events and edition tables. The production
readiness proof must cover all active paid call paths (or verify isolation or
disablement), applicable rates, and deployed migrations before dispatch.
Keep exact provider credentials server-side.

Bind the daily job to live capture and the bounded server-side provider
adapter. The job accepts only authenticated run intent and a verified current
deployment; production storage remains single-write per Pacific day. Wire the
public view to the new read-only edition lookup (and separate zero-inference
sizing route), never to the runner. Do not classify the legacy verification
result as a daily edition or fall back to it as today's result. Leave alerts
and custom runs off for the canary.

First run the isolated one-off rehearsal: it verifies blocked paths, five
stubbed responses, durable save/readback, and deduplication. Then, with the
deployment gates proven, invoke one authenticated one-off using fresh market
inputs and the shared hard budget. Only after production readback proves the
exact five paper entries enable the 6 a.m. America/Los_Angeles timer. The
connectors and migrations above are not installed by this draft.

### Guarded cutover candidate
The runner-only `/api/desk-scenario/runner/lean-daily` route is off by default.
In lean mode the old scheduler will not create an edition, the legacy
compute tick will not run it, and public/native/custom/operator execution
entry points stay closed. The read-only current edition does not fall back
to legacy output; historical endpoints are unchanged.

The new route requires the existing runner credential, a fresh compact
pregame capture from the trusted collector, an attested readiness date,
verified per-model rate ceilings, deployed ledger and edition tables, no
active legacy runs, and one-off permission for that Pacific day. It reserves
at most **100 cents** for the entire edition before any dispatch. If the
worst-case calculation exceeds that limit, it returns unavailable and makes
no inference call. The unique daily reservation also prevents the timed-out
or concurrent attempts from running again. The trigger posts once and
performs an anonymous readback for the exact edition and all five Anchors.

Use `node scripts/desk-lean-daily-trigger.mjs one-off` inside the existing
authorized worker with the fresh vetted packet on stdin. Do not call from an
end user's browser. This is a draft, not live config. Required next: rebase
onto the exact live worker, verify the authorized live capture path and
current provider rates/transports, prove all other billable entry points
are metered or paused, check migrations and existing legacy activity, and
run one paid canary within the authorized budget. Only then wire the real
scheduled collector and the production switch. Leave custom and paid
delivery closed during that validation.

The recurring admission uses a fresh `desk_lean_daily_readiness` row for
the current **Pacific** day, not the static manual canary date. Its writer
must be an independently trusted coordinator that verifies fresh allowed
capture, exact current rates and all Desk billable workloads in the shared
ledger (or paused), and the prior canary's exact public readback. The row
binds the active collector policy and rate configuration hash, references
the prior saved canary, and expires. The paid route cannot mint it; neither
a scheduler flag nor yesterday's proof opens a new day. Migration 0010
and the live readiness writer are not deployed. Poll/gate in Pacific time,
not a fixed 14:00 UTC cron; tests cover both DST offsets and transitions.
The $1 atomic admission and one attempt per day are unchanged.
