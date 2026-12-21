const dayKey=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const prefix='/api/desk-sportsbook';
const schema=`CREATE TABLE IF NOT EXISTS desk_sportsbook_daily (day TEXT PRIMARY KEY, lease TEXT NOT NULL, credits INTEGER NOT NULL, published INTEGER, payload TEXT)`;
const json=(payload,status=200)=>Response.json(payload,{status,headers:{'Cache-Control':'no-store'}});
const names={draftkings:'DraftKings',fanduel:'FanDuel',betmgm:'BetMGM',caesars:'Caesars',betrivers:'BetRivers',fanatics:'Fanatics'};
const safeText=s=>typeof s==='string'&&s.length>0&&s.length<=150&&!/[<>\x00-\x1f]/.test(s);
export function validRow(row,now){
 const seen=Date.parse(row?.sourceSeenAt),start=Date.parse(row?.startsAt);
 if(!(seen<=now&&seen>=now-5*60000&&now<start&&start<=now+72*3600000)||
  !/^[A-Za-z0-9:_-]{1,128}$/.test(row.fixtureId??'')||!Object.hasOwn(names,row.bookmaker)||
  !['h2h','spreads'].includes(row.kind)||!Array.isArray(row.outcomes)||row.outcomes.length!==2||
  !['away','home'].every(side=>row.outcomes.filter(x=>x?.side===side).length===1))return null;
 const sides=row.outcomes.map(x=>({side:x.side,outcome:x.outcome,decimalPrice:x.decimalPrice,line:x.line}));
 if(sides.some(x=>!safeText(x.outcome)||!Number.isFinite(x.decimalPrice)||x.decimalPrice<=1||x.decimalPrice>=1000||
   (row.kind==='h2h'?x.line!==null:!Number.isFinite(x.line)||Math.abs(x.line)>200))||
   (row.kind==='spreads'&&sides[0].line!==-sides[1].line))return null;
 return {fixtureId:row.fixtureId,bookmaker:names[row.bookmaker],kind:row.kind,
  startsAt:new Date(start).toISOString(),sourceSeenAt:new Date(seen).toISOString(),outcomes:sides};
}
async function run(request,env,now,action){
 const today=dayKey.format(now);
 const u=new URL(request.url);
 const since=new Date(now-2*86400000); const oldest=dayKey.format(since);
 if(!env.DB)return json({state:'unavailable'},503);
 if(action==='read'&&request.method!=='GET')return json({},405);
 if(action!=='read'&& (request.method!=='POST'||typeof env.DESK_EVIDENCE_SYNC_TOKEN!=='string'||env.DESK_EVIDENCE_SYNC_TOKEN.length<16||request.headers.get('Authorization')!==`Bearer ${env.DESK_EVIDENCE_SYNC_TOKEN}`))return json({},403);
 const db=env.DB;
 try{
  if(action==='read'){
   const day=u.searchParams.get('day')||today;
   if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<oldest||day>today)return json({state:'unavailable',quotes:[]});
   const result=await db.prepare('SELECT published,payload FROM desk_sportsbook_daily WHERE day<=? AND day>=? AND published IS NOT NULL ORDER BY day DESC LIMIT 3').bind(day,oldest).all();
   const rows=new Map();
   for(const r of result.results??[])for(const q of JSON.parse(r.payload)){
    const key=q.fixtureId+':'+q.kind;
    if(!rows.has(key))rows.set(key,{fixtureId:q.fixtureId,startsAt:q.startsAt,sourceSeenAt:q.sourceSeenAt,kind:q.kind,
      bookmaker:q.bookmaker, publishedAt:new Date(r.published).toISOString(), outcomes:q.outcomes.map(o=>({outcome:o.outcome,side:o.side,decimalPrice:o.decimalPrice,line:o.line,profitOnTen:Math.round((o.decimalPrice-1)*1000)/100})),status:now>=Date.parse(q.startsAt)?'pregame_history':now-Date.parse(q.sourceSeenAt)>5*60000?'snapshot':'recent'});
   }
   return json({state:rows.size?'available':'unavailable',source:'The Odds API',quotes:[...rows.values()]});
  }
  const reader=request.body?.getReader();
  if(!reader)return json({},400);
  const dec=new TextDecoder();let size=0,body='';
  for(;;){const {done,value}=await reader.read();if(done)break;if((size+=value.length)>170000){await reader.cancel();return json({},413);}body+=dec.decode(value,{stream:true});}
  const payload=JSON.parse(body+dec.decode());
  if(payload.day!==today)return json({},400);
  if(action==='reserve'){
   const cap=payload.maximumCredits;
   if(!Number.isSafeInteger(cap)||cap<2||cap>12)return json({},400);
   await db.prepare(schema).run();
   const lease=crypto.randomUUID();
   const r=await db.prepare('INSERT OR IGNORE INTO desk_sportsbook_daily(day,lease,credits) VALUES(?,?,?) RETURNING lease').bind(today,lease,cap).first();
   if(r)return json({lease:r.lease},201);
   // A timed-out upstream call may already have consumed credits. Do not
   // issue a second lease merely because the first response was lost.
   const prior=await db.prepare('SELECT published FROM desk_sportsbook_daily WHERE day=?').bind(today).first();
   return json({state:'already_reserved',published:!!prior?.published,
    code:prior?.published?'snapshot_already_published':'reconcile_credit_usage'},409);
  }
  if(!/^[a-f0-9-]{36}$/.test(payload.lease??'')||!Array.isArray(payload.rows)||!payload.rows.length||payload.rows.length>220)return json({},400);
  const prior=await db.prepare('SELECT published,payload FROM desk_sportsbook_daily WHERE day=? AND lease=?').bind(today,payload.lease).first();
  if(!prior)return json({state:'no_open_reservation'},409);
  // A successful replay returns the original timestamp and never makes an
  // old snapshot look current. Different prices require a new authorization.
  const clean=payload.rows.map(x=>validRow(x,prior.published??now));
  if(clean.some(x=>!x)||new Set(clean.map(x=>x.fixtureId+':'+x.kind)).size!==clean.length)return json({},422);
  const serialized=JSON.stringify(clean);
  if(prior.published!=null)return prior.payload===serialized?json({state:'published',count:clean.length,reused:true,publishedAt:new Date(prior.published).toISOString()},201):json({state:'snapshot_conflict'},409);
  const r=await db.prepare('UPDATE desk_sportsbook_daily SET published=?,payload=? WHERE day=? AND lease=? AND published IS NULL RETURNING day').bind(now,serialized,today,payload.lease).first();
  if(r)return json({state:'published',count:clean.length},201);
  const saved=await db.prepare('SELECT published,payload FROM desk_sportsbook_daily WHERE day=? AND lease=?').bind(today,payload.lease).first();
  return saved?.published&&saved.payload===serialized?json({state:'published',count:clean.length,reused:true,publishedAt:new Date(saved.published).toISOString()},201):json({state:'snapshot_conflict'},409);
 }catch(e){return action==='read'?json({state:'unavailable',quotes:[]}):json({state:'not_saved'},503);}
}
export function sportsbookRoute(request,env,now=Date.now()){
 const p=new URL(request.url).pathname;
 if(p===prefix)return run(request,env,now,'read');
 if(p===prefix+'/reserve')return run(request,env,now,'reserve');
 if(p===prefix+'/publish')return run(request,env,now,'publish');
}

