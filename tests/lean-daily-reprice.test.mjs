import test from 'node:test';
import assert from 'node:assert/strict';
import {LEAN_DAILY_SCOPE} from '../lib/lean-daily-scope.mjs';
import {repriceLeanEdition} from '../lib/lean-daily-reprice.mjs';
const now=Date.parse('2026-12-07T15:00:00Z'),stamp=ms=>new Date(now+ms).toISOString();
const q={tokenId:'11',marketId:'m1',eventId:'e1',league:'nfl',kind:'Teams',sportsMarketType:'moneyline',question:'Away at Home',outcome:'Away',startsAt:stamp(7200000),rules:'Official final including OT',resolutionSource:'source',fee:{rate:.05,exponent:1}};
const book=(p=.35,n=10000)=>({asset_id:'11',timestamp:String(now-100),asks:[{price:String(p),size:String(n)}],bids:[{price:'.34',size:'100'}],min_order_size:'5'});
const fixtures=()=>({edition:{id:'e',scopeVersion:LEAN_DAILY_SCOPE,state:'published',bankroll:250,expiresAt:stamp(86400000),snapshot:{results:['dot','grok','muse','claude','neon'].map(id=>({id,status:'complete',selectionConfirmed:true,ballot:id==='dot'?{decision:'allocate',plays:[{tokenId:'11',quote:q,probability:.54,stake:25}]}:{decision:'pass',plays:[]}}))}},bankroll:100,clock:()=>now});
const live=(raw=book(),quote=q)=>({quote,book:raw,open:true,observedAt:stamp(-100)});
test('reprice uses a single deduped read and keeps each Anchor’s cash separate',async()=>{
 const args=fixtures();let reads=0;
 const result=await repriceLeanEdition({...args,getQuotes:async ids=>{reads++;assert.deepEqual(ids,['11']);return [live()]}});
 assert.equal(reads,1);assert.equal(result.plans.length,5);
 assert.equal(result.plans[0].spent,10);assert.equal(result.plans[0].cash,90);
 assert.equal(result.plans[1].cash,100);assert.equal(result.plans[1].state,'hold_cash');
 assert.ok(result.plans[0].plays[0].fill.fees>0);
});
test('losing the edge, thin depth, stale/closed/changed or duplicate contracts never get a fill',async()=>{
 const args=fixtures();
 for(const [input,code] of [
  [[live(book(.56))],'edge_gone'],[[live(book(.35,1))],'insufficient_depth_or_size'],
  [[live(book(),{...q,rules:'different'})],'price_unavailable'],[[{...live(),open:false}],'price_unavailable'],
  [[{...live(),observedAt:stamp(-30001)}],'price_unavailable'],[[live(),live()],'price_unavailable'],
 ]){
  const result=await repriceLeanEdition({...args,getQuotes:async()=>input});
  assert.equal(result.plans[0].spent,0);assert.equal(result.plans[0].cash,100);
  assert.equal(result.plans[0].excluded[0].code,code);
 }
});
test('quote timeout completes without guessing a fill, expired edition never reads',async()=>{
 const args=fixtures();let reads=0,aborted=false;
 const getQuotes=async(ids,signal)=>{reads++;signal.addEventListener('abort',()=>aborted=true);return new Promise(()=>{})};
 const result=await repriceLeanEdition({...args,getQuotes,timeoutMs:10});
 assert.equal(result.plans[0].state,'quotes_unavailable');assert.ok(aborted);
 assert.equal((await repriceLeanEdition({...args,edition:{...args.edition,expiresAt:stamp(-1)},getQuotes})).state,'unavailable');
 assert.equal(reads,1);
});

test('required paper picks survive negative or unknown projection but not a stale price or a different selection',async()=>{
 const args=fixtures(),r=args.edition.snapshot.results[1];
 r.ballot.bestPick={tokenId:'11',quote:q,probability:.4};
 r.paperEntry={kind:'required_paper_bet',recommendation:false,tokenId:'11',quote:q,probability:.4,stake:2};
 const run=await repriceLeanEdition({...args,getQuotes:async()=>[live(book(.56))]});
 assert.equal(run.plans[0].plays.length,0);
 assert.equal(run.plans[1].plays[0].kind,'required_paper_bet');
 assert.ok(run.plans[1].plays[0].expectedRoi<0);
 assert.ok(run.plans[1].cash<100);
 const held=await repriceLeanEdition({...args,getQuotes:async()=>[{...live(),observedAt:stamp(-31000)}]});
 assert.equal(held.plans[1].state,'quotes_unavailable');
 r.ballot.bestPick.probability=r.paperEntry.probability=null;
 const unknown=await repriceLeanEdition({...args,getQuotes:async()=>[live()]});
 assert.equal(unknown.plans[1].plays[0].expectedRoi,null);
 assert.equal(unknown.plans[1].expectedProfit,null);
 r.paperEntry.quote={...q,question:'Wrong match'};
 assert.equal((await repriceLeanEdition({...args,getQuotes:async()=>assert.fail('invalid edition fetched quotes')})).code,'invalid_edition');
});
