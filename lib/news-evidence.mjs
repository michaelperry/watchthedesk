// Headline metadata only. No publisher article bodies or implied participation confirmation.
const normalize=v=>String(v||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const contains=(title,name)=>typeof name==='string'&&name.length>5&&(' '+normalize(title)+' ').includes(' '+normalize(name)+' ');
const stamp=v=>/^\d{8}T\d{6}Z$/.test(v||'')?v.replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/,'$1-$2-$3T$4:$5:$6Z'):v;
export function primaryNewsURL(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&['nba.com','nfl.com','nhl.com'].some(h=>u.hostname===h||u.hostname==='www.'+h)?u.href:null}catch{return null}}
// ESPN's game summary has a league-wide sidebar. The event itself never
// establishes the subject of a story. Keep only explicit editorial tags.
const identifier=value=>(typeof value==='number'||typeof value==='string')&&/^[1-9]\d{0,14}$/.test(value)?String(value):null;
const relevant=/\b(injur(?:y|ies|ed)|lineups?|inactive|questionable|ruled out|sidelined|doubtful|suspend(?:ed|s)|suspension|concussion|fracture|sprain|surgery|will miss|out for)\b/i;
export function summaryHeadlines(fixture,summary,now=Date.now()){
 const {league,espnEventId,date,teams}=fixture,header=summary?.header,game=header?.competitions?.[0],articles=summary?.news?.articles;
 if(!['nba','nfl'].includes(league)||!identifier(espnEventId)||identifier(header?.id)!==String(espnEventId)||
  !(Date.parse(date)>now)||typeof game?.date!=='string'||Date.parse(game.date)!==Date.parse(date)||
  !Array.isArray(game.competitors)||game.competitors.length!==2||!Array.isArray(teams)||teams.length!==2||
  !teams.every(t=>identifier(t.id)&&game.competitors.some(c=>c?.homeAway===t.side&&identifier(c?.team?.id)===String(t.id)))||
  !Array.isArray(articles))return [];
 const rows=[];
 for(const a of articles.slice(0,12)){
  const id=identifier(a?.id),source=a?.links?.web?.href,title=typeof a?.headline==='string'?a.headline.replace(/\s+/g,' ').trim():'';
  if(!id||typeof source!=='string'||!/^https:\/\/www\.espn\.com\/(nfl|nba)\/story\/_\/id\/\d+\/[a-z0-9-]{1,250}$/.test(source)||
   !source.includes('/'+league+'/story/_/id/'+id+'/')||!relevant.test(title)||title.length>250||!Array.isArray(a.categories))continue;
  const at=typeof a.published==='string'&&/T.*(?:Z|[+-]\d\d:\d\d)$/.test(a.published)?Date.parse(a.published):NaN;
  if(!Number.isFinite(at)||at>now||now-at>86400000)continue;
  const clubs=[],athletes=[];
  for(const c of a.categories.slice(0,60)){
   if(typeof c?.description!=='string'||!c.description.trim())continue;
   if(c.type==='team'&&identifier(c.teamId))clubs.push({id:String(c.teamId),name:normalize(c.description)});
   if(c.type==='athlete'&&identifier(c.athleteId))athletes.push({id:String(c.athleteId),name:normalize(c.description)});
  }
  if(clubs.length)rows.push({league,clubs,athletes,item:{title,source,publishedAt:new Date(at).toISOString(),indexedAt:null,
   observedAt:new Date(now).toISOString(),attribution:'ESPN',verification:'Secondary headline only. Verify availability with the primary report.'}});
 }
 return rows;
}

export async function collectNewsEvidence(fixtures,players,get=fetch,now=Date.now(),headlines=[]){
 const result=await officialNews(fixtures,players,get,now);
 if(!headlines.length)return result;
 const unique=new Map();
 for(const h of headlines)if(now-Date.parse(h.item.publishedAt)<=86400000)unique.set(h.item.source,h);
 const rows=[...unique.values()].sort((a,b)=>b.item.publishedAt.localeCompare(a.item.publishedAt)||a.item.source.localeCompare(b.item.source));
 const clubMatches=(h,id,name)=>h.clubs.some(t=>t.id===String(id)&&t.name===normalize(name));
 const withNews=(record,accept)=>{
  if(record.news?.length)return record;
  const news=rows.filter(h=>h.league===record.league&&accept(h)).slice(0,3).map(h=>h.item);
  return news.length?{...record,news}:record;
 };
 const fs=result.fixtures.map(f=>Date.parse(f.date)>now?withNews(f,h=>f.teams?.some(t=>clubMatches(h,t.id,t.name))):f);
 const ps=result.players.map(p=>Date.parse(p.fixtureAt)>now?withNews(p,h=>clubMatches(h,p.teamId,p.teamName)&&
  h.athletes.some(a=>a.id===String(p.playerId)&&a.name===normalize(p.playerName))):p);
 const fallbackMatchedFixtures=fs.filter((f,i)=>f!==result.fixtures[i]).length;
 const fallbackMatchedPlayers=ps.filter((p,i)=>p!==result.players[i]).length;
 return {...result,fixtures:fs,players:ps,status:{...result.status,fallback:'espn',fallbackArticles:rows.length,
  fallbackMatchedFixtures,fallbackMatchedPlayers,fallbackScope:'Tagged ESPN headlines from sampled game summaries over 24 hours. No participation confirmation.'}};
}

async function officialNews(fixtures,players,get,now){
 const observedAt=new Date(now).toISOString(),query='(domain:nba.com OR domain:nfl.com OR domain:nhl.com) (injury OR injuries OR lineup OR inactive OR questionable OR ruled) sourcelang:english';
 const url='https://api.gdeltproject.org/api/v2/doc/doc?'+new URLSearchParams({query,mode:'ArtList',format:'json',timespan:'24h',maxrecords:'250',sort:'DateDesc'}),audit=[];
 const empty=(state,reason)=>({fixtures,players,audit,status:{id:'gdelt',name:'Official news via GDELT',state,observedAt,matchedFixtures:0,matchedPlayers:0,reason,scope:'Official league headline/link discovery over 24 hours; not confirmed participation or a complete news search.'}});
 try{
  const response=await get(url,{redirect:'manual',headers:{Accept:'application/json','User-Agent':'The-Desk-Evidence/1.0 (+https://watchthedesk.com)'},signal:AbortSignal.timeout(18000)});audit.push({source:'gdelt',url,status:response.status,observedAt});
  if(!response.ok){
   const result=empty('unavailable',response.status===429?'rate_limited':'source_unavailable');
   const retry=response.headers?.get('retry-after');
   if(response.status===429&&/^\d{1,6}$/.test(retry))result.status.retryAfterSeconds=Number(retry);
   return result;
  }
  const data=await response.json();if(!Array.isArray(data?.articles))return empty('unavailable','invalid_response');
  const seen=new Set(),articles=[];
  for(const a of data.articles){
   if(typeof a?.url!=='string'||typeof a.seendate!=='string')continue;
   const source=primaryNewsURL(a.url),indexedAt=stamp(a.seendate),at=Date.parse(indexedAt);
   if(!source||seen.has(source)||!Number.isFinite(at)||at>now||now-at>86400000||typeof a.title!=='string'||a.title.length>500)continue;
   seen.add(source);articles.push({title:a.title.slice(0,250),source,indexedAt:new Date(at).toISOString(),observedAt,publishedAt:null,verification:'Headline metadata only; indexing time is not original publication time. Verify current status with the primary report.',discoverySource:'https://www.gdeltproject.org/',attribution:'The GDELT Project'});
  }
  const forNames=(names,league)=>articles.filter(a=>(!league||new URL(a.source).hostname.replace(/^www\./,'')===league+'.com')&&names.some(n=>contains(a.title,n))).slice(0,3);
  const fs=fixtures.map(f=>{if(!(Date.parse(f.date)>now))return f;const news=forNames((f.teams||[]).map(t=>t.name),f.league);return news.length?{...f,news}:f});
  const ps=players.map(p=>{const news=forNames([p.playerName],p.league);return news.length?{...p,news}:p});
  return {fixtures:fs,players:ps,audit,status:{id:'gdelt',name:'Official news via GDELT',state:data.articles.length===250?'partial':articles.length?'ready':'empty',observedAt,articles:articles.length,matchedFixtures:fs.filter(f=>f.news?.length).length,matchedPlayers:ps.filter(p=>p.news?.length).length,scope:'Official league headline/link discovery over 24 hours; not confirmed participation or a complete news search.',truncated:data.articles.length===250}};
 }catch(error){
  return empty('unavailable',error instanceof SyntaxError?'invalid_response':['AbortError','TimeoutError'].includes(error?.name)?'source_timeout':'source_unavailable');
 }
}
