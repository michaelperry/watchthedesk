// Public receipt replay for the five paper traders. The signed runner and
// the independent read-only check use the same arithmetic. No model keys.
import {pathToFileURL} from 'node:url';
const pt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const shift=(d,n)=>new Date(Date.parse(d+'T12:00Z')+n*86400000).toISOString().slice(0,10);
const validDay=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&shift(d,0)===d;
const owners=d=>d<'2026-12-21'?[]:d<'2026-12-22'?['alex','claude','grok']:['alex','claude','dot','grok','muse'];
const recent=d=>Array.from({length:7},(_,i)=>shift(d,-i)).filter(x=>owners(x).length);
const equal=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<1e-7;
const count=x=>Number.isSafeInteger(x)&&x>=0;
const code=e=>/^[a-z][a-z0-9_]{0,59}$/.test(e?.code)?e.code:'host_read_unavailable';
function check(ok,code='host_ledger_mismatch'){
  if(!ok)throw Object.assign(Error(code),{code});
}
const identity=p=>JSON.stringify([p.league,p.away,p.home,p.startsAt,p.selection]);
function proof(f){
  return f.source==='https://gamma-api.polymarket.com/markets/'+f.marketId.slice(3)||
    /^https:\/\/data-api\.polymarket\.com\/v2\/resolutions\?condition=0x[a-f0-9]{64}$/i.test(f.source);
}

// The public projection lists fills newest first. A market belongs to a
// single trader and purchase day. Additions accumulate until one full exit.
export function auditHostAccount(a,day,now){
  check(a.bankroll===100&&Array.isArray(a.fills)&&Array.isArray(a.holdings));
  const lots=new Map(),pending=[];
  let cash=100,pnl=0,cost=0,sold=0,settled=0,at=Date.parse(a.started);
  check(Number.isFinite(at)&&pt.format(at)===day&&at<=now);
  for(const [i,f] of a.fills.toReversed().entries()){
    const time=Date.parse(f.at),start=Date.parse(f.startsAt);
    check(f.id===day+'-'+(i+1)&&/^pm:\d{1,25}$/.test(f.marketId)&&[start,f.shares,f.price].every(Number.isFinite)&&
      time>=at&&time<=now&&f.amount>=0&&f.shares>0&&equal(f.price*f.shares,f.amount));
    at=time;
    const lot=lots.get(f.marketId)??{key:identity(f),shares:0,cost:0};
    check(lot.key===identity(f)&&!lot.closed,'host_duplicate_or_changed_trade');
    if(f.type==='BUY'){
      check(f.amount>0&&f.price>0&&f.price<1&&pt.format(time)===day);
      lot.cost+=f.amount;lot.shares+=f.shares;cash-=f.amount;cost+=f.amount;
      lots.set(f.marketId,lot);
    }else{
      check(lot.cost>0&&equal(lot.shares,f.shares)&&equal(f.amount-lot.cost,f.pnl));
      if(f.type==='SETTLE'){
        const payout=f.result==='win'?lot.shares:f.result==='loss'?0:null;
        check(time>=start&&proof(f)&&equal(f.amount,payout),'host_payout_mismatch');
        settled++;
      }else{
        check(f.type==='SELL'&&f.price>0&&f.price<1);
        sold++;
      }
      lot.closed=true;cash+=f.amount;cost-=lot.cost;pnl+=f.pnl;
    }
    check(cash>=-1e-7&&equal(f.cash,cash));
  }
  for(const p of a.holdings){
    const lot=lots.get(p.marketId);
    check(lot&&!lot.closed&&!lot.held&&identity(p)===lot.key&&equal(lot.cost,p.cost)&&equal(lot.shares,p.shares));
    lot.held=true;
    if(Date.parse(p.startsAt)<=now)pending.push({who:a.who,marketId:p.marketId,
      overdue:now-Date.parse(p.startsAt)>=8*3600000,
      reason:/^[a-z_]{1,60}$/.test(p.resultPending)?p.resultPending:'awaiting_verified_result'});
  }
  check(a.open===a.holdings.length&&a.open+sold+settled===lots.size&&sold===a.sold&&settled===a.settled&&
    equal(cash,a.cash)&&equal(pnl,a.realizedPnl)&&equal(cost,a.openCost)&&equal(cash+cost,100+pnl));
  return {open:a.open,sold,settled,pending};
}

export function auditHostDay(book,day,now,expected=[]){
  check(book?.day===day&&Number.isSafeInteger(book.now)&&Math.abs(book.now-now)<120000&&
    Array.isArray(book.accounts),'host_read_unavailable');
  const summary={day,accounts:0,open:0,sold:0,settled:0,pending:[],issues:[]};
  for(const who of owners(day)){
    try{
      const rows=book.accounts.filter(a=>a.who===who);
      check(rows.length===1,'host_account_missing');
      const a=rows[0],r=auditHostAccount(a,day,book.now);
      const row=expected.find(b=>b.who===who);
      if(row){
        check(a.fills.length>=row.receipts&&(a.fills.length>row.receipts||a.open===row.open),'host_receipts_missing');
        for(const f of row.added)check(a.fills.some(e=>e.type==='SETTLE'&&e.id===f.id&&
          e.marketId===f.marketId&&e.result===f.result&&equal(e.amount,f.amount)),'host_settlement_not_visible');
      }
      summary.accounts++;summary.open+=r.open;summary.sold+=r.sold;summary.settled+=r.settled;
      summary.pending.push(...r.pending);
    }catch(e){summary.issues.push({who,code:code(e)});}
  }
  return summary;
}

async function published(day,get){
  const r=await get('https://watchthedesk.com/api/desk-autopilot/competition?day='+day,{
    method:'GET',headers:{'X-Desk-QA':'1'},credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
  check(r.ok,'host_read_unavailable');
  return r.json();
}

export async function inspectHostSettlements({now=Date.now,get=fetch,extra=[]}={}){
  const day=pt.format(now()),reports=[];
  check(extra.every(d=>validDay(d)&&d<=day),'invalid_host_day');
  for(const d of new Set([...recent(day),...extra])){
    try{reports.push(auditHostDay(await published(d,get),d,now()));}
    catch(e){reports.push({day:d,issues:[{code:code(e)}],pending:[]});}
  }
  return {day,reports,ready:reports.every(r=>!r.issues.length&&!r.pending.some(p=>p.overdue)),
    started:reports.reduce((n,r)=>n+r.pending.length,0)};
}

// Only the authenticated workflow invokes this path. The Site derives
// every result from its locked sources. Never submit a grade or replay a
// request whose acknowledgement was lost. A later scan can claim it again.
export async function reconcileHosts({day,write,now,get,emit,sleep}){
  const queue=await write('pending-hosts',{day});
  check(queue?.ok&&queue.day===day&&Array.isArray(queue.books),'invalid_host_queue');
  const days=new Map(recent(day).map(d=>[d,[]]));
  for(const b of queue.books){
    check(validDay(b?.day)&&b.day<=day&&owners(b.day).includes(b.who)&&count(b.due)&&
      count(b.open)&&b.due<=b.open&&b.open<=100&&count(b.receipts)&&b.receipts>=b.open,'invalid_host_queue');
    if(!days.has(b.day))days.set(b.day,[]);
    const list=days.get(b.day);
    check(!list.some(r=>r.who===b.who),'invalid_host_queue');
    list.push({...b,added:[]});
  }
  let pages=0,failed=false,overdue=0;
  for(const [d,rows] of [...days].sort(([a],[b])=>a.localeCompare(b))){
    const issues=[];
    let checked=0,graded=0;
    for(const row of rows){
      try{
        for(let remaining=row.due;remaining>0;remaining-=5){
          check(++pages<=40,'host_batch_limit');
          const r=await write('settle-hosts',{day,bookDay:d,who:row.who});
          check(r?.ok&&r.day===d&&r.who===row.who&&count(r.checked)&&r.checked<=5&&
            Array.isArray(r.receipts)&&r.receipts.length<=r.checked,'host_settlement_unconfirmed');
          checked+=r.checked;
          for(const f of r.receipts){
            check(f?.id&&!row.added.some(x=>x.id===f.id),'host_duplicate_receipt');
            row.added.push(f);graded++;
          }
          if(r.checked<5)break; // another writer, a retry delay or the end of this book
        }
      }catch(e){issues.push({who:row.who,code:code(e)});}
    }
    try{
      // Public history is time-limited. A much older pending position can
      // still be reconciled and read back through the signed projection.
      const read=async()=>auditHostDay(d<shift(day,-90)?
        await write('pending-hosts',{day,bookDay:d}):await published(d,get),d,now(),rows);
      let report=await read();
      if(report.issues.length){await sleep(1500);report=await read();}
      issues.push(...report.issues);
      if(d>=shift(day,-6)&&rows.length!==owners(d).length)issues.push({code:'host_queue_incomplete'});
      const waiting=report.pending.filter(p=>p.overdue);
      overdue+=waiting.length;
      if(issues.length)failed=true;
      emit('host_settle',d,issues.length?'error':waiting.length?'blocked':'checked',{
        accounts:report.accounts,checked,graded,settled:report.settled,sold:report.sold,pending:report.open,
        started:report.pending.length,overdue:waiting.length,waiting,issues});
    }catch(e){failed=true;emit('host_settle',d,'error',{code:code(e),issues});}
  }
  emit('host_settlement_scan',day,failed?'error':overdue?'blocked':'checked',{editions:days.size,overdue});
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  inspectHostSettlements({extra:process.argv.slice(2)}).then(report=>{
    console.log(JSON.stringify(report));if(!report.ready)process.exitCode=2;
  }).catch(e=>{console.error(code(e));process.exitCode=3;});
}
