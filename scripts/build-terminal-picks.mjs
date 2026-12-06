import ts from 'typescript';
import {readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {pathToFileURL} from 'node:url';
import {terminalEditions} from './build-terminal-editions.mjs';

const names=[
 ['desk-schedule.js','publishedFixtures'],
 ['desk-picks-nov25.js','nov25GamesPicks'],
 ['desk-spreads.js','publishedSpreads publishedAnchorChoices'],
 ['desk-picks-nov27-28.js','weekendGamesPicks'],
 ['desk.js','slatePicks legacyGames windows pacificTimeZone pacificKeyFormat timeFormat pacificDay releasedGames validPicks utcMillis scoreNumber scoreWinner matchesScoreFixture validScoreForecast showBookieBaseline agents predictors visiblePicks predictionPicks spreadEdition anchorChoices spreadHandicap stringValue neonBenchmarks neonBenchmark']
];
const read=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
function selected(name,need,raw){
 const wanted=new Set(need.split(' ')), out=[];
 const ast=ts.createSourceFile(name,raw,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 for(const stmt of ast.statements){
  if(ts.isFunctionDeclaration(stmt)&&wanted.delete(stmt.name?.text))out.push(stmt.getText(ast));
  if(ts.isVariableStatement(stmt)){
   for(const d of stmt.declarationList.declarations){
    if(ts.isIdentifier(d.name)&&wanted.delete(d.name.text))out.push('const '+d.getText(ast)+';');
   }
  }
 }
 if(wanted.size)throw Error('Public pick selectors changed: '+[...wanted].join(', '));
 return out.join('\n');
}

export function nativePicks(now=Date.now(), source=read) {
 const nowDay=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
 const featureByDay=Object.fromEntries(terminalEditions(source('desk.js'))
   .filter(row=>Date.parse(row.visibleFrom)<=now).map(row=>[row.day,row.page.slice(1)]));
 class Clock extends Date{
  constructor(...args){super(...(args.length?args:[now]));}
  static now(){return now;}
 }
 const part=names.map(([f,n])=>selected(f,n,source(f))).join('\n');
 const days=runInNewContext(part+String.raw`
 ;(()=>{
   const today=pacificDay(new Date());
   const tomorrow=new Date(today+"T12:00:00Z");
   tomorrow.setUTCDate(tomorrow.getUTCDate()+1);
   return [today,tomorrow.toISOString().slice(0,10)].map(day=>({
     day, games:releasedGames.filter(g=>pacificDay(new Date(g[7]))===day).map(g=>{
       const [away,awayName,home,homeName,,,,,]=g;
       const team=x=>x===away?awayName:x===home?homeName:null;
       const predictions=predictionPicks(g), choices=anchorChoices(g), edition=spreadEdition(g);
       const text=x=>typeof x==="string"&&x.trim()?x.trim():null;
       return {id:g[6],away:awayName,home:homeName,picks:predictors.flatMap(([key])=>{
         const pick=predictions[key], choice=choices[key], spread=edition?.picks?.[key];
         const verified=pick&&Date.parse(pick.receivedAt)<=Date.now()?pick:null;
         const signed=spread&&Date.parse(spread.receivedAt)<=Date.now()&&spread.team
            ?{team:team(spread.team),points:spreadHandicap(g,edition.line,spread),reason:text(spread.reason)}:null;
         if(!verified&&!choice&&!signed)return [];
         const score=verified?validScoreForecast(g,verified):null;
         return [{anchor:key==="openai"?"dot":key,
           forecast:verified?{team:team(verified.winner),awayScore:score?.awayScore??null,homeScore:score?.homeScore??null,
             reason:text(verified.reason),counterpoint:text(verified.counterpoint),receivedAt:verified.receivedAt}:null,
           market:choice?{kind:choice.kind,team:team(choice.team),points:choice.kind==="spread"?choice.points:null,reason:text(choice.reason)}:null,
           spread:signed}];
       })};
     })
   }))
 })()
 `,{Date:Clock,URL},{timeout:3500});
 if(days[0]?.day!==nowDay.format(new Date(now)))throw Error('Pacific day mismatch');
 return {schemaVersion:1,days:days.map(day=>({...day,episode:featureByDay[day.day]??null}))};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 writeFileSync(new URL('../dist/client/desk-terminal-picks-v1.json',import.meta.url),JSON.stringify(nativePicks())+'\n');
}
