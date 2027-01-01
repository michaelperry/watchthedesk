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
async function mounted({daily=wrapper(),delivery=deliveryStatus(),search='',respond,clipboardDenied=false,combo}={}){
 const root=new Element('section');root.id='simulator';let url=new URL('https://watchthedesk.com/'+search+'#simulator');const calls=[],navigations=[],copied=[],timers=new Map(),timerDelays=[];let timerId=0;
 const location={get href(){return url.href},get search(){return url.search},assign:value=>navigations.push(value)},history={replaceState:(state,title,value)=>{url=new URL(value,url);},pushState:(state,title,value)=>{url=new URL(value,url);}},window={location,history,DeskCombo:combo,addEventListener(){}};
 const get=async(path,init={})=>{calls.push({path,method:init.method||'GET',init});let data=respond?await respond(path,init):undefined;if(data===undefined)data=path.startsWith('/api/desk-daily/latest')?daily:path==='/api/desk-paper/v1/archive'?{dates:[]}:path.startsWith('/api/desk-paper/v1/latest')?{state:'unavailable',today:DATE,edition:null}:path==='/api/desk-daily/archive'?{dates:[{date:DATE},{date:'2026-12-06'}]}:path==='/api/desk-delivery/status'?delivery:assert.fail('Unexpected request: '+path);return {ok:data?.__error!==true,status:data?.__status??(path==='/api/desk-delivery/start'?202:200),json:async()=>data};};
 runInNewContext(source,{window,location,navigator:{clipboard:{writeText:async value=>{if(clipboardDenied)throw Error('Permission denied');copied.push(value);}}},document:{readyState:'complete',getElementById:id=>id===root.id?root:null,createElement:tag=>new Element(tag)},fetch:get,URL,URLSearchParams,Intl,Date,AbortController,setTimeout:(fn,ms)=>{const id=++timerId;timerDelays.push(ms);timers.set(id,{fn,ms});return id;},clearTimeout:id=>timers.delete(id)});
 await flush();await flush();return {root,window,location,calls,navigations,copied,timers,timerDelays};
}
test('the real simulator root mounts the daily view once, shows five validated cards, and never starts visitor analysis',async()=>{
 const ui=await mounted();assert.equal(ui.root.dataset.dailyMounted,'1');assert.equal(byClass(ui.root,'dd-card').length,5);assert.equal(byClass(ui.root,'dd-card-state').filter(node=>node.textContent.includes('Held cash')).length,5);assert.match(ui.root.textContent,/\$250.*paper bankroll per Anchor/);assert.match(ui.root.textContent,/6,142/);assert.match(ui.root.textContent,/Monday, December 7/);assert.equal(byClass(ui.root,'dd-disclosure').length,1);assert.match(ui.root.textContent,/Why Claude held cash/);assert.ok(ui.calls.every(call=>call.method==='GET'));assert.ok(!ui.calls.some(call=>/^\/api\/desk-scenario/.test(call.path)));assert.ok(!descendants(ui.root).some(node=>node.tagName==='button'&&/Simulate|Run free|Retry|invite/i.test(node.textContent)));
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
 assert.equal(byClass(ui.root,'dd-reports')[0].tagName,'details');assert.equal(byClass(ui.root,'dd-reports')[0].open,false);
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
 const ui=await mounted({daily:wrapper({edition:verification})}),bar=byClass(ui.root,'dd-edition-bar')[0];assert.match(bar.textContent,/Manual verification edition/);assert.match(bar.textContent,/Capture started Dec 7, 10:15 AM PST/);assert.match(ui.root.textContent,/5 of 5 Anchors checked in/);assert.match(ui.root.textContent,/not the scheduled 6:00 a\.m\. edition/);assert.match(ui.root.textContent,/This verification report will not be emailed/);assert.match(byId(ui.root,'dd-edition-date').textContent,/Manual verification/);assert.equal(byText(ui.root,'Share edition').disabled,false);await byText(ui.root,'Share edition').handlers.click();assert.equal(new URL(ui.copied[0]).searchParams.get('edition'),DATE);assert.equal(new URL(ui.copied[0]).pathname,'/trades');assert.equal(new URL(ui.copied[0]).hash,'');assert.ok(ui.calls.every(call=>call.method==='GET'));
});

test('sharing remains usable when clipboard access is denied and never carries member query values',async()=>{
 const ui=await mounted({clipboardDenied:true,search:'?member_token=private-key-string&delivery=checkout-return'});await byText(ui.root,'Share edition').handlers.click();const link=descendants(ui.root).find(node=>node.attributes['aria-label']==='Edition link');assert.ok(link);assert.equal(link.readOnly,true);assert.equal(link.value,'https://watchthedesk.com/trades?edition='+DATE);assert.equal(ui.copied.length,0);assert.match(byClass(ui.root,'dd-share-status')[0].textContent,/Copy this edition link/);assert.ok(!ui.root.textContent.includes('Could not share'));assert.ok(!link.value.includes('private-key-string'));assert.ok(ui.calls.every(call=>call.method==='GET'));
});

test('bounded edition keeps projected net above every funded position and does not force a cash hold into a bet',async()=>{
 const q={marketId:'m',question:'Houston to cover -10.5',outcome:'Houston -10.5',startsAt:'2026-12-08T23:30:00Z'};
 const lean={kind:'daily',scopeVersion:'desk-lean-daily-v1',date:DATE,bankroll:250,paperAllocationTarget:25,capturedAt:CAPTURE,windowEndsAt:'2026-12-10T14:00:00Z',
  markets:[q],anchors:IDS.map((id,i)=>({id,model:id+'-model',reason:'Independent take',decision:i===1?'pass':'allocate',watchlistCandidate:i===1?{...q,winProbability:.68}:null,underMinimumReason:i===1?'No positive edge.':'Only ten dollars fit at the observed price.',staked:i===1?0:10,cash:i===1?250:240,
   plays:i===1?[]:[{...q,spent:10,expectedProfit:i===0?.001:.23,winProbability:.9,breakEven:.88,expectedRoi:i===0?.0001:.023}]}))};
 const ui=await mounted({daily:wrapper({edition:lean})});
 const cards=byClass(ui.root,'dd-lean-card'),text=ui.root.textContent;
 assert.equal(cards.length,5);
 assert.match(text,/1 markets in this 72-hour snapshot/);
 assert.match(text,/90\.0%.*88\.0%/);assert.match(text,/<0\.1% gain/);
 assert.match(cards[1].textContent,/Held cash.*\$250.00 kept/);assert.match(cards[1].textContent,/No paper position. 68.0% estimated win chance/);
 assert.equal(byClass(cards[1],'dd-allocation').length,0);
 assert.match(text,/Target: \$25\.00 per Anchor/);assert.match(text,/Why less than \$25\.00: Only ten dollars fit/);
 assert.doesNotMatch(text,/Manual verification|REQUIRED|minimum paper contest entry/);
 assert.ok(cards[0].children.indexOf(byClass(cards[0],'dd-projected-return')[0])<cards[0].children.indexOf(byClass(cards[0],'dd-allocation')[0]));
 assert.ok(byClass(cards[0],'dd-analysis').every(node=>node.tagName==='details'&&!node.attributes.open));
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
 assert.equal(link?.textContent,'Read the December 12, 2026 example');
 const landing=byClass(ui.root,'dd-hero')[0].textContent;
 assert.doesNotMatch(landing,/ASTRA|Chiefs|Cook|Pending/);
 const reports=byClass(ui.root,'dd-reports')[0],example=byClass(ui.root,'dd-example')[0];
 assert.equal(reports.tagName,'details');assert.equal(reports.open,false);assert.ok(ui.root.children.indexOf(reports)<ui.root.children.indexOf(example));
 assert.equal(example.tagName,'details');assert.ok(!example.open);assert.match(example.textContent,/Historical example/);
 assert.equal(byClass(ui.root,'dd-card').length,5);
 assert.ok(ui.calls.every(call=>call.method==='GET'));
 const html=readFileSync(new URL('../public/astra-paper-test-dec12.html',import.meta.url),'utf8');
 assert.match(html,/HISTORICAL EXAMPLE/);
 assert.match(html,/No verified settlement recorded/);
 assert.equal(byClass(ui.root,'dd-signup')[0].attributes['aria-controls'],'dd-report-delivery');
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
 assert.match(html,/data-metric="realized-roi">No verified settlement recorded/);
 assert.equal((html.match(/\$(?:38|62) paper stake/g)??[]).length,2);
 assert.ok(html.indexOf('projected-roi')<html.indexOf('<details>'));
});

test('daily combo mounts once above the collapsed five-Anchor archive, with the example last',async()=>{
 const mountedNodes=[];
 const ui=await mounted({combo:{mount:root=>mountedNodes.push(root)},daily:wrapper({state:'unavailable',edition:null}),
  respond:path=>path==='/api/desk-paper/v1/latest'?{state:'unavailable',today:DATE,reason:'incomplete'}:undefined});
 assert.equal(byId(ui.root,'game-room-title').textContent,'Live Trades');
 assert.equal(byClass(ui.root,'dd-paper-badge')[0].textContent,'Paper trading');
 assert.match(byClass(ui.root,'dd-trade-description')[0].textContent,/Astra 6.3 trades a daily \$100 simulation.*No real money changes hands/);
 assert.equal(ui.root.children[1].id,'desk-trade-log');
 assert.deepEqual(mountedNodes,[ui.root.children[2]]);
 assert.equal(mountedNodes[0].id,'desk-combo-root');
 assert.equal(ui.root.children[3].className,'dd-delivery');
 assert.equal(ui.root.children[4].className,'dd-reports');assert.equal(ui.root.children[4].open,false);
 assert.match(ui.root.textContent,/window closed before all five/);
 assert.equal(byClass(ui.root,'dd-card').length,0);
 ui.window.deskDaily.mount(ui.root);assert.equal(mountedNodes.length,1);
});
test('a failed combination and an unknown display code cannot hide the report or leak private errors',async()=>{
 const ui=await mounted({combo:{mount(){throw Error('sensitive error');}},daily:wrapper({state:'unavailable',edition:null}),
  respond:path=>path==='/api/desk-paper/v1/latest'?{state:'unavailable',today:DATE,reason:'sensitive error'}:undefined});
 assert.doesNotMatch(ui.root.textContent,/sensitive error/);
 assert.match(ui.root.textContent,/temporarily unavailable/);assert.match(ui.root.textContent,/No verified five-Anchor report/);
});
test('dated paper links resolve after midnight and display the archived date',async()=>{
 const prior='2026-12-06';
 const report={state:'published',today:DATE,selectedDate:prior,edition:{day:prior,paperOnly:true,bankroll:250,basis:'sportsbook-moneyline-paper-v1',
  source:'Fixture provider',capturedAt:CAPTURE,publishedAt:CAPTURE,settlement:'Paper only.',marketCount:1,
  anchors:IDS.map(anchor=>({anchor,model:anchor,decision:'pass',reason:'Mock reason',staked:0,cash:250,expectedProfit:0,expectedRoi:null,plays:[]}))}};
 const ui=await mounted({search:'?edition='+prior,respond:path=>path==='/api/desk-paper/v1/latest?date='+prior?report:undefined});
 assert.equal(byClass(ui.root,'dd-reports')[0].open,true);assert.match(ui.root.textContent,/Archive · Sunday, December 6/);assert.equal(byClass(ui.root,'dd-card').length,5);
 assert.equal(byId(ui.root,'dd-edition-date').value,prior);assert.ok(ui.calls.every(c=>c.method==='GET'));
});
test('refresh status reads the edition again without starting paid analysis',async()=>{
 const ui=await mounted({daily:wrapper({state:'disabled',edition:null})});
 const before=ui.calls.length;
 await byText(ui.root,'Refresh status').handlers.click();await flush();
 assert.ok(ui.calls.length>before);assert.ok(ui.calls.every(c=>c.method==='GET'));
 assert.ok([...ui.timers.values()].some(t=>t.ms===300000));
});

test('report waitlist stays visible outside the archive and the header shortcut never targets episode alerts',async()=>{
 const ui=await mounted(),panel=byId(ui.root,'dd-report-delivery'),shortcut=byText(ui.root,'Five-Anchor report waitlist');
 assert.ok(ui.root.children.includes(panel));
 assert.equal(byClass(ui.root,'dd-reports')[0].open,false);
 assert.ok(byId(panel,'dd-delivery-email'));
 assert.match(panel.textContent,/\$10\/month.*five AI Anchors.*Astra 6\.3.*free and separate/);
 assert.match(panel.textContent,/interest only.*No subscription or payment/);
 assert.match(panel.textContent,/does not sign me up for episode alerts/);
 assert.ok(!descendants(ui.root).some(node=>node.href==='#subscribe'||node.dataset.subscribeReset!==undefined));
 assert.equal(shortcut.attributes['aria-controls'],panel.id);
 let focused=false,scrolled=false;
 panel.focus=()=>{focused=true;};panel.scrollIntoView=()=>{scrolled=true;};
 shortcut.handlers.click();
 assert.ok(focused&&scrolled);
 assert.equal(new URL(ui.location.href).hash,'#simulator');
 assert.ok(ui.calls.every(c=>c.method==='GET'));
});

test('billing returns offer a server-verified portal and distinguish pausing mail from cancellation',async()=>{
 const status=deliveryStatus({member:{verifiedEmail:true,subscribed:true,emailEnabled:true},csrfToken:'unit-csrf'});
 const ui=await mounted({search:'?delivery=checkout-return',delivery:status,respond:(path,init)=>{
  if(path==='/api/desk-delivery/portal')return {url:'https://billing.stripe.com/p/session/unit'};
  if(path==='/api/desk-delivery/preferences'){status.member.emailEnabled=JSON.parse(init.body).emailEnabled;return {ok:true};}
 }});
 const panel=byId(ui.root,'dd-report-delivery');
 assert.ok(byText(ui.root,'Manage report and billing'));assert.ok(byText(panel,'Manage subscription'));
 assert.match(panel.textContent,/Pausing email does not cancel billing/);
 assert.equal(byClass(ui.root,'dd-reports')[0].open,false);
 assert.ok(ui.calls.every(c=>c.method==='GET'));
 await byText(panel,'Pause daily email').handlers.click();
 assert.ok(byText(panel,'Resume daily email'));assert.equal(ui.navigations.length,0);
 await byText(panel,'Manage subscription').handlers.click();
 const posts=ui.calls.filter(c=>c.method==='POST');
 assert.deepEqual(posts.map(c=>c.path),['/api/desk-delivery/preferences','/api/desk-delivery/portal']);
 assert.ok(posts.every(c=>c.init.headers['X-Desk-CSRF']==='unit-csrf'));
 assert.deepEqual(ui.navigations,['https://billing.stripe.com/p/session/unit']);
});

test('a return flag cannot prove payment and a pending checkout can be rechecked without a new purchase',async()=>{
 const status=deliveryStatus({member:{verifiedEmail:true,subscribed:false},capabilities:{email:true,checkout:true},csrfToken:'test'});
 const ui=await mounted({search:'?delivery=checkout-return',delivery:status});
 const panel=byId(ui.root,'dd-report-delivery');
 assert.match(panel.textContent,/haven’t confirmed/);assert.equal(byText(ui.root,'Subscribe for $10/month'),undefined);
 status.member.subscribed=true;
 await byText(panel,'Check report status').handlers.click();
 assert.ok(byText(panel,'Manage subscription'));assert.ok(ui.calls.every(c=>c.method==='GET'));
});

test('an inactive billing account gets management, and disabled interest storage cannot invite a signup',async()=>{
 const inactive=await mounted({delivery:deliveryStatus({member:{verifiedEmail:true,subscribed:false,billingStatus:'past_due'},capabilities:{checkout:true,email:true},csrfToken:'test'})});
 assert.ok(byText(inactive.root,'Manage subscription'));assert.equal(byText(inactive.root,'Subscribe for $10/month'),undefined);
 const off=await mounted({delivery:deliveryStatus({capabilities:{interest:false,email:false,checkout:false}})});
 assert.match(off.root.textContent,/signups are temporarily unavailable/);assert.equal(byId(off.root,'dd-delivery-email'),undefined);
 assert.ok(off.calls.every(c=>c.method==='GET'));
});

function waitlistForm(ui){
 const form=byClass(ui.root,'dd-delivery-form')[0];
 return {form,input:byId(ui.root,'dd-delivery-email')||byId(ui.root,'dd-delivery-phone'),
  consent:descendants(form).find(node=>node.type==='checkbox'),submit:()=>form.handlers.submit({preventDefault(){}})};
}
test('the report waitlist validates before sending and confirms only a saved entry from the selected channel',async()=>{
 let release;
 const ui=await mounted({search:'?ref=private',respond:async path=>{
  if(path==='/api/desk-delivery/start')return new Promise(resolve=>{release=resolve;});
 }});
 const {input,consent,submit}=waitlistForm(ui);
 input.value='not-a-valid@email';consent.checked=true;await submit();
 assert.match(ui.root.textContent,/Enter a valid email address/);assert.equal(input.attributes['aria-invalid'],'true');
 input.value='Reader@example.org';consent.checked=false;await submit();assert.match(ui.root.textContent,/Check the box/);
 assert.equal(ui.calls.filter(c=>c.method==='POST').length,0);
 consent.checked=true;const inFlight=submit();await submit();
 const posts=ui.calls.filter(c=>c.method==='POST');assert.equal(posts.length,1);
 const init=posts[0].init;assert.equal(init.mode,'same-origin');assert.equal(init.referrerPolicy,'same-origin');
 assert.equal(init.referrer,'https://watchthedesk.com/');assert.equal(init.redirect,'error');
 assert.equal(init.headers['X-Desk-Intent'],'waitlist');
 assert.equal(input.disabled,true);assert.equal(consent.disabled,true);
 release({state:'saved_interest',channel:'email'});await inFlight;
 assert.match(ui.root.textContent,/You’re on the Five-Anchor waitlist.*Repeat requests count as one entry/);
 assert.equal(byId(ui.root,'dd-delivery-email'),undefined);
 await submit();assert.equal(ui.calls.filter(c=>c.method==='POST').length,1);
 byText(ui.root,'Use another email').handlers.click();
 assert.ok(byId(ui.root,'dd-delivery-email'));assert.equal(waitlistForm(ui).consent.checked,false);
});
test('unexpected responses preserve the form and never invent confirmation or display raw service errors',async()=>{
 for(const reply of [{},{state:'pending_confirmation'},{state:'saved_interest',channel:'sms'},
   {__status:200,state:'saved_interest'},{__error:true,__status:429,error:'sensitive failure'},null]){
  const ui=await mounted({respond:path=>{if(path==='/api/desk-delivery/start'){if(!reply)throw Error('sensitive network failure');return reply;}}});
  const {input,consent,submit}=waitlistForm(ui);input.value='reader@example.org';consent.checked=true;
  await submit();assert.match(ui.root.textContent,/couldn’t confirm your waitlist entry|Too many requests/);
  assert.doesNotMatch(ui.root.textContent,/sensitive|You’re on the Five-Anchor waitlist|Check your inbox/);
  assert.equal(input.value,'reader@example.org');assert.equal(consent.checked,true);
  assert.equal(byText(ui.root,'Join the email waitlist').disabled,false);
 }
});

test('the report and homepage share phone normalization and require explicit launch interest',async()=>{
 const ui=await mounted({respond:path=>path==='/api/desk-delivery/start'?{state:'saved_interest',channel:'sms'}:undefined});
 const normalize=ui.window.deskReportWaitlist.normalizePhone;
 for(const value of ['(415) 555-0123','4155550123','1-415-555-0123','+1 415.555.0123'])assert.equal(normalize(value),'+14155550123');
 assert.equal(normalize('+44 7700 900123'),'+447700900123');
 for(const value of [null,4155550123,'123','415-055-0123','415-555-0123 ext 1','+0 415 555 0123','+1-415-555-012','++14155550123'])assert.equal(normalize(value),'');
 byText(ui.root,'Text interest').handlers.click();
 const {input,consent,submit}=waitlistForm(ui);
 assert.match(ui.root.textContent,/one-time notice/);
 input.value='415-555-012';await submit();assert.match(ui.root.textContent,/10-digit US number/);
 input.value='(415) 555-0123';await submit();assert.match(ui.root.textContent,/Check the box/);
 assert.equal(ui.calls.filter(c=>c.method==='POST').length,0);
 consent.checked=true;await submit();
 const posts=ui.calls.filter(c=>c.method==='POST');assert.equal(posts.length,1);
 assert.equal(posts[0].init.headers['X-Desk-Intent'],'waitlist');
 assert.deepEqual(JSON.parse(posts[0].init.body),{channel:'sms',phone:'+14155550123',consent:true});
 assert.match(ui.root.textContent,/Text interest saved.*No text was sent/);
});
