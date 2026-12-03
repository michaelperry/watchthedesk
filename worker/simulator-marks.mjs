const day='2026-12-02';

const BASE='https://external-api.kalshi.com/trade-api/v2/markets';
const route='/api/desk-simulator-marks', ttl=35_000, maxAge=60_000, timeout=2_500, depth=10;
const dayClose=Date.parse('2026-12-03T08:00:00Z'); // Midnight Pacific rollover.
const dayOpen=dayClose-24*3_600_000;
const time=(iso)=>Date.parse(iso);
const reply=(state='unavailable',marks={},asOf=null,status=200)=>Response.json({date:day,state,marks,asOf},
  {status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const bind=(env,sql,...a)=>env.DB.prepare(sql).bind(...a);
const PLAYERS=new Set(['dot','grok','muse','claude','neon']);
function authorizedSlate(env) {
  if(!env.DB||env.DESK_SIMULATOR_MARKS_DATA_RIGHTS!=='1'||typeof env.DESK_SIMULATOR_MARKS_SLATE!=='string'||env.DESK_SIMULATOR_MARKS_SLATE.length>12_000)return null;
  try{
    const s=JSON.parse(env.DESK_SIMULATOR_MARKS_SLATE);
    if(s?.date!==day||typeof s.revision!=='string'||!/^[a-zA-Z0-9-]{1,35}$/.test(s.revision)
      ||!s.quotes||Array.isArray(s.quotes)||typeof s.quotes!=='object'||!s.orders||Array.isArray(s.orders)||typeof s.orders!=='object')return null;
    const quotes=Object.entries(s.quotes),cards=Object.entries(s.orders),used=new Set();
    if(!quotes.length||quotes.length>12||!cards.length||cards.length>5)return null;
    for(const [k,q] of quotes){
      const kick=time(q?.startsAt);
      if(!/^KX[A-Z0-9-]{3,80}$/.test(k)||q?.outcome!=='yes'||!Number.isSafeInteger(q.entryCents)||q.entryCents<1||q.entryCents>99||!(kick>=dayOpen&&kick<dayClose))return null;
    }
    for(const [p,c] of cards){
      const filed=time(c?.filedAt),seen=new Set();
      if(!PLAYERS.has(p)||!(filed>=dayOpen&&filed<dayClose)||!Array.isArray(c.positions)||!c.positions.length||c.positions.length>12)return null;
      let stake=0;
      for(const p of c.positions){
        if(!p||!Object.hasOwn(s.quotes,p.ticker)||seen.has(p.ticker)||filed>=time(s.quotes[p.ticker].startsAt)
          ||!Number.isSafeInteger(p.stakeCents)||p.stakeCents<1||p.stakeCents>10_000)return null;
        stake+=p.stakeCents;seen.add(p.ticker);used.add(p.ticker);
      }
      if(stake>10_000)return null;
    }
    return used.size===quotes.length?s:null;
  }catch{return null;}
}
const fixed=(raw,places,cap)=>{
  if(typeof raw!=='string'||!/^\d{1,8}(?:\.\d{1,6})?$/.test(raw))return null;
  const [whole,fraction='']=raw.split('.');
  if(fraction.length>places)return null;
  const v=Number(whole)*10**places+Number(fraction.padEnd(places,'0'));
  return Number.isSafeInteger(v)&&v>0&&v<=cap?v:null;
};
function levels(rows) {
  if(!Array.isArray(rows)||rows.length>depth)return null;
  let prior=0;
  const out=[];
  for(const row of rows){
    if(!Array.isArray(row)||row.length!==2)return null;
    const px=fixed(row[0],6,999999),size=fixed(row[1],2,1000000000);
    if(px===null||size===null||px<=prior)return null;
    prior=px;
    out.push([px,size]);
  }
  return out;
}
/** Exact published stake / entry price gives a theoretical fractional paper position.
 * Sweep from best YES bid down; every unit must be covered. Floors proceeds to cents.
 */
export function markPaperPosition(stakeCents,entryCents,book){
  if(!Number.isSafeInteger(stakeCents)||stakeCents<1||stakeCents>10_000||
    !Number.isSafeInteger(entryCents)||entryCents<1||entryCents>99)return null;
  const yes=levels(book?.orderbook_fp?.yes_dollars),no=levels(book?.orderbook_fp?.no_dollars);
  if(!yes?.length||!no||(no.length&&yes.at(-1)[0]+no.at(-1)[0]>1_000_000))return null;
  const entry=BigInt(entryCents);
  let remaining=BigInt(stakeCents)*100n,sum=0n;
  for(let i=yes.length-1;i>=0&&remaining>0n;i--){
    const available=BigInt(yes[i][1])*entry;
    const take=available<remaining?available:remaining;
    sum+=take*BigInt(yes[i][0]);
    remaining-=take;
  }
  if(remaining>0n)return null;
  const valueCents=Number(sum/(entry*1_000_000n));
  return {valueCents,netCents:valueCents-stakeCents};
}
function markable(slate,ticker,now){
  const q=slate.quotes[ticker];
  return q&&now<Math.min(dayClose,time(q.startsAt)+4*3_600_000);
}
function positions(slate,now){
  return Object.entries(slate.orders).flatMap(([player,card])=>
    time(card.filedAt)<=now?card.positions.filter(p=>markable(slate,p.ticker,now)).map(p=>({...p,player,filedAt:card.filedAt})):[]);
}
function readCached(payload,now,expected){
  const marks={};
  let found=0,max=0;
  for(const p of expected){
    const m=payload?.[p.player]?.[p.ticker],t=time(m?.checkedAt);
    if(!Number.isFinite(t)||t<time(p.filedAt)||t>now||now-t>=maxAge||
      !Number.isSafeInteger(m?.valueCents)||m.valueCents<0||m.netCents!==m.valueCents-p.stakeCents)continue;
    (marks[p.player]??={})[p.ticker]=m;
    max=Math.max(max,t);found++;
  }
  return reply(found===0?'unavailable':found===expected.length?'ok':'partial',marks,found?new Date(max).toISOString():null);
}
async function bookJson(url,get){
  try{
    const r=await get(url,{method:'GET',headers:{Accept:'application/json'},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(timeout)});
    if(!r.ok)return {limited:r.status===429};
    const age=r.headers.get('age'),len=r.headers.get('content-length');
    if(age!==null&&!/^0+$/.test(age)||len!==null&&(!/^\d+$/.test(len)||Number(len)>262144))return {};
    const reader=r.body?.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
    if(!reader)return {};
    let size=0,raw='';
    for(;;){
      const {value,done}=await reader.read();
      if(done)break;
      if((size+=value.byteLength)>262144){await reader.cancel();return {};}
      raw+=decoder.decode(value,{stream:true});
    }
    return {body:JSON.parse(raw+decoder.decode())};
  }catch{return {};}
}
async function refresh(env,now,get){
  if(now<dayOpen||now>=dayClose)return reply('not_covered');
  const slate=authorizedSlate(env);
  if(!slate)return reply();
  const cacheKey='simulator-marks-v1:'+day+':'+slate.revision;
  const expected=positions(slate,now);
  if(!expected.length)return reply('not_covered');
  try{
    // Isolated cache row under the already-installed display-only pilot table.
    // No finals, scores, wagers, or agent records are ever read or written here.
    const row=await bind(env,'SELECT due_at, payload FROM desk_score_pilot WHERE id=?',cacheKey).first();
    let previous={};
    try {previous=JSON.parse(row?.payload??'{}');}catch {}
    if(now<(row?.due_at??0))return readCached(previous,now,expected);
    const ticket=now+ttl;
    const claim=await bind(env,`INSERT INTO desk_score_pilot (id,due_at) VALUES (?,?)
      ON CONFLICT(id) DO UPDATE SET due_at=excluded.due_at WHERE desk_score_pilot.due_at<=? RETURNING id`,cacheKey,ticket,now).first();
    if(!claim)return readCached(previous,now,expected);
    const keys=[...new Set(expected.map(p=>p.ticker))];
    const meta=await bookJson(BASE+'?tickers='+encodeURIComponent(keys.join(',')),get);
    const rows=Array.isArray(meta.body?.markets)&&!meta.body?.cursor?meta.body.markets:[];
    const active=keys.filter(k=>{
      const matches=rows.filter(m=>m?.ticker===k);
      const m=matches[0];
      return matches.length===1&&m.market_type==='binary'&&m.status==='active'
        &&time(m.open_time)<=now&&time(m.close_time)>now;
    });
    const marks={};let limited=!!meta.limited;
    for(let i=0;i<active.length&&!limited;i+=5){
      const results=await Promise.all(active.slice(i,i+5).map(async k=>[k,await bookJson(BASE+'/'+k+'/orderbook?depth='+depth,get)]));
      for(const [k,r] of results){
        if(r.limited)limited=true;
        if(!r.body)continue;
        for(const p of expected.filter(x=>x.ticker===k)){
          const m=markPaperPosition(p.stakeCents,slate.quotes[k].entryCents,r.body);
          if(m)(marks[p.player]??={})[k]={...m,checkedAt:new Date(now).toISOString()};
        }
      }
    }
    const next=limited?now+120_000:ticket;
    await bind(env,'UPDATE desk_score_pilot SET due_at=?,payload=? WHERE id=? AND due_at=?',next,JSON.stringify(marks),cacheKey,ticket).run();
    // Failed/closed markets are removed from a refreshed result, never carried forward.
    return readCached(marks,now,expected);
  }catch{return reply();}
}
export function simulatorMarksRoute(request,env,now=Date.now(),get=fetch){
  const url=new URL(request.url);
  if(url.pathname!==route)return;
  if(request.method!=='GET')return new Response(null,{status:405,headers:{Allow:'GET'}});
  if(url.searchParams.getAll('date').length!==1||url.searchParams.get('date')!==day||
    [...url.searchParams.keys()].some(k=>k!=='date'))return reply('not_covered',{},null,404);
  return refresh(env,now,get);
}
