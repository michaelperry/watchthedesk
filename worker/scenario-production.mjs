import {inflateRawSync} from 'node:zlib';
import {ANCHORS,validOptions} from '../lib/desk-scenario.mjs';
const REPO='michaelperry/watchthedesk',API='https://api.github.com',PATH='/api/desk-scenario';
const MAX_ZIP=8*1024*1024,MAX_JSON=2*1024*1024;
const SCHEMA='CREATE TABLE IF NOT EXISTS desk_scenario_runs (id TEXT PRIMARY KEY, owner TEXT NOT NULL, created INTEGER NOT NULL, active INTEGER NOT NULL DEFAULT 1, payload TEXT NOT NULL)';
const UNIQUE='CREATE UNIQUE INDEX IF NOT EXISTS desk_scenario_one_active ON desk_scenario_runs(active) WHERE active=1';
const CONNECTION_SCHEMA='CREATE TABLE IF NOT EXISTS desk_scenario_connection (owner TEXT PRIMARY KEY, encrypted TEXT NOT NULL, updated INTEGER NOT NULL)';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const statement=(DB,sql,...args)=>DB.prepare(sql).bind(...args);
export function ownerAccess(request,env){
 const id=request.headers.get('oai-authenticated-user-id'),email=request.headers.get('oai-authenticated-user-email');
 if(!id||!email)return {allowed:false,signIn:true};
 if(!env.DESK_SCENARIO_OWNER_EMAIL||email.toLowerCase()!==env.DESK_SCENARIO_OWNER_EMAIL.toLowerCase())return {allowed:false,signIn:false};
 return {allowed:true,id};
}
// The owner supplies a repository-only credential once. Encrypt it with a hosted secret;
// neither browser storage nor result records contain the credential.
export async function protectCredential(token,key,owner){
 const material=await crypto.subtle.importKey('raw',Buffer.from(key,'hex'),'AES-GCM',false,['encrypt']);
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(owner)},material,new TextEncoder().encode(token));
 return Buffer.concat([iv,Buffer.from(encrypted)]).toString('base64');
}
export async function unprotectCredential(value,key,owner){
 const b=Buffer.from(value,'base64'),material=await crypto.subtle.importKey('raw',Buffer.from(key,'hex'),'AES-GCM',false,['decrypt']);
 return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:new TextEncoder().encode(owner)},material,b.subarray(12)));
}
async function connection(request,env,access,get,now){
 if(!access.allowed)return reply({error:access.signIn?'Sign in to connect the Desk.':'Operator access required.'},access.signIn?401:403);
 if(request.method!=='POST')return reply({error:'Method not allowed'},405);
 if(request.headers.get('origin')!==new URL(request.url).origin||request.headers.get('sec-fetch-site')==='cross-site'||request.headers.get('content-type')!=='application/json')return reply({error:'Use the Desk connection form'},403);
 if(!env.DB||!/^[a-f0-9]{64}$/i.test(env.DESK_SCENARIO_TOKEN_KEY||''))return reply({error:'Secure connection storage is unavailable.'},503);
 let body;try{body=JSON.parse(new TextDecoder().decode(await bytes(request,1800)))}catch{return reply({error:'Invalid connection request'},400)}
 if(typeof body.token!=='string'||!/^github_pat_[A-Za-z0-9_]{20,1000}$/.test(body.token)||body.confirm!==true)return reply({error:'Use a fine-grained token for michaelperry/watchthedesk, with Actions read/write and Contents read.'},400);
 try{
  const e={...env,DESK_GITHUB_TOKEN:body.token};
  const repo=await (await api(e,`/repos/${REPO}`,{},get)).json();
  if(repo.full_name!==REPO)return reply({error:'The connection must be scoped to the Desk repository.'},403);
  const identity=await (await api(e,'/user',{},get)).json();
  if(identity.login!=='michaelperry')return reply({error:'Use the repository owner’s fine-grained connection.'},403);
  await api(e,`/repos/${REPO}/actions/workflows/desk-scenario.yml`,{},get);
  await env.DB.prepare(CONNECTION_SCHEMA).run();
  const encrypted=await protectCredential(body.token,env.DESK_SCENARIO_TOKEN_KEY,access.id);
  await statement(env.DB,'INSERT INTO desk_scenario_connection (owner,encrypted,updated) VALUES (?,?,?) ON CONFLICT(owner) DO UPDATE SET encrypted=excluded.encrypted,updated=excluded.updated',access.id,encrypted,now).run();
  return reply({connected:true,message:'The Desk is connected. Start a scenario when you are ready.'});
 }catch{return reply({error:'The connection could not be verified. Check its expiry, repository selection and Actions permissions.'},400)}
}
async function api(env,path,init={},get=fetch){
 const r=await get(API+path,{...init,cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(15000),headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'The-Desk-Scenario-Pilot',Authorization:`Bearer ${env.DESK_GITHUB_TOKEN}`,...init.headers}});
 if(r.status>=400){const e=new Error(`GitHub returned HTTP ${r.status}`);e.status=r.status;throw e}return r;
}
async function bytes(response,limit){
 const reader=response.body?.getReader();if(!reader)throw Error('Empty artifact');const chunks=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw Error('Artifact size limit')}chunks.push(value)}
 const out=new Uint8Array(size);let at=0;for(const chunk of chunks){out.set(chunk,at);at+=chunk.length}return out;
}
// Inspect the central directory; extract one allowlisted JSON member, never filesystem paths.
export function readResultZip(data,name){
 const b=Buffer.from(data);let end=-1;
 for(let i=b.length-22;i>=Math.max(0,b.length-65557);i--)if(b.readUInt32LE(i)===0x06054b50){end=i;break}
 if(end<0)throw Error('Invalid ZIP');const count=b.readUInt16LE(end+10);let at=b.readUInt32LE(end+16);
 if(count>12)throw Error('Too many artifact members');
 for(let i=0;i<count;i++){
  if(at+46>b.length||b.readUInt32LE(at)!==0x02014b50)throw Error('Invalid ZIP directory');
  const flags=b.readUInt16LE(at+8),method=b.readUInt16LE(at+10),compressed=b.readUInt32LE(at+20),size=b.readUInt32LE(at+24),n=b.readUInt16LE(at+28),extra=b.readUInt16LE(at+30),comment=b.readUInt16LE(at+32),offset=b.readUInt32LE(at+42),file=b.subarray(at+46,at+46+n).toString('utf8');at+=46+n+extra+comment;
  if(file!==name)continue;
  if(flags&1||size>MAX_JSON||compressed>MAX_JSON||![0,8].includes(method)||offset+30>b.length||b.readUInt32LE(offset)!==0x04034b50)throw Error('Unsupported ZIP member');
  const start=offset+30+b.readUInt16LE(offset+26)+b.readUInt16LE(offset+28);if(start+compressed>b.length)throw Error('Truncated ZIP');
  const payload=b.subarray(start,start+compressed),out=method===8?inflateRawSync(payload,{maxOutputLength:MAX_JSON}):payload;if(out.length!==size)throw Error('Wrong artifact size');
  return JSON.parse(out.toString('utf8'));
 }
 throw Error('Missing result member');
}
async function artifact(env,id,anchor,get){
 const r=await api(env,`/repos/${REPO}/actions/artifacts/${id}/zip`,{},get);
 if(r.status!==302)throw Error('Artifact redirect required');const url=new URL(r.headers.get('location'));
 if(url.protocol!=='https:'||!url.hostname.endsWith('.blob.core.windows.net'))throw Error('Unexpected artifact host');
 // Signed blob URL receives no GitHub credential.
 const download=await get(url.href,{redirect:'error',signal:AbortSignal.timeout(15000),cache:'no-store'});if(!download.ok)throw Error('Artifact download unavailable');
 return readResultZip(await bytes(download,MAX_ZIP),`${anchor}.json`);
}
export function compactResult(value){
 const {raw,rawResponse,originalText,...r}=value;
 if(r.packet){r.packet={...r.packet,quotes:r.packet.quotes.map(q=>({...q,book:{...q.book,asks:undefined}}))};}
 if(r.ballot){r.ballot={...r.ballot,plays:r.ballot.plays.map(p=>({...p,quote:{...p.quote,book:{...p.quote.book,asks:undefined}}}))};if(r.ballot.bestPick)r.ballot.bestPick={...r.ballot.bestPick,quote:{...r.ballot.bestPick.quote,book:{...r.ballot.bestPick.quote.book,asks:undefined}}};}
 return r;
}
async function save(DB,run){await statement(DB,'UPDATE desk_scenario_runs SET active=?,payload=? WHERE id=?',run.status==='completed'||run.status==='dispatch_failed'?0:1,JSON.stringify(run),run.id).run();}
async function refresh(env,run,get,now){
 const DB=env.DB;
 const claim=await statement(DB,'UPDATE desk_scenario_runs SET payload=payload WHERE id=? RETURNING id',run.id).first();if(!claim)return run;
 try{
  if(!run.githubRun){const d=await (await api(env,`/repos/${REPO}/actions/workflows/desk-scenario.yml/runs?event=workflow_dispatch&per_page=50`,{},get)).json();const found=d.workflow_runs?.find(x=>x.head_branch==='main'&&x.display_title?.endsWith(run.id));if(!found){run.checkedAt=now;await save(DB,run);return run}run.githubRun=found.id;run.url=found.html_url;}
  const info=await (await api(env,`/repos/${REPO}/actions/runs/${run.githubRun}`,{},get)).json();run.status=info.status==='completed'?'collecting':info.status;run.conclusion=info.conclusion;
  const list=await (await api(env,`/repos/${REPO}/actions/runs/${run.githubRun}/artifacts?per_page=30`,{},get)).json();
  for(const a of ANCHORS){if(run.results.some(r=>r.id===a.id))continue;const entry=list.artifacts?.find(x=>x.name===`desk-scenario-${a.id}`&&!x.expired);if(!entry)continue;
   const result=await artifact(env,entry.id,a.id,get);if(result.scenarioId!==run.id||result.id!==a.id)throw Error('Artifact identity mismatch');run.results.push(compactResult(result));
  }
  run.status=info.status==='completed'&&run.results.length<5&&info.conclusion==='success'&&now-Date.parse(info.updated_at||0)<120000?'collecting':info.status;run.error=null;
 }catch{run.error='Run refresh is temporarily unavailable. No additional model request was sent.';}
 run.checkedAt=now;await save(DB,run);return run;
}
export function scenarioProductionRoute(request,env,get=fetch,now=Date.now()){
 const url=new URL(request.url);if(url.pathname!==PATH&&url.pathname!==PATH+'/connection')return;
 return (async()=>{
  const access=ownerAccess(request,env);
  if(url.pathname===PATH+'/connection')return connection(request,env,access,get,now);
  if(env.DESK_SCENARIO_SUPERVISED==='1'&&request.method==='GET'&&!url.searchParams.has('id'))return reply({mode:'supervised',connected:false,pilot:true,workflowURL:'https://github.com/michaelperry/watchthedesk/actions/workflows/desk-scenario.yml',scope:'Pregame NBA, NFL and NHL team markets; props excluded'});
  if(access.allowed&&env.DB&&env.DESK_SCENARIO_TOKEN_KEY&&!env.DESK_GITHUB_TOKEN){
   await env.DB.prepare(CONNECTION_SCHEMA).run();
   const stored=await statement(env.DB,'SELECT encrypted FROM desk_scenario_connection WHERE owner=?',access.id).first();
   if(stored)env={...env,DESK_GITHUB_TOKEN:await unprotectCredential(stored.encrypted,env.DESK_SCENARIO_TOKEN_KEY,access.id)};
  }
  const configured=!!(env.DB&&env.DESK_GITHUB_TOKEN&&env.DESK_SCENARIO_PILOT_ENABLED==='1');
  const config={mode:'hosted',canConnect:access.allowed&&!!(env.DB&&env.DESK_SCENARIO_TOKEN_KEY),connected:access.allowed&&configured,configured,pilot:true,scope:'Pregame NBA, NFL and NHL team markets; player props excluded',requiresSignIn:access.signIn,signInURL:'/signin-with-chatgpt?return_to=%2F%23simulator'};
  if(request.method==='GET'&&!url.searchParams.has('id')){
   let activeRun=null;if(access.allowed&&configured){await env.DB.prepare(SCHEMA).run();const active=await statement(env.DB,'SELECT id FROM desk_scenario_runs WHERE owner=? AND active=1',access.id).first();activeRun=active?.id||null;}
   return reply({...config,activeRun,forbidden:!access.allowed&&!access.signIn});
  }
  if(!access.allowed)return reply({...config,error:access.signIn?'Sign in to run the private production pilot.':'This pilot is restricted to the Desk operator.'},access.signIn?401:403);
  if(!configured)return reply({...config,error:'The production pilot is waiting for its repository-scoped dispatch credential.'},503);
  const DB=env.DB;await DB.prepare(SCHEMA).run();await DB.prepare(UNIQUE).run();
  if(request.method==='GET'){
   const id=url.searchParams.get('id');if(!UUID.test(id||''))return reply({error:'Invalid run ID'},400);
   const row=await statement(DB,'SELECT payload FROM desk_scenario_runs WHERE id=? AND owner=?',id,access.id).first();if(!row)return reply({error:'Run not found'},404);
   let run=JSON.parse(row.payload);if(run.status!=='completed'&&now-(run.checkedAt||0)>6000)run=await refresh(env,run,get,now);return reply(run);
  }
  if(request.method!=='POST')return reply({error:'Method not allowed'},405);
  if(request.headers.get('origin')!==url.origin||request.headers.get('sec-fetch-site')==='cross-site'||request.headers.get('content-type')!=='application/json')return reply({error:'Use the same-origin Simulator form'},403);
  let b;try{b=JSON.parse(new TextDecoder().decode(await bytes(request,1200)))}catch{return reply({error:'Invalid scenario request'},400)}
  if(!validOptions(b)||!UUID.test(b.requestId||'')||!['all','nba','nfl','nhl'].includes(b.league)||!['All markets','Teams','Spreads','Totals'].includes(b.kind))return reply({error:'Choose a valid bankroll and a supported pilot market; player props are excluded.'},400);
  const existing=await statement(DB,'SELECT payload FROM desk_scenario_runs WHERE id=? AND owner=?',b.requestId,access.id).first();if(existing)return reply(JSON.parse(existing.payload));
  const active=await statement(DB,'SELECT payload FROM desk_scenario_runs WHERE active=1').first();if(active){const r=await refresh(env,JSON.parse(active.payload),get,now);if(r.status!=='completed'&&r.status!=='dispatch_failed')return reply({error:'A scenario is already running.',runId:r.id},409);}
  const day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
  const count=await statement(DB,'SELECT COUNT(*) AS n FROM desk_scenario_runs WHERE owner=? AND created>=?',access.id,Date.parse(day+'T00:00:00-08:00')).first();
  const limit=Math.min(20,Math.max(1,Number(env.DESK_SCENARIO_DAILY_LIMIT)||5));if(count.n>=limit)return reply({error:`The pilot’s ${limit}-run daily limit has been reached.`},429);
  const run={id:b.requestId,options:{stake:b.stake,hours:b.hours,league:b.league,kind:b.kind},pilot:true,createdAt:new Date(now).toISOString(),status:'queued',results:[],error:null};
  try{await statement(DB,'INSERT INTO desk_scenario_runs(id,owner,created,active,payload) VALUES(?,?,?,1,?)',run.id,access.id,now,JSON.stringify(run)).run()}catch{return reply({error:'A scenario was just started. Refresh its status before trying again.'},409)}
  try{
   const r=await api(env,`/repos/${REPO}/actions/workflows/desk-scenario.yml/dispatches`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ref:'main',inputs:{...Object.fromEntries(Object.entries(run.options).map(([k,v])=>[k,String(v)])),anchor:'all',client_id:run.id,generate:true,pilot:true}})},get);
   if(r.status!==204)throw Error('Unexpected dispatch result');
  }catch(e){
   if(e.status){run.status='dispatch_failed';run.error='GitHub did not accept the dispatch. Check the production credential.';await save(DB,run);return reply(run,502)}
   run.status='dispatch_uncertain';run.error='Dispatch acknowledgement was not received. Checking GitHub before any new request.';
  }
  await save(DB,run);return reply(run,202);
 })().catch(()=>reply({mode:'hosted',error:'Production scenario service is unavailable; no success was assumed.'},503));
}
