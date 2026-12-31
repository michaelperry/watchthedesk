// Read-only readiness gate. It does not collect ballots or release anything.
import {pathToFileURL} from 'node:url';
import {fixtureSlot} from '../../public/desk-fixture-aliases.js';
import {parseSchedule} from '../../scripts/desk-autopilot/schedule.mjs';
import {LEAGUES} from '../../scripts/desk-autopilot/picks/fixtures.mjs';
import {MODEL} from '../../scripts/desk-autopilot/astra/analyze.mjs';
import {auditLedger} from '../../scripts/desk-autopilot/astra/ledger.mjs';
import {DAILY_BUDGET,MIN_BUY,purchaseBudget} from '../../scripts/desk-autopilot/astra/policy.mjs';
import {deskFunds,deskPacing} from '../../scripts/desk-autopilot/astra/pacing.mjs';
export {parseSchedule};
const KEY=/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/;
const OWNERS=['dot','grok','muse','claude','neon'];
const PT=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const hourPT=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hourCycle:'h23',hour:'2-digit'});
const minutePT=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',minute:'2-digit'});
const minutesPT=now=>Number(hourPT.format(now))*60+Number(minutePT.format(now));
export const openingDue=now=>minutesPT(now)>=390;
// Leave the first three five-minute rounds time to complete. After 8 PM
// a quiet scan is expected on days without late live games.
export const tradersDue=now=>minutesPT(now)>=375&&minutesPT(now)<1200;
const fresh=(ts,now)=>Number.isFinite(ts)&&ts<=now+30000&&now-ts<=45*60000;
export const dayAt=time=>PT.format(new Date(time));
export const offsetDay=(day,offset)=>new Date(Date.parse(day+'T12:00:00Z')+offset*86400000).toISOString().slice(0,10);
export const upcomingDays=time=>[1,2].map(n=>offsetDay(dayAt(time),n));
const targetDays=(now,postRollover)=>postRollover?[dayAt(now),offsetDay(dayAt(now),1)]:upcomingDays(now);
const leagues=new Set(['NBA','NBA Cup','NHL','NFL','NCAA football','NCAA men’s basketball']);
const leagueCode=name=>name==='NCAA football'?'NCAAF':name==='NCAA men’s basketball'?'NCAAM':name==='NBA Cup'?'NBA':name;
const ageSeconds=(at,now)=>Number.isFinite(at)&&at<=now+30000?Math.ceil(Math.max(0,now-at)/1000):null;
const observed=f=>typeof f?.observedAt==='string'?Date.parse(f.observedAt):NaN;
const label=x=>typeof x==='string' && x.trim() && x.length<=1000 && !/[<>\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(x);
function sourceUrl(value){
 try {const u=new URL(value);return u.protocol==='https:' && !u.username && !u.password;}
 catch {return false;}
}
// The public schedule is a frozen baseline. A live fixture may extend that
// inventory, but a conflicting identity must never replace a released game.
function expectedFixtures(schedule,day,packet){
 const canonical=schedule.filter(g=>typeof g.startsAt==='string'&&Number.isFinite(Date.parse(g.startsAt))&&dayAt(g.startsAt)===day);
 const index=new Map(schedule.map(f=>[f.id,f])),seen=new Map(),conflicts=new Set();
 let liveAdded=0,aliases=0;
 if(packet!==undefined){
  if(packet?.day!==day || ![packet.fixtures,packet.picks,packet.finals].every(Array.isArray))
   throw Error('live_board_invalid_'+day);
  for(const f of packet.fixtures){
   const id=f?.id,start=Date.parse(f?.startsAt);
   if(typeof id!=='string'||!KEY.test(id)||!leagues.has(f.league)||!Number.isFinite(start)||
     !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(f.startsAt)||
     new Date(start).toISOString().slice(0,19)!==f.startsAt.slice(0,19)||dayAt(start)!==day||
     ![f.awayCode,f.homeCode,f.away,f.home].every(label)||f.awayCode===f.homeCode||
     !['at','vs','home-vs'].includes(f.order)){conflicts.add(id);continue;}
   if(seen.has(id)){
    if(seen.get(id)!==JSON.stringify(f))conflicts.add(id);
    continue;
   }
   seen.set(id,JSON.stringify(f));
   const known=index.get(id);
   if(known){
    if(known.league!==f.league||Date.parse(known.startsAt)!==start||
      known.awayCode!==f.awayCode||known.homeCode!==f.homeCode)conflicts.add(id);
    continue;
   }
   const slot=fixtureSlot(f,canonical,packet);
   if(!sourceUrl(f.source)||slot.conflict){conflicts.add(id);continue;}
   if(slot.replace){
    canonical[canonical.indexOf(slot.replace)]=f;
    aliases++;
   } else {canonical.push(f);liveAdded++;}
  }
 }
 return {canonical,conflicts,liveAdded,aliases};
}
// The release gate only covers future eligible games. Retain a separate,
// read-only count after kickoff, when eligibility can no longer be inferred.
function leagueCoverage(index,live,pending,uncovered,stale,counts,now,reports){
 const oldest=new Map(),out={};
 for(const f of live){
  if(!f||!pending.has(f.id))continue;
  const age=ageSeconds(observed(f),now);
  if(age!==null)oldest.set(f.id,Math.max(age,oldest.get(f.id)??0));
 }
 for(const [id,f] of index){
  const league=leagueCode(f.league);
  if(!LEAGUES.includes(league))continue;
  const past=Date.parse(f.startsAt)<=now;
  if(!past&&!pending.has(id))continue;
  const row=out[league]??={eligible:0,oldestEligibleAgeSeconds:null,staleEligible:0,dueWithoutPicks:0,
   pastStart:0,pastStartWithoutPicks:0,pastStartPartial:0};
  if(past){
   row.pastStart++;
   const n=counts.get(id)??0;
   if(!n)row.pastStartWithoutPicks++;
   else if(n<OWNERS.length)row.pastStartPartial++;
   continue;
  }
  row.eligible++;
  if(uncovered.has(id))row.dueWithoutPicks++;
  if(stale.has(id))row.staleEligible++;
  if(oldest.has(id))row.oldestEligibleAgeSeconds=Math.max(oldest.get(id),row.oldestEligibleAgeSeconds??0);
 }
 for(const r of Array.isArray(reports)?reports:[]){
  const code=leagueCode(r?.league);
  if(!LEAGUES.includes(code)||!Object.hasOwn(r,'lastCompleteAt'))continue;
  const row=out[code]??={};
  row.lastCompleteAgeSeconds=ageSeconds(Date.parse(r.lastCompleteAt),now);
  row.scheduleIncomplete=r.scheduleComplete!==true;
  if(Number.isSafeInteger(r.unbound)&&r.unbound>=0)row.unbound=r.unbound;
 }
 return out;
}
export function assessNightly({schedule,board,now,postRollover=false,overlays}){
 const status=[];
 for(const day of targetDays(now,postRollover)){
  const {canonical,conflicts,liveAdded,aliases}=expectedFixtures(schedule,day,overlays===undefined?undefined:overlays[day]??null);
  const invalid=new Set(canonical.filter(g=>!KEY.test(g.id)||!g.awayCode||!g.homeCode||g.awayCode===g.homeCode||!g.source).map(g=>g.id));
  for(const id of conflicts)invalid.add(id);
  const index=new Map();for(const row of canonical){if(index.has(row.id))invalid.add(row.id);index.set(row.id,row);}
  const editions=(board?.days||[]).filter(v=>v.day===day),edition=editions[0],completeByAnchor=Object.fromEntries(OWNERS.map(a=>[a,0]));
  let complete=0,matched=0,mismatches=0,noPregame=0;
  const live=overlays?.[day]?.fixtures??[];
  // An absent or mismatched terminal row must not erase its missing picks.
  const pending=new Set(live.filter(f=>f?.forecastStatus==='eligible' && Date.parse(f.startsAt)>now).map(f=>f.id));
  const tracked=live.some(f=>f?.forecastStatus);
  const due=!tracked || day===dayAt(now) || (day===offsetDay(dayAt(now),1) && Number(hourPT.format(now))>=19);
  const eligible=tracked?pending.size:canonical.length;
  const duePicks=due?eligible*OWNERS.length:0;
  // Start with every due game uncovered, including missing or conflicting
  // terminal rows. Only a validated, visible pregame forecast can clear it.
  const uncovered=new Set(due?(tracked?pending:index.keys()):[]);
  const incomplete=new Set(uncovered);
  const coverageByCount=Array(OWNERS.length+1).fill(0);
  const beforeStart=f=>Date.parse(f?.startsAt)>now;
  const unverified=live.filter(f=>beforeStart(f)&&f.forecastStatus==='insufficient_evidence').length;
  const locked=live.filter(f=>beforeStart(f)&&f.forecastStatus==='locked').length;
  const stale=new Set(live.filter(f=>f&&pending.has(f.id)&&!fresh(observed(f),now)).map(f=>f.id));
  const incompleteStale=new Set(stale);
  const counts=new Map();
  const games=new Map();for(const g of edition?.games||[]){if(games.has(g.id))invalid.add(g.id);games.set(g.id,g);}
  for(const [id,f] of index){
   if(invalid.has(id))continue;
   const row=games.get(id);if(!row)continue;
   if(row.away!==f.away||row.home!==f.home){mismatches++;continue;}
   matched++;
   const current=!tracked||pending.has(id);
   if(!current&&beforeStart(f))continue;
   const valid=new Set();const picks=Array.isArray(row.picks)?row.picks:[];
   if(picks.some(p=>p==null)){
    if(current)invalid.add(id);
    continue;
   }
   for(const a of OWNERS){
    const rs=picks.filter(p=>p.anchor===a);
    if(rs.length!==1)continue;
    const x=rs[0].forecast,t=typeof x?.receivedAt==='string'?Date.parse(x.receivedAt):NaN,start=Date.parse(f.startsAt);
    if(!x||!Number.isFinite(t)||t>=start||t>now||![row.away,row.home].includes(x.team)||!Number.isInteger(x.awayScore)||!Number.isInteger(x.homeScore)||x.awayScore<0||x.homeScore<0||x.awayScore===x.homeScore||(x.awayScore>x.homeScore?row.away:row.home)!==x.team)continue;
    valid.add(a);
   }
   if(editions.length===1)counts.set(id,valid.size);
   if(!current)continue;
   for(const a of valid)completeByAnchor[a]++;
   if(valid.size && uncovered.delete(id))coverageByCount[valid.size]++;
   if(valid.size===OWNERS.length){complete++;incompleteStale.delete(id);incomplete.delete(id);}
   else if(Date.parse(f.startsAt)<=now)noPregame++;
  }
  const shapeOK=editions.length===1&&matched===canonical.length&&mismatches===0&&invalid.size===0&&games.size===index.size;
  const postedValidatedPicks=Object.values(completeByAnchor).reduce((a,b)=>a+b,0);
  const dueMissing=Math.max(0,duePicks-postedValidatedPicks);
  coverageByCount[0]=uncovered.size;
  const earliest=ids=>{
   const first=[...ids].map(id=>Date.parse(index.get(id)?.startsAt)).filter(Number.isFinite).sort((a,b)=>a-b)[0];
   return first==null?null:new Date(first).toISOString();
  };
  const gate=conflicts.size?'fixture_identity_gap':!canonical.length?'no_verified_schedule':!edition?'edition_not_exposed':!shapeOK?'fixture_identity_gap':
    !due?'not_due':dueMissing?'picks_incomplete':'complete';
  status.push({day,gate,liveAdded,aliases,eligible,duePicks,dueMissing,unverified,locked,staleEligible:stale.size,
   publicationAgeSeconds:ageSeconds(overlays?.[day]?.updatedAt,now),
   byLeague:leagueCoverage(index,live,pending,uncovered,stale,counts,now,overlays?.[day]?.reports),
   dueWithoutPicks:uncovered.size,coverageByCount,earliestUncoveredStart:earliest(uncovered),earliestIncompleteStart:earliest(incomplete),
   staleIncompleteDue:due?incompleteStale.size:0,listedFixtures:canonical.length,eligibleFixtures:eligible,liveMatchedFixtures:matched,
   expectedPicks:eligible*OWNERS.length,postedValidatedPicks,fullCoverageFixtures:complete,completeByAnchor,invalidIds:invalid.size,mismatches,noPregame});
 }
 return {checkedAt:new Date(now).toISOString(),status,complete:status.every(x=>x.gate==='complete'||x.gate==='not_due'),note:'Counts describe the published board only, not hidden receipts or permission to spend. An absent schedule/edition never passes.'};
}
async function read(url,get=fetch){
 const r=await get(url,{method:'GET',headers:{'X-Desk-QA':'1'},credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error('source_http_'+r.status);
 const body=await r.text();if(Buffer.byteLength(body)>3500000)throw Error('source_size_limit');return body;
}
export async function inspectOpening(day,get=fetch){
  let edition,ledger;
  try{
    const origin='https://watchthedesk.com/api/desk-autopilot/';
    [edition,ledger]=await Promise.all(['astra','trades'].map(async endpoint=>
      JSON.parse(await read(origin+endpoint+'?day='+day,get))));
    if(edition?.day!==day||ledger?.day!==day)return {state:'read_unavailable'};
  }catch{return {state:'read_unavailable'};}
  const e=edition.edition,s=ledger.snapshot;
  // Public pending also masks an in-flight claim. Require two explicit
  // absences here. The signed runner checks private state before claiming.
  if(edition.state==='pending'&&edition.code===null&&e===null&&ledger.state==='pending'&&s===null)
    return {state:'pending'};
  if(edition.state==='held'||ledger.state==='held')return {state:'held'};
  if(edition.state!=='published'||ledger.state!=='published'||!e||!s)return {state:'incomplete_publication'};
  try{
    const at=Date.parse(e.publishedAt),positions=e.positions;
    if(e.day!==day||e.model!==MODEL||dayAt(at)!==day||s.publishedAt!==e.publishedAt||
       e.bankroll!==DAILY_BUDGET||!Array.isArray(positions)||!['allocate','pass'].includes(e.decision)||
       (e.decision==='pass')!==(positions.length===0)||positions.some(p=>!Number.isSafeInteger(p.stake)||p.stake<MIN_BUY))
      return {state:'invalid_opening'};
    const spent=positions.reduce((sum,p)=>sum+p.stake,0);
    if(spent+e.cash!==DAILY_BUDGET||spent>(deskPacing(day,at)?.pregameLimit??DAILY_BUDGET))
      return {state:'invalid_allocation'};
    auditLedger(s,day,e);
    // The relay can keep trading with cash after a failed opening. This
    // protects the book, but does not prove a model made an opening decision.
    if(e.opening==='cash')return {state:'cash_fallback'};
    if(e.opening!=null||!Number.isFinite(Date.parse(e.capturedAt)))return {state:'invalid_opening'};
    return {state:'verified',decision:e.decision,positions:positions.length,spent,openedAt:e.publishedAt,asOf:s.asOf};
  }catch{return {state:'ledger_mismatch'};}
}

// These accounts have independent books. A decision can be a pass and
// new quotes alone can change asOf. Neither fills nor marks prove a review.
const traders=['alex','claude','dot','grok','muse'];
const near=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<1e-6;
function automaticReceipts(a,day,now){
  const receipts=new Map();
  for(const [id,r] of Object.entries(a.playReviews??{})){
    if(!r?.automatic)continue;
    if(!r.fill||r.action!=='buy'||receipts.has(r.fill))return false;
    receipts.set(r.fill,{id,at:r.at});
  }
  for(const f of a.fills){
    if(f.type!=='BUY'||!f.targetAt)continue;
    const review=receipts.get(f.id),book=Date.parse(f.bookAt),at=Date.parse(f.at);
    if(!review||f.teamFixture&&f.teamFixture!==review.id||review.at!==f.targetAt||
       f.live||!(Date.parse(f.targetAt)<book&&book<=at&&at-book<60000&&at<=now&&at<Date.parse(f.startsAt))||
       dayAt(book)!==day||!Number.isFinite(f.price)||!Number.isFinite(f.limit)||
       !(f.price>0&&f.price<=f.limit&&f.limit<1))return false;
    receipts.delete(f.id);
  }
  return receipts.size===0;
}

// Match the owner's own pregame receipt against the published choice.
function followsPick(fill,game,pick){
  const t=pick.paper,f=fill.filed;
  if(!f||Date.parse(f.at)!==Date.parse(pick.at)||Date.parse(fill.targetAt)!==Date.parse(t.at)||
     !near(fill.limit,t.entryLimit)||fill.away!==game.away||fill.home!==game.home)return false;
  if(!fill.teamFixture){
    // The published prop uses an inequality. The exchange uses the outcome name.
    const m=Number.isFinite(t.cents)&&t.selection?.match(/^(.+) ([>≥<≤]) (.+)$/);
    if(!m)return false;
    return (['>','≥'].includes(m[2])?['over','yes']:['under','no'])
      .some(side=>fill.selection===m[1]+' '+side+' '+m[3]);
  }
  if(!Array.isArray(f.score)||f.score.length!==2||
     !f.score.every((n,i)=>Number.isInteger(n)&&n===pick.score?.[i]))return false;
  const line=t.passLine??t;
  if(Number.isFinite(line.points))return fill.selection===line.selection;
  const side=pick.winner===game.awayCode?'away':pick.winner===game.homeCode?'home':null;
  return !!side&&fill.selection===game[side]&&f.team===f.winner&&f.team===pick.winner&&
    (side==='away'?f.score[0]>f.score[1]:f.score[1]>f.score[0]);
}

// Cross-check independently published price targets. A normal market scan
// can be fresh even when a whole owner's limits never reached the sampler.
// A missing line is an ordinary hold. A failed search is not evidence of one.
function limitHealth(book,panel){
  const {day,now,hostScan:scan}=book;
  if(panel?.day!==day||!Number.isSafeInteger(panel.now)||Math.abs(now-panel.now)>60000||
      !Array.isArray(panel.games))return {ready:false,state:'stale_picks'};
  const limits=scan?.limits,coverage=scan?.limitCoverage;
  const prices=new Map(),screened=new Map(),priceCounts={waiting:0,held:0,workflow:0,pending:0};
  const expected=new Map(),summary=Object.fromEntries(traders.map(who=>[who,{targets:0,listed:0,unlisted:0}]));
  for(const g of panel.games){
    if(g.state!=='scheduled'||!(Date.parse(g.startsAt)>now+180000))continue;
    // The signed scanner retires a corroborated college listing at the
    // earlier market time. A different game or a stale note cannot hide a gap.
    const m=scan?.marketStarts?.[g.id];
    if(m&&g.league==='NCAA men’s basketball'&&/^ncaam-espn-\d+$/.test(g.id)&&
       g.away&&g.home&&g.away===m.away&&g.home===m.home&&g.startsAt===m.schoolStart&&
       Date.parse(g.startsAt)-Date.parse(m.startsAt)===3600000&&dayAt(m.startsAt)===day&&
       Date.parse(m.startsAt)<=now+180000)continue;
    for(const pick of g.picks){
      const {who,paper}=pick;
      if(!traders.includes(who))continue;
      const key=who+'|'+g.id;
      if(!KEY.test(g.id)||expected.has(key)||prices.has(key))return {ready:false,state:'invalid_price_target',who};
      if(paper?.entryLimit==null){
        const at=Date.parse(paper?.at??pick.at);
        if(!(at<=panel.now))return {ready:false,state:'invalid_price_check',who};
        prices.set(key,{who,id:g.id,at,pass:paper?.decision==='pass'});
        continue;
      }
      if(!Number.isFinite(paper.entryLimit)||
         !(paper.entryLimit>0&&paper.entryLimit<1&&Date.parse(paper.at)<=panel.now))
        return {ready:false,state:'invalid_price_target',who};
      expected.set(key,{who,id:g.id,at:Date.parse(paper.at),limit:paper.entryLimit,game:g,pick});
      summary[who].targets++;
    }
  }
  if(!expected.size&&!prices.size&&!limits)return {ready:true,state:'no_targets'};
  if(!Number.isSafeInteger(limits?.at)||limits.at>now||now-limits.at>=600000||dayAt(limits.at)!==day||
     !coverage||typeof coverage!=='object'||Array.isArray(coverage))return {ready:false,state:'catalog_unverified'};
  const seen=new Map();
  let listed=0;
  for(const [who,groups] of Object.entries(coverage)){
    if(!traders.includes(who))return {ready:false,state:'invalid_catalog'};
    for(const [status,ids] of Object.entries(groups)){
      if(!['listed','unlisted','identity','schedule','ambiguous','unavailable'].includes(status)||!Array.isArray(ids))
        return {ready:false,state:'invalid_catalog',who};
      for(const id of ids){
        const key=who+'|'+id;
        if(!KEY.test(id)||seen.has(key))return {ready:false,state:'invalid_catalog',who};
        seen.set(key,status);
        if(status==='listed')listed++;
      }
    }
  }
  if(limits.checked!==seen.size||limits.matched!==listed)return {ready:false,state:'catalog_count_mismatch'};
  const gaps=[];
  let pending=0,samplingDue=false;
  // An empty catalog used to look healthy when every forecast lacked
  // prices. Account separately for holds and genuinely missing pairs.
  for(const [who,groups] of Object.entries(scan.priceChecks?.byOwner??{})){
    if(!traders.includes(who))return {ready:false,state:'invalid_price_check'};
    for(const [status,ids] of Object.entries(groups)){
      if(!['held','waiting','workflow','pending','unavailable','deferred'].includes(status)||
         !Array.isArray(ids))return {ready:false,state:'invalid_price_check',who};
      for(const id of ids){
        const key=who+'|'+id;
        if(!KEY.test(id)||screened.has(key)||seen.has(key))return {ready:false,state:'invalid_price_check',who};
        screened.set(key,status);
      }
    }
  }
  for(const [key,{who,id,at,pass}] of prices){
    if(at>limits.at&&now-at<300000){pending++;continue;}
    const status=screened.get(key);
    if(status==='held'&&!pass||status==='workflow'&&pass||status==='pending'&&limits.at-at>=300000)
      gaps.push({who,id,reason:'price_state_mismatch'});
    else if(Object.hasOwn(priceCounts,status))priceCounts[status]++;
    else gaps.push({who,id,reason:status?'price_'+status:'price_not_checked'});
  }
  for(const [key,{who,id,at,limit,game,pick}] of expected){
    const status=seen.get(key);
    const account=book.accounts.find(a=>a?.who===who),s=summary[who];
    const buy=account?.fills?.find(f=>f.type==='BUY'&&
      (f.teamFixture===id||account.playReviews?.[id]?.fill===f.id));
    if(buy?.targetAt&&!followsPick(buy,game,pick))
      gaps.push({who,id,reason:'automatic_pick_mismatch'});
    // A filing between the two snapshots can wait for one normal cycle.
    if(at>limits.at&&now-at<300000){pending++;continue;}
    if(status==='unlisted'){summary[who].unlisted++;continue;}
    if(status!=='listed'){gaps.push({who,id,reason:status??'not_checked'});continue;}
    s.listed++;
    const quote=account?.limitQuotes?.find(q=>q.fixtureId===id);
    if(quote&&(!near(quote.limit,limit)||Date.parse(quote.targetAt)!==at||
       !(Date.parse(quote.quotedAt)>at&&Date.parse(quote.quotedAt)<=now&&quote.expires>now)))
      gaps.push({who,id,reason:'quote_mismatch'});
    // Do not require a transaction or a fresh two-sided market for every
    // contract. Rotation, liquidity and daily funding can all pause a watch.
    const evidence=buy?'bought':quote||account?.matchedLimits?.includes(id)?'watched':'awaiting_quote';
    s[evidence]=(s[evidence]??0)+1;
    if(!buy&&now-at>=600000)samplingDue=true;
  }
  // A fresh list alone does not prove the authenticated quote loop ran.
  // Allow time for the first new listing and a complete sampler rotation.
  if(samplingDue&&(!Number.isSafeInteger(scan.sampledAt)||scan.sampledAt>now||now-scan.sampledAt>=600000))
    gaps.push({reason:'quote_sample_stale'});
  return {ready:!gaps.length,state:gaps.length?'incomplete':'checked',summary,pending,prices:priceCounts,
    ...(gaps.length?{missing:gaps.length,gaps:gaps.slice(0,25)}:{})};
}

function traderState(a,{day,now,hostPacing},empty){
  if(!a)return 'missing_account';
  const start=Date.parse(a.started);
  if(!Number.isFinite(start)||dayAt(start)!==day||start>now||a.bankroll!==DAILY_BUDGET||
     !Array.isArray(a.fills)||a.fills.some(f=>!f)||!Array.isArray(a.reviews))return 'invalid_account';
  const ledger={day,events:a.fills,cash:a.cash},budget=purchaseBudget(ledger);
  if(![a.openCost,a.realizedPnl,a.cash].every(Number.isFinite)||a.cash<0||a.openCost<0||
     !near(a.cash+a.openCost,DAILY_BUDGET+a.realizedPnl)||budget.purchases>DAILY_BUDGET||
     !Object.keys(budget).every(k=>near(a[k],budget[k]))||
     a.fills.some(f=>!['BUY','SELL','SETTLE'].includes(f.type)||!Number.isFinite(f.amount)||
       f.type==='BUY'&&f.amount<MIN_BUY))return 'budget_mismatch';
  if(!automaticReceipts(a,day,now))return 'automatic_receipt_mismatch';
  const pace=deskPacing(day,now);
  if(pace){
    if(hostPacing?.day!==day||hostPacing.pregameLimit!==pace.pregameLimit||
       !(hostPacing.released>=pace.pregameLimit&&hostPacing.released<=DAILY_BUDGET))return 'pacing_mismatch';
    const funds=deskFunds(ledger,hostPacing,budget);
    if(!['liveAvailable','liveReserved','pregameAvailable'].every(k=>near(a.pacing?.[k],funds[k]))||
       (funds.beforePacing&&day>'2026-12-23'))return 'pacing_mismatch';
  }
  const r=a.activity;
  if(!Number.isSafeInteger(r?.attempts)||!Number.isSafeInteger(r.decisions)||
     r.decisions<0||r.attempts<r.decisions)return 'review_data_missing';
  if(!r.decisions){
    if(r.attempts)return 'review_unavailable';
    if(a.fills.some(f=>f.type==='BUY'&&f.targetAt))return 'automatic_fill';
    return empty?'no_markets':'no_review_confirmed';
  }
  const journal=a.reviews[0],applied=Date.parse(journal?.at);
  if(![r.firstDecisionAt,r.lastDecisionAt,r.lastAttemptAt].every(Number.isSafeInteger)||
     !(start<=r.firstDecisionAt&&r.firstDecisionAt<=r.lastDecisionAt&&
       r.lastDecisionAt<=r.lastAttemptAt&&r.lastAttemptAt<=now)||minutesPT(r.firstDecisionAt)<360)
    return 'invalid_review_time';
  if(!(applied>=r.firstDecisionAt&&applied<=r.lastDecisionAt&&Array.isArray(journal.items)&&journal.items.length&&
       journal.items.every(item=>['buy','sell','hold','skip'].includes(item?.action)))||
     (applied<r.lastDecisionAt&&now-r.lastDecisionAt>180000))return 'journal_unconfirmed';
  // An inactive account may have exhausted its budget or lack fresh
  // quotes. Flag a long gap only with evidence of failed requests.
  if(r.attempts-r.decisions>=2&&r.lastAttemptAt-r.lastDecisionAt>=15*60000&&
     now-r.lastAttemptAt<10*60000)return 'reviews_interrupted';
  return 'reviewed';
}

export async function inspectTraders(now=Date.now(),get=fetch){
  const day=dayAt(now);
  if(!tradersDue(now))return {day,ready:true,state:'not_due'};
  try{
    const book=JSON.parse(await read('https://watchthedesk.com/api/desk-autopilot/competition?day='+day,get));
    if(book?.day!==day||!Number.isSafeInteger(book.now)||Math.abs(now-book.now)>60000||
       !Array.isArray(book.accounts))return {day,ready:false,state:'stale_competition'};
    const scan=book.hostScan;
    const scanning=Number.isSafeInteger(scan?.at)&&scan.at<=book.now&&book.now-scan.at<30*60000&&
      Number.isSafeInteger(scan.count)&&scan.count>=0;
    const agents={};
    for(const who of traders){
      const matches=book.accounts.filter(a=>a?.who===who);
      agents[who]=matches.length>1?'duplicate_account':traderState(matches[0],book,scanning&&scan.count===0);
    }
    const end=book.hostPriceEnd;
    const pricing=!Number.isSafeInteger(end)?'unknown':end<=book.now?'expired':
      end-book.now<=7*86400000?'expiring':'current';
    let limits;
    try{
      limits=limitHealth(book,JSON.parse(await read('https://watchthedesk.com/api/desk-autopilot/anchor-picks?day='+day,get)));
    }catch{limits={ready:false,state:'picks_unavailable'};}
    const ready=scanning&&limits.ready&&['current','expiring'].includes(pricing)&&
      Object.values(agents).every(state=>['reviewed','no_markets','automatic_fill'].includes(state));
    return {day,ready,scanning,markets:scanning?scan.count:null,pricing,limits,
      ...(Number.isSafeInteger(end)?{priceEnd:new Date(end).toISOString()}:{}),agents};
  }catch{return {day,ready:false,state:'competition_unavailable'};}
}

// Emit counts and known league codes only. No schedule text, URLs, or
// upstream errors belong in a public workflow log.
function feedFailures(day,packet,now){
 const failures=[];
 const single=(code,extra)=>failures.push({day,code,count:1,...extra});
 const grouped=(code,rows)=>{
  if(!rows.length)return;
  const codes=new Set(rows.map(r=>leagueCode(r?.league)));
  failures.push({day,code,count:rows.length,leagues:LEAGUES.filter(l=>codes.has(l))});
 };
 if(!Number.isFinite(packet.updatedAt))single('board_time_missing');
 else if(!fresh(packet.updatedAt,now))single(packet.updatedAt>now?'board_in_future':'board_stale',
  {ageSeconds:Math.ceil(Math.abs(now-packet.updatedAt)/1000)});
 if(!packet.fixtures.length)single('board_empty');
 if(!Array.isArray(packet.reports)||!packet.reports.length)single('reports_missing');
 else{
  grouped('source_unavailable',packet.reports.filter(r=>!r||r.state==='unavailable'));
  // Older servers have no such field. Only a league's own timestamp can
  // renew its freshness, even if a score or a different league just changed.
  const tracked=packet.reports.filter(r=>r&&Object.hasOwn(r,'lastCompleteAt')&&LEAGUES.includes(leagueCode(r.league)));
  grouped('no_complete_schedule',tracked.filter(r=>!Number.isFinite(Date.parse(r.lastCompleteAt))));
  grouped('league_schedule_stale',tracked.filter(r=>Number.isFinite(Date.parse(r.lastCompleteAt))&&!fresh(Date.parse(r.lastCompleteAt),now)));
 }
 // The public board closes both cancellations and unconfirmed games.
 // Flag a future uncertainty without making the game eligible for filing.
 grouped('fixture_unconfirmed',packet.fixtures.filter(f=>f?.state==='unconfirmed'&&Date.parse(f.startsAt)>now));
 grouped('invalid_forecast_status',packet.fixtures.filter(f=>
  !['eligible','insufficient_evidence','closed','locked'].includes(f?.forecastStatus)));
 return failures;
}

export async function liveReadiness({now=Date.now(),get=fetch,postRollover=false}={}){
 const site='https://watchthedesk.com', schedule=site+'/desk-schedule.js';
 const days=targetDays(now,postRollover);
 const [a,b,...live]=await Promise.all([read(schedule,get),read(site+'/desk-terminal-picks-v1.json',get),
   ...days.map(day=>read(site+'/api/desk-autopilot/board?day='+day,get))]);
 if(a!==await read(schedule,get))throw Error('schedule_changed_during_read');
 const overlays=Object.fromEntries(days.map((day,i)=>[day,JSON.parse(live[i])]));
 // Private receipts and source ballots do not count until the terminal exposes them.
 const report=assessNightly({schedule:parseSchedule(a),board:JSON.parse(b),now,postRollover,overlays});
 if(!postRollover)return report;
 const needsAstra=openingDue(now);
 const failures=days.flatMap(day=>feedFailures(day,overlays[day],now));
 const healthyFeed=failures.length===0;
 const verifiedSchedule=report.status.every(x=>['complete','picks_incomplete','not_due'].includes(x.gate));
 // A scheduled matchup waiting for evidence must be reported even though
 // the signed writer cannot yet authorize any forecasts for that game.
 const waitingForEvidence=report.status.filter(s=>s.gate!=='not_due').reduce((n,s)=>n+s.unverified+s.locked,0);
 report.scheduledCheck={healthyFeed,feedFailures:failures,verifiedSchedule,needsAstra,waitingForEvidence};
 report.ready=healthyFeed&&verifiedSchedule&&!waitingForEvidence&&report.status.every(day=>!day.dueMissing&&!day.staleEligible);
 return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const picksOnly=process.argv.includes('--picks-only');
 const report=process.argv.includes('--traders-only')&&!picksOnly?inspectTraders():
   liveReadiness({postRollover:process.argv.includes('--post-rollover')});
 report.then(async value=>{
  if(value.scheduledCheck&&!picksOnly){
   const traders=await inspectTraders(Date.parse(value.checkedAt));
   value.scheduledCheck.traders=traders;
   value.ready=value.ready&&traders.ready;
  }
  if(value.scheduledCheck?.needsAstra&&!picksOnly){
   const opening=await inspectOpening(value.status[0].day);
   const published=opening.state==='verified',pass=published&&opening.decision==='pass';
   const age=Date.now()-Date.parse(opening.asOf);
   const journal=published&&age>=-30000&&age<10*60000;
   value.scheduledCheck.astraState=opening.state;
   value.scheduledCheck.documentedPass=pass;
   value.scheduledCheck.astra=published;value.scheduledCheck.tradeJournal=journal;
   value.ready=value.ready&&published&&(pass||journal);
  }
  console.log(JSON.stringify(value));if(!(value.ready??value.complete))process.exitCode=2;
 }).catch(error=>{console.error(/^(invalid_schedule$|source_http_|source_size_limit|schedule_changed_|live_board_invalid_)/.test(error?.message)?error.message:'nightly_sources_unavailable');process.exitCode=3;});
}
