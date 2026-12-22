// The unit of comparison is one priced, filed paper pick by one Anchor.
// Outright forecasts and Live Trades each have their own scorekeeping.
const names = {openai:'Dot', claude:'Claude', grok:'Grok', muse:'Muse', neon:'Neon'};
const sports = {NBA:'NBA', NHL:'NHL', NFL:'NFL', 'NCAA men’s basketball':'College basketball', 'NCAA football':'College football', UFC:'UFC'};
const types = {favorite:'Favorites', underdog:'Underdogs', spread:'Spreads', prop:'Player props', even:'Even odds'};
const periods = {all:'All time',today:'Today',yesterday:'Yesterday',week:'Last 7 days',month:'Last 30 days'};
const count = n => n.toLocaleString('en-US');
const pct = n => n == null ? '—' : (100*n).toFixed(1)+'%';
const signed = (n,digits) => (n > 0 ? '+' : n < 0 ? '−' : '')+Math.abs(n).toFixed(digits);
const roi = n => n == null ? '—' : signed(n*100,2)+'%';
const units = t => t.settled ? signed(t.profit,2)+'u' : '—';
const tone = n => n > 0 ? 'ar-gain' : n < 0 ? 'ar-loss' : '';
const isoDate = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
const shift = (d,n) => new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const labelDate = (d,year) => new Date(d+'T12:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:year?'numeric':undefined,timeZone:'UTC'});
const sportName = s => s==='NBA Cup' ? 'NBA' : s.replace("men's","men’s");
const settledTypes = new Set(Object.keys(types));
const validCount = x => Number.isSafeInteger(x) && x>=0;

export function readRankings(payload) {
  const {from,through,rows,policy}=payload;
  if (policy!=='net-roi-v1' || !isoDate(through) || !Array.isArray(rows) ||
      (from!==null && (!isoDate(from)||from>through)) || (!from&&rows.length)) throw Error('Invalid record');
  const seen=new Set();
  const data=rows.map(row=>{
    if(!Array.isArray(row)||![10,13].includes(row.length))throw Error('Invalid paper totals');
    const [day,sport,agent,kind,wins,losses,profit,pending,pushes,voids,matched=0,paired=0,baseline=0]=row;
    const key=JSON.stringify([day,sport,agent,kind]);
    if(!isoDate(day)||day<from||day>through||typeof sport!=='string'||!sport.trim()||typeof agent!=='string'||!Object.hasOwn(names,agent)||
       !settledTypes.has(kind)||![wins,losses,pending,pushes,voids,matched].every(validCount)||
       ![profit,paired,baseline].every(Number.isFinite)||matched>wins+losses||(!matched&&(paired!==0||baseline!==0))||seen.has(key)||
       (!wins&&!losses&&profit!==0)) throw Error('Invalid paper totals');
    seen.add(key);
    return {day,sport:sportName(sport),agent,kind,wins,losses,profit,pending,pushes,voids,matched,paired,baseline};
  });
  return {from,through,data};
}

function totals(rows) {
  const t={wins:0,losses:0,profit:0,pending:0,pushes:0,voids:0,matched:0,paired:0,baseline:0};
  for(const row of rows) for(const key of Object.keys(t)) t[key]+=row[key];
  // The worker settles profit to nine decimal places. Remove floating point
  // summation noise before ranking, never round to the displayed percentages.
  t.profit=Math.round(t.profit*1e9)/1e9;
  t.settled=t.wins+t.losses;
  t.roi=t.settled ? t.profit/t.settled : null;
  t.win=t.settled ? t.wins/t.settled : null;
  return t;
}

export function rankAnchors(book,{sport='all',type='all',period='all',metric='roi'}={}) {
  const end=period==='yesterday'?shift(book.through,-1):book.through;
  const start=period==='all'?book.from:shift(end,({week:-6,month:-29})[period]||0);
  const rows=book.data.filter(r=>r.day>=start && r.day<=end &&
    (sport==='all'||r.sport===sport) && (type==='all'||(type==='straight'?
      ['favorite','underdog','even'].includes(r.kind):r.kind===type)));
  const agents=Object.entries(names).map(([id,name])=>{
    const chosen=rows.filter(r=>r.agent===id);
    return {id,name,rows:chosen,...totals(chosen)};
  });
  // Compare ratios as exact cross-products of the recorded integer amounts.
  const numerator=a=>BigInt(metric==='win'?a.wins:Math.round(a.profit*1e9));
  function compare(a,b) {
    if(!a.settled||!b.settled)return Number(!!b.settled)-Number(!!a.settled);
    const delta=numerator(b)*BigInt(a.settled)-numerator(a)*BigInt(b.settled);
    return delta>0n?1:delta<0n?-1:0;
  }
  agents.sort((a,b)=>compare(a,b) || b.settled-a.settled || b.pending-a.pending || a.name.localeCompare(b.name));
  for(const [i,a] of agents.entries()){
    const prev=agents[i-1];
    a.rank=!a.settled?null:prev&&compare(a,prev)===0?prev.rank:i+1;
  }
  return {start,end,agents,summary:totals(rows)};
}

function node(tag,cls,text) {
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!=null)el.textContent=text;
  return el;
}
function button(cls,text) {
  const b=node('button',cls,text); b.type='button'; return b;
}
function breakdown(t,filters) {
  const div=node('div','ar-detail');
  const groups=[['sport','By sport',sports],['kind','By pick type',types]];
  for(const [key,title,labels] of groups) {
    if((key==='sport'&&filters.sport!=='all')||(key==='kind'&&!['all','straight'].includes(filters.type)))continue;
    const section=node('section','ar-split');
    section.append(node('h4','',title));
    const table=node('table','ar-subtable');
    const tr=table.createTHead().insertRow();
    for(const text of [key==='sport'?'Sport':'Pick type','W–L','ROI','Win %']) {
      const th=node('th','',text);th.scope='col';tr.append(th);
    }
    const body=table.createTBody();
    for(const value of [...new Set(t.rows.map(row=>row[key]))].sort()) {
      const r=totals(t.rows.filter(row=>row[key]===value));
      const line=body.insertRow(), titleCell=node('th','',labels[value]||value);
      titleCell.scope='row';
      line.append(titleCell,node('td','',r.settled?r.wins+'–'+r.losses:'—'),node('td',tone(r.roi),roi(r.roi)),node('td','',pct(r.win)));
      if(!r.settled&&r.pending)titleCell.append(node('small','',count(r.pending)+' pending'));
    }
    section.append(table);div.append(section);
  }
  const note=node('div','ar-pair');
  const refund=t.pushes+t.voids;
  note.append(node('span','',count(t.settled)+' settled · '+count(t.pending)+' pending · '+count(refund)+' refunded'));
  if(t.matched) {
    const diff=100*(t.paired-t.baseline)/t.matched;
    note.append(node('span','',t.matched+' matched '+(t.matched===1?'game':'games')+' · '+t.name+' '+roi(t.paired/t.matched)+' vs. favorite '+roi(t.baseline/t.matched)+' ('+signed(diff,2)+' pp)'));
  } else note.append(node('span','','No settled favorite comparison in this selection.'));
  div.append(note);
  return div;
}

export function mountRankings(root) {
  const find=sel=>root.querySelector(sel);
  const status=find('[role="status"]'),body=find('.ar-body'),table=find('.ar-table'),controls=find('.ar-controls');
  const empty=find('.ar-empty'),retry=find('.ar-retry'),meta=find('.ar-meta'),note=find('.ar-note');
  const filters={sport:'all',type:'all',period:'all',metric:'roi'};
  let book,openId=null,last=0,busy=false,previous='';
  function options(id,items) {
    const select=find('#ar-'+id);
    select.replaceChildren(...Object.entries(items).map(([v,name])=>{
      const option=node('option','',name);option.value=v;return option;
    }));
    select.value=filters[id];
  }
  function render() {
    if(!book)return;
    const {start,end,agents,summary}=rankAnchors(book,filters);
    const first=start&&book.from&&book.from>start&&book.from<=end?book.from:start;
    const range=!first?'':first===end?labelDate(end,true):labelDate(first,first.slice(0,4)!==end.slice(0,4))+' – '+labelDate(end,true);
    meta.textContent='Paper picks'+(range?' · '+range+' PT':'');
    for(const b of root.querySelectorAll('[data-rank-by]')){
      const on=b.dataset.rankBy===filters.metric;
      b.closest('th').setAttribute('aria-sort',on?'descending':'none');
      b.setAttribute('aria-pressed',String(on));
    }
    const active=document.activeElement?.dataset?.rankId;
    const available=!!(summary.settled+summary.pending+summary.pushes+summary.voids);
    const pending=!summary.settled&&summary.pending;
    const message=!available?'No paper picks match these filters.':pending?
      count(summary.pending)+(summary.pending===1?' pick':' picks')+' pending. Rankings appear after settlement.':
      !summary.settled?'All matching picks were refunded.':'';
    empty.hidden=!message;find('.ar-empty-text').textContent=message;
    table.hidden=!available; note.hidden=!available;
    const rows=[];
    for(const t of agents) {
      const row=node('tr','ar-anchor');
      if(t.rank===1)row.dataset.leader='true';
      const header=node('th','ar-name');header.scope='row';
      const toggle=button('ar-toggle');
      toggle.dataset.rankId=t.id;
      const expanded=openId===t.id&&t.rows.length>0;
      const rank=node('span','ar-number',t.rank||'—');
      rank.setAttribute('aria-hidden','true');
      const text=node('span','ar-person',t.name);
      text.append(node('small','ar-compact',t.settled?t.wins+'–'+t.losses+' · '+t.settled+' settled':t.pending?'Awaiting results':'No results'));
      toggle.append(rank,text);
      const title=(t.rank?'Rank '+t.rank+', ':'Unranked, ')+t.name;
      const detailId='ar-detail-'+t.id;
      if(t.rows.length) {
        toggle.setAttribute('aria-expanded',String(expanded));
        toggle.setAttribute('aria-controls',detailId);
        toggle.setAttribute('aria-label',title+' · '+(expanded?'Hide':'Show')+' breakdown');
        toggle.addEventListener('click',()=>{openId=expanded?null:t.id;render();find('[data-rank-id="'+t.id+'"]').focus({preventScroll:true});});
      } else {
        toggle.disabled=true;toggle.setAttribute('aria-label',title+' · No picks');
      }
      header.append(toggle);
      const net=node('td','ar-main '+tone(t.roi),roi(t.roi));
      net.append(node('small','ar-compact',t.settled?units(t):''));
      const win=node('td','ar-main ar-win',pct(t.win));
      if(t.win!=null) {
        const track=node('span','ar-rate');track.setAttribute('aria-hidden','true');
        track.style.setProperty('--wins',100*t.win+'%'); win.prepend(track);
      }
      win.append(node('small','ar-compact',count(t.pending)+' pending'));
      row.append(header,net,win,node('td','ar-wide',t.settled?t.wins+'–'+t.losses:'—'),
        node('td','ar-wide',count(t.settled)),node('td','ar-wide',units(t)),node('td','ar-wide',count(t.pending)));
      rows.push(row);
      if(t.rows.length) {
        const detail=node('tr','ar-expanded');detail.hidden=!expanded;detail.id=detailId;
        if(expanded) {
          const cell=node('td','');cell.colSpan=7;cell.append(breakdown(t,filters));detail.append(cell);
        }
        rows.push(detail);
      }
    }
    body.replaceChildren(...rows);
    if(active) find('[data-rank-id="'+active+'"]')?.focus({preventScroll:true});
    const provisional=agents.some(a=>a.settled && a.settled<100);
    find('.ar-sample').textContent=provisional?'Rankings are provisional below 100 settled picks. ':'';
    const metric=filters.metric==='roi'?'net ROI':'win percentage';
    const ranked=agents.filter(a=>a.settled).length;
    if(retry.hidden)status.textContent=message||'Ranked by '+metric+'. '+ranked+(ranked===1?' Anchor':' Anchors')+' with settled picks.';
  }
  controls.addEventListener('change',e=>{
    const id=e.target.id.slice(3);if(!['period','sport','type'].includes(id))return;
    filters[id]=e.target.value;openId=null;render();
  });
  for(const b of root.querySelectorAll('[data-rank-by]'))b.addEventListener('click',()=>{
    filters.metric=b.dataset.rankBy;render();
  });
  find('.ar-reset').addEventListener('click',()=>{
    for(const k of ['period','sport','type']){filters[k]='all';find('#ar-'+k).value='all';}
    openId=null;render();find('#ar-sport').focus({preventScroll:true});
  });
  async function refresh(force=false) {
    if(document.hidden||busy||!['#track-record','#scoreboard','#track-record/markets'].includes(location.hash))return;
    if(!force&&last&&Date.now()-last<90000)return;
    busy=true;root.setAttribute('aria-busy','true');retry.disabled=true;
    try {
      const response=await fetch('/api/desk-autopilot/agent-rankings',{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)});
      if(!response.ok)throw Error('Rankings unavailable');
      const payload=await response.json(),key=JSON.stringify(payload);
      if(key!==previous||!retry.hidden){
        book=readRankings(payload);
        const choices={all:'All sports',...sports};
        for(const r of book.data)if(!Object.hasOwn(choices,r.sport))choices[r.sport]=r.sport;
        options('sport',choices);options('type',{all:'All pick types',straight:'Straight up',...types});
        options('period',periods);controls.hidden=false;
        retry.hidden=true;status.className='sr';render();previous=key;
      }
      last=Date.now();
    } catch {
      retry.hidden=false;status.className='ar-warning';
      status.textContent=book?'Refresh failed. Showing the last available rankings.':'Paper rankings are temporarily unavailable.';
    } finally {
      retry.disabled=false;root.removeAttribute('aria-busy');busy=false;
    }
  }
  retry.addEventListener('click',()=>refresh(true));
  window.addEventListener('hashchange',()=>refresh());
  document.addEventListener('visibilitychange',()=>refresh());
  setInterval(()=>refresh(),120000);refresh();
}

if(typeof document!=='undefined'){
  const root=document.getElementById('agent-rankings');
  if(root)mountRankings(root);
}
