# Public paper simulator — December 5–6, 2026

Visitors enter a hypothetical bankroll, choose a sport/market window (default next 3 days), and get five independent decisions inside The Desk. No account, API key, GitHub token, wallet or sign-in is required. The website directly calls the existing five provider APIs on the backend. The GitHub workflow is used once to provision existing credentials securely, not to execute visitors’ simulations.

## Runtime and credentials

The migration-owned desk_public_config table holds provider credentials encrypted with AES-GCM under the native hosted DESK_SCENARIO_TOKEN_KEY. Raw provider receipts are also encrypted at rest. Never expose credentials, raw provider bodies or arbitrary server errors in browser JSON. Provider endpoints and models are fixed by server code and existing settings; visitors cannot override them.

The protected desk-ballots GitHub environment sends existing provider secrets once over HTTPS to the fixed Site provisioning endpoint. Provisioning requires a random native hosted secret, expires, and refuses replacement after its first successful insert. The transport secret is removed from GitHub and hosting after setup. There is no need to collect or create a visitor credential. Set DESK_SCENARIO_PUBLIC_ENABLED=1 to allow requested inference; disabling it prevents new provider calls.

## Request and results

The backend captures one current Polymarket/ESPN snapshot per request and gives a separate copy to each Anchor. A snapshot includes source URLs, quote times, order-book depth and fee parameters. Each provider request is a foreground request, so it can complete without a short background-task deadline. Browser polling renders each finished result independently. Reloads use an anonymous HttpOnly Secure SameSite browser cookie and durable rows; a unique run/Anchor claim prevents duplicate inference. Interrupted claims are marked unavailable after timeout and never automatically retried against a provider.

Current scope is pregame NBA, NFL and NHL team, spread and total markets. Up to 80 events and 12 markets are sampled, and coverage counts are shown. This is not exhaustive analysis of all available sports or player props. Missing evidence, stale books, incomplete provider receipts and invalid ballots are explicit non-allocation statuses. Probabilities and ROI remain uncalibrated estimates. No real bets or wallet operations occur.

## Live team evidence

ESPN rejects the edge runtime’s requests. An existing Node/GitHub backend refreshes pregame NBA/NFL/NHL schedules and records every 15 minutes, sending them through a narrowly authenticated server-to-server evidence endpoint. No model key is involved in that job. The website accepts only timestamped future fixtures from the trusted feed and discards data older than 45 minutes. This evidence age is displayed separately from the on-demand Polymarket quote time. This is the application’s read-only data feed; it never schedules predictions, model inference or bets. Missing/stale evidence still prevents unsupported allocations.

## Public usage and sharing

Same-origin JSON POSTs, one active comparison globally, six analysable scenarios per browser per rolling hour, thirty data checks per browser per rolling hour, and DESK_SCENARIO_DAILY_LIMIT requests per rolling 24 hours bound public usage. Failed market checks and snapshots without matched evidence do not consume the funded analysis limit. The daily count is a request limit, not a guaranteed dollar budget. No visitor can read another browser’s private run or cause an Anchor to run twice for the same request. Existing owner-only simulator rows remain separate.

After completion, Share predictions creates an unguessable read-only comparison link. Opening it makes no new model calls. It shows the captured time and historical prices, with all five decisions and their receipts. A link is public to anyone who receives it; private browser runs are not enumerated.

## Validation

Test anonymous config, cookie protection, direct five-provider execution, one snapshot, duplicate suppression including simultaneous requests, cross-browser rejection, sharing without an account, provisioning expiry/one-use, ciphertext storage and usage limits. A full live hosted run must be observed separately from fixture-based tests. Do not claim live API availability from a build alone.

## December 5–6 open testing

Production sets `DESK_SCENARIO_UNLIMITED_UNTIL=2026-12-07T08:00:00.000Z`. Until that instant (Sunday night Pacific), daily and hourly run-count limits are bypassed for every visitor. Duplicate request IDs and in-flight provider claims remain protected. The existing one-comparison-at-a-time rule still applies. At expiry, the configured pilot limits resume automatically. The config endpoint reports the open testing window.
