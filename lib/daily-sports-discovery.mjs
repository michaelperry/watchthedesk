// Read-only all-date sports universe. Gamma's Sports tag includes some
// non-sport cross-tags; verify category membership against its current sports
// metadata and exclude explicit unrelated categories rather than guessing IDs.
import {kindOfMarket,propDescriptor,specialMarketDescriptor,sportsFixtureNames,sportsFixtureIdentityReason} from './market-discovery.mjs';
import {createHash} from 'node:crypto';

export const DAILY_SPORTS_UNIVERSE='all-open-sports-v1';
export const DAILY_SPORTS_OPTIONS=Object.freeze({stake:250,league:'all',kind:'All markets',hours:null,universe:DAILY_SPORTS_UNIVERSE});
export const isDailySportsOptions=options=>options?.universe===DAILY_SPORTS_UNIVERSE&&options.stake===250&&options.league==='all'&&options.kind==='All markets'&&options.hours===null;
// A single event may contain hundreds of alternate lines/props. Twenty source
// events bounds response decoding/native buffers independently of our saved
// 200-market pages; the catalog is still read until its cursor is exhausted.
const BASE='https://gamma-api.polymarket.com',PAGE_SIZE=20;
const NON_SPORT_CATEGORIES=new Set(['politics','geopolitics','pop-culture','music','celebrities','streamer','crypto','economy','finance','elections','us-politics','world-politics']);
const array=value=>{if(Array.isArray(value))return value;try{const parsed=JSON.parse(value);return Array.isArray(parsed)?parsed:[]}catch{return []}};
const numericId=value=>typeof value==='string'&&/^\d+$/.test(value)||typeof value==='number'&&Number.isSafeInteger(value)&&value>=0;
const seriesIds=sport=>String(sport.series??'').split(',').map(id=>id.trim());
const date=value=>typeof value==='string'&&Number.isFinite(Date.parse(value))?new Date(Date.parse(value)).toISOString():null;
const count=(object,key)=>{object[key]=(object[key]||0)+1};
const hashJSON=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const identityHash=ids=>hashJSON([...ids].sort());
function feeFor(m){const fee=m.feesEnabled===false?{rate:0,exponent:1}:m.feeSchedule;return fee&&Number.isFinite(fee.rate)&&fee.rate>=0&&Number.isFinite(fee.exponent)&&fee.exponent>=0?{rate:fee.rate,exponent:fee.exponent}:null;}
function matchedSport(event,sports,sportsTagId,marketTypes){
 const tags=new Set(array(event.tags).map(t=>String(t.id))),series=new Set(array(event.series).map(s=>String(s.id))),typed=array(event.markets).some(m=>m.sportsMarketType!=='parlays'&&marketTypes.has(m.sportsMarketType)),matches=sports.filter(s=>seriesIds(s).some(id=>series.has(id))||tags.has(String(s.primaryTagId)));
 const strong=matches.some(s=>seriesIds(s).some(id=>series.has(id)))||typed;
 if(!strong&&array(event.tags).some(t=>NON_SPORT_CATEGORIES.has(t.slug)))return {excludedReason:'non_sport_cross_category'};
 if(!strong&&!matches.length&&!tags.has(sportsTagId))return {excludedReason:'not_verified_sports_category'};
 const leagues=[...new Set(matches.map(s=>s.sport))];return {league:leagues.length===1?leagues[0]:'other',catalogMatches:matches.map(s=>s.sport)};
}
function supportedCandidate(m,event,base,now){
 if(!['nba','nfl','nhl'].includes(base.league))return {reason:'missing_independent_sport_evidence_adapter'};
 const start=Date.parse(base.startsAt),end=Date.parse(base.endDate);if(!Number.isFinite(start)||!Number.isFinite(end)||start<=now+180000||end<=now)return {reason:'no_supported_pregame_fixture'};
 const kind=kindOfMarket(m);if(!kind)return {reason:'unsupported_independent_contract_family'};
 if(kind==='Player props'&&!['nba','nfl'].includes(base.league))return {reason:'missing_independent_player_evidence_adapter'};
 let prop=null,special=null;if(kind==='Player props'){prop=propDescriptor(m);if(!prop||prop.excludedReason)return {reason:prop?.excludedReason||'unknown_prop_semantics'};}else{special=specialMarketDescriptor(m);if(special?.excludedReason)return {reason:special.excludedReason};}
 if(base.tokenIds.length!==2)return {reason:'unsupported_independent_outcome_mapping'};
 if(base.rules.length>3500)return {reason:'settlement_rules_exceed_independent_adapter_bound'};
 const candidate={...base,kind,prop,special};const reason=sportsFixtureIdentityReason(candidate);return reason?{reason}:{market:candidate};
}
export async function discoverDailySportsMarkets(options,get=fetch,now=Date.now(),{onMarketPage=null,marketPagePrefix=null}={}){
 if(!isDailySportsOptions(options))throw Error('Invalid all-open sports options');
 const audit=[],markets=[],batches=[],pageBuffer=[],eventsSeen=new Set(),marketSeen=new Map(),tokenOwners=new Map(),cursorSeen=new Set(),parents=new Map(),exclusions={},typeCounts={},kindOutcomeCounts={},byLeague={},invalidMappings=[];let pages=0,scanned=0,failed=false,sportsTagId=null,sports=[],marketTypes=new Set(),outcomeCount=0,unpagedBytes=0;
 const streamed=typeof onMarketPage==='function';
 const persistPage=async()=>{if(!pageBuffer.length)return;const rows=pageBuffer.splice(0),index=batches.length,page={index,markets:rows},result=await onMarketPage(page),pageKey=result?.pageKey||(typeof result==='string'?result:null)||(marketPagePrefix?marketPagePrefix+':'+index:null);if(typeof pageKey!=='string'||!pageKey.startsWith('manifest:page:')||marketPagePrefix&&pageKey!==marketPagePrefix+':'+index)throw Error('A persisted daily market page key is required');batches.push({index,pageKey,pageHash:hashJSON(rows),marketCount:rows.length,outcomeCount:rows.reduce((n,m)=>n+m.tokenIds.length,0),marketIdDigest:identityHash(rows.map(m=>m.marketId)),outcomeIdDigest:identityHash(rows.flatMap(m=>m.tokenIds))});};
 const read=async path=>{const url=BASE+path;let response;try{response=await get(url,{redirect:'manual',cache:'no-store',headers:{Accept:'application/json'},signal:AbortSignal.timeout(20000)});audit.push({url,status:response.status,at:new Date().toISOString()});if(!response.ok)throw Error('source_http_'+response.status);return await response.json()}catch(error){if(!response)audit.push({url,status:'unavailable',at:new Date().toISOString()});throw error}};
 const finish=()=>({markets,...(streamed?{marketPages:true,batches,pageSetDigest:hashJSON(batches),marketCount:marketSeen.size,outcomeCount,marketIdDigest:identityHash(marketSeen.keys()),outcomeIdDigest:identityHash(tokenOwners.keys()),kindCounts:{...typeCounts},kindOutcomeCounts:{...kindOutcomeCounts}}:{}),coverage:{universe:DAILY_SPORTS_UNIVERSE,scope:'All open sports contracts across Gamma Sports and related categories, all dates including live events and futures; independent forecasts only for supported evidence-backed pregame contracts',sportsTagId,sportsCatalogSize:sports.length,leagues:Object.keys(byLeague),byLeague,pages,eventsScanned:eventsSeen.size,marketsScreened:scanned,eligibleMarkets:marketSeen.size,eligibleOutcomes:outcomeCount,typeCounts,exclusions,unavailableMappings:invalidMappings.length,outcomeMappingComplete:invalidMappings.length===0&&!exclusions.conflicting_outcome_identity,discoveryComplete:!failed&&sportsTagId!==null,paginationMode:'keyset_until_exhausted',pageSize:PAGE_SIZE,maxPagesPerLeague:null,horizon:null,streamedManifest:streamed},audit});
 try{
  const [tag,catalog,types]=await Promise.all([read('/tags/slug/sports'),read('/sports'),read('/sports/market-types')]);
  if(!numericId(tag?.id)||tag.slug!=='sports'||!Array.isArray(catalog)||!catalog.length||!catalog.every(s=>typeof s.sport==='string'&&numericId(s.primaryTagId)&&seriesIds(s).every(numericId))||!Array.isArray(types?.marketTypes)||!types.marketTypes.length)throw Error('invalid_sports_metadata');
  sportsTagId=String(tag.id);sports=catalog;marketTypes=new Set(types.marketTypes.filter(t=>typeof t==='string'));
 }catch{failed=true;count(exclusions,'sports_metadata_unavailable');return finish();}
 let cursor=null;
 discovery:while(true){
  const params=new URLSearchParams({tag_id:sportsTagId,related_tags:'true',active:'true',closed:'false',limit:String(PAGE_SIZE),order:'id',ascending:'true'});if(cursor)params.set('after_cursor',cursor);
  let data;try{data=await read('/events/keyset?'+params)}catch{failed=true;count(exclusions,'discovery_unavailable');break;}
  if(!data||!Array.isArray(data.events)||data.next_cursor!==undefined&&data.next_cursor!==null&&typeof data.next_cursor!=='string'){failed=true;count(exclusions,'invalid_discovery_response');break;}pages++;
  let newEvents=0;
  for(const event of data.events){
   const eventId=typeof event.id==='string'?event.id:String(event.id??'');if(!eventId){failed=true;count(exclusions,'missing_event_identity');continue;}if(eventsSeen.has(eventId))continue;eventsSeen.add(eventId);newEvents++;
   const classification=matchedSport(event,sports,sportsTagId,marketTypes);if(classification.excludedReason){count(exclusions,classification.excludedReason);continue;}
   const teamNames=sportsFixtureNames(event,parents.get(String(event.parentEventId)));parents.set(eventId,{teams:teamNames.map(name=>({name}))});
   for(const m of array(event.markets)){
    scanned++;if(m.active!==true||m.closed||m.acceptingOrders!==true||m.enableOrderBook!==true){count(exclusions,'not_open');continue;}
    const marketId=typeof m.id==='string'?m.id:typeof m.id==='number'&&Number.isSafeInteger(m.id)?String(m.id):null;if(!marketId){failed=true;count(exclusions,'missing_market_identity');continue;}
    const rawTokenIds=array(m.version==='v2'?m.positionIds:m.clobTokenIds),outcomes=array(m.outcomes),tokenIds=rawTokenIds.filter(id=>typeof id==='string');
    const mappingValid=rawTokenIds.length>0&&rawTokenIds.length===tokenIds.length&&tokenIds.length===outcomes.length&&tokenIds.every(id=>/^\d+$/.test(id))&&new Set(tokenIds).size===tokenIds.length&&outcomes.every(o=>typeof o==='string'&&o.length>0)&&new Set(outcomes).size===outcomes.length;
    const rules=typeof m.description==='string'?m.description:'',fee=feeFor(m),contractSource=BASE+'/markets/'+encodeURIComponent(marketId),unavailableReason=!mappingValid?'unsupported_token_mapping':!rules?'missing_rules':!fee?'unknown_fees':typeof m.question!=='string'||!m.question?'missing_question':null;
    const base={marketId,eventId,eventSlug:typeof event.slug==='string'?event.slug:'',slug:typeof m.slug==='string'?m.slug:'',event:typeof event.title==='string'?event.title:'',question:typeof m.question==='string'?m.question:'',kind:'Other sports',league:classification.league,startsAt:date(m.gameStartTime||m.eventStartTime||event.startTime),endDate:date(m.endDate||event.endDate),teamNames:[...teamNames],tokenIds,outcomes:[...outcomes],fee,rules,resolutionSource:typeof m.resolutionSource==='string'?m.resolutionSource:typeof event.resolutionSource==='string'?event.resolutionSource:'',sportsMarketType:typeof m.sportsMarketType==='string'?m.sportsMarketType:'',prop:null,special:null,parentEventId:event.parentEventId?String(event.parentEventId):null,contractSource,contractOnly:true,fundable:false,evidenceScope:'contract_only',dataMissingReason:'missing_independent_sport_evidence_adapter',...(unavailableReason?{unavailableReason}:{}),...(!mappingValid?{rawTokenIds:[...rawTokenIds],rawOutcomes:[...outcomes]}:{})};
    const signature=hashJSON([base.tokenIds,base.outcomes,base.rules,base.question,base.fee]);if(marketSeen.has(marketId)){if(marketSeen.get(marketId)!==signature){failed=true;count(exclusions,'conflicting_market_identity');}else count(exclusions,'duplicate_market');continue;}marketSeen.set(marketId,signature);
    if(!mappingValid){invalidMappings.push(marketId);failed=true;count(exclusions,'unsupported_token_mapping');}
    for(const token of tokenIds){if(tokenOwners.has(token)&&tokenOwners.get(token)!==marketId){failed=true;count(exclusions,'conflicting_outcome_identity');}else tokenOwners.set(token,marketId);}
    const supported=unavailableReason?null:supportedCandidate(m,event,base,now),row=supported?.market?{...supported.market,contractOnly:false,fundable:true,evidenceScope:'independent_fixture'}:{...base,dataMissingReason:supported?.reason||base.dataMissingReason};
    count(typeCounts,row.kind);kindOutcomeCounts[row.kind]=(kindOutcomeCounts[row.kind]||0)+row.tokenIds.length;outcomeCount+=row.tokenIds.length;if(!byLeague[row.league])byLeague[row.league]={events:0,markets:0};byLeague[row.league].markets++;
    if(streamed){pageBuffer.push(row);if(pageBuffer.length===200)try{await persistPage()}catch{failed=true;count(exclusions,'market_page_persistence_failed');break discovery;}}
    else{unpagedBytes+=Buffer.byteLength(JSON.stringify(row));if(unpagedBytes>8*1024*1024){failed=true;count(exclusions,'paged_manifest_required');break discovery;}markets.push(row);}
   }
   if(byLeague[classification.league])byLeague[classification.league].events++;
  }
  const next=typeof data.next_cursor==='string'&&data.next_cursor?data.next_cursor:null;
  if(!next)break;
  if(!newEvents||!data.events.length||cursorSeen.has(next)){failed=true;count(exclusions,'repeated_or_empty_discovery_page');break;}cursorSeen.add(next);cursor=next;
 }
 if(streamed&&!exclusions.market_page_persistence_failed)try{await persistPage()}catch{failed=true;count(exclusions,'market_page_persistence_failed');}
 // A child without a known exact fixture remains safely visible as contract
 // only. Missing or later parent metadata never becomes a guessed forecast.
 return finish();
}
