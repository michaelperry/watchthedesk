import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
const {fixtures,sources}=runInNewContext(read('desk-schedule.js')+'\n;({fixtures:publishedFixtures,sources:publishedSources})');
const js=read('desk.js');
const day=x=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(x));
const days=['2026-12-15','2026-12-16'];
test('official pro fixtures match Pacific day, source identity and unique schedule keys',()=>{
  const rows=fixtures.filter(f=>days.includes(day(f.startsAt)));
  assert.equal(new Set(rows.map(f=>f.id)).size,30);
  for(const [date,league,count] of [[days[0],'NHL',11],[days[0],'NBA',2],[days[1],'NBA',13],[days[1],'NHL',4]]) assert.equal(rows.filter(f=>day(f.startsAt)===date&&f.league===league).length,count);
  for(const f of rows) {
    assert.ok(sources[f.source][1].endsWith(f.sourceFixtureId));
    assert.equal(f.id,f.league==='NHL'?'nhl-'+f.sourceFixtureId:f.sourceFixtureId);
    assert.notEqual(f.awayCode,f.homeCode);
  }
});
const render=(selectedPacificDay,ballots,hasNeon=false)=>{
  const target={};
  const agents=[['openai','Dot'],['muse','Muse'],['grok','Grok'],['claude','Claude']];
  const predictors=[...agents,['neon','Neon']];
  const fn=js.match(/function expectsFiveAnchors\(day\)\{[^}]+\}/)[0];
  const coverageCode=js.match(/const coverage = Object.freeze\(\{[\s\S]*?\n\}\);/)[0];
  const block=js.slice(js.indexOf('  const scheduleCoverage='),js.indexOf('  document.querySelector("#archive-context").hidden='));
  runInNewContext(fn+'\n'+coverageCode+'\n'+block,{selectedPacificDay,agents,predictors,todayGames:ballots,predictionPicks:g=>g,slateHasNeon:()=>hasNeon,
    dayLabelFormat:{format:()=>selectedPacificDay},document:{querySelector:()=>target}});
  return target.textContent;
};
test('coverage explicitly separates a missing date from a verified partial slate',()=>{
  assert.match(render('2030-01-01',[]),/No verified schedule has been published/);
  for (const [date,count] of [['2026-12-17',26],['2026-12-18',55]]) {
    const rows=fixtures.filter(f=>day(f.startsAt)===date);
    assert.equal(rows.length,count);
    assert.equal(new Set(rows.map(f=>f.id)).size,count);
    assert.match(render(date,rows.map(()=>({}))),new RegExp('0 of '+(count*5)+' Anchor winner picks published.*Partial verified schedule'));
  }
  assert.match(render(days[0],[{}]),/0 of 5 Anchor winner picks published.*Partial verified schedule/);
});
test('4/5 is incomplete, the fifth response makes it complete',()=>{
  const four={openai:{},grok:{},muse:{},claude:{}};
  const partial=render(days[0],[four]);
  assert.match(partial,/4 of 5 Anchor winner picks/);
  assert.match(partial,/0 of 1 listed games have all five Anchors/);
  assert.match(partial,/Neon 1/);
  assert.match(render(days[0],[{...four,neon:{}}]),/1 of 1 listed games have all five Anchors/);
  assert.match(render('2026-11-25',[four]),/1 of 1 listed games have all four Anchors/);
});
