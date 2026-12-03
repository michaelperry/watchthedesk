/* Fictional quotes and positions for UI tests only. Never served by the site. */
(() => {
  const counts = [["dot",3],["grok",3],["muse",2],["claude",2],["neon",3]];
  const start = "2026-12-03T02:00:00Z";
  const quoted = "2026-12-02T23:12:00Z";
  const filed = "2026-12-02T23:34:00Z";
  const quotes = [], cards = [];
  for (const [player, count] of counts) {
    const plays = [];
    for (let i = 0; i < count; i++) {
      const id = "mock-" + player + "-" + i;
      quotes.push({id, gameId:id, event:"Example City at Test Town "+(i+1),
        label:"Example City", side:"away", kind:"moneyline", line:0,
        startsAt:start, quotedAt:quoted, decimalOddsMicros:2000000, priceCents:50,
        source:"https://example.test/fixture-simulator-quotes"});
      plays.push({quoteId:id, stakeCents:1200, reason:"Fictional test decision."});
    }
    cards.push({player, filedAt:filed, plays});
  }
  window.deskGameRoomEditions = Object.freeze({"2026-12-02": {quotes, cards}});
})();
