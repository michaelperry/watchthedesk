import {MODELS} from './coordinator.mjs';

const KEY=/^[A-Za-z0-9._-]{3,80}$/;
const names={dot:'openai',grok:'grok',muse:'muse',claude:'claude',neon:'neon'};
const idLiteral=id=>JSON.stringify(id);
const pacific=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
function utc(value){
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(value))return NaN;
 const time=Date.parse(value);
 return Number.isFinite(time)&&new Date(time).toISOString().slice(0,19)===value.slice(0,19)?time:NaN;
}
function eligibleDay(tip,now){
 if(!Number.isFinite(tip))return false;
 const today=pacific.format(now), day=pacific.format(tip);
 const tomorrow=new Date(Date.parse(today+'T12:00:00Z')+86400000).toISOString().slice(0,10);
 return day===today||day===tomorrow;
}
const lineRecord=/^  ("[A-Za-z0-9._-]{3,80}"): (\{[^\n]*\}),?$/;
export function checkedPick(p,byId,now){
 const f=byId.get(p.id),received=utc(p.receivedAt),tip=utc(f?.startsAt);
 if(!f||!Object.hasOwn(names,p.anchor)||!KEY.test(p.id)||p.model!==MODELS[p.anchor]||p.away!==f.awayCode||p.home!==f.homeCode||p.startsAt!==f.startsAt||
    !Number.isFinite(received)||received>now||tip<=now||!eligibleDay(tip,now)||
    ![p.awayScore,p.homeScore].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=200)||p.awayScore===p.homeScore||
    p.winner!==(p.awayScore>p.homeScore?p.away:p.home)||typeof p.reason!=='string'||!p.reason.trim()||
    p.reason.length>230||/[<>\x00-\x1f]/.test(p.reason))throw Error('invalid_source_release_pick');
 return {model:p.model,winner:p.winner,reason:p.reason,receivedAt:p.receivedAt,availableAt:new Date(now).toISOString(),scoreForecast:{
   fixtureId:p.id,away:p.away,home:p.home,awayScore:p.awayScore,homeScore:p.homeScore,receivedAt:p.receivedAt}};
}

// Only trusted site checkout source with a known dedicated literal may come
// here, never model/provider text as code. Existing historical entries are
// preserved byte-for-byte unless a safe JSON fixture needs an additional seat.
export function stageDeskSourcePicks({source,picks,canonical,now=Date.now()}){
 if(typeof source!=='string'||!Array.isArray(canonical)||!Array.isArray(picks)||!Number.isSafeInteger(now))throw Error('invalid_source_release_inputs');
 const byId=new Map(canonical.map(f=>[f.id,f]));
 if(byId.size!==canonical.length)throw Error('ambiguous_canonical_source');
 const staged=new Map(),neon=new Map();
 for(const p of picks){
  const safe=checkedPick(p,byId,now);
  const books=p.anchor==='neon'?neon:staged;
  const prev=books.get(p.id)??{};
  if(Object.hasOwn(prev,names[p.anchor]))throw Error('duplicate_release_anchor');
  books.set(p.id,{...prev,[names[p.anchor]]:safe});
 }
 const header='const slatePicks = Object.freeze({\n',start=source.indexOf(header);
 const from=start+header.length,until=source.indexOf('\n});',from);
 if(start<0||until<0||source.indexOf(header,from)>=0)throw Error('unknown_slate_picks_literal');
 const lines=source.slice(from,until).split('\n');
 const replace=new Map(),adds=[];
 for(const [id,list] of staged){
  const idKey=idLiteral(id);
  const escaped=id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const keyStart=new RegExp('^\\s*(?:"'+escaped+'"|\\\''+escaped+'\\\'|'+escaped+')\\s*:');
  const found=lines.flatMap((line,i)=>keyStart.test(line)?[i]:[]);
  if(found.length>1)throw Error('duplicate_fixture_in_desk_source');
  if(found.length){
   const idx=found[0],line=lines[idx],m=lineRecord.exec(line);
   if(!m||m[1]!==idKey)throw Error('existing_fixture_not_safe_json');
   const existing=JSON.parse(m[2]);
   if(Object.keys(list).some(a=>Object.hasOwn(existing,a)))throw Error('existing_published_anchor');
   replace.set(idx,'  '+idKey+': '+JSON.stringify({...existing,...list})+(line.endsWith(',')?',':''));
  }else adds.push('  '+idKey+': '+JSON.stringify(list)+',');
 }
 let updated=source.slice(0,from)+[...adds,...lines.map((l,i)=>replace.get(i)??l)].join('\n')+source.slice(until);
 const neonLine=/^const neonBenchmarks = Object\.freeze\((\{[^\n]*\})\);$/m;
 const m=neonLine.exec(updated);if(!m)throw Error('unknown_neon_benchmark_literal');
 const book=JSON.parse(m[1]);
 for(const [key,row] of neon){if(Object.hasOwn(book,key))throw Error('existing_published_neon');book[key]=row.neon;}
 if(neon.size)updated=updated.replace(neonLine,()=> 'const neonBenchmarks = Object.freeze('+JSON.stringify(book)+');');
 return updated;
}


