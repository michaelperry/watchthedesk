import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const client=fileURLToPath(new URL('../desk-recovery/sportsbook-paper/paper-canary-client.mjs',import.meta.url));
const day='2026-12-11';
const held={protocol:2,day,state:'held',modelCalls:0,completed:false,blockers:['day_not_authorized']};

// Exercise the CLI's real exit code. Replace fetch before loading the client
// and supply only synthetic environment settings to the child process.
function run({body=held,status=200,live=false}={}){
 const stub=`
  Date.now=()=>Date.parse('2026-12-11T14:07:00Z');
  globalThis.fetch=async(url,options)=>{
   console.error(options.method+' '+new URL(url).pathname);
   return Response.json(${JSON.stringify(body)},{status:${status}});
  };`;
 const env={DESK_EVIDENCE_SYNC_TOKEN:'synthetic-only-runner'};
 if(live)Object.assign(env,{DESK_PAPER_DISPATCH_MODE:'live',DESK_PAPER_CANARY_DAY:day});
 const result=spawnSync(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(stub),client],
  {env,encoding:'utf8',timeout:5000});
 assert.ifError(result.error);
 assert.equal(result.stderr.trim(),'GET /api/desk-paper/v1/preflight');
 assert.ok(result.stdout.startsWith('DESK_PAPER '));
 return {exit:result.status,out:JSON.parse(result.stdout.slice('DESK_PAPER '.length))};
}

test('a verified read-only hold is informational and preserves its blocker',()=>{
 const {exit,out}=run();
 assert.equal(exit,0);
 assert.equal(out.state,'no_send');
 assert.equal(out.preflight.state,'held');
 assert.deepEqual(out.preflight.blockers,['day_not_authorized']);
});

test('an armed live canary still fails on the same hold without reserving',()=>{
 const {exit,out}=run({live:true});
 assert.equal(exit,1);
 assert.deepEqual(out,{state:'held',code:'day_not_authorized'});
});

test('rejected or unverified read-only preflights remain failures',()=>{
 for(const options of [{status:403},{status:503},{body:{...held,state:'invalid'}},
  {body:{...held,day:'2026-12-10'}},{body:{...held,modelCalls:1}}]){
  const {exit,out}=run(options);
  assert.equal(exit,1);
  assert.deepEqual(out,{state:'held',code:'preflight_unverified'});
 }
});
