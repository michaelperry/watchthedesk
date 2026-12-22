const fs=require('node:fs'), assert=require('node:assert/strict');
const day=JSON.parse(fs.readFileSync(process.argv[2])).days.find(d=>d.day==='2026-12-09');
const m=require('./wednesday-manifest.json');
assert.deepEqual(day.games.map(x=>x.id).sort(),m.fixtures.map(x=>x.fixtureId).sort());
const labels={openai:'Dot',grok:'Grok',muse:'Muse',claude:'Claude',neon:'Neon'};
for(const g of day.games){assert(Array.isArray(g.picks));}
console.log(JSON.stringify(Object.fromEntries(Object.entries(labels).map(([p,n])=>[p,day.games.filter(g=>!g.picks.some(x=>String(x.anchor??x.name??x.agent??x.anchorName??x.anchorId??'').toLowerCase()===n.toLowerCase())).map(g=>g.id)]))));
