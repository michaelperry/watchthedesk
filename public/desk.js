"use strict";
const slatePicks = Object.freeze({
  "ncaam-ncaa-6649546": {"openai":{"winner":"W CAR","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Western Carolina put 77 on Charlotte and 100 on lower-division Montreat. Piedmont beat Berry 91–83, but that offense is a harder translation on the road against a Division I team.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649546","away":"PIEDMT","home":"W CAR","awayScore":67,"homeScore":90,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"W CAR","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Western Carolina scored 77 against Charlotte, while Piedmont’s 91 against Berry is a harder road translation versus a Division I team.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649546","away":"PIEDMT","home":"W CAR","awayScore":68,"homeScore":77,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6660644": {"openai":{"winner":"HARV","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Harvard owns the better adjusted scoring rate through Dec. 1 (104.3 to 90.9 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6660644","away":"HARV","home":"UNH","awayScore":68,"homeScore":65,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"HARV","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Harvard’s 104.3 offense clears New Hampshire’s 90.9, and both defenses allow more than 105 per 100 possessions.","scoreForecast":{"fixtureId":"ncaam-ncaa-6660644","away":"HARV","home":"UNH","awayScore":71,"homeScore":67,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T20:44:58.065Z"}},
  "ncaam-ncaa-6650077": {"openai":{"winner":"E MICH","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"With adjusted margins of -1.9 and -3.0 for UMass and E Michigan through Dec. 1, I give E Michigan the slight matchup edge at the projected pace.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650077","away":"UMASS","home":"E MICH","awayScore":68,"homeScore":70,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"UMASS","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"UMass’s 104.1 defense is ahead of Eastern Michigan’s 106.2, outweighing EMU’s 103.2 to 102.2 offensive edge.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650077","away":"UMASS","home":"E MICH","awayScore":71,"homeScore":70,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652617": {"openai":{"winner":"IUINDY","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Only a narrow lean. Dec. 1 opponent-adjusted margins were -8.2 for Robert Morris and -11.5 for IU Indy per 100 possessions; accounting for pace and venue leaves this close.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652617","away":"ROBMOR","home":"IUINDY","awayScore":74,"homeScore":75,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"ROBMOR","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Robert Morris allows 109.7 per 100 against IU Indy’s 115, the better defensive profile despite a 2-6 record.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652617","away":"ROBMOR","home":"IUINDY","awayScore":75,"homeScore":74,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6653901": {"openai":{"winner":"MICHST","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Michigan State is shooting 43.6% from three and has beaten Duke and Arkansas. Minnesota allows 61.9 a game, so I expect it to keep the score down, but Jeremy Fears Jr.’s 9.4 assists per game give the Spartans a reliable way to create shots.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653901","away":"MINN","home":"MICHST","awayScore":66,"homeScore":73,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"MICHST","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Michigan State beat Duke and Arkansas while shooting 43.6% from three, and Fears’s 9.4 assists create shots against a Minnesota defense allowing 61.9 a game.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653901","away":"MINN","home":"MICHST","awayScore":59,"homeScore":68,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6655120": {"openai":{"winner":"GTOWN","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Georgetown owns the better adjusted scoring rate through Dec. 1 (115.2 to 102.7 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655120","away":"UMASSL","home":"GTOWN","awayScore":68,"homeScore":81,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"GTOWN","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Georgetown’s 115.2 offense and 103.4 defense both beat UMass Lowell’s 102.7 and 108.0.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655120","away":"UMASSL","home":"GTOWN","awayScore":71,"homeScore":77,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652014": {"openai":{"winner":"STONY","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Stony Brook owns the better adjusted scoring rate through Dec. 1 (102.5 to 92.3 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652014","away":"UMES","home":"STONY","awayScore":63,"homeScore":74,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"STONY","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Stony Brook is 5-2 with a 102.5 offense against UMES’s 2-8 mark, 92.3 offense and 113.4 defense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652014","away":"UMES","home":"STONY","awayScore":67,"homeScore":72,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "0022600327": {"openai":{"winner":"DET","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"Cade Cunningham's 8.3 assists per game give Detroit a way to create enough good looks against Memphis. The Pistons' 106.4 points allowed per game and home floor break a close matchup.","scoreForecast":{"fixtureId":"0022600327","away":"MEM","home":"DET","awayScore":111,"homeScore":114,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"}},
  "0022600328": {"openai":{"winner":"PHI","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"Nikola Jokić's 8.8 assists per game can keep Denver in it. Philadelphia is 17–5 and allows 111.9 points per game versus Denver's 115.0, so I trust the Sixers to get more stops late.","scoreForecast":{"fixtureId":"0022600328","away":"DEN","home":"PHI","awayScore":112,"homeScore":117,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"}},
  "ncaam-ncaa-6649035": {"openai":{"winner":"DAYTON","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Dayton owns the better adjusted scoring rate through Dec. 1 (108.2 to 96.1 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649035","away":"LOY MD","home":"DAYTON","awayScore":63,"homeScore":80,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"DAYTON","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Dayton’s 108.2 offense and 103.3 defense are ahead of Loyola Maryland’s 96.1 and 114.8.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649035","away":"LOY MD","home":"DAYTON","awayScore":68,"homeScore":76,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6649113": {"openai":{"winner":"NAVY","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Only a narrow lean. Dec. 1 opponent-adjusted margins were -14.4 for Navy and -22.6 for NJIT per 100 possessions; accounting for pace and venue leaves this close.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649113","away":"NAVY","home":"NJIT","awayScore":70,"homeScore":68,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"NAVY","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Navy is 6-4 with a 96.8 offense and 111.2 defense against NJIT’s 1-9, 92.9 offense and 115.6 defense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649113","away":"NAVY","home":"NJIT","awayScore":72,"homeScore":69,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6649282": {"openai":{"winner":"BUTLER","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"I favor Butler on defense: through Dec. 1 it allowed 103.0 adjusted points per 100 possessions versus 114.2 for Presbyterian, after adjusting for opponents.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649282","away":"PRESBY","home":"BUTLER","awayScore":70,"homeScore":84,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"BUTLER","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Butler’s 114.2 offense and 103.0 defense, with a 5-3 record, outpace Presbyterian’s 105.3, 114.2 and 3-4.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649282","away":"PRESBY","home":"BUTLER","awayScore":73,"homeScore":80,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6649334": {"openai":{"winner":"USF","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"South Florida has won two straight, with Sonny Wilson averaging 22.5 points and eight assists over those games. West Florida enters 3–6 and has to defend that form in Tampa.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649334","away":"W FLA","home":"USF","awayScore":63,"homeScore":87,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"USF","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"South Florida has won two straight with Sonny Wilson averaging 22.5 points and eight assists, against West Florida at 3-6.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649334","away":"W FLA","home":"USF","awayScore":65,"homeScore":76,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6649426": {"openai":{"winner":"OAK","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Oakland owns the better adjusted scoring rate through Dec. 1 (105.3 to 98.9 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649426","away":"N KY","home":"OAK","awayScore":73,"homeScore":78,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"OAK","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Oakland’s 105.3 offense projects just ahead of Northern Kentucky’s 98.9 even though Oakland is 1-8 and both defenses allow at least 112 per 100.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649426","away":"N KY","home":"OAK","awayScore":75,"homeScore":76,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6649882": {"openai":{"winner":"W MICH","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"I favor W Michigan on defense: through Dec. 1 it allowed 104.9 adjusted points per 100 possessions versus 109.7 for Buffalo, after adjusting for opponents.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649882","away":"BUFF","home":"W MICH","awayScore":68,"homeScore":76,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"W MICH","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Western Michigan is 6-1 with a 107.8 offense and 104.9 defense against Buffalo’s 3-4, 103.7 and 109.7.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649882","away":"BUFF","home":"W MICH","awayScore":71,"homeScore":74,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6650284": {"openai":{"winner":"DAVID","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"I favor Davidson on defense: through Dec. 1 it allowed 98.7 adjusted points per 100 possessions versus 113.8 for Dartmouth, after adjusting for opponents.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650284","away":"DART","home":"DAVID","awayScore":64,"homeScore":79,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"DAVID","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Davidson is 6-2 with a 108.4 offense and 98.7 defense against Dartmouth’s 4-4, 102.3 offense and 113.8 defense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650284","away":"DART","home":"DAVID","awayScore":68,"homeScore":75,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6650358": {"openai":{"winner":"OHIO","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Ohio owns the better adjusted scoring rate through Dec. 1 (110.2 to 106.8 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650358","away":"TOLEDO","home":"OHIO","awayScore":76,"homeScore":80,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"OHIO","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Ohio’s 110.2 offense and 4-2 record edge Toledo’s 106.8 and 3-4, with both near a 71-possession pace and defenses over 108.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650358","away":"TOLEDO","home":"OHIO","awayScore":76,"homeScore":78,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T20:44:58.065Z"}},
  "ncaam-ncaa-6650823": {"openai":{"winner":"HIGHPT","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"High Point owns the better adjusted scoring rate through Dec. 1 (115.8 to 109.6 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650823","away":"GMU","home":"HIGHPT","awayScore":69,"homeScore":75,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"HIGHPT","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"High Point is 8-0 with a 115.8 offense and 98.7 defense against George Mason’s 7-1, 109.6 and 98.5.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650823","away":"GMU","home":"HIGHPT","awayScore":72,"homeScore":74,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6650993": {"openai":{"winner":"MANHAT","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Manhattan owns the better adjusted scoring rate through Dec. 1 (99.7 to 89.6 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650993","away":"ST PTR","home":"MANHAT","awayScore":64,"homeScore":70,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"MANHAT","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Manhattan’s 99.7 offense and 3-5 record face winless St. Peter’s at an 89.6 offensive rating.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650993","away":"ST PTR","home":"MANHAT","awayScore":68,"homeScore":70,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6651227": {"openai":{"winner":"NOEAST","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Northeastern owns the better adjusted scoring rate through Dec. 1 (106.6 to 93.6 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6651227","away":"HOLYCR","home":"NOEAST","awayScore":72,"homeScore":82,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"NOEAST","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Northeastern’s 106.6 offense tops Holy Cross’s 93.6, and both defenses allow about 114 per 100 at a pace over 71.","scoreForecast":{"fixtureId":"ncaam-ncaa-6651227","away":"HOLYCR","home":"NOEAST","awayScore":75,"homeScore":79,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T20:44:58.065Z"}},
  "ncaam-ncaa-6651295": {"openai":{"winner":"CINCY","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Cincinnati owns the better adjusted scoring rate through Dec. 1 (121.8 to 100.8 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6651295","away":"MONMTH","home":"CINCY","awayScore":60,"homeScore":85,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"CINCY","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Cincinnati is 7-1 with a 121.8 offense and 91.4 defense against Monmouth’s 1-6, 100.8 and 106.7.","scoreForecast":{"fixtureId":"ncaam-ncaa-6651295","away":"MONMTH","home":"CINCY","awayScore":67,"homeScore":80,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652130": {"openai":{"winner":"MD","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Maryland owns the better adjusted scoring rate through Dec. 1 (116.2 to 106.0 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652130","away":"AMER","home":"MD","awayScore":69,"homeScore":81,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"MD","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Maryland’s 116.2 offense and 101.9 defense are clear of American’s 106.0 and 107.1 despite Maryland’s 3-5 record.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652130","away":"AMER","home":"MD","awayScore":72,"homeScore":77,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652404": {"openai":{"winner":"AKRON","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Akron owns the better adjusted scoring rate through Dec. 1 (110.9 to 99.6 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652404","away":"BALLST","home":"AKRON","awayScore":64,"homeScore":76,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"AKRON","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Akron is 5-3 with a 110.9 offense and 104.8 defense against Ball State’s 3-4, 99.6 and 108.2.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652404","away":"BALLST","home":"AKRON","awayScore":68,"homeScore":73,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652489": {"openai":{"winner":"MARSH","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Only a narrow lean. Dec. 1 opponent-adjusted margins were +2.6 for UNC Wilmington and -0.8 for Marshall per 100 possessions; accounting for pace and venue leaves this close.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652489","away":"UNCW","home":"MARSH","awayScore":77,"homeScore":78,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"UNCW","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"UNC Wilmington’s 113.1 offense and 8-1 record edge Marshall’s 104.0 and 4-4 even though UNCW allows 110.5 per 100.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652489","away":"UNCW","home":"MARSH","awayScore":78,"homeScore":76,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652542": {"openai":{"winner":"IND ST","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Indiana St owns the better adjusted scoring rate through Dec. 1 (102.4 to 99.0 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652542","away":"SIUE","home":"IND ST","awayScore":70,"homeScore":73,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"IND ST","model":"grok-4.7","receivedAt":"2026-12-02T18:05:07.000Z","reason":"Indiana State’s 102.4 offense and 4-4 record at home narrowly top SIUE’s 99.0 offense and 4-5 record.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652542","away":"SIUE","home":"IND ST","awayScore":71,"homeScore":73,"receivedAt":"2026-12-02T18:05:07.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652669": {"openai":{"winner":"TOWSON","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Towson won both Cathedral Classic games, with Ben Roseborough averaging 18. Penn State York’s backcourt scores well in the PSUAC, but I don’t expect that output to translate at a Division I road venue.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652669","away":"PSU YRK","home":"TOWSON","awayScore":63,"homeScore":86,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"}},
  "ncaam-ncaa-6652889": {"openai":{"winner":"GA SOU","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"GA Southern owns the better adjusted scoring rate through Dec. 1 (102.4 to 96.1 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652889","away":"GA SOU","home":"SC UPS","awayScore":76,"homeScore":74,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"GA SOU","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Georgia Southern is 3-6 with a 102.4 offense and 112.9 defense versus USC Upstate’s 3-7, 96.1 offense and 115.6 defense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652889","away":"GA SOU","home":"SC UPS","awayScore":77,"homeScore":74,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652892": {"openai":{"winner":"FIU","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Only a narrow lean. Dec. 1 opponent-adjusted margins were -0.6 for FAU and -3.6 for FIU per 100 possessions; accounting for pace and venue leaves this close.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652892","away":"FAU","home":"FIU","awayScore":79,"homeScore":80,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"FAU","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Both are 5-2, and FAU’s 110.4 offense outweighs FIU’s 104.6 offense and 108.2 defense at a mid-70s pace.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652892","away":"FAU","home":"FIU","awayScore":79,"homeScore":78,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T20:44:58.065Z"}},
  "ncaam-ncaa-6653158": {"openai":{"winner":"QUENNC","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Queens owns the better adjusted scoring rate through Dec. 1 (113.7 to 97.0 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653158","away":"CO CAR","home":"QUENNC","awayScore":76,"homeScore":82,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"QUENNC","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Queens’ 113.7 offense beats Coastal Carolina’s 97.0 offense despite Queens’ 119.1 defense, with both teams 3-5.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653158","away":"CO CAR","home":"QUENNC","awayScore":77,"homeScore":79,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6653188": {"openai":{"winner":"IPFW","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Purdue FW owns the better adjusted scoring rate through Dec. 1 (107.7 to 98.7 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653188","away":"DET","home":"IPFW","awayScore":73,"homeScore":83,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"IPFW","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Purdue Fort Wayne is 6-2 with a 107.7 offense against Detroit’s 0-7 record, 98.7 offense and 117.9 defense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653188","away":"DET","home":"IPFW","awayScore":75,"homeScore":79,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6653226": {"openai":{"winner":"DEL","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"I favor Delaware on defense: through Dec. 1 it allowed 110.8 adjusted points per 100 possessions versus 115.0 for Bucknell, after adjusting for opponents.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653226","away":"BUCKNL","home":"DEL","awayScore":68,"homeScore":75,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"DEL","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Delaware is 4-4 with a 101.5 offense and 110.8 defense against Bucknell’s 1-8, 97.6 offense and 115.0 defense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653226","away":"BUCKNL","home":"DEL","awayScore":70,"homeScore":73,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6653307": {"openai":{"winner":"LONGWD","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:45Z","reason":"Campbell has won two straight on the road, so this is close. Longwood averages 10.4 made threes and has hit at least 10 in seven of nine games; I favor that shooting at home.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653307","away":"CAMPBL","home":"LONGWD","awayScore":72,"homeScore":75,"receivedAt":"2026-12-02T17:57:45Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"LONGWD","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Longwood averages 10.4 made threes and has hit at least 10 in seven of nine games.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653307","away":"CAMPBL","home":"LONGWD","awayScore":72,"homeScore":76,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6653332": {"openai":{"winner":"UIC","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"I favor UIC on defense: through Dec. 1 it allowed 103.5 adjusted points per 100 possessions versus 106.5 for Valparaiso, after adjusting for opponents.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653332","away":"VALPO","home":"UIC","awayScore":69,"homeScore":74,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"}},
  "ncaam-ncaa-6653776": {"openai":{"winner":"XAVIER","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"I favor Xavier on defense: through Dec. 1 it allowed 94.8 adjusted points per 100 possessions versus 115.0 for Texas Southern, after adjusting for opponents.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653776","away":"TX SOU","home":"XAVIER","awayScore":63,"homeScore":90,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"XAVIER","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Xavier is 6-2 with a 115.3 offense and 94.8 defense against Texas Southern’s 1-7, 96.4 offense and 115.0 defense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653776","away":"TX SOU","home":"XAVIER","awayScore":70,"homeScore":85,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6653880": {"openai":{"winner":"STETSN","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Trinity lost 96–60 at Jacksonville, and Stetson has won its first two home games by at least 35 points against lower-division opposition. I expect another clear Stetson home win.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653880","away":"TRIBAP","home":"STETSN","awayScore":56,"homeScore":88,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"STETSN","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Trinity lost 96-60 at Jacksonville, and Stetson has won its first two home games by at least 35 against lower-division teams.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653880","away":"TRIBAP","home":"STETSN","awayScore":55,"homeScore":90,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6653957": {"openai":{"winner":"UT MAR","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:45Z","reason":"Eastern Kentucky makes 11.2 threes per game, but UT Martin is +16.1 on the glass and its three losses came by just five points combined. I trust the Skyhawks’ possession edge, even on the road.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653957","away":"UT MAR","home":"E KY","awayScore":77,"homeScore":72,"receivedAt":"2026-12-02T17:57:45Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"UT MAR","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"UT Martin is +16.1 on the glass and its three losses came by five points combined.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653957","away":"UT MAR","home":"E KY","awayScore":76,"homeScore":73,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6654251": {"openai":{"winner":"LAMAR","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"I favor Lamar on defense: through Dec. 1 it allowed 107.1 adjusted points per 100 possessions versus 115.3 for UL Monroe, after adjusting for opponents.","scoreForecast":{"fixtureId":"ncaam-ncaa-6654251","away":"LA MON","home":"LAMAR","awayScore":70,"homeScore":82,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"LAMAR","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Lamar is 4-2 with a 105.4 offense and 107.1 defense against UL Monroe’s 2-8, 98.4 offense and 115.3 defense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6654251","away":"LA MON","home":"LAMAR","awayScore":73,"homeScore":79,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6654348": {"openai":{"winner":"MIA OH","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Miami OH owns the better adjusted scoring rate through Dec. 1 (113.0 to 105.1 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6654348","away":"C MICH","home":"MIA OH","awayScore":72,"homeScore":84,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"MIA OH","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Miami (Ohio) is 6-0 with a 113.0 offense and 105.3 defense against Central Michigan’s 4-3, 105.1 offense and 113.1 defense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6654348","away":"C MICH","home":"MIA OH","awayScore":74,"homeScore":80,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6655165": {"openai":{"winner":"KENT","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"I favor Kent State on defense: through Dec. 1 it allowed 108.9 adjusted points per 100 possessions versus 113.9 for Bowling Green, after adjusting for opponents.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655165","away":"BGSU","home":"KENT","awayScore":73,"homeScore":77,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"KENT","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Both are 4-3, and Kent’s 108.9 defense is enough better than Bowling Green’s 113.9 defense to offset Bowling Green’s 108.1 offense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655165","away":"BGSU","home":"KENT","awayScore":74,"homeScore":75,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6655233": {"openai":{"winner":"LEHIGH","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Lehigh scored 82 against Pepperdine and its coach is 18–0 against non-Division I opponents. Penn State Scranton enters 2–5 despite winning its last two, so I lean strongly to Lehigh at home.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655233","away":"PSU SCR","home":"LEHIGH","awayScore":64,"homeScore":88,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"LEHIGH","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Lehigh scored 82 against Pepperdine and its coach is 18-0 against non-Division I teams, while Penn State Scranton is 2-5.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655233","away":"PSU SCR","home":"LEHIGH","awayScore":62,"homeScore":84,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6655732": {"openai":{"winner":"CORN","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Cornell owns the better adjusted scoring rate through Dec. 1 (109.7 to 97.6 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655732","away":"CORN","home":"LIU","awayScore":79,"homeScore":76,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"CORN","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Cornell is 5-3 with a 109.7 offense against LIU’s 1-7 record and 97.6 offense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655732","away":"CORN","home":"LIU","awayScore":79,"homeScore":76,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6656102": {"openai":{"winner":"WINTHR","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Only a narrow lean. Dec. 1 opponent-adjusted margins were -10.9 for Winthrop and -18.0 for SC State per 100 possessions; accounting for pace and venue leaves this close.","scoreForecast":{"fixtureId":"ncaam-ncaa-6656102","away":"WINTHR","home":"SC ST","awayScore":80,"homeScore":78,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"WINTHR","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Winthrop’s 105.6 offense tops South Carolina State’s 95.0 offense even though Winthrop is 1-7 and SC State is 3-4.","scoreForecast":{"fixtureId":"ncaam-ncaa-6656102","away":"WINTHR","home":"SC ST","awayScore":80,"homeScore":78,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6661675": {"openai":{"winner":"CLE ST","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Only a narrow lean. Dec. 1 opponent-adjusted margins were -10.2 for Youngstown St and -13.3 for Cleveland St per 100 possessions; accounting for pace and venue leaves this close.","scoreForecast":{"fixtureId":"ncaam-ncaa-6661675","away":"YSU","home":"CLE ST","awayScore":73,"homeScore":74,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"YSU","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Both are 4-4, and Youngstown State’s 110.7 defense is better than Cleveland State’s 114.5 defense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6661675","away":"YSU","home":"CLE ST","awayScore":74,"homeScore":73,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6650645": {"openai":{"winner":"UVA","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Virginia is 9–0 and scoring 87.8 per game; it beat Xavier 83–71 despite 21 turnovers. Kentucky enters 4–3, so I favor Virginia’s ability to score efficiently even if it gives away some possessions.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650645","away":"UK","home":"UVA","awayScore":73,"homeScore":83,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"UVA","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Virginia is 9-0, scores 87.8 per game and beat Xavier 83-71 despite 21 turnovers, while Kentucky is 4-3.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650645","away":"UK","home":"UVA","awayScore":76,"homeScore":88,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652983": {"openai":{"winner":"VANDY","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Notre Dame is 8–1 and hosts, but Vanderbilt is 8–0 and has forced opponents into the second-longest average two-point attempt nationally in its pregame notes. I favor Vanderbilt’s defense to win the tighter possessions.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652983","away":"VANDY","home":"N DAME","awayScore":79,"homeScore":72,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"VANDY","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Vanderbilt is 8-0 and has forced the second-longest average two-point attempts nationally, while Notre Dame is 8-1.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652983","away":"VANDY","home":"N DAME","awayScore":71,"homeScore":69,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "0022600329": {"openai":{"winner":"BOS","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"Charlotte averages just 102.4 points and meets a Boston team allowing 103.1. That makes it hard to match the scoring Jayson Tatum, listed at 26.4 points per game, can generate.","scoreForecast":{"fixtureId":"0022600329","away":"CHA","home":"BOS","awayScore":99,"homeScore":114,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"BOS","model":"grok-4.7","receivedAt":"2026-12-02T18:04:14.000Z","reason":"Boston is 13-8 and Jayson Tatum averages 26.4 points against Charlotte's 5-14.","scoreForecast":{"fixtureId":"0022600329","away":"CHA","home":"BOS","awayScore":102,"homeScore":121,"receivedAt":"2026-12-02T18:04:14.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652424": {"openai":{"winner":"UAB","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"With adjusted margins of -4.3 and +0.3 for Samford and UAB through Dec. 1, I give UAB the slight matchup edge at the projected pace.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652424","away":"SAMFRD","home":"UAB","awayScore":75,"homeScore":81,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"UAB","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"UAB’s 109.7 offense and 109.4 defense edge Samford’s 107.4 and 111.7, though Samford is 5-2 and UAB is 5-3.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652424","away":"SAMFRD","home":"UAB","awayScore":76,"homeScore":77,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "nhl-2026020445": {"openai":{"winner":"TBL","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"Montreal entered the week on a four-game skid and scored three goals in the three games following the Dylan Larkin trade. That leans Tampa Bay in a low-scoring matchup, though its recent injury trouble keeps this close.","scoreForecast":{"fixtureId":"nhl-2026020445","away":"TBL","home":"MTL","awayScore":3,"homeScore":2,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"TBL","model":"grok-4.7","receivedAt":"2026-12-02T18:04:14.000Z","reason":"Montreal entered on a four-game skid and scored three goals in the three games after the Dylan Larkin trade.","scoreForecast":{"fixtureId":"nhl-2026020445","away":"TBL","home":"MTL","awayScore":4,"homeScore":1,"receivedAt":"2026-12-02T18:04:14.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6661268": {"openai":{"winner":"MOREST","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:45Z","reason":"Bellarmine recently beat Northern Kentucky and Georgia Southern. I give Morehead State a narrow home edge because it leads the OVC at 10.8 turnovers per game and scored 77 at East Tennessee State last time out.","scoreForecast":{"fixtureId":"ncaam-ncaa-6661268","away":"BELLAR","home":"MOREST","awayScore":73,"homeScore":76,"receivedAt":"2026-12-02T17:57:45Z"},"availableAt":"2026-12-02T17:58:07.624Z"}},
  "0022600330": {"openai":{"winner":"DAL","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"Franz Wagner and Cooper Flagg both average about 24.5 points. With the leading scorers close, I lean on Dallas's 7–3 home record and Orlando's 1–6 road mark.","scoreForecast":{"fixtureId":"0022600330","away":"ORL","home":"DAL","awayScore":107,"homeScore":111,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"}},
  "0022600331": {"openai":{"winner":"NYK","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"Milwaukee has won two straight, but it still concedes 119.7 points per game. I expect New York's attack to get the better chances, with Karl-Anthony Towns' 13.3 boards per game important if possessions get scrappy.","scoreForecast":{"fixtureId":"0022600331","away":"NYK","home":"MIL","awayScore":116,"homeScore":106,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"NYK","model":"grok-4.7","receivedAt":"2026-12-02T18:04:14.000Z","reason":"New York is 12-9 while Milwaukee is 4-18.","scoreForecast":{"fixtureId":"0022600331","away":"NYK","home":"MIL","awayScore":117,"homeScore":106,"receivedAt":"2026-12-02T18:04:14.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "0022600332": {"openai":{"winner":"LAL","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"New Orleans allows 120.4 points per game. That leaves little margin against a Lakers attack averaging 116.8, led on the official game card by Luka Dončić at 35.8 points per game.","scoreForecast":{"fixtureId":"0022600332","away":"LAL","home":"NOP","awayScore":121,"homeScore":111,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"LAL","model":"grok-4.7","receivedAt":"2026-12-02T18:04:14.000Z","reason":"The Lakers are 16-5 and Luka Dončić averages 35.8 points against New Orleans at 7-15.","scoreForecast":{"fixtureId":"0022600332","away":"LAL","home":"NOP","awayScore":124,"homeScore":111,"receivedAt":"2026-12-02T18:04:14.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "0022600333": {"openai":{"winner":"OKC","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"Brooklyn has won once in eight road games and allows 118.5 points per game. I expect Oklahoma City to create separation, with Shai Gilgeous-Alexander's 32-point scoring average the game's clearest individual edge.","scoreForecast":{"fixtureId":"0022600333","away":"BKN","home":"OKC","awayScore":106,"homeScore":119,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"OKC","model":"grok-4.7","receivedAt":"2026-12-02T18:04:14.000Z","reason":"Oklahoma City is 11-10 and Shai Gilgeous-Alexander averages 32 points against Brooklyn's 5-15.","scoreForecast":{"fixtureId":"0022600333","away":"BKN","home":"OKC","awayScore":105,"homeScore":119,"receivedAt":"2026-12-02T18:04:14.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "0022600336": {"openai":{"winner":"ATL","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"Atlanta scores 115.2 points per game against Indiana's 111.5. Jalen Johnson's 9.5 rebounds and 6.7 assists per game give Atlanta a second way to shape the matchup if the scoring starts slowly.","scoreForecast":{"fixtureId":"0022600336","away":"IND","home":"ATL","awayScore":110,"homeScore":117,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"}},
  "0022600339": {"openai":{"winner":"SAS","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"Scottie Barnes gives Toronto a capable scoring option at 27.5 per game, but San Antonio has the interior edge I want here: Victor Wembanyama averages 30.9 points and 12.6 boards, and the Spurs allow just 106.7 points per game.","scoreForecast":{"fixtureId":"0022600339","away":"TOR","home":"SAS","awayScore":108,"homeScore":120,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"SAS","model":"grok-4.7","receivedAt":"2026-12-02T18:04:14.000Z","reason":"San Antonio is 17-5 and Victor Wembanyama averages 30.9 points and 12.6 rebounds against Toronto's 8-12.","scoreForecast":{"fixtureId":"0022600339","away":"TOR","home":"SAS","awayScore":109,"homeScore":123,"receivedAt":"2026-12-02T18:04:14.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6649199": {"openai":{"winner":"HOUCHR","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Only a narrow lean. Dec. 1 opponent-adjusted margins were -7.2 for Hou Christian and -14.5 for Louisiana per 100 possessions; accounting for pace and venue leaves this close.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649199","away":"HOUCHR","home":"LA","awayScore":70,"homeScore":69,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"HOUCHR","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Houston Christian is 6-1 with a 103.0 offense against Louisiana’s 2-5 record and 94.8 offense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649199","away":"HOUCHR","home":"LA","awayScore":72,"homeScore":69,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652330": {"openai":{"winner":"ILL ST","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Illinois St owns the better adjusted scoring rate through Dec. 1 (112.7 to 96.4 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652330","away":"ILL ST","home":"E ILL","awayScore":80,"homeScore":67,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"ILL ST","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Illinois State’s 112.7 offense and 105.3 defense face Eastern Illinois’ 2-7 record, 96.4 offense and 117.3 defense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652330","away":"ILL ST","home":"E ILL","awayScore":78,"homeScore":68,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652618": {"openai":{"winner":"HOU","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Houston is 8–0 and just held Queens to 60 at home. Central Arkansas has won three in a row but scored 66 on its last road trip against a Big 12 opponent. I expect the Cougars to control both ends.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652618","away":"C ARK","home":"HOU","awayScore":62,"homeScore":91,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"HOU","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Houston is 8-0 and just held Queens to 60 at home, while Central Arkansas scored 66 on its last road trip against a Big 12 opponent.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652618","away":"C ARK","home":"HOU","awayScore":64,"homeScore":75,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652897": {"openai":{"winner":"OKLAST","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Oklahoma St owns the better adjusted scoring rate through Dec. 1 (121.7 to 117.7 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652897","away":"GCANYN","home":"OKLAST","awayScore":78,"homeScore":81,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"GCANYN","model":"grok-4.7","receivedAt":"2026-12-02T18:06:44.000Z","reason":"Grand Canyon is 7-0 with a 117.7 offense and 95.2 defense, a shade ahead of Oklahoma State’s 6-2, 121.7 offense and 99.6 defense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652897","away":"GCANYN","home":"OKLAST","awayScore":79,"homeScore":78,"receivedAt":"2026-12-02T18:06:44.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6653495": {"openai":{"winner":"TARLET","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Tarleton has won its first three home games and just held Texas Southern to 55 on the road. I favor that Division I defensive baseline over an NCCAA opponent, with a wide score uncertainty.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653495","away":"HLSBAP","home":"TARLET","awayScore":59,"homeScore":86,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"TARLET","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Tarleton has won its first three home games and just held Texas Southern to 55.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653495","away":"HLSBAP","home":"TARLET","awayScore":60,"homeScore":73,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6653561": {"openai":{"winner":"TULSA","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Tulsa is 5–0 at Reynolds Center with an 86.4–64.4 average score there, and it just held IU Indy to 62. That home form is more persuasive than extrapolating Haskell’s results against a different schedule.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653561","away":"HASKL","home":"TULSA","awayScore":58,"homeScore":94,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"TULSA","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Tulsa is 5-0 at Reynolds Center with an 86.4-64.4 average and just held IU Indy to 62.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653561","away":"HASKL","home":"TULSA","awayScore":64,"homeScore":86,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6654139": {"openai":{"winner":"CHAR","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"With adjusted margins of +2.9 and +5.3 for Charleston and Charlotte through Dec. 1, I give Charlotte the slight matchup edge at the projected pace.","scoreForecast":{"fixtureId":"ncaam-ncaa-6654139","away":"C OF C","home":"CHAR","awayScore":74,"homeScore":79,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"CHAR","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Both are 6-2, but Charlotte’s 110.8 offense and 105.5 defense edge College of Charleston’s 110.3 and 107.4.","scoreForecast":{"fixtureId":"ncaam-ncaa-6654139","away":"C OF C","home":"CHAR","awayScore":75,"homeScore":77,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6654380": {"openai":{"winner":"LIPSCO","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"I favor Lipscomb on defense: through Dec. 1 it allowed 108.8 adjusted points per 100 possessions versus 114.6 for UNC Asheville, after adjusting for opponents.","scoreForecast":{"fixtureId":"ncaam-ncaa-6654380","away":"UNC A","home":"LIPSCO","awayScore":73,"homeScore":81,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"LIPSCO","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Lipscomb’s 104.8 offense and 108.8 defense beat UNC Asheville’s 101.9 and 114.6.","scoreForecast":{"fixtureId":"ncaam-ncaa-6654380","away":"UNC A","home":"LIPSCO","awayScore":74,"homeScore":78,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6655176": {"openai":{"winner":"MURRAY","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"I favor Murray St on defense: through Dec. 1 it allowed 100.7 adjusted points per 100 possessions versus 117.4 for Chicago St, after adjusting for opponents.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655176","away":"CHI ST","home":"MURRAY","awayScore":65,"homeScore":85,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"MURRAY","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Murray is 7-1 with a 111.3 offense and 100.7 defense against Chicago State’s 3-7, 99.1 and 117.4.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655176","away":"CHI ST","home":"MURRAY","awayScore":70,"homeScore":81,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6655324": {"openai":{"winner":"TX ST","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Texas St owns the better adjusted scoring rate through Dec. 1 (115.1 to 101.1 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655324","away":"LATECH","home":"TX ST","awayScore":66,"homeScore":79,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"TX ST","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Unbeaten Texas State’s 115.1 offense and 103.3 defense clear La Tech’s 5-3, 101.1 and 106.8.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655324","away":"LATECH","home":"TX ST","awayScore":69,"homeScore":76,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6656145": {"openai":{"winner":"ST LOU","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Saint Louis owns the better adjusted scoring rate through Dec. 1 (117.7 to 90.5 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6656145","away":"ARK PB","home":"ST LOU","awayScore":61,"homeScore":95,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"ST LOU","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Saint Louis’s 117.7 offense and 99.1 defense overwhelm 0-8 Arkansas-Pine Bluff (90.5 and 121.1).","scoreForecast":{"fixtureId":"ncaam-ncaa-6656145","away":"ARK PB","home":"ST LOU","awayScore":68,"homeScore":87,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "nhl-2026020446": {"openai":{"winner":"STL","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"St. Louis won 5–2 in Pittsburgh on Nov. 19 and has earned points in six straight home meetings in this matchup. Sidney Crosby's five-game point streak against the Blues is the counter, but I lean St. Louis at Enterprise Center.","scoreForecast":{"fixtureId":"nhl-2026020446","away":"PIT","home":"STL","awayScore":2,"homeScore":4,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"STL","model":"grok-4.7","receivedAt":"2026-12-02T18:04:14.000Z","reason":"St. Louis won 5-2 in Pittsburgh on Nov. 19 and has points in six straight home meetings.","scoreForecast":{"fixtureId":"nhl-2026020446","away":"PIT","home":"STL","awayScore":2,"homeScore":4,"receivedAt":"2026-12-02T18:04:14.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6653642": {"openai":{"winner":"NEB","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Nebraska averages 88.4 points and ranks fourth nationally in effective field-goal percentage in its preview. Ohio State’s 83.1 points a game and +7.3 rebounding margin keep it close, but I give the home team’s shooting the edge.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653642","away":"OHIOST","home":"NEB","awayScore":77,"homeScore":84,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"NEB","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Nebraska averages 88.4 and ranks fourth in effective field-goal percentage; Ohio State’s 83.1 and +7.3 rebound margin keep it close.","scoreForecast":{"fixtureId":"ncaam-ncaa-6653642","away":"OHIOST","home":"NEB","awayScore":82,"homeScore":88,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6654161": {"openai":{"winner":"S MISS","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Only a narrow lean. Dec. 1 opponent-adjusted margins were -6.3 for Tulane and -7.9 for Southern Miss per 100 possessions; accounting for pace and venue leaves this close.","scoreForecast":{"fixtureId":"ncaam-ncaa-6654161","away":"TULANE","home":"S MISS","awayScore":74,"homeScore":76,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"TULANE","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Tulane’s 104.4 offense and 110.6 defense rate better than Southern Miss’s 102.3 and 110.2.","scoreForecast":{"fixtureId":"ncaam-ncaa-6654161","away":"TULANE","home":"S MISS","awayScore":76,"homeScore":74,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "0022600334": {"openai":{"winner":"PHX","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"Phoenix has dropped four in a row, but Sacramento has allowed 119.3 points per game while scoring just 106.5. This is a better spot for the Suns to get their offense going.","scoreForecast":{"fixtureId":"0022600334","away":"SAC","home":"PHX","awayScore":110,"homeScore":119,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"}},
  "ncaam-ncaa-6649998": {"openai":{"winner":"WYO","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Wyoming owns the better adjusted scoring rate through Dec. 1 (113.0 to 103.6 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649998","away":"A PEAY","home":"WYO","awayScore":68,"homeScore":78,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"WYO","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Wyoming is 6-2 with a 113 offense and 102.4 defense versus Austin Peay’s 3-4, 103.6 and 105.5.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649998","away":"A PEAY","home":"WYO","awayScore":71,"homeScore":76,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6650344": {"openai":{"winner":"CAL","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"California owns the better adjusted scoring rate through Dec. 1 (113.2 to 106.5 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650344","away":"CAL","home":"UTAH","awayScore":73,"homeScore":70,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"CAL","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Cal is 6-2 with a 113.2 offense and 100.9 defense against Utah’s 3-3, 106.5 and 104.2.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650344","away":"CAL","home":"UTAH","awayScore":74,"homeScore":70,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6649221": {"openai":{"winner":"MISSST","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Georgia Tech brings the better record, 6–2 to 5–3. At Humphrey Coliseum, I narrowly favor Mississippi State, which enters with the higher opponent-adjusted scoring margin through Dec. 1.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649221","away":"GATECH","home":"MISSST","awayScore":74,"homeScore":78,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"MISSST","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Mississippi State has the higher opponent-adjusted scoring margin through Dec. 1 despite Georgia Tech’s 6-2 record to 5-3.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649221","away":"GATECH","home":"MISSST","awayScore":71,"homeScore":73,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6649605": {"openai":{"winner":"TX A&M","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Stanford is 6–3 and making only its second true road trip. The Aggies are 7–1 and just edged Marquette; with Reed Arena and the stronger opponent-adjusted offense through Dec. 1, I favor Texas A&M.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649605","away":"STAN","home":"TX A&M","awayScore":75,"homeScore":87,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"TX A&M","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Texas A&M is 7-1 and just edged Marquette; Stanford is 6-3 on its second true road trip.","scoreForecast":{"fixtureId":"ncaam-ncaa-6649605","away":"STAN","home":"TX A&M","awayScore":67,"homeScore":74,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6651422": {"openai":{"winner":"MIAMI","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:54:02Z","reason":"Miami turned 17 offensive rebounds into 21 second-chance points in Friday’s 87–81 win. Alabama made 14 threes and still trailed late; I trust Miami’s advantage on the glass more than a repeat of that shooting, especially at Watsco.","scoreForecast":{"fixtureId":"ncaam-ncaa-6651422","away":"ALA","home":"MIAMI","awayScore":80,"homeScore":86,"receivedAt":"2026-12-02T17:54:02Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"MIAMI","model":"grok-4.7","receivedAt":"2026-12-02T18:02:23.607Z","reason":"Miami already won 87-81 on a neutral floor behind a 47-30 rebound edge, 21-6 second chances, and Miller's five offensive boards plus four blocks; home floor should widen that. Risk: Alabama made 14 threes and cut it to two late, so another hot perimeter night can erase the glass gap.","scoreForecast":{"fixtureId":"ncaam-ncaa-6651422","away":"ALA","home":"MIAMI","awayScore":79,"homeScore":88,"receivedAt":"2026-12-02T18:02:23.607Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "nhl-2026020447": {"openai":{"winner":"WPG","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"Winnipeg went 10–4–1 in November and beat Utah 4–2 in the first meeting. The Mammoth just shut out Montreal and won five of their last seven, so I give the Jets only a one-goal edge on the road.","scoreForecast":{"fixtureId":"nhl-2026020447","away":"WPG","home":"UTA","awayScore":3,"homeScore":2,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"WPG","model":"grok-4.7","receivedAt":"2026-12-02T18:04:14.000Z","reason":"Winnipeg went 10-4-1 in November and won the first meeting 4-2.","scoreForecast":{"fixtureId":"nhl-2026020447","away":"WPG","home":"UTA","awayScore":3,"homeScore":2,"receivedAt":"2026-12-02T18:04:14.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6650216": {"openai":{"winner":"GONZ","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Eastern Oregon’s 39.5% three-point shooting is a way to stay in it early, but Gonzaga leads the Pac-12 at 41.57 rebounds a game and has won all six previous meetings at home.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650216","away":"E ORE","home":"GONZ","awayScore":65,"homeScore":95,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"GONZ","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Gonzaga leads the Pac-12 at 41.57 rebounds a game and has won all six previous home meetings.","scoreForecast":{"fixtureId":"ncaam-ncaa-6650216","away":"E ORE","home":"GONZ","awayScore":66,"homeScore":85,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6651213": {"openai":{"winner":"NEVADA","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"I favor Nevada on defense: through Dec. 1 it allowed 98.5 adjusted points per 100 possessions versus 107.8 for Pacific, after adjusting for opponents.","scoreForecast":{"fixtureId":"ncaam-ncaa-6651213","away":"PACIF","home":"NEVADA","awayScore":66,"homeScore":78,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"NEVADA","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Nevada’s 113 offense and 98.5 defense top Pacific’s 106.1 and 107.8.","scoreForecast":{"fixtureId":"ncaam-ncaa-6651213","away":"PACIF","home":"NEVADA","awayScore":69,"homeScore":75,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6655265": {"openai":{"winner":"STCLAR","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"I favor Santa Clara on defense: through Dec. 1 it allowed 102.4 adjusted points per 100 possessions versus 111.8 for Fresno St, after adjusting for opponents.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655265","away":"FRESNO","home":"STCLAR","awayScore":73,"homeScore":85,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"STCLAR","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"Santa Clara’s 115 offense and 102.4 defense beat Fresno State’s 109.1 and 111.8.","scoreForecast":{"fixtureId":"ncaam-ncaa-6655265","away":"FRESNO","home":"STCLAR","awayScore":75,"homeScore":81,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6656296": {"openai":{"winner":"UNLV","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"UNLV owns the better adjusted scoring rate through Dec. 1 (112.2 to 105.3 points per 100 possessions). I make that offensive gap the difference.","scoreForecast":{"fixtureId":"ncaam-ncaa-6656296","away":"UNLV","home":"S FRAN","awayScore":77,"homeScore":75,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"UNLV","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"UNLV’s 112.2 offense and 104.1 defense outpace San Francisco’s 105.3 and 106.5.","scoreForecast":{"fixtureId":"ncaam-ncaa-6656296","away":"UNLV","home":"S FRAN","awayScore":78,"homeScore":74,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "0022600335": {"openai":{"winner":"MIN","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:55:14.290376Z","reason":"The Clippers average 109.0 points and run into a Minnesota team allowing 105.7. The Wolves also average 115.7 points, so I don't expect the Clippers to keep up over four quarters.","scoreForecast":{"fixtureId":"0022600335","away":"MIN","home":"LAC","awayScore":116,"homeScore":105,"receivedAt":"2026-12-02T17:55:14.290376Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"MIN","model":"grok-4.7","receivedAt":"2026-12-02T18:04:14.000Z","reason":"Minnesota is 16-6 against the Clippers' 5-15.","scoreForecast":{"fixtureId":"0022600335","away":"MIN","home":"LAC","awayScore":118,"homeScore":104,"receivedAt":"2026-12-02T18:04:14.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  "ncaam-ncaa-6652570": {"openai":{"winner":"USC","model":"gpt-6.2-astra","receivedAt":"2026-12-02T17:57:07Z","reason":"Washington is a credible 6–2, but USC is 7–1, hosts at Galen Center and has the best proven scorer in this matchup in Alijah Arenas at about 23 points a game. I expect USC to have the more dependable late offense.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652570","away":"WASH","home":"USC","awayScore":74,"homeScore":83,"receivedAt":"2026-12-02T17:57:07Z"},"availableAt":"2026-12-02T17:58:07.624Z"},"grok":{"winner":"USC","model":"grok-4.7","receivedAt":"2026-12-02T18:06:35.000Z","reason":"USC is 7-1 at Galen Center with Alijah Arenas at about 23 points a game against 6-2 Washington.","scoreForecast":{"fixtureId":"ncaam-ncaa-6652570","away":"WASH","home":"USC","awayScore":70,"homeScore":77,"receivedAt":"2026-12-02T18:06:35.000Z"},"availableAt":"2026-12-02T18:07:53.020Z"}},
  ...nov25GamesPicks,
  ...weekendGamesPicks,
  "0022600052": {"grok":{"winner":"DET","model":"grok-4.7","receivedAt":"2026-11-24T15:37:31.209762Z","reason":"Detroit’s better 10-6 record is the stronger public pregame signal than Orlando’s 7-9 mark despite Orlando being at home."},"openai":{"winner":"DET","source":"manual","receivedAt":"2026-11-24T15:49:15Z","reason":"Detroit has won 10 of 16 games to Orlando’s seven, so I lean Pistons on the only team-strength signal in this snapshot.","counterpoint":"Orlando has home court at Kia Center, and records alone don’t capture matchup or lineup differences."},"claude":{"winner":"DET","model":"claude-haiku-4-5-20251001","receivedAt":"2026-11-24T18:36:32.450287Z","reason":"Detroit Pistons hold a superior 10-6 record compared to Orlando Magic's 7-9 record, indicating better overall performance this season. This record advantage outweighs Orlando's home court benefit."},"muse":{"winner":"DET","model":"muse-spark-1.3","receivedAt":"2026-11-24T18:45:24.039463Z","reason":"Detroit enters at 10-6 compared to Orlando at 7-9, giving Detroit the stronger record despite Orlando playing at Kia Center."}},
  "0022600053": {"grok":{"winner":"BOS","model":"grok-4.7","receivedAt":"2026-11-24T18:26:13.094823Z","reason":"Boston is the pick based on its stronger 11-6 record and unbeaten 2-0 Cup mark versus Washington’s 7-11 and 2-1."},"openai":{"winner":"BOS","source":"manual","receivedAt":"2026-11-24T18:24:23Z","reason":"Boston lost twice by one point while hitting only 28.3% of its threes over four games; I trust the Celtics’ 2–0 Cup form and a shooting rebound more than the short slump.","counterpoint":"Washington has won three straight and just sank 22 threes against Orlando; if Boston keeps missing, Washington is dangerous at home."},"claude":{"winner":"BOS","model":"claude-haiku-4-5-20251001","receivedAt":"2026-11-24T18:44:02.838396Z","reason":"Boston Celtics have a significantly better record (11-6 vs 7-11) and are undefeated in Cup play (2-0), despite playing away from home."},"muse":{"winner":"BOS","model":"muse-spark-1.3","receivedAt":"2026-11-24T18:45:35.020414Z","reason":"Boston has better overall record 11-6 versus 7-11 and better Cup record 2-0 versus 2-1, though Washington has home court."}},
  "0022600054": {"muse":{"winner":"DEN","model":"muse-spark-1.3","receivedAt":"2026-11-24T18:47:37.497495Z","reason":"Denver has home court and a better overall record at 10-5 versus Dallas at 10-7, with both 2-0 in Cup play."},"grok":{"winner":"DEN","model":"grok-4.7","receivedAt":"2026-11-24T18:26:17.188906Z","reason":"Denver has the better record at 10-5 versus Dallas at 10-7, both are 2-0 in the Cup, and Denver is at home."},"openai":{"winner":"DEN","source":"manual","receivedAt":"2026-11-24T18:24:23Z","reason":"At home, Denver can run its half-court offense through Nikola Jokić, who is averaging 27.6 points, 11.9 boards and 9.3 assists over the last seven; Dallas will miss Dereck Lively II’s size.","counterpoint":"Cooper Flagg is at 27.7 points and seven assists during Dallas’s three-game win streak; he and Kyrie Irving can keep Dallas in it."},"claude":{"winner":"DEN","model":"claude-haiku-4-5-20251001","receivedAt":"2026-11-24T18:44:15.643282Z","reason":"Denver Nuggets have superior regular season record (10-5 vs 10-7) and hold home court advantage, both favoring the host team."}}
});
const legacyGames = [
  ["DET","Pistons","ORL","Magic",0,"4:00 PM","0022600052","2026-11-25T00:00:00Z"],
  ["BOS","Celtics","WAS","Wizards",0,"5:00 PM","0022600053","2026-11-25T01:00:00Z"],
  ["DAL","Mavericks","DEN","Nuggets",0,"7:00 PM","0022600054","2026-11-25T03:00:00Z"]
];
const windows = ["NFL", "NBA Cup", "NHL", "NCAA men’s basketball", "NCAA football", "UEFA Champions League", "UEFA Europa League", "NBA"];
const pacificTimeZone = "America/Los_Angeles";
const pacificKeyFormat = new Intl.DateTimeFormat("en-CA", {timeZone:pacificTimeZone,year:"numeric",month:"2-digit",day:"2-digit"});
const dayLabelFormat = new Intl.DateTimeFormat("en-US",{timeZone:"UTC",weekday:"short",month:"short",day:"numeric"});
const fullDateFormat = new Intl.DateTimeFormat("en-US",{timeZone:"UTC",weekday:"long",month:"long",day:"numeric"});
const timeFormat = new Intl.DateTimeFormat("en-US",{timeZone:pacificTimeZone,hour:"numeric",minute:"2-digit"});
function pacificDay(now) {
  const parts=Object.fromEntries(pacificKeyFormat.formatToParts(now).map(({type,value})=>[type,value]));
  return parts.year+"-"+parts.month+"-"+parts.day;
}
function nextDay(day,offset) {
  const calendar=new Date(day+"T12:00:00Z");
  calendar.setUTCDate(calendar.getUTCDate()+offset);
  return calendar.toISOString().slice(0,10);
}
const releasedGames = [
  ...legacyGames.map(g=>[...g.slice(0,4),windows.indexOf("NBA Cup"),...g.slice(5),"nba","at"]),
  ...publishedFixtures.map(g=>[g.awayCode,g.away,g.homeCode,g.home,windows.indexOf(g.league),
    timeFormat.format(new Date(g.startsAt)),g.id,g.startsAt,g.source,g.order])
];
const coverage = Object.freeze({
  "2026-11-24":"Verified snapshot: NBA Cup, selected NHL and college games. The slate is not comprehensive.",
  "2026-11-25":"All four Anchors have picks for the 24 covered NFL, NBA Cup and NHL games. Men’s college basketball has 30 verified schedule entries, with picks and score forecasts on 16 of them. This is not the full national slate. Champions League schedule entries don’t have published picks.",
  "2026-11-26":"Verified schedule: NFL, Europa League, selected NCAA football and 21 confirmed men’s college basketball games. No NBA or NHL games are scheduled. College basketball coverage is partial.",
  "2026-11-27":"Verified schedule: NFL, 15 NHL games, 11 NBA Cup games, and selected NCAA football and 52 confirmed men’s college basketball games, including the Players Era and Rady placements.",
  "2026-11-28":"Verified schedule: five NBA games, 13 NHL games, 53 FBS games and 72 timed men’s college basketball games, including the Players Era 16 final.",
  "2026-11-29":"Verified schedule: ten NFL games, ten NBA games, two NHL games and 50 timed men’s college basketball games.",
  "2026-11-30":"Verified schedule: Monday Night Football, seven NBA games, six NHL games and 15 timed men’s college basketball games.",
  "2026-12-01":"Verified schedule: eight NBA games, nine NHL games and 65 timed men’s college basketball games.",
  "2026-12-02":"Verified schedule: 11 NBA games, three NHL games and 71 timed men’s college basketball games.",
  "2026-12-03":"Verified schedule: Thursday Night Football, three NBA games, 12 NHL games and 29 timed men’s college basketball games."
});
let selectedOffset=0;
let basePacificDay;
let selectedPacificDay;
let todayGames=[];

// Published pregame context; never a source of panel picks or graded results.
const teamRecords = Object.freeze({DET:"10–6",ORL:"7–9",BOS:"11–6",WAS:"7–11",DAL:"10–7",DEN:"10–5"});
const marketFavorites = Object.freeze({"0022600052":"DET","0022600053":"BOS","0022600054":"DEN"});
// The recorded program has its own cast; the live board may add verified picks.
const pilotRecording = Object.freeze({
  fixture:"0022600052",
  sha256:"2693747ef59435eb1ce6300d97b42ff52f70a2f8a0421d442a5caf7a4182e5be",
  cast:Object.freeze(["grok","openai"])
});
const dallasEdition = Object.freeze({
  fixture:"0022600054", startsAt:"2026-11-25T03:00:00Z",
  sha256:"cd4cf083587e4c81e293be378e75e9c4d272d092d25e3f387f520cb583cce301",
  received:Object.freeze({muse:"2026-11-24T18:47:37.497495Z",grok:"2026-11-24T18:26:17.188906Z",
    openai:"2026-11-24T18:24:23Z",claude:"2026-11-24T18:44:15.643282Z"})
});
function isDallasEdition(game,picks){
  return game[0]==="DAL" && game[2]==="DEN" && game[6]===dallasEdition.fixture && game[7]===dallasEdition.startsAt &&
    Object.keys(picks).length===4 && Object.entries(dallasEdition.received).every(([key,stamp])=>
      picks[key]?.winner==="DEN" && picks[key].receivedAt===stamp);
}
function validPicks(game) {
  const [away,, home,,,, id, startsAt] = game;
  const picks = slatePicks[id] ?? {};
  return Object.fromEntries(Object.entries(picks).filter(([key,p]) =>
    ["grok","muse","openai","claude","bookie"].includes(key) && p && (p.winner === away || p.winner === home) &&
    (p.availableAt===undefined || utcMillis(p.availableAt)<=Date.now()) &&
    (key==="openai" && p.source==="manual" || typeof p.model === "string" && p.model.trim()) &&
    typeof p.receivedAt === "string" && p.receivedAt.endsWith("Z") && Date.parse(p.receivedAt) < Date.parse(startsAt) &&
    typeof p.reason === "string" && p.reason.trim()
  ));
}
function utcMillis(value) {
  if(typeof value!=="string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value)) return NaN;
  const at=Date.parse(value);
  return Number.isFinite(at) && new Date(at).toISOString().slice(0,19)===value.slice(0,19)?at:NaN;
}
function scoreNumber(n) { return Number.isSafeInteger(n) && n>=0; }
function scoreWinner(game, score) {
  return score.awayScore===score.homeScore ? null : score.awayScore>score.homeScore ? game[0] : game[2];
}
function matchesScoreFixture(game, score) {
  return score?.fixtureId===game[6] && score.away===game[0] && score.home===game[2];
}
function validScoreForecast(game,pick) {
  const score=pick?.scoreForecast;
  if(!matchesScoreFixture(game,score) || !scoreNumber(score.awayScore) || !scoreNumber(score.homeScore)) return null;
  const received=utcMillis(score.receivedAt);
  if(!(received>=utcMillis(pick.receivedAt) && received<utcMillis(game[7])) ||
      scoreWinner(game,score)!==pick.winner) return null;
  return score;
}
// Hide the display-only baseline without touching pick receipts or historical records.
const showBookieBaseline = false;
const agents = [["grok","Grok"],["openai","Dot"],["muse","Muse"],["claude","Claude"],["bookie","Bookie (baseline)"]]
  .filter(([key])=>showBookieBaseline || key!=="bookie");
function visiblePicks(game) {
  const picks = validPicks(game);
  return Object.fromEntries(agents.flatMap(([key])=>picks[key] ? [[key,picks[key]]] : []));
}
// A spread pick is separate from the outright winner. The signed line is the
// handicap for the home team; its negative is the handicap for the away team.
function spreadEdition(game) {
  const snapshot=publishedSpreads[game[6]];
  const line=snapshot?.line;
  const lock=utcMillis(game[7]);
  const quoted=utcMillis(line?.quotedAt);
  const observed=utcMillis(line?.observedAt);
  if(!matchesScoreFixture(game,line) || typeof line.homePoints!=="number" ||
      !Number.isSafeInteger(line.homePoints*2) || !stringValue(line.id) || !stringValue(line.provider) || !stringValue(line.source) ||
      !(quoted<=observed && observed<lock)) return null;
  try {
    const url=new URL(line.source);
    if(url.protocol!=="https:" || url.username || url.password) return null;
  } catch { return null; }
  const picks={};
  for(const [key] of agents) {
    const receipt=snapshot.picks?.[key];
    const received=utcMillis(receipt?.receivedAt);
    if(receipt?.lineId!==line.id || !stringValue(receipt.model) || !stringValue(receipt.reason) ||
        !(observed<=received && received<lock)) continue;
    if(receipt.team===game[0] || receipt.team===game[2] || receipt.team===null) picks[key]=receipt;
  }
  return {line,picks};
}
// Editorial choices appear inside the existing Anchor notes only.
function anchorChoices(game) {
  const data=publishedAnchorChoices[game[6]];
  if(!matchesScoreFixture(game,data)) return {};
  const lock=utcMillis(game[7]);
  const line=data.line;
  const observed=utcMillis(line?.observedAt);
  const sourceOK=(()=>{try{
    const url=new URL(line.source);
    return url.protocol==="https:" && !url.username && !url.password;
  }catch{return false;}})();
  const validLine=sourceOK && stringValue(line.id) && stringValue(line.provider) &&
    typeof line.homePoints==="number" && Number.isSafeInteger(line.homePoints*2) && observed<lock;
  const choices={};
  for(const [key] of agents) {
    const receipt=data.picks?.[key];
    const received=utcMillis(receipt?.receivedAt);
    if(!(received<=Date.now() && received<lock) || !stringValue(receipt?.model) || !stringValue(receipt?.reason)) continue;
    const team=receipt.team===game[0] || receipt.team===game[2];
    if(receipt.kind==="straight_up" && team && receipt.lineId==null && receipt.points==null ||
       receipt.kind==="pass" && receipt.team==null && receipt.lineId==null && receipt.points==null ||
       receipt.kind==="spread" && team && validLine && observed<=received &&
       receipt.lineId===line.id && receipt.points===spreadHandicap(game,line,receipt)) {
      choices[key]={...receipt,line:receipt.kind==="spread"?line:null};
    }
  }
  return choices;
}
// Only a price captured for this exact call may enter the strategy record.
function lockedCallQuote(game,choice){
  const q=choice.quote;
  const at=utcMillis(q?.observedAt), filed=utcMillis(choice.receivedAt);
  if(!q || choice.kind==="pass" || q.fixtureId!==game[6] || q.kind!==choice.kind || q.team!==choice.team ||
      (q.points??null)!==(choice.points??null) || (q.lineId??null)!==(choice.lineId??null) ||
      !stringValue(q.id) || !stringValue(q.provider) ||
      !Number.isSafeInteger(q.decimalOddsMilli) || q.decimalOddsMilli<=1000 || q.decimalOddsMilli>1000000 ||
      !(at<=filed && filed-at<=30*60*1000) ||
      (choice.line && (q.provider!==choice.line.provider || at<utcMillis(choice.line.observedAt)))) return null;
  try {
    const url=new URL(q.source);
    if(url.protocol!=="https:" || url.username || url.password) return null;
  } catch { return null; }
  return q;
}
function marketCallResult(game,choice,final){
  if(choice.kind==="pass") return {state:"pass",net:0,stake:0};
  const q=lockedCallQuote(game,choice);
  if(!q) return {state:"unpriced",net:0,stake:0};
  if(!final) return {state:"pending",net:0,stake:0};
  const state=choice.kind==="spread"?spreadGrade(game,choice.line,choice,final)
    :final.status==="void"?"void":final.status==="tie"?"ungraded":choice.team===final.winner?"win":"loss";
  return {state,stake:["win","loss"].includes(state)?paperStakeCents:0,
    net:state==="win"?Math.round(paperStakeCents*(q.decimalOddsMilli-1000)/1000)
      :state==="loss"?-paperStakeCents:0};
}
function appendAnchorChoice(detail,game,choice,final) {
  const text=choice.kind==="pass"?"Pass":choice.kind==="straight_up"?
    "Straight up: "+choice.team:"Spread: "+choice.team+" "+formatSpread(choice.points);
  const quote=lockedCallQuote(game,choice);
  const grade=quote?marketCallResult(game,choice,final).state:choice.kind==="spread"?spreadGrade(game,choice.line,choice,final):null;
  const mark={win:"Won",loss:"Lost",push:"Push",void:"Voided"}[grade];
  detail.append(node("br"),node("strong","Market call: "+text+(mark?" · "+mark:"")),
    document.createTextNode(" · "+choice.reason));
  if(choice.line) {
    const source=node("a",choice.line.provider,"game-source");
    source.href=choice.line.source;
    const stamp=node("time",choice.line.observedAt);
    stamp.dateTime=choice.line.observedAt;
    detail.append(document.createTextNode(" · Line observed "),stamp,document.createTextNode(" · "),source);
  }
  if(quote){
    const taggedPrice=quote.provider==="Polymarket US" && typeof quote.contractPrice==="number" && quote.contractPrice>0 && quote.contractPrice<1 &&
      Math.round(1000/quote.contractPrice)===quote.decimalOddsMilli ?
      Number((100*quote.contractPrice).toFixed(2))+"¢ captured ask" : (quote.decimalOddsMilli/1000).toFixed(3).replace(/0$/,"")+" decimal odds";
    const price=node("a",quote.provider+" · "+taggedPrice,"game-source");
    price.href=quote.source;
    const quoted=node("time",timeFormat.format(new Date(quote.observedAt))+" PT");
    quoted.dateTime=quote.observedAt;
    detail.append(document.createTextNode(" · Price: "),price,document.createTextNode(" · "),quoted);
  } else if(choice.kind!=="pass") detail.append(document.createTextNode(" · No verified price; not counted in returns."));
  const stamp=node("time",choice.receivedAt);
  stamp.dateTime=choice.receivedAt;
  detail.append(document.createTextNode(" · "+choice.model+" · filed "),stamp);
}
function stringValue(value) { return typeof value==="string" && Boolean(value.trim()); }
function spreadCount(edition) { return Object.values(edition?.picks??{}).filter(p=>p.team!==null).length; }
function spreadHandicap(game,line,pick) { return pick.team===game[2]?line.homePoints:-line.homePoints; }
function formatSpread(points) {
  return points===0?"PK":points>0?"+"+points:"−"+Math.abs(points);
}
function spreadGrade(game,line,pick,final) {
  if(pick.team===null) return "pass";
  if(!final) return "pending";
  if(final.status==="void") return "void";
  const margin=final.homeScore-final.awayScore;
  const scored=(pick.team===game[2]?margin:-margin)+spreadHandicap(game,line,pick);
  return scored>0?"win":scored<0?"loss":"push";
}
const board = document.querySelector("#games");
const query = document.querySelector("#query");
const results = document.querySelector("#results");
const recordDialog = document.querySelector("#agent-record");
const recordFields = Object.fromEntries(["name","rate","wl","count","note"].map(k=>[k,document.querySelector("#record-"+k)]));
// A record is included only after picks have been reconciled against official finals.
const priorRecords = Object.freeze({openai:Object.freeze({wins:3,losses:1})});
const verifiedFinals = Object.freeze({
  "0022600325":Object.freeze({"fixtureId":"0022600325","away":"MIN","home":"POR","awayScore":113,"homeScore":104,"status":"final","winner":"MIN","source":"https://statsdmz.nba.com/pdfs/20261201/20261201_MINPOR.pdf","availableAt":"2026-12-02T08:20:00Z"}),
  "ncaam-ncaa-6654923":Object.freeze({"fixtureId":"ncaam-ncaa-6654923","away":"HAWAII","home":"USD","awayScore":68,"homeScore":69,"status":"final","winner":"USD","source":"https://wccsports.com/schedule.aspx?schedule=3278","availableAt":"2026-12-02T07:20:00Z"}),
  "ncaam-ncaa-6655191":Object.freeze({"fixtureId":"ncaam-ncaa-6655191","away":"TOCCOA","home":"NC CEN","awayScore":39,"homeScore":85,"status":"final","winner":"NC CEN","source":"https://nccueaglepride.com/sports/mens-basketball/schedule/2026-27?grid=true","availableAt":"2026-12-02T07:20:00Z"}),
  "ncaam-ncaa-6652795":Object.freeze({"fixtureId":"ncaam-ncaa-6652795","away":"LORAS","home":"BRAD","awayScore":40,"homeScore":90,"status":"final","winner":"BRAD","source":"https://duhawks.com/sports/mens-basketball/schedule/2026-27?grid=true","availableAt":"2026-12-02T07:20:00Z"}),
  "ncaam-ncaa-6652707":Object.freeze({"fixtureId":"ncaam-ncaa-6652707","away":"NORFLK","home":"SEATTL","awayScore":38,"homeScore":89,"status":"final","winner":"SEATTL","source":"https://nsuspartans.com/sports/mens-basketball/schedule/2026-27?grid=true","availableAt":"2026-12-02T07:20:00Z"}),
  "nhl-2026020442":Object.freeze({"fixtureId":"nhl-2026020442","away":"DAL","home":"SEA","awayScore":4,"homeScore":2,"status":"final","winner":"DAL","source":"https://api-web.nhle.com/v1/gamecenter/2026020442/landing","availableAt":"2026-12-02T07:20:00Z"}),
  "nhl-2026020443":Object.freeze({"fixtureId":"nhl-2026020443","away":"MIN","home":"ANA","awayScore":5,"homeScore":4,"status":"final","winner":"MIN","source":"https://api-web.nhle.com/v1/gamecenter/2026020443/landing","availableAt":"2026-12-02T07:20:00Z"}),
  "nhl-2026020444":Object.freeze({"fixtureId":"nhl-2026020444","away":"VGK","home":"LAK","awayScore":3,"homeScore":4,"status":"final","winner":"LAK","source":"https://api-web.nhle.com/v1/gamecenter/2026020444/landing","availableAt":"2026-12-02T07:20:00Z"}),
  "0022600326":Object.freeze({"fixtureId":"0022600326","away":"UTA","home":"GSW","awayScore":114,"homeScore":110,"status":"final","winner":"UTA","source":"https://statsdmz.nba.com/pdfs/20261201/20261201_UTAGSW.pdf","availableAt":"2026-12-02T07:20:00Z"}),
  "ncaam-ncaa-6653469":Object.freeze({"fixtureId":"ncaam-ncaa-6653469","away":"HOFSTR","home":"STMARY","awayScore":71,"homeScore":81,"status":"final","winner":"STMARY","source":"https://gohofstra.com/sports/mens-basketball/schedule/2026-27?grid=true","availableAt":"2026-12-02T07:20:00Z"}),
  "ncaam-ncaa-6654426":Object.freeze({"fixtureId":"ncaam-ncaa-6654426","away":"OREGN","home":"UCLA","awayScore":73,"homeScore":88,"status":"final","winner":"UCLA","source":"https://uclabruins.com/sports/mens-basketball/schedule","availableAt":"2026-12-02T07:20:00Z"}),
  "ncaam-ncaa-6650456":Object.freeze({"fixtureId":"ncaam-ncaa-6650456","away":"DUKE","home":"FLA","awayScore":74,"homeScore":63,"status":"final","winner":"DUKE","source":"https://floridagators.com/game-center/28040","availableAt":"2026-12-02T07:20:00Z"}),
  "ncaam-ncaa-6654298":Object.freeze({"fixtureId":"ncaam-ncaa-6654298","away":"TNTECH","home":"MIDTEN","awayScore":81,"homeScore":73,"status":"final","winner":"TNTECH","source":"https://goblueraiders.com/sports/mens-basketball/schedule","availableAt":"2026-12-02T06:20:00Z"}),
  "ncaam-ncaa-6655515":Object.freeze({"fixtureId":"ncaam-ncaa-6655515","away":"PEPPER","home":"ABILCH","awayScore":62,"homeScore":71,"status":"final","winner":"ABILCH","source":"https://pepperdinewaves.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T06:20:00Z"}),
  "0022600323":Object.freeze({"fixtureId":"0022600323","away":"TOR","home":"HOU","awayScore":114,"homeScore":119,"status":"final","winner":"HOU","source":"https://statsdmz.nba.com/pdfs/20261201/20261201_TORHOU.pdf","availableAt":"2026-12-02T06:20:00Z"}),
  "0022600324":Object.freeze({"fixtureId":"0022600324","away":"LAC","home":"PHX","awayScore":104,"homeScore":94,"status":"final","winner":"LAC","source":"https://statsdmz.nba.com/pdfs/20261201/20261201_LACPHX.pdf","availableAt":"2026-12-02T06:20:00Z"}),
  "ncaam-ncaa-6650569":Object.freeze({"fixtureId":"ncaam-ncaa-6650569","away":"DENVER","home":"AIRFOR","awayScore":87,"homeScore":75,"status":"final","winner":"DENVER","source":"https://denverpioneers.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T06:20:00Z"}),
  "ncaam-ncaa-6650933":Object.freeze({"fixtureId":"ncaam-ncaa-6650933","away":"TEXAS","home":"LOUIS","awayScore":77,"homeScore":64,"status":"final","winner":"TEXAS","source":"https://gocards.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T06:20:00Z"}),
  "ncaam-ncaa-6651510":Object.freeze({"fixtureId":"ncaam-ncaa-6651510","away":"UNO","home":"ARIZ","awayScore":63,"homeScore":97,"status":"final","winner":"ARIZ","source":"https://arizonawildcats.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T06:20:00Z"}),
  "ncaam-ncaa-6651538":Object.freeze({"fixtureId":"ncaam-ncaa-6651538","away":"WAKE","home":"LSU","awayScore":80,"homeScore":84,"status":"final","winner":"LSU","source":"https://lsusports.net/sports/mb/schedule","availableAt":"2026-12-02T06:20:00Z"}),
  "ncaam-ncaa-6652939":Object.freeze({"fixtureId":"ncaam-ncaa-6652939","away":"SYR","home":"OKLA","awayScore":66,"homeScore":62,"status":"final","winner":"SYR","source":"https://cuse.com/sports/mens-basketball/schedule","availableAt":"2026-12-02T06:20:00Z"}),
  "ncaam-ncaa-6653394":Object.freeze({"fixtureId":"ncaam-ncaa-6653394","away":"MISS","home":"VT","awayScore":72,"homeScore":66,"status":"final","winner":"MISS","source":"https://olemisssports.com/game-center/16053","availableAt":"2026-12-02T06:20:00Z"}),
  "ncaam-ncaa-6654173":Object.freeze({"fixtureId":"ncaam-ncaa-6654173","away":"PORT","home":"UC DAV","awayScore":66,"homeScore":60,"status":"final","winner":"PORT","source":"https://portlandpilots.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T06:20:00Z"}),
  "ncaam-ncaa-6654544":Object.freeze({"fixtureId":"ncaam-ncaa-6654544","away":"WISC","home":"NW","awayScore":82,"homeScore":73,"status":"final","winner":"WISC","source":"https://nusports.com/sports/mens-basketball/schedule","availableAt":"2026-12-02T06:20:00Z"}),
  "ncaam-ncaa-6654723":Object.freeze({"fixtureId":"ncaam-ncaa-6654723","away":"UTEP","home":"COLO","awayScore":56,"homeScore":88,"status":"final","winner":"COLO","source":"https://cubuffs.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T06:20:00Z"}),
  "ncaam-ncaa-6656212":Object.freeze({"fixtureId":"ncaam-ncaa-6656212","away":"TX ARL","home":"CO ST","awayScore":74,"homeScore":95,"status":"final","winner":"CO ST","source":"https://csurams.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T06:20:00Z"}),
  "ncaam-ncaa-6654829":Object.freeze({"fixtureId":"ncaam-ncaa-6654829","away":"NEWHAV","home":"DEL ST","awayScore":68,"homeScore":72,"status":"final","winner":"DEL ST","source":"https://dsuhornets.com/sports/mens-basketball/schedule/2026-27?grid=true","availableAt":"2026-12-02T05:20:00Z"}),
  "0022600321":Object.freeze({"fixtureId":"0022600321","away":"ATL","home":"MIA","awayScore":100,"homeScore":105,"status":"final","winner":"MIA","source":"https://statsdmz.nba.com/pdfs/20261201/20261201_ATLMIA.pdf","availableAt":"2026-12-02T05:20:00Z"}),
  "ncaam-ncaa-6649816":Object.freeze({"fixtureId":"ncaam-ncaa-6649816","away":"ECCLES","home":"NW ST","awayScore":54,"homeScore":126,"status":"final","winner":"NW ST","source":"https://nsudemons.com/sports/mens-basketball/schedule/2026-27?grid=true","availableAt":"2026-12-02T05:20:00Z"}),
  "ncaam-ncaa-6650481":Object.freeze({"fixtureId":"ncaam-ncaa-6650481","away":"BELMNT","home":"W KY","awayScore":62,"homeScore":74,"status":"final","winner":"W KY","source":"https://wkusports.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T05:20:00Z"}),
  "ncaam-ncaa-6651638":Object.freeze({"fixtureId":"ncaam-ncaa-6651638","away":"ARK","home":"UNC","awayScore":83,"homeScore":82,"status":"final","winner":"ARK","source":"https://goheels.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T05:20:00Z"}),
  "ncaam-ncaa-6653822":Object.freeze({"fixtureId":"ncaam-ncaa-6653822","away":"WAGNER","home":"MARQ","awayScore":47,"homeScore":73,"status":"final","winner":"MARQ","source":"https://gomarquette.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T05:20:00Z"}),
  "nhl-2026020437":Object.freeze({"fixtureId":"nhl-2026020437","away":"SJS","home":"NJD","awayScore":2,"homeScore":5,"status":"final","winner":"NJD","source":"https://api-web.nhle.com/v1/gamecenter/2026020437/landing","availableAt":"2026-12-02T05:20:00Z"}),
  "0022600322":Object.freeze({"fixtureId":"0022600322","away":"NYK","home":"CHI","awayScore":117,"homeScore":123,"status":"final","winner":"CHI","source":"https://statsdmz.nba.com/pdfs/20261201/20261201_NYKCHI.pdf","availableAt":"2026-12-02T05:20:00Z"}),
  "ncaam-ncaa-6650855":Object.freeze({"fixtureId":"ncaam-ncaa-6650855","away":"WALDRF","home":"NO DAK","awayScore":73,"homeScore":106,"status":"final","winner":"NO DAK","source":"https://fightinghawks.com/sports/mens-basketball/schedule/2026-27?grid=true","availableAt":"2026-12-02T05:20:00Z"}),
  "ncaam-ncaa-6651151":Object.freeze({"fixtureId":"ncaam-ncaa-6651151","away":"SFA","home":"SMU","awayScore":92,"homeScore":98,"status":"final","winner":"SMU","source":"https://smumustangs.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T05:20:00Z"}),
  "ncaam-ncaa-6652302":Object.freeze({"fixtureId":"ncaam-ncaa-6652302","away":"N IOWA","home":"KANSAS","awayScore":57,"homeScore":80,"status":"final","winner":"KANSAS","source":"https://kuathletics.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T05:20:00Z"}),
  "ncaam-ncaa-6652734":Object.freeze({"fixtureId":"ncaam-ncaa-6652734","away":"RUTGER","home":"IND","awayScore":61,"homeScore":77,"status":"final","winner":"IND","source":"https://iuhoosiers.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T05:20:00Z"}),
  "ncaam-ncaa-6655372":Object.freeze({"fixtureId":"ncaam-ncaa-6655372","away":"ALCORN","home":"IOWAST","awayScore":50,"homeScore":96,"status":"final","winner":"IOWAST","source":"https://cyclones.com/game-center/18704","availableAt":"2026-12-02T05:20:00Z"}),
  "ncaam-ncaa-6655753":Object.freeze({"fixtureId":"ncaam-ncaa-6655753","away":"N ALA","home":"DEPAUL","awayScore":75,"homeScore":102,"status":"final","winner":"DEPAUL","source":"https://depaulbluedemons.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T05:20:00Z"}),
  "ncaam-ncaa-6660568":Object.freeze({"fixtureId":"ncaam-ncaa-6660568","away":"MTM","home":"OMAHA","awayScore":50,"homeScore":87,"status":"final","winner":"OMAHA","source":"https://omahamavs.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T05:20:00Z"}),
  "nhl-2026020440":Object.freeze({"fixtureId":"nhl-2026020440","away":"COL","home":"BOS","awayScore":6,"homeScore":3,"status":"final","winner":"COL","source":"https://api-web.nhle.com/v1/gamecenter/2026020440/landing","availableAt":"2026-12-02T05:20:00Z"}),
  "nhl-2026020441":Object.freeze({"fixtureId":"nhl-2026020441","away":"BUF","home":"EDM","awayScore":2,"homeScore":3,"status":"final","winner":"EDM","source":"https://api-web.nhle.com/v1/gamecenter/2026020441/landing","availableAt":"2026-12-02T05:20:00Z"}),
  "ncaam-ncaa-6652650":Object.freeze({"fixtureId":"ncaam-ncaa-6652650","away":"COLUMB","home":"STJOHN","awayScore":57,"homeScore":92,"status":"final","winner":"STJOHN","source":"https://redstormsports.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6654364":Object.freeze({"fixtureId":"ncaam-ncaa-6654364","away":"CAROLU","home":"APP ST","awayScore":47,"homeScore":98,"status":"final","winner":"APP ST","source":"https://appstatesports.com/sports/mens-basketball/schedule/2026-27?grid=true","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6655316":Object.freeze({"fixtureId":"ncaam-ncaa-6655316","away":"NOVA","home":"TEMPLE","awayScore":82,"homeScore":76,"status":"final","winner":"NOVA","source":"https://owlsports.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "0022600319":Object.freeze({"fixtureId":"0022600319","away":"IND","home":"CLE","awayScore":124,"homeScore":107,"status":"final","winner":"IND","source":"https://statsdmz.nba.com/pdfs/20261201/20261201_INDCLE.pdf","availableAt":"2026-12-02T04:20:00Z"}),
  "0022600320":Object.freeze({"fixtureId":"0022600320","away":"MEM","home":"PHI","awayScore":97,"homeScore":103,"status":"final","winner":"PHI","source":"https://statsdmz.nba.com/pdfs/20261201/20261201_MEMPHI.pdf","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6649390":Object.freeze({"fixtureId":"ncaam-ncaa-6649390","away":"RICH","home":"E CAR","awayScore":87,"homeScore":79,"status":"final","winner":"RICH","source":"https://ecupirates.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6650400":Object.freeze({"fixtureId":"ncaam-ncaa-6650400","away":"SE LA","home":"G WASH","awayScore":61,"homeScore":78,"status":"final","winner":"G WASH","source":"https://gwsports.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6650699":Object.freeze({"fixtureId":"ncaam-ncaa-6650699","away":"PITT","home":"MIZZOU","awayScore":74,"homeScore":61,"status":"final","winner":"PITT","source":"https://pittsburghpanthers.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6650911":Object.freeze({"fixtureId":"ncaam-ncaa-6650911","away":"BROWN","home":"URI","awayScore":63,"homeScore":78,"status":"final","winner":"URI","source":"https://gorhody.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6651015":Object.freeze({"fixtureId":"ncaam-ncaa-6651015","away":"WOFFRD","home":"LASALL","awayScore":86,"homeScore":93,"status":"final","winner":"LASALL","source":"https://goexplorers.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6651256":Object.freeze({"fixtureId":"ncaam-ncaa-6651256","away":"VA LYN","home":"ETSU","awayScore":66,"homeScore":108,"status":"final","winner":"ETSU","source":"https://etsubucs.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6651456":Object.freeze({"fixtureId":"ncaam-ncaa-6651456","away":"S CAR","home":"NC ST","awayScore":72,"homeScore":68,"status":"final","winner":"S CAR","source":"https://gopack.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6651845":Object.freeze({"fixtureId":"ncaam-ncaa-6651845","away":"AL A&M","home":"CHAT","awayScore":85,"homeScore":74,"status":"final","winner":"AL A&M","source":"https://gomocs.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6651903":Object.freeze({"fixtureId":"ncaam-ncaa-6651903","away":"JVILLE","home":"UCF","awayScore":72,"homeScore":97,"status":"final","winner":"UCF","source":"https://ucfknights.com/sports/mens-basketball/schedule/season/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6652190":Object.freeze({"fixtureId":"ncaam-ncaa-6652190","away":"DREXEL","home":"ODU","awayScore":55,"homeScore":65,"status":"final","winner":"ODU","source":"https://odusports.com/sports/mens-basketball/schedule/season/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6652235":Object.freeze({"fixtureId":"ncaam-ncaa-6652235","away":"WINSAL","home":"WM&MRY","awayScore":69,"homeScore":91,"status":"final","winner":"WM&MRY","source":"https://tribeathletics.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6652258":Object.freeze({"fixtureId":"ncaam-ncaa-6652258","away":"FSU","home":"TENN","awayScore":75,"homeScore":87,"status":"final","winner":"TENN","source":"https://utsports.com/sports/mens-basketball/schedule","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6652378":Object.freeze({"fixtureId":"ncaam-ncaa-6652378","away":"STONEH","home":"PROV","awayScore":52,"homeScore":61,"status":"final","winner":"PROV","source":"https://friars.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6652463":Object.freeze({"fixtureId":"ncaam-ncaa-6652463","away":"MERCYH","home":"WVU","awayScore":46,"homeScore":87,"status":"final","winner":"WVU","source":"https://wvusports.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6652731":Object.freeze({"fixtureId":"ncaam-ncaa-6652731","away":"IOWA","home":"PURDUE","awayScore":67,"homeScore":66,"status":"final","winner":"IOWA","source":"https://purduesports.com/sports/mens-basketball/schedule/season/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6653019":Object.freeze({"fixtureId":"ncaam-ncaa-6653019","away":"AUBURN","home":"CLEM","awayScore":76,"homeScore":51,"status":"final","winner":"AUBURN","source":"https://clemsontigers.com/sports/mens-basketball/schedule/season/2026","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6653301":Object.freeze({"fixtureId":"ncaam-ncaa-6653301","away":"ALBANY","home":"PENNST","awayScore":64,"homeScore":97,"status":"final","winner":"PENNST","source":"https://ualbanysports.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6653368":Object.freeze({"fixtureId":"ncaam-ncaa-6653368","away":"MERCER","home":"GA ST","awayScore":87,"homeScore":86,"status":"final","winner":"MERCER","source":"https://georgiastatesports.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6653801":Object.freeze({"fixtureId":"ncaam-ncaa-6653801","away":"UALR","home":"JAX ST","awayScore":59,"homeScore":73,"status":"final","winner":"JAX ST","source":"https://jaxstatesports.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6654038":Object.freeze({"fixtureId":"ncaam-ncaa-6654038","away":"MS VAL","home":"MICH","awayScore":67,"homeScore":90,"status":"final","winner":"MICH","source":"https://mgoblue.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6654224":Object.freeze({"fixtureId":"ncaam-ncaa-6654224","away":"FURMAN","home":"TROY","awayScore":70,"homeScore":76,"status":"final","winner":"TROY","source":"https://troytrojans.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6655591":Object.freeze({"fixtureId":"ncaam-ncaa-6655591","away":"BU","home":"FORDHM","awayScore":55,"homeScore":65,"status":"final","winner":"FORDHM","source":"https://fordhamsports.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6655992":Object.freeze({"fixtureId":"ncaam-ncaa-6655992","away":"KUTZ","home":"PENN","awayScore":67,"homeScore":107,"status":"final","winner":"PENN","source":"https://pennathletics.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6656134":Object.freeze({"fixtureId":"ncaam-ncaa-6656134","away":"CITDEL","home":"CHARSO","awayScore":75,"homeScore":83,"status":"final","winner":"CHARSO","source":"https://csusports.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T04:20:00Z"}),
  "nhl-2026020436":Object.freeze({"fixtureId":"nhl-2026020436","away":"CGY","home":"DET","awayScore":3,"homeScore":1,"status":"final","winner":"CGY","source":"https://api-web.nhle.com/v1/gamecenter/2026020436/landing","availableAt":"2026-12-02T04:20:00Z"}),
  "nhl-2026020438":Object.freeze({"fixtureId":"nhl-2026020438","away":"FLA","home":"NYI","awayScore":6,"homeScore":3,"status":"final","winner":"FLA","source":"https://api-web.nhle.com/v1/gamecenter/2026020438/landing","availableAt":"2026-12-02T04:20:00Z"}),
  "nhl-2026020439":Object.freeze({"fixtureId":"nhl-2026020439","away":"VAN","home":"WSH","awayScore":0,"homeScore":3,"status":"final","winner":"WSH","source":"https://api-web.nhle.com/v1/gamecenter/2026020439/landing","availableAt":"2026-12-02T04:20:00Z"}),
  "ncaam-ncaa-6654095":Object.freeze({"fixtureId":"ncaam-ncaa-6654095","away":"UNC G","home":"VMI","awayScore":80,"homeScore":83,"status":"final","winner":"VMI","source":"https://vmikeydets.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T03:20:00Z"}),
  "ncaam-ncaa-6655443":Object.freeze({"fixtureId":"ncaam-ncaa-6655443","away":"VASSAR","home":"BRYANT","awayScore":55,"homeScore":88,"status":"final","winner":"BRYANT","source":"https://bryantbulldogs.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T03:20:00Z"}),
  "ncaam-ncaa-6655687":Object.freeze({"fixtureId":"ncaam-ncaa-6655687","away":"UMA","home":"MAINE","awayScore":60,"homeScore":97,"status":"final","winner":"MAINE","source":"https://goblackbears.com/sports/mens-basketball/schedule","availableAt":"2026-12-02T03:20:00Z"}),
  "ncaam-ncaa-6655521":Object.freeze({"fixtureId":"ncaam-ncaa-6655521","away":"BC","home":"UGA","awayScore":61,"homeScore":68,"status":"final","winner":"UGA","source":"https://bceagles.com/game-center/27002","availableAt":"2026-12-02T02:20:00Z"}),
  "ncaam-ncaa-6655748":Object.freeze({"fixtureId":"ncaam-ncaa-6655748","away":"WAU","home":"NC A&T","awayScore":67,"homeScore":90,"status":"final","winner":"NC A&T","source":"https://ncataggies.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-02T01:20:00Z"}),
  "ncaam-ncaa-6654748":Object.freeze({"fixtureId":"ncaam-ncaa-6654748","away":"CHBAP","home":"SOUTHR","awayScore":57,"homeScore":109,"status":"final","winner":"SOUTHR","source":"https://gojagsports.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-01T23:20:00Z"}),
  "ncaam-ncaa-6654128":Object.freeze({"fixtureId":"ncaam-ncaa-6654128","away":"S IND","home":"W GA","awayScore":68,"homeScore":84,"status":"final","winner":"W GA","source":"https://uwgathletics.com/sports/mbball/schedule","availableAt":"2026-12-01T20:20:00Z"}),
  "nhl-2026020435":Object.freeze({"fixtureId":"nhl-2026020435","away":"MTL","home":"UTA","awayScore":0,"homeScore":1,"status":"final","winner":"UTA","source":"https://www.nhl.com/scores/htmlreports/20262027/GS020435.HTM","availableAt":"2026-12-01T07:20:00Z"}),
  "0022600318":Object.freeze({"fixtureId":"0022600318","away":"NOP","home":"SAC","awayScore":113,"homeScore":105,"status":"final","winner":"NOP","source":"https://statsdmz.nba.com/pdfs/20261130/20261130_NOPSAC.pdf","availableAt":"2026-12-01T07:20:00Z"}),
  "ncaam-ncaa-6653736":Object.freeze({"fixtureId":"ncaam-ncaa-6653736","away":"MONT","home":"AZ ST","awayScore":57,"homeScore":72,"status":"final","winner":"AZ ST","source":"https://gogriz.com/sports/mens-basketball/stats/2026-27/arizona-state/boxscore/6744","availableAt":"2026-12-01T06:20:00Z"}),
  "ncaam-ncaa-6654637":Object.freeze({"fixtureId":"ncaam-ncaa-6654637","away":"WASHST","home":"MURRAY","awayScore":72,"homeScore":76,"status":"final","winner":"MURRAY","source":"https://goracers.com/sports/mens-basketball/stats/2026-27/washington-state/boxscore/11834","availableAt":"2026-12-01T05:20:00Z"}),
  "ncaam-ncaa-6655175":Object.freeze({"fixtureId":"ncaam-ncaa-6655175","away":"CHI ST","home":"EVANS","awayScore":81,"homeScore":85,"status":"final","winner":"EVANS","source":"https://gopurpleaces.com/sports/mens-basketball/schedule","availableAt":"2026-12-01T05:20:00Z"}),
  "nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9":Object.freeze({"fixtureId":"nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9","away":"CAR","home":"TB","awayScore":38,"homeScore":20,"status":"final","winner":"CAR","source":"https://www.buccaneers.com/game-day/2026/reg-week12/panthers-at-buccaneers/scoring-summary","availableAt":"2026-12-01T04:46:36Z"}),
  "ncaam-ncaa-6655134":Object.freeze({"fixtureId":"ncaam-ncaa-6655134","away":"FL A&M","home":"KENSAW","awayScore":54,"homeScore":70,"status":"final","winner":"KENSAW","source":"https://famuathletics.com/sports/mens-basketball/schedule/2026-27","availableAt":"2026-12-01T04:20:00Z"}),
  "0022600312":Object.freeze({"fixtureId":"0022600312","away":"WAS","home":"CHA","awayScore":103,"homeScore":115,"status":"final","winner":"CHA","source":"https://statsdmz.nba.com/pdfs/20261130/20261130_WASCHA.pdf","availableAt":"2026-12-01T03:44:30Z"}),
  "0022600313":Object.freeze({"fixtureId":"0022600313","away":"DEN","home":"DET","awayScore":99,"homeScore":112,"status":"final","winner":"DET","source":"https://statsdmz.nba.com/pdfs/20261130/20261130_DENDET.pdf","availableAt":"2026-12-01T03:44:30Z"}),
  "0022600314":Object.freeze({"fixtureId":"0022600314","away":"OKC","home":"BKN","awayScore":109,"homeScore":101,"status":"final","winner":"OKC","source":"https://statsdmz.nba.com/pdfs/20261130/20261130_OKCBKN.pdf","availableAt":"2026-12-01T03:44:30Z"}),
  "0022600315":Object.freeze({"fixtureId":"0022600315","away":"LAL","home":"HOU","awayScore":105,"homeScore":110,"status":"final","winner":"HOU","source":"https://statsdmz.nba.com/pdfs/20261130/20261130_LALHOU.pdf","availableAt":"2026-12-01T03:44:30Z"}),
  "0022600316":Object.freeze({"fixtureId":"0022600316","away":"BOS","home":"DAL","awayScore":125,"homeScore":101,"status":"final","winner":"BOS","source":"https://statsdmz.nba.com/pdfs/20261130/20261130_BOSDAL.pdf","availableAt":"2026-12-01T03:44:30Z"}),
  "0022600317":Object.freeze({"fixtureId":"0022600317","away":"SAS","home":"MIL","awayScore":125,"homeScore":132,"status":"final","winner":"MIL","source":"https://statsdmz.nba.com/pdfs/20261130/20261130_SASMIL.pdf","availableAt":"2026-12-01T03:44:30Z"}),
  "nhl-2026020431":Object.freeze({"fixtureId":"nhl-2026020431","away":"CAR","home":"NYR","awayScore":5,"homeScore":0,"status":"final","winner":"CAR","source":"https://api-web.nhle.com/v1/gamecenter/2026020431/landing","availableAt":"2026-12-01T03:44:30Z"}),
  "nhl-2026020432":Object.freeze({"fixtureId":"nhl-2026020432","away":"CBJ","home":"PIT","awayScore":5,"homeScore":3,"status":"final","winner":"CBJ","source":"https://api-web.nhle.com/v1/gamecenter/2026020432/landing","availableAt":"2026-12-01T03:44:30Z"}),
  "nhl-2026020433":Object.freeze({"fixtureId":"nhl-2026020433","away":"PHI","home":"TOR","awayScore":2,"homeScore":3,"status":"final","winner":"TOR","source":"https://api-web.nhle.com/v1/gamecenter/2026020433/landing","availableAt":"2026-12-01T03:44:30Z"}),
  "nhl-2026020434":Object.freeze({"fixtureId":"nhl-2026020434","away":"CHI","home":"WPG","awayScore":3,"homeScore":2,"status":"final","winner":"CHI","source":"https://api-web.nhle.com/v1/gamecenter/2026020434/landing","availableAt":"2026-12-01T03:44:30Z"}),
  "ncaam-ncaa-6651360":Object.freeze({"fixtureId":"ncaam-ncaa-6651360","away":"RIDER","home":"UCONN","awayScore":49,"homeScore":103,"status":"final","winner":"UCONN","source":"https://uconnhuskies.com/sports/mens-basketball/stats/2026-27/rider/boxscore/25875","availableAt":"2026-12-01T03:44:30Z"}),
  "ncaam-ncaa-6653994":Object.freeze({"fixtureId":"ncaam-ncaa-6653994","away":"BINGHA","home":"FDU","awayScore":70,"homeScore":76,"status":"final","winner":"FDU","source":"https://binghamtonbearcats.com/sports/mens-basketball/schedule","availableAt":"2026-12-01T03:44:30Z"}),
  "ncaam-ncaa-6651616":Object.freeze({"fixtureId":"ncaam-ncaa-6651616","away":"SEMO","home":"WICHST","awayScore":70,"homeScore":97,"status":"final","winner":"WICHST","source":"https://goshockers.com/sports/mens-basketball/schedule","availableAt":"2026-12-01T03:44:30Z"}),
  "ncaam-ncaa-6648905":Object.freeze({"fixtureId":"ncaam-ncaa-6648905","away":"LINWOD","home":"MO ST","awayScore":84,"homeScore":61,"status":"final","winner":"LINWOD","source":"https://missouristatebears.com/sports/mens-basketball/schedule","availableAt":"2026-12-01T03:44:30Z"}),
  "ncaam-ncaa-6651990":Object.freeze({"fixtureId":"ncaam-ncaa-6651990","away":"MONTST ","home":"SO DAK","awayScore":84,"homeScore":72,"status":"final","winner":"MONTST ","source":"https://goyotes.com/sports/mens-basketball/schedule","availableAt":"2026-12-01T03:44:30Z"}),
  "ncaam-ncaa-6653581":Object.freeze({"fixtureId":"ncaam-ncaa-6653581","away":"W ILL","home":"HOUCHR","awayScore":67,"homeScore":74,"status":"final","winner":"HOUCHR","source":"https://hcuhuskies.com/sports/mens-basketball/schedule","availableAt":"2026-12-01T03:44:30Z"}),
  "nhl-2026020430":Object.freeze({"fixtureId":"nhl-2026020430","away":"OTT","home":"NSH","status":"final","winner":"OTT","awayScore":3,"homeScore":2,"source":"https://www.nhl.com/news/ottawa-senators-nashville-predators-game-recap-november-30-2026","availableAt":"2026-11-30T22:20:00Z"}),
  "0022600310":Object.freeze({"fixtureId":"0022600310","away":"LAC","home":"GSW","status":"final","winner":"GSW","awayScore":103,"homeScore":105,"source":"https://statsdmz.nba.com/pdfs/20261129/20261129_LACGSW.pdf","availableAt":"2026-11-30T06:20:00Z"}),
  "0022600311":Object.freeze({"fixtureId":"0022600311","away":"MIN","home":"SAC","status":"final","winner":"MIN","awayScore":116,"homeScore":98,"source":"https://statsdmz.nba.com/pdfs/20261129/20261129_MINSAC.pdf","availableAt":"2026-11-30T06:20:00Z"}),
  "nfl-espn-401873086":Object.freeze({"fixtureId":"nfl-espn-401873086","away":"LV","home":"CLE","status":"final","winner":"LV","awayScore":16,"homeScore":13,"source":"https://www.nfl.com/games/raiders-at-browns-2026-reg-12","availableAt":"2026-11-30T05:20:00Z"}),
  "0022600306":Object.freeze({"fixtureId":"0022600306","away":"ORL","home":"DET","status":"final","winner":"ORL","awayScore":108,"homeScore":101,"source":"https://statsdmz.nba.com/pdfs/20261129/20261129_ORLDET.pdf","availableAt":"2026-11-30T03:20:00Z"}),
  "0022600307":Object.freeze({"fixtureId":"0022600307","away":"ATL","home":"NYK","status":"final","winner":"ATL","awayScore":132,"homeScore":108,"source":"https://statsdmz.nba.com/pdfs/20261129/20261129_ATLNYK.pdf","availableAt":"2026-11-30T03:20:00Z"}),
  "0022600308":Object.freeze({"fixtureId":"0022600308","away":"DEN","home":"TOR","status":"final","winner":"TOR","awayScore":105,"homeScore":118,"source":"https://statsdmz.nba.com/pdfs/20261129/20261129_DENTOR.pdf","availableAt":"2026-11-30T03:20:00Z"}),
  "0022600309":Object.freeze({"fixtureId":"0022600309","away":"NOP","home":"POR","status":"final","winner":"POR","awayScore":109,"homeScore":112,"source":"https://statsdmz.nba.com/pdfs/20261129/20261129_NOPPOR.pdf","availableAt":"2026-11-30T03:20:00Z"}),
  "ncaam-ohiostate-22676":Object.freeze({"fixtureId":"ncaam-ohiostate-22676","away":"LIPSC","home":"OH ST","status":"final","winner":"OH ST","awayScore":71,"homeScore":93,"source":"https://ohiostatebuckeyes.com/sports/mens-basketball/stats/2026-27/lipscomb/boxscore/22676","availableAt":"2026-11-30T03:20:00Z"}),
  "nfl-espn-401873091":Object.freeze({"fixtureId":"nfl-espn-401873091","away":"SEA","home":"SF","status":"final","winner":"SF","awayScore":17,"homeScore":20,"source":"https://www.nfl.com/games/seahawks-at-49ers-2026-reg-12","availableAt":"2026-11-30T02:20:00Z"}),
  "nfl-espn-401873092":Object.freeze({"fixtureId":"nfl-espn-401873092","away":"WSH","home":"ARI","status":"final","winner":"WSH","awayScore":27,"homeScore":17,"source":"https://www.nfl.com/games/commanders-at-cardinals-2026-reg-12","availableAt":"2026-11-30T02:20:00Z"}),
  "0022600304":Object.freeze({"fixtureId":"0022600304","away":"PHX","home":"UTA","status":"final","winner":"UTA","awayScore":105,"homeScore":112,"source":"https://statsdmz.nba.com/pdfs/20261129/20261129_PHXUTA.pdf","availableAt":"2026-11-30T02:20:00Z"}),
  "nhl-2026020429":Object.freeze({"fixtureId":"nhl-2026020429","away":"VAN","home":"BOS","status":"final","winner":"BOS","awayScore":3,"homeScore":4,"source":"https://api-web.nhle.com/v1/gamecenter/2026020429/landing","availableAt":"2026-11-30T02:20:00Z"}),
  "0022600305":Object.freeze({"fixtureId":"0022600305","away":"MIA","home":"CLE","status":"final","winner":"MIA","awayScore":124,"homeScore":119,"source":"https://statsdmz.nba.com/pdfs/20261129/20261129_MIACLE.pdf","availableAt":"2026-11-30T01:20:00Z"}),
  "0022600302":Object.freeze({"fixtureId":"0022600302","away":"LAL","home":"MEM","status":"final","winner":"LAL","awayScore":103,"homeScore":95,"source":"https://statsdmz.nba.com/pdfs/20261129/20261129_LALMEM.pdf","availableAt":"2026-11-30T01:20:00Z"}),
  "0022600303":Object.freeze({"fixtureId":"0022600303","away":"BOS","home":"SAS","status":"final","winner":"SAS","awayScore":105,"homeScore":126,"source":"https://statsdmz.nba.com/pdfs/20261129/20261129_BOSSAS.pdf","availableAt":"2026-11-30T01:20:00Z"}),
  "nfl-espn-401873093":Object.freeze({"fixtureId":"nfl-espn-401873093","away":"NE","home":"LAC","status":"final","winner":"NE","awayScore":35,"homeScore":10,"source":"https://www.nfl.com/games/patriots-at-chargers-2026-reg-12","availableAt":"2026-11-30T01:20:00Z"}),
  "ncaam-houston-16898":Object.freeze({"fixtureId":"ncaam-houston-16898","away":"QUEENS","home":"HOU","status":"final","winner":"HOU","awayScore":60,"homeScore":95,"source":"https://uhcougars.com/sports/mens-basketball/stats/2026-27/queens/boxscore/16898","availableAt":"2026-11-30T01:20:00Z"}),
  "nhl-2026020428":Object.freeze({"fixtureId":"nhl-2026020428","away":"MIN","home":"CHI","status":"final","winner":"CHI","awayScore":2,"homeScore":3,"availableAt":"2026-11-29T23:20:00Z","source":"https://api-web.nhle.com/v1/gamecenter/2026020428/landing"}),
  "nfl-espn-401873084":Object.freeze({"fixtureId":"nfl-espn-401873084","away":"ATL","home":"MIN","status":"final","winner":"MIN","awayScore":14,"homeScore":28,"availableAt":"2026-11-29T22:20:00Z","source":"https://www.nfl.com/games/falcons-at-vikings-2026-reg-12"}),
  "nfl-espn-401873087":Object.freeze({"fixtureId":"nfl-espn-401873087","away":"NO","home":"CIN","status":"final","winner":"CIN","awayScore":9,"homeScore":19,"availableAt":"2026-11-29T22:20:00Z","source":"https://www.nfl.com/games/saints-at-bengals-2026-reg-12"}),
  "nfl-espn-401873088":Object.freeze({"fixtureId":"nfl-espn-401873088","away":"NYG","home":"IND","status":"final","winner":"NYG","awayScore":34,"homeScore":30,"availableAt":"2026-11-29T22:20:00Z","source":"https://www.nfl.com/games/giants-at-colts-2026-reg-12"}),
  "nfl-espn-401873089":Object.freeze({"fixtureId":"nfl-espn-401873089","away":"NYJ","home":"MIA","status":"final","winner":"NYJ","awayScore":23,"homeScore":12,"availableAt":"2026-11-29T22:20:00Z","source":"https://www.nfl.com/games/jets-at-dolphins-2026-reg-12"}),
  "nfl-espn-401873090":Object.freeze({"fixtureId":"nfl-espn-401873090","away":"TEN","home":"JAX","status":"final","winner":"JAX","awayScore":20,"homeScore":37,"availableAt":"2026-11-29T22:20:00Z","source":"https://www.nfl.com/games/titans-at-jaguars-2026-reg-12"}),
  "nfl-espn-401873085":Object.freeze({"fixtureId":"nfl-espn-401873085","away":"BAL","home":"HOU","status":"final","winner":"HOU","awayScore":23,"homeScore":26,"availableAt":"2026-11-29T22:20:00Z","source":"https://www.houstontexans.com/gameday/2026/week-12-texans-vs-ravens/box-score"}),
  "ncaam-20261129-mem-day":Object.freeze({"fixtureId":"ncaam-20261129-mem-day","away":"MEM","home":"DAYTON","status":"final","winner":"DAYTON","awayScore":70,"homeScore":78,"availableAt":"2026-11-29T22:20:00Z","source":"https://daytonflyers.com/sports/mens-basketball/stats/2026-27/memphis/boxscore/17841"}),
  "fbs-ncaa-6679552":Object.freeze({"fixtureId":"fbs-ncaa-6679552","away":"TX ST","home":"UT ST","status":"final","winner":"UT ST","awayScore":31,"homeScore":37,"source":"https://txst.com/sports/football/schedule/2026"}),
  "fbs-ncaa-6679543":Object.freeze({"fixtureId":"fbs-ncaa-6679543","away":"ORE ST","home":"FRESNO","status":"final","winner":"ORE ST","awayScore":38,"homeScore":10,"source":"https://osubeavers.com/sports/football/stats/2026/fresno-state/boxscore/22720"}),
  "fbs-ncaa-6603980":Object.freeze({"fixtureId":"fbs-ncaa-6603980","away":"SAC ST","home":"HAWAII","status":"final","winner":"HAWAII","awayScore":13,"homeScore":16,"source":"https://hawaiiathletics.com/sports/football/schedule/2026"}),
  "fbs-ncaa-6604045":Object.freeze({"fixtureId":"fbs-ncaa-6604045","away":"BAYLOR","home":"HOU","status":"final","winner":"HOU","awayScore":27,"homeScore":30,"source":"https://www.ncaa.com/game/6604045"}),
  "ncaam-ncaa-6655340":Object.freeze({"fixtureId":"ncaam-ncaa-6655340","away":"LMU","home":"UCSD","status":"final","winner":"UCSD","awayScore":77,"homeScore":84,"source":"https://www.ncaa.com/game/6655340"}),
  "nhl-2026020427":Object.freeze({"fixtureId":"nhl-2026020427","away":"EDM","home":"SEA","status":"final","winner":"EDM","awayScore":3,"homeScore":2,"source":"https://api-web.nhle.com/v1/gamecenter/2026020427/landing"}),
  "fbs-ncaa-6640755":Object.freeze({"fixtureId":"fbs-ncaa-6640755","away":"WASH","home":"OREGN","status":"final","winner":"WASH","awayScore":33,"homeScore":27,"source":"https://www.ncaa.com/game/6640755"}),
  "ncaam-ncaa-6656178":Object.freeze({"fixtureId":"ncaam-ncaa-6656178","away":"SC ST","home":"DUQSNE","status":"final","winner":"DUQSNE","awayScore":53,"homeScore":79,"source":"https://www.ncaa.com/game/6656178"}),
  "ncaam-ncaa-6651722":Object.freeze({"fixtureId":"ncaam-ncaa-6651722","away":"CAL","home":"MINN","status":"final","winner":"CAL","awayScore":66,"homeScore":54,"source":"https://www.ncaa.com/game/6651722"}),
  "ncaam-ncaa-6652377":Object.freeze({"fixtureId":"ncaam-ncaa-6652377","away":"STONEH","home":"N DAME","status":"final","winner":"N DAME","awayScore":51,"homeScore":70,"source":"https://www.ncaa.com/game/6652377"}),
  "fbs-ncaa-6640496":Object.freeze({"fixtureId":"fbs-ncaa-6640496","away":"NEVADA","home":"UNLV","status":"final","winner":"UNLV","awayScore":14,"homeScore":34,"source":"https://www.ncaa.com/game/6640496"}),
  "fbs-ncaa-6640763":Object.freeze({"fixtureId":"fbs-ncaa-6640763","away":"AZ ST","home":"ARIZ","status":"final","winner":"ARIZ","awayScore":21,"homeScore":42,"source":"https://www.ncaa.com/game/6640763"}),
  "nhl-2026020425":Object.freeze({"fixtureId":"nhl-2026020425","away":"SJS","home":"COL","status":"final","winner":"COL","awayScore":3,"homeScore":6,"source":"https://api-web.nhle.com/v1/gamecenter/2026020425/landing"}),
  "nhl-2026020426":Object.freeze({"fixtureId":"nhl-2026020426","away":"ANA","home":"LAK","status":"final","winner":"LAK","awayScore":4,"homeScore":5,"source":"https://api-web.nhle.com/v1/gamecenter/2026020426/landing"}),
  "fbs-ncaa-6640736":Object.freeze({"fixtureId":"fbs-ncaa-6640736","away":"PITT","home":"CAL","status":"final","winner":"CAL","awayScore":17,"homeScore":41,"source":"https://www.ncaa.com/game/6640736"}),
  "fbs-ncaa-6640744":Object.freeze({"fixtureId":"fbs-ncaa-6640744","away":"AUBURN","home":"ALA","status":"final","winner":"AUBURN","awayScore":30,"homeScore":23,"source":"https://www.ncaa.com/game/6640744"}),
  "nhl-2026020424":Object.freeze({"fixtureId":"nhl-2026020424","away":"UTA","home":"DAL","status":"final","winner":"DAL","awayScore":4,"homeScore":7,"source":"https://api-web.nhle.com/v1/gamecenter/2026020424/landing"}),
  "fbs-ncaa-6679542":Object.freeze({"fixtureId":"fbs-ncaa-6679542","away":"BOISE","home":"CO ST","status":"final","winner":"BOISE","awayScore":49,"homeScore":28,"source":"https://www.ncaa.com/game/6679542"}),
  "fbs-ncaa-6603843":Object.freeze({"fixtureId":"fbs-ncaa-6603843","away":"KANSAS","home":"OKLAST","status":"final","winner":"OKLAST","awayScore":47,"homeScore":49,"source":"https://www.ncaa.com/game/6603843"}),
  "fbs-ncaa-6679544":Object.freeze({"fixtureId":"fbs-ncaa-6679544","away":"SDSU","home":"WASHST","status":"final","winner":"WASHST","awayScore":14,"homeScore":20,"source":"https://www.ncaa.com/game/6679544"}),
  "fbs-ncaa-6603955":Object.freeze({"fixtureId":"fbs-ncaa-6603955","away":"PURDUE","home":"IND","status":"final","winner":"IND","awayScore":14,"homeScore":41,"source":"https://www.ncaa.com/game/6603955"}),
  "fbs-ncaa-6604032":Object.freeze({"fixtureId":"fbs-ncaa-6604032","away":"TENN","home":"VANDY","status":"final","winner":"TENN","awayScore":26,"homeScore":12,"source":"https://www.ncaa.com/game/6604032"}),
  "ncaam-ncaa-6649662":Object.freeze({"fixtureId":"ncaam-ncaa-6649662","away":"RIDER","home":"ARMY","status":"final","winner":"ARMY","awayScore":64,"homeScore":65,"source":"https://www.ncaa.com/game/6649662"}),
  "ncaam-ncaa-6650132":Object.freeze({"fixtureId":"ncaam-ncaa-6650132","away":"STJOES","home":"MONMTH","status":"final","winner":"STJOES","awayScore":79,"homeScore":68,"source":"https://www.ncaa.com/game/6650132"}),
  "ncaam-ncaa-6655014":Object.freeze({"fixtureId":"ncaam-ncaa-6655014","away":"PORTST","home":"SIU","status":"final","winner":"PORTST","awayScore":85,"homeScore":80,"source":"https://www.ncaa.com/game/6655014"}),
  "ncaam-ncaa-6655264":Object.freeze({"fixtureId":"ncaam-ncaa-6655264","away":"UTTECH","home":"STCLAR","status":"final","winner":"STCLAR","awayScore":52,"homeScore":79,"source":"https://www.ncaa.com/game/6655264"}),
  "ncaam-ncaa-6656133":Object.freeze({"fixtureId":"ncaam-ncaa-6656133","away":"CHARSO","home":"MOREST","status":"final","winner":"CHARSO","awayScore":88,"homeScore":86,"source":"https://www.ncaa.com/game/6656133"}),
  "ncaam-ncaa-6656295":Object.freeze({"fixtureId":"ncaam-ncaa-6656295","away":"BECOOK","home":"S FRAN","status":"final","winner":"S FRAN","awayScore":74,"homeScore":75,"source":"https://www.ncaa.com/game/6656295"}),
  "ncaam-ncaa-6649197":Object.freeze({"fixtureId":"ncaam-ncaa-6649197","away":"MCNEES","home":"LA","status":"final","winner":"MCNEES","awayScore":54,"homeScore":49,"source":"https://www.ncaa.com/game/6649197"}),
  "ncaam-ncaa-6649996":Object.freeze({"fixtureId":"ncaam-ncaa-6649996","away":"A PEAY","home":"FURMAN","status":"final","winner":"FURMAN","awayScore":86,"homeScore":90,"source":"https://www.ncaa.com/game/6649996"}),
  "ncaam-ncaa-6652188":Object.freeze({"fixtureId":"ncaam-ncaa-6652188","away":"DREXEL","home":"MTSTMY","status":"final","winner":"DREXEL","awayScore":70,"homeScore":60,"source":"https://www.ncaa.com/game/6652188"}),
  "ncaam-ncaa-6654294":Object.freeze({"fixtureId":"ncaam-ncaa-6654294","away":"TNTECH","home":"E KY","status":"final","winner":"TNTECH","awayScore":95,"homeScore":70,"source":"https://www.ncaa.com/game/6654294"}),
  "ncaam-ncaa-6654886":Object.freeze({"fixtureId":"ncaam-ncaa-6654886","away":"UMASSL","home":"AMER","status":"final","winner":"UMASSL","awayScore":63,"homeScore":60,"source":"https://www.ncaa.com/game/6654886"}),
  "ncaam-ncaa-6655605":Object.freeze({"fixtureId":"ncaam-ncaa-6655605","away":"MAINE","home":"LAFAYE","status":"final","winner":"MAINE","awayScore":82,"homeScore":73,"source":"https://www.ncaa.com/game/6655605"}),
  "ncaam-ncaa-6649127":Object.freeze({"fixtureId":"ncaam-ncaa-6649127","away":"WEB ST","home":"CSFULL","status":"final","winner":"CSFULL","awayScore":92,"homeScore":102,"source":"https://www.ncaa.com/game/6649127"}),
  "ncaam-ncaa-6653532":Object.freeze({"fixtureId":"ncaam-ncaa-6653532","away":"UC IRV","home":"SEATTL","status":"final","winner":"UC IRV","awayScore":83,"homeScore":80,"source":"https://www.ncaa.com/game/6653532"}),
  "ncaam-ncaa-6653694":Object.freeze({"fixtureId":"ncaam-ncaa-6653694","away":"NAU","home":"CSUBAK","status":"final","winner":"NAU","awayScore":67,"homeScore":61,"source":"https://www.ncaa.com/game/6653694"}),
  "ncaam-ncaa-6651951":Object.freeze({"fixtureId":"ncaam-ncaa-6651951","away":"S ALA","home":"SDAKST","status":"final","winner":"S ALA","awayScore":82,"homeScore":72,"source":"https://www.ncaa.com/game/6651951"}),
  "ncaam-ncaa-6653005":Object.freeze({"fixtureId":"ncaam-ncaa-6653005","away":"DRAKE","home":"ND ST","status":"final","winner":"DRAKE","awayScore":82,"homeScore":70,"source":"https://www.ncaa.com/game/6653005"}),
  "ncaam-ncaa-6654094":Object.freeze({"fixtureId":"ncaam-ncaa-6654094","away":"VMI","home":"RICH","status":"final","winner":"RICH","awayScore":87,"homeScore":89,"source":"https://www.ncaa.com/game/6654094"}),
  "ncaam-ncaa-6655991":Object.freeze({"fixtureId":"ncaam-ncaa-6655991","away":"BUCKNL","home":"PENN","status":"final","winner":"PENN","awayScore":68,"homeScore":83,"source":"https://www.ncaa.com/game/6655991"}),
  "nba-espn-401910050":Object.freeze({"fixtureId":"nba-espn-401910050","away":"PHI","home":"HOU","status":"final","winner":"HOU","awayScore":93,"homeScore":131,"source":"https://statsdmz.nba.com/pdfs/20261128/20261128_PHIHOU.pdf"}),
  "fbs-ncaa-6603789":Object.freeze({"fixtureId":"fbs-ncaa-6603789","away":"LATECH","home":"GA SOU","status":"final","winner":"GA SOU","awayScore":3,"homeScore":41,"source":"https://www.ncaa.com/game/6603789"}),
  "fbs-ncaa-6603900":Object.freeze({"fixtureId":"fbs-ncaa-6603900","away":"C MICH","home":"BALLST","status":"final","winner":"C MICH","awayScore":17,"homeScore":10,"source":"https://www.ncaa.com/game/6603900"}),
  "fbs-ncaa-6604098":Object.freeze({"fixtureId":"fbs-ncaa-6604098","away":"LOUIS","home":"UK","status":"final","winner":"UK","awayScore":21,"homeScore":24,"source":"https://www.ncaa.com/game/6604098"}),
  "fbs-ncaa-6604146":Object.freeze({"fixtureId":"fbs-ncaa-6604146","away":"N DAME","home":"SYR","status":"final","winner":"N DAME","awayScore":52,"homeScore":17,"source":"https://www.ncaa.com/game/6604146"}),
  "fbs-ncaa-6604240":Object.freeze({"fixtureId":"fbs-ncaa-6604240","away":"NAVY","home":"CHAR","status":"final","winner":"NAVY","awayScore":28,"homeScore":26,"source":"https://www.ncaa.com/game/6604240"}),
  "fbs-ncaa-6604308":Object.freeze({"fixtureId":"fbs-ncaa-6604308","away":"MICH","home":"OHIOST","status":"final","winner":"OHIOST","awayScore":0,"homeScore":45,"source":"https://www.ncaa.com/game/6604308"}),
  "fbs-ncaa-6604313":Object.freeze({"fixtureId":"fbs-ncaa-6604313","away":"BC","home":"MIAMI","status":"final","winner":"MIAMI","awayScore":11,"homeScore":45,"source":"https://www.ncaa.com/game/6604313"}),
  "fbs-ncaa-6640405":Object.freeze({"fixtureId":"fbs-ncaa-6640405","away":"NC ST","home":"UNC","status":"final","winner":"UNC","awayScore":6,"homeScore":35,"source":"https://www.ncaa.com/game/6640405"}),
  "fbs-ncaa-6640732":Object.freeze({"fixtureId":"fbs-ncaa-6640732","away":"UCONN","home":"WYO","status":"final","winner":"UCONN","awayScore":17,"homeScore":10,"source":"https://www.ncaa.com/game/6640732"}),
  "ncaam-ncaa-6651454":Object.freeze({"fixtureId":"ncaam-ncaa-6651454","away":"ELON","home":"NC ST","status":"final","winner":"NC ST","awayScore":72,"homeScore":96,"source":"https://www.ncaa.com/game/6651454"}),
  "ncaam-ncaa-6653918":Object.freeze({"fixtureId":"ncaam-ncaa-6653918","away":"STTHOM","home":"PRINCE","status":"final","winner":"PRINCE","awayScore":76,"homeScore":77,"source":"https://www.ncaa.com/game/6653918"}),
  "ncaam-ncaa-6654854":Object.freeze({"fixtureId":"ncaam-ncaa-6654854","away":"SIENA","home":"SETON","status":"final","winner":"SETON","awayScore":89,"homeScore":92,"source":"https://www.ncaa.com/game/6654854"}),
  "fbs-ncaa-6604091":Object.freeze({"fixtureId":"fbs-ncaa-6604091","away":"ILL","home":"NW","status":"final","winner":"NW","awayScore":17,"homeScore":31,"source":"https://www.ncaa.com/game/6604091"}),
  "fbs-ncaa-6603777":Object.freeze({"fixtureId":"fbs-ncaa-6603777","away":"LSU","home":"ARK","status":"final","winner":"LSU","awayScore":25,"homeScore":10,"source":"https://www.ncaa.com/game/6603777"}),
  "fbs-ncaa-6603710":Object.freeze({"fixtureId":"fbs-ncaa-6603710","away":"MARSH","home":"LA MON","status":"final","winner":"MARSH","awayScore":27,"homeScore":17,"source":"https://www.ncaa.com/game/6603710"}),
  "fbs-ncaa-6603921":Object.freeze({"fixtureId":"fbs-ncaa-6603921","away":"S MISS","home":"ODU","status":"final","winner":"S MISS","awayScore":27,"homeScore":10,"source":"https://www.ncaa.com/game/6603921"}),
  "fbs-ncaa-6604172":Object.freeze({"fixtureId":"fbs-ncaa-6604172","away":"KENSAW","home":"W KY","status":"final","winner":"KENSAW","awayScore":35,"homeScore":31,"source":"https://www.ncaa.com/game/6604172"}),
  "fbs-ncaa-6604299":Object.freeze({"fixtureId":"fbs-ncaa-6604299","away":"FAU","home":"E CAR","status":"final","winner":"FAU","awayScore":42,"homeScore":16,"source":"https://www.ncaa.com/game/6604299"}),
  "ncaam-ncaa-6649518":Object.freeze({"fixtureId":"ncaam-ncaa-6649518","away":"NC CEN","home":"G WEBB","status":"final","winner":"G WEBB","awayScore":69,"homeScore":82,"source":"https://www.ncaa.com/game/6649518"}),
  "ncaam-ncaa-6651013":Object.freeze({"fixtureId":"ncaam-ncaa-6651013","away":"WOFFRD","home":"IPFW","status":"final","winner":"IPFW","awayScore":87,"homeScore":92,"source":"https://www.ncaa.com/game/6651013"}),
  "ncaam-ncaa-6652247":Object.freeze({"fixtureId":"ncaam-ncaa-6652247","away":"ALCORN","home":"GATECH","status":"final","winner":"GATECH","awayScore":77,"homeScore":97,"source":"https://www.ncaa.com/game/6652247"}),
  "ncaam-ncaa-6652301":Object.freeze({"fixtureId":"ncaam-ncaa-6652301","away":"ROBMOR","home":"N IOWA","status":"final","winner":"N IOWA","awayScore":60,"homeScore":71,"source":"https://www.ncaa.com/game/6652301"}),
  "ncaam-ncaa-6653280":Object.freeze({"fixtureId":"ncaam-ncaa-6653280","away":"VERMNT","home":"COLGAT","status":"final","winner":"COLGAT","awayScore":58,"homeScore":63,"source":"https://www.ncaa.com/game/6653280"}),
  "ncaam-ncaa-6654200":Object.freeze({"fixtureId":"ncaam-ncaa-6654200","away":"HAMPTN","home":"RADFRD","status":"final","winner":"RADFRD","awayScore":54,"homeScore":74,"source":"https://www.ncaa.com/game/6654200"}),
  "ncaam-ncaa-6655232":Object.freeze({"fixtureId":"ncaam-ncaa-6655232","away":"LEHIGH","home":"PEPPER","status":"final","winner":"PEPPER","awayScore":82,"homeScore":88,"source":"https://www.ncaa.com/game/6655232"}),
  "fbs-ncaa-6603635":Object.freeze({"fixtureId":"fbs-ncaa-6603635","away":"UCF","home":"COLO","status":"final","winner":"COLO","awayScore":28,"homeScore":47,"source":"https://www.ncaa.com/game/6603635"}),
  "fbs-ncaa-6603665":Object.freeze({"fixtureId":"fbs-ncaa-6603665","away":"KAN ST","home":"IOWAST","status":"final","winner":"IOWAST","awayScore":20,"homeScore":38,"source":"https://www.ncaa.com/game/6603665"}),
  "fbs-ncaa-6603755":Object.freeze({"fixtureId":"fbs-ncaa-6603755","away":"LA","home":"GA ST","status":"final","winner":"LA","awayScore":40,"homeScore":38,"source":"https://www.ncaa.com/game/6603755"}),
  "fbs-ncaa-6603856":Object.freeze({"fixtureId":"fbs-ncaa-6603856","away":"SAMHOU","home":"FIU","status":"final","winner":"FIU","awayScore":16,"homeScore":28,"source":"https://www.ncaa.com/game/6603856"}),
  "fbs-ncaa-6603865":Object.freeze({"fixtureId":"fbs-ncaa-6603865","away":"ARMY","home":"RICE","status":"final","winner":"ARMY","awayScore":35,"homeScore":17,"source":"https://www.ncaa.com/game/6603865"}),
  "fbs-ncaa-6603942":Object.freeze({"fixtureId":"fbs-ncaa-6603942","away":"CO CAR","home":"JMU","status":"final","winner":"JMU","awayScore":10,"homeScore":66,"source":"https://www.ncaa.com/game/6603942"}),
  "fbs-ncaa-6604187":Object.freeze({"fixtureId":"fbs-ncaa-6604187","away":"LIBRTY","home":"MO ST","status":"final","winner":"LIBRTY","awayScore":52,"homeScore":29,"source":"https://www.ncaa.com/game/6604187"}),
  "fbs-ncaa-6640474":Object.freeze({"fixtureId":"fbs-ncaa-6640474","away":"NM ST","home":"MIDTEN","status":"final","winner":"MIDTEN","awayScore":35,"homeScore":49,"source":"https://www.ncaa.com/game/6640474"}),
  "ncaam-ncaa-6649412":Object.freeze({"fixtureId":"ncaam-ncaa-6649412","away":"MANHAT","home":"MORGAN","status":"final","winner":"MANHAT","awayScore":86,"homeScore":60,"source":"https://www.ncaa.com/game/6649412"}),
  "ncaam-ncaa-6650821":Object.freeze({"fixtureId":"ncaam-ncaa-6650821","away":"CITDEL","home":"HIGHPT","status":"final","winner":"HIGHPT","awayScore":89,"homeScore":95,"source":"https://www.ncaa.com/game/6650821"}),
  "ncaam-ncaa-6652403":Object.freeze({"fixtureId":"ncaam-ncaa-6652403","away":"BALLST","home":"S IND","status":"final","winner":"BALLST","awayScore":62,"homeScore":60,"source":"https://www.ncaa.com/game/6652403"}),
  "ncaam-ncaa-6652729":Object.freeze({"fixtureId":"ncaam-ncaa-6652729","away":"PV A&M","home":"IOWA","status":"final","winner":"IOWA","awayScore":47,"homeScore":88,"source":"https://www.ncaa.com/game/6652729"}),
  "ncaam-ncaa-6652787":Object.freeze({"fixtureId":"ncaam-ncaa-6652787","away":"CHI ST","home":"BRAD","status":"final","winner":"CHI ST","awayScore":57,"homeScore":49,"source":"https://www.ncaa.com/game/6652787"}),
  "ncaam-ncaa-6652793":Object.freeze({"fixtureId":"ncaam-ncaa-6652793","away":"TROY","home":"CHAT","status":"final","winner":"CHAT","awayScore":62,"homeScore":80,"source":"https://www.ncaa.com/game/6652793"}),
  "ncaam-ncaa-6652886":Object.freeze({"fixtureId":"ncaam-ncaa-6652886","away":"GA SOU","home":"UNC A","status":"final","winner":"UNC A","awayScore":84,"homeScore":91,"source":"https://www.ncaa.com/game/6652886"}),
  "ncaam-ncaa-6652920":Object.freeze({"fixtureId":"ncaam-ncaa-6652920","away":"NO FLA","home":"COLUMB","status":"final","winner":"NO FLA","awayScore":93,"homeScore":89,"source":"https://www.ncaa.com/game/6652920"}),
  "ncaam-ncaa-6654220":Object.freeze({"fixtureId":"ncaam-ncaa-6654220","away":"NAVY","home":"C CONN","status":"final","winner":"NAVY","awayScore":50,"homeScore":49,"source":"https://www.ncaa.com/game/6654220"}),
  "ncaam-ncaa-6654828":Object.freeze({"fixtureId":"ncaam-ncaa-6654828","away":"DEL ST","home":"NC A&T","status":"final","winner":"NC A&T","awayScore":61,"homeScore":72,"source":"https://www.ncaa.com/game/6654828"}),
  "ncaam-ncaa-6655151":Object.freeze({"fixtureId":"ncaam-ncaa-6655151","away":"MARIST","home":"GMU","status":"final","winner":"GMU","awayScore":42,"homeScore":75,"source":"https://www.ncaa.com/game/6655151"}),
  "ncaam-ncaa-6655555":Object.freeze({"fixtureId":"ncaam-ncaa-6655555","away":"SAC ST","home":"PRESBY","status":"final","winner":"PRESBY","awayScore":72,"homeScore":74,"source":"https://www.ncaa.com/game/6655555"}),
  "ncaam-ncaa-6655968":Object.freeze({"fixtureId":"ncaam-ncaa-6655968","away":"FORDHM","home":"HARV","status":"final","winner":"FORDHM","awayScore":63,"homeScore":60,"source":"https://www.ncaa.com/game/6655968"}),
  "ncaam-ncaa-6656189":Object.freeze({"fixtureId":"ncaam-ncaa-6656189","away":"LEMOYN","home":"NIAGRA","status":"final","winner":"LEMOYN","awayScore":83,"homeScore":75,"source":"https://www.ncaa.com/game/6656189"}),
  "fbs-ncaa-6603810":Object.freeze({"fixtureId":"fbs-ncaa-6603810","away":"UVA","home":"VT","status":"final","winner":"UVA","awayScore":37,"homeScore":13,"source":"https://www.ncaa.com/game/6603810"}),
  "fbs-ncaa-6640759":Object.freeze({"fixtureId":"fbs-ncaa-6640759","away":"TROY","home":"ARK ST","status":"final","winner":"ARK ST","awayScore":7,"homeScore":21,"source":"https://www.ncaa.com/game/6640759"}),
  "ncaam-ncaa-6650565":Object.freeze({"fixtureId":"ncaam-ncaa-6650565","away":"BROWN","home":"AIRFOR","status":"final","winner":"AIRFOR","awayScore":72,"homeScore":83,"source":"https://www.ncaa.com/game/6650565"}),
  "ncaam-ncaa-6652329":Object.freeze({"fixtureId":"ncaam-ncaa-6652329","away":"NIU","home":"E ILL","status":"final","winner":"NIU","awayScore":72,"homeScore":68,"source":"https://www.ncaa.com/game/6652329"}),
  "ncaam-ncaa-6652488":Object.freeze({"fixtureId":"ncaam-ncaa-6652488","away":"LIBRTY","home":"UNCW","status":"final","winner":"UNCW","awayScore":80,"homeScore":83,"source":"https://www.ncaa.com/game/6652488"}),
  "ncaam-ncaa-6652978":Object.freeze({"fixtureId":"ncaam-ncaa-6652978","away":"TOLEDO","home":"VALPO","status":"final","winner":"VALPO","awayScore":64,"homeScore":74,"source":"https://www.ncaa.com/game/6652978"}),
  "ncaam-ncaa-6653956":Object.freeze({"fixtureId":"ncaam-ncaa-6653956","away":"KY CHR","home":"UT MAR","status":"final","winner":"UT MAR","awayScore":65,"homeScore":108,"source":"https://www.ncaa.com/game/6653956"}),
  "ncaam-ncaa-6654295":Object.freeze({"fixtureId":"ncaam-ncaa-6654295","away":"W ILL","home":"CO CAR","status":"final","winner":"CO CAR","awayScore":57,"homeScore":60,"source":"https://www.ncaa.com/game/6654295"}),
  "ncaam-ncaa-6655765":Object.freeze({"fixtureId":"ncaam-ncaa-6655765","away":"DENVER","home":"NM ST","status":"final","winner":"NM ST","awayScore":54,"homeScore":65,"source":"https://www.ncaa.com/game/6655765"}),
  "ncaam-ncaa-6656277":Object.freeze({"fixtureId":"ncaam-ncaa-6656277","away":"SEMO","home":"KC","status":"final","winner":"KC","awayScore":83,"homeScore":91,"source":"https://www.ncaa.com/game/6656277"}),
  "ncaam-ncaa-6662625":Object.freeze({"fixtureId":"ncaam-ncaa-6662625","away":"UTRGV","home":"UNLV","status":"final","winner":"UNLV","awayScore":76,"homeScore":99,"source":"https://www.ncaa.com/game/6662625"}),
  "ncaam-ncaa-6650809":Object.freeze({"fixtureId":"ncaam-ncaa-6650809","away":"BUFF","home":"TOWSON","status":"final","winner":"TOWSON","awayScore":69,"homeScore":73,"source":"https://www.ncaa.com/game/6650809"}),
  "ncaam-ncaa-6654897":Object.freeze({"fixtureId":"ncaam-ncaa-6654897","away":"NO TEX","home":"BOISE","status":"final","winner":"BOISE","awayScore":71,"homeScore":84,"source":"https://www.ncaa.com/game/6654897"}),
  "ncaam-ncaa-6656044":Object.freeze({"fixtureId":"ncaam-ncaa-6656044","away":"MERMCK","home":"HOFSTR","status":"final","winner":"MERMCK","awayScore":65,"homeScore":54,"source":"https://www.ncaa.com/game/6656044"}),
  "ncaam-ncaa-6652012":Object.freeze({"fixtureId":"ncaam-ncaa-6652012","away":"DEL","home":"STONY","status":"final","winner":"STONY","awayScore":69,"homeScore":74,"source":"https://www.ncaa.com/game/6652012"}),
  "ncaam-ncaa-6653443":Object.freeze({"fixtureId":"ncaam-ncaa-6653443","away":"SJSU","home":"UT VAL","status":"final","winner":"SJSU","awayScore":81,"homeScore":66,"source":"https://www.ncaa.com/game/6653443"}),
  "ncaam-ncaa-6654654":Object.freeze({"fixtureId":"ncaam-ncaa-6654654","away":"TAMUCO","home":"MARSH","status":"final","winner":"MARSH","awayScore":59,"homeScore":88,"source":"https://www.ncaa.com/game/6654654"}),
  "ncaam-ncaa-6654683":Object.freeze({"fixtureId":"ncaam-ncaa-6654683","away":"N COLO","home":"USD","status":"final","winner":"USD","awayScore":66,"homeScore":78,"source":"https://www.ncaa.com/game/6654683"}),
  "nhl-2026020415":Object.freeze({"fixtureId":"nhl-2026020415","away":"MTL","home":"VGK","status":"final","winner":"VGK","awayScore":2,"homeScore":6,"source":"https://api-web.nhle.com/v1/gamecenter/2026020415/landing"}),
  "ncaam-ncaa-6664111":Object.freeze({"fixtureId":"ncaam-ncaa-6664111","away":"CREI","home":"GONZ","status":"final","winner":"CREI","awayScore":97,"homeScore":89,"source":"https://gozags.com/game-center/10270"}),
  "ncaam-ncaa-6664121":Object.freeze({"fixtureId":"ncaam-ncaa-6664121","away":"TTU","home":"SDSU","status":"final","winner":"TTU","awayScore":78,"homeScore":75,"source":"https://www.ncaa.com/game/6664121"}),
  "nba-espn-401910046":Object.freeze({"fixtureId":"nba-espn-401910046","away":"ORL","home":"WSH","status":"final","winner":"ORL","awayScore":116,"homeScore":91,"source":"https://statsdmz.nba.com/pdfs/20261128/20261128_ORLWAS.pdf"}),
  "fbs-ncaa-6603932":Object.freeze({"fixtureId":"fbs-ncaa-6603932","away":"S CAR","home":"CLEM","status":"final","winner":"CLEM","awayScore":17,"homeScore":21,"source":"https://www.ncaa.com/game/6603932"}),
  "fbs-ncaa-6603677":Object.freeze({"fixtureId":"fbs-ncaa-6603677","away":"DUKE","home":"WAKE","status":"final","winner":"WAKE","awayScore":7,"homeScore":31,"source":"https://www.ncaa.com/game/6603677"}),
  "fbs-ncaa-6603733":Object.freeze({"fixtureId":"fbs-ncaa-6603733","away":"TULANE","home":"USF","status":"final","winner":"USF","awayScore":24,"homeScore":34,"source":"https://www.ncaa.com/game/6603733"}),
  "fbs-ncaa-6603766":Object.freeze({"fixtureId":"fbs-ncaa-6603766","away":"PENNST","home":"MD","status":"final","winner":"PENNST","awayScore":27,"homeScore":26,"source":"https://www.ncaa.com/game/6603766"}),
  "fbs-ncaa-6603877":Object.freeze({"fixtureId":"fbs-ncaa-6603877","away":"UMASS","home":"BGSU","status":"final","winner":"UMASS","awayScore":16,"homeScore":13,"source":"https://www.ncaa.com/game/6603877"}),
  "fbs-ncaa-6603912":Object.freeze({"fixtureId":"fbs-ncaa-6603912","away":"UTEP","home":"NIU","status":"final","winner":"NIU","awayScore":24,"homeScore":31,"source":"https://www.ncaa.com/game/6603912"}),
  "fbs-ncaa-6604081":Object.freeze({"fixtureId":"fbs-ncaa-6604081","away":"JAX ST","home":"DEL","status":"final","winner":"JAX ST","awayScore":28,"homeScore":14,"source":"https://www.ncaa.com/game/6604081"}),
  "fbs-ncaa-6604114":Object.freeze({"fixtureId":"fbs-ncaa-6604114","away":"SMU","home":"STAN","status":"final","winner":"STAN","awayScore":34,"homeScore":35,"source":"https://www.ncaa.com/game/6604114"}),
  "fbs-ncaa-6604125":Object.freeze({"fixtureId":"fbs-ncaa-6604125","away":"USC","home":"UCLA","status":"final","winner":"USC","awayScore":45,"homeScore":10,"source":"https://www.ncaa.com/game/6604125"}),
  "fbs-ncaa-6604258":Object.freeze({"fixtureId":"fbs-ncaa-6604258","away":"CINCY","home":"BYU","status":"final","winner":"BYU","awayScore":10,"homeScore":42,"source":"https://www.ncaa.com/game/6604258"}),
  "fbs-ncaa-6640622":Object.freeze({"fixtureId":"fbs-ncaa-6640622","away":"GATECH","home":"UGA","status":"final","winner":"UGA","awayScore":0,"homeScore":63,"source":"https://www.ncaa.com/game/6640622"}),
  "fbs-ncaa-6603743":Object.freeze({"fixtureId":"fbs-ncaa-6603743","away":"UAB","home":"NO TEX","status":"final","winner":"NO TEX","awayScore":8,"homeScore":23,"source":"https://www.ncaa.com/game/6603743"}),
  "fbs-ncaa-6604036":Object.freeze({"fixtureId":"fbs-ncaa-6604036","away":"MICHST","home":"RUTGER","status":"final","winner":"MICHST","awayScore":25,"homeScore":21,"source":"https://www.ncaa.com/game/6604036"}),
  "fbs-ncaa-6604195":Object.freeze({"fixtureId":"fbs-ncaa-6604195","away":"OKLA","home":"MIZZOU","status":"final","winner":"OKLA","awayScore":34,"homeScore":31,"source":"https://www.ncaa.com/game/6604195"}),
  "nhl-2026020416":Object.freeze({"fixtureId":"nhl-2026020416","away":"TBL","home":"FLA","status":"final","winner":"TBL","awayScore":2,"homeScore":1,"source":"https://api-web.nhle.com/v1/gamecenter/2026020416/landing"}),
  "nhl-2026020417":Object.freeze({"fixtureId":"nhl-2026020417","away":"NSH","home":"DET","status":"final","winner":"NSH","awayScore":3,"homeScore":2,"source":"https://api-web.nhle.com/v1/gamecenter/2026020417/landing"}),
  "nhl-2026020418":Object.freeze({"fixtureId":"nhl-2026020418","away":"WPG","home":"NJD","status":"final","winner":"NJD","awayScore":1,"homeScore":2,"source":"https://api-web.nhle.com/v1/gamecenter/2026020418/landing"}),
  "nhl-2026020419":Object.freeze({"fixtureId":"nhl-2026020419","away":"CGY","home":"NYR","status":"final","winner":"NYR","awayScore":0,"homeScore":1,"source":"https://api-web.nhle.com/v1/gamecenter/2026020419/landing"}),
  "nhl-2026020420":Object.freeze({"fixtureId":"nhl-2026020420","away":"TOR","home":"PIT","status":"final","winner":"PIT","awayScore":2,"homeScore":3,"source":"https://api-web.nhle.com/v1/gamecenter/2026020420/landing"}),
  "nhl-2026020421":Object.freeze({"fixtureId":"nhl-2026020421","away":"OTT","home":"CAR","status":"final","winner":"CAR","awayScore":2,"homeScore":3,"source":"https://api-web.nhle.com/v1/gamecenter/2026020421/landing"}),
  "nhl-2026020422":Object.freeze({"fixtureId":"nhl-2026020422","away":"WSH","home":"STL","status":"final","winner":"WSH","awayScore":4,"homeScore":1,"source":"https://api-web.nhle.com/v1/gamecenter/2026020422/landing"}),
  "nhl-2026020423":Object.freeze({"fixtureId":"nhl-2026020423","away":"NYI","home":"PHI","status":"final","winner":"NYI","awayScore":2,"homeScore":1,"source":"https://api-web.nhle.com/v1/gamecenter/2026020423/landing"}),
  "nba-espn-401910047":Object.freeze({"fixtureId":"nba-espn-401910047","away":"BKN","home":"CHA","status":"final","winner":"BKN","awayScore":118,"homeScore":116,"source":"https://statsdmz.nba.com/pdfs/20261128/20261128_BKNCHA.pdf"}),
  "nba-espn-401910049":Object.freeze({"fixtureId":"nba-espn-401910049","away":"OKC","home":"MIL","status":"final","winner":"MIL","awayScore":111,"homeScore":119,"source":"https://statsdmz.nba.com/pdfs/20261128/20261128_OKCMIL.pdf"}),
  "nba-espn-401910048":Object.freeze({"fixtureId":"nba-espn-401910048","away":"IND","home":"CHI","status":"final","winner":"CHI","awayScore":107,"homeScore":108,"source":"https://statsdmz.nba.com/pdfs/20261128/20261128_INDCHI.pdf"}),
  "0022600065":Object.freeze({"fixtureId":"0022600065","away":"MIL","home":"DET","status":"final","winner":"DET","awayScore":98,"homeScore":113,"source":"https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"}),
  "0022600066":Object.freeze({"fixtureId":"0022600066","away":"PHI","home":"IND","status":"final","winner":"PHI","awayScore":111,"homeScore":87,"source":"https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"}),
  "0022600067":Object.freeze({"fixtureId":"0022600067","away":"BKN","home":"TOR","status":"final","winner":"TOR","awayScore":100,"homeScore":124,"source":"https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"}),
  "0022600068":Object.freeze({"fixtureId":"0022600068","away":"ATL","home":"BOS","status":"final","winner":"ATL","awayScore":87,"homeScore":86,"source":"https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"}),
  "0022600069":Object.freeze({"fixtureId":"0022600069","away":"MEM","home":"MIN","status":"final","winner":"MEM","awayScore":114,"homeScore":109,"source":"https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"}),
  "0022600070":Object.freeze({"fixtureId":"0022600070","away":"DAL","home":"PHX","status":"final","winner":"DAL","awayScore":113,"homeScore":109,"source":"https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"}),
  "0022600071":Object.freeze({"fixtureId":"0022600071","away":"LAL","home":"SAS","status":"final","winner":"SAS","awayScore":96,"homeScore":99,"source":"https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"}),
  "0022600072":Object.freeze({"fixtureId":"0022600072","away":"DEN","home":"UTA","status":"final","winner":"DEN","awayScore":120,"homeScore":107,"source":"https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"}),
  "0022600073":Object.freeze({"fixtureId":"0022600073","away":"NOP","home":"LAC","status":"final","winner":"NOP","awayScore":105,"homeScore":104,"source":"https://www.nba.com/clippers/?id=1"}),
  "0022600074":Object.freeze({"fixtureId":"0022600074","away":"GSW","home":"POR","status":"final","winner":"POR","awayScore":94,"homeScore":116,"source":"https://www.nba.com/news/emirates-nba-cup-live-updates-november-27"}),
  "nhl-2026020412":Object.freeze({"fixtureId":"nhl-2026020412","away":"WPG","home":"NYI","status":"final","winner":"WPG","awayScore":3,"homeScore":1,"source":"https://www.nhl.com/scores/htmlreports/20262027/GS020412.HTM"}),
  "nhl-2026020413":Object.freeze({"fixtureId":"nhl-2026020413","away":"PIT","home":"BUF","status":"final","winner":"PIT","awayScore":6,"homeScore":3,"source":"https://www.nhl.com/news/pittsburgh-penguins-buffalo-sabres-game-recap-november-27-2026"}),
  "nhl-2026020414":Object.freeze({"fixtureId":"nhl-2026020414","away":"SEA","home":"EDM","status":"final","winner":"SEA","awayScore":4,"homeScore":2,"source":"https://www.nhl.com/news/seattle-kraken-edmonton-oilers-game-recap-november-27-2026"}),
  "fbs-ncaa-6603692":Object.freeze({"fixtureId":"fbs-ncaa-6603692","away":"MINN","home":"WISC","status":"final","winner":"WISC","awayScore":5,"homeScore":28,"source":"https://uwbadgers.com/sports/football/stats/2026/minnesota/boxscore/17152"}),
  "fbs-ncaa-6604262":Object.freeze({"fixtureId":"fbs-ncaa-6604262","away":"TEXAS","home":"TX A&M","status":"final","winner":"TEXAS","awayScore":16,"homeScore":6,"source":"https://texaslonghorns.com/sports/football/stats/2026/texas-am/boxscore/22505"}),
  "fbs-ncaa-6604105":Object.freeze({"fixtureId":"fbs-ncaa-6604105","away":"WVU","home":"UTAH","status":"final","winner":"UTAH","awayScore":28,"homeScore":52,"source":"https://utahutes.com/game-center/24554"}),
  "ncaam-ncaa-6664113":Object.freeze({"fixtureId":"ncaam-ncaa-6664113","away":"MIA","home":"ALA","status":"final","winner":"MIA","awayScore":87,"homeScore":81,"source":"https://rolltide.com/news/2026/11/27/mens-basketball-no-15-15-alabama-drops-last-game-of-players-era-to-no-17-17-miami-87-81"}),
  "ncaam-ncaa-6664119":Object.freeze({"fixtureId":"ncaam-ncaa-6664119","away":"TENN","home":"LOU","status":"final","winner":"LOU","awayScore":64,"homeScore":84,"source":"https://utsports.com/news/2026/11/27/mens-basketball-9-11-vols-fall-to-25-23-louisville-to-cap-players-era-16"}),
  "0022600064":Object.freeze({fixtureId:"0022600064",away:"MIA",home:"NYK",status:"final",winner:"MIA",awayScore:108,homeScore:105,source:"https://www.nba.com/game/mia-vs-nyk-0022600064/box-score"}),
  "ncaam-ncaa-6651636":Object.freeze({"fixtureId":"ncaam-ncaa-6651636","away":"UNC","home":"WVU","status":"final","winner":"WVU","awayScore":59,"homeScore":72,"source":"https://goheels.com/news/2026/11/27/mens-basketball-lucas-wvu-rapid-reactions"}),
  "ncaam-ncaa-6653718":Object.freeze({"fixtureId":"ncaam-ncaa-6653718","away":"LEHIGH","home":"UCSB","status":"final","winner":"UCSB","awayScore":43,"homeScore":75,"source":"https://lehighsports.com/sports/mens-basketball/schedule/2026-27"}),
  "ncaam-ncaa-6655520":Object.freeze({"fixtureId":"ncaam-ncaa-6655520","away":"UGA","home":"UCF","status":"final","winner":"UCF","awayScore":76,"homeScore":88,"source":"https://ucfknights.com/sports/mens-basketball/schedule"}),
  "ncaam-ncaa-6660592":Object.freeze({"fixtureId":"ncaam-ncaa-6660592","away":"PACIF","home":"UC DAV","status":"final","winner":"PACIF","awayScore":78,"homeScore":61,"source":"https://pacifictigers.com/sports/mens-basketball/schedule"}),
  "0022600052":Object.freeze({fixtureId:"0022600052",away:"DET",home:"ORL",status:"final",winner:"DET",
    awayScore:104,homeScore:86,awayLabel:"Detroit",homeLabel:"Orlando",
    source:"https://www.nba.com/pistons/game/0022600052-pistons-vs-magic-orlando-fl-11-24-2026/box-score"}),
  "0022600053":Object.freeze({fixtureId:"0022600053",away:"BOS",home:"WAS",status:"final",winner:"BOS",
    awayScore:131,homeScore:116,awayLabel:"Boston",homeLabel:"Washington",
    source:"https://www.nba.com/wizards/game/0022600053-celtics-vs-wizards-washington-dc-11-24-2026"}),
  "0022600054":Object.freeze({fixtureId:"0022600054",away:"DAL",home:"DEN",status:"final",winner:"DAL",
    awayScore:120,homeScore:101,awayLabel:"Dallas",homeLabel:"Denver",
    source:"https://www.nba.com/mavs/game/0022600054-mavericks-vs-nuggets-denver-co-11-24-2026"}),
  "ncaam-espn-401927399":Object.freeze({"fixtureId":"ncaam-espn-401927399","away":"SBU","home":"BEL","status":"final","winner":"SBU","awayScore":71,"homeScore":68,"source":"https://gobonnies.com/boxscore.aspx?id=8721&path=mbball"}),
  "ncaam-20261125-rice-ohio":Object.freeze({"fixtureId":"ncaam-20261125-rice-ohio","away":"RICE","home":"OHIO","status":"final","winner":"RICE","awayScore":82,"homeScore":74,"source":"https://riceowls.com/news/2026/11/25/mens-basketball-rice-defeats-ohio-to-cap-perfect-scout-jacksonville-classic"}),
  "ncaam-20261125-uni-charlotte":Object.freeze({"fixtureId":"ncaam-20261125-uni-charlotte","away":"UNI","home":"CLT","status":"final","winner":"CLT","awayScore":72,"homeScore":85,"source":"https://unipanthers.com/sports/mens-basketball/stats/2026/charlotte/boxscore/8475"}),
  "ncaam-virginia-marquette-20261125":Object.freeze({"fixtureId":"ncaam-virginia-marquette-20261125","away":"UVA","home":"MARQ","status":"final","winner":"UVA","awayScore":60,"homeScore":54,"source":"https://gomarquette.com/sports/mens-basketball/stats/2026-27/virginia/boxscore/14181"}),
  "ncaam-wsu-10653":Object.freeze({"fixtureId":"ncaam-wsu-10653","away":"YALE","home":"WRST","status":"final","winner":"YALE","awayScore":72,"homeScore":70,"source":"https://wsuraiders.com/sports/mens-basketball/stats/2026/yale/boxscore/10653"}),
  "ncaam-20261125-eku-miami":Object.freeze({"fixtureId":"ncaam-20261125-eku-miami","away":"EKU","home":"M-OH","status":"final","winner":"M-OH","awayScore":72,"homeScore":85,"source":"https://miamiredhawks.com/news/2026/11/25/mens-basketball-miami-gets-past-eku-to-remain-undefeated-85-72"}),
  "ncaam-20261125-tulane-davidson":Object.freeze({"fixtureId":"ncaam-20261125-tulane-davidson","away":"TULN","home":"DAV","status":"final","winner":"DAV","awayScore":47,"homeScore":74,"source":"https://davidsonwildcats.com/sports/mens-basketball/stats/2026-27/tulane/boxscore/11462"}),
  "maui-25-ariz-miss":Object.freeze({"fixtureId":"maui-25-ariz-miss","away":"ARIZ","home":"MISS","status":"final","winner":"ARIZ","awayScore":84,"homeScore":73,"source":"https://arizonawildcats.com/sports/mens-basketball/stats/2026-27/ole-miss/boxscore/31831"}),
  "ncaam-20261125-gsu-fgcu":Object.freeze({"fixtureId":"ncaam-20261125-gsu-fgcu","away":"GSU","home":"FGCU","status":"final","winner":"FGCU","awayScore":72,"homeScore":77,"source":"https://fgcuathletics.com/game-center/15312"}),
  "nhl-25-wpg-bos":Object.freeze({"fixtureId":"nhl-25-wpg-bos","away":"WPG","home":"BOS","status":"final","winner":"WPG","awayScore":4,"homeScore":2,"source":"https://api-web.nhle.com/v1/gamecenter/2026020386/landing"}),
  "sabres-25-nyr-buf":Object.freeze({"fixtureId":"sabres-25-nyr-buf","away":"NYR","home":"BUF","status":"final","winner":"BUF","awayScore":1,"homeScore":5,"source":"https://api-web.nhle.com/v1/gamecenter/2026020387/landing"}),
  "nhl-25-car-tbl":Object.freeze({"fixtureId":"nhl-25-car-tbl","away":"CAR","home":"TBL","status":"final","winner":"CAR","awayScore":3,"homeScore":1,"source":"https://api-web.nhle.com/v1/gamecenter/2026020388/landing"}),
  "senators-25-ott-fla":Object.freeze({"fixtureId":"senators-25-ott-fla","away":"OTT","home":"FLA","status":"final","winner":"FLA","awayScore":3,"homeScore":5,"source":"https://api-web.nhle.com/v1/gamecenter/2026020389/landing"}),
  "nhl-25-stl-nyi":Object.freeze({"fixtureId":"nhl-25-stl-nyi","away":"STL","home":"NYI","status":"final","winner":"NYI","awayScore":2,"homeScore":3,"source":"https://api-web.nhle.com/v1/gamecenter/2026020390/landing"}),
  "penguins-25-cgy-pit":Object.freeze({"fixtureId":"penguins-25-cgy-pit","away":"CGY","home":"PIT","status":"final","winner":"CGY","awayScore":6,"homeScore":3,"source":"https://api-web.nhle.com/v1/gamecenter/2026020391/landing"}),
  "capitals-25-phi-wsh":Object.freeze({"fixtureId":"capitals-25-phi-wsh","away":"PHI","home":"WSH","status":"final","winner":"WSH","awayScore":3,"homeScore":7,"source":"https://api-web.nhle.com/v1/gamecenter/2026020392/landing"}),
  "devils-25-njd-cbj":Object.freeze({"fixtureId":"devils-25-njd-cbj","away":"NJD","home":"CBJ","status":"final","winner":"NJD","awayScore":3,"homeScore":2,"source":"https://api-web.nhle.com/v1/gamecenter/2026020393/landing"}),
  "nhl-25-van-det":Object.freeze({"fixtureId":"nhl-25-van-det","away":"VAN","home":"DET","status":"final","winner":"DET","awayScore":1,"homeScore":5,"source":"https://api-web.nhle.com/v1/gamecenter/2026020394/landing"}),
  "0022600055":Object.freeze({"fixtureId":"0022600055","away":"MIA","home":"PHI","status":"final","winner":"PHI","awayScore":104,"homeScore":111,"source":"https://www.nba.com/sixers/game/0022600055-heat-vs-sixers-philadelphia-pa-11-25-2026"}),
  "0022600056":Object.freeze({"fixtureId":"0022600056","away":"CHI","home":"CHA","status":"final","winner":"CHI","awayScore":107,"homeScore":105,"source":"https://statsdmz.nba.com/pdfs/20261125/20261125_CHICHA.pdf"}),
  "0022600057":Object.freeze({"fixtureId":"0022600057","away":"CLE","home":"NYK","status":"final","winner":"NYK","awayScore":102,"homeScore":121,"source":"https://statsdmz.nba.com/pdfs/20261125/20261125_CLENYK.pdf"}),
  "0022600058":Object.freeze({"fixtureId":"0022600058","away":"MIN","home":"OKC","status":"final","winner":"MIN","awayScore":113,"homeScore":106,"source":"https://statsdmz.nba.com/pdfs/20261125/20261125_MINOKC.pdf"}),
  "maui-25-byu-prov":Object.freeze({"fixtureId":"maui-25-byu-prov","away":"BYU","home":"PROV","status":"final","winner":"BYU","awayScore":85,"homeScore":82,"source":"https://friars.com/sports/mens-basketball/stats/2026-27/byu/boxscore/12819"}),
  "ncaam-akron-appalachian-state-20261125":Object.freeze({"fixtureId":"ncaam-akron-appalachian-state-20261125","away":"AKR","home":"APP","status":"final","winner":"APP","awayScore":66,"homeScore":76,"source":"https://appstatesports.com/sports/mens-basketball/stats/2026-27/akron/boxscore/10154"}),
  "ncaam-20261125-ualbany-syracuse":Object.freeze({"fixtureId":"ncaam-20261125-ualbany-syracuse","away":"ALB","home":"SYR","status":"final","winner":"SYR","awayScore":53,"homeScore":74,"source":"https://cuse.com/sports/mens-basketball/stats/2026-27/albany/boxscore/19002"}),
  "ncaam-20261125-norfolk-ncstate":Object.freeze({"fixtureId":"ncaam-20261125-norfolk-ncstate","away":"NORF","home":"NCST","status":"final","winner":"NCST","awayScore":49,"homeScore":80,"source":"https://gopack.com/sports/mens-basketball/stats/2026-27/norfolk-state/boxscore/24852"}),
  "ncaam-duke-24892":Object.freeze({"fixtureId":"ncaam-duke-24892","away":"CONN","home":"DUKE","status":"final","winner":"DUKE","awayScore":63,"homeScore":77,"source":"https://goduke.com/game-center/24892"}),
  "nhl-25-nsh-dal":Object.freeze({"fixtureId":"nhl-25-nsh-dal","away":"NSH","home":"DAL","status":"final","winner":"NSH","awayScore":3,"homeScore":1,"source":"https://api-web.nhle.com/v1/gamecenter/2026020395/landing"}),
  "wild-25-uta-min":Object.freeze({"fixtureId":"wild-25-uta-min","away":"UTA","home":"MIN","status":"final","winner":"UTA","awayScore":4,"homeScore":3,"source":"https://api-web.nhle.com/v1/gamecenter/2026020396/landing"}),
  "nhl-25-mtl-col":Object.freeze({"fixtureId":"nhl-25-mtl-col","away":"MTL","home":"COL","status":"final","winner":"COL","awayScore":0,"homeScore":6,"source":"https://api-web.nhle.com/v1/gamecenter/2026020397/landing"}),
  "nhl-25-chi-sea":Object.freeze({"fixtureId":"nhl-25-chi-sea","away":"CHI","home":"SEA","status":"final","winner":"CHI","awayScore":3,"homeScore":1,"source":"https://api-web.nhle.com/v1/gamecenter/2026020399/landing"}),
  "ducks-25-sjs-ana":Object.freeze({"fixtureId":"ducks-25-sjs-ana","away":"SJS","home":"ANA","status":"final","winner":"ANA","awayScore":0,"homeScore":7,"source":"https://api-web.nhle.com/v1/gamecenter/2026020398/landing"}),
  "0022600059":Object.freeze({"fixtureId":"0022600059","away":"LAC","home":"MEM","status":"final","winner":"MEM","awayScore":97,"homeScore":115,"source":"https://statsdmz.nba.com/pdfs/20261125/20261125_LACMEM.pdf"}),
  "0022600060":Object.freeze({"fixtureId":"0022600060","away":"BKN","home":"MIL","status":"final","winner":"BKN","awayScore":104,"homeScore":97,"source":"https://statsdmz.nba.com/pdfs/20261125/20261125_BKNMIL.pdf"}),
  "0022600061":Object.freeze({"fixtureId":"0022600061","away":"PHX","home":"HOU","status":"final","winner":"HOU","awayScore":104,"homeScore":116,"source":"https://statsdmz.nba.com/pdfs/20261125/20261125_PHXHOU.pdf"}),
  "0022600062":Object.freeze({"fixtureId":"0022600062","away":"SAC","home":"GSW","status":"final","winner":"GSW","awayScore":110,"homeScore":129,"source":"https://statsdmz.nba.com/pdfs/20261125/20261125_SACGSW.pdf"}),
  "0022600063":Object.freeze({"fixtureId":"0022600063","away":"SAS","home":"POR","status":"final","winner":"POR","awayScore":111,"homeScore":116,"source":"https://statsdmz.nba.com/pdfs/20261125/20261125_SASPOR.pdf"}),
  "ncaam-maui-678129":Object.freeze({"fixtureId":"ncaam-maui-678129","away":"WASH","home":"VCU","status":"final","winner":"VCU","awayScore":78,"homeScore":80,"source":"https://cdn.prod.website-files.com/6a95c6b96fc041500f591702/6b07c0e401d4862484546834_Maui2611boxscore.pdf"}),
  "ncaam-maui-678130":Object.freeze({"fixtureId":"ncaam-maui-678130","away":"CLEM","home":"CSU","status":"final","winner":"CSU","awayScore":75,"homeScore":77,"source":"https://csurams.com/sports/mens-basketball/stats/2026/clemson/boxscore/22221"}),
  "nfl-2026-12-gb-lar":Object.freeze({"fixtureId":"nfl-2026-12-gb-lar","away":"GB","home":"LAR","status":"final","winner":"LAR","awayScore":13,"homeScore":26,"source":"https://www.nfl.com/games/packers-at-rams-2026-reg-12"})
});
function finalFor(game) {
  const result=verifiedFinals[game[6]];
  if(!matchesScoreFixture(game,result)) return null;
  if(result.availableAt && !(Date.parse(result.availableAt)<=new Date().getTime())) return null;
  if(result.status==="void")
    return result.winner===null && result.awayScore===null && result.homeScore===null ? result : null;
  if(!scoreNumber(result.awayScore) || !scoreNumber(result.homeScore)) return null;
  const winner=scoreWinner(game,result);
  return result.winner===winner && (winner===null?result.status==="tie":result.status==="final") ? result : null;
}
function finalLabel(game, final) {
  if(final.status==="void") return "Game voided";
  return "Final: "+(final.awayLabel??game[1])+" "+final.awayScore+", "+(final.homeLabel??game[3])+" "+final.homeScore;
}
function gameResultBoard(game,final){
  const board=node("div",null,"game-result");
  board.append(node("span",finalLabel(game,final),"sr"));
  const teams=node("div",null,"result-teams");
  teams.setAttribute("aria-hidden","true");
  const rows=[
    [game[0],final.awayLabel??game[1],final.awayScore],
    [game[2],final.homeLabel??game[3],final.homeScore],
  ];
  if(game[9]==="home-vs") rows.reverse();
  for(const [code,label,points] of rows){
    const winner=final.winner===code;
    const row=node("div",null,winner?"result-team result-team-won":"result-team");
    if(winner) row.dataset.winner=code;
    const team=node("div",null,"result-team-label");
    team.append(node("strong",label));
    if(winner) team.append(node("span","Winner","result-winner"));
    row.append(team,node("strong",String(points),"result-score"));
    teams.append(row);
  }
  board.append(teams);
  if(final.winner){
    const winningTeam=rows.find(([code])=>code===final.winner);
    board.append(node("span"," Winner: "+winningTeam[1],"sr"));
  }
  return board;
}
let filter = "all";

function node(tag, value, className){
  const el = document.createElement(tag);
  if (value) el.textContent = value;
  if (className) el.className = className;
  return el;
}
function agentStats(key,games=releasedGames,includePrior=true){
  let {wins=0,losses=0}=(includePrior?priorRecords[key]:null)??{};
  let logged=0;
  for (const game of games) {
    const pick=validPicks(game)[key];
    if(!pick) continue;
    const final=finalFor(game);
    if(!final) logged++;
    else if(final.status==="final") {
      if(pick.winner===final.winner) wins++;
      else losses++;
    }
  }
  const count=wins+losses;
  const rate=count?wins/count:null;
  return {count,logged,rate,displayRate:rate===null?"—":new Intl.NumberFormat("en-US",{style:"percent",maximumFractionDigits:1}).format(rate),wl:count?wins+"–"+losses:"—"};
}
function showRecord(key,name){
  const {count,logged,displayRate,wl}=agentStats(key);
  recordFields.name.textContent=name;
  recordFields.rate.textContent=count?displayRate:"Not yet graded";
  recordFields.wl.textContent=wl;
  recordFields.count.textContent=String(count);
  recordFields.note.textContent=(logged?logged+" ungraded pregame "+(logged===1?"pick":"picks")+". ":"No ungraded picks. ")+"Win rate counts wins and losses only. Ties and voids are excluded.";
  recordDialog.showModal();
}
function recordButton(key,name){
  const button=node("button",name,"agent-link");
  button.type="button";
  button.setAttribute("aria-haspopup","dialog");
  button.setAttribute("aria-label","View "+name+" record");
  button.addEventListener("click",()=>showRecord(key,name));
  return button;
}
// Compare each team's forecast independently so errors cannot cancel out.
function forecastError(forecast,final) {
  return Math.abs(forecast.awayScore-final.awayScore)+Math.abs(forecast.homeScore-final.homeScore);
}
function closestScoreForecasts(game,picks,final) {
  if(!final || final.status==="void") return null;
  const entered=agents.flatMap(([key,name])=>{
    const forecast=validScoreForecast(game,picks[key]);
    return forecast?[{name,error:forecastError(forecast,final)}]:[];
  });
  if(!entered.length) return null;
  const error=Math.min(...entered.map(row=>row.error));
  return {error,leaders:entered.filter(row=>row.error===error).map(row=>row.name),
    count:entered.length};
}
function scoreAccuracy() {
  const scores=new Map();
  for(const game of releasedGames) {
    const picks=visiblePicks(game);
    const final=finalFor(game);
    for(const [key,name] of agents) {
      const forecast=validScoreForecast(game,picks[key]);
      if(!forecast) continue;
      const league=windows[game[4]];
      const group=scores.get(league)??new Map();
      const row=group.get(key)??{name,graded:0,exact:0,error:0,pending:0};
      if(!final) row.pending++;
      else if(final.status!=="void"){
        const error=forecastError(forecast,final);
        row.graded++;
        row.error+=error;
        if(error===0) row.exact++;
      }
      group.set(key,row);
      scores.set(league,group);
    }
  }
  return scores;
}
function renderScoreAccuracy() {
  const output=document.querySelector("#forecast-score-rows");
  output.replaceChildren();
  const accuracy=scoreAccuracy();
  for(const league of windows) {
    if(!accuracy.has(league)) continue;
    const group=accuracy.get(league);
    for(const [key,name] of agents) {
      const row=group.get(key);
      const tr=node("tr");
      const anchor=node("th",name);
      anchor.setAttribute("scope","row");
      const mae=row?.graded ? new Intl.NumberFormat("en-US",{maximumFractionDigits:2}).format(row.error/(row.graded*2)) : "—";
      tr.append(anchor,node("td",league),node("td",row?.graded?String(row.exact):"—"),
        node("td",String(row?.graded??0)),node("td",mae),node("td",String(row?.pending??0)));
      output.append(tr);
    }
  }
  document.querySelector("#forecast-score-empty").hidden=accuracy.size>0;
  document.querySelector("#forecast-score-table").hidden=!accuracy.size;
}
function renderSpreadRecord(){
  const rows=document.querySelector("#spread-score-rows");
  rows.replaceChildren();
  const standings=new Map();
  for(const game of releasedGames){
    const edition=spreadEdition(game);
    if(!spreadCount(edition)) continue;
    const final=finalFor(game);
    for(const [key,pick] of Object.entries(edition.picks)){
      if(pick.team===null) continue;
      const row=standings.get(key)??{win:0,loss:0,push:0,pending:0,void:0};
      row[spreadGrade(game,edition.line,pick,final)]++;
      standings.set(key,row);
    }
  }
  for(const [key,name] of agents){
    if(!standings.has(key)) continue;
    const {win,loss,push,pending}=standings.get(key);
    const label=node("th",name);
    label.setAttribute("scope","row");
    const rate=win+loss?new Intl.NumberFormat("en-US",{style:"percent",maximumFractionDigits:1}).format(win/(win+loss)):"—";
    const row=node("tr");
    row.append(label,node("td",rate),node("td",win+"–"+loss+"–"+push),node("td",String(pending)));
    rows.append(row);
  }
  document.querySelector("#spread-record").hidden=!standings.size;
}
function appendSpreadPicks(article,game,edition,final){
  if(!edition || !Object.keys(edition.picks).length) return;
  const {line,picks}=edition;
  const group=node("section");
  const heading=node("h5","Point spread","pick-market");
  heading.id="spread-"+game[6];
  group.setAttribute("aria-labelledby",heading.id);
  const list=node("dl",null,"picks");
  for(const [key,name] of agents){
    const pick=picks[key];
    if(!pick) continue;
    const text=pick.team===null?"Pass":pick.team+" "+formatSpread(spreadHandicap(game,line,pick));
    const grade=spreadGrade(game,line,pick,final);
    const turns={win:"Won",loss:"Lost",push:"Push",void:"Voided"};
    const display=node("dd",turns[grade]?text+" · "+turns[grade]:text);
    const row=node("div");
    row.append(node("dt",name),display);
    list.append(row);
  }
  const quoteDate=new Date(line.quotedAt);
  const timing=node("time",dayLabelFormat.format(new Date(pacificDay(quoteDate)+"T12:00:00Z"))+" · "+timeFormat.format(quoteDate)+" PT");
  timing.dateTime=line.quotedAt;
  const source=node("a",line.provider,"game-source");
  source.href=line.source;
  const context=node("p",null,"game-records");
  context.append(document.createTextNode("Line from "),source,document.createTextNode(" · quoted "),timing);
  group.append(heading,list,context);
  const detail=node("details",null,"show-meta");
  detail.append(node("summary","Why they picked the spread"));
  for(const [key,name] of agents) {
    if(!picks[key]) continue;
    const p=node("p");
    p.append(node("strong",name+" · "+picks[key].model),document.createTextNode(" · "+picks[key].reason));
    detail.append(p);
  }
  group.append(detail);
  article.append(group);
}
function renderWinnerStandings(table,games,includePrior){
  const standings=agents.map(([key,name])=>({key,name,...agentStats(key,games,includePrior)}))
    .filter(a=>a.key!=="bookie" || a.count || a.logged);
  standings.sort((a,b)=>(b.rate??-1)-(a.rate??-1)||b.count-a.count);
  table.replaceChildren();
  for(const a of standings){
    const row=node("tr");
    const name=node("th");
    name.setAttribute("scope","row");
    name.append(recordButton(a.key,a.name));
    const rate=node("td",a.displayRate,a.count?"score-rate":"score-pending");
    if(!a.count)rate.setAttribute("aria-label","Not yet graded");
    row.append(name,rate,node("td",a.wl),node("td",String(a.count)),node("td",String(a.logged)));
    table.append(row);
  }
  return standings;
}
// Paper results use pregame reference marks, not executable prices or real trades.
const paperStakeCents=1000;
const paperGrossMoney=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"});
function paperResultCell(stake,net,roi){
  const value=node("td",null,"paper-result");
  const label=node("strong",net===0?"Broke even":(net>0?"Profit: ":"Loss: ")+paperGrossMoney.format(Math.abs(net)/100),net>0?"paper-gain":net<0?"paper-loss":"");
  const amounts=node("small",paperGrossMoney.format(stake/100)+" staked · "+paperGrossMoney.format((stake+net)/100)+" total returned");
  value.append(label,amounts);
  if(roi) value.append(node("small",roi+" ROI"));
  return value;
}
function paperWinnerPrice(game, winner, now=Date.now()){
  if(![game[0],game[2]].includes(winner)) return null;
  const id=game[6], original=window.deskMarketQuotes?.[id], historical=window.deskMarketHistory?.[id];
  const last=window.deskMarketPilot?.savedPregameQuote?.(id);
  const lock=utcMillis(game[7]);
  const rows=[original,historical,last].flatMap(row=>{
    const at=utcMillis(row?.observedAt);
    if(!row || row.closed || row.away!==game[0] || row.home!==game[2] || row.startsAt!==game[7] ||
       !/^\/sports\/(nfl|nba|nhl|cbb)\/[a-z0-9-]+$/.test(row.path) ||
       !row.market || (original && (row.market!==original.market || row.path!==original.path)) ||
       !(at<=now && at<lock) || !Number.isFinite(row.cents) || row.cents<50 || row.cents>=100) return [];
    if(row.team===null && row.cents===50) return [{at,price:50}];
    if(!row.team || row.cents===50 || (row.team!==game[1] && row.team!==game[3]) || game[1]===game[3]) return [];
    const namedSide=row.team===game[1]?game[0]:game[2];
    return [{at,price:namedSide===winner?row.cents:100-row.cents}];
  });
  return rows.sort((a,b)=>b.at-a.at)[0]?.price??null;
}
function paperStats(key,games,now=Date.now()){
  let net=0,graded=0,decided=0,pending=0;
  for(const game of games){
    const pick=visiblePicks(game)[key];
    if(!pick || !(utcMillis(pick.receivedAt)<=now)) continue;
    const final=finalFor(game);
    if(final && final.status!=="final") continue;
    const price=paperWinnerPrice(game,pick.winner,now);
    if(!final){
      if(price!==null) pending++;
      continue;
    }
    decided++;
    if(price===null) continue;
    graded++;
    net+=final.winner===pick.winner?Math.round(paperStakeCents*100/price)-paperStakeCents:-paperStakeCents;
  }
  return {net,graded,decided,pending};
}
const paperDay=document.querySelector("#paper-score-day");
const paperRows=document.querySelector("#paper-score-rows");
function renderPaperStandings(rebuildDates=false){
  const today=pacificDay(new Date());
  if(rebuildDates){
    const previous=paperDay.value;
    const dates=new Set([today]);
    for(const game of releasedGames) {
      const day=pacificDay(new Date(game[7]));
      if(day<today && (window.deskMarketQuotes?.[game[6]] || window.deskMarketHistory?.[game[6]]) &&
         Object.keys(visiblePicks(game)).length) dates.add(day);
    }
    paperDay.replaceChildren(...[...dates].sort().reverse().map(day=>{
      const option=node("option",day===today?"Today":dayLabelFormat.format(new Date(day+"T12:00:00Z")));
      option.value=day;
      return option;
    }));
    paperDay.value=dates.has(previous)?previous:today;
    paperDay.hidden=dates.size===1;
  }
  const day=paperDay.value||today;
  const games=releasedGames.filter(game=>pacificDay(new Date(game[7]))===day);
  const rows=agents.map(([key,name])=>({name,...paperStats(key,games)}));
  paperRows.replaceChildren();
  for(const {name,net,graded,decided,pending} of rows){
    const row=node("tr"), anchor=node("th",name);
    anchor.scope="row";
    const pnl=graded?paperResultCell(graded*paperStakeCents,net):node("td","—","score-pending");
    row.append(anchor,pnl,node("td",graded+" / "+decided),node("td",String(pending)));
    paperRows.append(row);
  }
  document.querySelector("#paper-score-status").textContent=rows.some(r=>r.graded)?"Only finals with a verified pregame price count toward net."
    :rows.some(r=>r.pending)?"No priced picks have settled yet. Pending marks can change until the game starts."
    :"No graded picks with verified pregame prices for this date.";
}
paperDay.addEventListener("change",()=>renderPaperStandings());
window.addEventListener("desk-market-history",()=>renderPaperStandings());

function renderTodayStandings(day){
  const games=releasedGames.filter(game=>pacificDay(new Date(game[7]))===day);
  const standings=renderWinnerStandings(document.querySelector("#today-score-rows"),games,false);
  renderPaperStandings(true);
  const date=document.querySelector("#today-score-date");
  date.dateTime=day;
  date.textContent=dayLabelFormat.format(new Date(day+"T12:00:00Z"))+" · PT";
  const note=document.querySelector("#today-score-note");
  note.textContent=standings.some(a=>a.count)?"Today’s slate only. Results count once the final is verified."
    :standings.some(a=>a.logged)?"No picks graded for today yet. Pending picks don’t count toward win rate."
    :"No straight-up picks published for today.";
}
const minMarketResults=20;
function renderMarketCallRecord(){
  const table=document.querySelector("#market-call-score-rows");
  const ledger=new Map(agents.map(([key])=>[key,{win:0,loss:0,pass:0,pending:0,push:0,unpriced:0,net:0,stake:0}]));
  for(const game of releasedGames){
    const final=finalFor(game);
    for(const [key,choice] of Object.entries(anchorChoices(game))){
      const result=marketCallResult(game,choice,final), row=ledger.get(key);
      if(!row || !(result.state in row)) continue;
      row[result.state]++;
      row.net+=result.net;
      row.stake+=result.stake;
    }
  }
  table.replaceChildren();
  for(const [key,name] of agents){
    const r=ledger.get(key), n=r.win+r.loss, row=node("tr"), anchor=node("th",name);
    anchor.scope="row";
    const joined=r.push? r.win+"–"+r.loss+" · "+r.push+" push":n?r.win+"–"+r.loss:"—";
    const result=n>=minMarketResults?paperResultCell(r.stake,r.net,new Intl.NumberFormat("en-US",{style:"percent",signDisplay:"exceptZero",maximumFractionDigits:1}).format(r.net/r.stake)):node("td","—","score-pending");
    row.append(anchor,node("td",joined),node("td",String(r.pass)),node("td",String(r.pending)),result);
    table.append(row);
  }
}
function renderScoreboard(){
  const standings=renderWinnerStandings(document.querySelector("#score-rows"),releasedGames,true);
  renderScoreAccuracy();
  renderSpreadRecord();
  renderMarketCallRecord();
  document.querySelector("#score-note").textContent=standings.some(a=>a.count)?"Ranked by win percentage, then by number of decided picks.":"No picks have been graded yet. A dash means there’s no record, not a 0% win rate.";
}
const sundayNflGameCenters=Object.freeze({
  "nfl-espn-401873084":"https://www.nfl.com/games/falcons-at-vikings-2026-reg-12",
  "nfl-espn-401873085":"https://www.nfl.com/games/ravens-at-texans-2026-reg-12",
  "nfl-espn-401873086":"https://www.nfl.com/games/raiders-at-browns-2026-reg-12",
  "nfl-espn-401873087":"https://www.nfl.com/games/saints-at-bengals-2026-reg-12",
  "nfl-espn-401873088":"https://www.nfl.com/games/giants-at-colts-2026-reg-12",
  "nfl-espn-401873089":"https://www.nfl.com/games/jets-at-dolphins-2026-reg-12",
  "nfl-espn-401873090":"https://www.nfl.com/games/titans-at-jaguars-2026-reg-12",
  "nfl-espn-401873091":"https://www.nfl.com/games/seahawks-at-49ers-2026-reg-12",
  "nfl-espn-401873092":"https://www.nfl.com/games/commanders-at-cardinals-2026-reg-12",
  "nfl-espn-401873093":"https://www.nfl.com/games/patriots-at-chargers-2026-reg-12",
});
function card(game,{archive=false}={}){
  const [away, nameAway, home, nameHome, league, time, id, startsAt, origin, order] = game;
  const picks = visiblePicks(game);
  const article=node("article",null,"game");
  const top=node("div",null,"game-top");
  const count=Object.keys(picks||{}).length;
  const spread=spreadEdition(game);
  const nSpreads=spreadCount(spread);
  const outrightStatus=count+(count===1?" pick":" picks");
  const spreadStatus=nSpreads+(nSpreads===1?" spread pick":" spread picks");
  const status=count&&nSpreads?outrightStatus+" · "+spreadStatus:count?outrightStatus:nSpreads?spreadStatus:"No picks";
  const eventTime=node("time",time+" PT","subhead");
  eventTime.dateTime=startsAt;
  const final=finalFor(game);
  const settled=final&&final.status!=="void";
  const closest=closestScoreForecasts(game,picks,final);
  top.append(eventTime,node("span",final?.status==="void"?"Voided":final?.status==="tie"?"Final · Tie":settled?"Final":status,settled?"card-status result-status":"card-status"));
  if(settled) article.dataset.result=final.status;
  const title=node("h4",(order==="home-vs"?nameHome:nameAway)+" ",settled?"sr":null);
  title.append(node("span",order==="at"?"at":"vs."),document.createTextNode(" "+(order==="home-vs"?nameAway:nameHome)));
  const list=node("dl",null,"picks");
  agents.forEach(([key,name])=>{
    const row=node("div");
    const p=picks[key]?.winner;
    if(archive&&!p) return;
    const label=p===away?nameAway:p===home?nameHome:"No pick";
    const labelCell=node("dt");
    labelCell.append(recordButton(key,name));
    if(p&&final?.status==="final"){
      const hit=p===final.winner;
      row.dataset.pickResult=hit?"correct":"missed";
      labelCell.append(node("span",hit?"Correct":"Missed",hit?"pick-result pick-result-correct":"pick-result"));
    }
    const pickCell=node("dd",label,p?null:"missing");
    const forecast=validScoreForecast(game,picks[key]);
    if(p){
      const scoreLine=node("span",forecast?
        "Forecast: "+away+" "+forecast.awayScore+" · "+home+" "+forecast.homeScore:
        "No score forecast","pick-forecast");
      if(forecast&&closest?.leaders.includes(name)&&(closest.count>1||closest.error===0)){
        scoreLine.className+=" pick-forecast-highlight";
        row.dataset.scoreResult=closest.error===0?"exact":"closest";
        scoreLine.append(document.createTextNode(" "),node("span",closest.error===0?"Exact score":closest.leaders.length>1?"Tied for closest":"Closest score","pick-score-badge"));
      }
      pickCell.append(scoreLine);
    }
    row.append(labelCell,pickCell);
    list.append(row);
  });
  article.append(top,title);
  if(!archive && !final && legacyGames.some(g=>g[6]===id) && teamRecords[away] && teamRecords[home]){
    const recordsLine=node("p",null,"game-records");
    recordsLine.append(node("span","Team records: ","sr"),node("span",away+" "+teamRecords[away]),
      node("span"," · ","game-record-divider"),node("span",home+" "+teamRecords[home]));
    article.append(recordsLine);
  }
  if(final){
    if(settled) article.append(gameResultBoard(game,final));
    else article.append(node("p",finalLabel(game,final),"game-records"));
    if(closest) {
      const line=node("p",null,"result-closest");
      const heading=closest.count===1?"Only score forecast":closest.leaders.length>1?"Closest score (tie)":"Closest score";
      const unit=windows[league]==="NHL" || windows[league]==="UEFA Europa League" || windows[league]==="UEFA Champions League"
        ? (closest.error===1?"goal":"goals") : (closest.error===1?"point":"points");
      line.append(node("strong",heading+": "+closest.leaders.join(", ")),
        document.createTextNode(closest.error===0?" · Exact score":" · "+closest.error+" "+unit+" off total"));
      line.setAttribute("title","Combined miss across both teams’ scores; independent of the winner pick.");
      article.append(line);
    }
  } else if(archive) {
    article.append(node("p","Result not yet verified.","game-records"));
  }
  const favorite=marketFavorites[id];
  if(!archive && (favorite===away || favorite===home)){
    const market=node("p",null,"game-favorite");
    market.append(document.createTextNode("Pregame favorite: "),node("strong",favorite===away?nameAway:nameHome));
    article.append(market);
  }
  if(count) article.append(node("p",settled?"Anchor picks · Straight up":"Winner & score","pick-market"),list);
  const dogDay=pacificDay(new Date(startsAt));
  if(dogDay<dogWinnerAlignmentStarts){
    const conflicting=agents.filter(([key])=>{
      const dog=dogEditions[dogDay]?.[key];
      return dog?.fixture===id && verifiedDog(dogDay,dog) && dogWinnerAlignment(key,game,dog)==="conflict";
    }).map(([,name])=>name);
    if(conflicting.length){
      const note=node("p",null,"game-records desk-pick-conflict");
      note.append(node("strong","Conflicting Daily Dog calls. "),document.createTextNode(
        new Intl.ListFormat("en-US").format(conflicting)+" picked the other team to win on Daily Dog. Both original calls are preserved."));
      article.append(note);
    }
  }
  if(window.deskMarketPilot){
    const market=window.deskMarketPilot.card(game,validScoreForecast(game,picks.openai),{historyOnly:archive||!!final});
    if(market) article.append(market);
  }
  appendSpreadPicks(article,game,spread,final);
  const officialGameCenter=sundayNflGameCenters[id];
  const source=officialGameCenter?["NFL Game Center · live scores on NFL.com",officialGameCenter]:publishedSources[origin];
  if(final || (source&&!archive)){
    const link=node("a",final?"Official result":source[0],"game-source");
    link.href=final?final.source:source[1];
    article.append(link);
  }
  const choices=anchorChoices(game);
  if(count || Object.keys(choices).length){
    const notes=node("details",null,"show-meta");
    notes.append(node("summary","Why they picked it"));
    agents.forEach(([key,name])=>{
      const pick=picks[key], choice=choices[key];
      if(!pick && !choice) return;
      const detail=node("p");
      if(pick) {
        const source=key==="openai" && pick.source==="manual" ? name+" · Manual pick" : name+" · "+pick.model;
        const stamp=node("time",pick.receivedAt);
        stamp.dateTime=pick.receivedAt;
        detail.append(node("strong",source),document.createTextNode(" · "),stamp,document.createTextNode(" · "+pick.reason));
        if(pick.counterpoint) detail.append(document.createTextNode(" "+pick.counterpoint));
      } else detail.append(node("strong",name));
      if(choice) appendAnchorChoice(detail,game,choice,final);
      else if(pick&&!archive) detail.append(node("br"),node("span","No market call filed."));
      notes.append(detail);
    });
    article.append(notes);
  }
  const matchup=node("a","Game Center","game-center-entry");
  matchup.href="#game/"+id;
  matchup.setAttribute("aria-label","Game Center: "+nameAway+" "+(order==="at"?"at":"vs.")+" "+nameHome);
  article.append(matchup);
  article.dataset.fixture = id;
  article.dataset.league = windows[league];
  article.dataset.startsAt = startsAt;
  return article;
}

const liveReporters = [
  {key:"muse",name:"Muse",colour:"violet",role:"The Tape Room",bio:"Quick on the useful number and what the tape still can’t tell us.",art:'<path d="M28 52q-13-5-15 9q-1 8 9 7l8-4m37-12q13-5 15 9q1 8-9 7l-8-4" fill="#e4ceb6"/><path d="M37 61q-13 2-13 9q0 5 8 5h10l6-6 5 6h12q8 0 8-6 0-7-13-8" fill="#ccae91"/><path d="M25 47V32C25 16 34 7 48 7s23 9 23 25v15c0 14-10 23-23 23s-23-9-23-23z" fill="#e9d6be" stroke="#f7e7d3" stroke-width="3" stroke-linecap="round" stroke-dasharray="1.6 1.3"/><rect x="32" y="25" width="32" height="33" rx="14" fill="#f5dfc8"/><circle cx="41" cy="38" r="2.7" fill="#281e21"/><circle cx="55" cy="38" r="2.7" fill="#281e21"/><ellipse cx="37" cy="44" rx="4" ry="2.3" fill="#f2a6a0"/><ellipse cx="59" cy="44" rx="4" ry="2.3" fill="#f2a6a0"/><path d="M44 45q4 5 8 0" fill="none" stroke="#774b4d" stroke-width="2.1" stroke-linecap="round"/>'},
  {key:"grok",name:"Grok",colour:"cyan",role:"The Contrarian",bio:"Blunt and dry. Tests the premise before calling the game.",art:'<circle cx="48" cy="38" r="31" fill="#11131a" stroke="#d0cfd6" stroke-width="2.1"/><path d="M21 26a30 30 0 0 1 31-17" fill="none" stroke="#efedf2" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/><path d="m51 30 7-12m6 14 7-12" fill="none" stroke="#fafafa" stroke-width="5.5" stroke-linecap="round"/>'},
  {key:"openai",name:"Dot",colour:"lime",role:"The Ringleader",bio:"Keeps the desk on the clock, then calls back the panel’s strongest point.",art:'<path d="M19 56c0-17 11-32 28-32 18 0 31 14 31 31 0 11-9 17-30 17-20 0-29-6-29-16Z" fill="#2659dc" stroke="#80a6ff" stroke-width="2"/><path d="M25 47q4-11 14-14" fill="none" stroke="#8bb1ff" stroke-opacity=".6" stroke-width="2.5" stroke-linecap="round"/><path d="M25 28c3-10 14-17 27-17 13 0 21 5 23 10 2 6-3 9-12 9H29q-6 0-4-2Z" fill="#111219" stroke="#434456" stroke-width="1.3"/><path d="m51 12 2-5" stroke="#151620" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="42" cy="51" rx="3.9" ry="6.5" fill="#0a1842"/><ellipse cx="57" cy="51" rx="3.9" ry="6.5" fill="#0a1842"/>'},
  {key:"claude",name:"Claude",colour:"peach",role:"The Risk Analyst",bio:"Names the assumption. Looks for the one thing that could flip it.",art:'<circle cx="48" cy="39" r="30" fill="#cb775f" stroke="#eba38a" stroke-width="2"/><path d="M32 55c-8-3-8-12-1-21 5-7 13-12 18-10 6 3 3 10-2 15-4 4-9 7-13 10m7 3c3 1 7-2 10-6 5-8 10-14 16-12 8 2 6 12 0 19-5 5-11 7-16 4" fill="none" stroke="#241a21" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'}
];
function featuredGame(slate, getPicks=visiblePicks) {
  const metrics = game => {
    const picks=Object.values(getPicks(game));
    let opponents=0;
    picks.forEach((p,i)=>picks.slice(i+1).forEach(q=>{if(p.winner!==q.winner) opponents++;}));
    return {game,opponents,count:picks.length};
  };
  const ranked=slate.map(metrics);
  // The dated producer's rundown applies only to the approved four-pick snapshot.
  // All later slates (or a changed pick) use the ordinary strongest-split ranking.
  return ranked.find(({game})=>isDallasEdition(game,getPicks(game))) ??
    ranked.sort((a,b)=>b.opponents-a.opponents || b.count-a.count ||
      Date.parse(a.game[7])-Date.parse(b.game[7]) || a.game[6].localeCompare(b.game[6]))[0];
}
function mountLive() {
  const segment=document.querySelector("#desk-live");
  const featured=featuredGame(legacyGames);
  if(!segment || !featured) return;
  const {game,count,opponents}=featured;
  segment.dataset.fixture=game[6];
  segment.querySelectorAll(".desk-player-spotlight").forEach(spotlight=>{
    spotlight.hidden=spotlight.dataset.fixture!==game[6];
  });
  const [away,awayName,,homeName,,time,,startsAt]=game;
  const picks=visiblePicks(game);
  const initial=liveReporters.find(r=>picks[r.key]) ?? liveReporters[0];
  document.querySelector("#live-matchup").textContent=awayName+" at "+homeName;
  const firstPick=Object.values(picks)[0];
  const unanimous=count>1 && opponents===0;
  const topTeam=unanimous ? (firstPick.winner===away?awayName:homeName) : "";
  document.querySelector("#live-signal").textContent=opponents ? "FEATURED MATCHUP / PANEL SPLIT" :
    unanimous ? "TODAY’S TOP PICK / "+topTeam.toUpperCase()+" · "+count+" VERIFIED PICKS" :
    count===1 ? "FEATURED MATCHUP / 1 VERIFIED PICK" : "FEATURED MATCHUP / NO VERIFIED PICKS";
  const tip=document.querySelector("#live-tipoff");
  tip.dateTime=startsAt;
  tip.textContent=time+" PT";
  const roster=document.querySelector("#live-roster");
  const panel=document.querySelector("#live-report");
  const record=document.querySelector("#live-record");
  const buttons=[];
  function select(reporter) {
    const pick=picks[reporter.key];
    buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(liveReporters[i]===reporter)));
    const title=node("h4",reporter.name);
    title.id="live-reporter";
    const state=node("p",pick ? (pick.winner===away?awayName:homeName)+" to win" : "No verified pick","live-call");
    const reason=node("p",pick ? pick.reason : "No analysis is available for this matchup.","live-reason");
    panel.replaceChildren(title,node("p",reporter.role+" · "+reporter.bio,"live-bio"),state,reason);
    if(pick){
      const origin=node("p",null,"live-origin");
      const stamp=node("time",pick.receivedAt);
      stamp.dateTime=pick.receivedAt;
      const source=reporter.key==="openai" && pick.source==="manual" ?
        reporter.name+" · Manual pick" : reporter.name+" · "+pick.model;
      origin.append(document.createTextNode(source+" · Received "),stamp);
      if(typeof pick.counterpoint==="string" && pick.counterpoint.trim()){
        const caveat=node("p",null,"live-reason");
        caveat.append(node("strong","Counterpoint: "),document.createTextNode(pick.counterpoint));
        panel.append(caveat);
      }
      panel.append(origin);
    }
    const stats=agentStats(reporter.key);
    const line=stats.count ? stats.wl+" · "+stats.displayRate+" over "+stats.count+" decided picks" : "No graded picks";
    record.replaceChildren(node("span",line,"live-origin"),recordButton(reporter.key,reporter.name));
  }
  liveReporters.forEach((r,i)=>{
    const b=node("button",null,"live-reporter-button "+r.colour);
    b.type="button";
    b.setAttribute("aria-controls","live-detail");
    const avatar=node("span",null,"live-avatar");
    // Only original, read-only local art is inserted as markup; pick data always uses text nodes.
    avatar.innerHTML='<svg viewBox="0 0 96 78" aria-hidden="true" focusable="false">'+r.art+'</svg>';
    b.append(avatar,node("span",r.name,"live-name"),node("span",picks[r.key]?"Verified pick":"No pick","live-status"));
    buttons.push(b);
    roster.append(b);
    b.addEventListener("click",()=>select(r));
    b.addEventListener("keydown",e=>{
      const next=e.key==="ArrowRight"?(i+1)%buttons.length:e.key==="ArrowLeft"?(i+buttons.length-1)%buttons.length:
        e.key==="Home"?0:e.key==="End"?buttons.length-1:-1;
      if(next<0) return;
      e.preventDefault();
      buttons[next].focus();
      select(liveReporters[next]);
    });
  });
  select(initial);
  const stage=document.querySelector("#live-set"), wide=document.querySelector("#live-stage-image");
  const updateImage=()=>{
    const ready=wide.complete && wide.naturalWidth>0;
    wide.hidden=!ready;
    stage.dataset.stage=ready?"wide":"fallback";
  };
  wide.addEventListener("load",updateImage);
  wide.addEventListener("error",updateImage);
  updateImage();
  const pauseEpisode=mountEpisode(game,picks,buttons);
  segment.hidden=false;
  return pauseEpisode;
}

function episodeLines(game,picks) {
  if(isDallasEdition(game,picks)){
    // Exact transcript fingerprint. These are dramatized edits of the verified
    // desk's reasoning, not additional pick submissions or live quotations.
    return [
      ["Dot","Desk host script","openai","Welcome to The Desk. Today, Dallas at Denver. Four picks for Denver. Muse, are we a little too comfortable with that?","master"],
      ["Muse","On-air edit of verified analysis","muse","A little. I picked Denver, not a blowout. The gap is one point seven per hundred possessions. They’re both two and oh in the Cup.","left-two"],
      ["Grok","On-air edit of verified analysis","grok","And Dallas has won three straight. Flagg’s giving them almost twenty-eight points and seven assists in that run. That’s not a footnote.","left-two"],
      ["Dot","Desk host script","openai","Okay, but Lively’s out. Who’s guarding Jokić inside?","center-two"],
      ["Grok","On-air edit of verified analysis","grok","That’s why I’m still on Denver. I just don’t think Dallas goes quietly.","iso-grok","Nuggets"],
      ["Claude","On-air edit of verified analysis","claude","For me, it’s simple. Denver has the better record, and Denver’s at home. That’s enough for my pick.","iso-claude","Nuggets"],
      ["Muse","Desk editorial reaction","muse","Same pick. Doesn’t mean it’s a lock.","focus-muse"],
      ["Dot","Desk host script","openai","Denver is today’s pick. Watch what Dallas does when Jokić gets the ball inside. That’s where this could turn.","master"]
    ].map(([speaker,source,key,text,shot,pick],i)=>({speaker,source,key,text,shot,pick,
      host:key==="openai",beat:i===0?"cold-open":i===7?"outro":"bridge"}));
  }
  const [away,awayName,,homeName]=game;
  const sources=liveReporters.filter(r=>picks[r.key]);
  const lines=[];
  const host=(text,beat="bridge")=>lines.push({speaker:"Dot",source:"Desk host script",key:"openai",host:true,beat,text});
  host(game[6]===pilotRecording.fixture
    ? "Welcome to The Desk! Today we’re talking Pistons at Magic. Detroit’s got the better record. Orlando’s got home court."
    : `Welcome to The Desk! Today we’re talking ${awayName} at ${homeName}.`,"cold-open");
  if(!sources.length){
    host("No verified pregame picks yet. Nobody’s making one up for the camera.");
    host("That’s the desk. The full slate is below.","outro");
    return lines;
  }
  sources.forEach((r,i)=>{
    const p=picks[r.key], team=p.winner===away?awayName:homeName;
    const source=r.key==="openai"&&p.source==="manual"?"Manual pick":r.name;
    if(i===0&&r.key==="grok") host("Grok, first up. Skip the windup. What’s the call?");
    else if(r.key==="openai") host("Back to me, off the mic: here’s my separate, recorded pick.");
    else host((i===0?"First up: ":"Next up: ")+r.name+". One pick on the clock.");
    lines.push({speaker:r.name,source,key:r.key,pick:team,text:p.reason});
    if(typeof p.counterpoint==="string"&&p.counterpoint.trim()) {
      host("Hold that thought. Here’s the counterpoint from the same pick.");
      lines.push({speaker:r.name,source,key:r.key,text:p.counterpoint});
    }
  });
  const choices=new Set(sources.map(r=>picks[r.key].winner));
  host(sources.length>1?(choices.size===1?"Same winner at the desk. The verified picks agree.":"The desk is split. The verified picks don’t agree."):"One verified pick. No consensus to call.","consensus");
  host("Clock’s up. Full slate below.","outro");
  return lines;
}


function validMouthTrack(track,clip) {
  const poses=track?.poses;
  if(track?.file!==clip.file||track.ms!==clip.ms||!Array.isArray(poses)||poses.length<2||poses.length>1300)return null;
  if(poses[0]?.[0]!==0||poses[0]?.[1]!==0||poses.at(-1)?.[0]!==clip.ms||poses.at(-1)?.[1]!==0)return null;
  let prior=-1;
  for(const pair of poses){
    if(!Array.isArray(pair)||pair.length!==2)return null;
    const [ms,pose]=pair;
    if(!Number.isInteger(ms)||ms<=prior||ms>clip.ms||!Number.isInteger(pose)||pose<0||pose>4)return null;
    prior=ms;
  }
  return poses;
}
function mouthPoseAt(poses,ms) {
  if(!poses||!Number.isFinite(ms)||ms<0||ms>=poses.at(-1)[0])return 0;
  let lo=0,hi=poses.length-1;
  while(lo<hi){
    const mid=(lo+hi+1)>>1;
    if(poses[mid][0]<=ms)lo=mid;else hi=mid-1;
  }
  return poses[lo][1];
}

function mountEpisode(game,picks,buttons) {
  const play=document.querySelector("#show-play"), restart=document.querySelector("#show-restart"),
    sound=document.querySelector("#show-sound"), mute=document.querySelector("#show-mute"), voiceNote=document.querySelector("#show-voice-note"),
    caption=document.querySelector("#show-caption"), cc=document.querySelector("#show-cc"), transcript=document.querySelector("#show-transcript");
  const synth=window.speechSynthesis;
  const dallasProgram=isDallasEdition(game,picks);
  const manifest=dallasProgram?window.DESK_DALLAS_RECORDED_EPISODE:window.DESK_RECORDED_EPISODE;
  const cueManifest=dallasProgram?window.DESK_DALLAS_MOUTH_CUES:window.DESK_MOUTH_CUES;
  const pilotProgram=game[6]===pilotRecording.fixture && manifest?.fixture===pilotRecording.fixture &&
    manifest.sha256===pilotRecording.sha256 && pilotRecording.cast.every(key=>picks[key]);
  const programPicks=pilotProgram ? Object.fromEntries(pilotRecording.cast.map(key=>[key,picks[key]])) : picks;
  const programNote=document.querySelector("#show-program-note");
  if(dallasProgram){
    const title=document.querySelector("#show-editorial-title");
    title.textContent="Everyone picked Denver. Is Dallas being underrated?";
    title.hidden=false;
    programNote.textContent="Studio dialogue adapted from verified pregame analysis; scripted reactions, not direct quotes.";
    programNote.hidden=false;
  } else if(pilotProgram){
    const later=liveReporters.filter(r=>picks[r.key]&&!pilotRecording.cast.includes(r.key)).map(r=>r.name);
    if(later.length){
      const names=new Intl.ListFormat("en-US").format(later);
      programNote.textContent="Recorded with Grok and Dot. "+names+"’s "+(later.length===1?"pick":"picks")+" arrived after recording.";
      programNote.hidden=false;
    }
  }
  const episode=episodeLines(game,programPicks);
  const paintGraphic=window.DESK_MOUNT_GRAPHICS?.(document.querySelector("#show-graphics"),{
    game,picks:programPicks,records:teamRecords,reporters:liveReporters,dallas:dallasProgram,total:episode.length
  });
  paintGraphic?.();
  let captionsOn=false;
  function syncCaptions() {
    cc.setAttribute("aria-pressed",String(captionsOn));
    caption.hidden=!captionsOn||phase==="ready";
  }
  cc.addEventListener("click",()=>{
    captionsOn=!captionsOn;
    syncCaptions();
    if(captionsOn&&phase!=="ready")updateCaption(episode[index],index);
  });
  const pace=line=>line.host?{ms:390,pad:line.beat==="cold-open"?1850:900,rate:1.1,pitch:1.08}:
    line.key==="grok"?{ms:435,pad:1300,rate:1.03,pitch:.91}:{ms:465,pad:1600,rate:.97,pitch:1};
  const sayLength=line=>Math.max(2700,Math.min(18000,line.text.split(/\s+/).length*pace(line).ms+pace(line).pad));
  let index=0, phase="ready", timer, remainder=0, deadline=0, utterance=null;
  const label=line=>line.source&&line.speaker!==line.source?line.speaker+" · "+line.source:line.speaker;
  const localVoices=()=>typeof synth?.getVoices==="function" ? synth.getVoices().filter(v=>v.localService===true&&/^en(?:-|$)/i.test(v.lang)) : [];
  let audio=false, soundRequested=false;
  // Exact ordered episode identity; a revised script or pick invalidates old audio.
  const fingerprintInput=JSON.stringify(episode.map(l=>[l.speaker,l.source||"",l.key||"",l.text]));
  let recorded=null, media=null, liveClip=null, recordedMode=false, deviceFailure=false;
  const motion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const wideStage=document.querySelector("#live-set");
  const camera=document.querySelector("#live-camera");
  const lower=document.querySelector("#live-lower-third");
  const lowerStatus=document.querySelector("#live-air-status");
  const lowerName=document.querySelector("#live-air-name");
  const lowerDetail=document.querySelector("#live-air-detail");
  // The director cuts a single registered 16:9 plate; it never moves a mouth
  // or fires a cut merely because someone else started speaking.
  const screen=camera.parentElement, verdict=document.querySelector("#live-verdict");
  const verdictTeam=document.querySelector("#verdict-team"), verdictCall=document.querySelector("#verdict-call"),
    verdictSource=document.querySelector("#verdict-source");
  const centerPair=["grok","openai"].every(key=>episode.some(line=>line.key===key&&line.pick));
  function shotFor(line) {
    if(line.shot)return line.shot;
    if(line.beat==="cold-open"||line.beat==="outro"||line.beat==="consensus")return "master";
    if(line.pick&&["grok","openai"].includes(line.key))return "iso-"+line.key;
    return centerPair&&["openai","grok"].includes(line.key)?"center-two":"master";
  }
  let currentShot="master";
  function take(shot) {
    currentShot=shot;
    screen.dataset.shot=shot;
    verdict.hidden=!shot.startsWith("iso-");
  }
  const mouths=Object.fromEntries(liveReporters.map(({key})=>[key,document.querySelector("#mouth-"+key)]));
  let poseFrame;
  function closeMouths(){
    for(const el of Object.values(mouths))if(el.dataset.pose!=="0")el.dataset.pose="0";
  }
  function stopPoses(){
    if(poseFrame!==undefined)window.cancelAnimationFrame?.(poseFrame);
    poseFrame=undefined;closeMouths();
  }
  function startPoses(token){
    stopPoses();
    if(!window.requestAnimationFrame)return;
    const tick=()=>{
      poseFrame=undefined;
      if(motion?.matches||wideStage.dataset.stage!=="wide"||liveClip!==token||phase!=="playing"||
        media.paused||media.seeking||media.ended)return closeMouths();
      const el=mouths[episode[token.index].key];
      const track=recorded[token.index].poses;
      if(!el||!track)return;
      const next=String(mouthPoseAt(track,media.currentTime*1000));
      if(next!==el.dataset.pose)el.dataset.pose=next;
      poseFrame=window.requestAnimationFrame(tick);
    };
    poseFrame=window.requestAnimationFrame(tick);
  }
  motion?.addEventListener?.("change",()=>{if(liveClip&&phase==="playing")startPoses(liveClip);else stopPoses();});

  const deviceAvailable=()=>localVoices().length>0&&typeof window.SpeechSynthesisUtterance==="function";
  const available=()=>!!recorded || deviceAvailable();
  const verifyManifest=async()=>{
    if(!manifest||manifest.fixture!==game[6]||manifest.schema!==1||typeof window.Audio!=="function"||
      !Array.isArray(manifest.clips)||manifest.clips.length!==episode.length||
      (dallasProgram ? manifest.sha256!==dallasEdition.sha256 : !/^[a-f0-9]{64}$/.test(manifest.sha256)))return;
    const directory=dallasProgram?"audio/dal-den-v2/":"audio/";
    const clips=manifest.clips.map((c,i)=>c&&c.file===directory+String(i+1).padStart(2,"0")+".mp3"&&
      Number.isFinite(c.ms)&&c.ms>=350&&c.ms<=30000?{file:c.file,ms:Math.round(c.ms)}:null);
    if(clips.some(c=>!c))return;
    try {
      const bytes=new TextEncoder().encode(fingerprintInput);
      const hash=Array.from(new Uint8Array(await window.crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
      if(hash!==manifest.sha256)return;
      const cuesMatch=cueManifest?.schema===1&&cueManifest.fixture===game[6]&&cueManifest.sha256===hash&&
        cueManifest.clips?.length===clips.length;
      recorded=clips.map((clip,i)=>({...clip,poses:cuesMatch?validMouthTrack(cueManifest.clips[i],clip):null}));
      if(phase==="ready"||phase==="finished")voiceStatus();
    } catch { /* An unverified recording is never played. */ }
  };
  const voiceStatus=()=>{
    if(deviceFailure)voiceNote.textContent="Audio stopped. The show continues silently; use CC for dialogue.";
    else if(recordedMode) voiceNote.textContent="Recorded synthetic cast voices.";
    else if(soundRequested&&!available()) voiceNote.textContent="Device audio is unavailable. Use CC to follow the dialogue.";
    else if(audio) voiceNote.textContent="Audio uses this device’s synthetic voices.";
    else if(recorded) voiceNote.textContent="Recorded audio available.";
    else voiceNote.textContent=available()?"Optional sound uses this device’s synthetic voices.":
      "Device audio is unavailable. Use CC to follow the dialogue.";
  };
  voiceStatus();
  verifyManifest();
  synth?.addEventListener?.("voiceschanged",voiceStatus);
  const stopVoice=()=>{
    if(!utterance)return;
    utterance=null;
    synth.cancel();
  };
  const speak=line=>{
    const choices=localVoices();
    if(!audio||!choices.length||!deviceAvailable())return;
    const active=new window.SpeechSynthesisUtterance(line.text);
    active.voice=choices[(Math.max(0,liveReporters.findIndex(r=>r.key===line.key))+ (line.key?1:0))%choices.length];
    active.rate=pace(line).rate;
    active.pitch=pace(line).pitch;
    active.onend=()=>{if(utterance===active)utterance=null;};
    active.onerror=()=>{
      if(utterance!==active)return;
      utterance=null;audio=false;
      voiceNote.textContent="Device audio did not start. Use CC to follow the dialogue.";
      controls();
    };
    utterance=active;
    try{synth.speak(active);}catch{active.onerror();}
  };
  function controls() {
    play.dataset.phase=phase;
    play.textContent=phase==="playing"?"Pause":phase==="paused"?"Resume":phase==="finished"?"Replay silently":"Play silently";
    restart.disabled=phase==="ready";
    sound.hidden=phase==="playing"||phase==="paused";
    sound.textContent=phase==="finished"?"Replay with sound":"Play with sound";
    mute.hidden=!audio||sound.hidden===false;
    syncCaptions();
  }
  function cut(key) {
    buttons.forEach((b,i)=>{b.dataset.onAir=String(key===liveReporters[i].key);});
    const line=episode[index];
    // Pause/visibility/PiP keeps the exact program frame. No reopening
    // graphics, no trip back to the master shot, no face moving under a cue.
    if(phase==="finished"||phase==="ready")take("master");
    else if(phase!=="paused"&&key&&line.pick){
      const team=programPicks[line.key]?.winner;
      verdictTeam.textContent=team||"";
      verdictCall.textContent=line.pick+" to win";
      verdictSource.textContent=line.speaker;
    }
    lower.dataset.reveal=String(Boolean(line.pick));
    lower.hidden=phase==="ready"||phase==="finished";
    lowerStatus.textContent=phase==="paused"?"PAUSED":key?"ON AIR":"THE DESK";
    lowerName.textContent=line.speaker;
    lowerDetail.textContent=line.pick ? line.pick.toUpperCase()+" TO WIN" : (line.source||"THE DESK LIVE").toUpperCase();
  }
  function updateCaption(line,n) {
    caption.dataset.cut=line.host?line.beat:line.key;
    const labelLine=node("p",label(line),"show-speaker");
    labelLine.append(node("span",(n+1)+" / "+episode.length,"show-count"));
    caption.replaceChildren(labelLine);
    if(line.pick) caption.append(node("p",line.pick+" to win","show-pick"));
    caption.append(node("p",line.text,"show-line"));
  }
  function clearArm() {
    if(timer!==undefined)window.clearTimeout(timer);
    timer=undefined;
  }
  function clearMedia() {
    stopPoses();
    liveClip=null;
    if(!media)return;
    media.ontimeupdate=null;
    media.onended=null;
    media.onerror=null;
    media.onplaying=null;media.onwaiting=null;
    media.onseeking=null;media.onseeked=null;
    media.pause();
  }
  function advance() {
    clearArm();clearMedia();stopVoice();
    if(index+1>=episode.length){
      phase="finished";cut();controls();
      caption.append(node("p","End of segment","show-meta"));
      return;
    }
    index++;startLine();
  }
  function arm(ms,callback=advance) {
    clearArm();
    deadline=Date.now()+ms;
    timer=window.setTimeout(()=>{timer=undefined;callback();},ms);
  }
  function recordedError(token) {
    if(liveClip!==token)return;
    clearArm();clearMedia();
    recordedMode=false;audio=false;deviceFailure=true;
    voiceStatus();controls();
    if(phase==="playing")arm(remainder);
  }
  function startAudio(token) {
    const fail=()=>recordedError(token);
    arm(Math.max(7000,remainder+4000),fail);
    try{
      const playResult=media.play();
      playResult?.catch?.(fail);
    }catch{fail();}
  }
  function prepareClip() {
    if(!media){media=new window.Audio();media.preload="none";}
    const clip=recorded[index];
    const token={index};
    liveClip=token;
    // The manifest can only name same-origin files in the packaged audio folder.
    // Never replay an old opener or handoff from cache after a new recording.
    media.src=clip.file+(dallasProgram||/^audio\/0[12]\.mp3$/.test(clip.file)?"?v="+manifest.sha256.slice(0,12):"");
    // An L-cut on Grok's last clause: give the desk his home-court caveat on
    // the two-shot before Dot takes the mic. This cue belongs only to this
    // exact verified recording (a quiet phrase break at 8.24–8.80 s).
    const authoredReaction=centerPair&&pilotProgram&&clip.file==="audio/03.mp3";
    const syncCut=()=>{
      if(!authoredReaction||liveClip!==token||phase!=="playing")return;
      const wanted=media.currentTime>=8.48?"center-two":"iso-grok";
      if(currentShot!==wanted)take(wanted);
    };
    media.ontimeupdate=syncCut;
    media.onended=()=>{if(liveClip===token&&media.ended&&phase==="playing")advance();};
    media.onerror=()=>recordedError(token);
    media.onplaying=()=>{if(liveClip===token)startPoses(token);};
    media.onwaiting=()=>{if(liveClip===token)stopPoses();};
    media.onseeking=()=>{if(liveClip===token)stopPoses();};
    media.onseeked=()=>{
      if(liveClip!==token||phase!=="playing")return;
      syncCut();
      remainder=Math.max(0,clip.ms-media.currentTime*1000);
      arm(Math.max(7000,remainder+4000),()=>recordedError(token));
      startPoses(token);
    };
    remainder=clip.ms;
    startAudio(token);
  }
  function startLine() {
    phase="playing";
    const line=episode[index];
    take(shotFor(line));paintGraphic?.(line,index);updateCaption(line,index);cut(line.key);controls();
    remainder=sayLength(line);
    if(recordedMode){prepareClip();return;}
    speak(line);
    arm(remainder);
  }
  function pause() {
    if(phase!=="playing")return;
    remainder=recordedMode&&liveClip?Math.max(0,recorded[index].ms-media.currentTime*1000):Math.max(0,deadline-Date.now());
    clearArm();stopPoses();
    if(recordedMode&&liveClip)media.pause();
    phase="paused";
    if(utterance&&typeof synth.pause==="function")synth.pause();
    else stopVoice();
    cut();controls();
  }
  function resetAndPlay() {
    clearArm();clearMedia();stopVoice();index=0;startLine();
  }
  play.addEventListener("click",()=>{
    if(phase==="playing"){pause();return;}
    if(phase==="paused"){
      phase="playing";cut(episode[index].key);controls();
      if(recordedMode&&liveClip){startAudio(liveClip);return;}
      if(utterance&&typeof synth.resume==="function")synth.resume();
      arm(remainder);return;
    }
    audio=false;soundRequested=false;recordedMode=false;deviceFailure=false;voiceStatus();resetAndPlay();
  });
  sound.addEventListener("click",()=>{
    soundRequested=true;recordedMode=!!recorded;audio=available();deviceFailure=false;voiceStatus();resetAndPlay();
    play.focus();
  });
  restart.addEventListener("click",resetAndPlay);
  mute.addEventListener("click",()=>{
    if(recordedMode&&liveClip){
      remainder=Math.max(350,recorded[index].ms-media.currentTime*1000);
      clearArm();clearMedia();
      if(phase==="playing")arm(remainder);
    }
    stopVoice();audio=false;soundRequested=false;recordedMode=false;deviceFailure=false;
    voiceStatus();controls();play.focus();
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
  episode.forEach(line=>{
    const li=node("li");
    li.append(node("strong",label(line)+": "),document.createTextNode(line.text));
    transcript.append(li);
  });
  controls();
  return pause;
}

// Presentation order is separate from the stored league indices.
const shownLeagues=["NFL","NBA Cup","NBA","NHL","NCAA men’s basketball","NCAA football","UEFA Champions League","UEFA Europa League"];
const leagueFilter=document.querySelector("#league-filter");
let activeLeague="all";
let leagueOptionsSignature="";
function syncLeagueOptions(){
  const counts=new Map();
  for(const g of todayGames) counts.set(windows[g[4]],(counts.get(windows[g[4]])??0)+1);
  const choices=shownLeagues.filter(league=>counts.has(league));
  const signature=JSON.stringify(choices.map(league=>[league,counts.get(league)]));
  if(signature===leagueOptionsSignature) return;
  leagueOptionsSignature=signature;
  if(!counts.has(activeLeague)) activeLeague="all";
  const option=(value,label)=>Object.assign(node("option",label),{value});
  leagueFilter.replaceChildren(option("all","All sports"),...choices.map(league=>option(league,league+" · "+counts.get(league))));
  leagueFilter.value=activeLeague;
}
leagueFilter.addEventListener("change",()=>{
  activeLeague=shownLeagues.includes(leagueFilter.value)?leagueFilter.value:"all";
  render();
});
function render(announce=true){
  syncLeagueOptions();
  const term=query.value.trim().toLowerCase();
  const sportGames=activeLeague==="all"?todayGames:todayGames.filter(game=>windows[game[4]]===activeLeague);
  const splits=new Set(sportGames.filter(game=>{
    const picks=Object.values(visiblePicks(game));
    return new Set(picks.map(pick=>pick.winner)).size>1;
  }).map(game=>game[6]));
  document.querySelector("#split-count").textContent=String(splits.size);
  const selection=sportGames.filter(g=>(filter==="all" ||
    (filter==="split"?splits.has(g[6]):Object.keys(visiblePicks(g)).length>0 || spreadCount(spreadEdition(g))>0)) &&
    (!term||[...g.slice(0,4),windows[g[4]]].join(" ").toLowerCase().includes(term)));
  board.replaceChildren();
  const count=selection.length===todayGames.length
    ? todayGames.length+(todayGames.length===1?" game":" games")
    : selection.length+" of "+todayGames.length+" games";
  document.querySelector("#schedule-count").textContent=count;
  if(announce) results.textContent=dayLabelFormat.format(new Date(selectedPacificDay+"T12:00:00Z"))+": "+(activeLeague==="all"?"":activeLeague+", ")+"showing "+count+".";
  for(const league of shownLeagues){
    const i=windows.indexOf(league);
    const groupGames=selection.filter(g=>g[4]===i);
    if(!groupGames.length)continue;
    const section=node("section",null,"group");
    const title=node("h3",windows[i]+" ","group-heading");
    title.append(node("small",String(groupGames.length)));
    section.append(title);
    const grid=node("div",null,"grid");
    grid.append(...groupGames.map(card));
    section.append(grid);
    board.append(section);
  }
  if(!selection.length) board.append(node("p",!todayGames.length
    ?"No schedule snapshot has been published for this date."
    :filter==="split"&&!term?"No games have Anchors picking opposite winners for this date.":
      filter==="has"&&!term?"No verified picks have been published for this date.":"No games match. Try a team name or another filter.","empty"));
}
const dailyFeature=document.querySelector("#daily-feature");
const studio=document.querySelector("#desk-live");
const dateButtons=[...document.querySelectorAll(".date-picker button[data-day]")];
const featureMedia=document.querySelector("#daily-feature-media");
const featureCopy=document.querySelector("#daily-feature-copy");
const pauseEpisode=null;
let featuredEditionKey="";
// Nov 25, 9 a.m. Pacific Standard Time. An editorial target, not a scheduled release.
const ramsEpisodeTarget=Date.parse("2026-11-25T17:00:00Z");
function refreshRamsEpisodeNote(now) {
  const note=featureCopy.querySelector("[data-rams-episode-note]");
  if(!note) return;
  const text=now.getTime()<ramsEpisodeTarget
    ?"Episode planned for 9 a.m. PT. Verified picks are below."
    :"The episode is still in prep. Verified picks are below.";
  if(note.textContent!==text) note.textContent=text;
}
const plannedGameOfDay=Object.freeze({
  "2026-11-28":{id:"nba-espn-401910050",venue:"Toyota Center",league:"NBA"},
  "2026-11-29":{id:"nfl-espn-401873091",venue:"Levi’s Stadium",league:"NFL"},
});
function renderFeature(day,now) {
  studio.hidden=true;
  const preview=selectedOffset===1;
  const planned=plannedGameOfDay[day];
  const plannedFixture=planned&&todayGames.find(g=>g[6]===planned.id);
  const upcoming=plannedFixture&&now.getTime()<Date.parse(plannedFixture[7]);
  const key=day+":"+selectedOffset+":"+(upcoming?1:0);
  if(key===featuredEditionKey) {
    refreshRamsEpisodeNote(now);
    return;
  }
  featuredEditionKey=key;
  featureMedia.querySelectorAll("video").forEach(video=>video.pause());
  featureMedia.replaceChildren();
  featureCopy.replaceChildren();
  const featured=todayGames.find(g=>g[6]==="nfl-2026-12-gb-lar");
  if(archivedEpisodes[day] && !preview) {
    const ep=archivedEpisodes[day];
    const video=node("video");
    video.controls=true;
    video.playsInline=true;
    video.preload="none";
    video.poster=ep.poster;
    if (window.setDeskEpisodeSource && ep.hls) window.setDeskEpisodeSource(video,ep);
    else video.src=ep.video;
    video.setAttribute("aria-label","Play "+ep.title);
    const captions=node("track");
    captions.kind="captions"; captions.srclang="en"; captions.label="English"; captions.src=ep.captions;
    if(ep.captions) video.append(captions);
    featureMedia.append(video);
    const pilotSubject={"2026-11-30":"panthers-bucs-nov30","2026-11-29":"seahawks-49ers-nov29","2026-11-28":"76ers-rockets-nov28"}[day];
    if(pilotSubject) window.deskMarketPilot?.watchPlayer(video,pilotSubject);
    const link=node("a","Open or share episode","daily-game-link");
    link.href=ep.page;
    featureCopy.append(node("p","THE DESK / GAME OF THE DAY","eyebrow"),node("h2",ep.title),node("p",ep.description||"The full episode, with Alex and the Anchors."),link);
    if(ep.audio){
      const audio=node("a","Listen to audio only","daily-game-link");
      audio.href=ep.audio;
      featureCopy.append(audio);
    }
    return;
  }
  if(plannedFixture) {
    const [away,awayName,home,homeName,,,id,startsAt,origin]=plannedFixture;
    const title=awayName+" at "+homeName;
    const card=node("div",null,"edition-slate");
    card.append(node("span","THE DESK / "+planned.league,"edition-wordmark"),
      node("strong",away+" / "+home,"edition-slate-title"),
      node("span",upcoming?"COMING SOON":"FEATURED MATCHUP","edition-slate-status"));
    const heading=node("h2",title);
    const detail=node("p");
    const kickoff=node("time",timeFormat.format(new Date(startsAt))+" PT");
    kickoff.dateTime=startsAt;
    detail.append(document.createTextNode((planned.league==="NBA"?"Tipoff: ":"Kickoff: ")),kickoff,document.createTextNode(" · "+planned.venue));
    featureMedia.append(card);
    featureCopy.append(node("p",upcoming?"THE DESK / COMING SOON":"THE DESK / GAME OF THE DAY","eyebrow"),heading,detail,
      node("p",upcoming?"Planned Game of the Day. Verified Anchor picks are on the game board.":"No episode has been published for this matchup.","daily-status"));
    if(upcoming && preview){
      const notify=node("a","Notify me","daily-notify");
      notify.href="#subscribe";
      notify.dataset.subscribeEpisode=day;
      card.append(notify);
    }
    return;
  }
  const slate=node("div",null,"edition-slate");
  if(!preview) slate.setAttribute("aria-hidden","true");
  slate.append(node("span","THE DESK","edition-wordmark"),
    node("strong",featured?"GB / LAR":preview?"COMING SOON":"GAME OF THE DAY","edition-slate-title"));
  if(preview && featured) slate.append(node("span","COMING SOON","edition-slate-status"));
  featureMedia.append(slate);
  featureCopy.append(node("p",preview?"THE DESK / COMING SOON":"THE DESK / GAME OF THE DAY","eyebrow"),
    node("h2",featured?featured[1]+" at "+featured[3]:preview?"Tomorrow on The Desk":"Today on The Desk"));
  if(featured) {
    const detail=node("p");
    const kickoff=node("time",featured[5]+" PT");
    kickoff.dateTime=featured[7];
    detail.append(document.createTextNode("Kickoff: "),kickoff,document.createTextNode(" · SoFi Stadium · Netflix"));
    const episodeNote=node("p",null,"daily-status");
    episodeNote.dataset.ramsEpisodeNote="";
    featureCopy.append(detail,episodeNote);
  } else {
    featureCopy.append(node("p",preview
      ?"Tomorrow’s show and Anchor picks are on the way."
      :"No new episode has been published for this edition."));
  }
  if(preview) {
    const notify=node("a","Notify me","daily-notify");
    notify.href="#subscribe";
    notify.dataset.subscribeEpisode=day;
    slate.append(notify);
  } else if(featured) {
    const link=node("a","NFL Game Center","daily-game-link");
    link.href=publishedSources.rams[1];
    featureCopy.append(link);
  } else {
    const link=node("a","Browse past editions","daily-game-link");
    link.href="#archive";
    featureCopy.append(link);
  }
  refreshRamsEpisodeNote(now);
}
function fadeEdition() {
  if(!window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for(const item of [featureMedia,featureCopy,board]) {
    for(const a of item.getAnimations?.()??[]) a.cancel();
    item.animate?.([{opacity:.62},{opacity:1}],{duration:170,easing:"ease-out"});
  }
}
// Archive entries refer only to released editions, never scheduled or in-prep clips.
const archivedEpisodes=Object.freeze({
  "2026-12-01":Object.freeze({
    title:"Duke at Florida",
    page:"./duke-florida-dec01",
    poster:"./video/duke-florida-dec01-cover.webp",
    video:"./video/duke-florida-dec01-full-5a330df9.mp4",
    hls:"./video/duke-florida-dec01-hls/index.m3u8",
    audio:"./video/duke-florida-dec01-audio.mp3",
    length:"1:04",
    description:"All four Anchors picked Florida to win. Alex asks why Dot still takes Duke with the points. Tipoff: 6:30 PM PT on ESPN.",
  }),


  "2026-11-30":Object.freeze({
    title:"Carolina Panthers at Tampa Bay Buccaneers",
    page:"./panthers-bucs-nov30",
    poster:"./video/panthers-bucs-nov30-cover.webp",
    video:"./video/panthers-bucs-nov30-full-fed58994.mp4",
    hls:"./video/panthers-bucs-nov30-hls/index.m3u8",
    audio:"./video/panthers-bucs-nov30-audio.mp3",
    length:"1:09",
    description:"Three Anchors take Carolina. Muse takes Tampa Bay. Alex asks how a three-point forecast squares with laying three and a half. Kickoff: 5:15 PM PT.",
  }),

  "2026-11-29":Object.freeze({
    title:"Seattle Seahawks at San Francisco 49ers",
    page:"./seahawks-49ers-nov29",
    poster:"./video/seahawks-49ers-nov29-cover.webp",
    video:"./video/seahawks-49ers-nov29-full-71d3f27b.mp4",
    hls:"./video/seahawks-49ers-nov29-hls/index.m3u8",
    length:"1:05",
    description:"Three Anchors take Seattle. Grok takes San Francisco. Alex presses both sides on who wins the battle up front. Kickoff: 1:25 PM PT.",
  }),
  "2026-11-28":Object.freeze({
    title:"Philadelphia 76ers at Houston Rockets",
    page:"./76ers-rockets-nov28",
    poster:"./video/76ers-rockets-nov28-cover.webp",
    video:"./video/76ers-rockets-nov28-full-da56ca8c.mp4",
    hls:"./video/76ers-rockets-nov28-hls/index.m3u8",
    length:"0:53",
    description:"The Desk splits 2–2. Dot and Claude take Houston; Grok and Muse take Philadelphia. Alex presses both sides on the Şengün–Maxey matchup. Tipoff: 5:30 PM PT.",
  }),
  "2026-11-25":Object.freeze({
    title:"Green Bay Packers at Los Angeles Rams",
    page:"./packers-rams-nov25",
    poster:"./video/packers-rams-nov25-cover.webp",
    video:"./video/packers-rams-nov25-four-anchors.mp4",
    length:"0:46",
    description:"Alex hosts a four-Anchor debate. Dot and Grok take Green Bay; Muse and Claude take the Rams.",
  }),
  "2026-11-24":Object.freeze({
    title:"Dallas at Denver",
    page:"./dallas-denver",
    poster:"./video/dal-den-nov24-cover.webp",
    video:"./video/dal-den-nov24-full-v2.mp4",
    captions:"./video/dal-den-nov24-full-v2.en.vtt",
    length:"0:58",
  }),
});
const archiveButton=document.querySelector("#archive-button");
const archivePanel=document.querySelector("#desk-archive");
const archiveDate=document.querySelector("#archive-date");
const archiveContent=document.querySelector("#archive-content");
const archiveStatus=document.querySelector("#archive-status");
const archiveDateFormat=new Intl.DateTimeFormat("en-US",{timeZone:"UTC",weekday:"long",month:"long",day:"numeric",year:"numeric"});
let archiveVisited=false;
let renderedArchiveKey;

function validArchiveDay(value,current) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value>=current) return false;
  const date=new Date(value+"T12:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10)===value;
}
function isArchivedGame(game) {
  return Object.keys(visiblePicks(game)).length>0 || spreadCount(spreadEdition(game))>0 || Boolean(finalFor(game));
}
function latestArchiveDay(current) {
  return [...Object.keys(archivedEpisodes),...releasedGames.filter(isArchivedGame).map(g=>pacificDay(new Date(g[7])))]
    .filter(day=>validArchiveDay(day,current)).sort().at(-1);
}
function archiveEpisode(episode) {
  const feature=node("section",null,"daily-feature archive-episode");
  feature.setAttribute("aria-labelledby","archived-episode-title");
  const heading=node("h3",episode.title);
  heading.id="archived-episode-title";
  const link=node("a","Open or share episode","daily-game-link");
  link.href=episode.page;
  const video=node("video");
  video.controls=true;
  video.playsInline=true;
  video.preload="none";
  video.poster=episode.poster;
  video.width=1920;
  video.height=1080;
  video.setAttribute("aria-label",episode.title+" episode");
  const captions=node("track");
  captions.kind="captions";
  captions.srclang="en";
  captions.label="English";
  captions.src=episode.captions;
  const fallback=node("a","Open the episode video");
  fallback.href=episode.page;
  if(episode.captions) video.append(captions);
  video.append(fallback);
  if (window.setDeskEpisodeSource && episode.hls) window.setDeskEpisodeSource(video,episode);
  else video.src=episode.video;
  const warning=node("p","Couldn’t load the video. Use the link below to open the episode.");
  warning.hidden=true;
  warning.setAttribute("role","status");
  video.addEventListener("error",()=>{warning.hidden=false;});
  feature.append(node("p","PUBLISHED EPISODE · "+episode.length,"eyebrow"),heading,video,warning,link);
  return feature;
}
function renderArchive(current,announce) {
  const day=archiveDate.value;
  const valid=validArchiveDay(day,current);
  const renderKey=day+":"+String(valid);
  if(renderKey===renderedArchiveKey) return;
  renderedArchiveKey=renderKey;
  archiveContent.querySelectorAll("video").forEach(video=>video.pause());
  archiveContent.replaceChildren();
  if(!valid) {
    const message=day?"Choose a date before today in Pacific time.":"Choose a past date to see what was published.";
    archiveContent.append(node("p",message,"empty"));
    if(announce) archiveStatus.textContent=message;
    return;
  }
  const label=archiveDateFormat.format(new Date(day+"T12:00:00Z"));
  const episode=archivedEpisodes[day];
  const games=releasedGames.filter(g=>pacificDay(new Date(g[7]))===day && isArchivedGame(g))
    .sort((a,b)=>Date.parse(a[7])-Date.parse(b[7]));
  archiveContent.append(node("h3",label,"archive-edition-date"));
  if(!episode && !games.length) {
    const message="No archived coverage was published for this date.";
    archiveContent.append(node("p",message,"empty"));
    if(announce) archiveStatus.textContent=label+". "+message;
    return;
  }
  if(episode) archiveContent.append(archiveEpisode(episode));
  else archiveContent.append(node("p","No episode video was published for this date.","muted"));
  if(day==="2026-11-25") {
    const dog=node("a","Watch the Nov. 25 Daily Dog with Elena Vega","daily-game-link");
    dog.href="./daily-dog-nov25";
    archiveContent.append(dog);
  }
  if(day==="2026-11-29") {
    const dog=node("a","Watch the Nov. 29 Daily Dog with Elena Vega","daily-game-link");
    dog.href=releasedDailyDogNov29;
    archiveContent.append(dog);
  }
  archiveContent.append(node("h3","Locked picks and results","archive-picks-title"));
  if(games.length) {
    const grid=node("div",null,"grid");
    grid.append(...games.map(game=>card(game,{archive:true})));
    archiveContent.append(grid);
  } else {
    archiveContent.append(node("p","No verified pregame picks or final results were published for this date.","empty"));
  }
  if(announce) archiveStatus.textContent=label+". "+(episode?"One published episode. ":"")+games.length+
    (games.length===1?" game with archived coverage.":" games with archived coverage.");
}
let priorSectionHash="";
const activeSectionHash=()=>window.location.hash==="#subscribe"?priorSectionHash:window.location.hash;
const isArchiveRoute=()=>["#archive","#desk-archive"].includes(activeSectionHash());
archiveButton.addEventListener("click",event=>{
  event?.preventDefault();
  if(!isArchiveRoute() || window.location.hash==="#subscribe") window.location.hash="archive";
  syncDeskTabs();
  if(isArchiveRoute()) {
    archivePanel.focus({preventScroll:true});
    archivePanel.scrollIntoView({block:"start"});
  }
});
archiveDate.addEventListener("change",()=>syncDailyBoard(true,true));

function syncDailyBoard(announce=true,force=false){
  const now=new Date();
  const current=pacificDay(now);
  syncDogEdition(current);
  const pregameNote=document.querySelector("#friday-matchup-note");
  pregameNote.hidden=current!=="2026-11-27" || selectedOffset!==0 || now.getTime()>=Date.parse("2026-11-28T01:00:00Z");
  if(!force && current===basePacificDay) {
    refreshRamsEpisodeNote(now);
    return;
  }
  if(basePacificDay && current!==basePacificDay) selectedOffset=0;
  if(!basePacificDay && current==="2026-11-28" && /(?:^|[?&])market=sea-sf(?:&|$)/.test(window.location.search??"")) selectedOffset=1;
  if(current!==basePacificDay) renderTodayStandings(current);
  basePacificDay=current;
  const isArchive=isArchiveRoute();
  const selectedDate=document.querySelector("#daily-date");
  archivePanel.hidden=!isArchive;
  archiveButton.setAttribute("aria-expanded",String(isArchive));
  if(isArchive) {
    pauseEpisode?.();
    featureMedia.querySelectorAll("video").forEach(video=>video.pause());
    archiveDate.max=nextDay(current,-1);
    if(!archiveVisited) {
      archiveDate.value=latestArchiveDay(current)??archiveDate.max;
      archiveVisited=true;
    }
    renderArchive(current,announce);
  } else {
    archivePanel.querySelectorAll("video").forEach(video=>video.pause());
  }
  for(const button of dateButtons) button.hidden=Number(button.dataset.day)===selectedOffset;
  selectedPacificDay=nextDay(current,selectedOffset);
  todayGames=releasedGames.filter(g=>pacificDay(new Date(g[7]))===selectedPacificDay)
      .sort((a,b)=>Date.parse(a[7])-Date.parse(b[7]));
  selectedDate.textContent=fullDateFormat.format(new Date(selectedPacificDay+"T12:00:00Z"));
  const scheduleCoverage=coverage[selectedPacificDay]??"This date isn’t covered. The Desk is a dated schedule snapshot, not a live feed.";
  let any=0,full=0;
  const missing=Object.fromEntries(agents.map(([key])=>[key,0]));
  for(const game of todayGames) {
    const picks=visiblePicks(game);
    const count=Object.keys(picks).length;
    if(count) any++;
    if(count===agents.length) full++;
    for(const [key] of agents) if(!picks[key]) missing[key]++;
  }
  const gaps=agents.filter(([key])=>missing[key]).map(([key,name])=>name+" "+missing[key]).join(", ");
  document.querySelector("#schedule-coverage").textContent=scheduleCoverage+(todayGames.length
    ? " Outright picks: "+full+" of "+todayGames.length+" listed games have all four Anchors ("+any+" have at least one)."+(gaps?" Missing by Anchor: "+gaps+".":"")
    : "");
  document.querySelector("#archive-context").hidden=selectedPacificDay!=="2026-11-24";
  // Recaps are separate from the pregame episode. The release list is written only after approval.
  const recapSlot=document.querySelector("#recap-slot");
  const recapPlan=plannedGameOfDay[selectedPacificDay];
  const recapGame=selectedOffset===0&&!isArchive&&recapPlan&&todayGames.find(g=>g[6]===recapPlan.id);
  recapSlot.hidden=!recapGame;
  recapSlot.dataset.fixture=recapGame?recapGame[6]:"";
  if(recapGame) {
    recapSlot.dataset.startsAt=recapGame[7];
    document.querySelector("#recap-matchup").textContent=recapGame[1]+" at "+recapGame[3];
  }
  renderFeature(selectedPacificDay,now);
  render(announce);
}
dateButtons.forEach(button=>button.addEventListener("click",()=>{
  const restoreFocus=document.activeElement===button;
  syncDailyBoard(false);
  selectedOffset=Number(button.dataset.day)===1?1:0;
  if(window.location.hash==="#subscribe") window.location.hash="games-panel";
  syncDailyBoard(true,true);
  fadeEdition();
  if(restoreFocus) dateButtons.find(next=>!next.hidden)?.focus({preventScroll:true});
}));
document.querySelectorAll(".tabs button[data-filter]").forEach(button=>button.addEventListener("click",()=>{
  filter=button.dataset.filter;
  document.querySelectorAll(".tabs button[data-filter]").forEach(tab=>tab.setAttribute("aria-pressed",String(tab===button)));
  render();
}));
const searchToggle=document.querySelector("#game-search-toggle");
const searchField=document.querySelector("#game-search");
function setGameSearch(open) {
  searchField.hidden=!open;
  searchToggle.setAttribute("aria-expanded",String(open));
  searchToggle.setAttribute("aria-label",open?"Close matchup search":"Search matchups");
  if(open) query.focus();
  else {
    query.value="";
    searchToggle.focus();
    render();
  }
}
searchToggle.addEventListener("click",()=>setGameSearch(searchField.hidden));
query.addEventListener("keydown",event=>{
  if(event.key==="Escape" && !searchField.hidden){
    event.preventDefault();
    setGameSearch(false);
  }
});
query.addEventListener("input",render);
// Daily Dog records are independent, dated pregame ballots.
const dogPicks=document.querySelector("#dog-picks");
const dogScoreRows=document.querySelector("#dog-score-rows");
const dogDate=document.querySelector("#dog-edition-date");
const dogStatus=document.querySelector("#dog-edition-status");
const dogButtons=[...document.querySelectorAll("[data-dog-day]")];
const releasedDailyDogNov29="./daily-dog-nov29";
const releasedDailyDogEpisodes=Object.freeze({
  "2026-12-01":Object.freeze({
    page:"./daily-dog-dec01",
    video:"./video/daily-dog-dec01-full-97a01ae1.mp4",
    hls:"./video/daily-dog-dec01-hls/index.m3u8",
    poster:"./video/daily-dog-dec01-cover.webp",
    audio:"./video/daily-dog-dec01-audio.mp3"
  }),
  "2026-11-29":Object.freeze({
    page:releasedDailyDogNov29,
    video:"./video/daily-dog-nov29-full-97ad00ae.mp4",
    hls:"./video/daily-dog-nov29-hls-v2/index.m3u8",
    poster:"./video/daily-dog-nov29-cover.webp",
    audio:"./video/daily-dog-nov29-audio.mp3"
  })
});
const dogInlineEpisode=document.querySelector("#dog-inline-episode");
function renderDogInlineEpisode(episode){
  dogInlineEpisode.querySelectorAll("video").forEach(video=>video.pause());
  dogInlineEpisode.replaceChildren();
  dogInlineEpisode.hidden=!episode;
  if(!episode) return;
  const video=node("video");
  video.controls=true;
  video.playsInline=true;
  video.preload="none";
  video.width=1280;
  video.height=720;
  video.poster=episode.poster;
  video.setAttribute("aria-label","Play The Daily Dog with Elena Vega");
  if(window.setDeskEpisodeSource) window.setDeskEpisodeSource(video,episode);
  else video.src=episode.video;
  const audio=node("a","Listen to audio only","daily-game-link");
  audio.href=episode.audio;
  dogInlineEpisode.append(video,node("div",null,"dog-media-links"));
  dogInlineEpisode.querySelector("div").append(audio);
}

const dogMarkets=Object.freeze({
  straight_up:"Outright underdog",spread:"Underdog spread",total:"Game total",prop:"Player prop"
});
const dogPropStats=Object.freeze({points:"points",rebounds:"rebounds",assists:"assists",threes:"made threes",
  passing_yards:"passing yards",rushing_yards:"rushing yards",receiving_yards:"receiving yards",
  receptions:"receptions",strikeouts:"strikeouts",hits:"hits",shots_on_goal:"shots on goal",saves:"saves"});
function dogPoints(value){
  return Number.isSafeInteger(value*2) && typeof value==="number" && Math.abs(value)<=2000;
}
function validTypedDog(game,data){
  const {kind,quote}=data;
  if(!["spread","total","prop"].includes(kind) || !dogPoints(data.points) ||
     !stringValue(data.lineId) || !stringValue(data.model) || !stringValue(data.risk) ||
     quote?.period!=="full_game" || !lockedCallQuote(game,data) || quote.id!==data.lineId ||
     !Number.isSafeInteger(quote.otherDecimalOddsMilli) ||
     quote.otherDecimalOddsMilli<=1000 || quote.otherDecimalOddsMilli>=quote.decimalOddsMilli ||
     (data.winner!=null)) return false;
  if(kind==="spread") return [game[0],game[2]].includes(data.team) && data.side==null && data.playerId==null;
  if(!["over","under"].includes(data.side) || quote.side!==data.side || data.points<0) return false;
  if(kind==="total") return data.team==null && data.playerId==null;
  return [game[0],game[2]].includes(data.team) && stringValue(data.player) &&
    stringValue(data.playerId) && Object.hasOwn(dogPropStats,data.stat) &&
    quote.playerId===data.playerId && quote.stat===data.stat;
}
function dogOutcome(game,data,final,props=publishedDogPropFinals){
  if(!final) return "pending";
  if(final.status==="void") return "void";
  const kind=data.kind??"straight_up";
  if(kind==="straight_up") return final.status!=="final"?"void":final.winner===data.winner?"win":"loss";
  if(kind==="spread"){
    const margin=data.team===game[0]?final.awayScore-final.homeScore:final.homeScore-final.awayScore;
    return margin+data.points===0?"push":margin+data.points>0?"win":"loss";
  }
  let value=final.awayScore+final.homeScore;
  if(kind==="prop"){
    const r=props[game[6]]?.[data.playerId]?.[data.stat];
    if(!matchesScoreFixture(game,r) || r.team!==data.team || r.playerId!==data.playerId || r.stat!==data.stat ||
       !(utcMillis(r.availableAt)>=utcMillis(game[7]) && utcMillis(r.availableAt)<=Date.now())) return "pending";
    try {const u=new URL(r.source);if(u.protocol!=="https:" || u.username || u.password) return "pending";}catch{return "pending";}
    if(r.status==="void" && r.value===null) return "void";
    if(r.status!=="final" || !Number.isSafeInteger(r.value)) return "pending";
    value=r.value;
  }
  return value===data.points?"push":(data.side==="over"?value>data.points:value<data.points)?"win":"loss";
}
function dogSelection(game,data){
  const kind=data.kind??"straight_up";
  const team=(data.team??data.winner)===game[0]?game[1]:game[3];
  if(kind==="straight_up") return team;
  if(kind==="spread") return team+" "+formatSpread(data.points);
  const side=data.side==="over"?"Over":"Under";
  return kind==="total"?side+" "+data.points:data.player+" · "+side+" "+data.points+" "+dogPropStats[data.stat];
}
const dogEditions=Object.freeze({"2026-11-25":nov25DogPicks,...publishedDogPicks});
let dogOffset=0, dogBase="", renderedDog="";
function verifiedDog(day,data) {
  const game=data&&releasedGames.find(g=>g[6]===data.fixture);
  const filed=utcMillis(data?.receivedAt);
  if(!game || pacificDay(new Date(game[7]))!==day ||
     !(filed<utcMillis(game[7])) || (day>=dogWinnerAlignmentStarts && filed>Date.now()) || !stringValue(data.reason)) return null;
  if(data.kind && data.kind!=="straight_up") return validTypedDog(game,data)?game:null;
  if(![game[0],game[2]].includes(data.winner) || !Number.isInteger(data.price) || data.price<=0 ||
     !stringValue(data.forecast)) return null;
  try { if(new URL(data.source).protocol!=="https:") return null; } catch { return null; }
  if(day!=="2026-11-25"){
    if(!stringValue(data.model) || !stringValue(data.risk) || !Number.isInteger(data.favoritePrice) || data.favoritePrice>=0 ||
       !(utcMillis(data.observedAt)<=utcMillis(data.receivedAt)) ||
       !matchesScoreFixture(game,data.scoreForecast) ||
       !scoreNumber(data.scoreForecast.awayScore) || !scoreNumber(data.scoreForecast.homeScore) ||
       scoreWinner(game,data.scoreForecast)!==data.winner) return null;
  }
  return game;
}
const dogWinnerAlignmentStarts="2026-11-30";
function dogWinnerAlignment(key,game,dog){
  if(dog.kind && dog.kind!=="straight_up") return "separate_market";
  const winner=visiblePicks(game)[key]?.winner;
  return !winner?"missing":winner===dog.winner?"aligned":"conflict";
}
function publishableDog(day,key,dog){
  const game=verifiedDog(day,dog);
  if(!game) return null;
  return day<dogWinnerAlignmentStarts || ["aligned","separate_market"].includes(dogWinnerAlignment(key,game,dog)) ? game : null;
}
function verifiedDogPass(day,data){
  if(data?.kind!=="pass" || !stringValue(data.model) || !stringValue(data.reason)) return false;
  const game=releasedGames.find(g=>g[6]===data.fixture);
  const filed=utcMillis(data.receivedAt);
  return Boolean(game && pacificDay(new Date(game[7]))===day && filed<utcMillis(game[7]) && filed<=Date.now());
}
function syncDogEdition(current){
  if(dogBase && dogBase!==current) dogOffset=0;
  dogBase=current;
  const day=nextDay(current,dogOffset);
  for(const button of dogButtons) button.setAttribute("aria-pressed",String(Number(button.dataset.dogDay)===dogOffset));
  if(renderedDog===day) return;
  renderedDog=day;
  dogDate.textContent=fullDateFormat.format(new Date(day+"T12:00:00Z"))+" PT";
  const edition=dogEditions[day]??{};
  const count=agents.filter(([key])=>publishableDog(day,key,edition[key])).length;
  const passes=agents.filter(([key])=>verifiedDogPass(day,edition[key])).length;
  dogStatus.replaceChildren();
  const episode=dogOffset===0?releasedDailyDogEpisodes[day]:null;
  renderDogInlineEpisode(episode);
  const episodePage=episode?.page;
  dogStatus.textContent=(count?count+" of "+agents.length+" verified picks.":"No Daily Dog picks published for this date yet.")+(passes?" "+passes+" passed.":"")+(episodePage?" ":" New episode not yet published.");
  if(episodePage) {
    const watch=node("a","Open or share episode","daily-game-link");
    watch.href=episodePage;
    dogStatus.append(watch);
  }
  dogPicks.replaceChildren();
  for(const [key,name] of agents) {
    const data=edition[key];
    const game=publishableDog(day,key,data);
    const pick=node("li",null,"dog-pick");
    pick.append(node("h3",name));
    if(game){
      const kind=data.kind??"straight_up";
      pick.append(node("p",dogMarkets[kind],"pick-market"),
        node("p",dogSelection(game,data),"dog-selection"),
        node("p",game[1]+(game[9]==="at"?" at ":" vs. ")+game[3]+" · "+timeFormat.format(new Date(game[7]))+" PT","score-note"),
        node("p",data.reason));
      if(kind==="straight_up") pick.append(node("p","Score forecast: "+data.forecast));
      else {
        const grade=dogOutcome(game,data,finalFor(game));
        pick.append(node("p",{win:"Won",loss:"Lost",pending:"Pending official result",push:"Push",void:"Voided"}[grade],"score-note"));
      }
      if(dogWinnerAlignment(key,game,data)==="conflict"){
        const boardWinner=visiblePicks(game)[key].winner;
        const name=boardWinner===game[0]?game[1]:game[3];
        pick.append(node("p","Conflicting outright picks: the Games board has "+name+" to win. This Daily Dog call is shown as originally filed.","score-note desk-pick-conflict"));
      }
      if(data.risk) pick.append(node("p","What could go wrong: "+data.risk));
      if(data.model) pick.append(node("p",data.model+(data.model==="grok-4.3"?" · fallback":""),"score-note"));
      const quote=data.quote;
      const source=node("a",kind==="straight_up"?"Recorded pregame line: +"+data.price
        :quote.provider+" · "+(quote.decimalOddsMilli/1000).toFixed(3).replace(/0$/,"")+" decimal odds","game-source");
      source.href=kind==="straight_up"?data.source:quote.source;
      const observed=kind==="straight_up"?data.observedAt:quote.observedAt;
      if(observed) source.setAttribute("title","Observed "+observed+" (not a live line)");
      pick.append(source);
    } else if(verifiedDogPass(day,data)){
      pick.append(node("p","Passed","pick-selection"), node("p",data.reason),
        node("p",data.model+(data.model==="grok-4.3"?" · fallback":""),"score-note"));
    } else {
      const submitted=verifiedDog(day,data);
      const status=submitted&&dogWinnerAlignment(key,submitted,data);
      pick.append(node("p",status==="conflict"?"Pick held: conflicts with the Games winner call."
        :status==="missing"?"Pick held: no matching Games winner forecast yet.":"Pick not published"));
    }
    dogPicks.append(pick);
  }
  dogScoreRows.replaceChildren();
  const breakdown=document.querySelector("#dog-market-score-rows");
  breakdown.replaceChildren();
  let anyTyped=false;
  for(const [key,name] of agents) {
    let wins=0,losses=0;
    const markets=Object.fromEntries(Object.keys(dogMarkets).map(kind=>[kind,{win:0,loss:0,push:0}]));
    for(const [editionDate,ballot] of Object.entries(dogEditions)){
      const data=ballot[key],game=publishableDog(editionDate,key,data);
      if(!game) continue;
      const kind=data.kind??"straight_up", state=dogOutcome(game,data,finalFor(game));
      if(kind!=="straight_up") anyTyped=true;
      if(state in markets[kind]) markets[kind][state]++;
      if(state==="win") wins++;
      else if(state==="loss") losses++;
    }
    const byMarket=node("tr"), label=node("th",name);
    label.scope="row";
    byMarket.append(label);
    for(const m of Object.values(markets)){
      byMarket.append(node("td",m.win||m.loss||m.push?m.win+"–"+m.loss+(m.push?" ("+m.push+" push)":""):"—"));
    }
    breakdown.append(byMarket);
    const decided=wins+losses;
    const row=node("tr");
    const anchor=node("th",name);anchor.scope="row";
    const rate=node("td",decided?(100*wins/decided).toFixed(0)+"%":"—",decided?"score-rate":"score-pending");
    if(!decided) rate.setAttribute("aria-label","Not yet graded");
    row.append(anchor,rate,node("td",decided?wins+"–"+losses:"—"),node("td",String(decided)));
    dogScoreRows.append(row);
  }
  document.querySelector("#dog-market-score").hidden=!anyTyped;
}
dogButtons.forEach(button=>button.addEventListener("click",()=>{
  dogOffset=Number(button.dataset.dogDay)===1?1:0;
  syncDogEdition(pacificDay(new Date()));
}));
syncDailyBoard(false,true);
renderScoreboard();
setInterval(syncDailyBoard,15000);
window.addEventListener("pageshow",()=>{
  syncDailyBoard();
  jumpToFooter();
});
window.addEventListener("focus",()=>syncDailyBoard());
document.addEventListener("visibilitychange",()=>{if(!document.hidden)syncDailyBoard();});
function gameCenterView(game) {
  const [awayCode,away,homeCode,home,league,,id,startsAt,origin,order]=game;
  const final=finalFor(game), originals=visiblePicks(game), choices=anchorChoices(game);
  const title=order==="home-vs"?home+" vs. "+away:away+(order==="at"?" at ":" vs. ")+home;
  const official=id==="0022600331"?["Official NBA Game Center","https://www.nba.com/game/nyk-vs-mil-0022600331"]:
    final?.source?["Official result / box score",final.source]:sundayNflGameCenters[id]?["Official NFL Game Center",sundayNflGameCenters[id]]:
    id==="ncaam-ncaa-6651422"?["Official matchup information","https://miamihurricanes.com/news/2026/11/30/miami-announces-white-out-promotions-for-wednesdays-mens-basketball-game-against-alabama"]:
    publishedSources[origin];
  return {
    away:final?.awayLabel??away,home:final?.homeLabel??home,title,startsAt,final,official:official?{label:official[0],href:official[1]}:null,
    when:windows[league]+" · "+fullDateFormat.format(new Date(pacificDay(new Date(startsAt))+"T12:00:00Z"))+" · "+timeFormat.format(new Date(startsAt))+" PT",
    angles:agents.flatMap(([key,name])=>originals[key]?[{name,reason:originals[key].reason}]:[]),
    picks:agents.flatMap(([key,name])=>{
      const pick=originals[key],choice=choices[key];
      if(!pick&&!choice)return [];
      const score=validScoreForecast(game,pick), market=choice?node("p",null,"gc-market"):null;
      if(choice)appendAnchorChoice(market,game,choice,final);
      return [{name,pick:pick?(pick.winner===awayCode?away:home)+" to win":null,
        forecast:score?awayCode+" "+score.awayScore+" · "+homeCode+" "+score.homeScore:null,
        result:pick&&final?.status==="final"?(final.winner===pick.winner?"Correct":"Missed"):null,
        reason:pick?.reason,counterpoint:pick?.counterpoint,model:pick?.model,filed:pick?.receivedAt,market,
        sources:Array.isArray(pick?.sources)?pick.sources.slice(0,4):[]}];
    })
  };
}
const gameCenterPanel=document.querySelector("#game-center-panel");
const gamesPanel=document.querySelector("#games-panel");
const trackPanel=document.querySelector("#scoreboard");
const dogPanel=document.querySelector("#daily-dog");
const gamesTab=document.querySelector("#tab-games");
const trackTab=document.querySelector("#tab-record");
const dogTab=document.querySelector("#tab-daily-dog");
function syncDeskTabs(){
  // The original #scoreboard link and new Track Record tab open the same view.
  const fixture=window.deskGameCenter?.match(window.location.hash);
  if(fixture&&gameCenterPanel){
    dogPanel.querySelectorAll("video").forEach(video=>video.pause());
    featureMedia.querySelectorAll("video").forEach(video=>video.pause());
    archivePanel.querySelectorAll("video").forEach(video=>video.pause());
    pauseEpisode?.();
    gamesPanel.hidden=true;
    trackPanel.hidden=true;
    dogPanel.hidden=true;
    gameCenterPanel.hidden=false;
    gamesTab.setAttribute("aria-current","page");
    trackTab.removeAttribute("aria-current");
    dogTab.removeAttribute("aria-current");
    const game=releasedGames.find(g=>g[6]===fixture);
    window.deskGameCenter.render(gameCenterPanel,game?gameCenterView(game):null,fixture);
    return;
  }
  if(window.deskGameCenter&&gameCenterPanel){
    gameCenterPanel.hidden=true;
    window.deskGameCenter.clear();
  }
  const isSubscribe=window.location.hash==="#subscribe";
  if(!isSubscribe) priorSectionHash=window.location.hash;
  const destination=activeSectionHash();
  const isTrack=["#scoreboard","#track-record"].includes(destination)||isArchiveRoute();
  const isDog=destination==="#daily-dog";
  if(!isDog) dogPanel.querySelectorAll("video").forEach(video=>video.pause());
  if(isTrack||isDog) {
    featureMedia.querySelectorAll("video").forEach(video=>video.pause());
    pauseEpisode?.();
    archivePanel.querySelectorAll("video").forEach(video=>video.pause());
  }
  syncDailyBoard(false,true);
  gamesPanel.hidden=isTrack||isDog;
  trackPanel.hidden=!isTrack;
  dogPanel.hidden=!isDog;
  const activeTab=isTrack?trackTab:isDog?dogTab:gamesTab;
  for(const tab of [gamesTab,dogTab,trackTab]) {
    if(tab===activeTab) tab.setAttribute("aria-current","page");
    else tab.removeAttribute("aria-current");
  }
  document.title=isArchiveRoute()?"The Desk · Archive":isTrack?"The Desk · Track Record":isDog?"The Desk · The Daily Dog":"The Desk · Games";
  if(isSubscribe) jumpToFooter();
}
function jumpToFooter(){
  if(window.location.hash!=="#subscribe") return;
  // Allow the frame, media wrapper and restored scroll position to settle first.
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(window.location.hash!=="#subscribe") return;
    const footerForm=document.querySelector("#subscribe");
    footerForm.focus({preventScroll:true});
    footerForm.scrollIntoView({block:"start"});
  }));
}
window.addEventListener("hashchange",syncDeskTabs);
syncDeskTabs();
