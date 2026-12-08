import {LEAN_DAILY_MAX_PLAYS,LEAN_DAILY_PAPER_TARGET,validLeanSpendingExplanation} from './simulator-allocation-policy.mjs';
import {createHash} from 'node:crypto';
import {budgetDay} from './lean-daily-budget.mjs';
import {LEAN_DAILY_SCOPE,inScope} from './lean-daily-scope.mjs';
import {fill} from './desk-scenario.mjs';
import {requiredPaperEntry} from './lean-daily-paper-entry.mjs';

const models=Object.freeze({dot:'gpt-6.2-sol',grok:'grok-4.7',muse:'muse-wonder-1.0',claude:'claude-fable-5-2',neon:'gemini-4-neon'});
const idOK=id=>typeof id==='string'&&/^[A-Za-z0-9:_-]{1,100}$/.test(id);
const close=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
const hash=s=>createHash('sha256').update(s).digest('hex');
const iso=n=>new Date(n).toISOString();
const hour=3600000;

export const LEAN_EDITION_SCHEMA=`CREATE TABLE IF NOT EXISTS desk_lean_daily_editions(
 day TEXT PRIMARY KEY, id TEXT NOT NULL UNIQUE, captured_ms INTEGER NOT NULL,
 published_ms INTEGER NOT NULL, snapshot TEXT NOT NULL, snapshot_hash TEXT NOT NULL
);`;

// A private receipt stays private. Recompute the public paper amounts from the
// exact captured ask depth and fee schedule; never trust cached display math.
export function buildLeanEdition(run,{id,now}){
 const p=run?.packet,c=p?.coverage,at=Date.parse(c?.windowStartsAt);
 if(!idOK(id)||run?.requestId!==id||!Number.isSafeInteger(now)||!Number.isFinite(at)||now<at||now-at>120000||
  budgetDay(at)!==budgetDay(now)||run?.status!=='complete'||p?.options?.stake!==250||p.options.hours!==72||
  p.options.universe!==LEAN_DAILY_SCOPE||c.universe!==LEAN_DAILY_SCOPE||Date.parse(c.windowEndsAt)!==at+72*hour||
  p.options.operatorQA||!Array.isArray(p.quotes)||!p.quotes.length||p.quotes.length>64||
  !Array.isArray(run.results)||run.results.length!==5)throw Error('Invalid completed daily run');
 const byToken=new Map(),groups=new Map();
 for(const q of p.quotes){
  const start=Date.parse(q.startsAt),observed=Date.parse(q.book?.observedAt??q.book?.at);
  if(!inScope(q)||!q.marketId||!q.tokenId||!q.question||!q.outcome||byToken.has(q.tokenId)||
   q.fundable!==true||!(observed>=at-60000&&observed<=at)||!(start>now+180000&&start<=at+72*hour)||
   (q.kind==='Spreads'&&q.mainLine!==true))throw Error('Invalid quote');
  byToken.set(q.tokenId,q);groups.set(q.marketId,[...(groups.get(q.marketId)??[]),q]);
 }
 if(c.shortlistMarkets!==groups.size||c.shortlistOutcomes!==byToken.size||
  [...groups.values()].some(g=>g.length!==2||g[0].question!==g[1].question||g[0].outcome===g[1].outcome)||
  [...groups.values()].filter(g=>g[0].kind==='Player props').length>8)throw Error('Invalid market coverage');
 const market=q=>({marketId:q.marketId,tokenId:q.tokenId,league:q.league,kind:q.kind,question:q.question,outcome:q.outcome,startsAt:q.startsAt});
 const anchors=Object.entries(models).map(([anchor,model])=>{
  const r=run.results.find(x=>x.id===anchor),b=r?.ballot,receipt=r?.receipt;
  if(r?.status!=='complete'||r.selectionConfirmed!==true||receipt?.servedModel!==model||receipt.requestedModel!==model||
   !receipt.responseId||!receipt.usage||!['allocate','pass'].includes(b?.decision)||
   !Array.isArray(b.plays)||b.plays.length>LEAN_DAILY_MAX_PLAYS||typeof b.reason!=='string'||!b.reason.trim()||
   !byToken.has(b.bestPick?.tokenId)||(b.decision==='pass')!==(!b.plays.length))throw Error('Incomplete Anchor ballot');
  const entry=b.decision==='pass'?requiredPaperEntry(b,p,at):null;
  if(b.decision==='pass'&&!entry)throw Error('Missing executable paper entry');
  const used=new Set();let staked=0;
  const plays=(entry?[entry]:b.plays).map(play=>{
   const q=byToken.get(play.tokenId);
   if(!q||used.has(q.marketId)||play.quote?.marketId!==q.marketId||play.quote?.outcome!==q.outcome||
    play.quote?.question!==q.question||!Number.isFinite(play.stake)||play.stake<=0||
    !close(play.stake*100,Math.round(play.stake*100)))throw Error('Invalid paper allocation');
   const f=fill(q.book.asks,play.stake,q.fee,q.book.minSize);
   const pr=play.probability;
   if(!f||(pr===null?!entry:!(Number.isFinite(pr)&&pr>0&&pr<1)))throw Error('Invalid paper fill');
   const expectedProfit=pr===null?null:pr*f.payout-f.spent;
   if(!entry&&!(expectedProfit>0))throw Error('Invalid model allocation edge');
   used.add(q.marketId);staked+=Math.round(play.stake*100);
   return {...market(q),stake:play.stake,spent:f.spent,winProbability:pr,breakEven:f.breakEven,
    expectedProfit,expectedRoi:expectedProfit===null?null:expectedProfit/f.spent,
    ...(entry?{recommendation:false}:{})};
  });
  if(!validLeanSpendingExplanation(entry?0:staked/100,b.underMinimumReason))throw Error('Missing or inconsistent spending explanation');
  if(staked>25000)throw Error('Paper bankroll exceeded');
  return {id:anchor,model,decision:b.decision,reason:b.reason.slice(0,1000),underMinimumReason:b.underMinimumReason?.trim()??null,staked:staked/100,cash:(25000-staked)/100,plays};
 });
 return {id,date:budgetDay(at),kind:'daily',scopeVersion:LEAN_DAILY_SCOPE,bankroll:250,paperAllocationTarget:LEAN_DAILY_PAPER_TARGET,
  capturedAt:iso(at),windowEndsAt:iso(at+72*hour),publishedAt:iso(now),
  markets:p.quotes.map(market),anchors};
}

export async function saveLeanEdition(db,run,opts){
 const ed=buildLeanEdition(run,opts),json=JSON.stringify(ed);
 const inserted=await db.prepare(`INSERT OR IGNORE INTO desk_lean_daily_editions
  (day,id,captured_ms,published_ms,snapshot,snapshot_hash)
  SELECT ?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM desk_model_budget_reservations WHERE id=? AND day=? AND kind='lean-daily')
  RETURNING id`).bind(ed.date,ed.id,Date.parse(ed.capturedAt),opts.now,json,hash(json),ed.id,ed.date).first();
 return inserted?.id===ed.id?ed:null;
}

export async function readCurrentLeanEdition(db,now=Date.now()){
 const day=budgetDay(now);
 const r=await db.prepare('SELECT * FROM desk_lean_daily_editions WHERE day=?').bind(day).first();
 if(!r||r.published_ms>now||r.captured_ms>r.published_ms||hash(r.snapshot)!==r.snapshot_hash)return null;
 const ed=JSON.parse(r.snapshot);
 return ed?.id===r.id&&ed.date===day&&ed.scopeVersion===LEAN_DAILY_SCOPE&&ed.kind==='daily'&&
  ed.publishedAt===iso(r.published_ms)&&ed.capturedAt===iso(r.captured_ms)?ed:null;
}
