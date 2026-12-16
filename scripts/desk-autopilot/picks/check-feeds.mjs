// Observation only. Fetches ESPN schedules or reads a prior capture. No API
// keys, inference, database access or publication. Run with node check-feeds.mjs YYYY-MM-DD.
import {discoverSlate} from './fixtures.mjs';
import {planBatches} from './collect.mjs';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const [datePT,dir,schedulePath]=process.argv.slice(2);
if (!/^\d{4}-\d\d-\d\d$/.test(datePT)) throw Error('Pass a Pacific day formatted YYYY-MM-DD.');
const existing=[];
if (schedulePath) {
  const body=readFileSync(schedulePath,'utf8');
  const literal=/const publishedFixtures = Object\.freeze\((\[[\s\S]*?\n\])\);/.exec(body);
  if (!literal) throw Error('Canonical schedule unavailable');
  existing.push(...JSON.parse(literal[1].replace(/,\s*\]$/,']')));
}
const fromDisk=async url=>{
  const u=new URL(url),slug=u.pathname.split('/').at(-2);
  const league=({'mens-college-basketball':'NCAAM','college-football':'NCAAF'})[slug]??slug.toUpperCase();
  return new Response(readFileSync(join(dir,league+'-'+u.searchParams.get('dates')+'.json')));
};
const slate=await discoverSlate({datePT,existing,fetchImpl:dir?fromDisk:fetch});
const plan=slate.fixtures.length?planBatches(slate):[];
console.log(JSON.stringify({datePT,observedAt:slate.observedAt,complete:slate.complete,
  reports:slate.reports,rejected:slate.rejected,changes:slate.changes,
  scheduled:slate.scheduled.length,eligible:slate.fixtures.length,batches:plan.length,
  matchedToSchedule:slate.fixtures.filter(f=>existing.some(g=>g.id===f.id)).length,
  pairs:plan.reduce((n,p)=>n+p.fixtures.length,0)},null,2));
if (!slate.complete) process.exitCode=2;
