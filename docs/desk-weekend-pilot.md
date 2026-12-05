# Weekend production pilot — December 5–6, 2026

This is an operator-only, paper-money experiment for pregame NBA, NFL and NHL winner, spread and total markets. It does **not** cover every sport or player prop, and model probabilities have not been calibrated against outcomes. Player props and unsupported leagues stay outside production allocation until an adequate evidence feed is integrated.

## Selected mode: contained website experience

The Simulator submits, follows progress, displays all five decisions and exports results inside The Desk. GitHub runs only as the protected execution backend. No repository or localhost navigation is part of a normal run. The historical NFL test is available as a clearly labelled saved example, not a current recommendation.

One-time operator setup uses the Site's existing ChatGPT sign-in. The signed-in owner pastes a short-lived fine-grained GitHub token into the Desk's private connection form and explicitly enables the connection. The server verifies the GitHub identity and fixed repository/workflow, then stores only an AES-GCM encrypted credential in its isolated D1 connection table, authenticated to the operator's Site ID. The encryption key is a native hosted secret; the token is never returned, logged, or placed in browser storage. Model provider keys remain in the protected GitHub environment. This connection setup sends the supplied token only to this Site and GitHub's API. The first real dispatch verifies Actions write permission; read verification alone does not establish it.

There is no unattended schedule or automatic paid retry. Each new run requires an explicit click. Live website dispatch remains unverified until the owner completes this one-time connection and submits a scenario.

## Execution

The hosted `/api/desk-scenario` route runs in the existing Site Worker with its existing D1 binding. A signed-in Desk operator explicitly starts each run. The backend dispatches the existing `desk-scenario.yml` workflow with `pilot=true`; all five independent jobs retain the existing `desk-ballots` provider secrets. The website never receives those model keys. It retrieves sanitized result artifacts, while original provider receipts remain encrypted. No orders, wallet actions, public paid endpoint or automatic grading are added.

Runs persist in an isolated D1 table and resume after a page reload. A unique request ID prevents duplicate dispatch after double clicks or ambiguous acknowledgements; uncertain submissions are reconciled through GitHub reads before another request. One active run is allowed globally, and the default limit is five dispatches per Pacific day. Each dispatch normally makes five billable provider requests. This limit is a request count, **not** a guaranteed API dollar ceiling.

The public site remains public, but job creation and result access require the configured operator's authenticated Site identity. Other signed-in visitors and anonymous users cannot invoke the pilot or read its stored results. Removing `DESK_SCENARIO_PILOT_ENABLED=1` disables dispatch.

## Production configuration

Use the native Sites environment-secret tool; do not place credentials in browser code, Git, workflow inputs or chat messages:

- `DESK_SCENARIO_TOKEN_KEY`: a stable random 32-byte key encoded as 64 hex characters, configured as a native Site secret. Do not rotate without reconnecting.
- Connection form token (or optional native `DESK_GITHUB_TOKEN`): a **fine-grained** token restricted to `michaelperry/watchthedesk`, Actions read/write and Contents read. For this weekend, choose a short expiry such as seven days. Do not reuse the broad local GitHub CLI OAuth credential in the hosted runtime. A GitHub App is preferable for a longer-lived deployment.
- `DESK_SCENARIO_OWNER_EMAIL`: the intended Desk operator's authenticated Site email.
- `DESK_SCENARIO_PILOT_ENABLED`: `1` to permit owner-requested dispatch; without a configured credential, only the private setup form is offered.
- `DESK_SCENARIO_DAILY_LIMIT`: optional integer from 1 to 20; default 5.
- Keep the existing `DB` D1 binding. The pilot creates isolated `desk_scenario_runs` and `desk_scenario_connection` tables plus its run uniqueness index.

The source contains no production credentials. A successful build or mocked test is not proof that this runtime configuration, sign-in, token permissions or live hosted dispatch works. Until configured and verified, the site displays setup status and does not pretend to be connected.

## Coverage and evidence

Each job fetches up to 80 upcoming Polymarket events, then selects up to 12 eligible markets by volume with category coverage. The comparison explicitly reports events inspected, eligible/selected markets, requested/fresh outcomes and evidence-linked outcomes. “All” in the pilot means its supported team-market scope, not all global betting markets.

A position needs fresh two-sided books, known fee parameters, sufficient depth and a start more than three minutes away. Pilot allocations also require current ESPN evidence matching both team labels and a start within 30 minutes, plus a citation to that matching fixture evidence. Ambiguous aliases, unsupported props and missing evidence are held rather than replaced with an invented projection. A matched team record is still not a calibrated probability forecast.

Each model can allocate to at most three outcomes or hold cash. Estimates use quoted depth and fees; selected books are checked again after analysis. Prices can change after any check, so these are hypothetical decisions, not fill promises. Timeouts, rejected ballots, stale books and genuine passes are separate statuses. Accepted-decision counts are shown separately from response counts.

## Pilot acceptance

Before calling the web pilot operational, verify: operator sign-in and unauthorized rejection; one live request from the hosted page; all five jobs and their served-model receipts or explicit failure statuses; restored run after reload; coverage counts and quote times; and no duplicate provider request after a repeated request ID. No real money is involved. After games finish, grade any proposed paper positions against verified official outcomes separately; this release does not claim automated settlement or realized returns.

If the repository-scoped hosted credential is not available yet, an operator can run the protected GitHub workflow manually with `pilot=true`. This is supervised production execution on GitHub and requires no local computer runner, but it is not the same as verified website dispatch.
