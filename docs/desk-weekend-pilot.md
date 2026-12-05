# Weekend production pilot — December 5–6, 2026

This is an operator-only, paper-money experiment for pregame NBA, NFL and NHL winner, spread and total markets. It does **not** cover every sport or player prop, and model probabilities have not been calibrated against outcomes. Player props and unsupported leagues stay outside production allocation until an adequate evidence feed is integrated.

## Selected mode for this weekend: supervised GitHub runs

The operator chose supervised GitHub runs for December 5–6. Set `DESK_SCENARIO_SUPERVISED=1` on the Site. No new hosted dispatch credential is required; keep direct hosted dispatch disabled. A request in the Desk chat is handled by the operator, who dispatches `desk-scenario.yml` on main with `pilot=true`, the requested stake, sport and window, and a fresh client ID. The public Simulator links to run history and explains this supervised mode. That link does not submit a scenario. This works without the local computer runner, while preserving the existing provider secrets and encrypted receipts.

There is no unattended schedule or alert subscription. Each new run is explicitly requested and supervised; no automatic paid retry occurs. The optional hosted dispatch backend below is prepared for a later rollout and is not the selected launch mode.

## Execution

The hosted `/api/desk-scenario` route runs in the existing Site Worker with its existing D1 binding. A signed-in Desk operator explicitly starts each run. The backend dispatches the existing `desk-scenario.yml` workflow with `pilot=true`; all five independent jobs retain the existing `desk-ballots` provider secrets. The website never receives those model keys. It retrieves sanitized result artifacts, while original provider receipts remain encrypted. No orders, wallet actions, public paid endpoint or automatic grading are added.

Runs persist in an isolated D1 table and resume after a page reload. A unique request ID prevents duplicate dispatch after double clicks or ambiguous acknowledgements; uncertain submissions are reconciled through GitHub reads before another request. One active run is allowed globally, and the default limit is five dispatches per Pacific day. Each dispatch normally makes five billable provider requests. This limit is a request count, **not** a guaranteed API dollar ceiling.

The public site remains public, but job creation and result access require the configured operator's authenticated Site identity. Other signed-in visitors and anonymous users cannot invoke the pilot or read its stored results. Removing `DESK_SCENARIO_PILOT_ENABLED=1` disables dispatch.

## Production configuration

Use the native Sites environment-secret tool; do not place credentials in browser code, Git, workflow inputs or chat messages:

- `DESK_GITHUB_TOKEN`: a **fine-grained** token restricted to `michaelperry/watchthedesk`, Actions read/write and Contents read. For this weekend, choose a short expiry such as seven days. Do not reuse the broad local GitHub CLI OAuth credential in the hosted runtime. A GitHub App is preferable for a longer-lived deployment.
- `DESK_SCENARIO_OWNER_EMAIL`: the intended Desk operator's authenticated Site email.
- `DESK_SCENARIO_PILOT_ENABLED`: `1` only after the dispatch credential is configured.
- `DESK_SCENARIO_DAILY_LIMIT`: optional integer from 1 to 20; default 5.
- Keep the existing `DB` D1 binding. The pilot creates only `desk_scenario_runs` and its isolated unique index.

The source contains no production credentials. A successful build or mocked test is not proof that this runtime configuration, sign-in, token permissions or live hosted dispatch works. Until configured and verified, the site displays setup status and does not pretend to be connected.

## Coverage and evidence

Each job fetches up to 80 upcoming Polymarket events, then selects up to 12 eligible markets by volume with category coverage. The comparison explicitly reports events inspected, eligible/selected markets, requested/fresh outcomes and evidence-linked outcomes. “All” in the pilot means its supported team-market scope, not all global betting markets.

A position needs fresh two-sided books, known fee parameters, sufficient depth and a start more than three minutes away. Pilot allocations also require current ESPN evidence matching both team labels and a start within 30 minutes, plus a citation to that matching fixture evidence. Ambiguous aliases, unsupported props and missing evidence are held rather than replaced with an invented projection. A matched team record is still not a calibrated probability forecast.

Each model can allocate to at most three outcomes or hold cash. Estimates use quoted depth and fees; selected books are checked again after analysis. Prices can change after any check, so these are hypothetical decisions, not fill promises. Timeouts, rejected ballots, stale books and genuine passes are separate statuses. Accepted-decision counts are shown separately from response counts.

## Pilot acceptance

Before calling the web pilot operational, verify: operator sign-in and unauthorized rejection; one live request from the hosted page; all five jobs and their served-model receipts or explicit failure statuses; restored run after reload; coverage counts and quote times; and no duplicate provider request after a repeated request ID. No real money is involved. After games finish, grade any proposed paper positions against verified official outcomes separately; this release does not claim automated settlement or realized returns.

If the repository-scoped hosted credential is not available yet, an operator can run the protected GitHub workflow manually with `pilot=true`. This is supervised production execution on GitHub and requires no local computer runner, but it is not the same as verified website dispatch.
