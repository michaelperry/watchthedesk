# Lean daily Simulator V1
The free edition is one authenticated daily capture with five independent
paper ballots; serving the saved edition must not call a model. Wider
custom simulations are a separate paid product, not enabled in this change.

This implementation is a server-only candidate, not a public route.
It scopes the captured slate to NFL, college football and basketball, and
NBA. Only match winners, verified main spreads, and NFL player props qualify.
Both outcomes, recent executable asks, exact fixture evidence and, for
props, verified player evidence are required. At most 32 markets, including
at most 8 props. Review cannot start without five bounded, rate-checked
requests and a single atomic reservation. A time-out retains the reservation,
and there is no automatic retry or partial publication. Attempt logs carry
only timestamps, internal IDs, model, status, request ID and usage.

## Required before rollout
1. Connect the authorized pregame feed to the scoped capture, including
   college evidence and authoritative main-line markers. Validate exact
   market identities and evidence on a real busy slate with inference off.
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
