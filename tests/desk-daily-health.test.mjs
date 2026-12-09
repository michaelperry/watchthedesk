import assert from 'node:assert/strict';
import test from 'node:test';
import {deskDailyHealth,pickCoverage} from '../scripts/desk-daily-health.mjs';
const at=Date.parse('2026-12-09T16:55:00Z'),today='2026-12-09',tomorrow='2026-12-10';
const picks=['dot','grok','muse','claude','neon'].map(anchor=>({anchor,forecast:{team:'Home',homeScore:91,awayScore:87,receivedAt:'2026-12-09T15:35:00Z'}}));
const startsAt='2026-12-09T16:00:00Z',index=new Map([['game',Date.parse(startsAt)],['next',Date.parse('2026-12-10T16:00:00Z')]]);
const board=(picks=picksExample())=>({days:[{day:today,games:[{id:'game',picks}]},{day:tomorrow,games:[{id:'next',picks:[]}]}]});
function picksExample(){return structuredClone(picks)}
test('Today and Tomorrow are measured independently against their own dated cutoffs',()=>{
 assert.equal(pickCoverage(today,board(),index,at).state,'complete');
 assert.deepEqual(pickCoverage(tomorrow,board(),index,at),{day:tomorrow,state:'incomplete',games:1,expected:5,filed:0,allFive:0,byAnchor:{dot:0,grok:0,muse:0,claude:0,neon:0},unknownCutoff:0,duplicates:0});
});
test('future, tied, duplicated, unknown, or post-start picks do not count',()=>{
 let p=picksExample();
 p[0].forecast.receivedAt=startsAt;p[1].forecast.receivedAt='2026-12-10T16:00:00Z';p[2].forecast.homeScore=87;p.push(p[3]);
 const health=pickCoverage(today,board(p),index,at);
 assert.equal(health.filed,1);assert.equal(health.duplicates,1);assert.equal(health.state,'unverified');
 assert.equal(pickCoverage(today,board(),new Map(),at).filed,0);
 assert.equal(pickCoverage(today,{days:[]},index,at).state,'unverified');
});
test('monitor treats legacy simulation and unverified marketing as unavailable, not as success or zero',async()=>{
 const seen=[];
 const fake=async(url,opts)=>{
  assert.equal(new URL(url).origin,'https://watchthedesk.com');seen.push([new URL(url).pathname,opts?.method||'GET']);
  if(url.endsWith('desk-schedule.js'))return new Response('const publishedFixtures = Object.freeze([\n'+JSON.stringify({id:'game',startsAt})+',\n'+JSON.stringify({id:'next',startsAt:'2026-12-10T16:00:00Z'})+',\n]);');
  if(url.endsWith('picks-v1.json'))return Response.json(board());
  if(url.endsWith('editions-v1.json'))return Response.json({episodes:[{day:today,page:'/test',mp4:'/test.mp4'}]});
  if(url.endsWith('/simulator')||url.endsWith('/v1/latest'))return Response.json({state:'published',today,edition:{date:'2026-12-08',scopeVersion:'all-open-sports-v1'}});
  if(url.includes('market-quotes'))return Response.json({quotes:{game:{team:'Home',cents:60,observedAt:'2026-12-09T15:45:00Z'}}});
  return new Response(null,{headers:{'content-type':url.endsWith('.mp4')?'video/mp4':'text/html'}});
 };
 const score=await deskDailyHealth({get:fake,now:at});
 assert.equal(score.picks[0].filed,5);
 assert.equal(score.picks[1].filed,0);
 assert.equal(score.simulator.state,'unverified');
 assert.equal(score.show.state,'assets_reachable');
 assert.equal(score.markets.matched,1);assert.equal(score.markets.freshWithinFiveMinutes,0);
 assert.equal(score.newsletter.state,'unverified');assert.equal(score.growth.state,'unverified');
 assert.ok(seen.every(([_,m])=>['GET','HEAD'].includes(m)));
});
