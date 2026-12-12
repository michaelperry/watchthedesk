import {createHash,timingSafeEqual} from 'node:crypto';
import {budgetDay,reserveDeskBudget,attemptRecorder} from '../lib/sportsbook-paper/budget.mjs';
import {ANCHORS,capturePaperMarkets,evaluateBallots} from '../lib/sportsbook-paper/sportsbook-paper-run.mjs';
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
  return x&&ANCHORS.every(a=>x[a]?.model===MODELS[a]&&x[a].verifiedUntil>=now+60000&&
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
async function packetRow(db,runId,now){
 const r=await db.prepare('SELECT frozen_sha,expires_ms,packet FROM desk_sportsbook_paper_pending WHERE id=?').bind(runId).first();
 if(!r||r.expires_ms<=now||typeof r.packet!=='string'||hash(r.packet)!==r.frozen_sha)return null;
 return JSON.parse(r.packet);
}
export function sportsbookPaperGateway(request,env,fixtures,now=Date.now()){
 const u=new URL(request.url),path=u.pathname;
 if(!path.startsWith(ROOT+'/'))return;
 const action=path.slice(ROOT.length+1),day=budgetDay(now),runId='sportsbook-paper:'+day;
 if(!['latest','preflight','reserve','claim','complete'].includes(action))return no('not_found',404);
 return (async()=>{
  const db=env.DB;
  if(action==='latest'){
   if(request.method!=='GET'||u.search)return no('method_or_query',405);
   let edition=null;
   try{if(db)edition=await sportsbookPaperStore(db,()=>now).read(day);}catch{}
   return json({state:edition?'published':'unavailable',today:day,edition});
  }
  if(!auth(request,env))return no('unauthorized',403);
  if(u.search||request.method!==(action==='preflight'?'GET':'POST'))return no('method_or_query',405);
  if(!db)return no('database_missing',503);
  const enabled=env.DESK_PAPER_CANARY_DAY===day&&env.DESK_SCENARIO_DAILY_ENABLED!=='1'&&env.DESK_SCENARIO_PUBLIC_ENABLED!=='1'&&env.DESK_SCENARIO_TESTING_UNCAPPED!=='1';
  const rates=modelRates(env,now);
  const budget=await attested(db,day,now);
  if(action==='preflight'){
   const {packet:fresh,code:marketBlocker}=await quotesFor(db,day,fixtures,now);
   const selected=fresh?.markets[0];
   let schemaReady=false;try{await db.prepare('SELECT id FROM desk_sportsbook_paper_pending LIMIT 0').first();await db.prepare('SELECT id FROM desk_sportsbook_paper_editions LIMIT 0').first();schemaReady=true;}catch{}
   return json({state:enabled&&budget&&schemaReady&&rates&&fresh?'ready':'held',day,enabled,
     budgetVerified:budget,ratesVerified:!!rates,schemaReady,freshMarkets:fresh?.markets.length??0,marketBlocker,
     selectedFixture:selected?{fixtureId:selected.fixtureId,league:selected.league,book:'DraftKings',market:'moneyline',
       sourceSeenAt:selected.sourceSeenAt,startsAt:selected.startsAt,secondsRemaining:Math.floor((Date.parse(fresh.expiresAt)-now)/1000)}:null,modelCalls:0});
  }
  if(!enabled||!budget||!rates)return no('not_admitted');
  const body=await readBody(request);
  if(action==='reserve'){
   if(!exact(body,['day'])||body.day!==day)return no('bad_invocation',400);
   const {packet,code:marketBlocker}=await quotesFor(db,day,fixtures,now);
   if(!packet)return no(marketBlocker);
   const total=ANCHORS.reduce((sum,id)=>sum+Math.ceil(((12000+4096)*rates[id].inputUsdPerMillion+1800*rates[id].outputUsdPerMillion)/10000),0);
   if(total>MAX_CENTS)return no('canary_limit');
   if(!await reserveDeskBudget(db,{id:runId,kind:'lean-daily',now,maxCents:total}))return no('budget_or_duplicate',409);
   const serialized=JSON.stringify(packet);
   const saved=await db.prepare('INSERT OR IGNORE INTO desk_sportsbook_paper_pending(id,day,expires_ms,packet,frozen_sha) VALUES (?,?,?,?,?) RETURNING id')
    .bind(runId,day,Math.min(Date.parse(packet.expiresAt),now+60000),serialized,hash(serialized)).first();
   return saved?.id===runId?json({state:'reserved',runId,packet,maxCents:total},201):no('not_saved',503);
  }
  const packet=await packetRow(db,runId,now);
  if(!packet)return no('reservation_expired',409);
  if(action==='claim'){
   if(!exact(body,['anchor','model','runId','packetHash'])||!Object.hasOwn(MODELS,body.anchor)||body.model!==MODELS[body.anchor]||
     body.runId!==runId||body.packetHash!==packet.hash)return no('invalid_claim',400);
   try{await attemptRecorder(db)({runId,anchor:body.anchor,model:body.model,stage:'dispatching',at:now});}catch{return no('claim_denied',409);}
   return json({state:'claimed'});
  }
  if(!exact(body,['runId','packetHash','ballots'])||body.runId!==runId||body.packetHash!==packet.hash||
   packet.markets.some(q=>Date.parse(q.startsAt)<=now+180000))return no('invalid_edition',400);
  const plans=ANCHORS.map(anchor=>({anchor,model:MODELS[anchor],maxOutputTokens:1800}));
  const anchors=evaluateBallots({packet,plans,ballots:body.ballots});
  if(!anchors)return no('incomplete_ballots',422);
  const store=sportsbookPaperStore(db,()=>now);
  const edition={id:runId,day,basis:packet.basis,bankroll:packet.bankroll,source:packet.source,settlement:packet.settlement,
   priceSnapshot:packet.hash,capturedAt:packet.createdAt,publishedAt:toISO(now),paperOnly:true,marketCount:packet.markets.length,anchors};
  if(!await store.publish(edition))return no('not_saved_or_missing_claims',409);
  const reread=await store.read(day);
  return reread?.id===runId?json({state:'published',edition:reread},201):no('readback_mismatch',503);
 })().catch(()=>no('storage_unavailable',503));
}
