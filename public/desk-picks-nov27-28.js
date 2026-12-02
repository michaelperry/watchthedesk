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
  },
  "ncaam-ncaa-6650456": {
    "claude": {
      "winner": "FLA",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:22:55.858694Z",
      "reason": "Florida's season rebounding margin of +13.6 per game, with Condon at 8.4 boards and Chinyelu's 16-rebound game, should create extra possessions at home against a Duke team that is 5-2.",
      "counterpoint": "Duke outrebounded UConn 43-26 in its last game behind Ngongba's 17 and 11. That is one game, but if it holds up, Florida's glass edge shrinks and a close finish becomes likely.",
      "sources": [
        "https://goduke.com/news/2026/11/30/mens-basketball-no-13-duke-visits-no-3-florida-for-acc-sec-challenge",
        "https://floridagators.com/news/2026/11/30/mens-basketball-florida-vs-duke-stuff-dec-1-2026"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650456",
        "away": "DUKE",
        "home": "FLA",
        "awayScore": 71,
        "homeScore": 76,
        "receivedAt": "2026-12-01T03:22:55.858694Z"
      }
    },
    "muse": {
      "winner": "FLA",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T03:24:20.600166Z",
      "reason": "Florida's season-long +13.6 rebounding margin, driven by Alex Condon's team-leading 8.4 rebounds per game and Rueben Chinyelu's 16-board outing, should create extra possessions against Duke despite Patrick Ngongba II's recent form.",
      "counterpoint": "Duke outrebounded UConn 43-26 in its last game behind Ngongba's 17 points, 11 rebounds and 5 assists; if Duke repeats that glass dominance, Florida's possession edge disappears in a potentially close game.",
      "sources": [
        "https://goduke.com/news/2026/11/30/mens-basketball-no-13-duke-visits-no-3-florida-for-acc-sec-challenge",
        "https://floridagators.com/news/2026/11/30/mens-basketball-florida-vs-duke-stuff-dec-1-2026"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650456",
        "away": "DUKE",
        "home": "FLA",
        "awayScore": 74,
        "homeScore": 78,
        "receivedAt": "2026-12-01T03:24:20.600166Z"
      }
    },
    "openai": {
      "winner": "FLA",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:48:21.281280Z",
      "reason": "Alex Condon leads Florida with 4.5 assists a game. If Duke’s shot blockers stay near the basket, Condon can find shooters outside; Florida has made 43.2% from three. That gives the home team a way to score without challenging Duke at the rim.",
      "counterpoint": "Duke has held opponents to 24.4% from three and outscored UConn 32–14 in the paint. If Florida’s first kick-out is covered, Duke can win without making many threes of its own.",
      "sources": [
        "https://goduke.com/news/2026/11/30/mens-basketball-no-13-duke-visits-no-3-florida-for-acc-sec-challenge",
        "https://floridagators.com/news/2026/11/30/mens-basketball-florida-vs-duke-stuff-dec-1-2026"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650456",
        "away": "DUKE",
        "home": "FLA",
        "awayScore": 76,
        "homeScore": 79,
        "receivedAt": "2026-12-01T03:48:21.281280Z"
      }
    },
    "grok": {
      "winner": "FLA",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Duke's four-game margin is plus-40 and Florida's is plus-36, so the No. 3 home side is only a small tiebreak over No. 13 Duke.",
      "counterpoint": "Duke held opponents to 24.4% from three and beat UConn 77-63 with a 32-14 paint edge, which meets Florida's 43.2% three-point rate head on.",
      "sources": [
        "https://goduke.com/news/2026/11/30/mens-basketball-no-13-duke-visits-no-3-florida-for-acc-sec-challenge",
        "https://floridagators.com/news/2026/11/30/mens-basketball-florida-vs-duke-stuff-dec-1-2026",
        "https://www.ncaa.com/game/6652538",
        "https://www.ncaa.com/game/6654943",
        "https://www.ncaa.com/game/6654634",
        "https://www.ncaa.com/game/6651358",
        "https://www.ncaa.com/game/6650450",
        "https://www.ncaa.com/game/6650452",
        "https://www.ncaa.com/game/6664649",
        "https://www.ncaa.com/game/6650454"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650456",
        "away": "DUKE",
        "home": "FLA",
        "awayScore": 75,
        "homeScore": 77,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6654128": {
    "openai": {
      "winner": "S IND",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Southern Ind. to get the stops: it allowed 82.0 per game in its last three sampled finals. West Ga. scored 80.7 over its three; the opponent-adjusted matchup favors Southern Ind. slowing that down.",
      "counterpoint": "West Ga. scored 85 against Columbia (SC) on Nov. 18; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6650929",
        "https://www.ncaa.com/game/6654093",
        "https://www.ncaa.com/game/6652403",
        "https://www.ncaa.com/game/6654465",
        "https://www.ncaa.com/game/6654292",
        "https://www.ncaa.com/game/6654467"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654128",
        "away": "S IND",
        "home": "W GA",
        "awayScore": 82,
        "homeScore": 74,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "S IND",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "S IND's -1.2 per-game scoring margin over nine games tops West Georgia's -4.0 margin.",
      "counterpoint": "West Georgia's +8.5 rebound margin could create extra possessions; its figures come from a school table.",
      "sources": [
        "https://uwgathletics.com/sports/mens-basketball/stats/2026-27",
        "https://www.ncaa.com/game/6654128",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p5"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654128",
        "away": "S IND",
        "home": "W GA",
        "awayScore": 75,
        "homeScore": 73,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "S IND",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Josh Smith's recent 16 points with three blocks and two steals gives Southern Indiana two-way production against West Georgia's offensive-rebounding strength.",
      "counterpoint": "West Georgia's cumulative offensive rebounding could create extra possessions and overturn the narrow projection.",
      "sources": [
        "https://usiscreamingeagles.com/news/2026/11/30/mens-basketball-screaming-eagles-head-down-to-georgia-for-morning-clash.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654128",
        "away": "S IND",
        "home": "W GA",
        "awayScore": 72,
        "homeScore": 68,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "S IND",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Southern Indiana and West Georgia are minus-36 and minus-38 over four games, but three Southern Indiana games were decided by 6 points or fewer while West Georgia allowed 92, 124 and 82.",
      "counterpoint": "West Georgia scored 85 twice and Southern Indiana scored 61 and 60 in two of its last three, so West Georgia's offense can erase that defensive gap.",
      "sources": [
        "https://www.ncaa.com/game/6653210",
        "https://www.ncaa.com/game/6650929",
        "https://www.ncaa.com/game/6654093",
        "https://www.ncaa.com/game/6652403",
        "https://www.ncaa.com/game/6654464",
        "https://www.ncaa.com/game/6654465",
        "https://www.ncaa.com/game/6654292",
        "https://www.ncaa.com/game/6654467"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654128",
        "away": "S IND",
        "home": "W GA",
        "awayScore": 80,
        "homeScore": 78,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6654748": {
    "openai": {
      "winner": "SOUTHR",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Champion scored 55 at ULM and 57 at UT Martin. Southern put 100 on Louisiana Christian; I expect the Jaguars to generate second-half separation rather than win a slow half-court game.",
      "counterpoint": "Southern gave up 101 and 111 in its last two against stronger opposition. Defensive focus cannot be presumed.",
      "sources": [
        "https://utmsports.com/news/2026/11/13/mens-basketball-lockdown-defense-leads-to-home-opening-victory-for-ut-martin",
        "https://www.ncaa.com/game/6654746",
        "https://www.ncaa.com/game/6650048",
        "https://www.ncaa.com/game/6654747"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654748",
        "away": "CHBAP",
        "home": "SOUTHR",
        "awayScore": 58,
        "homeScore": 92,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "CHBAP",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Champion's 89.0 points per game and Braylon Frazier's 20.3 scoring average can test Southern's 88.9 allowed and negative rebounding margin.",
      "counterpoint": "Champion's three-game NCCAA sample is unadjusted for opponent strength and may not translate.",
      "sources": [
        "https://thenccaa.org/stats.aspx?path=mbball&year=2026",
        "https://gojagsports.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654748",
        "away": "CHBAP",
        "home": "SOUTHR",
        "awayScore": 82,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    }
  },
  "ncaam-ncaa-6655748": {
    "openai": {
      "winner": "NC A&T",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "A&T held South Carolina State to 60 and Delaware State to 61. I back that defense to take Washington Adventist out of the transition game that just produced 91 against Bloomfield.",
      "counterpoint": "The Shock beat Bloomfield by 32; live-ball giveaways would let them score without having to beat a set defense.",
      "sources": [
        "https://bcbearsathletics.com/sports/mens-basketball/stats/2026-2027/washington-adventist-university/boxscore/7143",
        "https://www.ncaa.com/game/6654031",
        "https://www.ncaa.com/game/6655741",
        "https://www.ncaa.com/game/6654828"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655748",
        "away": "WAU",
        "home": "NC A&T",
        "awayScore": 64,
        "homeScore": 82,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "NC A&T",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "N.C. A&T allows 67.4 with +4.0 boards; WAU allows 83.8 with a -7.2 margin.",
      "counterpoint": "Washington Adventist's five-game non-D1 sample is unadjusted; its 77.4 scoring could keep pace.",
      "sources": [
        "https://ncataggies.com/coverage",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3",
        "https://www.wauathletics.com/sports/mbkb/2026-27/teams/washingtonadventistmd"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655748",
        "away": "WAU",
        "home": "NC A&T",
        "awayScore": 68,
        "homeScore": 84,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "NC A&T",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "North Carolina A&T scores 78.4, allows 67.4 and rebounds at 40.0 per game, a broader profile than Washington Adventist's single-game shooting evidence.",
      "counterpoint": "Washington Adventist's 22 steals and 50.7 percent shooting in one game could disrupt A&T's offense.",
      "sources": [
        "https://bcbearsathletics.com/sports/mens-basketball/stats/2026-2027/washington-adventist-university/boxscore/7143",
        "https://ncataggies.com/sports/mens-basketball/stats/"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655748",
        "away": "WAU",
        "home": "NC A&T",
        "awayScore": 70,
        "homeScore": 82,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    }
  },
  "ncaam-ncaa-6655521": {
    "openai": {
      "winner": "UGA",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Georgia the better scoring matchup after adjusting for opponents; it scored 88.0 a game in its last three sampled finals, while Boston College allowed 67.3.",
      "counterpoint": "Boston College scored 79 against NJIT on Nov. 22; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6654960",
        "https://www.ncaa.com/game/6655249",
        "https://www.ncaa.com/game/6655520",
        "https://www.ncaa.com/game/6662029",
        "https://www.ncaa.com/game/6655996",
        "https://www.ncaa.com/game/6655250"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655521",
        "away": "BC",
        "home": "UGA",
        "awayScore": 72,
        "homeScore": 78,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "BC",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Boston College's 60.6 allowed and +9.0 rebound margin project to slow Georgia's attack.",
      "counterpoint": "Georgia scores 84.9 with +6.0 boards; both eight-game samples lack schedule adjustment.",
      "sources": [
        "https://www.ncaa.com/game/6655521",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p2"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655521",
        "away": "BC",
        "home": "UGA",
        "awayScore": 74,
        "homeScore": 72,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "UGA",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Georgia scores 84.9 per game with a plus-6.1 rebounding margin, pressuring Boston College despite the Eagles allowing only 60.6 points.",
      "counterpoint": "Boston College's defense and 83.5 percent free-throw shooting could keep Georgia from separating.",
      "sources": [
        "https://bceagles.com/sports/mens-basketball/stats/2026-27",
        "https://georgiadogs.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655521",
        "away": "BC",
        "home": "UGA",
        "awayScore": 73,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "UGA",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Georgia is plus-39 over four games, including 78-70 over North Carolina, and scored 81 and 76 against Cincinnati and UCF while Boston College scored 59 and 75 against those teams.",
      "counterpoint": "Boston College allowed 70 and 73 to Cincinnati and UCF while Georgia allowed 83 and 88, so Boston College's defense can keep this inside one possession.",
      "sources": [
        "https://www.ncaa.com/game/6655965",
        "https://www.ncaa.com/game/6662029",
        "https://www.ncaa.com/game/6655996",
        "https://www.ncaa.com/game/6655250",
        "https://www.ncaa.com/game/6651632",
        "https://www.ncaa.com/game/6654960",
        "https://www.ncaa.com/game/6655249",
        "https://www.ncaa.com/game/6655520"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655521",
        "away": "BC",
        "home": "UGA",
        "awayScore": 73,
        "homeScore": 78,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6654095": {
    "openai": {
      "winner": "VMI",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust VMI to get the stops: it allowed 80.0 per game in its last three sampled finals. UNC Greensboro scored 70.7 over its three; the opponent-adjusted matchup favors VMI slowing that down.",
      "counterpoint": "UNC Greensboro scored 85 against USC Upstate on Nov. 21; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6649514",
        "https://www.ncaa.com/game/6654093",
        "https://www.ncaa.com/game/6654094",
        "https://www.ncaa.com/game/6656059",
        "https://www.ncaa.com/game/6656060",
        "https://www.ncaa.com/game/6653716"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654095",
        "away": "UNC G",
        "home": "VMI",
        "awayScore": 75,
        "homeScore": 77,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "VMI",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "VMI's +4.0 scoring margin and +2.0 boards edge UNCG's +2.4 margin and +1.0 boards.",
      "counterpoint": "The margins are nearly identical; UNCG's 76.8 scoring could flip a one-possession finish.",
      "sources": [
        "https://www.ncaa.com/game/6654095",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p5"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654095",
        "away": "UNC G",
        "home": "VMI",
        "awayScore": 76,
        "homeScore": 79,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "VMI",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "VMI averages 78.9 points behind RJ Johnson's 16.4 and Rickey Bradley Jr.'s all-around production, offsetting UNC Greensboro's Dionte Neal scoring.",
      "counterpoint": "Neal and Cameron Grant's recent production could give UNC Greensboro enough perimeter scoring to flip it.",
      "sources": [
        "https://uncgspartans.com/news/2026/11/30/mens-basketball-mens-basketball-opens-december-with-vmi-in-first-socon-battle.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654095",
        "away": "UNC G",
        "home": "VMI",
        "awayScore": 74,
        "homeScore": 79,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "VMI",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "VMI is minus-1 over four games and scored at least 71 every time, while UNC Greensboro is minus-22 and scored 62 and 65 in its last two.",
      "counterpoint": "UNC Greensboro beat common opponent Gardner-Webb 78-72, a 6-point win, against VMI's 71-68, so that shared result can close the raw gap.",
      "sources": [
        "https://www.ncaa.com/game/6649512",
        "https://www.ncaa.com/game/6656059",
        "https://www.ncaa.com/game/6656060",
        "https://www.ncaa.com/game/6653716",
        "https://www.ncaa.com/game/6653304",
        "https://www.ncaa.com/game/6649514",
        "https://www.ncaa.com/game/6654093",
        "https://www.ncaa.com/game/6654094"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654095",
        "away": "UNC G",
        "home": "VMI",
        "awayScore": 75,
        "homeScore": 80,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6655443": {
    "openai": {
      "winner": "BRYANT",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Vassar has made 40.8% of its field goals across five games. Bryant scored 83 against both Massachusetts and Iona; Vassar needs stops it has not yet had to manufacture against this level of scoring.",
      "counterpoint": "Vassar reached the foul line 111 times in five games. If that carries over, Bryant loses possessions and the clock stops.",
      "sources": [
        "https://www.vassarathletics.com/sports/mens-basketball/stats/2026-27",
        "https://www.ncaa.com/game/6652446",
        "https://www.ncaa.com/game/6655441",
        "https://www.ncaa.com/game/6654811"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655443",
        "away": "VASSAR",
        "home": "BRYANT",
        "awayScore": 61,
        "homeScore": 80,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "BRYANT",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Bryant's recent 59.6 percent shooting, 24 assists and fewer than ten turnovers should overcome Vassar's lower-division defensive profile.",
      "counterpoint": "Vassar allows 66.0 points and defends threes at 27.6 percent, potentially slowing Bryant considerably.",
      "sources": [
        "https://www.vassarathletics.com/sports/mens-basketball/stats/2026-27",
        "https://bryantbulldogs.com/news/2026/11/30/mens-basketball-mens-basketball-back-at-the-chace-on-tuesday-night.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655443",
        "away": "VASSAR",
        "home": "BRYANT",
        "awayScore": 62,
        "homeScore": 78,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "BRYANT",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Bryant hosts at Chace; Vassar's 66.0 allowed is lower than Bryant's 69.9 allowed.",
      "counterpoint": "Vassar's five-game table is unadjusted across divisions; Bryant's 4-5 is uneven.",
      "sources": [
        "https://www.ncaa.com/game/6655443",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p3",
        "https://www.ncaa.com/stats/basketball-men/d3/current/team/146/p1"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655443",
        "away": "VASSAR",
        "home": "BRYANT",
        "awayScore": 66,
        "homeScore": 70,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    }
  },
  "ncaam-ncaa-6655687": {
    "openai": {
      "winner": "MAINE",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I like Ayden Evans to give Maine two ways to score: he had 21 points and five assists against Le Moyne, then Maine added 82 and 80 against Lafayette and Niagara. Augusta must defend both him and the pass.",
      "counterpoint": "Maine conceded 89 to Niagara. Runouts can give Augusta points before Evans is set defensively.",
      "sources": [
        "https://goblackbears.com/news/2026/11/30/mens-basketball-mens-basketball-hosts-uma-on-tuesday-night",
        "https://www.ncaa.com/game/6655681",
        "https://www.ncaa.com/game/6655605",
        "https://www.ncaa.com/game/6655684"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655687",
        "away": "UMA",
        "home": "MAINE",
        "awayScore": 56,
        "homeScore": 89,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "MAINE",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Maine shoots 35.3% from three against UMA's 28.7% three-point mark.",
      "counterpoint": "UMA's 41.7 rebounds per game exceed Maine's 31.0; samples are unadjusted.",
      "sources": [
        "https://goblackbears.com/news/2026/11/30/mens-basketball-mens-basketball-hosts-uma-on-tuesday-night",
        "https://goblackbears.com/sports/mbball"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655687",
        "away": "UMA",
        "home": "MAINE",
        "awayScore": 70,
        "homeScore": 79,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "muse": {
      "winner": "MAINE",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:21:42.858033Z",
      "reason": "Cross-division raw averages are unadjusted and do not imply parity; Maine's 35.3% three-point shooting plus UMA's one-game Dartmouth line of 36.9% shooting and 26-55 rebounding hypothetically supports Maine.",
      "counterpoint": "UMA's descriptive season rates include 44.5% shooting and 10.7 steals per game, while Maine commits 15.1 turnovers, so pressure could keep UMA competitive.",
      "sources": [
        "https://goblackbears.com/news/2026/11/30/mens-basketball-mens-basketball-hosts-uma-on-tuesday-night",
        "https://goblackbears.com/sports/mens-basketball/stats/2026-27",
        "https://dartmouthsports.com/sports/mens-basketball/stats/2026-27/maine-augusta/boxscore/31746"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655687",
        "away": "UMA",
        "home": "MAINE",
        "awayScore": 58,
        "homeScore": 82,
        "receivedAt": "2026-12-01T04:21:42.858033Z"
      }
    }
  },
  "ncaam-ncaa-6652650": {
    "openai": {
      "winner": "STJOHN",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give St. John's (NY) the better scoring matchup after adjusting for opponents; it scored 86.7 a game in its last three sampled finals, while Columbia allowed 69.3.",
      "counterpoint": "Columbia held Saint Peter's to 44 on Nov. 25; a game at that pace leaves less room for St. John's (NY) to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6652649",
        "https://www.ncaa.com/game/6664125",
        "https://www.ncaa.com/game/6664122",
        "https://www.ncaa.com/game/6652914",
        "https://www.ncaa.com/game/6650967",
        "https://www.ncaa.com/game/6652920"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652650",
        "away": "COLUMB",
        "home": "STJOHN",
        "awayScore": 73,
        "homeScore": 87,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "STJOHN",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "St. John's 91.2 scoring and +20.2 margin top Columbia's +16.9 over eight-game samples.",
      "counterpoint": "Columbia allows only 64.6 and matches St. John's +6.0 boards; schedules are unadjusted.",
      "sources": [
        "https://www.ncaa.com/game/6652650",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p2"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652650",
        "away": "COLUMB",
        "home": "STJOHN",
        "awayScore": 76,
        "homeScore": 86,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "STJOHN",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "St. John's recent production from Tounde Yessoufou and Ian Jackson's efficient tournament scoring should outpace Columbia's O'Keefe-led three-point attack.",
      "counterpoint": "Columbia defends threes at 26.2 percent and Igoe's rebounding plus creation could control possessions.",
      "sources": [
        "https://redstormsports.com/news/2026/11/30/mens-basketball-no-15-14-st-johns-returns-home-to-host-columbia-on-tuesday-night"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652650",
        "away": "COLUMB",
        "home": "STJOHN",
        "awayScore": 72,
        "homeScore": 86,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "STJOHN",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "St. John's is plus-60 over four games with at least 80 points in each, including wins over Oregon and Iowa State, while Columbia's plus-48 includes an 89-93 loss to North Florida.",
      "counterpoint": "Columbia beat Northwestern 75-53 and has allowed 261 points in four games, so a lower-scoring game can blunt St. John's average.",
      "sources": [
        "https://www.ncaa.com/game/6652760",
        "https://www.ncaa.com/game/6652914",
        "https://www.ncaa.com/game/6650967",
        "https://www.ncaa.com/game/6652920",
        "https://www.ncaa.com/game/6652644",
        "https://www.ncaa.com/game/6652649",
        "https://www.ncaa.com/game/6664125",
        "https://www.ncaa.com/game/6664122"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652650",
        "away": "COLUMB",
        "home": "STJOHN",
        "awayScore": 76,
        "homeScore": 82,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6654364": {
    "openai": {
      "winner": "APP ST",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Carolina U committed 23 turnovers and went 3-for-22 from three against NC Central. App State can protect the paint first and make Carolina win those perimeter possessions.",
      "counterpoint": "App State needed 85 to beat Dartmouth by one; trading rather than controlling possessions is the visitors’ opening.",
      "sources": [
        "https://nccueaglepride.com/sports/mens-basketball/stats/2026-27/carolina-u/boxscore/8477",
        "https://www.ncaa.com/game/6649728",
        "https://www.ncaa.com/game/6654363",
        "https://www.ncaa.com/game/6650282"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654364",
        "away": "CAROLU",
        "home": "APP ST",
        "awayScore": 52,
        "homeScore": 88,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "APP ST",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "App State's 64.4 allowed contrasts with Carolina University's 79.8 allowed and -4.3 rebound margin.",
      "counterpoint": "CarolinaU's school-table rates come from a different competition level; App State scores only 71.9.",
      "sources": [
        "https://appstatesports.com/coverage",
        "https://cubruins.com/sports/mens-basketball/stats",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654364",
        "away": "CAROLU",
        "home": "APP ST",
        "awayScore": 62,
        "homeScore": 78,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "APP ST",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:21:42.858033Z",
      "reason": "This is a Carolina-labelled exhibition with unadjusted cross-division rates not implying parity; App State allows 39.3% overall and 25.4% from three, hypothetically limiting Carolina's 42.7% shooting.",
      "counterpoint": "Carolina's opponents commit a descriptive 12.4 turnovers per game and Carolina shoots 31.2% from three, while App State commits 10.7, so extra possessions could narrow the margin.",
      "sources": [
        "https://cubruins.com/sports/mens-basketball/stats?clean=true",
        "https://appstatesports.com/sports/mens-basketball/stats/2026/",
        "https://cubruins.com/story.aspx?file_date=9%2F25%2F2026&filename=mens-basketball-carolina-university-mens-basketball-announces-2026-27-schedule"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654364",
        "away": "CAROLU",
        "home": "APP ST",
        "awayScore": 62,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:21:42.858033Z"
      }
    }
  },
  "ncaam-ncaa-6655316": {
    "openai": {
      "winner": "NOVA",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Villanova to get the stops: it allowed 63.3 per game in its last three sampled finals. Temple scored 78.3 over its three; the opponent-adjusted matchup favors Villanova slowing that down.",
      "counterpoint": "Temple scored 84 against La Salle on Nov. 15; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6654033",
        "https://www.ncaa.com/game/6649059",
        "https://www.ncaa.com/game/6655111",
        "https://www.ncaa.com/game/6654769",
        "https://www.ncaa.com/game/6666655",
        "https://www.ncaa.com/game/6666650"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655316",
        "away": "NOVA",
        "home": "TEMPLE",
        "awayScore": 77,
        "homeScore": 68,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "NOVA",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Villanova's +9.3 margin and +5.0 boards outclass Temple's -1.8 margin and -5.0 rebounding.",
      "counterpoint": "Temple's 74.6 scoring over seven games sits close to Villanova's 75.8; small samples.",
      "sources": [
        "https://www.ncaa.com/game/6655316",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p7"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655316",
        "away": "NOVA",
        "home": "TEMPLE",
        "awayScore": 76,
        "homeScore": 69,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "NOVA",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Villanova allows 66.5 points on 37.7 percent shooting and grabs 14.0 offensive rebounds, creating second chances against Temple's interior defense.",
      "counterpoint": "Temple's five blocks per game and 9.4 turnovers could protect the rim and possession count.",
      "sources": [
        "https://owlsports.com/news/2026/11/30/mens-basketball-game-guide-villanova"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655316",
        "away": "NOVA",
        "home": "TEMPLE",
        "awayScore": 71,
        "homeScore": 66,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "NOVA",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Villanova's minus-11 margin includes a 79-73 win over Michigan and a loss to Kansas, while Temple's minus-8 margin includes losses to College of Charleston, Stephen F. Austin and UT Martin plus 324 points allowed.",
      "counterpoint": "Temple scored 81 or more in three of four games while Villanova scored 260 points in four games and only 50 against Kansas, so Temple's pace can erase the schedule gap.",
      "sources": [
        "https://www.ncaa.com/game/6653658",
        "https://www.ncaa.com/game/6654033",
        "https://www.ncaa.com/game/6649059",
        "https://www.ncaa.com/game/6655111",
        "https://www.ncaa.com/game/6654135",
        "https://www.ncaa.com/game/6654769",
        "https://www.ncaa.com/game/6666655",
        "https://www.ncaa.com/game/6666650"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655316",
        "away": "NOVA",
        "home": "TEMPLE",
        "awayScore": 72,
        "homeScore": 69,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "0022600319": {
    "openai": {
      "winner": "CLE",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Cleveland Cavaliers the better scoring matchup after adjusting for opponents; it scored 109.7 a game in its last three sampled finals, while Indiana Pacers allowed 113.0. Jarrett Allen put up 21 points and 2 assists against MIA on Nov. 29; that creation is the pressure point.",
      "counterpoint": "Indiana Pacers scored 125 against OKC on Nov. 23; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.nba.com/game/0022600292/box-score",
        "https://www.nba.com/game/0022600057/box-score",
        "https://www.nba.com/game/0022600305/box-score",
        "https://www.nba.com/game/0022600289/box-score",
        "https://www.nba.com/game/0022600066/box-score",
        "https://www.nba.com/game/0022600299/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600319",
        "away": "IND",
        "home": "CLE",
        "awayScore": 113,
        "homeScore": 118,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "CLE",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Cleveland beat Indiana 128-119 Nov. 20; Mitchell reportedly averages 28.3 points during the skid.",
      "counterpoint": "Haliburton is listed probable after Carlisle announced his return; Mobley is out, Cleveland lost three straight.",
      "sources": [
        "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-11-30_10_30PM.pdf",
        "https://www.nba.com/game/ind-vs-cle-0022600319"
      ],
      "scoreForecast": {
        "fixtureId": "0022600319",
        "away": "IND",
        "home": "CLE",
        "awayScore": 109,
        "homeScore": 114,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "CLE",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Cleveland scores 117.5 per game with 47.2 percent field-goal and 36.2 percent three-point shooting, exceeding Indiana's 110.9-point offensive profile.",
      "counterpoint": "Indiana's 51.9 paint points per game could exploit Cleveland's near-even scoring differential.",
      "sources": [
        "https://www.nba.com/team/1610612754/pacers",
        "https://www.nba.com/team/1610612739/cavaliers",
        "https://www.nba.com/game/ind-vs-cle-0022600319"
      ],
      "scoreForecast": {
        "fixtureId": "0022600319",
        "away": "IND",
        "home": "CLE",
        "awayScore": 110,
        "homeScore": 118,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "CLE",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Cleveland already beat Indiana 128-119 in this window and scored 457 points to Indiana's 425, with four-game margins of minus-29 and minus-27.",
      "counterpoint": "Indiana lost to the Knicks and Bulls by 7 and 1 while Cleveland lost those matchups by 19 and 14, and Indiana beat Oklahoma City 125-120.",
      "sources": [
        "https://www.nba.com/game/0022600285/box-score",
        "https://www.nba.com/game/0022600289/box-score",
        "https://www.nba.com/game/0022600066/box-score",
        "https://www.nba.com/game/0022600299/box-score",
        "https://www.nba.com/game/0022600045/box-score",
        "https://www.nba.com/game/0022600292/box-score",
        "https://www.nba.com/game/0022600057/box-score",
        "https://www.nba.com/game/0022600305/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600319",
        "away": "IND",
        "home": "CLE",
        "awayScore": 113,
        "homeScore": 116,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "0022600320": {
    "openai": {
      "winner": "MEM",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Memphis Grizzlies to get the stops: it allowed 103.0 per game in its last three sampled finals. Philadelphia 76ers scored 105.0 over its three; the opponent-adjusted matchup favors Memphis Grizzlies slowing that down. Cedric Coward put up 16 points and 4 assists against LAL on Nov. 29; that creation is the pressure point.",
      "counterpoint": "Philadelphia 76ers held IND to 87 on Nov. 27; a game at that pace leaves less room for Memphis Grizzlies to pull away.",
      "sources": [
        "https://www.nba.com/game/0022600059/box-score",
        "https://www.nba.com/game/0022600069/box-score",
        "https://www.nba.com/game/0022600302/box-score",
        "https://www.nba.com/game/0022600055/box-score",
        "https://www.nba.com/game/0022600066/box-score",
        "https://www.nba.com/game/0022600301/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600320",
        "away": "MEM",
        "home": "PHI",
        "awayScore": 118,
        "homeScore": 114,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "PHI",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Memphis lists Edey, Boozer and Grant out; preview says James and Embiid weren't on Philadelphia's report.",
      "counterpoint": "Philadelphia plays Denver Wednesday with Brown out; Memphis' 12-of-47 shooting could regress upward.",
      "sources": [
        "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-11-30_10_30PM.pdf",
        "https://www.nba.com/game/mem-vs-phi-0022600320"
      ],
      "scoreForecast": {
        "fixtureId": "0022600320",
        "away": "MEM",
        "home": "PHI",
        "awayScore": 108,
        "homeScore": 115,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "MEM",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Memphis scores 118.6 points with 16.6 second-chance points and superior shooting, pressuring Philadelphia despite the 76ers' lower turnover rate.",
      "counterpoint": "Philadelphia's 12.1 turnovers and 16.2 fast-break points could punish Memphis's 15.5 turnovers.",
      "sources": [
        "https://www.nba.com/team/1610612763/grizzlies",
        "https://www.nba.com/game/mem-vs-phi-0022600320",
        "https://www.nba.com/team/1610612755/76ers"
      ],
      "scoreForecast": {
        "fixtureId": "0022600320",
        "away": "MEM",
        "home": "PHI",
        "awayScore": 116,
        "homeScore": 111,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "MEM",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Memphis is plus-21 over four games with wins over Charlotte, the Clippers and Minnesota, while Philadelphia is minus-24 with losses by 17 to Portland and by 38 to Houston.",
      "counterpoint": "Philadelphia scored 111 in three straight games and held Indiana to 87, while Memphis scored 95 against the Lakers.",
      "sources": [
        "https://www.nba.com/game/0022600287/box-score",
        "https://www.nba.com/game/0022600059/box-score",
        "https://www.nba.com/game/0022600069/box-score",
        "https://www.nba.com/game/0022600302/box-score",
        "https://www.nba.com/game/0022600288/box-score",
        "https://www.nba.com/game/0022600055/box-score",
        "https://www.nba.com/game/0022600066/box-score",
        "https://www.nba.com/game/0022600301/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600320",
        "away": "MEM",
        "home": "PHI",
        "awayScore": 111,
        "homeScore": 106,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6649390": {
    "openai": {
      "winner": "E CAR",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust East Carolina to get the stops: it allowed 68.3 per game in its last three sampled finals. Richmond scored 89.0 over its three; the opponent-adjusted matchup favors East Carolina slowing that down.",
      "counterpoint": "Richmond scored 86 against Bethune-Cookman on Nov. 25; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6666656",
        "https://www.ncaa.com/game/6666652",
        "https://www.ncaa.com/game/6649388",
        "https://www.ncaa.com/game/6650575",
        "https://www.ncaa.com/game/6655717",
        "https://www.ncaa.com/game/6654094"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649390",
        "away": "RICH",
        "home": "E CAR",
        "awayScore": 73,
        "homeScore": 75,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "RICH",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Richmond's 84.3 scoring and +9.1 margin edge East Carolina's +7.4 across similar samples.",
      "counterpoint": "Richmond allows 75.2 with no rebound edge; ECU's 69.8 allowed could tighten things.",
      "sources": [
        "https://www.ncaa.com/game/6649390",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p7"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649390",
        "away": "RICH",
        "home": "E CAR",
        "awayScore": 80,
        "homeScore": 77,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "RICH",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Richmond's Dominick Stewart at 20.6 points and Jamie Kaiser Jr. at 14.9 provide more top-end scoring than East Carolina's Trevor Best-led attack.",
      "counterpoint": "Cian Medley's 8.3 assists and recent 15-point, nine-assist game could organize ECU efficiently.",
      "sources": [
        "https://ecupirates.com/news/2026/11/30/mens-basketball-pirates-set-to-face-richmond-inside-minges-on-tuesday-night"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649390",
        "away": "RICH",
        "home": "E CAR",
        "awayScore": 78,
        "homeScore": 74,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "RICH",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Richmond has won three straight while scoring 92, 86 and 89, while East Carolina's plus-56 margin includes wins over Delaware State and N.C. Wesleyan and losses to Southern Illinois and Indiana State.",
      "counterpoint": "East Carolina allowed 48 and 43 in those two wins and 85 and 77 in the two losses, so a slower game can cut into Richmond's recent totals.",
      "sources": [
        "https://www.ncaa.com/game/6653477",
        "https://www.ncaa.com/game/6650575",
        "https://www.ncaa.com/game/6655717",
        "https://www.ncaa.com/game/6654094",
        "https://www.ncaa.com/game/6649386",
        "https://www.ncaa.com/game/6666656",
        "https://www.ncaa.com/game/6666652",
        "https://www.ncaa.com/game/6649388"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649390",
        "away": "RICH",
        "home": "E CAR",
        "awayScore": 83,
        "homeScore": 77,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6650400": {
    "openai": {
      "winner": "G WASH",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust George Washington to get the stops: it allowed 64.7 per game in its last three sampled finals. Southeastern La. scored 70.7 over its three; the opponent-adjusted matchup favors George Washington slowing that down.",
      "counterpoint": "Southeastern La. held Northern Colo. to 60 on Nov. 24; a game at that pace leaves less room for George Washington to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6653594",
        "https://www.ncaa.com/game/6653595",
        "https://www.ncaa.com/game/6653596",
        "https://www.ncaa.com/game/6649600",
        "https://www.ncaa.com/game/6650398",
        "https://www.ncaa.com/game/6662225"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650400",
        "away": "SE LA",
        "home": "G WASH",
        "awayScore": 62,
        "homeScore": 85,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "G WASH",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "George Washington's +15.0 boards and 60.2 allowed overwhelm SE Louisiana's -8.0 and 84.4 allowed.",
      "counterpoint": "Seven- and eight-game samples against unadjusted schedules could exaggerate this gap.",
      "sources": [
        "https://www.ncaa.com/game/6650400",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p7"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650400",
        "away": "SE LA",
        "home": "G WASH",
        "awayScore": 62,
        "homeScore": 82,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "G WASH",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "George Washington allows 60.3 points on 36.0 percent shooting with a plus-15.1 rebounding margin, likely containing Tyler Robinson's Southeastern Louisiana offense.",
      "counterpoint": "Robinson's 17.4 points and 3.9 assists could generate enough offense if GW's shooting stalls.",
      "sources": [
        "https://gwsports.com/news/2026/11/30/mens-basketball-mens-basketball-aims-for-7-0-home-start-vs-southeastern-louisiana"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650400",
        "away": "SE LA",
        "home": "G WASH",
        "awayScore": 58,
        "homeScore": 74,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "G WASH",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "George Washington is plus-97 over four games and scored at least 78 each time, while Southeastern Louisiana is minus-61 and lost by 40 to Ole Miss and by 32 to Texas A&M.",
      "counterpoint": "Southeastern Louisiana has won two straight, 70-60 and 73-72, and George Washington allowed 86 to Western Kentucky.",
      "sources": [
        "https://www.ncaa.com/game/6650394",
        "https://www.ncaa.com/game/6649600",
        "https://www.ncaa.com/game/6650398",
        "https://www.ncaa.com/game/6662225",
        "https://www.ncaa.com/game/6653593",
        "https://www.ncaa.com/game/6653594",
        "https://www.ncaa.com/game/6653595",
        "https://www.ncaa.com/game/6653596"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650400",
        "away": "SE LA",
        "home": "G WASH",
        "awayScore": 66,
        "homeScore": 86,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6650699": {
    "openai": {
      "winner": "MIZZOU",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Missouri the better scoring matchup after adjusting for opponents; it scored 92.3 a game in its last three sampled finals, while Pittsburgh allowed 64.3.",
      "counterpoint": "Pittsburgh scored 81 against Villanova on Nov. 17; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6652240",
        "https://www.ncaa.com/game/6650665",
        "https://www.ncaa.com/game/6650677",
        "https://www.ncaa.com/game/6653658",
        "https://www.ncaa.com/game/6652922",
        "https://www.ncaa.com/game/6653660"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650699",
        "away": "PITT",
        "home": "MIZZOU",
        "awayScore": 73,
        "homeScore": 77,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "MIZZOU",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Missouri's recent 57.6 percent shooting and Jason Crowe Jr.'s 21 points project better than Pittsburgh's single-game defensive evidence against DePaul.",
      "counterpoint": "Baye Ndongo's 18 points and 15 rebounds could let Pittsburgh dominate inside possessions.",
      "sources": [
        "https://pittsburghpanthers.com/news/2026/11/29/mens-basketball-undefeated-pitt-to-head-to-missouri-for-acc-sec-challenge",
        "https://mutigers.com/news/2026/11/27/mens-basketball-runs-past-arkansas-pine-bluff-for-sixth-straight-win"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650699",
        "away": "PITT",
        "home": "MIZZOU",
        "awayScore": 72,
        "homeScore": 79,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "MIZZOU",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Mizzou's 9.0 rebound margin tops Pitt's 4.0, plus home court.",
      "counterpoint": "Pitt is unbeaten at 8-0 and scores 83.5 per game.",
      "sources": [
        "https://www.ncaa.com/game/6650699",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650699",
        "away": "PITT",
        "home": "MIZZOU",
        "awayScore": 72,
        "homeScore": 78,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "PITT",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Pittsburgh is 4-0 in the log and plus-50 while holding every opponent to 68 or fewer, including Oklahoma and Villanova, while Missouri's plus-113 includes 102-41 over Alcorn and 97-61 over Arkansas-Pine Bluff.",
      "counterpoint": "Missouri is unbeaten in its four games, beat Marquette 69-64, and allowed 233 points, so a half-court home game can offset Pittsburgh's schedule.",
      "sources": [
        "https://www.ncaa.com/game/6649274",
        "https://www.ncaa.com/game/6653658",
        "https://www.ncaa.com/game/6652922",
        "https://www.ncaa.com/game/6653660",
        "https://www.ncaa.com/game/6650657",
        "https://www.ncaa.com/game/6652240",
        "https://www.ncaa.com/game/6650665",
        "https://www.ncaa.com/game/6650677"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650699",
        "away": "PITT",
        "home": "MIZZOU",
        "awayScore": 72,
        "homeScore": 68,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6650911": {
    "openai": {
      "winner": "URI",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Rhode Island the better scoring matchup after adjusting for opponents; it scored 85.3 a game in its last three sampled finals, while Brown allowed 73.0.",
      "counterpoint": "Brown scored 98 against JWU (Providence) on Nov. 25; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6650905",
        "https://www.ncaa.com/game/6650907",
        "https://www.ncaa.com/game/6650909",
        "https://www.ncaa.com/game/6652591",
        "https://www.ncaa.com/game/6652593",
        "https://www.ncaa.com/game/6650565"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650911",
        "away": "BROWN",
        "home": "URI",
        "awayScore": 66,
        "homeScore": 79,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "URI",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Rhode Island's +14.5 margin and +7.0 boards dwarf Brown's +2.7 scoring margin.",
      "counterpoint": "Brown's 73.0 scoring and +2.0 rebounding keep it competitive if URI's offense cools.",
      "sources": [
        "https://www.ncaa.com/game/6650911",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p4"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650911",
        "away": "BROWN",
        "home": "URI",
        "awayScore": 70,
        "homeScore": 79,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "URI",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Rhode Island scores 81.1 points, shoots through Jonah Hinton's 51.8 percent from three and allows 26.8 percent opponent three-point shooting against Brown.",
      "counterpoint": "Jeremiah Jenkins's 11.1 points and 5.6 assists plus Dabo's rebounding could steady Brown.",
      "sources": [
        "https://brownbears.com/news/2026/11/30/mens-basketball-mens-basketball-visits-in-state-rival-rhode-island-on-tuesday"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650911",
        "away": "BROWN",
        "home": "URI",
        "awayScore": 70,
        "homeScore": 82,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "URI",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Rhode Island is 4-0 and plus-51 with wins over Princeton and UAB, while Brown's plus-33 includes a 98-52 win over JWU and losses to Vermont and Air Force.",
      "counterpoint": "Brown scored 74, 71 and 72 against Holy Cross, Vermont and Air Force, and Rhode Island allowed 89 to American International.",
      "sources": [
        "https://www.ncaa.com/game/6652590",
        "https://www.ncaa.com/game/6652591",
        "https://www.ncaa.com/game/6652593",
        "https://www.ncaa.com/game/6650565",
        "https://www.ncaa.com/game/6650903",
        "https://www.ncaa.com/game/6650905",
        "https://www.ncaa.com/game/6650907",
        "https://www.ncaa.com/game/6650909"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650911",
        "away": "BROWN",
        "home": "URI",
        "awayScore": 72,
        "homeScore": 78,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6651015": {
    "openai": {
      "winner": "LASALL",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust La Salle to get the stops: it allowed 70.3 per game in its last three sampled finals. Wofford scored 88.0 over its three; the opponent-adjusted matchup favors La Salle slowing that down.",
      "counterpoint": "Wofford scored 86 against Queens (NC) on Nov. 24; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6654770",
        "https://www.ncaa.com/game/6654771",
        "https://www.ncaa.com/game/6654772",
        "https://www.ncaa.com/game/6651009",
        "https://www.ncaa.com/game/6651011",
        "https://www.ncaa.com/game/6651013"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651015",
        "away": "WOFFRD",
        "home": "LASALL",
        "awayScore": 81,
        "homeScore": 86,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "WOFFRD",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Wofford's 83.7 scoring and +5.0 rebound margin slightly outpace La Salle's +0.4 margin.",
      "counterpoint": "Wofford allows 82.4 per game, so La Salle's 76.6 scoring could steal it.",
      "sources": [
        "https://www.ncaa.com/game/6651015",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651015",
        "away": "WOFFRD",
        "home": "LASALL",
        "awayScore": 82,
        "homeScore": 79,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "WOFFRD",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Wofford shoots 47.7 percent overall and 37.9 percent from three with a plus-5.0 rebounding margin, narrowly offsetting La Salle's offensive rebounding.",
      "counterpoint": "La Salle's 15.6 offensive rebounds and 9.6 made threes could create decisive extra shots.",
      "sources": [
        "https://woffordterriers.com/sports/mens-basketball/stats/2026-27",
        "https://goexplorers.com/news/2026/11/30/mens-basketball-la-salle-prepares-for-tuesday-night-clash-with-wofford.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651015",
        "away": "WOFFRD",
        "home": "LASALL",
        "awayScore": 76,
        "homeScore": 73,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "LASALL",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "La Salle is plus-68 over four games and scored 88 or more three times, including 89-86 over Bucknell, while Wofford is plus-11 and lost 87-92 to Purdue Fort Wayne.",
      "counterpoint": "Wofford scored at least 79 in every game on a full Division I list, and La Salle's margin includes 90-42 over Penn State Brandywine and a 73-83 loss to Penn.",
      "sources": [
        "https://www.ncaa.com/game/6651007",
        "https://www.ncaa.com/game/6651009",
        "https://www.ncaa.com/game/6651011",
        "https://www.ncaa.com/game/6651013",
        "https://www.ncaa.com/game/6649056",
        "https://www.ncaa.com/game/6654770",
        "https://www.ncaa.com/game/6654771",
        "https://www.ncaa.com/game/6654772"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651015",
        "away": "WOFFRD",
        "home": "LASALL",
        "awayScore": 82,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6651256": {
    "openai": {
      "winner": "ETSU",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust ETSU to get the stops: it allowed 69.7 per game in its last three sampled finals. Virginia-Lynchburg scored 56.7 over its three; the opponent-adjusted matchup favors ETSU slowing that down.",
      "counterpoint": "Virginia-Lynchburg held Coastal Carolina to 103 on Nov. 12; a game at that pace leaves less room for ETSU to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6651251",
        "https://www.ncaa.com/game/6651252",
        "https://www.ncaa.com/game/6651254",
        "https://www.ncaa.com/game/6654290",
        "https://www.ncaa.com/game/6655184",
        "https://www.ncaa.com/game/6649742"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651256",
        "away": "VA LYN",
        "home": "ETSU",
        "awayScore": 54,
        "homeScore": 108,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "ETSU",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "ETSU commits only 9.9 turnovers per game and just three last game, while Marqus Marion's double-double supports separation from Virginia-Lynchburg.",
      "counterpoint": "Jacob Newman's 14.3 points per game could keep Virginia-Lynchburg competitive if ETSU shoots poorly.",
      "sources": [
        "https://etsubucs.com/news/2026/11/30/mens-basketball-bucs-close-out-home-stand-tuesday-against-virginia-lynchburg.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651256",
        "away": "VA LYN",
        "home": "ETSU",
        "awayScore": 60,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "ETSU",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Virginia-Lynchburg is 0-12; ETSU averages only 9.9 turnovers per game.",
      "counterpoint": "Jacob Newman scores 14.3 per game; ETSU is just 4-4.",
      "sources": [
        "https://etsubucs.com/news/2026/11/30/mens-basketball-bucs-close-out-home-stand-tuesday-against-virginia-lynchburg.aspx",
        "https://www.ncaa.com/game/6651256"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651256",
        "away": "VA LYN",
        "home": "ETSU",
        "awayScore": 62,
        "homeScore": 80,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "ETSU",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Virginia-Lynchburg lost all four games by 46 or more while allowing 103 to 136, and ETSU is plus-53 with wins over Longwood and Morehead State.",
      "counterpoint": "ETSU scored 330 points in four games and only 67 against Charleston Southern, so 108 assumes Virginia-Lynchburg's collapses repeat at the Kentucky State game level.",
      "sources": [
        "https://www.ncaa.com/game/6649534",
        "https://www.ncaa.com/game/6654290",
        "https://www.ncaa.com/game/6655184",
        "https://www.ncaa.com/game/6649742",
        "https://www.ncaa.com/game/6651249",
        "https://www.ncaa.com/game/6651251",
        "https://www.ncaa.com/game/6651252",
        "https://www.ncaa.com/game/6651254"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651256",
        "away": "VA LYN",
        "home": "ETSU",
        "awayScore": 57,
        "homeScore": 108,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6651456": {
    "openai": {
      "winner": "NC ST",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give NC State the better scoring matchup after adjusting for opponents; it scored 85.7 a game in its last three sampled finals, while South Carolina allowed 72.0.",
      "counterpoint": "South Carolina scored 80 against Elon on Nov. 18; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6651448",
        "https://www.ncaa.com/game/6651452",
        "https://www.ncaa.com/game/6651454",
        "https://www.ncaa.com/game/6653208",
        "https://www.ncaa.com/game/6652578",
        "https://www.ncaa.com/game/6653212"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651456",
        "away": "S CAR",
        "home": "NC ST",
        "awayScore": 70,
        "homeScore": 76,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "NC ST",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "NC State's 85.6 scoring and +7.0 boards edge South Carolina's 77.7 and +6.0.",
      "counterpoint": "South Carolina allows only 63.1, under NC State's 67.5, in a seven-game sample.",
      "sources": [
        "https://www.ncaa.com/game/6651456",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p2"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651456",
        "away": "S CAR",
        "home": "NC ST",
        "awayScore": 75,
        "homeScore": 80,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "NC ST",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "NC State scores 85.6 points on 50.2 percent shooting with a plus-7.9 rebounding margin, exceeding South Carolina's solid defensive and shooting profile.",
      "counterpoint": "South Carolina allows 63.1 points and shoots 40.9 percent from three, a credible upset path.",
      "sources": [
        "https://storage.googleapis.com/gamecocksonline-com/2026/11/b5747340-2026-27-south-carolina-mbb-season-stats.pdf",
        "https://gopack.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651456",
        "away": "S CAR",
        "home": "NC ST",
        "awayScore": 74,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "NC ST",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "NC State is 4-0 and plus-108, and it beat common opponent Elon 96-72 compared with South Carolina's 80-72.",
      "counterpoint": "South Carolina also beat Arizona State and lost by two to Southern California, stronger opposition than Presbyterian, Troy and Norfolk State.",
      "sources": [
        "https://www.ncaa.com/game/6649510",
        "https://www.ncaa.com/game/6653208",
        "https://www.ncaa.com/game/6652578",
        "https://www.ncaa.com/game/6653212",
        "https://www.ncaa.com/game/6651446",
        "https://www.ncaa.com/game/6651448",
        "https://www.ncaa.com/game/6651452",
        "https://www.ncaa.com/game/6651454"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651456",
        "away": "S CAR",
        "home": "NC ST",
        "awayScore": 71,
        "homeScore": 80,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6651845": {
    "openai": {
      "winner": "CHAT",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Chattanooga the better scoring matchup after adjusting for opponents; it scored 74.7 a game in its last three sampled finals, while Alabama A&M allowed 78.0.",
      "counterpoint": "Alabama A&M scored 85 against West Florida on Nov. 12; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6652778",
        "https://www.ncaa.com/game/6652789",
        "https://www.ncaa.com/game/6652793",
        "https://www.ncaa.com/game/6649324",
        "https://www.ncaa.com/game/6651839",
        "https://www.ncaa.com/game/6651843"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651845",
        "away": "AL A&M",
        "home": "CHAT",
        "awayScore": 74,
        "homeScore": 82,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "CHAT",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Chattanooga's +8.0 rebound margin and 81.4 scoring project a glass edge over Alabama A&M.",
      "counterpoint": "Alabama A&M's +9.5 margin exceeds Chattanooga's +6.6; Chattanooga allows 74.8 per game.",
      "sources": [
        "https://www.ncaa.com/game/6651845",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651845",
        "away": "AL A&M",
        "home": "CHAT",
        "awayScore": 77,
        "homeScore": 80,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "CHAT",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Chattanooga scores 81.4 points with a plus-8.8 rebounding margin, giving it more possession control than Alabama A&M's plus-4.3 margin.",
      "counterpoint": "Alabama A&M allows only 39.4 percent shooting and could suppress Chattanooga's offense.",
      "sources": [
        "https://aamusports.com/sports/mens-basketball/stats/2026-27",
        "https://gomocs.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651845",
        "away": "AL A&M",
        "home": "CHAT",
        "awayScore": 78,
        "homeScore": 82,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "CHAT",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Chattanooga is plus-34 with three wins, including 80-62 over Troy, while Alabama A&M is minus-39 at 1-3 with a 47-84 loss to DePaul.",
      "counterpoint": "Alabama A&M scored 85, 73 and 74 in its last three and lost the last two by a combined four points, and Chattanooga scored only 65 against Radford.",
      "sources": [
        "https://www.ncaa.com/game/6651837",
        "https://www.ncaa.com/game/6649324",
        "https://www.ncaa.com/game/6651839",
        "https://www.ncaa.com/game/6651843",
        "https://www.ncaa.com/game/6652771",
        "https://www.ncaa.com/game/6652778",
        "https://www.ncaa.com/game/6652789",
        "https://www.ncaa.com/game/6652793"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651845",
        "away": "AL A&M",
        "home": "CHAT",
        "awayScore": 70,
        "homeScore": 79,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "ncaam-ncaa-6651903": {
    "openai": {
      "winner": "UCF",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give UCF the better scoring matchup after adjusting for opponents; it scored 81.3 a game in its last three sampled finals, while Jacksonville allowed 74.7.",
      "counterpoint": "Jacksonville scored 96 against Trinity Baptist on Nov. 28; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6651899",
        "https://www.ncaa.com/game/6655996",
        "https://www.ncaa.com/game/6655520",
        "https://www.ncaa.com/game/6654956",
        "https://www.ncaa.com/game/6652686",
        "https://www.ncaa.com/game/6654957"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651903",
        "away": "JVILLE",
        "home": "UCF",
        "awayScore": 70,
        "homeScore": 84,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "UCF",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "UCF's 82.6 scoring meets Jacksonville's 77.4 allowed; UCF's +4.1 margin beats -2.2.",
      "counterpoint": "UCF's -6.0 rebound margin and 78.5 allowed leave room for a Jacksonville upset.",
      "sources": [
        "https://www.ncaa.com/game/6651903",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p7"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651903",
        "away": "JVILLE",
        "home": "UCF",
        "awayScore": 76,
        "homeScore": 81,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "UCF",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "UCF scores 82.6 points and shoots 45.5 percent compared with Jacksonville's 75.3 points, enough despite UCF's negative rebounding margin.",
      "counterpoint": "Jacksonville's plus-1.1 rebounding margin against UCF's minus-6.6 could generate crucial second chances.",
      "sources": [
        "https://judolphins.com/sports/mens-basketball/stats/2026-27",
        "https://storage.googleapis.com/ucfknights-com-prod/2026/11/28/jkY4qmIb3zrFXSSpPc9log3LRsNlAvL30G9Vbaw3.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651903",
        "away": "JVILLE",
        "home": "UCF",
        "awayScore": 76,
        "homeScore": 83,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "UCF",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "UCF scored 84, 83, 73 and 88, including an 88-76 win over Georgia, while Jacksonville scored 62, 67 and 64 against Georgia, Central Arkansas and Indiana and its 96-60 win came against Trinity Baptist.",
      "counterpoint": "UCF lost 83-86 to Mississippi State and 73-75 to Boston College, and Jacksonville scored at least 62 in every logged game.",
      "sources": [
        "https://www.ncaa.com/game/6654960",
        "https://www.ncaa.com/game/6654956",
        "https://www.ncaa.com/game/6652686",
        "https://www.ncaa.com/game/6654957",
        "https://www.ncaa.com/game/6651897",
        "https://www.ncaa.com/game/6651899",
        "https://www.ncaa.com/game/6655996",
        "https://www.ncaa.com/game/6655520"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651903",
        "away": "JVILLE",
        "home": "UCF",
        "awayScore": 65,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6652190": {
    "openai": {
      "winner": "ODU",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Old Dominion to get the stops: it allowed 71.3 per game in its last three sampled finals. Drexel scored 70.0 over its three; the opponent-adjusted matchup favors Old Dominion slowing that down.",
      "counterpoint": "Drexel scored 70 against Mount St. Mary's on Nov. 28; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6652775",
        "https://www.ncaa.com/game/6654969",
        "https://www.ncaa.com/game/6653479",
        "https://www.ncaa.com/game/6652185",
        "https://www.ncaa.com/game/6652186",
        "https://www.ncaa.com/game/6652188"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652190",
        "away": "DREXEL",
        "home": "ODU",
        "awayScore": 64,
        "homeScore": 74,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "ODU",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Old Dominion's 63.2 allowed and +6.0 boards face Drexel's 69.4 scoring and -3.0 boards.",
      "counterpoint": "ODU scores only 72.8, so a low-scoring game keeps Drexel within reach.",
      "sources": [
        "https://www.ncaa.com/game/6652190",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p7"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652190",
        "away": "DREXEL",
        "home": "ODU",
        "awayScore": 63,
        "homeScore": 71,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "ODU",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Old Dominion allows 63.3 points on 38.3 percent shooting, shoots 38.9 percent from three and owns a plus-6.6 rebounding margin against Drexel.",
      "counterpoint": "Drexel's balanced shooting could challenge ODU if its 72.8-point offense underperforms.",
      "sources": [
        "https://drexeldragons.com/sports/mbball/stats/2026-27",
        "https://storage.googleapis.com/odu-prod/2026/11/28/bmxGdyDNy6ErF35cY870oyzA4anHyfhN507XxSGR.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652190",
        "away": "DREXEL",
        "home": "ODU",
        "awayScore": 66,
        "homeScore": 73,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "ODU",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Old Dominion scored 80 against Longwood and 71 against Hampton, while Drexel scored 64, 66 and 70 in three of four games and lost to Penn 74-89.",
      "counterpoint": "Drexel beat Maine 66-64 and Mount St. Mary's 70-60 and lost to American by two, while Old Dominion scored 65 and 61 against Virginia and Virginia Tech.",
      "sources": [
        "https://www.ncaa.com/game/6652182",
        "https://www.ncaa.com/game/6652185",
        "https://www.ncaa.com/game/6652186",
        "https://www.ncaa.com/game/6652188",
        "https://www.ncaa.com/game/6653303",
        "https://www.ncaa.com/game/6652775",
        "https://www.ncaa.com/game/6654969",
        "https://www.ncaa.com/game/6653479"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652190",
        "away": "DREXEL",
        "home": "ODU",
        "awayScore": 68,
        "homeScore": 71,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6652235": {
    "openai": {
      "winner": "WM&MRY",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "William & Mary gets 52.7 bench points per game per its preview. I expect the second unit to maintain the pace when Winston-Salem State’s starters sit.",
      "counterpoint": "Ronald Bridges Jr. averages 20.8 for Winston-Salem State. If he gets into the paint early, the first unit can keep the game close.",
      "sources": [
        "https://tribeathletics.com/news/2026/11/30/mens-basketball-mens-basketball-returns-to-kaplan-arena-to-host-winston-salem-state-on-tuesday.aspx",
        "https://www.ncaa.com/game/6653831",
        "https://www.ncaa.com/game/6652611",
        "https://www.ncaa.com/game/6649746"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652235",
        "away": "WINSAL",
        "home": "WM&MRY",
        "awayScore": 64,
        "homeScore": 92,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "WM&MRY",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "William & Mary's 84.8 scoring far exceeds Winston-Salem's 61.8 from a six-game D2 sample.",
      "counterpoint": "W&M allows 78.2 with zero rebound edge; cross-division raw rates are unadjusted.",
      "sources": [
        "https://www.ncaa.com/game/6652235",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p5",
        "https://www.ncaa.com/stats/basketball-men/d2/current/team/145/p6",
        "https://www.ncaa.com/stats/basketball-men/d2/current/team/146/p2"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652235",
        "away": "WINSAL",
        "home": "WM&MRY",
        "awayScore": 66,
        "homeScore": 86,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "WM&MRY",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "William & Mary scores 84.8 points on 48.1 percent shooting, a major gap over Winston-Salem's 61.8 points and 40.1 percent shooting.",
      "counterpoint": "Winston-Salem could slow the game, but its minus-4.0 rebounding margin limits upset control.",
      "sources": [
        "https://wssurams.com/sports/mens-basketball/stats/2026-27",
        "https://tribeathletics.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652235",
        "away": "WINSAL",
        "home": "WM&MRY",
        "awayScore": 68,
        "homeScore": 86,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    }
  },
  "ncaam-ncaa-6652258": {
    "openai": {
      "winner": "TENN",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Tennessee to get the stops: it allowed 70.7 per game in its last three sampled finals. Florida St. scored 91.7 over its three; the opponent-adjusted matchup favors Tennessee slowing that down.",
      "counterpoint": "Florida St. scored 97 against UNC Asheville on Nov. 24; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6652128",
        "https://www.ncaa.com/game/6664124",
        "https://www.ncaa.com/game/6664119",
        "https://www.ncaa.com/game/6652254",
        "https://www.ncaa.com/game/6652256",
        "https://www.ncaa.com/game/6652257"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652258",
        "away": "FSU",
        "home": "TENN",
        "awayScore": 70,
        "homeScore": 72,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "FSU",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Florida State's +16.0 rebound margin and 90.2 scoring project second-chance edges over Tennessee.",
      "counterpoint": "Tennessee allows only 61.6; FSU's eight-game rates may reflect unadjusted competition.",
      "sources": [
        "https://www.ncaa.com/game/6652258",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p4"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652258",
        "away": "FSU",
        "home": "TENN",
        "awayScore": 78,
        "homeScore": 74,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "FSU",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:21:42.858033Z",
      "reason": "Florida State's stats-table 90.2 points per game, Sebastian Rancik's 21.4 points and a +16.9 rebound margin versus Tennessee's +3.0 hypothetically create second-chance scoring against Tennessee's defense.",
      "counterpoint": "Tennessee allows only 30.3% field-goal shooting, 24.7% from three and 61.6 points per game, which could blunt Florida State's 49.5% shooting.",
      "sources": [
        "https://seminoles.com/sports/mens-basketball/stats/2026-27",
        "https://seminoles.com/news/2026/11/30/mens-basketball-florida-state-takes-on-tennessee-in-sec-acc-challenge",
        "https://utsports.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652258",
        "away": "FSU",
        "home": "TENN",
        "awayScore": 76,
        "homeScore": 73,
        "receivedAt": "2026-12-01T04:21:42.858033Z"
      }
    },
    "grok": {
      "winner": "TENN",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Tennessee beat Michigan State 61-46, Maryland 72-64 and Iowa State 75-64, while Florida State's four wins came against A&M-Corpus Christi, Ball State, UNC Asheville and West Florida.",
      "counterpoint": "Florida State scored 84, 85, 97 and 93, and Tennessee scored 64 in a 64-84 loss to Louisville.",
      "sources": [
        "https://www.ncaa.com/game/6652253",
        "https://www.ncaa.com/game/6652254",
        "https://www.ncaa.com/game/6652256",
        "https://www.ncaa.com/game/6652257",
        "https://www.ncaa.com/game/6653102",
        "https://www.ncaa.com/game/6652128",
        "https://www.ncaa.com/game/6664124",
        "https://www.ncaa.com/game/6664119"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652258",
        "away": "FSU",
        "home": "TENN",
        "awayScore": 64,
        "homeScore": 71,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6652378": {
    "openai": {
      "winner": "PROV",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Providence to get the stops: it allowed 78.3 per game in its last three sampled finals. Stonehill scored 86.0 over its three; the opponent-adjusted matchup favors Providence slowing that down.",
      "counterpoint": "Stonehill scored 112 against VTSU Randolph on Nov. 24; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6652841",
        "https://www.ncaa.com/game/6667299",
        "https://www.ncaa.com/game/6667296",
        "https://www.ncaa.com/game/6652375",
        "https://www.ncaa.com/game/6652376",
        "https://www.ncaa.com/game/6652377"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652378",
        "away": "STONEH",
        "home": "PROV",
        "awayScore": 60,
        "homeScore": 78,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "PROV",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Providence's 66.6 allowed and +7.4 margin top Stonehill's 76.0 allowed and -5.1 margin.",
      "counterpoint": "Providence scores just 74.0; Stonehill's 70.9 offense could keep this within one run.",
      "sources": [
        "https://www.ncaa.com/game/6652378",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p4"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652378",
        "away": "STONEH",
        "home": "PROV",
        "awayScore": 68,
        "homeScore": 77,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "PROV",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Providence scores 74.0, allows 66.6 and shoots 45.1 percent, while Stonehill shoots 39.8 percent and allows 76.0 points per game.",
      "counterpoint": "Stonehill's near-even rebounding margin could keep Providence from building a comfortable cushion.",
      "sources": [
        "https://stonehillskyhawks.com/sports/mens-basketball/stats/2026-27",
        "https://friars.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652378",
        "away": "STONEH",
        "home": "PROV",
        "awayScore": 68,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "PROV",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Providence beat Sacred Heart 86-67 and VCU 72-66 and lost to BYU by three, while Stonehill lost to New Hampshire 70-90 and Notre Dame 51-70 and its 112-64 game came against VTSU Randolph.",
      "counterpoint": "Stonehill scored 95 against Northeastern, and Providence scored 66 in an 84-66 loss to Arizona.",
      "sources": [
        "https://www.ncaa.com/game/6652374",
        "https://www.ncaa.com/game/6652375",
        "https://www.ncaa.com/game/6652376",
        "https://www.ncaa.com/game/6652377",
        "https://www.ncaa.com/game/6652692",
        "https://www.ncaa.com/game/6652841",
        "https://www.ncaa.com/game/6667299",
        "https://www.ncaa.com/game/6667296"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652378",
        "away": "STONEH",
        "home": "PROV",
        "awayScore": 66,
        "homeScore": 78,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6652463": {
    "openai": {
      "winner": "WVU",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give West Virginia the better scoring matchup after adjusting for opponents; it scored 76.7 a game in its last three sampled finals, while Mercyhurst allowed 65.3.",
      "counterpoint": "Mercyhurst scored 95 against Fredonia on Nov. 24; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6652460",
        "https://www.ncaa.com/game/6664650",
        "https://www.ncaa.com/game/6651636",
        "https://www.ncaa.com/game/6656254",
        "https://www.ncaa.com/game/6679235",
        "https://www.ncaa.com/game/6655889"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652463",
        "away": "MERCYH",
        "home": "WVU",
        "awayScore": 63,
        "homeScore": 78,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "WVU",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "West Virginia scores 79.9 points and forces 16.3 turnovers, pressuring Mercyhurst's 25.7 percent three-point shooting and negative rebounding margin.",
      "counterpoint": "Mercyhurst allows only 69.1 points and could make this lower scoring than projected.",
      "sources": [
        "https://hurstathletics.com/sports/mens-basketball/stats/2026-27",
        "https://wvusports.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652463",
        "away": "MERCYH",
        "home": "WVU",
        "awayScore": 66,
        "homeScore": 82,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "WVU",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "WVU's 79.9 scoring per game tops Mercyhurst's 68.1 scoring per game.",
      "counterpoint": "Mercyhurst's 11.2 turnovers per game suggests ball security that could limit possessions lost.",
      "sources": [
        "https://hurstathletics.com/sports/mens-basketball/stats/2026-27",
        "https://www.ncaa.com/game/6652463",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652463",
        "away": "MERCYH",
        "home": "WVU",
        "awayScore": 63,
        "homeScore": 77,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "WVU",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "West Virginia beat Auburn 76-70, North Carolina 72-59 and Mercer 75-61 and lost to Kansas by four, while Mercyhurst's wins are by three over Western Illinois and UAlbany plus 95-56 over Fredonia, with a 71-80 loss to James Madison.",
      "counterpoint": "Mercyhurst scored 78, 71 and 68 against UAlbany, James Madison and Western Illinois, and West Virginia allowed 86 to Kansas.",
      "sources": [
        "https://www.ncaa.com/game/6649740",
        "https://www.ncaa.com/game/6656254",
        "https://www.ncaa.com/game/6679235",
        "https://www.ncaa.com/game/6655889",
        "https://www.ncaa.com/game/6652459",
        "https://www.ncaa.com/game/6652460",
        "https://www.ncaa.com/game/6664650",
        "https://www.ncaa.com/game/6651636"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652463",
        "away": "MERCYH",
        "home": "WVU",
        "awayScore": 66,
        "homeScore": 78,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6652731": {
    "openai": {
      "winner": "IOWA",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Iowa to get the stops: it allowed 55.0 per game in its last three sampled finals. Purdue scored 71.3 over its three; the opponent-adjusted matchup favors Iowa slowing that down.",
      "counterpoint": "Purdue scored 95 against Lipscomb on Nov. 17; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6652723",
        "https://www.ncaa.com/game/6652727",
        "https://www.ncaa.com/game/6652729",
        "https://www.ncaa.com/game/6654375",
        "https://www.ncaa.com/game/6654989",
        "https://www.ncaa.com/game/6652931"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652731",
        "away": "IOWA",
        "home": "PURDUE",
        "awayScore": 73,
        "homeScore": 65,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "IOWA",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Iowa's +22.5 margin, 60.6 allowed and +11.0 boards beat Purdue's +9.1 margin.",
      "counterpoint": "Purdue's +9.0 rebound margin nearly matches Iowa's; Iowa's sample is only seven games.",
      "sources": [
        "https://www.ncaa.com/game/6652731",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652731",
        "away": "IOWA",
        "home": "PURDUE",
        "awayScore": 78,
        "homeScore": 74,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "IOWA",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Iowa scores 83.1 points on 54.7 percent shooting, allows 60.6 and owns a plus-11.1 rebounding margin against Purdue's 77.1-point profile.",
      "counterpoint": "Purdue's plus-9.3 rebounding margin and 68.0 points allowed could neutralize Iowa's efficiency.",
      "sources": [
        "https://storage.googleapis.com/hawkeyesports-prod/2026/11/28/d7tWEZgKqdScOx02GbhBNWssKBtxmWdXessmXGx6.pdf",
        "https://storage.googleapis.com/purduesports-com-prod/2026/11/03/U1I75n4o7jBdFfwInGV4SlRPCAQLgPPHVoNAen41.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652731",
        "away": "IOWA",
        "home": "PURDUE",
        "awayScore": 80,
        "homeScore": 74,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "IOWA",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Iowa scored 88 in a five-point loss to Virginia Tech and 69 in a one-point loss to Creighton, while Purdue scored 56 and 63 in losses to DePaul and Oklahoma.",
      "counterpoint": "Purdue scored 95 against Lipscomb and 80 against Ohio, and Iowa's two wins are 87-48 over UMBC and 88-47 over Prairie View.",
      "sources": [
        "https://www.ncaa.com/game/6678325",
        "https://www.ncaa.com/game/6652723",
        "https://www.ncaa.com/game/6652727",
        "https://www.ncaa.com/game/6652729",
        "https://www.ncaa.com/game/6654990",
        "https://www.ncaa.com/game/6654375",
        "https://www.ncaa.com/game/6654989",
        "https://www.ncaa.com/game/6652931"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652731",
        "away": "IOWA",
        "home": "PURDUE",
        "awayScore": 76,
        "homeScore": 69,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6653019": {
    "openai": {
      "winner": "AUBURN",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Auburn to get the stops: it allowed 71.0 per game in its last three sampled finals. Clemson scored 66.7 over its three; the opponent-adjusted matchup favors Auburn slowing that down.",
      "counterpoint": "Clemson held Washington to 64 on Nov. 24; a game at that pace leaves less room for Auburn to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6652460",
        "https://www.ncaa.com/game/6664651",
        "https://www.ncaa.com/game/6654377",
        "https://www.ncaa.com/game/6653071",
        "https://www.ncaa.com/game/6667298",
        "https://www.ncaa.com/game/6667295"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653019",
        "away": "AUBURN",
        "home": "CLEM",
        "awayScore": 77,
        "homeScore": 71,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "AUBURN",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Auburn's 80.9 scoring and 69.0 allowed give a +11.9 margin versus Clemson's +5.4.",
      "counterpoint": "Rebound margins are equal at +3.0; Clemson's 78.0 scoring keeps it close.",
      "sources": [
        "https://www.ncaa.com/game/6653019",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653019",
        "away": "AUBURN",
        "home": "CLEM",
        "awayScore": 79,
        "homeScore": 76,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "AUBURN",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Auburn scores 80.9 points while allowing 39.9 percent shooting, stronger defensively than Clemson, whose opponents shoot 47.2 percent overall and 39.4 percent from three.",
      "counterpoint": "Clemson's 78.0 points and similar rebounding margin could make efficiency differences disappear late.",
      "sources": [
        "https://storage.googleapis.com/auburn-prod/2026/11/25/08b1gdxEo1yB9PZ4vXEohlMhPozEbPLM5TGgNsRw.pdf",
        "https://data.clemsontigers.com/pdf/m_basketball/2026-27/Stats.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653019",
        "away": "AUBURN",
        "home": "CLEM",
        "awayScore": 80,
        "homeScore": 75,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "AUBURN",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Auburn scored 86 against UNLV and lost by six to West Virginia and by 11 to Arizona, while Clemson's only win is 87-51 over The Citadel, with losses of 62-82 to Ole Miss, 63-64 to Washington and 75-77 to Colorado State.",
      "counterpoint": "Auburn scored 69 and 70 in its two losses, and Clemson played Washington and Colorado State within one and two points.",
      "sources": [
        "https://www.ncaa.com/game/6651506",
        "https://www.ncaa.com/game/6652460",
        "https://www.ncaa.com/game/6664651",
        "https://www.ncaa.com/game/6654377",
        "https://www.ncaa.com/game/6653016",
        "https://www.ncaa.com/game/6653071",
        "https://www.ncaa.com/game/6667298",
        "https://www.ncaa.com/game/6667295"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653019",
        "away": "AUBURN",
        "home": "CLEM",
        "awayScore": 75,
        "homeScore": 70,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6653301": {
    "openai": {
      "winner": "PENNST",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Penn St. the better scoring matchup after adjusting for opponents; it scored 73.0 a game in its last three sampled finals, while UAlbany allowed 81.0.",
      "counterpoint": "UAlbany held Syracuse to 74 on Nov. 25; a game at that pace leaves less room for Penn St. to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6652592",
        "https://www.ncaa.com/game/6653300",
        "https://www.ncaa.com/game/6667302",
        "https://www.ncaa.com/game/6650501",
        "https://www.ncaa.com/game/6679235",
        "https://www.ncaa.com/game/6654451"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653301",
        "away": "ALBANY",
        "home": "PENNST",
        "awayScore": 65,
        "homeScore": 84,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "PENNST",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Penn State's 80.9 scoring and +9.0 boards outclass UAlbany's 68.7 scoring and +1.0.",
      "counterpoint": "Penn State allows 70.1; schedules behind these nine- and eight-game rates are unadjusted.",
      "sources": [
        "https://www.ncaa.com/game/6653301",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p5"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653301",
        "away": "ALBANY",
        "home": "PENNST",
        "awayScore": 68,
        "homeScore": 80,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "PENNST",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Penn State scores 80.9 points with a plus-9.4 rebounding margin, while Albany shoots only 22.1 percent from three and allows 72.9 points.",
      "counterpoint": "Albany's positive rebounding margin could help if Penn State's three-point defense regresses.",
      "sources": [
        "https://ualbanysports.com/sports/mens-basketball/stats/2026-27",
        "https://storage.googleapis.com/gopsusports-prod/2026/11/03/jmLVK0RtLH49sw9Ak79xilUIsAEgQxp5gDpk7aMO.pdf"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653301",
        "away": "ALBANY",
        "home": "PENNST",
        "awayScore": 70,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "PENNST",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Penn State beat Mississippi State 68-63, IU Indy 81-74 and New Haven 86-52, while UAlbany's only win is 62-60 over Holy Cross, with losses to Syracuse 53-74, Canisius 81-91 and Mercyhurst 75-78.",
      "counterpoint": "UAlbany scored 81 against Canisius and 75 against Mercyhurst, and Penn State scored 70 and 68 in its last two games, including a 70-83 loss to Memphis.",
      "sources": [
        "https://www.ncaa.com/game/6653107",
        "https://www.ncaa.com/game/6650501",
        "https://www.ncaa.com/game/6679235",
        "https://www.ncaa.com/game/6654451",
        "https://www.ncaa.com/game/6653297",
        "https://www.ncaa.com/game/6652592",
        "https://www.ncaa.com/game/6653300",
        "https://www.ncaa.com/game/6667302"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653301",
        "away": "ALBANY",
        "home": "PENNST",
        "awayScore": 68,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6653368": {
    "openai": {
      "winner": "GA ST",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Georgia St. to get the stops: it allowed 64.3 per game in its last three sampled finals. Mercer scored 82.7 over its three; the opponent-adjusted matchup favors Georgia St. slowing that down.",
      "counterpoint": "Mercer scored 95 against Ga. Southern-East on Nov. 29; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6652700",
        "https://www.ncaa.com/game/6653364",
        "https://www.ncaa.com/game/6653367",
        "https://www.ncaa.com/game/6656132",
        "https://www.ncaa.com/game/6652880",
        "https://www.ncaa.com/game/6663116"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653368",
        "away": "MERCER",
        "home": "GA ST",
        "awayScore": 75,
        "homeScore": 84,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "GA ST",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Georgia State's 73.0 allowed and +7.4 margin beat Mercer's 78.4 allowed and +1.9.",
      "counterpoint": "Mercer's +3.0 rebound margin tops Georgia State's +1.0; scoring rates are nearly equal.",
      "sources": [
        "https://www.ncaa.com/game/6653368",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p5"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653368",
        "away": "MERCER",
        "home": "GA ST",
        "awayScore": 78,
        "homeScore": 81,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "GA ST",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Georgia State shoots 46.5 percent and 39.0 percent from three compared with Mercer's 41.4 and 27.2 percent, supporting a narrow home projection.",
      "counterpoint": "Mercer's plus-3.7 rebounding margin exceeds Georgia State's plus-1.1 and could flip possessions.",
      "sources": [
        "https://mercerbears.com/sports/mens-basketball/stats/2026-27",
        "https://georgiastatesports.com/sports/mens-basketball/stats"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653368",
        "away": "MERCER",
        "home": "GA ST",
        "awayScore": 79,
        "homeScore": 82,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "GA ST",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Georgia State scored 92 in a three-point loss to Fresno State and beat Tulane 73-63 and Norfolk State 78-53, while Mercer lost 84-88 to Presbyterian and 84-95 to Florida Atlantic, with a 95-56 win over Ga. Southern-East.",
      "counterpoint": "Mercer scored 84, 84 and 95 in three games and beat Charleston Southern 69-64, while Georgia State lost 72-77 to FGCU.",
      "sources": [
        "https://www.ncaa.com/game/6655553",
        "https://www.ncaa.com/game/6656132",
        "https://www.ncaa.com/game/6652880",
        "https://www.ncaa.com/game/6663116",
        "https://www.ncaa.com/game/6653362",
        "https://www.ncaa.com/game/6652700",
        "https://www.ncaa.com/game/6653364",
        "https://www.ncaa.com/game/6653367"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653368",
        "away": "MERCER",
        "home": "GA ST",
        "awayScore": 73,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6653801": {
    "openai": {
      "winner": "UALR",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Little Rock the better scoring matchup after adjusting for opponents; it scored 85.7 a game in its last three sampled finals, while Jacksonville St. allowed 74.0.",
      "counterpoint": "Jacksonville St. scored 83 against Pacific on Nov. 25; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6655785",
        "https://www.ncaa.com/game/6655788",
        "https://www.ncaa.com/game/6653636",
        "https://www.ncaa.com/game/6653796",
        "https://www.ncaa.com/game/6653799",
        "https://www.ncaa.com/game/6653800"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653801",
        "away": "UALR",
        "home": "JAX ST",
        "awayScore": 80,
        "homeScore": 79,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "UALR",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Little Rock's 79.9 scoring and +3.0 boards edge Jacksonville State's 75.6 and 0.0.",
      "counterpoint": "Little Rock allows 77.2 versus Jax State's 74.3; margins differ by only 1.4.",
      "sources": [
        "https://www.ncaa.com/game/6653801",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p6"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653801",
        "away": "UALR",
        "home": "JAX ST",
        "awayScore": 77,
        "homeScore": 75,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "JAX ST",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Jacksonville State scores 75.6 points and shoots 36.4 percent from three, while Little Rock allows 77.3 points despite Jah'Likai King's scoring.",
      "counterpoint": "King's 19.8 points and 93.8 percent free-throw shooting could take over late possessions.",
      "sources": [
        "https://jaxstatesports.com/news/2026/11/30/mens-basketball-mens-basketball-begins-four-game-homestand-against-little-rock",
        "https://jaxstatesports.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653801",
        "away": "UALR",
        "home": "JAX ST",
        "awayScore": 72,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "UALR",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Little Rock scored 84, 87, 82 and 88, including 84-83 over Northwestern State, while Jacksonville State scored 63, 63 and 69 in losses to Louisiana Tech, UC Davis and Omaha and has one win, 83-76 over Pacific.",
      "counterpoint": "Little Rock allowed 99 to North Florida and two of its wins came against Ark. Baptist and Lane, while Jacksonville State allowed 68, 76, 68 and 78.",
      "sources": [
        "https://www.ncaa.com/game/6649814",
        "https://www.ncaa.com/game/6655785",
        "https://www.ncaa.com/game/6655788",
        "https://www.ncaa.com/game/6653636",
        "https://www.ncaa.com/game/6653795",
        "https://www.ncaa.com/game/6653796",
        "https://www.ncaa.com/game/6653799",
        "https://www.ncaa.com/game/6653800"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653801",
        "away": "UALR",
        "home": "JAX ST",
        "awayScore": 83,
        "homeScore": 75,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6654038": {
    "openai": {
      "winner": "MICH",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Michigan the better scoring matchup after adjusting for opponents; it scored 80.3 a game in its last three sampled finals, while Mississippi Val. allowed 93.7.",
      "counterpoint": "Mississippi Val. held Oregon St. to 81 on Nov. 13; a game at that pace leaves less room for Michigan to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6654034",
        "https://www.ncaa.com/game/6664115",
        "https://www.ncaa.com/game/6664112",
        "https://www.ncaa.com/game/6654432",
        "https://www.ncaa.com/game/6656233",
        "https://www.ncaa.com/game/6655210"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654038",
        "away": "MS VAL",
        "home": "MICH",
        "awayScore": 71,
        "homeScore": 95,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "MICH",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Michigan's 85.2 scoring and +7.0 boards meet Mississippi Valley's 89.0 allowed and -15.0.",
      "counterpoint": "Michigan allows 80.8 per game; a hot MVSU shooting night could narrow the gap.",
      "sources": [
        "https://www.ncaa.com/game/6654038",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p8",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p8"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654038",
        "away": "MS VAL",
        "home": "MICH",
        "awayScore": 66,
        "homeScore": 90,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "MICH",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Michigan's plus-7.2 rebounding margin contrasts with Mississippi Valley State's minus-15.3, 62.8 scored and 89.0 allowed per game.",
      "counterpoint": "Michigan allows 80.8 points, so Valley could score more than its season average.",
      "sources": [
        "https://mvsusports.com/sports/mens-basketball/stats/2026-27",
        "https://mgoblue.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654038",
        "away": "MS VAL",
        "home": "MICH",
        "awayScore": 62,
        "homeScore": 92,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    }
  },
  "ncaam-ncaa-6654224": {
    "openai": {
      "winner": "FURMAN",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Furman the better scoring matchup after adjusting for opponents; it scored 93.3 a game in its last three sampled finals, while Troy allowed 78.0.",
      "counterpoint": "Troy scored 78 against Nicholls on Nov. 22; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6654223",
        "https://www.ncaa.com/game/6653554",
        "https://www.ncaa.com/game/6649996",
        "https://www.ncaa.com/game/6653331",
        "https://www.ncaa.com/game/6655263",
        "https://www.ncaa.com/game/6652793"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654224",
        "away": "FURMAN",
        "home": "TROY",
        "awayScore": 83,
        "homeScore": 74,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "FURMAN",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Furman's 88.7 scoring and +7.0 boards meet Troy's 77.5 allowed and -9.0 margin.",
      "counterpoint": "Furman allows 70.0, matching Troy's 70.0 scoring; nine-game schedules are unadjusted.",
      "sources": [
        "https://www.ncaa.com/game/6654224",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p8"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654224",
        "away": "FURMAN",
        "home": "TROY",
        "awayScore": 84,
        "homeScore": 71,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "FURMAN",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Furman scores 88.7 points, shoots 37.4 percent from three and owns plus-7.8 rebounding, while Troy is minus-9.4 and allows 77.5 points.",
      "counterpoint": "Troy could benefit if Furman's nine-game shooting profile cools on the road.",
      "sources": [
        "https://furmanpaladins.com/sports/mens-basketball/stats/2026-27",
        "https://troytrojans.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654224",
        "away": "FURMAN",
        "home": "TROY",
        "awayScore": 84,
        "homeScore": 72,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "FURMAN",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Furman won all four logged games, including 78-71 over Radford, 82-60 over Elon and 90-86 over Austin Peay, while Troy lost 72-77 to Valparaiso and 62-80 to Chattanooga.",
      "counterpoint": "Troy scored 84 against CSUN and 78 against Nicholls, and Furman allowed 86 to Austin Peay after a 108-69 win over Clinton.",
      "sources": [
        "https://www.ncaa.com/game/6654197",
        "https://www.ncaa.com/game/6654223",
        "https://www.ncaa.com/game/6653554",
        "https://www.ncaa.com/game/6649996",
        "https://www.ncaa.com/game/6651748",
        "https://www.ncaa.com/game/6653331",
        "https://www.ncaa.com/game/6655263",
        "https://www.ncaa.com/game/6652793"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654224",
        "away": "FURMAN",
        "home": "TROY",
        "awayScore": 80,
        "homeScore": 73,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6654829": {
    "openai": {
      "winner": "NEWHAV",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust New Haven to get the stops: it allowed 52.0 per game in its last three sampled finals. Delaware St. scored 72.3 over its three; the opponent-adjusted matchup favors New Haven slowing that down.",
      "counterpoint": "Delaware St. scored 90 against Cheyney on Nov. 17; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6655900",
        "https://www.ncaa.com/game/6648901",
        "https://www.ncaa.com/game/6655901",
        "https://www.ncaa.com/game/6654823",
        "https://www.ncaa.com/game/6652789",
        "https://www.ncaa.com/game/6654828"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654829",
        "away": "NEWHAV",
        "home": "DEL ST",
        "awayScore": 66,
        "homeScore": 60,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "NEWHAV",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "New Haven's 62.8 allowed and +2.2 margin edge Delaware State's 74.6 allowed and -0.8 margin.",
      "counterpoint": "New Haven scores only 65.0 per its school table; Delaware State's 73.8 offense is higher.",
      "sources": [
        "https://newhavenchargers.com/sports/mens-basketball/stats/2026-27",
        "https://www.ncaa.com/game/6654829",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p6"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654829",
        "away": "NEWHAV",
        "home": "DEL ST",
        "awayScore": 69,
        "homeScore": 67,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "DEL ST",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:21:42.858033Z",
      "reason": "Delaware State's 35.9% three-point shooting and 14.1 forced turnovers per game could stress New Haven's 12.8 committed turnovers, while its 46.4% field-goal shooting hypothesis supports a home edge despite contrasting opponent mixes.",
      "counterpoint": "New Haven allows only 37.2% field-goal shooting, 25.6% from three and 62.8 points per game, which could suppress Delaware State's offense.",
      "sources": [
        "https://newhavenchargers.com/sports/mens-basketball/stats/2026-27",
        "https://dsuhornets.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654829",
        "away": "NEWHAV",
        "home": "DEL ST",
        "awayScore": 66,
        "homeScore": 71,
        "receivedAt": "2026-12-01T04:21:42.858033Z"
      }
    },
    "grok": {
      "winner": "NEWHAV",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "New Haven won all four listed games and allowed 47 to 60 points, including 50-47 over New Hampshire, and Delaware State lost three of four, 48-72 to East Carolina, 66-79 to Chattanooga and 61-72 to N.C. A&T.",
      "counterpoint": "New Haven's wins over New Hampshire and Lindenwood were by 3 points each, and its two larger margins came against MCLA and Mitchell.",
      "sources": [
        "https://www.ncaa.com/game/6653635",
        "https://www.ncaa.com/game/6655900",
        "https://www.ncaa.com/game/6648901",
        "https://www.ncaa.com/game/6655901",
        "https://www.ncaa.com/game/6649386",
        "https://www.ncaa.com/game/6654823",
        "https://www.ncaa.com/game/6652789",
        "https://www.ncaa.com/game/6654828"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654829",
        "away": "NEWHAV",
        "home": "DEL ST",
        "awayScore": 71,
        "homeScore": 62,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6655591": {
    "openai": {
      "winner": "FORDHM",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Fordham to get the stops: it allowed 65.3 per game in its last three sampled finals. Boston U. scored 72.3 over its three; the opponent-adjusted matchup favors Fordham slowing that down.",
      "counterpoint": "Boston U. scored 81 against Harvard on Nov. 24; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6660582",
        "https://www.ncaa.com/game/6663376",
        "https://www.ncaa.com/game/6655968",
        "https://www.ncaa.com/game/6655587",
        "https://www.ncaa.com/game/6652914",
        "https://www.ncaa.com/game/6655589"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655591",
        "away": "BU",
        "home": "FORDHM",
        "awayScore": 70,
        "homeScore": 77,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "FORDHM",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Fordham's 68.2 allowed yields a +9.4 margin, ahead of Boston U's +5.3.",
      "counterpoint": "BU's +10.0 rebound margin exceeds Fordham's +7.0, a possible extra-possession edge.",
      "sources": [
        "https://www.ncaa.com/game/6655591",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p2"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655591",
        "away": "BU",
        "home": "FORDHM",
        "awayScore": 74,
        "homeScore": 76,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "FORDHM",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Fordham allows 68.2 points on 42.4 percent shooting and holds opponents to 30.0 percent from three, narrowly checking Boston University's efficient offense.",
      "counterpoint": "Boston University's plus-10.8 rebounding margin exceeds Fordham's plus-7.4 and could decide extra possessions.",
      "sources": [
        "https://goterriers.com/sports/mens-basketball/stats/2026-27",
        "https://fordhamsports.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655591",
        "away": "BU",
        "home": "FORDHM",
        "awayScore": 75,
        "homeScore": 78,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "BU",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Boston University beat the shared opponent Harvard 81-72, plus Dartmouth 90-75 and Merrimack 65-60, while Fordham beat Harvard 63-60, lost 58-80 to San Diego and scored 104 against Mercy.",
      "counterpoint": "Fordham also beat Portland 87-69, and Boston University lost 71-80 to Columbia while scoring 65 against Merrimack.",
      "sources": [
        "https://www.ncaa.com/game/6650276",
        "https://www.ncaa.com/game/6655587",
        "https://www.ncaa.com/game/6652914",
        "https://www.ncaa.com/game/6655589",
        "https://www.ncaa.com/game/6654170",
        "https://www.ncaa.com/game/6660582",
        "https://www.ncaa.com/game/6663376",
        "https://www.ncaa.com/game/6655968"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655591",
        "away": "BU",
        "home": "FORDHM",
        "awayScore": 74,
        "homeScore": 68,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6655992": {
    "openai": {
      "winner": "PENN",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Penn put 83 on Bucknell and 89 on Drexel. Kutztown just allowed 78 to Georgian Court, so I do not think the Bears can produce enough stops to keep Penn in the 60s.",
      "counterpoint": "Towson held Penn to 61. If the Quakers get stuck in that kind of half-court game, the margin falls fast.",
      "sources": [
        "https://kubears.com/boxscore.aspx?id=16556&path=mbball",
        "https://www.ncaa.com/game/6652186",
        "https://www.ncaa.com/game/6652663",
        "https://www.ncaa.com/game/6655991"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655992",
        "away": "KUTZ",
        "home": "PENN",
        "awayScore": 62,
        "homeScore": 84,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "PENN",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Penn commits 11.6 turnovers compared with Kutztown's 17.5 and shoots 37.3 percent from three, giving it cleaner possessions in a close matchup.",
      "counterpoint": "Kutztown scores 78.8 points and shoots 46.1 percent, slightly above Penn's scoring profile.",
      "sources": [
        "https://kubears.com/sports/mens-basketball/stats/2026-27",
        "https://pennathletics.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655992",
        "away": "KUTZ",
        "home": "PENN",
        "awayScore": 73,
        "homeScore": 79,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "PENN",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Kutztown allows 82.5 per game, higher than Penn's 75.7 allowed rate.",
      "counterpoint": "Kutztown's four-game sample is unadjusted; Penn's -1.0 rebound margin is soft.",
      "sources": [
        "https://www.ncaa.com/game/6655992",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p6",
        "https://www.ncaa.com/stats/basketball-men/d2/current/team/146/p6"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655992",
        "away": "KUTZ",
        "home": "PENN",
        "awayScore": 72,
        "homeScore": 80,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    }
  },
  "ncaam-ncaa-6656134": {
    "openai": {
      "winner": "CITDEL",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give The Citadel the better scoring matchup after adjusting for opponents; it scored 70.7 a game in its last three sampled finals, while Charleston So. allowed 78.3.",
      "counterpoint": "Charleston So. scored 76 against ETSU on Nov. 27; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6653016",
        "https://www.ncaa.com/game/6660549",
        "https://www.ncaa.com/game/6650821",
        "https://www.ncaa.com/game/6649744",
        "https://www.ncaa.com/game/6651252",
        "https://www.ncaa.com/game/6656133"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656134",
        "away": "CITDEL",
        "home": "CHARSO",
        "awayScore": 74,
        "homeScore": 73,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "CITDEL",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "The Citadel's +11.8 margin and +7.0 boards top Charleston Southern's -0.5 and 0.0.",
      "counterpoint": "Charleston Southern scores 75.1; The Citadel's eight-game rates are not schedule adjusted.",
      "sources": [
        "https://www.ncaa.com/game/6656134",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p5"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656134",
        "away": "CITDEL",
        "home": "CHARSO",
        "awayScore": 80,
        "homeScore": 73,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "CITDEL",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "The Citadel scores 81.4 points on 49.4 percent shooting and 42.9 percent from three with plus-7.0 rebounding against Charleston Southern.",
      "counterpoint": "Charleston Southern allows only 40.6 percent shooting and could disrupt Citadel's rhythm.",
      "sources": [
        "https://citadelsports.com/sports/mens-basketball/stats/2026-27",
        "https://csusports.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656134",
        "away": "CITDEL",
        "home": "CHARSO",
        "awayScore": 82,
        "homeScore": 74,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "CITDEL",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "The Citadel scored 89 in a six-point loss to High Point and beat North Florida 77-74 and USC Upstate 72-54, while Charleston Southern lost 64-69 to Mercer and 58-82 to James Madison.",
      "counterpoint": "Charleston Southern scored 76 against ETSU and 88 against Morehead State in its last two games, and The Citadel scored 51 against Clemson.",
      "sources": [
        "https://www.ncaa.com/game/6656248",
        "https://www.ncaa.com/game/6653016",
        "https://www.ncaa.com/game/6660549",
        "https://www.ncaa.com/game/6650821",
        "https://www.ncaa.com/game/6656132",
        "https://www.ncaa.com/game/6649744",
        "https://www.ncaa.com/game/6651252",
        "https://www.ncaa.com/game/6656133"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656134",
        "away": "CITDEL",
        "home": "CHARSO",
        "awayScore": 76,
        "homeScore": 72,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "nhl-2026020436": {
    "openai": {
      "winner": "DET",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Calgary has scored 32 and allowed 51 over 15 away games. Detroit does not need a rush game here; making the Flames build each attack gives the Wings the clearer path to three.",
      "counterpoint": "The Wings scored just 21 in their last 10. If their finishing stays cold, the road split alone will not save them.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020436"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020436",
        "away": "CGY",
        "home": "DET",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "DET",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Detroit concedes 2.88 per game versus Calgary's 3.39, with a .891 unit save percentage.",
      "counterpoint": "Detroit went 3-7-0 last 10 scoring 21 goals; no goalie starter is named.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020436/landing",
        "https://api-web.nhle.com/v1/standings/2026-11-30"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020436",
        "away": "CGY",
        "home": "DET",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "DET",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Detroit generated 34 shots and Lucas Raymond produced a goal and assist last game, while Calgary was shut out despite 30 shots.",
      "counterpoint": "Calgary's 28-save performance from Wolf in that shutout loss shows it can stay close defensively.",
      "sources": [
        "https://www.nhl.com/news/calgary-flames-new-york-rangers-game-recap-november-28-2026",
        "https://www.nhl.com/news/nashville-predators-detroit-red-wings-game-recap-november-28-2026"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020436",
        "away": "CGY",
        "home": "DET",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "DET",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Calgary has 70 goals for and 95 against in 28 games, with 32 for and 51 against in 15 road games, while Detroit has 69 for and 75 against in 26 games, with 39 for and 42 against in 14 home games.",
      "counterpoint": "Detroit has 21 goals for and 25 against over its last 10, and Calgary scored 24 over its last 10, so the recent gap is narrower than the season goal differential.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020436"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020436",
        "away": "CGY",
        "home": "DET",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "nhl-2026020438": {
    "openai": {
      "winner": "NYI",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "The Islanders have allowed 24 in their last 10. Against a Florida side scoring 43 in 16 away games, I lean to New York getting the deciding goal in a tight game.",
      "counterpoint": "Florida has outscored its opponents 30–27 in the last 10, and New York is only +2 in goals at home.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020438"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020438",
        "away": "FLA",
        "home": "NYI",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "NYI",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Islanders' .904 unit save percentage and 32-24 last-10 goal differential edge Florida.",
      "counterpoint": "Florida scores 3.15 per game season-wide and went 6-3-1 last 10; no starters named.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020438/landing",
        "https://api-web.nhle.com/v1/standings/2026-11-30"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020438",
        "away": "FLA",
        "home": "NYI",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "FLA",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Florida's 85.4 percent penalty kill and 2.63 road goals allowed per game support a narrow win over New York's recent 2-1 result.",
      "counterpoint": "The Islanders' breakaway and slot-cut scoring mechanisms last game could beat Florida's structure.",
      "sources": [
        "https://www.nhl.com/panthers/news/panthers-stats-to-know-through-first-2-months-of-2026-27",
        "https://www.nhl.com/news/new-york-islanders-philadelphia-flyers-game-recap-november-28-2026"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020438",
        "away": "FLA",
        "home": "NYI",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "NYI",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "The Islanders scored 32 and allowed 24 over their last 10 and are 79 for and 73 against on the season, while Florida's last 10 is 30 for and 27 against and its 16 road games are 43 for and 42 against.",
      "counterpoint": "Florida has 85 goals in 27 games and has allowed 42 in 16 road games, a higher season scoring rate than the Islanders' 79 goals in 26 games.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020438"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020438",
        "away": "FLA",
        "home": "NYI",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "nhl-2026020439": {
    "openai": {
      "winner": "WSH",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Vancouver has conceded 74 goals in 17 away games. Washington has scored 57 in 15 at home; I would much rather need the Capitals to find a fourth than Vancouver to hold them to two.",
      "counterpoint": "Washington has also allowed 58 in those 15. Vancouver can win a track meet if the Capitals keep trading rushes.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020439"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020439",
        "away": "VAN",
        "home": "WSH",
        "awayScore": 3,
        "homeScore": 5,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "WSH",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Washington scores 3.54 per game while Vancouver concedes 4.41 with an .860 unit save percentage.",
      "counterpoint": "Washington concedes 3.75 and went 4-6-0 last 10; goalie starters are unnamed.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020439/landing",
        "https://api-web.nhle.com/v1/standings/2026-11-30"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020439",
        "away": "VAN",
        "home": "WSH",
        "awayScore": 3,
        "homeScore": 5,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "WSH",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Washington limited St. Louis to 15 shots in a 4-1 win, suggesting defensive control against Vancouver following its overtime loss to Boston.",
      "counterpoint": "Vancouver's late power-play equalizer and scorers Buium and Rossi show comeback capacity.",
      "sources": [
        "https://www.nhl.com/capitals/news/caps-clash-with-canucks-x2538"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020439",
        "away": "VAN",
        "home": "WSH",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "WSH",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Vancouver has allowed 128 goals in 29 games and 74 in 17 road games while scoring 45 on the road, while Washington has scored 85 in 24 games and 57 in 15 home games.",
      "counterpoint": "Washington has allowed 58 goals in 15 home games and 42 over its last 10 while scoring 36 in that span, and Vancouver scored 25 over its last 10.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020439"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020439",
        "away": "VAN",
        "home": "WSH",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "0022600321": {
    "openai": {
      "winner": "MIA",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Miami Heat the better scoring matchup after adjusting for opponents; it scored 112.0 a game in its last three sampled finals, while Atlanta Hawks allowed 97.0. Giannis Antetokounmpo put up 36 points and 4 assists against CLE on Nov. 29; that creation is the pressure point.",
      "counterpoint": "Atlanta Hawks scored 132 against NYK on Nov. 29; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.nba.com/game/0022600055/box-score",
        "https://www.nba.com/game/0022600064/box-score",
        "https://www.nba.com/game/0022600305/box-score",
        "https://www.nba.com/game/0022600280/box-score",
        "https://www.nba.com/game/0022600068/box-score",
        "https://www.nba.com/game/0022600307/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600321",
        "away": "ATL",
        "home": "MIA",
        "awayScore": 116,
        "homeScore": 118,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "ATL",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Atlanta has won six straight, outrebounding the Knicks 56-37; Antetokounmpo is listed questionable.",
      "counterpoint": "Miami is 9-1 over its last 10, and Giannis averages 28.5 points if he plays.",
      "sources": [
        "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-11-30_10_30PM.pdf",
        "https://www.nba.com/game/atl-vs-mia-0022600321"
      ],
      "scoreForecast": {
        "fixtureId": "0022600321",
        "away": "ATL",
        "home": "MIA",
        "awayScore": 116,
        "homeScore": 113,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "MIA",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Miami scores 119.3 points on 47.5 percent shooting, slightly outpacing Atlanta's 115.9 points despite Atlanta's second-chance and fast-break advantages.",
      "counterpoint": "Atlanta's 45.8 rebounds, 17.1 second-chance points and 18.1 fast-break points could overwhelm Miami.",
      "sources": [
        "https://www.nba.com/team/1610612737/hawks",
        "https://www.nba.com/team/1610612748/heat",
        "https://www.nba.com/game/atl-vs-mia-0022600321"
      ],
      "scoreForecast": {
        "fixtureId": "0022600321",
        "away": "ATL",
        "home": "MIA",
        "awayScore": 115,
        "homeScore": 119,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "ATL",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:44:31Z",
      "reason": "Atlanta won its four logged games by a combined 49 points, including 132-108 over New York and 87-86 over Boston, while Miami's four games net plus 11, with a 104-111 loss to Philadelphia and a 108-105 win over New York.",
      "counterpoint": "Miami scored 123 against Oklahoma City and 124 against Cleveland, and Atlanta's Boston game was 87-86, so Miami's recent scoring can close the sample margin.",
      "sources": [
        "https://www.nba.com/game/0022600043/box-score",
        "https://www.nba.com/game/0022600280/box-score",
        "https://www.nba.com/game/0022600068/box-score",
        "https://www.nba.com/game/0022600307/box-score",
        "https://www.nba.com/game/0022600281/box-score",
        "https://www.nba.com/game/0022600055/box-score",
        "https://www.nba.com/game/0022600064/box-score",
        "https://www.nba.com/game/0022600305/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600321",
        "away": "ATL",
        "home": "MIA",
        "awayScore": 111,
        "homeScore": 106,
        "receivedAt": "2026-12-01T04:44:31Z"
      }
    }
  },
  "ncaam-ncaa-6649816": {
    "openai": {
      "winner": "NW ST",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Northwestern St. to get the stops: it allowed 63.3 per game in its last three sampled finals. Ecclesia scored 47.7 over its three; the opponent-adjusted matchup favors Northwestern St. slowing that down.",
      "counterpoint": "Ecclesia held Grambling to 126 on Nov. 23; a game at that pace leaves less room for Northwestern St. to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6649812",
        "https://www.ncaa.com/game/6649814",
        "https://www.ncaa.com/game/6649332",
        "https://www.ncaa.com/game/6655678",
        "https://www.ncaa.com/game/6653946",
        "https://www.ncaa.com/game/6655970"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649816",
        "away": "ECCLES",
        "home": "NW ST",
        "awayScore": 55,
        "homeScore": 102,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "NW ST",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Ecclesia's lone tracked game was a 58-107 loss with 31 turnovers; its record is listed 0-11.",
      "counterpoint": "That one-game sample is unreliable; Northwestern State's own margin is -6.8 with -5.0 boards.",
      "sources": [
        "https://goroyals.org/sports/mens-basketball/stats",
        "https://www.ncaa.com/game/6649816",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p7"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649816",
        "away": "ECCLES",
        "home": "NW ST",
        "awayScore": 58,
        "homeScore": 82,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "NW ST",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Ecclesia's single-game 45 points, 22 rebounds and 23 turnovers against Grambling contrast sharply with Northwestern State's established season scoring profile.",
      "counterpoint": "Ecclesia's evidence is one game only, so its actual level may be better than that sample.",
      "sources": [
        "https://gsutigers.com/news/2026/11/23/mens-basketball-grambling-state-cruises-past-ecclesia-126-45.aspx",
        "https://nsudemons.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649816",
        "away": "ECCLES",
        "home": "NW ST",
        "awayScore": 52,
        "homeScore": 88,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "NW ST",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "Ecclesia scored 54, 44 and 45 while allowing 127, 128 and 126, and Northwestern St. scored 71 to 83 in each of its four listed games.",
      "counterpoint": "Northwestern St.'s highest listed total is 83, and Ecclesia's three losses were by 73, 84 and 81, so the margin sits outside both clubs' observed band.",
      "sources": [
        "https://www.ncaa.com/game/6655678",
        "https://www.ncaa.com/game/6653946",
        "https://www.ncaa.com/game/6655970",
        "https://www.ncaa.com/game/6649810",
        "https://www.ncaa.com/game/6649812",
        "https://www.ncaa.com/game/6649814",
        "https://www.ncaa.com/game/6649332"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6649816",
        "away": "ECCLES",
        "home": "NW ST",
        "awayScore": 51,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6650481": {
    "openai": {
      "winner": "W KY",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Western Ky. the better scoring matchup after adjusting for opponents; it scored 75.3 a game in its last three sampled finals, while Belmont allowed 72.7.",
      "counterpoint": "Belmont held Yale to 60 on Nov. 23; a game at that pace leaves less room for Western Ky. to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6653552",
        "https://www.ncaa.com/game/6653595",
        "https://www.ncaa.com/game/6655081",
        "https://www.ncaa.com/game/6649730",
        "https://www.ncaa.com/game/6655993",
        "https://www.ncaa.com/game/6655994"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650481",
        "away": "BELMNT",
        "home": "W KY",
        "awayScore": 69,
        "homeScore": 75,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "BELMNT",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Belmont's 63.9 allowed and +5.0 boards produce a +8.6 margin over WKU's +7.7.",
      "counterpoint": "Western Kentucky's 80.6 scoring exceeds Belmont's 72.5; margins are nearly identical.",
      "sources": [
        "https://www.ncaa.com/game/6650481",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p2"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650481",
        "away": "BELMNT",
        "home": "W KY",
        "awayScore": 75,
        "homeScore": 73,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "BELMNT",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Belmont allows 63.9 points on 39.7 percent shooting with plus-5.9 rebounding, narrowly containing Western Kentucky's 80.6-point offense.",
      "counterpoint": "Western Kentucky forces 17.5 turnovers while committing 11.0, a major possession threat to Belmont.",
      "sources": [
        "https://belmontbruins.com/sports/mens-basketball/stats/2026-27",
        "https://wkusports.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650481",
        "away": "BELMNT",
        "home": "W KY",
        "awayScore": 75,
        "homeScore": 73,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "BELMNT",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "Belmont's four listed games total +24, including 68-60 over Yale, and Western Kentucky's four games total -8, including 76-116 against Illinois.",
      "counterpoint": "Belmont scored 64 and 68 while losing its last two, and Western Kentucky's other three games total +32.",
      "sources": [
        "https://www.ncaa.com/game/6650479",
        "https://www.ncaa.com/game/6649730",
        "https://www.ncaa.com/game/6655993",
        "https://www.ncaa.com/game/6655994",
        "https://www.ncaa.com/game/6655079",
        "https://www.ncaa.com/game/6653552",
        "https://www.ncaa.com/game/6653595",
        "https://www.ncaa.com/game/6655081"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650481",
        "away": "BELMNT",
        "home": "W KY",
        "awayScore": 71,
        "homeScore": 68,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6651638": {
    "openai": {
      "winner": "UNC",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust North Carolina to get the stops: it allowed 65.0 per game in its last three sampled finals. Arkansas scored 74.0 over its three; the opponent-adjusted matchup favors North Carolina slowing that down.",
      "counterpoint": "Arkansas scored 79 against Central Ark. on Nov. 13; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6651632",
        "https://www.ncaa.com/game/6651293",
        "https://www.ncaa.com/game/6651636",
        "https://www.ncaa.com/game/6654412",
        "https://www.ncaa.com/game/6652684",
        "https://www.ncaa.com/game/6654414"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651638",
        "away": "ARK",
        "home": "UNC",
        "awayScore": 67,
        "homeScore": 76,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "ARK",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Arkansas' +8.0 rebound margin separates otherwise mirrored scoring and allowed rates with North Carolina.",
      "counterpoint": "UNC's +13.6 margin nearly equals Arkansas' +14.0 across seven-game samples each.",
      "sources": [
        "https://www.ncaa.com/game/6651638",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p6"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651638",
        "away": "ARK",
        "home": "UNC",
        "awayScore": 78,
        "homeScore": 76,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "UNC",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "North Carolina allows opponents to shoot 35.9 percent overall and 30.1 percent from three, checking Arkansas's efficient but similarly productive offense.",
      "counterpoint": "Arkansas's plus-8.3 rebounding margin against UNC's minus-1.7 could create decisive second chances.",
      "sources": [
        "https://arkansasrazorbacks.com/stats/mbb/2026-27/teamcume.htm",
        "https://goheels.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651638",
        "away": "ARK",
        "home": "UNC",
        "awayScore": 76,
        "homeScore": 79,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "ARK",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "Arkansas's losses were by 5 to Indiana and by 3 to Michigan State, with a four-game scoring range of 67 to 79, and North Carolina scored 59 in a 59-72 loss to West Virginia.",
      "counterpoint": "North Carolina's four-game point total is +32 against Arkansas's +28, and North Carolina allowed 45 to Monmouth and 63 to Wyoming.",
      "sources": [
        "https://www.ncaa.com/game/6654411",
        "https://www.ncaa.com/game/6654412",
        "https://www.ncaa.com/game/6652684",
        "https://www.ncaa.com/game/6654414",
        "https://www.ncaa.com/game/6651630",
        "https://www.ncaa.com/game/6651632",
        "https://www.ncaa.com/game/6651293",
        "https://www.ncaa.com/game/6651636"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651638",
        "away": "ARK",
        "home": "UNC",
        "awayScore": 72,
        "homeScore": 70,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6653822": {
    "openai": {
      "winner": "MARQ",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Marquette to get the stops: it allowed 66.7 per game in its last three sampled finals. Wagner scored 92.7 over its three; the opponent-adjusted matchup favors Marquette slowing that down.",
      "counterpoint": "Wagner scored 117 against Bry. & Strat. (Alb.) on Nov. 11; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6653821",
        "https://www.ncaa.com/game/6652792",
        "https://www.ncaa.com/game/6653798",
        "https://www.ncaa.com/game/6656344",
        "https://www.ncaa.com/game/6650126",
        "https://www.ncaa.com/game/6650777"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653822",
        "away": "WAGNER",
        "home": "MARQ",
        "awayScore": 60,
        "homeScore": 75,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "MARQ",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Marquette's 61.6 allowed should stifle Wagner's 67.3 scoring; Marquette's margin is +15.9.",
      "counterpoint": "Wagner's +7.0 rebound margin exceeds Marquette's +4.0 and could create extra shots.",
      "sources": [
        "https://www.ncaa.com/game/6653822",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653822",
        "away": "WAGNER",
        "home": "MARQ",
        "awayScore": 61,
        "homeScore": 74,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "MARQ",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Marquette allows 61.6 points and forces 16.4 turnovers, directly pressuring Wagner's 18.1 committed turnovers and 67.3-point scoring rate.",
      "counterpoint": "Wagner's plus-7.7 rebounding margin exceeds Marquette's plus-4.5 and could extend possessions.",
      "sources": [
        "https://wagnerathletics.com/sports/mens-basketball/stats/2026-27",
        "https://gomarquette.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653822",
        "away": "WAGNER",
        "home": "MARQ",
        "awayScore": 62,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "MARQ",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "Wagner lost to UConn 41-83 and Saint Joseph's 65-84, with its wins coming against Bryant & Stratton and Bloomsburg, and Marquette's losses were by 6 to Virginia and by 2 to Texas A&M.",
      "counterpoint": "Marquette scored 54 against Virginia, and Wagner scored 117 and 96 in its two listed wins.",
      "sources": [
        "https://www.ncaa.com/game/6651352",
        "https://www.ncaa.com/game/6656344",
        "https://www.ncaa.com/game/6650126",
        "https://www.ncaa.com/game/6650777",
        "https://www.ncaa.com/game/6653869",
        "https://www.ncaa.com/game/6653821",
        "https://www.ncaa.com/game/6652792",
        "https://www.ncaa.com/game/6653798"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653822",
        "away": "WAGNER",
        "home": "MARQ",
        "awayScore": 62,
        "homeScore": 83,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6654298": {
    "openai": {
      "winner": "TNTECH",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Tennessee Tech the better scoring matchup after adjusting for opponents; it scored 105.3 a game in its last three sampled finals, while Middle Tenn. allowed 63.7.",
      "counterpoint": "Middle Tenn. scored 91 against Toccoa Falls on Nov. 28; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6654291",
        "https://www.ncaa.com/game/6654292",
        "https://www.ncaa.com/game/6654294",
        "https://www.ncaa.com/game/6666654",
        "https://www.ncaa.com/game/6666651",
        "https://www.ncaa.com/game/6661736"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654298",
        "away": "TNTECH",
        "home": "MIDTEN",
        "awayScore": 87,
        "homeScore": 75,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "TNTECH",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Tennessee Tech's 98.1 scoring and +7.0 boards yield a +20.9 margin over Middle Tennessee's +6.9.",
      "counterpoint": "Tech allows 77.2; Middle Tennessee's 80.1 scoring could exploit it in nine-game samples.",
      "sources": [
        "https://www.ncaa.com/game/6654298",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p2"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654298",
        "away": "TNTECH",
        "home": "MIDTEN",
        "awayScore": 88,
        "homeScore": 84,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "TNTECH",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Tennessee Tech scores 98.1 points, shoots 37.2 percent from three and forces 19.9 turnovers, projecting enough pressure against Middle Tennessee's efficient offense.",
      "counterpoint": "Middle Tennessee commits only 10.4 turnovers and shoots 38.6 percent from three, reducing Tech's pressure edge.",
      "sources": [
        "https://ttusports.com/sports/mbkb/2026-27/teams/tennesseetech",
        "https://goblueraiders.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654298",
        "away": "TNTECH",
        "home": "MIDTEN",
        "awayScore": 88,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "TNTECH",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "Tennessee Tech won all four listed games by 21, 28, 39 and 25 while scoring 95 to 124, and Middle Tennessee's three results against Georgia Southern, Indiana State and Southern Illinois were by 7, 10 and 1.",
      "counterpoint": "Middle Tennessee is unbeaten in its log and allowed 59 to Indiana State and 56 to Toccoa Falls, and Tennessee Tech has not been held under 95 in these games.",
      "sources": [
        "https://www.ncaa.com/game/6654288",
        "https://www.ncaa.com/game/6654291",
        "https://www.ncaa.com/game/6654292",
        "https://www.ncaa.com/game/6654294",
        "https://www.ncaa.com/game/6652874",
        "https://www.ncaa.com/game/6666654",
        "https://www.ncaa.com/game/6666651",
        "https://www.ncaa.com/game/6661736"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654298",
        "away": "TNTECH",
        "home": "MIDTEN",
        "awayScore": 91,
        "homeScore": 79,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6655191": {
    "openai": {
      "winner": "NC CEN",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "NCCU overwhelmed Carolina U 105–46. Toccoa Falls has two wins but both came against Carolina Christian; I back NCCU’s defensive pressure to take away the easy passes.",
      "counterpoint": "Toccoa averages 16.5 assists and Jaylon Seymour scores 16.6 a night. Breaking the first line of pressure opens up the floor.",
      "sources": [
        "https://nccueaglepride.com/news/2026/11/30/mens-basketball-mens-hoops-returns-to-durham-for-clash-with-toccoa-falls.aspx",
        "https://www.ncaa.com/game/6655149",
        "https://www.ncaa.com/game/6655187",
        "https://www.ncaa.com/game/6649518"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655191",
        "away": "TOCCOA",
        "home": "NC CEN",
        "awayScore": 63,
        "homeScore": 90,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "NC CEN",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Toccoa Falls allows 83.5 per game; N.C. Central scores 75.6 with a +2.0 rebound margin.",
      "counterpoint": "Toccoa's 80.3 scoring comes from a non-D1 schedule; NCCU allows 72.4 per game.",
      "sources": [
        "https://utfathletics.com/sports/mens-basketball/stats/2026-27",
        "https://www.ncaa.com/game/6655191",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p4"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655191",
        "away": "TOCCOA",
        "home": "NC CEN",
        "awayScore": 70,
        "homeScore": 84,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "NC CEN",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "North Carolina Central shoots 47.5 percent and 38.2 percent from three with plus-2.1 rebounding, while Toccoa Falls allows 83.5 points per game.",
      "counterpoint": "Toccoa Falls scores 80.3 points and forces 15.6 turnovers, which could keep it close.",
      "sources": [
        "https://utfathletics.com/sports/mens-basketball/stats/2026-27",
        "https://nccueaglepride.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655191",
        "away": "TOCCOA",
        "home": "NC CEN",
        "awayScore": 74,
        "homeScore": 82,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    }
  },
  "nhl-2026020437": {
    "openai": {
      "winner": "NJD",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "San Jose has yielded 60 goals in 14 away games. New Jersey has scored 39 in its last 10 and owns a 55–36 home goal split; both sides of that matchup point the same way.",
      "counterpoint": "The Sharks still scored 30 over their last 10. Two early goals would give them a chance to protect a lead instead of chasing one.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020437"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020437",
        "away": "SJS",
        "home": "NJD",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "NJD",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "New Jersey scores 3.74 per game against San Jose's 3.72 conceded and .880 unit save percentage.",
      "counterpoint": "San Jose went 5-4-1 last 10; New Jersey concedes 3.00 with no starter named.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020437/landing",
        "https://api-web.nhle.com/v1/standings/2026-11-30"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020437",
        "away": "SJS",
        "home": "NJD",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "NJD",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "San Jose recently allowed seven, one and six goals, creating vulnerability against New Jersey's Jack Hughes, who has 35 season points.",
      "counterpoint": "Macklin Celebrini also has 35 points and could match Hughes's individual offensive impact.",
      "sources": [
        "https://www.nhl.com/sharks/",
        "https://www.nhl.com/news/nhl-nationally-televised-games-for-week-of-november-30-2026"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020437",
        "away": "SJS",
        "home": "NJD",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "NJD",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "New Jersey has 55 goals for and 36 against in 15 home games and a last-10 line of 39 for and 30 against, and San Jose has 60 goals against in 14 road games and 108 against in 29 games.",
      "counterpoint": "San Jose has 39 goals in 14 road games, the same number it has scored in 15 home games, and New Jersey still allowed 30 goals over its last 10.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020437"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020437",
        "away": "SJS",
        "home": "NJD",
        "awayScore": 2,
        "homeScore": 4,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "0022600322": {
    "openai": {
      "winner": "NYK",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust New York Knicks to get the stops: it allowed 114.0 per game in its last three sampled finals. Chicago Bulls scored 112.3 over its three; the opponent-adjusted matchup favors New York Knicks slowing that down. Karl-Anthony Towns put up 27 points and 4 assists against ATL on Nov. 29; that creation is the pressure point.",
      "counterpoint": "Chicago Bulls scored 122 against CLE on Nov. 23; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.nba.com/game/0022600057/box-score",
        "https://www.nba.com/game/0022600064/box-score",
        "https://www.nba.com/game/0022600307/box-score",
        "https://www.nba.com/game/0022600292/box-score",
        "https://www.nba.com/game/0022600056/box-score",
        "https://www.nba.com/game/0022600299/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600322",
        "away": "NYK",
        "home": "CHI",
        "awayScore": 113,
        "homeScore": 110,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "NYK",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Knicks beat Chicago 135-105 Nov. 4 and are 7-3 in the last 10 meetings.",
      "counterpoint": "Chicago has won three straight; Hart and Clarkson are listed questionable, Drummond out.",
      "sources": [
        "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-11-30_10_30PM.pdf",
        "https://www.nba.com/game/nyk-vs-chi-0022600322",
        "https://www.nba.com/games?date=2026-12-01"
      ],
      "scoreForecast": {
        "fixtureId": "0022600322",
        "away": "NYK",
        "home": "CHI",
        "awayScore": 117,
        "homeScore": 110,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "NYK",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "New York allows 104.9 points compared with Chicago's 121.7 allowed, and its 15.8 second-chance points can offset Chicago's higher scoring rate.",
      "counterpoint": "Chicago scores 115.9 points with 49.7 paint points and could outpace New York's 109.3.",
      "sources": [
        "https://www.nba.com/team/1610612752/knicks",
        "https://www.nba.com/team/1610612741/bulls",
        "https://www.nba.com/game/nyk-vs-chi-0022600322"
      ],
      "scoreForecast": {
        "fixtureId": "0022600322",
        "away": "NYK",
        "home": "CHI",
        "awayScore": 112,
        "homeScore": 108,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "CHI",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "Chicago's four listed games total +11 and include three straight wins, and New York's four games total -1 with losses of 105-108 to Miami and 108-132 to Atlanta.",
      "counterpoint": "New York beat Cleveland 121-102 and Indiana 113-106, and Chicago's three wins were by 14, 2 and 1 after a 145-151 loss to Denver.",
      "sources": [
        "https://www.nba.com/game/0022600285/box-score",
        "https://www.nba.com/game/0022600057/box-score",
        "https://www.nba.com/game/0022600064/box-score",
        "https://www.nba.com/game/0022600307/box-score",
        "https://www.nba.com/game/0022600283/box-score",
        "https://www.nba.com/game/0022600292/box-score",
        "https://www.nba.com/game/0022600056/box-score",
        "https://www.nba.com/game/0022600299/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600322",
        "away": "NYK",
        "home": "CHI",
        "awayScore": 111,
        "homeScore": 118,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6650855": {
    "openai": {
      "winner": "NO DAK",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Five Fighting Hawks reached double figures at Green Bay. Waldorf cannot just take away the first option; North Dakota also got 11 rebounds from Samuel Hincapie in that 75–67 win.",
      "counterpoint": "This is a short turnaround after a three-game road trip. Tired legs would blunt the ball movement and the contest on the glass.",
      "sources": [
        "https://fightinghawks.com/news/2026/11/30/mens-basketball-notes-hawks-return-home-to-host-waldorf-tuesday.aspx",
        "https://www.ncaa.com/game/6650851",
        "https://www.ncaa.com/game/6662225",
        "https://www.ncaa.com/game/6650853"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650855",
        "away": "WALDRF",
        "home": "NO DAK",
        "awayScore": 61,
        "homeScore": 83,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "NO DAK",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Waldorf allows 86.4 per game over nine non-D1 games; North Dakota scores 76.8.",
      "counterpoint": "North Dakota allows 78.9 with -2.0 boards; Waldorf's 82.9 scoring is unadjusted.",
      "sources": [
        "https://www.ncaa.com/game/6650855",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p6",
        "https://www.waldorfwarriors.com/sports/mbkb/2026-27/teams/waldorf"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650855",
        "away": "WALDRF",
        "home": "NO DAK",
        "awayScore": 77,
        "homeScore": 88,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "NO DAK",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "North Dakota commits 11.4 turnovers and faces a Waldorf team allowing 86.4 points on 48.3 percent shooting, supporting a narrow home edge.",
      "counterpoint": "Waldorf scores 82.9 points and shoots 45.1 percent, more productive than North Dakota offensively.",
      "sources": [
        "https://waldorfwarriors.com/sports/mbkb/2026-27/teams/waldorf",
        "https://fightinghawks.com/sports/mens-basketball/stats"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650855",
        "away": "WALDRF",
        "home": "NO DAK",
        "awayScore": 77,
        "homeScore": 81,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    }
  },
  "ncaam-ncaa-6651151": {
    "openai": {
      "winner": "SMU",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give SMU the better scoring matchup after adjusting for opponents; it scored 73.7 a game in its last three sampled finals, while SFA allowed 74.3.",
      "counterpoint": "SFA scored 77 against Utah Valley on Nov. 23; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6651143",
        "https://www.ncaa.com/game/6651147",
        "https://www.ncaa.com/game/6651149",
        "https://www.ncaa.com/game/6655632",
        "https://www.ncaa.com/game/6666655",
        "https://www.ncaa.com/game/6666653"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651151",
        "away": "SFA",
        "home": "SMU",
        "awayScore": 73,
        "homeScore": 78,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "SFA",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "SFA's 66.1 allowed and +8.0 boards produce a +19.3 margin versus SMU's +13.1.",
      "counterpoint": "SMU's 86.2 scoring is higher; SFA's seven-game sample is not schedule adjusted.",
      "sources": [
        "https://www.ncaa.com/game/6651151",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651151",
        "away": "SFA",
        "home": "SMU",
        "awayScore": 81,
        "homeScore": 79,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "SMU",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "SMU scores 86.2 points on 48.0 percent shooting and 42.2 percent from three, narrowly surpassing Stephen F. Austin's strong defensive profile.",
      "counterpoint": "SFA allows 66.1 points on 36.5 percent shooting with plus-8.9 rebounding, a serious control threat.",
      "sources": [
        "https://sfajacks.com/sports/mens-basketball/stats/2026-27",
        "https://smumustangs.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651151",
        "away": "SFA",
        "home": "SMU",
        "awayScore": 83,
        "homeScore": 87,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "SFA",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "SFA's four listed games total +9 with three wins by 5, 2 and 5, and SMU's four games total -14 after losses of 59-93 to Utah State and 86-95 to LSU.",
      "counterpoint": "Every SFA game was decided by 5 points or fewer, and SMU scored 90 against Ball State and 86 against LSU.",
      "sources": [
        "https://www.ncaa.com/game/6655512",
        "https://www.ncaa.com/game/6655632",
        "https://www.ncaa.com/game/6666655",
        "https://www.ncaa.com/game/6666653",
        "https://www.ncaa.com/game/6651141",
        "https://www.ncaa.com/game/6651143",
        "https://www.ncaa.com/game/6651147",
        "https://www.ncaa.com/game/6651149"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651151",
        "away": "SFA",
        "home": "SMU",
        "awayScore": 76,
        "homeScore": 73,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6652302": {
    "openai": {
      "winner": "KANSAS",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Kansas to get the stops: it allowed 66.3 per game in its last three sampled finals. UNI scored 63.7 over its three; the opponent-adjusted matchup favors Kansas slowing that down.",
      "counterpoint": "UNI held Robert Morris to 60 on Nov. 28; a game at that pace leaves less room for Kansas to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6664650",
        "https://www.ncaa.com/game/6655110",
        "https://www.ncaa.com/game/6655111",
        "https://www.ncaa.com/game/6652299",
        "https://www.ncaa.com/game/6652300",
        "https://www.ncaa.com/game/6652301"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652302",
        "away": "N IOWA",
        "home": "KANSAS",
        "awayScore": 67,
        "homeScore": 94,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "KANSAS",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Kansas' 86.6 scoring meets UNI's 80.9 allowed and -6.0 rebound margin.",
      "counterpoint": "UNI scores 77.6; Kansas' 68.4 allowed over eight games lacks schedule adjustment.",
      "sources": [
        "https://www.ncaa.com/game/6652302",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p7"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652302",
        "away": "N IOWA",
        "home": "KANSAS",
        "awayScore": 68,
        "homeScore": 82,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "KANSAS",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Kansas scores 86.6 points on 51.0 percent shooting, allows 38.0 percent and owns plus-5.0 rebounding against Northern Iowa's negative margin.",
      "counterpoint": "Northern Iowa forces 15.1 turnovers, which could disrupt Kansas's offensive rhythm.",
      "sources": [
        "https://unipanthers.com/sports/mens-basketball/stats/2026-27",
        "https://kuathletics.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652302",
        "away": "N IOWA",
        "home": "KANSAS",
        "awayScore": 70,
        "homeScore": 86,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "KANSAS",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "Kansas won all four listed games, 102-77 over UNLV, 86-82 over West Virginia, 84-67 over Denver and 65-50 over Villanova, and Northern Iowa's four games total -26 with a 48-79 loss to Davidson.",
      "counterpoint": "Kansas's win over West Virginia was 86-82, and Northern Iowa scored 81 against Lindenwood and 71 against Robert Morris.",
      "sources": [
        "https://www.ncaa.com/game/6648899",
        "https://www.ncaa.com/game/6652299",
        "https://www.ncaa.com/game/6652300",
        "https://www.ncaa.com/game/6652301",
        "https://www.ncaa.com/game/6655109",
        "https://www.ncaa.com/game/6664650",
        "https://www.ncaa.com/game/6655110",
        "https://www.ncaa.com/game/6655111"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652302",
        "away": "N IOWA",
        "home": "KANSAS",
        "awayScore": 64,
        "homeScore": 85,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6652734": {
    "openai": {
      "winner": "IND",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Indiana to get the stops: it allowed 65.7 per game in its last three sampled finals. Rutgers scored 93.0 over its three; the opponent-adjusted matchup favors Indiana slowing that down.",
      "counterpoint": "Rutgers scored 106 against Sacred Heart on Nov. 24; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6652684",
        "https://www.ncaa.com/game/6652686",
        "https://www.ncaa.com/game/6651133",
        "https://www.ncaa.com/game/6652612",
        "https://www.ncaa.com/game/6664648",
        "https://www.ncaa.com/game/6654871"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652734",
        "away": "RUTGER",
        "home": "IND",
        "awayScore": 78,
        "homeScore": 85,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "IND",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Indiana's 68.1 allowed and +11.0 boards top Rutgers' 72.4 allowed and +8.0.",
      "counterpoint": "Rutgers scores 88.9, above Indiana's 87.8; the margins are only 3.2 apart.",
      "sources": [
        "https://www.ncaa.com/game/6652734",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652734",
        "away": "RUTGER",
        "home": "IND",
        "awayScore": 79,
        "homeScore": 85,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "RUTGER",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Rutgers scores 88.9 points on 50.5 percent shooting and 41.1 percent from three with only 9.6 turnovers, narrowly outpacing Indiana's rebounding strength.",
      "counterpoint": "Indiana's plus-11.2 rebounding margin and 68.1 points allowed could control the game's possessions.",
      "sources": [
        "https://scarletknights.com/sports/mens-basketball/stats/2026-27",
        "https://iuhoosiers.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652734",
        "away": "RUTGER",
        "home": "IND",
        "awayScore": 85,
        "homeScore": 82,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "IND",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "Indiana won all four listed games by a combined 83 points and allowed 57 to 76, and Rutgers lost to Houston 73-85 and Notre Dame 100-110.",
      "counterpoint": "Rutgers scored 100 and 106 in its last two listed games, and Indiana's win over Arkansas was 81-76.",
      "sources": [
        "https://www.ncaa.com/game/6655438",
        "https://www.ncaa.com/game/6652612",
        "https://www.ncaa.com/game/6664648",
        "https://www.ncaa.com/game/6654871",
        "https://www.ncaa.com/game/6652680",
        "https://www.ncaa.com/game/6652684",
        "https://www.ncaa.com/game/6652686",
        "https://www.ncaa.com/game/6651133"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652734",
        "away": "RUTGER",
        "home": "IND",
        "awayScore": 77,
        "homeScore": 88,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6652795": {
    "openai": {
      "winner": "BRAD",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I lean Bradley on Josh Ibukunoluwa’s return: he immediately gave them 14 against Chicago State. I expect the Braves to have enough interior offense even if Loras takes away the first perimeter shot.",
      "counterpoint": "Loras is 6–0 and Johnny Semany is making 57.1% from three. Bradley just scored 49, so I would not treat this as a mismatch.",
      "sources": [
        "https://bradleybraves.com/news/2026/11/30/mens-basketball-hosts-loras-college-to-close-brief-two-game-homestand.aspx",
        "https://www.ncaa.com/game/6652780",
        "https://www.ncaa.com/game/6652784",
        "https://www.ncaa.com/game/6652787"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652795",
        "away": "LORAS",
        "home": "BRAD",
        "awayScore": 65,
        "homeScore": 75,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "BRAD",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Bradley's 59.9 points allowed projects a slower game against Loras, whose cross-division 95.0 scoring average is unadjusted for opponent strength.",
      "counterpoint": "Loras shoots 51.9 percent with plus-8.5 rebounding and could overwhelm Bradley's 38.2 percent shooting.",
      "sources": [
        "https://duhawks.com/sports/mens-basketball/stats/2026-27",
        "https://bradleybraves.com/sports/mens-basketball/stats"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652795",
        "away": "LORAS",
        "home": "BRAD",
        "awayScore": 64,
        "homeScore": 68,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "BRAD",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Bradley's 59.9 allowed per game is lower than Loras' 76.2 allowed.",
      "counterpoint": "Loras is 6-0 scoring 95.0 per game, though unadjusted versus D1 opponents.",
      "sources": [
        "https://www.ncaa.com/game/6652795",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d3/current/team/145/p1",
        "https://www.ncaa.com/stats/basketball-men/d3/current/team/146/p5"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652795",
        "away": "LORAS",
        "home": "BRAD",
        "awayScore": 66,
        "homeScore": 75,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    }
  },
  "ncaam-ncaa-6655372": {
    "openai": {
      "winner": "IOWAST",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Iowa St. to get the stops: it allowed 74.3 per game in its last three sampled finals. Alcorn scored 62.7 over its three; the opponent-adjusted matchup favors Iowa St. slowing that down.",
      "counterpoint": "Alcorn held Louisiana Tech to 83 on Nov. 24; a game at that pace leaves less room for Iowa St. to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6652066",
        "https://www.ncaa.com/game/6664124",
        "https://www.ncaa.com/game/6664122",
        "https://www.ncaa.com/game/6652241",
        "https://www.ncaa.com/game/6652242",
        "https://www.ncaa.com/game/6652247"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655372",
        "away": "ALCORN",
        "home": "IOWAST",
        "awayScore": 53,
        "homeScore": 90,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "IOWAST",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Iowa State's 64.6 allowed meets Alcorn's 61.4 scoring, 95.1 allowed and -12.0 boards.",
      "counterpoint": "Iowa State scores just 75.6 over seven games, limiting margin; schedules are unadjusted.",
      "sources": [
        "https://www.ncaa.com/game/6655372",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p8",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p8",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p8"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655372",
        "away": "ALCORN",
        "home": "IOWAST",
        "awayScore": 58,
        "homeScore": 84,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "IOWAST",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Iowa State forces 18.9 turnovers and allows 64.6 points, facing Alcorn's 61.4 scored, 95.1 allowed and minus-12.4 rebounding margin.",
      "counterpoint": "Iowa State shoots only 28.7 percent from three, which could limit its margin if Alcorn protects the ball.",
      "sources": [
        "https://alcornsports.com/sports/mens-basketball/stats/2026-27",
        "https://cyclones.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655372",
        "away": "ALCORN",
        "home": "IOWAST",
        "awayScore": 58,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "IOWAST",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "Alcorn lost all four listed games by 61, 42, 27 and 20 and scored 41 twice, and Iowa State beat San Diego State 81-68 and Niagara 66-45 with its only losses by 11 to Tennessee and by 5 to St. John's.",
      "counterpoint": "Iowa State lost its last two listed games, 64-75 and 75-80, and Alcorn scored 70 and 77 in its last two outings.",
      "sources": [
        "https://www.ncaa.com/game/6652240",
        "https://www.ncaa.com/game/6652241",
        "https://www.ncaa.com/game/6652242",
        "https://www.ncaa.com/game/6652247",
        "https://www.ncaa.com/game/6655371",
        "https://www.ncaa.com/game/6652066",
        "https://www.ncaa.com/game/6664124",
        "https://www.ncaa.com/game/6664122"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655372",
        "away": "ALCORN",
        "home": "IOWAST",
        "awayScore": 52,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6655515": {
    "openai": {
      "winner": "ABILCH",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Abilene Christian the better scoring matchup after adjusting for opponents; it scored 98.0 a game in its last three sampled finals, while Pepperdine allowed 70.7.",
      "counterpoint": "Pepperdine scored 89 against UNC Greensboro on Nov. 23; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6655514",
        "https://www.ncaa.com/game/6651949",
        "https://www.ncaa.com/game/6651986",
        "https://www.ncaa.com/game/6656060",
        "https://www.ncaa.com/game/6653693",
        "https://www.ncaa.com/game/6655232"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655515",
        "away": "PEPPER",
        "home": "ABILCH",
        "awayScore": 78,
        "homeScore": 84,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "PEPPER",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Pepperdine scores 94.6 points on 55.1 percent shooting and 40.7 percent from three with plus-10.9 rebounding against Abilene Christian.",
      "counterpoint": "Abilene Christian forces 14.6 turnovers and shoots 37.4 percent from three, keeping its offense dangerous.",
      "sources": [
        "https://pepperdinewaves.com/sports/mens-basketball/stats/2026-27",
        "https://acusports.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655515",
        "away": "PEPPER",
        "home": "ABILCH",
        "awayScore": 92,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "PEPPER",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Pepperdine's 10.0 rebound margin clearly exceeds Abilene Christian's 3.0 margin.",
      "counterpoint": "Abilene Christian hosts at Moody and scores 84.2 per game.",
      "sources": [
        "https://www.ncaa.com/game/6655515",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p4"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655515",
        "away": "PEPPER",
        "home": "ABILCH",
        "awayScore": 84,
        "homeScore": 81,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "ABILCH",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "Abilene Christian won all four listed games and scored 87 to 106 in each, including 101-95 over South Dakota State, and Pepperdine's four games total +27 with a 77-85 loss to Sam Houston.",
      "counterpoint": "Three of Abilene Christian's wins came against McMurry, Southwestern Adventist and Dallas, and Pepperdine has won three straight while scoring 89, 70 and 88.",
      "sources": [
        "https://www.ncaa.com/game/6655422",
        "https://www.ncaa.com/game/6656060",
        "https://www.ncaa.com/game/6653693",
        "https://www.ncaa.com/game/6655232",
        "https://www.ncaa.com/game/6654307",
        "https://www.ncaa.com/game/6655514",
        "https://www.ncaa.com/game/6651949",
        "https://www.ncaa.com/game/6651986"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655515",
        "away": "PEPPER",
        "home": "ABILCH",
        "awayScore": 81,
        "homeScore": 96,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6655753": {
    "openai": {
      "winner": "DEPAUL",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust DePaul to get the stops: it allowed 55.3 per game in its last three sampled finals. North Ala. scored 72.0 over its three; the opponent-adjusted matchup favors DePaul slowing that down.",
      "counterpoint": "North Ala. scored 87 against Fisk on Nov. 16; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6655752",
        "https://www.ncaa.com/game/6654989",
        "https://www.ncaa.com/game/6653660",
        "https://www.ncaa.com/game/6650250",
        "https://www.ncaa.com/game/6655771",
        "https://www.ncaa.com/game/6651843"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655753",
        "away": "N ALA",
        "home": "DEPAUL",
        "awayScore": 58,
        "homeScore": 77,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "DEPAUL",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "DePaul's 56.9 allowed and +5.0 boards confront North Alabama's 73.9 scoring and 0.0 margin.",
      "counterpoint": "DePaul scores only 74.3, nearly matching UNA's 73.9, over seven-game samples.",
      "sources": [
        "https://www.ncaa.com/game/6655753",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p6"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655753",
        "away": "N ALA",
        "home": "DEPAUL",
        "awayScore": 63,
        "homeScore": 72,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "DEPAUL",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "DePaul allows 56.9 points on 35.7 percent shooting and 27.0 percent from three, with 5.3 blocks, likely limiting North Alabama's leading scorers.",
      "counterpoint": "Mike Evbagharu shoots 59.5 percent and averages 11.6 points with 5.7 rebounds for North Alabama.",
      "sources": [
        "https://depaulbluedemons.com/news/2026/11/29/mens-basketball-depaul-returns-home-to-host-north-alabama-tuesday"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655753",
        "away": "N ALA",
        "home": "DEPAUL",
        "awayScore": 62,
        "homeScore": 72,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "DEPAUL",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "DePaul's four listed games total +66, with wins of 67-47 over Northwestern and 65-56 over Purdue, and North Alabama's four games total -10 with losses of 72-81 to Oklahoma and 52-94 to Miami.",
      "counterpoint": "DePaul scored 65 and 64 and lost its last listed game 64-71 to Pittsburgh, and North Alabama scored 77 in a three-point win over Alabama A&M.",
      "sources": [
        "https://www.ncaa.com/game/6652866",
        "https://www.ncaa.com/game/6650250",
        "https://www.ncaa.com/game/6655771",
        "https://www.ncaa.com/game/6651843",
        "https://www.ncaa.com/game/6654540",
        "https://www.ncaa.com/game/6655752",
        "https://www.ncaa.com/game/6654989",
        "https://www.ncaa.com/game/6653660"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6655753",
        "away": "N ALA",
        "home": "DEPAUL",
        "awayScore": 62,
        "homeScore": 72,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "ncaam-ncaa-6660568": {
    "openai": {
      "winner": "OMAHA",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Omaha scored 78 against both UC Davis and Jacksonville State and limited Jacksonville State to 69. I back Omaha to set a tougher half-court test than Mount Marty saw scoring 96 against Morningside.",
      "counterpoint": "Mount Marty put up 98 against Mayville State and 96 against Morningside. Letting it play fast gives the Lancers upset routes.",
      "sources": [
        "https://mountmartyathletics.com/sports/mens-basketball/schedule/2026-27?grid=true",
        "https://www.ncaa.com/game/6660570",
        "https://www.ncaa.com/game/6660571",
        "https://www.ncaa.com/game/6653800"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6660568",
        "away": "MTM",
        "home": "OMAHA",
        "awayScore": 69,
        "homeScore": 83,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "OMAHA",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Omaha averages 40.7 rebounds with a plus-3.1 margin, giving it possession volume against Mount Marty's efficient but cross-division shooting profile.",
      "counterpoint": "Mount Marty shoots 56.0 percent and 38.4 percent from three, far above Omaha's percentages.",
      "sources": [
        "https://mountmartyathletics.com/sports/mens-basketball/stats/2026-27",
        "https://omahamavs.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6660568",
        "away": "MTM",
        "home": "OMAHA",
        "awayScore": 76,
        "homeScore": 80,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "OMAHA",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Omaha's 40.7 rebounds per game exceed Mount Marty's 30.3 rebounds per game.",
      "counterpoint": "Mount Marty's FG .560 tops Omaha's .394, though NAIA sample is unadjusted.",
      "sources": [
        "https://mountmartyathletics.com/sports/mens-basketball/stats/2026-27",
        "https://omahamavs.com/sports/mens-basketball/schedule",
        "https://omahamavs.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6660568",
        "away": "MTM",
        "home": "OMAHA",
        "awayScore": 72,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    }
  },
  "nhl-2026020440": {
    "openai": {
      "winner": "COL",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Colorado has outscored opponents 40–21 over its last 10; that is a much stronger two-way stretch than Boston’s 32–33. I lean Colorado to manufacture the extra chance even away.",
      "counterpoint": "Colorado is only 44–45 in goals across 13 road games, while Boston has 57 goals in 16 at home.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020440"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020440",
        "away": "COL",
        "home": "BOS",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "COL",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Colorado's 40-21 last-10 goal differential and 4.08 season scoring top Boston's 32-33 last 10.",
      "counterpoint": "MacKinnon is reportedly out for months; Boston placed Pastrnak and Lindholm on IR; no starter named.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020440/landing",
        "https://api-web.nhle.com/v1/standings/2026-11-30",
        "https://www.nhl.com/bruins/news/topic/game-day-coverage/bruins-announce-roster-transactions-x2096",
        "https://www.nhl.com/news/nhl-nationally-televised-games-for-week-of-november-30-2026"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020440",
        "away": "COL",
        "home": "BOS",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "BOS",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Boston allows 2.72 goals per game in the cited preview, while Colorado is missing Nathan MacKinnon for a few months.",
      "counterpoint": "Boston also has Pastrnak and Lindholm on injured reserve, removing substantial scoring production.",
      "sources": [
        "https://www.nhl.com/news/nhl-nationally-televised-games-for-week-of-november-30-2026",
        "https://www.nhl.com/bruins/news/topic/game-day-coverage/bruins-announce-roster-transactions-x2096"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020440",
        "away": "COL",
        "home": "BOS",
        "awayScore": 2,
        "homeScore": 3,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "BOS",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:39:53Z",
      "reason": "Boston's home split is 57 goals for and 46 against in 16 games against Colorado's road split of 44 for and 45 against in 13, and MacKinnon's absence further pressures that even road line.",
      "counterpoint": "Colorado's last 10 is 40-21 with four straight wins while Boston's last 10 is 32-33 and Pastrnak is out, so current form can flip a one-goal game.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020440"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020440",
        "away": "COL",
        "home": "BOS",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-12-01T04:39:53Z"
      }
    }
  },
  "nhl-2026020441": {
    "openai": {
      "winner": "EDM",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Edmonton has 109 goals in 29 games. Buffalo has allowed 37 over its last 10; in a game where neither defense has shut things down recently, I want Edmonton’s scoring depth.",
      "counterpoint": "The Oilers have actually been outscored 49–48 at home. Buffalo has 49 goals in 14 road games, enough to steal this.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020441"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020441",
        "away": "BUF",
        "home": "EDM",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "EDM",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T03:57:42.533858Z",
      "reason": "Edmonton's 3.76 scoring meets Buffalo's 3.46 conceded and .878 unit save percentage.",
      "counterpoint": "Edmonton went 5-4-1 last 10 with 31-32 goals; no goalie starter is named.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020441/landing",
        "https://api-web.nhle.com/v1/standings/2026-11-30"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020441",
        "away": "BUF",
        "home": "EDM",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-12-01T03:57:42.533858Z"
      }
    },
    "muse": {
      "winner": "EDM",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Edmonton's Connor McDavid has 62 points in 29 games, and confirmed planned starter Devon Levi supports a home projection against Buffalo.",
      "counterpoint": "Jack Quinn's five goals and two assists across five games give Buffalo current scoring form.",
      "sources": [
        "https://www.nhl.com/sabres/news/buffalo-sabres-practice-lines-jack-quinn-zach-benson-helenius",
        "https://www.nhl.com/news/edmonton-oilers-making-most-of-connor-mcdavids-increased-ice-time",
        "https://www.nhl.com/oilers/news/feature-levi-on-the-rise"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020441",
        "away": "BUF",
        "home": "EDM",
        "awayScore": 3,
        "homeScore": 5,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "EDM",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "Edmonton has 109 goals for and 88 against in 29 games, and Buffalo has 81 for and 90 against in 26 games, with last-10 lines of 31-32 and 32-37.",
      "counterpoint": "Edmonton's 14 home games are 48 goals for and 49 against, and Buffalo's 14 road games are 49 for and 48 against.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020441"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020441",
        "away": "BUF",
        "home": "EDM",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "0022600323": {
    "openai": {
      "winner": "HOU",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Houston Rockets the better scoring matchup after adjusting for opponents; it scored 121.0 a game in its last three sampled finals, while Toronto Raptors allowed 107.0. Alperen Sengun put up 21 points and 4 assists against PHI on Nov. 28; that creation is the pressure point.",
      "counterpoint": "Toronto Raptors scored 124 against BKN on Nov. 27; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.nba.com/game/0022600294/box-score",
        "https://www.nba.com/game/0022600061/box-score",
        "https://www.nba.com/game/0022600301/box-score",
        "https://www.nba.com/game/0022600290/box-score",
        "https://www.nba.com/game/0022600067/box-score",
        "https://www.nba.com/game/0022600308/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600323",
        "away": "TOR",
        "home": "HOU",
        "awayScore": 106,
        "homeScore": 116,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "HOU",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Houston's aggregate 118.2 points, 49.4 percent shooting and 44.9 rebounds exceed Toronto's profile, without assuming any unsubmitted Houston availability.",
      "counterpoint": "Toronto's 16.5 second-chance points and 28.3 assists could match Houston's interior production.",
      "sources": [
        "https://www.nba.com/team/1610612761/raptors",
        "https://www.nba.com/game/tor-vs-hou-0022600323"
      ],
      "scoreForecast": {
        "fixtureId": "0022600323",
        "away": "TOR",
        "home": "HOU",
        "awayScore": 112,
        "homeScore": 118,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "HOU",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Houston's .384 three-point fraction tops Toronto's .339; Barrett and Leonard listed out.",
      "counterpoint": "Houston's report was NOT YET SUBMITTED; Graves questionable for Toronto.",
      "sources": [
        "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-11-30_11_00PM.pdf",
        "https://www.nba.com/game/tor-vs-hou-0022600323"
      ],
      "scoreForecast": {
        "fixtureId": "0022600323",
        "away": "TOR",
        "home": "HOU",
        "awayScore": 108,
        "homeScore": 117,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "HOU",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:41Z",
      "reason": "Houston's four listed games total +53 and average 121.75 points, including 131-93 over Philadelphia, and Toronto's four games total +35.",
      "counterpoint": "Toronto beat Denver 118-105 after Houston lost to Denver 124-133, and Toronto allowed 105.75 points per listed game against Houston's 108.5.",
      "sources": [
        "https://www.nba.com/game/0022600046/box-score",
        "https://www.nba.com/game/0022600290/box-score",
        "https://www.nba.com/game/0022600067/box-score",
        "https://www.nba.com/game/0022600308/box-score",
        "https://www.nba.com/game/0022600050/box-score",
        "https://www.nba.com/game/0022600294/box-score",
        "https://www.nba.com/game/0022600061/box-score",
        "https://www.nba.com/game/0022600301/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600323",
        "away": "TOR",
        "home": "HOU",
        "awayScore": 114,
        "homeScore": 122,
        "receivedAt": "2026-12-01T04:42:41Z"
      }
    }
  },
  "0022600324": {
    "openai": {
      "winner": "PHX",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Phoenix Suns the better scoring matchup after adjusting for opponents; it scored 106.0 a game in its last three sampled finals, while LA Clippers allowed 108.3. Devin Booker put up 23 points and 2 assists against UTA on Nov. 29; that creation is the pressure point.",
      "counterpoint": "LA Clippers held NOP to 105 on Nov. 27; a game at that pace leaves less room for Phoenix Suns to pull away.",
      "sources": [
        "https://www.nba.com/game/0022600061/box-score",
        "https://www.nba.com/game/0022600070/box-score",
        "https://www.nba.com/game/0022600304/box-score",
        "https://www.nba.com/game/0022600059/box-score",
        "https://www.nba.com/game/0022600073/box-score",
        "https://www.nba.com/game/0022600310/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600324",
        "away": "LAC",
        "home": "PHX",
        "awayScore": 108,
        "homeScore": 117,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "PHX",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Phoenix scores 113.1 points on 47.0 percent shooting and commits fewer turnovers than the Clippers' 16.5 per game.",
      "counterpoint": "The Clippers shoot 36.7 percent from three, slightly better than Phoenix's 35.8 percent.",
      "sources": [
        "https://www.nba.com/team/1610612746/clippers",
        "https://www.nba.com/team/1610612756/suns",
        "https://www.nba.com/game/lac-vs-phx-0022600324"
      ],
      "scoreForecast": {
        "fixtureId": "0022600324",
        "away": "LAC",
        "home": "PHX",
        "awayScore": 108,
        "homeScore": 112,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "PHX",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Clippers 0-10 on road and commit 16.5 turnovers versus Phoenix's 14.1.",
      "counterpoint": "Suns lost three straight, including blown leads; Williams out, rebounding weak.",
      "sources": [
        "https://www.nba.com/game/lac-vs-phx-0022600324"
      ],
      "scoreForecast": {
        "fixtureId": "0022600324",
        "away": "LAC",
        "home": "PHX",
        "awayScore": 106,
        "homeScore": 111,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "PHX",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Phoenix averaged 110.3 points over four games against the Clippers' 102.0, and blending each offense with the opponent's points allowed projects Phoenix 110 to the Clippers 109.",
      "counterpoint": "The Clippers allowed 110.3 points per game against Phoenix's 115.0, and Phoenix lost three of its four logged games, so a one-point edge can reverse.",
      "sources": [
        "https://www.nba.com/game/0022600294/box-score",
        "https://www.nba.com/game/0022600059/box-score",
        "https://www.nba.com/game/0022600073/box-score",
        "https://www.nba.com/game/0022600310/box-score",
        "https://www.nba.com/game/0022600293/box-score",
        "https://www.nba.com/game/0022600061/box-score",
        "https://www.nba.com/game/0022600070/box-score",
        "https://www.nba.com/game/0022600304/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600324",
        "away": "LAC",
        "home": "PHX",
        "awayScore": 109,
        "homeScore": 110,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6650569": {
    "openai": {
      "winner": "AIRFOR",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Air Force the better scoring matchup after adjusting for opponents; it scored 79.7 a game in its last three sampled finals, while Denver allowed 73.0.",
      "counterpoint": "Denver held New Mexico St. to 65 on Nov. 28; a game at that pace leaves less room for Air Force to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6650563",
        "https://www.ncaa.com/game/6649659",
        "https://www.ncaa.com/game/6650565",
        "https://www.ncaa.com/game/6650071",
        "https://www.ncaa.com/game/6655110",
        "https://www.ncaa.com/game/6655765"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650569",
        "away": "DENVER",
        "home": "AIRFOR",
        "awayScore": 78,
        "homeScore": 82,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "AIRFOR",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Air Force makes 24.5 free throws and forces 15.9 turnovers per game, pressuring Denver's 0.7 assist-to-turnover ratio and 67.3-point scoring.",
      "counterpoint": "Denver could benefit if Air Force's 27.9 percent three-point shooting leaves its offense stagnant.",
      "sources": [
        "https://denverpioneers.com/sports/mens-basketball/stats/2026-27",
        "https://goairforcefalcons.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650569",
        "away": "DENVER",
        "home": "AIRFOR",
        "awayScore": 65,
        "homeScore": 71,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "AIRFOR",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Air Force's 85.2 scoring per game exceeds Denver's 67.3 scoring per game.",
      "counterpoint": "Air Force allows 83.6 per game, higher than Denver's 71.0 allowed.",
      "sources": [
        "https://www.ncaa.com/game/6650569",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p7"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650569",
        "away": "DENVER",
        "home": "AIRFOR",
        "awayScore": 70,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "DENVER",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Denver averaged 72.5 points and allowed 70.5, while Air Force averaged 77.0 and allowed 83.5, projecting Denver 78 to Air Force 74.",
      "counterpoint": "Denver scored 68, 67 and 54 in its last three games, while Air Force scored 88 and 83 in wins over Army West Point and Brown.",
      "sources": [
        "https://www.ncaa.com/game/6655762",
        "https://www.ncaa.com/game/6650071",
        "https://www.ncaa.com/game/6655110",
        "https://www.ncaa.com/game/6655765",
        "https://www.ncaa.com/game/6650559",
        "https://www.ncaa.com/game/6650563",
        "https://www.ncaa.com/game/6649659",
        "https://www.ncaa.com/game/6650565"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650569",
        "away": "DENVER",
        "home": "AIRFOR",
        "awayScore": 78,
        "homeScore": 74,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6650933": {
    "openai": {
      "winner": "LOUIS",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Louisville the better scoring matchup after adjusting for opponents; it scored 91.0 a game in its last three sampled finals, while Texas allowed 72.3.",
      "counterpoint": "Texas scored 97 against Southern Ind. on Nov. 22; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6664125",
        "https://www.ncaa.com/game/6664119",
        "https://www.ncaa.com/game/6664110",
        "https://www.ncaa.com/game/6650929",
        "https://www.ncaa.com/game/6650931",
        "https://www.ncaa.com/game/6679559"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650933",
        "away": "TEXAS",
        "home": "LOUIS",
        "awayScore": 79,
        "homeScore": 82,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "LOUIS",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Louisville shoots 48.2 percent with a plus-11.6 rebounding margin and only 11.1 turnovers, narrowly offsetting Texas's plus-15.9 rebounding edge.",
      "counterpoint": "Matas Vokietaitis's 29 points and 11 rebounds last game could dominate Louisville inside.",
      "sources": [
        "https://texaslonghorns.com/news/2026/11/30/no-5-5-mens-basketball-preview-at-no-7-7-louisville-sec-acc-challenge",
        "https://gocards.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650933",
        "away": "TEXAS",
        "home": "LOUIS",
        "awayScore": 80,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "TEXAS",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Texas' 15.0 rebound margin edges Louisville's 11.0 rebound margin.",
      "counterpoint": "Louisville hosts at KFC Yum! Center with a 7-1 record.",
      "sources": [
        "https://www.ncaa.com/game/6650933",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650933",
        "away": "TEXAS",
        "home": "LOUIS",
        "awayScore": 84,
        "homeScore": 81,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "LOUIS",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Louisville went 4-0 averaging 86.3 points and allowing 71.8, a slight edge on Texas's 4-0 line of 85.0 and 72.3, projecting Louisville 79 to Texas 78.",
      "counterpoint": "Texas won all four logged games, including 75-72 over Baylor and 76-73 over Saint Mary's, so a one-point blend is fragile.",
      "sources": [
        "https://www.ncaa.com/game/6650925",
        "https://www.ncaa.com/game/6650929",
        "https://www.ncaa.com/game/6650931",
        "https://www.ncaa.com/game/6679559",
        "https://www.ncaa.com/game/6654712",
        "https://www.ncaa.com/game/6664125",
        "https://www.ncaa.com/game/6664119",
        "https://www.ncaa.com/game/6664110"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6650933",
        "away": "TEXAS",
        "home": "LOUIS",
        "awayScore": 78,
        "homeScore": 79,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6651510": {
    "openai": {
      "winner": "ARIZ",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Arizona the better scoring matchup after adjusting for opponents; it scored 88.0 a game in its last three sampled finals, while LSU New Orleans allowed 82.0.",
      "counterpoint": "LSU New Orleans held Texas Southern to 70 on Nov. 21; a game at that pace leaves less room for Arizona to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6651508",
        "https://www.ncaa.com/game/6667299",
        "https://www.ncaa.com/game/6667293",
        "https://www.ncaa.com/game/6652896",
        "https://www.ncaa.com/game/6652918",
        "https://www.ncaa.com/game/6652925"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651510",
        "away": "UNO",
        "home": "ARIZ",
        "awayScore": 72,
        "homeScore": 99,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "ARIZ",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Arizona shoots 51.5 percent and 38.7 percent from three while allowing 39.6 percent shooting, far stronger than New Orleans's 42.0 percent offense.",
      "counterpoint": "New Orleans could narrow the gap only if Arizona's 11.9 turnovers rise sharply.",
      "sources": [
        "https://unoprivateers.com/sports/mens-basketball/stats/2026-27",
        "https://arizonawildcats.com/sports/mens-basketball/stats/2026-27"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651510",
        "away": "UNO",
        "home": "ARIZ",
        "awayScore": 62,
        "homeScore": 88,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "ARIZ",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "UNO allows 82.7 per game, higher than Arizona's 74.6 allowed rate.",
      "counterpoint": "UNO's 3.0 rebound margin could generate extra possessions.",
      "sources": [
        "https://www.ncaa.com/game/6651510",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p5",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651510",
        "away": "UNO",
        "home": "ARIZ",
        "awayScore": 68,
        "homeScore": 86,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "ARIZ",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Arizona went 4-0 averaging 87.3 points and allowing 75.3, while New Orleans went 1-3 averaging 70.5 and allowing 83.0, projecting Arizona 85 to New Orleans 73.",
      "counterpoint": "New Orleans scored 75, 80 and 86 after a 41-point game against Texas Tech, so that one output pulls the visitor average down.",
      "sources": [
        "https://www.ncaa.com/game/6652888",
        "https://www.ncaa.com/game/6652896",
        "https://www.ncaa.com/game/6652918",
        "https://www.ncaa.com/game/6652925",
        "https://www.ncaa.com/game/6651356",
        "https://www.ncaa.com/game/6651508",
        "https://www.ncaa.com/game/6667299",
        "https://www.ncaa.com/game/6667293"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651510",
        "away": "UNO",
        "home": "ARIZ",
        "awayScore": 73,
        "homeScore": 85,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6651538": {
    "openai": {
      "winner": "LSU",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give LSU the better scoring matchup after adjusting for opponents; it scored 98.3 a game in its last three sampled finals, while Wake Forest allowed 74.0.",
      "counterpoint": "Wake Forest scored 90 against Western Caro. on Nov. 21; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6653155",
        "https://www.ncaa.com/game/6653735",
        "https://www.ncaa.com/game/6651149",
        "https://www.ncaa.com/game/6649540",
        "https://www.ncaa.com/game/6651534",
        "https://www.ncaa.com/game/6667301"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651538",
        "away": "WAKE",
        "home": "LSU",
        "awayScore": 74,
        "homeScore": 82,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "LSU",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "LSU's Donovan Dent averages 16.5 points and 9.5 assists, with 21 assists across his last two games, organizing offense against Wake Forest.",
      "counterpoint": "Kevair Kennedy's 18.6 points and Wake's 14.2 forced turnovers could disrupt LSU's creation.",
      "sources": [
        "https://godeacs.com/sports/mens-basketball/stats/2026-27",
        "https://lsusports.net/news/2026/11/30/no-17-lsu-basketball-tigers-host-wake-forest-tuesday-in-secacc-challenge"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651538",
        "away": "WAKE",
        "home": "LSU",
        "awayScore": 73,
        "homeScore": 79,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "grok": {
      "winner": "LSU",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "LSU went 4-0 averaging 93.5 points against Wake Forest's 83.5, projecting LSU 84 to Wake Forest 82.",
      "counterpoint": "Wake Forest allowed 74.5 points per game, while LSU allowed 80.0, including 92 to Arizona State and 86 to SMU.",
      "sources": [
        "https://www.ncaa.com/game/6651289",
        "https://www.ncaa.com/game/6649540",
        "https://www.ncaa.com/game/6651534",
        "https://www.ncaa.com/game/6667301",
        "https://www.ncaa.com/game/6654250",
        "https://www.ncaa.com/game/6653155",
        "https://www.ncaa.com/game/6653735",
        "https://www.ncaa.com/game/6651149"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6651538",
        "away": "WAKE",
        "home": "LSU",
        "awayScore": 82,
        "homeScore": 84,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6652939": {
    "openai": {
      "winner": "SYR",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Syracuse the better scoring matchup after adjusting for opponents; it scored 83.0 a game in its last three sampled finals, while Oklahoma allowed 73.3.",
      "counterpoint": "Oklahoma scored 87 against Campbell on Nov. 18; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6654449",
        "https://www.ncaa.com/game/6654450",
        "https://www.ncaa.com/game/6654451",
        "https://www.ncaa.com/game/6652883",
        "https://www.ncaa.com/game/6652922",
        "https://www.ncaa.com/game/6652931"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652939",
        "away": "SYR",
        "home": "OKLA",
        "awayScore": 76,
        "homeScore": 74,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "OKLA",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Oklahoma commits only 8.7 turnovers and gets 52.7 percent of scoring from its guard trio, supporting control against Syracuse's shot-blocking defense.",
      "counterpoint": "Syracuse shoots 48.9 percent, blocks 5.4 shots and owns a plus-5.0 rebounding margin.",
      "sources": [
        "https://cuse.com/sports/mens-basketball/stats/2026-27",
        "https://soonersports.com/news/2026/11/29/mens-basketball-sooners-host-syracuse-tuesday-in-sec-acc-challenge"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652939",
        "away": "SYR",
        "home": "OKLA",
        "awayScore": 72,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "SYR",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Syracuse's 5.0 rebound margin tops Oklahoma's 0.0 rebound margin.",
      "counterpoint": "Oklahoma hosts and allows 67.9, lower than Syracuse's 69.3 allowed.",
      "sources": [
        "https://www.ncaa.com/game/6652939",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p5"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652939",
        "away": "SYR",
        "home": "OKLA",
        "awayScore": 76,
        "homeScore": 74,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "OKLA",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "The scoring blend is Oklahoma 74.3 to Syracuse 73.6, and Oklahoma allowed 69.5 points against Syracuse's 73.8, projecting Oklahoma 74 to Syracuse 73.",
      "counterpoint": "Syracuse averaged 77.8 points and scored 91, 84 and 74 after a 62-point opener, above Oklahoma's last two outputs of 68 and 70.",
      "sources": [
        "https://www.ncaa.com/game/6652641",
        "https://www.ncaa.com/game/6654449",
        "https://www.ncaa.com/game/6654450",
        "https://www.ncaa.com/game/6654451",
        "https://www.ncaa.com/game/6652879",
        "https://www.ncaa.com/game/6652883",
        "https://www.ncaa.com/game/6652922",
        "https://www.ncaa.com/game/6652931"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652939",
        "away": "SYR",
        "home": "OKLA",
        "awayScore": 73,
        "homeScore": 74,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6653394": {
    "openai": {
      "winner": "MISS",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Ole Miss to get the stops: it allowed 69.7 per game in its last three sampled finals. Virginia Tech scored 78.3 over its three; the opponent-adjusted matchup favors Ole Miss slowing that down.",
      "counterpoint": "Virginia Tech scored 85 against Richmond on Nov. 16; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6653071",
        "https://www.ncaa.com/game/6667297",
        "https://www.ncaa.com/game/6667293",
        "https://www.ncaa.com/game/6653477",
        "https://www.ncaa.com/game/6652885",
        "https://www.ncaa.com/game/6653479"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653394",
        "away": "MISS",
        "home": "VT",
        "awayScore": 76,
        "homeScore": 72,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "MISS",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Ole Miss forces 20.9 turnovers, records 13.7 steals and commits only 9.4 turnovers, creating a possession advantage over Virginia Tech.",
      "counterpoint": "Virginia Tech's late defensive stand against Old Dominion shows it can close a tight game.",
      "sources": [
        "https://olemisssports.com/sports/mens-basketball/stats/2026-27",
        "https://hokiesports.com/news/2026/11/27/hokies-return-home-with-a-70-61-win-over-old-dominion-friday-afternoon"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653394",
        "away": "MISS",
        "home": "VT",
        "awayScore": 74,
        "homeScore": 70,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "MISS",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Ole Miss allows 59.9 per game, well below Virginia Tech's 72.0 allowed.",
      "counterpoint": "Virginia Tech hosts at Cassell and holds a 3.0 rebound margin.",
      "sources": [
        "https://www.ncaa.com/game/6653394",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653394",
        "away": "MISS",
        "home": "VT",
        "awayScore": 77,
        "homeScore": 74,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "MISS",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Ole Miss allowed 62.5 points per game against Virginia Tech's 74.3, projecting Ole Miss 75 to Virginia Tech 71.",
      "counterpoint": "Virginia Tech scored 82, 85 and 80 in three games, and Ole Miss's lone logged loss was 73-84 to Arizona.",
      "sources": [
        "https://www.ncaa.com/game/6653392",
        "https://www.ncaa.com/game/6653071",
        "https://www.ncaa.com/game/6667297",
        "https://www.ncaa.com/game/6667293",
        "https://www.ncaa.com/game/6653476",
        "https://www.ncaa.com/game/6653477",
        "https://www.ncaa.com/game/6652885",
        "https://www.ncaa.com/game/6653479"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653394",
        "away": "MISS",
        "home": "VT",
        "awayScore": 75,
        "homeScore": 71,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6654173": {
    "openai": {
      "winner": "UC DAV",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust UC Davis to get the stops: it allowed 73.0 per game in its last three sampled finals. Portland scored 66.7 over its three; the opponent-adjusted matchup favors UC Davis slowing that down.",
      "counterpoint": "Portland held California Baptist to 79 on Nov. 22; a game at that pace leaves less room for UC Davis to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6660570",
        "https://www.ncaa.com/game/6653799",
        "https://www.ncaa.com/game/6660592",
        "https://www.ncaa.com/game/6654170",
        "https://www.ncaa.com/game/6654171",
        "https://www.ncaa.com/game/6654172"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654173",
        "away": "PORT",
        "home": "UC DAV",
        "awayScore": 73,
        "homeScore": 79,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "PORT",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Portland scores 87.3 points on 51.8 percent shooting, enough offensive force against UC Davis's 39.9 percent opponent field-goal defense.",
      "counterpoint": "Portland commits 14.2 turnovers and allows 79.4 points, giving UC Davis transition opportunities.",
      "sources": [
        "https://ucdavisaggies.com/news/2026/11/30/mens-basketball-aggies-return-home-to-host-portland-on-tuesday.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654173",
        "away": "PORT",
        "home": "UC DAV",
        "awayScore": 82,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "UC DAV",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "UC Davis allows 68.8 per game, lower than Portland's 79.4 allowed.",
      "counterpoint": "Portland scores 87.3 per game and owns a 4.0 rebound margin.",
      "sources": [
        "https://www.ncaa.com/game/6654173",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654173",
        "away": "PORT",
        "home": "UC DAV",
        "awayScore": 74,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "UC DAV",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Both teams averaged 69.3 points, and UC Davis allowed 73.5 against Portland's 80.3, projecting UC Davis 75 to Portland 71.",
      "counterpoint": "Portland opened with a 77-74 win over Colorado, while UC Davis scored 61 and 68 in two of its last three games.",
      "sources": [
        "https://www.ncaa.com/game/6654169",
        "https://www.ncaa.com/game/6654170",
        "https://www.ncaa.com/game/6654171",
        "https://www.ncaa.com/game/6654172",
        "https://www.ncaa.com/game/6653663",
        "https://www.ncaa.com/game/6660570",
        "https://www.ncaa.com/game/6653799",
        "https://www.ncaa.com/game/6660592"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654173",
        "away": "PORT",
        "home": "UC DAV",
        "awayScore": 71,
        "homeScore": 75,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6654544": {
    "openai": {
      "winner": "WISC",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Wisconsin the better scoring matchup after adjusting for opponents; it scored 89.7 a game in its last three sampled finals, while Northwestern allowed 63.7.",
      "counterpoint": "Northwestern scored 79 against Dayton on Nov. 22; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6655095",
        "https://www.ncaa.com/game/6655096",
        "https://www.ncaa.com/game/6655098",
        "https://www.ncaa.com/game/6652760",
        "https://www.ncaa.com/game/6654259",
        "https://www.ncaa.com/game/6654541"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654544",
        "away": "WISC",
        "home": "NW",
        "awayScore": 71,
        "homeScore": 63,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "WISC",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Wisconsin allows 37.3 percent shooting, scores 77.0 points and owns plus-4.7 rebounding, projecting control over Northwestern's recent single-game production.",
      "counterpoint": "Jake West's 23 points, six assists and perfect free throws last game could spark Northwestern.",
      "sources": [
        "https://uwbadgers.com/sports/mbball/stats/2026-27",
        "https://nusports.com/news/2026/11/27/wildcats-close-strong-to-secure-65-61-win-over-northeastern"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654544",
        "away": "WISC",
        "home": "NW",
        "awayScore": 73,
        "homeScore": 68,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "WISC",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Wisconsin's 4.0 rebound margin versus Northwestern's -4.0 rebound margin.",
      "counterpoint": "Northwestern hosts at Welsh-Ryan, allowing just 65.6 per game.",
      "sources": [
        "https://www.ncaa.com/game/6654544",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p7"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654544",
        "away": "WISC",
        "home": "NW",
        "awayScore": 71,
        "homeScore": 66,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "WISC",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Wisconsin went 4-0 averaging 85.5 points and allowing 60.3, Northwestern averaged 61.0, and the shared Northeastern opponent was a 91-54 Wisconsin win versus a 65-61 Northwestern win, projecting Wisconsin 75 to Northwestern 61.",
      "counterpoint": "Northwestern allowed 64.5 points overall and held Dayton to 55, a pace that would pull Wisconsin under its 85.5 average.",
      "sources": [
        "https://www.ncaa.com/game/6653218",
        "https://www.ncaa.com/game/6655095",
        "https://www.ncaa.com/game/6655096",
        "https://www.ncaa.com/game/6655098",
        "https://www.ncaa.com/game/6654540",
        "https://www.ncaa.com/game/6652760",
        "https://www.ncaa.com/game/6654259",
        "https://www.ncaa.com/game/6654541"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654544",
        "away": "WISC",
        "home": "NW",
        "awayScore": 75,
        "homeScore": 61,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6654723": {
    "openai": {
      "winner": "UTEP",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust UTEP to get the stops: it allowed 56.3 per game in its last three sampled finals. Colorado scored 72.3 over its three; the opponent-adjusted matchup favors UTEP slowing that down.",
      "counterpoint": "Colorado scored 70 against Stanford on Nov. 25; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6656004",
        "https://www.ncaa.com/game/6654137",
        "https://www.ncaa.com/game/6662227",
        "https://www.ncaa.com/game/6654169",
        "https://www.ncaa.com/game/6654722",
        "https://www.ncaa.com/game/6678361"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654723",
        "away": "UTEP",
        "home": "COLO",
        "awayScore": 69,
        "homeScore": 63,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "UTEP",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "UTEP scores 75.7 points, allows 62.9 and records 10.7 steals, a defensive mechanism against Colorado's Hargress-led 73.3-point offense.",
      "counterpoint": "Barrington Hargress averages 17.9 points and 4.0 assists, capable of breaking UTEP's pressure.",
      "sources": [
        "https://cubuffs.com/news/2026/11/30/mens-basketball-buffs-begin-homestand-with-utep-tuesday"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654723",
        "away": "UTEP",
        "home": "COLO",
        "awayScore": 72,
        "homeScore": 68,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "UTEP",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "UTEP allows 62.9 per game, lower than Colorado's 71.3 allowed.",
      "counterpoint": "Colorado hosts at CU Events Center; margin projected razor thin.",
      "sources": [
        "https://www.ncaa.com/game/6654723",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654723",
        "away": "UTEP",
        "home": "COLO",
        "awayScore": 70,
        "homeScore": 69,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "UTEP",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "UTEP went 4-0 averaging 72.8 points and allowing 56.8, while Colorado went 1-3 averaging 67.5 and allowing 72.0, projecting UTEP 72 to Colorado 62.",
      "counterpoint": "Colorado scored 74, 70 and 73 in its last three games, above UTEP's 60-point opener against New Mexico State.",
      "sources": [
        "https://www.ncaa.com/game/6656003",
        "https://www.ncaa.com/game/6656004",
        "https://www.ncaa.com/game/6654137",
        "https://www.ncaa.com/game/6662227",
        "https://www.ncaa.com/game/6652691",
        "https://www.ncaa.com/game/6654169",
        "https://www.ncaa.com/game/6654722",
        "https://www.ncaa.com/game/6678361"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654723",
        "away": "UTEP",
        "home": "COLO",
        "awayScore": 72,
        "homeScore": 62,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6656212": {
    "openai": {
      "winner": "CO ST",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Colorado St. to get the stops: it allowed 85.0 per game in its last three sampled finals. UT Arlington scored 82.7 over its three; the opponent-adjusted matchup favors Colorado St. slowing that down.",
      "counterpoint": "UT Arlington scored 83 against Southern Miss. on Nov. 17; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6651508",
        "https://www.ncaa.com/game/6667300",
        "https://www.ncaa.com/game/6667295",
        "https://www.ncaa.com/game/6653947",
        "https://www.ncaa.com/game/6677603",
        "https://www.ncaa.com/game/6653948"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656212",
        "away": "TX ARL",
        "home": "CO ST",
        "awayScore": 76,
        "homeScore": 82,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "TX ARL",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "UT Arlington scores 84.1 points with a plus-10.5 rebounding margin and Noah Shelby's 45.2 percent three-point shooting against Colorado State.",
      "counterpoint": "Colorado State shoots 47.8 percent and 36.6 percent from three with Jase Butler's 6.4 assists.",
      "sources": [
        "https://utamavs.com/news/2026/11/30/mens-basketball-ut-arlington-heads-to-colorado-state-for-road-test"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656212",
        "away": "TX ARL",
        "home": "CO ST",
        "awayScore": 82,
        "homeScore": 78,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "TX ARL",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "UT Arlington's 10.0 rebound margin far exceeds Colorado State's -1.0.",
      "counterpoint": "Colorado State hosts at Moby Arena with 77.4 scoring per game.",
      "sources": [
        "https://www.ncaa.com/game/6656212",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p6"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656212",
        "away": "TX ARL",
        "home": "CO ST",
        "awayScore": 80,
        "homeScore": 77,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "TX ARL",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "UT Arlington averaged 91.0 points and allowed 74.5 against Colorado State's 78.0 and 79.8, projecting UT Arlington 85 to Colorado State 76.",
      "counterpoint": "A 116-point game against Bethesda lifts UT Arlington's average, and Colorado State scored 83, 81 and 77 against Arizona, VCU and Clemson.",
      "sources": [
        "https://www.ncaa.com/game/6666585",
        "https://www.ncaa.com/game/6653947",
        "https://www.ncaa.com/game/6677603",
        "https://www.ncaa.com/game/6653948",
        "https://www.ncaa.com/game/6655261",
        "https://www.ncaa.com/game/6651508",
        "https://www.ncaa.com/game/6667300",
        "https://www.ncaa.com/game/6667295"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6656212",
        "away": "TX ARL",
        "home": "CO ST",
        "awayScore": 85,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6653469": {
    "openai": {
      "winner": "STMARY",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Saint Mary's (CA) the better scoring matchup after adjusting for opponents; it scored 84.0 a game in its last three sampled finals, while Hofstra allowed 68.0.",
      "counterpoint": "Hofstra held Vermont to 64 on Nov. 29; a game at that pace leaves less room for Saint Mary's (CA) to pull away.",
      "sources": [
        "https://www.ncaa.com/game/6653468",
        "https://www.ncaa.com/game/6653467",
        "https://www.ncaa.com/game/6679559",
        "https://www.ncaa.com/game/6653278",
        "https://www.ncaa.com/game/6656044",
        "https://www.ncaa.com/game/6656045"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653469",
        "away": "HOFSTR",
        "home": "STMARY",
        "awayScore": 64,
        "homeScore": 88,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "STMARY",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Saint Mary's scores 90.6 points with 21.0 assists, 41.1 percent three-point shooting and a 1.85 assist-to-turnover ratio against Hofstra.",
      "counterpoint": "Hofstra allows 38.4 percent shooting and its bigs have combined for 22 blocks.",
      "sources": [
        "https://smcgaels.com/news/2026/11/30/mens-basketball-mbb-gaels-ride-momentum-into-two-game-week-hofstra-at-home-and-oklahoma-state-on-the-road"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653469",
        "away": "HOFSTR",
        "home": "STMARY",
        "awayScore": 72,
        "homeScore": 88,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "STMARY",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Saint Mary's 90.6 scoring per game exceeds Hofstra's 66.4 scoring per game.",
      "counterpoint": "Hofstra allows 67.6, lower than Saint Mary's 76.2 allowed.",
      "sources": [
        "https://www.ncaa.com/game/6653469",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p7",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p6"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653469",
        "away": "HOFSTR",
        "home": "STMARY",
        "awayScore": 68,
        "homeScore": 80,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "STMARY",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Saint Mary's went 3-1 averaging 86.5 points, while Hofstra went 1-3 averaging 62.8, projecting Saint Mary's 79 to Hofstra 69.",
      "counterpoint": "Saint Mary's scored 73 in a 76-73 loss to Texas, and Hofstra scored 82 in its latest game against Vermont.",
      "sources": [
        "https://www.ncaa.com/game/6655381",
        "https://www.ncaa.com/game/6653278",
        "https://www.ncaa.com/game/6656044",
        "https://www.ncaa.com/game/6656045",
        "https://www.ncaa.com/game/6653465",
        "https://www.ncaa.com/game/6653468",
        "https://www.ncaa.com/game/6653467",
        "https://www.ncaa.com/game/6679559"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6653469",
        "away": "HOFSTR",
        "home": "STMARY",
        "awayScore": 69,
        "homeScore": 79,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6654923": {
    "openai": {
      "winner": "USD",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give San Diego the better scoring matchup after adjusting for opponents; it scored 75.0 a game in its last three sampled finals, while Hawaii allowed 77.7.",
      "counterpoint": "Hawaii scored 83 against UIW on Nov. 26; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6649470",
        "https://www.ncaa.com/game/6660582",
        "https://www.ncaa.com/game/6654683",
        "https://www.ncaa.com/game/6654922",
        "https://www.ncaa.com/game/6655956",
        "https://www.ncaa.com/game/6654919"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654923",
        "away": "HAWAII",
        "home": "USD",
        "awayScore": 68,
        "homeScore": 78,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "USD",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "San Diego forces 16.5 turnovers, commits 10.6 and shoots 38.0 percent from three, countering Hawaii's 26.6 percent perimeter shooting.",
      "counterpoint": "Hawaii scores 78.8 points, allows 68.7 and owns a plus-4.3 rebounding margin.",
      "sources": [
        "https://usdtoreros.com/news/2026/11/30/mens-basketball-toreros-host-hawai-i-seek-8-1-start-to-2026-27.aspx"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654923",
        "away": "HAWAII",
        "home": "USD",
        "awayScore": 74,
        "homeScore": 79,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "USD",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "San Diego is 7-1 hosting at Jenny Craig Pavilion with near-identical scoring rates.",
      "counterpoint": "Hawaii's 4.0 rebound margin beats San Diego's -1.0 rebound margin.",
      "sources": [
        "https://www.ncaa.com/game/6654923",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p6"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654923",
        "away": "HAWAII",
        "home": "USD",
        "awayScore": 76,
        "homeScore": 78,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "USD",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "San Diego went 4-0 averaging 74.0 points and allowing 62.5, while Hawaii went 2-2 averaging 70.8 and allowing 73.8, projecting San Diego 74 to Hawaii 67.",
      "counterpoint": "Hawaii scored 83 against UIW and beat UT Arlington 71-62, both above San Diego's 62.5 points-allowed average.",
      "sources": [
        "https://www.ncaa.com/game/6654921",
        "https://www.ncaa.com/game/6654922",
        "https://www.ncaa.com/game/6655956",
        "https://www.ncaa.com/game/6654919",
        "https://www.ncaa.com/game/6654398",
        "https://www.ncaa.com/game/6649470",
        "https://www.ncaa.com/game/6660582",
        "https://www.ncaa.com/game/6654683"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654923",
        "away": "HAWAII",
        "home": "USD",
        "awayScore": 67,
        "homeScore": 74,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "nhl-2026020442": {
    "openai": {
      "winner": "DAL",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Dallas has allowed only 24 goals in 10 away games. Seattle has 25 goals over its last 10; I expect Dallas to keep Seattle from getting the third goal it needs.",
      "counterpoint": "Dallas has allowed 30 over its last 10 overall; if that holds instead of its strong road defense, the edge is small.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020442"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020442",
        "away": "DAL",
        "home": "SEA",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "claude": {
      "winner": "DAL",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Dallas goalie unit .898 save fraction tops Seattle's .884; no starter confirmed.",
      "counterpoint": "Seattle's 3.21 goals per game exceeds Dallas' 2.92 scoring rate.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020442/landing",
        "https://api-web.nhle.com/v1/standings/2026-11-30"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020442",
        "away": "DAL",
        "home": "SEA",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "muse": {
      "winner": "DAL",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:21:42.858033Z",
      "reason": "Jason Robertson's 33 regular-season points and nine points in his last five games, plus Dallas's 55.64% faceoffs versus Seattle's 51.76%, hypothetically support Dallas possession and scoring.",
      "counterpoint": "No goalie is confirmed, and Seattle's Kaapo Kakko has three goals in his last five games, so goaltending or Kakko finishing could reverse the forecast.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020442/landing",
        "https://www.nhl.com/kraken/news/dallas-stars-vs-seattle-kraken-game-preview-projected-lines-120126"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020442",
        "away": "DAL",
        "home": "SEA",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-12-01T04:21:42.858033Z"
      }
    },
    "grok": {
      "winner": "DAL",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Dallas is plus-8 in goals with 3.10 goals for and 2.40 against per road game, while Seattle is minus-4 with 25 goals for and 29 against over its last 10, projecting Dallas 3 to Seattle 2.",
      "counterpoint": "Seattle scored 40 goals in 13 home games, about 3.08 per game, and Dallas allowed 30 goals over its last 10.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020442"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020442",
        "away": "DAL",
        "home": "SEA",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "0022600326": {
    "openai": {
      "winner": "GSW",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Golden State Warriors to get the stops: it allowed 109.7 per game in its last three sampled finals. Utah Jazz scored 104.3 over its three; the opponent-adjusted matchup favors Golden State Warriors slowing that down. Yaxel Lendeborg put up 26 points and 6 assists against LAC on Nov. 29; that creation is the pressure point.",
      "counterpoint": "Utah Jazz scored 112 against PHX on Nov. 29; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.nba.com/game/0022600062/box-score",
        "https://www.nba.com/game/0022600074/box-score",
        "https://www.nba.com/game/0022600310/box-score",
        "https://www.nba.com/game/0022600295/box-score",
        "https://www.nba.com/game/0022600072/box-score",
        "https://www.nba.com/game/0022600304/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600326",
        "away": "UTA",
        "home": "GSW",
        "awayScore": 107,
        "homeScore": 108,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "GSW",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Golden State scores 111.0 points with 16.6 second-chance points and better three-point percentage than Utah's 108.0-point, 17-turnover profile.",
      "counterpoint": "Utah's 44.8 rebounds and 14.4 second-chance points could match Golden State inside.",
      "sources": [
        "https://www.nba.com/team/1610612762/jazz",
        "https://www.nba.com/team/1610612744/warriors",
        "https://www.nba.com/game/uta-vs-gsw-0022600326"
      ],
      "scoreForecast": {
        "fixtureId": "0022600326",
        "away": "UTA",
        "home": "GSW",
        "awayScore": 107,
        "homeScore": 111,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "GSW",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Warriors won nine straight at home; Jazz without Markkanen and Jackson Jr.",
      "counterpoint": "Curry out; Podziemski, Santos, Melton questionable for Golden State.",
      "sources": [
        "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-11-30_11_00PM.pdf",
        "https://www.nba.com/game/uta-vs-gsw-0022600326"
      ],
      "scoreForecast": {
        "fixtureId": "0022600326",
        "away": "UTA",
        "home": "GSW",
        "awayScore": 104,
        "homeScore": 109,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "GSW",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Golden State went 3-1 allowing 104.0 points, while Utah went 1-3 allowing 112.5, projecting Golden State 108 to Utah 105.",
      "counterpoint": "Utah averaged 106.8 points and scored 112 in a win over Phoenix, while Golden State scored 88 and 94 in two of four games.",
      "sources": [
        "https://www.nba.com/game/0022600284/box-score",
        "https://www.nba.com/game/0022600295/box-score",
        "https://www.nba.com/game/0022600072/box-score",
        "https://www.nba.com/game/0022600304/box-score",
        "https://www.nba.com/game/0022600286/box-score",
        "https://www.nba.com/game/0022600062/box-score",
        "https://www.nba.com/game/0022600074/box-score",
        "https://www.nba.com/game/0022600310/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600326",
        "away": "UTA",
        "home": "GSW",
        "awayScore": 105,
        "homeScore": 108,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6652707": {
    "openai": {
      "winner": "SEATTL",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I give Seattle U the better scoring matchup after adjusting for opponents; it scored 82.0 a game in its last three sampled finals, while Norfolk St. allowed 79.0.",
      "counterpoint": "Norfolk St. scored 80 against UNCW on Nov. 21; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6653529",
        "https://www.ncaa.com/game/6678358",
        "https://www.ncaa.com/game/6653532",
        "https://www.ncaa.com/game/6652480",
        "https://www.ncaa.com/game/6651452",
        "https://www.ncaa.com/game/6652706"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652707",
        "away": "NORFLK",
        "home": "SEATTL",
        "awayScore": 63,
        "homeScore": 81,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "SEATTL",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Seattle's Mason Williams scored 29 last game with only seven team turnovers, facing Norfolk State's 39.8 percent shooting and minus-3.9 rebounding margin.",
      "counterpoint": "Seattle shot only 35.8 percent last game, so Williams's single-game scoring may not repeat.",
      "sources": [
        "https://nsuspartans.com/sports/mens-basketball/stats/2026-27",
        "https://ucirvinesports.com/game-center/14792"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652707",
        "away": "NORFLK",
        "home": "SEATTL",
        "awayScore": 70,
        "homeScore": 78,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "SEATTL",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Seattle allows 69.2 per game, lower than Norfolk State's 77.7 allowed.",
      "counterpoint": "Neutral uncertainty: Seattle's 1.0 rebound margin offers limited edge.",
      "sources": [
        "https://www.ncaa.com/game/6652707",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p3",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p6",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p5"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652707",
        "away": "NORFLK",
        "home": "SEATTL",
        "awayScore": 65,
        "homeScore": 76,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "SEATTL",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Seattle U went 3-1 averaging 82.3 points and allowing 66.0, while Norfolk State went 0-4 averaging 66.8 and allowing 82.5, projecting Seattle U 82 to Norfolk State 66.",
      "counterpoint": "Norfolk State scored 79 and 80 against Georgia Tech and UNCW, in range of Seattle U's 76 and 80 in its last two games.",
      "sources": [
        "https://www.ncaa.com/game/6652703",
        "https://www.ncaa.com/game/6652480",
        "https://www.ncaa.com/game/6651452",
        "https://www.ncaa.com/game/6652706",
        "https://www.ncaa.com/game/6648937",
        "https://www.ncaa.com/game/6653529",
        "https://www.ncaa.com/game/6678358",
        "https://www.ncaa.com/game/6653532"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6652707",
        "away": "NORFLK",
        "home": "SEATTL",
        "awayScore": 66,
        "homeScore": 82,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "ncaam-ncaa-6654426": {
    "openai": {
      "winner": "UCLA",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust UCLA to get the stops: it allowed 65.3 per game in its last three sampled finals. Oregon scored 75.3 over its three; the opponent-adjusted matchup favors UCLA slowing that down.",
      "counterpoint": "Oregon scored 88 against Maryland on Nov. 27; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.ncaa.com/game/6653224",
        "https://www.ncaa.com/game/6653467",
        "https://www.ncaa.com/game/6679558",
        "https://www.ncaa.com/game/6652649",
        "https://www.ncaa.com/game/6664126",
        "https://www.ncaa.com/game/6664120"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654426",
        "away": "OREGN",
        "home": "UCLA",
        "awayScore": 71,
        "homeScore": 81,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "OREGN",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Oregon shoots 53.5 percent and 39.9 percent from three with 20.1 assists, narrowly outpacing UCLA's recent 76.3 points across four games.",
      "counterpoint": "UCLA's 2.07 assist-to-turnover ratio and plus-7.3 turnover margin could seize possession control.",
      "sources": [
        "https://goducks.com/sports/mens-basketball/stats/2026-27",
        "https://uclabruins.com/news/2026/11/29/no-6-mens-basketball-to-host-oregon-on-tuesday"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654426",
        "away": "OREGN",
        "home": "UCLA",
        "awayScore": 80,
        "homeScore": 77,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "UCLA",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "UCLA allows 63.5 per game, lower than Oregon's 73.3 allowed.",
      "counterpoint": "Oregon scores 83.1 per game with a 5.0 rebound margin.",
      "sources": [
        "https://www.ncaa.com/game/6654426",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/145/p2",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p1",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/146/p4",
        "https://www.ncaa.com/stats/basketball-men/d1/current/team/151/p3"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654426",
        "away": "OREGN",
        "home": "UCLA",
        "awayScore": 72,
        "homeScore": 81,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "UCLA",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "UCLA went 3-1 allowing 66.8 points against Oregon's 2-2 log and 72.8 allowed, and the blend projects UCLA 75 to Oregon 74.",
      "counterpoint": "Oregon averaged 81.5 points and scored 88 against Maryland, while UCLA scored 70 against Saint Mary's and 75 in two other games.",
      "sources": [
        "https://www.ncaa.com/game/6654432",
        "https://www.ncaa.com/game/6652649",
        "https://www.ncaa.com/game/6664126",
        "https://www.ncaa.com/game/6664120",
        "https://www.ncaa.com/game/6649123",
        "https://www.ncaa.com/game/6653224",
        "https://www.ncaa.com/game/6653467",
        "https://www.ncaa.com/game/6679558"
      ],
      "scoreForecast": {
        "fixtureId": "ncaam-ncaa-6654426",
        "away": "OREGN",
        "home": "UCLA",
        "awayScore": 74,
        "homeScore": 75,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "nhl-2026020443": {
    "openai": {
      "winner": "MIN",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Minnesota has scored 65 and allowed 41 in 19 away games. Anaheim can score with anybody here, but has allowed 39 in its last 10; the Wild have more routes to win if the third period is close.",
      "counterpoint": "Anaheim has 51 goals in 13 home games; Minnesota cannot count on slowing this down if it concedes first.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020443"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020443",
        "away": "MIN",
        "home": "ANA",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "ANA",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Anaheim's Cutter Gauthier has 24 season goals after scoring 20 in November, giving the Ducks a finishing edge over Minnesota's recent 3-2 loss.",
      "counterpoint": "Anaheim just allowed five goals to Los Angeles, so Minnesota could exploit defensive leakage.",
      "sources": [
        "https://www.nhl.com/news/minnesota-wild-chicago-blackhawks-game-recap-november-29-2026",
        "https://www.nhl.com/ducks/news/gauthier-ties-nhl-record-with-20th-goal-of-november",
        "https://www.nhl.com/ducks/"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020443",
        "away": "MIN",
        "home": "ANA",
        "awayScore": 3,
        "homeScore": 4,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "MIN",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Minnesota's .911 goalie-unit save fraction tops Anaheim's .855; no starter confirmed.",
      "counterpoint": "Anaheim's 3.68 goals per game slightly exceeds Minnesota's 3.55.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020443/landing",
        "https://api-web.nhle.com/v1/standings/2026-11-30"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020443",
        "away": "MIN",
        "home": "ANA",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "MIN",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Minnesota is plus-34 in goals with 2.16 goals against per road game and a 40-26 last-10 split, while Anaheim is minus-2 and 34-39 over its last 10, projecting Minnesota 4 to Anaheim 3.",
      "counterpoint": "Anaheim scored 51 goals in 13 home games, about 3.92 per game, which can close a one-goal gap.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020443"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020443",
        "away": "MIN",
        "home": "ANA",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "nhl-2026020444": {
    "openai": {
      "winner": "VGK",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "Los Angeles has scored just 29 while allowing 40 in 11 home games. Vegas has scored 37 over its last 10; it can press for a third goal without needing a particularly efficient night.",
      "counterpoint": "Vegas has given up 34 in that same 10-game run, so a clean defensive game is not a given.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020444"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020444",
        "away": "VGK",
        "home": "LAK",
        "awayScore": 4,
        "homeScore": 2,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "VGK",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Vegas scored three power-play goals and one shorthanded goal last game, with William Karlsson's hat trick, supporting a narrow special-teams edge.",
      "counterpoint": "Los Angeles's Laferriere and Panarin each produced four points with transition scoring last game.",
      "sources": [
        "https://www.nhl.com/goldenknights/news/karlsson-s-hat-trick-leads-golden-knights-past-montreal-6-2",
        "https://www.nhl.com/kings/news/insider-alex-laferriere-looking-right-at-home-at-center-after-four-point-game"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020444",
        "away": "VGK",
        "home": "LAK",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "VGK",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Vegas scores 3.46 per game versus Los Angeles' 2.92 scoring rate.",
      "counterpoint": "Goalie units nearly even: .888 versus .884 save fraction; no starter named.",
      "sources": [
        "https://api-web.nhle.com/v1/gamecenter/2026020444/landing",
        "https://api-web.nhle.com/v1/standings/2026-11-30"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020444",
        "away": "VGK",
        "home": "LAK",
        "awayScore": 4,
        "homeScore": 3,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "VGK",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "Vegas is plus-13 in goals with 2.77 goals against per road game, while Los Angeles is minus-8 and has allowed 40 goals in 11 home games, projecting Vegas 3 to Los Angeles 2.",
      "counterpoint": "Vegas allowed 34 goals over its last 10, and Los Angeles scored 41 goals in 13 road games.",
      "sources": [
        "https://api-web.nhle.com/v1/standings/2026-11-29",
        "https://www.nhl.com/gamecenter/2026020444"
      ],
      "scoreForecast": {
        "fixtureId": "nhl-2026020444",
        "away": "VGK",
        "home": "LAK",
        "awayScore": 3,
        "homeScore": 2,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  },
  "0022600325": {
    "openai": {
      "winner": "MIN",
      "model": "gpt-6.2-astra",
      "receivedAt": "2026-12-01T03:51:28.865Z",
      "reason": "I trust Minnesota Timberwolves to get the stops: it allowed 106.0 per game in its last three sampled finals. Portland Trail Blazers scored 114.7 over its three; the opponent-adjusted matchup favors Minnesota Timberwolves slowing that down. Ayo Dosunmu put up 34 points and 6 assists against SAC on Nov. 29; that creation is the pressure point.",
      "counterpoint": "Portland Trail Blazers scored 116 against GSW on Nov. 27; replicating that scoring output would put pressure on this projection.",
      "sources": [
        "https://www.nba.com/game/0022600058/box-score",
        "https://www.nba.com/game/0022600069/box-score",
        "https://www.nba.com/game/0022600311/box-score",
        "https://www.nba.com/game/0022600063/box-score",
        "https://www.nba.com/game/0022600074/box-score",
        "https://www.nba.com/game/0022600309/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600325",
        "away": "MIN",
        "home": "POR",
        "awayScore": 111,
        "homeScore": 110,
        "receivedAt": "2026-12-01T03:51:28.865Z"
      }
    },
    "muse": {
      "winner": "MIN",
      "model": "muse-wonder-1.0",
      "receivedAt": "2026-12-01T04:00:42.289600Z",
      "reason": "Minnesota scores 115.9 points on 48.3 percent shooting and 37.9 percent from three while allowing 105.8, stronger two-way balance than Portland.",
      "counterpoint": "Portland scores 116.5 points with comparable rebounding and could win a high-variance shootout.",
      "sources": [
        "https://www.nba.com/team/1610612750/timberwolves",
        "https://www.nba.com/game/min-vs-por-0022600325",
        "https://www.nba.com/team/1610612757/trail-blazers"
      ],
      "scoreForecast": {
        "fixtureId": "0022600325",
        "away": "MIN",
        "home": "POR",
        "awayScore": 117,
        "homeScore": 112,
        "receivedAt": "2026-12-01T04:00:42.289600Z"
      }
    },
    "claude": {
      "winner": "POR",
      "model": "claude-opus-5-5",
      "receivedAt": "2026-12-01T04:19:07.901458Z",
      "reason": "Minnesota lists Edwards, Ball, DiVincenzo out; Portland shoots .783 FT versus .689.",
      "counterpoint": "Lillard and Sharpe out; Avdija, Williams III questionable for Portland.",
      "sources": [
        "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-11-30_11_00PM.pdf",
        "https://www.nba.com/game/min-vs-por-0022600325"
      ],
      "scoreForecast": {
        "fixtureId": "0022600325",
        "away": "MIN",
        "home": "POR",
        "awayScore": 110,
        "homeScore": 114,
        "receivedAt": "2026-12-01T04:19:07.901458Z"
      }
    },
    "grok": {
      "winner": "POR",
      "model": "grok-4.7",
      "receivedAt": "2026-12-01T04:42:10Z",
      "reason": "The blend is Portland 113.3 to Minnesota 113.1, with Portland 4-0 allowing 106.3 points and Minnesota 3-1 allowing 108.5, projecting Portland 113 to Minnesota 112.",
      "counterpoint": "Minnesota averaged 120.0 points, including 142 against Brooklyn and 116 against Sacramento.",
      "sources": [
        "https://www.nba.com/game/0022600291/box-score",
        "https://www.nba.com/game/0022600058/box-score",
        "https://www.nba.com/game/0022600069/box-score",
        "https://www.nba.com/game/0022600311/box-score",
        "https://www.nba.com/game/0022600288/box-score",
        "https://www.nba.com/game/0022600063/box-score",
        "https://www.nba.com/game/0022600074/box-score",
        "https://www.nba.com/game/0022600309/box-score"
      ],
      "scoreForecast": {
        "fixtureId": "0022600325",
        "away": "MIN",
        "home": "POR",
        "awayScore": 112,
        "homeScore": 113,
        "receivedAt": "2026-12-01T04:42:10Z"
      }
    }
  }
});
