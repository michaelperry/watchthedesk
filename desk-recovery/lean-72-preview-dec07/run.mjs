import {readFileSync} from 'node:fs';
import {collectPlayerResearch} from '../../lib/player-research.mjs';
import {propDescriptor} from '../../lib/market-discovery.mjs';
import {playerEvidenceFor} from '../../lib/prop-evidence.mjs';
import {createHash,createCipheriv,publicEncrypt,constants,randomBytes} from 'node:crypto';
import {ANCHORS} from '../../lib/desk-scenario.mjs';
import {leanPacket} from '../../lib/lean-daily-scope.mjs';
import {normalizeExecutableBook} from '../../lib/executable-book.mjs';
import {buildGlobalBoard} from '../../lib/global-board-codec.mjs';
import {globalRequestSpec,analyzeGlobalShard} from '../../lib/global-ballot.mjs';

const dry=process.argv.includes('--dry-run'),start=Date.now(),expires=Date.parse('2026-12-08T01:10:00Z');
const slate=[
 ['nba','basketball/nba','nba','20261208','401937079','nba-bos-atl-2026-12-08'],
 ['nba','basketball/nba','nba','20261208','401937080','nba-sas-mem-2026-12-08'],
 ['nfl','football/nfl','nfl','20261207','401873108','nfl-dal-sea-2026-12-08'],
 ['ncaab','basketball/mens-college-basketball','mens-college-basketball','20261208','401906764','cbb-hou-ala-2026-12-08']
];
const stats={dry,attempts:0};
const report={title:'The Desk · 72-hour Simulator preview',anchors:[],snapshot:null};
const frozen=dry?null:JSON.parse(readFileSync(new URL('spread-references.json',import.meta.url),'utf8'));
const check=(ok,code)=>{if(!ok)throw Error(code);};
const fetchJson=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(12000),redirect:'error',headers:{Accept:'application/json'}});check(r.ok,'source_http_'+r.status);return r.json();};
const safeCode=s=>typeof s==='string'&&/^[a-z_0-9]{1,75}$/.test(s)?s:null;
const namesFor=t=>[t?.name,t?.displayName,t?.shortDisplayName,t?.nickname].filter(Boolean).map(t=>t.normalize('NFKC').toLowerCase().trim());
const norm=t=>String(t??'').normalize('NFKC').toLowerCase().trim();
function mapUnique(values,teams){
 if(!Array.isArray(values)||values.length!==2||values.some(v=>!norm(v))||norm(values[0])===norm(values[1]))return null;
 const a=values.map(v=>teams.map((t,i)=>namesFor(t.team).includes(norm(v))?i:null).filter(i=>i!==null));
 return a.every(r=>r.length===1)&&a[0][0]!==a[1][0]?a.map(x=>x[0]):null;
}
const elapsed=()=>Date.now()-start;
try{
 check(dry||process.env.GITHUB_REPOSITORY==='michaelperry/watchthedesk'&&process.env.GITHUB_REF==='refs/heads/main'&&process.env.GITHUB_EVENT_NAME==='push'&&process.env.GITHUB_RUN_ATTEMPT==='1'&&process.env.GITHUB_RUN_NUMBER==='1'&&start<expires,'wrong_run');
 const timetable=new Map(),evidence=[],coverage=[],scheduled=[],players=[];
 await Promise.all(slate.map(async ([league,path,page,date,id,slug])=>{
  const params='?dates='+date+(league==='ncaab'?'&groups=50&limit=200':league==='ncaaf'?'&groups=80':'');
  const url='https://site.api.espn.com/apis/site/v2/sports/'+path+'/scoreboard'+params;
  if(!timetable.has(url))timetable.set(url,fetchJson(url));
  const [feed,events,supplement,propEvents]=await Promise.all([timetable.get(url),fetchJson('https://gamma-api.polymarket.com/events?slug='+slug),league==='ncaab'?fetchJson('https://site.api.espn.com/apis/site/v2/sports/'+path+'/summary?event='+id):null,league==='nfl'?fetchJson('https://gamma-api.polymarket.com/events?slug='+slug+'-player-props'):null]);
  const fx=feed.events?.find(f=>f.id===id),e=events?.length===1&&events[0].slug===slug?events[0]:null;
  const competition=fx?.competitions?.[0],teams=competition?.competitors,at=Date.parse(fx?.date);
  check(e&&teams?.length===2&&fx.status?.type?.state==='pre'&&at===Date.parse(e.startTime)&&at>Date.now()+180000&&mapUnique(e.teams?.map(t=>t.name),teams),'fixture_unmatched_'+league);
  const time=new Date(at).toISOString(),source='https://www.espn.com/'+page+'/game/_/gameId/'+id;
  evidence.push({source,league,date:time,teams:teams.map(x=>({name:x.team.displayName,side:x.homeAway,records:x.records,statistics:x.statistics}))});
  const rows=e.markets.filter(m=>m.active&&!m.closed&&m.acceptingOrders&&m.enableOrderBook&&Date.parse(m.gameStartTime)===at&&typeof m.description==='string'&&m.description.length>0);
  const odds=(competition.odds??supplement?.pickcenter??[]).filter(o=>o.provider?.name==='Draft Kings');
  const refObservedAt=new Date().toISOString();
  const frozenRef=frozen?.refs?.find(r=>r.id===id&&r.slug===slug&&Date.parse(r.startsAt)===at&&start-Date.parse(r.refObservedAt)<=12*60*1000&&Date.parse(r.refObservedAt)<=start);
  const refLabel=odds.length===1?odds[0].details:frozenRef?.spreadReference;
  const ref=refLabel?/^([A-Za-z0-9]+) -([0-9]+(?:\.[0-9]+)?)$/.exec(refLabel):null;
  const fav=ref?teams.findIndex(t=>t.team.abbreviation===ref[1]):null;
  const spreads=rows.filter(m=>{
   if(!ref||fav<0||m.sportsMarketType!=='spreads'||m.line!==-Number(ref[2]))return false;
   const question=/^Spread: (.+) \((-\d+(?:\.\d+)?)\)$/.exec(m.question??'');
   return !!question&&Number(question[2])===m.line&&namesFor(teams[fav].team).includes(norm(question[1]));
  });
  const winners=rows.filter(m=>m.sportsMarketType==='moneyline');
  check(winners.length===1,'winner_unmatched_'+league);
  const choices=[winners[0],...(spreads.length===1?spreads:[])];
  coverage.push({league,id,slug,fixture:fx.name,startsAt:time,winnerMarket:choices[0].question,spreadReference:ref?refLabel:null,refObservedAt:odds.length===1?refObservedAt:frozenRef?.refObservedAt,selectedSpread:spreads.length===1?spreads[0].question:null});
  if(league==='nfl'){
   const child=propEvents?.length===1?propEvents[0]:null;
   check(child?.slug===slug+'-player-props'&&String(child.parentEventId)===String(e.id)&&Date.parse(child.startTime)===at&&mapUnique(child.teams?.map(t=>t.name),teams),'prop_fixture_unmatched');
   const m=child.markets.find(m=>String(m.id)==='7549938'&&m.sportsMarketType==='passing_yards'&&m.active&&!m.closed&&m.acceptingOrders&&m.enableOrderBook&&Date.parse(m.gameStartTime)===at);
   const prop=m&&propDescriptor(m);
   check(prop?.playerName==='Dak Prescott'&&prop.stat==='passing_yards'&&prop.line===249.5&&!prop.excludedReason,'prop_terms_unmatched');
   const teamNames=teams.map(t=>t.team.displayName);
   const match={league,startsAt:time,teamNames,marketId:m.id,kind:'Player props',prop};
   const research=await collectPlayerResearch([{league,espnEventId:id,date:time,source,teams:teams.map(t=>({id:t.team.id,name:t.team.displayName,side:t.homeAway}))}],[{league,startsAt:time,teamNames,marketId:m.id,playerName:prop.playerName,stat:prop.stat}]);
   const found=playerEvidenceFor(match,research.players);
   if(!found)stats.propResearchFailures=research.coverage.failureCounts;
   check(found&&found.sample.games>=5,'prop_evidence_incomplete');
   const playerSources=found.profile.sources.filter(s=>/\/gamelog(?:[/?]|$)/.test(s));
   check(playerSources.length>0,'prop_sources_unavailable');
   const playerEvidenceId=league+':'+found.profile.playerId+':'+found.profile.teamId;
   players.push({...found.profile,id:playerEvidenceId,games:found.profile.games});
   const ids=JSON.parse(m.clobTokenIds),outcomes=JSON.parse(m.outcomes),fee=m.feesEnabled===false?{rate:0,exponent:1}:m.feeSchedule;
   check(ids.length===2&&ids.every(t=>/^\d{1,100}$/.test(t))&&new Set(ids).size===2&&outcomes.length===2&&outcomes.includes('Over')&&outcomes.includes('Under')&&Number.isFinite(fee?.rate)&&Number.isFinite(fee.exponent),'prop_quote_metadata_invalid');
   ids.forEach((tokenId,i)=>scheduled.push({...match,eventId:e.id,event:e.title,question:m.question,rules:m.description,tokenId,outcome:outcomes[i],sportsMarketType:m.sportsMarketType,fee:{rate:fee.rate,exponent:fee.exponent},fundable:true,matchedSources:[source,...playerSources],playerSources,playerEvidenceId,propSample:found.sample,url:'https://polymarket.com/event/'+child.slug+'/'+m.slug}));
   stats.nflProp={question:m.question,gameLogSamples:found.sample.games};
  }
  for(const m of choices){
   const ids=JSON.parse(m.clobTokenIds),outcomes=JSON.parse(m.outcomes),fee=m.feesEnabled===false?{rate:0,exponent:1}:m.feeSchedule;
   check(ids.length===2&&ids.every(t=>/^\d{1,100}$/.test(t))&&new Set(ids).size===2&&mapUnique(outcomes,teams)&&Number.isFinite(fee?.rate)&&fee.rate>=0&&Number.isFinite(fee.exponent)&&fee.exponent>=0,'market_terms_unmatched');
   const mainLine=m.sportsMarketType==='spreads';
   ids.forEach((tokenId,i)=>scheduled.push({marketId:m.id,eventId:e.id,event:e.title,question:m.question,rules:m.description,tokenId,outcome:outcomes[i],league,kind:mainLine?'Spreads':'Teams',sportsMarketType:m.sportsMarketType,mainLine,fee:{rate:fee.rate,exponent:fee.exponent},startsAt:time,fundable:true,matchedSources:[source],url:'https://polymarket.com/event/'+slug}));
  }
 }));
 const loaded=await Promise.all(scheduled.map(async q=>{
  const raw=await fetchJson('https://clob.polymarket.com/book?token_id='+q.tokenId);check(String(raw.asset_id)===q.tokenId,'wrong_book_token');
  const obs=Date.now(),{book}=normalizeExecutableBook(raw,obs,obs);return {...q,book};
 }));
 const now=Date.now(),packet=leanPacket({id:'broad-dec07-one-off',venue:'Polymarket international',options:{stake:250},createdAt:new Date(now).toISOString(),quotes:loaded.filter(q=>q.book),evidence,players},now);
 stats.captureMs=elapsed();
 report.snapshot={from:packet.coverage.windowStartsAt,through:packet.coverage.windowEndsAt,bankroll:packet.options.stake,
  markets:[...new Map(packet.quotes.map(q=>[q.marketId,{league:q.league,question:q.question,event:q.event,startsAt:q.startsAt,kind:q.kind,url:q.url}])).values()]};
 check(packet.coverage.windowHours===72&&packet.quotes.every(q=>Date.parse(q.startsAt)<=now+72*3600000),'unexpected_horizon');
 stats.fixtures=coverage.sort((a,b)=>a.startsAt.localeCompare(b.startsAt));stats.selected=packet.coverage.byLeagueAndKind;
 stats.shown=packet.coverage.shortlistMarkets;stats.propCount=packet.coverage.byLeagueAndKind['nfl:Player props']?.selected??0;
 check(packet.coverage.shortlistMarkets<=12&&new Set(packet.quotes.filter(q=>q.kind==='Teams').map(q=>q.eventId)).size===4&&packet.quotes.some(q=>q.kind==='Spreads')&&stats.propCount===1,'required_scope_not_met');
 const env={...Object.fromEntries(ANCHORS.map(a=>[a.key,process.env[a.key]||''])),DESK_SCENARIO_QUALITY_PROFILE:'legacy-low-v1',DESK_DOT_MODEL:'gpt-6.2-sol',DESK_LEAN_DOT_STANDARD:true};
 const board=buildGlobalBoard(packet),maxOutputTokens=8000,
 plans=ANCHORS.map(a=>{const spec=globalRequestSpec(a.id,board,env,{maxOutputTokens});return {a,spec,body:JSON.stringify(spec.body)};});
 check(plans.every(p=>Buffer.byteLength(p.body)<=64000&&p.spec.totalGenerationBudget===maxOutputTokens),'unsafe_request_bound');
 stats.boardDigest=createHash('sha256').update(JSON.stringify(board.input)).digest('hex');
 stats.requestBytes=Object.fromEntries(plans.map(p=>[p.a.id,Buffer.byteLength(p.body)]));
 if(!dry){
  stats.anchors=await Promise.all(plans.map(async ({a,spec,body})=>{
   if(!env[a.key])return {id:a.id,result:'key_unavailable',attempts:0};
   const timer=AbortSignal.timeout(55000),t=Date.now();let attempts=0,http=null;
   const get=async (url,opts)=>{
    check(!attempts&&opts.method==='POST'&&url===a.endpoint&&opts.body===body&&Date.now()<expires,'unexpected_provider_dispatch');
    attempts++;stats.attempts++;
    const r=await fetch(url,{...opts,signal:AbortSignal.any([timer,opts.signal])});http=r.status;return r;
   };
   try{
    const result=await analyzeGlobalShard(a.id,board,packet.options,env,get,async k=>{check(k==='packet:0','unexpected_packet');return packet;},{maxOutputTokens});
    const u=result.receipt?.usage,exact=result.receipt?.servedModel===spec.qualityPolicy.model;
    const usage=u&&{in:u.input_tokens??u.promptTokenCount,out:u.output_tokens??u.candidatesTokenCount,thoughts:u.thoughtsTokenCount,cacheReads:u.cache_read_input_tokens??u.input_tokens_details?.cached_tokens??u.cachedContentTokenCount,cacheWrites:u.cache_creation_input_tokens,write30m:u.input_tokens_details?.cache_write_tokens_details?.ttl_30m_tokens,write12h:u.input_tokens_details?.cache_write_tokens_details?.ttl_12h_tokens};
    if(result.status==='complete'&&exact&&u&&result.selectionConfirmed===true){
     const b=result.ballot,copy=p=>p?{event:p.quote.event,market:p.quote.question,outcome:p.quote.outcome,ask:p.quote.book.ask,kind:p.quote.kind,startsAt:p.quote.startsAt,reason:p.reason,risk:p.risk,probability:p.probability,stake:p.stake??null}:null;
     report.anchors.push({id:a.id,model:spec.qualityPolicy.model,decision:b.decision,reason:b.reason,staked:b.staked,cash:b.cash,pick:copy(b.bestPick),plays:b.plays.map(copy)});
    }
    return {id:a.id,model:spec.qualityPolicy.model,served:exact?spec.qualityPolicy.model:null,attempts,http,ms:Date.now()-t,result:result.status==='complete'&&exact&&u&&result.selectionConfirmed===true?'valid_ballot':safeCode(result.code)||'ballot_unaccepted',usage};
   }catch(e){return {id:a.id,attempts,http,ms:Date.now()-t,result:'provider_or_validation_failed'};}
  }));
  stats.result=stats.anchors.every(a=>a.result==='valid_ballot')?'all_five_valid':'partial_or_failed';
  if(stats.result!=='all_five_valid')process.exitCode=1;
  if(report.anchors.length){
   const payload=Buffer.from(JSON.stringify(report));
   check(payload.length<=80000,'report_too_large');
   const key=randomBytes(32),iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);
   const wrapped=publicEncrypt({key:readFileSync(new URL('report-recipient.pem',import.meta.url)),padding:constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},key);
   const data=Buffer.concat([cipher.update(payload),cipher.final()]);
   console.log('DESK_REPORT_V1 '+[wrapped,iv,cipher.getAuthTag(),data].map(x=>x.toString('base64')).join('.'));
  }
 }else stats.result='prepared';
}catch(e){stats.result=safeCode(e.message)||'check_failed';process.exitCode=1;}
finally{stats.totalMs=elapsed();console.log(JSON.stringify(stats));}
