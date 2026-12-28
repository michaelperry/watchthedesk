// One Pacific release schedule for the signed Astra opening and the live desk.
import {DAILY_BUDGET,purchaseBudget} from './policy.mjs';

const firstDay='2026-12-23',hour=3600000;
const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const clock=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',hourCycle:'h23'});
const pregame=40,liveStep=(DAILY_BUDGET-pregame)/3;
const cents=n=>Math.round(n*100);

// Signed game times set the release windows. No price, score or outcome is
// inferred from the clock. Only the existing in-play verifier can allow a
// live buy. Space out clustered starts, even on a one-game slate.
export function deskPacing(day,now,starts=[]){
  if(day<firstDay||day!==calendar.format(now))return null;
  // All fixed gates are after the Pacific daylight-saving transition.
  const anchor=Date.parse(day+'T20:00:00Z');
  const at=h=>anchor+(h-Number(clock.format(anchor)))*hour;
  const games=starts.filter(t=>Number.isSafeInteger(t)&&calendar.format(t)===day).sort((a,b)=>a-b);
  const last=games.length-1;
  const first=games[0]??at(6);
  const middle=games.length?(games[Math.floor(last/2)]+games[Math.ceil(last/2)])/2:at(15);
  const end=games[last]??at(19);
  const close=Math.max(first,at(23.75));
  const second=Math.min(close,Math.max(middle,first+hour/2));
  const liveWindows=[first,second,Math.min(close,Math.max(end,second+hour/2))];
  const gates=[at(10),at(14)];
  const pregameLimit=20+10*gates.filter(t=>t<=now).length;
  const waves=liveWindows.filter(t=>t<=now).length;
  // A morning-only slate can use every unspent dollar in its final
  // live window. This never accelerates the pregame allowance.
  const released=waves===3?DAILY_BUDGET:pregameLimit+waves*liveStep;
  return {day,pregameLimit,released,liveWindows,scheduled:!!games.length,
    nextPregameAt:gates.find(t=>t>now)??null};
}

// These two ranges overlap. Every buy uses the same released dollars,
// but a pregame buy also has to fit within its smaller allowance. Rebuild
// from committed purchases, including additions to positions since sold.
export function deskFunds(book,plan,budget=purchaseBudget(book)){
  if(!plan)return {pregameAvailable:budget.buyingPower,liveAvailable:budget.buyingPower};
  if(plan.day!==book.day)return {pregameAvailable:0,liveAvailable:0,liveReserved:0};
  let played=0;
  for(const e of book.events)if(e.type==='BUY'&&e.live)played+=cents(e.amount);
  // A taker fee can leave a fractional cent. Never release that cent
  // again when a later order uses the last pregame or live allowance.
  const spent=Math.ceil(budget.purchases*100-1e-8),left=cents(budget.buyingPower);
  const available=Math.max(0,Math.min(left,cents(plan.released)-spent));
  const before=Math.max(0,Math.min(available,cents(plan.pregameLimit)-spent+played));
  const reserved=Math.max(0,Math.min(left,cents(DAILY_BUDGET-pregame)-played));
  return {pregameAvailable:before/100,liveAvailable:available/100,liveReserved:reserved/100,
    ...(spent-played>cents(pregame)?{beforePacing:true}:{})};
}
