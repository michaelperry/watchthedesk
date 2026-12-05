import {ANCHORS,analyze,snapshot,validOptions} from '../lib/desk-scenario.mjs';
import {protectCredential,unprotectCredential,compactResult} from './scenario-production.mjs';
const PATH='/api/desk-scenario',UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const q=(DB,sql,...args)=>DB.prepare(sql).bind(...args);
const json=(d,status=200,headers={})=>Response.json(d,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...headers}});
const hash=async s=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))).toString('hex');
const COOKIE='desk_scenario_browser';
const unlimitedTestingUntil=(env,now)=>{const until=Date.parse(env.DESK_SCENARIO_UNLIMITED_UNTIL||'');return Number.isFinite(until)&&now<until?new Date(until).toISOString():null;};
function cookie(request){return request.headers.get('cookie')?.match(/(?:^|; )desk_scenario_browser=([a-f0-9]{64})(?:;|$)/)?.[1]||null}
function sameOrigin(request){return request.headers.get('origin')===new URL(request.url).origin&&request.headers.get('sec-fetch-site')!=='cross-site'&&request.headers.get('content-type')==='application/json'}
async function body(request,max=1500){const bytes=await request.arrayBuffer();if(bytes.byteLength>max)throw Error('size');return JSON.parse(new TextDecoder().decode(bytes))}
export function publicRun(row,results=[]){return {id:row.id,createdAt:new Date(row.created).toISOString(),options:JSON.parse(row.options),status:row.active?'analyzing':'completed',results,shareId:row.share_id||null,source:'live-api',ready:!!row.packet,pilot:true}}
async function storedKeys(env){const row=await q(env.DB,'SELECT encrypted FROM desk_public_config WHERE id=?','providers').first();return row?JSON.parse(await unprotectCredential(row.encrypted,env.DESK_SCENARIO_TOKEN_KEY,'desk-provider-runtime')):null}
async function collect(DB,row,now){
 const slots=await q(DB,'SELECT anchor,state,result,started FROM desk_public_ballots WHERE run_id=?',row.id).all();
 const results=[];
 for(const s of slots.results||[]){
  if(s.result)results.push(JSON.parse(s.result));
  else if(s.state==='running'&&now-s.started>150000){const r={id:s.anchor,status:'error',code:'interrupted',message:'This analysis did not complete. No automatic paid retry was sent.',completedAt:new Date(now).toISOString()};await q(DB,"UPDATE desk_public_ballots SET state='done',result=? WHERE run_id=? AND anchor=? AND state='running'",JSON.stringify(r),row.id,s.anchor).run();results.push(r)}
 }
 if(results.length===5&&row.active){await q(DB,'UPDATE desk_public_runs SET active=0 WHERE id=?',row.id).run();row.active=0}
 return publicRun(row,results);
}
async function bootstrap(request,env,now){
 if(request.method!=='POST')return json({error:'Not found'},404);
 if(!env.DESK_SCENARIO_PROVISION_TOKEN||now>Number(env.DESK_SCENARIO_PROVISION_EXPIRES)||request.headers.get('authorization')!==`Bearer ${env.DESK_SCENARIO_PROVISION_TOKEN}`)return json({error:'Not authorized'},403);
 let b;try{b=await body(request,20000)}catch{return json({error:'Invalid provisioning payload'},400)}
 const values={};for(const a of ANCHORS){if(typeof b[a.key]!=='string'||b[a.key].length<10||b[a.key].length>4000)return json({error:'Incomplete provider configuration'},400);values[a.key]=b[a.key];if(b[a.modelKey])values[a.modelKey]=String(b[a.modelKey]).slice(0,100)}
 const encrypted=await protectCredential(JSON.stringify(values),env.DESK_SCENARIO_TOKEN_KEY,'desk-provider-runtime');
 try{await q(env.DB,'INSERT INTO desk_public_config(id,encrypted,created) VALUES(?,?,?)','providers',encrypted,now).run()}catch{return json({error:'Provider configuration already provisioned'},409)}
 return json({configured:true,providers:ANCHORS.map(a=>a.id)});
}
async function refreshEvidence(request,env,now){
 if(request.method!=='POST'||!env.DESK_EVIDENCE_SYNC_TOKEN||request.headers.get('authorization')!==`Bearer ${env.DESK_EVIDENCE_SYNC_TOKEN}`)return json({error:'Not authorized'},403);
 let b;try{b=await body(request,900000)}catch{return json({error:'Invalid evidence refresh'},400)}
 if(!Array.isArray(b.evidence)||b.evidence.length<1||b.evidence.length>500||Math.abs(Date.parse(b.capturedAt)-now)>300000||!Number.isFinite(Date.parse(b.capturedAt)))return json({error:'Invalid evidence capture'},400);
 const evidence=b.evidence.filter(e=>['nba','nfl','nhl'].includes(e.league)&&Number.isFinite(Date.parse(e.date))&&Date.parse(e.date)>now&&Date.parse(e.date)<=now+8*86400000&&Number.isFinite(Date.parse(e.observedAt))&&Math.abs(now-Date.parse(e.observedAt))<=300000&&typeof e.name==='string'&&Array.isArray(e.teams)&&e.teams.length===2&&e.teams.every(t=>typeof t.name==='string'&&t.name.length<120)&&(()=>{try{const u=new URL(e.source);return u.protocol==='https:'&&(u.hostname==='www.espn.com'||u.hostname==='site.api.espn.com')}catch{return false}})());
 if(!evidence.length)return json({error:'No valid future fixture evidence'},400);
 const encrypted=await protectCredential(JSON.stringify({capturedAt:b.capturedAt,evidence}),env.DESK_SCENARIO_TOKEN_KEY,'desk-evidence-feed');
 await q(env.DB,'INSERT INTO desk_public_config(id,encrypted,created) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET encrypted=excluded.encrypted,created=excluded.created','evidence',encrypted,now).run();
 return json({updated:true,records:evidence.length});
}
async function currentEvidence(env,now){
 const row=await q(env.DB,'SELECT encrypted,created FROM desk_public_config WHERE id=?','evidence').first();
 if(!row||now-row.created>45*60000||row.created>now+30000)return undefined;
 return JSON.parse(await unprotectCredential(row.encrypted,env.DESK_SCENARIO_TOKEN_KEY,'desk-evidence-feed')).evidence;
}
export function scenarioPublicRoute(request,env,get=fetch,now=Date.now(),services={analyze,snapshot}){
 const url=new URL(request.url);if(!url.pathname.startsWith(PATH))return;
 return (async()=>{
  if(!env.DB||!env.DESK_SCENARIO_TOKEN_KEY)return json({mode:'public',connected:false,error:'The analysis service is being connected.'},503);
  const testingUntil=unlimitedTestingUntil(env,now);
  if(url.pathname===PATH+'/evidence')return refreshEvidence(request,env,now);
  if(url.pathname===PATH+'/provision')return bootstrap(request,env,now);
  if(![PATH,PATH+'/analyze',PATH+'/share'].includes(url.pathname))return json({error:'Not found'},404);
  const rawCookie=cookie(request),session=rawCookie||Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('hex'),owner=await hash(session);
  const setCookie=rawCookie?{}:{'Set-Cookie':`${COOKIE}=${session}; Path=/api/desk-scenario; HttpOnly; Secure; SameSite=Strict; Max-Age=604800`};
  if(request.method==='GET'&&url.pathname===PATH+'/share'){
   const id=url.searchParams.get('id');if(!UUID.test(id||''))return json({error:'Invalid comparison'},400);
   const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE share_id=? AND active=0',id).first();if(!row)return json({error:'Comparison not found'},404);
   const run=await collect(env.DB,row,now);run.readOnly=true;delete run.shareId;return json(run);
  }
  if(request.method==='GET'&&url.pathname===PATH&&!url.searchParams.has('id')){
   const keys=await storedKeys(env),active=await q(env.DB,'SELECT id FROM desk_public_runs WHERE owner=? AND active=1',owner).first();
   return json({mode:'public',testing:testingUntil?{unlimited:true,until:testingUntil}:null,connected:!!keys&&env.DESK_SCENARIO_PUBLIC_ENABLED==='1',requiresSignIn:false,pilot:true,activeRun:active?.id||null,scope:'Pregame NBA, NFL and NHL team markets; player props excluded',anchors:ANCHORS.map(a=>({id:a.id,connected:!!keys?.[a.key]}))},200,setCookie);
  }
  if(!rawCookie)return json({error:'Open the Simulator first to establish this browser’s run session. No account is needed.'},400,setCookie);
  if(request.method==='GET'&&url.pathname===PATH){
   const id=url.searchParams.get('id');if(!UUID.test(id||''))return json({error:'Invalid run ID'},400);
   const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=?',id,owner).first();if(!row)return json({error:'Run not found'},404);
   return json(await collect(env.DB,row,now));
  }
  if(request.method!=='POST')return json({error:'Method not allowed'},405);
  if(!sameOrigin(request))return json({error:'Use the Simulator form on this site'},403);
  let b;try{b=await body(request)}catch{return json({error:'Invalid request'},400)}
  if(url.pathname===PATH+'/share'){
   if(!UUID.test(b.id||''))return json({error:'Invalid run ID'},400);
   const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=? AND active=0',b.id,owner).first();if(!row)return json({error:'Only a completed comparison from this browser can be shared'},404);
   const share=row.share_id||crypto.randomUUID();await q(env.DB,'UPDATE desk_public_runs SET share_id=? WHERE id=?',share,row.id).run();return json({url:`${url.origin}/?scenario=${encodeURIComponent(share)}#simulator`});
  }
  const keys=await storedKeys(env);if(!keys||env.DESK_SCENARIO_PUBLIC_ENABLED!=='1')return json({error:'The provider connections are being prepared. No model request was sent.'},503);
  if(url.pathname===PATH+'/analyze'){
   if(!UUID.test(b.id||'')||!ANCHORS.some(a=>a.id===b.anchor))return json({error:'Invalid analysis request'},400);
   const row=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=?',b.id,owner).first();if(!row)return json({error:'Run not found'},404);
   const existing=await q(env.DB,'SELECT state,result FROM desk_public_ballots WHERE run_id=? AND anchor=?',b.id,b.anchor).first();
   if(existing)return existing.result?json(JSON.parse(existing.result)):json({status:'analyzing'},202);
   if(!row.active||!row.packet)return json({error:'This run cannot start another analysis'},409);
   if(now-row.created>300000)return json({error:'The decision snapshot has expired. Start a new run for fresh data.'},409);
   try{await q(env.DB,"INSERT INTO desk_public_ballots(run_id,anchor,state,started) VALUES(?,?,'running',?)",b.id,b.anchor,now).run()}catch{return json({status:'analyzing'},202)}
   let result;
   try{result=await services.analyze(b.anchor,JSON.parse(row.options),{...keys,DESK_SCENARIO_INFERENCE_ENABLED:'1',DESK_SCENARIO_PILOT_MODE:'1'},get,JSON.parse(row.packet))}catch{result={id:b.anchor,status:'error',message:'Market data or provider response unavailable. No automatic paid retry was sent.',completedAt:new Date().toISOString()}}
   const safe=compactResult(result);
   // Preserve original receipts encrypted; only sanitized ballots leave the backend.
   const receipt=result.rawResponse?await protectCredential(JSON.stringify(result),env.DESK_SCENARIO_TOKEN_KEY,`receipt:${b.id}:${b.anchor}`):null;
   await q(env.DB,"UPDATE desk_public_ballots SET state='done',result=?,receipt=? WHERE run_id=? AND anchor=?",JSON.stringify(safe),receipt,b.id,b.anchor).run();
   await collect(env.DB,row,Date.now());return json(safe);
  }
  if(!validOptions(b)||!UUID.test(b.requestId||'')||!['all','nba','nfl','nhl'].includes(b.league)||!['All markets','Teams','Spreads','Totals'].includes(b.kind))return json({error:'Choose a bankroll and a supported team market'},400);
  const existing=await q(env.DB,'SELECT * FROM desk_public_runs WHERE id=? AND owner=?',b.requestId,owner).first();if(existing)return json(await collect(env.DB,existing,now));
  const active=await q(env.DB,'SELECT * FROM desk_public_runs WHERE active=1').first();if(active){
   await collect(env.DB,active,now);
   if(active.active&&now-active.created>330000){await q(env.DB,'UPDATE desk_public_runs SET active=0 WHERE id=?',active.id).run();active.active=0}
   if(active.active)return json({error:'Another comparison is running. Please try again shortly.',...(active.owner===owner?{runId:active.id}:{})},409);
  }
  const limit=Math.min(100,Math.max(1,Number(env.DESK_SCENARIO_DAILY_LIMIT)||5)),since=now-86400000;
  const options={stake:b.stake,hours:b.hours,league:b.league,kind:b.kind};
  const inserted=testingUntil?await q(env.DB,'INSERT INTO desk_public_runs(id,owner,created,active,options) VALUES(?,?,?,1,?) RETURNING id',b.requestId,owner,now,JSON.stringify(options)).first():await q(env.DB,`INSERT INTO desk_public_runs(id,owner,created,active,options) SELECT ?,?,?,1,? WHERE (SELECT COUNT(*) FROM desk_public_runs WHERE created>? AND COALESCE(json_extract(packet,'$.coverage.evidenceLinkedOutcomes'),0)>0)<? AND (SELECT COUNT(*) FROM desk_public_runs WHERE owner=? AND created>? AND COALESCE(json_extract(packet,'$.coverage.evidenceLinkedOutcomes'),0)>0)<6 AND (SELECT COUNT(*) FROM desk_public_runs WHERE owner=? AND created>?)<30 RETURNING id`,b.requestId,owner,now,JSON.stringify(options),since,limit,owner,now-3600000,owner,now-3600000).first();
  if(!inserted)return json({error:'The public pilot’s analysis limit has been reached. Please try again later.'},429);
  let packet;try{packet=await services.snapshot(options,get,{pilot:true,evidence:await currentEvidence(env,now)})}catch(e){const code=/^Data source returned HTTP \d{3}$/.test(e?.message)?e.message:['TimeoutError','AbortError'].includes(e?.name)?'source_timeout':e?.name||'source_unavailable';const host=['gamma-api.polymarket.com','clob.polymarket.com','site.api.espn.com'].includes(e?.sourceHost)?e.sourceHost:'market_source';console.error(JSON.stringify({event:'desk_scenario_market_failure',host,code}));await q(env.DB,'UPDATE desk_public_runs SET active=0 WHERE id=?',b.requestId).run();return json({error:`Current market data is unavailable (${host}: ${code}). No model request was sent.`},502)}
  await q(env.DB,'UPDATE desk_public_runs SET packet=? WHERE id=?',JSON.stringify(packet),b.requestId).run();
  return json({id:b.requestId,createdAt:new Date(now).toISOString(),options,status:'analyzing',results:[],pilot:true,source:'live-api',ready:true},202);
 })().catch(()=>json({mode:'public',connected:false,error:'The analysis service is temporarily unavailable. No success was assumed.'},503));
}
