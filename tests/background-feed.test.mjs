import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

// The CLI tests mock both entry points. Also load the real worker and
// the scanner's lazy imports before Render replaces the running instance.
test('production worker and market discovery entry points load offline',async()=>{
 const entries=[
   [import('../scripts/desk-scenario-remote.mjs'),'runRemoteBackground'],
   [import('../scripts/desk-autopilot/feed.mjs'),'runFeed'],
   [import('../scripts/desk-autopilot/picks/fixtures.mjs'),'discoverSlate'],
   [import('../scripts/desk-autopilot/astra/markets.mjs'),'captureMarkets'],
   [import('../scripts/desk-autopilot/astra/analyze.mjs'),'prepareIntraday']
 ];
 await Promise.all(entries.map(async ([module,name])=>{
   assert.equal(typeof (await module)[name],'function',name);
 }));
});

// Exercise the actual CLI guard and signal handlers in an isolated process.
const entry=fileURLToPath(new URL('../scripts/desk-scenario-background.mjs',import.meta.url));
const harness=`
 import {mock} from 'node:test';
 import {pathToFileURL} from 'node:url';
 import assert from 'node:assert/strict';
 const url=pathToFileURL(process.argv[1]);
 const feed=Promise.withResolvers(),runner=Promise.withResolvers(),stop=Promise.withResolvers();
 const mode=process.argv[2];
 mock.module(new URL('./desk-autopilot/feed.mjs',url),{namedExports:{async runFeed({signal}){
   feed.resolve(signal);
   if(mode==='feed-failure')throw Error('offline feed failed');
   await new Promise(resolve=>signal.addEventListener('abort',resolve,{once:true}));
 }}});
 mock.module(new URL('./desk-scenario-remote.mjs',url),{namedExports:{async runRemoteBackground({signal}){
   runner.resolve(signal);
   await stop.promise;
 }}});
 globalThis.fetch=async (_url,init)=>{
   assert.equal(JSON.parse(init.body).action,'tick');
   runner.resolve('local');
   await stop.promise;
   return Response.json({ok:true});
 };
 await import(url);
 const [signal,executor]=await Promise.all([feed.promise,runner.promise]);
 // Let any rejected feed promise reach the launcher's error handler first.
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(executor,mode==='local'?'local':signal);
 assert.equal(signal.aborted,false);
 if(mode==='runner-failure')stop.reject(Error('offline executor failed'));
 else {
   process.emit(mode==='local'?'SIGINT':'SIGTERM');
   stop.resolve();
 }
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(signal.aborted,true);
 console.log('shutdown verified');
`;

for(const mode of ['local','remote','runner-failure','feed-failure']){
 test('background feed startup and shutdown: '+mode,()=>{
   const result=spawnSync(process.execPath,['--experimental-test-module-mocks','--input-type=module','-e',harness,entry,mode],{
     encoding:'utf8',timeout:5000,
     env:{DESK_SCENARIO_EXECUTOR:mode==='local'?'':'remote',DESK_SCENARIO_RUNNER_SECRET:'x'.repeat(32),DESK_SCENARIO_BASE_URL:'https://offline.invalid'}
   });
   assert.ifError(result.error);
   assert.equal(result.status,mode==='runner-failure'?1:0,result.stderr);
   assert.match(result.stdout,/shutdown verified/);
   if(mode==='feed-failure')assert.match(result.stderr,/Paper price feed stopped/);
   if(mode==='runner-failure')assert.match(result.stderr,/Background execution stopped unexpectedly/);
 });
}
