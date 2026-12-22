# The Desk

The current project is the [live show](https://watchthedesk.com/) and [Live Trades paper simulator](https://watchthedesk.com/trades). Both pages deploy from the hosted Sites repository. Open its latest source for website changes. This GitHub checkout maintains scheduled forecasts, evidence and trading jobs alongside historical site source.

- `public/`: the retired board and the fixture and forecast inputs used by scheduled jobs.
- `worker/`: site routes for quotes, analytics, and opt-in email.
- `db/` and `drizzle/`: database schemas and migrations.
- `scripts/`, `tests/`, and `docs/`: build tools, checks, and operating documentation.

## Check the jobs and historical site locally

Use Node.js 24.

```sh
npm ci
npm test
npm run build
```

`npm test` prepares the terminal baseline and sitemap before loading the tests. Use it on a fresh checkout and after changing the public schedule. The generated files are ignored by Git.

### Database upgrades

Use one migration history per database. The [Drizzle journal](drizzle/meta/_journal.json) lists the SQL migrations in application order. For a database previously managed with individual SQL files, reconcile the migration history before switching to a journal-based runner. In particular, check for the `desk_growth_events.new_contact` column before applying `0015`. Replaying that migration on a database that already has the column will fail.

The public source excludes production credentials, subscriber records, unpublished review assets, the hosted project ID and stored broadcast media. Morning Picks and its episode archive are retired. The production database binding is configured separately, and email is disabled unless explicitly configured.

The site distinguishes a winner-and-score forecast from a separately filed Market Call. Historical market data is not represented as a live or executable quote. No actual wagers are placed by this software.

The website has a separate deployment history. The hosted schedules, provider credentials and private receipts are managed separately.

## Live Trades

Each published Astra edition at `/trades` starts with $100 in paper cash for one Pacific day. Astra can hold cash, open positions, add to them or sell before game time. Verified results return to the original day's account, even after midnight. A day awaiting publication has no ledger yet.

Cash plus the cost of open contracts equals $100 plus realized profit or loss. When all holdings have fresh bids with enough depth, the page values them at the net sale price and shows day P&L relative to $100. Otherwise the balance is labeled at cost and the full day P&L stays pending. Trade history replays actual cash changes. Scenarios apply hypothetical outcomes to current shares without changing the record.

See [paper settlement](scripts/desk-autopilot/astra/SETTLEMENT.md) for verification and retries. Run the offline runner tests separately with `node --test scripts/desk-autopilot/*.test.mjs scripts/desk-autopilot/picks/*.test.mjs scripts/desk-autopilot/astra/*.test.mjs`.

## On-demand scenario simulator

Enter a hypothetical bankroll and compare five independent Anchor allocations using fresh Polymarket quotes. See [operator setup and calculation limits](docs/desk-scenario.md). Start the operator UI with `node scripts/desk-scenario-server.mjs`; it reuses the protected `desk-ballots` GitHub environment.
