import {createHash,timingSafeEqual} from 'node:crypto';
import {budgetDay,reserveDeskBudget,attemptRecorder,sharedCapAt} from '../lib/sportsbook-paper/budget.mjs';
import {ANCHORS,capturePaperMarkets,evaluateBallots,validPaperDecision} from '../lib/sportsbook-paper/sportsbook-paper-run.mjs';
import {sportsbookPaperStore} from '../lib/sportsbook-paper/sportsbook-paper-store.mjs';

const ROOT='/api/desk-paper/v1';
const MODELS=Object.freeze({dot:'gpt-6.2-sol',grok:'grok-4.7',muse:'muse-wonder-1.0',claude:'claude-fable-5-2',neon:'gemini-4-neon'});
const MAX_CENTS=100, MIN_QUOTE_MS=60000;
const hash=x=>createHash('sha256').update(x).digest('hex');
const isHash=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const toISO=t=>new Date(t).toISOString();
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const no=(code,status=200)=>json({state:'unavailable',code},status);
const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).sort().join(',')===[...keys].sort().join(',');
const auth=(request,env)=>{
 const token=env.DESK_EVIDENCE_SYNC_TOKEN;
 const supplied=request.headers.get('authorization')??'';
 return typeof token==='string'&&token.length>=16&&supplied.length<=4000&&timingSafeEqual(Buffer.from(hash('Bearer '+token)),Buffer.from(hash(supplied)));
};
const league=k=>k==='ncaam'?'ncaab':k;
async function readBody(request){
 if(request.headers.get('content-type')?.split(';')[0]!=='application/json'||!request.body)return null;
 const reader=request.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let n=0,s='';
 try{
  for(;;){const {done,value}=await reader.read();if(done)break;if((n+=value.byteLength)>16000){void reader.cancel().catch(()=>{});return null;}s+=decoder.decode(value,{stream:true});}
  return JSON.parse(s+decoder.decode());
 }catch{return null;}finally{reader.releaseLock();}
}
function modelRates(env,now){
 try{
  const x=JSON.parse(env.DESK_PAPER_RATE_CEILINGS??'null');
  return x&&ANCHORS.every(a=>x[a]?.model===MODELS[a]&&Number.isSafeInteger(x[a].verifiedUntil)&&x[a].verifiedUntil>=now+60000&&
   x[a].includesWorstCase===true&&[x[a].inputUsdPerMillion,x[a].outputUsdPerMillion].every(y=>Number.isFinite(y)&&y>0))?x:null;
 }catch{return null;}
}
async function quotesFor(db,day,fixtures,now){
 const row=await db.prepare('SELECT published,payload FROM desk_sportsbook_daily WHERE day=? AND published IS NOT NULL').bind(day).first();
 if(!row||!Number.isSafeInteger(row.published)||row.published>now||typeof row.payload!=='string'||row.payload.length>170000)return {packet:null,code:'no_same_day_snapshot'};
 const rows=JSON.parse(row.payload);
 if(!Array.isArray(rows))return {packet:null,code:'invalid_snapshot'};
 const canonical=fixtures.filter(f=>Date.parse(f.start)>now+180000&&Date.parse(f.start)<=now+72*3600000).map(f=>({
  id:f.publicId,officialId:f.id,league:league(f.league),startsAt:f.start,away:f.awayName,home:f.homeName,
 }));
 const byId=new Map(canonical.map(f=>[f.id,f]));
 // The public sportsbook writer stores the display name. Canonicalize only
 // its known DraftKings label here; do not broaden eligible sportsbooks.
 const quotes=rows.map(q=>({...q,bookmaker:q.bookmaker==='DraftKings'?'draftkings':q.bookmaker,
  source:'the_odds_api',league:byId.get(q.fixtureId)?.league,sourceEventId:q.fixtureId,
  paperOnly:true,depth:'not_provided',capturedAt:toISO(row.published),outcomes:q.outcomes?.map(o=>({...o,player:null}))}));
 const matching=quotes.filter(q=>q.bookmaker==='draftkings'&&q.kind==='h2h');
 if(!matching.length)return {packet:null,code:'no_required_book_or_moneyline'};
 const fresh=capturePaperMarkets({quotes:matching,fixtures:canonical,now,limit:1});
 if(!fresh)return {packet:null,code:'no_fresh_exact_two_sided_fixture'};
 // Exact identity and ambiguity are checked before freshness, and selection
 // happens only after allowing the full reservation and analysis window.
 const packet=capturePaperMarkets({quotes:matching,fixtures:canonical,now,limit:1,minRemainingMs:MIN_QUOTE_MS});
 return packet?{packet,code:null}:{packet:null,code:'expires_before_simulator_can_finish'};
}
async function attested(db,day,now){
 try{
  const a=await db.prepare('SELECT verified_ms,expires_ms,sources_isolated,historical_max_cents,evidence_sha256 FROM desk_budget_cutover WHERE day=?').bind(day).first();
  return !!a&&a.sources_isolated===1&&isHash(a.evidence_sha256)&&Number.isSafeInteger(a.historical_max_cents)&&a.historical_max_cents>=0&&
   Number.isSafeInteger(a.verified_ms)&&budgetDay(a.verified_ms)===day&&a.verified_ms<=now&&
   Number.isSafeInteger(a.expires_ms)&&a.expires_ms>=now+60000&&a.expires_ms<=a.verified_ms+900000;
 }catch{return false;}
}
const plans=ANCHORS.map(anchor=>({anchor,model:MODELS[anchor],maxOutputTokens:1800}));
const costFor=rates=>ANCHORS.reduce((sum,id)=>sum+Math.ceil(((12000+4096)*rates[id].inputUsdPerMillion+1800*rates[id].outputUsdPerMillion)/10000),0);
const enabledFor=(env,day)=>env.DESK_PAPER_CANARY_DAY===day&&env.DESK_SCENARIO_DAILY_ENABLED!=='1'&&env.DESK_SCENARIO_PUBLIC_ENABLED!=='1'&&env.DESK_SCENARIO_TESTING_UNCAPPED!=='1';
const planFor=anchor=>plans.find(p=>p.anchor===anchor);
function normalizedBallot(packet,b){
 const plan=planFor(b?.anchor);
 if(!plan||!validPaperDecision(packet,plan,b))return null;
 // Persist only fields used by the verifier. Never save a prompt, header,
 // opaque response body, API credential or unrecognized model field.
 const {anchor,decision,reason,status,servedModel,requestedModel,responseId,usage,plays}=b;
 return {anchor,decision,reason,status,servedModel,requestedModel,responseId,
  usage:{inputTokens:usage.inputTokens,outputTokens:usage.outputTokens},
  plays:plays.map(({marketId,side,stake,modelWinProbability})=>({marketId,side,stake,modelWinProbability}))};
}
async function pending(db,runId){
 const row=await db.prepare('SELECT frozen_sha,expires_ms,packet FROM desk_sportsbook_paper_pending WHERE id=?').bind(runId).first();
 if(!row)return null;
 const envelope=JSON.parse(row.packet);
 // Legacy rows stored the exact snapshot alone. Wrap it as an unchanged
 // string so concurrent checkpoints never change the hash of the input.
 const snapshot=envelope.v===2?envelope.snapshot:row.packet;
 if(typeof snapshot!=='string'||hash(snapshot)!==row.frozen_sha)throw Error('snapshot_mismatch');
 const packet=JSON.parse(snapshot),saved={};
 for(const a of ANCHORS){
  const record=envelope.v===2?envelope.saved?.[a]:null;
  if(!record)continue;
  const b=normalizedBallot(packet,record.ballot);
  if(!b||b.anchor!==a||hash(row.frozen_sha+JSON.stringify(b))!==record.digest)throw Error('receipt_mismatch');
  saved[a]=b;
 }
 return {...row,snapshot,packet,saved,raw:row.packet};
}
async function checkpoint(db,runId,now,initial,ballot){
 const b=normalizedBallot(initial.packet,ballot);
 if(!b)return no('invalid_decision',422);
 const digest=hash(initial.frozen_sha+JSON.stringify(b));
 for(let attempt=0;attempt<6;attempt++){
  const row=attempt===0?initial:await pending(db,runId);
  if(!row||row.frozen_sha!==initial.frozen_sha||row.expires_ms<=now)return no('reservation_expired',409);
  const prior=row.saved[b.anchor];
  if(prior)return JSON.stringify(prior)===JSON.stringify(b)?json({state:'saved'}):no('decision_conflict',409);
  const saved=Object.fromEntries(Object.entries(row.saved).map(([a,ballot])=>[a,{ballot,digest:hash(row.frozen_sha+JSON.stringify(ballot))}]));
  if(Object.values(row.saved).some(x=>x.responseId===b.responseId))return no('duplicate_response',409);
  saved[b.anchor]={digest,ballot:b};
  const envelope=JSON.stringify({v:2,snapshot:row.snapshot,saved});
  const changed=await db.prepare(`UPDATE desk_sportsbook_paper_pending SET packet=?
   WHERE id=? AND frozen_sha=? AND packet=? AND expires_ms>? AND EXISTS
   (SELECT 1 FROM desk_model_attempt_events WHERE reservation_id=? AND anchor=? AND model=? AND stage='dispatching')
   RETURNING id`).bind(envelope,runId,row.frozen_sha,row.raw,now,runId,b.anchor,b.servedModel).first();
  if(changed)return json({state:'saved'});
 }
 return no('checkpoint_unconfirmed',409);
}
async function schemaReady(db){
 try{
  for(const select of [
   'id,day,expires_ms,packet,frozen_sha FROM desk_sportsbook_paper_pending',
   'id,day,published_ms,payload,sha256 FROM desk_sportsbook_paper_editions',
   'day,published,payload FROM desk_sportsbook_daily',
   'id,day,kind,max_cents,created_ms FROM desk_model_budget_reservations',
   'reservation_id,anchor,stage,model,at_ms FROM desk_model_attempt_events',
   'day,verified_ms,expires_ms,sources_isolated,historical_max_cents,evidence_sha256 FROM desk_budget_cutover',
  ])await db.prepare('SELECT '+select+' LIMIT 0').first();
  return true;
 }catch{return false;}
}
async function admission(db,env,day,runId,now,fixtures,rates,budget){
 const enabled=enabledFor(env,day),schema=await schemaReady(db),blockers=[];
 if(env.DESK_PAPER_CANARY_DAY!==day)blockers.push('day_not_authorized');
 if(['DAILY_ENABLED','PUBLIC_ENABLED','TESTING_UNCAPPED'].some(k=>env['DESK_SCENARIO_'+k]==='1'))blockers.push('competing_runtime');
 if(!schema)blockers.push('schema_incomplete');
 if(!budget)blockers.push('budget_unverified');
 if(!rates)blockers.push('rates_unverified');
 const total=rates?costFor(rates):null;
 if(total!==null&&(!Number.isSafeInteger(total)||total>MAX_CENTS))blockers.push('canary_limit');
 const store=sportsbookPaperStore(db,()=>now);
 let fresh=null,marketBlocker=null,prior=null,completed=false,resuming=false;
 if(schema){
  completed=!!await store.read(day);
  if(completed)blockers.push('already_published');
  const r=await db.prepare("SELECT id,max_cents FROM desk_model_budget_reservations WHERE day=? AND kind='lean-daily'").bind(day).first();
  if(r&&r.id===runId)prior=await pending(db,runId);
  if(!completed&&r){
   if(!prior)blockers.push('reservation_needs_reconciliation');
   else if(prior.expires_ms<=now||Date.parse(prior.packet.expiresAt)<=now||prior.packet.markets.some(m=>Date.parse(m.startsAt)<=now+180000))blockers.push('reservation_expired');
   else {
    const count=Object.keys(prior.saved).length;
    const attempts=await db.prepare("SELECT COUNT(*) AS n FROM desk_model_attempt_events WHERE reservation_id=? AND stage='dispatching'").bind(runId).first();
    if(attempts.n!==count)blockers.push('unresolved_attempt');
    if(count<5&&prior.expires_ms<=now+45000)blockers.push('insufficient_recovery_time');
    if(total>r.max_cents)blockers.push('reservation_cost_changed');
    fresh=prior.packet;resuming=true;
   }
  }else if(!completed){
   try{({packet:fresh,code:marketBlocker}=await quotesFor(db,day,fixtures,now));}catch{marketBlocker='invalid_snapshot';}
   if(!fresh)blockers.push(marketBlocker||'invalid_snapshot');
  }
  if(budget&&total!==null){
   const usage=await db.prepare(`SELECT historical_max_cents + COALESCE((SELECT SUM(max_cents)
    FROM desk_model_budget_reservations WHERE day=?),0) AS cents FROM desk_budget_cutover WHERE day=?`).bind(day,day).first();
   if(!Number.isSafeInteger(usage?.cents)||usage.cents+(r?0:total)>sharedCapAt(now))blockers.push('shared_budget_limit');
  }
 }
 const selected=fresh?.markets[0];
 return {prior,fresh,total,report:{protocol:2,state:blockers.length?'held':'ready',day,enabled,blockers,
  budgetVerified:budget,ratesVerified:!!rates,schemaReady:schema,freshMarkets:fresh?.markets.length??0,marketBlocker,
  completed,resuming,verifiedDecisions:prior?Object.keys(prior.saved).length:0,
  rateDigest:rates?hash(JSON.stringify(ANCHORS.map(id=>{const p=rates[id];return [id,p.model,p.inputUsdPerMillion,p.outputUsdPerMillion,p.verifiedUntil,p.includesWorstCase];}))):null,
  selectedFixture:selected?{fixtureId:selected.fixtureId,league:selected.league,book:'DraftKings',market:'moneyline',
   sourceSeenAt:selected.sourceSeenAt,startsAt:selected.startsAt,secondsRemaining:Math.floor((Date.parse(fresh.expiresAt)-now)/1000)}:null,modelCalls:0}};
}
async function publicRead(db,day,now,env,selected){
 const edition=db?await sportsbookPaperStore(db,()=>now).read(selected):null;
 if(edition)return json({state:'published',today:day,selectedDate:selected,edition});
 let reason='not_published';
 if(selected===day){
  if(!db)reason='service_unavailable';
  else if(!enabledFor(env,day))reason='paused';
  else{
   const prior=await pending(db,'sportsbook-paper:'+day);
   if(prior)reason=prior.expires_ms<=now?'incomplete':'preparing';
   else {
    const quote=await db.prepare('SELECT published FROM desk_sportsbook_daily WHERE day=?').bind(day).first();
    reason=!quote?.published?'awaiting_prices':now-quote.published>=300000?'prices_expired':'awaiting_validation';
   }
  }
 }
 return json({state:'unavailable',today:day,selectedDate:selected,edition:null,reason});
}
export function sportsbookPaperGateway(request,env,fixtures,now=Date.now()){
 const u=new URL(request.url),path=u.pathname;
 if(!path.startsWith(ROOT+'/'))return;
 const action=path.slice(ROOT.length+1),day=budgetDay(now),runId='sportsbook-paper:'+day;
 if(!['latest','archive','preflight','reserve','claim','checkpoint','complete'].includes(action))return no('not_found',404);
 return (async()=>{
  const db=env.DB;
  if(action==='latest'||action==='archive'){
   if(request.method!=='GET')return no('method_or_query',405);
   if(action==='archive'){
    if(u.search)return no('method_or_query',405);
    if(!db)return json({dates:[]});
    const rows=await db.prepare('SELECT day FROM desk_sportsbook_paper_editions WHERE day<=? ORDER BY day DESC LIMIT 90').bind(day).all();
    return json({dates:(rows.results||[]).map(({day})=>({date:day,kind:'paper'}))});
   }
   const selected=u.searchParams.get('date')??day;
   if(!/^\d{4}-\d{2}-\d{2}$/.test(selected)||selected>day||[...u.searchParams.keys()].some(k=>k!=='date')||u.searchParams.getAll('date').length>1)return no('method_or_query',405);
   return publicRead(db,day,now,env,selected);
  }
  if(!auth(request,env))return no('unauthorized',403);
  if(u.search||request.method!==(action==='preflight'?'GET':'POST'))return no('method_or_query',405);
  if(!db)return no('database_missing',503);
  const rates=modelRates(env,now),budget=await attested(db,day,now);
  if(action==='preflight')return json((await admission(db,env,day,runId,now,fixtures,rates,budget)).report);
  if(!enabledFor(env,day)||!budget||!rates)return no('not_admitted');
  const body=await readBody(request);
  if(action==='reserve'){
   if(!(exact(body,['day'])||exact(body,['day','resume'])&&body.resume===true)||body.day!==day)return no('bad_invocation',400);
   const {prior,fresh:packet,total,report}=await admission(db,env,day,runId,now,fixtures,rates,budget);
   if(report.state!=='ready')return no(report.blockers[0],report.marketBlocker?200:409);
   if(!!prior!==!!body.resume)return no('reservation_state_changed',409);
   if(prior)return json({state:'reserved',runId,packet,maxCents:total,saved:prior.saved,resumed:true,expiresMs:prior.expires_ms});
   const serialized=JSON.stringify(packet),expiresMs=Math.min(Date.parse(packet.expiresAt),now+60000);
   if(!await reserveDeskBudget(db,{id:runId,kind:'lean-daily',now,maxCents:total}))return no('budget_or_duplicate',409);
   const saved=await db.prepare('INSERT OR IGNORE INTO desk_sportsbook_paper_pending(id,day,expires_ms,packet,frozen_sha) VALUES (?,?,?,?,?) RETURNING id')
    .bind(runId,day,expiresMs,serialized,hash(serialized)).first();
   return saved?.id===runId?json({state:'reserved',runId,packet,maxCents:total,expiresMs},201):no('not_saved',503);
  }
  const prior=await pending(db,runId);
  if(!prior||prior.expires_ms<=now||Date.parse(prior.packet.expiresAt)<=now)return no('reservation_expired',409);
  const {packet}=prior;
  if(packet.markets.some(q=>Date.parse(q.startsAt)<=now+180000))return no('pregame_window_closed',409);
  if(action==='claim'){
   if(!exact(body,['anchor','model','runId','packetHash'])||!Object.hasOwn(MODELS,body.anchor)||body.model!==MODELS[body.anchor]||
     body.runId!==runId||body.packetHash!==packet.hash)return no('invalid_claim',400);
   const reservation=await db.prepare('SELECT max_cents FROM desk_model_budget_reservations WHERE id=?').bind(runId).first();
   if(costFor(rates)>MAX_CENTS||costFor(rates)>reservation?.max_cents||!reservation)return no('reservation_cost_changed',409);
   try{await attemptRecorder(db)({runId,anchor:body.anchor,model:body.model,stage:'dispatching',at:now});}catch{return no('claim_denied',409);}
   return json({state:'claimed'});
  }
  if(action==='checkpoint'){
   if(!exact(body,['runId','packetHash','ballot'])||body.runId!==runId||body.packetHash!==packet.hash)return no('invalid_checkpoint',400);
   return checkpoint(db,runId,now,prior,body.ballot);
  }
  if(!exact(body,['runId','packetHash','ballots'])||body.runId!==runId||body.packetHash!==packet.hash)return no('invalid_edition',400);
  const anchors=evaluateBallots({packet,plans,ballots:body.ballots});
  if(!anchors)return no('incomplete_ballots',422);
  if(body.ballots.some(b=>prior.saved[b.anchor]&&JSON.stringify(normalizedBallot(packet,b))!==JSON.stringify(prior.saved[b.anchor])))return no('decision_conflict',409);
  const store=sportsbookPaperStore(db,()=>now);
  const edition={id:runId,day,basis:packet.basis,bankroll:packet.bankroll,source:packet.source,settlement:packet.settlement,
   priceSnapshot:packet.hash,capturedAt:packet.createdAt,publishedAt:toISO(now),paperOnly:true,marketCount:packet.markets.length,anchors};
  const saved=await store.publish(edition);
  const reread=await store.read(day);
  if(!saved&&(!reread||reread.priceSnapshot!==packet.hash||JSON.stringify(reread.anchors)!==JSON.stringify(anchors)))return no('not_saved_or_missing_claims',409);
  return reread?.id===runId?json({state:'published',edition:reread},saved?201:200):no('readback_mismatch',503);
 })().catch(()=>no('storage_unavailable',503));
}
