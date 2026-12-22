import test from 'node:test';
import assert from 'node:assert/strict';
import {checkChannelEvidence} from '../scripts/desk-channel-evidence.mjs';

const start=Date.parse('2026-12-21T22:22:00Z'),now=start+45000;
const game={id:'test-game',eventId:'test-event',league:'NFL',scheduled:true,
  teams:['New England Patriots','Kansas City Chiefs'],codes:['NE','KC'],startsAt:'2026-12-22T01:15:00Z'};
const priceCheck={at:start-40000,link:'https://predictionmarkets.us/events/nfl-ne-kc-2026-12-22',
  rows:[{kalshi:170,poly:162.5},{kalshi:840,poly:840}]};
function program(){
 const lines=[
   'Patriots and Chiefs. Who had better odds? We checked Prediction Markets dot U.S. on December 21 at 2:21 PM Pacific.',
   'For the Patriots, Polymarket U.S. was cheaper before fees. 16.25 cents, versus 17 cents on Kalshi.',
   'For the Chiefs, they matched at 84 cents. Fees could still separate them.'
 ];
 return structuredClone({start,end:start+60000,now,board:[game],lastPriceCheck:{start,id:game.id},
   cues:['alex','grok','claude'].map((who,i)=>({who,at:30+i*10,text:lines[i],report:'Price check',game:{...game,priceCheck}}))});
}
const check=p=>checkChannelEvidence(async()=>Response.json(p),()=>now);

test('verifies fractional prices, ties and opposite winners using one credential-free public read',async()=>{
 const p=program(),requests=[];
 const report=await checkChannelEvidence(async(url,options)=>{
   requests.push({url,options});return Response.json(p);
 },()=>now);
 assert.equal(requests.length,1);
 assert.equal(requests[0].url,'https://watchthedesk.com/desk/channel');
 assert.equal(requests[0].options.headers,undefined);
 assert.equal(requests[0].options.redirect,'error');
 assert.deepEqual(report,{state:'script_verified',segmentAt:'2026-12-21T22:22:30.000Z',
   checkedAt:'2026-12-21T22:21:20.000Z',hosts:3});
 p.cues[0].game.priceCheck.rows[1]={kalshi:830,poly:840};
 p.cues[2].text='It flips for the Chiefs. Kalshi was cheaper at 83 cents, versus 84 cents on Polymarket U.S.';
 assert.equal((await check(p)).state,'script_verified');
});

test('changed announcements, snapshots and game identities cannot pass verification',async()=>{
 for(const edit of [
   p=>p.cues[1].text=p.cues[1].text.replace('16.25','16.3'),
   p=>p.cues[1].text=p.cues[1].text.replace('Polymarket U.S.','Kalshi'),
   p=>p.cues[0].text=p.cues[0].text.replace('2:21','2:19'),
   p=>p.cues[0].text=p.cues[0].text.replace('Patriots and Chiefs','Chiefs and Patriots'),
   p=>p.cues[1].text=p.cues[1].text.replace('Patriots','Chiefs'),
   p=>p.cues[2].text=p.cues[2].text.replace('Chiefs','Patriots'),
   p=>p.cues[2].text='For the Chiefs, Kalshi was cheaper at 84 cents.',
   p=>p.cues[2].who='grok',
   p=>p.cues[1].at=35,
   p=>p.cues.pop(),
   p=>p.cues[2].game.priceCheck={...priceCheck,at:start-20000},
   p=>p.cues[0].game.priceCheck.at=start-61000,
   p=>p.cues[0].game.priceCheck.link='https://example.org/',
   p=>p.board[0].scheduled=false,
   p=>p.board[0].teams=['Kansas City Chiefs','New England Patriots'],
   p=>p.now=now-30000
 ]){
   const p=program();edit(p);
   assert.notEqual((await check(p)).state,'script_verified',String(edit));
 }
});

test('first side tied and second side cheaper, with the full college name',async()=>{
 const p=program();
 for(const g of [p.board[0],...p.cues.map(c=>c.game)]){
   g.league='NCAAM';g.teams=["St. John's",'Iowa State'];
 }
 p.cues[0].game.priceCheck.rows=[{kalshi:170,poly:170},{kalshi:830,poly:825}];
 p.cues[0].text=p.cues[0].text.replace('Patriots and Chiefs',"St. John's and Iowa State");
 p.cues[1].text="For St. John's to win, Kalshi and Polymarket U.S. both showed 17 cents before fees.";
 p.cues[2].text='For Iowa State, though, Polymarket U.S. was cheaper at 82.5 cents, versus 83 cents on Kalshi.';
 assert.equal((await check(p)).state,'script_verified');
});

test('an ordinary minute, a recent receipt and an incomplete broadcast stay distinct',async()=>{
 const p=program();
 p.cues=[{at:0,report:'Pregame picks',game}];
 assert.equal((await check(p)).state,'missing_turns');
 p.lastPriceCheck.start-=60000;
 assert.equal((await check(p)).state,'recent_only');
 delete p.lastPriceCheck;
 assert.equal((await check(p)).state,'no_comparison');
});

test('channel failures never expose response data or throw after an evidence upload',async()=>{
 for(const get of [async()=>{throw Error('private detail')},async()=>new Response('private detail',{status:503}),
   async()=>new Response('invalid json')]){
   assert.deepEqual(await checkChannelEvidence(get),{state:'unavailable'});
 }
});
