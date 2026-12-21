// One writer for a Pacific slate. All charges are claimed before provider I/O.
// Public projection excludes provider receipts, signature material and raw replies.
import {createHmac,createHash,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {agentRankings,forecastRecord,validForecast} from './forecast-record.mjs';
import {validEstimates,paperDecision,publicTicket} from './paper-value.mjs';
import {validOpeningRisk} from './portfolio.mjs';
import {baseline} from './terminal-baseline.generated.mjs';
const prefix='/api/desk-autopilot/';
const fday=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const hour=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Los_Angeles',hour:'2-digit',hourCycle:'h23'});
const dayAt=t=>fday.format(t);
const plus=(day,n)=>new Date(Date.parse(day+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const stringify=JSON.stringify,parse=JSON.parse;
const models={openai:'gpt-6.2-astra',claude:'claude-fable-5-2',neon:'gemini-4-neon',muse:'muse-wonder-1.0',grok:'grok-4.7',astra:'gpt-6.3-astra'};
const anchors=Object.keys(models).filter(x=>x!=='astra');
const safe=(s,n=350)=>typeof s==='string'&&s.trim()&&s.length<=n&&!/[<>\x00-\x1f\u202a-\u202e\u2066-\u2069]/u.test(s);
const id=x=>typeof x==='string'&&/^[a-z0-9._-]{1,100}$/i.test(x);
const sha=x=>createHash('sha256').update(x).digest('hex');
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const code=x=>typeof x==='string'&&/^[a-z0-9_]{1,60}$/.test(x)?x:'failed';
const fail=code=>({ok:false,code});
const ok={ok:true};
const reply=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
function url(x){try{let a=new URL(x);return a.protocol==='https:'&&!a.username&&!a.password&&a.port===''&&['www.espn.com','site.api.espn.com','site.web.api.espn.com','gamma-api.polymarket.com','polymarket.com','clob.polymarket.com'].includes(a.hostname)}catch{return false}}
function seal(raw,key,claim){
 const secret=createHmac('sha256',key).update('desk-autopilot-receipts-v1').digest();
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',secret,iv);cipher.setAAD(Buffer.from(claim));
 return Buffer.concat([iv,cipher.update(raw),cipher.final(),cipher.getAuthTag()]).toString('base64');
}
const q=(db,s,...args)=>db.prepare(s).bind(...args);
const all=async(db,s,...args)=>(await q(db,s,...args).all()).results;
const dayRow=(db,d)=>q(db,'SELECT * FROM desk_auto_days WHERE day=?',d).first();
const jobs=(db,d)=>all(db,`SELECT job_key,provider,state,slots,accepted,rejected,code,created,completed,result,spend_day,request_hash,
 (receipt IS NULL AND sealed IS NULL) AS no_response,
 CASE WHEN length(sealed)>0 AND json_valid(receipt) THEN
   json_extract(receipt,'$.requestSha256')=request_hash AND length(json_extract(receipt,'$.receiptSha256'))=64
 END AS sealed_response FROM desk_auto_jobs WHERE day=? AND kind=?`,d,'picks');
function omit(x,keys){return Object.fromEntries(Object.entries(x).filter(([k])=>!keys.includes(k)))}
export async function readBoard(db,day,privateData=false){
 const [row,claims]=await Promise.all([dayRow(db,day),jobs(db,day)]);
 const fixtures=parse(row?.fixtures??'[]'),finals=parse(row?.finals??'[]'),reports=parse(row?.reports??'[]');
 const scores=new Map(finals.map(f=>[f.fixtureId,f]));
 const picks=claims.flatMap(c=>{
  const tickets=parse(c.result??'{}');
  return parse(c.accepted).map(p=>{
   const paper=Object.hasOwn(tickets,p.fixtureId)?publicTicket(tickets[p.fixtureId],scores.get(p.fixtureId),p):null;
   return {...omit(p,['receiptSha256','factIndices','inputFacts','condition','offeredLine','propEstimate','paper']),
    ...(privateData&&p.propEstimate&&!paper?{propMarketId:p.propEstimate.marketId}:{}),...(paper?{paper}:{})};
  });
 });
 return {day,fixtures:privateData?fixtures:fixtures.map(f=>({...omit(f,['identitySignature','identitySha256','facts','sources','collegeEvidence']),forecastStatus:f.state!=='scheduled'?'closed':!f.identitySignature?'locked':f.facts?.length>=2?'eligible':'insufficient_evidence'})),finals:finals.map(f=>omit(f,['identitySignature','identitySha256'])),picks,reports:reports.map(r=>omit(r,['urls','errors'])),updatedAt:row?.updated??null,...(privateData?{claims,hold:row?.hold_code}:{})};
}
import {funded} from './trade-discovery.mjs';
async function astra(db,day,priv=false){
 const r=await q(db,"SELECT state,code,result,results FROM desk_auto_jobs WHERE day=? AND kind='astra'",day).first();
 const e=r?.result?parse(r.result):null,results=parse(r?.results??'[]');
 if(e&&!priv) delete e.watchlist;
 if(e&&priv){
   const additions=await funded(db,day);
   if(additions.length)e.watchlist=[...(e.watchlist||[]),...additions];
 }
 if(e) e.positions=e.positions.map(p=>{
   const result=results.find(x=>x.fixtureId===p.fixtureId&&x.marketId===p.marketId);
   const clean=priv?p:omit(p,['game','playerInfo','tokenId','contractUrl','rules']);
   return result?{...clean,result:result.result,gradedAt:result.gradedAt,resultSource:result.source}:clean;
 });
 const hold=r?.code??(await q(db,'SELECT hold_code FROM desk_auto_days WHERE day=?',day).first())?.hold_code;
 return {day,state:e?'published':priv&&r?.state==='failed'?'failed':r?.state==='claimed'?(priv?'claimed':'pending'):hold||r?'held':'pending',code:e?null:priv?hold??null:hold?'review_pending':null,edition:e,...(priv?{results}:{})};
}
const embedded=(day,slot,p)=>baseline.days.find(x=>x.day===day)?.games.find(g=>g.id===slot)?.picks.some(x=>x.anchor===(p==='openai'?'dot':p)&&x.forecast);
const recoverable=new Set(['omitted','duplicate','invalid_response','invalid_shape','invalid_score','winner_mismatch','invalid_explanation','invalid_evidence','incomplete_response']);
// This provider returned a metered response which failed validation. Retain
// its full reservation. A separately funded, larger request may be made once.
// Unknown acknowledgements, explicit passes and accepted picks stay locked.
const meteredFailure=j=>j.provider==='grok'&&j.state==='failed'&&j.code==='usage_exceeds_reservation';
const receiptWindow=15*60_000;
const singleSuffix=':score:single';
const grokSingleSuffix=singleSuffix+':json';
const attempts=(claims,p,id)=>claims.filter(j=>j.provider===p&&parse(j.slots).includes(id));
function hasBowlForm(f){
 return f.collegeEvidence==='bowl'&&['NCAAF','NCAA football'].includes(f.league)&&
   [f.awayTeamId,f.homeTeamId].every(team=>f.sources.some(s=>s.startsWith('https://site.api.espn.com/apis/site/v2/sports/football/college-football/teams/'+team+'/schedule?season=')&&s.endsWith('&seasontype=2')));
}
// A fresh game-day reading, separately funded and restricted to one game.
// The old reservation is never released. Require a later schedule observation
// and a terminal job, not a client-side guess about a missing acknowledgment.
function allowSingle(existing,f,day,today,now){
 const observed=Date.parse(f.observedAt);
 if(day!==today||existing.length>3||observed>now+30000||existing.some(j=>
    !Number.isSafeInteger(j.completed)||j.completed<j.created||j.completed>=observed||j.completed>now||
    parse(j.accepted).some(p=>p.fixtureId===f.id)))return false;
 const [last,...earlier]=[...existing].sort((a,b)=>b.completed-a.completed);
 const reason=j=>j.state==='published'&&parse(j.rejected).find(r=>r.fixtureId===f.id)?.reason;
 // Grok's old free-form single could return broken JSON or cite the same
 // evidence twice. Only a sealed rejection after an expired timeout can
 // migrate to the structured format. Never repeat a structured request.
 if(existing.some(j=>j.job_key.endsWith(singleSuffix))){
   const timeout=earlier[0];
   return last.provider==='grok'&&last.job_key.endsWith(singleSuffix)&&last.sealed_response===1&&
     ['invalid_response','invalid_evidence'].includes(reason(last))&&
     timeout?.state==='failed'&&timeout.code==='provider_timeout'&&timeout.no_response===1&&
     timeout.created<last.created-receiptWindow&&timeout.completed<=last.created&&
     earlier.slice(1).every(j=>j.completed<=timeout.created&&recoverable.has(reason(j)));
 }
 if(last.provider==='grok'&&last.state==='failed'&&last.code==='provider_timeout'){
   return last.no_response===1&&last.created<now-receiptWindow&&earlier.length<=1&&
     earlier.every(j=>j.completed<=last.created&&recoverable.has(reason(j)));
 }
 // Use the constrained response for ordinary Grok validation failures too.
 // An overnight batch may already have used its free-form correction.
 if(last.provider==='grok'&&existing.length<=2&&
    existing.every(j=>j.sealed_response===1&&recoverable.has(reason(j))))return true;
 if(reason(last)!=='winner_mismatch')return false;
 // Older bowl reviews may have one overnight abstention before the two
 // contradictory scores. A pass on current evidence always stays final.
 const pass=earlier.filter(j=>reason(j)==='pass');
 return earlier.length-pass.length<=1&&earlier.every(j=>recoverable.has(reason(j))||
   (pass.length===1&&reason(j)==='pass'&&j.spend_day===plus(day,-1)&&!j.job_key.includes(':score')&&hasBowlForm(f)));
}
function eligibility(existing,f,day,today,now){
 if(!existing.length)return 'standard';
 if(existing.some(j=>j.job_key.endsWith(grokSingleSuffix)))return;
 if(allowSingle(existing,f,day,today,now))return 'single';
 if(existing.some(j=>j.job_key.endsWith(singleSuffix)))return;
 if(existing.length===1&&meteredFailure(existing[0]))return 'standard';
 if(existing.length>2||existing.some(j=>j.state!=='published'||parse(j.accepted).some(p=>p.fixtureId===f.id)))return;
 const reasons=existing.map(j=>parse(j.rejected).find(r=>r.fixtureId===f.id)?.reason);
 if(existing.length===1&&recoverable.has(reasons[0]))return 'repair';
 // A pass on the old evidence is not a validation attempt on the new
 // season results. Allow the usual single score correction if the first
 // new answer contradicted itself. Never infer a winner from that answer.
 if(day===today&&existing.length===2&&hasBowlForm(f)&&
    existing.some((j,i)=>j.spend_day===plus(day,-1)&&!j.job_key.includes(':score')&&reasons[i]==='pass')&&
    existing.some((j,i)=>j.spend_day===today&&j.job_key.endsWith(':score')&&reasons[i]==='winner_mismatch'))return 'repair';
 // One game-day score forecast with a different prompt. Only completed
 // overnight receipts qualify. Never retry a timeout or a prior score pass.
 if(day!==today||existing.some(j=>j.spend_day!==plus(day,-1)||j.job_key.includes(':score')))return;
 if(existing.length===2&&existing.every(j=>j.provider==='muse')&&reasons.every(r=>recoverable.has(r))&&
    reasons.includes('incomplete_response'))return 'review';
 if(hasBowlForm(f)&&reasons.includes('pass')&&reasons.every(r=>r==='pass'||recoverable.has(r)))return 'review';
}
// Reserve $3 for the 25 legacy calls made before migration (run 49815839767).
const pickBudget=now=>dayAt(now)==='2026-12-16'?600:900;
// Both the private balance and the serialized insert must charge the same amount.
// The signed collector verifies usage (including reasoning and cache writes).
// Only release headroom for a sealed, completed receipt matching the applicable
// price card. Keep every other reservation, including failures, at face value.
const pickRates={openai:[28,40],claude:[16,40],grok:[2,6],muse:[4,20],neon:[3.75,15]};
const field=name=>"json_extract(receipt,'$."+name+"')";
const positiveInt=name=>"json_type(receipt,'$."+name+"')='integer' AND "+field(name)+">0";
function verifiedPrice(input,output){
 return "CASE provider "+Object.entries(pickRates).map(([p,[i,o]])=>
   "WHEN '"+p+"' THEN CAST(("+field(input)+"*"+Math.round(i*4)+"+3)/4 AS INTEGER)+"+field(output)+"*"+o
 ).join(' ')+" END";
}
const reservedMicros=`CASE WHEN kind='picks' AND state='published' AND spend_day >= '2026-12-17'
 AND completed BETWEEN created AND ${Date.parse('2027-01-15T19:01:46Z')} AND length(sealed)>0 AND json_valid(receipt)
 THEN CASE WHEN ${field('provider')}=provider AND ${field('requestSha256')}=request_hash
 AND ${field('model')}=CASE provider ${anchors.map(p=>"WHEN '"+p+"' THEN '"+models[p]+"'").join(' ')} END
 AND length(${field('receiptSha256')})=64 AND length(${field('providerResponseId')})>0
 AND json_type(receipt,'$.usage')='object'
 AND ${['inputTokens','outputTokens','maxInputTokens','maxOutputTokens','costMicros','maxCostMicros'].map(positiveInt).join(' AND ')}
 AND ${field('inputTokens')}<=${field('maxInputTokens')} AND ${field('outputTokens')}<=${field('maxOutputTokens')}
 AND ${field('costMicros')}=${verifiedPrice('inputTokens','outputTokens')}
 AND ${field('maxCostMicros')}=${verifiedPrice('maxInputTokens','maxOutputTokens')}
 AND ${field('maxCostMicros')}<=max_cents*10000 THEN ${field('costMicros')} ELSE max_cents*10000 END
 ELSE max_cents*10000 END`;
// Round the aggregate up once, so partial cents never become spendable.
const reservedCents=`CAST((COALESCE(SUM(${reservedMicros}),0)+9999)/10000 AS INTEGER)`;
async function state(db,day,now){
 const [board,a,cost,unsettled]=await Promise.all([readBoard(db,day,true),astra(db,day,true),
 q(db,"SELECT "+reservedCents+" AS total FROM desk_auto_jobs WHERE spend_day=? AND kind='picks'",dayAt(now)).first(),
 all(db,"SELECT day FROM desk_auto_jobs WHERE kind='astra' AND state='published' AND day>=? AND json_array_length(result,'$.positions')+coalesce(json_array_length(result,'$.watchlist'),0)+coalesce((SELECT json_extract(t.snapshot,'$.scanFills') FROM desk_trade_books t WHERE t.day=desk_auto_jobs.day),0)>json_array_length(results) ORDER BY day DESC",plus(dayAt(now),-30))]);
 const byAnchor=()=>Object.fromEntries(anchors.map(p=>[p,[]]));
 const available=byAnchor(),scoreOnly=byAnchor(),single=byAnchor(),today=dayAt(now);
 for(const f of board.fixtures){
   if(!(f.state==='scheduled'&&hex(f.identitySignature)&&f.facts?.length>=2&&f.sources?.length&&Date.parse(f.observedAt)>now-1800000&&Date.parse(f.startsAt)>now+120000))continue;
   for(const p of anchors){
     if(embedded(day,f.id,p))continue;
     const mode=eligibility(attempts(board.claims,p,f.id),f,day,today,now);
     if(!mode)continue;
     available[p].push(f.id);
     if(mode==='single')single[p].push(f.id);
     else if(mode==='review'||mode==='repair'&&p==='muse'||f.collegeEvidence)scoreOnly[p].push(f.id);
   }
 }
 return {ok:true,...omit(board,['claims','hold']),available,scoreOnly,single,repair:board.claims.filter(j=>j.state==='published'||meteredFailure(j)).map(j=>j.job_key),remainingPickCents:Math.max(0,pickBudget(now)-cost.total),astraState:a.state,astraCode:a.code,edition:a.edition,results:a.results,unsettled:unsettled.map(x=>x.day)};
}
async function slate(db,b,now,secret){
 const {day,fixtures,finals,reports}=b;
 if(!Array.isArray(fixtures)||fixtures.length>550||!Array.isArray(finals)||!Array.isArray(reports)||reports.length>10)return fail('invalid_slate');
 const previous=await dayRow(db,day),map=new Map(parse(previous?.fixtures??'[]').map(f=>[f.id,f])),settled=new Map(parse(previous?.finals??'[]').map(f=>[f.fixtureId,f]));
 for(const f of fixtures){
  if(!id(f.id)||f.id!==f.fixtureId||!hex(f.identitySha256)||!url(f.source)||![f.away,f.home,f.awayCode,f.homeCode].every(v=>safe(v,128))||
   !Number.isFinite(Date.parse(f.startsAt))||dayAt(Date.parse(f.startsAt))!==day||f.homeCode===f.awayCode)return fail('invalid_fixture');
  const identity=stringify(['watchthedesk:espn:v1',f.fixtureId,f.league,f.sourceFixtureId,f.espnEventId,f.awayTeamId,f.homeTeamId,f.awayCode,f.homeCode,Date.parse(f.startsAt),f.order]);
  if(sha(identity)!==f.identitySha256||f.identitySignature&&createHmac('sha256',secret).update(identity).digest('hex')!==f.identitySignature)return fail('fixture_changed');
  const prev=map.get(f.id);
  if(prev&&(prev.identitySha256!==f.identitySha256||prev.identitySignature&&f.identitySignature!==prev.identitySignature))return fail('fixture_changed');
  if(!prev||Date.parse(f.observedAt)>=Date.parse(prev.observedAt)) map.set(f.id,f);
 }
 for(const r of finals){
  const f=map.get(r.fixtureId);
  if(!f||f.state!=='final'||Date.parse(f.startsAt)>=now||!f.identitySignature||f.identitySha256!==r.identitySha256||r.away!==f.awayCode||r.home!==f.homeCode||
  ![r.awayScore,r.homeScore].every(x=>Number.isInteger(x)&&x>=0&&x<=240)||!url(r.source))return fail('invalid_final');
  if(!settled.has(r.fixtureId))settled.set(r.fixtureId,r);
 }
 const inserted=await q(db,'INSERT INTO desk_auto_days(day,fixtures,finals,reports,updated) VALUES(?,?,?,?,?) ON CONFLICT(day) DO UPDATE SET fixtures=excluded.fixtures,finals=excluded.finals,reports=excluded.reports,updated=excluded.updated WHERE desk_auto_days.updated=? RETURNING day',day,stringify([...map.values()]),stringify([...settled.values()]),stringify(reports),now,previous?.updated??-1).first();
 return inserted?ok:fail('slate_changed');
}
async function claim(db,b,now){
 const {kind,day,provider,slots,maxCents,key,requestSha256}=b,sim=kind==='astra',today=dayAt(now);
 let overlaps=0;
 if(!hex(requestSha256)||!Array.isArray(slots)||!Number.isSafeInteger(maxCents)||maxCents<1||maxCents>(sim?100:900)||!safe(key,180))return fail('invalid_claim');
 if(sim){
   if(key!=='astra:'+today||day!==today||provider!=='astra'||slots.length||Number(hour.format(now))<6||Number(hour.format(now))>=20)return fail('locked');
 }else{
   if(kind!=='picks'||!anchors.includes(provider)||!key.startsWith('picks:'+day+':'+provider+':')||!slots.length||slots.length>(provider==='grok'?2:4)||slots.some(x=>!id(x))||new Set(slots).size!==slots.length)return fail('invalid_claim');
   if(day!==today&&!(day===plus(today,1)&&Number(hour.format(now))>=19))return fail('locked');
   const [current,sl]=await Promise.all([jobs(db,day),dayRow(db,day)]);
   const fixtures=parse(sl?.fixtures??'[]');
   for(const slot of slots){
    const f=fixtures.find(g=>g.id===slot);
    if(!f||f.state!=='scheduled'||!f.sources?.length||!(f.facts?.length>=2)||!hex(f.identitySignature)||!(Date.parse(f.startsAt)>now+120000)||!(Date.parse(f.observedAt)>now-1800000))return fail('ineligible');
    const prior=attempts(current,provider,slot),mode=eligibility(prior,f,day,today,now);
    if(embedded(day,slot,provider)||!mode||mode==='review'&&(!key.endsWith(':score')||prior.some(j=>j.request_hash===requestSha256)))return fail('duplicate');
    if(mode==='single'){
      const suffix=provider==='grok'?grokSingleSuffix:singleSuffix;
      if(slots.length!==1||key!=='picks:'+day+':'+provider+':'+sha(stringify([day,provider,slots]))+suffix||
         prior.some(j=>j.request_hash===requestSha256))return fail('duplicate');
    }else if(key.includes(singleSuffix))return fail('ineligible');
    if(f.collegeEvidence&&!key.includes(':score'))return fail('ineligible');
    if(prior.some(meteredFailure)&&maxCents<4)return fail('insufficient_reservation');
    overlaps+=prior.length;
   }
 }
 // Eligible previous attempts are terminal and jobs are append-only. Compare
 // the exact number of prior slot matches inside the serialized budget claim.
 // Any racing insert (even in a different batch) adds at least one match.
 const cap=sim?100:pickBudget(now),slotJSON=stringify(slots);
 const r=await q(db,"INSERT OR IGNORE INTO desk_auto_jobs(job_key,day,spend_day,kind,provider,slots,request_hash,max_cents,created,state) SELECT ?,?,?,?,?,?,?,?,?,'claimed' WHERE (SELECT "+reservedCents+" FROM desk_auto_jobs WHERE spend_day=? AND kind=?)+?<=? AND (SELECT COUNT(*) FROM desk_auto_jobs j, json_each(j.slots) old, json_each(?) fresh WHERE j.day=? AND j.provider=? AND old.value=fresh.value)=? RETURNING job_key",key,day,today,kind,provider,slotJSON,requestSha256,maxCents,now,today,kind,maxCents,cap,slotJSON,day,provider,overlaps).first();
 if(r)return {ok:true,claimed:true};
 const old=await q(db,'SELECT job_key FROM desk_auto_jobs WHERE job_key=?',key).first();return fail(old?'duplicate':'budget');
}
function validEdition(e,day,now){
 if(!e||e.day!==day||e.bankroll!==100||e.model!==models.astra||!safe(e.summary,450)||!Array.isArray(e.positions)||
    !Number.isFinite(Date.parse(e.capturedAt))||Date.parse(e.capturedAt)>now+30000||Date.parse(e.capturedAt)<now-600000||
    !Number.isFinite(Date.parse(e.publishedAt))||Date.parse(e.publishedAt)>now+30000||!e.coverage)return false;
 const watch=e.watchlist??[];
 if(!Array.isArray(watch)||watch.length>5||watch.some(p=>!/^pm:\d+$/.test(p.marketId)||!/^\d{1,100}$/.test(p.tokenId)))return false;
 if(e.riskPolicy!=null||day>='2026-12-17'){
   if(!validOpeningRisk(e)||watch.some(p=>p.stake>10))return false;
 }
 if(e.decision==='pass')return !e.positions.length&&!watch.length&&e.cash===100;
 return e.decision==='allocate'&&e.positions.length>=(e.riskPolicy?1:2)&&e.positions.length<=4&&new Set([...e.positions,...watch].map(p=>p.fixtureId)).size===e.positions.length+watch.length&&
  e.positions.reduce((v,p)=>v+p.stake,e.riskPolicy?e.cash:0)===100&&[...e.positions,...watch].every(p=>id(p.fixtureId)&&['h2h','spreads','player_prop'].includes(p.kind)&&safe(p.selection,230)&&safe(p.reason)&&safe(p.risk)&&p.result==null&&url(p.sourceUrl)&&
    Date.parse(p.startsAt)>now&&Date.parse(p.sourceSeenAt)<=now+30000&&Date.parse(p.sourceSeenAt)>Date.parse(e.capturedAt)-360000&&Number.isInteger(p.stake)&&p.stake>0&&Number.isFinite(p.decimalPrice)&&p.decimalPrice>1&&Number.isFinite(p.probability)&&p.probability>0&&p.probability<1);
}
async function finish(db,b,now,secret,onAstraPublished){
 const {kind,day,provider,key,receipt:r}=b;
 const j=await q(db,'SELECT job_key,state,kind,provider,day,request_hash,slots,receipt,max_cents,created FROM desk_auto_jobs WHERE job_key=?',key).first();
 if(!j||j.day!==day||j.provider!==provider||j.kind!==kind)return fail('unknown_job');
 if(j.state==='published'&&parse(j.receipt).receiptSha256===r?.receiptSha256)return ok;
 if(j.state!=='claimed'||j.created<now-receiptWindow||!r||r.costMicros<0||r.model!==models[provider]||r.requestSha256!==j.request_hash||!hex(r.receiptSha256)||
    !safe(r.providerResponseId,256)||!Number.isSafeInteger(r.costMicros)||r.costMicros>j.max_cents*10000||typeof b.rawBase64!=='string')return fail('invalid_receipt');
 const bytes=Buffer.from(b.rawBase64,'base64');if(bytes.length>524288||sha(bytes)!==r.receiptSha256)return fail('receipt_mismatch');
 const sim=kind==='astra',accepted=sim?[]:b.accepted,rejected=sim?[]:b.rejected;
 if(sim){
   if(!validEdition(b.edition,day,now))return fail('invalid_edition');
 }else{
   const fixtures=parse((await dayRow(db,day)).fixtures),slots=parse(j.slots);
   if(!Array.isArray(accepted)||!Array.isArray(rejected))return fail('invalid_rows');
   const ids=[...accepted,...rejected].map(x=>x.fixtureId);
   if(ids.length!==slots.length||new Set(ids).size!==slots.length||ids.some(x=>!slots.includes(x)))return fail('slot_mismatch');
   for(const p of accepted){
    const f=fixtures.find(x=>x.id===p.fixtureId);
    if(!f||f.state!=='scheduled'||!p.sources?.length||p.anchor!==provider||p.model!==r.model||p.receiptSha256!==r.receiptSha256||p.away!==f.awayCode||p.home!==f.homeCode||
       ![p.awayScore,p.homeScore].every(v=>Number.isInteger(v)&&v>=0&&v<=240)||p.awayScore===p.homeScore||
       p.winner!==(p.awayScore>p.homeScore?p.away:p.home)||!safe(p.reason)||!safe(p.counterpoint)||!p.sources?.every(url)||!validForecast(p,f)||!validEstimates(p)||
       !(Date.parse(p.receivedAt)<=now+30000&&Date.parse(p.receivedAt)>=j.created-30000&&Date.parse(f.startsAt)>now&&Date.parse(p.receivedAt)<Date.parse(f.startsAt)))return fail('invalid_pick');
    if(key.includes(':score')&&(p.call?.kind!=='straight_up'||!p.winnerProbability||p.condition||p.propEstimate||
       !f.facts?.every((v,i)=>p.inputFacts?.[i]===v)||!f.sources?.every(source=>p.sources.includes(source))))return fail('invalid_pick');
   }
 }
 const updated=await q(db,"UPDATE desk_auto_jobs SET accepted=?,rejected=?,receipt=?,sealed=?,result=?,completed=?,state='published' WHERE job_key=? AND state='claimed' RETURNING job_key",
 stringify(accepted),stringify(rejected),stringify(r),seal(bytes,secret,key),sim?stringify(b.edition):null,now,key).first();
 if(updated&&sim&&onAstraPublished){
   // Only the signed, first publication can wake the trading ledger. The
   // runner can recover an opening without replaying a successful receipt.
   const deferred=()=>console.warn('Opening ledger deferred');
   try{Promise.resolve(onAstraPublished(day)).catch(deferred);}catch{deferred();}
 }
 return updated?ok:fail('already_finished');
}
async function settle(db,b,now){
 const current=await q(db,"SELECT result,results,job_key FROM desk_auto_jobs WHERE day=? AND kind='astra' AND state='published'",b.day).first();
 if(!current||!Array.isArray(b.results))return fail('missing_edition');
 const e=parse(current.result),positions=[...e.positions,...(e.watchlist||[]),...await funded(db,b.day)],results=parse(current.results);
 const originalCount=results.length;
 for(const row of b.results){
   const p=positions.find(x=>x.fixtureId===row.fixtureId&&x.marketId===row.marketId);
   if(!p||!(Date.parse(p.startsAt)<now)||!['win','loss','push','void'].includes(row.result)||!(url(row.source)||/^https:\/\/data-api\.polymarket\.com\/v2\/resolutions\?condition=0x[a-f0-9]{64}$/i.test(row.source)))return fail('invalid_settlement');
   const prior=results.find(x=>x.marketId===row.marketId&&x.fixtureId===row.fixtureId);
   if(prior&&prior.result!==row.result)return fail('conflicting_result');
   if(!prior)results.push(row);
 }
 if(results.length===originalCount)return ok;
 const saved=await q(db,'UPDATE desk_auto_jobs SET results=? WHERE job_key=? AND results=? RETURNING job_key',stringify(results),current.job_key,current.results).first();
 if(!saved)return fail('changed');
 // Make this slate eligible on the next poll or heartbeat, including older
 // games. An in-flight writer retains its lease and normal retry deadline.
 await q(db,'UPDATE desk_trade_books SET next_check=0 WHERE day=? AND lease IS NULL',b.day).run()
   .catch(()=>console.warn('Settlement saved, refresh deferred'));
 return ok;
}
// Store price decisions separately in the picks job's previously unused result
// field. Compare-and-swap preserves filled slots and every original receipt.
async function paper(db,b,now,grading=false){
 const records=grading?b.results:b.quotes;
 if(!Array.isArray(records)||records.length>550||records.some(x=>!x||!id(x.fixtureId)))return fail('invalid_paper');
 const key=x=>grading?[x.fixtureId,x.marketId,x.tokenId,x.side].join('|'):x.fixtureId;
 const incoming=new Map(records.map(x=>[key(x),x]));
 if(incoming.size!==records.length)return fail('duplicate_paper');
 const [day,claims]=await Promise.all([dayRow(db,b.day),jobs(db,b.day)]);
 const fixtures=new Map(parse(day?.fixtures??'[]').map(f=>[f.id,f]));
 const updates=[];let picks=0,passes=0,graded=0;
 for(const job of claims){
  if(job.state!=='published')continue;
  const tickets=parse(job.result??'{}');let dirty=false;
  for(const p of parse(job.accepted)){
   const old=Object.hasOwn(tickets,p.fixtureId)?tickets[p.fixtureId]:null;
   if(grading){
    if(old?.category!=='prop'||old.decision!=='pick'||!(Date.parse(old.startsAt)<now))continue;
    const x=incoming.get(key(old));if(!x)continue;
    if(!['win','loss','void'].includes(x.outcome)||!(x.source===old.contractUrl||/^https:\/\/data-api\.polymarket\.com\/v2\/resolutions\?condition=0x[a-f0-9]{64}$/i.test(x.source)))return fail('invalid_paper_grade');
    if(old.outcome&&old.outcome!==x.outcome)return fail('conflicting_result');
    if(!old.outcome){Object.assign(old,{outcome:x.outcome,gradedAt:new Date(now).toISOString(),resultSource:x.source});dirty=true;graded++}
   }else if(!old){
    const t=paperDecision(p,fixtures.get(p.fixtureId),incoming.get(p.fixtureId),now);
    if(t){
     Object.defineProperty(tickets,p.fixtureId,{value:t,enumerable:true});
     dirty=true;if(t.decision==='pass')passes++;else picks++;
    }
   }
  }
  if(dirty)updates.push(q(db,"UPDATE desk_auto_jobs SET result=? WHERE job_key=? AND kind='picks' AND state='published' AND result IS ?",stringify(tickets),job.job_key,job.result??null));
 }
 for(let i=0;i<updates.length;i+=40){
  const results=await db.batch(updates.slice(i,i+40));
  if(results.some(r=>r.meta?.changes!==1))return fail('paper_changed');
 }
 return {ok:true,picks,passes,graded};
}
async function pendingPaper(db,today,now){
 const rows=await all(db,`SELECT DISTINCT j.day,t.value->>'fixtureId' fixtureId,t.value->>'marketId' marketId,t.value->>'tokenId' tokenId,
  t.value->>'side' side,t.value->>'player' player,t.value->>'metric' metric,t.value->>'line' line,t.value->>'startsAt' startsAt,
  t.value->>'question' question,t.value->>'contractUrl' contractUrl FROM desk_auto_jobs j,json_each(j.result) t
  WHERE j.kind='picks' AND j.state='published' AND j.day BETWEEN ? AND ? AND t.value->>'category'='prop'
  AND t.value->>'outcome' IS NULL AND t.value->>'startsAt'<? ORDER BY j.day DESC LIMIT 400`,plus(today,-30),today,new Date(now).toISOString());
 return {ok:true,positions:rows};
}
export function autopilotRoute(request,env,now=Date.now(),onAstraPublished){
 const u=new URL(request.url);if(!u.pathname.startsWith(prefix))return;
 const action=u.pathname.slice(prefix.length),db=env.DB,secret=env.DESK_AUTOPILOT_SIGNING_KEY;
 return (async()=>{
  const today=dayAt(now),day=u.searchParams.get('day')||today;
  if(!db)return reply(fail('storage_unavailable'),503);
  const valid=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&d>=plus(today,-90)&&d<=plus(today,2)&&plus(d,0)===d;
  if(request.method==='GET'&&valid(day)){
    if(action==='agent-rankings'&&!u.search)return reply(await agentRankings(db,today,now));
    if(action==='forecast-record')return reply(await forecastRecord(db,today,plus(today,-27),now));
    if(action==='board')return reply(await readBoard(db,day));
    if(action==='astra'){
     const archive=(await all(db,"SELECT day FROM desk_auto_jobs WHERE state='published' AND kind='astra' AND day<=? ORDER BY day DESC LIMIT 90",today)).map(r=>r.day);
     return reply({...await astra(db,day),archive});
    }
  }
  if(request.method!=='POST'||!['state','slate','claim','finish','fail','settle','hold','paper','pending-paper','grade-paper'].includes(action)||u.search)return reply(fail('not_found'),404);
  const ts=request.headers.get('x-desk-time'),sig=request.headers.get('x-desk-signature');
  if(!hex(sig)||!/^\d{13}$/.test(ts)||Math.abs(Number(ts)-now)>120000||typeof secret!=='string'||secret.length<32)return reply(fail('unauthorized'),403);
  if(!request.headers.get('content-type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>1600000)return reply(fail('invalid_body'),400);
  const raw=await request.text();if(raw.length>1600000)return reply(fail('invalid_body'),413);
  const mac=createHmac('sha256',secret).update(ts+'\n'+action+'\n'+raw).digest();
  if(!timingSafeEqual(mac,Buffer.from(sig,'hex')))return reply(fail('unauthorized'),403);
  const b=parse(raw);if(!valid(b.day))return reply(fail('invalid_day'),400);
  if(action==='pending-paper')return reply(await pendingPaper(db,today,now));
  if(action==='paper'||action==='grade-paper')return reply(await paper(db,b,now,action==='grade-paper'));
  if(action==='state')return reply(await state(db,b.day,now));
  if(action==='slate')return reply(b.day<plus(today,-1)?fail('invalid_day'):await slate(db,b,now,secret));
  if(action==='claim')return reply(await claim(db,b,now));
  if(action==='finish')return reply(await finish(db,b,now,secret,onAstraPublished));
  if(action==='settle')return reply(await settle(db,b,now));
  if(action==='hold'){
    await q(db,'INSERT INTO desk_auto_days(day,hold_code,updated) VALUES(?,?,?) ON CONFLICT(day) DO UPDATE SET hold_code=excluded.hold_code',b.day,code(b.code),now).run();return reply(ok);
  }
  return reply(await q(db,"UPDATE desk_auto_jobs SET state='failed',code=?,completed=? WHERE job_key=? AND day=? AND provider=? AND kind=? AND state='claimed' RETURNING job_key",code(b.code),now,b.key,b.day,b.provider,b.kind).first()?ok:fail('unknown_job'));
 })().catch(()=>reply(fail('storage_unavailable'),503));
}

