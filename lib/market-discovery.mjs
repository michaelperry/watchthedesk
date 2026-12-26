// Verified read-only Gamma discovery. No provider credentials or model calls.
export const SPORTS_SERIES={nba:'10345',nfl:'12185',nhl:'10346'};
const PROP_TYPES=new Set(['points','rebounds','assists','threes','steals','blocks','passing_yards','rushing_yards','receiving_yards','receptions','passing_touchdowns','anytime_touchdowns','two_plus_touchdowns','longest_reception','first_touchdowns']);
const TEAM_SPECIAL_TYPES=new Set(['exact_margin','q1_both_teams_to_score_points','q2_both_teams_to_score_points','q3_both_teams_to_score_points','q4_both_teams_to_score_points']);
const TOTAL_SPECIAL_TYPES=new Set(['team_offensive_yards','two_point_conversions','team_touchdowns']);
const asArray=(value,fallback=[])=>{if(Array.isArray(value))return value;try{const a=JSON.parse(value);return Array.isArray(a)?a:fallback}catch{return fallback}};
const validId=value=>typeof value==='string'?!!value.trim():Number.isSafeInteger(value)&&value>=0;
const norm=value=>String(value??'').normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,' ').toLowerCase().trim();
export function kindOfMarket(m){
 const type=String(m?.sportsMarketType??'').toLowerCase();
 if(PROP_TYPES.has(type))return 'Player props';
 if(TEAM_SPECIAL_TYPES.has(type))return 'Teams';
 if(TOTAL_SPECIAL_TYPES.has(type))return 'Totals';
 if(type==='moneyline'||/^(?:first_half|second_half|q[1-4])_moneyline$/.test(type))return 'Teams';
 if(type==='spreads'||/^(?:first_half|second_half|q[1-4])_spreads$/.test(type))return 'Spreads';
 if(type==='totals'||/^(?:(?:first_half|second_half|q[1-4])_)?team_totals$/.test(type)||/^(?:first_half|second_half|q[1-4])_totals$/.test(type))return 'Totals';
 return null;
}
const binary=(m,a,b)=>{const outcomes=asArray(m.outcomes);return outcomes.length===2&&outcomes.includes(a)&&outcomes.includes(b)};
const wordsMention=(text,name)=>(' '+norm(text)+' ').includes(' '+norm(name)+' ');
const teamAliasMatches=(name,team)=>norm(name)===norm(team)||norm(team).endsWith(' '+norm(name));
const mentionsTeam=(text,team)=>{const words=norm(team).split(' ');return words.some((_,i)=>wordsMention(text,words.slice(i).join(' ')))};
// These known team contracts retain their original rules instead of being
// coerced into a moneyline or ordinary points total.
export function specialMarketDescriptor(m){
 const type=String(m?.sportsMarketType||'').toLowerCase();if(!TEAM_SPECIAL_TYPES.has(type)&&!TOTAL_SPECIAL_TYPES.has(type))return null;
 const rules=String(m.description||''),question=String(m.question||'');if(!rules||rules.length>3500)return {excludedReason:!rules?'missing_rules':'rules_too_long'};
 if(TEAM_SPECIAL_TYPES.has(type)){
  if(type==='exact_margin'&&/^Exact Margin:\s*Other$/i.test(question)){if(!binary(m,'Yes','No')||!/neg-risk group covering every margin of victory/i.test(rules)||!/the group.s ["“]Other["”] outcome will resolve to ["“]Yes["”]/i.test(rules)||!/Otherwise, this market will resolve to ["“]No["”]/i.test(rules))return {excludedReason:'unknown_margin_field_semantics'};return {family:type,entityType:'no_result_bucket',namedTeam:null,period:'full_game',noResultOutcome:'Yes',normalResultOutcome:'No',requires:'the exact event non-result and cancellation rules; a normal winning-margin forecast cannot establish this bucket probability'};}
  if(!binary(m,'Yes','No')||!/This market will resolve to ["“]Yes["”] if /i.test(rules)||!/(?:Otherwise, this market will resolve to|and to) ["“]No["”]/i.test(rules))return {excludedReason:'unsupported_special_outcomes_or_rules'};
  if(type==='exact_margin'){
   if(!/^Exact Margin:/i.test(question)||!/(?:final score difference|winning margin|margin of victory)/i.test(rules)||!/\b(?:win(?:s)?(?: the game)? by|tie|tied|draw)\b/i.test(rules))return {excludedReason:'unknown_margin_semantics'};
   const namedTeam=question.match(/^Exact Margin:\s*(.+?)\s+by\s+(.+)$/i)?.[1]||null;
   if(namedTeam&&!wordsMention(rules,namedTeam))return {excludedReason:'special_rule_conflict'};
   return {family:type,namedTeam,period:'full_game',requires:'winning-margin evidence; an outright win alone does not imply this contract wins'};
  }
  const quarter=Number(type[1]),ordinal=['first','second','third','fourth'][quarter-1],questionQuarter=Number(question.match(/\b([1-4])Q\b/i)?.[1]||question.match(/\bQ([1-4])\b/i)?.[1]);
  if(!/Both Teams to Score Points/i.test(question)||questionQuarter!==quarter||!new RegExp('each score at least one point in the '+ordinal+' quarter','i').test(rules))return {excludedReason:'special_rule_conflict'};
  return {family:type,period:'q'+quarter,requires:'both teams must score in the specified quarter; full-game totals are not a quarter forecast'};
 }
 if(!binary(m,'Over','Under'))return {excludedReason:'unsupported_special_outcomes_or_rules'};
 const titleLine=Number(question.match(/O\/U\s*(-?\d+(?:\.\d+)?)/i)?.[1]),line=Number.isFinite(m.line)?m.line:titleLine;
 if(!Number.isFinite(line)||line<0||!Number.isFinite(titleLine)||Math.abs(titleLine-line)>1e-9)return {excludedReason:'special_rule_conflict'};
 const over=rules.match(/This market will resolve to ["“]Over["”] if ([^\n]+)/i)?.[1],under=rules.match(/This market will resolve to ["“]Under["”] if ([^\n]+)/i)?.[1],threshold=Math.floor(line)+1;
 const positive=Number(over?.match(/\b(\d+) or more\b/i)?.[1]),negative=Number(under?.match(/\bfewer than (\d+)\b/i)?.[1]);
 if(!over||!under||positive!==threshold||negative!==threshold)return {excludedReason:'special_rule_conflict'};
 const unit=type==='team_offensive_yards'?'total offensive yards':type==='team_touchdowns'?'touchdowns':'successful two-point conversions';
 if(!wordsMention(over,unit)||!wordsMention(under,unit))return {excludedReason:'unknown_team_total_semantics'};
 const namedTeam=type==='team_offensive_yards'?question.match(/^(.+?) Total Offensive Yards:/i)?.[1]:type==='team_touchdowns'?question.match(/^(.+?) Total Touchdowns:/i)?.[1]:null;
 if(type==='two_point_conversions'){if(!/the two teams combine/i.test(over)||!/the two teams combine/i.test(under))return {excludedReason:'unknown_team_total_semantics'}}
 else if(!namedTeam||!wordsMention(over,namedTeam)||!wordsMention(under,namedTeam))return {excludedReason:'special_rule_conflict'};
 return {family:type,namedTeam,line,operator:'gt',period:'full_game',stat:type};
}
function firstTouchdownDescriptor(m){
 const rules=String(m.description||''),question=String(m.question||''),other=/^Will any other player score the first touchdown\?$/i.test(question),playerName=other?'Other':question.match(/^Will (.+) score the first touchdown\?$/i)?.[1]?.trim();
 if(!playerName||playerName.length>100)return {excludedReason:'player_not_identified'};
 if(m.groupItemTitle&&norm(m.groupItemTitle)!==norm(playerName))return {excludedReason:'player_rule_mismatch'};
 if(!rules||rules.length>3500)return {excludedReason:!rules?'missing_rules':'rules_too_long'};
 if(!binary(m,'Yes','No')||!/Otherwise, this market will resolve to ["“]No["”]/i.test(rules)||!/Defensive and special teams touchdowns do not count/i.test(rules)||!/only the player credited with the receiving touchdown counts as the first touchdown scorer/i.test(rules))return {excludedReason:'unknown_first_touchdown_semantics'};
 if(other){
  if(!/first rushing or receiving touchdown in this game is scored by a player not listed in this event, or if no rushing or receiving touchdown is scored/i.test(rules)||!/this market will resolve to ["“]Yes["”]\.?\s*$/i.test(rules))return {excludedReason:'unknown_first_touchdown_field_semantics'};
  return {playerName,entityType:'unlisted_player_bucket',stat:'first_touchdowns',operator:'first_touchdown',line:null,dnpOutcome:null,inactiveRule:'not_applicable_to_field_bucket',noTouchdownOutcome:'Yes',noResultOutcome:'Yes',evidenceCapability:'unsupported_first_touchdown_history',requires:'play-by-play first scorer and event field membership; total touchdowns cannot establish first-scorer probability'};
 }
 const winning=rules.match(/This market will resolve to ["“]Yes["”] if ([\s\S]+?)(?=Otherwise,)/i)?.[1];
 if(!winning||!wordsMention(winning,playerName)||!/scores the first rushing or receiving touchdown in this game/i.test(winning)||!/If the player is inactive or does not play, this market will resolve to ["“]No["”]/i.test(rules)||!/["“]Other["”] outcome resolves ["“]Yes["”]/i.test(rules))return {excludedReason:'unknown_first_touchdown_semantics'};
 return {playerName,entityType:'player',stat:'first_touchdowns',operator:'first_touchdown',line:null,dnpOutcome:'No',noResultRule:'Other outcome resolves Yes; exact event rules retained',countedTouchdowns:'first rushing or receiving touchdown only; passing credit belongs to the receiver; defensive and special teams touchdowns excluded',evidenceCapability:'unsupported_first_touchdown_history',requires:'play-by-play first-touchdown history; never infer first scorer from anytime or total touchdowns'};
}
export function propDescriptor(m){
 const stat=String(m?.sportsMarketType??'').toLowerCase();if(!PROP_TYPES.has(stat))return null;
 if(stat==='first_touchdowns')return firstTouchdownDescriptor(m);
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
// Shared identity checks only; broad daily discovery never weakens the
// existing fixture/side contract needed for independent sports forecasts.
export {namesFor as sportsFixtureNames};
export function sportsFixtureIdentityReason(m){
 if(m.teamNames.length!==2)return 'fixture_not_identified';
 if(m.prop?.stat==='first_touchdowns'&&!m.teamNames.every(name=>mentionsTeam(m.rules,name)))return 'first_touchdown_fixture_mismatch';
 if(m.special&&(!m.teamNames.every(name=>mentionsTeam(m.rules,name))||m.special.namedTeam&&!m.teamNames.some(name=>teamAliasMatches(m.special.namedTeam,name))))return 'special_fixture_mismatch';
 if(m.kind==='Teams'&&!m.special&&!m.outcomes.every(o=>m.teamNames.some(t=>norm(o)===norm(t)||norm(t).endsWith(' '+norm(o)))))return 'outcome_fixture_mismatch';
 return null;
}
export async function discoverSportsMarkets(opts,get=fetch,now=Date.now()){
 const leagues=opts.league==='all'?Object.keys(SPORTS_SERIES):SPORTS_SERIES[opts.league]?[opts.league]:[];
 const horizon=now+Number(opts.hours??72)*3600000,pageSize=20;
 const markets=[],audit=[],seen=new Set(),eventSeen=new Set(),parents=new Map(),exclusions={},byLeague={},typeCounts={},propTypeCounts={},unsupportedMarketTypes={};
 const exclude=reason=>{exclusions[reason]=(exclusions[reason]||0)+1;};
 for(const league of leagues){
  const initialEvents=eventSeen.size;
  let hasMore=true,totalReported=null,pages=0,eventsRead=0,failed=false;
  while(hasMore){
   const params=new URLSearchParams({series_id:SPORTS_SERIES[league],active:'true',closed:'false',limit:String(pageSize),offset:String(pages*pageSize),order:'id',ascending:'true',start_time_min:new Date(now).toISOString(),start_time_max:new Date(horizon).toISOString(),end_date_min:new Date(now).toISOString()});
   const url='https://gamma-api.polymarket.com/events/pagination?'+params;
   let data;
   try{const response=await get(url,{redirect:'manual',headers:{Accept:'application/json'},signal:AbortSignal.timeout(20000)});audit.push({url,status:response.status,at:new Date().toISOString()});if(!response.ok)throw Error('discovery_http_'+response.status);data=await response.json();}
   catch(error){failed=true;exclude('discovery_unavailable');audit.push({url,status:'unavailable',at:new Date().toISOString()});break;}
   if(!Array.isArray(data)&&!Array.isArray(data?.data)&&!Array.isArray(data?.events)){failed=true;exclude('invalid_discovery_response');break;}
   const events=Array.isArray(data)?data:Array.isArray(data.data)?data.data:data.events;
   pages++;eventsRead+=events.length;
   if(data.pagination?.hasMore!=null&&typeof data.pagination.hasMore!=='boolean'){
    failed=true;exclude('invalid_discovery_pagination');break;
   }
   const reported=data.pagination?.totalResults;
   if(reported!=null){
    const total=typeof reported==='string'&&/^\d+$/.test(reported)?Number(reported):reported;
    if(!Number.isSafeInteger(total)||total<0){failed=true;exclude('invalid_event_count');break;}
    totalReported=Math.max(totalReported??0,total);
   }
   hasMore=typeof data.pagination?.hasMore==='boolean'?data.pagination.hasMore:events.length===pageSize;
   if(!events.length){if(hasMore){failed=true;exclude('empty_page_with_more');}hasMore=false;break;}
   const before=eventSeen.size;
   for(const event of events){
    const identifier=event?.id??event?.slug,inventory=asArray(event?.markets,null);
    if(!validId(identifier)||!inventory||inventory.some(m=>!validId(m?.id))){failed=true;exclude('invalid_event_inventory');break;}
    const eventKey=String(identifier);
    if(eventSeen.has(eventKey))continue;eventSeen.add(eventKey);
    // Retain fixture identity only, never a raw event/market graph.
    const teamNames=namesFor(event,parents.get(String(event.parentEventId)));
    parents.set(eventKey,{teams:teamNames.map(name=>({name}))});
    for(const m of inventory){
     const id=String(m.id??'');if(!id||seen.has(id))continue;seen.add(id);
     if(m.active!==true||m.closed||m.acceptingOrders!==true||m.enableOrderBook!==true){exclude('not_open');continue;}
     const start=Date.parse(m.gameStartTime||m.eventStartTime||event.startTime),end=Date.parse(m.endDate||event.endDate);
     if(!Number.isFinite(start)||!Number.isFinite(end)){exclude('missing_fixture_time');continue;}
     if(start<=now+180000||start>horizon||end<=now){exclude('outside_pregame_window');continue;}
     const kind=kindOfMarket(m);if(!kind){exclude('unsupported_market_type');const type=String(m.sportsMarketType||'unknown');unsupportedMarketTypes[type]=(unsupportedMarketTypes[type]||0)+1;continue;}
     if(opts.kind&&opts.kind!=='All markets'&&opts.kind!==kind){exclude('market_filter');continue;}
     let special=null;if(TEAM_SPECIAL_TYPES.has(m.sportsMarketType)||TOTAL_SPECIAL_TYPES.has(m.sportsMarketType)){special=specialMarketDescriptor(m);if(!special||special.excludedReason){exclude(special?.excludedReason||'unknown_special_semantics');unsupportedMarketTypes[m.sportsMarketType]=(unsupportedMarketTypes[m.sportsMarketType]||0)+1;continue;}}
     let prop=null;if(kind==='Player props'){prop=propDescriptor(m);if(!prop||prop.excludedReason){exclude(prop?.excludedReason||'unknown_prop_semantics');unsupportedMarketTypes[m.sportsMarketType]=(unsupportedMarketTypes[m.sportsMarketType]||0)+1;continue;}}
     const rules=String(m.description??'');if(!rules){exclude('missing_rules');continue;}if(rules.length>3500){exclude('rules_too_long');continue;}
     const fee=m.feesEnabled===false?{rate:0,exponent:1}:m.feeSchedule;
     if(!fee||!Number.isFinite(fee.rate)||fee.rate<0||!Number.isFinite(fee.exponent)||fee.exponent<0){exclude('unknown_fees');continue;}
     const tokenIds=asArray(m.version==='v2'?m.positionIds:m.clobTokenIds).map(String),outcomes=asArray(m.outcomes);
     if(tokenIds.length!==2||outcomes.length!==2||tokenIds.some(x=>!/^\d+$/.test(x))||tokenIds[0]===tokenIds[1]){exclude('unsupported_token_mapping');continue;}
     const row={marketId:id,eventId:eventKey,eventSlug:event.slug,slug:m.slug,event:event.title,question:m.question,kind,league,startsAt:new Date(start).toISOString(),endDate:new Date(end).toISOString(),teamNames:[...teamNames],tokenIds,outcomes,fee:{rate:fee.rate,exponent:fee.exponent},volume:Number(m.volume24hr??m.volume24hrClob??0)||0,liquidity:Number(m.liquidityNum??m.liquidityClob??m.liquidity??0)||0,rules,resolutionSource:m.resolutionSource||event.resolutionSource||'',prop,special,parentEventId:event.parentEventId?String(event.parentEventId):null};
     row.sportsMarketType=String(m.sportsMarketType||'');row.line=Number.isFinite(m.line)?m.line:null;markets.push(row);
    }
   }
   if(failed)break;
   if(eventSeen.size===before){failed=true;exclude('repeated_discovery_page');break;}
   data=null;
  }
  // A terminal page can be short or overlap an earlier one. Counting rows
  // across leagues would let a healthy series conceal a truncated one.
  const distinctEvents=eventSeen.size-initialEvents;
  if(!failed&&totalReported!==null&&distinctEvents<totalReported){failed=true;exclude('incomplete_event_count');}
  byLeague[league]={seriesId:SPORTS_SERIES[league],pages,eventsRead,distinctEvents,totalReported,complete:!hasMore&&!failed,hasMore,capped:false,failed};
 }
 // Children normally carry e.teams. A known parent is a fallback, never guessed
 // from Over/Under, Yes/No, question words or the athlete's assumed current team.
 const identified=[];
 for(const m of markets){if(m.teamNames.length!==2&&m.parentEventId)m.teamNames=namesFor(null,parents.get(m.parentEventId));if(m.teamNames.length!==2){exclude('fixture_not_identified');continue;}if(m.prop?.stat==='first_touchdowns'&&!m.teamNames.every(name=>mentionsTeam(m.rules,name))){exclude('first_touchdown_fixture_mismatch');unsupportedMarketTypes.first_touchdowns=(unsupportedMarketTypes.first_touchdowns||0)+1;continue;}if(m.special&&(!m.teamNames.every(name=>mentionsTeam(m.rules,name))||m.special.namedTeam&&!m.teamNames.some(name=>teamAliasMatches(m.special.namedTeam,name)))){exclude('special_fixture_mismatch');continue;}if(m.kind==='Teams'&&!m.special&&!m.outcomes.every(o=>m.teamNames.some(t=>norm(o)===norm(t)||norm(t).endsWith(' '+norm(o))))){exclude('outcome_fixture_mismatch');continue;}identified.push(m);typeCounts[m.kind]=(typeCounts[m.kind]||0)+1;if(m.prop)propTypeCounts[m.prop.stat]=(propTypeCounts[m.prop.stat]||0)+1;}
 return {markets:identified,coverage:{leagues,pages:Object.values(byLeague).reduce((n,x)=>n+x.pages,0),eventsScanned:eventSeen.size,marketsScreened:seen.size,eligibleMarkets:identified.length,typeCounts,propTypeCounts,unsupportedMarketTypes,byLeague,exclusions,ruleConflicts:(exclusions.rule_conflict||0)+(exclusions.special_rule_conflict||0),discoveryComplete:leagues.length>0&&Object.values(byLeague).every(x=>x.complete),pageSize,maxPagesPerLeague:null,paginationMode:'until_exhausted',scope:'Pregame NBA, NFL and NHL; explicit supported player and team market types'},audit};
}
