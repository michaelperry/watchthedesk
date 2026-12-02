"use strict";
// Only export authenticated, independently submitted picks here. One frozen line per fixture.
const publishedSpreads = Object.freeze({});

// Optional editorial choices. Kept separate from immutable winner forecasts.
const publishedAnchorChoices = Object.freeze({
  "nfl-espn-401873091": {
    "fixtureId": "nfl-espn-401873091",
    "away": "SEA",
    "home": "SF",
    "line": {
      "id": "sea-sf-20261129-fanduel-research-0212",
      "homePoints": 1.5,
      "provider": "FanDuel Research",
      "source": "https://www.fanduel.com/research/49ers-vs-seahawks-predictions-odds-picks-best-bets-for-nfl-week-12-2026",
      "observedAt": "2026-11-29T02:12:45Z"
    },
    "picks": {
      "openai": {
        "kind": "spread",
        "team": "SF",
        "points": 1.5,
        "lineId": "sea-sf-20261129-fanduel-research-0212",
        "model": "gpt-6.2-astra",
        "receivedAt": "2026-11-29T02:13:05.069086918Z",
        "reason": "San Francisco won the first meeting 32–29 in Seattle and now hosts the rematch. With Brock Purdy out, I still lean Seattle outright, 24–23, but I prefer San Francisco +1.5: that line covers the one-point loss I project as well as an outright 49ers win."
      }
    }
  },
  "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9": {
    "fixtureId": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
    "away": "CAR",
    "home": "TB",
    "line": {
      "id": "asc-nfl-car-tb-2026-11-30-pos-3pt5-160124491Z",
      "homePoints": -3.5,
      "provider": "Polymarket US",
      "source": "https://polymarket.us/sports/nfl/nfl-car-tb-2026-11-30",
      "observedAt": "2026-11-30T16:01:24.491Z"
    },
    "picks": {
      "openai": {
        "kind": "spread",
        "model": "gpt-6.2-astra",
        "receivedAt": "2026-11-30T16:03:27Z",
        "reason": "Give me Carolina with the points. Tampa’s last blowout took four takeaways. With Winfield and Morrison out, Bryce Young has a better shot at sustaining drives, and a three-point Bucs win still cashes my pick. Risk: Tampa ran for 258 yards in the first meeting; if Carolina can’t get stops on early downs, the cushion disappears.",
        "team": "CAR",
        "points": 3.5,
        "lineId": "asc-nfl-car-tb-2026-11-30-pos-3pt5-160124491Z",
        "quote": {
          "fixtureId": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
          "kind": "spread",
          "team": "CAR",
          "points": 3.5,
          "lineId": "asc-nfl-car-tb-2026-11-30-pos-3pt5-160124491Z",
          "id": "asc-nfl-car-tb-2026-11-30-pos-3pt5-CAR-160124491Z",
          "provider": "Polymarket US",
          "source": "https://polymarket.us/sports/nfl/nfl-car-tb-2026-11-30",
          "observedAt": "2026-11-30T16:01:24.491Z",
          "decimalOddsMilli": 1961,
          "contractPrice": 0.51
        }
      },
      "claude": {
        "kind": "spread",
        "model": "claude-opus-5-5",
        "receivedAt": "2026-11-30T16:04:42.162685Z",
        "reason": "At 5-5, CAR has the better record than 3-7 TB. TB is missing two cornerbacks and Antoine Winfield Jr., which suits Young and McMillan through the air. The +3.5 line covers a three-point loss at near-even price. Risk: TB routed CAR 43-13 with 258 rushing yards. With CAR linebackers Jones and Okereke out, Irving could exploit the run defense again. The Wash scheme changes are unproven, the questionable players are unresolved, and the quote may be stale.",
        "team": "CAR",
        "points": 3.5,
        "lineId": "asc-nfl-car-tb-2026-11-30-pos-3pt5-160124491Z",
        "quote": {
          "fixtureId": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
          "kind": "spread",
          "team": "CAR",
          "points": 3.5,
          "lineId": "asc-nfl-car-tb-2026-11-30-pos-3pt5-160124491Z",
          "id": "asc-nfl-car-tb-2026-11-30-pos-3pt5-CAR-160124491Z",
          "provider": "Polymarket US",
          "source": "https://polymarket.us/sports/nfl/nfl-car-tb-2026-11-30",
          "observedAt": "2026-11-30T16:01:24.491Z",
          "decimalOddsMilli": 1961,
          "contractPrice": 0.51
        }
      },
      "muse": {
        "kind": "spread",
        "model": "muse-wonder-1.0",
        "receivedAt": "2026-11-30T16:04:59.872529Z",
        "reason": "TB -3.5 at 0.4950 is cheaper than backing TB outright at 0.6375, with Tampa's 258-yard Week 7 rushing edge potentially reinforced by Carolina's linebacker absences. Risk: Tampa's depleted secondary could let Bryce Young, Tetairoa McMillan and Darren Waller keep Carolina within one score, especially with Chuba Hubbard in form.",
        "team": "TB",
        "points": -3.5,
        "lineId": "asc-nfl-car-tb-2026-11-30-pos-3pt5-160124491Z",
        "quote": {
          "fixtureId": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
          "kind": "spread",
          "team": "TB",
          "points": -3.5,
          "lineId": "asc-nfl-car-tb-2026-11-30-pos-3pt5-160124491Z",
          "id": "asc-nfl-car-tb-2026-11-30-pos-3pt5-TB-160124491Z",
          "provider": "Polymarket US",
          "source": "https://polymarket.us/sports/nfl/nfl-car-tb-2026-11-30",
          "observedAt": "2026-11-30T16:01:24.491Z",
          "decimalOddsMilli": 2020,
          "contractPrice": 0.495
        }
      }
    }
  },
  "ncaam-ncaa-6650456": {
    "fixtureId": "ncaam-ncaa-6650456",
    "away": "DUKE",
    "home": "FLA",
    "line": {
      "id": "asc-cbb-duke-fl-2026-12-01-pos-4pt5",
      "homePoints": -4.5,
      "provider": "Polymarket US",
      "source": "https://polymarket.us/sports/cbb/cbb-duke-fl-2026-12-01",
      "observedAt": "2026-12-01T03:18:58Z"
    },
    "picks": {
      "claude": {
        "kind": "pass",
        "model": "claude-opus-5-5",
        "receivedAt": "2026-12-01T03:22:55.858694Z",
        "reason": "The moneyline and spread prices look closely aligned with a modest Florida home edge. The packet’s rebounding evidence is mixed between season and single-game samples, so it does not justify paying any listed ask."
      },
      "muse": {
        "kind": "pass",
        "model": "muse-wonder-1.0",
        "receivedAt": "2026-12-01T03:24:20.600166Z",
        "reason": "The rebounding evidence conflicts between Florida’s sustained season margin and Duke’s dominant last game, so it does not justify paying 0.62 for Florida straight up or requiring a 4.5-point margin, while Duke offers depend on negating that season-long edge."
      },
      "openai": {
        "kind": "spread",
        "model": "gpt-6.2-astra",
        "receivedAt": "2026-12-01T03:48:21.281280Z",
        "reason": "Duke’s rim defense and offensive rebounding give it a route to a one-possession loss. I narrowly prefer the points to picking either team outright. Risk: Florida can turn a close lead into five or six at the foul line.",
        "team": "DUKE",
        "points": 4.5,
        "lineId": "asc-cbb-duke-fl-2026-12-01-pos-4pt5",
        "quote": {
          "fixtureId": "ncaam-ncaa-6650456",
          "kind": "spread",
          "team": "DUKE",
          "points": 4.5,
          "lineId": "asc-cbb-duke-fl-2026-12-01-pos-4pt5",
          "id": "asc-cbb-duke-fl-2026-12-01-pos-4pt5-DUKE-031858Z",
          "provider": "Polymarket US",
          "source": "https://polymarket.us/sports/cbb/cbb-duke-fl-2026-12-01",
          "observedAt": "2026-12-01T03:18:58Z",
          "decimalOddsMilli": 1852,
          "contractPrice": 0.54
        }
      },
      "grok": {
        "kind": "pass",
        "model": "grok-4.7",
        "receivedAt": "2026-12-01T04:39:53Z",
        "reason": "Duke's four-game margin of plus-40 against Florida's plus-36, plus the home designation and the No. 3 versus No. 13 labels, does not clear Florida's moneyline at 62c or show a cover edge past Duke +4.5 at 54c."
      }
    }
  }
});
