import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {DAILY_SPORTS_OPTIONS} from '../lib/daily-sports-discovery.mjs';
import {planCapture,captureBatch} from '../lib/market-capture.mjs';
import {saveDailyMarketPage,packCaptureManifest,fullCaptureParallel,collectFull,readFullStage,fullStageRows,fullLoadStages,pagedCaptureAccounting} from '../worker/scenario-full.mjs';
import {prepareGlobal} from '../worker/scenario-global.mjs';

const NOW=Date.now(),ID='83bf78fc-d2b1-4a8b-a6bf-731905367c64',PLAN='1439b97e-7c31-4228-babd-9ad5d66a2a01';
const rules=n=>'Exact complete settlement '+n+' — signed -3.5 and source-trigger 24.5 versus payout threshold21.5.\n'+('Unchanged complete clause. '.repeat(170));
const market=n=>({id:String(n),slug:'sports-'+n,question:'Exact championship '+n,description:rules(n),active:true,closed:false,acceptingOrders:true,enableOrderBook:true,version:'v2',positionIds:[String(n*2+1),String(n*2+2)],outcomes:['Yes','No'],feesEnabled:false,endDate:'2032-12-31T23:59:59Z'});
function fixture(count=401){
 const conn=new DatabaseSync(':memory:');conn.exec('CREATE TABLE desk_public_runs(id TEXT PRIMARY KEY,owner TEXT,created INTEGER,active INTEGER,options TEXT,packet TEXT,share_id TEXT);CREATE TABLE desk_public_ballots(run_id TEXT,anchor TEXT,state TEXT,started INTEGER,result TEXT,receipt TEXT,PRIMARY KEY(run_id,anchor))');const reads=[];
 const DB={prepare(sql){
  const query=conn.prepare(sql);
  return {bind(...values){return {
   run:async()=>query.run(...values),
   first:async()=>{reads.push({sql,values});return query.get(...values)||null},
   all:async()=>{reads.push({sql,values});return {results:query.all(...values)}}
  }}};
 }};

 conn.prepare('INSERT INTO desk_public_runs(id,owner,created,active,options) VALUES(?,?,?,1,?)').run(ID,'daily',NOW,JSON.stringify(DAILY_SPORTS_OPTIONS));
 const bookIds=[],pages=[];const get=async(url,init={})=>{const u=new URL(url);if(u.pathname==='/tags/slug/sports')return Response.json({id:'909',slug:'sports'});if(u.pathname==='/sports')return Response.json([{sport:'darts',primaryTagId:'77',series:'500,501'}]);if(u.pathname==='/sports/market-types')return Response.json({marketTypes:['moneyline']});if(u.pathname==='/events/keyset'){const at=Number(u.searchParams.get('after_cursor')||0),end=Math.min(count,at+100);return Response.json({events:Array.from({length:end-at},(_,i)=>({id:String(at+i),slug:'event-'+(at+i),title:'Exact sports future '+(at+i),tags:[{id:'77',slug:'darts'}],series:[{id:'501'}],markets:[market(at+i)]})),...(end<count?{next_cursor:String(end)}:{})});}assert.equal(url,'https://clob.polymarket.com/books');const ids=JSON.parse(init.body).map(r=>r.token_id);bookIds.push(...ids);return Response.json(ids.map(asset_id=>({asset_id,timestamp:String(Date.now()),asks:[{price:'.4',size:'10000'}],bids:[{price:'.39',size:'10000'}],min_order_size:'5'})));};
 const plan=async()=>{const value=await planCapture(DAILY_SPORTS_OPTIONS,get,{now:NOW,marketPagePrefix:'manifest:page:'+PLAN,persistMarketPage:async page=>{pages.push(page.index);return saveDailyMarketPage(DB,ID,page,NOW,PLAN)}});value.pipeline='full-universe-v1';value.coverage.modelReviewMode='global-ballot-v1';const packed=packCaptureManifest(value);assert.equal(packed.shards.length,0);conn.prepare('UPDATE desk_public_runs SET packet=? WHERE id=?').run(packed.stored,ID);return value;};
 return {conn,DB,reads,get,bookIds,pages,plan,row:()=>conn.prepare('SELECT * FROM desk_public_runs WHERE id=?').get(ID)};
}

test('streamed discovery stores bounded lossless pages and a small root with exact global identity/count digests',async()=>{
 const f=fixture();try{const plan=await f.plan();assert.equal(plan.marketPages,true);assert.deepEqual(plan.markets,[]);assert.equal(plan.marketCount,401);assert.equal(plan.outcomeCount,802);assert.deepEqual(f.pages,[0,1,2]);assert.deepEqual(plan.batches.map(b=>b.marketCount),[200,200,1]);assert.ok(Buffer.byteLength(f.row().packet)<25000);assert.equal(plan.coverage.discoveryComplete,true);const envelope=JSON.parse(f.row().packet);assert.equal(envelope.summary.marketCount,401);assert.equal(envelope.summary.outcomeCount,802);assert.equal(envelope.summary.kindCounts['Other sports'],401);
  const ids=[],tokens=[];for(const page of plan.batches){const source=readFullStage(f.conn.prepare('SELECT result FROM desk_public_ballots WHERE run_id=? AND anchor=?').get(ID,page.pageKey));assert.equal(source.markets.length,page.marketCount);for(const m of source.markets){assert.equal(m.rules,rules(Number(m.marketId)));assert.deepEqual(m.tokenIds,market(Number(m.marketId)).positionIds);ids.push(m.marketId);tokens.push(...m.tokenIds);}}
  const digest=x=>createHash('sha256').update(JSON.stringify(x.sort())).digest('hex');assert.equal(plan.marketIdDigest,digest(ids));assert.equal(plan.outcomeIdDigest,digest(tokens));
 }finally{f.conn.close()}
});

test('capture loads only its own source page and stores one shared ledger with no copied five-agent matrices',async()=>{
 const f=fixture();try{await f.plan();f.reads.length=0;let largest=0;await fullCaptureParallel(f.row(),{DB:f.DB},f.get,NOW,{captureBatch:async(manifest,index,get)=>{largest=Math.max(largest,manifest.markets.length);assert.ok(manifest.markets.length<=200);return captureBatch(manifest,index,get);}});
  assert.equal(largest,200);assert.equal(f.bookIds.length,802);assert.equal(new Set(f.bookIds).size,802);const inventory=await fullStageRows(f.DB,ID);assert.equal(inventory.length,3);assert.ok(inventory.every(r=>r.anchor.startsWith('capture:')));assert.equal(f.conn.prepare("SELECT COUNT(*) n FROM desk_public_ballots WHERE anchor LIKE 'manifest:ledger:%'").get().n,3);assert.equal(f.conn.prepare("SELECT COUNT(*) n FROM desk_public_ballots WHERE anchor LIKE 'assessment:%' OR anchor LIKE 'packet:%'").get().n,0);
  const sourceReads=f.reads.filter(r=>r.sql==='SELECT result FROM desk_public_ballots WHERE run_id=? AND anchor=?'&&r.values[1].startsWith('manifest:page:'));assert.equal(sourceReads.length,3);assert.equal(new Set(sourceReads.map(r=>r.values[1])).size,3);
  const run=await collectFull(f.DB,f.row(),NOW);assert.equal(run.packet.coverage.accountingComplete,true);assert.equal(run.packet.coverage.accountedOutcomes,802);assert.equal(run.packet.coverage.ruleAssessedMarkets,401);assert.equal(run.packet.coverage.ruleAssessedOutcomes,802);assert.equal(run.packet.coverage.byType['Other sports'].eligible,401);assert.equal(run.packet.coverage.byType['Other sports'].ruleAssessed,401);assert.equal(run.packet.coverage.captureExclusions.missing_independent_forecast_evidence,401);assert.equal(run.packet.coverage.modelSuppliedMarkets,0);assert.ok(Buffer.byteLength(JSON.stringify(run))<40000);assert.ok(!JSON.stringify(run).includes('Exact complete settlement'));
  for(const a of ['dot','grok','muse','claude','neon'])assert.equal(run.progress.reviews[a].ruleAssessedOutcomes,802);
 }finally{f.conn.close()}
});

test('missing private ledger or changed count/digest proof blocks complete accounting and native planning',async()=>{
 for(const tamper of ['missing','counts','digest']){const f=fixture(3);try{const plan=await f.plan();await fullCaptureParallel(f.row(),{DB:f.DB},f.get,NOW,{captureBatch});const page=plan.batches[0],ledgerKey=page.pageKey.replace('manifest:page:','manifest:ledger:');if(tamper==='missing')f.conn.prepare('DELETE FROM desk_public_ballots WHERE anchor=?').run(ledgerKey);else{const stored=f.conn.prepare("SELECT result FROM desk_public_ballots WHERE anchor='capture:0'").get().result,value=readFullStage({result:stored});if(tamper==='counts')value.accountingProof.outcomeCount++;else value.accountingProof.outcomeIdDigest='0'.repeat(64);const {pack}=await import('../worker/scenario-full.mjs');f.conn.prepare("UPDATE desk_public_ballots SET result=? WHERE anchor='capture:0'").run(pack(value));}
   const run=await collectFull(f.DB,f.row(),NOW);assert.equal(run.packet.coverage.accountingComplete,false);assert.equal(run.progress.capture.failed,1);const result=await prepareGlobal(f.row(),{DB:f.DB},()=>assert.fail('No native planning or inference from invalid accounting'),NOW);assert.equal(result.status,'error');assert.match(result.message,/complete all-option input cannot be claimed/);
  }finally{f.conn.close()}}
});

test('source-page mutation is rejected before price reads and cannot silently overwrite an immutable attempt',async()=>{
 const f=fixture(3);try{const plan=await f.plan(),page=plan.batches[0],stored=readFullStage(f.conn.prepare('SELECT result FROM desk_public_ballots WHERE anchor=?').get(page.pageKey));await assert.rejects(()=>saveDailyMarketPage(f.DB,ID,{index:0,markets:stored.markets.map((m,i)=>i?m:{...m,rules:m.rules+' changed'})},NOW,PLAN),/persisted daily market page changed/);assert.equal(readFullStage(f.conn.prepare('SELECT result FROM desk_public_ballots WHERE anchor=?').get(page.pageKey)).markets[0].rules,rules(0));f.conn.prepare('DELETE FROM desk_public_ballots WHERE anchor=?').run(page.pageKey);await fullCaptureParallel(f.row(),{DB:f.DB},()=>assert.fail('No books for missing source page'),NOW,{captureBatch});const run=await collectFull(f.DB,f.row(),NOW);assert.equal(run.packet.coverage.accountingComplete,false);assert.equal(run.progress.capture.failed,1);
 }finally{f.conn.close()}
});

test('oversized raw source pages fail closed without increasing the existing codec limits',async()=>{
 const f=fixture(1);try{await assert.rejects(()=>saveDailyMarketPage(f.DB,ID,{index:0,markets:[{marketId:'1',rules:'x'.repeat(8*1024*1024)}]},NOW,PLAN),/page storage bound/);assert.equal(f.conn.prepare('SELECT COUNT(*) n FROM desk_public_ballots').get().n,0);await assert.rejects(()=>saveDailyMarketPage(f.DB,ID,{index:0,markets:Array(201).fill({})},NOW,PLAN),/Invalid daily market page/);
 }finally{f.conn.close()}
});
