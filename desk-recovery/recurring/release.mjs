import {checkedPick} from './source-release.mjs';
// Source write and published-readback adapters belong to the owning host.
// This module never replaces an official schedule or a previous published pick.
export async function releasePicksInbox({db,target,canonical,publicKeys,publish,readPublished,clock=Date.now}){
 if(!Array.isArray(canonical)||!Array.isArray(publicKeys)||typeof publish!=='function'||typeof readPublished!=='function')return {state:'not_configured'};
 const at=clock();
 const ids=new Map(canonical.map(f=>[f.id,f]));
 if(ids.size!==canonical.length)return {state:'fixture_collision'};
 const founded=new Set(publicKeys.map(p=>p.id+'|'+p.anchor));
 const rows=await db.prepare('SELECT fixture_id,anchor,starts_ms,receipt_ms,pick_json FROM desk_picks_inbox WHERE day=? ORDER BY fixture_id,anchor').bind(target).all();
 const proposed=[], keys=new Set();
 let invalidRows=0;
 const summary=()=>invalidRows?{invalidRows}:{};
 for(const row of rows.results??[]){
  const f=ids.get(row.fixture_id);
  if(!f||Date.parse(f.startsAt)!==row.starts_ms||row.starts_ms<=at+120000||row.receipt_ms>=row.starts_ms||row.receipt_ms>at||
   founded.has(row.fixture_id+'|'+row.anchor))continue;
  const key=row.fixture_id+'|'+row.anchor;
  if(keys.has(key))return {state:'inbox_collision'};
  keys.add(key);
  try {
   if(typeof row.pick_json!=='string'||row.pick_json.length>4000)throw Error('invalid_pick_json');
   const p=JSON.parse(row.pick_json);
   if(p?.id!==row.fixture_id||(p.anchor!==undefined&&p.anchor!==row.anchor)||Date.parse(p.receivedAt)!==row.receipt_ms)throw Error('receipt_mismatch');
   // The intake column, not content inside the record, binds Anchor identity.
   const normalized={...p,anchor:row.anchor};
   checkedPick(normalized,ids,at);
   const {id,anchor,model,away,home,startsAt,receivedAt,winner,awayScore,homeScore,reason}=normalized;
   proposed.push({id,anchor,model,away,home,startsAt,receivedAt,winner,awayScore,homeScore,reason});
  }catch{invalidRows++;}
 }
 if(!proposed.length)return {state:'nothing_to_publish',...summary()};
 const result=await publish({target,picks:proposed,mustBeBefore:Math.min(...proposed.map(p=>Date.parse(p.startsAt))),requireCurrentBase:true,preserveExisting:true});
 if(result?.accepted!==true)return {state:'not_published',staged:proposed.length,...summary()};
 const live=await readPublished(target), found=new Map(live.map(p=>[p.id+'|'+p.anchor,p]));
 const verified=proposed.filter(p=>{
  const v=found.get(p.id+'|'+p.anchor);return v?.winner===p.winner&&v.awayScore===p.awayScore&&v.homeScore===p.homeScore&&v.receivedAt===p.receivedAt;
 });
 return {state:verified.length===proposed.length?'published_and_verified':'published_readback_mismatch',staged:proposed.length,verified:verified.length,...summary()};
}


