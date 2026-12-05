# Desk sports-evidence refresher

The public simulator reads real Polymarket prices at request time and requires matching team evidence before accepting allocations. The initial GitHub schedule did not execute after its first manual run, so evidence expired after 45 minutes.

The production refresher is a Render cron job in the existing My Workspace account:

- Source: michaelperry/watchthedesk, main
- Runtime: Node 24
- Build: node --check scripts/desk-evidence-sync.mjs
- Command: node scripts/desk-evidence-sync.mjs
- Schedule: */5 * * * * (UTC, every five minutes)
- Compute: 0.5c-512mb, billed only while each run executes; Render has a $1 monthly minimum per cron job.
- Secret: DESK_EVIDENCE_SYNC_TOKEN, restricted to the Desk's evidence-ingestion endpoint. No model keys are supplied to the refresher.

The existing GitHub workflow remains a manual recovery path. No model inference, prediction dispatch or wager is scheduled. Team-data observation times remain visible in the UI, and stale/missing evidence continues to hold unsupported allocations.

Verify both a manual run and a scheduled run by checking Render job logs and the evidence row's ingestion timestamp in the Site database. Successful deployment alone does not prove the data refresh executed. A successful five-Anchor live simulation is a separate verification.
