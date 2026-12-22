import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
export const models={dot:'gpt-6.2-sol',grok:'grok-4.7',muse:'muse-wonder-1.0',claude:'claude-fable-5-2',neon:'gemini-4-neon'};
const checksum=b=>createHash('sha256').update(b).digest('hex');
const day=ms=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(ms);
function validateSlate(s,now){
 assert.equal(s.datePT,day(now)); assert.equal(s.fixtures.length,8);
 assert.ok(Date.parse(s.capturedAt)<=now&&now-Date.parse(s.capturedAt)<45*60000);
 assert.equal(new Set(s.fixtures.map(a=>a.fixtureId)).size,8);
 s.fixtures.forEach((x,i)=>{assert.equal(x.row,i+1);assert.ok(Date.parse(x.startsAt)>now+180000);});
}
export function prompt(s){return 'Same slate for every analyst. For a paper-only sports prediction simulation, pick a single strongest straight-up winner based only on the facts below. No live odds or wagers; do not claim a financial edge. Output JSON [row, exactWinnerCode, projectedAwayScore, projectedHomeScore, estimatedWinnerProbabilityBasisPoints, reasonMax140Chars, riskMax110Chars]. Probability 5001–9900; state uncertainty in risk. Use facts only. Slate: '+JSON.stringify(s.fixtures.map(x=>[x.row,x.away,x.home,x.league,x.facts]));}
export function verifyBallot({s,anchor,body,receivedAt,attemptId,servedModel,usage,price=null}){
 assert.equal(models[anchor],servedModel);
 assert.ok(typeof attemptId==='string'&&attemptId.length>=4&&Object.values(usage??{}).some(x=>Number.isSafeInteger(x)&&x>0));
 const a=JSON.parse(body.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''));
 assert.ok(Array.isArray(a)&&a.length===7);
 const [row,winner,aw,ho,p,reason,risk]=a,f=s.fixtures.find(x=>x.row===row);
 assert.ok(f&&receivedAt<Date.parse(f.startsAt)&&day(receivedAt)===s.datePT);
 assert.ok([aw,ho].every(x=>Number.isInteger(x)&&x>=0&&x<=(f.league==='NFL'?85:200))&&aw!==ho);
 assert.equal(winner,aw>ho?f.away:f.home);
 assert.ok(Number.isInteger(p)&&p>5000&&p<=9900);
 for(const [text,limit] of [[reason,140],[risk,110]])assert.ok(typeof text==='string'&&text.trim()&&text.length<=limit&&!/[<>\x00-\x1f]/.test(text));
 let scenario=null;
 if(price!==null){assert.ok(price.basis==='hypothetical'&&price.row===row&&price.winner===winner&&Number.isInteger(price.cents)&&price.cents>0&&price.cents<100);
 const stake=100, units=stake/(price.cents/100), chance=p/10000;
 scenario={basis:'hypothetical_before_fees',priceCents:price.cents,stake,pnlIfWin:+(units-stake).toFixed(2),pnlIfLose:-stake,expectedPnl:+(chance*units-stake).toFixed(2)};
 }
 return {anchor,servedModel,fixtureId:f.fixtureId,winner,projectedScore:{away:aw,home:ho},estimatedWinProbability:p/10000,reason,risk,scenario};
}
function test(s){const a=s.fixtures[0],receivedAt=Date.parse(s.capturedAt),good={s,anchor:'dot',body:'[1,"MIN",24,17,6500,"Stronger record.","Backup quarterback risk."]',receivedAt,attemptId:'mock-run-only',servedModel:models.dot,usage:{input_tokens:1}};
 assert.equal(a.away,'MIN'); assert.equal(verifyBallot(good).scenario,null);
 assert.equal(verifyBallot({...good,price:{basis:'hypothetical',row:1,winner:'MIN',cents:60}}).scenario.expectedPnl,8.33);
 for(const x of [{servedModel:'Wrong'},{receivedAt:Date.parse(a.startsAt)},{body:good.body.replace('24,17','17,24')},{price:{basis:'live',row:1,winner:'MIN',cents:60}},{usage:{}}])assert.throws(()=>verifyBallot({...good,...x}));
 console.log('Offline fixtures, exact receipt, score, late cutoff, and hypothetical payout checks passed.');
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const raw=readFileSync(new URL('slate.json',import.meta.url)), slate=JSON.parse(raw);
 const dry=process.argv[2]==='--test';
 if(!dry)throw Error('Draft only; no provider dispatch is enabled');
 validateSlate(slate,Date.now());
 const bytes=Buffer.byteLength(prompt(slate));assert.ok(bytes<2600);
 test(slate);console.log(JSON.stringify({slateDigest:checksum(raw),fixtures:slate.fixtures.length,plannedRequests:Object.keys(models).length,inputBytes:bytes,outputCapPerRequest:1200,proposedMaximumCents:100,liveRequests:0}));
}
