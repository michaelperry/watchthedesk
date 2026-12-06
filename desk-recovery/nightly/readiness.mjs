// Read-only readiness gate. It does not collect ballots or release anything.
import {pathToFileURL} from 'node:url';
const KEY=/^[a-zA-Z0-9-]{2,96}$/;
const OWNERS=['dot','grok','muse','claude','neon'];
const PT=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
export const dayAt=time=>PT.format(new Date(time));
export const offsetDay=(day,offset)=>new Date(Date.parse(day+'T12:00:00Z')+offset*86400000).toISOString().slice(0,10);
export const upcomingDays=time=>[1,2].map(n=>offsetDay(dayAt(time),n));
export function parseSchedule(body){
 const start='const publishedFixtures = Object.freeze(',index=body.indexOf(start);
 if(index<0)throw Error('canonical_fixture_literal_missing');
 const jsonStart=index+start.length,tail=body.slice(jsonStart),match=/^\[([\s\S]*?)\n\]\);/.exec(tail);
 if(!match)throw Error('canonical_fixture_literal_invalid');
 const rows=JSON.parse(match[0].slice(0,-2).replace(/,\s*\]$/, '\n]'));if(!Array.isArray(rows))throw Error('canonical_fixture_shape_invalid');return rows;
}
export function assessNightly({schedule,board,now,postRollover=false}){
 const targetDays=postRollover?[dayAt(now),offsetDay(dayAt(now),1)]:upcomingDays(now), status=[];
 for(const day of targetDays){
  const canonical=schedule.filter(g=>typeof g.startsAt==='string'&&Number.isFinite(Date.parse(g.startsAt))&&dayAt(g.startsAt)===day);
  const invalid=new Set(canonical.filter(g=>!KEY.test(g.id)||!g.awayCode||!g.homeCode||g.awayCode===g.homeCode||!g.source).map(g=>g.id));
  const index=new Map();for(const row of canonical){if(index.has(row.id))invalid.add(row.id);index.set(row.id,row);}
  const edition=(board?.days||[]).find(v=>v.day===day),completeByAnchor=Object.fromEntries(OWNERS.map(a=>[a,0]));let complete=0,matched=0,mismatches=0,noPregame=0;
  const games=new Map();for(const g of edition?.games||[]){if(games.has(g.id))invalid.add(g.id);games.set(g.id,g);}
  for(const [id,f] of index){
   if(invalid.has(id))continue;
   const row=games.get(id);if(!row)continue;
   if(row.away!==f.away||row.home!==f.home){mismatches++;continue;}
   matched++;
   const valid=new Set();const picks=Array.isArray(row.picks)?row.picks:[];
   for(const a of OWNERS){
    const rs=picks.filter(p=>p.anchor===a);
    if(rs.length!==1)continue;
    const x=rs[0].forecast,t=Date.parse(x?.receivedAt),start=Date.parse(f.startsAt);
    if(!x||!Number.isFinite(t)||t>=start||t>now||![row.away,row.home].includes(x.team)||!Number.isInteger(x.awayScore)||!Number.isInteger(x.homeScore)||x.awayScore<0||x.homeScore<0||x.awayScore===x.homeScore||(x.awayScore>x.homeScore?row.away:row.home)!==x.team)continue;
    valid.add(a);completeByAnchor[a]++;
   }
   if(valid.size===OWNERS.length)complete++;
   else if(Date.parse(f.startsAt)<=now)noPregame++;
  }
  const shapeOK=!!edition&&matched===canonical.length&&mismatches===0&&invalid.size===0&&games.size===index.size;
  const gate=!canonical.length?'no_verified_schedule':!edition?'edition_not_exposed':!shapeOK?'fixture_identity_gap':complete!==canonical.length?'picks_incomplete':'complete';
  status.push({day,gate,eligibleFixtures:canonical.length,liveMatchedFixtures:matched,expectedPicks:canonical.length*OWNERS.length,postedValidatedPicks:Object.values(completeByAnchor).reduce((a,b)=>a+b,0),fullCoverageFixtures:complete,completeByAnchor,invalidIds:invalid.size,mismatches,noPregame});
 }
 return {checkedAt:new Date(now).toISOString(),status,complete:status.every(x=>x.gate==='complete'),note:'Counts describe the published board only, not hidden receipts or permission to spend. An absent schedule/edition never passes.'};
}
async function read(url,get=fetch){
 const r=await get(url,{method:'GET',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error('source_http_'+r.status);
 const body=await r.text();if(Buffer.byteLength(body)>3500000)throw Error('source_size_limit');return body;
}
export async function liveReadiness({now=Date.now(),get=fetch,postRollover=false}={}){
 const site='https://watchthedesk.com', schedule=site+'/desk-schedule.js';
 const [a,b]=await Promise.all([read(schedule,get),read(site+'/desk-terminal-picks-v1.json',get)]);
 if(a!==await read(schedule,get))throw Error('schedule_changed_during_read');
 return assessNightly({schedule:parseSchedule(a),board:JSON.parse(b),now,postRollover});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 liveReadiness({postRollover:process.argv.includes('--post-rollover')}).then(value=>{console.log(JSON.stringify(value));if(!value.complete)process.exitCode=2;}).catch(error=>{console.error(/^(canonical_fixture_|source_http_|source_size_limit|schedule_changed_)/.test(error?.message)?error.message:'nightly_sources_unavailable');process.exitCode=3;});
}
