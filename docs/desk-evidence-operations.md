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

## Release verification

1. Check the commit and build result under **Deploys** on Render.
2. Check the next scheduled start after the build went live. A run already in progress can finish on the previous version. Manually triggering a run can cancel the active one.
3. Confirm the run completed successfully. Look for the fixture, player and market counts in the upload log and match the `revision` on the `evidence_sources` event to the deployed commit. Check the Site's ingestion time when investigating stale data.
