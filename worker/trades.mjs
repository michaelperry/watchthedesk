// The only external reads are public market details, quotes and final results.
// A lease serializes valuation. A compare-and-swap publishes the replayable
// snapshot and its append-only trade history together. No visitor supplies a fill.
import {activeBook} from '../scripts/desk-autopilot/astra/policy.mjs';
import {inWindow,tradableLive} from '../scripts/desk-autopilot/astra/inplay.mjs';
import {augmented,discovery} from './trade-discovery.mjs';
import {gradeEdition} from '../scripts/desk-autopilot/astra/settle.mjs';
import {auditLedger,matches,receiptsApplied} from '../scripts/desk-autopilot/astra/ledger.mjs';
import {settle} from './trade-settlement.mjs';
import {advance} from './portfolio.mjs';
import {maybeReview,pendingReview,markApplied,liveView,recapDue,timing,followUpDelay} from './trade-reviews.mjs';
import {pushSettings} from './push-settings.mjs';
import {notifyTrades} from './trade-notify.mjs';
import {tradingNow} from './trade-watch.mjs';
import {tradeHistory} from './trade-history.mjs';
import {socialResponse} from './trade-social.mjs';
import {getQuotes} from './quotes.mjs';
import {runnerAuthorized} from './scenario-notifications.mjs';

const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const calendar=t=>fmt.format(t);
const sql=(db,q,...v)=>db.prepare(q).bind(...v);
const read=(db,d)=>sql(db,'SELECT snapshot,revision,next_check,updated FROM desk_trade_books WHERE day=?',d).first();
const decode=r=>r?.snapshot?JSON.parse(r.snapshot):null;
function view(day,book){
 if(!book)return {day,state:'pending',snapshot:null};
 // Raw tokens, contract rules and research stay on the authenticated relay.
 const {scanPool,scanFills,lastSettlementCheck,...snapshot}=book;
 return {day,state:'published',snapshot};
}
const json=(d,status=200)=>Response.json(d,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const deferred=()=>console.warn('Trade alerts deferred');
async function deliver(env,clock,notify,day){
 try{await notify(env,day?{now:clock(),day}:{now:clock()});}
 catch{deferred();}
}
// Start delivery as soon as the winning writer appends events. HTTP handlers
// attach the work to waitUntil, while background jobs retain their own tasks.
function onFill(env,ctx,clock=Date.now){
 return day=>ctx?.waitUntil?.(deliver(env,clock,notifyTrades,day));
}
const resultInterval=180000;
function applyResults(positions,results){
 for(const p of positions){
   const r=results.find(v=>matches(p,v));
   if(r)Object.assign(p,{result:r.result,gradedAt:r.gradedAt,resultSource:r.source});
 }
}
export async function refreshTrades(db,day,{clock=Date.now,quotes=getQuotes,source='viewer',managed=false,onCommit,openingOnly=false,settlementFetch}={}){
 const start=clock(),today=calendar(start);
 const before=await read(db,day),old=decode(before);
 // Quote traffic cannot postpone a due result check. Only an authenticated
 // heartbeat supplies the transport and it must still win the valuation lease.
 const check=!!settlementFetch&&(!old||((old.lastSettlementCheck||0)<=start-resultInterval&&
   old.positions.some(p=>p.status==='open'&&Date.parse(p.startsAt)<start)));
 // A delayed publication/discovery task must never revalue an existing book
 // without quotes. A concurrent first writer is still guarded by the revision.
 if(old&&(openingOnly||before.next_check>start&&!check))return view(day,old);
 const row=await sql(db,"SELECT state,result,results FROM desk_auto_jobs WHERE kind='astra' AND day=?",day).first();
 if(row?.state!=='published'){
   const held=row?.state==='failed'||!row&&(await sql(db,'SELECT hold_code FROM desk_auto_days WHERE day=?',day).first())?.hold_code;
   return {day,state:held?'held':'pending',snapshot:null};
 }
 const edition=augmented(JSON.parse(row.result),old);
 if(edition.day!==day || edition.model!=='gpt-6.3-astra')throw Error('bad_edition');
 // Signed publication permits a slightly fast publisher clock. Leave the book
 // immediately eligible for the next runner tick instead of taking a lease.
 if(!old&&Date.parse(edition.publishedAt)>start)return view(day,null);
 const positions=[...edition.positions,...(edition.watchlist||[])];
 applyResults(positions,JSON.parse(row.results));
 const lease=crypto.randomUUID();
 const taken=await sql(db,`INSERT INTO desk_trade_books(day,lease,next_check) VALUES(?,?,?)
   ON CONFLICT(day) DO UPDATE SET lease=excluded.lease,next_check=excluded.next_check
   WHERE (desk_trade_books.next_check<=? OR (?=1 AND desk_trade_books.lease IS NULL))
   AND desk_trade_books.revision=? RETURNING revision`,day,lease,start+22000,start,Number(check),before?.revision??0).first();
 if(!taken)return view(day,decode(await read(db,day)));
 const enabled=managed&&activeBook(edition,old);
 const candidates=positions.map((p,i)=>old?.positions[i]?.retired||p.result||
   Date.parse(p.startsAt)<=start&&!(enabled&&inWindow(Date.parse(p.startsAt),start))||
   ['sold','settled'].includes(old?.positions[i]?.status)||day!==today&&i>=edition.positions.length&&old?.positions[i]?.status!=='open'?null:p);
 const live=candidates.some(p=>p?.marketId?.startsWith('pm:'));
 const playing=live&&candidates.some(p=>p&&Date.parse(p.startsAt)<=start);
 const health={};
 const due=check?positions.filter((p,i)=>!p.result&&Date.parse(p.startsAt)<start&&
   (old?old.positions[i]?.status==='open'&&matches(p,old.positions[i]):i<edition.positions.length)):[];
 const [marks,grades]=await Promise.all([
   // A running game needs the paired game and order book observation from
   // the authenticated sampler. Do not reuse a pregame quote after kickoff.
   playing?candidates.map(()=>null):live?quotes(candidates,{now:clock,health}):[],
   due.length?gradeEdition({positions:due},{get:settlementFetch,now:start}):null
 ]);
 if(grades?.results.length){
   const saved=await settle(db,{day,results:grades.results},clock());
   if(!saved.ok)throw Error(saved.code);
   // Use the winning receipt even if the signed job got there first.
   row.results=(await sql(db,"SELECT results FROM desk_auto_jobs WHERE kind='astra' AND day=?",day).first()).results;
   applyResults(positions,JSON.parse(row.results));
 }
 let observed=0;
 if(live){
   const cached=await sql(db,'SELECT observed,samples FROM desk_quote_samples WHERE day=?',day).first();
   if(cached?.observed>=clock()-90000){
     observed=cached.observed;
     const samples=JSON.parse(cached.samples);
     for(let i=0;i<candidates.length;i++){
       const p=candidates[i],s=samples[i];
       if(!p||!s||p.marketId!==s.marketId||p.tokenId!==s.tokenId)continue;
       if(!marks[i]||Date.parse(s.quote.at)>Date.parse(marks[i].at)){
         marks[i]=s.quote;health.relay=(health.relay||0)+1;
       }
     }
   }
 }
 let review=managed?await pendingReview(db,day,clock()):null;
 const end=clock();
 if(review){
   // Do not consume a live order against its own research sample. Wait
   // briefly for an independent poll begun after the response arrived.
   const t=Date.parse(review.at);
   const needsQuote=review.actions.filter(a=>a.live&&['buy','sell'].includes(a.action));
   if(needsQuote.length&&end-t<30000&&(observed<t||needsQuote.some(a=>
     marks[a.index]?.live&&Date.parse(marks[a.index].live.checkedAt)<t)))review=null;
 }
 const next=advance(old,edition,marks,end,{allowBuys:day===calendar(end),managed,review});
 if(grades)next.lastSettlementCheck=start;
 next.priceChecks=health;
 if(old&&!old.events.every((e,i)=>JSON.stringify(e)===JSON.stringify(next.events[i])))throw Error('history_changed');
 if(next.events.slice(old?.events.length??0).some(e=>e.type==='SETTLE')){
   auditLedger(next,day,edition);
   if(!receiptsApplied(next,JSON.parse(row.results)))throw Error('settle_readback_mismatch');
 }
 const snapshot=JSON.stringify(next);
 // A signed grade can arrive during the reads. Never bury that wake-up
 // behind the next quote deadline when releasing the lease.
 const saved=await sql(db,`UPDATE desk_trade_books SET snapshot=?,revision=revision+1,lease=NULL,
   next_check=CASE WHEN (SELECT results FROM desk_auto_jobs WHERE kind='astra' AND day=?)=? THEN ? ELSE 0 END,
   updated=?,trigger_source=? WHERE day=? AND lease=? AND revision=? RETURNING revision`,
   snapshot,day,row.results,end+(playing?7000:live?23000:180000),end,source,day,lease,taken.revision).first();
 if(saved&&onCommit&&next.events.length>(old?.events.length??0)){
   // A queueing failure cannot roll back a fill or prevent review bookkeeping.
   try{Promise.resolve(onCommit(day)).catch(deferred);}catch{deferred();}
 }
 if(saved&&review)await markApplied(db,review,next).catch(()=>{});
 return view(day,saved?next:decode(await read(db,day)));
}
export async function tradeHeartbeat(env,{clock=Date.now,notify=notifyTrades,get=fetch}={}){
 const db=env.DB;
 if(!db)return;
 // The quote window is four Pacific slates. Funded positions stay eligible
 // after that window until a sale or a verified settlement closes them.
 const now=clock(),today=calendar(now),ago=n=>new Date(Date.parse(today+'T12:00Z')-n*86400000).toISOString().slice(0,10);
 const due=await sql(db,`SELECT j.day FROM desk_auto_jobs j LEFT JOIN desk_trade_books t ON j.day=t.day
   WHERE j.kind='astra' AND j.state='published' AND j.day<=?
   AND ((coalesce(t.next_check,0)<=? AND (j.day>=? OR
     (t.snapshot IS NULL AND json_array_length(j.result,'$.positions')>0) OR
     EXISTS (SELECT 1 FROM json_each(t.snapshot,'$.positions') p WHERE json_extract(p.value,'$.status')='open')))
   OR (t.lease IS NULL AND coalesce(json_extract(t.snapshot,'$.lastSettlementCheck'),0)<=?
     AND EXISTS (SELECT 1 FROM json_each(t.snapshot,'$.positions') p
       WHERE json_extract(p.value,'$.status')='open' AND unixepoch(json_extract(p.value,'$.startsAt'))<?)))
   ORDER BY coalesce(t.next_check,0), j.day DESC LIMIT 2`,today,now,ago(3),now-resultInterval,now/1000).all();
 const deliveries=[];
 const onCommit=day=>deliveries.push(deliver(env,clock,notify,day));
 try{
   const checks=await Promise.allSettled(due.results.map(r=>refreshTrades(db,r.day,{source:'heartbeat',managed:true,clock,onCommit,settlementFetch:get})));
   if(checks.some(r=>r.status==='rejected'))console.warn('Trade refresh deferred');
   await recapDue(db,clock());
 }finally{
   // A quiet heartbeat drains outstanding work, including recaps and retries.
   // Do not start another sweep in a heartbeat already dispatching new fills.
   if(!deliveries.length)await deliver(env,clock,notify);
   else await Promise.all(deliveries);
 }
}
export async function modelHeartbeat(env,{clock=Date.now,review=maybeReview,bookDay,playing=false}={}){
 const db=env.DB,now=clock(),day=bookDay??calendar(now),{active,slot}=timing(day,now);
 if(!active&&!playing||!db)return;
 // This method is called only from the authenticated background sample POST.
 // A public page view can read the journal and never starts a model request.
 const row=await sql(db,`SELECT b.snapshot,j.result,j.results,s.samples,s.observed FROM desk_trade_books b
   JOIN desk_auto_jobs j ON j.day=b.day AND j.kind='astra' AND j.state='published'
   JOIN desk_quote_samples s ON s.day=b.day WHERE b.day=? AND b.snapshot IS NOT NULL AND s.observed>=?
   AND (?=1 OR NOT EXISTS (SELECT 1 FROM desk_trade_reviews WHERE day=b.day AND
     (slot=? OR (slot=? AND (completed IS NULL OR completed>? OR
       (state<>'applied' AND NOT (state='failed' AND coalesce(code,'')='review_timeout' AND decision IS NULL)))))))`,
   day,now-90000,Number(playing),slot+followUpDelay,slot,now-followUpDelay).first();
 if(!row)return;
 const snapshot=decode(row),edition=augmented(JSON.parse(row.result),snapshot),results=JSON.parse(row.results),samples=JSON.parse(row.samples);
 // Ordinary price polls can arrive before discovery completes. Wait for this
 // quarter's own shortlist and matching samples before using the paid slot.
 if((day===calendar(now)&&active||!playing)&&(snapshot.marketScan?.slot!==slot||row.observed<Date.parse(snapshot.marketScan.at)))return;
 const quotes=[...edition.positions,...(edition.watchlist||[])].map((p,i)=>{
   const s=samples[i];
   if(snapshot.positions[i]?.retired||!s||p.marketId!==s.marketId||p.tokenId!==s.tokenId||results.some(x=>x.marketId===p.marketId))return null;
   return s.quote;
 });
 if(playing&&!active&&!quotes.some(q=>q?.live))return;
 return review(env,{day,edition,snapshot,quotes},{clock});
}
async function backgroundRefresh(env,day,clock,options,notify){
 let delivery;
 const onCommit=day=>{delivery=deliver(env,clock,notify,day);};
 const result=await refreshTrades(env.DB,day,{clock,...options,source:'heartbeat',managed:true,onCommit});
 await delivery;
 return result;
}
// A confirmed publication already contains the opening prices. Waiting for
// additional market reads would delay publication of the opening receipt.
const opening={openingOnly:true,quotes:async positions=>positions.map(()=>null)};
export function startTradeBook(env,day,{clock=Date.now,notify=notifyTrades}={}){
 return backgroundRefresh(env,day,clock,opening,notify);
}
// Run the paper decision immediately on the authenticated relay. The normal
// heartbeat can finish a pending decision if a valuation already owns the lease.
export async function reviewAndApply(env,{clock=Date.now,review=maybeReview,quotes=getQuotes,notify=notifyTrades,bookDay,playing=false}={}){
 if(playing)await backgroundRefresh(env,bookDay??calendar(clock()),clock,{quotes},notify);
 const decision=await modelHeartbeat(env,{clock,review,bookDay,playing});
 if(decision&&!decision.actions?.some(a=>a.live&&['buy','sell'].includes(a.action)))
   return backgroundRefresh(env,bookDay??calendar(Date.parse(decision.at)),clock,{quotes},notify);
}
export function tradeRoute(request,env,ctx){
 const url=new URL(request.url);
 if(url.pathname==='/api/desk-autopilot/price-feed')return priceFeed(request,env,Date.now(),ctx).catch(()=>json({ok:false},503));
 if(['/api/desk-autopilot/updates','/api/desk-autopilot/updates.atom'].includes(url.pathname))return socialResponse(request,env).catch(()=>json({state:'held'},503));
 if(url.pathname==='/api/desk-autopilot/push')return pushSettings(request,env);
 if(url.pathname==='/api/desk-autopilot/trading-now'){
   if(request.method!=='GET')return json({state:'unavailable'},405);
   const now=Date.now();
   return tradingNow(env.DB,calendar(now),now).then(d=>json(d)).catch(()=>json({state:'held'},503));
 }
 if(url.pathname==='/api/desk-autopilot/trade-history')return tradeHistory(request,env);
 if(url.pathname!=='/api/desk-autopilot/trades')return;
 const day=url.searchParams.get('day')||calendar(Date.now());
 const valid=/^\d{4}-\d\d-\d\d$/.test(day)&&Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day;
 if(request.method!=='GET'||!valid||day>calendar(Date.now())||day<calendar(Date.now()-91*86400000))return json({state:'unavailable'},400);
 return refreshTrades(env.DB,day,{managed:true,onCommit:onFill(env,ctx)}).then(async v=>json({...v,live:await liveView(env.DB,day,v.snapshot)})).catch(()=>json({day,state:'held',snapshot:null},503));
}

// This relay accepts only market observations from the existing authenticated
// background runner. It cannot change the opening allocation or submit an order.
export async function priceFeed(request,env,at=Date.now(),ctx){
 if(request.method!=='POST'||!await runnerAuthorized(request,env))return json({ok:false},403);
 if(!request.headers.get('content-type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>64000)return json({ok:false},400);
 const raw=await request.text();if(raw.length>64000)return json({ok:false},413);
 let data;try{data=JSON.parse(raw);}catch{return json({ok:false},400);}
 const today=calendar(at),start=calendar(at-72*3600000);
 const rows=(await sql(env.DB,"SELECT j.day,j.result,j.results,b.snapshot,b.revision FROM desk_auto_jobs j LEFT JOIN desk_trade_books b ON b.day=j.day WHERE j.kind='astra' AND j.state='published' AND j.day BETWEEN ? AND ? ORDER BY j.day DESC LIMIT 4",start,today).all()).results;
 if(data?.action==='discovery'||data?.action==='scan'){
   const current=rows.find(r=>r.day===today);
   if(data.action==='discovery'&&current&&!current.snapshot&&timing(today,at).active){
     // Discovery can bootstrap the book even when the scenario runner is busy.
     await refreshTrades(env.DB,today,{...opening,managed:true,source:'heartbeat',clock:()=>at,onCommit:onFill(env,ctx)});
     Object.assign(current,await read(env.DB,today));
   }
   const out=await discovery(env.DB,current,data,today,at);
   return json(out,out.ok?200:409);
 }
 const sets=rows.map(row=>{
   const book=decode(row),e=augmented(JSON.parse(row.result),book),graded=JSON.parse(row.results);
   return {day:row.day,positions:[...e.positions,...(e.watchlist||[])].map((p,i)=>{
     const status=book?.positions[i];
     const started=Date.parse(p.startsAt)<=at;
     const inPlay=started&&inWindow(Date.parse(p.startsAt),at)&&activeBook(e,book)&&!!p.game?.espnEventId;
     if(status?.retired||['sold','settled'].includes(status?.status)||row.day!==today&&status?.status==='watching'||!p.tokenId||started&&!inPlay||graded.some(r=>r.marketId===p.marketId))return null;
     const keys=['marketId','tokenId','fixtureId','contractUrl','startsAt','side','kind','line','home','away','question','rules','operator','player','metric'];
     const ref=Object.fromEntries(keys.map(k=>[k,p[k]]));
     if(p.league)ref.league=p.league;
     if(inPlay){
       const {fixtureId,league,espnEventId,date,teams}=p.game;
       Object.assign(ref,{inPlay:true,game:{fixtureId,league,espnEventId,date,teams}});
       if(p.playerInfo)ref.playerInfo={playerId:p.playerInfo.playerId,team:p.playerInfo.team};
     }
     return ref;
   })};
 }).filter(x=>x.positions.some(Boolean));
 if(data?.action==='contracts')return json({ok:true,sets});
 const found=sets.find(x=>x.day===data?.day);
 if(!found||data.action!=='samples'||!Array.isArray(data.samples)||data.samples.length!==found.positions.length)return json({ok:false},400);
 const playing=found.positions.some(p=>p?.inPlay);
 const samples=[];
 for(const [i,s] of data.samples.entries()){
   if(!s){samples.push(null);continue;}
   const p=found.positions[i],q=s.quote;
   if(!p||s.marketId!==p.marketId||s.tokenId!==p.tokenId||!q||
     ![q.bid,q.ask,q.bidNet,q.askCost,q.bidSize,q.askSize,q.minSize].every(x=>Number.isFinite(x)&&x>0)||
     !(q.bidNet<=q.bid&&q.bid<q.ask&&q.ask<=q.askCost&&q.askCost<1&&q.ask-q.bid<=.1000001)||
     q.askSize<q.minSize||q.bidSize<q.minSize||!(Date.parse(q.at)>at-90000&&Date.parse(q.at)<=at))return json({ok:false},400);
   const score=p.inPlay?tradableLive(p,q,at):null;
   if(!p.inPlay&&q.live)return json({ok:false},400);
   if(p.inPlay&&!score){samples.push(null);continue;}
   const {bid,ask,bidNet,askCost,bidSize,askSize,minSize}=q;
   samples.push({marketId:p.marketId,tokenId:p.tokenId,quote:{bid,ask,bidNet,askCost,bidSize,askSize,minSize,...(score?{live:score}:{}),at:new Date(q.at).toISOString()}});
 }
 if(playing||samples.some(Boolean))await sql(env.DB,'INSERT INTO desk_quote_samples(day,samples,observed) VALUES(?,?,?) ON CONFLICT(day) DO UPDATE SET samples=excluded.samples,observed=excluded.observed WHERE desk_quote_samples.observed<excluded.observed',found.day,JSON.stringify(samples),at).run();
 if((playing||found.day===today&&samples.some(Boolean))&&ctx?.waitUntil){
   if(playing)await sql(env.DB,'UPDATE desk_trade_books SET next_check=0 WHERE day=? AND lease IS NULL',found.day).run();
   ctx.waitUntil(reviewAndApply(env,{bookDay:found.day,playing}).catch(()=>console.warn('Trade review deferred')));
 }
 return json({ok:true,accepted:samples.filter(Boolean).length});
}
