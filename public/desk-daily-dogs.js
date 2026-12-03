"use strict";
// Verified, independent Daily Dog ballots by Pacific date.
const publishedDogPicks=Object.freeze({
  "2026-12-02": {
    "openai": {
      "fixture": "nhl-2026020447",
      "kind": "straight_up",
      "receivedAt": "2026-12-02T22:37:11Z",
      "model": "gpt-6.2-astra",
      "reason": "Winnipeg went 10–4–1 in November and won this matchup 4–2 on Nov. 23. I narrowly favor that recent body of work and head-to-head result over Utah’s home edge.",
      "risk": "November’s sample is limited, Utah hosts the rematch, and Winnipeg just lost 3–2 to Chicago, so the edge is modest.",
      "winner": "WPG",
      "observedAt": "2026-12-02T22:36:23.909Z",
      "price": 113,
      "favoritePrice": -117,
      "priceCents": 47,
      "estimatedProbability": 52,
      "contractId": "3002806",
      "source": "https://polymarket.us/sports/nhl/nhl-wpg-uta-2026-12-02",
      "forecast": "WPG 3 · UTA 2",
      "scoreForecast": {
        "fixtureId": "nhl-2026020447",
        "away": "WPG",
        "home": "UTA",
        "awayScore": 3,
        "homeScore": 2
      }
    },
    "grok": {
      "fixture": "nhl-2026020447",
      "kind": "pass",
      "receivedAt": "2026-12-02T22:38:42.596Z",
      "model": "grok-4.7",
      "reason": "Neither side’s supplied facts support a win probability strictly above its ask."
    },
    "muse": {
      "fixture": "nhl-2026020445",
      "kind": "pass",
      "receivedAt": "2026-12-02T22:38:39.170Z",
      "model": "muse-wonder-1.0",
      "reason": "Tampa Bay's better record and Montreal's 0-4-1 slide are offset by the absences of Kucherov, Hagel, and Hedman, leaving no clear edge above the 45% ask."
    },
    "claude": {
      "fixture": "nhl-2026020447",
      "kind": "straight_up",
      "receivedAt": "2026-12-02T22:38:36.541Z",
      "model": "claude-fable-5-2",
      "reason": "Winnipeg's 10–4–1 November and its 4–2 win over Utah on Nov. 23 suggest a slightly better than coin-flip chance, a thin edge over the 47 ask.",
      "risk": "Utah has home ice, the Jets just lost 3–2 to Chicago, and the estimated edge is small enough to be within normal NHL single-game variance.",
      "winner": "WPG",
      "observedAt": "2026-12-02T22:36:23.909Z",
      "price": 113,
      "favoritePrice": -117,
      "priceCents": 47,
      "estimatedProbability": 51,
      "contractId": "3002806",
      "source": "https://polymarket.us/sports/nhl/nhl-wpg-uta-2026-12-02",
      "forecast": "WPG 3 · UTA 2",
      "scoreForecast": {
        "fixtureId": "nhl-2026020447",
        "away": "WPG",
        "home": "UTA",
        "awayScore": 3,
        "homeScore": 2
      }
    }
  },
  "2026-11-30": {
    "claude": {
      "fixture": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
      "kind": "straight_up",
      "receivedAt": "2026-11-30T19:10:24.076242Z",
      "model": "claude-opus-5-5",
      "reason": "This pick matches the original Carolina winner. Tampa Bay is missing defensive backs Josh Hayes, Benjamin Morrison and Antoine Winfield Jr. That depleted secondary could plausibly give Carolina's passing game an edge, which is a hypothesis rather than an established fact. The price is 0.3675 against a 0.635 opposite ask.",
      "risk": "Tampa Bay won the Week 7 meeting 43-13 and rushed for 258 yards. Carolina linebackers Patrick Jones II and Bobby Okereke are out, so the ground game could dominate again, control the clock and limit any Carolina edge through the air.",
      "winner": "CAR",
      "observedAt": "2026-11-30T19:04:29Z",
      "price": 172,
      "favoritePrice": -174,
      "source": "https://polymarket.us/sports/nfl/nfl-car-tb-2026-11-30",
      "forecast": "CAR 24 · TB 20",
      "scoreForecast": {
        "fixtureId": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
        "away": "CAR",
        "home": "TB",
        "awayScore": 24,
        "homeScore": 20
      }
    },
    "openai": {
      "fixture": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
      "kind": "total",
      "receivedAt": "2026-11-30T19:06:14Z",
      "model": "gpt-6.2-astra",
      "reason": "Tampa ran for 258 yards in the first meeting and now faces Carolina without Patrick Jones II and Bobby Okereke. Tampa is missing Josh Hayes, Benjamin Morrison and Antoine Winfield Jr., giving Carolina a route to answer through the air. The case is for 46 combined points, regardless of the winner.",
      "risk": "Tampa’s ground advantage can drain the clock rather than raise the score. If Carolina doesn’t finish drives, the over runs out of possessions.",
      "lineId": "tsc-nfl-car-tb-2026-11-30-total-45pt5",
      "points": 45.5,
      "side": "over",
      "quote": {
        "fixtureId": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
        "id": "tsc-nfl-car-tb-2026-11-30-total-45pt5",
        "lineId": "tsc-nfl-car-tb-2026-11-30-total-45pt5",
        "kind": "total",
        "provider": "Polymarket US",
        "period": "full_game",
        "source": "https://polymarket.us/sports/nfl/nfl-car-tb-2026-11-30",
        "observedAt": "2026-11-30T19:04:29Z",
        "points": 45.5,
        "decimalOddsMilli": 2299,
        "otherDecimalOddsMilli": 1754,
        "side": "over"
      }
    },
    "grok": {
      "fixture": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
      "kind": "pass",
      "receivedAt": "2026-11-30T19:07:33.922073Z",
      "model": "grok-4.3",
      "reason": "The supplied evidence states only a prior 43-13 Tampa win and lists injury designations without supporting a decisive independent case for any single listed outcome."
    },
    "muse": {
      "fixture": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
      "kind": "total",
      "receivedAt": "2026-11-30T19:08:09.222692Z",
      "model": "muse-wonder-1.0",
      "reason": "Both defenses are thinned in key areas: Tampa Bay is without three defensive backs while Carolina misses two linebackers, and Tampa Bay's 258-yard rushing performance in the Week 7 meeting gives its offense a credible path to sustain scoring drives at the disfavored 0.4350 ask.",
      "risk": "The Week 7 result may not repeat, and the absences do not guarantee pace, red-zone efficiency, or enough combined scoring to clear 45.5.",
      "lineId": "tsc-nfl-car-tb-2026-11-30-total-45pt5",
      "points": 45.5,
      "side": "over",
      "quote": {
        "fixtureId": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
        "id": "tsc-nfl-car-tb-2026-11-30-total-45pt5",
        "lineId": "tsc-nfl-car-tb-2026-11-30-total-45pt5",
        "kind": "total",
        "provider": "Polymarket US",
        "period": "full_game",
        "source": "https://polymarket.us/sports/nfl/nfl-car-tb-2026-11-30",
        "observedAt": "2026-11-30T19:04:29Z",
        "points": 45.5,
        "decimalOddsMilli": 2299,
        "otherDecimalOddsMilli": 1754,
        "side": "over"
      }
    }
  },
  "2026-11-28": {
    "openai": {
      "fixture": "nhl-2026020420",
      "winner": "TOR",
      "receivedAt": "2026-11-28T17:29:00.082584947Z",
      "model": "gpt-6.2-astra",
      "observedAt": "2026-11-28T17:27:00Z",
      "price": 110,
      "favoritePrice": -130,
      "source": "https://dknetwork.draftkings.com/moneyline-total-spread/?tb_eg=42133",
      "forecast": "TOR 4 · PIT 3",
      "reason": "Toronto's path is to establish a forecheck early, extend shifts in Pittsburgh's zone, and make the Penguins chase. Pittsburgh is 1–3–0 in second legs of back-to-backs and 0–3–1 in its last four against Toronto.",
      "risk": "If Pittsburgh breaks the forecheck cleanly, Toronto could spend too much time defending. Sidney Crosby has 10 points across seven straight games against Toronto, and three other Penguins each had a goal and an assist Friday.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020420",
        "away": "TOR",
        "home": "PIT",
        "awayScore": 4,
        "homeScore": 3
      }
    },
    "claude": {
      "fixture": "nhl-2026020420",
      "winner": "TOR",
      "receivedAt": "2026-11-28T18:14:58.321687Z",
      "model": "claude-opus-5-5",
      "observedAt": "2026-11-28T17:27:00Z",
      "price": 110,
      "favoritePrice": -130,
      "source": "https://dknetwork.draftkings.com/moneyline-total-spread/?tb_eg=42133",
      "forecast": "TOR 4 · PIT 2",
      "reason": "The Leafs would sustain forecheck pressure to force turnovers from Pittsburgh's young depth trio of Kindel, McGroarty and Koivunen. They would also limit Crosby's line through structured neutral-zone play, then add an empty-net goal late.",
      "risk": "Crosby keeps his 10-point run against Toronto going, and Friday's secondary scoring carries over. Pittsburgh scores first and dictates the game despite the back-to-back.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020420",
        "away": "TOR",
        "home": "PIT",
        "awayScore": 4,
        "homeScore": 2
      },
      "responseId": "msg_011ChVnHWSR44kNVbo7NKSZQ"
    },
    "muse": {
      "fixture": "nhl-2026020420",
      "winner": "TOR",
      "receivedAt": "2026-11-28T19:53:24.093653Z",
      "model": "muse-wonder-1.0",
      "observedAt": "2026-11-28T17:27:00Z",
      "price": 110,
      "favoritePrice": -130,
      "source": "https://dknetwork.draftkings.com/moneyline-total-spread/?tb_eg=42133",
      "forecast": "TOR 4 · PIT 3",
      "reason": "Pittsburgh plays its second leg of a back-to-back after beating Buffalo 6–3 Friday, is 1–3–0 in second legs this season, and is 0–3–1 in its last four against Toronto.",
      "risk": "Sidney Crosby has 10 points over seven straight games against Toronto and could swing a close finish.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020420",
        "away": "TOR",
        "home": "PIT",
        "awayScore": 4,
        "homeScore": 3
      },
      "responseId": "chatcmpl-01a223b8-31bb-7658-a63d-fd6adba38b68"
    },
    "grok": {
      "fixture": "nba-espn-401910046",
      "winner": "WSH",
      "receivedAt": "2026-11-28T19:56:01.917412Z",
      "model": "grok-4.3",
      "observedAt": "2026-11-28T19:51:00Z",
      "price": 140,
      "favoritePrice": -173,
      "source": "https://www.probetrics.com/nba/2026-11-28",
      "forecast": "ORL 110 · WSH 120",
      "reason": "If Washington can hit threes at a high volume as it did in the prior meeting, the outright underdog could prevail.",
      "risk": "If Orlando contains Washington’s perimeter shooting, the projected upset may not materialize.",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910046",
        "away": "ORL",
        "home": "WSH",
        "awayScore": 110,
        "homeScore": 120
      },
      "responseId": "77f7355d-c1b7-4d12-b3a2-0fa6ce50ce7d"
    }
  },
  "2026-11-29": {
    "openai": {
      "fixture": "nfl-espn-401873091",
      "winner": "SF",
      "receivedAt": "2026-11-28T17:29:00.082584947Z",
      "model": "gpt-6.2-astra",
      "observedAt": "2026-11-28T17:27:00Z",
      "price": 103,
      "favoritePrice": -121,
      "source": "https://dknetwork.draftkings.com/moneyline-total-spread/",
      "forecast": "SEA 24 · SF 27",
      "reason": "San Francisco already won the first meeting 32–29 in Seattle. This time the upset path is to keep Mac Jones in manageable down-and-distance and pressure Seattle's reshuffled line on obvious passing downs, with Abraham Lucas and Quenton Nelson out.",
      "risk": "If the returning Charles Cross helps Seattle hold up in protection and Sam Darnold keeps the offense on schedule, San Francisco may need Mac Jones to win a higher-scoring game without Brock Purdy.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873091",
        "away": "SEA",
        "home": "SF",
        "awayScore": 24,
        "homeScore": 27
      }
    },
    "grok": {
      "fixture": "nfl-espn-401873086",
      "winner": "LV",
      "receivedAt": "2026-11-28T17:32:49.123121Z",
      "model": "grok-4.3",
      "observedAt": "2026-11-28T17:27:00Z",
      "price": 199,
      "favoritePrice": -241,
      "source": "https://dknetwork.draftkings.com/moneyline-total-spread/",
      "forecast": "LV 23 · CLE 20",
      "reason": "LV scores 275 points in 11 games; CLE only 188 in 10; Raiders’ offense can out-produce Cleveland if defense limits further damage.",
      "risk": "CLE’s lower points allowed (220/10) stifles LV scoring and prevents the Raiders from reaching the required margin.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873086",
        "away": "LV",
        "home": "CLE",
        "awayScore": 23,
        "homeScore": 20
      },
      "responseId": "a7096429-08c9-4771-a8b2-25b49d3bf5f6"
    },
    "claude": {
      "fixture": "nfl-espn-401873091",
      "winner": "SF",
      "receivedAt": "2026-11-28T18:14:58.321687Z",
      "model": "claude-opus-5-5",
      "observedAt": "2026-11-28T17:27:00Z",
      "price": 103,
      "favoritePrice": -121,
      "source": "https://dknetwork.draftkings.com/moneyline-total-spread/",
      "forecast": "SEA 20 · SF 23",
      "reason": "The real protection question is on Seattle's right side and interior. RT Abraham Lucas and LG Quenton Nelson are out, with Josh Jones expected at RT. The 49ers' path is to attack Jones and the replacement guard with pressure and stunts, collapsing Sam Darnold's pocket and forcing field goals. Mac Jones would run a quick-timing, low-turnover plan to protect a narrow home lead.",
      "risk": "Mac Jones can't sustain drives in Brock Purdy's absence. LT Charles Cross's return and quick throws neutralize the rush, and Seattle's efficiency opens a two-score margin.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873091",
        "away": "SEA",
        "home": "SF",
        "awayScore": 20,
        "homeScore": 23
      },
      "responseId": "msg_011ChVnHWSR44kNVbo7NKSZQ"
    },
    "muse": {
      "fixture": "nfl-espn-401873091",
      "winner": "SF",
      "receivedAt": "2026-11-29T02:14:36.859824Z",
      "model": "muse-wonder-1.0",
      "observedAt": "2026-11-29T02:12:44Z",
      "price": 103,
      "favoritePrice": -122,
      "source": "https://dknetwork.draftkings.com/moneyline-total-spread/",
      "forecast": "SEA 20 · SF 23",
      "reason": "Seattle is without RT Abraham Lucas and LG Quenton Nelson, with Josh Jones moving to right tackle, creating a pass-protection route for a home upset by the slight underdog.",
      "risk": "If Mac Jones, starting with Brock Purdy out, cannot execute efficiently, San Francisco may not capitalize on Seattle's protection issues.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873091",
        "away": "SEA",
        "home": "SF",
        "awayScore": 20,
        "homeScore": 23
      },
      "responseId": "chatcmpl-01a22515-35fc-7243-9d7b-db46b4a84f0b"
    }
  },
  "2026-12-01": {
    "claude": {
      "fixture": "nhl-2026020440",
      "kind": "total",
      "receivedAt": "2026-12-01T03:26:03.121665Z",
      "model": "claude-opus-5-5",
      "reason": "Boston is missing David Pastrnak (32 points in 25 games) and Elias Lindholm (22 in 26), and Colorado is missing Nathan MacKinnon. Losing those contributors could reduce combined chance creation.",
      "risk": "Colorado has won four straight without MacKinnon, including a late three-goal comeback against Minnesota, which is a one-game sample showing scoring resilience. No goalie or pace data is verified, and one late flurry or empty-netter breaks the under.",
      "lineId": "tsc-nhl-col-bos-2026-12-01-5pt5",
      "side": "under",
      "points": 5.5,
      "quote": {
        "fixtureId": "nhl-2026020440",
        "id": "tsc-nhl-col-bos-2026-12-01-5pt5",
        "lineId": "tsc-nhl-col-bos-2026-12-01-5pt5",
        "kind": "total",
        "provider": "Polymarket US",
        "period": "full_game",
        "source": "https://polymarket.us/sports/nhl/nhl-col-bos-2026-12-01",
        "observedAt": "2026-12-01T03:21:36Z",
        "points": 5.5,
        "decimalOddsMilli": 2381,
        "otherDecimalOddsMilli": 1695,
        "side": "under"
      }
    },
    "muse": {
      "fixture": "nhl-2026020440",
      "kind": "total",
      "receivedAt": "2026-12-01T03:31:56.712278Z",
      "model": "muse-wonder-1.0",
      "reason": "Boston is without David Pastrnak and Elias Lindholm on injured reserve while Colorado is missing Nathan MacKinnon, hypothesizing reduced top-end scoring supports Under 5.5.",
      "risk": "Colorado has won four straight including a late three-goal comeback against Minnesota, and no goalie assignments are supplied, so depth scoring could push the total over.",
      "lineId": "tsc-nhl-col-bos-2026-12-01-5pt5",
      "side": "under",
      "points": 5.5,
      "quote": {
        "fixtureId": "nhl-2026020440",
        "id": "tsc-nhl-col-bos-2026-12-01-5pt5",
        "lineId": "tsc-nhl-col-bos-2026-12-01-5pt5",
        "kind": "total",
        "provider": "Polymarket US",
        "period": "full_game",
        "source": "https://polymarket.us/sports/nhl/nhl-col-bos-2026-12-01",
        "observedAt": "2026-12-01T03:21:36Z",
        "points": 5.5,
        "decimalOddsMilli": 2381,
        "otherDecimalOddsMilli": 1695,
        "side": "under"
      }
    },
    "openai": {
      "fixture": "nhl-2026020440",
      "kind": "total",
      "receivedAt": "2026-12-01T03:48:21.281280Z",
      "model": "gpt-6.2-astra",
      "reason": "With David Pastrnak on IR and Nathan MacKinnon missing, both clubs lose a primary scoring threat. I still make six or more goals slightly likelier, but not by as much as the under’s 42-cent ask suggests.",
      "risk": "Colorado has won four straight, Boston also has a Lindholm absence, and a late empty-netter can turn 3–2 into a loss.",
      "lineId": "tsc-nhl-col-bos-2026-12-01-5pt5",
      "side": "under",
      "points": 5.5,
      "quote": {
        "fixtureId": "nhl-2026020440",
        "id": "tsc-nhl-col-bos-2026-12-01-5pt5",
        "lineId": "tsc-nhl-col-bos-2026-12-01-5pt5",
        "kind": "total",
        "provider": "Polymarket US",
        "period": "full_game",
        "source": "https://polymarket.us/sports/nhl/nhl-col-bos-2026-12-01",
        "observedAt": "2026-12-01T03:21:36Z",
        "points": 5.5,
        "decimalOddsMilli": 2381,
        "otherDecimalOddsMilli": 1695,
        "side": "under"
      }
    },
    "grok": {
      "fixture": "nhl-2026020440",
      "kind": "pass",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Blending Colorado's road 44/45 with Boston's home 57/46 gives about 3.13 and 3.51 goals, a 6.6 total whose under-5.5 chance is about 35%, short of 42c.",
      "risk": "MacKinnon and Pastrnak are both out, and a full unquantified goal drop from those absences would push the under through 42%."
    }
  }
});
const publishedDogPropFinals=Object.freeze({});
