// One feed entry per verified public winner pick. Reuse all the same receipt
// and score checks as the board. A separate market opinion remains separate.
import {buildNotes} from './desk-commentary.js?v=voice1';
import {lineLink,paperBlock} from './desk-primary-calls.js?v=3';

const perPage=8;
const clock=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles',timeZoneName:'short'});
const allowed=new Set(['grok','openai','muse','claude','neon']);
export function feedRows(data,{anchor='',upcoming=false,now=Date.now()}={}){
  const games=new Map(data.games.map(g=>[g[6],g]));
  const active=data.games.filter(g=>/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,99}$/.test(g[6])&&(!upcoming||Date.parse(g[7])>now));
  const notes=buildNotes({...data,games:active},now);
  const rows=[];
  for(const note of notes){
    const game=games.get(note.id),final=data.finalFor(game);
    if(upcoming&&final)continue;
    for(const voice of note.voices){
      if(anchor&&voice.key!==anchor)continue;
      const winner=voice.winner===note.away?game[1]:game[3];
      const result=voice.primary?voice.primary.result:final?.status==='tie'?'Tie':final?.status==='void'?'Voided':
        final?.status==='final'?(final.winner===voice.winner?'Correct':'Missed'):null;
      rows.push({note,voice,winner,result});
    }
  }
  return rows.sort((a,b)=>Date.parse(b.voice.filed)-Date.parse(a.voice.filed)||
    Date.parse(a.note.startsAt)-Date.parse(b.note.startsAt)||a.note.id.localeCompare(b.note.id)||
    a.voice.key.localeCompare(b.voice.key));
}

const el=(tag,klass,value)=>{
  const node=document.createElement(tag);
  node.className='af-'+klass;
  if(value!=null)node.textContent=value;
  return node;
};
function time(at){
  const t=el('time','time',clock.format(new Date(at)));
  t.dateTime=at;
  return t;
}
function card({note,voice,winner,result},now){
  const root=el('article','note');
  root.dataset.anchor=voice.key;
  const byline=el('div','byline');
  const mark=el('span','mark',voice.name.slice(0,1));
  mark.setAttribute('aria-hidden','true');
  const filed=el('span','filed');
  filed.append('Filed ',time(voice.filed));
  byline.append(mark,el('strong','author',voice.name),filed);
  const body=el('div','body'),meta=el('div','match');
  meta.append(note.league+' · '+note.matchup+' · ',Date.parse(note.startsAt)>now?'Starts ':'Scheduled ',time(note.startsAt));
  const primary=voice.primary;
  const title=el('h3','title',primary?.label??(voice.paper?'Outright projection · '+voice.winner:winner+' to win'));
  const details=el('div','facts');
  if(result)details.append(el('span','result',primary?(voice.paper?'Featured call · ':'Pick · ')+result:result));
  if(primary)details.append(el('span','score',primary.projection));
  if(voice.forecast)details.append(el('span','score',(primary?'':'Projection ')+note.away+' '+voice.forecast.away+' – '+note.home+' '+voice.forecast.home));
  body.append(meta,title);
  if(voice.leader)body.append(el('strong','label','Pick of the Day'));
  if(voice.confidence)body.append(el('p','case',voice.confidence));
  if(voice.recap)body.append(el('p','market',voice.recap));
  if(details.childElementCount)body.append(details);
  if(primary?.line)body.append(lineLink(primary));
  if(voice.paper)body.append(paperBlock(voice.paper,{compact:true}));
  body.append(el('p','case',primary?.reason||voice.reason));
  if(primary?.reason&&primary.reason!==voice.reason){
    const why=el('p','market');
    why.append(el('strong','label','Why '+voice.winner+' outright · '),voice.reason);body.append(why);
  }
  if(voice.counter){
    const risk=el('p','risk');
    risk.append(el('strong','label','What could flip it · '),voice.counter);body.append(risk);
  }
  if(voice.market){
    const market=el('p','market');
    market.append(el('strong','label',voice.market.label+' · '),voice.market.reason);body.append(market);
  }
  const link=el('a','match-link','Compare picks →');
  link.href='#game/'+note.id;
  link.dataset.gameDetail=note.id;
  link.dataset.origin='feed-'+voice.key;
  link.setAttribute('aria-label','Compare picks for '+note.matchup+' from '+voice.name+'’s entry');
  root.append(byline,body,link);
  return root;
}
function mount(){
  const byId=id=>document.getElementById(id);
  const toggle=byId('af-switch'),filters=byId('af-filters'),select=byId('af-anchor'),upcoming=byId('af-upcoming');
  const board=byId('games'),heading=byId('games-heading'),pager=byId('board-pages');
  if(!toggle||!filters||!select||!upcoming||!board||!heading||!pager)return;
  let signature='',page=0,current=null,boundary;
  const update=()=>current?.render();
  select.addEventListener('change',update);
  upcoming.addEventListener('change',update);
  const jump=n=>{
    page=n;update();
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
    byId('anchor-feed').scrollIntoView({block:'start'});
  };
  function button(label,index,disabled){
    const b=el('button','page',label);
    b.type='button';b.disabled=disabled;
    b.addEventListener('click',()=>jump(index));return b;
  }
  return data=>{
    clearTimeout(boundary);
    current=data;
    toggle.hidden=false;
    toggle.href=data.active?'#games-view':'#anchor-feed';
    toggle.textContent=data.active?'← Game board':'Read the Anchor feed →';
    filters.hidden=!data.active;
    if(!data.active)return false;
    if(!select.options.length){
      select.add(new Option('All Anchors',''));
      for(const [key,name] of data.roster)if(allowed.has(key))select.add(new Option(name,key));
    }
    const key=JSON.stringify([data.day,data.league,data.term,data.filter,select.value,upcoming.checked]);
    if(key!==signature){page=0;signature=key;}
    const now=Date.now();
    const rows=feedRows(data,{anchor:select.value,upcoming:upcoming.checked,now});
    if(upcoming.checked&&rows.length){
      const next=Math.min(...rows.map(row=>Date.parse(row.note.startsAt)));
      if(next>now&&next-now<2147483647)boundary=setTimeout(()=>{
        if(location.hash==='#anchor-feed')update();
      },next-now+1);
    }
    const pages=Math.ceil(rows.length/perPage);
    page=Math.min(page,Math.max(0,pages-1));
    const start=page*perPage,end=Math.min(start+perPage,rows.length);
    heading.textContent='Anchor feed';
    const count=rows.length+' '+(rows.length===1?'pick':'picks');
    byId('schedule-count').textContent=count;
    byId('board-hint').textContent='Newest first · See why each Anchor made the pick and what could go wrong.';
    byId('results').textContent=rows.length?'Showing picks '+(start+1)+' to '+end+' of '+rows.length:'No published picks match these filters.';
    const feed=el('div','list');
    for(const row of rows.slice(start,end))feed.append(card(row,now));
    if(!rows.length)feed.append(el('p','empty',data.games.length?
      'No verified winner picks match these filters yet. Try another Anchor or include games that have started.':
      'No matchups found. Try another sport, date or search.'));
    board.replaceChildren(feed);
    pager.hidden=pages<2;pager.replaceChildren();
    if(pages>1)pager.append(button('Newer',page-1,!page),el('span','range',(start+1)+'–'+end+' of '+rows.length),button('Older',page+1,page+1===pages));
    return true;
  };
}
if(typeof document!=='undefined')window.deskAnchorFeed=mount();
