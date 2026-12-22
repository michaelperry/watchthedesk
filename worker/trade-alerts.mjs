import {bulletins} from './trade-social.mjs';
import {sendWebPush} from './web-push.mjs';

const zone='America/Los_Angeles';
const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
const timeLabel=new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
const liveWindow=120000,retryDelay=15000,settlementWindow=15*60000;
const cents=price=>(price*100).toFixed(2)+'¢';
const money=n=>(n<0?'-':'')+'$'+Math.abs(n).toFixed(2);
const net=n=>(n>0?'+':'')+money(n);
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const sql=(db,query,...args)=>db.prepare(query).bind(...args);
function time(value){
  if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(value))return NaN;
  const t=Date.parse(value);
  return Number.isFinite(t)&&new Date(t).toISOString().slice(0,19)===value.slice(0,19)?t:NaN;
}
function label(s,fallback='See journal'){
  // Omitting an unsafe or long name is preferable to clipping the side or line.
  return typeof s==='string'&&s.length<=72&&/^[\p{L}\p{M}\p{N} .,()+'’&%\-]+$/u.test(s)&&
    !/\.[a-z]{2,}|\b(?:guaranteed|risk.free|https?|www)\b/i.test(s)&&s.trim()?s.trim():fallback;
}
function openingLines(opens){
  const lines=[];
  for(const e of opens){
    const name=label(e.selection,'');
    if(!name)continue;
    const line=name+' at '+cents(e.price);
    // Leave room for the clock and the link hint. Never cut a betting line.
    if([...lines,line].join(' · ').length<=330)lines.push(line);
  }
  const more=opens.length-lines.length;
  if(more)lines.push(lines.length?'+'+more+' more in journal':'See journal for opening prices');
  return lines.join(' · ');
}

function alerts(row,now){
  const {day}=row,s=JSON.parse(row.snapshot);
  if(s?.day!==day||!Array.isArray(s.events)||!/^\d{4}-\d\d-\d\d$/.test(day)||
    !Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)return [];
  let recap;
  try{recap=JSON.parse(row.recap);}catch{/* Keep confirmed trades if only the recap is malformed. */}
  if(!integer(recap?.tradeCount)||!integer(recap?.openCount)||!Number.isFinite(recap?.realizedPnl)||
     !Number.isFinite(time(recap?.at)))recap=null;
  const events=s.events.filter(e=>e&&typeof e.id==='string'&&e.id.startsWith(day+'-')&&
    /^[1-9]\d*$/.test(e.id.slice(11))&&Number.isFinite(time(e.at))&&Number.isFinite(e.amount)&&e.amount>=0&&
    (e.type==='SETTLE'||Number.isFinite(e.price)&&e.price>0&&e.price<1)&&
    (e.type==='OPEN'||e.type==='BUY'?e.amount>0:['SELL','SETTLE'].includes(e.type)&&Number.isFinite(e.pnl)));
  const byId=new Map(events.map(e=>[e.id,e])),opens=events.filter(e=>e.type==='OPEN');
  if(byId.size!==events.length)return [];
  const out=[];
  function add(id,at,title,body,fill,kind){
    const t=time(at);
    const summary=kind==='RECAP',live=!summary&&kind!=='SETTLE';
    const expiresAt=t+(live?liveWindow:summary?12*3600000:settlementWindow);
    if(!(t<=now&&now<expiresAt)||calendar.format(t)<day)return;
    const url='/trades?astra='+day+(fill?'&fill='+fill:'');
    const order=summary?Number.MAX_SAFE_INTEGER:fill?Number(fill.slice(11)):0;
    out.push({id,t,order,summary,live,expiresAt,payload:{title:'Paper trading · '+title,body:body+' · '+timeLabel.format(t),url,tag:'desk-'+id}});
  }
  // Use the public feed's publication boundaries and stable IDs. Rebuild copy
  // from numbers only, excluding model commentary, forecasts and external links.
  for(const b of bulletins({day,bankroll:s.bankroll,events},recap)){
    if(b.type==='OPEN'){
      if(opens.length!==s.events.filter(e=>e?.type==='OPEN').length||opens.some(e=>e.at!==b.at)||
         calendar.format(time(b.at))!==day)continue;
      const n=opens.length,total=opens.reduce((sum,e)=>sum+e.amount,0);
      add(b.id,b.at,n+' opening position'+(n===1?'':'s')+' · '+money(total),openingLines(opens),n===1?opens[0].id:null,b.type);
    }else if(b.type==='RECAP'){
      add(b.id,b.at,'Recap '+day,'Realized P&L '+net(recap.realizedPnl)+' · '+recap.openCount+' open',null,b.type);
    }else if(b.type==='BUY'){
      const e=byId.get(b.id);
      if(calendar.format(time(e.at))!==day)continue;
      add(e.id,e.at,b.title.startsWith('Added ')?'Added':'New position',
        label(e.selection)+' at '+cents(e.price)+' · '+money(e.amount)+' invested',e.id,b.type);
    }
  }
  // Settlements are distinct ledger receipts, even when several finish at once.
  for(const e of events)if(e.type==='SELL'||e.type==='SETTLE'){
    add(e.id,e.at,e.type==='SELL'?'Sold':'Settled',
      label(e.selection)+(e.type==='SELL'?' at '+cents(e.price):'')+' · '+money(e.amount)+' returned · Net '+net(e.pnl),e.id,e.type);
  }
  return out;
}

// Filter already-claimed pairs BEFORE the limit. One atomic write decides
// ownership, even when two scheduled heartbeats run concurrently.
const claim=`WITH events AS (
  SELECT key AS seq,json_extract(value,'$[0]') AS event_id,json_extract(value,'$[1]') AS at,
         json_extract(value,'$[2]') AS recap FROM json_each(?)
)
INSERT INTO desk_push_deliveries(subscriber,event_id,attempted,state)
SELECT s.id,e.event_id,?,CASE WHEN d.state IS NULL THEN 'sending' ELSE 'retrying' END
FROM desk_push_subscriptions s JOIN events e ON s.created<e.at
LEFT JOIN desk_push_deliveries d ON d.subscriber=s.id AND d.event_id=e.event_id
WHERE s.created>0 AND (s.cadence='all' OR (s.cadence='recap' AND e.recap=1))
  AND (d.subscriber IS NULL OR (d.state='retry' AND d.attempted<=?))
ORDER BY e.seq,s.id LIMIT 20
ON CONFLICT(subscriber,event_id) DO UPDATE SET attempted=excluded.attempted,state='retrying'
  WHERE desk_push_deliveries.state='retry' AND desk_push_deliveries.attempted<=?
RETURNING subscriber,event_id,state`;

const transmit=(sub,payload,vapid,timing)=>sendWebPush(sub,payload,vapid,fetch,timing.now,timing);
export async function dispatchTradeAlerts(env,{now=Date.now(),day,send=transmit,clock=Date.now,onAccepted}={}){
  const counts={sent:0,expired:0,failed:0};
  const db=env?.DB,publicKey=env?.DESK_PUSH_PUBLIC_KEY,privateKey=env?.DESK_PUSH_PRIVATE_KEY;
  if(!db||!publicKey||!privateKey||!integer(now))return counts;
  const started=clock(),current=()=>now+Math.max(0,clock()-started);
  if(!await sql(db,'SELECT 1 FROM desk_push_subscriptions LIMIT 1').first())return counts;
  const today=calendar.format(now);
  const ago=n=>new Date(Date.parse(today+'T12:00Z')-n*86400000).toISOString().slice(0,10);
  const select=`SELECT b.day,b.snapshot,r.recap FROM desk_trade_books b
    LEFT JOIN desk_trade_recaps r ON r.day=b.day WHERE b.snapshot IS NOT NULL`;
  let rows;
  if(day!==undefined){
    if(typeof day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(day)||day>today||day<ago(91))return counts;
    rows=await sql(db,select+' AND b.day=?',day).all();
  }else{
    await sql(db,'DELETE FROM desk_push_deliveries WHERE attempted<?',now-48*3600000).run();
    // The newest four slates carry regular activity. Also recover recent
    // settlements on older books if the original request ended mid-delivery.
    rows=await sql(db,select+` AND b.day BETWEEN ? AND ? AND (b.day>=? OR b.updated>=?)
      ORDER BY b.day DESC`,ago(91),today,ago(3),now-settlementWindow).all();
  }
  const list=rows.results.flatMap(row=>{try{return alerts(row,now);}catch{return [];}})
    .sort((a,b)=>Number(b.live)-Number(a.live)||a.t-b.t||a.order-b.order);
  if(!list.length)return counts;
  const encoded=JSON.stringify(list.map(e=>[e.id,e.t,Number(e.summary)]));
  const {results}=await sql(db,claim,encoded,now,now-retryDelay,now-retryDelay).all();
  const groups=new Map();
  for(const job of results){
    if(!groups.has(job.subscriber))groups.set(job.subscriber,new Map());
    groups.get(job.subscriber).set(job.event_id,job.state);
  }
  const queue=groups.entries();
  async function worker(){
    for(const [id,jobs] of queue)for(const e of list){
      const state=jobs.get(e.id);
      if(!state)continue;
      // Re-check consent immediately before sending, including on retry.
      const sub=await sql(db,`SELECT endpoint,p256dh,auth,created FROM desk_push_subscriptions
        WHERE id=? AND created<? AND (cadence='all' OR (cadence='recap' AND ?=1))`,id,e.t,Number(e.summary)).first();
      if(!sub)continue;
      const sendAt=current();
      let code;
      if(sendAt<e.expiresAt)try{
        code=await send({endpoint:sub.endpoint,keys:{p256dh:sub.p256dh,auth:sub.auth}},e.payload,{publicKey,privateKey},
          {now:sendAt,clock:current,urgentUntil:e.live?e.expiresAt:undefined});
      }catch{ /* A transport exception can mean delivery succeeded. Do not replay it. */ }
      const finished=current();
      const gone=code===404||code===410;
      if(gone&&now-sub.created>=60000){
        await sql(db,'DELETE FROM desk_push_subscriptions WHERE id=? AND created=?',id,sub.created).run();
        counts.expired++;
        break;
      }
      const ok=Number.isInteger(code)&&code>=200&&code<300;
      const transient=gone||code===408||code===429||code>=500&&code<600;
      const next=ok?'sent':state==='sending'&&transient&&finished+retryDelay<e.expiresAt?'retry':'failed';
      if(ok&&e.live)onAccepted?.(Math.max(0,finished-e.t));
      counts[ok?'sent':'failed']++;
      // Count the retry interval from the transient response, not the time a
      // delivery claimed its place in the batch.
      await sql(db,`UPDATE desk_push_deliveries SET state=?,attempted=? WHERE subscriber=? AND event_id=?
        AND attempted=? AND state=?`,next,next==='retry'?finished:sendAt,id,e.id,now,state).run();
    }
  }
  await Promise.all(Array.from({length:Math.min(4,groups.size)},worker));
  return counts;
}
