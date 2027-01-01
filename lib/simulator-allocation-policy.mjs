export const LEAN_DAILY_MAX_PLAYS=8;
export const LEGACY_MAX_PLAYS=3;
export const isLeanDaily=options=>options?.universe==='desk-lean-daily-v1';

export const LEAN_DAILY_PAPER_TARGET=25;
// Apply to the original $250 model plan, not to a resized visitor preview.
export function validLeanSpendingExplanation(stake,reason){
 if(!Number.isFinite(stake)||stake<0)return false;
 return Math.round(stake*100)>=LEAN_DAILY_PAPER_TARGET*100
  ?reason===null
  :typeof reason==='string'&&reason.trim().length>=12&&reason.trim().length<=280;
}
