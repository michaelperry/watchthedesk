// Optional research, requested by the authenticated paper simulator *after*
// the control shortlist is fixed. No quotes, player grades or provider keys
// are ever sent to ESPN. The control sampler never waits for schedule data.
const sports={nba:'basketball/nba',nhl:'hockey/nhl'};
const numeric=id=>typeof id==='string'&&/^\d{1,20}$/.test(id);
const cached=new Map();
const hour=3600000;
const size=x=>Buffer.byteLength(JSON.stringify(x));
const yearAt=t=>new Date(t).getUTCFullYear()+(new Date(t).getUTCMonth()>=7?1:0);

export function teamForm(data,id,season,at){
 if(String(data?.team?.id)!==id||Number(data.season?.year)!==season||!Array.isArray(data.events))return;
 const games=[],pending=[],seen=new Set();
 for(const e of data.events){
   if(e?.season?.year!==season||e.seasonType?.type!==2)continue;
   const t=Date.parse(e.date),event=String(e.id),c=e.competitions?.[0],s=c?.status?.type;
   if(!Number.isFinite(t)||!numeric(event)||seen.has(event)||c?.competitors?.length!==2)return;
   seen.add(event);
   const own=c.competitors.find(v=>String(v.team?.id)===id),opp=c.competitors.find(v=>v!==own);
   if(!own||!opp||!numeric(String(opp.team?.id))||String(opp.team.id)===id)return;
   if(t>=at||!s?.completed||s.state!=='post'||s.name!=='STATUS_FINAL'){
     if(t>=at-6*hour)pending.push([event,t,String(opp.team.id)]);
     continue;
   }
   const a=own.score?.value,b=opp.score?.value;
   if(![a,b].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=250)||a===b)return;
   games.push([event,t,a,b,String(opp.team.id)]);
 }
 games.sort((a,b)=>b[1]-a[1]);
 return {at,id,season,games:games.slice(0,20),pending};
}

async function schedule(league,id,season,read,clock){
 const key=[league,id,season].join(':'),now=clock(),prior=cached.get(key);
 if(prior&&prior.at<=now&&now-prior.at<30*60000)return prior;
 const url='https://site.api.espn.com/apis/site/v2/sports/'+sports[league]+'/teams/'+id+
   '/schedule?season='+season+'&seasontype=2';
 const response=await read(url);
 if(!response.ok||Number(response.headers.get('content-length'))>5e6)return;
 const result=teamForm(await response.json(),id,season,clock());
 if(result){
   if(cached.size>=96)cached.delete(cached.keys().next().value);
   cached.set(key,result);
 }
 return result;
}

// A separate observation of the *same line*. This feed reports when we
// read ESPN, not when the underlying book last changed its price.
function reference(p,markets){
 if(!['spreads','h2h'].includes(p.kind)||!['home','away'].includes(p.side))return;
 const matches=markets.filter(m=>m.id==='espn:'+p.game.espnEventId+':'+p.kind&&
   ['league','fixtureId','startsAt','away','home','kind'].every(k=>m[k]===p[k])&&
   m.source==='ESPN / DraftKings'&&m.paperOnly&&m.outcomes?.length===2);
 if(matches.length!==1)return;
 const m=matches[0],own=m.outcomes.find(o=>o.side===p.side),opp=m.outcomes.find(o=>o.side===(p.side==='home'?'away':'home'));
 if(!own||!opp||(own.line??null)!==(p.line??null)||
    (p.kind==='spreads'?own.line!==-opp.line:opp.line!=null)||own.observedAt!==opp.observedAt)return;
 return {side:p.side,line:p.line??null,decimal:[own.decimalPrice,opp.decimalPrice],at:own.observedAt};
}

export async function paperEvidence(packet,windows,markets,{read,clock}){
 const {day,slot,candidates}=packet;
 const out={action:'paper-evidence',day,slot,version:1,items:[],teams:[]};
 const jobs=new Map();
 for(const p of candidates){
   if(!Object.hasOwn(sports,p.league)||!numeric(p.game?.espnEventId)||p.game.inPlay)continue;
   const item={marketId:p.marketId,tokenId:p.tokenId};
   const form=windows.get(p.marketId),ref=reference(p,markets);
   if(form&&p.kind==='player_prop')item.form=form;
   if(ref)item.reference=ref;
   if(size({...out,items:[...out.items,item]})<=64000)out.items.push(item);
   const season=yearAt(Date.parse(p.startsAt));
   for(const team of p.game.teams??[]){
     const id=String(team.id);
     if(!numeric(id))continue;
     const key=p.league+':'+id;
     jobs.set(key,{league:p.league,id,season});
   }
 }
 const queue=[...jobs.values()],results=[];
 async function next(){
   while(queue.length){
     const {league,id,season}=queue.shift();
     try{
       const team=await schedule(league,id,season,read,clock);
       if(!team)continue;
       // Include the next scheduled opponent, and any intervening event.
       // Never describe a gap as rest if the team still has a game to play.
       const pending=team.pending.filter(([,t])=>t<=team.at+74*hour);
       results.push({...team,league,pending});
     }catch{/* Incomplete evidence stays absent. Never downgrade a control scan. */}
   }
 }
 await Promise.all(Array.from({length:4},next));
 for(const {league,id} of jobs.values()){
   const team=results.find(t=>t.league===league&&t.id===id);
   if(team&&size({...out,teams:[...out.teams,team]})<=64000)out.teams.push(team);
 }
 return out;
}
