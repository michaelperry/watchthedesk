import test from 'node:test';
import assert from 'node:assert/strict';
import {collectEvidence,collectResearch,publishResearch,warnSupplementalEvidence} from '../scripts/desk-evidence-sync.mjs';
import {playerEvidenceFor} from '../lib/prop-evidence.mjs';

test('the complete evidence collector retains exact NFL scoring supplements, sources and per-game provenance when merging parallel feeds',async t=>{
 const now=Date.parse('2026-12-05T20:00:00Z'),future='2026-12-06T18:00:00Z',gameAt='2026-11-30T00:15:00Z';
 t.mock.method(Date,'now',()=>now);
 const teams=[{id:'1',displayName:'Atlanta Falcons'},{id:'2',displayName:'Carolina Panthers'}],event={id:'999',name:'Atlanta Falcons at Carolina Panthers',date:future,status:{type:{name:'STATUS_SCHEDULED'}},links:[{href:'https://www.espn.com/nfl/game/_/gameId/999'}],competitions:[{competitors:teams.map((team,i)=>({team,homeAway:i?'home':'away'}))}]};
 const rules='Test Player records 1 or more rushing or receiving touchdowns. Defensive and special teams touchdowns do not count. If the player does not participate, this market will resolve to "No".';
 const prop={id:'m1',slug:'test-player-touchdown',question:'Test Player: Anytime Touchdown',sportsMarketType:'anytime_touchdowns',description:rules,outcomes:['Yes','No'],positionIds:['111','222'],version:'v2',active:true,closed:false,acceptingOrders:true,enableOrderBook:true,gameStartTime:future,endDate:future,feesEnabled:false};
 const csv={
  ids:'gsis_id,espn_id,pfr_id\n00-1,123,PlayTe00\n',
  schedule:'game_id,season,game_type,week,gameday,away_team,home_team,away_score,home_score,result,espn\ng1,2026,REG,12,2026-11-29,ATL,CAR,21,14,-7,12345\n',
  player:'player_id,player_display_name,season,week,season_type,game_id,team,opponent_team,targets,carries,attempts,position_group,rushing_tds,receiving_tds\n00-1,Test Player,2026,12,REG,g1,ATL,CAR,0,1,20,QB,1,0\n',
  team:'season,week,season_type,game_id,team,opponent_team,passing_yards,rushing_yards,attempts,carries\n2026,12,REG,g1,ATL,CAR,200,100,20,20\n',
  snaps:'game_id,season,game_type,team,pfr_player_id,offense_snaps,offense_pct\ng1,2026,REG,ATL,PlayTe00,40,0.8\n'
 };
 let summaryCalls=0,newsCalls=0;
 const get=async(url)=>{
  if(url.includes('/scoreboard?'))return Response.json({events:url.includes('/football/nfl/')&&new URL(url).searchParams.get('dates')==='20261206'?[event]:[]});
  if(url.includes('gamma-api.polymarket.com'))return Response.json({data:new URL(url).searchParams.get('series_id')==='12185'?[{id:'p1',slug:'atl-car',title:event.name,teams:teams.map(t=>({name:t.displayName})),markets:[prop]}]:[],pagination:{hasMore:false}});
  if(url.endsWith('/teams/1/roster'))return Response.json({team:{id:'1'},season:{year:2026},athletes:[{id:'123',displayName:'Test Player',links:[]}]});
  if(url.endsWith('/teams/2/roster'))return Response.json({team:{id:'2'},season:{year:2026},athletes:[]});
  if(url.includes('/athletes/123/gamelog?'))return Response.json({names:['passingTouchdowns','rushingTouchdowns'],events:{'12345':{gameDate:gameAt,team:{id:'1'},opponent:{id:'2',displayName:'Carolina Panthers'},atVs:'@'}},seasonTypes:[{displayName:'Regular Season',categories:[{type:'event',events:[{eventId:'12345',stats:['6','1']}]}]}]});
  if(url.includes('/summary?event=999')){
   summaryCalls++;
   return Response.json({injuries:[],header:{id:'999',competitions:[{...event.competitions[0],date:future}]},
    news:{articles:[{id:231,headline:'Test Player questionable for Sunday',published:'2026-12-05T18:30:00Z',
     story:'Article body excluded',links:{web:{href:'https://www.espn.com/nfl/story/_/id/231/test'}},
     categories:[{type:'team',teamId:1,description:'Atlanta Falcons'},{type:'athlete',athleteId:123,description:'Test Player'}]}]}});
  }
  if(url.includes('api.gdeltproject.org')){newsCalls++;return new Response('',{status:429});}
  const key=url.includes('/players/players.csv')?'ids':url.endsWith('/games.csv')?'schedule':url.includes('/stats_player/')?'player':url.includes('/stats_team/')?'team':url.includes('/snap_counts/')?'snaps':null;
  if(key)return new Response(csv[key],{headers:{'Content-Type':'text/csv'}});
  return new Response('Unavailable optional feed',{status:503});
 };
 const result=await collectResearch(get,now,{});assert.equal(result.players.length,1);const player=result.players[0],game=player.games[0];
 const news=result.sourcesStatus.find(s=>s.id==='gdelt');
 assert.equal(newsCalls,1);
 assert.equal(summaryCalls,2); // Player research plus independent venue lookup.
 assert.equal(news.state,'unavailable');
 assert.equal(news.reason,'rate_limited');
 assert.equal(news.fallbackMatchedFixtures,1);
 assert.equal(news.fallbackMatchedPlayers,1);
 assert.equal(player.news[0].attribution,'ESPN');
 assert.equal(player.news[0].source,result.evidence[0].news[0].source);
 assert.equal(player.availability,'not_listed');
 assert.doesNotMatch(JSON.stringify(result),/Article body excluded/);
 assert.equal(result.sourcesStatus.find(s=>s.id==='espn').state,'ready');
 assert.equal(game.stats.anytime_touchdowns,1);assert.equal(game.stats.two_plus_touchdowns,1);assert.equal(game.stats.passing_touchdowns,6);assert.equal(game.stats.receiving_touchdowns,null);assert.equal(game.statsProvenance.provider,'nflverse');assert.ok(player.sources.includes(game.statsProvenance.source));assert.ok(player.sources.some(s=>s.includes('espn.com/')&&s.includes('/gamelog?')));assert.equal(result.sourcesStatus.find(s=>s.id==='nflverse').scoringStatsFilled,2);
 const found=playerEvidenceFor({kind:'Player props',league:'nfl',teamNames:teams.map(t=>t.displayName),startsAt:future,prop:{playerName:'Test Player',stat:'anytime_touchdowns',operator:'gte',line:1}},result.players,now);
 assert.equal(found.sample.games,1);assert.equal(found.sample.smallSample,true);assert.equal(found.sample.yesHits,1);
 // A thin but valid sample is not a transport outage. A missing roster or
 // game log must preserve that league's profiles while other records refresh.
 assert.deepEqual(result.unavailableResearch,[]);
 const roster=await (await get('https://fixture.invalid/teams/1/roster')).json();
 const log=await (await get('https://fixture.invalid/athletes/123/gamelog?')).json();
 const withRow=extra=>({...log,seasonTypes:[{displayName:'Regular Season',
  categories:[{type:'event',events:[{eventId:'12345',...extra}]}]}]});
 const leagueFilter={name:'league',value:'nfl',options:[{value:'college-football'},{value:'nfl'}]};
 const seasonFilter={name:'season',value:'2026',options:[{value:'2026'}]};
 const emptySeason={filters:[leagueFilter,seasonFilter]};
 await t.test('one NFL season with only confirmed selectors does not suppress another player’s evidence',async()=>{
  const second={...prop,id:'m2',slug:'second-player-touchdown',question:'Second Player: Anytime Touchdown',
   description:rules.replace('Test Player','Second Player'),positionIds:['333','444']};
  const data=await collectResearch(async url=>{
   if(url.includes('/athletes/456/gamelog?'))return Response.json(emptySeason);
   if(url.endsWith('/teams/1/roster'))return Response.json({...roster,athletes:[...roster.athletes,{id:'456',displayName:'Second Player'}]});
   const r=await get(url);
   if(!url.includes('gamma-api.polymarket.com'))return r;
   const batch=await r.json();
   if(batch.data.length)batch.data[0].markets.push(second);
   return Response.json(batch);
  },now,{});
  assert.equal(data.researchCoverage.failureCounts.no_reported_game_log,1);
  assert.deepEqual(data.unavailableResearch,[]);
  assert.deepEqual(data.players.map(p=>p.playerId),['123']);
  const sent=[];
  const report=await publishResearch(data,async(action,body)=>{
   sent.push(body.league??action);
   return {updated:true,records:1,league:body.league,players:1};
  });
  assert.deepEqual(sent,['evidence','nfl']);
  assert.deepEqual(report.issues,[]);
  assert.equal(report.players,1);
 });
 for(const [path,invalid] of [
  ...[{}, {filters:[]}, {filters:[leagueFilter,leagueFilter]},
   {filters:[leagueFilter,{...seasonFilter,value:'2025',options:[{value:'2025'}]}]},
   {filters:[{...leagueFilter,value:'college-football'},seasonFilter]},
   {filters:[leagueFilter,{...seasonFilter,options:[]}]},
   {filters:[leagueFilter,{...seasonFilter,options:[{value:'2025'}]}]},
   {...emptySeason,events:{}},{...emptySeason,error:'unavailable'}
  ].map(value=>['/athletes/123/gamelog?',value]),
  ['/teams/1/roster'],['/athletes/123/gamelog?'],
  ['/teams/1/roster',{...roster,season:undefined}],
  ['/teams/1/roster',{...roster,athletes:undefined}],
  ['/teams/1/roster',{...roster,athletes:{}}],
  ['/teams/1/roster',{...roster,athletes:[{items:null}]}],
  ['/teams/1/roster',{...roster,athletes:[{items:[null]}]}],
  ['/teams/1/roster',{...roster,athletes:[{items:[...roster.athletes,{displayName:'Incomplete'}]}]}],
  ['/teams/1/roster',{...roster,athletes:[{id:'123'}]}],
  ['/athletes/123/gamelog?',{...log,events:{}}],
  ['/athletes/123/gamelog?',{...log,events:{'12345':{gameDate:'invalid'}}}],
  ['/athletes/123/gamelog?',{...log,seasonTypes:[null]}],
  ['/athletes/123/gamelog?',{...log,seasonTypes:[{categories:[{type:'event'}]}]}],
  ['/athletes/123/gamelog?',withRow({})],
  ['/athletes/123/gamelog?',withRow({stats:{}})]
 ]){
  const partial=await collectResearch(url=>!url.includes(path)?get(url):
   invalid?Response.json(invalid):new Response('',{status:503}),now,{});
  assert.deepEqual(partial.unavailableResearch,['nfl']);
  assert.equal(partial.sourcesStatus.find(s=>s.id==='espn').state,'partial');
  partial.players=['nba','nfl'].map(league=>({league,observedAt:new Date(now).toISOString()}));
  const sent=[];
  const status=await publishResearch(partial,async (action,body)=>{
   sent.push(body.league??action);
   return {updated:true,records:1,league:body.league,players:1};
  });
  assert.deepEqual(sent,['evidence','nba']);
  assert.deepEqual(status.issues,['nfl_research_incomplete']);
 }
 for(const [path,valid] of [
  ['/teams/1/roster',{...roster,athletes:[{items:[]}] }],
  ['/teams/1/roster',{...roster,athletes:[{items:roster.athletes}]}],
  ['/athletes/123/gamelog?',withRow({didNotPlay:true})],
  ['/athletes/123/gamelog?',withRow({reason:'Inactive'})],
  ['/athletes/123/gamelog?',withRow({stats:['0','0']})],
  ['/athletes/123/gamelog?',{...withRow({}),events:{'12345':{gameDate:future}}}],
  ['/athletes/123/gamelog?',{...log,seasonTypes:[],events:{}}]
 ]){
  const available=await collectResearch(url=>url.includes(path)?Response.json(valid):get(url),now,{});
  assert.deepEqual(available.unavailableResearch,[]);
 }
});

const now=Date.parse('2026-12-25T20:00:00Z');
const event={id:'999',name:'Atlanta Falcons at Carolina Panthers',date:'2026-12-26T18:00:00Z',
 status:{type:{name:'STATUS_SCHEDULED'}},competitions:[{competitors:[
  {team:{id:'1',displayName:'Atlanta Falcons'},homeAway:'away'},
  {team:{id:'2',displayName:'Carolina Panthers'},homeAway:'home'}
 ]}]};
const scoreboard=badPage=>async url=>{
 const target=new URL(url);
 if(target.pathname.endsWith('/scoreboard')){
  const day=target.searchParams.get('dates');
  if(day==='20261226'&&url.includes('/football/nfl/'))return Response.json({events:[event]});
  if(day==='20261226'&&url.includes('/basketball/nba/')&&badPage)return badPage();
  return Response.json({events:[]});
 }
 if(target.hostname==='gamma-api.polymarket.com')return Response.json({data:[],pagination:{hasMore:false}});
 return new Response('',{status:503});
};

test('the fixture collector checks an explicit competitor ID against its team before accepting a page',async()=>{
 for(const [id,failed] of [['77',1],['1',0],[1,0],[undefined,0]]){
  const copy=structuredClone(event);
  copy.competitions[0].competitors[0].id=id;
  const data=await collectEvidence(scoreboard(()=>Response.json({events:[copy]})),now);
  assert.equal(data.fixtureCoverage.failedPages,failed);
  assert.deepEqual(data.fixtureCoverage.affectedLeagues,failed?['nba']:[]);
 }
});
test('a failed or malformed scoreboard never masquerades as a healthy empty day',async()=>{
 for(const badPage of [
  ()=>new Response('',{status:503}),()=>new Response('{'),()=>Response.json({}),
  ()=>Response.json({events:[{...event,date:'unknown'}]}),
  ()=>Response.json({events:[{...event,competitions:[]}]}),
  ()=>Response.json({events:[{...event,competitions:[{competitors:Array(2).fill(event.competitions[0].competitors[0])}]}]}),
  ()=>Response.json({events:[],count:2}),()=>{throw Error('private transport body');}
 ]){
  const result=await collectEvidence(scoreboard(badPage),now);
  assert.equal(result.evidence.length,1);
  assert.equal(result.evidence[0].league,'nfl');
  assert.equal(result.audit.length,24); // one audit result per request, including parse failures
  assert.equal(result.fixtureCoverage.failedPages,1);
  assert.deepEqual(result.fixtureCoverage.affectedLeagues,['nba']);
  assert.doesNotMatch(JSON.stringify(result.audit),/private transport body/);
 }
 const healthy=await collectEvidence(scoreboard(),now);
 assert.equal(healthy.fixtureCoverage.failedPages,0);
 assert.deepEqual(healthy.fixtureCoverage.affectedLeagues,[]);
});

test('the eight Pacific scoreboard dates stay distinct on both sides of daylight saving time',async()=>{
 for(const [start,first,last] of [['2026-11-01T07:15:00Z','20261101','20261108'],['2026-03-08T07:30:00Z','20260307','20260314']]){
  const dates=[];
  await collectEvidence(async url=>{
   if(url.includes('/basketball/nba/'))dates.push(new URL(url).searchParams.get('dates'));
   return Response.json({events:[]});
  },Date.parse(start));
  assert.equal(new Set(dates).size,8);
  assert.equal(dates[0],first);
  assert.equal(dates.at(-1),last);
 }
});

test('weekly NFL scoreboards identify one fixture across dates and flag conflicting repeats',async()=>{
 const sample=alternate=>collectEvidence(async url=>{
  const day=new URL(url).searchParams.get('dates');
  const events=!url.includes('/football/nfl/')?[]:day==='20261225'?[event]:day==='20261226'?[alternate]:[];
  return Response.json({events});
 },now);
 const repeated=await sample(event);
 assert.equal(repeated.evidence.length,1);
 assert.equal(repeated.fixtureCoverage.failedPages,0);
 const conflicting=await sample({...event,date:'2026-12-26T19:00:00Z'});
 assert.deepEqual(conflicting.fixtureCoverage.affectedLeagues,['nfl']);
});

test('a missing league preserves shared fixtures and its own profiles while healthy research can still refresh',async t=>{
 t.mock.method(Date,'now',()=>now);
 const data=await collectResearch(scoreboard(()=>new Response('',{status:503})),now,{});
 assert.equal(data.sourcesStatus.find(s=>s.id==='espn').state,'partial');
 data.players=['nba','nfl'].map(league=>({league,observedAt:new Date(now).toISOString()}));
 const sent=[];
 const result=await publishResearch(data,async(path,body)=>{
  sent.push([path,body.league]);
  if(path==='evidence-league'){
   assert.ok(body.evidence.length&&body.evidence.every(e=>e.league==='nfl'));
   return {updated:true,league:body.league,records:body.evidence.length};
  }
  return {updated:true,league:body.league,players:1};
 });
 assert.deepEqual(sent,[['evidence-league','nfl'],['research','nfl']]);
 assert.equal(result.records,data.evidence.length);
 assert.deepEqual(result.issues,['nba_scoreboard_incomplete']);
 assert.equal(result.players,1);
});

test('an incomplete market series preserves the shared batch and refreshes independently verified players',async t=>{
 t.mock.method(Date,'now',()=>now);
 for(const [series,failed,healthy] of [['12185','nfl',['nba']],['10345','nba',['nfl']],['10346','nhl',['nba','nfl']]]){
  const ok=scoreboard();
  const data=await collectResearch(url=>new URL(url).searchParams.get('series_id')===series?
   Response.json({data:[],pagination:{hasMore:false,totalResults:2}}):ok(url),now,{});
  assert.equal(data.discoveryCoverage.discoveryComplete,false);
  data.players=['nba','nfl'].map(league=>({league,observedAt:new Date(now).toISOString()}));
  const sent=[],scoped=[];
  const result=await publishResearch(data,async(action,body)=>{
   if(action==='evidence-league'){
    assert.notEqual(body.league,failed);
    assert.ok(body.evidence.length&&body.evidence.every(r=>r.league===body.league));
    scoped.push(...body.evidence);
    return {updated:true,league:body.league,records:body.evidence.length};
   }
   sent.push(body.league??action);
   return {updated:true,league:body.league,players:1};
  });
  assert.deepEqual(sent,healthy);
  assert.equal(scoped.length,data.evidence.filter(e=>e.league!==failed).length);
  assert.deepEqual(result,{records:scoped.length,players:healthy.length,issues:[failed+'_market_discovery_incomplete']});
  delete data.discoveryCoverage.byLeague[healthy[0]];
  await assert.rejects(publishResearch(data,()=>assert.fail('unexpected upload')),/Market discovery was incomplete/);
 }
});

test('uploads verify receipt counts and never replay a lost acknowledgement or skip an independent league',async t=>{
 t.mock.method(Date,'now',()=>now);
 const data=await collectResearch(scoreboard(),now,{});
 data.players=['nba','nfl'].map(league=>({league,observedAt:new Date(now).toISOString()}));
 const sent=[];
 const result=await publishResearch(data,async(path,body)=>{
  sent.push(body.league??path);
  if(path==='evidence')return {updated:true,records:0};
  if(body.league==='nba')throw Error('private transport body');
  return {updated:true,league:'nfl',players:1};
 });
 assert.deepEqual(sent,['evidence','nba','nfl']);
 assert.deepEqual(result.issues,['evidence_upload_unconfirmed','nba_upload_unconfirmed']);
 assert.equal(result.players,1);
 assert.doesNotMatch(JSON.stringify(result),/private transport body/);
 data.discoveryCoverage.discoveryComplete=false;
 await assert.rejects(publishResearch(data,()=>assert.fail('unexpected upload')),/Market discovery was incomplete/);
});

test('an intact snapshot and its player profile need fresh observations and matching upload receipts',async t=>{
 t.mock.method(Date,'now',()=>now);
 const data=await collectResearch(scoreboard(),now,{});
 data.players=[{league:'nfl',observedAt:new Date(now).toISOString()}];
 const sent=[];
 const upload=async(path,body)=>{
  sent.push(path);
  return path==='evidence'?{updated:true,records:body.evidence.length}:{updated:true,league:body.league,players:1};
 };
 assert.deepEqual(await publishResearch(data,upload),{records:1,players:1,issues:[]});
 assert.deepEqual(await publishResearch(data,upload,()=>now+300001),
  {records:0,players:0,issues:['evidence_expired','nfl_research_expired']});
 assert.deepEqual(sent,['evidence','research']);
});

test('concurrent writers report only confirmed superseded uploads, with no inflated stored counts',async t=>{
 t.mock.method(Date,'now',()=>now);
 const data=await collectResearch(scoreboard(),now,{});
 data.players=['nba','nfl'].map(league=>({league,observedAt:new Date(now).toISOString()}));
 const result=await publishResearch(data,async(path,body)=>{
  if(path==='evidence')return {updated:false,records:0,superseded:true};
  if(body.league==='nba')return {updated:false,league:'nba',players:0,superseded:true};
  return {updated:false,league:'nba',players:0,superseded:true}; // another league's response
 });
 assert.deepEqual(result,{records:0,players:0,superseded:['evidence','nba'],issues:['nfl_upload_unconfirmed']});
});

test('supplemental source warnings are explicit, bounded and separate from upload failures',async t=>{
 t.mock.method(Date,'now',()=>now);
 const data=await collectResearch(scoreboard(),now,{});
 data.sourcesStatus=[
  {id:'espn',state:'ready'},{id:'nflverse',state:'ready'},
  {id:'weather',state:'partial',provider:'private provider'},
  {id:'gdelt',state:'unavailable',reason:'rate_limited'},
  {id:'the-odds-api',state:'unavailable',authentication:'rejected',quota:{remaining:73}},
  {id:'sportsdataio',state:'missing_key',error:'private body'},
  {id:'unknown\n::error::injected',state:'partial'}
 ];
 const warnings=[],posts=[];
 const report=await publishResearch(data,async(path,body)=>{
  posts.push(path);
  return {updated:true,records:body.evidence.length};
 });
 warnSupplementalEvidence(data.sourcesStatus,false,line=>warnings.push(line));
 assert.deepEqual(warnings,['WARNING Supplemental evidence gaps · weather=partial, gdelt=rate_limited, the-odds-api=authentication_rejected, sportsdataio=missing_key']);
 assert.deepEqual(posts,['evidence']);
 assert.deepEqual(report,{records:1,players:0,issues:[]});
});

test('operator-disabled providers stay quiet and access failures remain explicit',async t=>{
 t.mock.method(Date,'now',()=>now);
 const data=await collectResearch(scoreboard(),now,{SPORTSDATAIO_DATA_MODE:'disabled',THE_ODDS_API_ENABLED:'false'});
 const providers=data.sourcesStatus.filter(s=>['sportsdataio','the-odds-api'].includes(s.id));
 assert.deepEqual(providers.map(s=>s.state),['disabled','disabled']);
 const warnings=[],warn=line=>warnings.push(line);
 warnSupplementalEvidence(providers,true,warn);
 assert.deepEqual(warnings,[]);
 warnSupplementalEvidence([{id:'gdelt',state:'unavailable',reason:'invalid_response'},
   {id:'the-odds-api',state:'unavailable',reason:'usage_credits_exhausted'},
   {id:'sportsdataio',state:'partial',reason:'source_not_authorized'}],true,warn);
 assert.deepEqual(warnings,['::warning::Supplemental evidence gaps · gdelt=invalid_response, the-odds-api=usage_credits_exhausted, sportsdataio=source_not_authorized']);
});
test('ordinary empty results stay quiet and Actions warnings exclude raw statuses and messages',()=>{
 const warnings=[],warn=line=>warnings.push(line);
 warnSupplementalEvidence([{id:'nflverse',state:'ready'},{id:'weather',state:'not_applicable'},
   {id:'gdelt',state:'empty'},{id:'the-odds-api',state:'no_matches'},{id:'sportsdataio',state:'ready'}],true,warn);
 assert.deepEqual(warnings,[]);
 warnSupplementalEvidence([{id:'weather',state:'private\n::error::injected'},
   {id:'gdelt',state:'unavailable',reason:'unknown provider body'},
   {id:'the-odds-api',state:'partial',authentication:'accepted',reason:'rate_limited'}],true,warn);
 assert.deepEqual(warnings,['::warning::Supplemental evidence gaps · gdelt=unavailable, the-odds-api=rate_limited']);
});

test('a stale league cannot suppress fresh fixtures or validate a mismatched receipt',async t=>{
 t.mock.method(Date,'now',()=>now);
 const data=await collectResearch(scoreboard(),now,{});
 data.players=[];
 data.evidence.push({...data.evidence[0],league:'nba',observedAt:new Date(now-300001).toISOString()},
  {...data.evidence[0],league:'nhl'});
 const sent=[];
 const result=await publishResearch(data,async(path,body)=>{
  assert.equal(path,'evidence-league');
  assert.ok(body.evidence.every(f=>f.league===body.league));
  sent.push(body.league);
  return {updated:true,league:'nfl',records:1};
 });
 assert.deepEqual(sent,['nfl','nhl']);
 assert.deepEqual(result,{records:1,players:0,issues:['nba_evidence_expired','nhl_evidence_upload_unconfirmed']});
});

test('a partial supersession receipt must account for exactly the other leagues',async t=>{
 t.mock.method(Date,'now',()=>now);
 const data=await collectResearch(scoreboard(),now,{});
 data.players=[];
 data.evidence.push({...data.evidence[0],league:'nba'},{...data.evidence[0],league:'nba'});
 const upload=(supersededLeagues,records=1)=>publishResearch(data,async()=>({updated:true,records,supersededLeagues}));
 assert.deepEqual(await upload(['nba']),{records:1,players:0,superseded:['evidence:nba'],issues:[]});
 for(const bad of [['nhl'],['nba','nba'],['nfl'],'nba',[]])
  assert.deepEqual((await upload(bad)).issues,['evidence_upload_unconfirmed']);
});
