import {createHash} from 'node:crypto';
const PT=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
export const ANCHORS=Object.freeze(['dot','grok','muse','claude','neon']);
const dayAt = ms => {
 const t=Object.fromEntries(PT.formatToParts(ms).map(({type,value})=>[type,value]));
 return {day:t.year+'-'+t.month+'-'+t.day,minutes:60*Number(t.hour)+Number(t.minute)};
};
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const finite=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9:_-]{1,128}$/.test(x);
const name=x=>typeof x==='string'&&x.length>=1&&x.length<=120&&!/[<>\x00-\x1f]/.test(x);
const cents=n=>finite(n,0,250)&&Math.abs(n*100-Math.round(n*100))<1e-7;
const book='draftkings';
const eligible=new Set(['nfl','nba','ncaaf','ncaab']);
const normalize=x=>x.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const stale=5*60*1000;
const forNow=e=>({state:'unavailable',code:e});
const immutable=x=>structuredClone(x);
// Use one explicitly documented paper settlement convention. This is never
// an exchange order book, inferred fees, an executable quote, or a cross-venue comparison.
export function capturePaperMarkets({quotes,fixtures,now,limit=24,minRemainingMs=0}){
 if(!Array.isArray(quotes)||!Array.isArray(fixtures)||quotes.length>300||fixtures.length>500||
   !Number.isSafeInteger(now)||!Number.isInteger(limit)||limit<1||limit>24||
   !Number.isInteger(minRemainingMs)||minRemainingMs<0||minRemainingMs>stale)return null;
 const map=new Map();
 for(const f of fixtures){
  if(!id(f?.id)||!id(f.officialId)||!name(f.away)||!name(f.home)||normalize(f.away)===normalize(f.home)||
   !eligible.has(f.league)||!Number.isFinite(Date.parse(f.startsAt)))continue;
  const duplicate=map.has(f.id);map.set(f.id,duplicate?null:f);
 }
 const markets=[],used=new Set(),ambiguous=new Set();
 for(const q of quotes){
  if(q?.source!=='the_odds_api'||q.bookmaker!==book||q.kind!=='h2h'||q.paperOnly!==true||q.depth!=='not_provided'||
    !id(q.sourceEventId))continue;
  const f=map.get(q.fixtureId),observed=Date.parse(q.sourceSeenAt),at=Date.parse(q.capturedAt),start=Date.parse(q.startsAt);
  if(!f||q.league!==f.league||start!==Date.parse(f.startsAt)||!(observed<=at&&at<=now&&observed>=now-stale&&start>now+180000&&start<=now+72*3600000)||
    !Array.isArray(q.outcomes)||q.outcomes.length!==2)continue;
  const outcomes=['away','home'].map(side=>{
   const rows=q.outcomes.filter(x=>x?.side===side);
   const a=rows[0],team=f[side];return rows.length===1&&a.line===null&&a.player===null&&name(a.outcome)&&
    normalize(a.outcome)===normalize(team)&&finite(a.decimalPrice,1.001,100)?{side,team,decimalPrice:a.decimalPrice}:null;
  });
  if(outcomes.some(x=>!x))continue;
  const overround=outcomes.reduce((a,b)=>a+1/b.decimalPrice,0);
  if(!finite(overround,.999,1.30))continue;
  if(used.has(f.id)){ambiguous.add(f.id);continue;}used.add(f.id);
  const key='paper-'+hash([f.id,q.sourceEventId,q.bookmaker,f.startsAt,q.sourceSeenAt,outcomes]).slice(0,32);
  markets.push({id:key,fixtureId:f.id,league:f.league,startsAt:f.startsAt,sourceSeenAt:q.sourceSeenAt,outcomes});
 }
 const sorted=markets.filter(x=>!ambiguous.has(x.fixtureId)&&Date.parse(x.sourceSeenAt)+stale>=now+minRemainingMs).sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt)||a.fixtureId.localeCompare(b.fixtureId)).slice(0,limit);
 if(!sorted.length)return null;
 return {basis:'sportsbook-moneyline-paper-v1',source:'The Odds API / DraftKings',settlement:'Official full-game winner including overtime; if no official winner, paper stake returned.',
  bankroll:250,markets:sorted,hash:hash(sorted),createdAt:new Date(now).toISOString(),
  expiresAt:new Date(Math.min(...sorted.map(x=>Date.parse(x.sourceSeenAt)+stale))).toISOString()};
}
export function evaluateBallots({packet,plans,ballots}){
 return evaluatePlans(packet,plans,ballots,ANCHORS);
}
// Validate independently before storing an intermediate receipt. Publication
// still requires the full set, including unique provider response IDs.
export function validPaperDecision(packet,plan,ballot){
 return ANCHORS.includes(plan.anchor)&&!!evaluatePlans(packet,[plan],[ballot],[plan.anchor]);
}
function evaluatePlans(packet,plans,ballots,anchors){
 if(!Array.isArray(ballots)||ballots.length!==anchors.length)return null;
 const expected=new Map(packet.markets.map(m=>[m.id,m]));
 const responseIds=new Set();
 const result=[];
 for(const [i,anchor] of anchors.entries()){
  const b=ballots[i],p=plans[i],ids=new Set();
  if(b?.anchor!==anchor||b.status!=='complete'||b.servedModel!==p.model||b.requestedModel!==p.model||! /^[a-zA-Z0-9._:-]{1,128}$/.test(b.responseId??'')||
   responseIds.has(b.responseId)||!Number.isSafeInteger(b.usage?.inputTokens)||b.usage.inputTokens<1||
   !Number.isSafeInteger(b.usage?.outputTokens)||b.usage.outputTokens<1||b.usage.outputTokens>p.maxOutputTokens||
   !Array.isArray(b.plays)||b.plays.length>3||!name(b.reason)||
   (b.decision==='pass'?b.plays.length!==0:b.decision!=='allocate'||!b.plays.length))return null;
  responseIds.add(b.responseId);let total=0,ev=0;
  const rows=[];
  for(const x of b.plays){
   const m=expected.get(x?.marketId),o=m?.outcomes.find(r=>r.side===x.side);
   if(!o||ids.has(m.fixtureId)||!cents(x.stake)||!(x.stake>0)||!finite(x.modelWinProbability,.001,.999))return null;
   const expectedProfit=x.stake*(x.modelWinProbability*o.decimalPrice-1);
   if(!(expectedProfit>0))return null;
   ids.add(m.fixtureId);total+=Math.round(x.stake*100);ev+=expectedProfit;
   rows.push({fixtureId:m.fixtureId,startsAt:m.startsAt,sourceSeenAt:m.sourceSeenAt,
    team:o.team,decimalOdds:o.decimalPrice,stake:x.stake,profitIfRight:x.stake*(o.decimalPrice-1),
    breakEven:1/o.decimalPrice,modelWinProbability:x.modelWinProbability,expectedProfit,
    probabilityBasis:'conditional on an official winner'});
  }
  if(total>25000)return null;
  result.push({anchor,model:b.servedModel,decision:b.decision,reason:b.reason,staked:total/100,
   cash:(25000-total)/100,expectedProfit:ev,expectedRoi:total?ev/(total/100):null,plays:rows});
 }
 return result;
}
// Capture -> recheck expiry -> reserve against the shared ledger -> five
// independently claimed dispatches -> atomic save and readback, all in one run.
// One same-day spend reservation; no automatic retries or run after cutoff.
export async function runSportsbookPaperEdition({mode='scheduled',clock=Date.now,authorize,
 capture,attest,prepare,reserve,claim,dispatch,publish,read,deadlineMs=55000}){
 const start=clock(),{day,minutes}=dayAt(start);
 if(!['one-off','scheduled'].includes(mode)||!Number.isInteger(deadlineMs)||deadlineMs<1||deadlineMs>55000)return forNow('invalid_invocation');
 if(mode==='scheduled'&&(minutes<360||minutes>=375))return forNow('outside_schedule');
 try {
  if(await authorize({mode,day})!==true)return forNow('unauthorized');
  if(await read(day))return forNow('already_published');
  if(await attest({day,now:clock()})!==true)return forNow('budget_not_verified');
  const captureController=new AbortController();let captureTimer; let raw;
  try{raw=await Promise.race([capture({day,signal:captureController.signal}),new Promise(res=>{captureTimer=setTimeout(()=>{captureController.abort();res(null)},14000);})]);}
  finally{clearTimeout(captureTimer);captureController.abort();}
  const now=clock(), packet=capturePaperMarkets({...raw,now});
  if(!packet||dayAt(now).day!==day||Date.parse(packet.expiresAt)<=now+deadlineMs)return forNow('prices_unavailable_or_expiring');
  const plans=ANCHORS.map(anchor=>prepare(anchor,immutable(packet)));
  if(plans.some((p,i)=>p?.anchor!==ANCHORS[i]||!/^[a-zA-Z0-9._-]{1,100}$/.test(p.model)||!Number.isInteger(p.maxCents)||p.maxCents<1||
   !Number.isInteger(p.maxOutputTokens)||p.maxOutputTokens<1||p.maxOutputTokens>2000||
   typeof p.body!=='string'||Buffer.byteLength(p.body)>16000))return forNow('unverified_call_limit');
  const total=plans.reduce((sum,p)=>sum+p.maxCents,0);
  if(total>100)return forNow('over_canary_limit');
  const runId='sportsbook-paper:'+day;
  if(await reserve({id:runId,kind:'lean-daily',now:clock(),maxCents:total})!==true)return forNow('budget_or_duplicate');
  const end=clock()+deadlineMs,ctl=new AbortController();let timer;
  let results;
  try{
   results=await Promise.race([Promise.all(plans.map(async p=>{
    try{
     const at=clock();
     if(ctl.signal.aborted||at>=end||Date.parse(packet.expiresAt)<=at||dayAt(at).day!==day)return null;
     if(await claim({id:runId,anchor:p.anchor,model:p.model,now:at})!==true)return null;
     ctl.signal.throwIfAborted();
     if(clock()>=end)return null;
     return await dispatch(immutable(p),ctl.signal,immutable(packet));
    }catch{return null;}
   })),new Promise(res=>{timer=setTimeout(()=>{ctl.abort();res(null)},deadlineMs);})]);
  }finally{clearTimeout(timer);ctl.abort();}
  const confirmedAt=clock();
  if(!results||confirmedAt>=end||Date.parse(packet.expiresAt)<=confirmedAt||
   packet.markets.some(m=>Date.parse(m.startsAt)<=confirmedAt+180000)||dayAt(confirmedAt).day!==day)return forNow('deadline_or_quote_expired');
  const anchors=evaluateBallots({packet,plans,ballots:results});
  if(!anchors)return forNow('incomplete_or_invalid_ballots');
  const ed={id:runId,day,basis:packet.basis,bankroll:packet.bankroll,source:packet.source,settlement:packet.settlement,priceSnapshot:packet.hash,
   capturedAt:packet.createdAt,publishedAt:new Date(confirmedAt).toISOString(),paperOnly:true,marketCount:packet.markets.length,anchors};
  if(await publish(ed)!==true)return forNow('not_saved');
  const proof=await read(day);
  return proof&&hash(proof)===hash(ed)?{state:'published',edition:proof,reservedCents:total}:forNow('readback_mismatch');
 }catch{return forNow('preflight_or_dependency_failed');}
}

