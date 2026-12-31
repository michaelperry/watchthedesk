// Only the signed schedule writer can corroborate a school start against
// both team calendars. Keep that instant on the fixture and use the earlier
// ESPN time for market matching, quote expiry and trading. Any other
// disagreement, stale observation or incomplete proof closes this path.
const pt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',dateStyle:'short'});
export function marketStart(f,now){
  if(f.forecastCutoff==null)return f.startsAt;
  const start=Date.parse(f.startsAt),cutoff=Date.parse(f.forecastCutoff),seen=Date.parse(f.observedAt);
  if(f.league!=='NCAA men’s basketball'||f.order!=='at'||!['scheduled','live'].includes(f.state)||
     !/^\d+$/.test(f.espnEventId)||f.id!=='ncaam-espn-'+f.espnEventId||f.sourceFixtureId!==f.espnEventId||
     f.homeTeamId!=='70'||f.homeCode!=='IDHO'||f.awayTeamId!=='3101'||f.awayCode!=='UTU'||
     f.signed!==1&&!/^[a-f0-9]{64}$/.test(f.identitySignature)||
     !Array.isArray(f.scheduleSources)||f.scheduleSources.length!==2||
     f.scheduleSources[0]!=='https://utahtechtrailblazers.com/sports/mens-basketball/schedule/2026-27'||
     f.scheduleSources[1]!=='https://govandals.com/sports/mens-basketball/schedule/2026-27'||
     start-cutoff!==3600000||pt.format(start)!==pt.format(cutoff)||
     now!=null&&!(seen<=now+30000&&seen>now-45*60000))return;
  return f.forecastCutoff;
}

export function marketFixture(f,now){
  const startsAt=marketStart(f,now);
  if(startsAt)return startsAt===f.startsAt?f:{...f,startsAt};
}
