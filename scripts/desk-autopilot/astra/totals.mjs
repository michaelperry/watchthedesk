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
const football=new Map([...schools,
 ['east carolina pirates','east carolina'],['south carolina gamecocks','south carolina'],
 ['oklahoma state cowboys','oklahoma state'],['clemson tigers','clemson'],
 ['houston cougars','houston'],['oregon ducks','oregon'],
 ['penn state nittany lions','penn state'],['kentucky wildcats','kentucky'],
 ['miami hurricanes',normalize('Miami (FL)')],['utah utes','utah']]);
const basketball=new Map([
 ['uconn huskies','connecticut huskies'],['se louisiana lions','southeastern louisiana lions'],
 ['ualbany great danes','albany great danes'],['seattle u redhawks','seattle redhawks'],
 ['merrimack warriors','merrimack college warriors'],['nc state wolfpack','north carolina state wolfpack'],
 ['pennsylvania quakers','penn quakers'],['ut rio grande valley vaqueros',normalize('Texas-Rio Grande Valley Vaqueros')],
 ['american university eagles','american eagles'],['unc greensboro spartans','uncg spartans'],
 ['detroit mercy titans','detroit titans'],['iu indianapolis jaguars','iu indy jaguars'],
 ['siu edwardsville cougars','siue cougars'],['boston university terriers','boston terriers'],
 ['covenant fighting scots','covenant scots'],['thomas night hawks',normalize('Thomas (GA) Night Hawks')],
 // The schedule uses a space where the exchange uses a hyphen. Keep
 // the accepted spellings explicit when rechecking the outcome token.
 ['culver stockton wildcats',normalize('Culver-Stockton Wildcats')],
 ['minnesota morris cougars',normalize('Minnesota-Morris Cougars')]]);
export const collegeAlias=(label,team,league)=>{
 const aliases=league==='ncaaf'?football:league==='ncaam'?basketball:null;
 return !!aliases&&aliases.get(normalize(team))===normalize(label);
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
