# The Desk

Source code for [Watch The Desk](https://watchthedesk.com/): a sports schedule, independent AI Anchor forecasts, optional market calls, Daily Dog, and track records.

- `public/`: site pages, client-side views, and published fixture and forecast data.
- `worker/`: site routes for quotes, analytics, and opt-in email.
- `db/` and `drizzle/`: database schemas and migrations.
- `scripts/`, `tests/`, and `docs/`: build tools, checks, and operating documentation.

## Develop locally

Use Node.js 24.

```sh
npm ci
node --test tests/*.test.mjs
npm run build
```

The public source does not include production credentials, subscriber records, unpublished review assets, the hosted project ID, or the separately stored broadcast media. Older episode files referenced by the frontend are not bundled in this repository; use the live site to watch published editions. The production database binding is configured separately, and email is disabled unless explicitly configured.

The site distinguishes a winner-and-score forecast from a separately filed Market Call. Historical market data is not represented as a live or executable quote. No actual wagers are placed by this software.

GitHub is a source mirror, not the live site's deploy trigger. Hosted schedules, provider credentials and their private receipts are managed separately. The live site hosts the published audio and video files.

## On-demand scenario simulator

Enter a hypothetical bankroll and compare five independent Anchor allocations using fresh Polymarket quotes. See [operator setup and calculation limits](docs/desk-scenario.md). Start the operator UI with `node scripts/desk-scenario-server.mjs`; it reuses the protected `desk-ballots` GitHub environment.
