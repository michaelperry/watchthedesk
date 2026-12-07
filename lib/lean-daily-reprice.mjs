import {LEAN_DAILY_MAX_PLAYS} from './simulator-allocation-policy.mjs';
import {fill} from './desk-scenario.mjs';
import {minimumPaperFill} from './lean-daily-paper-entry.mjs';
import {normalizeExecutableBook} from './executable-book.mjs';
import {inScope,LEAN_DAILY_SCOPE} from './lean-daily-scope.mjs';
const anchors=['dot','grok','muse','claude','neon'];
const okay=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
const signature=q=>JSON.stringify([q.tokenId,q.marketId,q.eventId,q.league,q.kind,q.sportsMarketType,q.question,q.outcome,q.startsAt,q.rules,q.resolutionSource,q.fee?.rate,q.fee?.exponent]);
const validRequired=(r,original)=>{
 const e=r.paperEntry,p=r.ballot?.bestPick;
 return e==null||(r.ballot?.decision==='pass'&&e.kind==='required_paper_bet'&&e.recommendation===false&&
  typeof e.tokenId==='string'&&e.tokenId===e.quote?.tokenId&&e.tokenId===p?.tokenId&&inScope(e.quote)&&
  !!p.quote&&signature(e.quote)===signature(p.quote)&&e.probability===p.probability&&
  (e.probability===null||okay(e.probability,1e-8,1-1e-8))&&okay(e.stake,.01,original));
};
const entries=r=>r.paperEntry?[r.paperEntry]:r.ballot.plays;
const validBallot=(r,id,original)=>r?.id===id&&r.status==='complete'&&r.selectionConfirmed===true&&
 ['allocate','pass'].includes(r.ballot?.decision)&&Array.isArray(r.ballot.plays)&&r.ballot.plays.length<=LEAN_DAILY_MAX_PLAYS&&
 (r.ballot.decision==='pass'?r.ballot.plays.length===0:r.ballot.plays.length>0)&&
 new Set(r.ballot.plays.map(p=>p.tokenId)).size===r.ballot.plays.length&&
 r.ballot.plays.every(p=>typeof p.tokenId==='string'&&p.tokenId===p.quote?.tokenId&&inScope(p.quote)&&okay(p.probability,1e-8,1-1e-8)&&okay(p.stake,.01,original))&&
 r.ballot.plays.reduce((s,p)=>s+p.stake,0)<=original+1e-8&&validRequired(r,original);
// An edition is already verified by trusted snapshot storage. The quote reader
// is a read-only injected batch adapter, not the inference or checkout path.
export async function repriceLeanEdition({edition,bankroll,getQuotes,clock=Date.now,timeoutMs=2500}){
 const original=250,now=clock();
 if(!okay(bankroll,5,10000)||Math.abs(bankroll*100-Math.round(bankroll*100))>1e-6)throw Error('Invalid paper bankroll');
 const unavailable=code=>({state:'unavailable',code,plans:[]});
 if(edition?.scopeVersion!==LEAN_DAILY_SCOPE||edition.state!=='published'||!(Date.parse(edition.expiresAt)>now)||
  edition.bankroll!==original||!Array.isArray(edition?.snapshot?.results)||edition.snapshot.results.length!==5)return unavailable('no_current_edition');
 const rows=anchors.map(id=>edition.snapshot.results.find(r=>r.id===id));
 if(!rows.every((r,i)=>validBallot(r,anchors[i],original)))return unavailable('invalid_edition');
 const tokens=[...new Set(rows.flatMap(r=>entries(r).map(p=>p.tokenId)))], controller=new AbortController();
 if(!Number.isInteger(timeoutMs)||timeoutMs<=0||timeoutMs>2500)throw Error('Invalid quote deadline');
 let timer,received=[];
 try{if(tokens.length)received=await Promise.race([Promise.resolve().then(()=>getQuotes(tokens,controller.signal)).catch(()=>[]),new Promise(resolve=>{timer=setTimeout(()=>{controller.abort();resolve([])},timeoutMs)})]);}
 finally{clearTimeout(timer);controller.abort();}
 if(!(Date.parse(edition.expiresAt)>clock()))return unavailable('no_current_edition');
 const keys=new Map(),dupes=new Set();
 for(const row of Array.isArray(received)?received:[]){
  if(!tokens.includes(row?.quote?.tokenId))continue;
  const key=row.quote.tokenId;if(keys.has(key))dupes.add(key);
  keys.set(key,row);
 }
 const results=rows.map(r=>{
  const plays=[],excluded=[];let cents=0,expected=0,expectedKnown=true;
  for(const p of entries(r)){
   const required=p.kind==='required_paper_bet';
   const live=keys.get(p.tokenId),observed=Date.parse(live?.observedAt),ref=signature(p.quote),evaluatedAt=clock();
   const valid=live&&!dupes.has(p.tokenId)&&signature(live.quote)===ref&&live.open===true&&Date.parse(live.quote.startsAt)>evaluatedAt+180000&&
    Number.isFinite(observed)&&observed<=evaluatedAt&&observed>=evaluatedAt-30000;
   const checked=valid&&String(live.book?.asset_id)===p.tokenId?normalizeExecutableBook(live.book,observed,evaluatedAt).book:null;
   const minimum=checked&&required?minimumPaperFill({...live.quote,book:checked},bankroll,evaluatedAt,30000):null;
   const target=required?Math.round((minimum?.stake??0)*100):Math.floor(p.stake/original*Math.round(bankroll*100)+1e-8),
    f=required?minimum?.fill:checked&&target>0?fill(checked.asks,target/100,live.quote.fee,checked.minSize):null;
   const edge=f&&p.probability!==null?p.probability*f.payout-f.spent:null;
   if(!f||(!required&&!(edge>0))){excluded.push({tokenId:p.tokenId,code:!checked?'price_unavailable':!f?'insufficient_depth_or_size':'edge_gone'});continue;}
   // Conservatively account for at most the target size, leaving dust in cash.
   const spentCents=Math.min(target,Math.ceil(f.spent*100-1e-8));
   cents+=spentCents;expected+=edge??0;expectedKnown&&=edge!==null;plays.push({tokenId:p.tokenId,stake:target/100,fill:f,probability:p.probability,expectedProfit:edge,...(required?{kind:'required_paper_bet',recommendation:false,expectedRoi:edge===null?null:edge/f.spent}:{}),priceObservedAt:checked.observedAt});
  }
  return {id:r.id,state:plays.length?'allocate':excluded.some(p=>p.code==='price_unavailable')?'quotes_unavailable':'hold_cash',plays,excluded,spent:cents/100,cash:(Math.round(bankroll*100)-cents)/100,expectedProfit:expectedKnown?expected:null};
 });
 return {state:'repriced',sourceEditionId:edition.id,bankroll,plans:results};
}
