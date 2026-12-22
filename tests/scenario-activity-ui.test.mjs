import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../public/desk-scenario.js',import.meta.url),'utf8');
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.style={setProperty(k,v){this[k]=v}};this.attributes={};this.className='';this._text='';}
 set textContent(value){this._text=String(value??'');this.children=[];}get textContent(){return this._text+this.children.map(n=>n.textContent??String(n)).join(' ');}get childNodes(){return this.children;}
 append(...nodes){this.children.push(...nodes);}setAttribute(k,v){this.attributes[k]=String(v);}
}
function client(){const window={};runInNewContext(source,{window,document:{getElementById:()=>null,createElement:tag=>new Node(tag)},Intl,URL,URLSearchParams,Date});return window.deskScenario;}
const NOW=Date.parse('2026-12-05T20:00:00Z');
export function activityFixture(now=NOW){
 const startedAt=new Date(now-47000).toISOString(),ids=['dot','grok','muse','claude','neon'],reviews={};
 for(const id of ids)reviews[id]={done:3,total:12,markets:420,activity:{stage:id==='grok'?'queued':id==='claude'?'final':'review',startedAt,elapsedMs:47000,batches:{completed:id==='claude'?12:3,total:12,running:id==='grok'?0:2,failed:0,queued:7},markets:{eligible:1853,reviewable:1700,reviewed:420},outcomes:{eligible:3706,reviewable:3400,reviewed:840},current:id==='grok'?[]:[{batch:4,examples:[{question:'Sample receiver: Receiving yards O/U 49.5',event:'Sample away at Sample home',kind:'Player props'}],evidence:{fixtures:2,players:11,nflversePlayers:9,weatherFixtures:1,sportsbookMarkets:8}}],usage:{totalTokens:18400,inputTokens:14250,outputTokens:3980,reasoningTokens:170,receipts:3,reportedReceipts:3,pending:id!=='grok',source:'completed_provider_receipts'},estimate:{remainingMs:120000,basedOnCompletedBatches:3,isEstimate:true,method:'completed_batch_durations'}}};
 return {id:'interface-fixture-only',createdAt:startedAt,status:'analyzing',pipeline:'full-universe-v1',source:'preview',readOnly:true,options:{stake:100,hours:72,league:'nfl',kind:'All markets'},results:[],progress:{phase:'review',capture:{done:10,total:10},reviews},packet:{createdAt:startedAt,venue:'Interface verification fixture',quotes:[],evidence:[],players:[],coverage:{eligibleMarkets:1853,marketsScreened:5343,quoteAttemptedMarkets:1853,selectedMarkets:1700}}};
}

test('capture activity appears before any provider response without invented progress or token counts',()=>{
 const ui=client(),run={status:'starting',createdAt:new Date(NOW).toISOString(),results:[]},view=ui.activityView(run,'dot',NOW+7000),panel=ui.activityPanel(view,{name:'Dot'});
 assert.equal(view.stage,'capture');assert.equal(view.elapsed,7000);assert.equal(view.bar,null);assert.equal(view.usage.totalTokens,undefined);assert.match(panel.textContent,/Opening the market search/);assert.match(panel.textContent,/Token usage begins when provider analysis starts/);assert.match(panel.textContent,/—/);assert.ok(!panel.children.some(n=>n.attributes?.role==='progressbar'));
});
test('review cards preserve actual batch, market, evidence and provider-reported usage; elapsed time never fabricates tokens',()=>{
 const ui=client(),run=activityFixture();run._activityReceivedAt=NOW;const initial=ui.activityView(run,'dot',NOW),later=ui.activityView(run,'dot',NOW+8000),panel=ui.activityPanel(later,{name:'Dot'});
 assert.equal(later.elapsed,55000);assert.deepEqual(JSON.parse(JSON.stringify(later.usage)),JSON.parse(JSON.stringify(initial.usage)));assert.equal(later.usage.totalTokens,18400);assert.notEqual(later.usage.totalTokens,later.usage.inputTokens+later.usage.outputTokens);assert.equal(later.bar.done,3);assert.equal(later.bar.total,12);assert.match(panel.textContent,/1,853 eligible markets/);assert.match(panel.textContent,/420 model-reviewed/);assert.match(panel.textContent,/Sample receiver/);assert.match(panel.textContent,/9 NFL workload profiles/);assert.match(panel.textContent,/18\.4K/);assert.match(panel.textContent,/3 usage receipts from 3 returned calls/);
});
test('provider queues, final comparison and unknown or partial usage remain distinct states',()=>{
 const ui=client(),run=activityFixture();assert.equal(ui.activityView(run,'grok',NOW).stage,'queued');assert.equal(ui.activityView(run,'claude',NOW).stage,'final');
 run.progress.reviews.dot.activity.usage={totalTokens:null,inputTokens:null,outputTokens:null,receipts:0,reportedReceipts:0,pending:true};let panel=ui.activityPanel(ui.activityView(run,'dot',NOW),{name:'Dot'});assert.match(panel.textContent,/Awaiting the first provider usage receipt/);
 run.progress.reviews.dot.activity.usage={totalTokens:1200,inputTokens:1000,outputTokens:200,receipts:2,reportedReceipts:1,partial:true};panel=ui.activityPanel(ui.activityView(run,'dot',NOW),{name:'Dot'});assert.match(panel.textContent,/Known subtotal/);assert.match(panel.textContent,/1 usage receipt from 2 returned calls/);
});
test('ETAs require an explicit backend estimate based on returned batches, and completed elapsed time stops',()=>{
 const ui=client(),run=activityFixture();assert.equal(ui.activityView(run,'dot',NOW).eta.remaining,120000);delete run.progress.reviews.dot.activity.estimate;assert.equal(ui.activityView(run,'dot',NOW).eta,null);
 run.results=[{id:'dot',status:'complete',completedAt:new Date(NOW).toISOString()}];const view=ui.activityView(run,'dot',NOW+900000);assert.equal(view.running,false);assert.equal(view.elapsed,47000);assert.equal(view.stage,'complete');assert.equal(ui.elapsedLabel(65000),'1:05');
});
test('activity labels are text nodes, stable bars are accessible, and reduced-motion rules disable decorative motion',()=>{
 const ui=client(),run=activityFixture();run.progress.reviews.dot.activity.current[0].examples[0].question='<img src=x onerror=alert(1)>';const panel=ui.activityPanel(ui.activityView(run,'dot',NOW),{name:'Dot'}),bar=panel.children.find(n=>n.attributes.role==='progressbar');assert.equal(bar.attributes['aria-valuenow'],'3');assert.equal(bar.attributes['aria-valuemax'],'12');assert.ok(panel.textContent.includes('<img src=x onerror=alert(1)>'));assert.ok(!JSON.stringify(panel).includes('innerHTML'));
 const css=readFileSync(new URL('../public/desk-scenario.css',import.meta.url),'utf8');assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);assert.match(css,/pointer-events:none/);
});

test('preparing a complete board never claims that provider calls or per-option probability reviews have started',()=>{
 const ui=client(),run=activityFixture();run.packet.coverage.modelReviewMode='global-ballot-v1';
 Object.assign(run.progress.reviews.dot.activity,{stage:'prepare',markets:{eligible:8694,provided:0,reviewed:null},usage:{receipts:0,totalTokens:null,pending:false}});
 const view=ui.activityView(run,'dot',NOW),panel=ui.activityPanel(view,{name:'Dot'});
 assert.equal(view.stage,'prepare');assert.equal(view.bar,null);assert.match(panel.textContent,/Organizing executable contracts/);assert.doesNotMatch(panel.textContent,/calls are in flight|model-reviewed/);
});

test('the visible timer includes capture and preparation instead of restarting at each status poll',()=>{
 const ui=client(),run=activityFixture();run._activityReceivedAt=NOW;
 Object.assign(run.progress.reviews.dot.activity,{stage:'prepare',elapsedMs:0,requestElapsedMs:91000});
 assert.equal(ui.activityView(run,'dot',NOW+4000).elapsed,95000);
 run.results=[{id:'dot',status:'complete'}];assert.equal(ui.activityView(run,'dot',NOW+4000).elapsed,91000);
});

test('terminal prompt is decorative, starts with foreground work, and vanishes for idle or settled runs',()=>{
 const ui=client(),prompt=ui.terminalPrompt();
 assert.equal(prompt.attributes['aria-hidden'],'true');
 assert.equal(prompt.hidden,true);
 assert.equal(prompt.children.filter(n=>n.tagName==='i').length,3);
 for(const status of ['starting','queued','analyzing']){
  assert.equal(ui.showTerminalPrompt({status},true),true);
  assert.equal(ui.showTerminalPrompt({status},false),false);
  assert.equal(ui.showTerminalPrompt({status,readOnly:true},true),false);
 }
 for(const status of ['completed','dispatch_failed','cancelled','failed',null]){
  assert.equal(ui.showTerminalPrompt({status},true),false);
 }
 assert.equal(ui.showTerminalPrompt(null,true),false);
 assert.equal(ui.showTerminalPrompt({status:'analyzing',readOnly:true,_preview:true},false),true);
 const css=readFileSync(new URL('../public/desk-scenario.css',import.meta.url),'utf8');
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{\.sl-thinking-prompt i\{animation:none;opacity:1\}\}/);
});
