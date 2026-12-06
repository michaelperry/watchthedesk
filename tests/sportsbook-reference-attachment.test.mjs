import test from 'node:test';
import assert from 'node:assert/strict';
import {attachSportsbookReferences} from '../scripts/desk-evidence-sync.mjs';
import {freshEnrichmentFixtures} from '../lib/enrichment-at-capture.mjs';
import {planCapture,captureBatch} from '../lib/market-capture.mjs';
import {reviewInput} from '../lib/every-market-review.mjs';
import {promptPacket} from '../lib/desk-scenario.mjs';

const NOW=Date.parse('2026-12-05T20:00:00Z'),START=NOW+86400000,iso=ms=>new Date(ms).toISOString();
const fixture={league:'nba',espnEventId:'401123456',date:iso(START),teams:[{name:'Atlanta Hawks'},{name:'Cleveland Cavaliers'}],observedAt:iso(NOW-10000)};
const market={marketId:'nba-prop',league:'nba',startsAt:iso(START+15*60000),teamNames:['Hawks','Cavaliers']};
function reference(){return {marketId:market.marketId,league:'nba',startsAt:market.startsAt,fixtureStartsAt:fixture.date,fixtureTeams:['Atlanta Hawks','Cleveland Cavaliers'],espnEventId:fixture.espnEventId,providerStartsAt:fixture.date,fixtureIdentity:{status:'unique_verified_fixture',teamMapping:[{marketName:'Hawks',fixtureName:'Atlanta Hawks'},{marketName:'Cavaliers',fixtureName:'Cleveland Cavaliers'}],marketStartsAt:market.startsAt,fixtureStartsAt:fixture.date,providerStartsAt:fixture.date},observedAt:iso(NOW-10000),books:[{bookmaker:'book',lastUpdate:iso(NOW-30000),prices:[{side:'Over',decimalOdds:1.9},{side:'Under',decimalOdds:1.9}],referenceProbabilities:{Over:.5,Under:.5}}],referenceProbabilities:{Over:.5,Under:.5}};}
const attached=(fixtures,markets,refs)=>attachSportsbookReferences(fixtures,markets,refs).reduce((n,f)=>n+f.sportsbookReferences.length,0);

test('NBA nickname markets attach only to the exact verified full-name fixture and retain original source times',()=>{
 const other={...fixture,espnEventId:'401777777',teams:[{name:'New York Knicks'},{name:'Boston Celtics'}]},r=reference(),before=structuredClone({fixture,market,r}),out=attachSportsbookReferences([fixture,other],[market],[r]);
 assert.equal(out[0].sportsbookReferences.length,1);assert.equal(out[1].sportsbookReferences.length,0);assert.equal(out[0].sportsbookReferences[0].startsAt,market.startsAt);assert.equal(out[0].sportsbookReferences[0].fixtureStartsAt,fixture.date);assert.deepEqual({fixture,market,r},before);
 const fresh=freshEnrichmentFixtures(out,NOW);assert.equal(fresh[0].sportsbookReferences.length,1);assert.equal(fresh[0].sportsbookReferences[0].books[0].lastUpdate,iso(NOW-30000));assert.equal(fresh[0].sportsbookReferences[0].observedAt,iso(NOW-10000));assert.equal(fresh[0].observedAt,fixture.observedAt);
});
test('wrong markets, leagues, dates, full teams, mappings and ESPN event IDs cannot attach or survive capture validation',()=>{
 assert.equal(attached([fixture],[market],[{...reference(),marketId:'missing-market'}]),0);
 for(const change of [r=>r.league='nfl',r=>r.espnEventId='401000000',r=>r.fixtureEspnEventId='401000000',r=>r.fixtureStartsAt=iso(START+1),r=>r.fixtureTeams=['New York Knicks','Boston Celtics'],r=>r.providerStartsAt=iso(START-31*60000),r=>r.fixtureIdentity.status='ambiguous',r=>r.fixtureIdentity.marketStartsAt=iso(START),r=>r.fixtureIdentity.teamMapping.reverse().forEach((m,i)=>m.fixtureName=fixture.teams[i].name)]){
  const r=reference();change(r);assert.equal(attached([fixture],[market],[r]),0);assert.equal(freshEnrichmentFixtures([{...fixture,sportsbookReferences:[r]}],NOW)[0].sportsbookReferences.length,0);
 }
 const changedMarket={...market,teamNames:['Knicks','Celtics']};assert.equal(attached([fixture],[changedMarket],[reference()]),0);
 assert.equal(attached([fixture],[{...market,startsAt:iso(START+1)}],[reference()]),0);
});
test('fixture and market identities must be unique; a supplied ESPN ID can distinguish same-time fixture records',()=>{
 const r=reference();assert.equal(attached([fixture,{...fixture}],[market],[r]),0);assert.equal(attached([fixture],[market,{...market}],[r]),0);
 const duplicateId={...fixture,espnEventId:'401999999'};assert.equal(attached([fixture,duplicateId],[market],[r]),1);
 delete r.espnEventId;assert.equal(attached([fixture,duplicateId],[market],[r]),0);
 const inputs=[fixture,duplicateId].map(f=>({...f,sportsbookReferences:[r]}));assert.ok(freshEnrichmentFixtures(inputs,NOW).every(f=>!f.sportsbookReferences.length));
});
test('all three commencement times must fit one thirty-minute source window; receipt time never refreshes old bookmaker updates',()=>{
 const r=reference();r.startsAt=iso(START+20*60000);r.providerStartsAt=iso(START-20*60000);r.fixtureIdentity.marketStartsAt=r.startsAt;r.fixtureIdentity.providerStartsAt=r.providerStartsAt;assert.equal(attached([fixture],[{...market,startsAt:r.startsAt}],[r]),0);
 const boundary=reference();boundary.startsAt=iso(START+30*60000);boundary.fixtureIdentity.marketStartsAt=boundary.startsAt;assert.equal(attached([fixture],[{...market,startsAt:boundary.startsAt}],[boundary]),1);
 const stale=reference();stale.observedAt=iso(NOW);stale.books[0].lastUpdate=iso(NOW-180001);assert.equal(freshEnrichmentFixtures([{...fixture,sportsbookReferences:[stale]}],NOW)[0].sportsbookReferences.length,0);assert.equal(stale.books[0].lastUpdate,iso(NOW-180001));
});
test('legacy strict full-name NFL references retain exact-time behavior without relaxing nickname or other-league identity',()=>{
 const nfl={...fixture,league:'nfl',teams:[{name:'Atlanta Falcons'},{name:'Carolina Panthers'}]},m={marketId:'nfl-legacy',league:'nfl',startsAt:nfl.date,teamNames:nfl.teams.map(t=>t.name)},r={marketId:m.marketId,league:m.league,startsAt:m.startsAt,observedAt:iso(NOW-10000),books:reference().books};
 const out=attachSportsbookReferences([nfl],[m],[r]);assert.equal(out[0].sportsbookReferences.length,1);assert.equal(freshEnrichmentFixtures(out,NOW)[0].sportsbookReferences.length,1);assert.equal(attached([nfl],[{...m,teamNames:['Falcons','Panthers']}],[r]),0);assert.equal(attached([nfl],[{...m,startsAt:iso(START+1)}],[{...r,startsAt:iso(START+1)}]),0);
 assert.equal(attached([fixture],[{...market,startsAt:fixture.date}],[{...r,marketId:market.marketId,league:'nba',startsAt:fixture.date}]),0);
});
test('verified NBA nickname references reach exact captured markets and both model projections; wrong-fixture or stale references do not',async t=>{
 t.mock.method(Date,'now',()=>NOW);
 const fullTeams=fixture.teams.map(t=>t.name),baseFixture={...fixture,source:'https://www.espn.com/nba/game/_/gameId/401123456'},options={stake:100,hours:72,league:'nba',kind:'All markets'};
 const contract={id:market.marketId,slug:'hawks-cavaliers',question:'Hawks at Cavaliers',sportsMarketType:'moneyline',active:true,closed:false,acceptingOrders:true,enableOrderBook:true,gameStartTime:market.startsAt,endDate:market.startsAt,version:'v2',positionIds:['111','222'],outcomes:market.teamNames,feesEnabled:false,description:'Exact full-game winner contract',resolutionSource:'https://www.nba.com/'};
 const get=async(url,init)=>url.includes('gamma-api')?Response.json({data:[{id:'event',slug:'nba-hawks-cavaliers',title:contract.question,teams:market.teamNames.map(name=>({name})),markets:[contract]}],pagination:{hasMore:false}}):Response.json(JSON.parse(init.body).map(({token_id})=>({asset_id:token_id,timestamp:String(NOW),asks:[{price:'.5',size:'1000'}],bids:[{price:'.49',size:'1000'}],min_order_size:'5'})));
 for(const mode of ['valid','wrong_fixture','stale']){
  const r=reference();r.stat='h2h';r.source='https://the-odds-api.com/';r.referenceProbabilities=Object.fromEntries(fullTeams.map(name=>[name,.5]));r.books[0].prices=fullTeams.map(side=>({side,decimalOdds:2}));r.books[0].referenceProbabilities={...r.referenceProbabilities};
  if(mode==='wrong_fixture')r.espnEventId='401999999';if(mode==='stale')r.books[0].lastUpdate=iso(NOW-180001);
  const evidence=freshEnrichmentFixtures(attachSportsbookReferences([baseFixture],[market],[r]),NOW),plan=await planCapture(options,get,{evidence,now:NOW}),packet=await captureBatch(plan,0,get);
  assert.equal(packet.quotes.length,2);const expected=mode==='valid'?1:0;assert.ok(packet.quotes.every(q=>q.sportsbookReferences.length===expected));
  const model=reviewInput(packet).input,final=promptPacket(packet);assert.equal(model.markets[0].sportsbookReferences.length,expected);assert.ok(final.quotes.every(q=>q.sportsbookReferences.length===expected));
  if(expected){const received=model.markets[0].sportsbookReferences[0];assert.equal(received.marketId,market.marketId);assert.equal(received.source,r.source);assert.equal(received.startsAt,market.startsAt);assert.equal(received.fixtureStartsAt,fixture.date);assert.equal(received.providerStartsAt,r.providerStartsAt);assert.equal(received.observedAt,r.observedAt);assert.equal(received.books[0].lastUpdate,r.books[0].lastUpdate);assert.equal(model.markets[0].id,market.marketId);}
 }
});
