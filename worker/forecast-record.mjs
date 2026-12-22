// Only immutable, server-accepted active-version picks are scored. Each model
// keeps one outright forecast and one featured call; these are distinct records.
const names=['openai','claude','grok','muse','neon'];
const version='independent-v2';
const half=n=>Number.isFinite(n)&&Number.isInteger(n*2)&&Math.abs(n)<=80;
const sentence=s=>typeof s==='string'&&s.length<=220&&s.trim().length>=12&&!/[<>\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]|https?:|www\./i.test(s);
function validFeed(x,at,market){
 try{
  const u=new URL(x.source),age=at-Date.parse(x.observedAt);
  if(u.protocol!=='https:'||u.username||u.password||u.port||x.source.length>1024||!(age>=0&&age<=900000))return false;
  if(market)return (u.hostname==='gateway.polymarket.us'||u.hostname==='polymarket.us'&&u.pathname.startsWith('/sports/'))&&
    x.provider==='Polymarket US'&&Number.isFinite(x.homeProbability)&&x.homeProbability>0&&x.homeProbability<1;
  return u.hostname==='site.api.espn.com'&&x.provider==='ESPN / DraftKings'&&half(x.homePoints)&&x.homePoints!==0;
 }catch{return false;}
}
export function validForecast(p,f){
 if(p.strategy==null)return !p.call&&!p.benchmark&&!p.condition&&!p.offeredLine;
 if(p.strategy!==version||p.league!==f.league||!p.call||!Array.isArray(p.inputFacts)||p.inputFacts.length<2||p.inputFacts.length>16||
   !p.inputFacts.every(v=>typeof v==='string'&&v.length<=800)||!Array.isArray(p.factIndices)||p.factIndices.length!==2||
   !p.factIndices.every(i=>Number.isInteger(i)&&i>=0&&i<p.inputFacts.length)||p.factIndices[0]===p.factIndices[1])return false;
 const t=Date.parse(p.receivedAt),l=p.offeredLine,c=p.call,d=p.condition;
 if(p.evidenceAt!=null&&!(Date.parse(p.evidenceAt)<=t))return false;
 if(p.winnerProbability!=null&&!(Number.isFinite(p.winnerProbability)&&p.winnerProbability>=.5&&p.winnerProbability<1))return false;
 if((p.benchmark&&!validFeed(p.benchmark,t,true))||(l&&!validFeed(l,t,false)))return false;
 if(d&&(![p.away,p.home].includes(d.team)||!half(d.minPoints)||!sentence(d.reason)))return false;
 const sign=d?.team===p.home?1:-1;
 const shouldCover=d&&l&&l.homePoints*sign>=d.minPoints&&sign*(p.homeScore-p.awayScore+l.homePoints)>0;
 if(shouldCover)return c.kind==='spread'&&c.team===d.team&&c.reason===d.reason&&c.points===sign*l.homePoints&&
  !!c.line&&['provider','observedAt','homePoints','source'].every(k=>c.line[k]===l[k]);
 return c.kind==='straight_up'&&c.team===p.winner&&c.points===null&&c.reason===p.reason&&c.line==null;
}
// The wager journal is independent of the outright forecast and featured call.
// Only settled, non-refunded stakes enter ROI. An open call never counts as a loss.
const types=['favorite','underdog','spread','prop','even'];
const totals=()=>({settled:0,risk:0,profit:0,roi:null,wins:0,losses:0,pending:0,pushes:0,voids:0});
const paired=()=>({settled:0,risk:0,profit:0,roi:null,baselineProfit:0,baselineRoi:null});
const category=()=>({...totals(),paired:paired()});
const valueRecord=()=>({...category(),passes:0,decisions:0,passRate:null,allFavorites:totals(),
 byType:Object.fromEntries(types.map(t=>[t,category()]))});
function paperData(r){
 let p=r.paper;
 if(typeof p==='string')try{p=JSON.parse(p);}catch{return null;}
 if(!p||typeof p!=='object'||!['pass','pick'].includes(p.decision))return null;
 if(p.decision==='pass')return p;
 if(!types.includes(p.category)||!odds(p.decimalOdds))return null;
 if(p.category==='prop')return p;
 if(![r.home,r.away].includes(p.team)||(p.category==='spread'&&!half(p.points)))return null;
 return p;
}
const odds=n=>Number.isFinite(n)&&n>1&&n<=1001;
const cents=n=>Math.round(n*1e9)/1e9;
function grade(team,points,r,f,voided){
 if(voided)return 'void';
 if(!f||![f.a,f.h].every(x=>Number.isSafeInteger(x)&&x>=0))return 'pending';
 const margin=(team===r.home?f.h-f.a:f.a-f.h)+points;
 return margin===0?'push':margin>0?'win':'loss';
}
// A sportsbook ticket pays quoted decimal odds less 0.5 probability points
// of execution cost on either outcome. PM prop odds already include costs.
function settle(v,result,decimal,prop=false){
 if(result==='pending'){v.pending++;return null;}
 if(result==='push'||result==='void'){v[result==='push'?'pushes':'voids']++;return null;}
 const gain=cents((result==='win'?decimal:0)-1-(prop?0:.005*decimal));
 v.settled++;v.risk++;v[result==='win'?'wins':'losses']++;
 v.profit=cents(v.profit+gain);v.roi=v.profit/v.risk;
 return gain;
}
function pair(target,profit,baselineProfit){
 const v=target.paired;
 v.settled++;v.risk++;v.profit=cents(v.profit+profit);v.baselineProfit=cents(v.baselineProfit+baselineProfit);
 v.roi=v.profit/v.risk;v.baselineRoi=v.baselineProfit/v.risk;
}
function decision(v,pass){
 v.decisions++;v.passes+=Number(pass);v.passRate=v.passes/v.decisions;
}
function favorite(p,r,f){
 const b=p.baseline;
 if(!b||![r.home,r.away].includes(b.team)||!odds(b.decimalOdds))return null;
 const canceled=p.category!=='prop'&&p.outcome==='void';
 return {grade:grade(b.team,0,r,f,canceled),odds:b.decimalOdds};
}
function journal(v,{p,r,f},options={}){
 const pass=p.decision==='pass',b=favorite(p,r,f);
 if(!options.grouped)decision(v,pass);
 if(!options.grouped&&b)settle(v.allFavorites,b.grade,b.odds);
 if(pass)return;
 const prop=p.category==='prop',byType=v.byType[p.category];
 const result=prop?(['win','loss','void'].includes(p.outcome)?p.outcome:'pending'):
   grade(p.team,p.category==='spread'?p.points:0,r,f,p.outcome==='void');
 const profit=settle(v,result,p.decimalOdds,prop);
 settle(byType,result,p.decimalOdds,prop);
 if(profit==null||!b||!['win','loss'].includes(b.grade))return;
 const baselineProfit=cents((b.grade==='win'?b.odds:0)-1-.005*b.odds);
 pair(v,profit,baselineProfit);pair(byType,profit,baselineProfit);
}
// Pool distinct game selections at their first filed price. A five-way
// agreement isn't five independent observations. The favorite-only portfolio
// still risks one unit per unique priced game, even if all five abstain.
function pool(v,entries){
 entries.sort((a,b)=>(Date.parse(a.p.pricedAt??a.r.filed)||0)-(Date.parse(b.p.pricedAt??b.r.filed)||0)||a.r.agent.localeCompare(b.r.agent));
 decision(v,entries.every(x=>x.p.decision==='pass'));
 const selections=new Set();let compared=false;
 for(const entry of entries){
  const {p,r,f}=entry,b=favorite(p,r,f);
  if(b&&!compared){settle(v.allFavorites,b.grade,b.odds);compared=true;}
  if(p.decision==='pass')continue;
  const key=p.category==='prop'?JSON.stringify(['prop',p.marketId,p.tokenId,p.side]):
    JSON.stringify([p.category==='spread'?'spread':'winner',p.team,p.category==='spread'?p.points:null]);
  if(selections.has(key))continue;
  selections.add(key);journal(v,entry,{grouped:true});
 }
}
const tally=()=>({wins:0,losses:0,pushes:0,voids:0,pending:0,graded:0});
function record(){
 return {winner:tally(),straight_up:tally(),spread:tally(),matched:tally(),favorite:tally(),
  forecast:{expected:0,graded:0,wins:0,brierSum:0},gained:0,givenUp:0,offered:0,researched:0,entries:0};
}
function add(t,g){
 if(g==='pending'||g==='voids'||g==='pushes'){t[g]++;return;}
 t.graded++;t[g?'wins':'losses']++;
}
function update(s,r,f){
 const hit=!f?'pending':f.a===f.h?'voids':(r.w===r.home)===(f.h>f.a);
 s.entries++;if(r.line)s.offered++;if(r.research)s.researched++;
 add(s.winner,hit);
 if(r.kind==='spread'){
  const edge=f?(r.team===r.home?f.h-f.a:f.a-f.h)+r.points:0;
  add(s.spread,!f?'pending':edge===0?'pushes':edge>0);
 }else if(r.kind==='straight_up')add(s.straight_up,hit);
 if(typeof hit!=='boolean')return;
 if(r.prob!=null){
  s.forecast.graded++;s.forecast.expected+=r.prob;s.forecast.wins+=Number(hit);
  s.forecast.brierSum+=(r.prob-Number(hit))**2;
 }
 if(r.market!=null&&r.market!==.5){
  const right=(r.market>.5)===(f.h>f.a);
  add(s.matched,hit);add(s.favorite,right);
  if(hit&&!right)s.gained++;if(!hit&&right)s.givenUp++;
 }
}
export function summarize(rows,finals,from,through){
 const agents=Object.fromEntries(names.map(k=>[k,{...record(),value:valueRecord()}]));
 const leagues=Object.create(null),groups=new Map(),majority=record(),value=valueRecord(),paperGroups=new Map();
 for(const r of rows){
  if(!names.includes(r.agent)||!['spread','straight_up'].includes(r.kind))continue;
  const id=r.day+'|'+r.game;
  if(!groups.has(id))groups.set(id,new Map());
  const group=groups.get(id);if(group.has(r.agent))continue;
  group.set(r.agent,r);
  const match=finals.get(id);
  const f=match&&match.home===r.home&&match.away===r.away?match:null;
  const league=leagues[r.sport]??=Object.create(null);
  const agent=agents[r.agent],sport=league[r.agent]??={...record(),value:valueRecord()};
  update(agent,r,f);update(sport,r,f);
  const p=paperData(r);
  if(p){
   const entry={p,r,f};
   journal(agent.value,entry);journal(sport.value,entry);
   if(!paperGroups.has(id))paperGroups.set(id,[]);
   paperGroups.get(id).push(entry);
  }
 }
 for(const [id,group] of groups){
  if(group.size!==5)continue;
  const votes=[...group.values()],first=votes[0],f=finals.get(id);
  if(!votes.every(v=>v.home===first.home&&v.away===first.away))continue;
  const home=votes.filter(v=>v.w===v.home).length;
  // Only identical quote snapshots support a majority market comparison.
  const same=votes.every(v=>v.market===first.market&&v.quoted===first.quoted&&v.contract===first.contract);
  update(majority,{...first,kind:null,w:home>=3?first.home:first.away,prob:null,market:same?first.market:null,line:null,research:null},
   f&&f.home===first.home&&f.away===first.away?f:null);
 }
 for(const entries of paperGroups.values())pool(value,entries);
 return {strategy:version,from,through,agents,leagues,majority,value};
}
const cached=new WeakMap();
export async function forecastRecord(db,today,from,now){
 const stored=cached.get(db);
 if(stored?.day===today&&now>=stored.at&&now-stored.at<90000)return stored.data;
 const finals=new Map(),rows=[];
 // Select just the fields used for grading. Never load replies or private research here.
 const query=async(sql,low,high)=>(await db.prepare(sql).bind(low,high).all()).results;
 const day=n=>new Date(Date.parse(from+'T12:00Z')+86400000*n).toISOString().slice(0,10);
 for(let start=0;day(start)<=today;start+=7){
  const low=day(start),high=day(start+6)<today?day(start+6):today;
  const [picks,results]=await Promise.all([
    query(`SELECT j.day, j.provider agent, p.value->>'fixtureId' game, p.value->>'league' sport,
      p.value->>'home' home,p.value->>'away' away,p.value->>'winner' w,p.value->>'winnerProbability' prob,
      p.value->>'$.call.kind' kind,p.value->>'$.call.team' team,p.value->>'$.call.points' points,
      p.value->>'$.benchmark.homeProbability' market,p.value->>'$.benchmark.observedAt' quoted,
      p.value->>'$.benchmark.source' contract,p.value->>'$.offeredLine.homePoints' line,p.value->>'evidenceAt' research,
      p.value->>'receivedAt' filed,t.value paper
      FROM desk_auto_jobs j,json_each(j.accepted) p
      LEFT JOIN json_each(j.result) t ON t.key=(p.value->>'fixtureId')
      WHERE j.day BETWEEN ? AND ? AND j.kind='picks'
      AND j.state='published' AND p.value->>'strategy'='independent-v2'`,low,high),
    query(`SELECT d.day, f.value->>'fixtureId' game, f.value->>'away' away, f.value->>'home' home,
      f.value->>'awayScore' a, f.value->>'homeScore' h FROM desk_auto_days d,json_each(d.finals) f WHERE d.day BETWEEN ? AND ?`,low,high)
  ]);
  rows.push(...picks);for(const r of results)finals.set(r.day+'|'+r.game,r);
 }
 const data=summarize(rows,finals,from,today);
 cached.set(db,{at:now,day:today,data});return data;
}

// The public rankings are a sparse daily ledger. Keep the older rolling
// forecast record, including its separate unpriced accuracy sample, intact.
const rankPolicy='net-roi-v1';
const rankingCache=new WeakMap();
const shiftDay=(day,n)=>new Date(Date.parse(day+'T12:00Z')+n*86400000).toISOString().slice(0,10);
async function rankBlock(db,low,high){
 // Filter out passes before expanding accepted forecasts. Project only the
 // grading fields, never the full ticket, evidence, private receipt or reply.
 const picks=(await db.prepare(`SELECT j.day,j.provider agent,t.key game,p.value->>'league' sport,
    p.value->>'home' home,p.value->>'away' away,
    t.value->>'category' category,t.value->>'team' team,t.value->>'points' points,
    t.value->>'decimalOdds' decimalOdds,t.value->>'outcome' outcome,
    t.value->>'$.baseline.team' favoriteTeam,t.value->>'$.baseline.decimalOdds' favoriteOdds
    FROM desk_auto_jobs j
    CROSS JOIN json_each(CASE WHEN json_valid(j.result) THEN j.result END) t
    CROSS JOIN json_each(CASE WHEN json_valid(j.accepted) THEN j.accepted END) p
    WHERE j.day BETWEEN ? AND ? AND j.kind='picks' AND j.state='published'
    AND t.type='object' AND t.value->>'policy'=? AND t.value->>'decision'='pick'
    AND p.type='object' AND p.value->>'strategy'=? AND p.value->>'$.call.kind' IN ('straight_up','spread')
    AND t.key=p.value->>'fixtureId' AND (t.value->>'fixtureId' IS NULL OR t.value->>'fixtureId'=t.key)
    ORDER BY j.day,j.rowid,p.key`).bind(low,high,rankPolicy,version).all()).results;
 if(!picks.length)return [];
 const scores=(await db.prepare(`SELECT d.day,f.value->>'fixtureId' game,f.value->>'homeScore' h,f.value->>'awayScore' a,
    f.value->>'home' home,f.value->>'away' away FROM desk_auto_days d,
    json_each(CASE WHEN json_valid(d.finals) THEN d.finals END) f WHERE d.day BETWEEN ? AND ? AND f.type='object'`).bind(low,high).all()).results;
 const finals=new Map(scores.map(f=>[f.day+'|'+f.game,f]));
 const seen=new Set(),groups=new Map();
 for(const r of picks){
  if(!names.includes(r.agent)||typeof r.sport!=='string'||!r.sport.trim()||r.sport.length>128||
     !r.game||!r.home||!r.away||r.home===r.away)continue;
  const id=r.day+'|'+r.game,key=id+'|'+r.agent;
  if(seen.has(key))continue;
  const p=paperData({...r,paper:{decision:'pick',category:r.category,team:r.team,points:r.points,
    decimalOdds:r.decimalOdds,outcome:r.outcome,baseline:{team:r.favoriteTeam,decimalOdds:r.favoriteOdds}}});
  if(!p)continue;
  seen.add(key);
  const result=finals.get(id);
  const f=result&&result.home===r.home&&result.away===r.away?result:null;
  const group=JSON.stringify([r.day,r.sport,r.agent]);
  if(!groups.has(group))groups.set(group,{day:r.day,sport:r.sport,agent:r.agent,value:valueRecord()});
  journal(groups.get(group).value,{p,r,f},{grouped:true});
 }
 const rows=[];
 for(const {day,sport,agent,value} of groups.values())for(const type of types){
  const v=value.byType[type],m=v.paired;
  if(v.settled||v.pending||v.pushes||v.voids)rows.push([day,sport,agent,type,v.wins,v.losses,v.profit,
   v.pending,v.pushes,v.voids,m.settled,m.profit,m.baselineProfit]);
 }
 return rows;
}
export async function agentRankings(db,today,now){
 const old=rankingCache.get(db);
 if(old?.day===today&&now>=old.at&&now-old.at<90000)return old.data;
 const first=(await db.prepare("SELECT day FROM desk_auto_jobs WHERE day<=? AND kind='picks' AND state='published' AND result IS NOT NULL AND result!='{}' ORDER BY day LIMIT 1")
  .bind(today).all()).results[0]?.day;
 const rows=[],blocks=new Map();
 // Walk bounded windows from the oldest price journal. Settled history can be
 // reused. Recheck pending props even if the daily final's timestamp is unchanged.
 for(let low=first;low&&low<=today;){
  const last=shiftDay(low,27),high=last<today?last:today;
  const key=low+'|'+high,previous=old?.blocks.get(key);
  let block=previous;
  if(!previous||now<previous.at||now>=previous.until){
   const data=await rankBlock(db,low,high);
   const active=high>=shiftDay(today,-1)||data.some(r=>r[7]);
   block={data,at:now,until:now+(active?90000:21600000)};
  }
  blocks.set(key,block);
  for(const row of block.data)rows.push(row);
  low=shiftDay(high,1);
 }
 const data={policy:rankPolicy,from:rows[0]?.[0]??null,through:today,rows};
 rankingCache.set(db,{day:today,at:now,blocks,data});
 return data;
}
