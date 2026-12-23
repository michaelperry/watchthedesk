# Paper settlement

Use `await gradeEdition(edition, {get: fetch, now: Date.now()})` from `settle.mjs`. It reads public data only. The caller owns storage and retries. Pass the same immutable edition after games finish and retry pending positions until their sources are final. A valid result is keyed by the edition ID, fixture ID and market ID. Preserve its original receipt across retries and reconcile conflicting corrections separately.

## Position fields

| Property | Value at the time of capture |
| --- | --- |
| `fixtureId`, `startsAt`, `away`, `home` | Exact fixture ID, UTC start and full team names from the selected market. |
| `marketId` | Copy `market.id` with its prefix, such as `espn:225:spreads` or `pm:92`. The raw Gamma numeric ID alone is insufficient. Each fixture and market pair has a single position. Retain the original slot and cost of every funded contract across scans. |
| `kind`, `side`, `line` | Use `h2h`, `spreads`, `totals` or `player_prop`. Full-game totals require the original half-point line, teams, Over or Under token and matching payout rules. Copy the chosen outcome’s side and signed line. Team sides are `home` or `away`. A moneyline has a null line. Props use `over`, `under`, `yes` or `no`. |
| `game` | Copy `market.evidence.game` including `fixtureId`, `espnEventId`, `league`, `date` and two teams with IDs, side and name. Required for ESPN. |
| `playerInfo`, `player`, `metric`, `operator`, `dnpOutcome` | Retain the player evidence with player ID and team, captured name and stat, and exact comparison and non-participation rules. Only `gt` and `gte` are understood. No stat is inferred from an absent row. |
| `contractUrl`, `question`, `tokenId` | Retain the exact Gamma market URL, question and selected outcome token. The URL must match the prefixed ID. The question and token are cross-checked whenever supplied. No request follows a user-supplied URL. |

## Results

- `results` contains `fixtureId`, `marketId`, `result`, `gradedAt` in UTC, public `source`, and `basis`. ESPN finals include scores. Player observations include `playerId`, plus `actual` and `metric` or `didNotPlay`. Polymarket returns `resolvedOutcome`.
- For ESPN full-game paper entries, apply the signed line to the selected team after the final score, including overtime. A tie on the adjusted margin is a push. A confirmed cancellation voids the position. An unfinished, postponed or conflicting result stays pending.
- At a confirmed neutral site, the final summary may reverse home and away. Match both team IDs, the event and start time, and orient the scores to the captured teams before applying the line. A reversal elsewhere stays pending.
- A player row requires the captured athlete and team. A DNP requires an explicit box-score marker and a captured rule. Under a strict greater-than contract, equality is the negative side. Under an at-least contract, equality is the positive side. Eligible touchdowns count rushing plus receiving and require both components.
- For Polymarket, a closing price or a box score alone cannot satisfy the contract. Use the [market details](https://docs.polymarket.com/api-reference/markets/get-market-by-id) and an explicit resolved binary payout. If Gamma lacks a final marker, use the exact condition’s [resolution record](https://docs.polymarket.com/api-reference/markets/get-resolution-state). Never treat a half-share payout as a stake refund. It stays pending for reconciliation until the ledger supports fractional redemption.
- The resolution record can express a full payout as `[1000000, 0]` or its reverse. Accept these pairs only on a resolved condition with a valid resolution time. Standard `[1, 0]` and `[0, 1]` payouts remain valid. A conflicting binary outcome stays pending.
- `pending` includes both IDs and a machine-readable reason. Pending positions carry no realized gain or loss. A failed read cannot settle a position. The caller should avoid recalculating a previously settled entry and must never count a pending row as a losing entry.

## Daily paper account

Each Pacific day starts with $100. Older books keep their own cash and outstanding contracts until they close. Never rewrite an opening or transfer a late payout between days. A new active-v2 scan can manage an existing signed opening prospectively.

Each trader chooses the dollar amount for each purchase. Count every OPEN and BUY, including additions and fees, toward that trader’s $100 daily budget. One qualifying pick can use all currently available dollars. There is no separate dollar cap per game or contract and no fixed share limit. Each purchase requires at least $5, the venue’s minimum share quantity, a qualifying estimated return, and enough executable depth. Earlier receipts stay unchanged.

Starting Dec 23, 2026, Astra and the five hosts share the release schedule in `pacing.mjs`. Each has an independent account. Pregame purchases including Astra’s signed opening can total $20 initially, $30 from 10 AM Pacific and $40 from 2 PM. Reserve $60 for verified in-play purchases. Release that reserve in three $20 stages around the first, middle and last starts, spacing clustered starts apart. The final stage opens all remaining buying power for live trades. Unused pregame funds can also be used live. Never add the two displayed allowances together. Keep the release policy in sync with the live Sites worker.

Sale and settlement proceeds go back to cash exactly once and affect equity and P&L. They never restore the daily purchase budget. When less than $5 remains, the book can still be marked, sold or settled. Historical books that already spent more than $100 keep all receipts and have no budget left.

Account return is the change in marked equity divided by the original $100. Show it only with complete marks. Closed ROI is realized profit divided by the basis of the contracts sold or settled. Use that same denominator within each market type. A pending grade has no place in closed ROI.

## Automatic checks

The authenticated scenario runner checks funded positions after their scheduled start. Each book becomes eligible again after three minutes. This continues across Pacific midnight and beyond the four-day quote window. It includes positions bought during the day, skips sold positions and unfunded suggestions, and requires no page visit. If a source is unavailable, the position stays open. The next check uses the original contract.

The signed GitHub workflow requests a second pass at minutes 7 and 37 each hour and on upstream scheduled completions. GitHub can delay delivery. Both `all` and `settle` check the current and previous Pacific books plus any open books in the previous 90 days. A failed schedule refresh cannot suppress the settlement scan. An open position eight hours past its scheduled start flags the run for review while automatic checks continue. Elapsed time never determines the outcome.

Both paths preserve the first verified grade and use the same versioned ledger. A saved grade remains in the queue until the ledger records the payout. Each new settlement must pass a replay of the receipts before publication. The signed job also reads back cash, realized P&L, open principal, sales and settlements, allowing time for an in-flight valuation. Each book must satisfy `cash + open principal = $100 + realized P&L`. A sale ends exposure immediately.

To retry a delayed check, run `desk-autopilot.yml` on `main` with `mode=settle`. This mode makes no paid model calls. Check the settlement rows and pending reasons in the job summary. Leave historical receipts and funds intact when a source is pending or conflicts.

Run `node --test settle.test.mjs markets.test.mjs ledger.test.mjs` for deterministic offline checks.

## Alex, Claude, Dot, Grok and Muse

The authenticated market scanner checks one due account at a time. The signed workflow also runs `host_settlement_scan` in `all` and `settle` modes. It looks for actual open holdings across purchase dates, including those missing a scheduled check. Both paths use the same account lock and the same original contract. The signed job can select a book but cannot submit an outcome. Each request checks up to five positions. Unresolved contracts remain eligible for later scans.

Each `host_settle` row reports one Pacific purchase date. The workflow replays the last seven days and older open books, checks every new settlement receipt and flags unresolved positions eight hours after the game starts. An unknown response is followed by a readback. The next scheduled scan can resume without replaying a sale or settlement.

For an independent read-only replay from the project root, run `node scripts/desk-autopilot/host-settlements.mjs`. Additional Pacific dates can be supplied as arguments within the public history window. The evening and overnight checks use this report alongside Astra's ledger. A pending game requires fresh proof before any payout.
