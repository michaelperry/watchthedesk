# Astra’s opening review

The signed Desk workflow on `main` checks for a missing opening during its normal runs. Its trading window is 6 AM to 8 PM Pacific. A push runs a preflight only. The public readiness check expects a verified opening by 6:30 AM Pacific.

The independent T3 task runs daily at 6:02 AM Pacific on the Watch the Desk host. It needs the project checkout, Node 24 or later and the existing owner login for GitHub CLI. Keep the host online. The GitHub schedules run independently.

To inspect the current Pacific day without requesting a workflow, run

```sh
node desk-recovery/nightly/astra-opening.mjs
```

The scheduled task adds `--ensure`. It waits for pending work on `main`, checks both public records again, then requests only `mode=astra` if both are empty. It watches for up to 22 minutes. The signed runner checks eligibility and must obtain the unique daily claim before calling the model.

* A verified allocation or documented pass requires the original edition and a matching ledger. A pass needs no purchase.
* A cash fallback, inconsistent ledger or incomplete publication needs investigation. Preserve the book and its receipts.
* The task records its attempt in `work/astra-mornings/` before submission and follows the run ID returned by [GitHub’s dispatch endpoint](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event). If the response is lost, it keeps checking the public book. Leave the marker in place and inspect the signed run history before intervening.
* A pricing warning calls for a review of the existing Astra rate card. The task cannot extend it or change spending limits.
