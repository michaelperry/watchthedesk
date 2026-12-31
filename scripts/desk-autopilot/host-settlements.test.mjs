import test from 'node:test';
import assert from 'node:assert/strict';
import {auditHostAccount,hostMarketId,inspectHostSettlements,reconcileHosts} from './host-settlements.mjs';
import {runSummary} from './driver.mjs';
import {purchaseBudget} from './astra/policy.mjs';

const day='2026-12-22',prior='2026-12-21',now=Date.parse('2026-12-23T05:00Z');
const owners=['alex','claude','grok','muse','dot'];
const market={marketId:'pm:123',league:'nba',away:'Away',home:'Home',selection:'Away',startsAt:day+'T17:00Z'};
const source='https://gamma-api.polymarket.com/markets/123';
function empty(who,d=day){
  return {who,started:d+'T08:05Z',bankroll:100,cash:100,realizedPnl:0,openCost:0,open:0,
    sold:0,settled:0,holdings:[],fills:[]};
}
function book(exit='win',who='alex'){
  const a=empty(who);
  const buy={...market,type:'BUY',price:.5,shares:20,amount:10};
  a.fills=[{...buy,at:day+'T15:06Z',id:day+'-2',cash:80},{...buy,at:day+'T15:01Z',id:day+'-1',cash:90}];
  if(exit==='pending'){
    return {...a,open:1,cash:80,openCost:20,holdings:[{...market,shares:40,cost:20,resultPending:'contract_not_resolved'}]};
  }
  const sold=exit==='sale',amount=sold?24:exit==='win'?40:0;
  a.fills.unshift({...market,at:day+'T23:00Z',id:day+'-3',amount,price:amount/40,shares:40,cash:80+amount,
    type:sold?'SELL':'SETTLE',pnl:amount-20,...(sold?{}:{result:exit,source})});
  return {...a,cash:80+amount,realizedPnl:amount-20,sold:sold?1:0,settled:sold?0:1};
}
const board=d=>({now,day:d,accounts:owners.slice(0,d===prior?3:5).map(who=>empty(who,d))});
function scenario(){
  const boards=new Map([prior,day].map(d=>[d,board(d)])),calls=[],reads=[],stages=[];
  const books=[...boards.values()].flatMap(x=>x.accounts.map(a=>({day:x.day,who:a.who,due:0,open:0,receipts:0})));
  const due=books.find(b=>b.day===day&&b.who==='alex');
  Object.assign(due,{open:1,due:1,receipts:2});
  const current=boards.get(day);
  current.accounts[0]=book('pending');
  const state={calls,reads,boards,books,stages,current,due};
  const write=async(action,b)=>{
    calls.push({action,...b});
    if(action==='pending-hosts')return {day,ok:true,books};
    assert.equal(action,'settle-hosts');
    return state.settle(b);
  };
  state.settle=()=>{
    const a=current.accounts[0]=book();
    return {ok:true,day,who:'alex',checked:1,receipts:[a.fills[0]]};
  };
  const get=async(url,opts)=>{
    const d=new URL(url).searchParams.get('day');
    reads.push({d,method:opts.method,qa:opts.headers['X-Desk-QA']});
    return Response.json(boards.get(d));
  };
  state.run=()=>reconcileHosts({day,write,get,now:()=>now,sleep:async()=>{},
    emit:(stage,day,status,details)=>stages.push({stage,day,status,...details})});
  state.read=()=>inspectHostSettlements({get,now:()=>now});
  return state;
}

test('additions, complete sales and verified payouts replay to the cent on independent books',()=>{
  for(const exit of ['win','loss','sale','pending']){
    const a=book(exit),r=auditHostAccount(a,day,now);
    assert.equal(r.open+r.sold+r.settled,1);assert.equal(r.sold,Number(exit==='sale'));
  }
  for(const change of [
    a=>a.fills.unshift({...a.fills[0],id:day+'-4'}),
    a=>a.fills[0].source=source+'4',a=>a.fills[0].shares=20,a=>a.fills[0].result='loss',
    a=>a.fills[0].selection='Home',a=>a.realizedPnl++,a=>a.cash++,a=>a.fills.pop(),
    a=>a.fills[1].cash=100,a=>a.fills[0].at=day+'T16:00Z'
  ]){
    const a=book();change(a);assert.throws(()=>auditHostAccount(a,day,now));
  }
});

function hockey(exit='win',outcome='yes'){
  const ticker='KXNHLSPREAD-26DEC22COLANA-COL2',teamFixture='nhl-espn-401893011';
  const common={league:'nhl',away:'Colorado Avalanche',home:'Anaheim Ducks',startsAt:'2026-12-23T01:00:00Z',
    selection:outcome==='yes'?'Colorado Avalanche -1.5':'Anaheim Ducks +1.5',venue:'Kalshi',outcome,
    marketId:'kalshi:'+ticker,source:'https://external-api-read.kalshi.com/trade-api/v2/markets/'+ticker};
  const shares=outcome==='yes'?12:11,rawPrice=outcome==='yes'?.40:.49,fee=outcome==='yes'?.2016:.1925;
  const amount=outcome==='yes'?5.0016:5.5825;
  const entry={...common,type:'BUY',teamFixture,id:day+'-1',targetAt:day+'T12:00Z',bookAt:day+'T18:00Z',at:day+'T18:00:01Z',
    live:false,rawPrice,fee,shares,amount,price:amount/shares,cash:100-amount,limit:.52};
  const a={...empty('alex'),fills:[entry],cash:entry.cash,
    playReviews:{[teamFixture]:{fill:entry.id,at:entry.targetAt,action:'buy',automatic:true}}};
  if(exit==='pending')return {...a,open:1,openCost:amount,holdings:[{...common,kind:'spreads',shares,cost:amount}]};
  const payout=exit==='win'?shares:0;
  a.fills.unshift({...common,type:'SETTLE',id:day+'-2',at:'2026-12-23T04:05Z',settledAt:'2026-12-23T04:01Z',
    result:exit,shares,price:payout/shares,amount:payout,cash:entry.cash+payout,pnl:payout-amount});
  return {...a,cash:entry.cash+payout,settled:1,realizedPnl:payout-amount};
}

test('automatic NHL shares bind both sides to the Eastern game date and preserve sub-cent fees after payout',()=>{
  for(const outcome of ['yes','no'])for(const exit of ['win','loss','pending']){
    const a=hockey(exit,outcome),r=auditHostAccount(a,day,now);
    assert.equal(r.open,Number(exit==='pending'));assert.equal(r.settled,1-r.open);assert.equal(r.sold,0);
    const remaining=outcome==='yes'?94.99:94.41;
    assert.deepEqual(purchaseBudget({events:a.fills,cash:a.cash}),
      {purchases:outcome==='yes'?5.0016:5.5825,remainingBudget:remaining,buyingPower:remaining});
  }
});

function winner(exit='win',ticker='KXNHLGAME-26DEC22COLANA-COL',selection='Colorado Avalanche'){
  const a=hockey(exit);
  for(const row of [...a.holdings,...a.fills]){
    row.selection=selection;
    row.marketId='kalshi:'+ticker;
    row.source='https://external-api-read.kalshi.com/trade-api/v2/markets/'+ticker;
  }
  for(const p of a.holdings)p.kind='h2h';
  return a;
}

test('college winners require a verified school, game date, YES side and matching automatic receipt',()=>{
  function college(exit,ticker='KXNCAAMBGAME-26DEC22BWSTHOW-HOW'){
    const a=winner(exit,ticker,'Howard Bison'),id='ncaam-espn-401123456';
    for(const row of [...a.fills,...a.holdings]){
      Object.assign(row,{league:'ncaam',away:'Bowie State Bulldogs',home:'Howard Bison'});
      if(row.type==='BUY')row.teamFixture=id;
    }
    a.playReviews={[id]:Object.values(a.playReviews)[0]};
    return a;
  }
  for(const exit of ['pending','win','loss']){
    const r=auditHostAccount(college(exit),day,now);
    assert.equal(r.open,Number(exit==='pending'));assert.equal(r.settled,1-r.open);
  }
  for(const ticker of ['KXNCAAMBGAME-26DEC22BWSTHOW-BWST','KXNCAAMBGAME-26DEC22HOWBWST-HOW',
    'KXNCAAMBGAME-26DEC23BWSTHOW-HOW','KXNHLGAME-26DEC22BWSTHOW-HOW']){
    assert.throws(()=>auditHostAccount(college('win',ticker),day,now));
  }
  for(const patch of [{teamFixture:'nhl-espn-401123456'},{league:'nhl'},{outcome:'no'},
    {kind:'spreads'},{fee:0},{home:'Howard College'},{selection:'Bowie State Bulldogs'}]){
    const a=college('pending');
    Object.assign(a.fills[0],patch);
    assert.throws(()=>auditHostAccount(a,day,now));
  }
});

test('automatic NHL winner receipts require the exact team YES contract on both sides of a matchup',()=>{
  assert.equal(hostMarketId('kalshi:KXNHLGAME-26DEC27COLANA-COL'),true);
  for(const [symbol,team] of [['COL','Colorado Avalanche'],['ANA','Anaheim Ducks']]){
    for(const exit of ['pending','win','loss']){
      const a=winner(exit,'KXNHLGAME-26DEC22COLANA-'+symbol,team);
      const r=auditHostAccount(a,day,now);
      assert.equal(r.open,Number(exit==='pending'));assert.equal(r.settled,1-r.open);assert.equal(r.sold,0);
    }
  }
  for(const ticker of ['KXNHLGAME-26DEC22COLANA-COL2','KXNHLSPREAD-26DEC22COLANA-COL',
    'KXNHLGAME-26DEC22COLANA-COL | untrusted'])assert.equal(hostMarketId('kalshi:'+ticker),false);
  for(const ticker of ['KXNHLGAME-26DEC22COLANA-ANA','KXNHLGAME-26DEC22ANACOL-COL',
    'KXNHLGAME-26DEC23COLANA-COL','KXNHLSPREAD-26DEC22COLANA-COL2']){
    assert.throws(()=>auditHostAccount(winner('win',ticker),day,now));
  }
  for(const change of [
    a=>a.fills.forEach(f=>{f.outcome='no';f.selection='Anaheim Ducks';}),
    a=>a.fills.forEach(f=>f.selection='Colorado Avalanche -1.5'),
    a=>a.fills[1].venue='Polymarket',a=>a.fills[0].source=source,a=>a.fills[1].source+='2',
    a=>a.fills[0].type='SELL',a=>a.fills[1].fee=.2015,a=>a.fills[1].limit=.41,a=>a.playReviews={}
  ]){
    const a=winner();change(a);assert.throws(()=>auditHostAccount(a,day,now));
  }
  for(const [a,wrongKind] of [[winner('pending'),'spreads'],[hockey('pending'),'h2h']]){
    a.holdings[0].kind=wrongKind;assert.throws(()=>auditHostAccount(a,day,now));
    delete a.holdings[0].kind;assert.throws(()=>auditHostAccount(a,day,now));
  }
});

test('rejects mismatched NHL identities, ineligible entries, sales, and invalid resolution receipts',()=>{
  for(const change of [
    a=>a.fills.forEach(f=>{f.marketId=f.marketId.replace('22COLANA','23COLANA');f.source=f.source.replace('22COLANA','23COLANA');}),
    a=>a.fills.forEach(f=>{f.marketId=f.marketId.replace('COL2','ANA2');f.source=f.source.replace('COL2','ANA2');}),
    a=>a.fills.forEach(f=>f.selection='Colorado Avalanche +1.5'),a=>a.fills[1].outcome='no',
    a=>a.fills[1].venue='Polymarket',a=>a.fills[1].source=source,a=>a.fills[0].source=source,
    a=>a.fills[1].fee=.2015,a=>a.fills[1].rawPrice=.41,a=>a.fills[1].limit=.4167,
    a=>a.fills[1].live=true,a=>a.fills[1].bookAt=a.fills[1].targetAt,a=>a.playReviews={},
    a=>a.fills[1].teamFixture='nhl-espn-1',a=>a.fills[0].type='SELL',a=>a.fills[0].settledAt=a.fills[1].at,
    a=>a.fills[0].settledAt='2026-12-23T04:06Z',a=>a.fills[0].result='loss',
    a=>a.fills.unshift({...a.fills[0],id:day+'-3'})
  ]){
    const a=hockey();change(a);assert.throws(()=>auditHostAccount(a,day,now));
  }
  const a=hockey('pending');a.holdings[0].source+='?other=1';
  assert.throws(()=>auditHostAccount(a,day,now));
});

test('signed readback reports an overdue NHL market without admitting arbitrary summary text',async()=>{
  const s=scenario(),a=s.current.accounts[0]=hockey('pending');
  for(const row of [...a.holdings,...a.fills])row.startsAt=day+'T20:00:00Z';
  s.due.receipts=1;
  s.settle=()=>({ok:true,day,who:'alex',checked:1,receipts:[]});
  await s.run();assert.equal(s.stages.at(-1).status,'blocked');
  assert.match(runSummary(s),/alex kalshi:KXNHLSPREAD-26DEC22COLANA-COL2 awaiting_verified_result/);
  s.stages.at(-2).waiting[0].marketId+=' | untrusted';
  assert.doesNotMatch(runSummary(s),/untrusted/);
});

test('the independent check is read-only, recognizes earlier rosters, and surfaces a hold after eight hours',async()=>{
  const s=scenario();
  const r=await s.read();
  assert.equal(r.ready,false);assert.equal(r.started,1);assert.deepEqual(s.calls,[]);
  assert.deepEqual(s.reads,[day,prior].map(d=>({d,method:'GET',qa:'1'})));
  assert.deepEqual(r.reports[0].pending,[{who:'alex',marketId:'pm:123',overdue:true,reason:'contract_not_resolved'}]);
  assert.equal(r.reports[1].accounts,3);
  const pending=s.current.accounts[0];
  for(const p of [...pending.fills,...pending.holdings])p.startsAt='2026-12-23T06:00Z';
  assert.equal((await s.read()).ready,true);
  for(const p of [...pending.fills,...pending.holdings])p.startsAt='2026-12-23T03:00Z';
  const live=await s.read();
  assert.equal(live.ready,true);assert.equal(live.started,1);
  s.current.accounts.pop();
  assert.deepEqual((await s.read()).reports[0].issues,[{who:'dot',code:'host_account_missing'}]);
});

test('the signed scan selects only an account and proves its payout through independent public readback',async()=>{
  const s=scenario();await s.run();
  assert.deepEqual(s.calls,[{action:'pending-hosts',day},{action:'settle-hosts',day,bookDay:day,who:'alex'}]);
  assert.equal(s.stages.at(-1).status,'checked');
  assert.equal(s.stages.at(-2).graded,1);assert.equal(s.stages.at(-2).settled,1);
  assert.match(runSummary(s),/1 newly settled/);
  assert.equal((await s.read()).ready,true);
});

test('lost acknowledgement, invisible settlement or duplicate receipt never replays a write',async()=>{
  for(const mode of ['lost','invisible','duplicate']){
    const s=scenario(),normal=s.settle;
    s.settle=()=>{
      const r=normal();
      if(mode==='lost')throw Object.assign(Error('private transport text'),{code:'unknown_ack'});
      if(mode==='invisible')s.current.accounts[0]=book('pending');
      if(mode==='duplicate'){r.checked=2;r.receipts.push(r.receipts[0]);}
      return r;
    };
    await s.run();
    assert.equal(s.calls.filter(x=>x.action==='settle-hosts').length,1);
    assert.equal(s.stages.at(-1).status,'error');
    assert.ok(s.reads.some(r=>r.d===day));
    assert.doesNotMatch(runSummary(s),/private transport text/);
  }
});

test('pending contracts stay open, while invalid queues and missing accounts fail visibly',async()=>{
  const s=scenario();
  s.settle=()=>({ok:true,day,who:'alex',checked:1,receipts:[]});
  await s.run();assert.equal(s.stages.at(-1).status,'blocked');assert.match(runSummary(s),/alex pm:123 contract_not_resolved/);
  const invalid=scenario();invalid.due.who='astra';
  await assert.rejects(invalid.run(),/invalid_host_queue/);
  const missing=scenario();missing.books.pop();
  await missing.run();assert.match(runSummary(missing),/host_queue_incomplete/);
});
