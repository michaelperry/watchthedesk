// Read-only market discovery runs separately from paper marks. The Site owns
// the scan window, model dispatch, quote verification and any ledger updates.
import {setTimeout as wait} from 'node:timers/promises';

const endpoint='https://watchthedesk.com/api/desk-autopilot/price-feed';
const leagues=['NBA','NFL','NHL','NCAAM','NCAAF'];
const kinds=['h2h','spreads','player_prop'];
const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const quarter=900000,maxBytes=64000;
const withinLimit=data=>Buffer.byteLength(JSON.stringify(data))<=maxBytes;
const together=(...signals)=>AbortSignal.any(signals.filter(Boolean));
const isId=x=>typeof x==='string'&&x.length>0&&x.length<=200&&!/[\x00-\x1f]/.test(x);
const validIds=xs=>Array.isArray(xs)&&xs.length<=1000&&xs.every(isId);
const nonnegative=n=>Number.isSafeInteger(n)&&n>=0;
function fail(code){throw Error(code);}

export async function postFeed(data,{secret,signal,get=fetch}){
 if(typeof secret!=='string'||secret.length<32||/[\r\n]/.test(secret))fail('feed_auth_unavailable');
 if(!withinLimit(data))fail('feed_too_large');
 const response=await get(endpoint,{method:'POST',redirect:'error',cache:'no-store',credentials:'omit',
   headers:{authorization:'Bearer '+secret,'content-type':'application/json'},body:JSON.stringify(data),
   signal:together(signal,AbortSignal.timeout(10000))});
 if(!response.ok)fail('feed_http_'+response.status);
 const result=await response.json();
 if(result?.ok!==true)fail('invalid_feed');
 return result;
}

// Identical ESPN sports days overlap across adjacent Pacific slates. Cache only
// these reads within one scan. Never cache a contract or a price across scans.
function publicReads(get,signal){
 const scoreboards=new Map();
 return async (url,options={})=>{
  const u=new URL(url),method=options.method??'GET';
  const books=method==='POST'&&u.hostname==='clob.polymarket.com'&&u.pathname==='/books';
  const publicGet=method==='GET'&&['gamma-api.polymarket.com','site.api.espn.com','site.web.api.espn.com'].includes(u.hostname);
  if(u.protocol!=='https:'||u.port||u.username||u.password||(!books&&!publicGet))fail('invalid_public_read');
  const init={method,credentials:'omit',cache:'no-store',redirect:'error',signal:together(signal,options.signal),
    headers:{accept:'application/json',...(books?{'content-type':'application/json'}:{})},...(books?{body:options.body}:{})};
  init.signal.throwIfAborted();
  if(u.hostname!=='site.api.espn.com'||!u.pathname.endsWith('/scoreboard'))return get(u.href,init);
  if(!scoreboards.has(u.href))scoreboards.set(u.href,(async()=>{
   const response=await get(u.href,init);
   if(!response.ok)fail('scoreboard_unavailable');
   const limit=16*1024*1024;
   if(Number(response.headers?.get('content-length'))>limit)fail('oversized_scoreboard');
   let size=0;const chunks=[];
   for await(const chunk of response.body){
    size+=chunk.byteLength;if(size>limit)fail('oversized_scoreboard');chunks.push(chunk);
   }
   return {bytes:Buffer.concat(chunks,size),headers:response.headers};
  })());
  const x=await scoreboards.get(u.href);
  return new Response(x.bytes,{headers:x.headers});
 };
}
function current(job,now){
 return Number.isSafeInteger(now)&&Number.isSafeInteger(job?.slot)&&job.slot===Math.floor(now/quarter)*quarter&&
   calendar.format(now)===job.day;
}

export async function scanOnce({secret,signal,get=fetch,clock=Date.now,discover,capture,prepare,priorSlot}){
 const {scan}=await postFeed({action:'discovery'},{secret,signal,get});
 if(scan===null)return {state:'idle'};
 if(!current(scan,clock())||!validIds(scan.exclude)||!validIds(scan.excludedFixtures))fail('invalid_scan');
 const {day,slot,exclude,excludedFixtures}=scan;
 if(slot===priorSlot)return {state:'already_sent',slot};
 // Loading the optional discovery sources must not prevent quote sampling.
 discover??=(await import('./picks/fixtures.mjs')).discoverSlate;
 capture??=(await import('./astra/markets.mjs')).captureMarkets;
 prepare??=(await import('./astra/analyze.mjs')).prepareIntraday;
 const deadline=together(signal,AbortSignal.timeout(Math.max(1,Math.min(65000,slot+quarter-clock()))));
 const read=publicReads(get,deadline);
 const days=Array.from({length:scan.liveOnly?1:4},(_,i)=>new Date(Date.parse(day+'T12:00:00Z')+i*86400000).toISOString().slice(0,10));
 const slates=await Promise.allSettled(days.map(async datePT=>discover({datePT,leagues:[...leagues],now:clock,fetchImpl:read})));
 const fixtures=[];let partial=0;
 for(const result of slates){
  if(result.status!=='fulfilled'||!Array.isArray(result.value?.fixtures)){partial+=leagues.length;continue;}
  const {fixtures:rows,reports=[]}=result.value;
  partial+=reports.filter(r=>r.state==='unavailable'||r.errors?.length).length;
  if(reports.length&&reports.every(r=>r.state==='unavailable'))continue;
  if(!scan.liveOnly)fixtures.push(...rows);
  if(scan.inPlay===true)fixtures.push(...(result.value.scheduled??[]).filter(p=>p.state==='live'));
 }
 deadline.throwIfAborted();
 if(scan.liveOnly&&!fixtures.length&&!partial)return {state:'idle',slot};
 if(!fixtures.length)fail('no_fixtures');
 const captureResult=await capture({fixtures,get:read,clock,intraday:{exclude,excludedFixtures,slot,...(scan.inPlay===true?{inPlay:true}:{}),...(scan.study===1?{study:1}:{})}});
 deadline.throwIfAborted();
 const {studyPrices,studyGames,...book}=captureResult??{};
 const coverage=book.coverage;
 // The reference scoreboard can still return prices when the book provider
 // is down. A failed book read is not proof there were zero opportunities.
 if(!Array.isArray(book?.markets)||!book.markets.length||
    (nonnegative(coverage?.requests)&&coverage.failedReads>=coverage.requests)||
    (coverage?.supportedFixtures>0&&coverage?.espnFixtures===0&&coverage?.failedReads>0)||
    (!book.markets.some(m=>m?.id?.startsWith?.('pm:'))&&
     (coverage?.excluded?.discovery_unavailable||coverage?.excluded?.book_read_failed||coverage?.incompleteLeagues?.length)))fail('no_markets');
 // Older site versions accept only eight rows. Negotiate the larger
 // shortlist while retaining the same signed request and wire-size limit.
 const limit=scan.limit===16?16:8;
 const signals=Array.isArray(scan.signals)?{signals:scan.signals}:{};
 if(validIds(scan.occupied))signals.occupied=scan.occupied;
 const plan=await prepare(book,{slot,exclude,excludedFixtures,limit,now:clock(),...signals});
 if(!kinds.every(k=>nonnegative(plan?.eligible?.[k]))||!Array.isArray(plan.candidates)||
    plan.candidates.length>limit)fail('invalid_plan');
 const eligible=Object.fromEntries(kinds.map(k=>[k,plan.eligible[k]]));
 if(scan.totals===true)eligible.totals=plan.eligible.totals??0;
 const packet={action:'scan',day,slot,eligible,candidates:[]};
 const seen=new Set(),windows=new Map();
 for(const c of plan.candidates){
  if(c?.kind==='totals'&&!scan.totals)continue;
  if(!isId(c?.marketId)||!isId(c.fixtureId)||seen.has(c.marketId)||exclude.includes(c.marketId)||
     excludedFixtures.includes(c.fixtureId))fail('invalid_candidate');
  seen.add(c.marketId);
  // Keep priority order and whole pieces of evidence under the Site's wire limit.
  let baseline=c;
  if(c.playerInfo?.form20){
   const {form20,...playerInfo}=c.playerInfo;
   windows.set(c.marketId,form20);
   baseline={...c,playerInfo};
  }
  if(withinLimit({...packet,candidates:[...packet.candidates,baseline]}))packet.candidates.push(baseline);
 }
 if(plan.candidates.length&&!packet.candidates.length)fail('feed_too_large');
 deadline.throwIfAborted();
 if(!current(scan,clock()))fail('expired_scan');
 const ack=await postFeed(packet,{secret,signal:deadline,get});
 if(ack.accepted!==undefined&&ack.accepted!==packet.candidates.length)fail('invalid_feed');
 // A second, bounded packet cannot change shortlist size or any control
 // prompt. An outage after acknowledgement never replays the accepted scan.
 let study;
 if(scan.study===1&&ack.study===1&&packet.candidates.length){
   try{
     const {paperEvidence,extraPlayerEvidence,appendPlayerEvidence}=await import('./paper-evidence.mjs');
     const limit=together(signal,AbortSignal.timeout(15000));
     // The optional refresh has a shorter clock than the regular supplement.
     // It only receives the credential-free public GET adapter.
     const extraLimit=together(limit,AbortSignal.timeout(4500)),request=publicReads(get,extraLimit);
     const extra={clock,read:async(url,options)=>{
       const res=await request(url,options),date=res.headers.get('date'),age=res.headers.get('age');
       if(date&&!(Date.parse(date)>=clock()-120000&&Date.parse(date)<=clock()+10000)||
         age!=null&&!(Number(age)>=0&&Number(age)<=120))fail('stale_research');
       return res;
     }};
     const pending=extraPlayerEvidence(ack.studyProps,studyGames,extra).catch(()=>[]);
     const facts=await paperEvidence(packet,windows,studyPrices??book.markets,{read:publicReads(get,limit),clock});
     const extras=await pending;
     if(extras.length&&!extraLimit.aborted)await appendPlayerEvidence(facts,extras,extra).catch(()=>{});
     if(!current(scan,clock()))fail('expired_scan');
     await postFeed(facts,{secret,signal:limit,get});
     study={teams:facts.teams.length,props:facts.items.filter(i=>i.form).length,prices:facts.items.filter(i=>i.reference).length,
       ...(ack.studyProps?.length?{requested:ack.studyProps.length,refreshed:facts.extras?.length??0}:{})};
   }catch{study={deferred:true};}
 }
 return {state:'sent',day,slot,eligible,submitted:packet.candidates.length,...(study?{study}:{}),
   trimmed:plan.candidates.length-packet.candidates.length,fixtures:fixtures.length,partial,
   failedReads:nonnegative(book.coverage?.failedReads)?book.coverage.failedReads:0};
}

function sanitized(error){
 const text=error?.message;
 return /^(?:feed_http_\d{3}|feed_auth_unavailable|invalid_feed|invalid_scan|no_fixtures|no_markets|invalid_plan|invalid_candidate|feed_too_large|expired_scan)$/.test(text)?text:'discovery_unavailable';
}
export async function runDiscovery({secret,signal,get=fetch,clock=Date.now,log=console.log,scan=scanOnce,
 sleep=ms=>wait(ms,undefined,{signal})}){
 let failures=0,priorSlot,previous='';
 while(!signal.aborted){
  let status;
  try{
   status=await scan({secret,signal,get,clock,priorSlot});
   if(status.state==='sent'||status.state==='idle'&&status.slot)priorSlot=status.slot;
   failures=0;
  }catch(error){
   if(signal.aborted)return;
   failures++;
   status={state:'retry',error:sanitized(error)};
  }
  const line=JSON.stringify({event:'paper_market_scan',...status});
  if(line!==previous||failures&&failures%5===0)log(line);
  previous=line;
  // Ask the Site again before retrying. An acknowledged, stale or superseded
  // request is never replayed from local memory.
  const delay=failures?Math.min(120000,15000*2**Math.min(failures-1,3)):30000;
  if(signal.aborted)return;
  try{await sleep(Math.min(delay,quarter-(clock()%quarter)+1000));}catch{if(signal.aborted)return;}
 }
}
