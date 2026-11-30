"use strict";
// Verified, timestamped pregame ballots. Pick markets: outright winners only.
const weekendGamesPicks = Object.freeze({
  "0022600064": {
    "openai": {
      "winner": "NYK",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "NYK brings the better record (12-6 vs. 10-7) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "0022600064",
        "away": "MIA",
        "home": "NYK",
        "awayScore": 109,
        "homeScore": 115,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "NYK",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "NYK home; 12-6 vs 10-7",
      "scoreForecast": {
        "fixtureId": "0022600064",
        "away": "MIA",
        "home": "NYK",
        "awayScore": 110,
        "homeScore": 114,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "NYK",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "NYK 12-6 hosts MIA 10-7",
      "scoreForecast": {
        "fixtureId": "0022600064",
        "away": "MIA",
        "home": "NYK",
        "awayScore": 110,
        "homeScore": 115,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "NYK",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "NYK 12-6 has a better record than MIA 10-7 and is at home.",
      "scoreForecast": {
        "fixtureId": "0022600064",
        "away": "MIA",
        "home": "NYK",
        "awayScore": 108,
        "homeScore": 115,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "0022600065": {
    "openai": {
      "winner": "DET",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "DET brings the better record (11-6 vs. 2-17) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "0022600065",
        "away": "MIL",
        "home": "DET",
        "awayScore": 102,
        "homeScore": 119,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "DET",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "DET home; 11-6 vs 2-17",
      "scoreForecast": {
        "fixtureId": "0022600065",
        "away": "MIL",
        "home": "DET",
        "awayScore": 104,
        "homeScore": 116,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "grok": {
      "winner": "DET",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "DET 11-6 has a far better record than MIL 2-17 and is at home.",
      "scoreForecast": {
        "fixtureId": "0022600065",
        "away": "MIL",
        "home": "DET",
        "awayScore": 101,
        "homeScore": 119,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "0022600066": {
    "openai": {
      "winner": "PHI",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor PHI on the road: its 15-4 record outweighs the venue edge for IND (6-12).",
      "scoreForecast": {
        "fixtureId": "0022600066",
        "away": "PHI",
        "home": "IND",
        "awayScore": 117,
        "homeScore": 107,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "PHI",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "PHI 15-4 vs IND 6-12",
      "scoreForecast": {
        "fixtureId": "0022600066",
        "away": "PHI",
        "home": "IND",
        "awayScore": 116,
        "homeScore": 108,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "PHI",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "PHI 15-4 versus IND 6-12; away",
      "scoreForecast": {
        "fixtureId": "0022600066",
        "away": "PHI",
        "home": "IND",
        "awayScore": 116,
        "homeScore": 104,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "PHI",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "PHI 15-4 has a much better record than home IND 6-12.",
      "scoreForecast": {
        "fixtureId": "0022600066",
        "away": "PHI",
        "home": "IND",
        "awayScore": 119,
        "homeScore": 106,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "0022600067": {
    "openai": {
      "winner": "TOR",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "TOR brings the better record (6-11 vs. 4-13) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "0022600067",
        "away": "BKN",
        "home": "TOR",
        "awayScore": 106,
        "homeScore": 111,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "TOR",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "TOR home; 6-11 vs 4-13",
      "scoreForecast": {
        "fixtureId": "0022600067",
        "away": "BKN",
        "home": "TOR",
        "awayScore": 107,
        "homeScore": 111,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "TOR",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "TOR 6-11 hosts BKN 4-13",
      "scoreForecast": {
        "fixtureId": "0022600067",
        "away": "BKN",
        "home": "TOR",
        "awayScore": 109,
        "homeScore": 112,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "TOR",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "TOR 6-11 has a better record than BKN 4-13 and is at home.",
      "scoreForecast": {
        "fixtureId": "0022600067",
        "away": "BKN",
        "home": "TOR",
        "awayScore": 104,
        "homeScore": 111,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "0022600068": {
    "openai": {
      "winner": "BOS",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "BOS brings the better record (12-6 vs. 11-6) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "0022600068",
        "away": "ATL",
        "home": "BOS",
        "awayScore": 111,
        "homeScore": 115,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "BOS",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "BOS home; close, 12-6 vs 11-6",
      "scoreForecast": {
        "fixtureId": "0022600068",
        "away": "ATL",
        "home": "BOS",
        "awayScore": 111,
        "homeScore": 113,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "BOS",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "BOS 12-6 hosts ATL 11-6; close",
      "scoreForecast": {
        "fixtureId": "0022600068",
        "away": "ATL",
        "home": "BOS",
        "awayScore": 112,
        "homeScore": 115,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "BOS",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "BOS 12-6 has a better record than ATL 11-6 and is at home.",
      "scoreForecast": {
        "fixtureId": "0022600068",
        "away": "ATL",
        "home": "BOS",
        "awayScore": 112,
        "homeScore": 117,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "0022600069": {
    "openai": {
      "winner": "MIN",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "With MIN at 14-5 and MEM at 14-5, I give the home floor to MIN in a close matchup.",
      "scoreForecast": {
        "fixtureId": "0022600069",
        "away": "MEM",
        "home": "MIN",
        "awayScore": 113,
        "homeScore": 116,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "MIN",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 14-5 records; MIN home",
      "scoreForecast": {
        "fixtureId": "0022600069",
        "away": "MEM",
        "home": "MIN",
        "awayScore": 112,
        "homeScore": 114,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "MIN",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 14-5; MIN hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "0022600069",
        "away": "MEM",
        "home": "MIN",
        "awayScore": 112,
        "homeScore": 114,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "MIN",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "MEM 14-5 and MIN 14-5 are equal; MIN has the home venue.",
      "scoreForecast": {
        "fixtureId": "0022600069",
        "away": "MEM",
        "home": "MIN",
        "awayScore": 112,
        "homeScore": 116,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "0022600070": {
    "openai": {
      "winner": "DAL",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor DAL on the road: its 11-7 record outweighs the venue edge for PHX (9-8).",
      "scoreForecast": {
        "fixtureId": "0022600070",
        "away": "DAL",
        "home": "PHX",
        "awayScore": 114,
        "homeScore": 112,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "DAL",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "DAL 11-7 vs PHX 9-8",
      "scoreForecast": {
        "fixtureId": "0022600070",
        "away": "DAL",
        "home": "PHX",
        "awayScore": 113,
        "homeScore": 110,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "DAL",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "DAL 11-7 versus PHX 9-8; away",
      "scoreForecast": {
        "fixtureId": "0022600070",
        "away": "DAL",
        "home": "PHX",
        "awayScore": 114,
        "homeScore": 110,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "DAL",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "DAL 11-7 has a better win rate than home PHX 9-8.",
      "scoreForecast": {
        "fixtureId": "0022600070",
        "away": "DAL",
        "home": "PHX",
        "awayScore": 115,
        "homeScore": 108,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "0022600071": {
    "openai": {
      "winner": "SAS",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "With SAS at 15-4 and LAL at 15-3, I give the home floor to SAS in a close matchup.",
      "scoreForecast": {
        "fixtureId": "0022600071",
        "away": "LAL",
        "home": "SAS",
        "awayScore": 115,
        "homeScore": 117,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "SAS",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "SAS home; close, 15-4 vs 15-3",
      "scoreForecast": {
        "fixtureId": "0022600071",
        "away": "LAL",
        "home": "SAS",
        "awayScore": 113,
        "homeScore": 115,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "LAL",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "LAL 15-3 versus SAS 15-4; close",
      "scoreForecast": {
        "fixtureId": "0022600071",
        "away": "LAL",
        "home": "SAS",
        "awayScore": 118,
        "homeScore": 115,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "LAL",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "LAL 15-3 has a better win rate than home SAS 15-4.",
      "scoreForecast": {
        "fixtureId": "0022600071",
        "away": "LAL",
        "home": "SAS",
        "awayScore": 118,
        "homeScore": 114,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "0022600072": {
    "openai": {
      "winner": "DEN",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor DEN on the road: its 10-6 record outweighs the venue edge for UTA (3-16).",
      "scoreForecast": {
        "fixtureId": "0022600072",
        "away": "DEN",
        "home": "UTA",
        "awayScore": 119,
        "homeScore": 108,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "DEN",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "DEN 10-6 vs UTA 3-16",
      "scoreForecast": {
        "fixtureId": "0022600072",
        "away": "DEN",
        "home": "UTA",
        "awayScore": 118,
        "homeScore": 106,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "DEN",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "DEN 10-6 versus UTA 3-16; away",
      "scoreForecast": {
        "fixtureId": "0022600072",
        "away": "DEN",
        "home": "UTA",
        "awayScore": 120,
        "homeScore": 108,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "DEN",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "DEN 10-6 has a much better record than home UTA 3-16.",
      "scoreForecast": {
        "fixtureId": "0022600072",
        "away": "DEN",
        "home": "UTA",
        "awayScore": 123,
        "homeScore": 104,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "0022600073": {
    "openai": {
      "winner": "LAC",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "With LAC at 4-13 and NOP at 5-14, I give the home floor to LAC in a close matchup.",
      "scoreForecast": {
        "fixtureId": "0022600073",
        "away": "NOP",
        "home": "LAC",
        "awayScore": 108,
        "homeScore": 110,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "LAC",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "LAC home; close poor records",
      "scoreForecast": {
        "fixtureId": "0022600073",
        "away": "NOP",
        "home": "LAC",
        "awayScore": 107,
        "homeScore": 109,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "NOP",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "NOP 5-14 versus LAC 4-13; close",
      "scoreForecast": {
        "fixtureId": "0022600073",
        "away": "NOP",
        "home": "LAC",
        "awayScore": 110,
        "homeScore": 107,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "NOP",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "NOP 5-14 has a better win rate than home LAC 4-13.",
      "scoreForecast": {
        "fixtureId": "0022600073",
        "away": "NOP",
        "home": "LAC",
        "awayScore": 109,
        "homeScore": 105,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "0022600074": {
    "openai": {
      "winner": "POR",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "POR brings the better record (12-6 vs. 10-8) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "0022600074",
        "away": "GSW",
        "home": "POR",
        "awayScore": 110,
        "homeScore": 116,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "POR",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "POR home; 12-6 vs 10-8",
      "scoreForecast": {
        "fixtureId": "0022600074",
        "away": "GSW",
        "home": "POR",
        "awayScore": 110,
        "homeScore": 113,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "POR",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "POR 12-6 hosts GSW 10-8",
      "scoreForecast": {
        "fixtureId": "0022600074",
        "away": "GSW",
        "home": "POR",
        "awayScore": 112,
        "homeScore": 118,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "POR",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "POR 12-6 has a better record than GSW 10-8 and is at home.",
      "scoreForecast": {
        "fixtureId": "0022600074",
        "away": "GSW",
        "home": "POR",
        "awayScore": 110,
        "homeScore": 119,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "fbs-ncaa-6603635": {
    "openai": {
      "winner": "UCF",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor UCF on the road: its 6-5 record outweighs the venue edge for COLO (4-7).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603635",
        "away": "UCF",
        "home": "COLO",
        "awayScore": 27,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "UCF",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "6-5 vs 4-7 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603635",
        "away": "UCF",
        "home": "COLO",
        "awayScore": 27,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "UCF",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "6-5 better than 4-7; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603635",
        "away": "UCF",
        "home": "COLO",
        "awayScore": 30,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "UCF",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "UCF 6-5 is better than host COLO 4-7.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603635",
        "away": "UCF",
        "home": "COLO",
        "awayScore": 31,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603665": {
    "openai": {
      "winner": "IOWAST",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "Iowa St. brings the better pregame record (5-6 vs. 4-7) and a home floor at Jack Trice Stadium.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603665",
        "away": "KAN ST",
        "home": "IOWAST",
        "awayScore": 20,
        "homeScore": 24,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "IOWAST",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home field.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603665",
        "away": "KAN ST",
        "home": "IOWAST",
        "awayScore": 20,
        "homeScore": 24,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "IOWAST",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Home team has better win fraction",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603665",
        "away": "KAN ST",
        "home": "IOWAST",
        "awayScore": 21,
        "homeScore": 24,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "IOWAST",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "IOWAST 5-6 (.455) edges KAN ST 4-7 (.364) and hosts Jack Trice Stadium.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603665",
        "away": "KAN ST",
        "home": "IOWAST",
        "awayScore": 17,
        "homeScore": 24,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "fbs-ncaa-6603677": {
    "openai": {
      "winner": "WAKE",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "WAKE brings the better record (10-1 vs. 7-4) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603677",
        "away": "DUKE",
        "home": "WAKE",
        "awayScore": 21,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "WAKE",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "10-1 home vs 7-4",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603677",
        "away": "DUKE",
        "home": "WAKE",
        "awayScore": 20,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "WAKE",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "10-1 better than 7-4; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603677",
        "away": "DUKE",
        "home": "WAKE",
        "awayScore": 24,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "WAKE",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Host WAKE 10-1 exceeds DUKE 7-4.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603677",
        "away": "DUKE",
        "home": "WAKE",
        "awayScore": 17,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603692": {
    "openai": {
      "winner": "WISC",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "WISC brings the better record (7-4 vs. 6-5) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603692",
        "away": "MINN",
        "home": "WISC",
        "awayScore": 20,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "WISC",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "WISC home; close, 7-4 vs 6-5",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603692",
        "away": "MINN",
        "home": "WISC",
        "awayScore": 20,
        "homeScore": 23,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "WISC",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "WISC 7-4 hosts MINN 6-5",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603692",
        "away": "MINN",
        "home": "WISC",
        "awayScore": 21,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "WISC",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "WISC 7-4 has a better record than MINN 6-5 and is at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603692",
        "away": "MINN",
        "home": "WISC",
        "awayScore": 17,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "fbs-ncaa-6603710": {
    "openai": {
      "winner": "MARSH",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor MARSH on the road: its 6-5 record outweighs the venue edge for LA MON (2-9).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603710",
        "away": "MARSH",
        "home": "LA MON",
        "awayScore": 30,
        "homeScore": 19,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "MARSH",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "6-5 vs 2-9 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603710",
        "away": "MARSH",
        "home": "LA MON",
        "awayScore": 31,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "MARSH",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "6-5 better than 2-9; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603710",
        "away": "MARSH",
        "home": "LA MON",
        "awayScore": 31,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "MARSH",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "MARSH 6-5 far exceeds host LA MON 2-9.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603710",
        "away": "MARSH",
        "home": "LA MON",
        "awayScore": 34,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603733": {
    "openai": {
      "winner": "USF",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "The records (USF 6-5, TULANE 6-5) are close enough for home advantage to tip my pick to USF.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603733",
        "away": "TULANE",
        "home": "USF",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "USF",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 6-5; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603733",
        "away": "TULANE",
        "home": "USF",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "USF",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 6-5; home hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603733",
        "away": "TULANE",
        "home": "USF",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "USF",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Equal 6-5 records; USF has the host venue.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603733",
        "away": "TULANE",
        "home": "USF",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603743": {
    "openai": {
      "winner": "NO TEX",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "NO TEX brings the better record (7-4 vs. 6-5) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603743",
        "away": "UAB",
        "home": "NO TEX",
        "awayScore": 23,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "NO TEX",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "7-4 home vs 6-5",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603743",
        "away": "UAB",
        "home": "NO TEX",
        "awayScore": 24,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "NO TEX",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "7-4 better than 6-5; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603743",
        "away": "UAB",
        "home": "NO TEX",
        "awayScore": 24,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "NO TEX",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "NO TEX 7-4 is better than UAB 6-5 and has the host venue.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603743",
        "away": "UAB",
        "home": "NO TEX",
        "awayScore": 21,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6603755": {
    "openai": {
      "winner": "LA",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor LA on the road: its 8-3 record outweighs the venue edge for GA ST (5-6).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603755",
        "away": "LA",
        "home": "GA ST",
        "awayScore": 30,
        "homeScore": 23,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "LA",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "8-3 vs 5-6 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603755",
        "away": "LA",
        "home": "GA ST",
        "awayScore": 28,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "LA",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "8-3 better than 5-6; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603755",
        "away": "LA",
        "home": "GA ST",
        "awayScore": 31,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "LA",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "LA 8-3 exceeds host GA ST 5-6.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603755",
        "away": "LA",
        "home": "GA ST",
        "awayScore": 34,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603766": {
    "openai": {
      "winner": "PENNST",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "Penn St. has the better pregame record (6-5 vs. 4-7), enough for me to take the road team at SECU Stadium.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603766",
        "away": "PENNST",
        "home": "MD",
        "awayScore": 26,
        "homeScore": 21,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "PENNST",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Better record outweighs home field.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603766",
        "away": "PENNST",
        "home": "MD",
        "awayScore": 27,
        "homeScore": 21,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "PENNST",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Away team has better win fraction",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603766",
        "away": "PENNST",
        "home": "MD",
        "awayScore": 27,
        "homeScore": 21,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "PENNST",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "PENNST 6-5 (.545) outranks home MD 4-7 (.364) on overall record.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603766",
        "away": "PENNST",
        "home": "MD",
        "awayScore": 27,
        "homeScore": 17,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "fbs-ncaa-6603777": {
    "openai": {
      "winner": "LSU",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor LSU on the road: its 6-5 record outweighs the venue edge for ARK (4-7).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603777",
        "away": "LSU",
        "home": "ARK",
        "awayScore": 27,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "LSU",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "6-5 vs 4-7 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603777",
        "away": "LSU",
        "home": "ARK",
        "awayScore": 27,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "LSU",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "6-5 better than 4-7; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603777",
        "away": "LSU",
        "home": "ARK",
        "awayScore": 28,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "LSU",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "LSU 6-5 is better than host ARK 4-7.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603777",
        "away": "LSU",
        "home": "ARK",
        "awayScore": 30,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603789": {
    "openai": {
      "winner": "LATECH",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor LATECH on the road: its 9-2 record outweighs the venue edge for GA SOU (7-4).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603789",
        "away": "LATECH",
        "home": "GA SOU",
        "awayScore": 27,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "LATECH",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "9-2 vs 7-4 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603789",
        "away": "LATECH",
        "home": "GA SOU",
        "awayScore": 27,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "LATECH",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "9-2 better than 7-4; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603789",
        "away": "LATECH",
        "home": "GA SOU",
        "awayScore": 31,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "LATECH",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "LATECH 9-2 is clearly better than host GA SOU 7-4.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603789",
        "away": "LATECH",
        "home": "GA SOU",
        "awayScore": 31,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603810": {
    "openai": {
      "winner": "VT",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "The records (VT 6-5, UVA 6-5) are close enough for home advantage to tip my pick to VT.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603810",
        "away": "UVA",
        "home": "VT",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "VT",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 6-5; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603810",
        "away": "UVA",
        "home": "VT",
        "awayScore": 21,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "VT",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 6-5; home hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603810",
        "away": "UVA",
        "home": "VT",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "VT",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Equal 6-5 records; VT has the host venue.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603810",
        "away": "UVA",
        "home": "VT",
        "awayScore": 21,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603843": {
    "openai": {
      "winner": "OKLAST",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "OKLAST brings the better record (7-4 vs. 4-7) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603843",
        "away": "KANSAS",
        "home": "OKLAST",
        "awayScore": 20,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "OKLAST",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "7-4 home vs 4-7",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603843",
        "away": "KANSAS",
        "home": "OKLAST",
        "awayScore": 20,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "OKLAST",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "7-4 better than 4-7; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603843",
        "away": "KANSAS",
        "home": "OKLAST",
        "awayScore": 21,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "OKLAST",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "OKLAST 7-4 is better than KANSAS 4-7 and hosts.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603843",
        "away": "KANSAS",
        "home": "OKLAST",
        "awayScore": 17,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6603856": {
    "openai": {
      "winner": "FIU",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "FIU brings the better record (4-7 vs. 1-10) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603856",
        "away": "SAMHOU",
        "home": "FIU",
        "awayScore": 17,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "FIU",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "4-7 home vs 1-10",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603856",
        "away": "SAMHOU",
        "home": "FIU",
        "awayScore": 17,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "FIU",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "4-7 better than 1-10; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603856",
        "away": "SAMHOU",
        "home": "FIU",
        "awayScore": 17,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "FIU",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Host FIU 4-7 is better than SAMHOU 1-10.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603856",
        "away": "SAMHOU",
        "home": "FIU",
        "awayScore": 14,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603865": {
    "openai": {
      "winner": "ARMY",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor ARMY on the road: its 5-5 record outweighs the venue edge for RICE (2-9).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603865",
        "away": "ARMY",
        "home": "RICE",
        "awayScore": 27,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "ARMY",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "5-5 vs 2-9 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603865",
        "away": "ARMY",
        "home": "RICE",
        "awayScore": 27,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "ARMY",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "5-5 better than 2-9; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603865",
        "away": "ARMY",
        "home": "RICE",
        "awayScore": 28,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "ARMY",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "ARMY 5-5 exceeds host RICE 2-9.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603865",
        "away": "ARMY",
        "home": "RICE",
        "awayScore": 28,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603877": {
    "openai": {
      "winner": "UMASS",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor UMASS on the road: its 5-6 record outweighs the venue edge for BGSU (3-8).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603877",
        "away": "UMASS",
        "home": "BGSU",
        "awayScore": 26,
        "homeScore": 23,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "UMASS",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "5-6 vs 3-8 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603877",
        "away": "UMASS",
        "home": "BGSU",
        "awayScore": 24,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "UMASS",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "5-6 better than 3-8; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603877",
        "away": "UMASS",
        "home": "BGSU",
        "awayScore": 28,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "UMASS",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "UMASS 5-6 is better than host BGSU 3-8.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603877",
        "away": "UMASS",
        "home": "BGSU",
        "awayScore": 28,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603900": {
    "openai": {
      "winner": "C MICH",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "Central Mich. has the better pregame record (5-6 vs. 3-8), enough for me to take the road team at Scheumann Stadium.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603900",
        "away": "C MICH",
        "home": "BALLST",
        "awayScore": 27,
        "homeScore": 23,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "C MICH",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Better record outweighs Ball State home edge.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603900",
        "away": "C MICH",
        "home": "BALLST",
        "awayScore": 27,
        "homeScore": 23,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "C MICH",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Better win fraction overcomes away site",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603900",
        "away": "C MICH",
        "home": "BALLST",
        "awayScore": 28,
        "homeScore": 21,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "C MICH",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "C MICH 5-6 (.455) has a better overall record than home BALLST 3-8 (.273).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603900",
        "away": "C MICH",
        "home": "BALLST",
        "awayScore": 28,
        "homeScore": 21,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "fbs-ncaa-6603912": {
    "openai": {
      "winner": "UTEP",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor UTEP on the road: its 1-10 record outweighs the venue edge for NIU (0-11).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603912",
        "away": "UTEP",
        "home": "NIU",
        "awayScore": 20,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "UTEP",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "1-10 vs 0-11, close",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603912",
        "away": "UTEP",
        "home": "NIU",
        "awayScore": 21,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "UTEP",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "1-10 better than 0-11; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603912",
        "away": "UTEP",
        "home": "NIU",
        "awayScore": 21,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "UTEP",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "UTEP 1-10 edges winless host NIU 0-11.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603912",
        "away": "UTEP",
        "home": "NIU",
        "awayScore": 24,
        "homeScore": 14,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603921": {
    "openai": {
      "winner": "ODU",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "The records (ODU 3-8, S MISS 3-8) are close enough for home advantage to tip my pick to ODU.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603921",
        "away": "S MISS",
        "home": "ODU",
        "awayScore": 20,
        "homeScore": 23,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "ODU",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 3-8; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603921",
        "away": "S MISS",
        "home": "ODU",
        "awayScore": 21,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "ODU",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 3-8; home hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603921",
        "away": "S MISS",
        "home": "ODU",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "ODU",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Equal 3-8 records; ODU has the host venue.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603921",
        "away": "S MISS",
        "home": "ODU",
        "awayScore": 20,
        "homeScore": 23,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603932": {
    "openai": {
      "winner": "CLEM",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "CLEM brings the better record (7-4 vs. 6-5) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603932",
        "away": "S CAR",
        "home": "CLEM",
        "awayScore": 21,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "CLEM",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "7-4 home vs 6-5",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603932",
        "away": "S CAR",
        "home": "CLEM",
        "awayScore": 21,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "CLEM",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "7-4 better than 6-5; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603932",
        "away": "S CAR",
        "home": "CLEM",
        "awayScore": 24,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "CLEM",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Host CLEM 7-4 edges S CAR 6-5.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603932",
        "away": "S CAR",
        "home": "CLEM",
        "awayScore": 20,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603942": {
    "openai": {
      "winner": "JMU",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "JMU brings the better record (8-3 vs. 4-7) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603942",
        "away": "CO CAR",
        "home": "JMU",
        "awayScore": 20,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "JMU",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "8-3 home vs 4-7",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603942",
        "away": "CO CAR",
        "home": "JMU",
        "awayScore": 17,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "JMU",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "8-3 better than 4-7; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603942",
        "away": "CO CAR",
        "home": "JMU",
        "awayScore": 20,
        "homeScore": 35,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "JMU",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Host JMU 8-3 far exceeds CO CAR 4-7.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603942",
        "away": "CO CAR",
        "home": "JMU",
        "awayScore": 17,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6603955": {
    "openai": {
      "winner": "IND",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "IND brings the better record (9-2 vs. 3-8) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603955",
        "away": "PURDUE",
        "home": "IND",
        "awayScore": 17,
        "homeScore": 35,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "IND",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "9-2 home vs 3-8",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603955",
        "away": "PURDUE",
        "home": "IND",
        "awayScore": 14,
        "homeScore": 34,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "IND",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "9-2 better than 3-8; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603955",
        "away": "PURDUE",
        "home": "IND",
        "awayScore": 20,
        "homeScore": 35,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "IND",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "IND 9-2 is far better than PURDUE 3-8 and hosts.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603955",
        "away": "PURDUE",
        "home": "IND",
        "awayScore": 14,
        "homeScore": 35,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6603980": {
    "openai": {
      "winner": "HAWAII",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "HAWAII brings the better record (3-8 vs. 2-9) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603980",
        "away": "SAC ST",
        "home": "HAWAII",
        "awayScore": 17,
        "homeScore": 23,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "HAWAII",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "3-8 home vs 2-9",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603980",
        "away": "SAC ST",
        "home": "HAWAII",
        "awayScore": 20,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "HAWAII",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "3-8 better than 2-9; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603980",
        "away": "SAC ST",
        "home": "HAWAII",
        "awayScore": 20,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "HAWAII",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "HAWAII 3-8 is better than SAC ST 2-9 and hosts.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6603980",
        "away": "SAC ST",
        "home": "HAWAII",
        "awayScore": 17,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6604032": {
    "openai": {
      "winner": "TENN",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor TENN on the road: its 9-2 record outweighs the venue edge for VANDY (4-7).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604032",
        "away": "TENN",
        "home": "VANDY",
        "awayScore": 31,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "TENN",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "9-2 vs 4-7 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604032",
        "away": "TENN",
        "home": "VANDY",
        "awayScore": 31,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "TENN",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "9-2 better than 4-7; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604032",
        "away": "TENN",
        "home": "VANDY",
        "awayScore": 35,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "TENN",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "TENN 9-2 is far better than host VANDY 4-7.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604032",
        "away": "TENN",
        "home": "VANDY",
        "awayScore": 34,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6604036": {
    "openai": {
      "winner": "RUTGER",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "The records (RUTGER 3-8, MICHST 3-8) are close enough for home advantage to tip my pick to RUTGER.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604036",
        "away": "MICHST",
        "home": "RUTGER",
        "awayScore": 20,
        "homeScore": 23,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "RUTGER",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 3-8; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604036",
        "away": "MICHST",
        "home": "RUTGER",
        "awayScore": 20,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "RUTGER",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 3-8; home hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604036",
        "away": "MICHST",
        "home": "RUTGER",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "RUTGER",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "Equal 3-8 records; RUTGER has the host venue.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604036",
        "away": "MICHST",
        "home": "RUTGER",
        "awayScore": 17,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6604045": {
    "openai": {
      "winner": "HOU",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "HOU brings the better record (8-3 vs. 6-5) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604045",
        "away": "BAYLOR",
        "home": "HOU",
        "awayScore": 23,
        "homeScore": 30,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "HOU",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "8-3 home vs 6-5",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604045",
        "away": "BAYLOR",
        "home": "HOU",
        "awayScore": 24,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "HOU",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "8-3 better than 6-5; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604045",
        "away": "BAYLOR",
        "home": "HOU",
        "awayScore": 24,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "HOU",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "HOU 8-3 is better than BAYLOR 6-5 and hosts.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604045",
        "away": "BAYLOR",
        "home": "HOU",
        "awayScore": 20,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6604081": {
    "openai": {
      "winner": "JAX ST",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "Jacksonville St. has the better pregame record (8-3 vs. 6-5), enough for me to take the road team at Delaware Stadium.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604081",
        "away": "JAX ST",
        "home": "DEL",
        "awayScore": 28,
        "homeScore": 23,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "JAX ST",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Better record outweighs home field.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604081",
        "away": "JAX ST",
        "home": "DEL",
        "awayScore": 28,
        "homeScore": 24,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "JAX ST",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Away team has better win fraction",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604081",
        "away": "JAX ST",
        "home": "DEL",
        "awayScore": 30,
        "homeScore": 24,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "JAX ST",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "JAX ST 8-3 (.727) has a better record than home DEL 6-5 (.545).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604081",
        "away": "JAX ST",
        "home": "DEL",
        "awayScore": 31,
        "homeScore": 21,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "fbs-ncaa-6604091": {
    "openai": {
      "winner": "NW",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "The records (NW 6-5, ILL 6-5) are close enough for home advantage to tip my pick to NW.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604091",
        "away": "ILL",
        "home": "NW",
        "awayScore": 23,
        "homeScore": 26,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "NW",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 6-5; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604091",
        "away": "ILL",
        "home": "NW",
        "awayScore": 21,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "NW",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 6-5; home hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604091",
        "away": "ILL",
        "home": "NW",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "NW",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Equal 6-5 records; NW has the host venue.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604091",
        "away": "ILL",
        "home": "NW",
        "awayScore": 20,
        "homeScore": 23,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6604098": {
    "openai": {
      "winner": "LOUIS",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor LOUIS on the road: its 8-3 record outweighs the venue edge for UK (7-4).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604098",
        "away": "LOUIS",
        "home": "UK",
        "awayScore": 27,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "LOUIS",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "8-3 vs 7-4, close",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604098",
        "away": "LOUIS",
        "home": "UK",
        "awayScore": 27,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "LOUIS",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "8-3 better than 7-4; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604098",
        "away": "LOUIS",
        "home": "UK",
        "awayScore": 28,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "LOUIS",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "LOUIS 8-3 edges host UK 7-4 on overall record.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604098",
        "away": "LOUIS",
        "home": "UK",
        "awayScore": 28,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6604105": {
    "openai": {
      "winner": "UTAH",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "UTAH brings the better record (11-0 vs. 5-6) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604105",
        "away": "WVU",
        "home": "UTAH",
        "awayScore": 16,
        "homeScore": 35,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "UTAH",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "UTAH home; 11-0 vs 5-6",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604105",
        "away": "WVU",
        "home": "UTAH",
        "awayScore": 17,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "UTAH",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "UTAH 11-0 hosts WVU 5-6",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604105",
        "away": "WVU",
        "home": "UTAH",
        "awayScore": 20,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "UTAH",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "UTAH 11-0 has a far better record than WVU 5-6 and is at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604105",
        "away": "WVU",
        "home": "UTAH",
        "awayScore": 10,
        "homeScore": 38,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "fbs-ncaa-6604114": {
    "openai": {
      "winner": "SMU",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor SMU on the road: its 7-4 record outweighs the venue edge for STAN (6-5).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604114",
        "away": "SMU",
        "home": "STAN",
        "awayScore": 27,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "SMU",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "7-4 vs 6-5, close",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604114",
        "away": "SMU",
        "home": "STAN",
        "awayScore": 27,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "SMU",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "7-4 better than 6-5; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604114",
        "away": "SMU",
        "home": "STAN",
        "awayScore": 30,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "SMU",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "SMU 7-4 edges host STAN 6-5.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604114",
        "away": "SMU",
        "home": "STAN",
        "awayScore": 27,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6604125": {
    "openai": {
      "winner": "UCLA",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "UCLA brings the better record (10-1 vs. 8-3) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604125",
        "away": "USC",
        "home": "UCLA",
        "awayScore": 24,
        "homeScore": 30,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "UCLA",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "10-1 home vs 8-3",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604125",
        "away": "USC",
        "home": "UCLA",
        "awayScore": 24,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "UCLA",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "10-1 better than 8-3; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604125",
        "away": "USC",
        "home": "UCLA",
        "awayScore": 27,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "UCLA",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Host UCLA 10-1 exceeds USC 8-3.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604125",
        "away": "USC",
        "home": "UCLA",
        "awayScore": 21,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6604146": {
    "openai": {
      "winner": "N DAME",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor N DAME on the road: its 10-1 record outweighs the venue edge for SYR (5-6).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604146",
        "away": "N DAME",
        "home": "SYR",
        "awayScore": 34,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "N DAME",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "10-1 vs 5-6 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604146",
        "away": "N DAME",
        "home": "SYR",
        "awayScore": 34,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "N DAME",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "10-1 better than 5-6; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604146",
        "away": "N DAME",
        "home": "SYR",
        "awayScore": 35,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "N DAME",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "N DAME 10-1 far exceeds host SYR 5-6.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604146",
        "away": "N DAME",
        "home": "SYR",
        "awayScore": 35,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6604172": {
    "openai": {
      "winner": "KENSAW",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor KENSAW on the road: its 5-6 record outweighs the venue edge for W KY (4-7).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604172",
        "away": "KENSAW",
        "home": "W KY",
        "awayScore": 24,
        "homeScore": 23,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "KENSAW",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "5-6 vs 4-7, close",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604172",
        "away": "KENSAW",
        "home": "W KY",
        "awayScore": 24,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "KENSAW",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "5-6 better than 4-7; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604172",
        "away": "KENSAW",
        "home": "W KY",
        "awayScore": 27,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "KENSAW",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "KENSAW 5-6 edges host W KY 4-7.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604172",
        "away": "KENSAW",
        "home": "W KY",
        "awayScore": 27,
        "homeScore": 23,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6604187": {
    "openai": {
      "winner": "LIBRTY",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor LIBRTY on the road: its 10-1 record outweighs the venue edge for MO ST (4-7).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604187",
        "away": "LIBRTY",
        "home": "MO ST",
        "awayScore": 34,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "LIBRTY",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "10-1 vs 4-7 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604187",
        "away": "LIBRTY",
        "home": "MO ST",
        "awayScore": 34,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "LIBRTY",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "10-1 better than 4-7; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604187",
        "away": "LIBRTY",
        "home": "MO ST",
        "awayScore": 35,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "LIBRTY",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "LIBRTY 10-1 far exceeds host MO ST 4-7.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604187",
        "away": "LIBRTY",
        "home": "MO ST",
        "awayScore": 38,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6604195": {
    "openai": {
      "winner": "MIZZOU",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "The records (MIZZOU 7-4, OKLA 7-4) are close enough for home advantage to tip my pick to MIZZOU.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604195",
        "away": "OKLA",
        "home": "MIZZOU",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "MIZZOU",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 7-4; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604195",
        "away": "OKLA",
        "home": "MIZZOU",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "MIZZOU",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 7-4; home hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604195",
        "away": "OKLA",
        "home": "MIZZOU",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "MIZZOU",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "Equal 7-4 records; MIZZOU has the host venue.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604195",
        "away": "OKLA",
        "home": "MIZZOU",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6604240": {
    "openai": {
      "winner": "NAVY",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor NAVY on the road: its 4-6 record outweighs the venue edge for CHAR (1-10).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604240",
        "away": "NAVY",
        "home": "CHAR",
        "awayScore": 26,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "NAVY",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "4-6 vs 1-10 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604240",
        "away": "NAVY",
        "home": "CHAR",
        "awayScore": 28,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "NAVY",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "4-6 better than 1-10; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604240",
        "away": "NAVY",
        "home": "CHAR",
        "awayScore": 28,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "NAVY",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "NAVY 4-6 is much stronger than host CHAR 1-10.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604240",
        "away": "NAVY",
        "home": "CHAR",
        "awayScore": 28,
        "homeScore": 13,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6604258": {
    "openai": {
      "winner": "BYU",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "BYU brings the better record (9-2 vs. 6-5) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604258",
        "away": "CINCY",
        "home": "BYU",
        "awayScore": 21,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "BYU",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "9-2 home vs 6-5",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604258",
        "away": "CINCY",
        "home": "BYU",
        "awayScore": 20,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "BYU",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "9-2 better than 6-5; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604258",
        "away": "CINCY",
        "home": "BYU",
        "awayScore": 24,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "BYU",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Host BYU 9-2 exceeds CINCY 6-5.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604258",
        "away": "CINCY",
        "home": "BYU",
        "awayScore": 17,
        "homeScore": 34,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6604262": {
    "openai": {
      "winner": "TEXAS",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor TEXAS on the road: its 9-2 record outweighs the venue edge for TX A&M (4-7).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604262",
        "away": "TEXAS",
        "home": "TX A&M",
        "awayScore": 31,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "TEXAS",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "TEXAS 9-2 vs TX A&M 4-7",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604262",
        "away": "TEXAS",
        "home": "TX A&M",
        "awayScore": 30,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "grok": {
      "winner": "TEXAS",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "TEXAS 9-2 has a much better record than home TX A&M 4-7.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604262",
        "away": "TEXAS",
        "home": "TX A&M",
        "awayScore": 31,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "fbs-ncaa-6604299": {
    "openai": {
      "winner": "E CAR",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "The records (E CAR 7-4, FAU 7-4) are close enough for home advantage to tip my pick to E CAR.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604299",
        "away": "FAU",
        "home": "E CAR",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "E CAR",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 7-4; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604299",
        "away": "FAU",
        "home": "E CAR",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "E CAR",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 7-4; home hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604299",
        "away": "FAU",
        "home": "E CAR",
        "awayScore": 27,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "E CAR",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Equal 7-4 records; E CAR has the host venue.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604299",
        "away": "FAU",
        "home": "E CAR",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6604308": {
    "openai": {
      "winner": "OHIOST",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "Ohio St. brings the better pregame record (7-4 vs. 6-5) and a home floor at Ohio Stadium.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604308",
        "away": "MICH",
        "home": "OHIOST",
        "awayScore": 23,
        "homeScore": 27,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "OHIOST",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home field.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604308",
        "away": "MICH",
        "home": "OHIOST",
        "awayScore": 20,
        "homeScore": 27,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "OHIOST",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Home team has better win fraction",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604308",
        "away": "MICH",
        "home": "OHIOST",
        "awayScore": 20,
        "homeScore": 27,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "OHIOST",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "OHIOST 7-4 (.636) tops MICH 6-5 (.545) and hosts at Ohio Stadium.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604308",
        "away": "MICH",
        "home": "OHIOST",
        "awayScore": 24,
        "homeScore": 31,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "fbs-ncaa-6604313": {
    "openai": {
      "winner": "MIAMI",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "MIAMI brings the better record (10-1 vs. 5-6) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604313",
        "away": "BC",
        "home": "MIAMI",
        "awayScore": 17,
        "homeScore": 34,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "MIAMI",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "10-1 home vs 5-6",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604313",
        "away": "BC",
        "home": "MIAMI",
        "awayScore": 14,
        "homeScore": 34,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "MIAMI",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "10-1 better than 5-6; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604313",
        "away": "BC",
        "home": "MIAMI",
        "awayScore": 17,
        "homeScore": 35,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "MIAMI",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Host MIAMI 10-1 dominates BC 5-6.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6604313",
        "away": "BC",
        "home": "MIAMI",
        "awayScore": 17,
        "homeScore": 34,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6640405": {
    "openai": {
      "winner": "UNC",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "The records (UNC 5-6, NC ST 5-6) are close enough for home advantage to tip my pick to UNC.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640405",
        "away": "NC ST",
        "home": "UNC",
        "awayScore": 21,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "UNC",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 5-6; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640405",
        "away": "NC ST",
        "home": "UNC",
        "awayScore": 21,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "UNC",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 5-6; home hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640405",
        "away": "NC ST",
        "home": "UNC",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "UNC",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Equal 5-6 records; UNC has the host venue.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640405",
        "away": "NC ST",
        "home": "UNC",
        "awayScore": 21,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6640474": {
    "openai": {
      "winner": "MIDTEN",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "Middle Tenn. brings the better pregame record (6-5 vs. 3-8) and a home floor at Johnny \"Red\" Floyd Stadium.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640474",
        "away": "NM ST",
        "home": "MIDTEN",
        "awayScore": 17,
        "homeScore": 28,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "MIDTEN",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Much better record and home field.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640474",
        "away": "NM ST",
        "home": "MIDTEN",
        "awayScore": 17,
        "homeScore": 28,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "MIDTEN",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Home team has better win fraction",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640474",
        "away": "NM ST",
        "home": "MIDTEN",
        "awayScore": 17,
        "homeScore": 31,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "MIDTEN",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "MIDTEN 6-5 (.545) is well ahead of NM ST 3-8 (.273) and is at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640474",
        "away": "NM ST",
        "home": "MIDTEN",
        "awayScore": 14,
        "homeScore": 31,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "fbs-ncaa-6640496": {
    "openai": {
      "winner": "UNLV",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "UNLV brings the better record (7-4 vs. 5-6) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640496",
        "away": "NEVADA",
        "home": "UNLV",
        "awayScore": 21,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "UNLV",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "7-4 home vs 5-6",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640496",
        "away": "NEVADA",
        "home": "UNLV",
        "awayScore": 21,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "UNLV",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "7-4 better than 5-6; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640496",
        "away": "NEVADA",
        "home": "UNLV",
        "awayScore": 24,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "UNLV",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "UNLV 7-4 is better than NEVADA 5-6 and hosts.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640496",
        "away": "NEVADA",
        "home": "UNLV",
        "awayScore": 20,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6640622": {
    "openai": {
      "winner": "UGA",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "UGA brings the better record (10-1 vs. 3-8) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640622",
        "away": "GATECH",
        "home": "UGA",
        "awayScore": 14,
        "homeScore": 38,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "UGA",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "10-1 home vs 3-8",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640622",
        "away": "GATECH",
        "home": "UGA",
        "awayScore": 13,
        "homeScore": 35,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "UGA",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "10-1 better than 3-8; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640622",
        "away": "GATECH",
        "home": "UGA",
        "awayScore": 17,
        "homeScore": 38,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "UGA",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Host UGA 10-1 far exceeds GATECH 3-8.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640622",
        "away": "GATECH",
        "home": "UGA",
        "awayScore": 10,
        "homeScore": 38,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6640732": {
    "openai": {
      "winner": "WYO",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "WYO brings the better record (7-4 vs. 6-5) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640732",
        "away": "UCONN",
        "home": "WYO",
        "awayScore": 21,
        "homeScore": 26,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "WYO",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "7-4 home vs 6-5",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640732",
        "away": "UCONN",
        "home": "WYO",
        "awayScore": 21,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "WYO",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "7-4 better than 6-5; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640732",
        "away": "UCONN",
        "home": "WYO",
        "awayScore": 24,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "WYO",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Host WYO 7-4 has the better record over UCONN 6-5.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640732",
        "away": "UCONN",
        "home": "WYO",
        "awayScore": 20,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6640736": {
    "openai": {
      "winner": "PITT",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor PITT on the road: its 6-5 record outweighs the venue edge for CAL (3-8).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640736",
        "away": "PITT",
        "home": "CAL",
        "awayScore": 27,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "PITT",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "6-5 vs 3-8 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640736",
        "away": "PITT",
        "home": "CAL",
        "awayScore": 27,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "PITT",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "6-5 better than 3-8; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640736",
        "away": "PITT",
        "home": "CAL",
        "awayScore": 30,
        "homeScore": 21,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "PITT",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "PITT 6-5 is better than host CAL 3-8.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640736",
        "away": "PITT",
        "home": "CAL",
        "awayScore": 28,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6640744": {
    "openai": {
      "winner": "ALA",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "ALA brings the better record (9-2 vs. 7-4) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640744",
        "away": "AUBURN",
        "home": "ALA",
        "awayScore": 23,
        "homeScore": 30,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "ALA",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "9-2 home vs 7-4",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640744",
        "away": "AUBURN",
        "home": "ALA",
        "awayScore": 20,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "ALA",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "9-2 better than 7-4; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640744",
        "away": "AUBURN",
        "home": "ALA",
        "awayScore": 24,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "ALA",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "ALA 9-2 is better than AUBURN 7-4 and hosts.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640744",
        "away": "AUBURN",
        "home": "ALA",
        "awayScore": 17,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6640755": {
    "openai": {
      "winner": "OREGN",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "OREGN brings the better record (8-3 vs. 7-4) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640755",
        "away": "WASH",
        "home": "OREGN",
        "awayScore": 24,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "OREGN",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "8-3 home vs 7-4",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640755",
        "away": "WASH",
        "home": "OREGN",
        "awayScore": 24,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "OREGN",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "8-3 better than 7-4; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640755",
        "away": "WASH",
        "home": "OREGN",
        "awayScore": 24,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "OREGN",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "OREGN 8-3 is better than WASH 7-4 and hosts.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640755",
        "away": "WASH",
        "home": "OREGN",
        "awayScore": 21,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6640759": {
    "openai": {
      "winner": "ARK ST",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "The records (ARK ST 4-7, TROY 4-7) are close enough for home advantage to tip my pick to ARK ST.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640759",
        "away": "TROY",
        "home": "ARK ST",
        "awayScore": 23,
        "homeScore": 26,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "ARK ST",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 4-7; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640759",
        "away": "TROY",
        "home": "ARK ST",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "ARK ST",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 4-7; home hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640759",
        "away": "TROY",
        "home": "ARK ST",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "ARK ST",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Equal 4-7 records; ARK ST has the host venue.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640759",
        "away": "TROY",
        "home": "ARK ST",
        "awayScore": 21,
        "homeScore": 24,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "fbs-ncaa-6640763": {
    "openai": {
      "winner": "ARIZ",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "ARIZ brings the better record (8-3 vs. 6-5) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640763",
        "away": "AZ ST",
        "home": "ARIZ",
        "awayScore": 23,
        "homeScore": 30,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "ARIZ",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "8-3 home vs 6-5",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640763",
        "away": "AZ ST",
        "home": "ARIZ",
        "awayScore": 24,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "ARIZ",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "8-3 better than 6-5; home hosts",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640763",
        "away": "AZ ST",
        "home": "ARIZ",
        "awayScore": 24,
        "homeScore": 31,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "ARIZ",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "ARIZ 8-3 is better than AZ ST 6-5 and hosts.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6640763",
        "away": "AZ ST",
        "home": "ARIZ",
        "awayScore": 17,
        "homeScore": 28,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6679542": {
    "openai": {
      "winner": "BOISE",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor BOISE on the road: its 9-2 record outweighs the venue edge for CO ST (3-8).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679542",
        "away": "BOISE",
        "home": "CO ST",
        "awayScore": 34,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "BOISE",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "9-2 vs 3-8 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679542",
        "away": "BOISE",
        "home": "CO ST",
        "awayScore": 34,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "BOISE",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "9-2 better than 3-8; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679542",
        "away": "BOISE",
        "home": "CO ST",
        "awayScore": 35,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "BOISE",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "BOISE 9-2 is far better than host CO ST 3-8.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679542",
        "away": "BOISE",
        "home": "CO ST",
        "awayScore": 38,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6679543": {
    "openai": {
      "winner": "FRESNO",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "The records (FRESNO 6-5, ORE ST 6-5) are close enough for home advantage to tip my pick to FRESNO.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679543",
        "away": "ORE ST",
        "home": "FRESNO",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "FRESNO",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 6-5; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679543",
        "away": "ORE ST",
        "home": "FRESNO",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "FRESNO",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 6-5; home hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679543",
        "away": "ORE ST",
        "home": "FRESNO",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "FRESNO",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "Equal 6-5 records; FRESNO has the host venue.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679543",
        "away": "ORE ST",
        "home": "FRESNO",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6679544": {
    "openai": {
      "winner": "SDSU",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor SDSU on the road: its 6-5 record outweighs the venue edge for WASHST (2-9).",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679544",
        "away": "SDSU",
        "home": "WASHST",
        "awayScore": 30,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "SDSU",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "6-5 vs 2-9 records",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679544",
        "away": "SDSU",
        "home": "WASHST",
        "awayScore": 27,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "SDSU",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "6-5 better than 2-9; away pick",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679544",
        "away": "SDSU",
        "home": "WASHST",
        "awayScore": 31,
        "homeScore": 20,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "SDSU",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "SDSU 6-5 is better than host WASHST 2-9.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679544",
        "away": "SDSU",
        "home": "WASHST",
        "awayScore": 31,
        "homeScore": 17,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "fbs-ncaa-6679552": {
    "openai": {
      "winner": "TX ST",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "Texas St. has the better pregame record (7-4 vs. 4-7), enough for me to take the road team at Maverik Stadium.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679552",
        "away": "TX ST",
        "home": "UT ST",
        "awayScore": 27,
        "homeScore": 21,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "TX ST",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Much better record outweighs home field.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679552",
        "away": "TX ST",
        "home": "UT ST",
        "awayScore": 31,
        "homeScore": 24,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "TX ST",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Away team has better win fraction",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679552",
        "away": "TX ST",
        "home": "UT ST",
        "awayScore": 31,
        "homeScore": 23,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "TX ST",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "TX ST 7-4 (.636) beats UT ST 4-7 (.364) overall despite Utah State hosting.",
      "scoreForecast": {
        "fixtureId": "fbs-ncaa-6679552",
        "away": "TX ST",
        "home": "UT ST",
        "awayScore": 34,
        "homeScore": 20,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "nba-espn-401910046": {
    "openai": {
      "winner": "WSH",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "With WSH at 7-12 and ORL at 7-10, I give the home floor to WSH in a close matchup.",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910046",
        "away": "ORL",
        "home": "WSH",
        "awayScore": 109,
        "homeScore": 111,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "ORL",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "7-10 vs 7-12, close",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910046",
        "away": "ORL",
        "home": "WSH",
        "awayScore": 112,
        "homeScore": 109,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "ORL",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "7-10 better than 7-12; away pick",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910046",
        "away": "ORL",
        "home": "WSH",
        "awayScore": 112,
        "homeScore": 105,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "ORL",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "ORL 7-10 has a better win rate than host WSH 7-12.",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910046",
        "away": "ORL",
        "home": "WSH",
        "awayScore": 112,
        "homeScore": 105,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nba-espn-401910047": {
    "openai": {
      "winner": "CHA",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "With CHA at 4-13 and BKN at 4-13, I give the home floor to CHA in a close matchup.",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910047",
        "away": "BKN",
        "home": "CHA",
        "awayScore": 108,
        "homeScore": 112,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "CHA",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 4-13; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910047",
        "away": "BKN",
        "home": "CHA",
        "awayScore": 108,
        "homeScore": 111,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "CHA",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 4-13; home hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910047",
        "away": "BKN",
        "home": "CHA",
        "awayScore": 108,
        "homeScore": 112,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "CHA",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "Equal 4-13 records; CHA has the host venue.",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910047",
        "away": "BKN",
        "home": "CHA",
        "awayScore": 108,
        "homeScore": 114,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nba-espn-401910048": {
    "openai": {
      "winner": "CHI",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "With CHI at 6-12 and IND at 6-12, I give the home floor to CHI in a close matchup.",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910048",
        "away": "IND",
        "home": "CHI",
        "awayScore": 107,
        "homeScore": 111,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "CHI",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Equal 6-12; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910048",
        "away": "IND",
        "home": "CHI",
        "awayScore": 110,
        "homeScore": 113,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "CHI",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 6-12; home hosts; uncertain",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910048",
        "away": "IND",
        "home": "CHI",
        "awayScore": 108,
        "homeScore": 112,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "CHI",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "Equal 6-12 records; CHI has the host venue.",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910048",
        "away": "IND",
        "home": "CHI",
        "awayScore": 108,
        "homeScore": 115,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nba-espn-401910049": {
    "openai": {
      "winner": "OKC",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor OKC on the road: its 10-9 record outweighs the venue edge for MIL (2-17).",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910049",
        "away": "OKC",
        "home": "MIL",
        "awayScore": 118,
        "homeScore": 103,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "OKC",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "10-9 vs 2-17 records",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910049",
        "away": "OKC",
        "home": "MIL",
        "awayScore": 116,
        "homeScore": 105,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "OKC",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "10-9 better than 2-17; away pick",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910049",
        "away": "OKC",
        "home": "MIL",
        "awayScore": 118,
        "homeScore": 102,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "OKC",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "OKC 10-9 is far better than host MIL 2-17.",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910049",
        "away": "OKC",
        "home": "MIL",
        "awayScore": 121,
        "homeScore": 104,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nba-espn-401910050": {
    "openai": {
      "winner": "HOU",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "With HOU at 14-5 and PHI at 15-4, I give the home floor to HOU in a close matchup.",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910050",
        "away": "PHI",
        "home": "HOU",
        "awayScore": 114,
        "homeScore": 116,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "HOU",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "15-4 vs 14-5; home, close",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910050",
        "away": "PHI",
        "home": "HOU",
        "awayScore": 112,
        "homeScore": 114,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "PHI",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "15-4 better than 14-5; away; close",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910050",
        "away": "PHI",
        "home": "HOU",
        "awayScore": 115,
        "homeScore": 108,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "PHI",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "PHI 15-4 has a better win rate than host HOU 14-5.",
      "scoreForecast": {
        "fixtureId": "nba-espn-401910050",
        "away": "PHI",
        "home": "HOU",
        "awayScore": 118,
        "homeScore": 112,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "ncaam-ncaa-6649127": {
    "openai": {
      "winner": "CSFULL",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "Cal St. Fullerton brings the better pregame record (3-2 vs. 2-5) and a home floor at Titan Gym.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649127",
        "away": "WEB ST",
        "home": "CSFULL",
        "awayScore": 66,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "CSFULL",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649127",
        "away": "WEB ST",
        "home": "CSFULL",
        "awayScore": 63,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "CSFULL",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Home team has better win fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649127",
        "away": "WEB ST",
        "home": "CSFULL",
        "awayScore": 66,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "CSFULL",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "CSFULL 3-2 (.600) outranks WEB ST 2-5 (.286) and is at home.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649127",
        "away": "WEB ST",
        "home": "CSFULL",
        "awayScore": 58,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6649197": {
    "openai": {
      "winner": "MCNEES",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "McNeese has the better pregame record (2-2 vs. 2-4), enough for me to take the road team at Cajundome.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649197",
        "away": "MCNEES",
        "home": "LA",
        "awayScore": 73,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "LA",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Close records, home court edge",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649197",
        "away": "MCNEES",
        "home": "LA",
        "awayScore": 68,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "MCNEES",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "MCNEES better record despite away",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649197",
        "away": "MCNEES",
        "home": "LA",
        "awayScore": 74,
        "homeScore": 68,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "MCNEES",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "MCNEES 2-2 (50%) above LA 2-4 (33.3%) despite LA's Cajundome.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649197",
        "away": "MCNEES",
        "home": "LA",
        "awayScore": 72,
        "homeScore": 65,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6649412": {
    "openai": {
      "winner": "MORGAN",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Morgan St. brings the better pregame record (4-4 vs. 2-5) and a home floor at Hill Field House.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649412",
        "away": "MANHAT",
        "home": "MORGAN",
        "awayScore": 68,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "MORGAN",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649412",
        "away": "MANHAT",
        "home": "MORGAN",
        "awayScore": 68,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "MORGAN",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "MORGAN better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649412",
        "away": "MANHAT",
        "home": "MORGAN",
        "awayScore": 66,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "MORGAN",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "MORGAN 4-4 (50%) clearly ahead of MANHAT 2-5 (28.6%) at MORGAN's Hill Field House.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649412",
        "away": "MANHAT",
        "home": "MORGAN",
        "awayScore": 62,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6649518": {
    "openai": {
      "winner": "NC CEN",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "N.C. Central has the better pregame record (2-5 vs. 1-6), enough for me to take the road team at Paul Porter Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649518",
        "away": "NC CEN",
        "home": "G WEBB",
        "awayScore": 67,
        "homeScore": 65,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "G WEBB",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Similar records, home court edge",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649518",
        "away": "NC CEN",
        "home": "G WEBB",
        "awayScore": 68,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "NC CEN",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "NC CEN better record despite away",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649518",
        "away": "NC CEN",
        "home": "G WEBB",
        "awayScore": 69,
        "homeScore": 66,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "NC CEN",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "NC CEN 2-5 (28.6%) beats G WEBB 1-6 (14.3%) despite G WEBB's Paul Porter Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649518",
        "away": "NC CEN",
        "home": "G WEBB",
        "awayScore": 71,
        "homeScore": 63,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6649662": {
    "openai": {
      "winner": "ARMY",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Army West Point brings the better pregame record (3-5 vs. 2-6) and a home floor at Christl Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649662",
        "away": "RIDER",
        "home": "ARMY",
        "awayScore": 67,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "ARMY",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Slightly better record, home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649662",
        "away": "RIDER",
        "home": "ARMY",
        "awayScore": 64,
        "homeScore": 69,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "ARMY",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "ARMY better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649662",
        "away": "RIDER",
        "home": "ARMY",
        "awayScore": 65,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "ARMY",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "ARMY 3-5 (37.5%) over RIDER 2-6 (25%) at ARMY's Christl Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649662",
        "away": "RIDER",
        "home": "ARMY",
        "awayScore": 62,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6649996": {
    "openai": {
      "winner": "FURMAN",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Furman brings the better pregame record (7-1 vs. 3-3) and a home floor at Timmons Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649996",
        "away": "A PEAY",
        "home": "FURMAN",
        "awayScore": 67,
        "homeScore": 81,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "FURMAN",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649996",
        "away": "A PEAY",
        "home": "FURMAN",
        "awayScore": 66,
        "homeScore": 77,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "FURMAN",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "FURMAN better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649996",
        "away": "A PEAY",
        "home": "FURMAN",
        "awayScore": 65,
        "homeScore": 79,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "FURMAN",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "FURMAN 7-1 (87.5%) far above A PEAY 3-3 (50%) at FURMAN's Timmons Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649996",
        "away": "A PEAY",
        "home": "FURMAN",
        "awayScore": 62,
        "homeScore": 79,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6650132": {
    "openai": {
      "winner": "STJOES",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Saint Joseph's has the better pregame record (6-1 vs. 1-5), enough for me to take the road team at Hackensack Meridian Athletic Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650132",
        "away": "STJOES",
        "home": "MONMTH",
        "awayScore": 79,
        "homeScore": 67,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "STJOES",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Much better overall record",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650132",
        "away": "STJOES",
        "home": "MONMTH",
        "awayScore": 76,
        "homeScore": 64,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "STJOES",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "STJOES better record despite away",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650132",
        "away": "STJOES",
        "home": "MONMTH",
        "awayScore": 78,
        "homeScore": 63,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "STJOES",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "STJOES 6-1 (85.7%) far above MONMTH 1-5 (16.7%) despite MONMTH's Hackensack Meridian Athletic Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650132",
        "away": "STJOES",
        "home": "MONMTH",
        "awayScore": 78,
        "homeScore": 61,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6650565": {
    "openai": {
      "winner": "AIRFOR",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Air Force brings the better pregame record (4-3 vs. 3-5) and a home floor at Clune Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650565",
        "away": "BROWN",
        "home": "AIRFOR",
        "awayScore": 67,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "AIRFOR",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650565",
        "away": "BROWN",
        "home": "AIRFOR",
        "awayScore": 63,
        "homeScore": 67,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "AIRFOR",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "AIRFOR better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650565",
        "away": "BROWN",
        "home": "AIRFOR",
        "awayScore": 68,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "AIRFOR",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "AIRFOR 4-3 (57.1%) over BROWN 3-5 (37.5%) at AIRFOR's Clune Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650565",
        "away": "BROWN",
        "home": "AIRFOR",
        "awayScore": 63,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6650809": {
    "openai": {
      "winner": "BUFF",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "BUFF has the better pregame record (3-3 vs. 3-4); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650809",
        "away": "BUFF",
        "home": "TOWSON",
        "awayScore": 72,
        "homeScore": 70,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "BUFF",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "3-3 vs 3-4, neutral, close",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650809",
        "away": "BUFF",
        "home": "TOWSON",
        "awayScore": 70,
        "homeScore": 68,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "BUFF",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "3-3 better than 3-4; neutral site",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650809",
        "away": "BUFF",
        "home": "TOWSON",
        "awayScore": 72,
        "homeScore": 68,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "BUFF",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Neutral site; BUFF 3-3 edges TOWSON 3-4.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650809",
        "away": "BUFF",
        "home": "TOWSON",
        "awayScore": 71,
        "homeScore": 67,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "ncaam-ncaa-6650821": {
    "openai": {
      "winner": "HIGHPT",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "High Point brings the better pregame record (7-0 vs. 5-2) and a home floor at Qubein Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650821",
        "away": "CITDEL",
        "home": "HIGHPT",
        "awayScore": 70,
        "homeScore": 83,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "HIGHPT",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Unbeaten home team",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650821",
        "away": "CITDEL",
        "home": "HIGHPT",
        "awayScore": 70,
        "homeScore": 79,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "HIGHPT",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "HIGHPT better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650821",
        "away": "CITDEL",
        "home": "HIGHPT",
        "awayScore": 64,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "HIGHPT",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "HIGHPT 7-0 (100%) dominates CITDEL 5-2 (71.4%) at HIGHPT's Qubein Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650821",
        "away": "CITDEL",
        "home": "HIGHPT",
        "awayScore": 68,
        "homeScore": 81,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6651013": {
    "openai": {
      "winner": "IPFW",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Purdue Fort Wayne brings the better pregame record (5-2 vs. 5-3) and a home floor at Memorial Coliseum (IN).",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651013",
        "away": "WOFFRD",
        "home": "IPFW",
        "awayScore": 71,
        "homeScore": 77,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "IPFW",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Slightly better record, home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651013",
        "away": "WOFFRD",
        "home": "IPFW",
        "awayScore": 72,
        "homeScore": 77,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "grok": {
      "winner": "IPFW",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "IPFW 5-2 (71.4%) over WOFFRD 5-3 (62.5%) at IPFW's Memorial Coliseum (IN).",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651013",
        "away": "WOFFRD",
        "home": "IPFW",
        "awayScore": 66,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6651454": {
    "openai": {
      "winner": "NC ST",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "NC State brings the better pregame record (6-1 vs. 3-4) and a home floor at Lenovo Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651454",
        "away": "ELON",
        "home": "NC ST",
        "awayScore": 66,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "NC ST",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651454",
        "away": "ELON",
        "home": "NC ST",
        "awayScore": 66,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "NC ST",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "NC ST better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651454",
        "away": "ELON",
        "home": "NC ST",
        "awayScore": 62,
        "homeScore": 78,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "NC ST",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "NC ST 6-1 (85.7%) far above ELON 3-4 (42.9%) at NC ST's Lenovo Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651454",
        "away": "ELON",
        "home": "NC ST",
        "awayScore": 64,
        "homeScore": 79,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6651636": {
    "openai": {
      "winner": "UNC",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "UNC has the better pregame record (5-1 vs. 4-2); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651636",
        "away": "UNC",
        "home": "WVU",
        "awayScore": 78,
        "homeScore": 73,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "UNC",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "Neutral; close, UNC 5-1 vs 4-2",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651636",
        "away": "UNC",
        "home": "WVU",
        "awayScore": 74,
        "homeScore": 71,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "UNC",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "UNC 5-1 versus WVU 4-2; neutral",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651636",
        "away": "UNC",
        "home": "WVU",
        "awayScore": 74,
        "homeScore": 71,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "UNC",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "Neutral site; UNC 5-1 has a better win rate than WVU 4-2.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651636",
        "away": "UNC",
        "home": "WVU",
        "awayScore": 75,
        "homeScore": 68,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "ncaam-ncaa-6651722": {
    "openai": {
      "winner": "MINN",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "MINN has the better pregame record (7-0 vs. 5-2); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651722",
        "away": "CAL",
        "home": "MINN",
        "awayScore": 71,
        "homeScore": 80,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "MINN",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "7-0 vs 5-2, neutral",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651722",
        "away": "CAL",
        "home": "MINN",
        "awayScore": 68,
        "homeScore": 72,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "MINN",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "7-0 better than 5-2; neutral site",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651722",
        "away": "CAL",
        "home": "MINN",
        "awayScore": 68,
        "homeScore": 76,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "MINN",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "MINN 7-0 is better than CAL 5-2 at a neutral site.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651722",
        "away": "CAL",
        "home": "MINN",
        "awayScore": 68,
        "homeScore": 79,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "ncaam-ncaa-6651951": {
    "openai": {
      "winner": "SDAKST",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "At a neutral venue, I favor South Dakota St. on its better pregame record (5-2 vs. South Alabama at 5-5).",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651951",
        "away": "S ALA",
        "home": "SDAKST",
        "awayScore": 69,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "SDAKST",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Higher win fraction at neutral site.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651951",
        "away": "S ALA",
        "home": "SDAKST",
        "awayScore": 68,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "SDAKST",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Neutral site; designated home has better fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651951",
        "away": "S ALA",
        "home": "SDAKST",
        "awayScore": 70,
        "homeScore": 77,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "SDAKST",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "Neutral site: SDAKST 5-2 (.714) has a better record than S ALA 5-5 (.500).",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651951",
        "away": "S ALA",
        "home": "SDAKST",
        "awayScore": 66,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6652012": {
    "openai": {
      "winner": "STONY",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Stony Brook brings the better pregame record (4-2 vs. 4-3) and a home floor at Stony Brook Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652012",
        "away": "DEL",
        "home": "STONY",
        "awayScore": 70,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "STONY",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Slightly better record, home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652012",
        "away": "DEL",
        "home": "STONY",
        "awayScore": 67,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "grok": {
      "winner": "STONY",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "STONY 4-2 (66.7%) over DEL 4-3 (57.1%) at STONY's Stony Brook Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652012",
        "away": "DEL",
        "home": "STONY",
        "awayScore": 67,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6652188": {
    "openai": {
      "winner": "DREXEL",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Drexel has the better pregame record (3-3 vs. 2-4), enough for me to take the road team at Knott Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652188",
        "away": "DREXEL",
        "home": "MTSTMY",
        "awayScore": 74,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "MTSTMY",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Close records, home court edge",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652188",
        "away": "DREXEL",
        "home": "MTSTMY",
        "awayScore": 65,
        "homeScore": 67,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "DREXEL",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "DREXEL better record despite away",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652188",
        "away": "DREXEL",
        "home": "MTSTMY",
        "awayScore": 70,
        "homeScore": 67,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "DREXEL",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "DREXEL 3-3 (50%) above MTSTMY 2-4 (33.3%) despite MTSTMY's Knott Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652188",
        "away": "DREXEL",
        "home": "MTSTMY",
        "awayScore": 71,
        "homeScore": 64,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6652247": {
    "openai": {
      "winner": "GATECH",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "Georgia Tech brings the better pregame record (5-2 vs. 0-8) and a home floor at McCamish Pavilion.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652247",
        "away": "ALCORN",
        "home": "GATECH",
        "awayScore": 60,
        "homeScore": 82,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "grok": {
      "winner": "GATECH",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "GATECH 5-2 (.714) far exceeds ALCORN 0-8 and hosts at McCamish Pavilion.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652247",
        "away": "ALCORN",
        "home": "GATECH",
        "awayScore": 52,
        "homeScore": 78,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6652301": {
    "openai": {
      "winner": "N IOWA",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "UNI brings the better pregame record (3-5 vs. 2-5) and a home floor at McLeod Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652301",
        "away": "ROBMOR",
        "home": "N IOWA",
        "awayScore": 66,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "N IOWA",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652301",
        "away": "ROBMOR",
        "home": "N IOWA",
        "awayScore": 62,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "N IOWA",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "N IOWA better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652301",
        "away": "ROBMOR",
        "home": "N IOWA",
        "awayScore": 60,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "N IOWA",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "N IOWA 3-5 (37.5%) above ROBMOR 2-5 (28.6%) at N IOWA's McLeod Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652301",
        "away": "ROBMOR",
        "home": "N IOWA",
        "awayScore": 61,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6652329": {
    "openai": {
      "winner": "NIU",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "NIU has the better pregame record (5-3 vs. 2-6), enough for me to take the road team at Groniger Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652329",
        "away": "NIU",
        "home": "E ILL",
        "awayScore": 76,
        "homeScore": 67,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "NIU",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Far better record despite road game.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652329",
        "away": "NIU",
        "home": "E ILL",
        "awayScore": 72,
        "homeScore": 65,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "NIU",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Away team has much better win fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652329",
        "away": "NIU",
        "home": "E ILL",
        "awayScore": 78,
        "homeScore": 65,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "NIU",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "NIU 5-3 (.625) is clearly ahead of home E ILL 2-6 (.250).",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652329",
        "away": "NIU",
        "home": "E ILL",
        "awayScore": 74,
        "homeScore": 61,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6652377": {
    "openai": {
      "winner": "N DAME",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Notre Dame brings the better pregame record (7-1 vs. 3-4) and a home floor at Purcell Pavilion.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652377",
        "away": "STONEH",
        "home": "N DAME",
        "awayScore": 66,
        "homeScore": 81,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "N DAME",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652377",
        "away": "STONEH",
        "home": "N DAME",
        "awayScore": 62,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "N DAME",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "N DAME better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652377",
        "away": "STONEH",
        "home": "N DAME",
        "awayScore": 59,
        "homeScore": 82,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "N DAME",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "N DAME 7-1 (87.5%) far above STONEH 3-4 (42.9%) at N DAME's Purcell Pavilion.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652377",
        "away": "STONEH",
        "home": "N DAME",
        "awayScore": 61,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6652403": {
    "openai": {
      "winner": "BALLST",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "Ball St. has the better pregame record (2-4 vs. 2-6), enough for me to take the road team at Liberty Arena (IN).",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652403",
        "away": "BALLST",
        "home": "S IND",
        "awayScore": 69,
        "homeScore": 67,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "BALLST",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Better win fraction outweighs home edge.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652403",
        "away": "BALLST",
        "home": "S IND",
        "awayScore": 70,
        "homeScore": 67,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "BALLST",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Away team has better win fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652403",
        "away": "BALLST",
        "home": "S IND",
        "awayScore": 72,
        "homeScore": 68,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "BALLST",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "BALLST 2-4 (.333) has a better overall mark than home S IND 2-6 (.250).",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652403",
        "away": "BALLST",
        "home": "S IND",
        "awayScore": 72,
        "homeScore": 65,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6652488": {
    "openai": {
      "winner": "UNCW",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "UNCW brings the better pregame record (7-1 vs. 5-3) and a home floor at Trask Coliseum.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652488",
        "away": "LIBRTY",
        "home": "UNCW",
        "awayScore": 73,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "UNCW",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652488",
        "away": "LIBRTY",
        "home": "UNCW",
        "awayScore": 68,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "UNCW",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "UNCW better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652488",
        "away": "LIBRTY",
        "home": "UNCW",
        "awayScore": 70,
        "homeScore": 77,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "UNCW",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "UNCW 7-1 (87.5%) above LIBRTY 5-3 (62.5%) at UNCW's Trask Coliseum.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652488",
        "away": "LIBRTY",
        "home": "UNCW",
        "awayScore": 67,
        "homeScore": 78,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6652729": {
    "openai": {
      "winner": "IOWA",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Iowa brings the better pregame record (4-2 vs. 2-5) and a home floor at Carver-Hawkeye Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652729",
        "away": "PV A&M",
        "home": "IOWA",
        "awayScore": 64,
        "homeScore": 79,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "IOWA",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652729",
        "away": "PV A&M",
        "home": "IOWA",
        "awayScore": 60,
        "homeScore": 82,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "IOWA",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "IOWA better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652729",
        "away": "PV A&M",
        "home": "IOWA",
        "awayScore": 58,
        "homeScore": 82,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "IOWA",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "IOWA 4-2 (66.7%) well above PV A&M 2-5 (28.6%) at IOWA's Carver-Hawkeye Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652729",
        "away": "PV A&M",
        "home": "IOWA",
        "awayScore": 58,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6652787": {
    "openai": {
      "winner": "BRAD",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Bradley brings the better pregame record (3-4 vs. 2-6) and a home floor at Carver Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652787",
        "away": "CHI ST",
        "home": "BRAD",
        "awayScore": 65,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "BRAD",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652787",
        "away": "CHI ST",
        "home": "BRAD",
        "awayScore": 63,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "BRAD",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "BRAD better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652787",
        "away": "CHI ST",
        "home": "BRAD",
        "awayScore": 64,
        "homeScore": 69,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "BRAD",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "BRAD 3-4 (42.9%) over CHI ST 2-6 (25%) at BRAD's Carver Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652787",
        "away": "CHI ST",
        "home": "BRAD",
        "awayScore": 60,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6652793": {
    "openai": {
      "winner": "CHAT",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Chattanooga brings the better pregame record (4-3 vs. 3-4) and a home floor at McKenzie Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652793",
        "away": "TROY",
        "home": "CHAT",
        "awayScore": 70,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "CHAT",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Slightly better record, home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652793",
        "away": "TROY",
        "home": "CHAT",
        "awayScore": 70,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "CHAT",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "CHAT better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652793",
        "away": "TROY",
        "home": "CHAT",
        "awayScore": 65,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "CHAT",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "CHAT 4-3 (57.1%) ahead of TROY 3-4 (42.9%) at CHAT's McKenzie Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652793",
        "away": "TROY",
        "home": "CHAT",
        "awayScore": 65,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6652886": {
    "openai": {
      "winner": "UNC A",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Ga. Southern has the better pregame record (3-5 vs. 2-6), but the gap is small enough for UNC Asheville's home floor at Kimmel Arena to tip a close call.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652886",
        "away": "GA SOU",
        "home": "UNC A",
        "awayScore": 71,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "UNC A",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Close records, home court edge",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652886",
        "away": "GA SOU",
        "home": "UNC A",
        "awayScore": 70,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "grok": {
      "winner": "GA SOU",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "GA SOU 3-5 (37.5%) beats UNC A 2-6 (25%) despite UNC A's Kimmel Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652886",
        "away": "GA SOU",
        "home": "UNC A",
        "awayScore": 70,
        "homeScore": 64,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6652920": {
    "openai": {
      "winner": "COLUMB",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Columbia brings the better pregame record (6-1 vs. 4-4) and a home floor at Levien Gymnasium.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652920",
        "away": "NO FLA",
        "home": "COLUMB",
        "awayScore": 68,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "COLUMB",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652920",
        "away": "NO FLA",
        "home": "COLUMB",
        "awayScore": 68,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "COLUMB",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "COLUMB better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652920",
        "away": "NO FLA",
        "home": "COLUMB",
        "awayScore": 66,
        "homeScore": 78,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "COLUMB",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "COLUMB 6-1 (85.7%) far above NO FLA 4-4 (50%) at COLUMB's Levien Gymnasium.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652920",
        "away": "NO FLA",
        "home": "COLUMB",
        "awayScore": 63,
        "homeScore": 78,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6652978": {
    "openai": {
      "winner": "VALPO",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Valparaiso brings the better pregame record (4-2 vs. 3-3) and a home floor at Athletics-Recreation Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652978",
        "away": "TOLEDO",
        "home": "VALPO",
        "awayScore": 69,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "VALPO",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652978",
        "away": "TOLEDO",
        "home": "VALPO",
        "awayScore": 70,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "VALPO",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "VALPO better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652978",
        "away": "TOLEDO",
        "home": "VALPO",
        "awayScore": 71,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "VALPO",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "VALPO 4-2 (66.7%) over TOLEDO 3-3 (50%) at VALPO's Athletics-Recreation Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652978",
        "away": "TOLEDO",
        "home": "VALPO",
        "awayScore": 66,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6653005": {
    "openai": {
      "winner": "DRAKE",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "At a neutral venue, I favor Drake on its better pregame record (4-2 vs. North Dakota St. at 3-5).",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653005",
        "away": "DRAKE",
        "home": "ND ST",
        "awayScore": 76,
        "homeScore": 69,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "DRAKE",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Higher win fraction at neutral site.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653005",
        "away": "DRAKE",
        "home": "ND ST",
        "awayScore": 72,
        "homeScore": 65,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "DRAKE",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Neutral site; away team has better fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653005",
        "away": "DRAKE",
        "home": "ND ST",
        "awayScore": 76,
        "homeScore": 68,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "DRAKE",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "Neutral site: DRAKE 4-2 (.667) outranks ND ST 3-5 (.375).",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653005",
        "away": "DRAKE",
        "home": "ND ST",
        "awayScore": 75,
        "homeScore": 64,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6653280": {
    "openai": {
      "winner": "COLGAT",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "COLGAT has the better pregame record (3-4 vs. 3-5); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653280",
        "away": "VERMNT",
        "home": "COLGAT",
        "awayScore": 69,
        "homeScore": 71,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "COLGAT",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "3-4 vs 3-5, neutral, close",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653280",
        "away": "VERMNT",
        "home": "COLGAT",
        "awayScore": 66,
        "homeScore": 68,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "COLGAT",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "3-4 better than 3-5; neutral site",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653280",
        "away": "VERMNT",
        "home": "COLGAT",
        "awayScore": 68,
        "homeScore": 71,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "COLGAT",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Neutral site; COLGAT 3-4 edges VERMNT 3-5.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653280",
        "away": "VERMNT",
        "home": "COLGAT",
        "awayScore": 64,
        "homeScore": 69,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "ncaam-ncaa-6653443": {
    "openai": {
      "winner": "UT VAL",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Utah Valley brings the better pregame record (5-1 vs. 4-3) and a home floor at UCCU Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653443",
        "away": "SJSU",
        "home": "UT VAL",
        "awayScore": 69,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "UT VAL",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653443",
        "away": "SJSU",
        "home": "UT VAL",
        "awayScore": 68,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "UT VAL",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "UT VAL better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653443",
        "away": "SJSU",
        "home": "UT VAL",
        "awayScore": 67,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "UT VAL",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "UT VAL 5-1 (83.3%) well above SJSU 4-3 (57.1%) at UT VAL's UCCU Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653443",
        "away": "SJSU",
        "home": "UT VAL",
        "awayScore": 66,
        "homeScore": 77,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6653532": {
    "openai": {
      "winner": "SEATTL",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Seattle U brings the better pregame record (5-2 vs. 3-3) and a home floor at Redhawk Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653532",
        "away": "UC IRV",
        "home": "SEATTL",
        "awayScore": 68,
        "homeScore": 77,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "SEATTL",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653532",
        "away": "UC IRV",
        "home": "SEATTL",
        "awayScore": 68,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "SEATTL",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "SEATTL better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653532",
        "away": "UC IRV",
        "home": "SEATTL",
        "awayScore": 68,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "SEATTL",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "SEATTL 5-2 (71.4%) above UC IRV 3-3 (50%) at SEATTL's Redhawk Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653532",
        "away": "UC IRV",
        "home": "SEATTL",
        "awayScore": 65,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6653694": {
    "openai": {
      "winner": "CSUBAK",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "CSU Bakersfield brings the better pregame record (4-2 vs. 1-5) and a home floor at Icardo Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653694",
        "away": "NAU",
        "home": "CSUBAK",
        "awayScore": 63,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "CSUBAK",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Much better record plus home court.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653694",
        "away": "NAU",
        "home": "CSUBAK",
        "awayScore": 60,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "CSUBAK",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Home team has much better win fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653694",
        "away": "NAU",
        "home": "CSUBAK",
        "awayScore": 62,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "CSUBAK",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "CSUBAK 4-2 (.667) dominates NAU 1-5 (.167) at Icardo Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653694",
        "away": "NAU",
        "home": "CSUBAK",
        "awayScore": 55,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6653718": {
    "openai": {
      "winner": "UCSB",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "UCSB has the better pregame record (6-0 vs. 4-3); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653718",
        "away": "LEHIGH",
        "home": "UCSB",
        "awayScore": 69,
        "homeScore": 77,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "UCSB",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "Neutral; UCSB 6-0 vs LEHIGH 4-3",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653718",
        "away": "LEHIGH",
        "home": "UCSB",
        "awayScore": 67,
        "homeScore": 74,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "UCSB",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "UCSB 6-0 versus LEHIGH 4-3; neutral",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653718",
        "away": "LEHIGH",
        "home": "UCSB",
        "awayScore": 68,
        "homeScore": 78,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "UCSB",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "Neutral site; UCSB 6-0 has a better win rate than LEHIGH 4-3.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653718",
        "away": "LEHIGH",
        "home": "UCSB",
        "awayScore": 65,
        "homeScore": 77,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "ncaam-ncaa-6653918": {
    "openai": {
      "winner": "PRINCE",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "At a neutral venue, I favor Princeton on its better pregame record (5-3 vs. St. Thomas (MN) at 5-5).",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653918",
        "away": "STTHOM",
        "home": "PRINCE",
        "awayScore": 69,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "PRINCE",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Higher win fraction at neutral site.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653918",
        "away": "STTHOM",
        "home": "PRINCE",
        "awayScore": 66,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "PRINCE",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Neutral site; designated home has better fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653918",
        "away": "STTHOM",
        "home": "PRINCE",
        "awayScore": 70,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "PRINCE",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "Neutral site: PRINCE 5-3 (.625) has a better overall record than STTHOM 5-5 (.500).",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653918",
        "away": "STTHOM",
        "home": "PRINCE",
        "awayScore": 68,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6653956": {
    "openai": {
      "winner": "UT MAR",
      "receivedAt": "2026-11-27T23:05:56.602943Z",
      "model": "gpt-6.2-astra",
      "reason": "UT Martin brings the better pregame record (5-3 vs. 3-3) and a home floor at Kathleen and Tom Elam Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653956",
        "away": "KY CHR",
        "home": "UT MAR",
        "awayScore": 67,
        "homeScore": 78,
        "receivedAt": "2026-11-27T23:05:56.602943Z"
      }
    },
    "claude": {
      "winner": "UT MAR",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653956",
        "away": "KY CHR",
        "home": "UT MAR",
        "awayScore": 65,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "UT MAR",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Home team has better win fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653956",
        "away": "KY CHR",
        "home": "UT MAR",
        "awayScore": 68,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "UT MAR",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "UT MAR 5-3 (.625) tops KY CHR 3-3 (.500) and hosts.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653956",
        "away": "KY CHR",
        "home": "UT MAR",
        "awayScore": 62,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6654094": {
    "openai": {
      "winner": "RICH",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Both enter at 5-3; I give Richmond the edge on its home floor at Robins Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654094",
        "away": "VMI",
        "home": "RICH",
        "awayScore": 73,
        "homeScore": 78,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "RICH",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Equal records, home court edge",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654094",
        "away": "VMI",
        "home": "RICH",
        "awayScore": 68,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "RICH",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "equal records; home hosting decides",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654094",
        "away": "VMI",
        "home": "RICH",
        "awayScore": 71,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "RICH",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "Equal 5-3 records (62.5%); RICH's Robins Center decides it.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654094",
        "away": "VMI",
        "home": "RICH",
        "awayScore": 68,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6654200": {
    "openai": {
      "winner": "RADFRD",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "RADFRD has the better pregame record (2-4 vs. 1-5); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654200",
        "away": "HAMPTN",
        "home": "RADFRD",
        "awayScore": 66,
        "homeScore": 70,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "RADFRD",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "2-4 vs 1-5, neutral, close",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654200",
        "away": "HAMPTN",
        "home": "RADFRD",
        "awayScore": 65,
        "homeScore": 68,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "RADFRD",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "2-4 better than 1-5; neutral site",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654200",
        "away": "HAMPTN",
        "home": "RADFRD",
        "awayScore": 65,
        "homeScore": 70,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "RADFRD",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Neutral site; RADFRD 2-4 exceeds HAMPTN 1-5.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654200",
        "away": "HAMPTN",
        "home": "RADFRD",
        "awayScore": 58,
        "homeScore": 67,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "ncaam-ncaa-6654220": {
    "openai": {
      "winner": "C CONN",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "At a neutral venue, I favor Central Conn. St. on its better pregame record (4-2 vs. Navy at 5-4).",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654220",
        "away": "NAVY",
        "home": "C CONN",
        "awayScore": 70,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "C CONN",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Higher win fraction at neutral site.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654220",
        "away": "NAVY",
        "home": "C CONN",
        "awayScore": 67,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "C CONN",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Neutral site; designated home has better fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654220",
        "away": "NAVY",
        "home": "C CONN",
        "awayScore": 70,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "C CONN",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "Neutral site: C CONN 4-2 (.667) outranks NAVY 5-4 (.556) by win percentage.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654220",
        "away": "NAVY",
        "home": "C CONN",
        "awayScore": 64,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6654294": {
    "openai": {
      "winner": "TNTECH",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "Tennessee Tech has the better pregame record (6-2 vs. 5-3), enough for me to take the road team at Baptist Health Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654294",
        "away": "TNTECH",
        "home": "E KY",
        "awayScore": 75,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "E KY",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Close records; home court edge.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654294",
        "away": "TNTECH",
        "home": "E KY",
        "awayScore": 70,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "TNTECH",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Away team has better win fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654294",
        "away": "TNTECH",
        "home": "E KY",
        "awayScore": 78,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "TNTECH",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "TNTECH 6-2 (.750) tops home E KY 5-3 (.625) on overall win rate.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654294",
        "away": "TNTECH",
        "home": "E KY",
        "awayScore": 73,
        "homeScore": 68,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6654295": {
    "openai": {
      "winner": "CO CAR",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "Coastal Carolina brings the better pregame record (2-5 vs. 2-6) and a home floor at The HTC Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654295",
        "away": "W ILL",
        "home": "CO CAR",
        "awayScore": 66,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "CO CAR",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Slightly better record plus home court.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654295",
        "away": "W ILL",
        "home": "CO CAR",
        "awayScore": 66,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "CO CAR",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Home team has slightly better win fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654295",
        "away": "W ILL",
        "home": "CO CAR",
        "awayScore": 68,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "CO CAR",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "CO CAR 2-5 (.286) slightly tops W ILL 2-6 (.250) and hosts The HTC Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654295",
        "away": "W ILL",
        "home": "CO CAR",
        "awayScore": 63,
        "homeScore": 68,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6654654": {
    "openai": {
      "winner": "TAMUCO",
      "receivedAt": "2026-11-27T23:05:56.602943Z",
      "model": "gpt-6.2-astra",
      "reason": "East Texas A&M has the better pregame record (4-3 vs. 3-4), enough for me to take the road team at Cam Henderson Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654654",
        "away": "TAMUCO",
        "home": "MARSH",
        "awayScore": 73,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:05:56.602943Z"
      }
    },
    "claude": {
      "winner": "MARSH",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Close records; home court edge.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654654",
        "away": "TAMUCO",
        "home": "MARSH",
        "awayScore": 69,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "TAMUCO",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Away team has better win fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654654",
        "away": "TAMUCO",
        "home": "MARSH",
        "awayScore": 74,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "TAMUCO",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "TAMUCO 4-3 (.571) edges home MARSH 3-4 (.429) by win percentage.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654654",
        "away": "TAMUCO",
        "home": "MARSH",
        "awayScore": 70,
        "homeScore": 64,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6654683": {
    "openai": {
      "winner": "USD",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "San Diego brings the better pregame record (6-1 vs. 4-4) and a home floor at Jenny Craig Pavilion.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654683",
        "away": "N COLO",
        "home": "USD",
        "awayScore": 68,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "USD",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654683",
        "away": "N COLO",
        "home": "USD",
        "awayScore": 66,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "USD",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Home team has much better win fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654683",
        "away": "N COLO",
        "home": "USD",
        "awayScore": 70,
        "homeScore": 82,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "USD",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "USD 6-1 (.857) far exceeds N COLO 4-4 (.500) and hosts.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654683",
        "away": "N COLO",
        "home": "USD",
        "awayScore": 62,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6654828": {
    "openai": {
      "winner": "NC A&T",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "N.C. A&T brings the better pregame record (4-2 vs. 2-5) and a home floor at Ellis Corbett Sports Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654828",
        "away": "DEL ST",
        "home": "NC A&T",
        "awayScore": 65,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "NC A&T",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654828",
        "away": "DEL ST",
        "home": "NC A&T",
        "awayScore": 65,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "NC A&T",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "NC A&T better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654828",
        "away": "DEL ST",
        "home": "NC A&T",
        "awayScore": 63,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "NC A&T",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "NC A&T 4-2 (66.7%) well above DEL ST 2-5 (28.6%) at NC A&T's Ellis Corbett Sports Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654828",
        "away": "DEL ST",
        "home": "NC A&T",
        "awayScore": 59,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6654854": {
    "openai": {
      "winner": "SETON",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Seton Hall brings the better pregame record (6-1 vs. 5-2) and a home floor at Prudential Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654854",
        "away": "SIENA",
        "home": "SETON",
        "awayScore": 68,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "SETON",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654854",
        "away": "SIENA",
        "home": "SETON",
        "awayScore": 65,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "SETON",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "SETON better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654854",
        "away": "SIENA",
        "home": "SETON",
        "awayScore": 66,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "SETON",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "SETON 6-1 (85.7%) tops SIENA 5-2 (71.4%) at SETON's Prudential Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654854",
        "away": "SIENA",
        "home": "SETON",
        "awayScore": 67,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6654886": {
    "openai": {
      "winner": "AMER",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "UMass Lowell has the better pregame record (5-2 vs. 4-2), but the gap is small enough for American's home floor at Bender Arena to tip a close call.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654886",
        "away": "UMASSL",
        "home": "AMER",
        "awayScore": 72,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "AMER",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Comparable records, home court edge",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654886",
        "away": "UMASSL",
        "home": "AMER",
        "awayScore": 67,
        "homeScore": 69,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "UMASSL",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "UMASSL better record despite away",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654886",
        "away": "UMASSL",
        "home": "AMER",
        "awayScore": 72,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "AMER",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "UMASSL 5-2 (71.4%) narrowly tops AMER 4-2 (66.7%); AMER's Bender Arena tips it.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654886",
        "away": "UMASSL",
        "home": "AMER",
        "awayScore": 70,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6654897": {
    "openai": {
      "winner": "BOISE",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "BOISE has the better pregame record (4-2 vs. 3-2); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654897",
        "away": "NO TEX",
        "home": "BOISE",
        "awayScore": 71,
        "homeScore": 73,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "BOISE",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "4-2 vs 3-2, neutral, close",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654897",
        "away": "NO TEX",
        "home": "BOISE",
        "awayScore": 68,
        "homeScore": 70,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "BOISE",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "4-2 better than 3-2; neutral site",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654897",
        "away": "NO TEX",
        "home": "BOISE",
        "awayScore": 68,
        "homeScore": 72,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "BOISE",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "BOISE 4-2 has a better win rate than NO TEX 3-2 at a neutral site.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654897",
        "away": "NO TEX",
        "home": "BOISE",
        "awayScore": 68,
        "homeScore": 75,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "ncaam-ncaa-6655014": {
    "openai": {
      "winner": "SIU",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Portland St. has the better pregame record (4-4 vs. 3-4), but the gap is small enough for Southern Ill.'s home floor at Banterra Center to tip a close call.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655014",
        "away": "PORTST",
        "home": "SIU",
        "awayScore": 70,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "SIU",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Close records, home court edge",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655014",
        "away": "PORTST",
        "home": "SIU",
        "awayScore": 69,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "grok": {
      "winner": "SIU",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "PORTST 4-4 (50%) slightly above SIU 3-4 (42.9%); SIU's Banterra Center tips it.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655014",
        "away": "PORTST",
        "home": "SIU",
        "awayScore": 68,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6655151": {
    "openai": {
      "winner": "GMU",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "George Mason brings the better pregame record (6-1 vs. 3-3) and a home floor at EagleBank Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655151",
        "away": "MARIST",
        "home": "GMU",
        "awayScore": 66,
        "homeScore": 77,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "GMU",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655151",
        "away": "MARIST",
        "home": "GMU",
        "awayScore": 62,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "GMU",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "GMU better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655151",
        "away": "MARIST",
        "home": "GMU",
        "awayScore": 67,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "GMU",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "GMU 6-1 (85.7%) far above MARIST 3-3 (50%) at GMU's EagleBank Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655151",
        "away": "MARIST",
        "home": "GMU",
        "awayScore": 64,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6655232": {
    "openai": {
      "winner": "PEPPER",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "PEPPER has the better pregame record (5-3 vs. 4-3); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655232",
        "away": "LEHIGH",
        "home": "PEPPER",
        "awayScore": 72,
        "homeScore": 74,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "PEPPER",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "5-3 vs 4-3, neutral, close",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655232",
        "away": "LEHIGH",
        "home": "PEPPER",
        "awayScore": 68,
        "homeScore": 70,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "PEPPER",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "5-3 better than 4-3; neutral site",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655232",
        "away": "LEHIGH",
        "home": "PEPPER",
        "awayScore": 70,
        "homeScore": 74,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "PEPPER",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Neutral site; PEPPER 5-3 edges LEHIGH 4-3.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655232",
        "away": "LEHIGH",
        "home": "PEPPER",
        "awayScore": 70,
        "homeScore": 74,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "ncaam-ncaa-6655264": {
    "openai": {
      "winner": "STCLAR",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Santa Clara brings the better pregame record (6-2 vs. 2-5) and a home floor at Leavey Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655264",
        "away": "UTTECH",
        "home": "STCLAR",
        "awayScore": 66,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "STCLAR",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655264",
        "away": "UTTECH",
        "home": "STCLAR",
        "awayScore": 64,
        "homeScore": 79,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "STCLAR",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "STCLAR better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655264",
        "away": "UTTECH",
        "home": "STCLAR",
        "awayScore": 62,
        "homeScore": 80,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "STCLAR",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "STCLAR 6-2 (75%) far above UTTECH 2-5 (28.6%) at STCLAR's Leavey Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655264",
        "away": "UTTECH",
        "home": "STCLAR",
        "awayScore": 60,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6655340": {
    "openai": {
      "winner": "LMU",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "LMU (CA) has the better pregame record (5-3 vs. 3-3), enough for me to take the road team at LionTree Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655340",
        "away": "LMU",
        "home": "UCSD",
        "awayScore": 75,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "UCSD",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Home court offsets slight record gap",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655340",
        "away": "LMU",
        "home": "UCSD",
        "awayScore": 69,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "LMU",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "LMU better record despite away",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655340",
        "away": "LMU",
        "home": "UCSD",
        "awayScore": 72,
        "homeScore": 69,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "LMU",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "LMU 5-3 (62.5%) above UCSD 3-3 (50%) despite UCSD's LionTree Arena.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655340",
        "away": "LMU",
        "home": "UCSD",
        "awayScore": 74,
        "homeScore": 67,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6655520": {
    "openai": {
      "winner": "UGA",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "UGA has the better pregame record (6-1 vs. 4-3); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655520",
        "away": "UGA",
        "home": "UCF",
        "awayScore": 79,
        "homeScore": 73,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "UGA",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "Neutral; UGA 6-1 vs UCF 4-3",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655520",
        "away": "UGA",
        "home": "UCF",
        "awayScore": 74,
        "homeScore": 70,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "UGA",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "UGA 6-1 versus UCF 4-3; neutral",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655520",
        "away": "UGA",
        "home": "UCF",
        "awayScore": 77,
        "homeScore": 71,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "UGA",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "Neutral site; UGA 6-1 has a better win rate than UCF 4-3.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655520",
        "away": "UGA",
        "home": "UCF",
        "awayScore": 78,
        "homeScore": 69,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "ncaam-ncaa-6655555": {
    "openai": {
      "winner": "PRESBY",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Presbyterian brings the better pregame record (2-4 vs. 1-3) and a home floor at Templeton Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655555",
        "away": "SAC ST",
        "home": "PRESBY",
        "awayScore": 66,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "PRESBY",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Home court, comparable records",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655555",
        "away": "SAC ST",
        "home": "PRESBY",
        "awayScore": 64,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "grok": {
      "winner": "PRESBY",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "PRESBY 2-4 (33.3%) over SAC ST 1-3 (25%) at PRESBY's Templeton Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655555",
        "away": "SAC ST",
        "home": "PRESBY",
        "awayScore": 62,
        "homeScore": 69,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6655605": {
    "openai": {
      "winner": "LAFAYE",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Lafayette brings the better pregame record (3-4 vs. 3-5) and a home floor at Kirby Sports Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655605",
        "away": "MAINE",
        "home": "LAFAYE",
        "awayScore": 66,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "LAFAYE",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Slightly better record, home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655605",
        "away": "MAINE",
        "home": "LAFAYE",
        "awayScore": 62,
        "homeScore": 67,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "LAFAYE",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "LAFAYE better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655605",
        "away": "MAINE",
        "home": "LAFAYE",
        "awayScore": 66,
        "homeScore": 69,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "LAFAYE",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "LAFAYE 3-4 (42.9%) over MAINE 3-5 (37.5%) at LAFAYE's Kirby Sports Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655605",
        "away": "MAINE",
        "home": "LAFAYE",
        "awayScore": 63,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6655765": {
    "openai": {
      "winner": "NM ST",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Denver has the better pregame record (1-5 vs. 1-6), but the gap is small enough for New Mexico St.'s home floor at Pan American Center to tip a close call.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655765",
        "away": "DENVER",
        "home": "NM ST",
        "awayScore": 65,
        "homeScore": 68,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "NM ST",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Similar records, home court edge",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655765",
        "away": "DENVER",
        "home": "NM ST",
        "awayScore": 66,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "NM ST",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "similar records; home hosting decides",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655765",
        "away": "DENVER",
        "home": "NM ST",
        "awayScore": 66,
        "homeScore": 68,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "NM ST",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "DENVER 1-5 (16.7%) barely tops NM ST 1-6 (14.3%); NM ST's Pan American Center tips it.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655765",
        "away": "DENVER",
        "home": "NM ST",
        "awayScore": 64,
        "homeScore": 67,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6655968": {
    "openai": {
      "winner": "FORDHM",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Fordham has the better pregame record (6-2 vs. 3-5), enough for me to take the road team at Lavietes Pavilion.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655968",
        "away": "FORDHM",
        "home": "HARV",
        "awayScore": 76,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "FORDHM",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Much better overall record",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655968",
        "away": "FORDHM",
        "home": "HARV",
        "awayScore": 73,
        "homeScore": 69,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "FORDHM",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "FORDHM better record despite away",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655968",
        "away": "FORDHM",
        "home": "HARV",
        "awayScore": 70,
        "homeScore": 69,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "FORDHM",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "FORDHM 6-2 (75%) far above HARV 3-5 (37.5%) despite HARV's Lavietes Pavilion.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655968",
        "away": "FORDHM",
        "home": "HARV",
        "awayScore": 76,
        "homeScore": 65,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6655991": {
    "openai": {
      "winner": "PENN",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Penn brings the better pregame record (4-3 vs. 1-6) and a home floor at The Palestra.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655991",
        "away": "BUCKNL",
        "home": "PENN",
        "awayScore": 63,
        "homeScore": 77,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "PENN",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655991",
        "away": "BUCKNL",
        "home": "PENN",
        "awayScore": 63,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "PENN",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "PENN better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655991",
        "away": "BUCKNL",
        "home": "PENN",
        "awayScore": 60,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "PENN",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "PENN 4-3 (57.1%) far above BUCKNL 1-6 (14.3%) at PENN's The Palestra.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655991",
        "away": "BUCKNL",
        "home": "PENN",
        "awayScore": 58,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6656044": {
    "openai": {
      "winner": "HOFSTR",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Both enter at 2-4; I give Hofstra the edge on its home floor at David S. Mack Sports and Exhibition Complex.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656044",
        "away": "MERMCK",
        "home": "HOFSTR",
        "awayScore": 67,
        "homeScore": 71,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "HOFSTR",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Equal records, home court edge",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656044",
        "away": "MERMCK",
        "home": "HOFSTR",
        "awayScore": 64,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "HOFSTR",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "equal records; home hosting decides",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656044",
        "away": "MERMCK",
        "home": "HOFSTR",
        "awayScore": 68,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "HOFSTR",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "Equal 2-4 records (33.3%); HOFSTR's David S. Mack Sports and Exhibition Complex decides it.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656044",
        "away": "MERMCK",
        "home": "HOFSTR",
        "awayScore": 64,
        "homeScore": 68,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6656133": {
    "openai": {
      "winner": "MOREST",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "MOREST has the better pregame record (3-4 vs. 2-5); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656133",
        "away": "CHARSO",
        "home": "MOREST",
        "awayScore": 68,
        "homeScore": 73,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "MOREST",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "3-4 vs 2-5, neutral",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656133",
        "away": "CHARSO",
        "home": "MOREST",
        "awayScore": 66,
        "homeScore": 69,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "MOREST",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "3-4 better than 2-5; neutral site",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656133",
        "away": "CHARSO",
        "home": "MOREST",
        "awayScore": 68,
        "homeScore": 72,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "MOREST",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "MOREST 3-4 has a better win rate than CHARSO 2-5 at a neutral site.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656133",
        "away": "CHARSO",
        "home": "MOREST",
        "awayScore": 63,
        "homeScore": 71,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "ncaam-ncaa-6656178": {
    "openai": {
      "winner": "DUQSNE",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Duquesne brings the better pregame record (5-2 vs. 3-4) and a home floor at UPMC Cooper Fieldhouse.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656178",
        "away": "SC ST",
        "home": "DUQSNE",
        "awayScore": 69,
        "homeScore": 78,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "DUQSNE",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656178",
        "away": "SC ST",
        "home": "DUQSNE",
        "awayScore": 64,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "DUQSNE",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "DUQSNE better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656178",
        "away": "SC ST",
        "home": "DUQSNE",
        "awayScore": 65,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "DUQSNE",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "DUQSNE 5-2 (71.4%) above SC ST 3-4 (42.9%) at DUQSNE's UPMC Cooper Fieldhouse.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656178",
        "away": "SC ST",
        "home": "DUQSNE",
        "awayScore": 64,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6656189": {
    "openai": {
      "winner": "LEMOYN",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "LEMOYN has the better pregame record (3-5 vs. 1-4); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656189",
        "away": "LEMOYN",
        "home": "NIAGRA",
        "awayScore": 71,
        "homeScore": 67,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "LEMOYN",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "3-5 vs 1-4, neutral",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656189",
        "away": "LEMOYN",
        "home": "NIAGRA",
        "awayScore": 70,
        "homeScore": 66,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "LEMOYN",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "3-5 better than 1-4; neutral site",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656189",
        "away": "LEMOYN",
        "home": "NIAGRA",
        "awayScore": 72,
        "homeScore": 66,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "LEMOYN",
      "receivedAt": "2026-11-27T22:39:58.202644Z",
      "model": "grok-4.7",
      "reason": "Neutral site; LEMOYN 3-5 exceeds NIAGRA 1-4.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656189",
        "away": "LEMOYN",
        "home": "NIAGRA",
        "awayScore": 72,
        "homeScore": 63,
        "receivedAt": "2026-11-27T22:39:58.202644Z"
      },
      "responseId": "40a23a2e-22a2-9391-88bc-6d692e46a9f3"
    }
  },
  "ncaam-ncaa-6656277": {
    "openai": {
      "winner": "KC",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "Southeast Mo. St. has the better pregame record (3-4 vs. 3-5), but the gap is small enough for Kansas City's home floor at Swinney Center to tip a close call.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656277",
        "away": "SEMO",
        "home": "KC",
        "awayScore": 70,
        "homeScore": 72,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "KC",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Close records, home court edge",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656277",
        "away": "SEMO",
        "home": "KC",
        "awayScore": 68,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "SEMO",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "SEMO better record despite away",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656277",
        "away": "SEMO",
        "home": "KC",
        "awayScore": 72,
        "homeScore": 70,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "KC",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "SEMO 3-4 (42.9%) only slightly above KC 3-5 (37.5%); KC's Swinney Center tips it.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656277",
        "away": "SEMO",
        "home": "KC",
        "awayScore": 66,
        "homeScore": 69,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6656295": {
    "openai": {
      "winner": "S FRAN",
      "receivedAt": "2026-11-27T23:03:25.509880Z",
      "model": "gpt-6.2-astra",
      "reason": "San Francisco brings the better pregame record (4-3 vs. 1-6) and a home floor at The Sobrato Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656295",
        "away": "BECOOK",
        "home": "S FRAN",
        "awayScore": 65,
        "homeScore": 77,
        "receivedAt": "2026-11-27T23:03:25.509880Z"
      }
    },
    "claude": {
      "winner": "S FRAN",
      "receivedAt": "2026-11-27T23:06:43.221172Z",
      "model": "claude-opus-5-5",
      "reason": "Better record plus home court",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656295",
        "away": "BECOOK",
        "home": "S FRAN",
        "awayScore": 61,
        "homeScore": 76,
        "receivedAt": "2026-11-27T23:06:43.221172Z"
      },
      "responseId": "msg_011ChUGiLHvUs5fCaMo13PGC"
    },
    "muse": {
      "winner": "S FRAN",
      "receivedAt": "2026-11-27T23:06:41.525822Z",
      "model": "muse-wonder-1.0",
      "reason": "S FRAN better record, at home",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656295",
        "away": "BECOOK",
        "home": "S FRAN",
        "awayScore": 60,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:06:41.525822Z"
      },
      "responseId": "chatcmpl-01a21f42-cda5-77f4-8506-26a6e9b9dc9b"
    },
    "grok": {
      "winner": "S FRAN",
      "receivedAt": "2026-11-27T23:06:57.608815Z",
      "model": "grok-4.7",
      "reason": "S FRAN 4-3 (57.1%) far above BECOOK 1-6 (14.3%) at S FRAN's The Sobrato Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656295",
        "away": "BECOOK",
        "home": "S FRAN",
        "awayScore": 57,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:06:57.608815Z"
      },
      "responseId": "aff5b0d3-0645-9cf1-ab98-accb37097316"
    }
  },
  "ncaam-ncaa-6660592": {
    "openai": {
      "winner": "PACIF",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "PACIF has the better pregame record (6-2 vs. 5-2); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6660592",
        "away": "PACIF",
        "home": "UC DAV",
        "awayScore": 74,
        "homeScore": 72,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "UC DAV",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "Neutral; very close records, uncertain",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6660592",
        "away": "PACIF",
        "home": "UC DAV",
        "awayScore": 70,
        "homeScore": 71,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "PACIF",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "PACIF 6-2 versus UC DAV 5-2; neutral",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6660592",
        "away": "PACIF",
        "home": "UC DAV",
        "awayScore": 74,
        "homeScore": 72,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "PACIF",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "Neutral site; PACIF 6-2 has a better win rate than UC DAV 5-2.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6660592",
        "away": "PACIF",
        "home": "UC DAV",
        "awayScore": 74,
        "homeScore": 70,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "ncaam-ncaa-6662625": {
    "openai": {
      "winner": "UNLV",
      "receivedAt": "2026-11-27T23:05:00.524380Z",
      "model": "gpt-6.2-astra",
      "reason": "UTRGV has the better pregame record (4-2 vs. 4-3), but the gap is small enough for UNLV's home floor at Thomas & Mack Center to tip a close call.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6662625",
        "away": "UTRGV",
        "home": "UNLV",
        "awayScore": 72,
        "homeScore": 75,
        "receivedAt": "2026-11-27T23:05:00.524380Z"
      }
    },
    "claude": {
      "winner": "UNLV",
      "receivedAt": "2026-11-27T23:12:38.936948Z",
      "model": "claude-opus-5-5",
      "reason": "Similar records; home court decides.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6662625",
        "away": "UTRGV",
        "home": "UNLV",
        "awayScore": 70,
        "homeScore": 74,
        "receivedAt": "2026-11-27T23:12:38.936948Z"
      },
      "responseId": "msg_011ChUHB38YgiBdoDrfQiaq8"
    },
    "muse": {
      "winner": "UTRGV",
      "receivedAt": "2026-11-27T23:12:42.204697Z",
      "model": "muse-wonder-1.0",
      "reason": "Away team has better win fraction",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6662625",
        "away": "UTRGV",
        "home": "UNLV",
        "awayScore": 76,
        "homeScore": 73,
        "receivedAt": "2026-11-27T23:12:42.204697Z"
      },
      "responseId": "chatcmpl-01a21f48-4e93-7060-8655-ce1f7788cc80"
    },
    "grok": {
      "winner": "UTRGV",
      "receivedAt": "2026-11-27T23:12:22.879464Z",
      "model": "grok-4.7",
      "reason": "UTRGV 4-2 (.667) beats UNLV 4-3 (.571) overall despite UNLV hosting.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6662625",
        "away": "UTRGV",
        "home": "UNLV",
        "awayScore": 71,
        "homeScore": 66,
        "receivedAt": "2026-11-27T23:12:22.879464Z"
      },
      "responseId": "d0d8bd27-e158-92fa-b6b5-5c1c3cdfd7fd"
    }
  },
  "ncaam-ncaa-6664111": {
    "openai": {
      "winner": "CREI",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "CREI has the better pregame record (6-1 vs. 5-1); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664111",
        "away": "CREI",
        "home": "GONZ",
        "awayScore": 77,
        "homeScore": 76,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "CREI",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "Neutral; close, 6-1 vs 5-1",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664111",
        "away": "CREI",
        "home": "GONZ",
        "awayScore": 72,
        "homeScore": 71,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "CREI",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "CREI 6-1 versus GONZ 5-1; neutral",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664111",
        "away": "CREI",
        "home": "GONZ",
        "awayScore": 75,
        "homeScore": 73,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "CREI",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "Neutral site; CREI 6-1 has a better win rate than GONZ 5-1.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664111",
        "away": "CREI",
        "home": "GONZ",
        "awayScore": 73,
        "homeScore": 69,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "ncaam-ncaa-6664113": {
    "openai": {
      "winner": "ALA",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "ALA has the better pregame record (6-1 vs. 6-2); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664113",
        "away": "MIA",
        "home": "ALA",
        "awayScore": 75,
        "homeScore": 79,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "ALA",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "Neutral; close, 6-1 vs 6-2",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664113",
        "away": "MIA",
        "home": "ALA",
        "awayScore": 73,
        "homeScore": 75,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "ALA",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "ALA 6-1 versus MIA 6-2; neutral",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664113",
        "away": "MIA",
        "home": "ALA",
        "awayScore": 74,
        "homeScore": 77,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "ALA",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "Neutral site; ALA 6-1 has a better win rate than MIA 6-2.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664113",
        "away": "MIA",
        "home": "ALA",
        "awayScore": 70,
        "homeScore": 76,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "ncaam-ncaa-6664119": {
    "openai": {
      "winner": "TENN",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "TENN has the better pregame record (7-0 vs. 5-1); with no home edge, that is my lean.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664119",
        "away": "TENN",
        "home": "LOU",
        "awayScore": 78,
        "homeScore": 75,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "TENN",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "Neutral; TENN 7-0 vs 5-1",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664119",
        "away": "TENN",
        "home": "LOU",
        "awayScore": 72,
        "homeScore": 68,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "TENN",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "TENN 7-0 versus LOU 5-1; neutral",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664119",
        "away": "TENN",
        "home": "LOU",
        "awayScore": 76,
        "homeScore": 73,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "TENN",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "Neutral site; TENN 7-0 has a better win rate than LOU 5-1.",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664119",
        "away": "TENN",
        "home": "LOU",
        "awayScore": 77,
        "homeScore": 68,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "ncaam-ncaa-6664121": {
    "claude": {
      "winner": "SDSU",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "Neutral; equal 6-1, uncertain",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664121",
        "away": "TTU",
        "home": "SDSU",
        "awayScore": 68,
        "homeScore": 69,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "TTU",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "Records equal 6-1; neutral; uncertain",
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6664121",
        "away": "TTU",
        "home": "SDSU",
        "awayScore": 72,
        "homeScore": 71,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    }
  },
  "nhl-2026020412": {
    "openai": {
      "winner": "NYI",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "NYI brings the better record (12-7-5 vs. 13-9-4) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020412",
        "away": "WPG",
        "home": "NYI",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "NYI",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "NYI home; close records",
      "scoreForecast": {
        "fixtureId": "nhl-2026020412",
        "away": "WPG",
        "home": "NYI",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "WPG",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "WPG 13-9-4 versus NYI 12-7-5; close",
      "scoreForecast": {
        "fixtureId": "nhl-2026020412",
        "away": "WPG",
        "home": "NYI",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "NYI",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "Home NYI 12-7-5 has a higher points percentage than WPG 13-9-4.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020412",
        "away": "WPG",
        "home": "NYI",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "nhl-2026020413": {
    "openai": {
      "winner": "BUF",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "BUF brings the better record (11-10-4 vs. 7-15-2) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020413",
        "away": "PIT",
        "home": "BUF",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "BUF",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "BUF home; 11-10-4 vs 7-15-2",
      "scoreForecast": {
        "fixtureId": "nhl-2026020413",
        "away": "PIT",
        "home": "BUF",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "BUF",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "BUF 11-10-4 hosts PIT 7-15-2",
      "scoreForecast": {
        "fixtureId": "nhl-2026020413",
        "away": "PIT",
        "home": "BUF",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "BUF",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "Home BUF 11-10-4 has a higher points percentage than PIT 7-15-2.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020413",
        "away": "PIT",
        "home": "BUF",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "nhl-2026020414": {
    "openai": {
      "winner": "EDM",
      "receivedAt": "2026-11-27T22:31:29.834442Z",
      "model": "gpt-6.2-astra",
      "reason": "EDM brings the better record (17-6-4 vs. 11-10-1) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020414",
        "away": "SEA",
        "home": "EDM",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:31:29.834442Z"
      }
    },
    "claude": {
      "winner": "EDM",
      "receivedAt": "2026-11-27T22:35:31.805102Z",
      "model": "claude-opus-5-5",
      "reason": "EDM home; 17-6-4 vs 11-10-1",
      "scoreForecast": {
        "fixtureId": "nhl-2026020414",
        "away": "SEA",
        "home": "EDM",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:35:31.805102Z"
      },
      "responseId": "msg_011ChUELkrgavEBqZNCy1i4E"
    },
    "muse": {
      "winner": "EDM",
      "receivedAt": "2026-11-27T22:35:09.737831Z",
      "model": "muse-wonder-1.0",
      "reason": "EDM 17-6-4 hosts SEA 11-10-1",
      "scoreForecast": {
        "fixtureId": "nhl-2026020414",
        "away": "SEA",
        "home": "EDM",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:35:09.737831Z"
      },
      "responseId": "chatcmpl-01a21f25-efc5-72e9-b00b-ab9dd715d000"
    },
    "grok": {
      "winner": "EDM",
      "receivedAt": "2026-11-27T22:35:20.271265Z",
      "model": "grok-4.7",
      "reason": "Home EDM 17-6-4 has a higher points percentage than SEA 11-10-1.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020414",
        "away": "SEA",
        "home": "EDM",
        "awayScore": 2,
        "homeScore": 5,
        "receivedAt": "2026-11-27T22:35:20.271265Z"
      },
      "responseId": "3e9e4d60-0381-9992-b68f-23a43fabaf91"
    }
  },
  "nhl-2026020415": {
    "openai": {
      "winner": "VGK",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "VGK brings the better record (15-6-5 vs. 14-8-4) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020415",
        "away": "MTL",
        "home": "VGK",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "VGK",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "15-6-5 home vs 14-8-4",
      "scoreForecast": {
        "fixtureId": "nhl-2026020415",
        "away": "MTL",
        "home": "VGK",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "VGK",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "15-6-5 better than 14-8-4; home hosts",
      "scoreForecast": {
        "fixtureId": "nhl-2026020415",
        "away": "MTL",
        "home": "VGK",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "VGK",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "VGK 15-6-5 (.673) tops MTL 14-8-4 (.615) and hosts.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020415",
        "away": "MTL",
        "home": "VGK",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nhl-2026020416": {
    "openai": {
      "winner": "TBL",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor TBL on the road: its 15-7-2 record outweighs the venue edge for FLA (14-8-3).",
      "scoreForecast": {
        "fixtureId": "nhl-2026020416",
        "away": "TBL",
        "home": "FLA",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "FLA",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "Close records; home edge, uncertain",
      "scoreForecast": {
        "fixtureId": "nhl-2026020416",
        "away": "TBL",
        "home": "FLA",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "TBL",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "15-7-2 better than 14-8-3; away pick",
      "scoreForecast": {
        "fixtureId": "nhl-2026020416",
        "away": "TBL",
        "home": "FLA",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "TBL",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "TBL 15-7-2 (.667) tops host FLA 14-8-3 (.620).",
      "scoreForecast": {
        "fixtureId": "nhl-2026020416",
        "away": "TBL",
        "home": "FLA",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nhl-2026020417": {
    "openai": {
      "winner": "NSH",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor NSH on the road: its 13-6-6 record outweighs the venue edge for DET (9-12-3).",
      "scoreForecast": {
        "fixtureId": "nhl-2026020417",
        "away": "NSH",
        "home": "DET",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "NSH",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "13-6-6 vs 9-12-3",
      "scoreForecast": {
        "fixtureId": "nhl-2026020417",
        "away": "NSH",
        "home": "DET",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "NSH",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "13-6-6 better than 9-12-3; away pick",
      "scoreForecast": {
        "fixtureId": "nhl-2026020417",
        "away": "NSH",
        "home": "DET",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "NSH",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "NSH 13-6-6 (.640) tops host DET 9-12-3 (.438).",
      "scoreForecast": {
        "fixtureId": "nhl-2026020417",
        "away": "NSH",
        "home": "DET",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nhl-2026020418": {
    "openai": {
      "winner": "NJD",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "NJD brings the better record (18-8-0 vs. 13-9-4) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020418",
        "away": "WPG",
        "home": "NJD",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "NJD",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "18-8-0 home vs 13-9-4",
      "scoreForecast": {
        "fixtureId": "nhl-2026020418",
        "away": "WPG",
        "home": "NJD",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "NJD",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "18-8-0 better than 13-9-4; home hosts",
      "scoreForecast": {
        "fixtureId": "nhl-2026020418",
        "away": "WPG",
        "home": "NJD",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "NJD",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "NJD 18-8-0 (.692) tops WPG 13-9-4 (.577) and hosts.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020418",
        "away": "WPG",
        "home": "NJD",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nhl-2026020419": {
    "openai": {
      "winner": "NYR",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "NYR brings the better record (13-10-1 vs. 11-14-2) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020419",
        "away": "CGY",
        "home": "NYR",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "NYR",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "13-10-1 home vs 11-14-2",
      "scoreForecast": {
        "fixtureId": "nhl-2026020419",
        "away": "CGY",
        "home": "NYR",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "NYR",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "13-10-1 better than 11-14-2; home hosts",
      "scoreForecast": {
        "fixtureId": "nhl-2026020419",
        "away": "CGY",
        "home": "NYR",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "NYR",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "NYR 13-10-1 (.563) tops CGY 11-14-2 (.444) and hosts.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020419",
        "away": "CGY",
        "home": "NYR",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nhl-2026020420": {
    "openai": {
      "winner": "TOR",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor TOR on the road: its 10-14-3 record outweighs the venue edge for PIT (7-15-2).",
      "scoreForecast": {
        "fixtureId": "nhl-2026020420",
        "away": "TOR",
        "home": "PIT",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "TOR",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "10-14-3 vs 7-15-2",
      "scoreForecast": {
        "fixtureId": "nhl-2026020420",
        "away": "TOR",
        "home": "PIT",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "TOR",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "10-14-3 better than 7-15-2; away pick",
      "scoreForecast": {
        "fixtureId": "nhl-2026020420",
        "away": "TOR",
        "home": "PIT",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "TOR",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "TOR 10-14-3 (.426) tops host PIT 7-15-2 (.333).",
      "scoreForecast": {
        "fixtureId": "nhl-2026020420",
        "away": "TOR",
        "home": "PIT",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nhl-2026020421": {
    "openai": {
      "winner": "CAR",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "CAR brings the better record (19-3-3 vs. 16-7-3) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020421",
        "away": "OTT",
        "home": "CAR",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "CAR",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "19-3-3 home vs 16-7-3",
      "scoreForecast": {
        "fixtureId": "nhl-2026020421",
        "away": "OTT",
        "home": "CAR",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "CAR",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "19-3-3 better than 16-7-3; home hosts",
      "scoreForecast": {
        "fixtureId": "nhl-2026020421",
        "away": "OTT",
        "home": "CAR",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "CAR",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "CAR 19-3-3 (.820) tops OTT 16-7-3 (.673) and hosts.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020421",
        "away": "OTT",
        "home": "CAR",
        "awayScore": 2,
        "homeScore": 5,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nhl-2026020422": {
    "openai": {
      "winner": "STL",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "STL brings the better record (14-9-3 vs. 11-11-0) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020422",
        "away": "WSH",
        "home": "STL",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "STL",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "14-9-3 home vs 11-11-0",
      "scoreForecast": {
        "fixtureId": "nhl-2026020422",
        "away": "WSH",
        "home": "STL",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "STL",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "14-9-3 better than 11-11-0; home hosts",
      "scoreForecast": {
        "fixtureId": "nhl-2026020422",
        "away": "WSH",
        "home": "STL",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "STL",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "STL 14-9-3 (.596) tops WSH 11-11-0 (.500) and hosts.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020422",
        "away": "WSH",
        "home": "STL",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nhl-2026020423": {
    "openai": {
      "winner": "NYI",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor NYI on the road: its 12-7-5 record outweighs the venue edge for PHI (9-12-6).",
      "scoreForecast": {
        "fixtureId": "nhl-2026020423",
        "away": "NYI",
        "home": "PHI",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "NYI",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "12-7-5 vs 9-12-6",
      "scoreForecast": {
        "fixtureId": "nhl-2026020423",
        "away": "NYI",
        "home": "PHI",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "NYI",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "12-7-5 better than 9-12-6; away pick",
      "scoreForecast": {
        "fixtureId": "nhl-2026020423",
        "away": "NYI",
        "home": "PHI",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "NYI",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "NYI 12-7-5 (.604) tops host PHI 9-12-6 (.444).",
      "scoreForecast": {
        "fixtureId": "nhl-2026020423",
        "away": "NYI",
        "home": "PHI",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nhl-2026020424": {
    "openai": {
      "winner": "DAL",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "DAL brings the better record (15-8-2 vs. 14-10-3) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020424",
        "away": "UTA",
        "home": "DAL",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "DAL",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "15-8-2 home vs 14-10-3",
      "scoreForecast": {
        "fixtureId": "nhl-2026020424",
        "away": "UTA",
        "home": "DAL",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "DAL",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "15-8-2 better than 14-10-3; home hosts",
      "scoreForecast": {
        "fixtureId": "nhl-2026020424",
        "away": "UTA",
        "home": "DAL",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "DAL",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "DAL 15-8-2 (.640) tops UTA 14-10-3 (.574) and hosts.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020424",
        "away": "UTA",
        "home": "DAL",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nhl-2026020425": {
    "openai": {
      "winner": "COL",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "COL brings the better record (14-7-3 vs. 11-14-2) and gets this one at home.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020425",
        "away": "SJS",
        "home": "COL",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "COL",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "14-7-3 home vs 11-14-2",
      "scoreForecast": {
        "fixtureId": "nhl-2026020425",
        "away": "SJS",
        "home": "COL",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "COL",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "14-7-3 better than 11-14-2; home hosts",
      "scoreForecast": {
        "fixtureId": "nhl-2026020425",
        "away": "SJS",
        "home": "COL",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "COL",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "COL 14-7-3 (.646) tops SJS 11-14-2 (.444) and hosts.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020425",
        "away": "SJS",
        "home": "COL",
        "awayScore": 1,
        "homeScore": 4,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nhl-2026020426": {
    "openai": {
      "winner": "ANA",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor ANA on the road: its 12-13-1 record outweighs the venue edge for LAK (8-12-2).",
      "scoreForecast": {
        "fixtureId": "nhl-2026020426",
        "away": "ANA",
        "home": "LAK",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "ANA",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "12-13-1 vs 8-12-2",
      "scoreForecast": {
        "fixtureId": "nhl-2026020426",
        "away": "ANA",
        "home": "LAK",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "ANA",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "12-13-1 better than 8-12-2; away pick",
      "scoreForecast": {
        "fixtureId": "nhl-2026020426",
        "away": "ANA",
        "home": "LAK",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "ANA",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "ANA 12-13-1 (.481) tops host LAK 8-12-2 (.409).",
      "scoreForecast": {
        "fixtureId": "nhl-2026020426",
        "away": "ANA",
        "home": "LAK",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nhl-2026020427": {
    "openai": {
      "winner": "EDM",
      "receivedAt": "2026-11-27T22:31:37.084242Z",
      "model": "gpt-6.2-astra",
      "reason": "I favor EDM on the road: its 17-6-4 record outweighs the venue edge for SEA (11-10-1).",
      "scoreForecast": {
        "fixtureId": "nhl-2026020427",
        "away": "EDM",
        "home": "SEA",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:31:37.084242Z"
      }
    },
    "claude": {
      "winner": "EDM",
      "receivedAt": "2026-11-27T22:39:34.327626Z",
      "model": "claude-opus-5-5",
      "reason": "17-6-4 vs 11-10-1",
      "scoreForecast": {
        "fixtureId": "nhl-2026020427",
        "away": "EDM",
        "home": "SEA",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:39:34.327626Z"
      },
      "responseId": "msg_011ChUEd9vx47JGy2UpmMUpb"
    },
    "muse": {
      "winner": "EDM",
      "receivedAt": "2026-11-27T22:39:33.696306Z",
      "model": "muse-wonder-1.0",
      "reason": "17-6-4 better than 11-10-1; away pick",
      "scoreForecast": {
        "fixtureId": "nhl-2026020427",
        "away": "EDM",
        "home": "SEA",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-27T22:39:33.696306Z"
      },
      "responseId": "chatcmpl-01a21f29-f6ed-7113-8c96-e354d68dcf33"
    },
    "grok": {
      "winner": "EDM",
      "receivedAt": "2026-11-27T22:41:15.200572Z",
      "model": "grok-4.7",
      "reason": "EDM 17-6-4 (.704) tops host SEA 11-10-1 (.523).",
      "scoreForecast": {
        "fixtureId": "nhl-2026020427",
        "away": "EDM",
        "home": "SEA",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-27T22:41:15.200572Z"
      },
      "responseId": "11ed9815-c2d2-956d-8b72-fd43a00d653f"
    }
  },
  "nfl-espn-401873087": {
    "openai": {
      "winner": "CIN",
      "receivedAt": "2026-11-28T16:56:03.426566252Z",
      "model": "gpt-6.2-astra",
      "reason": "Cincinnati has scored 298 points in 10 games; New Orleans has allowed 257. The Bengals' scoring edge should hold at home.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873087",
        "away": "NO",
        "home": "CIN",
        "awayScore": 20,
        "homeScore": 31,
        "receivedAt": "2026-11-28T16:56:03.426566252Z"
      }
    },
    "muse": {
      "winner": "CIN",
      "receivedAt": "2026-11-28T16:58:30.899989Z",
      "model": "muse-wonder-1.0",
      "reason": "CIN is 7-3 with 298 PF and 215 PA, while NO is 3-7 and has allowed 257 points; home field reinforces Cincinnati.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873087",
        "away": "NO",
        "home": "CIN",
        "awayScore": 17,
        "homeScore": 31,
        "receivedAt": "2026-11-28T16:58:30.899989Z"
      },
      "responseId": "chatcmpl-01a22318-1634-766b-a452-71eef1b03b39"
    },
    "claude": {
      "winner": "CIN",
      "receivedAt": "2026-11-29T02:19:19.776139Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, CIN scored 298 PF versus NO 215, and the records are 7-3 versus 3-7. NO lacks TE Johnson, and tackles Fuaga and Richards are questionable.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873087",
        "away": "NO",
        "home": "CIN",
        "awayScore": 20,
        "homeScore": 28,
        "receivedAt": "2026-11-29T02:19:19.776139Z"
      },
      "responseId": "msg_011ChWRDxUH5QzYEVjLsg8As"
    },
    "grok": {
      "winner": "CIN",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Cincinnati is 7-3, New Orleans 3-7; New Orleans leads league in pass attempts and allowed 29 sacks.",
      "risk": "If Cincinnati’s questionable WR Tee Higgins cannot play and New Orleans passes for high yardage, New Orleans could win.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873087",
        "away": "NO",
        "home": "CIN",
        "awayScore": 21,
        "homeScore": 28,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nfl.com/news/nfl-week-12-injury-report-2026-season",
        "https://www.bengals.com/news/game-preview-2026-week-12-bengals-saints"
      ]
    }
  },
  "nfl-espn-401873085": {
    "openai": {
      "winner": "HOU",
      "receivedAt": "2026-11-28T16:56:03.426566252Z",
      "model": "gpt-6.2-astra",
      "reason": "Houston has outscored opponents 259–222, while Baltimore has been outscored 294–242. That difference matters more than the teams' four wins apiece.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873085",
        "away": "BAL",
        "home": "HOU",
        "awayScore": 21,
        "homeScore": 27,
        "receivedAt": "2026-11-28T16:56:03.426566252Z"
      }
    },
    "muse": {
      "winner": "HOU",
      "receivedAt": "2026-11-28T16:58:30.899989Z",
      "model": "muse-wonder-1.0",
      "reason": "HOU has scored 259 and allowed 222 in fewer games, whereas BAL has allowed 294; Houston's stronger totals plus home field decide it.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873085",
        "away": "BAL",
        "home": "HOU",
        "awayScore": 20,
        "homeScore": 24,
        "receivedAt": "2026-11-28T16:58:30.899989Z"
      },
      "responseId": "chatcmpl-01a22318-1634-766b-a452-71eef1b03b39"
    },
    "claude": {
      "winner": "HOU",
      "receivedAt": "2026-11-28T17:06:14.065188Z",
      "model": "claude-opus-5-5",
      "reason": "HOU hosts with stronger defense, 222 PA versus BAL's 294 PA; market favors Houston at -333.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873085",
        "away": "BAL",
        "home": "HOU",
        "awayScore": 20,
        "homeScore": 24,
        "receivedAt": "2026-11-28T17:06:14.065188Z"
      },
      "responseId": "msg_011ChVh3X3QNd83STbfEmTFZ"
    }
  },
  "nfl-espn-401873088": {
    "openai": {
      "winner": "NYG",
      "receivedAt": "2026-11-28T16:56:03.426566252Z",
      "model": "gpt-6.2-astra",
      "reason": "The Giants have a positive point differential, while Indianapolis has conceded 297 points in 11 games. I expect New York to make more of its scoring opportunities.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873088",
        "away": "NYG",
        "home": "IND",
        "awayScore": 27,
        "homeScore": 19,
        "receivedAt": "2026-11-28T16:56:03.426566252Z"
      }
    },
    "muse": {
      "winner": "NYG",
      "receivedAt": "2026-11-28T16:58:30.899989Z",
      "model": "muse-wonder-1.0",
      "reason": "NYG is 6-3-1 with a positive 226-214 scoring margin, while IND is 3-8 and has conceded 297 points overall.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873088",
        "away": "NYG",
        "home": "IND",
        "awayScore": 24,
        "homeScore": 17,
        "receivedAt": "2026-11-28T16:58:30.899989Z"
      },
      "responseId": "chatcmpl-01a22318-1634-766b-a452-71eef1b03b39"
    },
    "claude": {
      "winner": "NYG",
      "receivedAt": "2026-11-28T17:06:14.065188Z",
      "model": "claude-opus-5-5",
      "reason": "NYG 6-3-1 with positive differential faces 3-8 IND allowing 297 points; Giants -267 on road.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873088",
        "away": "NYG",
        "home": "IND",
        "awayScore": 24,
        "homeScore": 19,
        "receivedAt": "2026-11-28T17:06:14.065188Z"
      },
      "responseId": "msg_011ChVh3X3QNd83STbfEmTFZ"
    },
    "grok": {
      "winner": "NYG",
      "receivedAt": "2026-11-28T17:49:40.814420Z",
      "model": "grok-4.3",
      "reason": "If Abdul Carter can repeat 12 pressures and 2 sacks against IND's missing Jalen Travis, NYG could limit Richardson's options.",
      "counterpoint": "IND ranks 29th in rush yards allowed; if Jonathan Taylor exceeds 43.3 yards per game, IND could run away from obvious passing downs.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873088",
        "away": "NYG",
        "home": "IND",
        "awayScore": 24,
        "homeScore": 17,
        "receivedAt": "2026-11-28T17:49:40.814420Z"
      },
      "responseId": "5ee02e1a-2777-4544-a0c2-351da970fd93"
    }
  },
  "nfl-espn-401873089": {
    "openai": {
      "winner": "NYJ",
      "receivedAt": "2026-11-28T16:56:03.426566252Z",
      "model": "gpt-6.2-astra",
      "reason": "Neither defense has played well, but the Jets score about 20 points per game to Miami's 16. That modest edge is enough here.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873089",
        "away": "NYJ",
        "home": "MIA",
        "awayScore": 23,
        "homeScore": 17,
        "receivedAt": "2026-11-28T16:56:03.426566252Z"
      }
    },
    "muse": {
      "winner": "NYJ",
      "receivedAt": "2026-11-28T16:58:30.899989Z",
      "model": "muse-wonder-1.0",
      "reason": "NYJ has scored 221 points versus MIA's 157, and Miami is 1-9 despite hosting, making New York's advantage decisive.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873089",
        "away": "NYJ",
        "home": "MIA",
        "awayScore": 23,
        "homeScore": 16,
        "receivedAt": "2026-11-28T16:58:30.899989Z"
      },
      "responseId": "chatcmpl-01a22318-1634-766b-a452-71eef1b03b39"
    },
    "claude": {
      "winner": "NYJ",
      "receivedAt": "2026-11-28T17:06:14.065188Z",
      "model": "claude-opus-5-5",
      "reason": "MIA 1-9 has scored just 157 points; NYJ offense at 221 PF is better, Jets -259 favorites.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873089",
        "away": "NYJ",
        "home": "MIA",
        "awayScore": 21,
        "homeScore": 16,
        "receivedAt": "2026-11-28T17:06:14.065188Z"
      },
      "responseId": "msg_011ChVh3X3QNd83STbfEmTFZ"
    },
    "grok": {
      "winner": "MIA",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Miami is 1-9, New York Jets 3-8; Miami has taken three consecutive meetings and seven of last eight.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873089",
        "away": "NYJ",
        "home": "MIA",
        "awayScore": 17,
        "homeScore": 24,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nfl.com/news/nfl-week-12-injury-report-2026-season",
        "https://www.miamidolphins.com/news/game-preview-miami-dolphins-vs-new-york-jets-x4346"
      ]
    }
  },
  "nfl-espn-401873084": {
    "openai": {
      "winner": "MIN",
      "receivedAt": "2026-11-28T16:56:03.426566252Z",
      "model": "gpt-6.2-astra",
      "reason": "Minnesota allows about 16 points per game to Atlanta's 26. The Vikings' own modest scoring keeps this from being a blowout pick.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873084",
        "away": "ATL",
        "home": "MIN",
        "awayScore": 17,
        "homeScore": 23,
        "receivedAt": "2026-11-28T16:56:03.426566252Z"
      }
    },
    "muse": {
      "winner": "MIN",
      "receivedAt": "2026-11-28T16:58:30.899989Z",
      "model": "muse-wonder-1.0",
      "reason": "MIN is 7-3 and has allowed only 161 points, while ATL is 3-7 with 258 allowed; Minnesota's defense and home field prevail.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873084",
        "away": "ATL",
        "home": "MIN",
        "awayScore": 16,
        "homeScore": 21,
        "receivedAt": "2026-11-28T16:58:30.899989Z"
      },
      "responseId": "chatcmpl-01a22318-1634-766b-a452-71eef1b03b39"
    },
    "claude": {
      "winner": "MIN",
      "receivedAt": "2026-11-29T02:19:19.776139Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, MIN is 7-3 with 161 PA versus ATL 3-7 allowing 258. ATL is missing guard Bergeron plus receivers Branch and Dotson, thinning its passing options.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873084",
        "away": "ATL",
        "home": "MIN",
        "awayScore": 16,
        "homeScore": 21,
        "receivedAt": "2026-11-29T02:19:19.776139Z"
      },
      "responseId": "msg_011ChWRDxUH5QzYEVjLsg8As",
      "counterpoint": "MIN offense stalls without Addison and Darrisaw, and ATL's season-wide higher scoring output prevails."
    }
  },
  "nfl-espn-401873090": {
    "openai": {
      "winner": "JAX",
      "receivedAt": "2026-11-28T16:56:03.426566252Z",
      "model": "gpt-6.2-astra",
      "reason": "Jacksonville scores about 29 points per game and gives up 17. Tennessee allows 29 per game, giving Jacksonville the clearest two-way edge on the slate.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873090",
        "away": "TEN",
        "home": "JAX",
        "awayScore": 17,
        "homeScore": 34,
        "receivedAt": "2026-11-28T16:56:03.426566252Z"
      }
    },
    "muse": {
      "winner": "JAX",
      "receivedAt": "2026-11-28T16:58:30.899989Z",
      "model": "muse-wonder-1.0",
      "reason": "JAX is 7-3 with 287 PF and 167 PA, dwarfing 1-9 TEN's 197 PF and 290 PA before adding home field.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873090",
        "away": "TEN",
        "home": "JAX",
        "awayScore": 13,
        "homeScore": 34,
        "receivedAt": "2026-11-28T16:58:30.899989Z"
      },
      "responseId": "chatcmpl-01a22318-1634-766b-a452-71eef1b03b39"
    },
    "claude": {
      "winner": "JAX",
      "receivedAt": "2026-11-28T17:06:14.065188Z",
      "model": "claude-opus-5-5",
      "reason": "JAX 7-3 at +120 differential hosts 1-9 TEN allowing 290 points; Jaguars -930 favorites.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873090",
        "away": "TEN",
        "home": "JAX",
        "awayScore": 13,
        "homeScore": 29,
        "receivedAt": "2026-11-28T17:06:14.065188Z"
      },
      "responseId": "msg_011ChVh3X3QNd83STbfEmTFZ"
    },
    "grok": {
      "winner": "JAX",
      "receivedAt": "2026-11-28T17:49:40.814420Z",
      "model": "grok-4.3",
      "reason": "If JAX can avoid the 12 pressures Lawrence faced vs Abdul Carter and exploit TEN's missing Flott and Burgess, they could score early.",
      "counterpoint": "JAX averaged 36.5 points before the NYG loss; if Mekari and Hainsey remain out/questionable, TEN could pressure and keep it close.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873090",
        "away": "TEN",
        "home": "JAX",
        "awayScore": 20,
        "homeScore": 30,
        "receivedAt": "2026-11-28T17:49:40.814420Z"
      },
      "responseId": "5ee02e1a-2777-4544-a0c2-351da970fd93"
    }
  },
  "nfl-espn-401873093": {
    "openai": {
      "winner": "NE",
      "receivedAt": "2026-11-28T16:56:03.426566252Z",
      "model": "gpt-6.2-astra",
      "reason": "The Chargers have scored 168 points and allowed 266 through 10 games. New England's 221 points over the same span are enough to favor the road team.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873093",
        "away": "NE",
        "home": "LAC",
        "awayScore": 27,
        "homeScore": 17,
        "receivedAt": "2026-11-28T16:56:03.426566252Z"
      }
    },
    "muse": {
      "winner": "NE",
      "receivedAt": "2026-11-28T16:58:30.899989Z",
      "model": "muse-wonder-1.0",
      "reason": "NE is 5-5 and has scored 221 points, while LAC is 1-9 with only 168 scored and 266 allowed overall.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873093",
        "away": "NE",
        "home": "LAC",
        "awayScore": 24,
        "homeScore": 17,
        "receivedAt": "2026-11-28T16:58:30.899989Z"
      },
      "responseId": "chatcmpl-01a22318-1634-766b-a452-71eef1b03b39"
    },
    "claude": {
      "winner": "NE",
      "receivedAt": "2026-11-28T17:06:14.065188Z",
      "model": "claude-opus-5-5",
      "reason": "NE 5-5 outscores 1-9 LAC, which has only 168 PF; Patriots -150 despite traveling.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873093",
        "away": "NE",
        "home": "LAC",
        "awayScore": 21,
        "homeScore": 17,
        "receivedAt": "2026-11-28T17:06:14.065188Z"
      },
      "responseId": "msg_011ChVh3X3QNd83STbfEmTFZ"
    },
    "grok": {
      "winner": "NE",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "New England is 5-5, LA Chargers 1-9; Chargers starting first-time QB DJ Uiagalelei.",
      "risk": "If Chargers’ first-time starter throws for multiple scores, LA Chargers could win.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873093",
        "away": "NE",
        "home": "LAC",
        "awayScore": 24,
        "homeScore": 21,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nfl.com/news/nfl-week-12-injury-report-2026-season",
        "https://www.chargers.com/news/dj-uiagalelei-justin-herbert-starter-patriots-2026"
      ]
    }
  },
  "nfl-espn-401873092": {
    "openai": {
      "winner": "WSH",
      "receivedAt": "2026-11-28T16:56:03.426566252Z",
      "model": "gpt-6.2-astra",
      "reason": "Arizona has allowed 323 points in 11 games, nearly 30 per game, while scoring just 191. Washington can win without an unusually strong offensive outing.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873092",
        "away": "WSH",
        "home": "ARI",
        "awayScore": 27,
        "homeScore": 17,
        "receivedAt": "2026-11-28T16:56:03.426566252Z"
      }
    },
    "claude": {
      "winner": "WSH",
      "receivedAt": "2026-11-28T17:06:14.065188Z",
      "model": "claude-opus-5-5",
      "reason": "ARI has allowed 323 points at 3-8; WSH 4-5-1 is -345 road favorite.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873092",
        "away": "WSH",
        "home": "ARI",
        "awayScore": 26,
        "homeScore": 20,
        "receivedAt": "2026-11-28T17:06:14.065188Z"
      },
      "responseId": "msg_011ChVh3X3QNd83STbfEmTFZ"
    },
    "grok": {
      "winner": "WSH",
      "receivedAt": "2026-11-28T17:49:40.814420Z",
      "model": "grok-4.3",
      "reason": "If Jayden Daniels can repeat the 47-yard rush vs CIN and ARI's new coordinator cannot solve short fields, WSH could win with field position.",
      "counterpoint": "ARI scored one offensive TD in three games; if Josh Johnson can protect the ball and keep drives alive, ARI could stay within one score.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873092",
        "away": "WSH",
        "home": "ARI",
        "awayScore": 24,
        "homeScore": 17,
        "receivedAt": "2026-11-28T17:49:40.814420Z"
      },
      "responseId": "5ee02e1a-2777-4544-a0c2-351da970fd93"
    },
    "muse": {
      "winner": "WSH",
      "receivedAt": "2026-11-29T02:19:21.574115Z",
      "model": "muse-wonder-1.0",
      "reason": "Jayden Daniels practiced fully all week and Washington can lean on Jacory Croskey-Merritt against Arizona's bottom-five run defense, while Josh Johnson starts for Carson Beck behind an offensive line missing Jon Gaines.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873092",
        "away": "WSH",
        "home": "ARI",
        "awayScore": 27,
        "homeScore": 20,
        "receivedAt": "2026-11-29T02:19:21.574115Z"
      },
      "responseId": "chatcmpl-01a22519-8e24-71c2-9568-07ac035023f2",
      "counterpoint": "Trey McBride could keep Arizona close against a Washington defense allowing nearly 76% completions and 804 receiving yards to tight ends, especially if Washington's recent first-quarter scoring drought continues."
    }
  },
  "nfl-espn-401873091": {
    "openai": {
      "winner": "SEA",
      "receivedAt": "2026-11-28T16:56:03.426566252Z",
      "model": "gpt-6.2-astra",
      "reason": "San Francisco has the stronger season profile and won the first meeting, but Brock Purdy is out and Seattle gets Sam Darnold and Charles Cross back. Seattle's other line absences make this close.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873091",
        "away": "SEA",
        "home": "SF",
        "awayScore": 24,
        "homeScore": 23,
        "receivedAt": "2026-11-28T16:56:03.426566252Z"
      }
    },
    "muse": {
      "winner": "SEA",
      "receivedAt": "2026-11-28T16:58:30.899989Z",
      "model": "muse-wonder-1.0",
      "reason": "SF's 9-1 record is formidable, but Brock Purdy is out, Mac Jones starts, and Seattle returns Sam Darnold and Charles Cross.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873091",
        "away": "SEA",
        "home": "SF",
        "awayScore": 27,
        "homeScore": 24,
        "receivedAt": "2026-11-28T16:58:30.899989Z"
      },
      "responseId": "chatcmpl-01a22318-1634-766b-a452-71eef1b03b39"
    },
    "claude": {
      "winner": "SEA",
      "receivedAt": "2026-11-28T17:06:14.065188Z",
      "model": "claude-opus-5-5",
      "reason": "Purdy out with Mac Jones starting; SEA defense allows 175 points, Darnold returns; Seattle -122 despite SF 9-1.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873091",
        "away": "SEA",
        "home": "SF",
        "awayScore": 23,
        "homeScore": 20,
        "receivedAt": "2026-11-28T17:06:14.065188Z"
      },
      "responseId": "msg_011ChVh3X3QNd83STbfEmTFZ"
    },
    "grok": {
      "winner": "SF",
      "receivedAt": "2026-11-28T17:29:37.036092Z",
      "model": "grok-4.3",
      "reason": "Mac Jones starting for injured Brock Purdy still gives SF superior QB protection matchup vs. Seattle's makeshift RT Josh Jones and injured LG Quenton Nelson.",
      "counterpoint": "Grok’s risk: Seattle's returning QB Sam Darnold and LT Charles Cross could stabilize protection enough to swing outcome to SEA. This forecast used Grok 4.3 as a fallback. Seattle reported its plan to move Josh Jones to right tackle; the starting lineup is not yet confirmed.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873091",
        "away": "SEA",
        "home": "SF",
        "awayScore": 23,
        "homeScore": 27,
        "receivedAt": "2026-11-28T17:29:37.036092Z"
      },
      "responseId": "80756c90-3e1f-412a-a34d-bbff28fc63cf"
    }
  },
  "nfl-espn-401873086": {
    "openai": {
      "winner": "CLE",
      "receivedAt": "2026-11-28T16:56:03.426566252Z",
      "model": "gpt-6.2-astra",
      "reason": "The Raiders have scored more per game than Cleveland but allowed nearly 30 per game. Cleveland's defense and home field tip a close call.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873086",
        "away": "LV",
        "home": "CLE",
        "awayScore": 20,
        "homeScore": 24,
        "receivedAt": "2026-11-28T16:56:03.426566252Z"
      }
    },
    "muse": {
      "winner": "CLE",
      "receivedAt": "2026-11-28T16:58:30.899989Z",
      "model": "muse-wonder-1.0",
      "reason": "CLE is 6-4 compared with LV's 4-7 and 327 points allowed; Cleveland's record and home field narrowly outweigh its scoring deficit.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873086",
        "away": "LV",
        "home": "CLE",
        "awayScore": 20,
        "homeScore": 23,
        "receivedAt": "2026-11-28T16:58:30.899989Z"
      },
      "responseId": "chatcmpl-01a22318-1634-766b-a452-71eef1b03b39"
    },
    "grok": {
      "winner": "CLE",
      "receivedAt": "2026-11-28T17:49:40.814420Z",
      "model": "grok-4.3",
      "reason": "If CLE can exploit LV's missing Powers-Johnson, Butler, Hemingway and Keenan III at the line of scrimmage, they could win a low-scoring game.",
      "counterpoint": "LV scored 275 and allowed 327 in 11 games; if Bowers plays despite questionable tag, LV could create mismatches and outgain CLE.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873086",
        "away": "LV",
        "home": "CLE",
        "awayScore": 20,
        "homeScore": 23,
        "receivedAt": "2026-11-28T17:49:40.814420Z"
      },
      "responseId": "5ee02e1a-2777-4544-a0c2-351da970fd93"
    },
    "claude": {
      "winner": "CLE",
      "receivedAt": "2026-11-29T02:19:19.776139Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, CLE is 6-4 with 220 PA versus LV 4-7 allowing 327. LV has three defensive tackles and Powers-Johnson out, weakening both lines.",
      "scoreForecast": {
        "fixtureId": "nfl-espn-401873086",
        "away": "LV",
        "home": "CLE",
        "awayScore": 20,
        "homeScore": 23,
        "receivedAt": "2026-11-29T02:19:19.776139Z"
      },
      "responseId": "msg_011ChWRDxUH5QzYEVjLsg8As",
      "counterpoint": "LV's season-wide 275 PF offense, possibly with Bowers active, outscores CLE's modest season-wide 188 PF attack."
    }
  },
  "0022600305": {
    "openai": {
      "winner": "CLE",
      "receivedAt": "2026-11-28T17:05:34.601976967Z",
      "model": "gpt-6.2-astra",
      "reason": "Miami has the better record, but the teams' average scoring margins differ by just half a point. Cleveland's home floor tips a close call.",
      "scoreForecast": {
        "fixtureId": "0022600305",
        "away": "MIA",
        "home": "CLE",
        "awayScore": 116,
        "homeScore": 118,
        "receivedAt": "2026-11-28T17:05:34.601976967Z"
      }
    },
    "claude": {
      "winner": "MIA",
      "receivedAt": "2026-11-28T17:10:22.511052Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, MIA is 11-7 with a +0.9 overall margin (119.1 scored, 118.2 allowed) versus CLE at 9-10 with +0.4 overall (117.4, 117.0). CLE hosts, which narrows a near-even matchup.",
      "scoreForecast": {
        "fixtureId": "0022600305",
        "away": "MIA",
        "home": "CLE",
        "awayScore": 118,
        "homeScore": 116,
        "receivedAt": "2026-11-28T17:10:22.511052Z"
      },
      "responseId": "msg_011ChVhMchjG1yB6HCh3DFiN"
    },
    "muse": {
      "winner": "MIA",
      "receivedAt": "2026-11-28T17:10:27.929485Z",
      "model": "muse-wonder-1.0",
      "reason": "Season-wide, MIA is 11-7 with 119.1 points scored and 118.2 allowed per game; CLE is 9-10 with 117.4 scored and 117.0 allowed. MIA hosts is not stated; CLE hosts.",
      "scoreForecast": {
        "fixtureId": "0022600305",
        "away": "MIA",
        "home": "CLE",
        "awayScore": 118,
        "homeScore": 117,
        "receivedAt": "2026-11-28T17:10:27.929485Z"
      },
      "responseId": "chatcmpl-01a22323-0725-72db-83ec-90ad0efea31e"
    },
    "grok": {
      "winner": "MIA",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Miami is 11-7, Cleveland 9-10; Cleveland eliminated from NBA Cup after Detroit’s win.",
      "risk": "If Miami cannot repeat its 108-105 win over Knicks and Cleveland plays at home, Cleveland could win.",
      "scoreForecast": {
        "fixtureId": "0022600305",
        "away": "MIA",
        "home": "CLE",
        "awayScore": 110,
        "homeScore": 105,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nba.com/games?date=2026-11-29",
        "https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"
      ]
    }
  },
  "0022600302": {
    "openai": {
      "winner": "MEM",
      "receivedAt": "2026-11-28T17:05:34.601976967Z",
      "model": "gpt-6.2-astra",
      "reason": "Both teams have 15 wins, but Memphis scores more and allows fewer points per game than Los Angeles. Home court adds to that edge.",
      "scoreForecast": {
        "fixtureId": "0022600302",
        "away": "LAL",
        "home": "MEM",
        "awayScore": 113,
        "homeScore": 118,
        "receivedAt": "2026-11-28T17:05:34.601976967Z"
      }
    },
    "claude": {
      "winner": "MEM",
      "receivedAt": "2026-11-28T17:10:22.511052Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, MEM is 15-5 with a +9.2 overall margin (119.8 scored, 110.6 allowed) versus LAL at 15-4 with +6.2 overall. MEM hosts.",
      "scoreForecast": {
        "fixtureId": "0022600302",
        "away": "LAL",
        "home": "MEM",
        "awayScore": 113,
        "homeScore": 116,
        "receivedAt": "2026-11-28T17:10:22.511052Z"
      },
      "responseId": "msg_011ChVhMchjG1yB6HCh3DFiN"
    },
    "muse": {
      "winner": "MEM",
      "receivedAt": "2026-11-28T17:10:27.929485Z",
      "model": "muse-wonder-1.0",
      "reason": "Season-wide, MEM is 15-5 with 119.8 points per game and projects near 116 against LAL's 112.0 allowed; LAL is 15-4. MEM hosts.",
      "scoreForecast": {
        "fixtureId": "0022600302",
        "away": "LAL",
        "home": "MEM",
        "awayScore": 114,
        "homeScore": 116,
        "receivedAt": "2026-11-28T17:10:27.929485Z"
      },
      "responseId": "chatcmpl-01a22323-0725-72db-83ec-90ad0efea31e"
    },
    "grok": {
      "winner": "LAL",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Lakers are 15-4 after Nov. 27 loss; Memphis is 15-5 after beating Minnesota.",
      "risk": "If Memphis repeats its 114-109 win over Minnesota and home crowd boosts them, Memphis could win.",
      "scoreForecast": {
        "fixtureId": "0022600302",
        "away": "LAL",
        "home": "MEM",
        "awayScore": 112,
        "homeScore": 108,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nba.com/games?date=2026-11-27",
        "https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"
      ]
    }
  },
  "0022600303": {
    "openai": {
      "winner": "SAS",
      "receivedAt": "2026-11-28T17:05:34.601976967Z",
      "model": "gpt-6.2-astra",
      "reason": "Boston allows just 102.1 points per game, but San Antonio averages 5.4 more points on offense and has the stronger overall scoring margin.",
      "scoreForecast": {
        "fixtureId": "0022600303",
        "away": "BOS",
        "home": "SAS",
        "awayScore": 106,
        "homeScore": 112,
        "receivedAt": "2026-11-28T17:05:34.601976967Z"
      }
    },
    "claude": {
      "winner": "SAS",
      "receivedAt": "2026-11-28T17:10:22.511052Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, SAS is 16-4 with a +10.8 overall margin (116.3 scored, 105.5 allowed) versus BOS at 12-7 with +8.8 overall (110.9, 102.1). SAS hosts.",
      "scoreForecast": {
        "fixtureId": "0022600303",
        "away": "BOS",
        "home": "SAS",
        "awayScore": 105,
        "homeScore": 111,
        "receivedAt": "2026-11-28T17:10:22.511052Z"
      },
      "responseId": "msg_011ChVhMchjG1yB6HCh3DFiN"
    },
    "muse": {
      "winner": "SAS",
      "receivedAt": "2026-11-28T17:10:27.929485Z",
      "model": "muse-wonder-1.0",
      "reason": "Season-wide, SAS is 16-4 with 116.3 points per game and 105.5 allowed, compared with BOS at 12-7 and 102.1 allowed. SAS hosts.",
      "scoreForecast": {
        "fixtureId": "0022600303",
        "away": "BOS",
        "home": "SAS",
        "awayScore": 108,
        "homeScore": 109,
        "receivedAt": "2026-11-28T17:10:27.929485Z"
      },
      "responseId": "chatcmpl-01a22323-0725-72db-83ec-90ad0efea31e"
    }
  },
  "0022600304": {
    "openai": {
      "winner": "PHX",
      "receivedAt": "2026-11-28T17:05:34.601976967Z",
      "model": "gpt-6.2-astra",
      "reason": "Phoenix scores 5.8 more points per game and allows slightly fewer. Utah's home floor narrows the gap without erasing it.",
      "scoreForecast": {
        "fixtureId": "0022600304",
        "away": "PHX",
        "home": "UTA",
        "awayScore": 115,
        "homeScore": 109,
        "receivedAt": "2026-11-28T17:05:34.601976967Z"
      }
    },
    "claude": {
      "winner": "PHX",
      "receivedAt": "2026-11-28T17:10:22.511052Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, PHX is 9-9 with a -1.3 overall margin versus UTA at 3-17 with -7.8 overall (107.8 scored, 115.6 allowed). UTA hosts, but the overall gap favors PHX.",
      "scoreForecast": {
        "fixtureId": "0022600304",
        "away": "PHX",
        "home": "UTA",
        "awayScore": 115,
        "homeScore": 109,
        "receivedAt": "2026-11-28T17:10:22.511052Z"
      },
      "responseId": "msg_011ChVhMchjG1yB6HCh3DFiN"
    },
    "muse": {
      "winner": "PHX",
      "receivedAt": "2026-11-28T17:10:27.929485Z",
      "model": "muse-wonder-1.0",
      "reason": "Season-wide, PHX is 9-9 with 113.6 points per game, while UTA is 3-17 and allows 115.6 per game. UTA hosts.",
      "scoreForecast": {
        "fixtureId": "0022600304",
        "away": "PHX",
        "home": "UTA",
        "awayScore": 115,
        "homeScore": 111,
        "receivedAt": "2026-11-28T17:10:27.929485Z"
      },
      "responseId": "chatcmpl-01a22323-0725-72db-83ec-90ad0efea31e"
    },
    "grok": {
      "winner": "PHX",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Phoenix is 9-9, Utah 3-17; both teams lost on Friday.",
      "risk": "If Utah plays better at home after Friday’s loss, Utah could win.",
      "scoreForecast": {
        "fixtureId": "0022600304",
        "away": "PHX",
        "home": "UTA",
        "awayScore": 115,
        "homeScore": 108,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nba.com/games?date=2026-11-29",
        "https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"
      ]
    }
  },
  "0022600306": {
    "openai": {
      "winner": "DET",
      "receivedAt": "2026-11-28T17:05:34.601976967Z",
      "model": "gpt-6.2-astra",
      "reason": "Detroit scores 5.4 more points per game and allows 5.7 fewer than Orlando. Both sides of the matchup favor the home team.",
      "scoreForecast": {
        "fixtureId": "0022600306",
        "away": "ORL",
        "home": "DET",
        "awayScore": 107,
        "homeScore": 115,
        "receivedAt": "2026-11-28T17:05:34.601976967Z"
      }
    },
    "claude": {
      "winner": "DET",
      "receivedAt": "2026-11-28T17:10:22.511052Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, DET is 12-6 with a +6.1 overall margin (112.8 scored, 106.7 allowed) versus ORL at 7-10 with -5.0 overall (107.4, 112.4). DET hosts.",
      "scoreForecast": {
        "fixtureId": "0022600306",
        "away": "ORL",
        "home": "DET",
        "awayScore": 104,
        "homeScore": 113,
        "receivedAt": "2026-11-28T17:10:22.511052Z"
      },
      "responseId": "msg_011ChVhMchjG1yB6HCh3DFiN"
    },
    "muse": {
      "winner": "DET",
      "receivedAt": "2026-11-28T17:10:27.929485Z",
      "model": "muse-wonder-1.0",
      "reason": "Season-wide, DET is 12-6 with 112.8 points per game and 106.7 allowed; ORL is 7-10 and allows 112.4. DET hosts.",
      "scoreForecast": {
        "fixtureId": "0022600306",
        "away": "ORL",
        "home": "DET",
        "awayScore": 107,
        "homeScore": 113,
        "receivedAt": "2026-11-28T17:10:27.929485Z"
      },
      "responseId": "chatcmpl-01a22323-0725-72db-83ec-90ad0efea31e"
    },
    "grok": {
      "winner": "ORL",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Orlando beat Washington 116-91 on Nov. 28; Detroit beat Milwaukee 113-98 on Nov. 27.",
      "risk": "If Detroit repeats its 104-86 win over Orlando from Nov. 24, Detroit could win.",
      "scoreForecast": {
        "fixtureId": "0022600306",
        "away": "ORL",
        "home": "DET",
        "awayScore": 108,
        "homeScore": 102,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nba.com/game/0022600306?resume=true",
        "https://statsdmz.nba.com/pdfs/20261128/20261128_ORLWAS.pdf",
        "https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"
      ]
    }
  },
  "0022600307": {
    "openai": {
      "winner": "NYK",
      "receivedAt": "2026-11-28T17:05:34.601976967Z",
      "model": "gpt-6.2-astra",
      "reason": "Atlanta has the higher-scoring offense, but New York allows 8.7 fewer points per game. I give the stronger net scoring profile and home floor the edge.",
      "scoreForecast": {
        "fixtureId": "0022600307",
        "away": "ATL",
        "home": "NYK",
        "awayScore": 106,
        "homeScore": 112,
        "receivedAt": "2026-11-28T17:05:34.601976967Z"
      }
    },
    "claude": {
      "winner": "NYK",
      "receivedAt": "2026-11-28T17:10:22.511052Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, NYK has a +6.0 overall margin (109.4 scored, 103.4 allowed) versus ATL at +3.0 overall (115.1, 112.1). NYK hosts.",
      "scoreForecast": {
        "fixtureId": "0022600307",
        "away": "ATL",
        "home": "NYK",
        "awayScore": 108,
        "homeScore": 111,
        "receivedAt": "2026-11-28T17:10:22.511052Z"
      },
      "responseId": "msg_011ChVhMchjG1yB6HCh3DFiN"
    },
    "muse": {
      "winner": "NYK",
      "receivedAt": "2026-11-28T17:10:27.929485Z",
      "model": "muse-wonder-1.0",
      "reason": "Season-wide, NYK is 12-7 with 103.4 points allowed per game, while ATL is 12-6 and scores 115.1 per game. NYK hosts.",
      "scoreForecast": {
        "fixtureId": "0022600307",
        "away": "ATL",
        "home": "NYK",
        "awayScore": 109,
        "homeScore": 111,
        "receivedAt": "2026-11-28T17:10:27.929485Z"
      },
      "responseId": "chatcmpl-01a22323-0725-72db-83ec-90ad0efea31e"
    },
    "grok": {
      "winner": "NYK",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Knicks host at Madison Square Garden; Atlanta won 87-86 at Boston on Nov. 27.",
      "risk": "If Atlanta repeats its Friday win and Knicks struggle at home, Atlanta could win.",
      "scoreForecast": {
        "fixtureId": "0022600307",
        "away": "ATL",
        "home": "NYK",
        "awayScore": 105,
        "homeScore": 112,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nba.com/news/emirates-nba-cup-live-updates-november-27",
        "https://www.nba.com/games?date=2026-11-29"
      ]
    }
  },
  "0022600308": {
    "openai": {
      "winner": "DEN",
      "receivedAt": "2026-11-28T17:05:34.601976967Z",
      "model": "gpt-6.2-astra",
      "reason": "Both teams have the same average scoring margin, but Denver has converted its scoring into an 11–6 record against Toronto's 7–11. I lean Denver in a close road game.",
      "scoreForecast": {
        "fixtureId": "0022600308",
        "away": "DEN",
        "home": "TOR",
        "awayScore": 115,
        "homeScore": 112,
        "receivedAt": "2026-11-28T17:05:34.601976967Z"
      }
    },
    "claude": {
      "winner": "DEN",
      "receivedAt": "2026-11-28T17:10:22.511052Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, DEN is 11-6 and scores 116.2 overall versus TOR at 7-11, though the overall margins are equal at +1.2 each. TOR hosts; DEN's stronger record gets a narrow edge.",
      "scoreForecast": {
        "fixtureId": "0022600308",
        "away": "DEN",
        "home": "TOR",
        "awayScore": 115,
        "homeScore": 113,
        "receivedAt": "2026-11-28T17:10:22.511052Z"
      },
      "responseId": "msg_011ChVhMchjG1yB6HCh3DFiN"
    },
    "muse": {
      "winner": "DEN",
      "receivedAt": "2026-11-28T17:10:27.929485Z",
      "model": "muse-wonder-1.0",
      "reason": "Season-wide, the scoring averages project an even game, and DEN's 11-6 record and 116.2 points per game edge TOR's 7-11 mark. TOR hosts.",
      "scoreForecast": {
        "fixtureId": "0022600308",
        "away": "DEN",
        "home": "TOR",
        "awayScore": 114,
        "homeScore": 113,
        "receivedAt": "2026-11-28T17:10:27.929485Z"
      },
      "responseId": "chatcmpl-01a22323-0725-72db-83ec-90ad0efea31e"
    },
    "grok": {
      "winner": "DEN",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Denver defeated Utah on Nov. 27; Toronto defeated Brooklyn 124-100 at home on Nov. 27.",
      "risk": "If Toronto repeats its home win and Denver struggles on the road, Toronto could win.",
      "scoreForecast": {
        "fixtureId": "0022600308",
        "away": "DEN",
        "home": "TOR",
        "awayScore": 118,
        "homeScore": 110,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nba.com/news/emirates-nba-cup-live-updates-november-27",
        "https://www.nba.com/games?date=2026-11-29"
      ]
    }
  },
  "0022600309": {
    "openai": {
      "winner": "POR",
      "receivedAt": "2026-11-28T17:05:34.601976967Z",
      "model": "gpt-6.2-astra",
      "reason": "Portland allows 109.5 points per game, while New Orleans allows 121.6. That defensive gap makes Portland the clear home pick.",
      "scoreForecast": {
        "fixtureId": "0022600309",
        "away": "NOP",
        "home": "POR",
        "awayScore": 110,
        "homeScore": 121,
        "receivedAt": "2026-11-28T17:05:34.601976967Z"
      }
    },
    "claude": {
      "winner": "POR",
      "receivedAt": "2026-11-28T17:10:22.511052Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, POR is 13-6 with a +7.2 overall margin (116.7 scored, 109.5 allowed) versus NOP at 6-14 with -7.6 overall (114.0, 121.6). POR hosts.",
      "scoreForecast": {
        "fixtureId": "0022600309",
        "away": "NOP",
        "home": "POR",
        "awayScore": 110,
        "homeScore": 121,
        "receivedAt": "2026-11-28T17:10:22.511052Z"
      },
      "responseId": "msg_011ChVhMchjG1yB6HCh3DFiN"
    },
    "muse": {
      "winner": "POR",
      "receivedAt": "2026-11-28T17:10:27.929485Z",
      "model": "muse-wonder-1.0",
      "reason": "Season-wide, POR is 13-6 with 116.7 points per game and 109.5 allowed; NOP is 6-14 and allows 121.6. POR hosts.",
      "scoreForecast": {
        "fixtureId": "0022600309",
        "away": "NOP",
        "home": "POR",
        "awayScore": 112,
        "homeScore": 119,
        "receivedAt": "2026-11-28T17:10:27.929485Z"
      },
      "responseId": "chatcmpl-01a22323-0725-72db-83ec-90ad0efea31e"
    },
    "grok": {
      "winner": "POR",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Portland defeated Golden State 116-94 on Nov. 27; New Orleans defeated LA Clippers on Nov. 27.",
      "risk": "If New Orleans repeats its Friday win and Portland struggles at home, New Orleans could win.",
      "scoreForecast": {
        "fixtureId": "0022600309",
        "away": "NOP",
        "home": "POR",
        "awayScore": 112,
        "homeScore": 118,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nba.com/news/emirates-nba-cup-live-updates-november-27",
        "https://www.nba.com/games?date=2026-11-29"
      ]
    }
  },
  "0022600310": {
    "openai": {
      "winner": "GSW",
      "receivedAt": "2026-11-28T17:05:34.601976967Z",
      "model": "gpt-6.2-astra",
      "reason": "Golden State scores slightly more and gives up 4.5 fewer points per game than the Clippers, with home court on top.",
      "scoreForecast": {
        "fixtureId": "0022600310",
        "away": "LAC",
        "home": "GSW",
        "awayScore": 108,
        "homeScore": 116,
        "receivedAt": "2026-11-28T17:05:34.601976967Z"
      }
    },
    "claude": {
      "winner": "GSW",
      "receivedAt": "2026-11-28T17:10:22.511052Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, GSW is 10-9 with a -0.9 overall margin versus LAC at 4-14 with -7.1 overall (109.6 scored, 116.7 allowed). GSW hosts.",
      "scoreForecast": {
        "fixtureId": "0022600310",
        "away": "LAC",
        "home": "GSW",
        "awayScore": 107,
        "homeScore": 113,
        "receivedAt": "2026-11-28T17:10:22.511052Z"
      },
      "responseId": "msg_011ChVhMchjG1yB6HCh3DFiN"
    },
    "muse": {
      "winner": "GSW",
      "receivedAt": "2026-11-28T17:10:27.929485Z",
      "model": "muse-wonder-1.0",
      "reason": "Season-wide, GSW is 10-9 with 111.3 points per game, while LAC is 4-14 and allows 116.7 per game. GSW hosts.",
      "scoreForecast": {
        "fixtureId": "0022600310",
        "away": "LAC",
        "home": "GSW",
        "awayScore": 111,
        "homeScore": 114,
        "receivedAt": "2026-11-28T17:10:27.929485Z"
      },
      "responseId": "chatcmpl-01a22323-0725-72db-83ec-90ad0efea31e"
    },
    "grok": {
      "winner": "GSW",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Golden State lost 94-116 to Portland on Nov. 27; LA Clippers lost to New Orleans on Nov. 27.",
      "risk": "If LA Clippers repeats its recent form and Warriors struggle at home, LA Clippers could win.",
      "scoreForecast": {
        "fixtureId": "0022600310",
        "away": "LAC",
        "home": "GSW",
        "awayScore": 108,
        "homeScore": 115,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nba.com/news/emirates-nba-cup-live-updates-november-27",
        "https://www.nba.com/games?date=2026-11-29"
      ]
    }
  },
  "0022600311": {
    "openai": {
      "winner": "MIN",
      "receivedAt": "2026-11-28T17:05:34.601976967Z",
      "model": "gpt-6.2-astra",
      "reason": "Minnesota averages 115.8 points and allows 106.2; Sacramento averages 107.0 and allows 119.9. The gap is large on both ends.",
      "scoreForecast": {
        "fixtureId": "0022600311",
        "away": "MIN",
        "home": "SAC",
        "awayScore": 123,
        "homeScore": 106,
        "receivedAt": "2026-11-28T17:05:34.601976967Z"
      }
    },
    "claude": {
      "winner": "MIN",
      "receivedAt": "2026-11-28T17:10:22.511052Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, MIN is 14-6 with a +9.6 overall margin (115.8 scored, 106.2 allowed) versus SAC at 2-16 with -12.9 overall (107.0, 119.9). SAC hosts, but the overall gap is large.",
      "scoreForecast": {
        "fixtureId": "0022600311",
        "away": "MIN",
        "home": "SAC",
        "awayScore": 119,
        "homeScore": 106,
        "receivedAt": "2026-11-28T17:10:22.511052Z"
      },
      "responseId": "msg_011ChVhMchjG1yB6HCh3DFiN"
    },
    "muse": {
      "winner": "MIN",
      "receivedAt": "2026-11-28T17:10:27.929485Z",
      "model": "muse-wonder-1.0",
      "reason": "Season-wide, MIN is 14-6 with 115.8 points per game and 106.2 allowed; SAC is 2-16 and allows 119.9. SAC hosts.",
      "scoreForecast": {
        "fixtureId": "0022600311",
        "away": "MIN",
        "home": "SAC",
        "awayScore": 118,
        "homeScore": 107,
        "receivedAt": "2026-11-28T17:10:27.929485Z"
      },
      "responseId": "chatcmpl-01a22323-0725-72db-83ec-90ad0efea31e"
    },
    "grok": {
      "winner": "MIN",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Minnesota is 14-6, Sacramento 2-16; Minnesota scored 109 in Friday’s loss.",
      "scoreForecast": {
        "fixtureId": "0022600311",
        "away": "MIN",
        "home": "SAC",
        "awayScore": 115,
        "homeScore": 108,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nba.com/?s=opening-night-2026-27-nba",
        "https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"
      ]
    }
  },
  "nhl-2026020428": {
    "openai": {
      "winner": "MIN",
      "receivedAt": "2026-11-28T17:05:34.601976967Z",
      "model": "gpt-6.2-astra",
      "reason": "Minnesota averages 3.61 goals and allows 2.36 per game. Chicago allows 3.77, so the Wild have a clear edge even on the road.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020428",
        "away": "MIN",
        "home": "CHI",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-28T17:05:34.601976967Z"
      }
    },
    "claude": {
      "winner": "MIN",
      "receivedAt": "2026-11-28T17:10:22.511052Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, MIN is 18-4-6, scoring 3.61 and allowing 2.36 goals per game overall, versus CHI at 10-14-2, scoring 2.65 and allowing 3.77 overall. CHI hosts.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020428",
        "away": "MIN",
        "home": "CHI",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-28T17:10:22.511052Z"
      },
      "responseId": "msg_011ChVhMchjG1yB6HCh3DFiN"
    },
    "muse": {
      "winner": "MIN",
      "receivedAt": "2026-11-28T17:10:27.929485Z",
      "model": "muse-wonder-1.0",
      "reason": "Season-wide, MIN is 18-4-6 with 3.61 goals per game and 2.36 allowed; CHI is 10-14-2 and allows 3.77. CHI hosts.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020428",
        "away": "MIN",
        "home": "CHI",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-28T17:10:27.929485Z"
      },
      "responseId": "chatcmpl-01a22323-0725-72db-83ec-90ad0efea31e"
    }
  },
  "nhl-2026020429": {
    "openai": {
      "winner": "BOS",
      "receivedAt": "2026-11-28T17:05:34.601976967Z",
      "model": "gpt-6.2-astra",
      "reason": "Boston scores more and allows 1.71 fewer goals per game than Vancouver. The Bruins' scoring has a favorable matchup against a team conceding 4.43 per game.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020429",
        "away": "VAN",
        "home": "BOS",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-28T17:05:34.601976967Z"
      }
    },
    "claude": {
      "winner": "BOS",
      "receivedAt": "2026-11-28T17:10:22.511052Z",
      "model": "claude-opus-5-5",
      "reason": "Season-wide, BOS is 15-9-1, scoring 3.44 and allowing 2.72 goals per game overall, versus VAN at 6-21-1, allowing 4.43 overall. BOS hosts.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020429",
        "away": "VAN",
        "home": "BOS",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-28T17:10:22.511052Z"
      },
      "responseId": "msg_011ChVhMchjG1yB6HCh3DFiN"
    },
    "muse": {
      "winner": "BOS",
      "receivedAt": "2026-11-28T17:10:27.929485Z",
      "model": "muse-wonder-1.0",
      "reason": "Season-wide, BOS is 15-9-1 with 3.44 goals per game and 2.72 allowed; VAN is 6-21-1 and allows 4.43. BOS hosts.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020429",
        "away": "VAN",
        "home": "BOS",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-28T17:10:27.929485Z"
      },
      "responseId": "chatcmpl-01a22323-0725-72db-83ec-90ad0efea31e"
    },
    "grok": {
      "winner": "BOS",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Boston is 15-9-1, Vancouver 6-21-1; Vancouver missing Elias Pettersson.",
      "scoreForecast": {
        "fixtureId": "nhl-2026020429",
        "away": "VAN",
        "home": "BOS",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://www.nhl.com/news/vancouver-canucks-boston-bruins-game-preview-november-29-2026"
      ]
    }
  },
  "ncaam-20261129-mem-day": {
    "openai": {
      "winner": "MEM",
      "receivedAt": "2026-11-28T17:16:46.485686302Z",
      "model": "gpt-6.2-astra",
      "reason": "Dayton has the rest advantage, but 6–1 Memphis just beat a 6–2 Wake Forest team to win Battle 4 Atlantis. I favor Memphis on a neutral floor.",
      "scoreForecast": {
        "fixtureId": "ncaam-20261129-mem-day",
        "away": "MEM",
        "home": "DAYTON",
        "awayScore": 77,
        "homeScore": 68,
        "receivedAt": "2026-11-28T17:16:46.485686302Z"
      }
    },
    "claude": {
      "winner": "MEM",
      "receivedAt": "2026-11-28T17:18:28.681941Z",
      "model": "claude-opus-5-5",
      "reason": "Memphis is 6-1 overall and just won Battle 4 Atlantis 88–85 over Wake Forest. Dayton is 3-4 and lost 55–79 to Northwestern, though it has had a week off.",
      "scoreForecast": {
        "fixtureId": "ncaam-20261129-mem-day",
        "away": "MEM",
        "home": "DAYTON",
        "awayScore": 76,
        "homeScore": 70,
        "receivedAt": "2026-11-28T17:18:28.681941Z"
      },
      "responseId": "msg_011ChVhyw14V9zaQ2sa1jS4V"
    },
    "muse": {
      "winner": "MEM",
      "receivedAt": "2026-11-28T17:18:31.126586Z",
      "model": "muse-wonder-1.0",
      "reason": "Memphis's 6-1 season-wide record and 88-85 Wake Forest win outweigh Dayton's 3-4 mark and 79-55 Northwestern loss, despite Memphis playing its third game in five days.",
      "scoreForecast": {
        "fixtureId": "ncaam-20261129-mem-day",
        "away": "MEM",
        "home": "DAYTON",
        "awayScore": 78,
        "homeScore": 72,
        "receivedAt": "2026-11-28T17:18:31.126586Z"
      },
      "responseId": "chatcmpl-01a2232a-6695-768d-b353-874150550da5"
    },
    "grok": {
      "winner": "MEM",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Memphis is 6-1 and AP No. 24, averaging 85.9 points; Dayton is 3-4 and game is on neutral court.",
      "risk": "If Dayton’s Aiden Derkack scores 25-plus and Memphis struggles in its third game in five days, Dayton could win.",
      "scoreForecast": {
        "fixtureId": "ncaam-20261129-mem-day",
        "away": "MEM",
        "home": "DAYTON",
        "awayScore": 85,
        "homeScore": 78,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://daytonflyers.com/news/2026/11/28/mens-basketball-udmbb-plays-no-24-memphis-sunday-in-columbus.aspx",
        "https://gotigersgo.com/news/2026/11/28/mens-basketball-no-24-memphis-squares-off-with-dayton-in-first-ever-a10-american-showcase"
      ]
    }
  },
  "ncaam-houston-16898": {
    "openai": {
      "winner": "HOU",
      "receivedAt": "2026-11-28T17:16:46.485686302Z",
      "model": "gpt-6.2-astra",
      "reason": "No. 1 Houston is 7–0 and just beat Oakland. Queens has lost its last two and now faces Houston at the Fertitta Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-houston-16898",
        "away": "QUEENS",
        "home": "HOU",
        "awayScore": 62,
        "homeScore": 82,
        "receivedAt": "2026-11-28T17:16:46.485686302Z"
      }
    },
    "claude": {
      "winner": "HOU",
      "receivedAt": "2026-11-28T17:18:28.681941Z",
      "model": "claude-opus-5-5",
      "reason": "Houston is 7-0 overall, ranked #1, and beat Oakland Friday. Queens is 3-4 and lost its last two. Houston hosts at Fertitta Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-houston-16898",
        "away": "QUEENS",
        "home": "HOU",
        "awayScore": 55,
        "homeScore": 81,
        "receivedAt": "2026-11-28T17:18:28.681941Z"
      },
      "responseId": "msg_011ChVhyw14V9zaQ2sa1jS4V"
    },
    "muse": {
      "winner": "HOU",
      "receivedAt": "2026-11-28T17:18:31.126586Z",
      "model": "muse-wonder-1.0",
      "reason": "Houston's 7-0 season-wide record, #1 ranking, and win over Oakland contrast with Queens' 3-4 record and losses at LSU and Wofford. Houston hosts at Fertitta Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-houston-16898",
        "away": "QUEENS",
        "home": "HOU",
        "awayScore": 62,
        "homeScore": 84,
        "receivedAt": "2026-11-28T17:18:31.126586Z"
      },
      "responseId": "chatcmpl-01a2232a-6695-768d-b353-874150550da5"
    },
    "grok": {
      "winner": "HOU",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Houston beat Oakland 77-46 on Nov. 27 and hosts at home; Queens is 3-4.",
      "risk": "If Queens scores its average 85.4 points and Houston’s rebound margin does not hold, Queens could win.",
      "scoreForecast": {
        "fixtureId": "ncaam-houston-16898",
        "away": "QUEENS",
        "home": "HOU",
        "awayScore": 65,
        "homeScore": 85,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://uhcougars.com/news/2026/11/28/mens-basketball-preview-1-1-mens-basketball-continues-homestand",
        "https://queensathletics.com/news/2026/11/28/mens-basketball-queens-travels-to-1-houston"
      ]
    }
  },
  "ncaam-ohiostate-22676": {
    "openai": {
      "winner": "OH ST",
      "receivedAt": "2026-11-28T17:16:46.485686302Z",
      "model": "gpt-6.2-astra",
      "reason": "Ohio State stayed within six of No. 15 Vanderbilt at home, while Lipscomb lost by 35 at Auburn. Those are different opponents, but the recent showings and home court point toward Ohio State.",
      "scoreForecast": {
        "fixtureId": "ncaam-ohiostate-22676",
        "away": "LIPSC",
        "home": "OH ST",
        "awayScore": 66,
        "homeScore": 77,
        "receivedAt": "2026-11-28T17:16:46.485686302Z"
      }
    },
    "claude": {
      "winner": "OH ST",
      "receivedAt": "2026-11-28T17:18:28.681941Z",
      "model": "claude-opus-5-5",
      "reason": "Ohio State is 4-3 overall and lost only 66–72 to No. 15 Vanderbilt. Lipscomb is 4-5 and lost 66–101 at Auburn. Ohio State hosts at Schottenstein Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ohiostate-22676",
        "away": "LIPSC",
        "home": "OH ST",
        "awayScore": 66,
        "homeScore": 77,
        "receivedAt": "2026-11-28T17:18:28.681941Z"
      },
      "responseId": "msg_011ChVhyw14V9zaQ2sa1jS4V"
    },
    "muse": {
      "winner": "OH ST",
      "receivedAt": "2026-11-28T17:18:31.126586Z",
      "model": "muse-wonder-1.0",
      "reason": "Ohio State's 4-3 season-wide record and competitive 72-66 Vanderbilt loss contrast with Lipscomb's 4-5 record and 101-66 Auburn loss. Ohio State hosts at Schottenstein Center.",
      "scoreForecast": {
        "fixtureId": "ncaam-ohiostate-22676",
        "away": "LIPSC",
        "home": "OH ST",
        "awayScore": 68,
        "homeScore": 81,
        "receivedAt": "2026-11-28T17:18:31.126586Z"
      },
      "responseId": "chatcmpl-01a2232a-6695-768d-b353-874150550da5"
    },
    "grok": {
      "winner": "OH ST",
      "receivedAt": "2026-11-29T03:39:03.549149Z",
      "model": "grok-4.3",
      "reason": "Ohio State lost to Vanderbilt 72-66 on Nov. 24 but made 11 threes; Lipscomb is 4-5.",
      "scoreForecast": {
        "fixtureId": "ncaam-ohiostate-22676",
        "away": "LIPSC",
        "home": "OH ST",
        "awayScore": 72,
        "homeScore": 80,
        "receivedAt": "2026-11-29T03:39:03.549149Z"
      },
      "responseId": "4153375e-f50e-481f-a3f3-fb2376ee348f",
      "sources": [
        "https://ohiostatebuckeyes.com/news/2026/11/28/mens-basketball-homestand-continues-sunday-vs-lipscomb"
      ]
    }
  },
  "nhl-2026020430": {
    "openai": {
      "winner": "NSH",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:11:29Z",
      "reason": "Ottawa finishes a four-game trip through Florida, Tampa, Carolina and Nashville with a noon local start. Against a club that just let Carolina put 37 shots on net, I like Filip Forsberg to create enough off the rush for Nashville to steal a tight one.",
      "counterpoint": "Nashville was outshot 34–21 in Detroit. If that repeats, it is asking a lot of an as-yet unconfirmed goalie.",
      "sources": [
        "https://www.nhl.com/schedule/2026-11-30",
        "https://api-web.nhle.com/v1/gamecenter/2026020430/landing",
        "https://www.nhl.com/news/ottawa-senators-carolina-hurricanes-game-recap-november-28-2026",
        "https://www.nhl.com/news/nashville-predators-detroit-red-wings-game-recap-november-28-2026",
        "https://www.nhl.com/scores/htmlreports/20262027/ES020417.HTM",
        "https://www.nhl.com/senators/news/ottawa-senators-announce-2026-27-regular-season-schedule"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020430",
        "away": "OTT",
        "home": "NSH",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-29T13:11:29Z"
      }
    },
    "muse": {
      "winner": "NSH",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Nashville's 89.6% penalty kill directly counters Ottawa's 11.9% power play, while Forsberg enters off a goal-and-assist performance.",
      "counterpoint": "Stutzle's 33 points give Ottawa enough top-end creation to overcome Nashville's special-teams edge.",
      "sources": [
        "https://www.nhl.com/news/nhl-nationally-televised-games-for-week-of-november-30-2026",
        "https://www.nhl.com/predators/news/forsberg-preds-conclude-back-to-back-set-with-victory-in-detroit-2026-11-28"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020430",
        "away": "OTT",
        "home": "NSH",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "claude": {
      "winner": "OTT",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "Ottawa's season totals show 92 goals for and 81 against in 28 games, slightly better than Nashville's 82/78 in 26. Stützle's five last-five-games points can offset Forsberg's six.",
      "counterpoint": "Forsberg, with six points over the last five games, and a Nashville team that just beat Detroit could swing a one-goal game.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/news/nashville-predators-detroit-red-wings-game-recap-november-28-2026"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020430",
        "away": "OTT",
        "home": "NSH",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    },
    "grok": {
      "winner": "OTT",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Ottawa 17-8-3 has more wins than Nashville 14-6-6 and Tim Stutzle leads with 33 points.",
      "counterpoint": "If Nashville penalty kill at 89.6% neutralizes Ottawa power play, Predators could win.",
      "sources": [
        "https://www.nhl.com/predators/news/game-day-senators-vs-preds-november-30-2026-11-30",
        "https://www.nhl.com/news/nhl-nationally-televised-games-for-week-of-november-30-2026"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020430",
        "away": "OTT",
        "home": "NSH",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "nhl-2026020431": {
    "openai": {
      "winner": "CAR",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:11:29Z",
      "reason": "The Rangers scored five times in their last four games; Carolina scored 106 and allowed 58 through Saturday. I don't think New York can survive trading chances with that offense for three periods.",
      "counterpoint": "A low-event game changes it: the Rangers just beat Calgary 1–0. Neither Monday goalie is confirmed.",
      "sources": [
        "https://www.nhl.com/schedule/2026-11-30",
        "https://api-web.nhle.com/v1/gamecenter/2026020431/landing",
        "https://www.nhl.com/news/calgary-flames-new-york-rangers-game-recap-november-28-2026",
        "https://api-web.nhle.com/v1/standings/2026-11-28"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020431",
        "away": "CAR",
        "home": "NYR",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-29T13:11:29Z"
      }
    },
    "muse": {
      "winner": "NYR",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Adam Fox's 28 points in 26 games and New York's 88.2% penalty kill give the Rangers creation and defensive stability.",
      "counterpoint": "Aho's goal 20 seconds into Saturday shows Carolina's immediate transition threat; Ehlers' availability remains unconfirmed.",
      "sources": [
        "https://www.nhl.com/hurricanes/news/topic/press-releases/preview-november-30-at-ny-rangers",
        "https://www.nhl.com/rangers/news/rangers-vs-hurricanes-pregame-notes-11-30-26"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020431",
        "away": "CAR",
        "home": "NYR",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "claude": {
      "winner": "CAR",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "Carolina's season totals show 106 goals for and 58 against in 26 games, versus the Rangers' 72/70. Aho's six last-five-games points outpace Fox's five.",
      "counterpoint": "Adam Fox's recent playmaking from the Rangers blue line and unconfirmed goaltending could produce an upset in a low-scoring game.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://api-web.nhle.com/v1/gamecenter/2026020431/landing"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020431",
        "away": "CAR",
        "home": "NYR",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    },
    "grok": {
      "winner": "CAR",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Carolina 20-3-3 with 4.08 goals scored/game and 2.19 allowed versus NYR 14-11-1 allowing 2.69 goals/game.",
      "counterpoint": "If Adam Fox 28 points in 26 games leads Rangers power play, NYR could upset at home.",
      "sources": [
        "https://www.nhl.com/hurricanes/news/topic/press-releases/preview-november-30-at-ny-rangers",
        "https://www.nhl.com/news/nhl-nationally-televised-games-for-week-of-november-30-2026"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020431",
        "away": "CAR",
        "home": "NYR",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "0022600313": {
    "openai": {
      "winner": "DET",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:11:29Z",
      "reason": "Cade Cunningham's 8.3 assists a game are the part I like: make Denver defend a second action late in the clock. Both teams play Sunday, but Detroit stays put while Denver has to get from Toronto to Detroit.",
      "counterpoint": "Sunday minutes and Monday availability are unknown. If Detroit cannot put its normal creators on the floor, the travel edge alone isn't enough.",
      "sources": [
        "https://www.nba.com/game/den-vs-det-0022600313",
        "https://www.nba.com/games?date=2026-11-29",
        "https://www.nba.com/players/injury-report"
      ],
      "scoreForecast": {
        "fixtureId": "0022600313",
        "away": "DEN",
        "home": "DET",
        "awayScore": 113,
        "homeScore": 117,
        "receivedAt": "2026-11-29T13:11:29Z"
      }
    },
    "muse": {
      "winner": "DEN",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Denver's 56 paint and 21 second-chance points attack Detroit's concession of 20 offensive rebounds and 25 second-chance points; availability remains unsubmitted.",
      "counterpoint": "Denver shot 7-for-30 from three, and Detroit's 22 fast-break points could punish misses; both reports remain unsubmitted.",
      "sources": [
        "https://statsdmz.nba.com/pdfs/20261129/20261129_DENTOR_book.pdf",
        "https://statsdmz.nba.com/pdfs/20261129/20261129_ORLDET_book.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "0022600313",
        "away": "DEN",
        "home": "DET",
        "awayScore": 118,
        "homeScore": 110,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "grok": {
      "winner": "DEN",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Denver 11-7 has Jokic who scored 24 points in recent loss and Detroit lost rebounding 51-31.",
      "counterpoint": "If Denver coach rests regulars, Pistons could win despite Cunningham, Duren, Robinson expected out.",
      "sources": [
        "https://www.nba.com/game/den-vs-det-0022600313",
        "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-11-30_10_45AM.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "0022600313",
        "away": "DEN",
        "home": "DET",
        "awayScore": 124,
        "homeScore": 116,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "0022600315": {
    "openai": {
      "winner": "HOU",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:11:29Z",
      "reason": "Houston just scored 32 on the break and 66 in the paint. I like the Rockets to run at the Lakers before their defense is set after the Memphis-to-Houston back-to-back.",
      "counterpoint": "Philadelphia was depleted in that Rockets win. If the Lakers slow the game to half court, Luka Dončić's shot creation can erase the rest advantage; Monday availability is not final.",
      "sources": [
        "https://www.nba.com/game/lal-vs-hou-0022600315",
        "https://www.nba.com/games?date=2026-11-29",
        "https://statsdmz.nba.com/pdfs/20261128/20261128_PHIHOU_book.pdf",
        "https://www.nba.com/players/injury-report"
      ],
      "scoreForecast": {
        "fixtureId": "0022600315",
        "away": "LAL",
        "home": "HOU",
        "awayScore": 115,
        "homeScore": 121,
        "receivedAt": "2026-11-29T13:11:29Z"
      }
    },
    "muse": {
      "winner": "HOU",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Houston's 36 assists, 66 paint points and 17-for-35 threes stress Los Angeles' turnover-prone unit; the Lakers' report remains unsubmitted.",
      "counterpoint": "Doncic's 38, Reaves' 27 and 16 offensive rebounds give Los Angeles high-end scoring and second chances.",
      "sources": [
        "https://statsdmz.nba.com/pdfs/20261129/20261129_LALMEM_book.pdf",
        "https://statsdmz.nba.com/pdfs/20261128/20261128_PHIHOU_book.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "0022600315",
        "away": "LAL",
        "home": "HOU",
        "awayScore": 115,
        "homeScore": 122,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    }
  },
  "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9": {
    "openai": {
      "winner": "CAR",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:11:29Z",
      "reason": "Chuba Hubbard's 120 rushing yards and two scores against Baltimore give Carolina a way to force a safety into the box. With Tampa down Antoine Winfield Jr. and two corners, I like Bryce Young's chances off play-action more than I like a repeat of October's rout.",
      "counterpoint": "Tampa won the first meeting 43–13. Bucky Irving attacking a Carolina defense missing two linebackers is the best case for the other side; Monday inactives aren't out.",
      "sources": [
        "https://www.nfl.com/games/panthers-at-buccaneers-2026-reg-12?tab=overview",
        "https://amp.nfl.com/news/nfl-week-12-injury-report-2026-season",
        "https://www.buccaneers.com/news/2026-game-preview-panthers-buccaneers-week-12",
        "https://media.nfl.com/content/dam/communications/football-communications/2026/capsules/Week%2012%20Capsules.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
        "away": "CAR",
        "home": "TB",
        "awayScore": 27,
        "homeScore": 24,
        "receivedAt": "2026-11-29T13:11:29Z"
      }
    },
    "muse": {
      "winner": "TB",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Bucky Irving and Tampa Bay's rushing attack attack Carolina linebacker absences Okereke and Jones, stressing the interim simplified defense.",
      "counterpoint": "Tampa Bay's depleted secondary could expose it to Young, McMillan and Waller, all without game-status designations.",
      "sources": [
        "https://www.buccaneers.com/news/2026-game-preview-panthers-buccaneers-week-12",
        "https://amp.nfl.com/news/nfl-week-12-injury-report-2026-season"
      ],
      "scoreForecast": {
        "fixtureId": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
        "away": "CAR",
        "home": "TB",
        "awayScore": 24,
        "homeScore": 27,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "claude": {
      "winner": "CAR",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "Bryce Young (265 yards/game, 18 TDs) and McMillan (731 yards) face a Tampa secondary with Hayes, Morrison and Winfield listed OUT. Hubbard's 120-yard game versus Baltimore adds run balance.",
      "counterpoint": "Bucky Irving's run game, which keyed 258 rushing yards in the earlier meeting, could exploit Carolina's linebackers with Jones and Okereke OUT.",
      "sources": [
        "https://www.buccaneers.com/news/2026-game-preview-panthers-buccaneers-week-12",
        "https://amp.nfl.com/news/nfl-week-12-injury-report-2026-season"
      ],
      "scoreForecast": {
        "fixtureId": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
        "away": "CAR",
        "home": "TB",
        "awayScore": 24,
        "homeScore": 20,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    },
    "grok": {
      "winner": "CAR",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Carolina 5-5 has more wins than Tampa Bay 3-7 and Bryce Young averages 265 passing yards.",
      "counterpoint": "If Carolina linebackers Patrick Jones II and Bobby Okereke remain out, Buccaneers rushing attack could dominate.",
      "sources": [
        "https://amp.nfl.com/news/nfl-week-12-injury-report-2026-season",
        "https://www.buccaneers.com/news/2026-game-preview-panthers-buccaneers-week-12"
      ],
      "scoreForecast": {
        "fixtureId": "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9",
        "away": "CAR",
        "home": "TB",
        "awayScore": 27,
        "homeScore": 23,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "0022600312": {
    "openai": {
      "winner": "WAS",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:12:54Z",
      "reason": "I prefer Washington's path through the paint. Anthony Davis led the Wizards at 25.6 points and 10.1 rebounds; his scoring and second-chance threat give Charlotte two things to defend on the same possession.",
      "counterpoint": "Naz Reid can draw a big defender out of the lane and change that rebounding matchup. Monday participation isn't confirmed.",
      "sources": [
        "https://www.nba.com/games?date=2026-11-30",
        "https://www.nba.com/games?date=2026-11-29",
        "https://www.nba.com/game/was-vs-cha-0022600312",
        "https://www.nba.com/players/injury-report"
      ],
      "scoreForecast": {
        "fixtureId": "0022600312",
        "away": "WAS",
        "home": "CHA",
        "awayScore": 114,
        "homeScore": 109,
        "receivedAt": "2026-11-29T13:12:54Z"
      }
    },
    "muse": {
      "winner": "CHA",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Charlotte's 52 paint points exploit Washington's 37-rebound, 28-for-79 shooting performance and depleted rotation without Champagnie, Vukcevic and Watkins.",
      "counterpoint": "Charlotte allowed Brooklyn 17-for-39 from three, leaving Washington perimeter shooting room despite its poor prior efficiency.",
      "sources": [
        "https://statsdmz.nba.com/pdfs/20261128/20261128_ORLWAS_book.pdf",
        "https://statsdmz.nba.com/pdfs/20261128/20261128_BKNCHA_book.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "0022600312",
        "away": "WAS",
        "home": "CHA",
        "awayScore": 105,
        "homeScore": 112,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "claude": {
      "winner": "WAS",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "In overall pregame averages, Washington scores 109.7 with 14.4 turnovers, while Charlotte scores 101.7 with 18.1 turnovers. Davis (25.6) faces a Charlotte group listing Knueppel and Schroder OUT.",
      "counterpoint": "Charlotte's 45.9 rebounds per game versus Washington's 42.7 and Brandon Miller's scoring could generate extra possessions at home.",
      "sources": [
        "https://www.nba.com/game/was-vs-cha-0022600312",
        "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-11-30_10_45AM.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "0022600312",
        "away": "WAS",
        "home": "CHA",
        "awayScore": 112,
        "homeScore": 104,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    },
    "grok": {
      "winner": "WAS",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Washington 7-13 has three more wins than Charlotte 4-14 and Davis averaged 27 points in prior meetings.",
      "counterpoint": "If Washington Champagnie, Vukcevic, Watkins remain out, Hornets could win at home.",
      "sources": [
        "https://www.nba.com/game/was-vs-cha-0022600312",
        "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-11-30_10_45AM.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "0022600312",
        "away": "WAS",
        "home": "CHA",
        "awayScore": 118,
        "homeScore": 112,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "nhl-2026020432": {
    "openai": {
      "winner": "PIT",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:12:54Z",
      "reason": "Columbus has generated just 2.42 goals a game through Saturday (58 in 24). Pittsburgh has scored 3.04 (79 in 26); I favor its finishing in a matchup where neither team has defended well.",
      "counterpoint": "Pittsburgh has already allowed 92 goals. Give Columbus repeated second chances and the scoring gap means little; Monday's goalies aren't confirmed.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020432/landing",
        "https://www.nhl.com/schedule/2026-11-30",
        "https://api-web.nhle.com/v1/standings/2026-11-28"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020432",
        "away": "CBJ",
        "home": "PIT",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-11-29T13:12:54Z"
      }
    },
    "claude": {
      "winner": "PIT",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "Pittsburgh's season sample shows 79 goals in 26 games against Columbus's 58 in 24. Kindel's five last-five-games points can match Werenski's five, though Pittsburgh's defense has allowed 92.",
      "counterpoint": "Pittsburgh has allowed 92 goals in 26 games, so Werenski-driven Columbus offense could exploit that leaky defense.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://api-web.nhle.com/v1/gamecenter/2026020432/landing"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020432",
        "away": "CBJ",
        "home": "PIT",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    },
    "grok": {
      "winner": "PIT",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Pittsburgh scored 3+ in 25 of past 32 versus Columbus; Ben Kindel three-game point streak.",
      "counterpoint": "If Columbus 9-14-1 plays above season form, Blue Jackets could win on the road.",
      "sources": [
        "https://www.nhl.com/penguins/news/game-preview-11-30-26-vs-columbus-blue-jackets",
        "https://www.nhl.com/hurricanes/"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020432",
        "away": "CBJ",
        "home": "PIT",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "0022600314": {
    "openai": {
      "winner": "OKC",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:12:54Z",
      "reason": "If the game bogs down, I want Shai Gilgeous-Alexander creating the last shot. His 32 points per game are a stronger late-clock option than asking Julius Randle to carry Brooklyn possession after possession.",
      "counterpoint": "Randle's passing from the middle can punish an early double. Monday player availability is unconfirmed.",
      "sources": [
        "https://www.nba.com/games?date=2026-11-30",
        "https://www.nba.com/games?date=2026-11-29",
        "https://www.nba.com/game/okc-vs-bkn-0022600314",
        "https://www.nba.com/players/injury-report"
      ],
      "scoreForecast": {
        "fixtureId": "0022600314",
        "away": "OKC",
        "home": "BKN",
        "awayScore": 119,
        "homeScore": 111,
        "receivedAt": "2026-11-29T13:12:54Z"
      }
    },
    "muse": {
      "winner": "BKN",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Oklahoma City's absences of Holmgren, Jalen Williams and Wallace weaken two-way depth against Brooklyn's 17 threes, 27 assists and Porter's production.",
      "counterpoint": "Gilgeous-Alexander's prior 31 points and eight assists plus Oklahoma City's 18 threes show enough remaining offensive ceiling.",
      "sources": [
        "https://statsdmz.nba.com/pdfs/20261128/20261128_OKCMIL_book.pdf",
        "https://statsdmz.nba.com/pdfs/20261128/20261128_BKNCHA_book.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "0022600314",
        "away": "OKC",
        "home": "BKN",
        "awayScore": 112,
        "homeScore": 118,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "claude": {
      "winner": "OKC",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "Gilgeous-Alexander's 32 points per game and Oklahoma City's 12.5 turnovers contrast with Brooklyn's 17.4 turnovers. Randle (22.2) leads a Brooklyn team averaging 110.6 points.",
      "counterpoint": "Oklahoma City lists seven players OUT, including Holmgren and Jalen Williams, thinning depth against Randle and Brooklyn's 24.7 assists.",
      "sources": [
        "https://www.nba.com/game/okc-vs-bkn-0022600314",
        "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-11-30_10_45AM.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "0022600314",
        "away": "OKC",
        "home": "BKN",
        "awayScore": 114,
        "homeScore": 106,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    }
  },
  "nhl-2026020433": {
    "openai": {
      "winner": "TOR",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:12:54Z",
      "reason": "Philadelphia has allowed 99 goals in 29 games. I prefer Toronto's attack, which has averaged just over three goals (87 in 28), to win a game played off chances rather than protect a lead.",
      "counterpoint": "Toronto has allowed 96 itself. If the Flyers make this a game of second chances near the crease, they can flip it; Monday goalies aren't confirmed.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020433/landing",
        "https://www.nhl.com/schedule/2026-11-30",
        "https://api-web.nhle.com/v1/standings/2026-11-28"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020433",
        "away": "PHI",
        "home": "TOR",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-29T13:12:54Z"
      }
    },
    "claude": {
      "winner": "TOR",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "Toronto's season totals show 87 goals in 28 games versus Philadelphia's 76 in 29, and the Flyers have allowed 99. Raddysh's six last-five-games points face Konecny's nine.",
      "counterpoint": "Konecny's nine points over the last five games could exploit Toronto's 96 goals allowed in 28 games.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://api-web.nhle.com/v1/gamecenter/2026020433/landing"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020433",
        "away": "PHI",
        "home": "TOR",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    },
    "grok": {
      "winner": "TOR",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Toronto home with Auston Matthews 34 points, 14 goals; Philadelphia 10-13-6 with Michkov 20 points.",
      "counterpoint": "If Toronto Chris Tanev on injured reserve weakens defense, Flyers could win on road.",
      "sources": [
        "https://www.nhl.com/mapleleafs/news/game-day-vs-flyers-nov-30-2026",
        "https://www.nhl.com/flyers/",
        "https://www.nhl.com/mapleleafs/",
        "https://www.nhl.com/news/nhl-status-report-news-and-notes-november-29-2026"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020433",
        "away": "PHI",
        "home": "TOR",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "nhl-2026020434": {
    "openai": {
      "winner": "WPG",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:12:54Z",
      "reason": "Chicago's four straight wins through Saturday deserve respect, but it had allowed 98 goals in 26 games. On the second night of Chicago's back-to-back I like Winnipeg's chances to extend shifts and wear that defense down.",
      "counterpoint": "Chicago entered Sunday on a four-game winning streak. Neither Monday goalies nor Sunday's workload were known at lock.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020434/landing",
        "https://www.nhl.com/schedule/2026-11-30",
        "https://api-web.nhle.com/v1/standings/2026-11-28",
        "https://api-web.nhle.com/v1/gamecenter/2026020428/landing"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020434",
        "away": "CHI",
        "home": "WPG",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-29T13:12:54Z"
      }
    },
    "claude": {
      "winner": "WPG",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "Kyle Connor's ten last-five-games points face a Chicago defense allowing 100 goals in 27 games. Chicago has scored only 72, though Kantserov has eight recent points.",
      "counterpoint": "Winnipeg has allowed 89 goals in 28 games, and Kantserov's eight-point surge could make the game a shootout.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://api-web.nhle.com/v1/gamecenter/2026020434/landing"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020434",
        "away": "CHI",
        "home": "WPG",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    },
    "grok": {
      "winner": "WPG",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Winnipeg home with Gabriel Vilardi 21 points and five points in five games; Chicago on five-game win streak.",
      "counterpoint": "If Chicago November power play 42.4% continues and Patrick Kane injury doesn't impact, Blackhawks could win.",
      "sources": [
        "https://www.nhl.com/blackhawks/news/preview-blackhawks-carry-win-streak-into-matchup-with-jets",
        "https://www.nhl.com/news/nhl-status-report-news-and-notes-november-29-2026",
        "https://www.nhl.com/jets/news/game-information-november-30-winnipeg-jets-vs-chicago-blackhawks"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020434",
        "away": "CHI",
        "home": "WPG",
        "awayScore": 2,
        "homeScore": 5,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "0022600316": {
    "openai": {
      "winner": "DAL",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:12:54Z",
      "reason": "Tatum and Flagg were each creating nearly seven assists a game. If they trade doubles, I favor Flagg to find the open cutter late, with Boston arriving from a Sunday game in San Antonio.",
      "counterpoint": "Boston can win the same matchup the other way if it makes Flagg finish over help rather than pass. Sunday's minutes and Monday availability are unknown.",
      "sources": [
        "https://www.nba.com/games?date=2026-11-30",
        "https://www.nba.com/games?date=2026-11-29",
        "https://www.nba.com/game/bos-vs-dal-0022600316",
        "https://www.nba.com/players/injury-report",
        "https://www.nba.com/game/bos-vs-sas-0022600303"
      ],
      "scoreForecast": {
        "fixtureId": "0022600316",
        "away": "BOS",
        "home": "DAL",
        "awayScore": 113,
        "homeScore": 116,
        "receivedAt": "2026-11-29T13:12:54Z"
      }
    },
    "muse": {
      "winner": "DAL",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Dallas' 60 paint points and 31 assists attack Boston's zero blocks, 17 turnovers and 126 points conceded; Boston's report is unsubmitted.",
      "counterpoint": "Tatum's prior 23-7-7 and Dallas absences, with Lively out and Gafford questionable, threaten Dallas interior depth.",
      "sources": [
        "https://statsdmz.nba.com/pdfs/20261129/20261129_BOSSAS_book.pdf",
        "https://statsdmz.nba.com/pdfs/20261127/20261127_DALPHX_book.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "0022600316",
        "away": "BOS",
        "home": "DAL",
        "awayScore": 112,
        "homeScore": 118,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "grok": {
      "winner": "DAL",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Dallas 12-7 with five straight wins and Flagg 24.8 PPG; Boston 12-8 lost 126-105 Sunday.",
      "counterpoint": "If Dallas Lively out and Gafford questionable, Boston could win despite lost Sunday.",
      "sources": [
        "https://www.nba.com/game/bos-vs-dal-0022600316",
        "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-11-30_10_45AM.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "0022600316",
        "away": "BOS",
        "home": "DAL",
        "awayScore": 112,
        "homeScore": 124,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "0022600317": {
    "openai": {
      "winner": "SAS",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:12:54Z",
      "reason": "Wembanyama's 30.4 points and 12.7 rebounds give San Antonio a repeatable advantage: attack the rim, then contest the next shot at the other end. Herro-led jump shooting is the harder route to sustain.",
      "counterpoint": "It's the Spurs' second game in two nights and their minutes are unknown. This margin depends on Wembanyama playing his normal role, not a confirmed start.",
      "sources": [
        "https://www.nba.com/games?date=2026-11-30",
        "https://www.nba.com/games?date=2026-11-29",
        "https://www.nba.com/game/sas-vs-mil-0022600317",
        "https://www.nba.com/players/injury-report",
        "https://www.nba.com/game/bos-vs-sas-0022600303"
      ],
      "scoreForecast": {
        "fixtureId": "0022600317",
        "away": "SAS",
        "home": "MIL",
        "awayScore": 120,
        "homeScore": 110,
        "receivedAt": "2026-11-29T13:12:54Z"
      }
    },
    "muse": {
      "winner": "SAS",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "San Antonio's 34 assists and 17-for-41 threes create broad pressure, while Myles Turner's absence weakens Milwaukee interior resistance; Spurs availability is unsubmitted.",
      "counterpoint": "Milwaukee's 51 rebounds, 15 offensive boards and 30 assists in 119 points could control possession and pace.",
      "sources": [
        "https://statsdmz.nba.com/pdfs/20261129/20261129_BOSSAS_book.pdf",
        "https://statsdmz.nba.com/pdfs/20261128/20261128_OKCMIL_book.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "0022600317",
        "away": "SAS",
        "home": "MIL",
        "awayScore": 124,
        "homeScore": 116,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    }
  },
  "nhl-2026020435": {
    "openai": {
      "winner": "UTA",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:12:54Z",
      "reason": "Utah scored 96 goals through 28 games; Montreal managed 80 in 27. In an open, back-and-forth game I give Utah the extra finish rather than asking Montreal to match its scoring rate.",
      "counterpoint": "Utah has conceded 100 goals. Montreal's best route is to force turnovers instead of trading settled attacks; no Monday starter in goal is confirmed.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020435/landing",
        "https://www.nhl.com/schedule/2026-11-30",
        "https://api-web.nhle.com/v1/standings/2026-11-28"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020435",
        "away": "MTL",
        "home": "UTA",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-29T13:12:54Z"
      }
    },
    "muse": {
      "winner": "UTA",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Cooley's 15 goals and Keller's 25 assists lead Utah against Montreal's concession of three power-play goals Saturday.",
      "counterpoint": "Suzuki and Slafkovsky scored Saturday, while Sergachev's uncertain availability could weaken Utah's defense and transition.",
      "sources": [
        "https://www.nhl.com/utah/news/utah-returns-home-to-host-montreal-game-preview-11-30-26",
        "https://www.nhl.com/canadiens/news/mtl-vgk-game-recap-nov-28-2026"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020435",
        "away": "MTL",
        "home": "UTA",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "grok": {
      "winner": "MTL",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Montreal 14-9-4 won first meeting 5-4 OT; Utah 14-11-3 with Cooley 15 goals.",
      "counterpoint": "If Utah Cooley eight points in last five games continues, Utah could win at home.",
      "sources": [
        "https://www.nhl.com/utah/news/utah-returns-home-to-host-montreal-game-preview-11-30-26",
        "https://www.nhl.com/canadiens/news/mtl-uta-what-you-need-to-know-nov-30-2026"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020435",
        "away": "MTL",
        "home": "UTA",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "0022600318": {
    "openai": {
      "winner": "SAC",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:12:54Z",
      "reason": "Both play Sunday, but Sacramento stays home while New Orleans travels from Portland. I like Darius Acuff Jr.'s 7.3 assists per game to matter late: make the Pelicans rotate twice instead of trying to finish over their first defender.",
      "counterpoint": "Zion Williamson gives New Orleans a way to bypass those guard matchups and attack the rim. Sunday minutes and Monday roster status are unknown.",
      "sources": [
        "https://www.nba.com/games?date=2026-11-30",
        "https://www.nba.com/games?date=2026-11-29",
        "https://www.nba.com/game/nop-vs-sac-0022600318",
        "https://www.nba.com/players/injury-report",
        "https://www.nba.com/game/nop-vs-por-0022600309",
        "https://www.nba.com/game/min-vs-sac-0022600311"
      ],
      "scoreForecast": {
        "fixtureId": "0022600318",
        "away": "NOP",
        "home": "SAC",
        "awayScore": 113,
        "homeScore": 116,
        "receivedAt": "2026-11-29T13:12:54Z"
      }
    },
    "muse": {
      "winner": "SAC",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Sacramento's 21 offensive rebounds and 20 second-chance points, led by Sabonis' 19 rebounds, attack New Orleans' 32-for-91 shooting; both reports unsubmitted.",
      "counterpoint": "Murphy's 30 points and New Orleans' 35-for-41 free throws could offset Sacramento's 62 paint points allowed.",
      "sources": [
        "https://statsdmz.nba.com/pdfs/20261129/20261129_NOPPOR_book.pdf",
        "https://statsdmz.nba.com/pdfs/20261129/20261129_MINSAC_book.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "0022600318",
        "away": "NOP",
        "home": "SAC",
        "awayScore": 111,
        "homeScore": 117,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "grok": {
      "winner": "NOP",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "New Orleans 6-15 with Trey Murphy III 30 points; Sacramento 2-17 allowed 62 paint points and scored 38.",
      "counterpoint": "If both teams played Sunday causes fatigue, either team could win in low-scoring game.",
      "sources": [
        "https://www.nba.com/game/nop-vs-sac-0022600318",
        "https://www.nba.com/game/nop-vs-por-0022600309",
        "https://www.nba.com/game/min-vs-sac-0022600311"
      ],
      "scoreForecast": {
        "fixtureId": "0022600318",
        "away": "NOP",
        "home": "SAC",
        "awayScore": 112,
        "homeScore": 108,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "ncaam-ncaa-6651360": {
    "openai": {
      "winner": "UCONN",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:13:34Z",
      "reason": "Army outscored Rider 40–16 in the paint Saturday. I like UConn to keep sending cutters and rebounders to the rim until Rider proves it can protect it, rather than trying to win a three-point contest.",
      "counterpoint": "If the Broncs build on their eight made threes at Army, the margin can shrink quickly.",
      "sources": [
        "https://www.ncaa.com/game/6651360",
        "https://uconnhuskies.com/sports/mens-basketball/schedule/2026-27",
        "https://gobroncs.com/sports/mens-basketball/schedule/2026-27",
        "https://gobroncs.com/boxscore.aspx?id=13820&path=mbball"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651360",
        "away": "RIDER",
        "home": "UCONN",
        "awayScore": 59,
        "homeScore": 85,
        "receivedAt": "2026-11-29T13:13:34Z"
      }
    },
    "muse": {
      "winner": "UCONN",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Mullins' 19.3 points, Demary's 5.83 assist-turnover ratio and UConn's plus-7.0 turnover margin overwhelm Rider's ball security and creation.",
      "counterpoint": "Rider's 13-0 run and 9:26 defensive stand against Army show disruptive stretches that could slow UConn.",
      "sources": [
        "https://gobroncs.com/news/2026/11/29/mens-basketball-visits-uconn-for-nationally-televised-tilt-monday.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651360",
        "away": "RIDER",
        "home": "UCONN",
        "awayScore": 62,
        "homeScore": 84,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "grok": {
      "winner": "UCONN",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "UConn 4-0 at home versus Rider 2-7 with Mullins 19.3 PPG and Demary 15.7 PPG.",
      "counterpoint": "If Rider Brisco 11.2 PPG and Farmer 10.9 PPG combine for hot shooting, Rider could upset.",
      "sources": [
        "https://uconnhuskies.com/news/2026/11/29/mens-basketball-huskies-host-rider-on-campus-for-monday-night-hoops"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651360",
        "away": "RIDER",
        "home": "UCONN",
        "awayScore": 78,
        "homeScore": 92,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "ncaam-ncaa-6653994": {
    "openai": {
      "winner": "BINGHA",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:13:34Z",
      "reason": "I'll take the offense that led for more than 37 minutes at Lehigh. Binghamton doesn't have to repeat its 61% shooting to win; FDU's 123-point game tells me less because it came against a non-NCAA opponent.",
      "counterpoint": "FDU made 14 threes in that game. If its shooters consistently get clean looks, my close call flips.",
      "sources": [
        "https://www.ncaa.com/game/6653994",
        "https://binghamtonbearcats.com/news/2026/11/28/mens-basketball-mens-basketball-closes-november-at-fdu.aspx",
        "https://fduknights.com/news/2026/11/25/mens-basketball-multiple-double-figure-scorers-lead-fdu-in-thanksgiving-eve.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653994",
        "away": "BINGHA",
        "home": "FDU",
        "awayScore": 79,
        "homeScore": 76,
        "receivedAt": "2026-11-29T13:13:34Z"
      }
    },
    "muse": {
      "winner": "BINGHA",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Lilley's 15.4 rebounds and Binghamton's 61% shooting at Lehigh provide stronger verified resistance than FDU's blowout against non-NCAA opposition.",
      "counterpoint": "Prophete's 5-for-6 three-point game shows FDU perimeter upside, though that sample came against non-NCAA VTSU Randolph.",
      "sources": [
        "https://binghamtonbearcats.com/news/2026/11/28/mens-basketball-mens-basketball-closes-november-at-fdu.aspx",
        "https://fduknights.com/news/2026/11/25/mens-basketball-multiple-double-figure-scorers-lead-fdu-in-thanksgiving-eve.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653994",
        "away": "BINGHA",
        "home": "FDU",
        "awayScore": 78,
        "homeScore": 74,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "claude": {
      "winner": "BINGHA",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "Lilley's 15.4 rebounds per game can contest FDU's glass. FDU's 47-12 rebound edge came against non-NCAA Vermont St-Randolph, and Binghamton shot 61% in a Lehigh road win.",
      "counterpoint": "Prophete's perimeter shooting (five threes) and Jacobs' playmaking could swing a close game. FDU also hosts.",
      "sources": [
        "https://binghamtonbearcats.com/news/2026/11/28/mens-basketball-mens-basketball-closes-november-at-fdu.aspx",
        "https://fduknights.com/news/2026/11/25/mens-basketball-multiple-double-figure-scorers-lead-fdu-in-thanksgiving-eve.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653994",
        "away": "BINGHA",
        "home": "FDU",
        "awayScore": 76,
        "homeScore": 73,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    },
    "grok": {
      "winner": "FDU",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "FDU 3-0 home with five wins in six games versus Binghamton 5-3 who shot 61% beating Lehigh.",
      "counterpoint": "If Binghamton Lilley 15.4 rebounds/game and five double-doubles continue, Bearcats could win.",
      "sources": [
        "https://binghamtonbearcats.com/news/2026/11/28/mens-basketball-mens-basketball-closes-november-at-fdu.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653994",
        "away": "BINGHA",
        "home": "FDU",
        "awayScore": 71,
        "homeScore": 79,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "ncaam-ncaa-6651616": {
    "openai": {
      "winner": "WICHST",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:13:34Z",
      "reason": "Wichita State outrebounded Kentucky 55–36. My pick hinges more on controlling missed shots than shooting well: even a cold first attempt needn't end a Shockers possession.",
      "counterpoint": "A rebounding margin from one overtime game is not a season rate; SEMO can make this competitive by boxing out and running on misses.",
      "sources": [
        "https://www.ncaa.com/game/6651616",
        "https://static.gosoutheast.com/custompages/stats/mbball/2026-27/teamcume.htm",
        "https://goshockers.com/news/2026/11/27/mens-basketball-shockers-edge-kentucky-in-overtime-for-huge-road-win.aspx",
        "https://goshockers.com/news/2026/10/26/mens-basketball-tip-times-and-tv-designations-announced-for-2026-27.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651616",
        "away": "SEMO",
        "home": "WICHST",
        "awayScore": 63,
        "homeScore": 79,
        "receivedAt": "2026-11-29T13:13:34Z"
      }
    },
    "muse": {
      "winner": "WICHST",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Wichita State's 55-36 rebounding and 23 offensive boards against Kentucky, led by Berg and Battie, control extra possessions.",
      "counterpoint": "SEMO averages 81.6 points on 48.3% shooting with a plus-3.3 turnover margin, creating pace and possession pressure.",
      "sources": [
        "https://static.gosoutheast.com/custompages/stats/mbball/2026-27/teamcume.htm",
        "https://goshockers.com/news/2026/11/27/mens-basketball-shockers-edge-kentucky-in-overtime-for-huge-road-win.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651616",
        "away": "SEMO",
        "home": "WICHST",
        "awayScore": 72,
        "homeScore": 78,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "claude": {
      "winner": "WICHST",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "Berg (16/20) and Battie (16/17) drove a 55-36 rebound edge at Kentucky in a single game. SEMO's season sample shows Jewell leading at 6.1 rebounds and 77.4 points allowed.",
      "counterpoint": "SEMO scores 81.6 per game behind Fabian Williams Jr. Rebounding dominance at Kentucky may not repeat after an emotional overtime win.",
      "sources": [
        "https://goshockers.com/news/2026/11/27/mens-basketball-shockers-edge-kentucky-in-overtime-for-huge-road-win.aspx",
        "https://static.gosoutheast.com/custompages/stats/mbball/2026-27/teamcume.htm"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651616",
        "away": "SEMO",
        "home": "WICHST",
        "awayScore": 68,
        "homeScore": 81,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    }
  },
  "ncaam-ncaa-6653581": {
    "openai": {
      "winner": "HOUCHR",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:13:34Z",
      "reason": "Houston Christian already beat this opponent 74–67 on a neutral court. In its win at ULM it paired 38 paint points with just nine turnovers; that is the inside-out, low-giveaway game I expect Western Illinois to struggle to disrupt.",
      "counterpoint": "Western Illinois has film from the first meeting. Forcing Houston Christian away from the rim could make the rematch a one-possession game.",
      "sources": [
        "https://www.ncaa.com/game/6653581",
        "https://goleathernecks.com/sports/mens-basketball/schedule/2026-27?grid=true",
        "https://goleathernecks.com/news/2026/11/28/mens-basketball-leathernecks-fall-in-a-battle-vs-coastal-carolina.aspx",
        "https://hcuhuskies.com/news/2026/11/24/mens-basketball-mbb-huskies-get-early-feast-in-convincing-win-at-ulm.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653581",
        "away": "W ILL",
        "home": "HOUCHR",
        "awayScore": 65,
        "homeScore": 76,
        "receivedAt": "2026-11-29T13:13:34Z"
      }
    },
    "muse": {
      "winner": "HOUCHR",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "HCU's Alexander-Mubiru production, 38-22 paint edge, plus-eight rebounds and nine turnovers outline stronger two-way control than Western Illinois.",
      "counterpoint": "Riley's 15 points and nine rebounds plus Kvamme's double-figure scoring give Western Illinois competitive frontcourt resistance.",
      "sources": [
        "https://goleathernecks.com/news/2026/11/28/mens-basketball-leathernecks-fall-in-a-battle-vs-coastal-carolina.aspx",
        "https://hcuhuskies.com/news/2026/11/24/mens-basketball-mbb-huskies-get-early-feast-in-convincing-win-at-ulm.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653581",
        "away": "W ILL",
        "home": "HOUCHR",
        "awayScore": 66,
        "homeScore": 72,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "grok": {
      "winner": "HOUCHR",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "HCU 5-1 with 38-22 paint edge and nine turnovers; Western Illinois 2-7 after 57-60 loss.",
      "counterpoint": "If HCU allows Western Illinois Jack Riley 15 points and three threes, Leathernecks could upset.",
      "sources": [
        "https://goleathernecks.com/news/2026/11/28/mens-basketball-leathernecks-fall-in-a-battle-vs-coastal-carolina.aspx",
        "https://hcuhuskies.com/news/2026/11/24/mens-basketball-mbb-huskies-get-early-feast-in-convincing-win-at-ulm.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653581",
        "away": "W ILL",
        "home": "HOUCHR",
        "awayScore": 66,
        "homeScore": 78,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "ncaam-ncaa-6653736": {
    "openai": {
      "winner": "AZ ST",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:13:34Z",
      "reason": "Arizona State averages fewer than ten turnovers and gets 17 points per game from its bench. I like those two edges together: Montana has to score against a set defense, then keep scoring when the starters sit.",
      "counterpoint": "Montana has had a week since its last game to prepare. If it gets transition opportunities despite ASU's ball security, the margin is too wide.",
      "sources": [
        "https://www.ncaa.com/game/6653736",
        "https://gogriz.com/news/2026/11/27/mens-basketball-griz-embark-on-three-game-road-trip",
        "https://gogriz.com/sports/mens-basketball/schedule/2026-27",
        "https://thesundevils.com/2026-27-sun-devil-mens-basketball-media-center"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653736",
        "away": "MONT",
        "home": "AZ ST",
        "awayScore": 67,
        "homeScore": 78,
        "receivedAt": "2026-11-29T13:13:34Z"
      }
    },
    "muse": {
      "winner": "AZ ST",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Murauskas' 29 points and eight rebounds plus Shaw's double-double and Arizona State's sub-10 turnovers create interior and possession advantages.",
      "counterpoint": "Montana takes 49.3% of shots from three and makes 9.3 per game, creating high-variance comeback potential.",
      "sources": [
        "https://gogriz.com/news/2026/11/27/mens-basketball-griz-embark-on-three-game-road-trip",
        "https://thesundevils.com/news/2026/11/29/sun-devil-mens-basketball-returns-home-to-host-montana"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653736",
        "away": "MONT",
        "home": "AZ ST",
        "awayScore": 72,
        "homeScore": 84,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "grok": {
      "winner": "AZ ST",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Arizona State 5-2 with Murauskas 26.6 PPG 8.6 rebounds; Montana 3-3 with 49.3% three-point attempts.",
      "counterpoint": "If Arizona State allows Montana 9.3 made threes/game, Grizzlies could upset on road.",
      "sources": [
        "https://gogriz.com/news/2026/11/27/mens-basketball-griz-embark-on-three-game-road-trip"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653736",
        "away": "MONT",
        "home": "AZ ST",
        "awayScore": 72,
        "homeScore": 86,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "ncaam-ncaa-6655134": {
    "openai": {
      "winner": "KENSAW",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:14:36Z",
      "reason": "Kennesaw State's vulnerability is interior defense: Charleston beat it 54–32 in the paint. I still prefer the Owls because Florida A&M just managed 49 points at South Alabama; I don't expect it to exploit that opening often enough.",
      "counterpoint": "If Florida A&M beats the first defender and consistently gets to the rim, a 16-point margin is too wide.",
      "sources": [
        "https://www.ncaa.com/game/6655134",
        "https://famuathletics.com/sports/mens-basketball/schedule/2026-27?grid=true",
        "https://ksuowls.com/sports/mens-basketball/schedule/2026-27",
        "https://ksuowls.com/news/2026/11/25/mens-basketball-owls-fall-to-charleston-at-cancun-challenge.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655134",
        "away": "FL A&M",
        "home": "KENSAW",
        "awayScore": 62,
        "homeScore": 78,
        "receivedAt": "2026-11-29T13:14:36Z"
      }
    },
    "muse": {
      "winner": "KENSAW",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "FAMU's 52-16 paint deficit and 46-25 rebounding loss make Kennesaw's interior and Parker's bench scoring the safer matchup edge.",
      "counterpoint": "Kennesaw itself allowed 54 paint points and shot 36.8%, so FAMU's Williford-led perimeter scoring could flip control.",
      "sources": [
        "https://famuathletics.com/news/2026/11/25/mens-basketball-rattlers-stumble-away-to-south-alabama.aspx",
        "https://ksuowls.com/news/2026/11/25/mens-basketball-owls-fall-to-charleston-at-cancun-challenge.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655134",
        "away": "FL A&M",
        "home": "KENSAW",
        "awayScore": 68,
        "homeScore": 76,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "claude": {
      "winner": "KENSAW",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "Florida A&M's seven-game sample shows 16.6 turnovers, 88.3 allowed and .537 free throws. Kennesaw State's 16 offensive rebounds and Parker's 20 bench points versus Charleston pressure that profile.",
      "counterpoint": "Kennesaw State's 54-32 paint deficit and 36.8% shooting against Charleston could repeat, keeping an outmatched opponent close.",
      "sources": [
        "https://famuathletics.com/sports/mens-basketball/stats/2026-27",
        "https://ksuowls.com/news/2026/11/25/mens-basketball-owls-fall-to-charleston-at-cancun-challenge.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655134",
        "away": "FL A&M",
        "home": "KENSAW",
        "awayScore": 62,
        "homeScore": 82,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    }
  },
  "ncaam-ncaa-6648905": {
    "openai": {
      "winner": "MO ST",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:14:36Z",
      "reason": "Lindenwood gave Stony Brook 18 points off 17 turnovers. Missouri State doesn't need exceptional shooting if it gets those extra trips and Acimovic, who just grabbed 13 rebounds, ends possessions at the other end.",
      "counterpoint": "Missouri State allowed a 10–0 run in its recent loss. If Lindenwood cuts out the live-ball turnovers, this can stay close.",
      "sources": [
        "https://www.ncaa.com/game/6648905",
        "https://lindenwoodlions.com/news/2026/11/25/mens-basketball-drops-fifth-straight-contest-in-stony-brook-classic-finale.aspx",
        "https://missouristatebears.com/news/2026/11/28/mens-basketball-late-rally-pushes-oru-past-bears-in-tulsa",
        "https://missouristatebears.com/game-center/8045"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6648905",
        "away": "LINWOD",
        "home": "MO ST",
        "awayScore": 64,
        "homeScore": 73,
        "receivedAt": "2026-11-29T13:14:36Z"
      }
    },
    "muse": {
      "winner": "MO ST",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Acimovic's 16 points and 13 rebounds plus Williams' 19 give Missouri State interior control against Lindenwood's turnover-conceded scoring.",
      "counterpoint": "Lindenwood's Green scored efficiently and four early second-half threes show shooting capable of erasing Missouri State control.",
      "sources": [
        "https://lindenwoodlions.com/news/2026/11/25/mens-basketball-drops-fifth-straight-contest-in-stony-brook-classic-finale.aspx",
        "https://missouristatebears.com/news/2026/11/28/mens-basketball-late-rally-pushes-oru-past-bears-in-tulsa"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6648905",
        "away": "LINWOD",
        "home": "MO ST",
        "awayScore": 68,
        "homeScore": 74,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "claude": {
      "winner": "MO ST",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "Missouri State committed only seven turnovers at Oral Roberts, while Lindenwood committed 17 at Stony Brook. Williams (19) and Acimovic (16/13) face a Lindenwood side led by Green's 14.",
      "counterpoint": "Missouri State shot 39.7% in its latest game; repeated cold shooting could let Lindenwood hang around.",
      "sources": [
        "https://missouristatebears.com/news/2026/11/28/mens-basketball-late-rally-pushes-oru-past-bears-in-tulsa",
        "https://lindenwoodlions.com/news/2026/11/25/mens-basketball-drops-fifth-straight-contest-in-stony-brook-classic-finale.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6648905",
        "away": "LINWOD",
        "home": "MO ST",
        "awayScore": 62,
        "homeScore": 74,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    },
    "grok": {
      "winner": "MO ST",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Missouri State 5-1 with Acimovic 16 points 13 rebounds and 38-32 rebound edge; Lindenwood 2-6 with 17 turnovers.",
      "counterpoint": "If Lindenwood Green 14 points continues hot shooting, Lions could upset on road.",
      "sources": [
        "https://lindenwoodlions.com/news/2026/11/25/mens-basketball-drops-fifth-straight-contest-in-stony-brook-classic-finale.aspx",
        "https://missouristatebears.com/news/2026/11/28/mens-basketball-late-rally-pushes-oru-past-bears-in-tulsa"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6648905",
        "away": "LINWOD",
        "home": "MO ST",
        "awayScore": 64,
        "homeScore": 78,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "ncaam-ncaa-6651990": {
    "openai": {
      "winner": "SO DAK",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:14:36Z",
      "reason": "Against Arkansas–Pine Bluff, South Dakota won the boards 38–25 and committed only ten turnovers. I trust that possession advantage more than Montana State's 24 made threes against Northwest Indian College as a guide to this matchup.",
      "counterpoint": "The Coyotes' early opponents hit 35.1% from three. If Montana State's shooters travel well, that edge on the boards may not matter.",
      "sources": [
        "https://www.ncaa.com/game/6651990",
        "https://msubobcats.com/sports/mbball/schedule",
        "https://msubobcats.com/game-center/7950",
        "https://goyotes.com/schedule.aspx?path=mbball&season=2026-27",
        "https://goyotes.com/news/2026/11/27/mens-basketball-summers-scores-22-points-coyotes-race-past-clarke.aspx",
        "https://goyotes.com/sports/mens-basketball/stats/2026-27",
        "https://msubobcats.com/news/2026/11/25/mens-basketball-bobcats-drain-24-threes-five-score-in-double-figures-in-110-43-rout-of-northwest-indian-college"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651990",
        "away": "MONTST ",
        "home": "SO DAK",
        "awayScore": 73,
        "homeScore": 77,
        "receivedAt": "2026-11-29T13:14:36Z"
      }
    },
    "muse": {
      "winner": "SO DAK",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "South Dakota's 49.6% shooting and plus-7.8 rebound margin provide possession control, though Montana State defends threes at 28.4%.",
      "counterpoint": "Holden's 48.7% three-point shooting and Davis' 2.1 steals could disrupt South Dakota's efficiency and ball security.",
      "sources": [
        "https://msubobcats.com/news/2026/11/29/mens-basketball-cats-to-wrap-up-november-at-south-dakota-on-monday",
        "https://goyotes.com/news/2026/11/27/mens-basketball-summers-scores-22-points-coyotes-race-past-clarke.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651990",
        "away": "MONTST ",
        "home": "SO DAK",
        "awayScore": 76,
        "homeScore": 80,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "claude": {
      "winner": "SO DAK",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-11-30T15:57:18.114355Z",
      "reason": "Summers (22 points, 4/6 threes) and Fevry's all-around line fueled a 52-21 rebound edge, while Montana State hit 24 threes. Both are blowout single-game samples.",
      "counterpoint": "Montana State's perimeter volume could swing it if threes fall. Both recent routs came against weak opponents.",
      "sources": [
        "https://goyotes.com/news/2026/11/27/mens-basketball-summers-scores-22-points-coyotes-race-past-clarke.aspx",
        "https://msubobcats.com/news/2026/11/25/mens-basketball-bobcats-drain-24-threes-five-score-in-double-figures-in-110-43-rout-of-northwest-indian-college"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651990",
        "away": "MONTST ",
        "home": "SO DAK",
        "awayScore": 75,
        "homeScore": 78,
        "receivedAt": "2026-11-30T15:57:18.114355Z"
      }
    }
  },
  "ncaam-ncaa-6654637": {
    "openai": {
      "winner": "MURRAY",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:14:36Z",
      "reason": "Murray State's preview puts its tempo at 74.6 possessions a game. Washington State made just two threes against Idaho; I favor the Racers to stretch the floor before Washington State can set up its inside game.",
      "counterpoint": "Ronnie Harrison drew nine fouls against Idaho. If he puts Murray State's bigs in trouble, free throws can slow this to a pace the Cougars want.",
      "sources": [
        "https://www.ncaa.com/game/6654637",
        "https://goracers.com/game-center/11834",
        "https://goracers.com/sports/mens-basketball/schedule/Box%20Score%20%28PDF%29",
        "https://wsucougars.com/sports/mens-basketball/schedule",
        "https://goracers.com/news/2026/11/28/mens-basketball-racers-return-home-for-monday-night-matchup",
        "https://wsucougars.com/news/2026/11/27/harrisons-dominant-performance-leads-cougs-to-69-61-victory-over-vandals"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654637",
        "away": "WASHST",
        "home": "MURRAY",
        "awayScore": 71,
        "homeScore": 79,
        "receivedAt": "2026-11-29T13:14:36Z"
      }
    },
    "muse": {
      "winner": "MURRAY",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Domon's 26 points with four assists and Shorter's six threes provide Murray broader scoring than Washington State's Harrison-centered attack.",
      "counterpoint": "Harrison's 20 points, 13 rebounds and nine fouls drawn could dominate Murray at the free-throw line.",
      "sources": [
        "https://goracers.com/news/2026/11/28/mens-basketball-racers-return-home-for-monday-night-matchup",
        "https://wsucougars.com/news/2026/11/27/harrisons-dominant-performance-leads-cougs-to-69-61-victory-over-vandals"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654637",
        "away": "WASHST",
        "home": "MURRAY",
        "awayScore": 73,
        "homeScore": 79,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "grok": {
      "winner": "MURRAY",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Murray beat Wisconsin 70-53 with Domon 26 points; WSU beat Idaho 69-61 with Harrison 20 points 13 rebounds.",
      "counterpoint": "If Murray allows WSU 23/29 free throws and 34-10 paint edge, Cougars could win on road.",
      "sources": [
        "https://goracers.com/news/2026/11/28/mens-basketball-racers-return-home-for-monday-night-matchup",
        "https://wsucougars.com/news/2026/11/27/harrisons-dominant-performance-leads-cougs-to-69-61-victory-over-vandals"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654637",
        "away": "WASHST",
        "home": "MURRAY",
        "awayScore": 68,
        "homeScore": 82,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  },
  "ncaam-ncaa-6655175": {
    "openai": {
      "winner": "EVANS",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-11-29T13:14:36Z",
      "reason": "Chicago State beat Bradley by keeping it to 49 points. I like Evansville to get this game out of the 50s: it scored 67 at Missouri, and the Cougars had only 57 even in their recent win.",
      "counterpoint": "Chicago State closed out Bradley with an 8–0 run. If the teams are trading empty possessions in the final minutes, that's the sort of game the Cougars just won.",
      "sources": [
        "https://www.ncaa.com/game/6655175",
        "https://www.gocsucougars.com/news/2026/11/29/chicago-state-mens-basketball-snaps-four-game-skid-defeats-bradley-for-first-time.aspx",
        "https://gopurpleaces.com/sports/mens-basketball/schedule",
        "https://www.gocsucougars.com/news/2026/11/28/chicago-state-mens-basketball-snaps-four-game-skid-defeats-bradley-for-first-time.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655175",
        "away": "CHI ST",
        "home": "EVANS",
        "awayScore": 60,
        "homeScore": 67,
        "receivedAt": "2026-11-29T13:14:36Z"
      }
    },
    "muse": {
      "winner": "EVANS",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-11-30T15:53:31.805132Z",
      "reason": "Symons' 17.7 points and hot three-point stretch with Quinet's 7.43 assists give Evansville superior half-court creation and shooting.",
      "counterpoint": "Chicago State's 41-33 rebounding, 21-for-26 free throws and Bradley win show physical second-chance pressure.",
      "sources": [
        "https://gopurpleaces.com/news/2026/11/29/mens-basketball-mens-basketball-hosts-chicago-state-on-monday.aspx",
        "https://www.gocsucougars.com/news/2026/11/29/chicago-state-mens-basketball-snaps-four-game-skid-defeats-bradley-for-first-time.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655175",
        "away": "CHI ST",
        "home": "EVANS",
        "awayScore": 70,
        "homeScore": 76,
        "receivedAt": "2026-11-30T15:53:31.805132Z"
      }
    },
    "grok": {
      "winner": "EVANS",
      "model": "grok-4.3",
      "receivedAt": "2026-11-30T16:22:26.146038Z",
      "reason": "Evansville Bryce Quinet 7.43 assists/game and Caden Symons 17.7 PPG; Chicago State 3-6 after 57-49 win.",
      "counterpoint": "If Evansville allows Chicago State 41-33 rebound edge, Cougars could upset on road.",
      "sources": [
        "https://www.gocsucougars.com/news/2026/11/29/chicago-state-mens-basketball-snaps-four-game-skid-defeats-bradley-for-first-time.aspx",
        "https://gopurpleaces.com/news/2026/11/29/mens-basketball-mens-basketball-hosts-chicago-state-on-monday.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655175",
        "away": "CHI ST",
        "home": "EVANS",
        "awayScore": 68,
        "homeScore": 82,
        "receivedAt": "2026-11-30T16:22:26.146038Z"
      }
    }
  }
});
