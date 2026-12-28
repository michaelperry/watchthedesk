// Offline, read-only snapshot for first-party evaluation. Never run this from a
// paid inference path. A missing page or duplicate aborts the entire snapshot.
import {mkdirSync, mkdtempSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {PROVIDERS} from './collect.mjs';

const endpoint='https://watchthedesk.com/api/desk-autopilot/forecast-history';
const validDay=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
const grades=['win','loss','pending','push','void'];
const margin=s=>s==null?null:s[1]-s[0]; // Home minus away throughout.
const scored=s=>Array.isArray(s)&&s.length===2&&s.every(x=>Number.isInteger(x)&&x>=0&&x<=240);
function observation(g,p){
  const f=g.final;
  if(!PROVIDERS.includes(p.agent)||![g.away,g.home].includes(p.winner)||
     !(Date.parse(p.at)<Date.parse(g.startsAt))||!grades.includes(p.result)||
     p.score!=null&&!scored(p.score)||f?.score!=null&&!scored(f.score))throw Error('invalid_forecast');
  const projected=margin(p.score),actual=margin(f?.score);
  const error=projected==null||actual==null?null:projected-actual;
  if((p.marginError??null)!==error)throw Error('margin_mismatch');
  const call=p.call,paper=p.paper;
  const settled=p.result==='win'||p.result==='loss';
  if(settled&&(!f?.winner||f.void||(p.result==='win')!==(p.winner===f.winner)))throw Error('grade_mismatch');
  return {
    day:g.day,fixtureId:g.id,startsAt:g.startsAt,league:g.league,divisions:g.divisions,
    away:g.away,home:g.home,awayName:g.awayName,homeName:g.homeName,order:g.order,
    agent:p.agent,model:p.model,strategy:p.strategy??null,method:p.method??null,methodDepth:p.methodDepth??null,
    prediction:{filedAt:p.at,winner:p.winner,probability:p.probability??null,score:p.score??null,
      scoreAt:p.score?(p.scoreAt??p.at):null,margin:projected,
      call:call?{kind:call.kind,team:call.team??null,points:call.points??null,filedAt:call.at,lineAt:call.lineAt??null}:null,
      paper:paper?{category:paper.category??'pass',selection:paper.selection??null,filedAt:paper.at}:null},
    outcome:{observedAt:f?.at??null,score:f?.score??null,winner:f?.winner??null,margin:actual,
      result:p.result,callResult:call?.result??null,paperResult:paper?.result??null,
      marginError:error,absoluteMarginError:error==null?null:Math.abs(error),
      brier:settled&&Number.isFinite(p.probability)?(p.probability-Number(p.result==='win'))**2:null}
  };
}

export async function readHistory(get=fetch){
  let through,today,prior;
  const rows=[],seen=new Set();
  do{
    const response=await get(endpoint+(through?'?through='+through:''),{
      credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000)});
    if(!response.ok)throw Error('history_unavailable');
    const page=await response.json();
    today??=page.today;prior??=page.prior;
    if(page.version!==1||!validDay(today)||today!==page.today||page.through!==(through??today)||
      !Array.isArray(page.games)||!validDay(page.from)||page.from>page.through||
      page.previous!==null&&(!validDay(page.previous)||page.previous>=page.from))throw Error('invalid_history_page');
    for(const g of page.games){
      if(!validDay(g.day)||g.day<page.from||g.day>page.through||!g.id||!Array.isArray(g.divisions))throw Error('invalid_game');
      for(const p of g.picks){
        const key=JSON.stringify([g.day,g.id,p.agent]);
        if(seen.has(key))throw Error('duplicate_forecast');
        seen.add(key);rows.push(observation(g,p));
      }
    }
    through=page.previous;
  }while(through);
  rows.sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt)||a.fixtureId.localeCompare(b.fixtureId)||a.agent.localeCompare(b.agent));
  return {today,prior,rows};
}

export function metrics(rows){
  const groups=new Map();
  function add(key,r,grade){
    const k=JSON.stringify(key);
    if(!groups.has(k))groups.set(k,{...key,wins:0,losses:0,pending:0,push:0,void:0,pass:0,
      scored:0,error:0,absError:0,probabilities:0,squaredError:0});
    const v=groups.get(k);
    if(![...grades,'pass'].includes(grade))throw Error('invalid_result');
    v[grade==='win'?'wins':grade==='loss'?'losses':grade]++;
    if(key.category!=='winner')return;
    const o=r.outcome;
    if(o.marginError!=null){v.scored++;v.error+=o.marginError;v.absError+=o.absoluteMarginError;}
    if(o.brier!=null){v.probabilities++;v.squaredError+=o.brier;}
  }
  for(const r of rows){
    const {agent,model,league,prediction:p,outcome:o}=r;
    // Do not sum division slices. Each crossover appears once per side's
    // division and once in the independent, unfiltered league total.
    for(const division of [null,...new Set(r.divisions)]){
      const group={agent,model,method:r.method??null,league,division};
      add({...group,category:'winner'},r,o.result);
      if(p.call)add({...group,category:p.call.kind},r,o.callResult);
      if(p.paper)add({...group,category:'paper:'+p.paper.category},r,o.paperResult);
    }
  }
  const mean=(s,n)=>n?s/n:null;
  return [...groups.values()].map(({error,absError,squaredError,...s})=>({...s,
    winRate:mean(s.wins,s.wins+s.losses),meanMarginError:mean(error,s.scored),
    meanAbsoluteMarginError:mean(absError,s.scored),brier:mean(squaredError,s.probabilities)}));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {today,prior,rows}=await readHistory();
  const root=resolve(process.argv[2]??'outputs/forecast-history');
  mkdirSync(root,{recursive:true,mode:0o700});
  const dir=mkdtempSync(root+'/'+today+'-');
  const save=(name,data)=>writeFileSync(dir+'/'+name,data,{mode:0o600,flag:'wx'});
  save('forecasts.jsonl',rows.map(r=>JSON.stringify(r)).join('\n')+'\n');
  save('metrics.json',JSON.stringify({through:today,exportedAt:new Date().toISOString(),prior,groups:metrics(rows)},null,2)+'\n');
  console.log(JSON.stringify({dir,forecasts:rows.length,through:today,graded:rows.filter(r=>['win','loss'].includes(r.outcome.result)).length}));
}
