// Pure identity checks shared by collection-time attachment and capture-time
// validation. Source times are validated as supplied, never rewritten.
const WINDOW=30*60000;
const norm=value=>String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const at=value=>typeof value==='string'&&value.trim()?Date.parse(value):NaN;
const names=fixture=>Array.isArray(fixture?.teams)?fixture.teams.map(t=>t?.name):[];
const pair=values=>Array.isArray(values)&&values.length===2&&values.every(v=>typeof v==='string'&&norm(v))&&norm(values[0])!==norm(values[1])?values.map(norm).sort().join('|'):null;
const sameName=(short,full)=>{short=norm(short);full=norm(full);return !!short&&!!full&&(short===full||full.endsWith(' '+short)||short.endsWith(' '+full));};
const oneToOne=(short,full)=>{if(!pair(short)||!pair(full))return false;const matches=short.map(s=>full.map((f,i)=>sameName(s,f)?i:-1).filter(i=>i>=0));return matches.every(m=>m.length===1)&&matches[0][0]!==matches[1][0];};
export const hasVerifiedSportsbookIdentity=reference=>reference?.fixtureStartsAt!==undefined||reference?.fixtureTeams!==undefined||reference?.fixtureIdentity!==undefined;

export function sportsbookFixtureIdentityMatches(reference,fixture,market=null){
 if(!reference||!fixture||reference.league!==fixture.league||!String(reference.marketId??'').trim())return false;
 const fixtureAt=at(fixture.date||fixture.startsAt),originalAt=at(reference.startsAt),fixtureTeams=names(fixture);
 if(!Number.isFinite(fixtureAt)||!Number.isFinite(originalAt)||!pair(fixtureTeams))return false;
 if(market&&(String(market.marketId)!==String(reference.marketId)||market.league!==reference.league||at(market.startsAt)!==originalAt))return false;
 const ids=[reference.espnEventId,reference.fixtureEspnEventId].filter(v=>v!==null&&v!==undefined);
 if(ids.some(v=>!/^\d+$/.test(String(v)))||new Set(ids.map(String)).size>1||ids.length&&String(fixture.espnEventId??'')!==String(ids[0]))return false;
 if(!hasVerifiedSportsbookIdentity(reference)){
  // Legacy references were attached only by exact full NFL team names/time.
  return reference.league==='nfl'&&originalAt===fixtureAt&&(!market||pair(market.teamNames)===pair(fixtureTeams));
 }
 const verifiedAt=at(reference.fixtureStartsAt),providerAt=at(reference.providerStartsAt);
 if(verifiedAt!==fixtureAt||pair(reference.fixtureTeams)!==pair(fixtureTeams)||!Number.isFinite(providerAt)||Math.max(originalAt,verifiedAt,providerAt)-Math.min(originalAt,verifiedAt,providerAt)>WINDOW)return false;
 if(market&&!oneToOne(market.teamNames,fixtureTeams))return false;
 const identity=reference.fixtureIdentity;
 if(identity){
  if(identity.status!=='unique_verified_fixture')return false;
  for(const [field,time] of [['marketStartsAt',originalAt],['fixtureStartsAt',verifiedAt],['providerStartsAt',providerAt]])if(identity[field]!==undefined&&at(identity[field])!==time)return false;
  if(identity.teamMapping!==undefined){const mapping=identity.teamMapping;if(!Array.isArray(mapping)||mapping.length!==2||pair(mapping.map(m=>m?.fixtureName))!==pair(fixtureTeams)||!oneToOne(mapping.map(m=>m?.marketName),fixtureTeams)||mapping.some(m=>!sameName(m?.marketName,m?.fixtureName))||market&&pair(mapping.map(m=>m?.marketName))!==pair(market.teamNames))return false;}
 }
 return true;
}
