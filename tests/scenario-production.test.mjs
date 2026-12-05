import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {deflateRawSync} from 'node:zlib';
import {scenarioProductionRoute,readResultZip,compactResult} from '../worker/scenario-production.mjs';
const NOW=Date.parse('2026-12-05T01:00:00Z'),OWNER='operator@example.test',ID='5f3326b3-9c2d-45f7-8890-5c717c9f0117';
function db(){const conn=new DatabaseSync(':memory:');return {conn,prepare(sql){return {run:async()=>conn.prepare(sql).run(),bind(...args){return {run:async()=>conn.prepare(sql).run(...args),first:async()=>conn.prepare(sql).get(...args)||null}}}}}}
const env=DB=>({DB,DESK_GITHUB_TOKEN:'test-repo-scoped-token',DESK_SCENARIO_OWNER_EMAIL:OWNER,DESK_SCENARIO_PILOT_ENABLED:'1'});
function req(method='GET',body,owner=true){return new Request('https://watchthedesk.com/api/desk-scenario',{method,headers:{...(owner?{'oai-authenticated-user-id':'owner-id','oai-authenticated-user-email':OWNER}:{}),Origin:'https://watchthedesk.com','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})}
const opts={stake:100,hours:72,league:'all',kind:'Teams',requestId:ID};
function zipper(name,value){const text=Buffer.from(JSON.stringify(value)),compressed=deflateRawSync(text),n=Buffer.from(name),local=Buffer.alloc(30);local.writeUInt32LE(0x04034b50);local.writeUInt16LE(8,8);local.writeUInt32LE(compressed.length,18);local.writeUInt32LE(text.length,22);local.writeUInt16LE(n.length,26);const central=Buffer.alloc(46);central.writeUInt32LE(0x02014b50);central.writeUInt16LE(8,10);central.writeUInt32LE(compressed.length,20);central.writeUInt32LE(text.length,24);central.writeUInt16LE(n.length,28);const before=Buffer.concat([local,n,compressed]),directory=Buffer.concat([central,n]),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(1,8);end.writeUInt16LE(1,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(before.length,16);return Buffer.concat([before,directory,end])}
test('anonymous and non-owner production requests cannot dispatch paid jobs',async()=>{
 const DB=db(),get=()=>assert.fail('No upstream request allowed');
 const config=await (await scenarioProductionRoute(req('GET',null,false),env(DB),get,NOW)).json();assert.equal(config.requiresSignIn,true);assert.equal(config.connected,false);
 assert.equal((await scenarioProductionRoute(req('POST',opts,false),env(DB),get,NOW)).status,401);
 const other=req('POST',opts);other.headers.set('oai-authenticated-user-email','other@example.test');assert.equal((await scenarioProductionRoute(other,env(DB),get,NOW)).status,403);DB.conn.close();
});
test('no production dispatch without explicit setup; cross-origin and unsupported props rejected',async()=>{
 const DB=db(),get=()=>assert.fail('No upstream request allowed');
 assert.equal((await scenarioProductionRoute(req('POST',opts),{...env(DB),DESK_GITHUB_TOKEN:''},get,NOW)).status,503);
 const cross=req('POST',opts);cross.headers.set('origin','https://untrusted.test');assert.equal((await scenarioProductionRoute(cross,env(DB),get,NOW)).status,403);
 assert.equal((await scenarioProductionRoute(req('POST',{...opts,kind:'Player props'}),env(DB),get,NOW)).status,400);DB.conn.close();
});
test('durable request ID prevents duplicate inference and resumes after page reload',async()=>{
 const DB=db();let dispatch=0;const get=async(url,init)=>{assert.ok(url.startsWith('https://api.github.com/repos/michaelperry/watchthedesk/'));if(init.method==='POST'){dispatch++;assert.equal(init.headers.Authorization,'Bearer test-repo-scoped-token');assert.equal(JSON.parse(init.body).inputs.pilot,true);return new Response(null,{status:204})}assert.fail('Unexpected upstream request')};
 assert.equal((await scenarioProductionRoute(req('POST',opts),env(DB),get,NOW)).status,202);
 assert.equal((await scenarioProductionRoute(req('POST',opts),env(DB),get,NOW)).status,200);assert.equal(dispatch,1);
 const config=await (await scenarioProductionRoute(req(),env(DB),get,NOW)).json();assert.equal(config.activeRun,ID);assert.equal(config.connected,true);DB.conn.close();
});
test('ambiguous dispatch is reconciled through reads and never automatically resent',async()=>{
 const DB=db();let dispatch=0;const get=async(url,init)=>{if(init.method==='POST'){dispatch++;throw new DOMException('test timeout','TimeoutError')}return Response.json({workflow_runs:[]})};
 const first=await (await scenarioProductionRoute(req('POST',opts),env(DB),get,NOW)).json();assert.equal(first.status,'dispatch_uncertain');
 const read=new Request('https://watchthedesk.com/api/desk-scenario?id='+ID,{headers:{'oai-authenticated-user-id':'owner-id','oai-authenticated-user-email':OWNER}});
 await scenarioProductionRoute(read,env(DB),get,NOW+10000);await scenarioProductionRoute(req('POST',opts),env(DB),get,NOW+10000);assert.equal(dispatch,1);DB.conn.close();
});
test('artifact extraction accepts only the exact JSON member and limits decompression',()=>{
 assert.deepEqual(readResultZip(zipper('dot.json',{id:'dot',status:'complete'}),'dot.json'),{id:'dot',status:'complete'});
 assert.throws(()=>readResultZip(zipper('../dot.json',{id:'dot'}),'dot.json'),/Missing result/);
 assert.throws(()=>readResultZip(zipper('dot.json',{text:'a'.repeat(3*1024*1024)}),'dot.json'),/Unsupported ZIP member/);
 assert.throws(()=>readResultZip(Buffer.from('invalid'),'dot.json'),/Invalid ZIP/);
});
test('compact persisted display excludes original provider bodies and full depth books',()=>{
 const r=compactResult({id:'dot',raw:{secret:'private'},rawResponse:{secret:'private'},originalText:'private',packet:{quotes:[{book:{ask:.5,asks:[{price:'.5',size:'1'}]}}]},ballot:{plays:[{quote:{book:{ask:.5,asks:[]}}}]}});
 assert.ok(!JSON.stringify(r).includes('private'));assert.equal(r.packet.quotes[0].book.asks,undefined);assert.equal(r.ballot.plays[0].quote.book.ask,.5);
});
test('supervised production mode exposes run history without credentials or model dispatch',async()=>{
 const d=await (await scenarioProductionRoute(req('GET',null,false),{DESK_SCENARIO_SUPERVISED:'1'},()=>assert.fail('No network in supervised status'),NOW)).json();
 assert.equal(d.mode,'supervised');assert.equal(d.connected,false);assert.equal(d.pilot,true);assert.equal(d.workflowURL,'https://github.com/michaelperry/watchthedesk/actions/workflows/desk-scenario.yml');
});
