// The overnight schedule and ESPN use different IDs and abbreviations.
// Only reviewed school IDs with both source labels qualify for an alias.
// These are team identities, independent of any particular game's date or picks.
const schoolCodes = new Map([
  ['ILL ST', ['Illinois St.', 'ILST', '2287', 'Illinois State Redbirds']],
  ['MURRAY', ['Murray St.', 'MUR', '93', 'Murray State Racers']],
  ['HOLYCR', ['Holy Cross', 'HC', '107', 'Holy Cross Crusaders']],
  ['TX A&M', ['Texas A&M', 'TA&M', '245', 'Texas A&M Aggies']],
  ['MTSTMY', ["Mount St. Mary's", 'MSM', '116', "Mount St. Mary's Mountaineers"]],
  ['NEB', ['Nebraska', 'NEB', '158', 'Nebraska Cornhuskers']],
  ['MANHAT', ['Manhattan', 'MAN', '2363', 'Manhattan Jaspers']],
  ['WAGNER', ['Wagner', 'WAG', '2681', 'Wagner Seahawks']],
  ['COPPIN', ['Coppin St.', 'COPP', '2154', 'Coppin State Eagles']],
  ['LIBRTY', ['Liberty', 'LIB', '2335', 'Liberty Flames']],
  ['MIDTEN', ['Middle Tenn.', 'MTSU', '2393', 'Middle Tennessee Blue Raiders']],
  ['UAB', ['UAB', 'UAB', '5', 'UAB Blazers']],
  ['GRAMB', ['Grambling', 'GRAM', '2755', 'Grambling Tigers']],
  ['DUKE', ['Duke', 'DUKE', '150', 'Duke Blue Devils']],
  ['NC A&T', ['N.C. A&T', 'NCAT', '2448', 'North Carolina A&T Aggies']],
  ['HOWARD', ['Howard', 'HOW', '47', 'Howard Bison']],
  ['GRNBAY', ['Green Bay', 'GB', '2739', 'Green Bay Phoenix']],
  ['NO DAK', ['North Dakota', 'UND', '155', 'North Dakota Fighting Hawks']],
  ['NICHST', ['Nicholls', 'NICH', '2447', 'Nicholls Colonels']],
  ['HOUCHR', ['Houston Christian', 'HCU', '2277', 'Houston Christian Huskies']],
  ['JACKST', ['Jackson St.', 'JKST', '2296', 'Jackson State Tigers']],
  ['OKLA', ['Oklahoma', 'OU', '201', 'Oklahoma Sooners']],
  ['ID ST', ['Idaho St.', 'IDST', '304', 'Idaho State Bengals']],
  ['UC DAV', ['UC Davis', 'UCD', '302', 'UC Davis Aggies']],
  ['BECOOK', ['Bethune-Cookman', 'BCU', '2065', 'Bethune-Cookman Wildcats']],
  ['IOWA', ['Iowa', 'IOWA', '2294', 'Iowa Hawkeyes']],
  ['CLE ST', ['Cleveland St.', 'CLE', '325', 'Cleveland State Vikings']],
  ['N COLO', ['Northern Colo.', 'UNCO', '2458', 'Northern Colorado Bears']],
  ['C OF C', ['Col. of Charleston', 'COFC', '232', 'Charleston Cougars']],
  ['ORE ST', ['Oregon St.', 'ORST', '204', 'Oregon State Beavers']]
]);
const college = 'NCAA men’s basketball';
const sides = ['away','home'];
function team(row, side) {
  const code = row[side+'Code'];
  if (row.league !== college || !/^ncaam-ncaa-\d+$/.test(row.id)) return code;
  return schoolCodes.get(code)?.[1] ?? code;
}
function overlaps(a,b) {
  return a.league === b?.league && Date.parse(a.startsAt) === Date.parse(b.startsAt) &&
    sides.some(x=>sides.some(y=>a[x+'Code']===b[y+'Code'] || team(a,x)===team(b,y)));
}
function confirmed(old,f) {
  const hockey = f.league==='NHL';
  if (hockey ? !/^nhl-\d+$/.test(old.id) : f.league!==college || !/^ncaam-ncaa-\d+$/.test(old.id)) return false;
  if (!/^\d+$/.test(f.espnEventId) || f.sourceFixtureId!==f.espnEventId ||
      f.id!==(hockey?'nhl':'ncaam')+'-espn-'+f.espnEventId || f.fixtureId!==f.id ||
      !/^\d+$/.test(f.awayTeamId) || !/^\d+$/.test(f.homeTeamId) || f.awayTeamId===f.homeTeamId ||
      !(old.order===f.order || !hockey && old.order==='vs' && f.order==='at')) return false;
  const path = hockey?'hockey/nhl':'basketball/mens-college-basketball';
  if (typeof f.source!=='string' || !f.source.startsWith('https://site.api.espn.com/apis/site/v2/sports/'+path+'/scoreboard?')) return false;
  return sides.every(side=>{
    const code = old[side+'Code'];
    if (hockey) return code===f[side+'Code'] && old[side]===f[side];
    const school = schoolCodes.get(code);
    return school && old[side]===school[0] && f[side+'Code']===school[1] &&
      f[side+'TeamId']===school[2] && f[side]===school[3];
  });
}

// Only replace an unused, unambiguous schedule placeholder. Never translate a
// forecast, re-key a receipt, or permit the first of two competing IDs to win.
export function fixtureSlot(f, known, packet) {
  const clashes=known.filter(g=>overlaps(g,f));
  if (packet.fixtures.some(other=>other?.id!==f.id && overlaps(f,other))) return {conflict:true};
  if (!clashes.length) return {};
  const old=clashes[0];
  if (clashes.length!==1 || !confirmed(old,f) ||
      packet.fixtures.some(g=>g?.id===old.id) ||
      packet.picks.some(g=>g?.fixtureId===old.id) || packet.finals.some(g=>g?.fixtureId===old.id)) return {conflict:true};
  return {replace:old};
}
