import {slate,marketDays} from './market-pilot-slate.mjs';

const ttl=5*60*1000;
// Calendar admission and quote/display entitlement are independent. The
// reviewed legacy slate is the sole source of published quote identifiers.
const lastReviewedDay=Object.keys(marketDays).sort().at(-1);
const end=Date.parse(marketDays[lastReviewedDay].end);
const localDay=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
function validDateKey(day){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
  const t=Date.parse(day+'T00:00:00Z');
  return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===day;
}
const nextPacificDay=now=>new Date(Date.parse(localDay.format(now)+'T00:00:00Z')+86400000).toISOString().slice(0,10);
const noSnapshots=day=>Response.json({quotes:{},history:{},availability:{day,state:'unavailable',reason:'no_verified_public_snapshot'}},
  {headers:{'Cache-Control':'no-store'}});
const bind=(env,statement,...args)=>env.DB.prepare(statement).bind(...args);
const isUpcoming=(id,now)=>now<Date.parse(slate[id]?.startsAt);
const hashPart=(id,count)=>[...id].reduce((v,c)=>(Math.imul(31,v)+c.charCodeAt(0))>>>0,0)%count;
const belongs=(id,day,part)=>!day||((slate[id]?.day??slate[id]?.path.slice(-10))===day&&(part===null||hashPart(id,marketDays[day].parts)===part));
const onlyUpcoming=(quotes,now,day,part=null)=>Object.fromEntries(Object.entries(quotes).filter(([id])=>isUpcoming(id,now)&&belongs(id,day,part)));
const fallback=Object.fromEntries(Object.entries(slate).map(([key,row])=>[key,{team:row.team,cents:row.cents,observedAt:row.observedAt}]));
const SCHEMA=`CREATE TABLE IF NOT EXISTS desk_market_pilot_quotes (
  id TEXT PRIMARY KEY, checked INTEGER NOT NULL DEFAULT 0, lease INTEGER NOT NULL DEFAULT 0, payload TEXT NOT NULL DEFAULT '{}'
)`;
const response=(quotes, status=200, history={})=>Response.json({quotes,history},{status,headers:{'Cache-Control':'no-store'}});
const validHistory=(id,row,now)=>row&&!row.closed&&Number.isFinite(row.cents)&&
  row.cents>=50&&row.cents<=100&&(row.team===null||[slate[id]?.awayName,slate[id]?.homeName].includes(row.team))&&
  Date.parse(row.observedAt)<=now&&Date.parse(row.observedAt)<Date.parse(slate[id]?.startsAt);
const finishedHistory=(history,now,day,part)=>Object.fromEntries(Object.entries(history)
  .filter(([id,row])=>belongs(id,day,part)&&!isUpcoming(id,now)&&validHistory(id,row,now)));

async function quoteFor(row,now,get){
  const kickoff=Date.parse(row.startsAt);
  if(now>=kickoff)return null;
  const requested=performance.now();
  try{
    const res=await get('https://gateway.polymarket.us/v1/markets/'+encodeURIComponent(row.market)+'/bbo',{signal:AbortSignal.timeout(2200)});
    if(!res.ok)return null;
    const {marketData:q}=await res.json();
    if(now+Math.ceil(performance.now()-requested)>=kickoff)return null;
    const raw=q?.currentPx?.value;
    if(q?.marketSlug!==row.market)return null;
    if(['MARKET_STATE_CLOSED','MARKET_STATE_RESOLVED','MARKET_STATE_SUSPENDED','MARKET_STATE_HALTED','MARKET_STATE_PAUSED'].includes(q.state))
      return {closed:true,observedAt:new Date(now).toISOString()};
    if(q.state!=='MARKET_STATE_OPEN'||q.currentPx?.currency!=='USD'||typeof raw!=='string'||!/^0\.\d+$/.test(raw))return null;
    const p=Number(raw);
    if(!(p>0&&p<1))return null;
    return {team:p===.5?null:p>.5?row.awayName:row.homeName,cents:Math.round(Math.max(p,1-p)*1000)/10,observedAt:new Date(now).toISOString()};
  }catch{return null;}
}

async function getQuotes(env,now,get,day,part){
  const cfg=day?marketDays[day]:null;
  const ended=now>=(cfg?Date.parse(cfg.end):end);
  const key='market-'+day+(cfg?.parts>1?'-'+part:'');
  if(!env.DB||!day||(cfg.parts>1&&part===null))return response(ended?{}:onlyUpcoming(fallback,now,day,part));
  try {
    await env.DB.prepare(SCHEMA).run();
    await bind(env,'INSERT OR IGNORE INTO desk_market_pilot_quotes (id) VALUES (?)',key).run();
    const cached=await bind(env,'SELECT checked, payload FROM desk_market_pilot_quotes WHERE id=?',key).first();
    const raw=JSON.parse(cached?.payload||'{}');
    // Older deployments saved the quote map directly. Preserve it on first read.
    const stored=raw.quotes??raw;
    const history={};
    for(const table of [stored,raw.history??{}]){
      for(const [id,row] of Object.entries(table)){
        if(belongs(id,day,part)&&validHistory(id,row,now)&&
            (!history[id]||Date.parse(row.observedAt)>Date.parse(history[id].observedAt))) history[id]=row;
      }
    }
    const older=onlyUpcoming({...fallback,...stored},now,day,part);
    const reply=quotes=>response(quotes,200,finishedHistory(history,now,day,part));
    if(ended||!Object.keys(older).length)return reply({});
    if(now-(cached?.checked||0)<ttl)return reply(older);
    const claim=await bind(env,'UPDATE desk_market_pilot_quotes SET lease=? WHERE id=? AND lease<=? AND checked<=? RETURNING id',now+21000,key,now,now-ttl).first();
    if(!claim)return reply(older);
    const games=Object.entries(slate).filter(([id,row])=>belongs(id,day,part)&&now<Date.parse(row.startsAt));
    const fresh={};
    for(let i=0;i<games.length;i+=5){
      await Promise.all(games.slice(i,i+5).map(async ([id,row])=>{
        const q=await quoteFor(row,now,get);
        if(q)fresh[id]=q;
      }));
    }
    const quotes={...older,...fresh};
    for(const [id,row] of Object.entries(fresh)) if(validHistory(id,row,now)) history[id]=row;
    await bind(env,'UPDATE desk_market_pilot_quotes SET checked=?, lease=0, payload=? WHERE id=?',now,JSON.stringify({quotes,history}),key).run();
    return reply(quotes);
  } catch {return response(ended?{}:onlyUpcoming(fallback,now,day,part));}
}
export function marketQuoteRoute(request,env,now=Date.now(),get=fetch){
  const {pathname,searchParams}=new URL(request.url);
  if(pathname!=='/api/desk-market-quotes')return;
  if(request.method!=='GET')return new Response(null,{status:405});
  const day=searchParams.get('day'), raw=searchParams.get('part');
  if(searchParams.getAll('day').length>1||searchParams.getAll('part').length>1||
      (day!==null&&!validDateKey(day)))return response({},400);
  const reviewed=day!==null&&Object.hasOwn(marketDays,day);
  if(raw!==null&&(!reviewed||!/^[0-9]$/.test(raw)||Number(raw)>=marketDays[day].parts))return response({},400);
  // New calendar dates must receive a truthful status without touching the
  // provider, creating DB shards, or inheriting a previous day's prices.
  if(day!==null&&!reviewed)return day>lastReviewedDay&&day<=nextPacificDay(now)?noSnapshots(day):response({},400);
  return getQuotes(env,now,get,day,raw===null?null:Number(raw));
}
