import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {createWriter,runDriver,parseSchedule} from './driver.mjs';
import {MODELS,KEYS,PROVIDERS} from './picks/collect.mjs';
import {methods} from './picks/methods.mjs';
const key='test-signing-key-at-least-thirty-two-bytes-long',day='2026-12-16',tomorrow='2026-12-17',yesterday='2026-12-15';
const noon=Date.parse('2026-12-16T20:00:00Z'),night=Date.parse('2026-12-17T03:20:00Z');
const id=d=>'g-'+d;
const fixture=d=>({id:id(d),fixtureId:id(d),league:'NBA',startsAt:d+'T23:59:00Z',away:'AAA',home:'BBB',awayCode:'AAA',homeCode:'BBB',
  identitySha256:'a'.repeat(64),identitySignature:'b'.repeat(64),state:'scheduled',facts:['AAA has won thrice.','BBB is unbeaten at home.'],sources:['https://example.org/game']});
const schedule='const publishedFixtures = Object.freeze([\n'+[day,tomorrow].map(d=>JSON.stringify(fixture(d))).join(',\n')+',\n]);';
const modeEnv=Object.fromEntries(PROVIDERS.map(p=>[KEYS[p],'test-only-'+p]));
const sampleEdition=d=>({day:d,decision:'allocate',positions:[{fixtureId:id(d),marketId:'espn:91:h2h',stake:100,decimalPrice:2,startsAt:d+'T23:59:00Z'}]});
const proof={source:'https://site.api.espn.com/summary?event=91',gradedAt:new Date(noon).toISOString()};
test('a complete picks run rechecks only requested prices and verifies the signed readback without model calls',async()=>{
  for(const lost of [false,true]){
    const f=fixture(day),listing={fixtureId:f.id};
    const first={anchor:'grok',fixtureId:f.id,paper:{decision:'pass',pricedAt:'first',recheckDue:true}};
    const second={anchor:'muse',fixtureId:f.id,paper:{decision:'pass',pricedAt:'second',recheckDue:true}};
    const s=setup({mode:'picks',alterState:board=>{
        board.available=Object.fromEntries(PROVIDERS.map(p=>[p,[]]));
        if(board.day===day)board.picks=[first,second,...['openai','claude','neon'].map(anchor=>({anchor,fixtureId:f.id}))];
      },alterWrite:async(action,b)=>{
        if(action!=='paper')return;
        assert.equal(b.day,day);assert.equal(b.recheckOnly,true);
        assert.deepEqual(b.quotes[0].listing,listing);
        if(!lost){
          first.paper={pricedAt:'new',entryLimit:.55,recheck:{status:'verified',listed:true}};
          second.paper={pricedAt:'new',recheck:{status:'blocked'}};
        }
        return {ok:true,picks:0,passes:0,rechecked:2};
      },overrides:{attachLines:async fixtures=>fixtures.map(g=>({...g,offers:[{}]})),
        captureMarkets:async opts=>{assert.ok(opts.winnersOnly);assert.equal(opts.research,false);return {listings:[listing]};}}});
    const result=await runDriver(s.args);
    assert.deepEqual(s.models,[]);assert.equal(s.calls.filter(c=>c.action==='paper').length,1);assert.equal(result.ok,!lost);
    const stage=result.stages.find(s=>s.stage==='paper');
    if(lost)assert.equal(stage.code,'price_readback_mismatch');
    else assert.deepEqual([stage.rechecked,stage.limits,stage.listed,stage.riskBlocked,stage.pending],[2,1,1,1,0]);
  }
});
function tradeBook(s){
  const d=s.day,positions=[],events=[];
  let cash=100,realizedPnl=0;
  for(const [index,contract] of [...s.edition.positions,...(s.funded??[])].entries()){
    const {fixtureId,marketId,stake,decimalPrice}=contract,filledShares=stake*decimalPrice;
    const receipt={fixtureId,marketId,index,shares:filledShares};
    const row={...contract,index,costBasis:stake,filledShares,status:'open',shares:filledShares,realizedPnl:0};
    positions.push(row);cash-=stake;
    const record=e=>events.push({...receipt,id:d+'-'+(events.length+1),...e});
    record({type:index<s.edition.positions.length?'OPEN':'BUY',price:1/decimalPrice,amount:stake});
    const r=s.results.find(r=>r.marketId===marketId);
    if(r&&!s.missingPayout){
      const amount=r.result==='win'?filledShares:0,pnl=amount-stake;
      cash+=amount;realizedPnl+=pnl;
      Object.assign(row,{status:'settled',result:r.result,resultSource:r.source,gradedAt:r.gradedAt,shares:0,realizedPnl:pnl});
      record({type:'SETTLE',amount,pnl,price:amount/filledShares});
    }
  }
  return {state:'published',day:d,snapshot:{day:d,positions,bankroll:100,initialCount:s.edition.positions.length,events,cash,realizedPnl}};
}
const hash='c'.repeat(64);
function setup({mode,at=noon,overrides={},alterWrite,extraEnv={},alterState,servePublic}={}) {
  const storage=new Map(),calls=[],models=[],events=[],captures=[];
  function state(d){
    if (!storage.has(d)){
      const s={ok:true,day:d,fixtures:[],picks:[],available:Object.fromEntries(PROVIDERS.map(p=>[p,[id(d)]])),remainingPickCents:900,
        unsettled:[yesterday],results:[],edition:d===yesterday?sampleEdition(d):null,astraState:d===yesterday?'published':'pending'};
      alterState?.(s);storage.set(d,s);
    }
    return storage.get(d);
  }
  const writer=async(action,b)=>{
    calls.push({action,...b});
    const s=state(b.day); const custom=await alterWrite?.(action,b,s);
    if(custom!==undefined)return custom;
    if(action==='state')return structuredClone(s);
    if(action==='pending-finals')return {ok:true,games:[]};
    if(action==='pending-paper')return {ok:true,positions:[]};
    if(action==='pending-hosts')return {ok:true,day:b.day,books:[]};
    if(action==='slate')s.fixtures=b.fixtures;
    if(action==='claim'){if(b.kind==='astra')s.astraState='claimed';return {ok:true,claimed:true};}
    if(action==='finish'&&b.kind==='picks')s.picks.push(...b.accepted);
    if(action==='finish'&&b.kind==='astra'){s.edition=b.edition;s.astraState='published';}
    if(action==='settle')s.results.push(...b.results);
    if(action==='hold')s.astraState='held';
    return {ok:true};
  };
  const get=async (url,opts)=>{
    if(url.startsWith('https://watchthedesk.com/')) {
      const custom=servePublic?.(url); if(custom)return custom;
      if(url.includes('/trades?day='))return Response.json(tradeBook(state(new URL(url).searchParams.get('day'))));
      return url.endsWith('desk-schedule.js')?new Response(schedule):
        Response.json({days:[day,tomorrow].map(d=>({day:d,games:[{id:id(d),picks:[]}]}))});
    }
    const p=url.includes('openai')?'openai':url.includes('x.ai')?'grok':url.includes('meta.ai')?'muse':url.includes('anthropic')?'claude':'neon';
    const body=JSON.parse(opts.body),prompt=body.input??body.messages?.[0].content??body.contents[0].parts[0].text;
    const rows=JSON.parse(prompt.split('\n').at(-1));
    const text=JSON.stringify(rows.map(([x])=>[x,'AAA',101,100,'AAA has won three in a row.','BBB remains unbeaten at home.',0,1]));
    models.push({p,id:rows[0][0],prompt});
    const native={id:'req-test',model:MODELS[p],usage:{input_tokens:200,output_tokens:80}};
    if (p==='claude')return Response.json({...native,stop_reason:'end_turn',content:[{type:'text',text}]});
    if (p==='neon')return Response.json({modelVersion:MODELS[p],responseId:'test',usageMetadata:{promptTokenCount:200,candidatesTokenCount:80},candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]});
    return Response.json({...native,status:'completed',output_text:text});
  };
  const ops={
    discoverSlate:async({datePT:d})=>{
      const f=fixture(d);
      if(at===night&&d===day)f.startsAt='2026-12-17T06:59:00Z';
      return {scheduled:[f],fixtures:d<day?[]:[f],finals:[],reports:[{state:'ok'}],rejected:[],changes:[],complete:true};
    },
    captureMarkets:async({fixtures,hours})=>{captures.push({ids:fixtures.map(f=>f.id),hours});return {markets:[{},{}]};},
    prepareAstra:()=>({maxCents:78,requestSha256:hash}),
    analyzeAstra:async()=>{models.push({p:'astra'});return {edition:sampleEdition(day),rawBase64:'private-raw',receipt:{requestSha256:hash}};},
    gradeEdition:async e=>e.day===yesterday?{results:[{fixtureId:id(yesterday),marketId:'espn:91:h2h',result:'win',...proof}],pending:[]}:
      {results:[],pending:e.positions.map(p=>({...p,reason:'not_started'}))},
    ...overrides
  };
  return {storage,calls,models,events,captures,args:{env:{...modeEnv,DESK_MODE:mode,DESK_AUTOPILOT_SIGNING_KEY:key,...extraEnv},
    now:()=>at,writer,get,ops,sleep:async()=>{},log:event=>events.push(event)}};
}
test('sign the exact JSON bytes using LF delimiters; only idempotent finish replays an identical envelope',async()=>{
  const seen=[];
  const write=createWriter({key,now:()=>noon,sleep:async()=>{},get:async(url,init)=>{
    seen.push([url,init]);if(seen.length===1)throw Error('lost ack');return Response.json({ok:true});
  }});
  const body={day,kind:'picks',rawBase64:'abc+123==',reason:'line one\nline two'};
  await write('finish',body);
  assert.equal(seen.length,2);
  const [url,request]=seen[0];
  assert.equal(url,'https://watchthedesk.com/api/desk-autopilot/finish');
  assert.equal(request.redirect,'error');assert.equal(request.method,'POST');
  assert.equal(request.headers['X-Desk-Time'],String(noon));assert.equal(request.body,JSON.stringify(body));
  assert.equal(request.headers['X-Desk-Signature'],createHmac('sha256',key).update(noon+'\nfinish\n'+request.body).digest('hex'));
  assert.deepEqual(request.headers,seen[1][1].headers);assert.equal(request.body,seen[1][1].body);
});
test('no retry on lost claim, unauthorized state or explicit duplicate',async()=>{
  for(const [action,response,expected] of [['claim',()=>{throw Error('lost ack');},'unknown_ack'],['state',()=>new Response('',{status:403}),'writer_auth'],
    ['claim',()=>Response.json({ok:false,code:'duplicate'},{status:409}),null]]) {
    let n=0;const write=createWriter({key,now:()=>noon,get:async()=>{n++;return response();}});
    if(expected)await assert.rejects(()=>write(action,{day}),new RegExp(expected));else assert.equal((await write(action,{day})).code,'duplicate');
    assert.equal(n,1);
  }
});
test('missing mode defaults to check, with no claim, hold, grade or provider call',async()=>{
  const s=setup(),r=await runDriver(s.args);
  assert.equal(r.mode,'check');assert.equal(r.ok,true);assert.equal(s.models.length,0);
  assert.ok(s.calls.every(c=>['state','slate','pending-finals'].includes(c.action)));
  assert.equal(s.events.find(e=>e.stage==='pick_preflight'&&e.day===day).proposedSlots,5);
  const plan=s.events.find(e=>e.stage==='pick_preflight'&&e.day===day);
  assert.equal(plan.initiallyEmpty,1);assert.equal(plan.plannedFirstPicks,1);
  assert.equal(s.captures[0].hours,72);assert.equal(s.captures[0].ids.length,4);
  assert.ok(s.calls.filter(c=>c.action==='slate').every(c=>[yesterday,day,tomorrow].includes(c.day)));
});
test('scheduled and settlement runs recover older finals after refresh while check only previews',async()=>{
  const {runSummary}=await import('./driver.mjs');
  const slate='2026-12-12';
  for(const mode of ['check','all','settle','picks','astra']){
    const ctx=setup({mode,alterWrite(action,b){
      if(action==='pending-finals')return {ok:true,games:['old-1','old-2'].map(id=>({id,day:slate,startsAt:slate+'T20:00:00Z'}))};
      if(action==='review-finals')return {ok:true,results:[{id:'old-1',code:b.preview?'verified':'graded',picks:5},
        {id:'old-2',code:'score_mismatch',picks:3,reason:'PRIVATE'}]};
    }});
    const result=await runDriver(ctx.args);
    assert.equal(result.ok,true);
    const hosts=['all','settle'].includes(mode);
    assert.equal(ctx.calls.filter(c=>c.action==='pending-hosts').length,hosts?1:0);
    assert.equal(result.stages.some(s=>s.stage==='host_settlement_scan'&&s.status==='checked'),hosts);
    const actions=ctx.calls.filter(c=>c.action==='review-finals');
    if(['picks','astra'].includes(mode)){assert.equal(actions.length,0);continue;}
    assert.deepEqual(actions,[{action:'review-finals',day,slate,ids:['old-1','old-2'],preview:mode==='check'}]);
    for(const d of [day,yesterday])assert.ok(ctx.calls.findIndex(c=>c.action==='slate'&&c.day===d)<ctx.calls.indexOf(actions[0]));
    const stage=result.stages.find(s=>s.stage==='forecast_finals');
    assert.equal(stage.status,'review');assert.equal(stage.overdue,1);
    assert.equal(stage.picks,mode==='check'?0:5);
    const summary=runSummary(result);
    assert.match(summary,/2026-12-12 old-2 score_mismatch/);assert.doesNotMatch(summary,/PRIVATE/);
    if(mode!=='all')assert.equal(ctx.models.length,0);
  }
});

test('normal run persists every forecast and Astra once, settles a prior edition and verifies readback',async()=>{
  const compact='"use strict";const publishedSources=Object.freeze({});const publishedFixtures=Object.freeze('+
    JSON.stringify([fixture(day),fixture(tomorrow)])+');';
  const s=setup({mode:'all',servePublic:url=>url.endsWith('desk-schedule.js')?new Response(compact):null}),r=await runDriver(s.args);
  assert.equal(r.ok,true);assert.equal(s.models.length,6);assert.equal(s.storage.get(day).picks.length,5);
  assert.equal(s.storage.get(day).astraState,'published');assert.equal(s.storage.get(yesterday).results[0].result,'win');
  const claim=s.calls.find(c=>c.action==='claim'&&c.kind==='astra');
  assert.deepEqual(claim,{action:'claim',day,kind:'astra',provider:'astra',key:'astra:'+day,slots:[],requestSha256:hash,maxCents:78});
  assert.ok(!JSON.stringify(r).includes('private-raw'));assert.ok(!JSON.stringify(r).includes(key));
  assert.equal(s.events.find(e=>e.stage==='picks').confirmed,5);
  await runDriver(s.args);assert.equal(s.models.length,6);
});
test('a forecast on a later catalog alias counts toward the signed game without a second charge',async()=>{
  const s=setup({mode:'picks',servePublic:url=>url.endsWith('desk-terminal-picks-v1.json')?
    Response.json({days:[{day,games:[{id:'catalog',picks:[{anchor:'dot',forecast:{}}]}]}]}):undefined});
  const discover=s.args.ops.discoverSlate;
  s.args.ops.discoverSlate=async opts=>({...await discover(opts),scheduleAliases:[['catalog',id(opts.datePT)]]});
  const r=await runDriver(s.args);
  assert.equal(r.ok,true);
  assert.equal(s.events.find(e=>e.stage==='picks').alreadyFiled,1);
  assert.equal(s.models.length,4);
  assert.ok(!s.models.some(m=>m.p==='openai'));
  assert.ok(s.calls.filter(x=>x.action==='claim').every(c=>c.slots.length===1&&c.slots[0]===id(day)));
});
test('automatic recovery waits for a fresh schedule and an expired Grok claim, then asks only for the missing pick',async()=>{
  const {runDaily}=await import('../../desk-recovery/nightly/daily.mjs');
  let at=noon,failures=0,complete=false,refreshes=0;
  const s=setup({mode:'all',alterWrite(action,b,st){
    if(action==='slate'&&b.day===day){
      refreshes++;
      if(failures&&at>noon+900000){
        st.available.grok=[id(day)];st.single={grok:[id(day)]};
      }
    }
    if(action==='fail'&&b.provider==='grok'){
      assert.equal(b.code,'provider_timeout');
      failures++;st.available.grok=[];
    }
    if(action==='finish'&&b.provider==='grok')complete=true;
  }});
  const {get}=s.args;
  const original=[];
  s.args.get=async(url,init)=>{
    if(!url.includes('x.ai'))return get(url,init);
    const request=JSON.parse(init.body);original.push(request);
    if(original.length===1)throw Object.assign(Error('timeout'),{dispatched:true,code:'provider_timeout'});
    assert.equal(request.text.format.type,'json_schema');
    assert.ok(at>noon+900000);
    return Response.json({status:'completed',model:MODELS.grok,id:'recovery',
      usage:{input_tokens:200,output_tokens:100},output_text:JSON.stringify([
       [id(day),'BBB',108,'AAA',105,'The home team remains unbeaten.','The visitors have won three straight.',1,0,58]
      ])});
  };
  const runs=[];
  const result=await runDaily({env:s.args.env,log:()=>{},now:()=>at,wait:async ms=>{at+=ms;},
    drive:async args=>{runs.push(args.env.DESK_MODE);return runDriver({...s.args,...args});},
    verify:async()=>({scheduledCheck:{healthyFeed:true,verifiedSchedule:true},ready:complete,
      status:[{day,dueMissing:complete?0:1,gate:complete?'complete':'picks_incomplete'}]})});
  assert.equal(result.ok,true);assert.deepEqual(runs,['all','picks']);assert.equal(refreshes,2);
  assert.equal(failures,1);assert.equal(original.length,2);
  assert.equal(s.calls.filter(c=>c.action==='claim'&&c.kind==='astra').length,1);
  assert.equal(s.calls.filter(c=>c.action==='claim'&&c.kind==='picks').length,6);
  assert.equal(new Set(s.storage.get(day).picks.map(p=>p.anchor)).size,5);
});
test('tomorrow never jumps today and uses the smaller real current-day budget',async()=>{
  const s=setup({mode:'picks',at:night,alterWrite:(a,b,st)=>{
    if(a==='state'&&b.day===day&&st.picks.length===5)st.remainingPickCents=0;
  }});
  await runDriver(s.args);assert.equal(s.models.length,5);assert.ok(s.models.every(c=>c.id===id(day)));
  assert.equal(s.events.find(e=>e.stage==='picks'&&e.day===tomorrow).reservedCents,0);
  const b=setup({mode:'picks',at:night});await runDriver(b.args);
  assert.deepEqual(b.models.map(m=>m.id),[...Array(5).fill(id(day)),...Array(5).fill(id(tomorrow))]);
});
test('late Pacific runs stage the next board before midnight without spending on the extra day',async()=>{
  const after='2026-12-18';
  for(const [at,stage] of [['2026-12-17T06:59:59Z',false],['2026-12-17T07:00:00Z',true],['2026-12-17T07:59:59Z',true]]){
    for(const mode of ['all','check','picks','settle']){
      const s=setup({mode,at:Date.parse(at)});
      const discover=s.args.ops.discoverSlate,seen=[];
      s.args.ops.discoverSlate=async opts=>{
        seen.push(opts.datePT);
        const result=await discover(opts);
        if(opts.datePT===day)result.fixtures=[];
        return result;
      };
      const result=await runDriver(s.args);
      assert.equal(result.ok,true);
      const expected=stage&&mode!=='settle';
      assert.equal(s.calls.filter(c=>c.action==='slate'&&c.day===after).length,Number(expected));
      assert.equal(seen.filter(d=>d===after).length,Number(expected||mode==='check'));
      if(expected)assert.equal(s.storage.get(after).fixtures[0].id,id(after));
      assert.ok(s.calls.every(c=>c.day!==after||['state','slate'].includes(c.action)));
      assert.ok(s.models.every(m=>m.id===id(tomorrow)));
      assert.equal(s.models.length,['all','picks'].includes(mode)?5:0);
    }
  }
});
test('Astra holds without a reservation, skips outside the window, and never retries an ambiguous purchase',async()=>{
  const hold=setup({mode:'astra',overrides:{prepareAstra:()=>{throw Object.assign(Error('no evidence'),{code:'missing_evidence'});}}});
  await runDriver(hold.args);assert.ok(!hold.calls.some(c=>c.action==='claim'));assert.equal(hold.storage.get(day).astraState,'held');
  for(const options of [{at:Date.parse('2026-12-16T12:30:00Z')},{at:Date.parse('2026-12-17T04:00:00Z')},{alterState:s=>s.astraState='claimed'}]){
    const s=setup({mode:'astra',...options});await runDriver(s.args);assert.equal(s.captures.length,0);assert.equal(s.models.length,0);
  }
  const lost=setup({mode:'astra',alterWrite:a=>{if(a==='claim')throw Error('lost');}});
  assert.equal((await runDriver(lost.args)).ok,false);assert.equal(lost.models.length,0);
  const uncertain=setup({mode:'astra',alterWrite:a=>{if(a==='finish')throw Error('lost');}});
  await runDriver(uncertain.args);assert.equal(uncertain.models.length,1);assert.ok(!uncertain.calls.some(c=>c.action==='fail'));
});
test('lost pick writes, missing allowlist, invalid mode and a static board failure are fail-closed',async()=>{
  const s=setup({mode:'picks',alterWrite:a=>a==='finish'?{ok:true}:undefined});
  const r=await runDriver(s.args);assert.equal(r.ok,false);assert.ok(r.stages.some(e=>e.code==='pick_readback_mismatch'));
  for(const group of [{alterState:s=>delete s.available},{servePublic:u=>u.endsWith('.json')?new Response('',{status:503}):null}]){
    const b=setup({mode:'picks',...group});assert.equal((await runDriver(b.args)).ok,false);assert.equal(b.models.length,0);
  }
  const invalid=setup({mode:'typo'});await assert.rejects(()=>runDriver(invalid.args),/invalid_mode/);assert.equal(invalid.calls.length,0);
});
test('an incomplete or duplicated stored forecast cannot count as a successful signed readback',async()=>{
  for(const field of ['winner','awayScore','homeScore','receivedAt','duplicate']){
    const s=setup({mode:'picks',alterWrite(action,b,st){
      if(action!=='state'||!st.picks.length)return;
      const changed=structuredClone(st);
      if(field==='duplicate')changed.picks.push({...changed.picks[0]});
      else delete changed.picks[0][field];
      return changed;
    }});
    const result=await runDriver(s.args);
    assert.equal(result.ok,false,field);
    assert.ok(result.stages.some(e=>e.code==='pick_readback_mismatch'),field);
    assert.equal(s.models.length,5);
  }
});
test('reconciliation skips verified grades, retries later purchases and reports pending reasons',async()=>{
  const pending={fixtureId:'other',marketId:'pm:42',stake:12,decimalPrice:2,startsAt:day+'T18:00:00Z'};
  let checked;
  const s=setup({mode:'settle',alterState(st){
    if(st.day!==yesterday)return;
    st.results=[{...st.edition.positions[0],result:'win',...proof}];
    st.edition.watchlist=[{...pending,marketId:'pm:41'},pending];st.funded=[pending];
  },overrides:{gradeEdition:async e=>{
    checked=e.positions;
    return {results:[],pending:[{...pending,reason:'contract_not_resolved'}]};
  }}});
  await runDriver(s.args);
  assert.deepEqual(checked,[pending]);
  assert.deepEqual(s.events.find(e=>e.stage==='settle').codes,['contract_not_resolved']);
  assert.ok(!s.calls.some(c=>c.action==='settle'));
});
test('settle mode runs no forecast or market capture; schedule parsing never evaluates code',async()=>{
  const s=setup({mode:'settle'});await runDriver(s.args);
  assert.equal(s.models.length,0);assert.equal(s.captures.length,0);assert.ok(s.calls.some(c=>c.action==='settle'));
  assert.throws(()=>parseSchedule('const publishedFixtures = Object.freeze([\nprocess.exit(1)\n]);'),/invalid_schedule/);
  assert.equal(parseSchedule(schedule).length,2);
});

test('a schedule outage never hides the trade queue or stops a verified payment',async()=>{
  const s=setup({mode:'settle',overrides:{discoverSlate:async()=>{throw Error('offline');}}});
  const result=await runDriver(s.args);
  assert.equal(result.ok,false);
  const check=s.events.find(x=>x.stage==='settle');
  assert.equal(check.status,'checked');assert.equal(check.cash,200);
  assert.equal(check.settled,1);assert.equal(check.realizedPnl,100);
  assert.equal(s.calls.filter(x=>x.action==='settle').length,1);
  const missing=setup({mode:'settle',alterState:s=>delete s.unsettled});
  assert.equal((await runDriver(missing.args)).ok,false);
  assert.ok(missing.events.some(x=>x.code==='invalid_settlement_queue'));
});
test('a partial schedule outage cannot hide a closed Pacific book from the settlement audit',async()=>{
  for(const offlineDay of [day,yesterday]){
    const s=setup({mode:'settle',alterState(st){
      // No open holdings in the global queue. Both published books still need replay.
      st.unsettled=[];
      st.edition={day:st.day,decision:'pass',positions:[]};
      st.astraState='published';
    }});
    const discover=s.args.ops.discoverSlate;
    s.args.ops.discoverSlate=async options=>{
      if(options.datePT===offlineDay)throw Error('offline');
      return discover(options);
    };
    const result=await runDriver(s.args);
    assert.equal(result.ok,false); // preserve the distinct schedule failure
    assert.deepEqual(s.events.filter(x=>x.stage==='settle').map(x=>[x.day,x.status]),
      [[yesterday,'checked'],[day,'checked']]);
    assert.equal(s.events.find(x=>x.stage==='settlement_scan').editions,2);
    assert.ok(!s.events.some(x=>x.code==='stage_failed'&&x.stage==='paper'));
    assert.ok(!s.calls.some(x=>['settle','claim','finish'].includes(x.action)));
  }
});
test('a broken queue is visible without suppressing healthy independent settlement work',async()=>{
  const s=setup({mode:'settle',alterState(st){if(st.day===day)delete st.unsettled;}});
  const result=await runDriver(s.args);
  assert.equal(result.ok,false);
  assert.equal(s.events.find(x=>x.stage==='settle').settled,1);
  assert.equal(s.events.find(x=>x.stage==='settlement_scan').status,'error');
  assert.ok(s.events.some(x=>x.code==='invalid_settlement_queue'&&x.day===day));
  assert.equal(s.calls.filter(x=>x.action==='settle').length,1);
});
test('a lost payout or missing grade fails verification and only the ledger read is retried',async()=>{
  for(const missing of ['payout','grade']){
    const s=setup({mode:'settle',alterState:x=>{x.missingPayout=true;},
      alterWrite:action=>action==='settle'&&missing==='grade'?{ok:true}:undefined});
    const result=await runDriver(s.args);
    assert.equal(result.ok,false);
    assert.equal(s.events.find(x=>x.stage==='settle').code,missing==='payout'?'trade_payout_missing':'settle_readback_mismatch');
    assert.equal(s.events.find(x=>x.stage==='settlement_scan').status,'error');
    assert.equal(s.calls.filter(x=>x.action==='settle').length,1);
  }
});
test('a stored grade can finish behind a lease without another write or source request',async()=>{
  const s=setup({mode:'settle',alterState(st){
    if(st.day===yesterday){
      st.results=[{...st.edition.positions[0],result:'win',...proof}];
      st.missingPayout=true;
    }
  },overrides:{gradeEdition:async()=>assert.fail('already graded')}});
  let retries=0;
  s.args.sleep=async()=>{retries++;s.storage.get(yesterday).missingPayout=false;};
  assert.equal((await runDriver(s.args)).ok,true);assert.equal(retries,1);
  assert.equal(s.events.find(x=>x.stage==='settle').settled,1);
  assert.ok(!s.calls.some(x=>x.action==='settle'));
});
test('a delayed source is flagged without turning an open trade into a loss',async()=>{
  const s=setup({mode:'settle',overrides:{gradeEdition:async e=>({results:[],pending:e.positions.map(p=>({...p,reason:'contract_not_resolved'}))})}});
  assert.equal((await runDriver(s.args)).ok,false);
  const check=s.events.find(e=>e.stage==='settle');
  assert.equal(check.status,'blocked');assert.equal(check.overdue,1);
  const scan=s.events.find(e=>e.stage==='settlement_scan');
  assert.equal(scan.status,'blocked');assert.equal(scan.overdue,1);
  assert.equal(check.realizedPnl,0);assert.equal(check.openCost,100);
  assert.ok(!s.calls.some(x=>x.action==='settle'));
});

test('a missing key or unresolved paid claim cannot be reported as a healthy run',async()=>{
  const s=setup({mode:'check',extraEnv:{GEMINI_API_KEY:''}});
  assert.equal((await runDriver(s.args)).ok,false);
  assert.equal(s.models.length,0);
  assert.ok(s.events.some(e=>e.status==='preflight_blocked'&&e.codes.includes('missing_environment_key')));
  for(const status of ['failed','claimed']){
    const b=setup({mode:'astra',alterState:x=>x.astraState=status});
    assert.equal((await runDriver(b.args)).ok,false);
    assert.equal(b.models.length,0);
  }
});

test('the scheduled job supplies only current strategy, date, league and agent feedback and tolerates outages',async()=>{
 const league=error=>Object.fromEntries(PROVIDERS.map((p,i)=>[p,{models:{[MODELS[p]]:{
   winners:[{graded:30,wins:18,absoluteError:30*(error+i)}]
 }}}]));
 const record={strategy:'independent-v2',through:day,leagues:{NBA:league(4),NHL:league(20)}};
 for(const sample of [record,{...record,through:yesterday},{...record,strategy:'other'},null]){
   const pass=async rows=>rows;
   const ctx=setup({mode:'picks',overrides:{attachProps:pass,attachLines:pass,enrichEvidence:pass},
     servePublic:url=>url.endsWith('/forecast-record')?
       sample?Response.json(sample):new Response('',{status:503}):undefined});
   const discover=ctx.args.ops.discoverSlate;
   ctx.args.ops.discoverSlate=async o=>{
     const slate=await discover(o);
     for(const f of slate.fixtures)f.espnEventId='123456';
     return slate;
   };
   assert.equal((await runDriver(ctx.args)).ok,true);
   assert.equal(ctx.models.length,5);
   for(const {p,prompt} of ctx.models){
     const expected='NBA Winner hit rate / mean absolute margin error last 30: 60% / '+(4+PROVIDERS.indexOf(p))+'.0.';
     assert.equal(prompt.includes(expected),sample===record);
     assert.equal(prompt.match(/mean absolute margin error/g)?.length??0,sample===record?1:0);
   }
   assert.equal(ctx.storage.get(day).fixtures[0].feedback,undefined);
 }
});

test('only unclaimed games get evidence and line research, with one independent model request per anchor',async()=>{
 const ctx=setup({mode:'picks',at:noon}),real=ctx.args.ops.discoverSlate;
 const seen=[];
 ctx.args.ops.discoverSlate=async o=>{
   const saved=await real(o);
   for(const f of saved.fixtures)f.espnEventId='123456';
   return saved;
 };
 ctx.args.ops.enrichEvidence=async rows=>{seen.push('evidence');return rows.map(f=>({...f,facts:[...f.facts,'Away schedule is stronger.']}))};
 ctx.args.ops.attachLines=async rows=>{seen.push('lines');return rows.map(f=>({...f,
   line:{provider:'ESPN / DraftKings',source:'https://site.api.espn.com/scoreboard',homePoints:6.5,observedAt:new Date(noon-1000).toISOString()},
   benchmark:{provider:'Polymarket US',source:'https://polymarket.us/sports/abc',homeProbability:.52,observedAt:new Date(noon-1000).toISOString()}
 }))};
 const r=await runDriver(ctx.args);
 assert.equal(r.ok,true);assert.deepEqual(seen,['evidence','lines']);assert.equal(ctx.models.length,5);
 const picks=ctx.storage.get(day).picks;
 assert.equal(picks.length,5);
 assert.ok(picks.every(p=>p.inputFacts.length===3&&p.offeredLine.homePoints===6.5&&p.benchmark.homeProbability===.52&&p.call.kind==='straight_up'));
 assert.equal(ctx.storage.get(day).fixtures[0].facts.length,2);
});

test('a partial forecast run and a verified opening are distinct in the private Actions summary',async()=>{
 const {runSummary}=await import('./driver.mjs');
 const report=runSummary({stages:[
  {stage:'astra',day,status:'verified',positions:4,summary:'PRIVATE'},
  {stage:'picks',day,status:'incomplete',expected:135,alreadyFiled:118,confirmed:8,remaining:9,gamesWithPicks:27,gamesWithoutPicks:0,
    byAnchor:{neon:{blocked:8}},rejectionCounts:{pass:3},codes:['unverified_usage','bad|text\nPRIVATE'],remainingPickCents:405}
 ]});
 assert.match(report,/astra \| verified \| 4 simulated positions/);
 assert.match(report,/9 missing of 135, 3 forecast abstentions, neon blocked 8, 405 cents/);
 assert.match(report,/27 of 27 games have picks/);
 assert.match(report,/unverified_usage/);
 assert.doesNotMatch(report,/PRIVATE|bad\|text/);
});

const oldProp={day:yesterday,fixtureId:'prior',side:'no',marketId:'pm:1',tokenId:'111',startsAt:yesterday+'T20:00:00Z'};
const resolveProps=async p=>p.map(({marketId,side,tokenId})=>({marketId,side,tokenId,outcome:'win',source:'https://gamma-api.polymarket.com/markets/1'}));
test('settle can price an existing forecast and reconcile a prop with no paid call or replacement forecast',async()=>{
 const old=oldProp;
 const s=setup({mode:'settle',alterState(st){
   if(st.day===day)st.picks=[{fixtureId:id(day),anchor:'claude',strategy:'independent-v2',winnerProbability:.56}];
  },alterWrite(action,b,st){
   if(action==='pending-paper')return {ok:true,positions:[old]};
   if(action==='paper'){
    assert.equal(b.quotes.length,1);assert.equal(b.quotes[0].identitySha256,'a'.repeat(64));
    st.picks[0].paper={decision:'pass'};return {ok:true,picks:0,passes:1};
   }
   if(action==='grade-paper'){
    assert.equal(b.day,yesterday);assert.equal(b.results[0].fixtureId,'prior');
    st.picks=[{fixtureId:'prior',paper:{decision:'pick',category:'prop',marketId:'pm:1',side:'no',outcome:'win'}}];
    return {ok:true,graded:1};
   }
  }});
 Object.assign(s.args.ops,{attachLines:async rows=>rows.map(f=>({...f,offers:[{americanOdds:-110}]})),
  settleProps:resolveProps});
 const r=await runDriver(s.args);assert.equal(r.ok,true);
 assert.ok(s.events.some(e=>e.stage==='paper'&&e.passes===1&&e.confirmed===1));
 assert.ok(s.events.some(e=>e.stage==='paper_grades'&&e.graded===1));assert.equal(s.models.length,0);
 assert.ok(!s.calls.some(c=>['claim','finish'].includes(c.action)));
});
test('an unresolved paper prop stays visible and ungraded, even with no new receipts',async()=>{
 const s=setup({mode:'settle',alterWrite(action){
  if(action==='pending-paper')return {ok:true,positions:[oldProp]};
 },overrides:{settleProps:async()=>[]}});
 const result=await runDriver(s.args),event=result.stages.find(e=>e.stage==='paper_grades');
 assert.equal(event.status,'review');assert.equal(event.pending,1);assert.equal(event.overdue,1);
 assert.equal(event.graded,0);
 assert.ok(!s.calls.some(c=>c.action==='grade-paper'));
});
test('the paper summary separates the queue boundary, missed lookups and checks still awaiting resolution',async()=>{
 const positions=Array.from({length:400},(_,i)=>({...oldProp,marketId:'pm:'+(i+1),tokenId:String(i+1),
  contractUrl:'https://gamma-api.polymarket.com/markets/'+(i+1),player:'Test Player',metric:'points',
  question:'Test Player: Points O/U 20.5',line:20.5}));
 for(const total of [400,401]){
  const s=setup({mode:'settle',alterWrite(action){
   if(action==='pending-paper')return {ok:true,positions,total,truncated:total>400};
  }});
  const original=s.args.get,lookups=[];
  s.args.get=async(url,init)=>{
   if(!url.startsWith('https://gamma-api.polymarket.com/'))return original(url,init);
   lookups.push(url);
   return new Response('',{status:503});
  };
  const result=await runDriver(s.args),grades=result.stages.find(e=>e.stage==='paper_grades');
  assert.equal(result.ok,true);assert.equal(s.models.length,0);
  assert.equal(lookups.length,128);
  assert.equal(lookups[0],positions[0].contractUrl,'the site already rotated this page');
  assert.equal(grades.status,'review');
  assert.equal(grades.pending,128);assert.equal(grades.skipped,272);assert.equal(grades.overdue,400);
  assert.ok(!s.calls.some(c=>c.action==='grade-paper'));
  const {runSummary}=await import('./driver.mjs'),summary=runSummary(result);
  assert.match(summary,/128 contracts pending/);assert.match(summary,/272 not checked/);
  if(total>400)assert.match(summary,/400 of 401.*1 deferred/);
  else assert.doesNotMatch(summary,/queue rows returned/);
  assert.doesNotMatch(summary,/Test Player|gamma-api/);
 }
});
test('inconsistent paper page metadata fails closed before any lookups',async()=>{
 for(const queue of [{total:0,truncated:false},{total:2,truncated:false},{total:1,truncated:true},{total:'1',truncated:false}]){
  const s=setup({mode:'settle',alterWrite(action){
   if(action==='pending-paper')return {ok:true,positions:[oldProp],...queue};
  },overrides:{settleProps:assert.fail}});
  const r=await runDriver(s.args);
  assert.equal(r.ok,false);
  assert.ok(r.stages.some(e=>e.stage==='paper_grades'&&e.code==='invalid_paper_queue'));
 }
});
test('a malformed or conflicting market is withheld on both sides without blocking unrelated prop grades',async()=>{
 const second={...oldProp,marketId:'pm:2',fixtureId:'independent',tokenId:'222'};
 for(const invalid of [{...oldProp,question:'different text'},{...oldProp,tokenId:null},{...oldProp,tokenId:'bad'}]){
  const positions=[oldProp,second,{...oldProp,side:'yes',tokenId:'112'},invalid];
  const s=setup({mode:'settle',alterWrite(action,b,st){
   if(action==='pending-paper')return {ok:true,positions};
   if(action==='grade-paper'){
    assert.deepEqual(b.results.map(r=>r.marketId),['pm:2']);
    st.picks=[{fixtureId:'independent',paper:{decision:'pick',category:'prop',marketId:'pm:2',side:'no',outcome:'win'}}];
    return {ok:true,graded:1};
   }
  },overrides:{settleProps:async rows=>{assert.deepEqual(rows,[second]);return resolveProps(rows)}}});
  const result=await runDriver(s.args);
  assert.equal(result.ok,false);
  assert.ok(result.stages.some(e=>e.code==='invalid_paper_queue'&&e.status==='error'&&e.withheld===3));
  assert.ok(result.stages.some(e=>e.day===yesterday&&e.stage==='paper_grades'&&e.graded===1));
  assert.equal(s.calls.filter(c=>c.action==='grade-paper').length,1);
 }
});
test('an entirely malformed prop queue never reaches the resolver',async()=>{
 const s=setup({mode:'settle',alterWrite(action){
  if(action==='pending-paper')return {ok:true,positions:[null,{},oldProp,{...oldProp,tokenId:null}]};
 },overrides:{settleProps:assert.fail}});
 const r=await runDriver(s.args);
 assert.equal(r.ok,false);
 assert.ok(r.stages.some(e=>e.code==='invalid_paper_queue'&&e.withheld===4));
 assert.ok(!s.calls.some(c=>c.action==='grade-paper'));
});
test('invalid prop queues and lost or mismatched grades never pass verification or trigger a second write',async()=>{
 for(const mode of ['empty_reply','lost','ungraded','conflict','partial']){
  const s=setup({mode:'settle',alterWrite(action,b,st){
   if(action==='pending-paper')return mode==='empty_reply'?{ok:true}:{ok:true,positions:[oldProp]};
   if(action==='grade-paper'){
    if(mode==='lost')throw Object.assign(Error('private transport'),{code:'unknown_ack'});
    const paper={decision:'pick',category:'prop',marketId:'pm:1',side:'no'};
    if(mode==='conflict')st.picks=[{fixtureId:'prior',paper:{...paper,outcome:'loss'}}];
    if(mode==='partial')st.picks=[{fixtureId:'prior',paper:{...paper,outcome:'win'}},{fixtureId:'prior',paper}];
    return {ok:true,graded:1};
   }
  },overrides:{settleProps:resolveProps}});
  const r=await runDriver(s.args);
  assert.equal(r.ok,false,mode);
  assert.ok(r.stages.some(e=>e.stage==='paper_grades'&&e.status==='error'),mode);
  assert.equal(s.calls.filter(c=>c.action==='grade-paper').length,mode==='empty_reply'?0:1);
  assert.deepEqual(s.models,[]);
 }
});

test('each anchor gets just its own research, with original slate and unanimous votes preserved',async()=>{
  const ctx=setup({mode:'picks'}),discover=ctx.args.ops.discoverSlate;
  ctx.args.ops.discoverSlate=async o=>{
    const result=await discover(o);
    for(const f of result.fixtures)f.espnEventId='123456';
    return result;
  };
  const research=Object.fromEntries(PROVIDERS.map(id=>[id,{
    facts:['Independent evidence for '+id+'.'],depth:'paired',sources:['https://site.api.espn.com/'+id]
  }]));
  ctx.args.ops.enrichEvidence=async rows=>rows.map(f=>({...f,facts:[...f.facts,'Do not send aggregate facts.'],
    evidenceAt:new Date(noon-500).toISOString(),research}));
  ctx.args.ops.attachLines=ctx.args.ops.attachProps=async rows=>rows;
  const result=await runDriver(ctx.args);
  assert.equal(result.ok,true);
  const {fixtures,picks}=ctx.storage.get(day);
  assert.equal(picks.length,5);assert.equal(ctx.models.length,5);
  assert.equal(fixtures[0].research,undefined);
  assert.deepEqual(fixtures[0].facts,fixture(day).facts);
  for(const {p,prompt} of ctx.models){
    const filing=picks.find(x=>x.anchor===p);
    assert.equal(filing.method,methods[p]);
    assert.equal(filing.methodDepth,'paired');
    assert.equal(filing.winner,'AAA');
    assert.deepEqual(filing.inputFacts,[...fixture(day).facts,...research[p].facts]);
    assert.deepEqual(filing.sources,[...fixture(day).sources,...research[p].sources]);
    assert.doesNotMatch(prompt,/aggregate facts/);
    for(const id of PROVIDERS)assert.equal(prompt.includes(research[id].facts[0]),p===id);
  }
});

test('the private Dec 28 review counts once against the Pacific spend day, including overnight preparation',async()=>{
  for(const [when,balance,want] of [
    ['2026-12-29T03:30:00Z',1500,[904,904]],
    ['2026-12-28T20:00:00Z',410,[0]],
    ['2026-12-29T20:00:00Z',1500,[1500]]
  ]){
    const seen=[];
    const ctx=setup({mode:'picks',at:Date.parse(when),alterState:s=>{s.remainingPickCents=balance;}});
    const discover=ctx.args.ops.discoverSlate;
    ctx.args.ops.discoverSlate=async opts=>{
      const slate=await discover(opts);
      for(const f of slate.fixtures)f.startsAt=new Date(Date.parse(opts.datePT+'T23:00:00Z')+7*3600000).toISOString();
      return slate;
    };
    ctx.args.ops.runPicks=async ({board,refreshBoard})=>{
      const updated=await refreshBoard();
      seen.push([board.remainingPickCents,updated.remainingPickCents]);
      return {ok:true,expected:0,jobs:[],issues:[],rejectionCounts:{},byProvider:{}};
    };
    await runDriver(ctx.args);
    assert.deepEqual(seen,want.map(n=>[n,n]));
  }
});
