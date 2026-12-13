import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../public/desk-daily.js',import.meta.url),'utf8'),index=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const IDS=['dot','grok','muse','claude','neon'],DATE='2026-12-07',CAPTURE='2026-12-07T14:00:00Z';
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.attributes={};this.dataset={};this.className='';this._text='';this.checked=false;this.value='';this.style={setProperty(){}};this.classList={add:name=>{this.className+=' '+name;}};}
 set textContent(value){this._text=String(value??'');this.children=[];}get textContent(){return this._text+this.children.map(node=>node.textContent??String(node)).join(' ');}
 set innerHTML(value){assert.fail('Untrusted report HTML must never be parsed: '+value);}append(...nodes){this.children.push(...nodes);}replaceChildren(...nodes){this._text='';this.children=[...nodes];}
 addEventListener(name,fn){this.handlers[name]=fn;}setAttribute(name,value){this.attributes[name]=String(value);}querySelector(selector){return descendants(this).find(node=>selector.startsWith('.')?node.className.split(' ').includes(selector.slice(1)):selector.startsWith('#')?node.id===selector.slice(1):node.tagName===selector)||null;}
}
const descendants=node=>node.children.flatMap(child=>typeof child==='object'?[child,...descendants(child)]:[]),byClass=(root,name)=>descendants(root).filter(node=>node.className.split(' ').includes(name)),byId=(root,id)=>descendants(root).find(node=>node.id===id),byText=(root,label)=>descendants(root).find(node=>node.tagName==='button'&&node.textContent===label),flush=()=>new Promise(resolve=>setImmediate(resolve));
function snapshot({bankroll=250}={}){return {id:'daily-run',createdAt:CAPTURE,status:'completed',options:{stake:bankroll},packet:{coverage:{modelReviewMode:'global-ballot-v1',eligibleMarkets:6300,quoteAttemptedMarkets:6300,modelSuppliedMarkets:6142,allInputProvided:true,byType:{Teams:{modelSupplied:3000},'Player props':{modelSupplied:3142}}}},results:IDS.map(id=>({id,status:'complete',globalReview:true,selectionConfirmed:true,receipt:{requestedModel:id+'-model',servedModel:id+'-model',responseId:'response-'+id,sentAt:CAPTURE,receivedAt:'2026-12-07T14:05:00Z',usage:{input_tokens:500,output_tokens:50}},ballot:{decision:'pass',reason:'The best candidate has too much lineup uncertainty to fund.',risk:'Participation is unconfirmed.',plays:[],bestPick:{tokenId:'one',probability:null,reason:'Best available, but the evidence does not establish an edge.',sources:['https://www.espn.com/nfl/game/_/gameId/123'],quote:{question:'Home vs Away',outcome:'Home',url:'https://polymarket.com/event/unit',book:{ask:.4}}}}}))};}
function edition(run=snapshot(),date=DATE){return {id:'edition-'+date,date,capturedAt:CAPTURE,publishedAt:'2026-12-07T14:10:00Z',scopeLabel:'All open sports contracts',snapshot:run,snapshotHash:'captured-hash'};}
const wrapper=value=>({today:DATE,selectedDate:DATE,timezone:'America/Los_Angeles',bankroll:250,state:'published',edition:edition(),...value});
const deliveryStatus=value=>({plan:{id:'daily-email',amount:1000,currency:'usd',interval:'month',label:'$10/month'},capabilities:{email:false,checkout:false,sms:false},sms:{available:false,interestOnly:true},member:null,csrfToken:null,...value});
async function mounted({daily=wrapper(),delivery=deliveryStatus(),search='',respond,clipboardDenied=false}={}){
 const root=new Element('section');root.id='simulator';let url=new URL('https://watchthedesk.com/'+search+'#simulator');const calls=[],navigations=[],copied=[],timers=new Map(),timerDelays=[];let timerId=0;
 const location={get href(){return url.href},get search(){return url.search},assign:value=>navigations.push(value)},history={replaceState:(state,title,value)=>{url=new URL(value,url);},pushState:(state,title,value)=>{url=new URL(value,url);}},window={location,history,addEventListener(){}};
 const get=async(path,init={})=>{calls.push({path,method:init.method||'GET',init});let data=respond?await respond(path,init):undefined;if(data===undefined)data=path.startsWith('/api/desk-daily/latest')?daily:path==='/api/desk-daily/archive'?{dates:[{date:DATE},{date:'2026-12-06'}]}:path==='/api/desk-delivery/status'?delivery:assert.fail('Unexpected request: '+path);return {ok:data?.__error!==true,json:async()=>data};};
 runInNewContext(source,{window,location,navigator:{clipboard:{writeText:async value=>{if(clipboardDenied)throw Error('Permission denied');copied.push(value);}}},document:{readyState:'complete',getElementById:id=>id===root.id?root:null,createElement:tag=>new Element(tag)},fetch:get,URL,URLSearchParams,Intl,Date,AbortController,setTimeout:(fn,ms)=>{const id=++timerId;timerDelays.push(ms);timers.set(id,{fn,ms});return id;},clearTimeout:id=>timers.delete(id)});
 await flush();await flush();return {root,window,location,calls,navigations,copied,timers,timerDelays};
}
test('the real simulator root mounts the daily view once, shows five validated cards, and never starts visitor analysis',async()=>{
 const ui=await mounted();assert.equal(ui.root.dataset.dailyMounted,'1');assert.equal(byClass(ui.root,'dd-card').length,5);assert.equal(byClass(ui.root,'dd-card-state').filter(node=>node.textContent.includes('Held cash')).length,5);assert.match(ui.root.textContent,/\$250.*paper bankroll per Anchor/);assert.match(ui.root.textContent,/6,142/);assert.match(ui.root.textContent,/Monday, December 7/);assert.equal(byClass(ui.root,'dd-disclosure').length,2);assert.match(ui.root.textContent,/Why Claude held cash/);assert.ok(ui.calls.every(call=>call.method==='GET'));assert.ok(!ui.calls.some(call=>/^\/api\/desk-scenario/.test(call.path)));assert.ok(!descendants(ui.root).some(node=>node.tagName==='button'&&/Simulate|Run free|Retry|invite/i.test(node.textContent)));
 const before=ui.calls.length;ui.window.deskScenario.mount(ui.root);await flush();assert.equal(ui.calls.length,before);assert.ok(index.includes('desk-daily.js'));assert.ok(index.includes('desk-daily.css'));assert.ok(!/src="\.\/desk-scenario(?:-notifications)?\.js/.test(index));
});
test('portfolio ROI uses fee-inclusive captured spend and does not turn historical win rates or PASS into bet ROI',async()=>{
 const ui=await mounted(),ballot={plays:[{stake:99,probability:.8,fill:{shares:50,spent:25.5}}]};const returns=ui.window.deskDaily.planReturns(ballot,250);assert.equal(returns.spent,25.5);assert.equal(returns.cash,224.5);assert.equal(returns.expectedProfit,14.5);assert.equal(returns.betRoi,14.5/25.5);assert.equal(returns.bankrollRoi,14.5/250);assert.equal(ui.window.deskDaily.planReturns({plays:[]},250).betRoi,null);assert.equal(ui.window.deskDaily.planReturns({plays:[{fill:{shares:50,spent:300},probability:.8}]},250),null);
 const run=snapshot(),pick=run.results[0].ballot.bestPick;pick.probability=.8;run.results[0].ballot={...run.results[0].ballot,decision:'allocate',plays:[{...ballot.plays[0],quote:pick.quote,reason:'Estimated edge.',sources:pick.sources}]};const view=await mounted({daily:wrapper({edition:edition(run)})});const card=byClass(view.root,'dd-card')[0];assert.match(card.textContent,/\$25\.50/);assert.match(card.textContent,/\$224\.50/);assert.match(card.textContent,/\+56\.9%/);assert.match(card.textContent,/\+\$14\.50/);assert.match(card.textContent,/\+5\.8% of \$250\.00 bankroll/);assert.match(card.textContent,/\+56\.9% on \$25\.50 staked/);
});
test('unconfirmed selections and missing receipts withhold predictions while source text stays inert',async()=>{
 const run=snapshot();run.results[0].selectionConfirmed=false;run.results[0].ballot.bestPick.quote.outcome='Hidden probability';run.results[1].receipt.servedModel='wrong-model';run.results[2].receipt=null;run.results[3].ballot.reason='<img src=x onerror=alert(1)>';run.results[3].ballot.bestPick.quote.url='javascript:alert(1)';run.results[3].ballot.bestPick.sources=['javascript:alert(1)'];const ui=await mounted({daily:wrapper({edition:edition(run)})});assert.match(ui.root.textContent,/2 of 5 Anchors checked in/);assert.ok(!byClass(ui.root,'dd-card')[0].textContent.includes('Hidden probability'));assert.match(ui.root.textContent,/<img src=x onerror=alert\(1\)>/);assert.ok(!descendants(ui.root).some(node=>['img','script'].includes(node.tagName)));assert.ok(!descendants(ui.root).some(node=>node.href?.startsWith('javascript:')));
});
test('Saturday has no daily cards until the visitor explicitly opens the Dec 8 archive',async()=>{
 const today='2026-12-12',prior='2026-12-08',old=edition(snapshot(),prior);
 const ui=await mounted({daily:wrapper({today,selectedDate:today,state:'unavailable',edition:null,latestPublished:old}),respond:path=>{
  if(path==='/api/desk-daily/archive')return {dates:[]};
  if(path==='/api/desk-daily/latest?date='+prior)return wrapper({today,selectedDate:prior,edition:old});
 }});
 const archive=byId(ui.root,'dd-edition-date');
 assert.equal(archive.value,today);assert.ok(archive.children.some(option=>option.value===prior));
 assert.match(ui.root.textContent,/Saturday, December 12.*Not published/);
 assert.equal(byClass(ui.root,'dd-reports')[0].open,false);
 assert.equal(byClass(ui.root,'dd-card').length,0);assert.doesNotMatch(ui.root.textContent,/Held cash|Awaiting edition/);
 assert.ok(byClass(ui.root,'dd-bankroll')[0].hidden);
 archive.value=prior;await archive.handlers.change();await flush();
 assert.match(ui.root.textContent,/Archive · Tuesday, December 8/);assert.equal(byClass(ui.root,'dd-card').length,5);
 assert.equal(byClass(ui.root,'dd-cards')[0].hidden,false);
 archive.value=today;await archive.handlers.change();await flush();
 assert.equal(byClass(ui.root,'dd-card').length,0);assert.ok(ui.calls.every(call=>call.method==='GET'));
});
test('preparing still polls without presenting earlier results as current',async()=>{
 const ui=await mounted({daily:wrapper({state:'preparing',edition:null,latestPublished:edition(snapshot(),'2026-12-06')})});
 assert.ok([...ui.timers.values()].some(timer=>timer.ms===30000));assert.equal(byClass(ui.root,'dd-card').length,0);
});
test('a mismatched daily bankroll is never presented as a validated $250 report',async()=>{
 const ui=await mounted({daily:wrapper({edition:edition(snapshot({bankroll:100}))})});assert.match(ui.root.textContent,/could not be validated for the \$250 bankroll/);assert.equal(byClass(ui.root,'dd-card-state').filter(node=>node.textContent.includes('Validated response')).length,0);
});
test('historical private links stay read-only, preserve their original bankroll and remove the private token from the address',async()=>{
 const run=snapshot({bankroll:100}),ui=await mounted({search:'?report=private-token',respond:async path=>path.startsWith('/api/desk-scenario/report?token=')?run:undefined});assert.match(ui.root.textContent,/Private historical report/);assert.match(byClass(ui.root,'dd-bankroll')[0].textContent,/\$100\.00.*original paper bankroll/);assert.equal(new URL(ui.location.href).searchParams.has('report'),false);assert.equal(byText(ui.root,'Share edition').disabled,true);assert.ok(ui.calls.every(call=>call.method==='GET'));
});
test('unconfigured email and SMS collect only explicit interest and never offer or start payment',async()=>{
 const ui=await mounted({respond:async(path,init)=>path==='/api/desk-delivery/start'?{state:'saved_interest'}:undefined});assert.match(ui.root.textContent,/Email delivery is not open yet/);assert.equal(byText(ui.root,'Subscribe for $10/month'),undefined);let form=byClass(ui.root,'dd-delivery-form')[0],input=byId(ui.root,'dd-delivery-email'),consent=descendants(form).find(node=>node.type==='checkbox');input.value='person@example.com';await form.handlers.submit({preventDefault(){}});assert.equal(ui.calls.filter(call=>call.method==='POST').length,0);consent.checked=true;await form.handlers.submit({preventDefault(){}});assert.deepEqual(JSON.parse(ui.calls.find(call=>call.method==='POST').init.body),{channel:'email',email:'person@example.com',consent:true});assert.match(ui.root.textContent,/no payment was taken/);
 byText(ui.root,'Text interest').handlers.click();form=byClass(ui.root,'dd-delivery-form')[0];byId(ui.root,'dd-delivery-phone').value='+14155550100';descendants(form).find(node=>node.type==='checkbox').checked=true;await form.handlers.submit({preventDefault(){}});assert.match(ui.root.textContent,/SMS delivery is not available/);assert.deepEqual(JSON.parse(ui.calls.filter(call=>call.method==='POST').at(-1).init.body),{channel:'sms',phone:'+14155550100',consent:true});assert.equal(ui.navigations.length,0);assert.ok(!ui.calls.some(call=>call.path.includes('checkout')));
});
test('only a verified member and matching configured plan can explicitly open secure checkout with CSRF',async()=>{
 const status=deliveryStatus({capabilities:{email:true,checkout:true,sms:false},member:{verifiedEmail:true,subscribed:false},csrfToken:'csrf-value'}),ui=await mounted({delivery:status,respond:async path=>path==='/api/desk-delivery/checkout'?{url:'https://checkout.stripe.com/c/pay/unit'}:undefined});assert.equal(ui.calls.filter(call=>call.method==='POST').length,0);await byText(ui.root,'Subscribe for $10/month').handlers.click();const sent=ui.calls.find(call=>call.path==='/api/desk-delivery/checkout');assert.equal(sent.init.headers['X-Desk-CSRF'],'csrf-value');assert.deepEqual(JSON.parse(sent.init.body),{plan:'daily-email'});assert.deepEqual(ui.navigations,['https://checkout.stripe.com/c/pay/unit']);
 const blocked=await mounted({delivery:{...status,plan:{...status.plan,amount:2000}}});assert.equal(byText(blocked.root,'Subscribe for $10/month'),undefined);assert.equal(blocked.calls.filter(call=>call.method==='POST').length,0);
});
test('a payment response cannot navigate the visitor to an untrusted host or claim an active subscription',async()=>{
 const ui=await mounted({delivery:deliveryStatus({capabilities:{email:true,checkout:true},member:{verifiedEmail:true,subscribed:false},csrfToken:'csrf'}),respond:async path=>path==='/api/desk-delivery/checkout'?{url:'https://evil.test/checkout'}:undefined});await byText(ui.root,'Subscribe for $10/month').handlers.click();assert.equal(ui.navigations.length,0);assert.match(ui.root.textContent,/payment link could not be verified/);assert.ok(!ui.root.textContent.includes('Your daily email is active'));
});
test('large daily coverage distinguishes supplied model input from rule-screened unavailable contracts and outcomes',async()=>{
 const run=snapshot();run.packet.coverage={modelReviewMode:'global-ballot-v1',eligibleMarkets:89000,quoteAttemptedMarkets:89000,modelSuppliedMarkets:8000,modelSuppliedOutcomes:16000,ruleAssessedMarkets:81000,ruleAssessedOutcomes:162000,allInputProvided:true,discoveryComplete:true,captureExclusions:{missing_independent_forecast_evidence:80000,insufficient_executable_depth:1000},byType:{Teams:{eligible:3000,modelSupplied:2800,ruleAssessed:200,modelSuppliedOutcomes:5600,ruleAssessedOutcomes:400},'Player props':{eligible:5000,modelSupplied:4200,ruleAssessed:800,modelSuppliedOutcomes:8400,ruleAssessedOutcomes:1600},'Other sports':{eligible:81000,modelSupplied:1000,ruleAssessed:80000,modelSuppliedOutcomes:2000,ruleAssessedOutcomes:160000}}};
 const ui=await mounted({daily:wrapper({edition:edition(run)})}),coverage=byClass(ui.root,'dd-coverage')[0],text=coverage.textContent;
 assert.match(text,/Sports markets found 89,000/);assert.match(text,/Supplied to every Anchor 8,000/);assert.match(text,/Unavailable under checks 81,000/);assert.match(text,/Outcome sides: 16,000 supplied to every Anchor · 162,000 unavailable/);
 assert.match(text,/Player props: 4,200 markets supplied · 800 markets unavailable · 5,000 markets found/);assert.match(text,/Other sports: 1,000 markets supplied · 80,000 markets unavailable/);assert.match(text,/Largest recorded gap: Missing independent forecast evidence: 80,000 markets/);assert.match(text,/Insufficient visible ask depth: 1,000 markets/);
 assert.match(text,/they were not independently forecast by the models/);assert.match(text,/Other leagues, live contracts and futures remain unavailable for a forecast without a matching independent evidence adapter/);assert.ok(!/89,000.*(?:independently forecasted|model-reviewed)/.test(text));assert.ok(ui.calls.every(call=>call.method==='GET'));
});
test('missing coverage counters stay unknown and are never inferred from found or selected markets',async()=>{
 const run=snapshot();run.packet.coverage={eligibleMarkets:1853,quoteAttemptedMarkets:1853,selectedMarkets:225,discoveryComplete:false,byType:{'Player props':{eligible:1853,selected:225}}};
 const ui=await mounted({daily:wrapper({edition:edition(run)})}),text=byClass(ui.root,'dd-coverage')[0].textContent;
 assert.match(text,/Supplied to every Anchor —/);assert.match(text,/Unavailable under checks —/);assert.match(text,/Player props: — markets supplied · — markets unavailable · 1,853 markets found/);assert.match(text,/Discovery pagination was incomplete/);assert.match(text,/No unavailable-market reason counts were recorded/);assert.ok(!text.includes('1,628'));assert.ok(!text.includes('225 markets supplied'));
});
test('capture start and each selected price observation retain their distinct recorded timestamps',async()=>{
 const run=snapshot();run.results[0].ballot.bestPick.quote.book={ask:.4,at:CAPTURE,observedAt:'2026-12-07T14:07:00Z'};run.results[1].ballot.bestPick.quote.book={ask:.4,at:'2026-12-07T14:08:00Z'};
 const ui=await mounted({daily:wrapper({edition:edition(run)})});assert.match(byClass(ui.root,'dd-edition-bar')[0].textContent,/Capture started Dec 7, 6:00 AM PST/);const cards=byClass(ui.root,'dd-card');assert.match(cards[0].textContent,/Price observed Dec 7, 6:07 AM PST/);assert.match(cards[1].textContent,/Price observed Dec 7, 6:08 AM PST/);assert.match(cards[2].textContent,/Price observation time not recorded/);assert.ok(!byClass(ui.root,'dd-edition-bar')[0].textContent.includes('Snapshot '));
});
test('manual verification is public and shareable with its real capture time and explicit exclusion from scheduled mail',async()=>{
 const run=snapshot();run.createdAt='2026-12-07T18:15:31Z';run.options.operatorQA=true;run.options.noDelivery=true;const verification={...edition(run),kind:'verification',capturedAt:run.createdAt,publishedAt:'2026-12-07T18:27:31Z'};
 const ui=await mounted({daily:wrapper({edition:verification})}),bar=byClass(ui.root,'dd-edition-bar')[0];assert.match(bar.textContent,/Manual verification edition/);assert.match(bar.textContent,/Capture started Dec 7, 10:15 AM PST/);assert.match(ui.root.textContent,/5 of 5 Anchors checked in/);assert.match(ui.root.textContent,/not the scheduled 6:00 a\.m\. edition/);assert.match(ui.root.textContent,/This verification report will not be emailed/);assert.match(byId(ui.root,'dd-edition-date').textContent,/Manual verification/);assert.equal(byText(ui.root,'Share edition').disabled,false);await byText(ui.root,'Share edition').handlers.click();assert.equal(new URL(ui.copied[0]).searchParams.get('edition'),DATE);assert.equal(new URL(ui.copied[0]).hash,'#simulator');assert.ok(ui.calls.every(call=>call.method==='GET'));
});

test('sharing remains usable when clipboard access is denied and never carries member query values',async()=>{
 const ui=await mounted({clipboardDenied:true,search:'?member_token=private-key-string&delivery=checkout-return'});await byText(ui.root,'Share edition').handlers.click();const link=descendants(ui.root).find(node=>node.attributes['aria-label']==='Edition link');assert.ok(link);assert.equal(link.readOnly,true);assert.equal(link.value,'https://watchthedesk.com/?edition='+DATE+'#simulator');assert.equal(ui.copied.length,0);assert.match(byClass(ui.root,'dd-share-status')[0].textContent,/Copy this edition link/);assert.ok(!ui.root.textContent.includes('Could not share'));assert.ok(!link.value.includes('private-key-string'));assert.ok(ui.calls.every(call=>call.method==='GET'));
});

test('bounded daily edition shows five actual paper bets without invoking generation or labeling a bet required',async()=>{
 const q={marketId:'m',question:'Houston to cover -10.5',outcome:'Houston -10.5',startsAt:'2026-12-08T23:30:00Z'};
 const lean={kind:'daily',scopeVersion:'desk-lean-daily-v1',date:DATE,bankroll:250,capturedAt:CAPTURE,windowEndsAt:'2026-12-10T14:00:00Z',
  markets:[q],anchors:IDS.map((id,i)=>({id,model:id+'-model',reason:'Independent take',staked:10,cash:240,
   plays:[{...q,spent:10,winProbability:.9,breakEven:.88,expectedRoi:i===0?.0001:.023,...(i===1?{recommendation:false}:{})}]}))};
 const ui=await mounted({daily:wrapper({edition:lean})});
 assert.equal(byClass(ui.root,'dd-card').length,5);
 const text=ui.root.textContent;
 assert.match(text,/1 markets in this 72-hour snapshot/);
 assert.match(text,/90\.0%.*88\.0%/);assert.match(text,/<0\.1% gain/);assert.match(text,/minimum paper contest entry/);
 assert.doesNotMatch(text,/Manual verification|REQUIRED/);
 assert.ok(ui.calls.every(call=>call.method==='GET'));assert.ok(!ui.calls.some(call=>/^\/api\/desk-scenario/.test(call.path)));
});

test('funded picks stay visible while cash holds, unexplained gaps and details remain distinct',async()=>{
 const run=snapshot(),selected=run.results[0].ballot.bestPick;
 run.results[0].ballot={...run.results[0].ballot,decision:'allocate',plays:[{quote:selected.quote,fill:{spent:30,shares:50},probability:.7},{quote:{...selected.quote,outcome:'Second confirmed position'},fill:{spent:10,shares:25},probability:.6}]};
 run.results=run.results.filter(row=>row.id!=='grok');
 const {root,calls}=await mounted({daily:wrapper({edition:edition(run)})});
 const cards=byClass(root,'dd-card'),disclosures=byClass(root,'dd-disclosure');
 assert.match(cards[0].textContent,/2 paper positions.*\$40.00 allocated/);
 assert.match(cards[1].textContent,/Awaiting edition/);
 assert.match(cards[2].textContent,/Held cash.*\$250.00 kept/);
 assert.equal(byClass(cards[0],'dd-allocations').length,1);
 assert.equal(byClass(cards[0],'dd-allocation').length,2);
 const parent=byClass(root,'dd-reports')[0];
 assert.equal(parent.children.indexOf(disclosures[0])>parent.children.indexOf(byClass(root,'dd-cards')[0]),true);
 assert.ok(disclosures.every(node=>node.tagName==='details'&&!node.attributes.open));
 assert.ok(calls.every(call=>call.method==='GET'));
});

test('projected net return sits above positions and reasoning; holds and missing probabilities are not confused',async()=>{
 const run=snapshot(),q=run.results[0].ballot.bestPick.quote;
 for(const [i,p] of [[0,.65],[1,.25],[2,null]]){
  run.results[i].ballot={...run.results[i].ballot,decision:'allocate',plays:[{quote:q,fill:{shares:40,spent:20},probability:p}]};
 }
 const ui=await mounted({daily:wrapper({edition:edition(run)})}),cards=byClass(ui.root,'dd-card');
 const summaries=cards.map(card=>byClass(card,'dd-projected-return')[0]);
 assert.match(summaries[0].textContent,/Projected net return.*\+\$6.00.*\+2.4% of \$250.00 bankroll.*\+30.0% on \$20.00 staked/);
 assert.match(summaries[1].textContent,/-\$10.00.*-4.0% of \$250.00 bankroll.*-50.0% on \$20.00 staked/);
 assert.match(summaries[2].textContent,/Not available.*Not enough data/);
 assert.match(summaries[3].textContent,/\$0.00.*No paper positions/);
 assert.doesNotMatch(summaries[3].textContent,/%/);
 assert.ok(cards[0].children.indexOf(summaries[0])<cards[0].children.indexOf(byClass(cards[0],'dd-allocations')[0]));
 assert.ok(byClass(cards[0],'dd-analysis').every(node=>node.tagName==='details'&&!node.attributes.open));
 assert.ok(ui.calls.every(call=>call.method==='GET'));
});

test('successful sportsbook paper edition shows all five real statuses and uses read-only rendering',async()=>{
 const paper={state:'published',today:DATE,edition:{day:DATE,paperOnly:true,bankroll:250,basis:'sportsbook-moneyline-paper-v1',source:'Fixture provider',
  capturedAt:CAPTURE,publishedAt:CAPTURE,settlement:'Paper only.',marketCount:1,anchors:IDS.map((anchor,i)=>({anchor,model:anchor+'-fixture',decision:i?'pass':'allocate',reason:'Original forecast.',staked:i?0:25,cash:i?250:225,
   expectedProfit:i?0:5,expectedRoi:i?null:.2,plays:i?[]:[{team:'Verified sample side',stake:25,profitIfRight:25,modelWinProbability:.6,breakEven:.5,sourceSeenAt:CAPTURE,decimalOdds:2}]}))}};
 const ui=await mounted({respond:async path=>path==='/api/desk-paper/v1/latest'?paper:undefined});
 assert.equal(byClass(ui.root,'dd-card').length,5);
 assert.match(ui.root.textContent,/All five Anchors checked in/);assert.match(ui.root.textContent,/Profit if right.*\$25\.00/);
 assert.match(ui.root.textContent,/Why Grok passed/);assert.ok(ui.calls.every(c=>c.method==='GET'));
 assert.ok(!ui.calls.some(c=>c.path.startsWith('/api/desk-daily/latest')));
 const partial={...paper,edition:{...paper.edition,anchors:paper.edition.anchors.slice(0,4)}};
 const reject=await mounted({respond:async path=>path==='/api/desk-paper/v1/latest'?partial:undefined});
 assert.doesNotMatch(reject.root.textContent,/SPORTSBOOK PAPER EDITION/);
});

test('solo Astra paper preview is discoverable without changing the five-Anchor edition',async()=>{
 const ui=await mounted();
 const link=descendants(ui.root).find(node=>node.href==='/astra-paper-test-dec12');
 assert.equal(link?.textContent,'View simulation details');
 const landing=byClass(ui.root,'dd-hero')[0].textContent;
 assert.match(landing,/ASTRA 6.3 · DEC 12, 2026.*No real money/);
 assert.doesNotMatch(landing,/250|Share edition|Held cash/);
 assert.equal(byClass(ui.root,'dd-reports')[0].open,false);
 const linked=await mounted({search:'?edition='+DATE});
 assert.equal(byClass(linked.root,'dd-reports')[0].open,true);
 assert.equal(byClass(ui.root,'dd-card').length,5);
 assert.ok(ui.calls.every(call=>call.method==='GET'));
 const html=readFileSync(new URL('../public/astra-paper-test-dec12.html',import.meta.url),'utf8');
 for(const [,value] of html.matchAll(/data-metric="[^"]+">([^<]+)/g))assert.ok(landing.includes(value));
 for(const [,position,stake] of html.matchAll(/<h2>([^<]+)<\/h2>\s*<p>(\$\d+) paper stake/g))assert.ok(landing.includes(stake+' '+position));
 const plain=html.replace(/<[^>]+>/g,'');
 assert.ok(plain.includes('If both picks win: +66.76% (+$66.76)'));
 assert.ok(plain.includes('If neither pick wins: −100% (−$100)'));
 assert.deepEqual(byClass(ui.root,'dd-outcome').map(x=>x.textContent),['Both win +66.76% +$66.76','Both lose −100% −$100']);
 const signup=byClass(ui.root,'dd-signup')[0];
 assert.equal(signup.tagName,'a');assert.equal(signup.href,'#subscribe');assert.equal(signup.dataset.subscribeReset,'');
 assert.equal(signup.textContent,'Sign up to receive updates');
 assert.match(index,/Join the waitlist for episode updates. Email sending is still being set up/);
 for(const text of [plain,landing]){
  assert.ok(text.includes('Only Cook scores: +2% (+$2.00)'));
  assert.ok(text.includes('Only the Chiefs win: −35.24% (−$35.24)'));

  assert.ok(text.includes('Refunds change these outcomes.'));
  assert.ok(text.includes('Estimated average: +5.80% (+$5.80)'));
  assert.match(text,/before extra fees/i);
  assert.match(text,/Realized ROI: Pending/);
 }
 const stakeRows=[[38,.61,142],[62,.65,155]];
 // At these prices the sign of net profit depends on Cook alone. No joint probability assumption.
 const [kc,cook]=stakeRows;
 for(const kansasWins of [true,false])for(const cookScores of [true,false]){
  const net=(kansasWins?kc[0]*(1+100/kc[2]):0)+(cookScores?cook[0]*(1+100/cook[2]):0)-100;
  assert.equal(net>0,cookScores);
 }
 assert.ok(html.includes('Estimated chance of profit: '+cook[1]*100+'%'));
 assert.match(html,/if both picks are graded, before extra fees/);
 const expected=stakeRows.reduce((sum,[size,p,price])=>sum+size*(p*100/price-(1-p)),0);
 assert.match(html,new RegExp('data-metric="projected-roi">\\+'+expected.toFixed(2).replace('.','\\.')+'%'));
 assert.match(html,/data-metric="realized-roi">Pending/);
 assert.equal((html.match(/\$(?:38|62) paper stake/g)??[]).length,2);
 assert.ok(html.indexOf('projected-roi')<html.indexOf('<details>'));
});
