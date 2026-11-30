"use strict";
// Verified pregame receipts only. Daily Dog is a separate outright ballot.
const nov25GamesPicks = Object.freeze({
  "nfl-2026-12-gb-lar": {
    "openai": {
      "scoreForecast": {
        "fixtureId": "nfl-2026-12-gb-lar",
        "away": "GB",
        "home": "LAR",
        "awayScore": 23,
        "homeScore": 20,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      },
      "winner": "GB",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 52,
      "reason": "Both clubs are 6–4; Green Bay is 3–2 on the road, and Los Angeles has two starting linemen out. That's a narrow pressure-based edge, not a claim that Micah Parsons will play.",
      "receiptFixture": "401873079",
      "source": "manual"
    },
    "grok": {
      "winner": "GB",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 55,
      "reason": "Rams are missing OL Avila and Shelton while allowing three TDs in last five games versus GB's 43 long completions.",
      "receiptFixture": "401873079",
      "model": "grok-4.20-0309-non-reasoning",
      "counterpoint": "Parsons is only questionable with no established availability, and the published FanDuel snapshot favors the Rams, who are 2–3 at home.",
      "evidenceReviewedAt": "2026-11-25T04:27:42.346413Z"
    },
    "muse": {
      "scoreForecast": {
        "fixtureId": "nfl-2026-12-gb-lar",
        "away": "GB",
        "home": "LAR",
        "awayScore": 23,
        "homeScore": 27,
        "receivedAt": "2026-11-25T04:38:20.931116Z"
      },
      "winner": "LAR",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 60,
      "reason": "Home field with equal 6-4 records",
      "receiptFixture": "401873079",
      "model": "muse-spark-1.3"
    },
    "claude": {
      "winner": "LAR",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "Rams favored at -142; Stafford has no designation, though Nacua is out and OL is depleted.",
      "receiptFixture": "401873079",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "nfl-2026-12-gb-lar",
        "away": "GB",
        "home": "LAR",
        "awayScore": 20,
        "homeScore": 24,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    }
  },
  "0022600055": {
    "openai": {
      "winner": "PHI",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 63,
      "reason": "Philadelphia is 14–4 with a 7–3 home record; Miami is 4–3 on the road, so the Sixers get a solid but not overwhelming edge.",
      "receiptFixture": "401909317",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "0022600055",
        "away": "MIA",
        "home": "PHI",
        "awayScore": 111,
        "homeScore": 119,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "muse": {
      "winner": "PHI",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 75,
      "reason": "14-4 overall record versus 10-6 record",
      "receiptFixture": "401909317",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "0022600055",
        "away": "MIA",
        "home": "PHI",
        "awayScore": 108,
        "homeScore": 115,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "PHI",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "PHI 14-4 overall and 7-3 at home versus MIA 4-3 on the road.",
      "receiptFixture": "401909317",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "0022600055",
        "away": "MIA",
        "home": "PHI",
        "awayScore": 108,
        "homeScore": 115,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    },
    "grok": {
      "winner": "PHI",
      "receivedAt": "2026-11-25T06:37:16.760356Z",
      "reason": "PHI overall 14-4 tops MIA overall 10-6, and PHI home 7-3 is better than MIA road 4-3.",
      "receiptFixture": "401909317",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "0022600055",
        "away": "MIA",
        "home": "PHI",
        "awayScore": 109,
        "homeScore": 118,
        "receivedAt": "2026-11-25T06:37:16.760356Z"
      }
    }
  },
  "0022600056": {
    "openai": {
      "winner": "CHA",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 53,
      "reason": "Charlotte's 3–5 home split narrowly beats Chicago's 3–6 road split; neither overall record supports much conviction.",
      "receiptFixture": "401909318",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "0022600056",
        "away": "CHI",
        "home": "CHA",
        "awayScore": 111,
        "homeScore": 113,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "muse": {
      "winner": "CHI",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 55,
      "reason": "5-12 overall record versus 4-12 record",
      "receiptFixture": "401909318",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "0022600056",
        "away": "CHI",
        "home": "CHA",
        "awayScore": 112,
        "homeScore": 105,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "CHA",
      "receivedAt": "2026-11-25T06:36:07.352883Z",
      "reason": "CHI's overall record (5-12, .294) narrowly exceeds CHA's (4-12, .250), but CHI's road mark (3-6, .333) trails CHA's home mark (3-5, .375); the near-even overall gap plus home court tilts a slight edge to CHA.",
      "receiptFixture": "401909318",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "0022600056",
        "away": "CHI",
        "home": "CHA",
        "awayScore": 112,
        "homeScore": 115,
        "receivedAt": "2026-11-25T06:36:07.352883Z"
      }
    },
    "grok": {
      "winner": "CHI",
      "receivedAt": "2026-11-25T06:37:16.760356Z",
      "reason": "CHI overall 5-12 edges CHA overall 4-12, with CHI road 3-6 comparable to CHA home 3-5.",
      "receiptFixture": "401909318",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "0022600056",
        "away": "CHI",
        "home": "CHA",
        "awayScore": 112,
        "homeScore": 108,
        "receivedAt": "2026-11-25T06:37:16.760356Z"
      }
    }
  },
  "0022600057": {
    "openai": {
      "winner": "NYK",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 61,
      "reason": "New York is 6–3 at home and Cleveland is 2–6 away; the paired market also favors New York.",
      "receiptFixture": "401909319",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "0022600057",
        "away": "CLE",
        "home": "NYK",
        "awayScore": 111,
        "homeScore": 116,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "NYK",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 65,
      "reason": "NY 11-6 with home edge vs CLE's weak 2-6 road mark.",
      "receiptFixture": "401909319",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "0022600057",
        "away": "CLE",
        "home": "NYK",
        "awayScore": 118,
        "homeScore": 124,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "NYK",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 65,
      "reason": "11-6 at home versus 9-9 record",
      "receiptFixture": "401909319",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "0022600057",
        "away": "CLE",
        "home": "NYK",
        "awayScore": 105,
        "homeScore": 112,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "NYK",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "NY favored at -158 and 6-3 at home; CLE only 2-6 on the road.",
      "receiptFixture": "401909319",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "0022600057",
        "away": "CLE",
        "home": "NYK",
        "awayScore": 106,
        "homeScore": 114,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    }
  },
  "0022600058": {
    "openai": {
      "winner": "OKC",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 54,
      "reason": "Oklahoma City is 6–1 at home and is a slight market favorite, but Minnesota is 13–5 overall and 4–2 away.",
      "receiptFixture": "401909320",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "0022600058",
        "away": "MIN",
        "home": "OKC",
        "awayScore": 113,
        "homeScore": 116,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "muse": {
      "winner": "MIN",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 65,
      "reason": "13-5 overall record versus 10-8 record",
      "receiptFixture": "401909320",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "0022600058",
        "away": "MIN",
        "home": "OKC",
        "awayScore": 118,
        "homeScore": 114,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "MIN",
      "receivedAt": "2026-11-25T04:24:52.675524Z",
      "confidence": 61,
      "reason": "Timberwolves dog with paired price; superior 13-5 record versus Thunder.",
      "receiptFixture": "401909320",
      "model": "claude-haiku-4-5-20251001",
      "scoreForecast": {
        "fixtureId": "0022600058",
        "away": "MIN",
        "home": "OKC",
        "awayScore": 116,
        "homeScore": 110,
        "receivedAt": "2026-11-25T06:20:48.034795Z"
      }
    },
    "grok": {
      "winner": "OKC",
      "receivedAt": "2026-11-25T06:37:16.760356Z",
      "reason": "OKC home 6-1 and -130 ML outweigh MIN overall 13-5 despite MIN road 4-2.",
      "receiptFixture": "401909320",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "0022600058",
        "away": "MIN",
        "home": "OKC",
        "awayScore": 110,
        "homeScore": 116,
        "receivedAt": "2026-11-25T06:37:16.760356Z"
      }
    }
  },
  "0022600059": {
    "openai": {
      "winner": "MEM",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 71,
      "reason": "The Clippers are 0–8 on the road and Memphis is 13–5 overall, though Memphis is only 4–4 at home.",
      "receiptFixture": "401909321",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "0022600059",
        "away": "LAC",
        "home": "MEM",
        "awayScore": 106,
        "homeScore": 120,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "muse": {
      "winner": "MEM",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 80,
      "reason": "13-5 at home versus 4-12 record",
      "receiptFixture": "401909321",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "0022600059",
        "away": "LAC",
        "home": "MEM",
        "awayScore": 100,
        "homeScore": 118,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "MEM",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "LAC winless on the road at 0-8; MEM 13-5 overall.",
      "receiptFixture": "401909321",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "0022600059",
        "away": "LAC",
        "home": "MEM",
        "awayScore": 104,
        "homeScore": 116,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    },
    "grok": {
      "winner": "MEM",
      "receivedAt": "2026-11-25T06:37:16.760356Z",
      "reason": "MEM overall 13-5 dominates LAC overall 4-12, and LAC road 0-8 is winless.",
      "receiptFixture": "401909321",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "0022600059",
        "away": "LAC",
        "home": "MEM",
        "awayScore": 104,
        "homeScore": 121,
        "receivedAt": "2026-11-25T06:37:16.760356Z"
      }
    }
  },
  "0022600060": {
    "openai": {
      "winner": "BKN",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 52,
      "reason": "Brooklyn's 2–7 road record edges Milwaukee's 1–8 home record in a game between two teams with five combined wins.",
      "receiptFixture": "401909322",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "0022600060",
        "away": "BKN",
        "home": "MIL",
        "awayScore": 109,
        "homeScore": 107,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "muse": {
      "winner": "BKN",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 55,
      "reason": "3-13 overall record versus 2-16 record",
      "receiptFixture": "401909322",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "0022600060",
        "away": "BKN",
        "home": "MIL",
        "awayScore": 115,
        "homeScore": 108,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "BKN",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "MIL 1-8 at home and 2-16 overall; BKN 2-7 on the road, slightly better.",
      "receiptFixture": "401909322",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "0022600060",
        "away": "BKN",
        "home": "MIL",
        "awayScore": 110,
        "homeScore": 106,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    },
    "grok": {
      "winner": "BKN",
      "receivedAt": "2026-11-25T06:37:16.760356Z",
      "reason": "BKN overall 3-13 and road 2-7 beat MIL overall 2-16 and home 1-8.",
      "receiptFixture": "401909322",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "0022600060",
        "away": "BKN",
        "home": "MIL",
        "awayScore": 114,
        "homeScore": 108,
        "receivedAt": "2026-11-25T06:37:16.760356Z"
      }
    }
  },
  "0022600061": {
    "openai": {
      "winner": "HOU",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 75,
      "reason": "Houston is 8–1 at home and a strong favorite in the supplied pair; Phoenix's 4–3 road split keeps it from being a certainty.",
      "receiptFixture": "401909323",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "0022600061",
        "away": "PHX",
        "home": "HOU",
        "awayScore": 109,
        "homeScore": 123,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "HOU",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 78,
      "reason": "HOU 13-5 with 8-1 home vs PHX +300 dog.",
      "receiptFixture": "401909323",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "0022600061",
        "away": "PHX",
        "home": "HOU",
        "awayScore": 109,
        "homeScore": 118,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "HOU",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 80,
      "reason": "13-5 at home versus 9-7 record",
      "receiptFixture": "401909323",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "0022600061",
        "away": "PHX",
        "home": "HOU",
        "awayScore": 104,
        "homeScore": 118,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "HOU",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "HOU 8-1 at home and favored at -375 over PHX.",
      "receiptFixture": "401909323",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "0022600061",
        "away": "PHX",
        "home": "HOU",
        "awayScore": 105,
        "homeScore": 117,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    }
  },
  "0022600062": {
    "openai": {
      "winner": "GSW",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 74,
      "reason": "Golden State is 7–1 at home against a 2–15 Sacramento team that is 1–5 away.",
      "receiptFixture": "401909324",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "0022600062",
        "away": "SAC",
        "home": "GSW",
        "awayScore": 107,
        "homeScore": 121,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "GSW",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 70,
      "reason": "GS 9-8 with 7-1 home vs SAC's dismal 2-15 and 1-5 road.",
      "receiptFixture": "401909324",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "0022600062",
        "away": "SAC",
        "home": "GSW",
        "awayScore": 102,
        "homeScore": 119,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "GSW",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 75,
      "reason": "9-8 at home versus 2-15 record",
      "receiptFixture": "401909324",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "0022600062",
        "away": "SAC",
        "home": "GSW",
        "awayScore": 102,
        "homeScore": 115,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "GSW",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "GS 7-1 at home; SAC 2-15 overall and 1-5 on the road.",
      "receiptFixture": "401909324",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "0022600062",
        "away": "SAC",
        "home": "GSW",
        "awayScore": 104,
        "homeScore": 119,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    }
  },
  "0022600063": {
    "openai": {
      "winner": "SAS",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 64,
      "reason": "San Antonio is 15–3 and unbeaten in eight road games; Portland's 11–6 overall mark keeps the confidence below the strongest calls.",
      "receiptFixture": "401909325",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "0022600063",
        "away": "SAS",
        "home": "POR",
        "awayScore": 121,
        "homeScore": 114,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "SAS",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 62,
      "reason": "SA 15-3 with 8-0 road vs POR's 3-2 home.",
      "receiptFixture": "401909325",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "0022600063",
        "away": "SAS",
        "home": "POR",
        "awayScore": 121,
        "homeScore": 114,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "SAS",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 70,
      "reason": "15-3 overall record versus 11-6 record",
      "receiptFixture": "401909325",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "0022600063",
        "away": "SAS",
        "home": "POR",
        "awayScore": 122,
        "homeScore": 114,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "SAS",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "SA 15-3 overall and unbeaten 8-0 on the road; POR 3-2 at home.",
      "receiptFixture": "401909325",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "0022600063",
        "away": "SAS",
        "home": "POR",
        "awayScore": 118,
        "homeScore": 110,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    }
  },
  "nhl-25-wpg-bos": {
    "openai": {
      "winner": "BOS",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 58,
      "reason": "Boston is 9–4 at home and Winnipeg is 5–4–2 on the road; the paired price points the same way.",
      "receiptFixture": "401892781",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "nhl-25-wpg-bos",
        "away": "WPG",
        "home": "BOS",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "BOS",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 68,
      "reason": "BOS 15-7-1, strong home (9-4-0) vs WPG +132 dog.",
      "receiptFixture": "401892781",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "nhl-25-wpg-bos",
        "away": "WPG",
        "home": "BOS",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "BOS",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 65,
      "reason": "15-7-1 at home versus 12-9-4",
      "receiptFixture": "401892781",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "nhl-25-wpg-bos",
        "away": "WPG",
        "home": "BOS",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "BOS",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "BOS 9-4-0 at home and favored at -160 over WPG.",
      "receiptFixture": "401892781",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "nhl-25-wpg-bos",
        "away": "WPG",
        "home": "BOS",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    }
  },
  "sabres-25-nyr-buf": {
    "openai": {
      "winner": "NYR",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 54,
      "reason": "The Rangers have 13 wins to Buffalo's 10 in one fewer game, and Buffalo has won just four of ten home games.",
      "receiptFixture": "401892782",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "sabres-25-nyr-buf",
        "away": "NYR",
        "home": "BUF",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "muse": {
      "winner": "NYR",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 60,
      "reason": "13-9-1 overall record versus 10-10-4",
      "receiptFixture": "401892782",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "sabres-25-nyr-buf",
        "away": "NYR",
        "home": "BUF",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "NYR",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "BUF only 4-6-0 at home; NYR has the better overall record at 13-9-1.",
      "receiptFixture": "401892782",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "sabres-25-nyr-buf",
        "away": "NYR",
        "home": "BUF",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    },
    "grok": {
      "winner": "NYR",
      "receivedAt": "2026-11-25T06:37:16.760356Z",
      "reason": "NYR overall 13-9-1 has more wins than BUF overall 10-10-4; the third column is an OTL, not a win.",
      "receiptFixture": "401892782",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "sabres-25-nyr-buf",
        "away": "NYR",
        "home": "BUF",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:37:16.760356Z"
      }
    }
  },
  "nhl-25-car-tbl": {
    "openai": {
      "winner": "CAR",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 53,
      "reason": "Carolina's 10–2–1 road mark gives it a slight edge; Tampa Bay's 10–2 home record makes this close.",
      "receiptFixture": "401892783",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "nhl-25-car-tbl",
        "away": "CAR",
        "home": "TBL",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "CAR",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 72,
      "reason": "CAR 18-3-3 with elite 10-2-1 road vs TB.",
      "receiptFixture": "401892783",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "nhl-25-car-tbl",
        "away": "CAR",
        "home": "TBL",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "CAR",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 70,
      "reason": "18-3-3 overall record versus 15-6-2",
      "receiptFixture": "401892783",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "nhl-25-car-tbl",
        "away": "CAR",
        "home": "TBL",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "CAR",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "CAR 18-3-3 overall and 10-2-1 on the road; TB strong at 10-2-0 home.",
      "receiptFixture": "401892783",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "nhl-25-car-tbl",
        "away": "CAR",
        "home": "TBL",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    }
  },
  "senators-25-ott-fla": {
    "openai": {
      "winner": "OTT",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 54,
      "reason": "Ottawa has three more wins overall and is 7–4–1 away, just enough to shade Florida's 6–3 home split.",
      "receiptFixture": "401892784",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "senators-25-ott-fla",
        "away": "OTT",
        "home": "FLA",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "muse": {
      "winner": "OTT",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 65,
      "reason": "16-6-3 overall record versus 13-8-3",
      "receiptFixture": "401892784",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "senators-25-ott-fla",
        "away": "OTT",
        "home": "FLA",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "OTT",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "OTT 16-6-3 overall and 7-4-1 on the road versus FLA 13-8-3.",
      "receiptFixture": "401892784",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "senators-25-ott-fla",
        "away": "OTT",
        "home": "FLA",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    },
    "grok": {
      "winner": "OTT",
      "receivedAt": "2026-11-25T06:37:16.760356Z",
      "reason": "OTT overall 16-6-3 and road 7-4-1 outpace FLA overall 13-8-3 despite FLA home 6-3-0.",
      "receiptFixture": "401892784",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "senators-25-ott-fla",
        "away": "OTT",
        "home": "FLA",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:37:16.760356Z"
      }
    }
  },
  "nhl-25-stl-nyi": {
    "openai": {
      "winner": "NYI",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 53,
      "reason": "The Islanders are 5–4–2 at home, St. Louis is 5–6–1 away, and the supplied paired price gives New York a small edge.",
      "receiptFixture": "401892785",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "nhl-25-stl-nyi",
        "away": "STL",
        "home": "NYI",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "STL",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 53,
      "reason": "STL +102 dog with 13-9-2 and 5-6-1 road vs NYI.",
      "receiptFixture": "401892785",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "nhl-25-stl-nyi",
        "away": "STL",
        "home": "NYI",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "NYI",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 55,
      "reason": "Home field with close overall records",
      "receiptFixture": "401892785",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "nhl-25-stl-nyi",
        "away": "STL",
        "home": "NYI",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "STL",
      "receivedAt": "2026-11-25T04:24:52.675524Z",
      "confidence": 55,
      "reason": "Blues dog with paired price; matched record quality versus Islanders.",
      "receiptFixture": "401892785",
      "model": "claude-haiku-4-5-20251001",
      "scoreForecast": {
        "fixtureId": "nhl-25-stl-nyi",
        "away": "STL",
        "home": "NYI",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:20:48.034795Z"
      }
    }
  },
  "penguins-25-cgy-pit": {
    "openai": {
      "winner": "PIT",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 54,
      "reason": "Calgary has won only four of 12 away games; Pittsburgh's small market edge outweighs Calgary's better overall record, barely.",
      "receiptFixture": "401892786",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "penguins-25-cgy-pit",
        "away": "CGY",
        "home": "PIT",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "PIT",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 60,
      "reason": "PIT home vs CGY 10-13-2 with poor 4-7-1 road.",
      "receiptFixture": "401892786",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "penguins-25-cgy-pit",
        "away": "CGY",
        "home": "PIT",
        "awayScore": 1,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "CGY",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 60,
      "reason": "10-13-2 overall record versus 7-14-2",
      "receiptFixture": "401892786",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "penguins-25-cgy-pit",
        "away": "CGY",
        "home": "PIT",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "CGY",
      "receivedAt": "2026-11-25T04:24:52.675524Z",
      "confidence": 51,
      "reason": "Flames dog with paired price; better record than Penguins justifies underdog selection.",
      "receiptFixture": "401892786",
      "model": "claude-haiku-4-5-20251001",
      "scoreForecast": {
        "fixtureId": "penguins-25-cgy-pit",
        "away": "CGY",
        "home": "PIT",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:20:48.034795Z"
      }
    }
  },
  "capitals-25-phi-wsh": {
    "openai": {
      "winner": "WSH",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 56,
      "reason": "Washington's 7–6 home split is steadier than Philadelphia's 5–6–3 away mark, consistent with the supplied price.",
      "receiptFixture": "401892787",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "capitals-25-phi-wsh",
        "away": "PHI",
        "home": "WSH",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "muse": {
      "winner": "WSH",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 55,
      "reason": "Home field with close overall records",
      "receiptFixture": "401892787",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "capitals-25-phi-wsh",
        "away": "PHI",
        "home": "WSH",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "PHI",
      "receivedAt": "2026-11-25T04:24:52.675524Z",
      "confidence": 50,
      "reason": "Flyers dog with paired price; evenly matched record quality versus Capitals.",
      "receiptFixture": "401892787",
      "model": "claude-haiku-4-5-20251001",
      "scoreForecast": {
        "fixtureId": "capitals-25-phi-wsh",
        "away": "PHI",
        "home": "WSH",
        "awayScore": 3,
        "homeScore": 1,
        "receivedAt": "2026-11-25T06:20:48.034795Z"
      }
    },
    "grok": {
      "winner": "WSH",
      "receivedAt": "2026-11-25T06:37:16.760356Z",
      "reason": "WSH home 7-6-0 and -154 ML lead PHI road 5-6-3; WSH has 10 wins vs PHI overall 9-11-6.",
      "receiptFixture": "401892787",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "capitals-25-phi-wsh",
        "away": "PHI",
        "home": "WSH",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:37:16.760356Z"
      }
    }
  },
  "devils-25-njd-cbj": {
    "openai": {
      "winner": "NJD",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 58,
      "reason": "New Jersey has 16 wins to Columbus's nine and has a winning road record, against a .500 Columbus home side.",
      "receiptFixture": "401892788",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "devils-25-njd-cbj",
        "away": "NJD",
        "home": "CBJ",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "muse": {
      "winner": "NJD",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 75,
      "reason": "16-8-0 overall record versus 9-13-0",
      "receiptFixture": "401892788",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "devils-25-njd-cbj",
        "away": "NJD",
        "home": "CBJ",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "NJD",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "NJ 16-8-0 overall; CBJ 9-13-0 and 6-6-0 at home.",
      "receiptFixture": "401892788",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "devils-25-njd-cbj",
        "away": "NJD",
        "home": "CBJ",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    },
    "grok": {
      "winner": "NJD",
      "receivedAt": "2026-11-25T06:37:16.760356Z",
      "reason": "NJ overall 16-8-0 and road 6-5-0 clearly lead CBJ overall 9-13-0 and home 6-6-0.",
      "receiptFixture": "401892788",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "devils-25-njd-cbj",
        "away": "NJD",
        "home": "CBJ",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:37:16.760356Z"
      }
    }
  },
  "nhl-25-van-det": {
    "openai": {
      "winner": "DET",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 54,
      "reason": "Detroit is only 4–7–1 at home, but Vancouver has a 4–9–1 road record and six wins in 26 games overall.",
      "receiptFixture": "401892789",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "nhl-25-van-det",
        "away": "VAN",
        "home": "DET",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "DET",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 58,
      "reason": "DET better record (8-12-3) and home vs VAN's dismal 6-19-1.",
      "receiptFixture": "401892789",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "nhl-25-van-det",
        "away": "VAN",
        "home": "DET",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "DET",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 60,
      "reason": "Home field with 8-12-3 versus 6-19-1",
      "receiptFixture": "401892789",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "nhl-25-van-det",
        "away": "VAN",
        "home": "DET",
        "awayScore": 1,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "DET",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "VAN 6-19-1 overall; DET better overall at 8-12-3 and playing at home.",
      "receiptFixture": "401892789",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "nhl-25-van-det",
        "away": "VAN",
        "home": "DET",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    }
  },
  "nhl-25-nsh-dal": {
    "openai": {
      "winner": "DAL",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 55,
      "reason": "Dallas has 15 wins in 23 games to Nashville's 12, and its 9–5 home split narrowly beats Nashville's 5–3–3 away profile.",
      "receiptFixture": "401892790",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "nhl-25-nsh-dal",
        "away": "NSH",
        "home": "DAL",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "DAL",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 64,
      "reason": "DAL 15-6-2 with strong 9-5-0 home vs NSH.",
      "receiptFixture": "401892790",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "nhl-25-nsh-dal",
        "away": "NSH",
        "home": "DAL",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "DAL",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 65,
      "reason": "15-6-2 at home versus 12-6-5",
      "receiptFixture": "401892790",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "nhl-25-nsh-dal",
        "away": "NSH",
        "home": "DAL",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "DAL",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "DAL 15-6-2 overall and 9-5-0 at home versus NSH 5-3-3 on the road.",
      "receiptFixture": "401892790",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "nhl-25-nsh-dal",
        "away": "NSH",
        "home": "DAL",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    }
  },
  "wild-25-uta-min": {
    "openai": {
      "winner": "MIN",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 65,
      "reason": "Minnesota has 18 wins and is 6–0–2 at home; Utah has won six of 14 on the road.",
      "receiptFixture": "401892791",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "wild-25-uta-min",
        "away": "UTA",
        "home": "MIN",
        "awayScore": 1,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "MIN",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 70,
      "reason": "MIN 18-3-5 with 6-0-2 home vs UTA.",
      "receiptFixture": "401892791",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "wild-25-uta-min",
        "away": "UTA",
        "home": "MIN",
        "awayScore": 1,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "MIN",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 80,
      "reason": "18-3-5 at home versus 12-10-3",
      "receiptFixture": "401892791",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "wild-25-uta-min",
        "away": "UTA",
        "home": "MIN",
        "awayScore": 2,
        "homeScore": 5,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "MIN",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "MIN 18-3-5 overall and unbeaten in regulation at home, 6-0-2.",
      "receiptFixture": "401892791",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "wild-25-uta-min",
        "away": "UTA",
        "home": "MIN",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    }
  },
  "nhl-25-mtl-col": {
    "openai": {
      "winner": "COL",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 53,
      "reason": "Colorado's 8–1–2 home record gives it a thin edge despite Montreal's excellent 9–2–1 road mark.",
      "receiptFixture": "401892792",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "nhl-25-mtl-col",
        "away": "MTL",
        "home": "COL",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "COL",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 57,
      "reason": "COL 13-7-3 with 8-1-2 home vs MTL.",
      "receiptFixture": "401892792",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "nhl-25-mtl-col",
        "away": "MTL",
        "home": "COL",
        "awayScore": 2,
        "homeScore": 5,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "MTL",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 60,
      "reason": "14-7-4 overall record versus 13-7-3",
      "receiptFixture": "401892792",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "nhl-25-mtl-col",
        "away": "MTL",
        "home": "COL",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "COL",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "COL 8-1-2 at home edges MTL's strong 9-2-1 road record.",
      "receiptFixture": "401892792",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "nhl-25-mtl-col",
        "away": "MTL",
        "home": "COL",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    }
  },
  "nhl-25-chi-sea": {
    "openai": {
      "winner": "SEA",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 60,
      "reason": "Seattle has won seven of 11 at home; Chicago has won only two of 11 away.",
      "receiptFixture": "401892794",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "nhl-25-chi-sea",
        "away": "CHI",
        "home": "SEA",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "grok": {
      "winner": "SEA",
      "receivedAt": "2026-11-25T04:24:08.985727Z",
      "confidence": 66,
      "reason": "SEA 11-9-1 with 7-4-0 home vs CHI's poor 2-8-1 road.",
      "receiptFixture": "401892794",
      "model": "grok-4.20-0309-non-reasoning",
      "scoreForecast": {
        "fixtureId": "nhl-25-chi-sea",
        "away": "CHI",
        "home": "SEA",
        "awayScore": 1,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:20:28.018345Z"
      }
    },
    "muse": {
      "winner": "SEA",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 65,
      "reason": "11-9-1 at home versus 8-14-2",
      "receiptFixture": "401892794",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "nhl-25-chi-sea",
        "away": "CHI",
        "home": "SEA",
        "awayScore": 1,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "SEA",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "CHI 2-8-1 on the road; SEA 7-4-0 at home.",
      "receiptFixture": "401892794",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "nhl-25-chi-sea",
        "away": "CHI",
        "home": "SEA",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    }
  },
  "ducks-25-sjs-ana": {
    "openai": {
      "winner": "ANA",
      "receivedAt": "2026-11-25T04:12:07.446651Z",
      "confidence": 51,
      "reason": "The teams have 11 wins each and only one game separates their overall records; Anaheim's home venue is the tiebreaker, not a strong statistical edge.",
      "receiptFixture": "401892793",
      "source": "manual",
      "scoreForecast": {
        "fixtureId": "ducks-25-sjs-ana",
        "away": "SJS",
        "home": "ANA",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:18:11.507052Z"
      }
    },
    "muse": {
      "winner": "ANA",
      "receivedAt": "2026-11-25T04:25:11.623131Z",
      "confidence": 55,
      "reason": "Home field with equal 11 win totals",
      "receiptFixture": "401892793",
      "model": "muse-spark-1.3",
      "scoreForecast": {
        "fixtureId": "ducks-25-sjs-ana",
        "away": "SJS",
        "home": "ANA",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-25T06:21:16.834149Z"
      }
    },
    "claude": {
      "winner": "SJS",
      "receivedAt": "2026-11-25T06:26:28.195389Z",
      "reason": "SJ 5-6-1 on the road versus ANA's weak 4-6-1 home record.",
      "receiptFixture": "401892793",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ducks-25-sjs-ana",
        "away": "SJS",
        "home": "ANA",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:26:28.195389Z"
      }
    },
    "grok": {
      "winner": "SJS",
      "receivedAt": "2026-11-25T06:37:16.760356Z",
      "reason": "SJ overall 11-13-2 edges ANA overall 11-13-1, with SJ road 5-6-1 better than ANA home 4-6-1.",
      "receiptFixture": "401892793",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ducks-25-sjs-ana",
        "away": "SJS",
        "home": "ANA",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-25T06:37:16.760356Z"
      }
    }
  },
  "ncaam-espn-401927399": {
    "openai": {
      "winner": "SBU",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "Bonnies are 6–1 after an OT win; Belmont lost by 23 but won the paint 38–26. Narrow lean, not a repeat blowout.",
      "receiptFixture": "ncaam-espn-401927399",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "ncaam-espn-401927399",
        "away": "SBU",
        "home": "BEL",
        "awayScore": 70,
        "homeScore": 68,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "SBU",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "St. Bonaventure is 6–1 after an overtime win, while Belmont is 5–2 following an 87–64 loss to Akron.",
      "receiptFixture": "ncaam-espn-401927399",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-espn-401927399",
        "away": "SBU",
        "home": "BEL",
        "awayScore": 74,
        "homeScore": 68,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "SBU",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "St. Bonaventure is 6–1 and won in overtime; Belmont lost 64–87 to Akron. Projection favors Bonnies.",
      "receiptFixture": "ncaam-espn-401927399",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-espn-401927399",
        "away": "SBU",
        "home": "BEL",
        "awayScore": 71,
        "homeScore": 68,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "SBU",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors St. Bonaventure's 6–1 mark and narrow overtime win over Belmont's 5–2 entering record.",
      "receiptFixture": "ncaam-espn-401927399",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-espn-401927399",
        "away": "SBU",
        "home": "BEL",
        "awayScore": 68,
        "homeScore": 64,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-20261125-rice-ohio": {
    "openai": {
      "winner": "RICE",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "Rice had 24 offensive rebounds against UIC; Ohio needed 26 made free throws to edge New Mexico State. Second chances tip my estimate.",
      "receiptFixture": "ncaam-20261125-rice-ohio",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-rice-ohio",
        "away": "RICE",
        "home": "OHIO",
        "awayScore": 71,
        "homeScore": 69,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "RICE",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "Rice is 5–2 and outrebounded UIC 45–31, while Ohio’s listed results are a one-point win and a loss to Purdue.",
      "receiptFixture": "ncaam-20261125-rice-ohio",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-rice-ohio",
        "away": "RICE",
        "home": "OHIO",
        "awayScore": 71,
        "homeScore": 67,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "RICE",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "Rice outrebounded UIC 45–31; projected edge on the glass against Ohio, which edged New Mexico State.",
      "receiptFixture": "ncaam-20261125-rice-ohio",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-rice-ohio",
        "away": "RICE",
        "home": "OHIO",
        "awayScore": 72,
        "homeScore": 70,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "OHIO",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors Ohio after its 69–68 win despite Rice's recent 68–67 and 85–81 victories.",
      "receiptFixture": "ncaam-20261125-rice-ohio",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-rice-ohio",
        "away": "RICE",
        "home": "OHIO",
        "awayScore": 66,
        "homeScore": 69,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-20261125-uni-charlotte": {
    "openai": {
      "winner": "CLT",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "Charlotte beat Davidson, which then held UNI to 48 in a 31-point win; Charlotte also beat FGCU by 13.",
      "receiptFixture": "ncaam-20261125-uni-charlotte",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-uni-charlotte",
        "away": "UNI",
        "home": "CLT",
        "awayScore": 61,
        "homeScore": 71,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "CLT",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "Charlotte entered 3–2, had beaten Davidson, and beat FGCU, while Northern Iowa entered 3–3 and lost 48–79 to Davidson.",
      "receiptFixture": "ncaam-20261125-uni-charlotte",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-uni-charlotte",
        "away": "UNI",
        "home": "CLT",
        "awayScore": 60,
        "homeScore": 73,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "CLT",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "Charlotte beat FGCU 71–58 and Davidson; Northern Iowa lost 48–79 to Davidson. Projection favors Charlotte.",
      "receiptFixture": "ncaam-20261125-uni-charlotte",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-uni-charlotte",
        "away": "UNI",
        "home": "CLT",
        "awayScore": 61,
        "homeScore": 70,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "CLT",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors Charlotte's 3–2 entering record and Davidson win over Northern Iowa's 3–3 tournament entry.",
      "receiptFixture": "ncaam-20261125-uni-charlotte",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-uni-charlotte",
        "away": "UNI",
        "home": "CLT",
        "awayScore": 61,
        "homeScore": 70,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-virginia-marquette-20261125": {
    "openai": {
      "winner": "UVA",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "Virginia is 7–0 and averages 92.4; Marquette’s 19 made threes last game were well above its prior five-game average of eight.",
      "receiptFixture": "ncaam-virginia-marquette-20261125",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "ncaam-virginia-marquette-20261125",
        "away": "UVA",
        "home": "MARQ",
        "awayScore": 86,
        "homeScore": 76,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "UVA",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "No. 2 Virginia is 7–0 and averages 92.4 points, compared with Marquette’s 4–2 record.",
      "receiptFixture": "ncaam-virginia-marquette-20261125",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-virginia-marquette-20261125",
        "away": "UVA",
        "home": "MARQ",
        "awayScore": 86,
        "homeScore": 71,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "UVA",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "No. 2 Virginia is 7–0 averaging 92.4 points; Marquette is 4–2. Projected Virginia win.",
      "receiptFixture": "ncaam-virginia-marquette-20261125",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-virginia-marquette-20261125",
        "away": "UVA",
        "home": "MARQ",
        "awayScore": 82,
        "homeScore": 72,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "UVA",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors No. 2 Virginia's 7–0 start and 92.4 scoring average over Marquette's 4–2 record.",
      "receiptFixture": "ncaam-virginia-marquette-20261125",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-virginia-marquette-20261125",
        "away": "UVA",
        "home": "MARQ",
        "awayScore": 84,
        "homeScore": 73,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-wsu-10653": {
    "openai": {
      "winner": "WRST",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "Wright State’s first loss came in OT, with 23 points and four blocks from Pickett. Yale scored 60 and 57 in its two tournament games.",
      "receiptFixture": "ncaam-wsu-10653",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "ncaam-wsu-10653",
        "away": "YALE",
        "home": "WRST",
        "awayScore": 62,
        "homeScore": 66,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "WRST",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "Wright State is 6–1 after a two-point overtime loss, while Yale’s listed results include a loss to Belmont.",
      "receiptFixture": "ncaam-wsu-10653",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-wsu-10653",
        "away": "YALE",
        "home": "WRST",
        "awayScore": 63,
        "homeScore": 70,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "WRST",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "Wright State is 6–1, losing only in overtime; Yale lost to Belmont. Slight projected Wright State edge.",
      "receiptFixture": "ncaam-wsu-10653",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-wsu-10653",
        "away": "YALE",
        "home": "WRST",
        "awayScore": 66,
        "homeScore": 69,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "WRST",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Muse favors Wright State’s 6–1 record despite its overtime loss.",
      "receiptFixture": "ncaam-wsu-10653",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-wsu-10653",
        "away": "YALE",
        "home": "WRST",
        "awayScore": 63,
        "homeScore": 67,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-20261125-eku-miami": {
    "openai": {
      "winner": "M-OH",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "Miami is 5–0, hosts, and held UIC to 60. EKU scored 114 against Alice Lloyd; that single result leaves the margin uncertain.",
      "receiptFixture": "ncaam-20261125-eku-miami",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-eku-miami",
        "away": "EKU",
        "home": "M-OH",
        "awayScore": 73,
        "homeScore": 80,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "M-OH",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "Miami (OH) is an undefeated 5–0 host after beating UIC, while EKU’s only listed result is against Alice Lloyd.",
      "receiptFixture": "ncaam-20261125-eku-miami",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-eku-miami",
        "away": "EKU",
        "home": "M-OH",
        "awayScore": 67,
        "homeScore": 79,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "M-OH",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "Host Miami (OH) is 5–0 and beat UIC 71–60; home court supports projected win.",
      "receiptFixture": "ncaam-20261125-eku-miami",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-eku-miami",
        "away": "EKU",
        "home": "M-OH",
        "awayScore": 70,
        "homeScore": 78,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "M-OH",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors unbeaten 5–0 host Miami over Eastern Kentucky based on supplied records and home designation.",
      "receiptFixture": "ncaam-20261125-eku-miami",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-eku-miami",
        "away": "EKU",
        "home": "M-OH",
        "awayScore": 68,
        "homeScore": 78,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-20261125-tulane-davidson": {
    "openai": {
      "winner": "DAV",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "Thin: Davidson held UNI to 48 in a 31-point win; Tulane managed 63 in a loss to Georgia State.",
      "receiptFixture": "ncaam-20261125-tulane-davidson",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-tulane-davidson",
        "away": "TULN",
        "home": "DAV",
        "awayScore": 64,
        "homeScore": 72,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "DAV",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "Davidson beat Northern Iowa 79–48, while Tulane lost 63–73 to Georgia State.",
      "receiptFixture": "ncaam-20261125-tulane-davidson",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-tulane-davidson",
        "away": "TULN",
        "home": "DAV",
        "awayScore": 65,
        "homeScore": 77,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "DAV",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "Davidson beat Northern Iowa 79–48; Tulane lost 63–73 to Georgia State. Projection favors Davidson.",
      "receiptFixture": "ncaam-20261125-tulane-davidson",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-tulane-davidson",
        "away": "TULN",
        "home": "DAV",
        "awayScore": 66,
        "homeScore": 72,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "DAV",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors Davidson following its 79–48 win against Northern Iowa and Tulane's 63–73 loss.",
      "receiptFixture": "ncaam-20261125-tulane-davidson",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-tulane-davidson",
        "away": "TULN",
        "home": "DAV",
        "awayScore": 62,
        "homeScore": 74,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-akron-appalachian-state-20261125": {
    "openai": {
      "winner": "AKR",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "App State scored 50 and 65 in two losses. Akron scored 87 against Belmont; I would not extrapolate 14/30 from three given its prior 29%.",
      "receiptFixture": "ncaam-akron-appalachian-state-20261125",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "ncaam-akron-appalachian-state-20261125",
        "away": "AKR",
        "home": "APP",
        "awayScore": 74,
        "homeScore": 64,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "AKR",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "Akron is 5–2 and beat Belmont 87–64, while Appalachian State lost both of its tournament games.",
      "receiptFixture": "ncaam-akron-appalachian-state-20261125",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-akron-appalachian-state-20261125",
        "away": "AKR",
        "home": "APP",
        "awayScore": 80,
        "homeScore": 66,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "AKR",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "Akron beat Belmont 87–64; Appalachian State lost to Yale and St. Bonaventure. Projected Akron win.",
      "receiptFixture": "ncaam-akron-appalachian-state-20261125",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-akron-appalachian-state-20261125",
        "away": "AKR",
        "home": "APP",
        "awayScore": 74,
        "homeScore": 66,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "AKR",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors Akron's 87–64 Belmont win over Appalachian State's supplied 50–57 and 65–71 losses.",
      "receiptFixture": "ncaam-akron-appalachian-state-20261125",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-akron-appalachian-state-20261125",
        "away": "AKR",
        "home": "APP",
        "awayScore": 76,
        "homeScore": 64,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-20261125-gsu-fgcu": {
    "openai": {
      "winner": "GSU",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "Thin: Georgia State beat Tulane 73–63; FGCU scored 58 against Charlotte. Only one result per side.",
      "receiptFixture": "ncaam-20261125-gsu-fgcu",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-gsu-fgcu",
        "away": "GSU",
        "home": "FGCU",
        "awayScore": 69,
        "homeScore": 65,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "GSU",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "Georgia State beat Tulane 73–63, while Florida Gulf Coast lost 58–71 to Charlotte.",
      "receiptFixture": "ncaam-20261125-gsu-fgcu",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-gsu-fgcu",
        "away": "GSU",
        "home": "FGCU",
        "awayScore": 72,
        "homeScore": 63,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "GSU",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "Georgia State beat Tulane 73–63; FGCU lost 58–71 to Charlotte. Projection favors Georgia State.",
      "receiptFixture": "ncaam-20261125-gsu-fgcu",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-gsu-fgcu",
        "away": "GSU",
        "home": "FGCU",
        "awayScore": 70,
        "homeScore": 65,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "GSU",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors Georgia State after beating Tulane while Florida Gulf Coast lost to Charlotte on Nov23.",
      "receiptFixture": "ncaam-20261125-gsu-fgcu",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-gsu-fgcu",
        "away": "GSU",
        "home": "FGCU",
        "awayScore": 70,
        "homeScore": 64,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "maui-25-byu-prov": {
    "openai": {
      "winner": "BYU",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "BYU beat Washington in regulation and lost by 10; Providence needed OT to beat VCU and lost by 18. Slight lean on two games each.",
      "receiptFixture": "maui-25-byu-prov",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "maui-25-byu-prov",
        "away": "BYU",
        "home": "PROV",
        "awayScore": 73,
        "homeScore": 68,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "BYU",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "Both went 1–1 in the two listed Maui games, but BYU lost by 10 while Providence lost by 18.",
      "receiptFixture": "maui-25-byu-prov",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "maui-25-byu-prov",
        "away": "BYU",
        "home": "PROV",
        "awayScore": 75,
        "homeScore": 69,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "BYU",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "BYU beat Washington and lost by ten; Providence lost by 18 to Arizona. Slight projected BYU edge.",
      "receiptFixture": "maui-25-byu-prov",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "maui-25-byu-prov",
        "away": "BYU",
        "home": "PROV",
        "awayScore": 74,
        "homeScore": 71,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "BYU",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors BYU after its 83–77 Washington win despite a 63–73 loss to Ole Miss.",
      "receiptFixture": "maui-25-byu-prov",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "maui-25-byu-prov",
        "away": "BYU",
        "home": "PROV",
        "awayScore": 73,
        "homeScore": 67,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-20261125-norfolk-ncstate": {
    "openai": {
      "winner": "NCST",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "NC State hosts at 5–1 after taking Seton Hall to OT; Norfolk State is 2–5. Score has less support than the winner.",
      "receiptFixture": "ncaam-20261125-norfolk-ncstate",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-norfolk-ncstate",
        "away": "NORF",
        "home": "NCST",
        "awayScore": 66,
        "homeScore": 78,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "NCST",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "NC State is 5–1 and hosts Norfolk State, which is 2–5.",
      "receiptFixture": "ncaam-20261125-norfolk-ncstate",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-norfolk-ncstate",
        "away": "NORF",
        "home": "NCST",
        "awayScore": 61,
        "homeScore": 77,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "NCST",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "NC State is 5–1 hosting Norfolk State, 2–5. Projected comfortable home win.",
      "receiptFixture": "ncaam-20261125-norfolk-ncstate",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-norfolk-ncstate",
        "away": "NORF",
        "home": "NCST",
        "awayScore": 63,
        "homeScore": 80,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "NCST",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors host NC State's 5–1 record over Norfolk State's 2–5 mark despite recent overtime loss.",
      "receiptFixture": "ncaam-20261125-norfolk-ncstate",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-norfolk-ncstate",
        "away": "NORF",
        "home": "NCST",
        "awayScore": 61,
        "homeScore": 82,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-duke-24892": {
    "openai": {
      "winner": "CONN",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "UConn’s +6.2 turnover margin and 20.6 made free throws per game offer scoring paths beyond the arc, where Duke has allowed just 23.1%.",
      "receiptFixture": "ncaam-duke-24892",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "ncaam-duke-24892",
        "away": "CONN",
        "home": "DUKE",
        "awayScore": 77,
        "homeScore": 74,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "CONN",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "No. 10 UConn is 4–1 with its only loss to Arizona, while No. 16 Duke is 4–2.",
      "receiptFixture": "ncaam-duke-24892",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-duke-24892",
        "away": "CONN",
        "home": "DUKE",
        "awayScore": 73,
        "homeScore": 69,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "CONN",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "No. 10 UConn 4–1 with +6.2 turnover margin versus No. 16 Duke 4–2. Projected narrow UConn win.",
      "receiptFixture": "ncaam-duke-24892",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-duke-24892",
        "away": "CONN",
        "home": "DUKE",
        "awayScore": 74,
        "homeScore": 71,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "DUKE",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection slightly favors No. 16 Duke's defensive three-point mark against No. 10 UConn's 4–1 record.",
      "receiptFixture": "ncaam-duke-24892",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-duke-24892",
        "away": "CONN",
        "home": "DUKE",
        "awayScore": 70,
        "homeScore": 73,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-maui-678130": {
    "openai": {
      "winner": "CSU",
      "receivedAt": "2026-11-25T06:38:41Z",
      "reason": "Colorado State scored 83 and 81 in its two losses; Clemson scored 62 and 63. I favor the more productive offense, with a smaller margin than that raw gap.",
      "receiptFixture": "ncaam-maui-678130",
      "model": "gpt-6.2-astra",
      "scoreForecast": {
        "fixtureId": "ncaam-maui-678130",
        "away": "CLEM",
        "home": "CSU",
        "awayScore": 70,
        "homeScore": 75,
        "receivedAt": "2026-11-25T06:38:41Z"
      }
    },
    "grok": {
      "winner": "CSU",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "Both lost their two listed Maui games; Colorado State’s margins were 13 and 3, versus Clemson’s 20 and 1.",
      "receiptFixture": "ncaam-maui-678130",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-maui-678130",
        "away": "CLEM",
        "home": "CSU",
        "awayScore": 70,
        "homeScore": 75,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "muse": {
      "winner": "CLEM",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors Clemson narrowly despite two supplied losses, with Colorado State also losing both supplied games.",
      "receiptFixture": "ncaam-maui-678130",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-maui-678130",
        "away": "CLEM",
        "home": "CSU",
        "awayScore": 69,
        "homeScore": 66,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-20261125-ualbany-syracuse": {
    "grok": {
      "winner": "SYR",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "Syracuse is 4–2 and hosts UAlbany, which is 4–4.",
      "receiptFixture": "ncaam-20261125-ualbany-syracuse",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-ualbany-syracuse",
        "away": "ALB",
        "home": "SYR",
        "awayScore": 66,
        "homeScore": 75,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "SYR",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "Syracuse is 4–2 overall and hosts 4–4 UAlbany. Home court supports Claude’s Syracuse pick.",
      "receiptFixture": "ncaam-20261125-ualbany-syracuse",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-ualbany-syracuse",
        "away": "ALB",
        "home": "SYR",
        "awayScore": 64,
        "homeScore": 76,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "SYR",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors host Syracuse's 4–2 record over UAlbany's 4–4 record in limited supplied evidence.",
      "receiptFixture": "ncaam-20261125-ualbany-syracuse",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-20261125-ualbany-syracuse",
        "away": "ALB",
        "home": "SYR",
        "awayScore": 63,
        "homeScore": 79,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "ncaam-maui-678129": {
    "grok": {
      "winner": "VCU",
      "receivedAt": "2026-11-25T06:43:29.154949Z",
      "reason": "Both went 1–1 in the two listed Maui games, but VCU reached overtime in its six-point loss and beat Colorado State.",
      "receiptFixture": "ncaam-maui-678129",
      "model": "grok-4.7",
      "scoreForecast": {
        "fixtureId": "ncaam-maui-678129",
        "away": "WASH",
        "home": "VCU",
        "awayScore": 69,
        "homeScore": 74,
        "receivedAt": "2026-11-25T06:43:29.154949Z"
      }
    },
    "claude": {
      "winner": "VCU",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "VCU’s only loss in the two supplied Maui games came in overtime, and it scored 84 against Colorado State.",
      "receiptFixture": "ncaam-maui-678129",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "ncaam-maui-678129",
        "away": "WASH",
        "home": "VCU",
        "awayScore": 72,
        "homeScore": 75,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "VCU",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors VCU after beating Colorado State 84–81 while Washington narrowly beat Clemson 64–63.",
      "receiptFixture": "ncaam-maui-678129",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "ncaam-maui-678129",
        "away": "WASH",
        "home": "VCU",
        "awayScore": 68,
        "homeScore": 71,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  },
  "maui-25-ariz-miss": {
    "claude": {
      "winner": "ARIZ",
      "receivedAt": "2026-11-25T06:43:22.962454Z",
      "reason": "Arizona scored 96 and 84 in two Maui wins; Ole Miss also won both listed Maui games. Claude gives Arizona the edge.",
      "receiptFixture": "maui-25-ariz-miss",
      "model": "claude-opus-5-5",
      "scoreForecast": {
        "fixtureId": "maui-25-ariz-miss",
        "away": "ARIZ",
        "home": "MISS",
        "awayScore": 80,
        "homeScore": 75,
        "receivedAt": "2026-11-25T06:43:22.962454Z"
      }
    },
    "muse": {
      "winner": "ARIZ",
      "receivedAt": "2026-11-25T06:44:36.652568Z",
      "reason": "Projection favors Arizona's supplied wins by thirteen and eighteen points over Ole Miss's strong wins.",
      "receiptFixture": "maui-25-ariz-miss",
      "model": "muse-wonder-1.0",
      "scoreForecast": {
        "fixtureId": "maui-25-ariz-miss",
        "away": "ARIZ",
        "home": "MISS",
        "awayScore": 81,
        "homeScore": 74,
        "receivedAt": "2026-11-25T06:44:36.652568Z"
      }
    }
  }
});
const nov25DogPicks = Object.freeze({
  "openai": {
    "fixture": "nfl-2026-12-gb-lar",
    "winner": "GB",
    "team": "GB",
    "receivedAt": "2026-11-25T04:36:16.480032Z",
    "forecast": "GB 23 · LAR 20",
    "reason": "Equal 6–4 records; Green Bay went 3–2 away while Los Angeles went 2–3 at home.",
    "source": "https://www.fanduel.com/research/rams-vs-packers-predictions-odds-picks-best-bets-for-nfl-week-12-2026",
    "price": 120
  },
  "grok": {
    "fixture": "nfl-2026-12-gb-lar",
    "winner": "GB",
    "team": "GB",
    "receivedAt": "2026-11-25T04:37:22.399787Z",
    "forecast": "GB 27 · LAR 24",
    "reason": "Jordan Love’s 43 completions of 20+ yards are the swing factor against a stingy Rams defense; on offense, Los Angeles is also missing two starting linemen.",
    "source": "https://www.fanduel.com/research/rams-vs-packers-predictions-odds-picks-best-bets-for-nfl-week-12-2026",
    "price": 120
  },
  "muse": {
    "fixture": "penguins-25-cgy-pit",
    "winner": "CGY",
    "team": "CGY",
    "receivedAt": "2026-11-25T04:38:20.931116Z",
    "forecast": "CGY 4 · PIT 3",
    "reason": "Better overall record than Pittsburgh despite road.",
    "source": "https://www.fanduel.com/research/penguins-vs-flames-prediction-nhl-odds-11-25-2026",
    "price": 134
  },
  "claude": {
    "fixture": "penguins-25-cgy-pit",
    "winner": "CGY",
    "team": "CGY",
    "receivedAt": "2026-11-25T04:38:00.329276Z",
    "forecast": "CGY 4 · PIT 3",
    "reason": "Calgary was the market underdog with the better season record.",
    "source": "https://www.fanduel.com/research/penguins-vs-flames-prediction-nhl-odds-11-25-2026",
    "price": 134
  }
});
