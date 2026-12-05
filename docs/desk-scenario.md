# On-demand scenario betting

The operator can enter “I want to bet $100” in the Scenario Lab. Dot, Grok, Muse, Claude and Neon each receive that same hypothetical bankroll as an alternative plan. Each job discovers its own fresh Polymarket international contracts and order books, collects current ESPN matchup evidence, makes one independent provider call and returns up to three allocations or a pass. No orders, wallet actions or real wagers are implemented.

## Use the existing connections

The reusable `.github/workflows/desk-scenario.yml` uses the existing protected `desk-ballots` environment and existing `OPENAI_API_KEY`, `XAI_API_KEY`, `MUSE_API_KEY`, `ANTHROPIC_API_KEY` and `GEMINI_API_KEY` secrets. Its defaults match the latest December 4 intake configuration in this repository: `gpt-6.2-astra`, `grok-4.7`, `muse-wonder-1.0`, `claude-fable-5-2` and `gemini-4-neon`. No credentials move to a browser or the public site's runtime. The main-branch and owner checks remain in place. Model IDs can be overridden in a local process with the corresponding `DESK_*_MODEL` setting; do not silently substitute another model.

After the workflow is on `main`, use Node 24+ and an authenticated GitHub CLI as the Desk owner:

```sh
node scripts/desk-scenario-server.mjs
```

Open `http://127.0.0.1:8789`. Type an amount, select sport, market type and horizon, then choose **Run all Anchors**. Each click dispatches five paid provider inferences using existing billing accounts; the hypothetical bankroll is separate from API costs. The loopback runner handles GitHub authentication, dispatch, polling and artifact retrieval. It binds only to `127.0.0.1`, checks Host/Origin and a session nonce, and never puts a GitHub token in client code. One scenario runs at a time. Restarting the local runner forgets in-flight session IDs; the GitHub run and its artifacts remain accessible on GitHub.

The public Simulator tab includes the same comparison UI. Its “Open operator desk” button continues to the connected desk on this computer with the selected bankroll and filters. The operator page then starts the paid jobs. GitHub is the source mirror, not the live deployment trigger; publishing site assets still uses the existing hosting process. Existing daily slate, scores, historical simulator editions and grading are separate.

The workflow can also be dispatched directly with `stake`, `hours` (24/72/168), `league` (all/nba/nfl/nhl/ncaab/soccer), `kind`, a unique `client_id`, `anchor` (all by default, or one Anchor for an explicit isolated verification), and `generate`. `generate=false` verifies quotes without provider inference. Jobs cannot be retried into a duplicate inference (`run_attempt == 1`). A new explicit dispatch is a new scenario. GitHub may queue a job; its decision timestamp is when the job captures data, not when the operator clicked.

## Results and receipts

Each job uploads `desk-scenario-<anchor>` for seven days. `<anchor>.json` contains display-safe status, exact quote snapshot, accepted allocations and receipt metadata. The original provider body and unnormalized ballot are excluded from this file. An authentic provider output is encrypted into `<anchor>.receipt.enc` using the existing Desk operator's public receipt certificate. The private decryption key remains with the operator. Rotate `scripts/desk-scenario-receipt.crt` before its expiration; generation fails before dispatch if the certificate has expired. No raw provider bodies, prompts, headers or keys appear in job logs.

The runner downloads artifacts under ignored `work/scenario-runs/`. Browser history retains up to 15 comparison snapshots; Export saves a standalone JSON comparison. Saved quotes are historical. No automatic public publication, email, daily grading or settlement follows from a run.

## What the calculation means

- The discovery universe is bounded to the first 80 returned upcoming sports events, then up to 12 markets selected by volume with category coverage. Both outcomes are considered. The result is not a guarantee of the highest ROI across the entire exchange.
- This integration uses the international Gamma/CLOB APIs, explicitly labeled in the UI. It does not replace the existing Polymarket US marks on the game board. Only supported sports, known starts more than three minutes away, open accepting markets, supplied fee schedules and fresh two-sided books qualify. Soccer markets can be quoted but do not currently receive ESPN soccer evidence; unsupported analysis should pass.
- Quote age is capped at 120 seconds and bid/ask width at 10 cents. Hypothetical purchases sweep displayed ask depth within three cents of the best ask, including the market's fee-rate/exponent and minimum size. Insufficient depth produces no full-fill assumption. Fees, fractional shares and payouts are estimates; exchange rounding and cancellations can differ. No actual fill is claimed.
- Each Anchor supplies its own subjective probability, reason, source URLs and failure scenario. Source URLs are checked against the packet. Models are instructed to match both teams and the fixture date, use only supplied evidence, and pass on unsupported player projections or injuries. This is not an independent editorial fact audit or a calibrated sports forecasting model.
- A ballot cannot exceed the bankroll, repeat opposite outcomes within one market, cite an unknown URL, invent an asset ID or propose non-positive expected net return. Portfolio expected profit is the sum of each position's estimated probability × payout minus its all-in cost. ROI divides that profit by the full starting bankroll, including held cash. A pass has 0% paper return.
- The selected books are checked after analysis. Missing depth, an event approaching its start or a change of more than 0.5 probability points in all-in cost holds the ballot as expired. The original decision snapshot remains intact. This is scenario betting, not execution or a promise of attainable returns.

## Verification

Run `node --test tests/*.test.mjs` and `npm run build`. The scenario tests cover fee/depth arithmetic, budget and source validation, stale/started markets, direct provider identities for all five Anchors, no inference without authorization, sanitized display output, and natural-language amount parsing. Mock-provider tests do not establish production credential validity; a real protected workflow run is needed for that.

Neon uses its supported low thinking setting and a 6,000-token combined output allowance to leave room for a complete JSON ballot. Incomplete provider responses remain held, with their originals encrypted.
