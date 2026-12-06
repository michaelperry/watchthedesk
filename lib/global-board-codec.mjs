// Lossless, bounded-book global input. No provider calls, forecasts, selection,
// probability guesses or persistence. Call addPacket, then discard the raw page.
import {createHash} from 'node:crypto';
const bytes=value=>Buffer.byteLength(typeof value==='string'?value:JSON.stringify(value));
const digest=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const pool=()=>({values:[],ids:new Map(),put(value){const key=JSON.stringify(value??null);if(!this.ids.has(key)){this.ids.set(key,this.values.length);this.values.push(value??null)}return this.ids.get(key)}});
const NUM=/^(?:\d+(?:\.\d+)?|\.\d+)/,NUM_VALUE=/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;
const CALENDAR=/^(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December)\b/;
const CHECK_FIELDS=new Set(['observedAt','checkedAt','capturedAt','sourceAsOf','availabilityObservedAt','dataUpdatedAt','sourceUpdatedAt']);
const CONTEXT_COLUMNS=['event','kind','sportsMarketType','questionTemplate','rulesTemplate','baseVariables','proposition','special','player','fixtures','matchedSources','resolutionSource','outcomeTemplates'];
const ROW_COLUMNS=['market','argumentOverrides','sample','sportsbookReferences'];
const norm=s=>String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const sameTeam=(a,b)=>{a=norm(a);b=norm(b);return !!a&&!!b&&(a===b||a.endsWith(' '+b)||b.endsWith(' '+a));};
const fixtureFor=(q,e)=>{if(e.league&&e.league!==q.league||!q.teamNames||!e.teams||q.teamNames.length!==2||e.teams.length!==2||!Number.isFinite(Date.parse(q.startsAt))||!Number.isFinite(Date.parse(e.date))||Math.abs(Date.parse(q.startsAt)-Date.parse(e.date))>1800000)return false;const matches=q.teamNames.map(t=>e.teams.map((x,i)=>sameTeam(t,x.name)?i:-1).filter(i=>i>=0));return matches.every(x=>x.length===1)&&matches[0][0]!==matches[1][0];};

export function encodeGlobalTemplate(text,variables){
 if(typeof text!=='string')throw Error('Exact contract text is required.');
 const candidates=variables.map((v,index)=>({text:typeof v==='string'?v:'',index})).filter(v=>v.text&&!NUM_VALUE.test(v.text)&&CALENDAR.exec(v.text)?.[0]!==v.text).sort((a,b)=>b.text.length-a.text.length||a.index-b.index),parts=[];let literal='';
 const flush=()=>{if(literal){parts.push(literal);literal=''}};
 for(let at=0;at<text.length;){const entity=candidates.find(v=>text.startsWith(v.text,at));if(entity){flush();parts.push(entity.index);at+=entity.text.length;continue;}const value=NUM.exec(text.slice(at))?.[0]||CALENDAR.exec(text.slice(at))?.[0];if(value){flush();parts.push(variables.length);variables.push(value);at+=value.length;continue;}literal+=text[at++];}flush();return parts;
}
export const decodeGlobalTemplate=(parts,variables)=>parts.map(p=>typeof p==='number'?variables[p]:p).join('');

function gameTables(games){
 const tables=[],tableIds=new Map(),order=[];
 for(const game of games||[]){const hasStats=game.stats!==null&&typeof game.stats==='object'&&!Array.isArray(game.stats),columns=Object.keys(game).filter(k=>k!=='stats'||!hasStats),statColumns=hasStats?Object.keys(game.stats):null,signature=JSON.stringify([columns,statColumns]);if(!tableIds.has(signature)){tableIds.set(signature,tables.length);tables.push({columns,statColumns,rows:[]})}const id=tableIds.get(signature),table=tables[id],row=table.rows.length;table.rows.push([...columns.map(k=>game[k]),...(hasStats?[statColumns.map(k=>game.stats[k])]:[])]);order.push([id,row]);}
 return {tables,order};
}
function playerProjection(p){return {id:p.id,league:p.league,playerId:p.playerId,playerName:p.playerName,teamId:p.teamId,teamName:p.teamName,season:p.season,observedAt:p.observedAt,availability:p.availability,availabilityObservedAt:p.availabilityObservedAt,availabilityScope:p.availabilityScope,injury:p.injury,fixtureAt:p.fixtureAt,fixtureId:p.fixtureId,fixtureSource:p.fixtureSource,requestedNames:p.requestedNames,missingStats:p.missingStats,excludedDnp:p.excludedDnp,excludedMissing:p.excludedMissing,excludedFuture:p.excludedFuture,notes:p.notes,sources:p.sources||[],...(p.nflverse?{nflverse:p.nflverse}:{}),...(p.availabilityEvidence?{availabilityEvidence:p.availabilityEvidence}:{}),...(p.news?{news:p.news}:{}),games:gameTables(p.games)};}
function executionFor(q,bankroll){
 if(!q.book||!Array.isArray(q.book.asks)||!q.fee||!Number.isFinite(q.fee.rate)||q.fee.rate<0||!Number.isFinite(q.fee.exponent)||q.fee.exponent<0)throw Error('Original fee and visible ask data are required.');
 const levels=q.book.asks.map(l=>[Number(l.price),Number(l.size)]).sort((a,b)=>a[0]-b[0]);if(levels.some(([p,n])=>!Number.isFinite(p)||!Number.isFinite(n)||p<=0||p>=1||n<=0))throw Error('Malformed ask levels cannot enter a global board.');
 if(!levels.length)throw Error('A captured option requires visible asks.');
 const minSize=q.book.minSize;if(!Number.isFinite(minSize)||minSize<=0)throw Error('Captured minimum order size is required.');
 const unit=p=>p+q.fee.rate*Math.pow(p*(1-p),q.fee.exponent);let remaining=minSize,minCost=0,cost=0;const prefix=[];
 for(const [p,n] of levels){prefix.push([p,n]);cost+=n*unit(p);const take=Math.min(remaining,n);minCost+=take*unit(p);remaining-=take;if(cost>=bankroll&&remaining<=0)break;}
 let minStake=remaining>1e-8?null:Math.ceil((minCost-1e-9)*100)/100,maxStake=remaining>1e-8?0:Math.floor((Math.min(bankroll,cost)+1e-9)*100)/100;if(minStake===null||minStake>maxStake){minStake=null;maxStake=0;}
 const curve=levels[0][1]*unit(levels[0][0])>=bankroll?levels[0][0]:prefix;
 return {curve,minStake,maxStake,bid:q.book.bid??null,fee:q.fee,minSize,warnings:q.book.warnings||[],fillPolicy:q.book.fillPolicy||{executionPolicy:'visible_ask_depth'},fundable:q.fundable!==false,observedAt:q.book.observedAt||q.book.at,bookStateAt:q.book.bookStateAt??null};
}

export function createGlobalBoardBuilder({options,createdAt}={}){
 if(!options||!Number.isFinite(options.stake)||options.stake<=0)throw Error('A positive hypothetical bankroll is required.');
 const P=Object.fromEntries(['sources','texts','literals','templates','events','players','evidence','propositions','specials','sampleColumns','samples','histories','executionContexts','times','pricing','references','observations','groups'].map(k=>[k,pool()]));
 const groups=[],priceRows=[],optionMap=new Map(),tokenIds=new Set(),marketIds=new Set(),sourcePackets=[],byType={},byTypeOutcomes={},examples=[];let markets=0,outcomes=0,closed=false;
 const encode=(value,dynamic=false,key='')=>{if(value===undefined)return undefined;if(Array.isArray(value))return !dynamic&&key==='recentValues'?{$a:P.histories.put(value.map(v=>encode(v,dynamic)))}:value.map(v=>encode(v,dynamic));if(value&&typeof value==='object'){if(Object.keys(value).some(k=>['$s','$t','$c','$o','$a'].includes(k)))return {$o:Object.entries(value).map(([k,v])=>[k,encode(v,dynamic,k)])};return Object.fromEntries(Object.entries(value).filter(([,v])=>v!==undefined).map(([k,v])=>[k,encode(v,dynamic,k)]));}if(typeof value!=='string')return value;if(/^https:\/\//.test(value))return {$s:P.sources.put(value)};if(!dynamic&&CHECK_FIELDS.has(key))return {$c:P.observations.put(value)};return !dynamic&&value.length>=16?{$t:P.texts.put(value)}:value;};
 const template=parts=>P.templates.put(parts.flatMap(p=>typeof p==='number'?[p]:p.split(/(\n)/).filter(Boolean).map(t=>'t'+P.texts.put(t))));
 const sample=value=>value?P.samples.put([P.sampleColumns.put(Object.keys(value)),Object.entries(value).map(([k,v])=>encode(v,false,k))]):P.samples.put(null);
 function addMarket(qs,packetKey,localPlayers,localEvidence,forcedOrdinal=null,preparedExecution=null){
  const q=qs[0];if(marketIds.has(q.marketId))throw Error('A market appeared in more than one capture packet.');marketIds.add(q.marketId);
  if(qs.some(o=>['rules','question','startsAt','kind','league','sportsMarketType','playerEvidenceId','url'].some(k=>o[k]!==q[k])||['prop','special','teamNames','matchedSources','propSample'].some(k=>JSON.stringify(o[k]??null)!==JSON.stringify(q[k]??null))))throw Error('Market outcomes disagree about their immutable contract or evidence.');
  const ordinal=forcedOrdinal??markets,variables=[q.prop?.playerName??null,q.prop?.line??q.line??null,q.prop?.sourceTriggerLine??null,q.teamNames?.[0]??null,q.teamNames?.[1]??null];
  const questionParts=encodeGlobalTemplate(q.question,variables),ruleParts=encodeGlobalTemplate(q.rules,variables),outcomeParts=qs.map(o=>encodeGlobalTemplate(o.outcome,variables));
  if(decodeGlobalTemplate(questionParts,variables)!==q.question||decodeGlobalTemplate(ruleParts,variables)!==q.rules||outcomeParts.some((p,i)=>decodeGlobalTemplate(p,variables)!==qs[i].outcome))throw Error('Exact contract round-trip failed.');
  let proposition=null;if(q.prop){const value={...q.prop},fields=['playerName','line','sourceTriggerLine'].filter(k=>Object.hasOwn(value,k));for(const k of fields)delete value[k];proposition=[fields,value];}
  if(q.playerEvidenceId&&!localPlayers.has(q.playerEvidenceId))throw Error('A captured player evidence identity is missing from its source packet.');
  const player=localPlayers.get(q.playerEvidenceId)??null,fixtures=localEvidence.filter(e=>fixtureFor(q,e.original)&&(q.matchedSources||[]).includes(e.original.source)).map(e=>e.id),references=(q.sportsbookReferences||[]).map(r=>P.references.put(encode(r,true)));
  const context=[P.events.put(encode({event:q.event,league:q.league,startsAt:q.startsAt,endDate:q.endDate,teamNames:q.teamNames})),q.kind,q.sportsMarketType??null,template(questionParts),template(ruleParts),[encode(variables[0]),encode(variables[3]),encode(variables[4]),variables.length],P.propositions.put(encode(proposition)),P.specials.put(encode(q.special??null)),player,fixtures,(q.matchedSources||[]).map(s=>P.sources.put(s)),q.resolutionSource?P.sources.put(q.resolutionSource):null,outcomeParts.map(template)];
  const groupId=P.groups.put(context);if(!groups[groupId])groups[groupId]={context,defaults:null,rows:[]};const group=groups[groupId],dynamic=variables.filter((_,i)=>![0,3,4].includes(i)).map(v=>P.literals.put(v));if(!group.defaults)group.defaults=dynamic;const overrides=[];dynamic.forEach((v,i)=>{if(v!==group.defaults[i])overrides.push(i,v)});
  group.rows.push([ordinal,overrides,sample(q.propSample??null),references]);
  const prices=qs.map((quote,index)=>{if(tokenIds.has(quote.tokenId))throw Error('Duplicate canonical outcome identity.');tokenIds.add(quote.tokenId);const alias='m'+ordinal+'o'+index;optionMap.set(alias,{tokenId:quote.tokenId,marketId:q.marketId,packetKey});const e=preparedExecution?.[index]||executionFor(quote,options.stake),execution=P.executionContexts.put(encode({fee:e.fee,minSize:e.minSize,warnings:e.warnings,fillPolicy:e.fillPolicy,fundable:e.fundable},true)),time=P.times.put({observedAt:e.observedAt,bookStateAt:e.bookStateAt});outcomes++;return P.pricing.put([e.curve,e.bid,execution,time,e.minStake,e.maxStake]);});
  priceRows.push([ordinal,prices]);markets++;byType[q.kind]=(byType[q.kind]||0)+1;byTypeOutcomes[q.kind]=(byTypeOutcomes[q.kind]||0)+qs.length;if(examples.length<3)examples.push({question:q.question,event:q.event,kind:q.kind});
 }
 function addPacket(packet,{packetKey}={}){
  if(closed)throw Error('Board is already finalized.');if(!packet||!Array.isArray(packet.quotes)||typeof packetKey!=='string'||!packetKey)throw Error('Captured packet and immutable source packet key are required.');
  const localPlayers=new Map();for(const p of packet.players||[]){const id=P.players.put(encode(playerProjection(p)));localPlayers.set(p.id,id);}const localEvidence=(packet.evidence||[]).map(e=>{const {sportsbookReferences,...rest}=e;return {original:e,id:P.evidence.put(encode(rest))}}),marketMap=new Map();
  for(const q of packet.quotes){if(typeof q.tokenId!=='string'||!q.tokenId||typeof q.marketId!=='string'||!q.marketId)throw Error('Canonical captured IDs are required.');if(!marketMap.has(q.marketId))marketMap.set(q.marketId,[]);marketMap.get(q.marketId).push(q);}for(const quotes of marketMap.values())addMarket(quotes,packetKey,localPlayers,localEvidence);
  sourcePackets.push({packetKey,markets:marketMap.size,outcomes:packet.quotes.length,identityHash:digest(packet.quotes.map(q=>[q.tokenId,q.marketId,packetKey]))});return api;
 }
 function finalize(){
  closed=true;const {stake,...scope}=options;
  const input={version:'global-board-v2',encoding:{aliases:'In every market row, ordinal M identifies its market. Outcome O has exact alias mMoO, e.g. m12o1. Every supplied outcome appears once. Never invent aliases.',contextColumns:CONTEXT_COLUMNS,rowColumns:ROW_COLUMNS,variables:'context.baseVariables is [playerName,team0,team1,variableCount]. Create variableCount null slots, setting positions0,3,4 from its first3 cells; fill positions1,2,5,6,... with group.defaults literal IDs. Apply row.argumentOverrides as flat [dynamicPosition,literalID] pairs first. Literal IDs index literals. In templates, integers index this reconstructed variables vector; tN indexes texts[N]. Concatenate exactly to recover original question/outcome/settlement text. No threshold arithmetic.',propositions:'A nonnull proposition is [variableFieldNames,remainingFields]. Restore only listed fields from playerName=variables[0], line=variables[1], sourceTriggerLine=variables[2]. Absent fields remain absent.',values:'{$s:N}=sources[N]; {$t:N}=texts[N]; {$c:N}=execution.observations[N]; {$a:N}=histories[N]. {$o:[[key,value],...]} is an escaped original object. Resolve these value markers before other tables.',samples:'A nonnull samples item is [sampleColumnsIndex,cells]. Reconstruct its exact fields by matching sampleColumns[index] to cells, resolving value markers.',games:'Player games contain tables plus order. A game table row follows columns, with its final cell following statColumns. order lists [table,row] pairs and preserves every original appearance, null, zero, source and provenance.',pricingColumns:['curve','bid','executionContext','timestamps','minStake','maxExecutableStake'],curve:'A numeric curve is an exact ask with enough shares for ANY permitted spend up to bankroll. An array retains exact [price,availableShares] levels sufficient for bankroll or all visible levels when insufficient. Lowest asks fill first. Fee/share=rate*(price*(1-price))^exponent. Minimum shares, weighted price impact and total fee-inclusive cost apply. No midpoint fills; original captured packets validate final positions.',coverage:'All options supplied is not a verified per-outcome model judgment.'},sources:P.sources.values,texts:P.texts.values,literals:P.literals.values,templates:P.templates.values,events:P.events.values,players:P.players.values,evidence:P.evidence.values,propositions:P.propositions.values,specials:P.specials.values,sampleColumns:P.sampleColumns.values,samples:P.samples.values,histories:P.histories.values,groups,scope,execution:{capturedAt:createdAt??null,contexts:P.executionContexts.values,timestamps:P.times.values,pricing:P.pricing.values,sportsbookReferences:P.references.values,observations:P.observations.values,quotes:priceRows},bankroll:stake};
  const canonicalMap=[...optionMap].map(([alias,o])=>[alias,o.tokenId,o.marketId,o.packetKey]),audit={providedMarkets:markets,providedOutcomes:outcomes,byType,byTypeOutcomes,examples,canonicalMapHash:digest(canonicalMap),inputHash:digest(input),allInputProvided:true,individuallyEvaluatedOutcomes:null,rawBooksRetained:false,sourcePackets,claim:'Every supplied captured option is present; a provider receipt does not prove a separate evaluation of every outcome.'};
  return {input,optionMap,audit,bytes:bytes(input)};
 }
 const api={addPacket,finalize};return api;
}
export function buildGlobalBoard(packet,{packetKey='packet:0'}={}){return createGlobalBoardBuilder({options:packet.options,createdAt:packet.createdAt}).addPacket(packet,{packetKey}).finalize();}

export function resolveGlobalOptions(raw,board){
 if(!raw||!Array.isArray(raw.plays))throw Error('A structured global ballot is required.');
 const resolve=play=>{if(!play||!board.optionMap.has(play.option))throw Error('Unknown immutable option alias.');const binding=board.optionMap.get(play.option);if(!Array.isArray(play.sources))throw Error('Supplied source indexes are required.');return {...play,...binding,sources:play.sources.map(i=>{if(!Number.isInteger(i)||typeof board.input.sources[i]!=='string')throw Error('Unknown source alias.');return board.input.sources[i]})};};
 return {...raw,bestPick:raw.bestPick?resolve(raw.bestPick):null,plays:raw.plays.map(resolve)};
}

export function decodeGlobalValue(value,input){
 if(Array.isArray(value))return value.map(v=>decodeGlobalValue(v,input));
 if(value&&typeof value==='object'){
  if(Object.keys(value).length===1){if('$s'in value)return input.sources[value.$s];if('$t'in value)return input.texts[value.$t];if('$c'in value)return input.execution.observations[value.$c];if('$a'in value)return decodeGlobalValue(input.histories[value.$a],input);if('$o'in value)return Object.fromEntries(value.$o.map(([k,v])=>[k,decodeGlobalValue(v,input)]));}
  return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,decodeGlobalValue(v,input)]));
 }
 return value;
}
export function decodeGlobalMarket(board,ordinal){
 const input=board.input,group=input.groups.find(g=>g.rows.some(r=>r[0]===ordinal));if(!group)throw Error('Unknown market ordinal.');const row=group.rows.find(r=>r[0]===ordinal),c=group.context,ids=[...group.defaults];for(let i=0;i<row[1].length;i+=2)ids[row[1][i]]=row[1][i+1];const base=decodeGlobalValue(c[5],input),variables=Array(base[3]).fill(null);variables[0]=base[0];variables[3]=base[1];variables[4]=base[2];let d=0;for(let i=0;i<variables.length;i++)if(![0,3,4].includes(i))variables[i]=input.literals[ids[d++]];
 const text=id=>decodeGlobalTemplate(input.templates[id].map(p=>typeof p==='number'?p:input.texts[Number(p.slice(1))]),variables),player=c[8]===null?null:decodeGlobalValue(input.players[c[8]],input);
 if(player){const {tables,order}=player.games;player.games=order.map(([table,index])=>{const t=tables[table],r=t.rows[index];return {...Object.fromEntries(t.columns.map((key,i)=>[key,r[i]])),...(t.statColumns===null?{}:{stats:Object.fromEntries(t.statColumns.map((key,i)=>[key,r[t.columns.length][i]]))})};});}
 const encodedProp=decodeGlobalValue(input.propositions[c[6]],input),proposition=encodedProp?.[1]??null;if(proposition)for(const field of encodedProp[0])proposition[field]=variables[{playerName:0,line:1,sourceTriggerLine:2}[field]];
 const encodedSample=input.samples[row[2]],propSample=encodedSample?Object.fromEntries(input.sampleColumns[encodedSample[0]].map((key,i)=>[key,decodeGlobalValue(encodedSample[1][i],input)])):null;
 return {ordinal,...decodeGlobalValue(input.events[c[0]],input),kind:c[1],sportsMarketType:c[2],question:text(c[3]),rules:text(c[4]),outcomes:c[12].map(text),variables,prop:proposition,special:decodeGlobalValue(input.specials[c[7]],input),player,evidence:c[9].map(i=>decodeGlobalValue(input.evidence[i],input)),matchedSources:c[10].map(i=>input.sources[i]),resolutionSource:c[11]===null?null:input.sources[c[11]],propSample,sportsbookReferences:row[3].map(i=>decodeGlobalValue(input.execution.sportsbookReferences[i],input)),execution:input.execution.quotes.find(r=>r[0]===ordinal)[1].map(i=>{const [curve,bid,context,timestamps,minStake,maxExecutableStake]=input.execution.pricing[i];return {curve,bid,...decodeGlobalValue(input.execution.contexts[context],input),...input.execution.timestamps[timestamps],minStake,maxExecutableStake};})};
}

// Sparse dictionaries retain global indexes, so every alias and source reference
// remains valid across shards. Only reachable values survive; null holes cannot
// turn an unused player's history into thousands of repeated input tokens.
function subsetBoard(board,ordinals){
 const keep=new Set(ordinals),input=board.input,groups=input.groups.map(g=>({...g,rows:g.rows.filter(r=>keep.has(r[0]))})).filter(g=>g.rows.length),optionMap=new Map([...board.optionMap].filter(([alias])=>keep.has(Number(alias.match(/^m(\d+)o\d+$/)?.[1]))));
 const tables=['sources','texts','literals','templates','events','players','evidence','propositions','specials','sampleColumns','samples','histories','contexts','timestamps','pricing','sportsbookReferences','observations'],used=Object.fromEntries(tables.map(k=>[k,new Set()])),get=k=>input[k]??input.execution[k];
 const walk=value=>{if(Array.isArray(value)){value.forEach(walk);return;}if(!value||typeof value!=='object')return;if(Object.keys(value).length===1){if('$s'in value)return mark('sources',value.$s);if('$t'in value)return mark('texts',value.$t);if('$c'in value)return mark('observations',value.$c);if('$a'in value)return mark('histories',value.$a);if('$o'in value){value.$o.forEach(([,v])=>walk(v));return;}}Object.values(value).forEach(walk);};
 const mark=(kind,id)=>{if(id===null||id===undefined||used[kind].has(id))return;const value=get(kind)?.[id];if(value===undefined)throw Error('Global board references a missing dictionary value.');used[kind].add(id);if(kind==='templates'){for(const p of value)if(typeof p==='string')mark('texts',Number(p.slice(1)));}else if(kind==='pricing'){mark('contexts',value[2]);mark('timestamps',value[3]);}else if(kind==='samples'&&value){mark('sampleColumns',value[0]);walk(value[1]);}else walk(value);};
 for(const g of groups){const c=g.context;mark('events',c[0]);mark('templates',c[3]);mark('templates',c[4]);walk(c[5]);mark('propositions',c[6]);mark('specials',c[7]);mark('players',c[8]);c[9].forEach(i=>mark('evidence',i));c[10].forEach(i=>mark('sources',i));mark('sources',c[11]);c[12].forEach(i=>mark('templates',i));g.defaults.forEach(i=>mark('literals',i));for(const r of g.rows){for(let i=1;i<r[1].length;i+=2)mark('literals',r[1][i]);mark('samples',r[2]);r[3].forEach(i=>mark('sportsbookReferences',i));}}
 const quotes=input.execution.quotes.filter(r=>keep.has(r[0]));quotes.forEach(([,prices])=>prices.forEach(i=>mark('pricing',i)));const prune=k=>{const n=used[k].size?Math.max(...used[k])+1:0;return Array.from({length:n},(_,i)=>used[k].has(i)?get(k)[i]:null);},result={...input,groups,execution:{...input.execution,quotes}};for(const k of tables){if(k in input)result[k]=prune(k);else result.execution[k]=prune(k);}
 const byType={},byTypeOutcomes={};for(const g of groups){byType[g.context[1]]=(byType[g.context[1]]||0)+g.rows.length;byTypeOutcomes[g.context[1]]=(byTypeOutcomes[g.context[1]]||0)+g.rows.length*g.context[12].length;}
 const partial={input:result,optionMap},examples=ordinals.slice(0,3).map(id=>{const m=decodeGlobalMarket(partial,id);return {question:m.question,event:m.event,kind:m.kind};});
 return {...partial,audit:{...board.audit,providedMarkets:keep.size,providedOutcomes:optionMap.size,byType,byTypeOutcomes,examples,canonicalMapHash:digest([...optionMap].map(([a,o])=>[a,o.tokenId,o.marketId,o.packetKey])),inputHash:digest(result)},bytes:bytes(result)};
}
export function partitionGlobalBoard(board,{fits,maxShards=3,maxBytes=null}={}){
 if(typeof fits!=='function'){if(!Number.isFinite(maxBytes)||maxBytes<=0)throw Error('Exact request-fit callback or explicit byte bound is required.');fits=b=>b.bytes<=maxBytes;}
 if(!Number.isInteger(maxShards)||maxShards<1||maxShards>16)throw Error('Invalid bounded shard count.');if(fits(board))return {boards:[board],tooLarge:false,complete:true};
 const ordinals=board.input.groups.flatMap(g=>g.rows.map(r=>r[0]));
 for(let count=2;count<=Math.min(maxShards,ordinals.length);count++){const size=Math.ceil(ordinals.length/count),boards=[];for(let i=0;i<ordinals.length;i+=size)boards.push(subsetBoard(board,ordinals.slice(i,i+size)));if(boards.every(fits)){const aliases=boards.flatMap(b=>[...b.optionMap.keys()]);if(aliases.length!==board.optionMap.size||new Set(aliases).size!==aliases.length)throw Error('Global partition omitted or duplicated an outcome.');return {boards,tooLarge:false,complete:true};}}
 // Prop histories make market rows very unequal. A byte/token-fit prefix search
 // prevents one history-heavy tail from failing an otherwise feasible 3-way fit.
 const packed=[];let at=0;while(at<ordinals.length&&packed.length<maxShards){let lo=1,hi=ordinals.length-at,best=null;while(lo<=hi){const n=Math.floor((lo+hi)/2),candidate=subsetBoard(board,ordinals.slice(at,at+n));if(fits(candidate)){best={n,candidate};lo=n+1;}else hi=n-1;}if(!best)break;packed.push(best.candidate);at+=best.n;}
 if(at===ordinals.length){const aliases=packed.flatMap(b=>[...b.optionMap.keys()]);if(aliases.length!==board.optionMap.size||new Set(aliases).size!==aliases.length)throw Error('Global partition omitted or duplicated an outcome.');return {boards:packed,tooLarge:false,complete:true};}
 return {boards:[],tooLarge:true,complete:false,error:'The complete board does not fit the bounded number of lossless context shards. No options were omitted and no provider call was sent.',providedMarkets:board.audit.providedMarkets,providedOutcomes:board.audit.providedOutcomes};
}
