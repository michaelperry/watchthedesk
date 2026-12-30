import {footballTeams} from './college-football.mjs';

// Only full-game binary, half-point O/U contracts. Reject first-half, team
// totals and any mismatch between the question, written payout and line.
const normalize=s=>String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 .replace(/[.’'\-]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^la /,'los angeles ');
// Some college markets label outcomes by school and identify teams by
// mascot. Use exact known aliases rather than fuzzy prefixes.
const schools=new Map([['app state mountaineers','appalachian state'],['middle tennessee blue raiders','middle tennessee'],
 ['western michigan broncos','western michigan'],['texas state bobcats','texas state'],
 ['louisiana ragin cajuns','louisiana'],['jacksonville state gamecocks','jacksonville state'],
 ['stanford cardinal','stanford'],['oregon state beavers','oregon state'],
 ['liberty flames','liberty'],['new mexico lobos','new mexico']]);
export const schoolMatch=(label,team)=>schools.get(normalize(team))===normalize(label);
// ESPN display name -> exchange outcome. Share the same league-specific
// pairs across discovery, quote checks and settlement. Keep the additional
// aliases out of the separate total-line parser, which has no league input.
// Preserve word boundaries and campus qualifiers. A school by itself, a
// shared mascot or a provider abbreviation must never establish a new pair.
const collegeKey=v=>typeof v==='string'?v.normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
 .toLowerCase().replace(/[.’']/g,'').replace(/[()]/g,' ').replace(/[\s-]+/g,' ').trim():'';
const pairs=rows=>new Map(rows.map(([full,label])=>[collegeKey(full),collegeKey(label)]));
const footballRows=[
 ...footballTeams.map(([school,mascot])=>[school+' '+mascot,school,mascot]),
 ['Appalachian State Mountaineers','Appalachian State','Mountaineers'],
 ['App State Mountaineers','Appalachian State','Mountaineers'],['Miami Hurricanes','Miami (FL)','Hurricanes'],
 ['Delaware Blue Hens','Delaware',"Fightin' Blue Hens"],['Southern Jaguars','Southern University','Jaguars'],
 ['Nicholls Colonels','Nicholls State','Colonels'],['UL Monroe Warhawks','Louisiana-Monroe','Warhawks'],
 ['UAlbany Great Danes','University at Albany','Great Danes'],['Pennsylvania Quakers','Penn','Quakers'],
 ['Long Island University Sharks','LIU','Sharks'],['Central Connecticut Blue Devils','Central Connecticut State','Blue Devils'],
 ['Massachusetts Minutemen','UMass','Minutemen'],['UNLV Rebels','UNLV',"Runnin' Rebels"],
 ['Grambling Tigers','Grambling State','Tigers'],['SE Louisiana Lions','Southeastern Louisiana','Lions'],
 ['UT Martin Skyhawks','Tennessee-Martin','Skyhawks']
];
const football=pairs(footballRows);
const mascots=pairs(footballRows.map(([,school,mascot])=>[school,mascot]));
export const footballSchool=(school,mascot)=>
 mascots.get(collegeKey(school))===collegeKey(mascot)?school:null;
const basketball=pairs([
 ['uconn huskies','connecticut huskies'],['se louisiana lions','southeastern louisiana lions'],
 ['ualbany great danes','albany great danes'],['seattle u redhawks','seattle redhawks'],
 ['merrimack warriors','merrimack college warriors'],['nc state wolfpack','north carolina state wolfpack'],
 ['pennsylvania quakers','penn quakers'],['ut rio grande valley vaqueros','Texas-Rio Grande Valley Vaqueros'],
 ['american university eagles','american eagles'],['unc greensboro spartans','uncg spartans'],
 ['detroit mercy titans','detroit titans'],['iu indianapolis jaguars','iu indy jaguars'],
 ['siu edwardsville cougars','siue cougars'],['boston university terriers','boston terriers'],
 ['covenant fighting scots','covenant scots'],['thomas night hawks','Thomas (GA) Night Hawks'],
 // Remaining non-identical names in the ESPN Division I and Gamma cbb
 // directories. Do not expand abbreviations outside these complete names.
 ['App State Mountaineers','Appalachian State Mountaineers'],
 ['Cal State Bakersfield Roadrunners','Bakersfield Roadrunners'],
 ['Cal State Northridge Matadors','CSUN Matadors'],
 ['Central Connecticut Blue Devils','Central Connecticut State Blue Devils'],
 ['Delaware Blue Hens',"Delaware Fightin' Blue Hens"],
 ['Florida International Panthers','Florida International Golden Panthers'],
 ['Grambling Tigers','Grambling State Tigers'],['Grand Canyon Lopes','Grand Canyon Antelopes'],
 ['LSU New Orleans Privateers','New Orleans Privateers'],['Long Island University Sharks','LIU Sharks'],
 ["Louisiana Ragin' Cajuns","Louisiana-Lafayette Ragin' Cajuns"],['McNeese Cowboys','McNeese State Cowboys'],
 ['Queens University Royals','Queens (NC) Royals'],['South Carolina Upstate Spartans','USC Upstate Spartans'],
 ['St. Thomas Tommies','St. Thomas (MN) Tommies'],['UC San Diego Tritons','California-San Diego Tritons'],
 ['UL Monroe Warhawks','Louisiana-Monroe Warhawks'],['UMass Lowell River Hawks','Massachusetts-Lowell River Hawks'],
 ['UNC Wilmington Seahawks','UNCW Seahawks'],['UNLV Rebels',"UNLV Runnin' Rebels"],
 ['Bowie State Bulldogs','Bowie St. Bulldogs'],
 ['Park University Gilbert Buccaneers','Park-Gilbert Buccaneers'],
 // CUNE and the host confirm the Nebraska campus despite ESPN's nickname.
 // https://gobison.com/game-center/17747 and https://www.cune.edu/athletics/teams/basketball/schedule
 ['Concordia (NE) Clippers','Concordia (NE) Bulldogs']
]);
export const exchangeAlias=(label,team,league)=>{
 if(league==='nhl')return collegeKey(team)==='utah mammoth'&&collegeKey(label)==='utah';
 const aliases=league==='ncaaf'?football:league==='ncaam'?basketball:null;
 if(!aliases)return false;
 const full=collegeKey(team),short=collegeKey(label);
 return !!full&&!!short&&(league==='ncaam'&&full===short||aliases.get(full)===short);
};
const match=(short,full)=>schoolMatch(short,full)||short.length>=3&&(short===full||full.endsWith(' '+short));
export function totalLine(question,rules,line,away,home){
 const m=String(question).match(/^(.+?) vs\.? (.+?): O\/U (\d{1,3}\.5)$/i);
 if(!m||!/^[0-9]{1,3}\.5$/.test(String(line))||Number(line)!==Number(m[3]))return null;
 const a=normalize(away),h=normalize(home),x=normalize(m[1]),y=normalize(m[2]);
 if(!match(x,a)||!match(y,h)||match(x,h)||match(y,a))return null;
 const over=String(rules).match(/resolve to ["“]Over["”] if (.+?) combine to score (\d+) or more (?:points|goals) in this game\./i);
 const under=String(rules).match(/If the combined total is less than (\d+), this market will resolve to ["“]Under["”]/i);
 if(!over||!under||Number(over[2])!==Number(line)+.5||over[2]!==under[1]||
    normalize(over[1]).replace(/^the /,'')!==x+' and '+y)return null;
 return Number(line);
}
export function totalIndex(p,m,outcomes){
 if(m.sportsMarketType!=='totals'||!['under','over'].includes(p.side)||!Number.isFinite(p.line)||
    !p.question||p.question!==m.question||p.rules!==m.description||
    totalLine(m.question,m.description,m.line,p.away,p.home)!==p.line)return -1;
 const names=outcomes.map(x=>String(x).toLowerCase());
 return ['under/over','over/under'].includes(names.join('/'))?names.indexOf(p.side):-1;
}
