import test from 'node:test';
import assert from 'node:assert/strict';
import {attachTracking,boxPlayer,completedBox,contextFor,metrics,trackFor} from './prop-context.mjs';
import {propResearch,logRows} from '../prop-research.mjs';
import {sample} from '../feed.mjs';

const hour=3600000,now=Date.parse('2026-12-24T18:05:00Z'),clock=()=>now,iso=n=>new Date(n).toISOString();
const home='East Bay Storm',away='West River Otters',event='42',fixtureId='nba-espn-42';
const player='Jordan Example',source='https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event=42';
const target={event,fixtureId,home,away,player,teamId:'1',playerId:'100',homeId:'1',awayId:'2',metric:'threes',key:'a'.repeat(64),startsAt:iso(now+2*hour)};
const teams=[{id:'1',side:'home',name:home},{id:'2',side:'away',name:away}];
const keys=['minutes','points','fieldGoalsMade-fieldGoalsAttempted','threePointFieldGoalsMade-threePointFieldGoalsAttempted',
  'freeThrowsMade-freeThrowsAttempted','rebounds','assists','turnovers','steals','blocks','fouls'];
function box(live=true,id=event,start=now-hour){
 const status=live?{period:2,displayClock:'06:00',type:{name:'STATUS_IN_PROGRESS',completed:false,state:'in'}}:
   {type:{name:'STATUS_FINAL',state:'post',completed:true}};
 const competitors=teams.map((t,j)=>({homeAway:t.side,team:{id:t.id,displayName:t.name},score:live?'35':j?'100':'105'}));
 const header={id,season:{type:2,year:2027},competitions:[{id,date:iso(start),status,competitors}]};
 const players=teams.map((t,j)=>({team:{id:t.id},statistics:[{keys:[...keys],athletes:Array.from({length:5},(_,i)=>({
   active:true,starter:true,didNotPlay:false,ejected:false,athlete:{id:String(100*Number(t.id)+i),displayName:i||j?'Tester '+j+i:player},
   stats:live?['18','7','3-6','1-3','0-1','3','2','1','1','0','1']:['48',j?'20':'21','8-18',j?'2-5':'3-6','2-3','8','5','2','1','0','2']
 }))}]}));
 const stats=teams.map((t,j)=>({team:{id:t.id},statistics:Object.entries({
   'fieldGoalsMade-fieldGoalsAttempted':'40-90','threePointFieldGoalsMade-threePointFieldGoalsAttempted':j?'10-25':'15-30',
   'freeThrowsMade-freeThrowsAttempted':'10-15',totalRebounds:'40',assists:'25',steals:'5',blocks:'0',totalTurnovers:'10',offensiveRebounds:'9'
 }).map(([name,displayValue])=>({name,displayValue}))}));
 return {header,boxscore:{players,teams:stats}};
}
function fixture(metric='threes'){
 const data=box(),startsAt=iso(now-hour),observedAt=iso(now-1000);
 const p={league:'nba',kind:'player_prop',player,playerInfo:{playerId:'100',team:home},metric,home,away,fixtureId,
   game:{league:'nba',fixtureId,espnEventId:event,teams,date:startsAt},marketId:'pm:1',tokenId:'555',side:'yes',operator:'gt',line:10.5,startsAt,inPlay:true};
 const actual={points:7,threes:1,rebounds:3,assists:2,steals:1,blocks:0}[metric];
 const q={at:iso(now),live:{period:2,phase:'Play',clock:'06:00',away:35,home:35,awayId:'2',homeId:'1',metric,
   actual,playerId:'100',eventId:event,observedAt,checkedAt:iso(now)}};
 return {p,q,observedAt,box:{observedAt,data}};
}
test('every live metric comes from the very same signed score and complete player box',async()=>{
 for(const metric of metrics){
   const {p,q,box}=fixture(metric);
   const v=trackFor(p,q,box,now);
   assert.equal(v?.actual,q.live.actual,metric);assert.deepEqual(v.totals,[90,90]);
   assert.equal(v.minutes,18);assert.equal(v.tpa,3);assert.equal(v.fga,6);
   const samples=[null,{quote:q}];
   await attachTracking(samples,[null,p],new Map([[source,Promise.resolve(box)]]),now);
   assert.deepEqual(samples[1].track,v);
   assert.equal(trackFor(p,q,box,now+30000),undefined);
 }
});
test('clock, shirt, status, shooting arithmetic, score and minutes cannot be guessed',()=>{
 for(const change of [
   f=>f.q.live.clock='05:59',f=>f.q.live.playerId='101',f=>f.q.live.actual++,f=>f.q.live.home++,
   f=>f.box.observedAt=iso(now-2000),f=>f.p.playerInfo.team=away,
   (f,a)=>a.active=false,(f,a)=>a.ejected=true,(f,a)=>a.didNotPlay=true,(f,a)=>a.stats[2]='1-2',
   (f,a)=>a.stats[0]='--',(f,a)=>a.stats[3]='1-0',(f,a)=>a.athlete.displayName='Wrong Player',
   (f,a,g)=>g.athletes.push(a),(f,a,g)=>g.keys[3]='minutes'
 ]){
   const f=fixture(),g=f.box.data.boxscore.players[0].statistics[0];
   change(f,g.athletes[0],g);
   assert.equal(trackFor(f.p,f.q,f.box,now),undefined,String(change));
 }
 const g=box().boxscore.players[0].statistics[0];g.athletes[0].stats[0]='11:30';
 assert.equal(boxPlayer(g,g.athletes[0]).minutes,11.5);
});
test('a substitution can disprove a plausible active five without altering the ordinary quote',async()=>{
 const {p,q,box}=fixture(),unchanged=structuredClone(q);
 const change=(incoming,outgoing,period=2,time='7:00')=>({type:{text:'Substitution'},team:{id:'1'},
   participants:[incoming,outgoing].map(id=>({athlete:{id}})),period:{number:period},clock:{displayValue:time},wallclock:iso(now-5000)});
 const leaving=change('110','100'),entering=change('100','110'),other=change('111','112');
 for(const plays of [[leaving],[leaving,other],[entering,leaving],[change('100','110',2,'5:00')],
     [{...entering,team:{id:'2'}}],[{...entering,wallclock:iso(now+60000)}],[change('100','100')]]){
   box.data.plays=plays;
   assert.equal(trackFor(p,q,box,now),undefined);
   const sample={quote:q};
   await attachTracking([sample],[p],new Map([[source,Promise.resolve(box)]]),now);
   assert.equal(sample.track,undefined);assert.deepEqual(sample.quote,unchanged);
 }
 for(const plays of [[leaving,entering],[other],[change('110','100',1)],[],undefined]){
   box.data.plays=plays;assert.equal(trackFor(p,q,box,now)?.onCourt,true);
 }
 // Check the bench case with a substitute on the court.
 const athletes=box.data.boxscore.players[0].statistics[0].athletes;
 const bench=structuredClone(athletes[0]);bench.athlete={id:'110',displayName:'Bench'};
 bench.stats=bench.stats.map(x=>x.includes('-')?'0-0':'0');bench.starter=false;
 athletes[0].active=false;athletes.push(bench);
 box.data.plays=[leaving];assert.equal(trackFor(p,q,box,now)?.onCourt,false);
 box.data.plays=[entering];assert.equal(trackFor(p,q,box,now),undefined);
});
test('one signed sample negotiates optional tracking without extra reads or changed prices',async()=>{
 for(const mode of ['old','new','bad']){
   const f=fixture(),posts=[];
   const get=async(url,init)=>{
     assert.equal(url,'https://watchthedesk.com/api/desk-autopilot/price-feed');
     const data=JSON.parse(init.body);posts.push(data);
     if(data.action==='contracts')return Response.json({ok:true,sets:[{day:'2026-12-24',positions:[f.p]}],propTracking:mode==='old'?0:1});
     return Response.json({ok:true,accepted:1});
   };
   const current=Date.now();f.p.startsAt=f.p.game.date=iso(current-hour);
   f.q.live.observedAt=f.box.observedAt=iso(current-1000);f.q.live.checkedAt=f.q.at=iso(current);
   f.box.data.header.competitions[0].date=f.p.startsAt;
   const read=async(rows,{scoreCache})=>{scoreCache.set(source,Promise.resolve(mode==='bad'?null:f.box));return [f.q];};
   const answer=await sample({get,read,secret:'local-only-offline'.repeat(3),signal:new AbortController().signal});
   assert.equal(answer.accepted,1);assert.equal(posts.length,2);
   assert.deepEqual(posts[1].samples[0].quote,f.q);
   assert.equal(!!posts[1].samples[0].track,mode==='new');
 }
});
test('context requires final season scores and exact teams, excludes the player from teammate workload',()=>{
 const d=box(false),g=completedBox(d,event,now-hour,'1','2');
 assert.ok(g);assert.equal(completedBox(d,event,now-hour,'2','1'),undefined);
 assert.equal(completedBox(box(),event,now-hour,'1','2'),undefined);
 const f=contextFor('100','1','2','threes',[g],[g],['100','101','102'].map((id,i)=>({athlete:{id},status:i===2?'Questionable':'Out'})));
 assert.deepEqual(f.usage[0].slice(2),[48,3,.2,.2,.2,true]);
 assert.equal(f.defense[0][2],15);
 d.header.competitions[0].competitors[0].score='104';assert.equal(completedBox(d,event,now-hour,'1','2'),undefined);
});
test('history stops at role changes and bad attempts, excludes current and future games',()=>{
 const row=(id,n,teamId='1')=>({eventId:id,teamId,date:iso(now-n*hour),stats:{minutes:30,points:12,field_goal_attempts:11,free_throw_attempts:2,three_point_attempts:4}});
 const list=[row('5',-5),row('42',10),row('6',22),row('7',50,'2'),row('8',80)];
 const run=games=>logRows({games,teamId:'1',fixtureId:event,fixtureAt:iso(now-hour)},'points',now);
 assert.deepEqual(run(list),[['6',now-22*hour,30,12,11,4,2]]);
 list[2].stats.three_point_attempts=null;assert.deepEqual(run(list),[]);
});
test('supplement rebinds the current schedule, roster, injury list, all player logs and completed context',async()=>{
 const times=Array.from({length:16},(_,i)=>now-(i+1)*36*hour);
 const events=times.map((t,i)=>({eventId:String(300+i),stats:['31','8-18','3-6','2-3']}));
 const req={version:1,targets:[target]},packet={day:'2026-12-24',slot:now-now%900000};
 for(const mode of ['ok','offline','team','stale','out','missing','final','source']){
   const read=async url=>{
     const u=new URL(url),id=u.pathname.split('/').at(-2);
     assert.match(u.hostname,/^site(?:\.web)?\.api\.espn\.com$/);
     if(mode==='offline')throw Error('offline');
     if(u.pathname.endsWith('/roster'))return Response.json({team:{id},season:{year:2027},athletes:id==='1'?[{id:'100',displayName:player}]:[]});
     if(u.pathname.endsWith('/gamelog'))return Response.json({names:['minutes',keys[2],keys[3],keys[4]],
       events:Object.fromEntries(events.map((r,i)=>[r.eventId,{gameDate:iso(times[i]),team:{id:'1'}}])),
       seasonTypes:[{displayName:'Regular Season',categories:[{type:'event',events}]}]});
     if(u.pathname.endsWith('/schedule')){
       const one=(event,t,pre)=>({id:event,date:iso(t),season:{year:2027},seasonType:{type:2},
         competitions:[{status:{type:pre?{state:'pre'}:{name:'STATUS_FINAL',state:'post',completed:true}},
           competitors:teams.map((v,j)=>({team:{id:v.id},score:{value:j?100:105}}))}]});
       return Response.json({team:{id},season:{year:2027},events:[one(event,now+2*hour,true),...events.map((e,i)=>one(e.eventId,times[i]))]});
     }
     if(u.pathname.endsWith('/summary')){
       const n=u.searchParams.get('event');
       if(n!==event)return Response.json(box(mode==='final',n,times[Number(n)-300]));
       const {header}=box(false,event,now+2*hour);
       header.competitions[0].status.type={name:'STATUS_SCHEDULED',state:'pre',completed:false};
       if(mode==='team')header.competitions[0].competitors[0].team.id='3';
       const injuries=[{team:{id:'1'},injuries:[{athlete:{id:mode==='out'?'100':'101'},status:'Out'}]}];
       return Response.json({header,injuries:mode==='missing'?[]:injuries},{headers:mode==='stale'?{age:'121'}:{}});
     }
     throw Error(url);
   };
   const {items:[x]}=await propResearch(packet,mode==='source'?{version:1,targets:[{...target,playerId:'500'}]}:req,{read,clock,cache:new Map()});
   if(mode==='out'||mode==='ok'||mode==='missing'){
     assert.equal(x.rows?.length,16,mode);assert.equal(x.usage.length,6);
     assert.equal(x.status,mode==='ok'?'not_listed':mode==='out'?'out':'unknown');
     if(mode==='ok')assert.equal(x.usage[0][5],.2);
   }else assert.equal(x.unverified,mode==='source'?'evidence':'schedule',mode);
 }
 await assert.rejects(propResearch(packet,{version:1,targets:[target,target]},{read:fetch,clock}),/prop_targets/);
});
