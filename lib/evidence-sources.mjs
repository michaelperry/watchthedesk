// Narrow source provenance rules shared by ingestion, prompts and receipts.
export function safeEvidenceURL(value){
 try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||[...u.searchParams.keys()].some(k=>/api.?key|token|secret|auth|password/i.test(k)))return null;
 const h=u.hostname,p=u.pathname;
 if(['www.espn.com','site.api.espn.com','site.web.api.espn.com'].includes(h))return u.href;
 if(['github.com','raw.githubusercontent.com'].includes(h)&&p.startsWith('/nflverse/'))return u.href;
 if(h==='api.weather.gov'&&/^\/(points|gridpoints)\//.test(p))return u.href;
 if(h==='api.met.no'&&p.startsWith('/weatherapi/locationforecast/2.0/'))return u.href;
 if(['nba.com','www.nba.com','nfl.com','www.nfl.com','nhl.com','www.nhl.com','www.gdeltproject.org','gdeltproject.org'].includes(h))return u.href;
 if(h==='api.gdeltproject.org'&&p==='/api/v2/doc/doc')return u.href;
 if(['the-odds-api.com','www.the-odds-api.com'].includes(h)||h==='api.the-odds-api.com'&&p.startsWith('/v4/sports/'))return u.href;
 if(h==='api.sportsdata.io'&&/^\/v3\/(nba|nfl)\/(scores|projections)\/json\//.test(p))return u.href;
 return null;
 }catch{return null}
}
export function evidenceSourceURLs(value){const found=new Set();const visit=(v,depth)=>{if(depth>12)return;if(typeof v==='string'){const u=safeEvidenceURL(v);if(u)found.add(u)}else if(Array.isArray(v)){for(const x of v)visit(x,depth+1)}else if(v&&typeof v==='object')for(const x of Object.values(v))visit(x,depth+1)};visit(value,0);return [...found]}
export const EVIDENCE_GUIDANCE='Additional evidence can include nflverse completed-game workload and opponent history, venue forecasts and official headline metadata. Historical workload is not current participation, and absent or partial enrichment is not zero. Player workload summaries use verified participating-game denominators; meanPerGame is null for a field with incomplete observations. meanObservedPerGame is conditional on observed rows only and must be interpreted with observedCounts and the full games denominator, never as a complete-game forecast. Weather applies only when the fixture roof/venue applicability is supported. Forecast issuance and game hour must match the fixture; never use weather marked inapplicable. Headlines are discovery context, not verified lineup truth; their indexed time is not publication time. Sportsbook references are paired margin-removed market benchmarks, not true probabilities or proof of independent edge. Exact player/stat/line/period and inactive/overtime rules must agree; rule-uncertain references cannot establish an equivalent contract. Cite supplied source URLs and explicitly account for missing inputs.';
export function baselineSourceStatus(observedAt=null){return [
 {id:'polymarket',name:'Polymarket prices and depth',state:'on_request',scope:'Fresh executable market capture on each run.'},
 {id:'espn',name:'Fixture and player evidence',state:observedAt?'ready':'awaiting_refresh',observedAt,scope:'Fixtures, rosters, recorded game logs and available injury context; not confirmed lineups.'},
 {id:'nflverse',name:'nflverse workload history',state:'awaiting_refresh'},
 {id:'weather',name:'Venue weather',state:'awaiting_refresh'},
 {id:'gdelt',name:'Official news via GDELT',state:'awaiting_refresh'},
 {id:'the-odds-api',name:'Independent sportsbook comparison',state:'missing_key',scope:'The Odds API adapter is ready; no sportsbook feed is assumed.'},
 {id:'sportsdataio',name:'Additional injury evidence',state:'missing_key',scope:'SportsDataIO production credentials and feed entitlements are required.'}
];}
export function sourceStatus(records,observedAt,now=Date.now()){
 const status=baselineSourceStatus(observedAt),allowed=new Set(status.map(s=>s.id));
 for(const row of Array.isArray(records)?records:[]){if(!row||!allowed.has(row.id))continue;const index=status.findIndex(s=>s.id===row.id);const clean={};for(const [k,v]of Object.entries(row)){if(typeof v==='number'&&Number.isFinite(v)||typeof v==='boolean'||v===null)clean[k]=v;else if(typeof v==='string'&&v.length<=400&&!/api.?key=|bearer |sk-[a-z0-9]/i.test(v))clean[k]=v;}status[index]={...status[index],...clean,id:row.id,name:status[index].name};}
 if(!observedAt||now-Date.parse(observedAt)>20*60000||Date.parse(observedAt)>now+30000)for(const row of status)if(!['on_request','missing_key','not_configured'].includes(row.state))row.state='stale';
 return status;
}
