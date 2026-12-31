import test from 'node:test';
import assert from 'node:assert/strict';
import {discoverSlate,verifyFixtureIdentity,fixtureIdentity,LEAGUES} from './fixtures.mjs';
import {planBatches} from './collect.mjs';

const datePT='2026-12-16', now=Date.parse('2026-12-16T16:17:00Z'), after=Date.parse('2026-12-17T06:00:00Z');
const identityKey='test-only-identity-key-with-no-live-access';
const event=({id='401000101',start='2026-12-17T01:00Z',away='GS',home='NY',neutral=false,
  aName='Golden State Warriors',hName='New York Knicks',aId='90',hId='91',state='scheduled',
  awayScore='110',homeScore='104',aRecord='18-7',hRecord='16-9'}={})=>{
  const status={type:{
    scheduled:{name:'STATUS_SCHEDULED',completed:false,state:'pre'},
    final:{name:'STATUS_FINAL',completed:true,state:'post'},
    live:{name:'STATUS_IN_PROGRESS',completed:false,state:'in'},
    postponed:{name:'STATUS_POSTPONED',completed:false,state:'pre'},
    canceled:{name:'STATUS_CANCELED',completed:false,state:'post'}
  }[state]};
  const member=(side,id,displayName,abbreviation,record,points)=>({homeAway:side,
    team:{id,displayName,abbreviation,location:displayName.split(' ')[0]},records:[{type:'total',summary:record}],score:state==='scheduled'?'0':points});
  return {id,date:start,status,competitions:[{id,date:start,status,neutralSite:neutral,competitors:[
    member('home',hId,hName,home,hRecord,homeScore),member('away',aId,aName,away,aRecord,awayScore)
  ]}]};
};
const canonical={id:'0022600368',league:'NBA',away:'Golden State Warriors',home:'New York Knicks',
  awayCode:'GSW',homeCode:'NYK',startsAt:'2026-12-17T01:00:00Z',sourceFixtureId:'0022600368',source:'nba',order:'at'};
const getFor=(events,other=[],extra={})=>async(url,opt)=>{
  assert.equal(opt.method,'GET');assert.equal(opt.redirect,'error');
  assert.match(url,/^https:\/\/site\.api\.espn\.com\/apis\/site\/v2\/sports\//);
  assert.ok(!opt.headers.authorization);
  return Response.json({events:url.includes('dates=20261216')?events:other,...extra});
};
const discover=(events,extra={})=>discoverSlate({datePT,now,identityKey,leagues:['NBA'],fetchImpl:getFor(events),...extra});
function collegeFeeds(bowl=false){
  const year=bowl?2026:2027;
  const game=event({away:'VIS',home:'HST',aRecord:bowl?'1-1':null,hRecord:'1-1',neutral:bowl});
  game.season={year,type:bowl?3:2,slug:bowl?'post-season':'regular-season'};
  const teams={};
  for(const c of game.competitions[0].competitors)c.id=c.team.id;
  for(const c of game.competitions[0].competitors){
    const target=structuredClone(game);
    target.seasonType={type:game.season.type};
    const prior=[0,1].map(i=>{
      const e=event({away:'VIS',home:'HST',id:String(i+10),state:'final',start:'2026-12-1'+i+'T18:00Z'});
      e.season={year};e.seasonType={type:2};
      for(const t of e.competitions[0].competitors){
        t.id=t.team.id;t.score={value:(t.homeAway==='home')===!!i?30:20};
      }
      return e;
    });
    const lower=!bowl&&c.homeAway==='away';
    teams[c.id]={status:'success',season:{year},timestamp:new Date(now).toISOString(),
      team:{...c.team,recordSummary:lower?undefined:'1-1',groups:lower?{id:'51',parent:{id:'52'},isConference:false}:
        {id:'5',parent:{id:'50'},isConference:true}},events:bowl?prior:lower?[target]:[...prior,target]};
  }
  const urls=[];
  const run=()=>discover([],{leagues:[bowl?'NCAAF':'NCAAM'],fetchImpl:async url=>{
    const id=url.match(/teams\/(\d+)\/schedule/)?.[1];
    if(!id)return Response.json({events:url.includes('20261216')?[game]:[]});
    urls.push(url);
    return Response.json(teams[id]);
  }});
  return {run,teams,game,urls};
}
test('postseason college football requests regular-season finals for both teams and checks their records',async()=>{
  const {run,teams,urls}=collegeFeeds(true);
  const [f]=(await run()).fixtures;
  assert.equal(f.collegeEvidence,'bowl');assert.equal(f.sources.length,3);
  assert.equal(urls.length,2);assert.ok(urls.every(u=>u.endsWith('/schedule?season=2026&seasontype=2')));
  assert.match(f.facts[0],/2 regular-season finals, 25.0 scored and 25.0 allowed/);
  assert.ok(verifyFixtureIdentity(f,identityKey));
  teams['90'].events[0].seasonType.type=3;
  const [old]=(await run()).fixtures;
  assert.equal(old.collegeEvidence,undefined);assert.equal(old.sources.length,1);
  assert.equal(old.identitySignature,f.identitySignature);
});
test('a bowl schedule header alias needs matching IDs, names, game codes and a reconciled record',async()=>{
  const {run,teams,game}=collegeFeeds(true);
  const home=teams['91'];
  const setAirForce=t=>Object.assign(t,{abbreviation:'AFA',displayName:'Air Force Falcons'});
  setAirForce(game.competitions[0].competitors[0].team);
  setAirForce(home.team);
  for(const e of home.events)setAirForce(e.competitions[0].competitors[0].team);
  const [original]=(await run()).fixtures;
  home.team.abbreviation='AF';
  const [matched]=(await run()).fixtures;
  assert.equal(matched.collegeEvidence,'bowl');
  assert.equal(matched.homeCode,'AFA');
  assert.equal(matched.identitySignature,original.identitySignature);
  assert.deepEqual(matched.facts,original.facts);
  for(const [target,field,bad] of [[home.team,'id','123'],[home.team,'displayName','Another team'],
    [home.team,'recordSummary','2-0'],[home.team,'abbreviation',''],
    [home.events[0].competitions[0].competitors[0].team,'abbreviation','UNK'],
    [home.events[1].competitions[0].competitors[0].team,'displayName','Other Falcons']]){
    const saved=target[field];target[field]=bad;
    const [fallback]=(await run()).fixtures;
    assert.equal(fallback.collegeEvidence,undefined,field);
    assert.equal(fallback.sources.length,1);
    assert.equal(fallback.identitySignature,original.identitySignature);
    target[field]=saved;
  }
});
test('interdivision coverage confirms both schedules, the host record and the visiting division without inventing a record',async()=>{
  const {run}=collegeFeeds(),s=await run(),[f]=s.fixtures;
  assert.equal(f.collegeEvidence,'interdivision');assert.equal(s.scheduled[0],f);
  assert.match(f.facts[0],/outside Division I. Overall record unavailable/);assert.doesNotMatch(f.facts[0],/0-0/);
  assert.match(f.facts[1],/Division I, 2 regular-season finals/);assert.equal(f.sources.length,3);
  for(const mutate of [
    (a,h)=>a.team.groups.id='50',(a,h)=>h.team.groups.parent.id='51',
    (a,h)=>h.team.recordSummary='2-0',(a,h)=>a.team.id='999',
    (a,h)=>a.season.year=2026,(a,h)=>a.timestamp='2026-12-14T02:00:00Z',
    (a,h)=>a.events[0].date='2026-12-17T02:00Z',(a,h)=>h.events.pop(),
    (a,h)=>a.events[0].competitions[0].status.type.name='STATUS_CANCELED',
    (a,h)=>h.events[0].competitions[0].competitors[0].score.value=999
  ]){
    const sample=collegeFeeds();mutate(sample.teams['90'],sample.teams['91']);
    const no=await sample.run();assert.equal(no.fixtures.length,0);assert.equal(no.rejected[0].reason,'insufficient_evidence');
  }
  const cancel=collegeFeeds();
  cancel.game.status.type={name:'STATUS_CANCELED',state:'post',completed:false};
  assert.equal((await cancel.run()).fixtures.length,0);assert.equal(cancel.urls.length,0);
});
test('new slate supplies auditable facts and stable ESPN IDs for each of the five agents',async()=>{
  const s=await discover([event()]);
  assert.equal(s.complete,true);assert.equal(s.reports[0].state,'ok');
  assert.equal(s.reports[0].scheduleComplete,true);
  assert.equal(s.reports[0].observedAt,s.observedAt);
  const f=s.fixtures[0];
  assert.equal(f.fixtureId,'nba-espn-401000101');assert.equal(f.awayCode,'GSW');assert.equal(f.homeCode,'NYK');
  assert.equal(f.away,'Golden State Warriors');assert.match(f.facts[0],/18-7/);assert.match(f.facts[1],/16-9/);
  assert.match(f.sources[0],/basketball\/nba\/scoreboard\?dates=20261216/);
  assert.equal(f.identitySha256,fixtureIdentity(f));assert.ok(verifyFixtureIdentity(f,identityKey));
  assert.equal(planBatches({...s,now}).length,5);
  const later=await discover([event({aRecord:'19-7'})],{existing:s.scheduled});
  assert.equal(later.fixtures[0].identitySha256,f.identitySha256);assert.match(later.fixtures[0].facts[0],/19-7/);
});
test('canonical Desk ID and official source ID survive ESPN alias and exact-instant matching',async()=>{
  const s=await discover([event()],{existing:[canonical]});
  assert.equal(s.fixtures[0].id,canonical.id);assert.equal(s.fixtures[0].sourceFixtureId,canonical.sourceFixtureId);
  assert.equal(s.fixtures[0].espnEventId,'401000101');assert.equal(s.changes.length,0);
  const replay=await discover([event({state:'final'})],{now:after,existing:s.scheduled});
  assert.equal(replay.finals.length,1);assert.equal(replay.finals[0].fixtureId,canonical.id);
  assert.equal(replay.finals[0].winner,'GSW');assert.equal(replay.finals[0].awayScore,110);
  assert.equal(replay.finals[0].identitySha256,s.scheduled[0].identitySha256);
});
test('a later catalog ID preserves the original signed event, slot and final in either input order',async()=>{
  const f=(await discover([event()])).fixtures[0];
  for (const existing of [[canonical,f],[f,canonical]]) {
    const r=await discover([event({aRecord:'19-7'})],{existing});
    assert.equal(r.complete,true);
    assert.deepEqual(r.scheduleAliases,[[canonical.id,f.id]]);
    assert.equal(r.fixtures.length,1);
    assert.equal(r.fixtures[0].identitySignature,f.identitySignature);
    assert.match(r.fixtures[0].facts[0],/19-7/);
    const result=await discover([event({state:'final'})],{existing,now:after});
    assert.equal(result.finals.length,1);
    assert.equal(result.finals[0].fixtureId,f.id);
  }
  for (const existing of [
    [canonical,{...f,identitySignature:'0'.repeat(64)}],
    [canonical,{...f,identitySignature:undefined}],
    [f,{...canonical,startsAt:'2026-12-17T01:05:00Z'}],
    [f,{...canonical,order:'vs'}],
    [f,{...canonical,awayCode:'NYK',homeCode:'GSW'}],
    [f,{...canonical,espnEventId:'9999'}],
    [f,canonical,{...canonical,id:'third-id'}],
    [f,(await discover([event()],{existing:[canonical]})).fixtures[0]]
  ]) {
    const r=await discover([event()],{existing});
    assert.equal(r.fixtures.length,0);
    assert.equal(r.scheduleAliases.length,0);
    assert.equal(r.changes[0]?.reason,'ambiguous_schedule');
  }
});
test('NCAA catalog vs labels preserve home orientation and do not create a second signed game',async()=>{
  for(const [away,abbr,location,home] of [['Middle Tenn.','MTSU','Middle Tennessee','UAB'],['N.C. A&T','NCAT','North Carolina A&T','Howard']]){
    const prior={...canonical,id:'ncaam-ncaa-123456',sourceFixtureId:'123456',league:'NCAA men’s basketball',
      order:'vs',away,home,awayCode:'VIS',homeCode:'HOST'};
    const e=event({away:abbr,home:'HST',aName:location+' Visitors',hName:home+' Hosts'});
    e.competitions[0].competitors[1].team.location=location;
    const read=existing=>discover([e],{leagues:['NCAAM'],existing});
    const [live]=(await read([])).fixtures;
    const catalog=await read([prior]);
    assert.equal(catalog.fixtures[0].id,prior.id);
    assert.equal(catalog.fixtures[0].order,'at');
    const r=await read([live,prior]);
    assert.equal(r.complete,true);
    assert.deepEqual(r.scheduleAliases,[[prior.id,live.id]]);
    assert.equal(r.fixtures[0].identitySignature,live.identitySignature);
    assert.equal((await read([{...prior,home:away,away:home}])).fixtures.length,0);
  }
});
test('no pregame signature, changed team IDs, different keys or wrong status cannot settle a game',async()=>{
  const {scheduled}=await discover([event()]);
  const f=scheduled[0], final=event({state:'final'});
  for (const p of [undefined,canonical,{...f,identitySignature:undefined},{...f,identitySignature:'a'.repeat(64)},
    {...f,awayCode:'DAL'},{...f,awayTeamId:'777'},{...f,espnEventId:'999'}, {...f,id:'changed'}]) {
    const r=await discover([final],{now:after,existing:p?[p]:[]});
    assert.equal(r.finals.length,0); assert.equal(r.complete,false);
  }
  for (const e of [event({state:'final',id:'401000102'}),event({state:'final',aId:'92'}),
    event({state:'final',awayScore:'104'}),event({state:'final',homeScore:'10.2'}),event({state:'live'}),
    event({state:'final',start:'2026-12-17T01:01Z'})]) {
    assert.equal((await discover([e],{now:after,existing:scheduled})).finals.length,0);
  }
  assert.equal((await discover([final],{now:after,existing:scheduled,identityKey:'wrong-but-long-enough-key-not-good'})).finals.length,0);
  assert.equal((await discover([final],{existing:scheduled})).finals.length,0);
  await assert.rejects(()=>discover([event()],{identityKey:'too-short'}),/invalid_discovery_config/);
});
test('no key allows read-only discovery but never self-authorizes a result',async()=>{
  const first=await discover([event()],{identityKey:undefined});
  assert.equal(first.fixtures.length,1);assert.equal(first.fixtures[0].identitySignature,undefined);
  const settled=await discover([event({state:'final'})],{now:after,existing:first.fixtures,identityKey:undefined});
  assert.equal(settled.finals.length,0);assert.equal(settled.rejected[0].reason,'unsigned_or_unmatched_final');
});
test('late starts, changed opponents and ambiguous canonical rows are quarantined while other games remain eligible',async()=>{
  const different=event({id:'401000222',away:'ATL',home:'ORL',aId:'1',hId:'2',aName:'Atlanta Hawks',hName:'Orlando Magic'});
  for (const [events,existing,reason] of [
    [[event({start:'2026-12-17T01:15Z'})],[canonical],'changed_start'],
    [[event({home:'SAS'})],[canonical],'conflicting_matchup'],
    [[event()],[canonical,{...canonical,id:'new'}],'ambiguous_schedule'],
    [[event({away:'NY',home:'GS'})],[canonical],'changed_identity']
  ]) {
    const r=await discover([...events,different],{existing});
    assert.equal(r.fixtures.length,1);assert.equal(r.fixtures[0].awayCode,'ATL');assert.equal(r.changes[0].reason,reason);
    assert.equal(r.reports[0].state,'partial');
  }
});
async function schoolSchedules(){
  const at=Date.parse('2026-12-31T14:00Z'),original='2027-01-01T02:00Z',early='2027-01-01T01:00Z';
  const make=(start,state)=>{const e=event({start,state,id:'401913427',away:'UTU',home:'IDHO',
    aId:'3101',hId:'70',aName:'Utah Tech Trailblazers',hName:'Idaho Vandals'});
    e.competitions[0].venue={id:'7264'};return e;};
  const card=(owner,other,hour,where)=>({'@type':'SportsEvent',homeTeam:{name:owner},awayTeam:{name:other},
    name:owner+where+other,startDate:'2026-12-31T'+hour+':00:00',eventStatus:null,
    location:{name:'ICCU Arena',address:{streetAddress:'Moscow, Idaho'}}});
  const pages={'govandals.com':[card('University of Idaho','Utah Tech',18,' Vs ')],
    'utahtechtrailblazers.com':[card('Utah Tech University','Idaho',19,' At ')]};
  const reads=[];
  const run=(e,existing=[],extra={})=>discoverSlate({datePT:'2026-12-31',leagues:['NCAAM'],now:at,existing,identityKey,
    fetchImpl:async (url,init)=>{
      const {hostname,pathname}=new URL(url);
      if(hostname==='site.api.espn.com')return Response.json({events:url.includes('20261231')?[e]:[]});
      reads.push(hostname);
      assert.equal(pathname,'/sports/mens-basketball/schedule/2026-27');
      assert.equal(init.method,'GET');assert.equal(init.redirect,'error');assert.equal(init.credentials,'omit');
      if(!pages[hostname])return new Response('',{status:503});
      return new Response('<script type="application/ld+json">'+JSON.stringify(pages[hostname])+'</script>');
    },...extra});
  const [prior]=(await run(make(original))).scheduled;
  return {prior,pages,reads,early,make,run,game:make(early)};
}
test('both schools retain the signed Pacific start and only the four unfiled slots need forecasts',async()=>{
  const {prior,game,reads,early,run}=await schoolSchedules();
  assert.deepEqual(reads,[]);
  const s=await run(game,[prior]),[f]=s.fixtures;
  assert.equal(s.complete,true);assert.equal(s.scheduled.length,1);assert.equal(s.reports[0].unbound,0);
  assert.equal(f.startsAt,prior.startsAt);assert.equal(f.identitySignature,prior.identitySignature);
  assert.equal(f.identitySha256,prior.identitySha256);assert.ok(verifyFixtureIdentity(f,identityKey));
  assert.deepEqual(f.scheduleSources.map(url=>new URL(url).hostname),['utahtechtrailblazers.com','govandals.com']);
  assert.deepEqual(f.sources,[f.source]);
  assert.equal(Date.parse(f.forecastCutoff),Date.parse(early));
  const missing=Object.fromEntries(['openai','grok','muse','claude'].map(p=>[p,[prior.id]]));
  const plan=planBatches({...s,now:Date.parse(early)-180000,missing});
  assert.deepEqual(plan.map(x=>x.provider),Object.keys(missing));
  for(const {fixtures:[input]} of plan){
    assert.equal(input.scheduleSources,undefined);
    assert.deepEqual(input.sources,[f.source]);
  }
  assert.equal((await run(game,[f],{now:Date.parse(early)-120000})).fixtures.length,0);
  const pub={...prior,forecastStatus:'eligible'};delete pub.identitySha256;delete pub.identitySignature;
  const audit=await run(game,[pub],{identityKey:undefined});
  assert.equal(audit.fixtures[0].identitySignature,undefined);
  assert.equal(audit.fixtures[0].startsAt,prior.startsAt);
  assert.equal((await run(game,[pub])).fixtures.length,0);
});
test('a single calendar, ambiguous dates, changed opponent, court, signature or unsupported clock cannot clear a time conflict',async()=>{
  for(const mutate of [
    w=>delete w.pages['govandals.com'],
    w=>w.pages['utahtechtrailblazers.com'][0].startDate='2026-12-31T18:00:00',
    w=>w.pages['govandals.com'].push(w.pages['govandals.com'][0]),
    w=>w.pages['govandals.com'][0].eventStatus='EventPostponed',
    w=>w.pages['utahtechtrailblazers.com'][0].awayTeam.name='Idaho State',
    w=>w.pages['govandals.com'][0].location.name='Other arena',
    w=>w.game.competitions[0].competitors[0].team.id='99',
    w=>w.game.competitions[0].venue.id='9999',
    w=>w.prior.identitySignature='0'.repeat(64),
    w=>w.game=w.make('2027-01-01T00:00Z'),
    w=>w.prior.state='postponed'
  ]){
    const w=await schoolSchedules();mutate(w);
    const s=await w.run(w.game,[w.prior]);
    assert.equal(s.scheduled.length,0,String(mutate));assert.ok(s.reports[0].unbound);
    assert.equal(s.reports[0].scheduleComplete,false);
  }
});
test('a school schedule cannot reopen canceled or started games, or grant a final with a changed time',async()=>{
  const {run,make,early,prior}=await schoolSchedules();
  for(const state of ['canceled','postponed','live','final']){
    const s=await run(make(early,state),[prior],{now:Date.parse('2027-01-01T05:00Z')});
    assert.equal(s.fixtures.length,0);assert.equal(s.finals.length,0);
    assert.equal(s.scheduled[0].state,state);
    if(state==='final')assert.equal(s.rejected[0].reason,'changed_start');
  }
});
test('exact weekly repeats across dates deduplicate but same-page doubles and conflicting snapshots cannot pass',async()=>{
  const first=event(), alternate=event({aRecord:'19-7'});
  assert.equal((await discover([],{fetchImpl:getFor([first],[first])})).fixtures.length,1);
  for (const fetchImpl of [getFor([first,first]),getFor([first],[alternate]),getFor([first,event({id:'401000999'})])]){
    const r=await discover([],{fetchImpl});assert.equal(r.fixtures.length,0);assert.equal(r.rejected[0].reason,'ambiguous_feed');
  }
});
test('confirmed zero, request failure, source mismatch, partial fetch and truncated feeds are distinct',async()=>{
  assert.equal((await discover([])).reports[0].state,'empty');
  const missing=await discover([],{existing:[canonical]});assert.equal(missing.reports[0].state,'partial');
  assert.equal(missing.reports[0].scheduleComplete,false);
  assert.equal(missing.reports[0].unbound,1);
  assert.equal(missing.rejected[0].reason,'missing_from_feed');
  const bad=await discover([],{fetchImpl:async()=>new Response('',{status:503})});
  assert.equal(bad.reports[0].state,'unavailable');assert.equal(bad.complete,false);
  const wrong=await discover([],{fetchImpl:getFor([event()],[],{leagues:[{slug:'nfl'}]})});
  assert.equal(wrong.reports[0].state,'unavailable');
  const partial=await discover([],{fetchImpl:async url=>url.includes('20261216')?Response.json({events:[event()]}):new Response('',{status:502})});
  assert.equal(partial.reports[0].state,'partial');assert.equal(partial.fixtures.length,1);
  assert.equal(partial.reports[0].scheduleComplete,false);
  const truncated=await discover([],{fetchImpl:getFor([event()],[],{count:800})});
  assert.equal(truncated.complete,false);assert.equal(truncated.reports[0].errors[0].reason,'truncated');
});
test('a verified move after postponement leaves the old book closed and other games current',async()=>{
  const signed=(await discover([event()])).scheduled;
  const prior=(await discover([event({state:'postponed'})],{existing:signed})).scheduled[0];
  const saved=structuredClone(prior);
  const moved=event({start:'2026-12-18T00:00Z'});
  const other=event({id:'401000222',aId:'7',hId:'8',away:'ATL',home:'BOS'});
  for(const old of [prior,{...prior,identitySignature:undefined,identitySha256:undefined}]){
    const result=await discover([],{existing:[old],fetchImpl:getFor([other],[moved])});
    assert.equal(result.reports[0].unbound,0);
    assert.equal(result.reports[0].scheduleComplete,true);
    assert.deepEqual(result.fixtures.map(f=>f.espnEventId),[other.id]);
    assert.deepEqual(result.scheduled,result.fixtures);
    assert.deepEqual(result.finals,[]);
    assert.equal(result.changes[0].reason,'moved_after_postponement');
    assert.equal(result.changes[0].startsAt,'2026-12-18T00:00:00.000Z');
  }
  assert.deepEqual(prior,saved);
  const next=await discover([],{datePT:'2026-12-17',fetchImpl:getFor([],[moved])});
  assert.equal(next.fixtures[0].espnEventId,prior.espnEventId);
  assert.notEqual(next.fixtures[0].identitySignature,prior.identitySignature);
});
test('a missing game stays unbound without a unique matching next-day event and recorded postponement',async()=>{
  const old=(await discover([event({state:'postponed'})])).scheduled[0];
  const later=extras=>event({start:'2026-12-18T00:00Z',...extras});
  for(const [prior,events] of [
    [{...old,state:'scheduled'},[later()]], [{...old,state:'unconfirmed'},[later()]],
    [{...old,identitySignature:'a'.repeat(64)},[later()]], [{...old,observedAt:null},[later()]],
    [old,[]],[old,[later(),later()]],[old,[later({aId:'32'})]],[old,[later({neutral:true})]],
    [old,[later({id:'401000222'})]],[old,[later({state:'postponed'})]]
  ]){
    const s=await discover([],{existing:[prior],fetchImpl:getFor([],events)});
    assert.equal(s.reports[0].unbound,1);
    assert.equal(s.reports[0].scheduleComplete,false);
    assert.equal(s.fixtures.length,0);
  }
});
test('only confirmed pregame states with records for both sides produce eligible inputs',async()=>{
  for (const e of [event({state:'postponed'}),event({state:'live'}),event({state:'canceled'}),event({aRecord:'0-0'}),
    event({hRecord:'<bad>'}),event({start:'2026-12-16T16:19Z'}),event({start:'2026-12-16T16:16Z'})]){
    const r=await discover([e]); assert.equal(r.fixtures.length,0);
  }
  const conflict=event(); conflict.competitions[0].status={type:{name:'STATUS_IN_PROGRESS',state:'in',completed:false}};
  assert.equal((await discover([conflict])).rejected[0].reason,'inconsistent_status');
  const bad=event(); bad.competitions[0].competitors[0].score='5'; assert.equal((await discover([bad])).fixtures.length,0);
  const regressed=await discover([event()],{existing:[{...canonical,state:'live'}]}); assert.equal(regressed.fixtures.length,0);
});
test('college neutral-site inversion follows the established orientation for both picks and signed final',async()=>{
  const prior={...canonical,id:'ncaam-ncaa-123456',sourceFixtureId:'123456',league:'NCAA men’s basketball',order:'vs',
    away:'Kentucky',home:'Duke',awayCode:'KY',homeCode:'DUKE'};
  const options={away:'DUKE',home:'UK',neutral:true,aName:'Duke Blue Devils',hName:'Kentucky Wildcats'};
  const s=await discover([event(options)],{leagues:['NCAAM'],existing:[prior]});
  assert.equal(s.fixtures[0].id,prior.id);assert.match(s.fixtures[0].facts[0],/16-9/);
  const result=await discover([event({...options,state:'final'})],{leagues:['NCAAM'],now:after,existing:s.scheduled});
  assert.equal(result.finals[0].winner,'DUKE');assert.equal(result.finals[0].homeScore,110);
});
test('dates use the Pacific calendar across DST and include late events filed on the next feed',async()=>{
  const opts={datePT:'2027-03-14',now:Date.parse('2027-03-14T07:30Z'),fetchImpl:async url=>Response.json({events:url.includes('20270315')?
    [event({start:'2027-03-15T06:59Z'}),event({id:'2',start:'2027-03-15T07:00Z'})]:[]})};
  const s=await discover([],opts); assert.equal(s.fixtures.length,1);assert.equal(s.fixtures[0].espnEventId,'401000101');
  await assert.rejects(()=>discover([],{datePT:'2027-02-30'}),/invalid_discovery_config/);
});
test('all five league feeds are independent and one failed league never removes successful siblings',async()=>{
  const urls=[];
  const s=await discoverSlate({datePT,now,fetchImpl:async url=>{
    urls.push(url);
    if (url.includes('hockey/nhl')) throw Error('simulate unavailable');
    return Response.json({events:url.includes('20261216')?[event()]:[]});
  }});
  assert.equal(urls.length,10);assert.deepEqual(s.reports.map(r=>r.league),LEAGUES);
  assert.equal(s.fixtures.length,4); assert.equal(s.complete,false);
  assert.ok(urls.some(x=>x.includes('groups=50')));assert.ok(urls.some(x=>x.includes('groups=80')));
});
test('a conflicting pregame competitor ID prevents signing even with a clean weekly repeat',async()=>{
  const setup={away:'BUF',home:'GB',aName:'Buffalo Bills',hName:'Green Bay Packers'};
  const clean=event(setup),bad=event(setup),other=event({id:'401000111',away:'ATL',home:'CAR',
    aName:'Atlanta Falcons',hName:'Carolina Panthers',aId:'11',hId:'12'});
  for(const [side,id] of [[0,'90'],[1,91]]){
    const competitor=bad.competitions[0].competitors[side];
    competitor.id=id;
    for(const [first,second] of [[bad,null],[bad,clean],[clean,bad]]){
      const result=await discover([],{leagues:['NFL'],fetchImpl:getFor([first,other],second?[second]:[])});
      assert.deepEqual(result.fixtures.map(f=>f.espnEventId),[other.id]);
      assert.deepEqual(result.scheduled.map(f=>f.espnEventId),[other.id]);
      assert.ok(result.rejected.some(r=>r.espnEventId===bad.id&&r.reason==='inconsistent_pregame_team'));
      assert.equal(result.reports[0].state,'partial');
    }
    delete competitor.id;
  }
});
test('only consistent competitor identities and winner flags can confirm a final',async()=>{
  const s=await discover([event()]);
  for(const [edit,reason] of [
    [()=>{},null],
    [(home,away)=>{home.id=91;away.id='90';home.winner=false;away.winner=true},null],
    [(home,away)=>{home.winner=true;away.winner=false},'inconsistent_final_winner'],
    [(home,away)=>{away.winner=false},'inconsistent_final_winner'],
    [home=>{home.winner='false'},'inconsistent_final_winner'],
    [home=>{home.id='90'},'inconsistent_final_team'],
    [(home,away)=>{away.id=91},'inconsistent_final_team']
  ]){
    const e=event({state:'final'});
    edit(...e.competitions[0].competitors);
    const result=await discover([e],{now:after,existing:s.scheduled});
    assert.equal(result.finals.length,reason?0:1,reason);
    if(reason)assert.ok(result.rejected.some(r=>r.reason===reason),reason);
    else assert.equal(result.finals[0].winner,'GSW');
  }
});
test('weekly NFL pages may omit optional fields but cannot disagree with the result',async()=>{
  const setup={away:'BUF',home:'GB',aName:'Buffalo Bills',hName:'Green Bay Packers'};
  const first=event(setup),second=event(setup);
  const [home,away]=first.competitions[0].competitors;
  home.id='91';away.id=90;second.competitions[0].competitors[1].id='90';
  const prior=await discover([],{leagues:['NFL'],fetchImpl:getFor([first],[second])});
  assert.equal(prior.fixtures.length,1);
  const result=()=>event({...setup,state:'final',awayScore:'24',homeScore:'21'});
  const detailed=result(),simple=result();
  const [loser,winner]=detailed.competitions[0].competitors;
  loser.winner=false;winner.winner=true;loser.id=91;winner.id='90';
  const read=()=>discover([],{leagues:['NFL'],existing:prior.scheduled,now:after,fetchImpl:getFor([simple],[detailed])});
  assert.equal((await read()).finals[0].winner,'BUF');
  winner.winner=false;
  assert.equal((await read()).finals.length,0);
  winner.winner=true;loser.id=90;
  assert.equal((await read()).finals.length,0);
});
test('NFL tie stays a tie with no elected winner',async()=>{
  const setup={away:'BUF',home:'GB',aName:'Buffalo Bills',hName:'Green Bay Packers'};
  const s=await discover([event(setup)],{leagues:['NFL']});
  const r=await discover([event({...setup,state:'final',awayScore:'21',homeScore:'21'})],{leagues:['NFL'],existing:s.scheduled,now:after});
  assert.equal(r.finals.length,1);assert.equal(r.finals[0].winner,null);
  const tie=event({...setup,state:'final',awayScore:'21',homeScore:'21'});
  for(const team of tie.competitions[0].competitors)team.winner=false;
  const tied=await discover([tie],{leagues:['NFL'],existing:s.scheduled,now:after});
  assert.equal(tied.finals[0].winner,null);
  tie.competitions[0].competitors[0].winner=true;
  const invalid=await discover([tie],{leagues:['NFL'],existing:s.scheduled,now:after});
  assert.equal(invalid.finals.length,0);
  assert.ok(invalid.rejected.some(r=>r.reason==='inconsistent_final_winner'));
});
test('college record gaps require paired, consistent current-season samples for the exact teams',async()=>{
  const seed=event({aRecord:null,away:'VIS',home:'HOST',aName:'Visiting College',hName:'Host College'});
  seed.season={year:2027,type:2,slug:'regular-season'};
  for(const c of seed.competitions[0].competitors){
    c.id=c.team.id;
    const values={points:'95',avgPoints:'47.5',rebounds:'60',avgRebounds:'30.0',
      fieldGoalsMade:'33',fieldGoalsAttempted:'115',threePointFieldGoalsMade:'11',freeThrowsMade:'18',freeThrowsAttempted:'27'};
    c.statistics=Object.entries(values).map(([name,displayValue])=>({name,displayValue}));
  }
  const read=(e,extra={})=>discover([e],{leagues:['NCAAM'],...extra});
  const s=await read(seed);assert.equal(s.fixtures.length,1);
  const [f]=s.fixtures;assert.match(f.facts[0],/47\.5 points and 30\.0 rebounds.*sample of 2 games/);
  assert.doesNotMatch(f.facts[0],/overall|undefined|null/);assert.match(f.facts[1],/16-9/);
  assert.equal(f.sources.length,1);assert.ok(verifyFixtureIdentity(f,identityKey));
  assert.equal(planBatches({...s,now}).length,5);
  for (const change of [
    e=>e.season.year=2026,e=>e.season.type=3,e=>delete e.season,
    (e,c)=>c[1].id='123',(e,c)=>c[0].statistics=[],
    (e,c)=>c[1].statistics.push({...c[1].statistics[0]}),
    (e,c)=>c[1].statistics[0].displayValue='96',
    (e,c)=>c[1].statistics[3].displayValue='10.0',
    (e,c)=>c[1].statistics[1].displayValue='95.0',
    (e,c)=>c[1].statistics[4].displayValue='36',
    (e,c)=>c[1].statistics[1].displayValue='N/A',
    e=>e.status.type={name:'STATUS_FINAL',completed:true,state:'post'},
    e=>e.status.type={name:'STATUS_IN_PROGRESS',completed:false,state:'in'}
  ]) {
    const copy=structuredClone(seed);change(copy,copy.competitions[0].competitors);
    assert.equal((await read(copy)).fixtures.length,0);
  }
  assert.equal((await read(seed,{now:after})).fixtures.length,0);
  assert.equal((await discover([seed])).fixtures.length,0);
});
