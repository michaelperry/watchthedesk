import test from 'node:test';import assert from 'node:assert/strict';import {collectNewsEvidence,summaryHeadlines} from '../lib/news-evidence.mjs';
const now=Date.parse('2026-12-05T21:00:00Z'),fixtures=[{league:'nfl',date:'2026-12-06T18:00:00Z',teams:[{name:'Chicago Bears'},{name:'Jacksonville Jaguars'}]}],players=[{playerName:'A.J. Player',availability:'unknown'}];
test('news metadata matches exact identities, rejects future/untrusted records, and never confirms availability',async()=>{const articles=[{url:'https://www.nfl.com/news/report',title:'Chicago Bears injury report: A.J. Player questionable',seendate:'20261205T200000Z'},{url:'https://www.nfl.com/news/future',title:'A.J. Player ruled out',seendate:'20261205T220000Z'},{url:'https://nfl.com.evil.test/news',title:'A.J. Player ruled out',seendate:'20261205T200000Z'}];const result=await collectNewsEvidence(fixtures,players,async()=>Response.json({articles}),now);assert.equal(result.fixtures[0].news.length,1);assert.equal(result.players[0].news.length,1);assert.equal(result.players[0].availability,'unknown');assert.equal(result.players[0].news[0].publishedAt,null);assert.equal(result.status.matchedPlayers,1);assert.ok(!players[0].news)});
test('news failure is explicit and preserves baseline evidence',async()=>{const result=await collectNewsEvidence(fixtures,players,async()=>new Response('',{status:429}),now);assert.equal(result.status.state,'unavailable');assert.equal(result.status.reason,'rate_limited');assert.equal(result.fixtures,fixtures);assert.equal(result.players,players)});

const fixture={...fixtures[0],espnEventId:'123',teams:fixtures[0].teams.map((t,i)=>({...t,id:String(i+1),side:i?'home':'away'}))};
const player={...players[0],league:'nfl',teamId:'1',teamName:'Chicago Bears',playerId:'17',fixtureAt:fixture.date};
const article={id:456,headline:'A.J. Player questionable for Sunday',published:'2026-12-05T19:09:00Z',
 links:{web:{href:'https://www.espn.com/nfl/story/_/id/456/availability'}},story:'Private story',
 categories:[{type:'team',teamId:1,description:'Chicago Bears'},{type:'athlete',athleteId:17,description:'A.J. Player'}]};
const game={date:fixture.date,competitors:fixture.teams.map(t=>({homeAway:t.side,team:{id:t.id}}))};
const summary=(articles,competition=game)=>({header:{id:fixture.espnEventId,competitions:[competition]},news:{articles}});
test('a limited secondary feed preserves GDELT failure, verifies team and athlete tags and never changes availability',async()=>{
 let calls=0;
 const get=async()=>{calls++;return new Response('rate limited',{status:429,headers:{'retry-after':'60'}});};
 const candidates=[player,{...player,league:'nba'},{...player,playerId:'19'},{...player,playerName:'Someone Else'},
  {...player,teamName:'Wrong Team'},{...player,teamId:'2'},{...player,fixtureAt:'2026-12-04T19:09:00Z'}];
 const rows=summaryHeadlines(fixture,summary([article,article]),now);
 const result=await collectNewsEvidence([fixture,{...fixture,league:'nba'}],candidates,get,now,rows);
 assert.equal(calls,1);assert.equal(result.status.state,'unavailable');assert.equal(result.status.reason,'rate_limited');
 assert.equal(result.status.retryAfterSeconds,60);assert.equal(result.status.fallbackArticles,1);
 assert.equal(result.status.matchedPlayers,0);assert.equal(result.status.fallbackMatchedPlayers,1);
 assert.equal(result.status.matchedFixtures,0);assert.equal(result.status.fallbackMatchedFixtures,1);
 assert.equal(result.players[0].news.length,1);assert.equal(result.players[0].news[0].publishedAt,'2026-12-05T19:09:00.000Z');
 assert.equal(result.players[0].availability,'unknown');assert.equal(result.fixtures[1].news,undefined);
 assert.ok(result.players.slice(1).every(p=>!p.news));assert.doesNotMatch(JSON.stringify(result),/Private story/);
});
test('unverified summaries, unrelated articles, stale or malformed records and untrusted links are excluded',()=>{
 for(const invalid of [{...game,date:'2026-12-06T19:00:00Z'},{...game,competitors:[]},
  {...game,competitors:game.competitors.map(c=>({...c,homeAway:'away'}))}]){
  assert.deepEqual(summaryHeadlines(fixture,summary([article],invalid),now),[]);
 }
 assert.deepEqual(summaryHeadlines({...fixture,espnEventId:'321'},summary([article]),now),[]);
 for(const invalid of [null,{...article,categories:'invalid'},{...article,headline:'Sunday picks'},
  {...article,published:'2026-12-04T19:00:00Z'},{...article,published:'2026-12-06T19:00:00Z'},
  {...article,id:123},...['http://www.espn.com/nfl/story/_/id/456/slug','https://www.espn.com.evil.example/nfl/story/_/id/456/slug',
   'https://www.espn.com/nba/story/_/id/456/slug',article.links.web.href+'?private=1'].map(href=>({...article,links:{web:{href}}}))]){
  assert.deepEqual(summaryHeadlines(fixture,summary([invalid]),now),[]);
 }
});
test('primary matches take precedence, and similarly named players or clubs in other leagues are excluded',async()=>{
 const rows=summaryHeadlines(fixture,summary([article]),now);
 const articles=['nba','nfl'].map(league=>({title:'Chicago Bears injury report: A.J. Player',url:'https://www.'+league+'.com/news/report',seendate:'20261205T200000Z'}));
 const result=await collectNewsEvidence([fixture],[player],async()=>Response.json({articles:[null,...articles]}),now,rows);
 assert.equal(result.status.state,'ready');assert.equal(result.status.fallbackMatchedFixtures,0);
 assert.equal(result.status.fallbackMatchedPlayers,0);assert.deepEqual(result.players[0].news.map(n=>n.source),[articles[1].url]);
 assert.deepEqual(result.fixtures[0].news,result.players[0].news);
});
test('non-JSON responses and timeouts are separate from empty searches',async()=>{
 for(const [get,reason] of [[async()=>new Response('Provider message'),'invalid_response'],
  [async()=>{throw new DOMException('Provider timeout','TimeoutError');},'source_timeout']]){
  const result=await collectNewsEvidence([fixture],[player],get,now,summaryHeadlines(fixture,summary([article]),now));
  assert.equal(result.status.reason,reason);assert.equal(result.status.fallbackMatchedPlayers,1);
 }
});
