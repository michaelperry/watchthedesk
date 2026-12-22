// The game winner and the side chosen for grading are independent receipts.
// A score projection, market note or later quote can never supply a missing call.
const results={win:'Won',loss:'Lost',push:'Push',void:'Void',pending:null};
const clock=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
function validSide(game,call){
  if(!call||![game[0],game[2]].includes(call.team))return false;
  if(call.kind==='straight_up')return call.points==null;
  if(call.kind!=='spread'||!Number.isFinite(call.points)||!Number.isSafeInteger(call.points*2))return false;
  if(!call.line)return true;
  const home=call.line.homePoints;
  return Number.isFinite(home)&&call.points===(call.team===game[2]?home:-home);
}
export function grade(game,call,final){
  if(!validSide(game,call)||!final)return 'pending';
  if(final.status==='void')return 'void';
  if(final.status!=='final'&&final.status!=='tie')return 'pending';
  if(call.kind==='straight_up'){
    if(final.status==='tie')return 'void';
    if(![game[0],game[2]].includes(final.winner))return 'pending';
    return call.team===final.winner?'win':'loss';
  }
  if(![final.homeScore,final.awayScore].every(s=>Number.isSafeInteger(s)&&s>=0))return 'pending';
  const difference=final.homeScore-final.awayScore;
  const margin=(call.team===game[2]?difference:-difference)+call.points;
  return margin>0?'win':margin<0?'loss':'push';
}
function lineSource(line,receivedAt){
  if(!line||!(Date.parse(line.observedAt)<=Date.parse(receivedAt)))return null;
  try{
    const url=new URL(line.source);
    if(url.protocol!=='https:'||url.username||url.password)return null;
    return {href:url.href,observedAt:line.observedAt,
      label:'Locked line · '+(line.provider||url.hostname)+' · '+clock.format(new Date(line.observedAt))};
  }catch{return null;}
}
export function describe(game,pick,final){
  const call=pick?.call;
  if(!validSide(game,call))return null;
  const {points,team}=call;
  const spread=call.kind==='spread';
  const signed=points===0?'PK':points>0?'+'+points:String(points);
  const state=grade(game,call,final);
  return {label:spread?'Spread · '+team+' '+signed:'Straight up · '+team,
    state,result:results[state],reason:call.reason,projection:'Outright projection · '+pick.winner,
    line:spread?lineSource(call.line,pick.receivedAt):null};
}
export function lineLink(primary){
  if(!primary?.line)return null;
  const a=document.createElement('a');
  a.className='primary-line-source';a.href=primary.line.href;
  a.textContent=primary.line.label;a.title=primary.line.observedAt;return a;
}

const categories={favorite:'Favorite',underdog:'Underdog',spread:'Spread',prop:'Player prop',even:'Even matchup'};
const pct=n=>Number((n*100).toFixed(1))+'%';
const odds=n=>n>0?'+'+n:String(n);
export function describePaper(p){
  if(!p||!Number.isFinite(Date.parse(p.pricedAt)))return null;
  if(p.decision==='pass')return {title:'Paper decision · Pass',reason:p.reason,at:p.pricedAt,
    stamp:'Passed · '+clock.format(new Date(p.pricedAt))};
  if(p.decision!=='pick'||!Object.hasOwn(categories,p.category)||!Number.isFinite(Date.parse(p.observedAt))||
      ![p.decimalOdds,p.probability,p.breakEven,p.netRoi].every(Number.isFinite))return null;
  const price=p.americanOdds==null?p.decimalOdds.toFixed(3).replace(/(\.\d\d)0$/,'$1')+' decimal':odds(p.americanOdds);
  const grade=Object.hasOwn(results,p.outcome)&&results[p.outcome]||'Pending';
  return {title:'Paper pick · '+categories[p.category],selection:p.selection+' · '+price,
    grade,reason:p.reason,at:p.observedAt,stamp:p.provider+' · Quoted '+clock.format(new Date(p.observedAt)),
    estimate:'Estimated net ROI after stress '+(p.netRoi>0?'+':'')+pct(p.netRoi),
    chances:'Estimated chance '+pct(p.probability)+' · Break-even '+pct(p.breakEven)};
}
export function paperBlock(paper,{compact=false}={}){
  const el=(tag,cls,text)=>{
    const n=document.createElement(tag);n.className=cls;if(text!=null)n.textContent=text;return n;
  };
  const box=el('div','paper-decision'),heading=el('div','paper-heading');
  heading.append(el('strong','paper-title',paper.title));
  if(paper.grade)heading.append(el('span','paper-grade',paper.grade));
  box.append(heading);
  if(paper.selection)box.append(el('strong','paper-selection',paper.selection));
  if(paper.estimate)box.append(el('span','paper-estimate',paper.estimate));
  if(!compact&&paper.chances)box.append(el('span','paper-meta',paper.chances));
  if(!compact||!paper.selection)box.append(el('span','paper-reason',paper.reason));
  if(!compact){
    const t=el('time','paper-meta',paper.stamp);t.dateTime=paper.at;t.title=paper.at;box.append(t);
  }
  return box;
}
// Only the outright forecast carries this probability, even on a spread card.
export function conviction(pick){
  const value=pick?.winnerProbability;
  if(!Number.isFinite(value)||value<.5||value>.99)return '';
  const pct=Math.round(value*100);
  const label=pct>=80?'Highest conviction':pct>=70?'Strong conviction':pct>=60?'Confident':pct>=55?'Lean':'Slight lean';
  return pick.winner+' to win · '+pct+'% · '+label;
}

// Rank the full Pacific slate before applying any view filters. Results never
// enter the ranking. Equal estimates favor the earliest filing, then fixture ID.
export function dailyLeaders(games,predictions,scoreFor,dayOf){
  const best=new Map();
  for(const game of games){
    const day=dayOf(new Date(game[7]));
    for(const [key,pick] of Object.entries(predictions(game))){
      if(!conviction(pick)||pick.winnerProbability<.7||!pick.counterpoint?.trim()||!scoreFor(game,pick))continue;
      const id=day+'|'+key,prior=best.get(id);
      const chance=pick.winnerProbability,at=Date.parse(pick.receivedAt);
      if(!prior||chance>prior.chance||chance===prior.chance&&(at<prior.at||at===prior.at&&game[6]<prior.game))
        best.set(id,{game:game[6],chance,at});
    }
  }
  return (game,key)=>best.get(dayOf(new Date(game[7]))+'|'+key)?.game===game[6];
}

export function review(game,pick,forecast,final){
  if(!pick||!['final','tie'].includes(final?.status)||!forecast||
     ![final.awayScore,final.homeScore].every(Number.isInteger))return '';
  const projected=forecast.awayScore-forecast.homeScore,actual=final.awayScore-final.homeScore;
  const result=actual===0?'Tie':pick.winner===final.winner?'Winner right':'Winner missed';
  const miss=Math.abs(projected-actual);
  const margin=miss?'margin off by '+miss:forecast.awayScore===final.awayScore?'exact score':'exact margin';
  return 'Final · '+game[0]+' '+final.awayScore+' – '+game[2]+' '+final.homeScore+' · '+result+', '+margin;
}
if(typeof window!=='undefined')window.deskPrimaryCalls=Object.freeze({conviction,dailyLeaders,review,grade,describe,lineLink,describePaper,paperBlock});
