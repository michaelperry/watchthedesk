import {readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const schedule=readFileSync(new URL('../public/desk-schedule.js',import.meta.url),'utf8');
const rows=runInNewContext(schedule+'\npublishedFixtures',{}, {timeout:1000});
const leagues={'NBA':'nba','NBA Cup':'nba','NHL':'nhl','NFL':'nfl','NCAA football':'ncaaf','NCAA men’s basketball':'ncaam'};
const selected=rows.flatMap(f=>{
 const league=leagues[f.league];
 const id=String(f.sourceFixtureId??'');
 if(!league||!id||!Number.isFinite(Date.parse(f.startsAt)))return [];
 return [{league,id,publicId:f.id,start:f.startsAt,away:f.awayCode,home:f.homeCode,awayName:f.away,homeName:f.home,neutral:f.order==='vs'}];
});
if(!selected.some(f=>f.league==='nba')||!selected.some(f=>f.league==='nhl'))throw Error('Scoreboard source is missing scheduled leagues');
writeFileSync(new URL('../worker/scoreboard-fixtures.generated.json',import.meta.url),JSON.stringify(selected)+'\n');
