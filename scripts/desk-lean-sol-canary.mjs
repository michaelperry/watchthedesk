import {leanPacket} from '../lib/lean-daily-scope.mjs';
import {leanProviderAdapter} from '../lib/lean-daily-provider.mjs';
import {normalizeExecutableBook} from '../lib/executable-book.mjs';

const model='gpt-6.2-sol', deadline=Date.parse('2026-12-08T07:59:59Z');
const slate=new Map([['nba-bos-atl-2026-12-08','401937079'],['nba-sas-mem-2026-12-08','401937080']]);
const dry=process.argv.includes('--dry-run'), started=Date.now();
const metrics={model,dry,attempts:0,stages:[]};
function requireOk(ok,code){if(!ok)throw Error(code);}
async function read(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(10000),redirect:'error',headers:{Accept:'application/json'}});
 requireOk(r.ok,'source_http_'+r.status);return r.json();
}
try{
 requireOk(dry||process.env.GITHUB_REPOSITORY==='michaelperry/watchthedesk'&&process.env.GITHUB_REF==='refs/heads/desk/lean-daily-simulator-v1'&&process.env.GITHUB_RUN_NUMBER==='1'&&process.env.GITHUB_RUN_ATTEMPT==='1'&&process.env.GITHUB_EVENT_NAME==='push'&&started<deadline,'wrong_run');
 requireOk(dry||!!process.env.OPENAI_API_KEY,'openai_key_unavailable');
 const [feed,...events]=await Promise.all([read('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=20261208'),...[...slate.keys()].map(s=>read('https://gamma-api.polymarket.com/events?slug='+s))]);
 const evidence=[],pending=[];
 for(const [[slug,id],rows] of [...slate].map((x,i)=>[x,events[i]])){
  const fx=feed.events?.find(f=>f.id===id),e=rows?.length===1&&rows[0]?.slug===slug?rows[0]:null;
  const competition=fx?.competitions?.[0],teams=competition?.competitors;
  const st=Date.parse(fx?.date);
  requireOk(teams?.length===2&&fx.status?.type?.state==='pre'&&st===Date.parse(e?.startTime)&&st>Date.now()+180000,'fixture_unmatched');
  const names=teams.map(x=>x.team?.name).sort();
  requireOk(JSON.stringify(names)===JSON.stringify(e.teams?.map(t=>t.name).sort()),'teams_unmatched');
  const time=new Date(st).toISOString(),source='https://www.espn.com/nba/game/_/gameId/'+id;
  evidence.push({source,league:'nba',date:time,teams:teams.map(t=>({name:t.team.displayName,side:t.homeAway,records:t.records}))});
  const markets=e.markets.filter(m=>m.sportsMarketType==='moneyline'&&m.active&&!m.closed&&m.acceptingOrders&&m.enableOrderBook&&Date.parse(m.gameStartTime)===st&&typeof m.description==='string'&&m.description.length>0);
  requireOk(markets.length===1,'winner_contract_unmatched');
  const [m]=markets,ids=JSON.parse(m.clobTokenIds),outcomes=JSON.parse(m.outcomes),fee=m.feesEnabled===false?{rate:0,exponent:1}:m.feeSchedule;
  requireOk(ids.length===2&&ids.every(t=>/^\d{1,100}$/.test(t))&&new Set(ids).size===2&&JSON.stringify([...outcomes].sort())===JSON.stringify(names)&&Number.isFinite(fee?.rate)&&fee.rate>=0&&Number.isFinite(fee.exponent)&&fee.exponent>=0,'contract_terms_unmatched');
  ids.forEach((tokenId,i)=>pending.push({marketId:m.id,eventId:e.id,event:e.title,question:m.question,rules:m.description,tokenId,outcome:outcomes[i],league:'nba',kind:'Teams',sportsMarketType:'moneyline',fee:{rate:fee.rate,exponent:fee.exponent},startsAt:time,fundable:true,matchedSources:[source],url:'https://polymarket.com/event/'+slug}));
 }
 const quotes=await Promise.all(pending.map(async q=>{
  const raw=await read('https://clob.polymarket.com/book?token_id='+q.tokenId);
  requireOk(String(raw.asset_id)===q.tokenId,'book_token_unmatched');
  const obs=Date.now(),{book}=normalizeExecutableBook(raw,obs,obs);
  requireOk(book,'book_not_executable');return {...q,book};
 }));
 const now=Date.now(),packet=leanPacket({id:'lean-sol-nba-one-off',venue:'Polymarket international',options:{stake:250},createdAt:new Date(now).toISOString(),quotes,evidence,players:[]},now);
 requireOk(packet.quotes.length===4&&packet.coverage.shortlistMarkets===2,'lean_market_validation_failed');
 metrics.captureMs=now-started;metrics.markets=2;
 const env={OPENAI_API_KEY:dry?'dry-no-credential':process.env.OPENAI_API_KEY};
 const adapter=leanProviderAdapter({dotModel:model,env,rateCeilings:{dot:{model,inputDollarsPerMillion:5,outputDollarsPerMillion:10,verifiedUntil:deadline}},
 recordAttempt:async e=>{metrics.stages.push(e.stage);if(e.status)metrics.providerHttpStatus=e.status;},
 get:async (url,opts)=>{
  requireOk(!dry&&metrics.attempts===0&&url==='https://api.openai.com/v1/responses','unexpected_provider_dispatch');
  metrics.attempts++;return fetch(url,opts);
 }});
 const plan=adapter.prepare('dot',packet,{maxOutputTokens:3000});
 metrics.requestBytes=Buffer.byteLength(plan.body);metrics.estimatedUpperCents=plan.maxCents;
 requireOk(metrics.requestBytes<=32000&&plan.outputTokens===3000&&plan.maxCents<=25&&JSON.parse(plan.body).service_tier==='default','unexpected_request_bounds');
 if(dry){metrics.result='prepared';}
 else{
  const t=Date.now();
  const result=await adapter.dispatch(plan,AbortSignal.timeout(55000),packet,'lean-sol-nba-one-off');
  metrics.providerMs=Date.now()-t;
  metrics.servedModel=result.receipt?.servedModel??null;
  const u=result.receipt?.usage;
  if(u)metrics.usage={input:u.input_tokens,output:u.output_tokens,cached:u.input_tokens_details?.cached_tokens,cacheWrite30m:u.input_tokens_details?.cache_write_tokens_details?.ttl_30m_tokens,cacheWrite12h:u.input_tokens_details?.cache_write_tokens_details?.ttl_12h_tokens};
  metrics.result=result.status==='complete'&&result.selectionConfirmed===true&&metrics.servedModel===model&&u?'valid_ballot':result.code??'ballot_unaccepted';
  if(metrics.result==='valid_ballot')metrics.paperDecision=result.ballot.decision;
  else process.exitCode=1;
 }
}catch(error){metrics.result=/^[a-z_]+\d*$/.test(error?.message??'')?error.message:'check_failed';process.exitCode=1;}
finally{metrics.totalMs=Date.now()-started;console.log(JSON.stringify(metrics));}
