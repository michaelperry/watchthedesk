# Desk sports evidence

[The Render cron job](https://dashboard.render.com/cron/crn-dc9oj9gu01pc73arl3vg) refreshes the evidence used by Watch the Desk every five minutes. The public simulator reads current prices and requires matching, timely evidence before accepting an allocation.

## Production configuration

- Render runs Node 24 in My Workspace on the existing 0.5c-512mb instance.
- The source is `michaelperry/watchthedesk` on `main`.
- The build checks the entry point with `node --check scripts/desk-evidence-sync.mjs`.
- The cron expression `*/5 * * * *` runs `node scripts/desk-evidence-sync.mjs` in UTC.
- `DESK_EVIDENCE_SYNC_TOKEN` authorizes uploads to the Desk ingestion endpoints. The job does not require model credentials.

## Deployments and scheduled runs

Pushes to `main` that change the refresher, its imports, package manifests or the [deployment workflow](../.github/workflows/desk-evidence-deploy.yml) run the offline tests first. Update the workflow paths when adding new dependencies. Render builds the latest branch tip for a cron job. The workflow reuses an active or live deployment of the tested commit, issues at most one new deployment request, and checks the live revision. A deployment leaves the five-minute schedule alone.

Only the deploy job uses the `desk-evidence-deploy` GitHub environment. Its deployment branch policy allows only the branch `main`. Keep `RENDER_EVIDENCE_DEPLOY_KEY` as an environment secret. The Render key has only the **Deploys** permissions for My Workspace, which allow viewing, starting, canceling and rolling back deployments workspace-wide. The job targets only `desk-evidence-refresh`. If the request times out, check Render before requesting another deployment. If the Render GitHub app gains repository access, check for native push delivery before keeping both deployment routes enabled.

[GitHub's evidence refresh workflow](../.github/workflows/desk-evidence-refresh.yml) remains available for manual recovery and runs as a backup at minutes 7, 22, 37 and 52 of each hour. It uses the existing `desk-ballots` environment. It does not deploy Render or run any trading jobs.

## Forecast coverage and age

The daily coverage summary shows the age of each Pacific day's published board separately from the oldest eligible observation for each league. A recent live score does not refresh the forecast board. Check the board timestamp, the league's fixture age and the source reports together. Missing or out-of-range clocks have no usable age. The existing 45-minute freshness checks still apply.

Games past their scheduled start are counted separately. The report distinguishes zero validated forecasts from one to four. Validation requires a unique pregame filing per analyst with a consistent winner and score. A missing public row or an identity mismatch can leave a game with no validated forecasts. Check the schedule and public projection before diagnosing a missed filing. The counts cannot establish historical eligibility and never initiate another attempt.

Check `fixture_unconfirmed` when a game has a future start but the schedule cannot confirm pregame status. A conflicting team ID also prevents signing that game. Confirm the time and participants with a later schedule. Neither case authorizes a forecast. A confirmed cancellation carries no filing obligation.

Each league report preserves `lastCompleteAt` across partial reads, using the observation time of the latest complete schedule. Missing evidence for one scheduled game does not make the schedule incomplete. A missing game, short scoreboard or identity conflict does. The daily job warns on unmatched rows and empty or partial games. A league with no verified publication or one older than 45 minutes fails the freshness check even while the overall board is updating.

The signed `state` response keeps the first pregame status, first eligible time and most recent pregame status on each observed fixture. `filingGaps` lists only vacant slots and the latest known attempt category. `pass` requires an explicit rejection. `no_attempt` means the game was eligible at least once but no durable attempt was recorded. `unknown` covers older fixtures with no surviving observation. These records cannot authorize filing, repair or charging.

## Incomplete inputs

Compare `distinctEvents` with `totalReported` in each discovery series. A short count, repeated page, malformed market list or ambiguous continuation flag makes the series incomplete. An explicit empty list is valid. The refresher retains the shared fixture batch and that league’s last player batch, and adds a league-specific `market_discovery_incomplete` issue. A healthy league can refresh its own fixtures through the authenticated `evidence-league` endpoint and its own player profiles when its scoreboard and market discovery both passed. The newest observation for a league controls that league. Fixtures expire at 45 minutes and players at 20 minutes. Unknown or contradictory coverage stops the entire upload.

A malformed roster or game log blocks the affected league’s player batch with `research_incomplete`. A documented absence, a future game and a recorded zero are distinct from missing event details or missing statistics. Look at the upload issues alongside provider status. A provider can return HTTP 200 while a series fails validation. A preserved batch keeps its original observation time and can still expire.

The collector logs counts of affected prop requests under `researchPropCounts`. A filters-only NFL response must confirm the selected league and exact roster season in both the selections and the available options. The collector records `no_reported_game_log` for those props and omits that player without inferring participation or assigning zeroes. A partial game table, mismatched selector or error envelope still blocks the league. Counts reflect prop requests, so one missing player can account for several entries.

## Optional inputs and costs

`SPORTSDATAIO_DATA_MODE=disabled` and `THE_ODDS_API_ENABLED=false` explicitly opt out of their respective supplemental feeds. Check for missing credentials, provider rejection, rate limiting and exhausted credit separately. Weather is withheld for unverified roof positions. ESPN injuries reported in a game summary must match the club and player. No fallback creates another billable lookup.

The separate sportsbook snapshot requires an explicit `DESK_SPORTSBOOK_DAILY_CREDITS` repository variable from 1 to 8. A missing or invalid value grants zero. Each league requires two credits, and the entire eligible batch must fit. The existing morning triggers share one Pacific-day reservation. A scheduled run must start at or after 06:00 and before 09:00 Pacific. Inspect the skip category before investigating a missing snapshot. Do not replay a reservation whose outcome is uncertain.

When full and single-league captures overlap, the Site stores each league by its own oldest observation. The first write wins a tie. A complete feed can clear an absent league only when its oldest observation is newer than that league's prior batch. A partial upload cannot clear another league. A mixed receipt names the superseded leagues and counts only the newly stored fixtures.

## Release verification

The Site orders each fixture batch and each league's player batch by the oldest observation it contains. An equal or newer stored batch wins over a delayed upload. The uploader reports those skipped feeds in `superseded` with zero new records for that feed. The previous batch also stays in place when any submitted row is invalid. A validation or transport failure appears under `issues` and fails the refresh after the independent league uploads finish.

1. Check the commit and build result under **Deploys** on Render.
2. Check the next scheduled start after the build went live. A run already in progress can finish on the previous version. Manually triggering a run can cancel the active one.
3. Confirm the run completed successfully. Look for the fixture, player and market counts in the upload log and match the `revision` on the `evidence_sources` event to the deployed commit. Check the Site's ingestion time when investigating stale data.
