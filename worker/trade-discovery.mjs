// Fresh research is a private part of the same versioned paper book. Slots
// with a fill are permanent. Only never-funded suggestions can be recycled.
import {inWindow} from '../scripts/desk-autopilot/astra/inplay.mjs';
import {ACTIVE,GAME_CAP,gameKey,exposureKey} from '../scripts/desk-autopilot/astra/policy.mjs';
import {totalLine} from '../scripts/desk-autopilot/astra/totals.mjs';
import {watchRow} from './portfolio.mjs';
import {timing} from './trade-reviews.mjs';
import {winnerSignals} from './trade-forecasts.mjs';
const scanLimit=16;
const kinds=['player_prop','h2h','spreads'];
const sql=(db,q,...args)=>db.prepare(q).bind(...args);
const field=(v,n)=>typeof v==='string'&&v.trim()&&v.length<=n&&!/[<>\x00-\x1f\u202a-\u202e\u2066-\u2069]/u.test(v);
const recent=(v,t,ms)=>typeof v==='string'&&Date.parse(v)<=t+3000&&Date.parse(v)>=t-ms;
const numeric=v=>/^\d{1,24}$/.test(String(v));
const pmLink=v=>typeof v==='string'&&/^https:\/\/(?:www\.)?polymarket\.com\/event\/[a-z0-9_-]+(?:[/?#]|$)/i.test(v);
const espn=v=>typeof v==='string'&&/^https:\/\/(?:site\.api|site\.web\.api|www)\.espn\.com\//.test(v);
const base=e=>[...e.positions,...(e.watchlist||[])];
export function augmented(e,s){
 if(!s?.scanPool)return e;
 return {...e,watchlist:[...(e.watchlist||[]),...s.scanPool]};
}
export async function funded(db,day){
 const r=await sql(db,'SELECT snapshot FROM desk_trade_books WHERE day=?',day).first();
 const s=r?.snapshot&&JSON.parse(r.snapshot);
 if(!s?.scanFills)return [];
 const offset=s.positions.length-s.scanPool.length;
 return s.scanPool.filter((_,i)=>s.positions[offset+i].filledShares>0);
}
// Already published v1 openings keep every receipt. Only subsequent
// managed decisions start using the new policy, on the next accepted scan.
const active=e=>e.riskPolicy===ACTIVE||e.riskPolicy==='net-roi-v1';
function exclusions(e,s){
 const fixed=base(e),all=[...fixed,...(s.scanPool??[])],exclude=[],excludedFixtures=new Set();
 const occupied=new Set(),basis=new Map();
 for(const [i,p] of all.entries()){
  const filled=s.positions[i]?.filledShares>0;
  if(i<fixed.length||filled)exclude.push(p.marketId);
  if(filled&&active(e)){
   if(s.positions[i].status!=='open')continue;
   occupied.add(exposureKey(p));
   const key=gameKey(p);
   basis.set(key,(basis.get(key)??0)+s.positions[i].costBasis);
   if(basis.get(key)<GAME_CAP-1e-8)continue;
  }
  if(filled){
   excludedFixtures.add(p.fixtureId);
   if(p.game?.espnEventId)excludedFixtures.add(p.league+'-espn-'+p.game.espnEventId);
  }
 }
 return {exclude,excludedFixtures:[...excludedFixtures],...(active(e)?{occupied:[...occupied],totals:true,inPlay:true}:{})};
}
function valid(p,at){
 const g=p?.game,player=p?.playerInfo,start=Date.parse(p?.startsAt);
 if(!p||!/^pm:\d{1,24}$/.test(p.marketId)||!/^\d{1,100}$/.test(p.tokenId)||
    p.contractUrl!=='https://gamma-api.polymarket.com/markets/'+p.marketId.slice(3)||
    p.source!=='Polymarket international'||!pmLink(p.sourceUrl)||!(kinds.includes(p.kind)||p.kind==='totals')||
    !['nba','nfl','nhl','ncaam','ncaaf'].includes(p.league)||!numeric(g?.espnEventId)||
    p.fixtureId!==p.league+'-espn-'+g.espnEventId||g.fixtureId!==p.fixtureId||g.league!==p.league||
    !espn(g.source)||!recent(g.observedAt,at,330000)||Date.parse(g.date)!==start||
    !Array.isArray(g.teams)||g.teams.length!==2||!['home','away'].every(side=>
      g.teams.some(x=>x?.side===side&&/^\d{1,3}-\d{1,3}(?:-\d{1,3})?$/.test(x.record)))||
    !(g.inPlay===true?inWindow(start,at)&&g.teams.every(t=>numeric(t.id)):start>at+90000&&start<=at+72*3600000)||!recent(p.observedAt,at,95000)||!recent(p.sourceSeenAt,at,300000)||
    !field(p.selection,230)||!field(p.home,120)||!field(p.away,120)||!field(p.reason,240)||!field(p.risk,240)||
    !field(p.question,350)||!field(p.rules?.replace?.(/\s+/g,' '),3500)||p.result!=null||
    !Number.isFinite(p.price)||p.price<=0||p.price>=1||!Number.isFinite(p.feePerShare)||p.feePerShare<0||
    !Number.isFinite(p.decimalPrice)||p.decimalPrice<=1||p.decimalPrice>1001||
    Math.abs(1/p.decimalPrice-p.price-p.feePerShare)>1e-7||
    !Number.isFinite(p.probability)||p.probability<=0||p.probability>=1||
    !Number.isFinite(p.stake)||p.stake<.01||p.stake>35)return false;
 if(p.kind==='totals')return ['over','under'].includes(p.side)&&Number.isFinite(p.line)&&
   totalLine(p.question,p.rules,p.line,p.away,p.home)===p.line;
 if(p.kind!=='player_prop')return ['home','away'].includes(p.side)&&
   (p.kind==='h2h'?p.line==null:Number.isFinite(p.line)&&Math.abs(p.line)<=200&&Number.isInteger(2*p.line));
 const samples=player?.samples;
 return field(p.player,100)&&/^\w{1,50}$/.test(p.metric)&&Number.isFinite(p.line)&&p.line>=0&&p.line<=1000&&
   ['over','under','yes','no'].includes(p.side)&&['gt','gte'].includes(p.operator)&&
   ['yes','no','over','under'].includes(p.dnpOutcome?.toLowerCase?.())&&
   numeric(player?.playerId)&&recent(player.observedAt,at,330000)&&
   ['active','healthy','available','not_listed'].includes(player.availability)&&
   Array.isArray(player.sourceUrls)&&player.sourceUrls.some(u=>espn(u)&&u.includes('gamelog'))&&
   Array.isArray(samples)&&samples.length>=5&&samples.length<=12&&recent(samples[0]?.date,at,14*86400000)&&
   samples.every((s,i)=>Number.isFinite(s?.value)&&s.value>=-100&&s.value<=1000&&recent(s.date,at,60*86400000)&&
     (!i||Date.parse(s.date)<Date.parse(samples[i-1].date)));
}
function roll(s,e,data,at,blocked){
 const {eligible,candidates,slot}=data;
 const offered=active(e)&&eligible?.totals!=null?[...kinds,'totals']:kinds;
 if(!Array.isArray(candidates)||candidates.length>scanLimit||!offered.every(k=>Number.isSafeInteger(eligible?.[k])&&
   eligible[k]<=50000&&eligible[k]>=candidates.filter(p=>p?.kind===k).length))return null;
 const byMarket=new Map(),tokens=new Set();
 for(const p of candidates){
   if(!valid(p,at)||p.game?.inPlay&&!blocked.inPlay||!offered.includes(p.kind)||blocked.exclude.includes(p.marketId)||blocked.excludedFixtures.includes(p.fixtureId)||
      byMarket.has(p.marketId)||tokens.has(p.tokenId))return null;
   byMarket.set(p.marketId,p);tokens.add(p.tokenId);
 }
 const offset=base(e).length,pool=s.scanPool??[],rows=s.positions;
 if(offset+pool.length!==rows.length)return null;
 // Reuse a matching suggestion's previous slot first, then any unused slot.
 // A skipped market can change sides next time. Never inherit its old quote.
 const order=new Map(candidates.map((p,i)=>[p.marketId,i]));
 const available=[];
 function assign(i,p){
   pool[i]=p;
   rows[offset+i]={...watchRow(p,offset+i),discovered:true,scanRank:order.get(p.marketId)};
   byMarket.delete(p.marketId);
 }
 for(let i=0;i<pool.length;i++){
   const r=rows[offset+i];
   if(r.filledShares>0)continue;
   if(r.status!=='watching')return null;
   const match=byMarket.get(pool[i].marketId);
   if(match)assign(i,match);
   else {r.retired=true;available.push(i);}
 }
 for(const p of byMarket.values())assign(available.shift()??pool.length,p);
 while(pool.length&&rows.at(-1).retired){pool.pop();rows.pop();}
 if(rows.length>100)return null;
 s.scanPool=pool;
 s.marketScan={slot,at:new Date(at).toISOString(),...(active(e)?{strategy:ACTIVE}:{}),eligible:Object.fromEntries(offered.map(k=>[k,eligible[k]])),
   entries:pool.flatMap((p,i)=>order.has(p.marketId)?[{index:offset+i,kind:p.kind}]:[])};
 return s;
}
export async function discovery(db,row,data,day,at){
 const {active:regular,slot,closed}=timing(day,at);
 const query=data.action==='discovery',none=query?{ok:true,scan:null}:{ok:false};
 if(!regular&&!closed||!row?.snapshot||row.day!==day)return none;
 const s=JSON.parse(row.snapshot),e=JSON.parse(row.result);
 if(s.marketScan?.slot>=slot||s.day!==day||e.day!==day||s.publishedAt!==e.publishedAt)return none;
 if(!regular&&(!active(e)||!closed||!query&&(!Array.isArray(data.candidates)||data.candidates.some(p=>!p?.game?.inPlay))))return none;
 const pending="SELECT 1 FROM desk_trade_reviews WHERE day=? AND (slot=? OR (state='claimed' AND created>=?) OR (state='ready' AND completed>=?))";
 const args=[day,slot,at-45000,at-180000];
 if(await sql(db,pending,...args).first())return none;
 const blocked=exclusions(e,s);
 if(query){
   // Give other games a turn after a clear pass. Keep near misses available
   // if their price improves. This only rotates discovery, never open lots.
   const recent=await sql(db,`SELECT decision FROM desk_trade_reviews WHERE day=? AND state='applied'
     AND slot>=? AND slot<? ORDER BY slot DESC LIMIT 4`,day,slot-1800000,slot).all();
   const avoid=new Set(blocked.exclude);
   for(const r of recent.results){
     for(const a of JSON.parse(r.decision)?.actions??[]){
       if(a.action==='skip'&&a.estimatedNetRoi<-.05&&/^pm:\d+$/.test(a.marketId))avoid.add(a.marketId);
     }
   }
   const signals=await winnerSignals(db,day,at).catch(()=>[]);
   return {ok:true,scan:{day,slot,...blocked,...(!regular?{liveOnly:true}:{}),exclude:[...avoid],limit:scanLimit,signals}};
 }
 if(data.day!==day||data.slot!==slot||!roll(s,e,data,at,blocked))return none;
 // Quotes and fills publish under the same revision. An overlapping valuation
 // wins. The relay can re-read discovery after a race or a lost response.
 const saved=await sql(db,'UPDATE desk_trade_books SET snapshot=?,revision=revision+1,next_check=0,lease=NULL WHERE day=? AND revision=? AND (lease IS NULL OR next_check<=?) AND NOT EXISTS ('+pending+') RETURNING revision',
   JSON.stringify(s),day,row.revision,at,...args).first();
 return saved?{ok:true,accepted:data.candidates.length}:none;
}
