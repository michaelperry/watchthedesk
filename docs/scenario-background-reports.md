# Background simulations and requested report emails

The public simulator uses anonymous browser ownership. Its existing D1 execution claims prevent duplicate provider work. The independent runner advances those same capture/review/final steps after the visitor closes the page. It never invokes the paid-analysis retry route.

Run the independent process with Node 22 or newer:

```sh
node scripts/desk-scenario-background.mjs
```

The script uses only Node built-ins; a package installation/build is unnecessary for this process. Use a separate Render background worker, leaving the evidence refresh cron unchanged. Its HTTP timeout is 420 seconds, allowing a provider call plus a schema-correction call while staying below the 480-second interruption threshold. Stop signals prevent new steps and let the in-flight HTTP step settle. Render's maximum 300-second shutdown grace can interrupt an unusually long in-flight step during a deployment; the existing claim is then preserved and reported incomplete rather than automatically incurring another paid retry. D1 remains the durable queue and model keys remain encrypted on the Site.

Set these on the runner:

| Variable | Value |
| --- | --- |
| `DESK_SCENARIO_BASE_URL` | `https://watchthedesk.com` |
| `DESK_SCENARIO_RUNNER_SECRET` | Dedicated random secret, at least 32 characters |

Set the same `DESK_SCENARIO_RUNNER_SECRET` as a Site secret. It authorizes only heartbeat and progress of already-created active jobs. It cannot create a simulation, provision model keys, refresh evidence, retrieve report recipients, or retry failed model work. Do not reuse `DESK_EVIDENCE_SYNC_TOKEN`.

Before deploying the routes, apply the additive Drizzle migration `drizzle/0006_bored_lady_bullseye.sql` through the Site deployment tools. Its tables store the background heartbeat and one requested transactional report per run.

Email delivery additionally needs these Site secrets/settings:

| Variable | Value |
| --- | --- |
| `DESK_REPORT_EMAIL_ENABLED` | `true` only after sender setup |
| `DESK_RESEND_API_KEY` | Resend API credential with permission to send from the verified domain |
| `DESK_REPORT_EMAIL_FROM` | A Resend-verified sender, for example `The Desk <reports@updates.watchthedesk.com>` |

The existing `DESK_SCENARIO_TOKEN_KEY` encrypts recipients and private report tokens with a separate report-specific context. Access-token hashes support lookup; recipients and tokens never appear in public status/share responses. Private report links expire seven days after the request. Report requests are separate from newsletter subscriptions and require explicit one-report consent.

`GET /api/desk-scenario` exposes `notifications.ready`. A missing sender or absent/stale background heartbeat keeps the email form disabled with an explanation. Do not turn on delivery based on a UI preview. No provider email is sent by the test suite.

Delivery uses a durable lease, stable Resend idempotency key, bounded retries within 20 hours of readiness, and reconciliation for completion/opt-in races. A provider acceptance is reported as accepted for delivery, not as confirmed inbox delivery. Reports show five outcomes, mark incomplete analyses, distinguish PASS from BET, label model expected ROI, and state that no real bets were placed.

The runner polls idle jobs every 15 seconds and continues active steps after 3 seconds. Each step captures one market batch or advances one Anchor, retaining the existing maximum of three running review batches for that Anchor. Scheduling favors the Anchor with the fewest claimed review batches, then the oldest activity, so work rotates fairly without holding five captured universes in one isolate. It does not call providers again after an interrupted/failed claim. Such runs finish with an incomplete result unless the browser owner explicitly requests a retry.

Focused verification:

```sh
node --test tests/scenario-notifications.test.mjs tests/scenario-public.test.mjs tests/scenario-full.test.mjs
```
