import {discoverSportsMarkets} from './market-discovery.mjs';
import {playerEvidenceFor} from './prop-evidence.mjs';
import {fill,sizingFor,validOptions} from './desk-scenario.mjs';
import {evidenceSourceURLs} from './evidence-sources.mjs';
import {freshEnrichmentFixtures,freshEnrichmentPlayers} from './enrichment-at-capture.mjs';

export const CAPTURE_BATCH_MARKETS=200;
const norm=value=>String(value||'').normalize('NFKD').replace(/[^a-zA-Z0-9 ]/g,' ').toLowerCase().replace(/\s+/g,' ').trim();
const sameTeam=(a,b)=>{a=norm(a);b=norm(b);return !!a&&!!b&&(a===b||a.endsWith(' '+b)||b.endsWith(' '+a))};
const fixtureMatches=(m,e)=>(!e.league||e.league===m.league)&&Array.isArray(e.teams)&&e.teams.length===2&&m.teamNames.length===2&&Math.abs(Date.parse(e.date)-Date.parse(m.startsAt))<=30*60000&&m.teamNames.every(name=>e.teams.some(t=>sameTeam(t.name,name)));
const count=(object,key)=>{object[key]=(object[key]||0)+1};

// Planning records the complete discovered universe. No volume shortlist or
// model-context limit removes a market. Source pagination failures stay explicit.
export async function planCapture(options,get=fetch,policy={}){
 if(!validOptions(options))throw Error('Invalid scenario options');
 const now=Number.isFinite(policy.now)?policy.now:Date.now();
 const discovery=await discoverSportsMarkets(options,get,now);
 const markets=discovery.markets,evidence=freshEnrichmentFixtures(policy.evidence,now),players=freshEnrichmentPlayers(policy.players,now);
 const batches=[];for(let i=0;i<markets.length;i+=CAPTURE_BATCH_MARKETS)batches.push({index:batches.length,marketIds:markets.slice(i,i+CAPTURE_BATCH_MARKETS).map(m=>m.marketId)});
 const missingPlayer=markets.filter(m=>m.prop&&!playerEvidenceFor(m,players,now)).length,missingFixture=markets.filter(m=>!evidence.some(e=>fixtureMatches(m,e))).length;
 return {capturePlan:1,id:crypto.randomUUID(),createdAt:new Date(now).toISOString(),venue:'Polymarket international',options,pilot:policy.pilot!==false,markets,evidence,players,batches,audit:discovery.audit,coverage:{...discovery.coverage,sources:policy.sourcesStatus||[],enrichment:{nflversePlayers:players.filter(p=>p.nflverse).length,nflverseFixtures:evidence.filter(e=>e.nflverse).length,weatherFixtures:evidence.filter(e=>e.weather?.forecast||e.weather?.available===true).length,newsPlayers:players.filter(p=>p.news?.length).length},eventsReturned:discovery.coverage.eventsScanned,marketsScanned:discovery.coverage.marketsScreened,eligibleMarkets:markets.length,captureBatches:batches.length,captureBatchSize:CAPTURE_BATCH_MARKETS,propsMissingEvidence:missingPlayer,marketsMissingFixtureEvidence:missingFixture,universeComplete:false,scope:'All discovered supported pregame NBA/NFL/NHL team markets and NBA/NFL player props; unavailable evidence and books are explicitly accounted for'}};
}

function checkedBook(book,now){
 if(!book||!Array.isArray(book.asks)||!Array.isArray(book.bids))return {reason:'missing_or_malformed_book'};
 const n=Number(book.timestamp),at=Number.isFinite(n)?(n<1e12?n*1000:n):Date.parse(book.timestamp);
 if(!Number.isFinite(at)||now-at>120000||at-now>30000)return {reason:'stale_or_invalid_book_time'};
 const asks=book.asks.map(x=>({price:Number(x.price),size:Number(x.size)})).filter(x=>Number.isFinite(x.price)&&Number.isFinite(x.size)&&x.price>0&&x.price<1&&x.size>0);
 const bids=book.bids.map(x=>({price:Number(x.price),size:Number(x.size)})).filter(x=>Number.isFinite(x.price)&&Number.isFinite(x.size)&&x.price>0&&x.price<1&&x.size>0);
 if(!asks.length||!bids.length)return {reason:'one_sided_or_empty_book'};
 const ask=Math.min(...asks.map(x=>x.price)),bid=Math.max(...bids.map(x=>x.price));
 if(bid>ask||ask-bid>.10+1e-9)return {reason:'crossed_or_wide_book'};
 const minSize=Number(book.min_order_size||book.minOrderSize||5);if(!Number.isFinite(minSize)||minSize<=0)return {reason:'invalid_min_order_size'};
 return {book:{at:new Date(at).toISOString(),ask,bid,midpoint:(ask+bid)/2,hash:book.hash,minSize,asks:asks.filter(x=>x.price<=ask+.03+1e-9)}};
}

export async function captureBatch(manifest,index,get=fetch){
 if(manifest?.capturePlan!==1||!Number.isInteger(index)||index<0||index>=manifest.batches.length)throw Error('Invalid market capture batch');
 const batch=manifest.batches[index],marketIds=new Set(batch.marketIds),markets=manifest.markets.filter(m=>marketIds.has(m.marketId));
 if(markets.length!==marketIds.size||markets.length>CAPTURE_BATCH_MARKETS)throw Error('Corrupt market capture batch');
 const tokens=markets.flatMap(m=>m.tokenIds),books=new Map(),failedTokens=new Set(),audit=[];
 // Four read-only requests at most for a 200-market batch. Every token is
 // attempted once, including tokens whose player evidence is unavailable.
 for(let i=0;i<tokens.length;i+=100){const part=tokens.slice(i,i+100),url='https://clob.polymarket.com/books';try{
  const response=await get(url,{method:'POST',redirect:'manual',cache:'no-store',headers:{Accept:'application/json','Content-Type':'application/json','User-Agent':'The-Desk-Simulator/1.0 (+https://watchthedesk.com)'},body:JSON.stringify(part.map(token_id=>({token_id}))),signal:AbortSignal.timeout(18000)});
  audit.push({url,status:response.status,at:new Date().toISOString(),outcomes:part.length});
  if(!response.ok)throw Error('book_request_failed');const data=await response.json();if(!Array.isArray(data))throw Error('invalid_book_response');
  const allowed=new Set(part);for(const b of data){const id=String(b.asset_id||b.assetId||'');if(allowed.has(id)&&!books.has(id))books.set(id,b)}
 }catch{for(const id of part)failedTokens.add(id);audit.push({url,status:'unavailable',at:new Date().toISOString(),outcomes:part.length});}}
 const now=Date.now(),evidence=freshEnrichmentFixtures(manifest.evidence,now),profiles=freshEnrichmentPlayers(manifest.players,now),quotes=[],accounting=[],usedPlayers=new Map(),usedEvidence=new Map(),outcomeExclusions={},marketExclusions={},marketPrimaryExclusions={};let freshOutcomes=0,evidenceLinkedOutcomes=0,quotedMarkets=0,playerEvidenceMarkets=0;
 for(const market of markets){
  const fixtureEvidence=evidence.filter(e=>fixtureMatches(market,e)),fixtureSources=fixtureEvidence.map(e=>e.source),found=market.prop?playerEvidenceFor(market,profiles,now):null;
  const playerSources=found?found.profile.sources.filter(s=>/\/gamelog(?:[/?]|$)/.test(s)):[],playerEvidenceId=found?market.league+':'+found.profile.playerId+':'+found.profile.teamId:null;
  if(found)playerEvidenceMarkets++;
  const evidenceReasons=[];if(!fixtureSources.length)evidenceReasons.push('missing_fixture_evidence');if(market.prop&&(!found||!playerSources.length))evidenceReasons.push('missing_player_evidence');
  const outcomes=[];let anyFresh=false;
  for(let i=0;i<market.tokenIds.length;i++){
   const tokenId=market.tokenIds[i],checked=failedTokens.has(tokenId)?{reason:'book_request_failed'}:checkedBook(books.get(tokenId),now);
   if(checked.book){freshOutcomes++;anyFresh=true;}
   let reason=checked.reason||evidenceReasons[0]||null;
   const matchedSources=[...new Set([...fixtureSources,...(market.prop?playerSources:[]),...evidenceSourceURLs(fixtureEvidence),...(found?evidenceSourceURLs(found.profile.nflverse||{}):[]),...(found?evidenceSourceURLs(found.profile.news||[]):[])])];
   let quote=null;
   if(!reason){quote={teamNames:market.teamNames,tokenId,marketId:market.marketId,eventId:market.eventId,event:market.event,question:market.question,outcome:market.outcomes[i],kind:market.kind,league:market.league,startsAt:market.startsAt,endDate:market.endDate,url:`https://polymarket.com/event/${encodeURIComponent(market.eventSlug)}/${encodeURIComponent(market.slug)}`,rules:market.rules,resolutionSource:market.resolutionSource,fee:market.fee,book:checked.book,preview:fill(checked.book.asks,manifest.options.stake,market.fee,checked.book.minSize),prop:market.prop,playerEvidenceId,playerSources,propSample:found?.sample||null,sportsbookReferences:fixtureEvidence.flatMap(e=>e.sportsbookReferences||[]).filter(r=>r.marketId===market.marketId),matchedSources,capturedAt:new Date(now).toISOString()};
    evidenceLinkedOutcomes++;if(!sizingFor(quote,manifest.options.stake).examples.length)reason='insufficient_executable_depth';
   }
   if(reason){count(outcomeExclusions,reason);outcomes.push({tokenId,state:'excluded',reason});}
   else{quotes.push(quote);outcomes.push({tokenId,state:'reviewable'});for(const e of fixtureEvidence)usedEvidence.set(e.source,e);if(found)usedPlayers.set(playerEvidenceId,{...found.profile,id:playerEvidenceId});}
  }
  if(anyFresh)quotedMarkets++;
  const reviewable=outcomes.some(x=>x.state==='reviewable');
  const reasons=[...new Set([...evidenceReasons,...outcomes.filter(x=>x.reason).map(x=>x.reason)])];
  const primaryReason=reviewable?null:outcomes.find(o=>o.reason)?.reason||evidenceReasons[0]||'unknown_exclusion';
  if(!reviewable){for(const reason of reasons)count(marketExclusions,reason);count(marketPrimaryExclusions,primaryReason);}
  accounting.push({marketId:market.marketId,kind:market.kind,league:market.league,state:reviewable?'reviewable':'excluded',...(primaryReason?{primaryReason}:{}),...(reasons.length?{reasons}:{}),outcomes});
 }
 const selected=new Set(quotes.map(q=>q.marketId));
 const coverage={...manifest.coverage,captureBatch:index,captureBatches:manifest.batches.length,batchMarkets:markets.length,accountedMarkets:accounting.length,requestedOutcomes:tokens.length,freshOutcomes,evidenceLinkedOutcomes,reviewableOutcomes:quotes.length,quotedMarkets,selectedMarkets:selected.size,modelReviewEligibleMarkets:selected.size,playerEvidenceMarkets,playerProfiles:usedPlayers.size,marketExclusions,marketPrimaryExclusions,outcomeExclusions,excludedMarkets:markets.length-selected.size,captureComplete:true,bookRequestsComplete:failedTokens.size===0,universeComplete:false,byType:Object.fromEntries(['Teams','Spreads','Totals','Player props'].map(kind=>[kind,{eligible:markets.filter(m=>m.kind===kind).length,quoted:new Set(quotes.filter(q=>q.kind===kind).map(q=>q.marketId)).size,selected:new Set(quotes.filter(q=>q.kind===kind).map(q=>q.marketId)).size}]))};
 return {captureBatch:1,index,id:manifest.id+':capture:'+index,createdAt:manifest.createdAt,capturedAt:new Date(now).toISOString(),venue:manifest.venue,options:manifest.options,pilot:manifest.pilot,quotes,evidence:[...usedEvidence.values()],players:[...usedPlayers.values()],marketsScanned:manifest.coverage.marketsScreened,coverage,audit,accounting};
}
