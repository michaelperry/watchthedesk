// The signed reconciler and the authenticated runner append to the same
// immutable result list. A grade is evidence for the ledger, never a cash edit.
import {funded} from './trade-discovery.mjs';
const q=(db,s,...args)=>db.prepare(s).bind(...args);
const ok={ok:true},fail=code=>({ok:false,code});
const stringify=JSON.stringify,parse=JSON.parse;
export function url(x){try{let a=new URL(x);return a.protocol==='https:'&&!a.username&&!a.password&&a.port===''&&['www.espn.com','site.api.espn.com','site.web.api.espn.com','gamma-api.polymarket.com','polymarket.com','clob.polymarket.com'].includes(a.hostname)}catch{return false}}

export async function settle(db,b,now,retry=true){
 const current=await q(db,"SELECT result,results,job_key FROM desk_auto_jobs WHERE day=? AND kind='astra' AND state='published'",b.day).first();
 if(!current||!Array.isArray(b.results))return fail('missing_edition');
 const e=parse(current.result),positions=[...e.positions,...(e.watchlist||[]),...await funded(db,b.day)],results=parse(current.results);
 const originalCount=results.length;
 for(const row of b.results){
   const p=positions.find(x=>x.fixtureId===row.fixtureId&&x.marketId===row.marketId);
   if(!p||!(Date.parse(p.startsAt)<now)||!['win','loss','push','void'].includes(row.result)||!(url(row.source)||/^https:\/\/data-api\.polymarket\.com\/v2\/resolutions\?condition=0x[a-f0-9]{64}$/i.test(row.source)))return fail('invalid_settlement');
   const prior=results.find(x=>x.marketId===row.marketId&&x.fixtureId===row.fixtureId);
   if(prior&&prior.result!==row.result)return fail('conflicting_result');
   if(!prior)results.push(row);
 }
 if(results.length===originalCount)return ok;
 const saved=await q(db,'UPDATE desk_auto_jobs SET results=? WHERE job_key=? AND results=? RETURNING job_key',stringify(results),current.job_key,current.results).first();
 if(!saved)return retry?settle(db,b,now,false):fail('changed');
 // Make this slate eligible on the next poll or heartbeat, including older
 // games. An in-flight writer retains its lease and normal retry deadline.
 await q(db,'UPDATE desk_trade_books SET next_check=0 WHERE day=? AND lease IS NULL',b.day).run()
   .catch(()=>console.warn('Settlement saved, refresh deferred'));
 return ok;
}
