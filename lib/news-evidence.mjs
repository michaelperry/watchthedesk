// GDELT metadata only. No publisher article bodies or implied participation confirmation.
const normalize=v=>String(v||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const contains=(title,name)=>name.length>5&&(' '+normalize(title)+' ').includes(' '+normalize(name)+' ');
const stamp=v=>/^\d{8}T\d{6}Z$/.test(v||'')?v.replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/,'$1-$2-$3T$4:$5:$6Z'):v;
export function primaryNewsURL(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&['nba.com','nfl.com','nhl.com'].some(h=>u.hostname===h||u.hostname==='www.'+h)?u.href:null}catch{return null}}
export async function collectNewsEvidence(fixtures,players,get=fetch,now=Date.now()){
 const observedAt=new Date(now).toISOString(),query='(domain:nba.com OR domain:nfl.com OR domain:nhl.com) (injury OR injuries OR lineup OR inactive OR questionable OR ruled) sourcelang:english';
 const url='https://api.gdeltproject.org/api/v2/doc/doc?'+new URLSearchParams({query,mode:'ArtList',format:'json',timespan:'24h',maxrecords:'250',sort:'DateDesc'}),audit=[];
 const empty=(state,reason)=>({fixtures,players,audit,status:{id:'gdelt',name:'Official news via GDELT',state,observedAt,matchedFixtures:0,matchedPlayers:0,reason,scope:'Official league headline/link discovery over 24 hours; not confirmed participation or a complete news search.'}});
 try{
  const response=await get(url,{redirect:'manual',headers:{Accept:'application/json','User-Agent':'The-Desk-Evidence/1.0 (+https://watchthedesk.com)'},signal:AbortSignal.timeout(18000)});audit.push({source:'gdelt',url,status:response.status,observedAt});
  if(!response.ok)return empty('unavailable',response.status===429?'rate_limited':'source_unavailable');
  const data=await response.json();if(!Array.isArray(data.articles))return empty('unavailable','invalid_response');
  const seen=new Set(),articles=[];
  for(const a of data.articles){const source=primaryNewsURL(a.url),indexedAt=stamp(a.seendate),at=Date.parse(indexedAt);if(!source||seen.has(source)||!Number.isFinite(at)||at>now||now-at>86400000||typeof a.title!=='string'||a.title.length>500)continue;seen.add(source);articles.push({title:a.title.slice(0,250),source,indexedAt:new Date(at).toISOString(),observedAt,publishedAt:null,verification:'Headline metadata only; indexing time is not original publication time. Verify current status with the primary report.',discoverySource:'https://www.gdeltproject.org/',attribution:'The GDELT Project'});}
  const forNames=names=>articles.filter(a=>names.some(n=>contains(a.title,n))).slice(0,3);
  const fs=fixtures.map(f=>{if(!(Date.parse(f.date)>now))return f;const news=forNames((f.teams||[]).map(t=>t.name));return news.length?{...f,news}:f});
  const ps=players.map(p=>{const news=forNames([p.playerName]);return news.length?{...p,news}:p});
  return {fixtures:fs,players:ps,audit,status:{id:'gdelt',name:'Official news via GDELT',state:data.articles.length===250?'partial':articles.length?'ready':'empty',observedAt,articles:articles.length,matchedFixtures:fs.filter(f=>f.news?.length).length,matchedPlayers:ps.filter(p=>p.news?.length).length,scope:'Official league headline/link discovery over 24 hours; not confirmed participation or a complete news search.',truncated:data.articles.length===250}};
 }catch{return empty('unavailable','source_unavailable')}
}
