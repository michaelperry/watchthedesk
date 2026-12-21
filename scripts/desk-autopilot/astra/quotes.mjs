// Worker-compatible read-only market data for the Desk's paper ledger.
// Only Gamma market details and the public bulk CLOB book query are used.
import {inWindow,gamePhase,liveScore,LIVE_TTL,LIVE_WINDOW} from './inplay.mjs';
import {verifyGame,observeGame} from './settle.mjs';
import {totalIndex,schoolMatch} from './totals.mjs';
const gamma='https://gamma-api.polymarket.com/markets/';
const clob='https://clob.polymarket.com/books';
const maxAge=120000, bookAge=90000, maxContracts=19;
const isToken=v=>typeof v==='string'&&/^[0-9]{1,100}$/.test(v);
const validHash=v=>typeof v==='string'&&/^0x[a-f0-9]{64}$/i.test(v);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function array(value){try{const a=typeof value==='string'?JSON.parse(value):value;return Array.isArray(a)?a:[];}catch{return [];}}
function number(value){
 return typeof value==='number'&&Number.isFinite(value)?value:
  typeof value==='string'&&/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)&&Number.isFinite(Number(value))?Number(value):NaN;
}
function epoch(value){
 const n=number(value);
 if(Number.isFinite(n))return n<1e12?n*1000:n;
 // Gamma can return SQL timestamps such as "2026-12-17 00:00:00+00".
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d(?::?\d\d)?)$/.test(value))return NaN;
 return Date.parse(value.replace(' ','T').replace(/([+-]\d\d)$/,'$1:00'));
}
const norm=x=>typeof x==='string'?x.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 .replace(/[.’'\-]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^la (clippers|lakers|rams|chargers|kings)$/,'los angeles $1'):'';
const sameTeam=(x,y)=>!!norm(x)&&!!norm(y)&&(norm(x)===norm(y)||norm(x).endsWith(' '+norm(y))||norm(y).endsWith(' '+norm(x)));
const marketId=p=>typeof p?.marketId==='string'&&/^pm:[0-9]{1,24}$/.test(p.marketId)?p.marketId.slice(3):null;
function blocked(m,playing=false){
 const tags=[m?.status,m?.gameStatus,m?.state];
 return !object(m)||['ended','suspended','closed','archived','paused','canceled','cancelled','postponed','resolved','isSuspended'].some(k=>m[k]===true)||
   tags.some(s=>/suspend|postpone|delay|cancel|end(ed)?$|closed|final|resolved|paused/i.test(s||''))||
   !playing&&(m.live===true||m.started===true||m.isLive===true||tags.some(s=>/^(live|started|in[_ -]?progress)$/i.test(s)))||
   playing&&tags.some(s=>/^(scheduled|pre|pregame|not_started)$/i.test(s));
}
function outcomeIndex(p,m,outcomes){
 if(outcomes.length!==2||outcomes.some(s=>typeof s!=='string'||!s.trim())||outcomes[0]===outcomes[1])return -1;
 if(p.kind==='totals')return totalIndex(p,m,outcomes);
 if(p.kind==='player_prop'){
  const names=outcomes.map(s=>s.toLowerCase());
  const stat=m.sportsMarketType,threshold=stat==='anytime_touchdowns'?1:stat==='two_plus_touchdowns'?2:
   number(m.line??m.question.match(/O\/U\s*(\d+(?:\.\d+)?)/i)?.[1]);
  const operator=['anytime_touchdowns','two_plus_touchdowns'].includes(stat)?'gte':'gt';
  if(!norm(p.player)||norm(m.question.split(':')[0])!==norm(p.player)||stat!==p.metric||p.line!==threshold||
    (p.operator!=null&&p.operator!==operator)||!['yes/no','no/yes','over/under','under/over'].includes(names.join('/')))return -1;
  return names.indexOf(p.side);
 }
 if(!['away','home'].includes(p.side)||!['h2h','spreads'].includes(p.kind)||
   m.sportsMarketType!==(p.kind==='spreads'?'spreads':'moneyline'))return -1;
 const labels=outcomes.map(s=>s.replace(/\s+\(?[+-]\d+(?:\.\d+)?\)?$/,''));
 const indices=name=>labels.flatMap((s,i)=>(sameTeam(s,name)||p.league==='ncaaf'&&schoolMatch(s,name))?[i]:[]);
 const away=indices(p.away),home=indices(p.home);
 if(away.length!==1||home.length!==1||away[0]===home[0])return -1;
 const index=p.side==='away'?away[0]:home[0];
 if(p.kind==='spreads'){
  const match=m.question.match(/^Spread:\s*(.+?)\s+\(([+-]?\d+(?:\.\d+)?)\)$/i);
  if(!match||!Number.isFinite(p.line)||indices(match[1]).length!==1||
    Number(match[2])*(indices(match[1])[0]===index?1:-1)!==p.line||
    (m.line!=null&&Math.abs(Number(m.line))!==Math.abs(p.line)))return -1;
  for(const [i,label] of outcomes.entries()){
   const value=label.match(/\s+\(?([+-]\d+(?:\.\d+)?)\)?$/);
   if(value&&Number(value[1])!==(i===index?p.line:-p.line))return -1;
  }
 }else if(p.line!=null)return -1;
 return index;
}
// Exported solely for read-only smoke checks of the redacted public edition.
// getQuotes itself never guesses, repairs or falls back to a missing token.
export function bindPublicPosition(p,m){
 const id=marketId(p);
 if(!id||!object(m)||String(m.id)!==id||epoch(m.gameStartTime||m.eventStartTime)!==epoch(p.startsAt)||
   typeof p.question!=='string'||!p.question.trim()||p.question!==m.question||
   (p.rules!=null&&p.rules!==m.description)||(p.contractUrl!=null&&p.contractUrl!==gamma+id))return null;
 const tokens=array(m.version==='v2'?m.positionIds:m.clobTokenIds);
 if(tokens.length!==2||tokens[0]===tokens[1]||!tokens.every(isToken))return null;
 const i=outcomeIndex(p,m,array(m.outcomes));
 if(i<0||p.tokenId!=null&&p.tokenId!==tokens[i])return null;
 return {...p,tokenId:tokens[i],contractUrl:gamma+id};
}
function verify(p,m,at){
 const start=epoch(p.startsAt),playing=p.inPlay===true&&inWindow(start,at);
 if(!bindPublicPosition(p,m)||blocked(m,playing)||m.active!==true||m.closed!==false||m.enableOrderBook!==true||m.acceptingOrders!==true||
   (playing?!(epoch(m.endDate)>=start&&validHash(m.conditionId)):!(start>at&&epoch(m.endDate)>at))||
   array(m.events).some(e=>blocked(e,playing))||
   (m.umaResolutionStatus&&/^(resolved|disputed|proposed)$/i.test(m.umaResolutionStatus))||
   (m.conditionId!=null&&!validHash(m.conditionId)))return null;
 const fee=m.feesEnabled===false?{rate:0,exponent:1}:m.feeSchedule;
 const rate=number(fee?.rate),exponent=number(fee?.exponent);
 if(!(rate>=0&&rate<=1&&exponent===1)||m.feesEnabled===true&&rate===0)return null;
 return {rate,condition:m.conditionId,playing,end:playing?start+LIVE_WINDOW:epoch(m.endDate)};
}
function top(levels,buy){
 if(!Array.isArray(levels)||!levels.length)return null;
 let price=buy?1:0,size=0;
 for(const row of levels){
  const p=number(row?.price),s=number(row?.size);
  if(!(p>0&&p<1&&s>0&&s<=Number.MAX_SAFE_INTEGER))return null;
  if(buy?p<price:p>price){price=p;size=s;}
  else if(price===p)size+=s;
 }
 return size<=Number.MAX_SAFE_INTEGER?{price,size}:null;
}
function quote(p,market,book,at){
 if(!market||!book||blocked(book,market.playing)||!market.playing&&epoch(p.startsAt)<=at||market.end<=at||
   (book.asset_id??book.assetId)!==p.tokenId||
   (market.condition&&String(book.market).toLowerCase()!==market.condition.toLowerCase()))return null;
 const stateAt=epoch(book.timestamp);
 if(!Number.isSafeInteger(stateAt)||stateAt>at||at-stateAt>bookAge||market.playing&&(stateAt<epoch(p.startsAt)||at-stateAt>LIVE_TTL))return null;
 const minSize=number(book.min_order_size??book.minOrderSize);
 const entry=top(book.asks,true),exit=top(book.bids,false);
 if(!entry||!exit||!(minSize>0)||entry.size<minSize||exit.size<minSize||
    exit.price>=entry.price||entry.price-exit.price>.100000001)return null;
 const bid=exit.price,ask=entry.price;
 // Polymarket standard taker fee per share, read from the fresh market.
 // https://docs.polymarket.com/trading/fees
 const bidNet=bid-market.rate*bid*(1-bid),askCost=ask+market.rate*ask*(1-ask);
 if(!(bidNet>0&&askCost<1&&bidNet<askCost))return null;
 return {bid,ask,bidNet,askCost,bidSize:exit.size,askSize:entry.size,minSize,at:new Date(stateAt).toISOString()};
}
async function scoreFor(p,checkedAt,get,signal,clock,cache){
 try{
  const meta=verifyGame(p);
  if(!meta)return;
  if(!cache.has(meta.source))cache.set(meta.source,(async()=>{
    const r=await get(meta.source,{credentials:'omit',redirect:'error',cache:'no-store',signal,headers:{Accept:'application/json'}});
    const at=clock(),age=Number(r.headers?.get('age')??0),date=Date.parse(r.headers?.get('date'));
    if(!r.ok||r.redirected||!(date>=at-LIVE_TTL&&date<=at+3000&&age>=0&&age*1000<=LIVE_TTL))return;
    const observedAt=new Date(Math.min(date,at-age*1000)).toISOString();
    return {data:await r.json(),observedAt};
  })());
  const value=await cache.get(meta.source);
  const state=observeGame(p,value?.data);
  if(!state)return;
  return liveScore(p,{...state,phase:gamePhase(state.status),checkedAt:new Date(checkedAt).toISOString(),observedAt:value.observedAt},clock());
 }catch{return;}
}
export async function getQuotes(positions,{now=Date.now,get=fetch,health={},activeBatch=false,scoreCache=new Map()}={}){
 if(!Array.isArray(positions))throw new TypeError('Expected an array of paper positions.');
 const clock=typeof now==='function'?now:()=>now,started=clock();
 const results=positions.map(()=>null),ids=new Set();
 if(!Number.isSafeInteger(started)||started<=0)return results;
 const eligible=positions.map(p=>{
  const id=marketId(p);
  if(!id||p.result!=null||p.contractUrl!==gamma+id||!isToken(p.tokenId)||
    !(p.inPlay===true?activeBatch&&inWindow(epoch(p.startsAt),started):epoch(p.startsAt)>started)||
    !ids.has(id)&&ids.size>=maxContracts)return null;
  ids.add(id);return id;
 });
 health.requested=ids.size;
 if(!ids.size)return results;
 const live=positions.some((p,i)=>eligible[i]&&p.inPlay);
 const deadline=AbortSignal.timeout(live?7000:10000);
 const observations=positions.map((p,i)=>eligible[i]&&p.inPlay?scoreFor(p,started,get,deadline,clock,scoreCache):null);
 async function read(url,body){
  try{
   const init={method:body?'POST':'GET',headers:{Accept:'application/json'},redirect:'manual',signal:deadline};
   if(body){init.body=JSON.stringify(body);init.headers['Content-Type']='application/json';}
   const r=await get(url,init),at=clock(),date=r.headers?.get?.('date'),age=r.headers?.get?.('age'),fresh=live?LIVE_TTL:maxAge;
   health[body?'bookStatus':'metadataStatus']=r.status;
   if(!r.ok||r.redirected||date!=null&&!(Date.parse(date)>=at-fresh&&Date.parse(date)<=at+10000)||
      age!=null&&!(number(age)>=0&&number(age)<=fresh/1000))return null;
   return await r.json();
  }catch{health.readError=true;return null;}
 }
 const details=new Map(),pending=[...ids];
 if(activeBatch) {
  // Gamma caches identical filters for several minutes. During play use
  // the current six-hour window for each poll so a cached open status
  // cannot span the 25-second cutoff or a post-decision recheck.
  const query=new URLSearchParams();
  for(const id of pending)query.append('id',id);
  query.set('closed','false');query.set('active','true');
  // Some sports markets use kickoff for endDate even when still trading.
  // A live book also needs the exact condition and ESPN observation.
  const cutoff=live?Math.floor((started-LIVE_WINDOW)/1000)*1000:Math.floor(started/60000)*60000;
  query.set('end_date_min',new Date(cutoff).toISOString());
  const current=await read(gamma.slice(0,-1)+'?'+query);
  if(Array.isArray(current))for(const m of current){
   const key=String(m?.id);
   if(ids.has(key))details.set(key,details.has(key)?null:m);
  }
 }else{
  await Promise.all(Array.from({length:Math.min(5,pending.length)},async()=>{
   while(pending.length&&!deadline.aborted){const id=pending.shift();details.set(id,await read(gamma+id));}
  }));
 }
 const verified=positions.map((p,i)=>{try{return eligible[i]?verify(p,details.get(eligible[i]),clock()):null;}catch{return null;}});
 const tokens=[...new Set(positions.flatMap((p,i)=>verified[i]?[p.tokenId]:[]))];
 health.verified=tokens.length;
 if(!tokens.length||deadline.aborted)return results;
 const books=await read(clob,tokens.map(token_id=>({token_id})));
 if(!Array.isArray(books)||deadline.aborted)return results;
 const byToken=new Map();
 for(const b of books){
  const token=b?.asset_id??b?.assetId;
  if(tokens.includes(token))byToken.set(token,byToken.has(token)?null:b);
 }
 health.books=byToken.size;
 const scores=await Promise.all(observations);
 const end=clock();
 if(!Number.isSafeInteger(end)||end<started)return results;
 return positions.map((p,i)=>{
  try{
    if(!verified[i])return null;
    const q=quote(p,verified[i],byToken.get(p.tokenId),end);
    if(!q||!verified[i].playing)return q;
    const score=liveScore(p,scores[i],end);
    return score?{...q,live:score}:null;
  }catch{return null;}
 });
}
