import test from 'node:test';
import assert from 'node:assert/strict';
import {collectVenueWeather} from '../lib/venue-weather.mjs';
const now=Date.parse('2026-12-05T21:30:00Z'),date='2026-12-06T18:00:00Z';
const stadium={id:'3933',fullName:'Soldier Field',indoor:false};
const fixture=(changes={})=>({league:'nfl',espnEventId:'401873100',name:'Jaguars at Bears',date,source:'https://www.espn.com/nfl/game/_/gameId/401873100',venue:stadium,...changes});
const response=(data,status=200)=>({ok:status===200,status,json:async()=>data});
const period=(changes={})=>({startTime:date,endTime:'2026-12-06T19:00:00Z',temperature:44,temperatureUnit:'F',windSpeed:'10 to 15 mph',windDirection:'NW',probabilityOfPrecipitation:{unitCode:'wmoUnit:percent',value:35},shortForecast:'Chance Rain',...changes});
const forecast=(changes={})=>({properties:{updateTime:'2026-12-05T20:00:00Z',generatedAt:'2026-12-05T21:00:00Z',periods:[period()],...changes}});
function mock({point,forecastData,met,summary,core,failNws=false}={}){const calls=[];const get=async(url,options)=>{calls.push({url,options});if(url.includes('/summary?'))return response(summary||{});if(url.includes('/venues/'))return response(core||{});if(url.includes('/points/'))return failNws?response({},503):response(point||{geometry:{coordinates:[-87.6167,41.8623]},properties:{forecastHourly:'https://api.weather.gov/gridpoints/LOT/76,72/forecast/hourly'}});if(url.startsWith('https://api.weather.gov/'))return response(forecastData||forecast());if(url.startsWith('https://api.met.no/'))return met?response(met):response({},503);throw Error('Unexpected URL: '+url)};return {get,calls};}

test('exact stadium and kickoff-hour NWS evidence includes units, timestamps, citations, and caches duplicate requests',async()=>{const {get,calls}=mock();const original=fixture();const result=await collectVenueWeather([original,fixture({espnEventId:'2'}),{league:'nba',date}],get,now);const w=result.fixtures[0].weather;assert.equal(w.available,true);assert.equal(w.provider,'NWS');assert.equal(w.fixtureAt,new Date(date).toISOString());assert.equal(w.forecastAt,new Date(date).toISOString());assert.deepEqual(w.temperature,{value:44,unit:'F'});assert.equal(w.wind.min,10);assert.equal(w.wind.max,15);assert.equal(w.precipitation.probabilityPercent,35);assert.equal(w.venue.latitude,41.8623132);assert.match(w.venue.coordinateSource,/google.com\/maps/);assert.equal(w.issuedAt,'2026-12-05T20:00:00.000Z');assert.match(w.attribution,/National Weather Service/);assert.equal(calls.length,2);assert.equal(original.weather,undefined);assert.equal(result.status.available,2);assert.equal(result.fixtures[2].weather,undefined);assert.match(calls[0].options.headers['User-Agent'],/watchthedesk.com/);});

test('wrong venue ID/name pair cannot borrow another stadium coordinates',async()=>{const {get,calls}=mock();const r=await collectVenueWeather([fixture({venue:{...stadium,fullName:'MetLife Stadium'}})],get,now);assert.equal(r.fixtures[0].weather.reason,'stadium_coordinates_unverified');assert.equal(calls.length,0);});

test('closed roof and fixed indoor fixtures skip outdoor weather; retractable unknown stays uncertain',async()=>{const {get,calls}=mock();const r=await collectVenueWeather([fixture({venue:{...stadium,roofStatus:'closed'}}),fixture({venue:{id:'3493',fullName:'Caesars Superdome',indoor:true}}),fixture({venue:{id:'5348',fullName:'Mercedes-Benz Stadium',indoor:true}})],get,now);assert.equal(r.fixtures[0].weather.status,'not_applicable');assert.equal(r.fixtures[1].weather.status,'not_applicable');assert.equal(r.fixtures[2].weather.reason,'roof_status_unconfirmed');assert.equal(r.fixtures[2].weather.applicability,'uncertain');assert.equal(calls.length,0);});

test('missing venue lookup refuses a summary for another kickoff time',async()=>{const {get,calls}=mock({summary:{header:{id:'401873100',competitions:[{date:'2026-12-06T21:00:00Z'}]},gameInfo:{venue:stadium}}});const r=await collectVenueWeather([fixture({venue:undefined})],get,now);assert.equal(r.fixtures[0].weather.reason,'fixture_start_mismatch');assert.equal(calls.length,1);});

test('bad point mapping is unavailable and is not hidden by fallback',async()=>{const {get,calls}=mock({point:{geometry:{coordinates:[-120,40]},properties:{forecastHourly:'https://api.weather.gov/gridpoints/LOT/76,72/forecast/hourly'}}});const r=await collectVenueWeather([fixture()],get,now);assert.equal(r.fixtures[0].weather.reason,'invalid_nws_forecast_mapping');assert.equal(calls.length,1);});

test('forecast from wrong hour, stale issuance, or conflicting hours never becomes ready',async()=>{for(const data of [forecast({periods:[period({startTime:'2026-12-06T20:00:00Z',endTime:'2026-12-06T21:00:00Z'})]}),forecast({updateTime:'2026-12-04T20:00:00Z'}),forecast({updateTime:'2026-12-07T20:00:00Z'}),forecast({periods:[period(),period({temperature:80})]})]){const {get}=mock({forecastData:data});const r=await collectVenueWeather([fixture()],get,now);assert.equal(r.fixtures[0].weather.available,false);assert.ok(['game_hour_unavailable','stale_or_late_forecast','conflicting_game_hour_forecasts'].includes(r.fixtures[0].weather.reason));}});

test('MET fallback preserves provider units and original issuance; missing precipitation stays unknown',async()=>{const met={geometry:{coordinates:[-87.6167,41.8623,181]},properties:{meta:{updated_at:'2026-12-05T18:00:00Z',units:{air_temperature:'celsius',wind_speed:'m/s',precipitation_amount:'mm'}},timeseries:[{time:date,data:{instant:{details:{air_temperature:5,wind_speed:4,wind_from_direction:350}},next_1_hours:{details:{precipitation_amount:0.8},summary:{symbol_code:'rain'}}}}]}};const {get,calls}=mock({failNws:true,met});const r=await collectVenueWeather([fixture()],get,now);const w=r.fixtures[0].weather;assert.equal(w.available,true);assert.equal(w.provider,'MET Norway');assert.equal(w.fallbackReason,'http_503');assert.deepEqual(w.temperature,{value:5,unit:'C'});assert.equal(w.wind.unit,'m/s');assert.equal(w.precipitation.probabilityPercent,null);assert.equal(w.precipitation.amount,0.8);assert.match(w.attribution,/CC BY 4.0/);assert.equal(calls.length,2);const second=await collectVenueWeather([fixture()],get,now+60000);assert.equal(second.fixtures[0].weather.fetchedAt,'2026-12-05T21:30:00.000Z');assert.equal(calls.length,3);assert.ok(second.audit.some(a=>a.cached));});

test('provider outages and out-of-range fixtures preserve explicit unavailability',async()=>{const {get}=mock({failNws:true});const r=await collectVenueWeather([fixture(),fixture({date:'2026-12-15T18:00:00Z'}),fixture({date:'2026-12-04T18:00:00Z'})],get,now);assert.equal(r.fixtures[0].weather.available,false);assert.equal(r.fixtures[0].weather.fallbackFailure,'http_503');assert.equal(r.fixtures[1].weather.reason,'outside_forecast_horizon');assert.equal(r.fixtures[2].weather.reason,'outside_forecast_horizon');assert.equal(r.status.complete,false);});


test('non-numeric coordinates and off-provider forecast URLs are rejected',async()=>{for(const point of [{geometry:{coordinates:['bad','bad']},properties:{forecastHourly:'https://api.weather.gov/gridpoints/LOT/76,72/forecast/hourly'}},{geometry:{coordinates:[-87.6167,41.8623]},properties:{forecastHourly:'https://example.com/forecast'}}]){const {get,calls}=mock({point});const r=await collectVenueWeather([fixture()],get,now);assert.equal(r.fixtures[0].weather.reason,'invalid_nws_forecast_mapping');assert.equal(calls.length,1);}});

test('an NFL game late in a mixed slate still gets the exact Arrowhead forecast',async()=>{
 const point={geometry:{coordinates:[-94.484,39.049]},properties:{forecastHourly:'https://api.weather.gov/gridpoints/EAX/50,40/forecast/hourly'}};
 const {get,calls}=mock({point});
 const field=fixture({venue:{id:'3622',fullName:'Arrowhead Stadium',indoor:false}});
 const result=await collectVenueWeather([...Array.from({length:96},()=>({league:'nba',date})),field],get,now);
 assert.equal(result.fixtures.at(-1).weather.available,true);
 assert.equal(result.fixtures.at(-1).weather.venue.coordinateVerifiedAt,'2026-12-25');
 assert.equal(calls[0].url,'https://api.weather.gov/points/39.0490,-94.4840');
 assert.equal(calls.length,2);
 assert.equal(result.status.fixtures,1);
 const {status}=await collectVenueWeather(Array.from({length:81},()=>field),get,now);
 assert.equal(status.available,80);
 assert.equal(status.unavailableByReason.fixture_limit,1);
});

test('separate unknown roof conditions, missing coordinates, indoor exclusions and supplier failures',async()=>{
 const roofs=[['3812','Lucas Oil Stadium'],['3687','AT&T Stadium'],['5348','Mercedes-Benz Stadium']];
 const fields=roofs.map(([id,fullName])=>fixture({venue:{id,fullName,indoor:true}}));
 const get=async()=>{throw Error('private transport payload')};
 const result=await collectVenueWeather([...fields,fixture({venue:{...stadium,roofStatus:'closed'}}),
  fixture({venue:{id:9999,fullName:'Arrowhead Stadium',indoor:false}}),fixture()],get,now);
 assert.equal(result.status.notApplicable,1);
 assert.equal(result.status.unavailable,5);
 assert.equal(result.status.unconfirmedRoofs,3);
 assert.equal(result.status.unmappedVenues,1);
 assert.equal(result.status.forecastFailures,1);
 assert.equal(result.status.unavailableByReason.roof_status_unconfirmed,3);
 assert.deepEqual(result.status.unavailableVenueIds.roof_status_unconfirmed,['3687','3812','5348']);
 assert.deepEqual(result.status.unavailableVenueIds.forecast_unavailable,['3933']);
 assert.doesNotMatch(JSON.stringify(result),/private transport/);
 assert.equal(result.audit.length,2);
});

test('an explicit open roof permits a verified venue lookup while unconfirmed retractable roofs stay out',async()=>{
 const point={geometry:{coordinates:[-97.0928,32.748]},properties:{forecastHourly:'https://api.weather.gov/gridpoints/FWD/80,60/forecast/hourly'}};
 const {get,calls}=mock({point});
 const venue={id:'3687',fullName:'AT&T Stadium',indoor:true};
 const {fixtures}=await collectVenueWeather([fixture({venue}),fixture({venue:{...venue,roofStatus:'open'}}),
  fixture({venue:{...venue,fullName:'Unknown name'}})],get,now);
 assert.equal(fixtures[0].weather.reason,'roof_status_unconfirmed');
 assert.equal(fixtures[1].weather.provider,'NWS');
 assert.equal(fixtures[2].weather.reason,'roof_status_unconfirmed');
 assert.equal(calls.length,2);
});
