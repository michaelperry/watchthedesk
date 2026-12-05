// Verified read-only Gamma discovery. No provider credentials or model calls.
export const SPORTS_SERIES={nba:'10345',nfl:'12185',nhl:'10346'};
const PROP_TYPES=new Set(['points','rebounds','assists','threes','steals','blocks','passing_yards','rushing_yards','receiving_yards','receptions','passing_touchdowns','anytime_touchdowns','two_plus_touchdowns','longest_reception']);
const asArray=value=>{if(Array.isArray(value))return value;try{const a=JSON.parse(value);return Array.isArray(a)?a:[]}catch{return []}};
const norm=value=>String(value??'').normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,' ').toLowerCase().trim();
export function kindOfMarket(m){
 const type=String(m?.sportsMarketType??'').toLowerCase();
 if(PROP_TYPES.has(type))return 'Player props';
 if(type==='moneyline'||/^(?:first_half|second_half|q[1-4])_moneyline$/.test(type))return 'Teams';
 if(type==='spreads'||/^(?:first_half|second_half|q[1-4])_spreads$/.test(type))return 'Spreads';
 if(type==='totals'||/^(?:(?:first_half|second_half|q[1-4])_)?team_totals$/.test(type)||/^(?:first_half|second_half|q[1-4])_totals$/.test(type))return 'Totals';
 return null;
}
export function propDescriptor(m){
 const stat=String(m?.sportsMarketType??'').toLowerCase();if(!PROP_TYPES.has(stat))return null;
 const question=String(m.question??m.groupItemTitle??''),playerName=question.split(':')[0].trim();
 if(!question.includes(':')||!playerName||playerName.length>100)return {excludedReason:'player_not_identified'};
 const rules=String(m.description??'');if(!rules)return {excludedReason:'missing_rules'};
 if(rules.length>3500)return {excludedReason:'rules_too_long'};
 if(!norm(rules).includes(norm(playerName)))return {excludedReason:'player_rule_mismatch'};
 let operator='gt',line=typeof m.line==='number'?m.line:Number(question.match(/O\/U\s*(-?\d+(?:\.\d+)?)/i)?.[1]);
 if(stat==='anytime_touchdowns'){operator='gte';line=1;}
 if(stat==='two_plus_touchdowns'){operator='gte';line=2;}
 if(!Number.isFinite(line)||line<0)return {excludedReason:'unknown_threshold'};
 const questionLine=Number(question.match(/O\/U\s*(-?\d+(?:\.\d+)?)/i)?.[1]);
 if(operator==='gt'&&Number.isFinite(questionLine)&&Math.abs(questionLine-line)>1e-9)return {playerName,stat,line,operator,ruleConflict:true,excludedReason:'rule_conflict'};
 const outcomes=asArray(m.outcomes);
 if(outcomes.length!==2||!((outcomes.includes('Yes')&&outcomes.includes('No'))||(outcomes.includes('Over')&&outcomes.includes('Under'))))return {excludedReason:'unsupported_prop_outcomes'};
 // Winning criteria and resolution-trigger timing are distinct clauses.
 // Higher trigger thresholds guarantee an already-positive outcome; lower
 // trigger thresholds may resolve before the winning criterion is determined.
 let ruleConflict=false,sourceTriggerLine=null,timingDifference=false;
 if(operator==='gt'){
  const positive=rules.match(/This market will resolve to\s*["“'](?:Yes|Over)["”']\s+if\s+([\s\S]*?)(?=,\s+and to\s*["“']|\n\n|$)/i)?.[1];
  const negative=rules.match(/(?:This market will resolve to|and to)\s*["“'](?:No|Under)["”']\s+if\s+([\s\S]*?)(?=\n\n|$)/i)?.[1];
  const positiveLine=Number(positive?.match(/\bmore than\s+(\d+(?:\.\d+)?)/i)?.[1]);
  const negativeLine=Number(negative?.match(/\b(\d+(?:\.\d+)?)\s+(?:[a-z -]+\s+)?or fewer\b/i)?.[1]??(stat==='longest_reception'?negative?.match(/does not record a reception of more than\s+(\d+(?:\.\d+)?)/i)?.[1]:undefined));
  if(!positive||!negative||!norm(positive).includes(norm(playerName))||!norm(negative).includes(norm(playerName))||!Number.isFinite(positiveLine)||!Number.isFinite(negativeLine))return {playerName,stat,line,operator,excludedReason:'unknown_threshold_semantics'};
  ruleConflict=Math.abs(positiveLine-line)>1e-9||Math.abs(negativeLine-line)>1e-9;
  const trigger=rules.match(/resolution source will be the earlier of\s*\(1\)[\s\S]*?\bmore than\s+(\d+(?:\.\d+)?)/i);
  if(trigger){sourceTriggerLine=Number(trigger[1]);timingDifference=Math.abs(sourceTriggerLine-line)>1e-9;}
 }else{
  const thresholds=[...rules.matchAll(/\b(\d+)\s+or more\s+rushing or receiving touchdowns/gi)].map(x=>Number(x[1]));
  if(!thresholds.length||!/Defensive and special teams touchdowns do not count/i.test(rules))return {playerName,stat,line,operator,excludedReason:'unknown_touchdown_semantics'};
  ruleConflict=thresholds.some(value=>value!==line);
 }
 if(ruleConflict)return {playerName,stat,line,operator,ruleConflict:true,excludedReason:'rule_conflict'};
 if(sourceTriggerLine!==null&&sourceTriggerLine<line)return {playerName,stat,line,operator,sourceTriggerLine,timingDifference,excludedReason:'premature_resolution_trigger'};
 const dnp=rules.match(/\bIf the player\b[\s\S]*?will resolve(?:\s+to)?\s*["“']?(Yes|No|Over|Under)/i)?.[1];
 const dnpOutcome=dnp?outcomes.find(x=>x.toLowerCase()===dnp.toLowerCase())??null:null;
 if(!dnpOutcome)return {playerName,stat,line,operator,excludedReason:'missing_dnp_rule'};
 return {playerName,stat,line,operator,dnpOutcome,ruleConflict:false,sourceTriggerLine,timingDifference,
  ...(stat==='anytime_touchdowns'||stat==='two_plus_touchdowns'?{countedTouchdowns:'rushing + receiving only; passing, defensive and special teams touchdowns excluded'}:{})};
}
function namesFor(event,parent){
 for(const source of [event,parent]){
  const names=asArray(source?.teams).map(t=>String(t.name||t.alias||'').trim()).filter(Boolean);
  if(names.length===2)return names;
  const winner=asArray(source?.markets).find(m=>m.sportsMarketType==='moneyline'&&asArray(m.outcomes).length===2&&!asArray(m.outcomes).some(o=>o==='Yes'||o==='No'));
  if(winner)return asArray(winner.outcomes);
 }
 return [];
}
export async function discoverSportsMarkets(opts,get=fetch,now=Date.now()){
 const leagues=opts.league==='all'?Object.keys(SPORTS_SERIES):SPORTS_SERIES[opts.league]?[opts.league]:[];
 const horizon=now+Number(opts.hours??72)*3600000,pageSize=20;
 const markets=[],audit=[],seen=new Set(),eventSeen=new Set(),parents=new Map(),exclusions={},byLeague={},typeCounts={},propTypeCounts={},unsupportedMarketTypes={};
 const exclude=reason=>{exclusions[reason]=(exclusions[reason]||0)+1;};
 for(const league of leagues){
  let hasMore=true,totalReported=null,pages=0,eventsRead=0,failed=false;
  while(hasMore){
   const params=new URLSearchParams({series_id:SPORTS_SERIES[league],active:'true',closed:'false',limit:String(pageSize),offset:String(pages*pageSize),order:'id',ascending:'true',start_time_min:new Date(now).toISOString(),start_time_max:new Date(horizon).toISOString(),end_date_min:new Date(now).toISOString()});
   const url='https://gamma-api.polymarket.com/events/pagination?'+params;
   let data;
   try{const response=await get(url,{redirect:'manual',headers:{Accept:'application/json'},signal:AbortSignal.timeout(20000)});audit.push({url,status:response.status,at:new Date().toISOString()});if(!response.ok)throw Error('discovery_http_'+response.status);data=await response.json();}
   catch(error){failed=true;exclude('discovery_unavailable');audit.push({url,status:'unavailable',at:new Date().toISOString()});break;}
   if(!Array.isArray(data)&&!Array.isArray(data?.data)&&!Array.isArray(data?.events)){failed=true;exclude('invalid_discovery_response');break;}
   const events=Array.isArray(data)?data:asArray(data.data??data.events);pages++;eventsRead+=events.length;
   totalReported=Number.isFinite(data.pagination?.totalResults)?Math.max(totalReported??0,data.pagination.totalResults):totalReported;
   hasMore=typeof data.pagination?.hasMore==='boolean'?data.pagination.hasMore:events.length===pageSize;
   if(!events.length){if(hasMore){failed=true;exclude('empty_page_with_more');}hasMore=false;break;}
   const newEvents=events.filter(event=>!eventSeen.has(String(event.id||event.slug)));if(!newEvents.length){failed=true;exclude('repeated_discovery_page');break;}
   for(const event of events){
    const eventKey=String(event.id||event.slug);if(eventSeen.has(eventKey))continue;eventSeen.add(eventKey);
    // Retain fixture identity only, never a raw event/market graph.
    const teamNames=namesFor(event,parents.get(String(event.parentEventId)));
    parents.set(eventKey,{teams:teamNames.map(name=>({name}))});
    for(const m of asArray(event.markets)){
     const id=String(m.id??'');if(!id||seen.has(id))continue;seen.add(id);
     if(m.active!==true||m.closed||m.acceptingOrders!==true||m.enableOrderBook!==true){exclude('not_open');continue;}
     const start=Date.parse(m.gameStartTime||m.eventStartTime||event.startTime),end=Date.parse(m.endDate||event.endDate);
     if(!Number.isFinite(start)||!Number.isFinite(end)){exclude('missing_fixture_time');continue;}
     if(start<=now+180000||start>horizon||end<=now){exclude('outside_pregame_window');continue;}
     const kind=kindOfMarket(m);if(!kind){exclude('unsupported_market_type');const type=String(m.sportsMarketType||'unknown');unsupportedMarketTypes[type]=(unsupportedMarketTypes[type]||0)+1;continue;}
     if(opts.kind&&opts.kind!=='All markets'&&opts.kind!==kind){exclude('market_filter');continue;}
     let prop=null;if(kind==='Player props'){prop=propDescriptor(m);if(!prop||prop.excludedReason){exclude(prop?.excludedReason||'unknown_prop_semantics');continue;}}
     const rules=String(m.description??'');if(!rules){exclude('missing_rules');continue;}if(rules.length>3500){exclude('rules_too_long');continue;}
     const fee=m.feesEnabled===false?{rate:0,exponent:1}:m.feeSchedule;
     if(!fee||!Number.isFinite(fee.rate)||fee.rate<0||!Number.isFinite(fee.exponent)||fee.exponent<0){exclude('unknown_fees');continue;}
     const tokenIds=asArray(m.version==='v2'?m.positionIds:m.clobTokenIds).map(String),outcomes=asArray(m.outcomes);
     if(tokenIds.length!==2||outcomes.length!==2||tokenIds.some(x=>!/^\d+$/.test(x))||tokenIds[0]===tokenIds[1]){exclude('unsupported_token_mapping');continue;}
     const row={marketId:id,eventId:eventKey,eventSlug:event.slug,slug:m.slug,event:event.title,question:m.question,kind,league,startsAt:new Date(start).toISOString(),endDate:new Date(end).toISOString(),teamNames:[...teamNames],tokenIds,outcomes,fee:{rate:fee.rate,exponent:fee.exponent},volume:Number(m.volume24hr??m.volume24hrClob??0)||0,liquidity:Number(m.liquidityNum??m.liquidityClob??m.liquidity??0)||0,rules,resolutionSource:m.resolutionSource||event.resolutionSource||'',prop,parentEventId:event.parentEventId?String(event.parentEventId):null};
     row.sportsMarketType=String(m.sportsMarketType||'');row.line=Number.isFinite(m.line)?m.line:null;markets.push(row);
    }
   }
   data=null;
  }
  byLeague[league]={seriesId:SPORTS_SERIES[league],pages,eventsRead,totalReported,complete:!hasMore&&!failed,hasMore,capped:false,failed};
 }
 // Children normally carry e.teams. A known parent is a fallback, never guessed
 // from Over/Under, Yes/No, question words or the athlete's assumed current team.
 const identified=[];
 for(const m of markets){if(m.teamNames.length!==2&&m.parentEventId)m.teamNames=namesFor(null,parents.get(m.parentEventId));if(m.teamNames.length!==2){exclude('fixture_not_identified');continue;}if(m.kind==='Teams'&&!m.outcomes.every(o=>m.teamNames.some(t=>norm(o)===norm(t)||norm(t).endsWith(' '+norm(o))))){exclude('outcome_fixture_mismatch');continue;}identified.push(m);typeCounts[m.kind]=(typeCounts[m.kind]||0)+1;if(m.prop)propTypeCounts[m.prop.stat]=(propTypeCounts[m.prop.stat]||0)+1;}
 return {markets:identified,coverage:{leagues,pages:Object.values(byLeague).reduce((n,x)=>n+x.pages,0),eventsScanned:eventSeen.size,marketsScreened:seen.size,eligibleMarkets:identified.length,typeCounts,propTypeCounts,unsupportedMarketTypes,byLeague,exclusions,ruleConflicts:exclusions.rule_conflict||0,discoveryComplete:leagues.length>0&&Object.values(byLeague).every(x=>x.complete),pageSize,maxPagesPerLeague:null,paginationMode:'until_exhausted',scope:'Pregame NBA, NFL and NHL; explicit supported player and team market types'},audit};
}
