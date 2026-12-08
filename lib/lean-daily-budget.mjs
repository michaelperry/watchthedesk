// Keep uncertain attempts reserved; only authoritative reconciliation may
// adjust historical reservations. This ledger counts a run before any I/O.
export const LEAN_BUDGET_SCHEMA=`CREATE TABLE IF NOT EXISTS desk_model_budget_reservations(
 id TEXT PRIMARY KEY, day TEXT NOT NULL, kind TEXT NOT NULL,
 max_cents INTEGER NOT NULL CHECK (max_cents BETWEEN 1 AND 1000),
 created_ms INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS desk_model_budget_day ON desk_model_budget_reservations(day);
 CREATE UNIQUE INDEX IF NOT EXISTS desk_lean_once_per_day ON desk_model_budget_reservations(day) WHERE kind='lean-daily';`;
const cap=1000;
export function budgetDay(now) {
 if(!Number.isSafeInteger(now)||now<0)throw Error('Invalid clock');
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const p=Object.fromEntries(parts.map(({type,value})=>[type,value]));
 return p.year+'-'+p.month+'-'+p.day;
}
export async function reserveDeskBudget(db,{id,kind,now,maxCents}){
 if(!db||!['lean-daily','picks','custom'].includes(kind)||typeof id!=='string'||!/^[a-zA-Z0-9:_-]{1,100}$/.test(id)||!Number.isInteger(maxCents)||maxCents<=0||maxCents>cap)return false;
 const day=budgetDay(now);
 // A single SQLite write statement checks the shared cap and deduplicates even
 // if independent runners contend; never use a pre-read balance to admit.
 const row=await db.prepare(`INSERT OR IGNORE INTO desk_model_budget_reservations(id,day,kind,max_cents,created_ms)
  SELECT ?,?,?,?,? WHERE ? + COALESCE((SELECT SUM(max_cents) FROM desk_model_budget_reservations WHERE day=?),0) <= ?
  RETURNING id`).bind(id,day,kind,maxCents,now,maxCents,day,cap).first();
 return row?.id===id;
}

export const LEAN_ATTEMPT_SCHEMA=`CREATE TABLE IF NOT EXISTS desk_model_attempt_events(
 reservation_id TEXT NOT NULL REFERENCES desk_model_budget_reservations(id),
 anchor TEXT NOT NULL, stage TEXT NOT NULL, at_ms INTEGER NOT NULL,
 model TEXT NOT NULL, http_status INTEGER, request_id TEXT, usage_json TEXT,
 PRIMARY KEY(reservation_id,anchor,stage));`;
const stages=new Set(['dispatching','response_headers','transport_unknown','validated','unaccepted']);
export function attemptRecorder(db){
 return async ({runId,anchor,stage,at,model,status,providerRequestId,usage})=>{
  if(!['dot','grok','muse','claude','neon'].includes(anchor)||!stages.has(stage)||!Number.isSafeInteger(at)||at<0||typeof model!=='string'||!/^[a-zA-Z0-9._-]{1,100}$/.test(model))throw Error('Invalid provider attempt');
  const usageKeys=['input_tokens','output_tokens','total_tokens','cache_read_input_tokens','cache_creation_input_tokens','promptTokenCount','candidatesTokenCount','totalTokenCount','thoughtsTokenCount'];
  const packed=usage&&Object.fromEntries(usageKeys.filter(k=>Number.isSafeInteger(usage[k])&&usage[k]>=0).map(k=>[k,usage[k]]));
  if(packed)for(const key of ['ttl_30m_tokens','ttl_12h_tokens']){
   const n=usage?.input_tokens_details?.cache_write_tokens_details?.[key];
   if(Number.isSafeInteger(n)&&n>=0)packed[key]=n;
  }
  const row=await db.prepare(`INSERT INTO desk_model_attempt_events(reservation_id,anchor,stage,at_ms,model,http_status,request_id,usage_json)
   SELECT id,?,?,?,?,?,?,? FROM desk_model_budget_reservations WHERE id=? AND kind='lean-daily' RETURNING reservation_id`).bind(anchor,stage,at,model,Number.isInteger(status)&&status>=100&&status<=599?status:null,
   typeof providerRequestId==='string'&&/^[a-zA-Z0-9:._-]{1,160}$/.test(providerRequestId)?providerRequestId:null,packed?JSON.stringify(packed):null,runId).first();
  if(row?.reservation_id!==runId)throw Error('No durable reservation for provider attempt');
 };
}
