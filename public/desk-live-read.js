const el=(name,text)=>Object.assign(document.createElement(name),{textContent:text??''});
const supported=['NFL','NBA','NBA Cup','NHL','NCAA men’s basketball','NCAA football','UEFA Champions League','UEFA Europa League'];
export function mount(panel,view){
  const league=view.when.split(' · ')[0],start=Date.parse(view.startsAt);
  if(view.final||!supported.includes(league)||!Number.isFinite(start)||Date.now()>start+16*3600000)return;
  const card=el('section'); card.className='gcx-card gc-live';card.style.cssText='display:grid;gap:.6rem;margin-block:1rem';
  const score=el('strong'),stamp=el('small'),latest=el('p'),stats=el('details'),table=el('table');
  score.textContent='Waiting for live score'; stamp.textContent='Scores update around game time.';stamp.setAttribute('aria-live','polite');
  stats.hidden=true;stats.append(el('summary','Team stats'),table);card.append(el('h2','Live score'),score,stamp,latest,stats);
  const anchor=panel.querySelector('.gc-scorebar,.gcx-hero');
  if(anchor)anchor.after(card);else panel.append(card);
  const params=new URLSearchParams({league,start:view.startsAt,away:view.awayCode,home:view.homeCode,awayName:view.away,homeName:view.home});
  let timer,stopped=false,ctl,latestState='',lastChecked=null;
  function row(labels,head=false){const tr=el('tr');for(const t of labels)tr.append(el(head?'th':'td',t));return tr;}
  function display(g,checkedAt){
    latestState=g.state;lastChecked=checkedAt;
    score.textContent=view.awayCode+' '+g.scores[0]+' · '+view.homeCode+' '+g.scores[1]+' · '+g.phase;
    stamp.textContent='ESPN feed checked '+new Date(checkedAt).toLocaleTimeString()+(g.state==='post'?' · official Desk grading is separate':'');
    latest.textContent=g.lastPlay?'Latest reported play: '+g.lastPlay:'';
    table.replaceChildren(row(['Stat',view.awayCode,view.homeCode],true),...g.stats.map(s=>row([s.label,s.away,s.home])));
    stats.hidden=!g.stats.length;
  }
  async function read(){
    if(stopped||document.hidden||ctl)return;
    const until=start-30*60000-Date.now();if(until>0){timer=setTimeout(read,Math.min(until,3600000));return;}
    ctl=new AbortController();const limit=setTimeout(()=>ctl?.abort(),12000);
    try{
      const r=await fetch('/api/desk-game-live?'+params,{signal:ctl.signal,cache:'no-store'}),d=await r.json();
      if(stopped||document.hidden)return;
      const g=d.game,t=Date.parse(d.checkedAt);
      if(!r.ok||d.status!=='ok'||!g||!['pre','in','post'].includes(g.state)||!Array.isArray(g.scores)||g.scores.length!==2||
        !Number.isFinite(t)||Date.now()-t>60000||t>Date.now()+3000||typeof g.phase!=='string'||!Array.isArray(g.stats))throw Error('unavailable');
      if(g.state==='pre'){stamp.textContent='Pregame · ESPN feed checked '+new Date(t).toLocaleTimeString();return;}
      if(!g.scores.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=250))throw Error('invalid score');
      display(g,t);
    }catch{if(!stopped&&!document.hidden){
      stamp.textContent=lastChecked?'Feed delayed · last score checked '+new Date(lastChecked).toLocaleTimeString():'No matched live score yet · retrying';
    }}finally{clearTimeout(limit);ctl=null;if(!stopped&&!document.hidden&&latestState!=='post'&&Date.now()<start+16*3600000)timer=setTimeout(read,20000);}
  }
  function visibility(){clearTimeout(timer);if(document.hidden){ctl?.abort();}else void read();}
  document.addEventListener('visibilitychange',visibility);void read();
  return ()=>{stopped=true;clearTimeout(timer);ctl?.abort();document.removeEventListener('visibilitychange',visibility);card.remove();};
}
