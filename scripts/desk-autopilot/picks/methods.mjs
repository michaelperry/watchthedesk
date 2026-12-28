// Evidence for one forecast at a time. These are versioned research methods
// within the existing independent-v2 filing/settlement protocol.
export const methods=Object.freeze({
  neon:'strength-v1',claude:'matchup-v1',grok:'stress-test-v1',muse:'situation-v1',openai:'simulation-v1'
});
export const focus=Object.freeze({
  neon:'Anchor on season strength. Compare shrunk margins and records. Test against prior meetings. Discount short streaks.',
  claude:'Match offense to the opposing defense. Use verified personnel or style. Forecast a coaching adjustment as a possibility, never inside knowledge.',
  grok:'Try to disprove the season favorite. Test schedule strength and form without the best result. Pick the challenger only if the case survives.',
  muse:'Compare injury reports, turnaround, workload, venue and travel. Missing reports mean unknown. Never assume an itinerary or a player absence.',
  openai:'Start from the simulated win share and sample sizes. Check venue and uncertainty. If no simulation is supplied, use the records and flag the gap.'
});
const mean=xs=>xs.reduce((s,x)=>s+x,0)/xs.length;
const signed=x=>(x>0?'+':'')+x.toFixed(1);
const hour=3600000;
const number=(v,places=1)=>Number(v.toFixed(places));
const clean=s=>typeof s==='string'&&/^[\p{L}][\p{L}\p{M} .’'-]{0,39}$/u.test(s);

// Read only matched, pregame scoreboard totals. Use arithmetic checks and
// season denominators instead of assuming all labels are per-game averages.
export function styleEvidence(c,league){
  if(String(c.id)!==String(c.team.id)||!Array.isArray(c.statistics))return;
  const get=name=>{
    const rows=c.statistics.filter(x=>x?.name===name);
    const v=rows.length===1?rows[0].displayValue:null;
    return typeof v==='string'&&/^(?:\d{1,5}(?:\.\d{1,3})?|\.\d{1,3})$/.test(v)?Number(v):NaN;
  };
  if(league==='NHL'){
    const saves=get('saves'),pct=get('savePct');
    if(Number.isInteger(saves)&&saves>=40&&saves<5000&&pct>=.5&&pct<1)
      return 'team save rate '+number(pct*100)+'% ('+saves+' saves)';
    return;
  }
  if(!['NBA','NCAAM'].includes(league))return;
  const shots=get('fieldGoalsAttempted'),made=get('fieldGoalsMade'),three=get('threePointFieldGoalsAttempted');
  const hit=get('threePointFieldGoalsMade'),ft=get('freeThrowsMade'),pts=get('points'),avg=get('avgPoints');
  const rebounds=get('rebounds'),games=Math.round(pts/avg);
  if(![shots,made,three,hit,ft,pts,rebounds].every(Number.isInteger)||!(games>=2&&games<=90&&
      avg>=10&&avg<=180&&Math.round(10*pts/games)===10*avg&&shots>=made&&shots>0&&shots<=games*160&&
      three>0&&three<=shots&&hit<=three&&hit<=made&&made-hit<=shots-three&&ft<=get('freeThrowsAttempted')&&
      pts===made*2+hit+ft&&rebounds>0&&rebounds<games*100&&Math.round(10*rebounds/games)===10*get('avgRebounds')))return;
  return games+' games: threes '+hit+'/'+three+' ('+Math.round(100*three/shots)+'% of attempts), '+number(rebounds/games)+' rebounds/game';
}

// No random rerolls. Enumerate the complete product of the last 40 verified
// regular-season performances per team. Each scenario averages one offense
// with the opposing defense. Equal scores contribute half a win to each side.
// The neutral-site estimate is a model input, never a replacement for a vote.
export function simulate(away,home){
  const a=away.slice(0,40),b=home.slice(0,40);
  if(a.length<6||b.length<6||![...a,...b].every(g=>[g.pf,g.pa].every(n=>Number.isInteger(n)&&n>=0&&n<=240)))return;
  let wins=0,ties=0,awayPoints=0,homePoints=0;
  for(const x of a)for(const y of b){
    const left=x.pf+y.pa,right=y.pf+x.pa;
    if(left>right)wins++;
    if(left===right)ties++;
    awayPoints+=left/2;homePoints+=right/2;
  }
  const n=a.length*b.length;
  return {a:a.length,b:b.length,n,ties,awayShare:(wins+.5*ties)/n,
    scores:[number(awayPoints/n),number(homePoints/n)]};
}

function season(team){
  const {total:t,games,opponent}=team;
  const facts=[];
  if(t)facts.push(t.n+' games, margin '+signed((t.pf-t.pa)/t.n)+', shrunk '+signed((t.pf-t.pa)/(t.n+6))+' with 6 even games');
  const meetings=games.filter(g=>g.opp===opponent);
  if(meetings.length)facts.push('vs this opponent this season: '+meetings.filter(g=>g.pf>g.pa).length+' wins in '+meetings.length+', margin '+signed(mean(meetings.map(g=>g.margin))));
  return facts;
}
function matchup(team){
  const {total:t,games}=team,results=[];
  if(t)results.push(t.n+' games: '+number(t.pf/t.n)+' scored, '+number(t.pa/t.n)+' allowed/game');
  const last=games[0];
  if(last?.leader)results.push('last game '+last.leader);
  return results;
}
function pressure(team){
  const {games,adjusted}=team,entries=[];
  const raw=games.slice(0,8).map(g=>g.margin);
  if(raw.length>=3){
    const without=(raw.reduce((s,x)=>s+x,0)-Math.max(...raw))/(raw.length-1);
    entries.push('last '+raw.length+' margin '+signed(mean(raw))+', without best result '+signed(without));
  }
  if(adjusted.length>=3&&adjusted.length>=raw.length/2)
    entries.push('opponent-adjusted '+signed(mean(adjusted))+' in '+adjusted.length+' rated games');
  return entries;
}
function situation(team,start){
  const {games,uninterrupted,target}=team;
  if(team.regularOnly&&games.length)return ['last regular-season start '+Math.floor((start-games[0].t)/(24*hour))+' days earlier, subsequent rest unknown'];
  if(!uninterrupted||!games.length)return [];
  const last=games[0],hours=Math.round((start-last.t)/hour);
  const recent=games.filter(g=>start-g.t<=7*24*hour);
  const facts=[hours+'h between starts, '+recent.length+' verified '+(recent.length===1?'final':'finals')+' in prior 7 days ('+
    recent.filter(g=>!g.neutral&&g.side==='away').length+' away)'];
  if(clean(last.city)&&clean(target.city))facts.push(last.city===target.city?'both starts in '+last.city:'game cities '+last.city+' to '+target.city);
  else if(!last.neutral)facts.push('last game '+last.side);
  return facts;
}

// Each additional fact carries its own provenance. Keep the signed scoreboard
// prefix intact, including on compact retries. Do not send the other briefs.
export function researchFor(f,teams,injuries){
  const codes=[f.awayCode,f.homeCode],base=f.facts,urls=f.sources;
  const result={};
  for(const provider of Object.keys(methods)){
    const facts=[],sources=new Set(urls),covered=new Set();
    const add=(text,refs,indices)=>{
      if(!text||base.length+facts.length>=10||Buffer.byteLength(JSON.stringify([...base,...facts,text]))>680||
        new Set([...sources,...refs]).size>8)return;
      facts.push(text);
      for(const s of refs)sources.add(s);
      for(const i of indices)covered.add(i);
    };
    if(provider==='openai'){
      const sim=simulate(teams[0].games,teams[1].games);
      if(sim){
        const p=number(100*sim.awayShare);
        add('Neutral simulation: '+sim.n+' pairings of last '+sim.a+'/'+sim.b+' finals, ties split. '+
          codes[0]+' '+p+'%, '+codes[1]+' '+number(100-p)+'%. Mean score '+sim.scores.join('-')+'.',
          teams.map(t=>t.scheduleURL),[0,1]);
      }
    }
    for(const [i,t] of teams.entries()){
      const {scheduleURL,tableURL,total,games}=t,code=codes[i];
      const emit=(pieces,refs)=>pieces.length&&add(code+' '+pieces.join('; ')+'.',refs,[i]);
      if(provider==='neon')emit(season(t),[...(total?[tableURL]:[]),...(games.some(g=>g.opp===t.opponent)?[scheduleURL]:[])]);
      if(provider==='claude'){
        const style=f.playStyle?.[i];
        emit([...(style?[style]:[]),...matchup(t)],[...(total?[tableURL]:[]),...(games[0]?.leader?[scheduleURL]:[])]);
      }
      if(provider==='grok')emit(pressure(t),[scheduleURL,...(t.adjusted.length>=3?[tableURL]:[])]);
      if(provider==='muse')emit(situation(t,Date.parse(f.startsAt)),[scheduleURL]);
      if(provider==='openai'&&!covered.has(i)&&total){
        // Useful when a team lacks enough matched game logs for resampling.
        const {n,pf,pa}=total;
        add(code+' '+n+' games, season margin '+signed((pf-pa)/n)+'.',[tableURL],[]);
      }
    }
    if(provider==='muse'||provider==='claude')for(const [i,item] of injuries.entries()){
      if(item)add(item.fact,item.sources,[i]);
    }
    if(facts.length)result[provider]={facts,sources:[...sources],depth:covered.size===2?'paired':'partial'};
  }
  return result;
}
