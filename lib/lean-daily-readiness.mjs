import {createHash} from 'node:crypto';
import {budgetDay} from './lean-daily-budget.mjs';

const MARKER='all-desk-metered',minHeadroomMs=90000,maxAgeMs=5*60000,canaryMaxAge=14*86400000;
export const leanRatesFingerprint=value=>createHash('sha256').update(value,'utf8').digest('hex');
const policyPattern=/^[A-Za-z0-9._:-]{4,100}$/;

export async function verifiedRecurringReadiness(db,{now,sourcePolicyId,ratesText}){
 if(!db||!Number.isSafeInteger(now)||!policyPattern.test(sourcePolicyId??'')||typeof ratesText!=='string'||ratesText.length>8192)return false;
 const day=budgetDay(now);
 try{
  const row=await db.prepare(`SELECT r.day,r.checked_ms,r.expires_ms,r.source_policy_id,r.rates_sha256,r.budget_scope,
   e.published_ms AS canary_published_ms,e.day AS canary_day
   FROM desk_lean_daily_readiness r
   JOIN desk_lean_daily_editions e ON e.id=r.verified_canary_id
   WHERE r.day=?`).bind(day).first();
  return !!row&&row.day===day&&row.source_policy_id===sourcePolicyId&&
   row.rates_sha256===leanRatesFingerprint(ratesText)&&row.budget_scope===MARKER&&
   Number.isSafeInteger(row.checked_ms)&&budgetDay(row.checked_ms)===day&&row.checked_ms<=now&&now-row.checked_ms<=maxAgeMs&&
   Number.isSafeInteger(row.expires_ms)&&row.expires_ms>=now+minHeadroomMs&&row.expires_ms<=row.checked_ms+2*maxAgeMs&&
   Number.isSafeInteger(row.canary_published_ms)&&row.canary_published_ms<=row.checked_ms&&now-row.canary_published_ms<=canaryMaxAge&&
   row.canary_day<day&&budgetDay(row.canary_published_ms)===row.canary_day;
 }catch{return false;}
}
