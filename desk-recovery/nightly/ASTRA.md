# Astra’s opening review

The signed Desk workflow on `main` checks for a missing opening during its normal runs. Its trading window is 6 AM to 8 PM Pacific. A push runs a preflight only. The public readiness check expects a verified opening by 6:30 AM Pacific.

The independent T3 task runs daily at 6:02 AM Pacific on the Watch the Desk host. It needs the project checkout, Node 24 or later and the existing owner login for GitHub CLI. The GitHub schedules and Render recovery run independently of that host.

## Cloud recovery

Starting at 6:10 AM Pacific, the authenticated market scanner can recover a missing opening during an idle poll, even with T3 offline. Ordinary market scans have priority. The scanner collects fresh pregame prices at most once every five minutes while the Site reports the opening is due. It sends observations only and has no opening model key or signing key.

The Site matches the event, start time and both teams to a signed schedule. It screens prices again and must win the same daily claim as GitHub before making one model request. A hold, existing claim, journal or cash fallback blocks recovery. A failed or uncertain request keeps its reservation. The next scan can gather new prices only if the Site still confirms no claim exists. An eligible review can pass.

Look for the `opening` field on idle `paper_market_scan` log entries in the Render background worker. A published review should also pass the independent ledger inspection below. If the state stays deferred, check signed fixtures, current prices, provider access and rate expiry. The Site and this repository use the same opening analyzer, market validation, pacing and risk rules. Update both copies together when those rules change.

## Verification

To inspect the current Pacific day without requesting a workflow, run

```sh
node desk-recovery/nightly/astra-opening.mjs
```

The scheduled task adds `--ensure`. It waits for pending work on `main`, checks both public records again, then requests only `mode=astra` if both are empty. It watches for up to 22 minutes. The signed runner checks eligibility and must obtain the unique daily claim before calling the model.

* A verified allocation or documented pass requires the original edition and a matching ledger. A pass needs no purchase.
* A cash fallback, inconsistent ledger or incomplete publication needs investigation. Preserve the book and its receipts.
* The task records its attempt in `work/astra-mornings/` before submission and follows the run ID returned by [GitHub’s dispatch endpoint](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event). If the response is lost, it keeps checking the public book. Leave the marker in place and inspect the signed run history before intervening.
* A pricing warning calls for a review of the existing Astra rate card. The task cannot extend it or change spending limits.

## The other five traders

Alex, Claude, Dot, Grok and Muse each start with $100 in paper funds per Pacific day. Alex uses Neon's forecasts. The authenticated scanner opens missing accounts before returning the day's contracts. Market discovery and validated current-day prices also check for missing accounts. Each check preserves existing balances and past positions. The scanner operates independently of visitors and Astra's opening.

Starting at 6 AM Pacific, each five-minute window can commission one round of independent reviews of eligible prices. After 8 PM only live markets qualify. A trader can hold or pass. Each purchase must clear the $5 minimum, the pacing rules and the remaining daily allowance. Sales and payouts do not replenish that allowance. A failed or uncertain request keeps its reservation.

To verify the accounts without triggering a review, run

```sh
node desk-recovery/nightly/readiness.mjs --traders-only
```

The scheduled readiness check includes these results from 6:15 AM until 8 PM Pacific. Forecast-only checks remain separate. A recorded pass counts as a review. A verified automatic entry and a fresh search with no markets are reported separately. A missing decision with listed markets calls for a check of the scanner, executable quotes, provider access and the existing price and spending limits. Preserve the books and let the authenticated scanner use the next eligible window.

### Automatic entries

The signed market search and quote sampler share one check of the day's price limits per five-minute window from 6 AM until 8 PM Pacific. The sampler allows the quarter-hour search one minute to start, then takes over if needed. It can build the list even if the model shortlist is unavailable. A late result cannot replace the next window's work. No viewer or additional model call is required.

Each check starts from that Pacific day's published picks and verified limits, including previously passed bets with a confirmed price. It drops postponed games, finals and games within three minutes of the start from new searches. A listed contract still needs a later executable quote, the owner's exact selection, sufficient liquidity, a current game check and available funds. A filled play cannot trigger again. The next check revisits missing contracts without changing the wager or price.

When a published forecast lacks a team price, the scanner reuses the public scoreboard from that search. It gives a new forecast two minutes for the signed job to finish first. It requires the same event, teams, game time, scheduled status and fresh two-sided prices as the signed forecast job. A missing pair waits for the next search. Initial player prop reviews stay with the signed job. Previously blocked long shots and large disagreements can receive a fresh price check after fifteen minutes. The original pass remains on file. A price observation cannot place an order or replace an established limit.

The regular autopilot and the independent readiness job both check the five public books during trading hours. The reader accounts for picks still awaiting a price separately from risk holds. Failed data reads, missed owners, conflicting automatic receipts or ten minutes without a signed quote sample for active listings fail the check. The reader has no trading credentials.

The daily reader compares the public picks to the scanner's per-trader list and checks automatic buy receipts against the owner's review, price ceiling and quote time. A new price can wait one cycle. An unlisted line can stay on hold. Missing checks, unresolved team or schedule identities, conflicting listings and failed feeds are reported separately from passing on a bet. A catalog ten minutes old when price targets are due needs investigation. Compare the same team's discovery, quote and settlement rules in both the deployed Site and the background scanner before changing any mapping.
