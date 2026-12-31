// Only these schools' calendar formats, time zones and home courts have been
// checked. Never follow a URL supplied by a scoreboard or a prior fixture.
const schools=new Map([
  ['3101',{code:'UTU',name:'Utah Tech University',shortName:'Utah Tech',zone:'America/Denver',
    schedule:'https://utahtechtrailblazers.com/sports/mens-basketball/schedule/2026-27'}],
  ['70',{code:'IDHO',name:'University of Idaho',shortName:'Idaho',zone:'America/Los_Angeles',
    schedule:'https://govandals.com/sports/mens-basketball/schedule/2026-27',
    venueId:'7264',court:'ICCU Arena',city:'Moscow, Idaho'}]
]);

async function confirms(school,opponent,home,instant,get) {
  const res=await get(school.schedule,{method:'GET',redirect:'error',credentials:'omit',cache:'no-store',
    headers:{accept:'text/html'},signal:AbortSignal.timeout(6000)});
  const limit=2*1024*1024;
  if(res.status!==200||!res.body||Number(res.headers.get('content-length'))>limit)return false;
  const chunks=[];
  let size=0;
  for await(const chunk of res.body){
    size+=chunk.byteLength;
    if(size>limit)return false;
    chunks.push(chunk);
  }
  const html=Buffer.concat(chunks,size).toString('utf8');
  // Both sites put their own school first, even for away games. The event
  // title distinguishes At from Vs. Each calendar uses its school's clock.
  const local=new Intl.DateTimeFormat('sv-SE',{timeZone:school.zone,year:'numeric',month:'2-digit',
    day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(instant).replace(' ','T');
  const events=[];
  for(const [,json] of html.matchAll(/<script\s+type=["']application\/ld\+json["']\s*>([^<]*)<\/script>/gi)){
    for(const e of [JSON.parse(json)].flat()){
      if(e?.['@type']==='SportsEvent'&&e.startDate?.slice(0,10)===local.slice(0,10))events.push(e);
    }
  }
  const [e]=events;
  return events.length===1&&e.startDate===local&&e.eventStatus===null&&
    e.homeTeam?.name===school.name&&e.awayTeam?.name===opponent.shortName&&
    e.name===school.name+(school===home?' Vs ':' At ')+opponent.shortName&&
    e.location?.name===home.court&&e.location?.address?.streetAddress===home.city;
}

// Corroborate an existing start only. No new identity, time or game status
// can come from a college calendar. Any disagreement keeps the hold.
export async function schoolStartSources(row,prior,get) {
  const {away,home,espnEventId}=row, a=schools.get(away.teamId),h=schools.get(home.teamId);
  const instant=Date.parse(prior.startsAt);
  if(row.league!=='NCAAM'||!a||!h?.venueId||row.venueId!==h.venueId||row.neutral||
      instant-row.start!==3600000||prior.order!=='at'||prior.id!=='ncaam-espn-'+espnEventId||
      prior.espnEventId!==espnEventId||prior.sourceFixtureId!==espnEventId||
      prior.awayTeamId!==away.teamId||prior.homeTeamId!==home.teamId||
      prior.awayCode!==a.code||prior.homeCode!==h.code||away.abbr!==a.code||home.abbr!==h.code||
      (row.state==='scheduled'&&prior.state!=='scheduled'))return;
  const proof=await Promise.all([confirms(a,h,h,instant,get),confirms(h,a,h,instant,get)]).catch(()=>null);
  if(proof?.every(Boolean))return [a.schedule,h.schedule];
}
