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
