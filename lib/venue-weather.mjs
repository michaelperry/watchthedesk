// Read-only, venue-specific forecasts. These describe conditions, never betting probabilities.
const HOUR=3600000, UA='WatchTheDesk/1.0 (https://watchthedesk.com)', VERIFIED_AT='2026-12-05';
const NWS_ATTR='Weather data: NOAA National Weather Service (public domain).';
const MET_ATTR='Weather data: MET Norway, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).';
const norm=x=>String(x||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
// Exact ESPN venue IDs/names checked against its 2026-12-06 through 2026-12-13
// scoreboard. Coordinates checked against the named primary Google Maps place
// records (not city centroids), with original stadium pages linked for identity.
const VENUES=[
 ['3933','Soldier Field',41.8623132,-87.6166884,'https://www.soldierfield.com/plan-your-visit/directions'],
 ['3679','Huntington Bank Field',41.5060535,-81.6995481,'https://www.huntingtonbankfield.com/'],
 ['3810','Nissan Stadium',36.1664706,-86.7713026,'https://nissanstadium.com/contact/'],
 ['3839','MetLife Stadium',40.8135064,-74.074457,'https://www.metlifestadium.com/connect/contact-us'],
 ['3886','Raymond James Stadium',27.9770971,-82.5025859,'https://raymondjamesstadium.com/parking-transportation'],
 ['3937','Empower Field at Mile High',39.7439007,-105.0201406,'https://www.empowerfieldatmilehigh.com/directions-and-parking'],
 ['3738','Gillette Stadium',42.0909274,-71.264363,'https://www.gillettestadium.com/directions/'],
 ['3752','Acrisure Stadium',40.4467648,-80.0157603,'https://acrisurestadium.com/stadium/parking-directions/'],
 ['3673','Lumen Field',47.5951518,-122.3316394,'https://www.lumenfield.com/'],
 ['3874','Paycor Stadium',39.0954423,-84.516051,'https://www.bengals.com/stadium/'],
 ['3948','Hard Rock Stadium',25.957863,-80.2389542,'https://www.hardrockstadium.com/'],
 ['3806','Lincoln Financial Field',39.9014189,-75.1675992,'https://www.lincolnfinancialfield.com/'],
 ['3719','Northwest Stadium',38.9076717,-76.8645003,'https://www.commanders.com/stadium/'],
 ['3628','Bank of America Stadium',35.2258289,-80.8528415,'https://www.panthers.com/stadium/'],
 ['3814','M&T Bank Stadium',39.2779695,-76.6227042,'https://www.baltimoreravens.com/stadium/'],
 ['4738',"Levi's Stadium",37.4033165,-121.9693774,'https://www.levisstadium.com/'],
 ['3798','Lambeau Field',44.5013406,-88.0622083,'https://www.packers.com/lambeau-field/'],
 // Dec 26–27 ESPN slate. A location does not establish that a roof is open.
 ['3622','Arrowhead Stadium',39.0489647,-94.4840141,'https://www.arrowheadstadiumkc.com/plan-your-visit/parking-tailgating/maps-directions','2026-12-25'],
 ['3812','Lucas Oil Stadium',39.7601007,-86.1638877,'https://www.lucasoilstadium.com/attending-an-event/stadium-maps/','2026-12-25'],
 ['3687','AT&T Stadium',32.7480281,-97.0928124,'https://attstadium.com/stadium-info/parking/','2026-12-25'],
 ['5348','Mercedes-Benz Stadium',33.7553232,-84.4005905,'https://www.mercedesbenzstadium.com/visit/stadium-maps','2026-12-25']
].map(([id,name,latitude,longitude,identitySource,verifiedAt=VERIFIED_AT])=>({id,name,latitude,longitude,identitySource,coordinateSource:'https://www.google.com/maps?q='+encodeURIComponent(name)+'&output=embed',verifiedAt}));
const RETRACTABLE=new Set(['5348','3970','3891','3812','3687']);
const RETRACTABLE_NAMES=new Set(['Mercedes-Benz Stadium','State Farm Stadium','NRG Stadium','Lucas Oil Stadium','AT&T Stadium'].map(norm));
const caches=new WeakMap();
const iso=ms=>new Date(ms).toISOString();
const numeric=x=>typeof x==='number'&&Number.isFinite(x)?x:null;
const validDate=x=>Number.isFinite(Date.parse(x));
const asTime=x=>Date.parse(x);
const baseWeather=(fixture,now)=>({status:'unavailable',available:false,applicability:'unknown',fixtureAt:fixture.date||fixture.startsAt||null,observedAt:iso(now),fetchedAt:null,issuedAt:null,source:null,sources:[],reason:null});
function locationFor(venue){
 const name=venue.fullName||venue.name;
 const byId=venue.id!=null?VENUES.find(v=>v.id===String(venue.id)):null;
 if(byId)return norm(name)===norm(byId.name)?byId:null;
 // An unknown supplied ID is not rescued using a coincidentally matching name.
 if(venue.id!=null&&String(venue.id))return null;
 const matches=VENUES.filter(v=>norm(v.name)===norm(name));return matches.length===1?matches[0]:null;
}
function roofFor(venue,fixture){
 const roof=String(venue.roofStatus||venue.roof?.status||fixture.roofStatus||'').toLowerCase();
 if(['closed','roof_closed','indoor'].includes(roof))return 'closed';
 if(['open','roof_open'].includes(roof))return 'open';
 if(RETRACTABLE.has(String(venue.id))||RETRACTABLE_NAMES.has(norm(venue.fullName||venue.name)))return 'unknown';
 return venue.indoor===true?'indoor':venue.indoor===false?'open':'unknown';
}
const safeHourly=url=>{try{const u=new URL(url);return u.origin==='https://api.weather.gov'&&/^\/gridpoints\/[A-Z]{3}\/\d+,\d+\/forecast\/hourly$/.test(u.pathname)&&!u.search&&!u.hash}catch{return false}};
function issuedTime(value,now,start,maxAge=12*HOUR){
 const t=asTime(value);return Number.isFinite(t)&&t<=now+5*60000&&t<=start&&now-t<=maxAge;
}
function wind(value){
 if(typeof value==='object'&&value){const unit=String(value.unitCode||'');return {value:numeric(value.value),unit:unit.includes('km_h-1')?'km/h':unit.includes('m_s-1')?'m/s':unit||null,min:null,max:null,text:null};}
 const text=typeof value==='string'?value:null;
 if(text&&/^calm$/i.test(text.trim()))return {value:0,min:0,max:0,unit:'mph',text};
 const m=text?.match(/^(\d+(?:\.\d+)?)(?:\s+to\s+(\d+(?:\.\d+)?))?\s+(mph|km\/h|m\/s)$/i);
 return m?{value:m[2]?null:Number(m[1]),min:Number(m[1]),max:Number(m[2]||m[1]),unit:m[3].toLowerCase(),text}:{value:null,min:null,max:null,unit:null,text};
}
function selectHour(periods,start){
 const matches=periods.filter(p=>validDate(p.startTime)&&validDate(p.endTime)&&asTime(p.startTime)<=start&&start<asTime(p.endTime)&&start-asTime(p.startTime)<=HOUR&&asTime(p.endTime)-asTime(p.startTime)<=90*60000);
 if(!matches.length)return {error:'game_hour_unavailable'};
 const unique=new Map(matches.map(p=>[JSON.stringify([p.startTime,p.endTime,p.temperature,p.temperatureUnit,p.windSpeed,p.windDirection,p.probabilityOfPrecipitation]),p]));
 if(unique.size!==1)return {error:'conflicting_game_hour_forecasts'};
 return {period:matches[0]};
}
async function runBounded(items,fn,limit=4){let i=0;await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{for(;;){const n=i++;if(n>=items.length)return;await fn(items[n],n)}}));}
function failureReason(error){
 if(error?.name==='TimeoutError'||error?.name==='AbortError')return 'forecast_timeout';
 const code=error?.message;
 if(/^http_\d{3}$/.test(code)||['invalid_nws_forecast_mapping','invalid_met_forecast_mapping','stale_or_late_forecast',
  'game_hour_unavailable','conflicting_game_hour_forecasts','required_weather_fields_missing'].includes(code))return code;
 return 'forecast_unavailable';
}
/** Enrich fixture copies with time/venue-matched weather; no input mutation. */
export async function collectVenueWeather(fixtures,get=fetch,now=Date.now()){
 if(!Number.isFinite(now))throw new TypeError('now must be a finite timestamp');
 const audit=[],result=Array.isArray(fixtures)?fixtures.map(f=>({...f})):[];
 let cache=caches.get(get);if(!cache){cache=new Map();caches.set(get,cache)}
 const pending=new Map();
 async function json(url,provider,ttl){
  const previous=cache.get(url);if(previous&&now>=previous.at&&now-previous.at<ttl){audit.push({url,provider,status:200,cached:true,fetchedAt:iso(previous.at),attribution:provider==='MET Norway'?MET_ATTR:provider==='NWS'?NWS_ATTR:'Venue identity: ESPN.'});return previous;}
  if(pending.has(url))return pending.get(url);
  const job=(async()=>{let status='unavailable';try{const r=await get(url,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'User-Agent':UA,Accept:provider==='NWS'?'application/geo+json':'application/json'}});status=r.status;if(!r.ok)throw Error('http_'+r.status);const data=await r.json();const entry={data,at:now};cache.set(url,entry);return entry;}finally{audit.push({url,provider,status,cached:false,fetchedAt:iso(now),attribution:provider==='MET Norway'?MET_ATTR:provider==='NWS'?NWS_ATTR:'Venue identity: ESPN.'})}})();pending.set(url,job);return job;
 }
 async function nws(loc,start){
  const pointUrl=`https://api.weather.gov/points/${loc.latitude.toFixed(4)},${loc.longitude.toFixed(4)}`;
  const point=await json(pointUrl,'NWS',24*HOUR),hourlyUrl=point.data.properties?.forecastHourly;
  const xy=point.data.geometry?.coordinates;
  if(!Array.isArray(xy)||numeric(xy[0])===null||numeric(xy[1])===null||Math.abs(xy[0]-loc.longitude)>.01||Math.abs(xy[1]-loc.latitude)>.01||!safeHourly(hourlyUrl))throw Error('invalid_nws_forecast_mapping');
  const entry=await json(hourlyUrl,'NWS',15*60000),p=entry.data.properties||{};
  if(!issuedTime(p.updateTime,now,start)||!validDate(p.generatedAt)||asTime(p.generatedAt)>now+5*60000||asTime(p.generatedAt)>start)throw Error('stale_or_late_forecast');
  const selection=selectHour(Array.isArray(p.periods)?p.periods:[],start);if(selection.error)throw Error(selection.error);
  const h=selection.period,w=wind(h.windSpeed),temp=numeric(h.temperature),unit=h.temperatureUnit;
  if(temp===null||!['F','C'].includes(unit)||w.min===null&&w.value===null)throw Error('required_weather_fields_missing');
  const pop=numeric(h.probabilityOfPrecipitation?.value);
  return {provider:'NWS',source:hourlyUrl,sources:[pointUrl,hourlyUrl],issuedAt:iso(asTime(p.updateTime)),generatedAt:iso(asTime(p.generatedAt)),fetchedAt:iso(entry.at),forecastAt:iso(asTime(h.startTime)),forecastUntil:iso(asTime(h.endTime)),timeDifferenceMinutes:(start-asTime(h.startTime))/60000,temperature:{value:temp,unit},wind:{...w,direction:h.windDirection||null},precipitation:{probabilityPercent:pop!==null&&pop>=0&&pop<=100?pop:null,amount:null,unit:null},summary:typeof h.shortForecast==='string'?h.shortForecast.slice(0,240):null,attribution:NWS_ATTR};
 }
 async function met(loc,start){
  const url=`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${loc.latitude.toFixed(4)}&lon=${loc.longitude.toFixed(4)}`;
  const entry=await json(url,'MET Norway',3*HOUR),p=entry.data.properties||{},issued=p.meta?.updated_at;
  if(!issuedTime(issued,now,start))throw Error('stale_or_late_forecast');
  const coordinates=entry.data.geometry?.coordinates;
  if(!Array.isArray(coordinates)||numeric(coordinates[0])===null||numeric(coordinates[1])===null||Math.abs(coordinates[0]-loc.longitude)>.01||Math.abs(coordinates[1]-loc.latitude)>.01)throw Error('invalid_met_forecast_mapping');
  const periods=(p.timeseries||[]).map(t=>({...t,startTime:t.time,endTime:validDate(t.time)?iso(asTime(t.time)+HOUR):null}));
  const selected=selectHour(periods,start);if(selected.error)throw Error(selected.error);
  // Duplicate MET rows must agree on actual weather, not merely their time.
  const duplicates=periods.filter(t=>t.startTime===selected.period.startTime);
  if(new Set(duplicates.map(t=>JSON.stringify(t.data))).size!==1)throw Error('conflicting_game_hour_forecasts');
  const h=selected.period,d=h.data?.instant?.details||{},u=p.meta?.units||{},next=h.data?.next_1_hours?.details||{};
  if(numeric(d.air_temperature)===null||numeric(d.wind_speed)===null||u.air_temperature!=='celsius'||u.wind_speed!=='m/s')throw Error('required_weather_fields_missing');
  return {provider:'MET Norway',source:url,sources:[url],issuedAt:iso(asTime(issued)),generatedAt:null,fetchedAt:iso(entry.at),forecastAt:iso(asTime(h.time)),forecastUntil:h.endTime,timeDifferenceMinutes:(start-asTime(h.time))/60000,temperature:{value:d.air_temperature,unit:'C'},wind:{value:d.wind_speed,min:d.wind_speed,max:d.wind_speed,unit:'m/s',directionDegrees:numeric(d.wind_from_direction),gust:numeric(d.wind_speed_of_gust)},precipitation:{probabilityPercent:numeric(next.probability_of_precipitation),amount:numeric(next.precipitation_amount),unit:u.precipitation_amount||null},summary:h.data?.next_1_hours?.summary?.symbol_code||null,attribution:MET_ATTR};
 }
 // Only NFL fixtures consume the weather budget. Scoreboard requests for
 // other leagues may finish first and otherwise hide an entire Sunday.
 const nfl=result.filter(f=>String(f.league).toLowerCase()==='nfl');
 await runBounded(nfl,async (fixture,index)=>{
  const weather=baseWeather(fixture,now);fixture.weather=weather;
  if(index>=80){weather.reason='fixture_limit';return;}
  const start=asTime(fixture.date||fixture.startsAt);
  if(!Number.isFinite(start)||start<=now||start>now+8*24*HOUR){weather.reason='outside_forecast_horizon';return;}
  let venue=fixture.venue;
  if(!venue&&/^\d+$/.test(String(fixture.espnEventId||''))){
   const url=`https://site.api.espn.com/apis/site/v2/sports/football/nfl/summary?event=${fixture.espnEventId}`;
   try{const {data}=await json(url,'ESPN',15*60000),c=data.header?.competitions?.[0];if(String(data.header?.id)!==String(fixture.espnEventId)||!c||!validDate(c.date)||Math.abs(asTime(c.date)-start)>60000)throw Error('fixture_start_mismatch');venue=data.gameInfo?.venue||c.venue;}
   catch(e){weather.reason=e.message==='fixture_start_mismatch'?e.message:'venue_unavailable';return;}
  }
  if(!venue||!norm(venue.fullName||venue.name)){weather.reason='venue_unavailable';return;}
  const name=venue.fullName||venue.name;
  // Resolve missing indoor classification only from the exact ESPN venue record.
  if(venue.indoor===undefined&&/^\d+$/.test(String(venue.id||''))){try{const url=`https://sports.core.api.espn.com/v2/sports/football/leagues/nfl/venues/${venue.id}?lang=en&region=us`;const {data}=await json(url,'ESPN',24*HOUR);if(String(data.id)!==String(venue.id)||norm(data.fullName)!==norm(name))throw Error('venue_identity_mismatch');venue={...data,...venue,indoor:data.indoor};}catch{weather.reason='venue_classification_unavailable';return;}}
  const roof=roofFor(venue,fixture);weather.venue={id:String(venue.id||''),name,roofStatus:roof,identitySource:fixture.source||null,identityObservedAt:fixture.observedAt||null};
  if(roof==='closed'||roof==='indoor'){Object.assign(weather,{status:'not_applicable',applicability:'indoor',reason:'indoor_or_closed_roof',note:'Outdoor weather has no established playing-field impact for this fixture.'});return;}
  if(roof==='unknown'){weather.applicability='uncertain';weather.reason='roof_status_unconfirmed';return;}
  weather.applicability='outdoor';
  const loc=locationFor(venue);if(!loc){weather.reason='stadium_coordinates_unverified';return;}
  weather.venue={...weather.venue,latitude:loc.latitude,longitude:loc.longitude,coordinateSource:loc.coordinateSource,coordinateVerifiedAt:loc.verifiedAt,stadiumSource:loc.identitySource};
  let forecast,primaryFailure;
  try{forecast=await nws(loc,start);}catch(e){primaryFailure=failureReason(e);}
  // Conflicting identities/timestamps are quarantined, never covered up by a fallback.
  if(!forecast&&!['invalid_nws_forecast_mapping','stale_or_late_forecast','conflicting_game_hour_forecasts'].includes(primaryFailure))try{forecast=await met(loc,start);}catch(e){weather.fallbackFailure=failureReason(e);}
  if(!forecast){weather.reason=primaryFailure||'forecast_unavailable';return;}
  Object.assign(weather,forecast,{status:'available',available:true,reason:null,fixtureAt:iso(start),expiresAt:iso(Math.min(asTime(forecast.issuedAt)+12*HOUR,asTime(forecast.fetchedAt)+(forecast.provider==='NWS'?HOUR:3*HOUR),start)),note:'Venue-grid forecast for the kickoff hour; not measured conditions on the field or a performance projection.'});
  if(primaryFailure)weather.fallbackReason=primaryFailure;
 });
 const ready=nfl.filter(f=>f.weather.available).length,indoor=nfl.filter(f=>f.weather.status==='not_applicable').length;
 const unavailableByReason={},unavailableVenueIds={};
 let forecastFailures=0;
 for(const {weather,venue} of nfl){
  if(weather.status!=='unavailable')continue;
  const code=weather.reason,id=String(weather.venue?.id||venue?.id||'');
  unavailableByReason[code]=(unavailableByReason[code]||0)+1;
  if(weather.venue?.coordinateVerifiedAt)forecastFailures++;
  if(!/^\d{1,10}$/.test(id))continue;
  const ids=unavailableVenueIds[code]??=[];
  if(ids.length<80&&!ids.includes(id))ids.push(id);
 }
 for(const ids of Object.values(unavailableVenueIds))ids.sort();
 return {fixtures:result,status:{observedAt:iso(now),fixtures:nfl.length,available:ready,notApplicable:indoor,
  unavailable:nfl.length-ready-indoor,complete:ready+indoor===nfl.length,forecastFailures,
  unconfirmedRoofs:unavailableByReason.roof_status_unconfirmed||0,unmappedVenues:unavailableByReason.stadium_coordinates_unverified||0,
  unavailableByReason,unavailableVenueIds,providers:[...new Set(nfl.map(f=>f.weather.provider).filter(Boolean))],
  note:'Coverage is limited to exact, verified stadium mappings and forecast availability. Unknown roof state is not outdoor clearance.'},audit};
}
