import {createHash} from 'node:crypto';
export const admissionSchema = `
CREATE TABLE IF NOT EXISTS desk_budget_cutover (
 day TEXT PRIMARY KEY, verified_ms INTEGER NOT NULL, expires_ms INTEGER NOT NULL,
 evidence_sha256 TEXT NOT NULL, historical_max_cents INTEGER NOT NULL CHECK(historical_max_cents>=0),
 sources_isolated INTEGER NOT NULL CHECK(sources_isolated=1)
);`;
const formatter=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
export const dayAt=ms=>formatter.format(ms);
const pilotStart=Date.parse('2026-12-11T08:00:00Z');
const pilotEnd=Date.parse('2026-12-17T08:00:00Z');
export function capAt(now) {return now>=pilotStart&&now<pilotEnd?1500:1000;}
const re=/^[a-f0-9]{64}$/;
export const batchId=({targetDay,manifestSha256,anchor,fixtureIds})=>
 'picks:'+createHash('sha256').update(JSON.stringify(['picks-v1',targetDay,manifestSha256,anchor,[...fixtureIds].sort()])).digest('hex');
export async function reservePickBatch(db,{id,maxCents,now}){
 if(!db||!/^picks:[a-f0-9]{64}$/.test(id)||!Number.isSafeInteger(now)||!Number.isSafeInteger(maxCents)||maxCents<1||maxCents>1000)return false;
 const day=dayAt(now);
 const r=await db.prepare(`INSERT OR IGNORE INTO desk_model_budget_reservations(id,day,kind,max_cents,created_ms)
 SELECT ?,?,'picks',?,? FROM desk_budget_cutover
 WHERE day=? AND sources_isolated=1 AND length(evidence_sha256)=64 AND verified_ms<=? AND expires_ms>? AND expires_ms<=verified_ms+900000
 AND historical_max_cents+?+COALESCE((SELECT SUM(max_cents) FROM desk_model_budget_reservations WHERE day=?),0)<=?
 RETURNING id`).bind(id,day,maxCents,now,day,now,now,maxCents,day,capAt(now)).first();
 return r?.id===id;
}
export async function claimPickAttempt(db,{id,anchor,model,now,cutoff}){
 if(!db||!/^picks:[a-f0-9]{64}$/.test(id)||!['dot','grok','muse','claude','neon'].includes(anchor)||!/^[-a-z0-9._]{1,100}$/i.test(model)||
  !Number.isSafeInteger(now)||!Number.isSafeInteger(cutoff)||now>=cutoff)return false;
 const day=dayAt(now);
 const r=await db.prepare(`INSERT OR IGNORE INTO desk_model_attempt_events(reservation_id,anchor,stage,at_ms,model)
 SELECT r.id,?,'dispatching',?,? FROM desk_model_budget_reservations r JOIN desk_budget_cutover v ON v.day=r.day
 WHERE r.id=? AND r.kind='picks' AND r.day=? AND r.created_ms<=? AND r.created_ms>=?-600000
 AND v.sources_isolated=1 AND v.verified_ms<=? AND v.expires_ms>? AND v.expires_ms<=v.verified_ms+900000
 AND NOT EXISTS (SELECT 1 FROM desk_model_attempt_events e WHERE e.reservation_id=r.id AND e.stage='dispatching')
 RETURNING reservation_id`).bind(anchor,now,model,id,day,now,now,now,now).first();
 return r?.reservation_id===id;
}
export function validCutoverEvidence({digest,verifiedAt,expiresAt,historicalMaxCents,sourcesIsolated},now){
 return re.test(digest)&&[verifiedAt,expiresAt,historicalMaxCents,now].every(Number.isSafeInteger)&&
 sourcesIsolated===true&&historicalMaxCents>=0&&verifiedAt<=now&&expiresAt>now&&expiresAt<=verifiedAt+900000&&dayAt(verifiedAt)===dayAt(now);
}
