# Background simulations and requested report emails

The public simulator uses anonymous browser ownership. D1 execution claims prevent duplicate provider work. The dedicated Node worker assembles inputs, counts tokens and calls all five model APIs independently of browser requests. The Site handles short storage operations, visitor ownership and email delivery. The worker never invokes the paid-analysis retry route.

## Scanner deployments

The scanner and remote simulator run together in [the Render worker](https://dashboard.render.com/worker/srv-dcab5gek1f9s739ctnrg). Push or merge changes to `main` to deploy. The [scanner workflow](../.github/workflows/desk-scanner.yml) calls the worker's deploy hook using the encrypted Actions secret `RENDER_SCANNER_DEPLOY_HOOK`. Render builds the latest `main` and runs the offline feed, discovery, trading and startup tests before switching versions. Changes confined to `docs/` or `public/` do not restart the worker.

Keep the workflow's paths aligned with the [Blueprint](../render-scenario-background.yaml) when adding dependency directories. The hook deploys code using the existing Render settings. Verify a Blueprint sync separately when changing those settings. If the Render GitHub app gains access to this repository, confirm native push delivery and retire the hook workflow to avoid duplicate builds.

The workflow confirms that Render accepted or queued the request. Check the commit and live status in Render, then check the new instance's `paper_price_samples` logs for accepted quotes. For a scheduled discovery round, compare the `paper_market_scan` entry with the scan time and eligible counts on [Live Trades](https://watchthedesk.com/trades). An idle scan can mean the current quarter-hour has already been processed.

## Running the worker

Run the independent process with Node 22 or newer:

```sh
DESK_SCENARIO_EXECUTOR=remote node scripts/desk-scenario-background.mjs
```

The script uses only Node built-ins; a package installation/build is unnecessary. Reuse the approved Render background worker, leaving the evidence refresh cron unchanged. High-quality model calls use native streaming: a 120-second inactivity limit and a 360-second hard wall. Gemini’s initial HTTP headers and first data event share that original 360-second hard wall because large accepted requests may emit neither until thinking has finished; other providers retain a 180-second connection/first-event limit. Receiving headers never restarts the hard deadline. Heartbeats keep an active stream alive but cannot extend its hard wall. Legacy low-effort calls retain their 180-second limit. Authenticated storage RPCs have a 60-second deadline. Complete-board token planning has a shared 240-second budget, with an already-started bounded count request allowed to settle. Stop signals prevent new steps and let accepted work settle. Render's 300-second shutdown grace can interrupt an unusually long step; the claim is preserved and reported incomplete rather than automatically retried. The historical HTTP-only driver remains available without the remote executor setting, but is not the production computation path.

Set these on the runner:

| Variable | Value |
| --- | --- |
| `DESK_SCENARIO_BASE_URL` | `https://watchthedesk.com` |
| `DESK_SCENARIO_RUNNER_SECRET` | Dedicated random secret, at least 32 characters |
| `DESK_SCENARIO_EXECUTOR` | `remote` |

Set the same `DESK_SCENARIO_RUNNER_SECRET` as a Site secret, and set the Site's `DESK_SCENARIO_COMPUTE_MODE=remote`. Website analysis requests then queue work instead of calling model APIs. The restricted `/api/desk-scenario/runner/compute` gateway supplies only the five provider credentials and model overrides transiently in Node memory. It permits the simulator's bounded storage SQL against three job/heartbeat tables, encryption of receipts for claimed stages, and server-side housekeeping. It rejects other tables, arbitrary functions, DDL, multi-statements and access to report recipients. The master encryption key stays on the Site. Do not reuse `DESK_EVIDENCE_SYNC_TOKEN`, log bootstrap responses or store provider keys in files.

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

The remote runner polls idle jobs every 15 seconds and continues active steps after 25 milliseconds. All five Anchors can run in parallel, with up to three context calls per Anchor. Decoded input assembly is bounded separately from network waits. Independent housekeeping runs every 30 seconds and after each step, so email reconciliation and heartbeat continue during long model calls. Original claim timestamps remain unchanged; interrupted or failed generation is never retried automatically. The website remains uncapped while `DESK_SCENARIO_TESTING_UNCAPPED=1`; this setting does not create scheduled model runs.

Focused verification:

```sh
node --test tests/scenario-remote-execution.test.mjs tests/scenario-remote-adapter.test.mjs tests/scenario-runner-gateway.test.mjs tests/scenario-notifications.test.mjs
```

For read-only provider startup diagnostics, set `DESK_SCENARIO_CHECK_CONNECTIONS=1` on the Node worker. Once the queue is idle, it checks the five native token-count endpoints without generating forecasts. Logs contain only fixed status fields; a Meta model-not-found response also checks whether the configured model appears in its official model catalog. It sends no automatic generation retry.

Production validation on December 5, 2026 remains incomplete. A live NFL team-market test checked 273 eligible contracts and supplied 269 executable, evidence-linked contracts. Dot returned a validated ballot; Grok, Claude and Neon reached the 180-second request deadline; Meta rejected Muse Wonder with `model_not_found`. A subsequent check from Render confirmed the other four native count endpoints responded, while the Meta model catalog did not expose the configured Wonder model. These checks validate execution and failure handling, not forecast calibration or a profitable betting edge. Do not describe the simulator as ready for real-money decisions from this evidence.

The managed Site secret `MUSE_API_KEY` overrides only the original encrypted Muse connection. It is supplied to the same authenticated Node bootstrap and is never included in visitor configuration or committed source. The December 6 repair uses the existing verified `desk-ballots` credential; it retains Muse Wonder and high effort. Global model stages have a 720-second orphan guard to allow streamed inference and receipt persistence without expiring legitimate work; capture, planning and legacy stage bounds remain unchanged.

Muse uses a restricted authenticated Site egress relay for its official model catalog, native token counts and streamed Responses API. The same verified key has model access through the Site network but not through Render’s direct network path. The relay returns the upstream byte stream without assembling a forecast or retaining model output. Model execution claims, input preparation, stream assembly, exact-side validation and receipt persistence remain owned by Node. The other four providers connect directly from Node.

New complete-board runs freeze `interactive-balanced-v1` at capture: the exact same five models use high reasoning for Dot/Muse and medium for Grok/Claude/Neon, with the existing 32,768-token generation cap. Historical high-profile runs retain their captured policy. Per-provider receipts and visible model labels report the actual effort requested. This output policy addresses observed thinking-only truncation and latency; it does not establish calibrated betting accuracy. Large xAI read-only token counts have a 45-second bound (small counts retain 20 seconds), further limited by the remaining shared planning deadline; no generation retry is introduced.

For policy-changing worker releases, do not begin a paid verification run merely because Render marks the replacement live. Render keeps the original process for 60 seconds before SIGTERM, then permits the configured shutdown grace (currently 300 seconds). Wait for the original consumer to retire and inspect outstanding claims before starting QA. The Node executor passes a transient drain predicate into stage scheduling and rechecks both that predicate and durable run activity after input preparation immediately before a new generation request. Already-sent requests settle normally; a pre-dispatch cancellation records no provider receipt or invented usage. See https://render.com/docs/deploys.md#zero-downtime-deploys .

An open browser keeps polling for report completion every 10 seconds after the first foreground minute, with an independent 8-second GET timeout. The background status timer never sends a new simulation or paid provider retry. Stop, completion and selecting another saved snapshot clear the polling timer and invalidate stale responses.

New complete-board inputs retain a captured-source citation allowlist derived from the original packet validation policy. Candidate projection can retain approved supplementary citations while exact fixture and mandatory player game-log checks remain required. Own-final comparisons carry earlier citation references with their input hash, allowlist hash and native receipt ID; these references add no new evidence facts or changed probabilities. Historical boards without this metadata keep their recorded validation policy. The confirmed Suns/Rockets rejection was replayed from its preserved selection and citations without a new provider call, accepting the same 0.79 estimate while still rejecting an invented source or absent fixture citation.
