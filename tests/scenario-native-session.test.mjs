import test from 'node:test';
import assert from 'node:assert/strict';
import {issueNativeSession,verifyNativeSession} from '../worker/scenario-native-session.mjs';
import {scenarioPublicRoute} from '../worker/scenario-public.mjs';

const secret='different-in-production',now=1796508000000,path='https://watchthedesk.com/api/desk-scenario/native';
const r=(token,opts={})=>new Request(path,{...opts,headers:{...opts.headers,authorization:'Bearer '+token}});
test('native browserless session is signed, expiring and not an ambient cookie',async()=>{
 const token=await issueNativeSession(secret,now);
 const owner=await verifyNativeSession(r(token),secret,now);
 assert.match(owner,/^native-v1:[a-f0-9]{64}$/);
 assert.equal(await verifyNativeSession(r(token),secret,now+3600000),owner);
 assert.equal(await verifyNativeSession(r(token.slice(0,-1)+(token.endsWith('0')?'1':'0')),secret,now),null);
 assert.equal(await verifyNativeSession(r(token),'other-signing-key',now),null);
 assert.equal(await verifyNativeSession(r(token),secret,now+7*86400000),null);
 assert.equal(await verifyNativeSession(new Request(path,{headers:{cookie:'desk_scenario_browser='+token}}),secret,now),null);
});
test('native issuance needs no provider or database query; unauthenticated writes and control routes are blocked',async()=>{
 const env={DB:{prepare(){throw Error('should not touch DB')}},DESK_SCENARIO_INTERNAL_TEST_CUSTOM:'1',DESK_SCENARIO_TOKEN_KEY:secret};
 const session=await scenarioPublicRoute(new Request(path+'/session'),env,undefined,now);
 assert.equal(session.status,200);
 assert.equal(session.headers.get('set-cookie'),null);
 const token=(await session.json()).token;
 assert.ok(await verifyNativeSession(r(token),secret,now));
 for(const suffix of ['/runner','/notify','/provision','/share','/retry']){
  const res=await scenarioPublicRoute(new Request(path+suffix,{method:'POST',headers:{authorization:'Bearer '+token}}),env,undefined,now);
  assert.equal(res.status,404);
 }
 const noAuth=await scenarioPublicRoute(new Request(path,{method:'POST',headers:{origin:'https://watchthedesk.com',cookie:'desk_scenario_browser='+'a'.repeat(64),'content-type':'application/json'},body:'{}'}),env,undefined,now);
 assert.equal(noAuth.status,401);
 const browser=await scenarioPublicRoute(new Request(path.replace('/native',''),{method:'POST',
  headers:{authorization:'Bearer '+token,cookie:'desk_scenario_browser='+'a'.repeat(64),'content-type':'application/json'},body:'{}'}),env,undefined,now);
 assert.equal(browser.status,403);
 const native=await scenarioPublicRoute(r(token,{method:'POST',headers:{'content-type':'application/json'},body:'[]'}),env,undefined,now);
 // Malformed JSON payload must never allocate a run or call a provider. The shared
 // route checks configured providers before validating stake, so it fails closed.
 assert.ok([400,503].includes(native.status));
});
