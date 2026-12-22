import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {fullCaptureParallel,pack,unpack} from '../worker/scenario-full.mjs';
import {validComputeSQL} from '../worker/scenario-runner-gateway.mjs';

const id='a1e6a1cd-d679-45f8-bab3-b8c40d612fe3', now=Date.now(), at=new Date(now).toISOString();
function fixture(size){
 const conn=new DatabaseSync(':memory:');
 for(const file of readdirSync(new URL('../drizzle/',import.meta.url)).filter(f=>f.endsWith('.sql')).sort())conn.exec(readFileSync(new URL('../drizzle/'+file,import.meta.url),'utf8').replaceAll('--> statement-breakpoint',''));
 const DB={prepare(sql){assert.ok(validComputeSQL(sql),sql);const stmt=conn.prepare(sql);return {bind(...args){return {run:async()=>stmt.run(...args),first:async()=>stmt.get(...args)||null,all:async()=>({results:stmt.all(...args)})}}}}};
 const options={stake:100,hours:24,league:'all',kind:'All markets'};
 const markets=Array.from({length:size},(_,i)=>({marketId:'m'+i,league:'nba',kind:'Teams',question:'Test winner?',event:'Test event',tokenIds:['yes'+i,'no'+i]}));
 const batches=markets.map((m,i)=>({index:i,marketIds:[m.marketId]}));
 const packet=pack({id,capturePlan:1,pipeline:'full-universe-v1',coverage:{modelReviewMode:'global-ballot-v1'},createdAt:at,options,markets,batches});
 conn.prepare('INSERT INTO desk_public_runs(id,owner,created,active,options,packet) VALUES(?,?,?,1,?,?)').run(id,'owner',now,JSON.stringify(options),packet);
 return {conn,DB,row:{id,owner:'owner',created:now,active:1,options:JSON.stringify(options),packet}};
}
function captured(manifest,index){
 const m=manifest.markets[0];assert.equal(manifest.markets.length,1);assert.equal(m.marketId,'m'+index);
 return {id:id+':'+index,createdAt:at,coverage:{bookRequestsComplete:true,reviewableOutcomes:0},quotes:[],accounting:[{marketId:m.marketId,kind:m.kind,league:m.league,state:'excluded',primaryReason:'no_book',outcomes:m.tokenIds.map(tokenId=>({tokenId,state:'excluded',reason:'no_book'}))}]};
}
test('remote capture uses six parallel lanes and preserves every original market exactly once',async()=>{
 const f=fixture(13);let active=0,peak=0;const called=[];
 const services={captureBatch:async(m,i)=>{called.push(i);peak=Math.max(peak,++active);await new Promise(resolve=>setImmediate(resolve));active--;return captured(m,i);}};
 await fullCaptureParallel(f.row,{DB:f.DB},()=>assert.fail('No network'),now,services);
 await fullCaptureParallel(f.row,{DB:f.DB},()=>assert.fail('No network'),now,services);
 assert.equal(peak,6);assert.deepEqual(called,[...Array(13).keys()]);
 const receipts=f.conn.prepare("SELECT result FROM desk_public_ballots WHERE anchor LIKE 'capture:%' AND state='done'").all().map(r=>unpack(r.result));
 assert.equal(receipts.length,13);assert.equal(new Set(receipts.flatMap(r=>r.accounting.flatMap(m=>m.outcomes.map(o=>o.tokenId)))).size,26);f.conn.close();
});
test('stopping during six open market requests prevents later batches from starting',async()=>{
 const f=fixture(9);let open,release;const opened=new Promise(r=>open=r),gate=new Promise(r=>release=r);const called=[];
 const pending=fullCaptureParallel(f.row,{DB:f.DB},()=>assert.fail('No network'),now,{captureBatch:async(m,i)=>{called.push(i);if(called.length===6)open();await gate;return captured(m,i);}});
 await opened;f.conn.exec('UPDATE desk_public_runs SET active=0');release();await pending;assert.equal(called.length,6);f.conn.close();
});

test('SIGTERM drains six accepted captures without claiming later batches while the durable run remains active',async()=>{
 const f=fixture(9),drain=new AbortController();let open,release;const opened=new Promise(r=>open=r),gate=new Promise(r=>release=r),called=[];
 try{const pending=fullCaptureParallel(f.row,{DB:f.DB,DESK_SCENARIO_CAN_CONTINUE:()=>!drain.signal.aborted},()=>assert.fail('No network'),now,{captureBatch:async(m,i)=>{called.push(i);if(called.length===6)open();await gate;return captured(m,i);}});await opened;drain.abort();release();await pending;assert.equal(called.length,6);assert.equal(f.conn.prepare('SELECT active FROM desk_public_runs').get().active,1);const stages=f.conn.prepare("SELECT state FROM desk_public_ballots WHERE anchor LIKE 'capture:%'").all();assert.equal(stages.length,6);assert.ok(stages.every(r=>r.state==='done'));}finally{release?.();f.conn.close();}
});
