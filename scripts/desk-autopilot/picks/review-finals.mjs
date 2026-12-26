// The signed service selects overdue games and fetches its own evidence.
// Never send scores or model output. A future pass handles unverified games.
const hour=3600000,limit=12;
const validDay=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
const validId=id=>typeof id==='string'&&/^[a-z0-9._-]{1,100}$/i.test(id);
const fail=code=>{throw Object.assign(new Error(code),{code})};
export async function reviewFinals({day,write,preview,now}){
  const {games}=await write('pending-finals',{day});
  if(!Array.isArray(games))fail('invalid_pending_finals');
  const started=now(),byDay=new Map(),seen=new Set();
  for(const g of games){
    if(!validDay(g?.day)||g.day>day||!validId(g.id)||!(Date.parse(g.startsAt)<started)||
       seen.has(g.day+'|'+g.id))fail('invalid_pending_final');
    seen.add(g.day+'|'+g.id);
    if(!byDay.has(g.day))byDay.set(g.day,[]);
    byDay.get(g.day).push(g);
  }
  const batches=[];
  for(const [slate,list] of byDay){
    for(let i=0;i<list.length;i+=3)batches.push({slate,rows:list.slice(i,i+3)});
  }
  // Keep the review bounded. Rotate the starting batch so permanently
  // ambiguous games cannot starve the next group during a backlog.
  const offset=batches.length>limit?Math.floor(started/1800000)%batches.length:0;
  // A work limit defers the read, not the eight-hour warning. Remove each
  // checked game from this count whether it was graded or held for review.
  const late=g=>started-Date.parse(g.startsAt)>=8*hour;
  const out={due:games.length,checked:0,graded:0,picks:0,verified:0,overdue:0,waiting:[],deferred:0,
    overdueDeferred:games.filter(late).length};
  for(const {slate,rows} of [...batches.slice(offset),...batches.slice(0,offset)].slice(0,limit)){
    if(now()-started>=90000)break;
    const ids=rows.map(g=>g.id);
    const {results}=await write('review-finals',{day,slate,ids,preview});
    if(!Array.isArray(results)||results.length!==rows.length)fail('invalid_final_receipt');
    for(const [i,r] of results.entries()){
      if(r?.id!==ids[i]||typeof r.code!=='string'||!/^[a-z][a-z0-9_]{0,49}$/.test(r.code)||
         !Number.isSafeInteger(r.picks)||r.picks<0||
         r.code==='graded'&&(preview||!r.picks||r.picks>5)||r.code==='verified'&&!preview)fail('invalid_final_receipt');
      out.checked++;
      const overdue=late(rows[i]);
      if(overdue)out.overdueDeferred--;
      if(r.code==='graded'){out.graded++;out.picks+=r.picks;}
      else if(r.code==='verified')out.verified++;
      else if(r.code!=='already_final'){
        if(overdue)out.overdue++;
        out.waiting.push({day:slate,id:r.id,code:r.code,overdue});
      }
    }
  }
  out.deferred=out.due-out.checked;
  out.overdue+=out.overdueDeferred;
  return out;
}
