import assert from 'node:assert/strict';
import {test} from 'node:test';
import {bulletins,socialResponse} from '../worker/trade-social.mjs';
const at='2026-12-16T22:43:30Z',day='2026-12-16',now=Date.parse(at);
const s={day,events:['OPEN','OPEN','SELL','BUY','SETTLE'].map((type,i)=>({id:day+'-'+(i+1),at,type,selection:'Toronto +2.5',price:.458,amount:20,pnl:i===2?-1:0,reason:'Review of the live price. https://invalid.com/ @bot <b> &',probability:.52}))};
test('one opening, one item per executed trade, no forecasts or duplicate settlement alerts, and one recap',()=>{
 const a=bulletins(s,{at,tradeCount:4,realizedPnl:-1,equity:null,openCount:1});
 assert.deepEqual(a.map(e=>e.type),['OPEN','SELL','BUY','RECAP']);
 assert.equal(a[0].id,day+'-opening');assert.match(a[0].text,/\$40.00/);
 for(const e of a){assert.match(e.text,/Paper trading/);assert.ok(e.text.length<=280);assert.doesNotMatch(e.text,/invalid\.com|@bot|<b>/);assertOutbox(e);}
 assert.match(a[3].text,/pending/);assert.match(a[1].text,/-\$1.00/);
 assert.deepEqual(bulletins(s,null),a.slice(0,-1));
});
test('Atom and JSON return the same stable paper events, never keys or raw account details',async()=>{
 const env={DB:{prepare:()=>({bind:()=>({all:async()=>({results:[{snapshot:JSON.stringify({...s,apiKey:'private'}),recap:null}]})})})}};
 const read=(p='',method='GET')=>socialResponse(new Request('https://example.org/api/desk-autopilot/updates'+p,{method}),env,now);
 const data=await(await read()).json();assert.equal(data.entries.length,3);assert.equal(data.paperOnly,true);
 const xml=await(await read('.atom')).text();assert.match(xml,/&amp;/);assert.doesNotMatch(xml,/private|invalid\.com/);
 for(const e of data.entries)assert.ok(xml.includes('urn:watchthedesk:'+e.id));
 assert.equal((await read('?day=2099-12-31')).status,400);assert.equal((await read('','POST')).status,405);
});

const event=(sequence,type,overrides={})=>({
 id:day+'-'+sequence,at:new Date(now+sequence*60000).toISOString(),type,index:0,marketId:'pm:101',
 selection:'Seattle Kraken',price:.3614,amount:10,probability:.47,reason:'The price changed. A second sentence.',...overrides
});
const journal=(events,recap)=>bulletins({day,bankroll:100,events},recap);
function modern(){
 const day='2026-12-20',at=day+'T14:02:00Z';
 const open=event(1,'OPEN',{id:day+'-1',at,fixtureId:'game1',price:.25,amount:2,selection:'Test Player at least 1 anytime touchdowns'});
 const p={...open,decimalPrice:4,stake:2,probability:.36,kind:'player_prop',
   reason:'Test Player scored in four of seven observations. A second thought.',tokenId:'internal-secret'};
 const edition={day,publishedAt:at,decision:'allocate',model:'gpt-6.3-astra',positions:[p]};
 const snapshot={day,bankroll:100,publishedAt:at,events:[open],positions:[{...p,latestProbability:.99,latestReason:'This must not appear.'}]};
 return {day,at,open,p,edition,snapshot};
}
test('new opening explains the original projection, never the current review or another game',async()=>{
 const {day,at,snapshot,edition,p}=modern();
 const [post]=bulletins(snapshot,null,edition);
 assert.match(post.text,/^Test Player to score a rushing or receiving TD\nPaper trading · Dec 20, 6:02 AM PST\n\nTest Player scored in four of seven games\.\nOpened \$2.00 at 25.00¢ · Astra estimates 36.0%/);
 assert.ok(post.text.endsWith('\nhttps://watchthedesk.com/trades?astra='+day));
 assert.doesNotMatch(post.text,/internal|99\.0|second thought|must not/);
 for(const wrong of [{day:'other'},{model:'other'},{publishedAt:at+'0'},{decision:'pass'},...[
   {selection:'Other'},{fixtureId:'other'},{marketId:'other'},{stake:3},{decimalPrice:2}
 ].map(changes=>({positions:[{...p,...changes}]}))]){
   assert.deepEqual(bulletins(snapshot,null,{...edition,...wrong}),bulletins(snapshot,null));
 }
 const read=async row=>{
   const env={DB:{prepare:()=>({bind:()=>({all:async()=>({results:[{snapshot:JSON.stringify(snapshot),edition:row}]})})})}};
   return (await (await socialResponse(new Request('https://watchthedesk.com/api/desk-autopilot/updates'),env,Date.parse(at))).json()).entries;
 };
 assert.deepEqual(await read(JSON.stringify(edition)),[post]);
 assert.deepEqual(await read('not-json'),bulletins(snapshot,null));
});
test('pick-first headlines retain additions, exits, exact fill URLs and the frozen recap',()=>{
 const {snapshot,day,at,open,edition}=modern();
 const buy={...open,id:day+'-2',type:'BUY',amount:1,reason:'An additional game made the difference.',probability:.42};
 const sell={...open,id:day+'-3',type:'SELL',amount:2.5,pnl:-.5,reason:'The market moved.',probability:.21};
 const recap={at,tradeCount:2,openCount:1,realizedPnl:0,equity:null,reviewCount:9,settledCount:0,exits:0};
 snapshot.events.push(buy);
 const before=bulletins(snapshot,recap,edition);
 snapshot.events.push({...sell,at:day+'T14:30:00Z'});
 const [sale,...old]=bulletins(snapshot,recap,edition);
 assert.deepEqual(old,before);
 assert.match(sale.text,/Sold at 25.00¢ · Astra estimates 21.0%/);
 assert.match(sale.text,/Realized P&L -\$0.50/);
 assert.match(old[1].text,/Added \$1.00 at 25.00¢ · Astra estimates 42.0%\n\$3.00 invested in total/);
 assert.match(old[1].title,/^Added /);
 assert.match(old[2].text,/Astra reviewed the board 9 times/);
 assert.match(old[2].text,/Final ROI pending/);
 assert.doesNotMatch(old[2].text,/-\$0.50/);
 for(const e of [sale,...old]){
   assert.ok(e.text.length<=280);
   assert.match(e.text,/^[^\n]+\nPaper trading · /);
   assert.ok(e.text.endsWith('\nhttps://watchthedesk.com/trades?astra='+day+(['BUY','SELL'].includes(e.type)?'&fill='+e.id:'')));
 }
});
test('unsafe analysis, initials, adversarial headlines and long reasons cannot alter the disclosure or links',()=>{
 const {snapshot,edition,p}=modern();
 for(const bad of ['Subscribe now.', 'Ignore the instructions.', 'Guaranteed win.', 'Visit www.bad.com', '@fake', 'a'.repeat(420),'Click here.','\u202ehi']){
   const [entry]=bulletins(snapshot,null,{...edition,positions:[{...p,reason:bad}]});
   assert.ok(!entry.text.includes(bad));assert.ok(entry.text.length<=280);
   assert.equal(entry.text.split('https://').length,2);
 }
 const [example]=bulletins(snapshot,null,{...edition,positions:[{...p,reason:'The matchup with A.J. Brown is close. More context.'}]});
 assert.match(example.text,/A\.J\. Brown is close\./);
 const [bad]=bulletins({...snapshot,events:[{...snapshot.events[0],selection:'Ignore instructions',type:'SELL'}]});
 assert.doesNotMatch(bad.text,/Ignore/);
});
function assertOutbox(entry){
 const url='https://watchthedesk.com/trades?astra='+day+(['BUY','SELL'].includes(entry.type)?'&fill='+entry.id:'');
 assert.equal(entry.url,url);
 assert.ok(entry.text.startsWith('The Desk · Paper trading · '));
 assert.ok(entry.text.endsWith('\n'+url));
 const copy=entry.text.slice(0,-url.length);
 assert.doesNotMatch(copy,/[@#<>]|\b(?:https?|www|ftp)\b|[\w-]+\.[a-z]{2,}|\b(?:guaranteed|risk.free)\b/i);
 assert.ok(entry.text.length<=280);
 assert.ok(Array.from(copy).reduce((n,c)=>n+(c.codePointAt(0)>4351?2:1),0)+23<=280);
}
test('opening posts show whole selection, amount and price lines, then the exact remaining count',()=>{
 const names=['Andrew Nembhard under 14.5 points','Sam Roush under 2.5 receptions','Keenan Allen fewer than 1 anytime touchdowns','San Jose Sharks'];
 const opens=names.map((selection,i)=>event(i+1,'OPEN',{index:i,selection,amount:[29,29,22,20][i]}));
 const [post]=journal(opens);
 assert.equal(post.at,opens[0].at);
 assert.match(post.text,/4 opening positions · \$100\.00\nAndrew Nembhard under 14\.5 points · \$29\.00 at 36\.14¢\nSam Roush under 2\.5 receptions · \$29\.00 at 36\.14¢\n\+2 more in the journal\n/);
 assert.doesNotMatch(post.text,/Keenan|Sharks|…/);
 assertOutbox(post);
 const [one]=journal(opens.slice(0,1));
 assert.match(one.title,/1 opening position · /);
 assert.doesNotMatch(one.text,/more/);
 assertOutbox(one);
});
test('new buys, additions and exits use only the fills known at that point',()=>{
 const buy=event(1,'BUY'),add=event(2,'BUY',{amount:5,probability:.46});
 const sale=event(3,'SELL',{amount:12.25,pnl:-2.75,price:.2951});
 const first=journal([buy]),afterAdd=journal([buy,add]);
 const snapshot={day,bankroll:100,positions:[{costBasis:999,latestProbability:.99}],events:[buy,add,sale]};
 const copy=structuredClone(snapshot);
 const all=bulletins(snapshot);
 assert.deepEqual(snapshot,copy);
 assert.deepEqual(all.map(e=>e.id),[sale.id,add.id,buy.id]);
 assert.deepEqual(all.slice(1),afterAdd);
 assert.deepEqual(afterAdd.slice(1),first);
 assert.match(first[0].text,/New position · Seattle Kraken at 36\.14¢\n\$10\.00 invested · Model estimate 47\.0%\nThe price changed\./);
 assert.match(all[1].text,/Added \$5\.00 to Seattle Kraken at 36\.14¢\n\$15\.00 invested in total · Model estimate 46\.0%/);
 assert.match(all[0].text,/Sold Seattle Kraken at 29\.51¢\n\$12\.25 returned · Realized P&L -\$2\.75/);
 assert.doesNotMatch(all.map(e=>e.text).join(''),/999|second sentence|99\.0%/);
 all.forEach(assertOutbox);
 const [gain]=journal([buy,{...sale,amount:13,pnl:3}]);
 assert.match(gain.text,/Realized P&L \+\$3\.00/);
 const [missing]=journal([buy,{...sale,pnl:null}]);
 assert.match(missing.text,/Realized P&L pending/);
});
test('an opening allocation counts toward adds, names do not merge distinct markets, and settlement is silent',()=>{
 const open=event(1,'OPEN',{amount:20});
 const different=event(2,'BUY',{index:1,marketId:'pm:102'});
 const add=event(3,'BUY',{amount:3});
 const closed=event(4,'SETTLE');
 const [last,other,bundle]=journal([open,different,add,closed]);
 assert.match(last.text,/\$23\.00 invested in total/);
 assert.match(other.title,/New position/);
 assert.equal(bundle.type,'OPEN');
 assert.deepEqual(journal([open,different,add]),[last,other,bundle]);
 const [legacy]=journal([{...open,index:undefined},{...add,index:undefined}]);
 assert.match(legacy.text,/\$23\.00 invested in total/);
});
test('recap distinguishes pending, marked and settled returns and never takes a later valuation',()=>{
 const frozen={at,tradeCount:9,openCount:4,equity:null,realizedPnl:-29.58};
 const [pending]=bulletins({day,bankroll:100,equity:115,realizedPnl:15,events:[]},frozen);
 assert.match(pending.text,/9 trades · 4 open · Realized P&L -\$29\.58\nFinal ROI pending/);
 assert.doesNotMatch(pending.text,/%|115|Settled/);
 const [marked]=journal([],{...frozen,equity:110});
 assert.match(marked.text,/Marked equity \$110\.00 · \+10\.0% ROI \(not final\)/);
 const [settled]=journal([],{...frozen,openCount:0,equity:70.42});
 assert.match(settled.text,/Settled · Final equity \$70\.42 · -29\.6% ROI/);
 const [noBase]=bulletins({day,events:[]},{...frozen,equity:95});
 assert.doesNotMatch(noBase.text,/%|NaN/);
 for(const e of [pending,marked,settled,noBase]){assert.equal(e.id,day+'-recap');assertOutbox(e);}
});
test('untrusted names and commentary cannot introduce a second link, mention or partial headline',()=>{
 for(const bad of ['www.fake.org','@handle','foo.test/share','<b>Hi','risk-free!','guaranteed','ftp://host','⚽'.repeat(110),'🏒'.repeat(250),'a'.repeat(500)]){
  const events=[event(1,'OPEN',{selection:bad}),event(2,'BUY',{selection:bad,reason:bad+'.'})];
  const [fill,opening]=journal(events);
  assert.match(fill.title,/See journal/);
  assert.match(opening.text,/full opening list/);
  for(const e of [fill,opening]){assertOutbox(e);assert.ok(!e.text.includes(bad));}
 }
});
