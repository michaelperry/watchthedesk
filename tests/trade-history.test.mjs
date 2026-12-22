import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {tradeHistory} from '../worker/trade-history.mjs';

const url='https://example.org/api/desk-autopilot/trade-history';
const now=Date.parse('2026-12-18T07:30:00Z'); // still Dec 17 in Los Angeles
function setup(t){
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  db.exec(`CREATE TABLE desk_trade_books(day TEXT PRIMARY KEY,snapshot TEXT);
    CREATE TABLE desk_auto_jobs(job_key TEXT PRIMARY KEY,day TEXT,kind TEXT,state TEXT,result TEXT);`);
  const env={DB:{prepare(sql){
    assert.match(sql,/^SELECT /);
    return {bind:(...args)=>({all:async()=>({results:db.prepare(sql).all(...args)})})};
  }}};
  function insert(day,edit=()=>{},state='published'){
    const publishedAt=day+'T15:00:00.000Z';
    const edition={day,bankroll:100,publishedAt,model:'gpt-6.3-astra',
      positions:[{marketId:'a',stake:60},{marketId:'b',stake:40}],tokenId:'private'};
    const snapshot={version:1,day,bankroll:100,publishedAt,asOf:day+'T16:00:00.000Z',initialCount:2,
      cash:0,realizedPnl:0,equity:null,positions:edition.positions.map(({marketId,stake},index)=>
        ({index,marketId,status:'open',costBasis:stake})),
      events:edition.positions.map(({marketId,stake},index)=>({type:'OPEN',id:day+'-'+(index+1),
        index,marketId,amount:stake,at:publishedAt})),scanPool:[{tokenId:'private'}]};
    edit(snapshot,edition);
    db.prepare('INSERT INTO desk_trade_books VALUES(?,?)').run(day,JSON.stringify(snapshot));
    db.prepare('INSERT INTO desk_auto_jobs VALUES(?,?,?,?,?)').run('astra:'+day,day,'astra',state,JSON.stringify(edition));
  }
  return {db,insert,read:(time=now)=>tradeHistory(new Request(url),env,time)};
}
test('only seven Pacific dates, newest first, across the spring and fall clock changes',async t=>{
  const {insert,read}=setup(t);
  for(const [date,clock] of [['2026-03-09','2026-03-09T07:15:00Z'],['2026-11-02','2026-11-03T07:45:00Z']]){
    const days=Array.from({length:9},(_,i)=>new Date(Date.parse(date)+(1-i)*86400000).toISOString().slice(0,10));
    for(const day of days)insert(day);
    const res=await read(Date.parse(clock));
    assert.equal(res.status,200);
    assert.match(res.headers.get('cache-control'),/no-store/);
    assert.deepEqual((await res.json()).days.map(x=>x.day),days.slice(date==='2026-03-09'?2:1,8));
  }
});
test('keeps open slates and later settlements separate, counts sales and buys but not settlements',async t=>{
  const {insert,read}=setup(t);
  insert('2026-12-18');
  insert('2026-12-17');
  insert('2026-12-16',s=>{
    s.asOf='2026-12-17T20:00:00.000Z';
    s.cash=41;s.realizedPnl=-59;
    s.positions[0].status='settled';s.positions[1].status='sold';
    s.events.push({type:'SELL',index:1,marketId:'b',id:s.day+'-3',amount:41,pnl:1,at:s.asOf},
      {type:'SETTLE',index:0,marketId:'a',id:s.day+'-4',amount:0,pnl:-60,at:s.asOf});
  });
  insert('2026-12-15',(s,e)=>{
    e.positions=[];e.decision='pass';
    Object.assign(s,{initialCount:0,cash:100,events:[],positions:[]});
  });
  insert('2026-12-14',(s,e)=>{
    e.positions=[];e.decision='pass';
    Object.assign(s,{initialCount:0,cash:75,positions:[{index:0,status:'open',marketId:'c',costBasis:25}],
      events:[{type:'BUY',index:0,marketId:'c',id:s.day+'-1',amount:25,at:s.asOf}]});
  });
  assert.deepEqual(await (await read()).json(),{days:[
    {day:'2026-12-17',bankroll:100,cash:0,openCost:100,realizedPnl:0,openCount:2,tradeCount:2,asOf:'2026-12-17T16:00:00.000Z'},
    {day:'2026-12-16',bankroll:100,cash:41,openCost:0,realizedPnl:-59,openCount:0,tradeCount:3,asOf:'2026-12-17T20:00:00.000Z'},
    {day:'2026-12-15',bankroll:100,cash:100,openCost:0,realizedPnl:0,openCount:0,tradeCount:0,asOf:'2026-12-15T16:00:00.000Z'},
    {day:'2026-12-14',bankroll:100,cash:75,openCost:25,realizedPnl:0,openCount:1,tradeCount:1,asOf:'2026-12-14T16:00:00.000Z'}]});
});
test('malformed, unpublished, future and unreconciled books do not spoil the other days',async t=>{
  const {insert,read,db}=setup(t);
  insert('2026-12-17',s=>s.cash=7);
  insert('2026-12-16',s=>s.events[0].amount=99);
  insert('2026-12-15',s=>s.asOf='2027-01-01T00:00:00.000Z');
  insert('2026-12-14',(_,e)=>e.day='2026-12-13');
  insert('2026-12-13',undefined,'failed');
  insert('2026-12-12');db.exec("UPDATE desk_trade_books SET snapshot='{' WHERE day='2026-12-12'");
  insert('2026-12-11');
  assert.deepEqual((await (await read()).json()).days.map(d=>d.day),['2026-12-11']);
});
test('distinguishes an empty history from a read failure and rejects writes before touching storage',async t=>{
  const {read}=setup(t);
  assert.deepEqual(await (await read()).json(),{days:[]});
  assert.equal((await tradeHistory(new Request(url),{},now)).status,503);
  assert.equal((await tradeHistory(new Request(url,{method:'POST'}),{},now)).status,405);
});
