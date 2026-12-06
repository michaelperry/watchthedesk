const el=(name,text)=>Object.assign(document.createElement(name),{textContent:text??''});
const pct=n=>(100*n).toFixed(1)+'%';
const fair=p=>p>=.5?String(-Math.round(100*p/(1-p))):'+'+Math.round(100*(1-p)/p);
const supported=['NFL','NBA','NBA Cup','NHL','NCAA men’s basketball','NCAA football','UEFA Champions League','UEFA Europa League'];
export function mount(panel,view){
  const league=view.when.split(' · ')[0], start=Date.parse(view.startsAt);
  if(view.final || !supported.includes(league) || !Number.isFinite(start) || Date.now()>start+16*3600000)return;
  const card=el('section');card.className='gcx-card gc-live';
  const title=el('h2','Ask the Desk'), game=el('strong'), stamp=el('small'), stats=el('details');
  const summary=el('summary','Team stats'), table=el('table');stats.append(summary,table);
  const controls=el('div'), answer=el('p'), price=el('input'), side=el('select');
  side.setAttribute('aria-label','Moneyline team');
  for(const team of [view.away,view.home])side.add(new Option(team));
  price.setAttribute('aria-label','Current American moneyline');price.placeholder='Odds, e.g. +140';price.size=15;
  const money=el('div');money.append(side,price);
  const total=el('input');total.type='number';total.step='0.5';total.min='0.5';total.placeholder='Live total, e.g. 218.5';
  total.setAttribute('aria-label','Current full-game total');
  let intent='read', snap=null, checked=0, timer, stopped=false, ctl;
  function explain(){
    const g=snap;
    if(!g){answer.textContent=Date.now()<start?'The live read opens around game time.':'Waiting for a matched game feed.';return;}
    if(g.state!=='in'){answer.textContent=g.state==='post'?'Game complete. In-game markets have ended.':'Waiting for play to begin.';return;}
    if(Date.now()-checked>60000){answer.textContent='Feed delayed. Waiting for a fresh game update.';return;}
    const [a,h]=g.scores;
    if(a==null || h==null){answer.textContent='Waiting for a complete score.';return;}
    const quote=g.quote && Date.now()-Date.parse(g.quote.asOf)<=45000?g.quote:null;
    const lead=a===h?'The game is tied.':(a>h?view.away:view.home)+' leads by '+Math.abs(a-h)+'.';
    if(intent==='total'){
      const line=total.value?total.valueAsNumber:quote?.total;
      if(!Number.isFinite(line)||line<=0){answer.textContent='Enter the current full-game total to see what the over needs.';return;}
      const need=Math.max(0,Math.floor(line-a-h)+1);
      const halves=league==='NCAA men’s basketball', periods=halves?2:4;
      const length=halves?20:league==='NFL'||league==='NCAA football'?15:12;
      const clock=/^(\d{1,2}):(\d{2})$/.exec(g.clock??'');
      const minutes=clock && g.period>=1 && g.period<=periods?(periods-g.period)*length+Number(clock[1])+Number(clock[2])/60:null;
      const elapsed=minutes==null?null:periods*length-minutes;
      answer.textContent=need===0?'The reported score has already cleared that total. Check whether the market is still open.':
        (!total.value && quote?quote.book+' · ':'')+'Over '+line+' needs '+need+' more combined points. '+(minutes>0 && elapsed>0?
        'With '+minutes.toFixed(1)+' regulation minutes left, that takes '+(need/minutes).toFixed(2)+' points per minute. This game has averaged '+((a+h)/elapsed).toFixed(2)+'. Overtime and late-game tactics can change that pace.':'Waiting for a regulation clock to compare scoring pace.');
      return;
    }
    if(intent==='read'){
      const picks=view.picks.filter(p=>p.pick);
      const onLeader=picks.filter(p=>p.winner===(a>h?view.awayCode:view.homeCode));
      answer.textContent=[lead,a!==h && picks.length?onLeader.length+' of '+picks.length+' pregame picks backed the current leader.':'',g.lastPlay?'Latest reported play: '+g.lastPlay:'',g.stats[0]?g.stats[0].label+': '+view.awayCode+' '+g.stats[0].away+' · '+view.homeCode+' '+g.stats[0].home+'.':''].filter(Boolean).join(' ');return;
    }
    const age=Date.now()-Date.parse(g.playTime);
    if(!['NBA','NBA Cup','NCAA men’s basketball','NHL'].includes(league) || g.homeProbability==null ||
        !Number.isFinite(age) || age<0 || age>90000){
      answer.textContent=lead+' Pass for now. A fresh win probability matched to this score and clock is unavailable.';return;
    }
    const p=side.selectedIndex===1?g.homeProbability:1-g.homeProbability;
    const team=side.options[side.selectedIndex].text;
    const raw=price.value.trim()||String(quote?.odds[side.selectedIndex]??''), odd=Number(raw);
    const base='ESPN gives '+team+' '+pct(p)+' to win at '+g.phase+'. Model break-even moneyline: '+fair(p)+'. ';
    if(!raw){answer.textContent=base+'Enter the current moneyline to compare.';return;}
    if(!/^[+-]?\d+$/.test(raw)||!Number.isSafeInteger(odd)||Math.abs(odd)<100){answer.textContent='Enter American odds such as −110 (type -110) or +140.';return;}
    const implied=odd>0?100/(odd+100):-odd/(100-odd);
    answer.textContent=base+(price.value.trim()?'Your price':quote.book+' '+(odd>0?'+':'')+odd)+' implies '+pct(implied)+'. '+(p>implied?'Worth a closer look: the model is '+((p-implied)*100).toFixed(1)+' percentage points above break-even before fees.':'Pass at this price. The model does not clear break-even.');
  }
  const questions=[['read','What changed?'],['price','Is this moneyline worth it?']];
  if(['NFL','NBA','NBA Cup','NCAA men’s basketball','NCAA football'].includes(league))questions.push(['total','What does the over need?']);
  for(const [key,label] of questions){
    const b=el('button',label);b.type='button';b.onclick=()=>{intent=key;select();};controls.append(b);b.dataset.key=key;
  }
  const form=el('form'), question=el('input'), submit=el('button','Ask');
  question.placeholder='Ask about the score, total or moneyline';question.maxLength=180;
  question.setAttribute('aria-label','Question for the Desk');submit.type='submit';form.append(question,submit);
  form.onsubmit=e=>{
    e.preventDefault();const query=question.value.toLowerCase().trim();if(!query)return;
    if(/\b(over|under|total|pace)\b/.test(query) && questions.some(([k])=>k==='total')){
      intent='total';const line=query.match(/(?:over|under|total(?: of)?)\s+(\d+(?:\.\d+)?)/);if(line)total.value=line[1];
    }else if(/moneyline|worth|odds|price|bet|[+-]\d{3}/.test(query)){
      intent='price';const odd=query.match(/[+-]\d{3,}/);price.value=odd?.[0]??'';
      const words=query.split(/[^a-z0-9]+/);
      const hits=[view.away,view.home].map((n,i)=>words.includes([view.awayCode,view.homeCode][i].toLowerCase())||query.includes(n.toLowerCase())||words.includes(n.toLowerCase().split(' ').at(-1)));
      if(hits[0]!==hits[1])side.selectedIndex=hits[1]?1:0;
      else if(odd){price.value='';select();answer.textContent='Choose the team and enter its current moneyline.';side.focus();return;}
    }else if(/score|chang|lead|stats|winning|last play/.test(query)){intent='read';}
    else{answer.textContent='I can read the current score and stats, compare a moneyline, or work out what the over needs when a game clock is available.';return;}
    select();
  };
  function select(){for(const b of controls.children)b.setAttribute('aria-pressed',String(b.dataset.key===intent));money.hidden=intent!=='price';total.hidden=intent!=='total';explain();}
  total.oninput=explain;price.oninput=explain;side.onchange=explain;
  answer.setAttribute('role','status');
  card.append(el('small','LIVE GAME CENTER'),title,game,stamp,stats,controls,form,money,total,answer);
  card.style.cssText='display:grid;gap:.85rem;margin-block:1rem';controls.className='gc-switcher';
  const anchor=panel.querySelector('.gc-scorebar,.gcx-hero');
  if(anchor)anchor.after(card);else panel.append(card);
  let previousState;
  function display(){
    const g=snap;
    game.textContent=[view.awayCode+' '+(g.scores[0]??'—'),view.homeCode+' '+(g.scores[1]??'—'),g.phase].join(' · ');
    stamp.textContent='ESPN · checked '+new Date(checked).toLocaleTimeString();
    if(g.quote && Date.now()-Date.parse(g.quote.asOf)<=45000){
      stamp.textContent+=' · '+g.quote.book+' at '+new Date(g.quote.asOf).toLocaleTimeString()+' · '+[view.awayCode,view.homeCode].map((code,i)=>code+' '+(g.quote.odds[i]>0?'+':'')+g.quote.odds[i]).join(' / ')+(g.quote.total?' · Total '+g.quote.total:'');
    }
    const row=(cells,header)=>{const tr=el('tr');for(const t of cells)tr.append(el(header?'th':'td',t));return tr;};
    table.replaceChildren(row(['Stat',view.awayCode,view.homeCode],true),...g.stats.map(s=>row([s.label,s.away,s.home])));
    stats.hidden=!g.stats.length;
    const state=JSON.stringify([g.state,g.period,g.clock,g.scores,g.homeProbability]);
    if(previousState!==undefined && previousState!==state)price.value='';
    previousState=state;
    const old=panel.querySelector('.gc-scorebar');if(old)old.hidden=true;
    explain();
  }
  const params=new URLSearchParams({league,start:view.startsAt,away:view.awayCode,home:view.homeCode,awayName:view.away,homeName:view.home});
  async function read(){
    if(stopped||document.hidden||ctl)return;
    const until=start-30*60000-Date.now();
    if(until>0){timer=setTimeout(read,Math.min(until,3600000));return;}
    ctl=new AbortController();const limit=setTimeout(()=>ctl?.abort(),16000);
    try{
      const r=await fetch('/api/desk-game-live?'+params,{signal:ctl.signal,cache:'no-store'});
      const data=await r.json();if(stopped)return;
      if(!r.ok || data.status!=='ok')throw Error();
      snap=data.game;checked=Date.parse(data.checkedAt);display();
    }catch{if(!stopped){stamp.textContent='ESPN feed unavailable · retrying';checked=0;price.value='';explain();}}
    finally{clearTimeout(limit);ctl=null;if(!stopped && !document.hidden && snap?.state!=='post' && Date.now()<start+16*3600000)timer=setTimeout(read,20000);}
  }
  function visibility(){clearTimeout(timer);if(document.hidden){checked=0;price.value='';explain();}else void read();}
  document.addEventListener('visibilitychange',visibility);stats.hidden=true;select();void read();
  return ()=>{stopped=true;clearTimeout(timer);ctl?.abort();document.removeEventListener('visibilitychange',visibility);card.remove();};
}
