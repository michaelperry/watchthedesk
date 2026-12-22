import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {ballotSourceURLs,validateBallot} from '../lib/desk-scenario.mjs';
import {buildGlobalBoard,createGlobalBoardBuilder,partitionGlobalBoard,GLOBAL_CITATION_POLICY} from '../lib/global-board-codec.mjs';
import {analyzeGlobalShard,compareGlobalNominations} from '../lib/global-ballot.mjs';
import {compactResult} from '../worker/scenario-production.mjs';
import {pack,safeFullResult,fullLoadStages,readFullStage} from '../worker/scenario-full.mjs';

const DATE='2026-12-06T23:00:00.000Z',OBSERVED='2026-12-06T19:05:57.726Z';
const FIXTURE='https://www.espn.com/nba/game/_/gameId/401937096/suns-rockets';
const SUMMARY='https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event=401937096';
const UNAPPROVED='https://unapproved.example/pooled-text';
const LOG='https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/1/gamelog?season=2026';
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const runtime={ANTHROPIC_API_KEY:'unit-only',DESK_SCENARIO_QUALITY_PROFILE:'interactive-balanced-v1'};
function packet(){
 const players=[{id:'other-player',playerName:'Other captured player',sources:[FIXTURE,'https://www.espn.com/nba/team/_/name/phx','https://www.espn.com/nba/team/_/name/hou',SUMMARY],games:[],notes:UNAPPROVED}];
 const quotes=['Suns','Rockets'].map((outcome,index)=>({marketId:'suns-rockets',tokenId:'suns-rockets-'+index,event:'Suns vs. Rockets',question:'Suns vs. Rockets',outcome,rules:'Winner including overtime. If canceled, resolve 50-50.',kind:'Teams',league:'nba',teamNames:['Suns','Rockets'],startsAt:DATE,resolutionSource:'https://www.nba.com/',url:'https://polymarket.com/event/suns-rockets',matchedSources:[FIXTURE],fee:{rate:.05,exponent:1},book:{at:OBSERVED,observedAt:OBSERVED,asks:[{price:index?.4:.6,size:10000}],ask:index?.4:.6,bid:.39,minSize:5},fundable:true}));
 return {createdAt:OBSERVED,options:{stake:100,hours:72,league:'all',kind:'All markets'},players,quotes,evidence:[{source:FIXTURE,league:'nba',date:DATE,teams:[{name:'Suns'},{name:'Rockets'}]}]};
}
function answer(board,sources=[FIXTURE,SUMMARY],probability=.79){
 const label=board.input.selectionLabels.find(row=>row[2].some(([,outcome])=>outcome==='Rockets')),side=label[2].find(([,outcome])=>outcome==='Rockets');
 return {decision:'pass',reason:'Uncertainty outweighs the estimated edge.',risk:'The result is uncertain.',bestPick:{option:side[0],question:label[1],outcome:side[1],probability,reason:'The captured fixture is the strongest candidate.',risk:'The point estimate remains uncertain.',sources:sources.map(url=>board.input.sources.indexOf(url))},plays:[]};
}
function provider(makeAnswer){let calls=0;return {get:async(url,init)=>{calls++;assert.equal(url,'https://api.anthropic.com/v1/messages');const body=JSON.parse(init.body),prompt=body.messages[0].content,wire=JSON.parse(prompt.split('BOARD:\n')[1]);assert.equal(body.output_config.effort,'medium');assert.equal(body.max_tokens,32768);return Response.json({id:'citation-response-'+calls,model:body.model,stop_reason:'end_turn',usage:{input_tokens:443644,output_tokens:893},content:[{type:'text',text:JSON.stringify(makeAnswer(wire,prompt,calls))}]});},get calls(){return calls}};}

test('the Suns/Rockets receipt case keeps source indexes 0 and 3 from the full captured packet',async()=>{
 const p=packet();delete p.players[0].notes;const board=buildGlobalBoard(p,{packetKey:'packet:0:0'});assert.equal(board.input.sources[0],FIXTURE);assert.equal(board.input.sources[3],SUMMARY);assert.ok(ballotSourceURLs(p).includes(SUMMARY));
 const raw=answer(board),canonical={...raw,bestPick:{...raw.bestPick,tokenId:p.quotes[1].tokenId,sources:[FIXTURE,SUMMARY]}};
 assert.throws(()=>validateBallot(canonical,{...p,players:[]}),/Best pick contains an unsupported/,'reproduces the previous chosen-only projection failure');
 const api=provider(()=>raw),result=await analyzeGlobalShard('claude',board,p.options,runtime,api.get,async()=>p);
 assert.equal(api.calls,1);assert.equal(result.status,'complete');assert.equal(result.selectionConfirmed,true);assert.equal(result.ballot.bestPick.probability,.79);assert.deepEqual(result.ballot.bestPick.sources,[FIXTURE,SUMMARY]);
 assert.equal(result.providedCoverage.citationPolicy,GLOBAL_CITATION_POLICY);assert.equal(result.nominees[0].citationProvenance.inputHash,board.audit.inputHash);assert.equal(result.nominees[0].citationProvenance.responseId,'citation-response-1');
});

test('extra board citations never replace the chosen fixture, approve arbitrary pooled URLs, or create invented source aliases',async()=>{
 for(const [sources,expected] of [[[SUMMARY],/lacks matched fixture evidence/],[[FIXTURE,UNAPPROVED],/Best pick contains an unsupported/],[[FIXTURE,'https://www.espn.com/invented-not-supplied'],/Unknown source alias/]]){
  const p=packet(),board=buildGlobalBoard(p,{packetKey:'packet:0:0'}),api=provider(()=>answer(board,sources)),result=await analyzeGlobalShard('claude',board,p.options,runtime,api.get,async()=>p);
  assert.equal(result.status,'rejected');assert.match(result.message,expected);assert.equal(api.calls,1);assert.ok(!result.nominees);
 }
 const board=buildGlobalBoard(packet()),index=board.input.sources.indexOf(UNAPPROVED);assert.ok(index>=0);assert.ok(!board.input.citations.allowedSourceIndexes.includes(index),'pool membership does not establish trusted evidence');
});

test('a player prop still requires its exact matched game-log citation with the full-board allowlist',async()=>{
 const p=packet();p.players.push({id:'selected-player',playerName:'Selected Player',sources:[LOG],games:[]});for(const q of p.quotes){q.kind='Player props';q.playerEvidenceId='selected-player';q.playerSources=[LOG];q.propSample={games:3};}
 const board=buildGlobalBoard(p,{packetKey:'packet:0:0'}),api=provider(()=>answer(board)),result=await analyzeGlobalShard('claude',board,p.options,runtime,api.get,async()=>p);assert.equal(result.status,'rejected');assert.match(result.message,/Best player prop requires matched player evidence/);assert.equal(api.calls,1);
 const supported=provider(()=>answer(board,[FIXTURE,SUMMARY,LOG])),complete=await analyzeGlobalShard('claude',board,p.options,runtime,supported.get,async()=>p);assert.equal(complete.status,'complete');
});

test('historical boards without citation metadata retain their original chosen-packet source checks',async()=>{
 const p=packet(),board=buildGlobalBoard(p,{packetKey:'packet:0:0'});delete board.input.citations;delete board.audit.citationPolicy;delete board.audit.citationAllowlistHash;
 const api=provider(()=>answer(board)),result=await analyzeGlobalShard('claude',board,p.options,runtime,api.get,async()=>p);assert.equal(result.status,'rejected');assert.match(result.message,/Best pick contains an unsupported/);assert.equal(api.calls,1);
});

test('own final comparison preserves exact extra citations, prior receipt provenance and unchanged probability without unrelated histories',async()=>{
 const p=packet(),board=buildGlobalBoard(p,{packetKey:'packet:0:0'});let first;
 const api=provider((wire,prompt,call)=>{if(call===2){assert.equal(wire.players.length,0,'the unrelated source profile is not recopied');assert.ok(wire.sources.includes(SUMMARY));const ref=wire.citations.priorReferences.find(ref=>ref.sources.includes(wire.sources.indexOf(SUMMARY)));assert.equal(ref.inputHash,first.providedCoverage.inputHash);assert.equal(ref.sourceAllowlistHash,first.providedCoverage.citationAllowlistHash);assert.equal(ref.responseId,first.receipt.responseId);const prior=JSON.parse(prompt.split('YOUR OWN NOMINATIONS:\n')[1].split('\nBOARD:')[0]);assert.equal(prior[0].probability,.79);assert.deepEqual(prior[0].sources.map(i=>wire.sources[i]),[FIXTURE,SUMMARY]);}return answer({input:wire});});
 first=await analyzeGlobalShard('claude',board,p.options,runtime,api.get,async()=>p);assert.equal(first.status,'complete');
 // Follow production's exact safe/compact/packed progress-projection load path.
 const conn=new DatabaseSync(':memory:');try{
  conn.exec('CREATE TABLE desk_public_ballots(run_id TEXT,anchor TEXT,state TEXT,started INTEGER,result TEXT)');const stored=pack(compactResult(safeFullResult(first)));conn.prepare('INSERT INTO desk_public_ballots VALUES(?,?,?,?,?)').run('citation-run','global-review:claude:0','done',Date.parse(OBSERVED),stored);
  const DB={prepare(sql){const query=conn.prepare(sql);return {bind(...values){return {all:async()=>({results:query.all(...values)})}}}}},rows=await fullLoadStages(DB,'citation-run',[{anchor:'global-review:claude:0',bytes:stored.length}]),restored=readFullStage(rows[0]);
  assert.deepEqual(restored.nominees,first.nominees);assert.deepEqual(restored.nominees[0].sources,restored.nominees[0].citationProvenance.sources);assert.ok(!Object.hasOwn(restored,'rawResponse'));first=restored;
 }finally{conn.close()}
 const final=await compareGlobalNominations('claude',[first],p.options,runtime,api.get,async()=>p);assert.equal(final.status,'complete');assert.equal(final.ballot.bestPick.probability,.79);assert.deepEqual(final.ballot.bestPick.sources,[FIXTURE,SUMMARY]);assert.equal(api.calls,2);
 const tampered=structuredClone(first);tampered.nominees[0].sources.push('https://www.espn.com/not-an-accepted-citation');const rejected=await compareGlobalNominations('claude',[tampered],p.options,runtime,()=>assert.fail('No generation for lost provenance'),async()=>p);assert.equal(rejected.status,'coverage_incomplete');assert.match(rejected.message,/citation provenance/);
});

test('sparse shards keep approved indexes bounded and preserve prior references without approving other pooled URLs',()=>{
 const builder=createGlobalBoardBuilder({options:packet().options,createdAt:OBSERVED});for(let n=0;n<6;n++){const p=packet();for(const q of p.quotes){q.marketId+='-'+n;q.tokenId+='-'+n;q.playerEvidenceId='other-player';}p.players[0].notes=UNAPPROVED+' '+('history-'+n+' ').repeat(1000);builder.addPacket(p,{packetKey:'packet:'+n});}
 const origin=buildGlobalBoard(packet()),priorSource='https://www.espn.com/prior-reference';builder.addPriorCitations([{sources:[priorSource],inputHash:origin.audit.inputHash,sourceAllowlistHash:origin.audit.citationAllowlistHash,responseId:'prior-accepted-receipt'}]);const board=builder.finalize(),parts=partitionGlobalBoard(board,{maxBytes:Math.ceil(board.bytes*.7),maxShards:3});assert.equal(parts.tooLarge,false);assert.ok(parts.boards.length>1);
 for(const shard of parts.boards){const {allowedSourceIndexes,priorReferences}=shard.input.citations;assert.ok(allowedSourceIndexes.every(i=>Number.isInteger(i)&&i>=0&&i<shard.input.sources.length&&typeof shard.input.sources[i]==='string'));assert.equal(new Set(allowedSourceIndexes).size,allowedSourceIndexes.length);assert.equal(shard.audit.citationAllowlistHash,digest(allowedSourceIndexes.map(i=>shard.input.sources[i])));assert.equal(priorReferences[0].responseId,'prior-accepted-receipt');assert.equal(shard.input.sources[priorReferences[0].sources[0]],priorSource);assert.ok(allowedSourceIndexes.includes(priorReferences[0].sources[0]));}
});

test('tampering with the persisted citation allowlist cannot authorize a pooled URL',async()=>{
 const p=packet(),board=buildGlobalBoard(p,{packetKey:'packet:0:0'});board.input.citations.allowedSourceIndexes.push(board.input.sources.indexOf(UNAPPROVED));const api=provider(()=>answer(board,[FIXTURE,UNAPPROVED])),result=await analyzeGlobalShard('claude',board,p.options,runtime,api.get,async()=>p);assert.equal(result.status,'rejected');assert.match(result.message,/citation allowlist did not match its immutable audit/);assert.equal(api.calls,1);
});
