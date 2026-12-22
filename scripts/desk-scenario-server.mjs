import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {ANCHORS,validOptions} from '../lib/desk-scenario.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),repo='michaelperry/watchthedesk';
const nonce=crypto.randomUUID(),runs=new Map();
const port=Number(process.env.DESK_SCENARIO_PORT||8789);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid port');
const origin=`http://127.0.0.1:${port}`;
function gh(args,input){return new Promise((resolve,reject)=>{const child=spawn('gh',args,{cwd:root,stdio:['pipe','pipe','pipe'],env:process.env});let out='',error='';const timer=setTimeout(()=>child.kill(),45000);child.stdout.on('data',x=>{out+=x;if(out.length>2e6)child.kill()});child.stderr.on('data',x=>{error+=x});child.on('error',()=>{clearTimeout(timer);reject(Error('GitHub CLI is unavailable.'))});child.on('close',code=>{clearTimeout(timer);if(code===0)resolve(out);else reject(Error(/workflow|404/.test(error)?'The scenario workflow is not yet available on main. Merge the integration first.':'GitHub request failed. Check gh authentication and workflow access.'))});child.stdin.end(input||'')})}
async function update(run){
 if(run.updating)return;run.updating=true;
 try{
  if(!run.githubRun){const d=JSON.parse(await gh(['api',`repos/${repo}/actions/workflows/desk-scenario.yml/runs?event=workflow_dispatch&per_page=20`]));const found=d.workflow_runs.find(x=>x.head_branch==='main'&&x.display_title?.includes(run.id));if(!found)return;run.githubRun=found.id;run.url=found.html_url}
  const info=JSON.parse(await gh(['api',`repos/${repo}/actions/runs/${run.githubRun}`]));
  run.status=info.status==='completed'?'collecting':info.status;run.conclusion=info.conclusion;
  const list=JSON.parse(await gh(['api',`repos/${repo}/actions/runs/${run.githubRun}/artifacts?per_page=30`]));
  for(const a of ANCHORS){if(run.results.some(r=>r.id===a.id)||!list.artifacts.some(x=>x.name===`desk-scenario-${a.id}`&&!x.expired))continue;
   const dir=path.join(root,'work','scenario-runs',run.id,a.id);await fs.mkdir(dir,{recursive:true,mode:0o700});
   await gh(['run','download',String(run.githubRun),'--repo',repo,'--name',`desk-scenario-${a.id}`,'--dir',dir]);
   const result=JSON.parse(await fs.readFile(path.join(dir,`${a.id}.json`),'utf8'));
   if(result.scenarioId===run.id&&result.id===a.id)run.results.push(result);
  }
  run.status=info.status;run.error=null;
 }catch(e){run.error=e.message}finally{run.updating=false;run.checkedAt=Date.now()}
}
function reply(res,status,value){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value))}
async function body(req){let s='';for await(const b of req){s+=b;if(s.length>1000)throw Error('Request too large')}return JSON.parse(s)}
const server=http.createServer(async(req,res)=>{
 try{
  if(req.headers.host!==`127.0.0.1:${port}`)return reply(res,403,{error:'Loopback host required.'});
  const u=new URL(req.url,origin);
  if(u.pathname==='/api/desk-scenario'&&req.method==='GET'){
   const id=u.searchParams.get('id');if(!id)return reply(res,200,{connected:true,anchors:ANCHORS.map(({id,name,provider,color,model})=>({id,name,provider,color,model})),repo});
   const run=runs.get(id);if(!run)return reply(res,404,{error:'Run not found in this runner session.'});
   if(Date.now()-(run.checkedAt||0)>4000&&!run.updating&&run.status!=='completed')await update(run);
   return reply(res,200,run);
  }
  if(u.pathname==='/api/desk-scenario'&&req.method==='POST'){
   if(req.headers.origin!==origin||req.headers['x-desk-scenario']!==nonce||req.headers['content-type']!=='application/json')return reply(res,403,{error:'Use this runner’s scenario page.'});
   const opts=await body(req);if(!validOptions(opts))return reply(res,400,{error:'Enter $1–$10,000 and valid filters.'});
   if([...runs.values()].some(r=>r.status!=='completed'&&r.status!=='dispatch_failed'))return reply(res,409,{error:'A scenario is already running. Wait for its comparison before starting another.'});
   const actor=(await gh(['api','user','--jq','.login'])).trim();if(actor!=='michaelperry')return reply(res,403,{error:'Use the Desk owner’s GitHub account.'});
   const run={id:crypto.randomUUID(),options:opts,createdAt:new Date().toISOString(),status:'queued',results:[],error:null};runs.set(run.id,run);
   try{await gh(['api','--method','POST',`repos/${repo}/actions/workflows/desk-scenario.yml/dispatches`,'--input','-'],JSON.stringify({ref:'main',inputs:{stake:String(opts.stake),hours:String(opts.hours),league:opts.league,kind:opts.kind,client_id:run.id,generate:true}}))}
   catch(e){run.status='dispatch_failed';run.error=e.message;return reply(res,503,{error:e.message})}
   return reply(res,202,run);
  }
  if(req.method!=='GET')return reply(res,405,{error:'Method not allowed.'});
  const files={'/':'public/scenario-lab.html','/scenario-lab.html':'public/scenario-lab.html','/desk-scenario.js':'public/desk-scenario.js','/desk-scenario.css':'public/desk-scenario.css'};
  if(!Object.hasOwn(files,u.pathname))return reply(res,404,{error:'Not found.'});
  let content=await fs.readFile(path.join(root,files[u.pathname]));
  if(u.pathname==='/'||u.pathname==='/scenario-lab.html')content=Buffer.from(content.toString().replace('</head>',`<meta name="desk-scenario-session" content="${nonce}"></head>`));
  res.writeHead(200,{'Content-Type':u.pathname.endsWith('.js')?'text/javascript':u.pathname.endsWith('.css')?'text/css':'text/html','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'"});res.end(content);
 }catch{reply(res,500,{error:'Scenario runner could not complete the request.'})}
});
server.listen(port,'127.0.0.1',()=>console.log(`The Desk scenario runner: ${origin}\nUses the existing desk-ballots environment. Each run requests five provider inferences; no real bets.`));
process.on('SIGINT',()=>server.close(()=>process.exit()));
