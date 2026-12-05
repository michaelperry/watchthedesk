// Read-only sports evidence refresh. Never receives model keys or runs inference.
const leagues={nba:'basketball/nba',nfl:'football/nfl',nhl:'hockey/nhl'};
const dateKey=ms=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms)).replaceAll('-','');
export async function collectEvidence(get=fetch,now=Date.now()){
 const evidence=[],audit=[];
 const targets=Object.entries(leagues).flatMap(([league,path])=>Array.from({length:8},(_,day)=>({league,path,day:dateKey(now+day*86400000)})));
 for(let i=0;i<targets.length;i+=6)await Promise.all(targets.slice(i,i+6).map(async ({league,path,day})=>{
  const url=`https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard?dates=${day}&limit=100`;
  try{const response=await get(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});audit.push({url,status:response.status,at:new Date().toISOString()});if(!response.ok)return;const data=await response.json();
   for(const event of (data.events||[]).slice(0,100)){const c=event.competitions?.[0];if(!c||Date.parse(event.date)<=now+180000||Date.parse(event.date)>now+8*86400000)continue;
    evidence.push({league,name:event.name,date:event.date,status:event.status?.type?.name,source:event.links?.[0]?.href||url,observedAt:new Date().toISOString(),teams:(c.competitors||[]).map(t=>({name:t.team?.displayName,side:t.homeAway,records:t.records,statistics:t.statistics,leaders:(t.leaders||[]).slice(0,3).map(x=>({stat:x.name,leaders:(x.leaders||[]).map(y=>({name:y.athlete?.displayName,value:y.displayValue}))}))}))});
   }
  }catch{audit.push({url,status:'unavailable',at:new Date().toISOString()})}
 }));
 return {capturedAt:new Date().toISOString(),evidence,audit};
}
if(process.argv[1]===new URL(import.meta.url).pathname){
 if(!process.env.DESK_EVIDENCE_SYNC_TOKEN)throw Error('Protected evidence connection is missing.');
 const data=await collectEvidence();if(!data.evidence.length)throw Error('No current sports evidence was received. Existing feed was preserved.');
 const response=await fetch('https://watchthedesk.com/api/desk-scenario/evidence',{method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),headers:{Authorization:'Bearer '+process.env.DESK_EVIDENCE_SYNC_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(data)});
 if(!response.ok)throw Error('Evidence refresh returned HTTP '+response.status+'. No credentials or payload printed.');
 const result=await response.json();console.log(`Sports evidence refreshed: ${result.records} future fixtures, observed ${data.capturedAt}. No model inference or wager sent.`);
}
