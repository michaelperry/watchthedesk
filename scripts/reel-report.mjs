// Private operator utility. stdin is a JSON array from the owner's growth table.
// No public endpoint, network requests, contact records or individual rows.
import { readFileSync } from 'node:fs';
import { summarize } from './reel-funnel.mjs';
import { reelLinks } from '../worker/reel-links.mjs';
const data=summarize(JSON.parse(readFileSync(0,'utf8')));
const payload=JSON.stringify({data,links:reelLinks}).replaceAll('<','\\u003c');
process.stdout.write(`<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<title>The Desk | Reel traffic and signups</title>
<style>
:root{color-scheme:dark;--bg:#0d0f0f;--panel:#161918;--edge:#303732;--ink:#f0f3ee;--mute:#a8b2ab;--accent:#caf09e;--alt:#b9bbfa}
*{box-sizing:border-box}body{margin:0;color:var(--ink);background:var(--bg);font:15px/1.48 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
main{max-width:1160px;margin:auto;padding:0 36px 42px}header,.row,.tabs,nav{display:flex;align-items:center;flex-wrap:wrap;gap:12px}
header,.row{justify-content:space-between}header{padding:22px 0;border-bottom:1px solid var(--edge);font:600 15px ui-monospace,monospace;letter-spacing:.04em}
header b{background:var(--accent);color:#161b13;display:inline-block;border-radius:4px;padding:4px 7px;margin-right:8px}
header small,.overline,th{font:600 11px/1.5 ui-monospace,monospace;letter-spacing:.075em;text-transform:uppercase;color:var(--mute)}
h1{font-size:clamp(30px,4.1vw,48px);line-height:1.04;letter-spacing:-.05em;margin:32px 0 10px}
h2{font-size:23px;letter-spacing:-.035em;margin:0}h3{margin:0;font-size:17px;letter-spacing:-.02em}
p{margin:6px 0;color:var(--mute);max-width:82ch}strong{color:var(--ink)}
button,select{font:inherit;color:var(--ink);background:var(--panel);border:1px solid #434d46;cursor:pointer;padding:9px 13px;border-radius:7px}
button:hover,button:focus-visible,a:focus-visible,select:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#141a11;font-weight:650}
nav{margin:25px 0 18px;justify-content:space-between}nav div{display:flex;gap:6px}section{margin:30px 0}
.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;border:1px solid var(--edge);background:var(--edge);border-radius:12px;overflow:hidden}
.metrics article{background:var(--panel);padding:20px 21px}.metrics b{display:block;font-size:38px;line-height:1.12;margin:9px 0;font-variant-numeric:tabular-nums;letter-spacing:-.045em}
.metrics article:nth-child(3) b,.green,a{color:var(--accent)}.metrics small,.compact{font-size:13px;color:var(--mute)}a{text-underline-offset:3px}
.box{margin:15px 0 10px;border:1px solid var(--edge);border-radius:10px;overflow:auto}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{padding:13px 16px;text-align:right;white-space:nowrap;border-bottom:1px solid var(--edge)}
td{font-size:14px}th{background:var(--panel)}th:first-child,td:first-child{text-align:left}tr:last-child td{border:0}td:first-child{font-weight:600}
td em{display:inline-block;vertical-align:middle;background:#29322a;height:6px;width:70px;margin-left:12px;border-radius:6px;overflow:hidden}td i{display:block;height:100%;background:var(--accent)}
#status{margin:16px 0;border-left:3px solid var(--accent);background:#161e18;padding:14px 18px;line-height:1.55;color:#d9e7dc;font-size:14px}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}
.placement{display:grid;gap:8px;align-content:start;background:var(--panel);border:1px solid var(--edge);border-radius:10px;padding:18px}
.placement h3{font-size:18px}.placement input{font:13px ui-monospace,monospace;background:none;border:none;color:var(--accent);min-width:0;width:100%;padding:8px 0}
.placement .row{flex-wrap:nowrap}.placement button{white-space:nowrap;font-size:13px}.placement a{font-size:13px;color:#d3d7ff}
details{border-top:1px solid var(--edge);padding:16px 0;margin-top:14px}summary{cursor:pointer;font-weight:600}footer{border-top:1px solid var(--edge);padding-top:14px}
@media(max-width:740px){main{padding:0 16px 28px}.metrics{grid-template-columns:1fr 1fr}.metrics article{padding:15px 12px}.metrics b{font-size:31px}.cards{grid-template-columns:1fr}.placement{padding:14px}.placement input{font-size:12px}td,th{padding:11px 12px}td em{display:none}nav button,select{font-size:14px}section{margin:24px 0}header{padding:16px 0}.overline{letter-spacing:.035em}h1{margin-top:24px}.box{background:linear-gradient(to left,#212723,transparent 12px)}}
</style></head><body><main>
<header><span><b>&gt;_</b> THE DESK</span><small>Private snapshot &nbsp; / &nbsp; <span id="asof"></span></small></header>
<h1>What brings readers in?</h1><p>Follow a visit from a shared link to a new episode waitlist signup.</p>
<nav aria-label="Report scope"><div><button id="all" aria-pressed="true">All traffic</button><button id="pilot" aria-pressed="false">Lakers vs. Wolves</button></div><select id="days" aria-label="Time period"><option value="35">Last 35 days</option><option value="7">Last 7 days</option><option value="1">Today</option></select></nav>
<div id="metrics" class="metrics"></div><div id="status" role="status"></div>
<section><div class="row"><h2 id="breakdown">Where visits came from</h2><span class="compact">Distinct website visits</span></div>
<div class="box" tabindex="0" aria-label="Visits by source"><table><thead><tr><th id="channel">Source</th><th>Visits</th><th>Game viewed</th><th>Form seen</th><th>Submitted</th><th>New signups</th><th>Signup rate</th></tr></thead><tbody id="body"></tbody></table></div>
<p class="compact" id="extra"></p><p class="compact">A new signup means the server saved a previously unseen address for recurring episodes. The rate divides visits with a new signup by measured visits. Repeat requests and single episodes stay separate. Email delivery is off.</p></section>
<section><div class="overline green">Split 01 &nbsp; / &nbsp; December 16, 2026</div><h2>Links for Lakers at Timberwolves</h2>
<p>Copy the matching address for each placement. Test links keep this tab out of analytics. Submitting a test form would still save a live request.</p>
<div class="cards" id="primary"></div>
<details><summary>On-screen, alternate and postgame links</summary><div class="cards" id="additional"></div></details>
</section>
<section><h2>How to read the test</h2>
<p><strong>At 24 hours</strong> compare each post’s measured visits per 1,000 views against the other opening on the same platform. Use Story views for sticker traffic. Compare the share of visits that added a new address after seven days.</p>
<p><strong>Keep placements separate.</strong> A typed address identifies the cut. A profile link identifies the profile. Neither proves a specific social post drove a visit. A vs. B on different platforms cannot isolate the effect of the opening.</p>
<p><strong>Coverage</strong> comes from The Desk’s first-party event table. A visit lasts until 30 minutes of inactivity or a new tagged placement in that tab. Some visits are unmeasured. Direct traffic has no recognized source and can include staff. Social impressions and native link taps require platform analytics.</p></section>
<footer><p class="compact">Offline snapshot, grouped by Pacific landing date. No names, email addresses or visit identifiers are included. Ask Codex to refresh The Desk Reel report for an updated copy. Website events expire after 35 days.</p></footer>
</main><script id="dataset" type="application/json">${payload}</script>
<script>
const {data,links}=JSON.parse(document.getElementById('dataset').textContent), el=id=>document.getElementById(id);
const z={timeZone:data.timeZone}, when=new Date(data.asOf);
el('asof').textContent=when.toLocaleString('en-US',{...z,month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})+' PT';
const main=['/r/lal-min-x-a','/r/lal-min-ig-b','/r/lal-min-bio'];
const make=(tag,text,css)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(css)e.className=css;return e;};
const usage=['Attach cut A. Include this link in the X post.','Share cut B to your Story. Label the sticker “See all five picks”.','Use for a featured profile link during the game. Track separately.'];
for(const row of [...main.map(p=>links.find(x=>x.path===p)),...links.filter(x=>!main.includes(x.path))]){
 const box=make('article',undefined,'placement'),url='https://watchthedesk.com'+row.path;
 const n=main.indexOf(row.path);box.append(make('h3',row.label));
 if(n>=0)box.append(make('p',usage[n],'compact'));
 const line=make('div',undefined,'row'), input=make('input'), btn=make('button','Copy link'),test=make('a','Test without tracking ↗');
 input.readOnly=true;input.value=url;input.setAttribute('aria-label',row.label+' link');input.onclick=()=>input.select();
 btn.onclick=async()=>{try{await navigator.clipboard.writeText(url);btn.textContent='Copied';}catch{input.select();btn.textContent=document.execCommand('copy')?'Copied':'Select & copy';}setTimeout(()=>btn.textContent='Copy link',2200);};
 test.href=url+'?desk_qa=1';test.target='_blank';test.rel='noreferrer noopener';line.append(input,btn);box.append(line,test);el(n>=0?'primary':'additional').append(box);
}
let pilot=false;
function sum(rows,k){return rows.reduce((a,r)=>a+(r[k]||0),0);}
function pct(a,b){return b?(100*a/b).toFixed(1)+'%':'—';}
function show(){
 el('pilot').setAttribute('aria-pressed',pilot);el('all').setAttribute('aria-pressed',!pilot);
 const end=when.toLocaleDateString('en-CA',z),cut=new Date(end+'T00:00:00Z');cut.setUTCDate(cut.getUTCDate()-Number(el('days').value)+1);
 const range=data.groups.filter(r=>r.date>=cut.toISOString().slice(0,10));
 const isPilot=r=>r.campaign==='split01'&&['game/0022600380','lakers-wolves-dec16'].includes(r.landing);
 const rows=range.filter(r=>!pilot||isPilot(r)), count=k=>sum(rows,k);
 const v=count('visits'),g=count('gameDetails'),n=count('newContacts'),tagged=sum(range.filter(isPilot),'visits');
 el('metrics').replaceChildren();
 for(const [key,num,note] of [['Visits',v,'Measured sessions'],['Game views',g,'Visits to game details'],['New signups',n,'New recurring addresses'],['Signup rate',pct(n,v),'Per measured visit']]){
  const a=make('article');a.append(make('div',key,'overline'),make('b',num),make('small',note));el('metrics').append(a);
 }
 el('status').textContent=tagged?tagged+' tagged game visit'+(tagged===1?'':'s')+' in this period. Review the placements separately before choosing an opening.':'No tagged visits for this game yet. There’s no evidence to rank the two openings.';
 el('body').replaceChildren();el('channel').textContent=pilot?'Placement':'Source';el('breakdown').textContent=pilot?'Which link brought them here?':'Where visits came from';
 const sets=new Map();
 const label=r=>links.find(l=>r.content===l.content&&r.source===l.source)?.label||'Earlier campaign link';
 if(pilot)for(const k of main)sets.set(links.find(r=>r.path===k).label,[]);
 const names={x:'X',instagram:'Instagram',direct:'Direct / unknown',other:'Other',youtube:'YouTube',tiktok:'TikTok',search:'Search',facebook:'Facebook'};
 for(const r of rows){
  const name=pilot?label(r):r.medium==='video'&&r.source==='other'?'On-screen URL':names[r.source]||r.source;
  if(!sets.has(name))sets.set(name,[]);sets.get(name).push(r);
 }
 if(!sets.size)sets.set('No visits yet',[]);
 for(const [name,group] of [...sets].sort((a,b)=>sum(b[1],'visits')-sum(a[1],'visits'))){
  const tr=make('tr'),vis=sum(group,'visits');tr.append(make('td',name));
  for(const k of ['visits','gameDetails','ctaViews','signupAttempts','newContacts']){
   const td=make('td',sum(group,k),k==='newContacts'?'green':'');
   if(k==='visits'&&v){const bar=make('em'),fill=make('i');fill.style.width=(100*vis/v)+'%';bar.append(fill);td.append(bar);}tr.append(td);
  }
  tr.append(make('td',pct(sum(group,'newContacts'),vis)));el('body').append(tr);
 }
 el('extra').textContent=count('recurringRequests')+' accepted recurring requests  ·  '+count('oneOffSuccess')+' single-episode requests  ·  '+count('confirmed')+' confirmed subscriptions';
}
el('all').onclick=()=>{pilot=false;show();};el('pilot').onclick=()=>{pilot=true;show();};el('days').onchange=show;show();
</script></body></html>`);
