import test from 'node:test';
import assert from 'node:assert/strict';
import {captureMarkets} from './markets.mjs';
import {bindPublicPosition} from './quotes.mjs';
import {gradeEdition} from './settle.mjs';
import {footballTeams} from './college-football.mjs';
import {exchangeAlias,footballSchool} from './totals.mjs';

const startsAt='2026-12-29T22:30:00.000Z',start=Date.parse(startsAt);
const games=[
 ['ncaaf','Louisville Cardinals','Auburn Tigers','Louisville','Auburn'],
 ['ncaaf','BYU Cougars','Georgia Bulldogs','BYU','Georgia'],
 ['ncaam','Bowie State Bulldogs','Howard Bison','Bowie St. Bulldogs','Howard Bison'],
 ['ncaam','Park University Gilbert Buccaneers','Omaha Mavericks','Park-Gilbert Buccaneers','Omaha Mavericks'],
 ['ncaam','Concordia (NE) Clippers','North Dakota State Bison','Concordia (NE) Bulldogs','North Dakota State Bison'],
 ['ncaam','Queens University Royals','St. Thomas Tommies','Queens (NC) Royals','St. Thomas (MN) Tommies'],
 ['ncaam','App State Mountaineers','Cal State Northridge Matadors','Appalachian State Mountaineers','CSUN Matadors'],
 ['ncaam','UL Monroe Warhawks','Delaware Blue Hens','Louisiana-Monroe Warhawks',"Delaware Fightin' Blue Hens"],
 ['nhl','Colorado Avalanche','Utah Mammoth','Colorado Avalanche','Utah'],
 ['ncaaf','East Carolina Pirates','South Carolina Gamecocks','East Carolina','South Carolina'],
 ['ncaaf','Oklahoma State Cowboys','Clemson Tigers','Oklahoma State','Clemson'],
 ['ncaaf','Houston Cougars','Oregon Ducks','Houston','Oregon'],
 ['ncaam','Columbia Lions','UAlbany Great Danes','Columbia Lions','Albany Great Danes'],
 ['ncaam','Seattle U Redhawks','Illinois Fighting Illini','Seattle Redhawks','Illinois Fighting Illini'],
 ['ncaam','Iona Gaels','Merrimack Warriors','Iona Gaels','Merrimack College Warriors'],
 ['ncaam','NC State Wolfpack','Miami Hurricanes','North Carolina State Wolfpack','Miami Hurricanes'],
 ['ncaam','Pennsylvania Quakers','Michigan State Spartans','Penn Quakers','Michigan State Spartans'],
 ['ncaam','UT Rio Grande Valley Vaqueros','Arkansas Razorbacks','Texas-Rio Grande Valley Vaqueros','Arkansas Razorbacks'],
 ['ncaaf','Penn State Nittany Lions','Kentucky Wildcats','Penn State','Kentucky'],
 ['ncaaf','Miami Hurricanes','Utah Utes','Miami (FL)','Utah'],
 ['ncaam','American University Eagles','Lehigh Mountain Hawks','American Eagles','Lehigh Mountain Hawks'],
 ['ncaam','The Citadel Bulldogs','UNC Greensboro Spartans','The Citadel Bulldogs','UNCG Spartans'],
 ['ncaam','Milwaukee Panthers','Detroit Mercy Titans','Milwaukee Panthers','Detroit Titans'],
 ['ncaam','IU Indianapolis Jaguars','Northern Kentucky Norse','IU Indy Jaguars','Northern Kentucky Norse'],
 ['ncaam','Lindenwood Lions','SIU Edwardsville Cougars','Lindenwood Lions','SIUE Cougars'],
 ['ncaam','Boston University Terriers','Loyola Maryland Greyhounds','Boston Terriers','Loyola Maryland Greyhounds'],
 ['ncaam','Covenant Fighting Scots','Samford Bulldogs','Covenant Scots','Samford Bulldogs'],
 ['ncaam','Thomas Night Hawks','Florida A&M Rattlers','Thomas (GA) Night Hawks','Florida A&M Rattlers'],
 ['ncaam','Culver Stockton Wildcats','Western Illinois Leathernecks','Culver-Stockton Wildcats','Western Illinois Leathernecks'],
 ['ncaam','Minnesota Morris Cougars','North Dakota Fighting Hawks','Minnesota-Morris Cougars','North Dakota Fighting Hawks']
];

function setup([league,away,home,visitor,host]){
 const fixture={league,away,home,id:league+'-espn-901',espnEventId:'901',awayTeamId:'1',homeTeamId:'2',startsAt,state:'scheduled'};
 const competitors=['away','home'].map(side=>({homeAway:side,team:{id:fixture[side+'TeamId'],displayName:fixture[side]}}));
 const game={id:'901',date:startsAt,status:{type:{state:'pre',name:'STATUS_SCHEDULED'}},competitions:[{competitors}]};
 const market={id:'91',active:true,closed:false,acceptingOrders:true,enableOrderBook:true,gameStartTime:startsAt,endDate:startsAt,
  description:'Full game including overtime.',feesEnabled:false,outcomes:[host,visitor],clobTokenIds:['100','101'],
  sportsMarketType:'moneyline',question:visitor+' vs. '+host};
 const teams=[away,home].map(name=>({name:league==='ncaaf'?name.split(' ').at(-1):name===away?visitor:host}));
 const scan=()=>captureMarkets({fixtures:[fixture],clock:()=>start-3600000,winnersOnly:true,research:false,
  get:async url=>url.includes('scoreboard')?Response.json({events:[game]}):
    Response.json([{id:'91',slug:'college-game',teams,markets:[market]}])});
 return {fixture,market,teams,scan};
}

test('football team identity needs both fields, even for an all-Tigers matchup',async()=>{
 const names=new Set();
 for(const [school,mascot] of footballTeams){
  assert.equal(names.has(school),false);names.add(school);
  assert.equal(footballSchool(school,mascot),school);
  assert.equal(exchangeAlias(school,school+' '+mascot,'ncaaf'),true);
  assert.equal(exchangeAlias(school,school+' '+mascot,'ncaam'),false);
 }
 const {teams,scan}=setup(['ncaaf','Auburn Tigers','Clemson Tigers','Auburn','Clemson']);
 assert.equal((await scan()).listings.length,0);
 teams[0].alias='Auburn';teams[1].alias='Clemson';
 assert.equal((await scan()).listings.length,1);
 teams[0].alias='LSU';assert.equal((await scan()).listings.length,0);
 teams[0].alias='Auburn';teams[0].name='Bulldogs';assert.equal((await scan()).listings.length,0);
 assert.equal(exchangeAlias('St. Thomas (CAN) Tommies','St. Thomas Tommies','ncaam'),false);
 assert.equal(exchangeAlias('Concordia (MI) Cardinals','Concordia (NE) Clippers','ncaam'),false);
 assert.equal(exchangeAlias('Utah','Utah Jazz','nba'),false);
 assert.equal(exchangeAlias('Utah','Utah Mammoth','ncaaf'),false);
 assert.equal(exchangeAlias('State','Kansas State Wildcats','ncaaf'),false);
});

for(const row of games) test('college pick keeps its exact outcome through quote and resolution for '+row[1],async()=>{
 const {fixture,market,scan}=setup(row);
 const {listings}=await scan();
 assert.equal(listings.length,1);
 const [listing]=listings;
 assert.equal(listing.fixtureId,fixture.id);
 assert.deepEqual(listing.outcomes.map(o=>o.side),['home','away']);
 const resolved={...market,closed:true,acceptingOrders:false,umaResolutionStatus:'resolved',outcomePrices:['0','1']};
 const grade=async p=>gradeEdition({positions:[p]},{now:start+3600000,get:async()=>Response.json(resolved)});
 for(const outcome of listing.outcomes){
  const position={...listing,...outcome};
  assert.equal(bindPublicPosition(position,market)?.tokenId,outcome.tokenId);
  assert.equal((await grade(position)).results[0]?.result,outcome.side==='away'?'win':'loss');
  for(const invalid of [{...position,league:fixture.league==='ncaaf'?'ncaam':'ncaaf'},
    {...position,tokenId:outcome.side==='away'?'100':'101'}]){
   assert.equal(bindPublicPosition(invalid,market),null);
   assert.equal((await grade(invalid)).results.length,0);
  }
 }
});

test('the exchange must disambiguate Miami in football',async()=>{
 const {market,scan}=setup(games.find(g=>g[1]==='Miami Hurricanes'));
 const [m]=(await scan()).listings;
 const position={...m,...m.outcomes[1]};
 for(const label of ['Miami','Miami (OH)','Miami University']){
  market.outcomes[1]=label;
  assert.equal((await scan()).listings.length,0);
  assert.equal(bindPublicPosition(position,market),null);
 }
});

test('a college alias cannot change the handicap, school, scheduled time or event identity',async()=>{
 const {fixture,market,scan}=setup(games.find(g=>g[1]==='NC State Wolfpack'));
 const [listing]=(await scan()).listings;
 // The scanner receives the exact spread from the Site's pregame catalog.
 const spread={...market,id:'95',sportsMarketType:'spreads',line:9.5,question:'Spread: Miami Hurricanes (-9.5)',
  clobTokenIds:['200','201']};
 const pick={...listing,kind:'spreads',side:'away',line:9.5,tokenId:'201',question:spread.question,
  marketId:'pm:95',contractUrl:'https://gamma-api.polymarket.com/markets/95'};
 assert.equal(bindPublicPosition(pick,spread)?.tokenId,'201');
 assert.equal(bindPublicPosition({...pick,line:8.5},spread),null);
 assert.equal(bindPublicPosition({...pick,away:'North Carolina Tar Heels'},spread),null);
 market.gameStartTime=new Date(start+60000).toISOString();
 assert.equal((await scan()).listings.length,0);
 market.gameStartTime=startsAt;
 market.outcomes[1]='North Carolina Tar Heels';
 assert.equal((await scan()).listings.length,0);
 market.outcomes[1]='North Carolina State Wolfpack';
 fixture.awayTeamId='999';
 assert.equal((await scan()).listings.length,0);
 fixture.awayTeamId='1';
 fixture.state='postponed';
 assert.equal((await scan()).listings.length,0);
});
