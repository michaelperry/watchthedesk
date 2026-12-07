import {discoverSportsMarkets} from './market-discovery.mjs';
import {playerEvidenceFor} from './prop-evidence.mjs';
import {fill,sizingFor,validOptions} from './desk-scenario.mjs';
import {evidenceSourceURLs} from './evidence-sources.mjs';
import {freshEnrichmentFixtures,freshEnrichmentPlayers} from './enrichment-at-capture.mjs';
import {normalizeExecutableBook} from './executable-book.mjs';
import {discoverDailySportsMarkets,isDailySportsOptions} from './daily-sports-discovery.mjs';

export const CAPTURE_BATCH_MARKETS=200;
export const CAPTURE_BATCH_TOKENS=400;
const norm=value=>String(value||'').normalize('NFKD').replace(/[^a-zA-Z0-9 ]/g,' ').toLowerCase().replace(/\s+/g,' ').trim();
const sameTeam=(a,b)=>{a=norm(a);b=norm(b);return !!a&&!!b&&(a===b||a.endsWith(' '+b)||b.endsWith(' '+a))};
const fixtureMatches=(m,e)=>(!e.league||e.league===m.league)&&Array.isArray(e.teams)&&e.teams.length===2&&m.teamNames.length===2&&Math.abs(Date.parse(e.date)-Date.parse(m.startsAt))<=30*60000&&m.teamNames.every(name=>e.teams.some(t=>sameTeam(t.name,name)));
const count=(object,key)=>{object[key]=(object[key]||0)+1};

// Planning records the complete discovered universe. No volume shortlist or
// model-context limit removes a market. Source pagination failures stay explicit.
export async function planCapture(options,get=fetch,policy={}){
 if(!validOptions(options))throw Error('Invalid scenario options');
 const now=Number.isFinite(policy.now)?policy.now:Date.now();
 const daily=isDailySportsOptions(options),freshEvidence=freshEnrichmentFixtures(policy.evidence,now),players=freshEnrichmentPlayers(policy.players,now);let streamedMissingPlayer=0,streamedMissingFixture=0;
 const onMarketPage=typeof policy.persistMarketPage==='function'?async page=>{for(const market of page.markets){if(market.prop&&!playerEvidenceFor(market,players,now))streamedMissingPlayer++;if(!freshEvidence.some(e=>fixtureMatches(market,e)))streamedMissingFixture++;}return policy.persistMarketPage(page);}:null;
 const discovery=await (daily?discoverDailySportsMarkets(options,get,now,{onMarketPage,marketPagePrefix:policy.marketPagePrefix}):discoverSportsMarkets(options,get,now));
 // Full capture does not rank by volume or liquidity. Omit those discovery-only
 // fields and unrelated fixture records without removing a single contract.
 const markets=discovery.markets.map(({volume,liquidity,...market})=>market),evidence=discovery.marketPages?freshEvidence:freshEvidence.filter(e=>markets.some(m=>fixtureMatches(m,e)));
 const batches=discovery.marketPages?discovery.batches:[];if(!discovery.marketPages)for(let i=0;i<markets.length;i+=CAPTURE_BATCH_MARKETS)batches.push({index:batches.length,marketIds:markets.slice(i,i+CAPTURE_BATCH_MARKETS).map(m=>m.marketId)});
 const missingPlayer=discovery.marketPages?streamedMissingPlayer:markets.filter(m=>m.prop&&!playerEvidenceFor(m,players,now)).length,missingFixture=discovery.marketPages?streamedMissingFixture:markets.filter(m=>!evidence.some(e=>fixtureMatches(m,e))).length;
 return {capturePlan:1,id:crypto.randomUUID(),createdAt:new Date(now).toISOString(),venue:'Polymarket international',options,pilot:policy.pilot!==false,markets,evidence,players,batches,...(discovery.marketPages?Object.fromEntries(['marketPages','pageSetDigest','marketCount','outcomeCount','marketIdDigest','outcomeIdDigest','kindCounts','kindOutcomeCounts'].map(k=>[k,discovery[k]])):{}),audit:discovery.audit,coverage:{...discovery.coverage,sources:policy.sourcesStatus||[],enrichment:{nflversePlayers:players.filter(p=>p.nflverse).length,nflverseFixtures:evidence.filter(e=>e.nflverse).length,weatherFixtures:evidence.filter(e=>e.weather?.forecast||e.weather?.available===true).length,newsPlayers:players.filter(p=>p.news?.length).length},eventsReturned:discovery.coverage.eventsScanned,marketsScanned:discovery.coverage.marketsScreened,eligibleMarkets:discovery.marketCount??markets.length,captureBatches:batches.length,captureBatchSize:CAPTURE_BATCH_MARKETS,propsMissingEvidence:missingPlayer,marketsMissingFixtureEvidence:missingFixture,universeComplete:false,scope:daily?discovery.coverage.scope:'All discovered supported pregame NBA/NFL/NHL team markets and NBA/NFL player props; unavailable evidence and books are explicitly accounted for'}};
}

export async function captureBatch(manifest,index,get=fetch){
 if(manifest?.capturePlan!==1||!Number.isInteger(index)||index<0||index>=manifest.batches.length)throw Error('Invalid market capture batch');
 const batch=manifest.batches[index],marketIds=new Set(batch.marketIds),markets=manifest.markets.filter(m=>marketIds.has(m.marketId));
 if(markets.length!==marketIds.size||markets.length>CAPTURE_BATCH_MARKETS)throw Error('Corrupt market capture batch');
 const daily=isDailySportsOptions(manifest.options),tokens=[...new Set(markets.filter(m=>m.unavailableReason!=='unsupported_token_mapping').flatMap(m=>m.tokenIds))],books=new Map(),observations=new Map(),failedTokens=new Set(),audit=[];
 // Only retry a failed read, once. Never repeat successful books, change
 // venues, invent a missing quote, or retry after a longer rate-limit wait.
 for(let i=0;i<tokens.length;i+=CAPTURE_BATCH_TOKENS){
  const part=tokens.slice(i,i+CAPTURE_BATCH_TOKENS),url='https://clob.polymarket.com/books';let data=null;
  for(let attempt=1;attempt<=2;attempt++){
   let response,retry=false,wait=150;
   try{
    response=await get(url,{method:'POST',redirect:'manual',cache:'no-store',headers:{Accept:'application/json','Content-Type':'application/json','User-Agent':'The-Desk-Simulator/1.0 (+https://watchthedesk.com)'},body:JSON.stringify(part.map(token_id=>({token_id}))),signal:AbortSignal.timeout(9000)});
    if(response.ok){const received=await response.json();if(!Array.isArray(received))throw Error('invalid_book_response');data=received;}
    else{retry=[408,425,429].includes(response.status)||response.status>=500;
     const retryAfter=response.headers.get('retry-after');
     if(retryAfter!==null){const seconds=/^\d+(?:\.\d+)?$/.test(retryAfter.trim())?Number(retryAfter)*1000:Date.parse(retryAfter)-Date.now();if(!Number.isFinite(seconds)||seconds>2000)retry=false;else wait=Math.max(150,seconds);}
     else if(response.status===429)wait=750;
    }
   }catch{retry=true;}
   audit.push({url,status:data?response.status:response?.ok?'invalid_payload':response?.status||'unavailable',at:new Date().toISOString(),outcomes:part.length,attempt});
   if(data||!retry||attempt===2)break;
   await new Promise(resolve=>setTimeout(resolve,wait));
  }
  if(data){const observedAt=Date.now(),allowed=new Set(part);for(const b of data){const id=String(b.asset_id||b.assetId||'');if(allowed.has(id)&&!books.has(id)){books.set(id,b);observations.set(id,observedAt);}}}
  else for(const id of part)failedTokens.add(id);
 }
 const now=Date.now(),evidence=freshEnrichmentFixtures(manifest.evidence,now),profiles=freshEnrichmentPlayers(manifest.players,now),quotes=[],accounting=[],usedPlayers=new Map(),usedEvidence=new Map(),outcomeExclusions={},marketExclusions={},marketPrimaryExclusions={};let freshOutcomes=0,evidenceLinkedOutcomes=0,quotedMarkets=0,playerEvidenceMarkets=0;
 for(const market of markets){
  // A plan may outlive the pregame window while bounded book reads complete.
  // Preserve every token in the ledger, but do not fund newly in-play prices.
  const startsAt=Date.parse(market.startsAt),pregameReason=!Number.isFinite(startsAt)||startsAt<=now+180000?'outside_pregame_window_at_capture':null;
  const fixtureEvidence=evidence.filter(e=>fixtureMatches(market,e)),fixtureSources=fixtureEvidence.map(e=>e.source),found=market.prop?playerEvidenceFor(market,profiles,now):null;
  const playerSources=found?found.profile.sources.filter(s=>/\/gamelog(?:[/?]|$)/.test(s)):[],playerEvidenceId=found?market.league+':'+found.profile.playerId+':'+found.profile.teamId:null;
  if(found)playerEvidenceMarkets++;
  const evidenceReasons=[];if(!fixtureSources.length)evidenceReasons.push('missing_fixture_evidence');if(market.prop?.evidenceCapability==='unsupported_first_touchdown_history')evidenceReasons.push('missing_first_touchdown_history');else if(market.prop&&(!found||!playerSources.length))evidenceReasons.push('missing_player_evidence');
  const outcomes=[];let anyFresh=false;
  for(let i=0;i<market.tokenIds.length;i++){
   const tokenId=market.tokenIds[i],checked=failedTokens.has(tokenId)?{reason:'book_request_failed'}:normalizeExecutableBook(books.get(tokenId),observations.get(tokenId),now);
   if(checked.book){freshOutcomes++;anyFresh=true;}
   const contractOnly=daily&&(market.contractOnly||!!pregameReason||evidenceReasons.length>0),dataMissingReason=contractOnly?(market.contractOnly?market.dataMissingReason:pregameReason||evidenceReasons[0]):null;
   let reason=market.unavailableReason||checked.reason||(contractOnly?'missing_independent_forecast_evidence':!daily?(pregameReason||evidenceReasons[0]):null)||null;
   const matchedSources=contractOnly?[market.contractSource]:[...new Set([...fixtureSources,...(market.prop?playerSources:[]),...evidenceSourceURLs(fixtureEvidence),...(found?evidenceSourceURLs(found.profile.nflverse||{}):[]),...(found?evidenceSourceURLs(found.profile.news||[]):[])])];
   let quote=null;
   if(!reason){quote={teamNames:market.teamNames,tokenId,marketId:market.marketId,eventId:market.eventId,event:market.event,question:market.question,outcome:market.outcomes[i],kind:market.kind,sportsMarketType:market.sportsMarketType,special:contractOnly?{...(market.special||{}),evidenceScope:'contract_only',dataMissingReason,sourceMarketType:market.sportsMarketType}:market.special||null,league:market.league,startsAt:market.startsAt,endDate:market.endDate,url:`https://polymarket.com/event/${encodeURIComponent(market.eventSlug)}/${encodeURIComponent(market.slug)}`,rules:market.rules,resolutionSource:market.resolutionSource,fee:market.fee,book:checked.book,preview:fill(checked.book.asks,manifest.options.stake,market.fee,checked.book.minSize),prop:market.prop,playerEvidenceId:contractOnly?null:playerEvidenceId,playerSources:contractOnly?[]:playerSources,propSample:contractOnly?null:found?.sample||null,sportsbookReferences:contractOnly?[]:fixtureEvidence.flatMap(e=>e.sportsbookReferences||[]).filter(r=>r.marketId===market.marketId),matchedSources,capturedAt:new Date(now).toISOString(),...(daily?{fundable:!contractOnly,evidenceScope:contractOnly?'contract_only':'independent_fixture',contractSource:market.contractSource,...(dataMissingReason?{dataMissingReason}:{})}:{})};
    if(!contractOnly)evidenceLinkedOutcomes++;if(!sizingFor(quote,manifest.options.stake).examples.length)reason='insufficient_executable_depth';
   }
   if(reason){count(outcomeExclusions,reason);outcomes.push({tokenId,outcome:market.outcomes[i],state:'excluded',reason,...(contractOnly?{fundable:false,probability:null,evidenceScope:'contract_only',dataMissingReason,contractSource:market.contractSource,...(checked.book?{bookObservedAt:checked.book.observedAt,ask:checked.book.ask}:{})}:{})});}
   else{if(!daily)quote.fundable=true;quotes.push(quote);outcomes.push({tokenId,outcome:market.outcomes[i],state:'reviewable',...(contractOnly?{fundable:false,evidenceScope:'contract_only',dataMissingReason}:{})});if(contractOnly)usedEvidence.set(market.contractSource,{source:market.contractSource,marketId:market.marketId,evidenceScope:'contract_only',observedAt:new Date(now).toISOString(),note:'Contract terms and current market data only; no independent sporting forecast evidence.'});else{for(const e of fixtureEvidence)usedEvidence.set(e.source,e);if(found)usedPlayers.set(playerEvidenceId,{...found.profile,id:playerEvidenceId});}}
  }
  if(anyFresh)quotedMarkets++;
  const reviewable=outcomes.some(x=>x.state==='reviewable');
  const reasons=[...new Set([...evidenceReasons,...outcomes.filter(x=>x.reason).map(x=>x.reason)])];
  const primaryReason=reviewable?null:outcomes.find(o=>o.reason)?.reason||evidenceReasons[0]||'unknown_exclusion';
  if(!reviewable){for(const reason of reasons)count(marketExclusions,reason);count(marketPrimaryExclusions,primaryReason);}
  accounting.push({marketId:market.marketId,kind:market.kind,league:market.league,state:reviewable?'reviewable':'excluded',...(primaryReason?{primaryReason}:{}),...(reasons.length?{reasons}:{}),...(market.unavailableReason==='unsupported_token_mapping'?{rawTokenIds:market.rawTokenIds,rawOutcomes:market.rawOutcomes}:{}),outcomes});
 }
 const selected=new Set(quotes.map(q=>q.marketId));
 const coverage={...manifest.coverage,captureBatch:index,captureBatches:manifest.batches.length,batchMarkets:markets.length,accountedMarkets:accounting.length,requestedOutcomes:tokens.length,freshOutcomes,evidenceLinkedOutcomes,reviewableOutcomes:quotes.length,quotedMarkets,selectedMarkets:selected.size,modelReviewEligibleMarkets:selected.size,playerEvidenceMarkets,playerProfiles:usedPlayers.size,marketExclusions,marketPrimaryExclusions,outcomeExclusions,excludedMarkets:markets.length-selected.size,captureComplete:true,bookRequestsComplete:failedTokens.size===0,universeComplete:false,...(daily?{fundableOutcomes:quotes.filter(q=>q.fundable).length,contractOnlyOutcomes:accounting.reduce((n,m)=>n+m.outcomes.filter(o=>o.evidenceScope==='contract_only').length,0),fundableMarkets:new Set(quotes.filter(q=>q.fundable).map(q=>q.marketId)).size,contractOnlyMarkets:accounting.filter(m=>m.outcomes.some(o=>o.evidenceScope==='contract_only')).length}:{}),byType:Object.fromEntries(['Teams','Spreads','Totals','Player props',...(daily?['Other sports']:[])].map(kind=>[kind,{eligible:markets.filter(m=>m.kind===kind).length,quoted:new Set(quotes.filter(q=>q.kind===kind).map(q=>q.marketId)).size,selected:new Set(quotes.filter(q=>q.kind===kind).map(q=>q.marketId)).size}]))};
 return {captureBatch:1,index,id:manifest.id+':capture:'+index,createdAt:manifest.createdAt,capturedAt:new Date(now).toISOString(),venue:manifest.venue,options:manifest.options,pilot:manifest.pilot,quotes,evidence:[...usedEvidence.values()],players:[...usedPlayers.values()],marketsScanned:manifest.coverage.marketsScreened,coverage,audit,accounting};
}
