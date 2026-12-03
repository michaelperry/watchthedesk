# Simulator paper competition

/#game-room opens the Game Room Scoreboard. Today follows America/Los_Angeles. Dot, Grok, Muse, Claude and guest benchmark Neon start each day with $100 paper balance. No audience bankroll, accounts, wagering, posting, or sportsbook links.

Populate window.deskGameRoomEditions in public/desk-game-room-editions.js keyed by Pacific date. Leave an edition absent when no real agent slate exists. This asset does not generate picks or settle them automatically. An upstream operator/job must verify fixtures, quote provenance and official results, then republish the asset and update its cache-busting parameter in public/index.html.

Each edition contains:
- quotes: array of {id,gameId,event,label,kind,side,line,decimalOddsMicros,quotedAt,startsAt,source}. IDs identify exact outcomes and fixtures. kind is spread (side away or home; label selected team), or prop (side over or under; also specify playerId, player, stat, statLabel). Spread sign applies to selected side. Price is decimal odds times 1,000,000, frozen at quotedAt from the verified exact market. All instants are ISO UTC. Source is an exact HTTPS provenance URL. These frontend checks validate provenance fields without fetching or authenticating the provider.
- cards: one {player,filedAt,plays} per competitor. Each play is {quoteId,stakeCents,reason} against a supplied frozen quote. Combined risk cannot exceed 10,000 cents; only one spread per game and one side/line per exact player stat per game. A pass is {player,filedAt,plays:[],pass:true}. Missing is not a pass. Preserve original filing receipts and never backdate a card.
- finals: array of {gameId,status,home,away,source,officialAt,props}. Status is final or void; final must include official scores. Verified market-specific stat evidence goes into props as {playerId,stat,status,value}, where prop status is official or void. Upstream must verify result and market terms, including regulation/overtime; publish an explicit void only if appropriate. Missing stats leave the prop pending.

Net profit excludes pending stakes. ROI is settled net divided by settled stakes (push/void stake counts in that denominator). Daily rank becomes final only when all five portfolios are filed/passed and all plays have settled. An all-pass day has no winner and does not affect all-time. Equal net profits tie. All-time uses only complete competition days so players are compared across the same dates. Corrected final results can be republished without compounding settlements. Parlays require a verified combined price and leg/void rules and are not included.

## Continuous paper trading (not active)

The locked-entry pilot is separate from the 24-hour paper contest. The replay module
models append-only, equal $100 books. The trading service still needs quote capture,
a decision runner and durable execution storage. Do not add exchange order endpoints.

- Normalize exact exchange/contract/outcome IDs and preserve provider sequence, source
  timestamp, server receipt and available quantity per side.
- Evaluate all five competitors from the same cut of the public feed at material market
  or confirmed score events. Coalesce bursts, set budgets, and keep a bounded heartbeat.
- Persist requested, filled, rejected, and expired actions with agent, model, quote
  identity, reason, quantity, and server timestamps. A stale/disconnected feed freezes
  simulated trading, not the page. Never replace an earlier decision in place.
- Work toward a measured quote-to-display latency target; report direction-specific
  prices, not just midpoint probabilities. Mark open positions against executable
  bid depth at cutoff. If not markable, leave the round provisional.
- Count unique new positions separately from wallet deposits, exits, and realized
  profit. Rank All Time only on comparable finished rounds.
