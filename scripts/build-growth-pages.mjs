// Static, crawlable watch pages. Regenerate before the public directory is copied.
// The same display gates as the board keep unreleased ballots and finals out.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { terminalEditions } from './build-terminal-editions.mjs';

const root = new URL('../public/', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');
const origin = 'https://watchthedesk.com';
const touchIcon = '<link rel="apple-touch-icon" sizes="180x180" href="/share/desk-touch.png">';
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const full = url => new URL(url, origin).href;
const shortDate = day => new Date(day).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const embeds = `<link rel="stylesheet" href="/desk-episodes.css?v=1">
<link rel="stylesheet" href="/desk-growth.css?v=1">
<script defer src="/desk-growth.js?v=3"></script>
<script defer src="/desk-subscribe.js?v=5"></script>
<script defer src="/desk-metrics.js?v=2"></script>`;
const signup = '<div data-desk-growth="episode"></div>';
const block = s => '<!--desk:begin-->'+s+'<!--desk:end-->';
const strip = html => html.replace(/<!--desk:begin-->[\s\S]*?<!--desk:end-->/g, '');
const aliases = {'packers-rams':'packers-rams-nov25','dallas-denver-full':'dallas-denver','dallas-denver-one-minute':'dallas-denver'};
// Additional published videos not in the one-per-day feature feed.
const shorts = [
 ['2026-12-08','houston-alabama-dec08-reel','Houston vs. Alabama · Reel','0:18'],
 ['2026-12-06','49ers-giants-dec06','49ers at Giants · Preview','0:34'],
 ['2026-12-01','daily-dog-dec01','Daily Dog · Avalanche at Bruins','0:53'],
 ['2026-11-29','daily-dog-nov29','Daily Dog · 49ers and Raiders'],
 ['2026-11-25','daily-dog-nov25','Daily Dog · Packers and Flames','0:44']
].map(([day,slug,title,length])=>({day,page:'/'+slug,title,length}));
// Explicit joins for legacy episodes, alternate cuts and multi-game editions.
const extra = {
 'dallas-denver':['0022600054'],
 'packers-rams-nov25':['nfl-2026-12-gb-lar'],
 '76ers-rockets-nov28':['nba-espn-401910050'],
 'seahawks-49ers-nov29':['nfl-espn-401873091'],
 'panthers-bucs-nov30':['nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9'],
 'duke-florida-dec01':['ncaam-ncaa-6650456'],
 '49ers-giants-dec06':['nfl-2026-13-sf-nyg'],
 'houston-alabama-dec08-reel':['ncaam-ncaa-6651424'],
 'nba-picks-dec15':['0022600367'],
 'college-gameday-dec12':['ncaam-ncaa-6650651','ncaam-ncaa-6651366','ncaam-ncaa-6650222'],
 'daily-dog-dec01':['nhl-2026020440'],
 'daily-dog-nov29':['nfl-espn-401873091','nfl-espn-401873086'],
 'daily-dog-nov25':['nfl-2026-12-gb-lar','penguins-25-cgy-pit']
};
function extract(source, fields) {
 const ast=ts.createSourceFile('board.js',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 const wanted=new Set(fields.split(' ')), snippets=[];
 for(const s of ast.statements){
  if(ts.isFunctionDeclaration(s)&&wanted.delete(s.name?.text)) snippets.push(s.getText(ast));
  if(ts.isVariableStatement(s)) for(const d of s.declarationList.declarations){
   if(wanted.delete(d.name.text)) snippets.push('const '+d.getText(ast)+';');
  }
 }
 if(wanted.size) throw Error('Missing board selectors: '+[...wanted].join(', '));
 return snippets.join('\n');
}
function board(source,now) {
 const selectors=[
  extract(read('desk-schedule.js'),'publishedSources publishedFixtures'),
  extract(read('desk-picks-nov25.js'),'nov25GamesPicks'),
  extract(read('desk-picks-nov27-28.js'),'weekendGamesPicks'),
  extract(source,'slatePicks legacyGames windows pacificTimeZone pacificKeyFormat timeFormat pacificDay releasedGames liveBoard validPicks utcMillis scoreNumber scoreWinner matchesScoreFixture validScoreForecast showBookieBaseline agents predictors visiblePicks predictionPicks neonBenchmarks neonBenchmark verifiedFinals finalFor verifiedUfcFinal')
 ];
 class Clock extends Date {constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}}
 return runInNewContext(selectors.join('\n')+`
  new Map(releasedGames.map(g=>{
   const final=finalFor(g), picks=predictionPicks(g);
   const groups=[g[0],g[2]].map((team,i)=>({team:g[i*2+1],
    names:predictors.filter(([k])=>picks[k]?.winner===team && Date.parse(picks[k].receivedAt)<=Date.now()).map(([,name])=>name)}));
   return [g[6],{id:g[6],day:pacificDay(new Date(g[7])),groups,official:publishedSources[g[8]]?.[1],
    final:final&&['final','tie'].includes(final.status)&&Number.isInteger(final.awayScore)&&Number.isInteger(final.homeScore)?final:null}];
  }))`, {URL,Date:Clock},{timeout:4500});
}
function receipt(game, dog) {
 const {groups,final,id}=game;
 const [a,b]=groups.map(g=>esc(g.team));
 const scores=final ? a+' '+final.awayScore+' · '+b+' '+final.homeScore : a+' vs. '+b;
 const source=final&&/^https:\/\//.test(final.source)?' · <a href="'+esc(final.source)+'">Score source</a>':'';
 const calls=dog?[]:groups.filter(g=>g.names.length).map(g=>'<strong>'+esc(g.team)+'</strong> — '+g.names.join(', '));
 // Game-board picks are separate from the Daily Dog, which has its own ballots.
 const link=final||calls.length||dog?'<a href="/#game/'+esc(id)+'">View game details</a>':
  /^https:\/\//.test(game.official)?'<a href="'+esc(game.official)+'">Official matchup</a>':'';
 return '<article class="ep-receipt"><span>'+(final?'Final score':'Matchup')+'</span><h3>'+scores+'</h3>'+
  (calls.length?'<p>Pregame winner picks on the board</p><p>'+calls.join('<br>')+'</p>':'')+
  (link?'<small>'+link+source+'</small>':'')+'</article>';
}
function formatEpisode(entry,games) {
 const slug=entry.page.slice(1), dog=slug.startsWith('daily-dog-');
 const input=strip(read(slug+'.html'));
 const get=(re)=>input.match(re)?.[1];
 const thumb=get(/<video\b[^>]*\bposter="([^"]+)"/i)||get(/property="og:image" content="([^"]+)"/i);
 const mp4=get(/<video\b[^>]*\ssrc="([^"]+)"/i);
 if(!thumb||!mp4||!entry.day)throw Error('Missing media or date for '+slug);
 const title=slug==='nba-picks-dec15'?'Spurs at Cavaliers & Nuggets at Blazers':entry.title.replace(/^The Desk: /i,'').replace(/: (full episode|pregame panel replay)$/i,'');
 const label=dog||/preview|reel|college-gameday/.test(title.toLowerCase()+' '+slug)?title:title+' predictions';
 const ids=[...new Set([entry.fixture,...(extra[slug]||[])].filter(Boolean))];
 const matches=ids.map(id=>{
  const game=games.get(id);
  if(!game||game.day!==entry.day)throw Error('Fixture/date mismatch: '+slug+' '+id);
  return game;
 });
 const description=get(/name="description" content="([^"]+)"/i)?.replaceAll('&amp;','&')||entry.description||title;
 const meta={ '@context':'https://schema.org','@type':'VideoObject',name:label+' | '+shortDate(entry.day),
  description,thumbnailUrl:[full(thumb)],contentUrl:full(mp4),url:full(entry.page),
  // The archive supplies the Pacific publication date. Never manufacture a time of day.
  uploadDate:entry.day };
 if(entry.length){const [m,s]=entry.length.split(':').map(Number);meta.duration='PT'+(m?m+'M':'')+(s?s+'S':'');}
 return {...entry,title,slug,meta,matches,dog};
}
function renderWatch(html,entry) {
 const {slug,meta,matches,dog}=entry, title=esc(meta.name+' | The Desk');
 let page=strip(html).replace(/https:\/\/the-desk-picks\.open-panda-1520\.chatgpt\.site\//g,origin+'/')
  .replace(/<title>[\s\S]*?<\/title>/i,'<title>'+title+'</title>')
  .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*"/g,'$1'+title+'"')
  .replace(/<link rel="canonical" href="[^"]+">/,'<link rel="canonical" href="'+meta.url+'">');
 if(slug==='dallas-denver')page=page.replace(/<meta name="robots" content="noindex">\s*/,'');
 const schema=JSON.stringify(meta).replaceAll('<','\\u003c');
 const icon=page.includes('rel="apple-touch-icon"')?'':touchIcon+'\n';
 page=page.replace('</head>',block(icon+embeds+'\n<script type="application/ld+json">'+schema+'</script>')+'</head>');
 page=page.replace('</nav>',block('<a href="/episodes">Episodes</a>')+'</nav>');
 const end=slug==='daily-dog-nov25'?/<\/video><button[^>]+>Full screen<\/button><\/div>/:slug==='dallas-denver'?/<\/section>/:/<\/video>/;
 if(!end.test(page))throw Error('Player not found: '+slug);
 page=page.replace(end,match=>match+block(signup));
 if(matches.length){
  const recap='<section class="ep-results" aria-label="Matchups and results">'+matches.map(g=>receipt(g,dog)).join('')+'</section>';
  page=page.replace('</main>',block(recap)+'</main>');
 }
 return page;
}
function archive(rows) {
 const cards=rows.map((r,i)=>{
  // One native link per tile. Keep the actual scores and ballots on the
  // canonical watch page, even for people browsing without JavaScript.
  const action=r.matches.some(game=>game.final)?'Picks &amp; results':'Watch episode';
  return `<li><a class="ep-watch" href="${esc(r.page)}"><div class="ep-art"><img src="${esc(r.meta.thumbnailUrl[0])}" alt="" width="640" height="360" ${i<3?'':'loading="lazy" '}decoding="async">${r.length?'<span>'+esc(r.length)+'</span>':''}</div>
<div class="ep-caption"><time datetime="${r.day}">${shortDate(r.day)}</time><h2>${esc(r.title)}</h2><span class="ep-action">${action} <span aria-hidden="true">→</span></span></div></a></li>`;
 }).join('\n');
 return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>AI sports predictions and results | The Desk episodes</title>
<meta name="description" content="Watch the AI Anchors debate NBA, NFL, NHL and college matchups. Compare their pregame predictions with verified final scores.">
<link rel="canonical" href="${origin}/episodes">
<meta property="og:type" content="website"><meta property="og:site_name" content="The Desk">
<meta property="og:title" content="Episode archive">
<meta property="og:description" content="Watch the pregame calls and check the results on each episode page.">
<meta property="og:url" content="${origin}/episodes"><meta property="og:image" content="${origin}/share/the-desk.jpg">
<meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/share/desk-touch.png">
${touchIcon}
<link rel="stylesheet" href="/desk.css?v=morning1">
<script type="module" src="/desk-morning-feed.mjs"></script>
${embeds.replace('desk-episodes.css?v=1','desk-episodes.css?v=2')}
</head>
<body class="ep-index">
<header><nav aria-label="The Desk"><a class="ep-brand" href="/"><span class="icon" aria-hidden="true">&gt;_</span> The Desk</a><a href="/#games-panel">Picks</a><a href="/#track-record">Track Record</a><a href="/trades">Live Trades</a></nav></header>
<main>
<div class="ep-heading"><h1>Episodes<span>.</span></h1><span>${rows.length} ${rows.length===1?'video':'videos'}</span></div>
<a class="morning-slot" href="/morning-picks"><b>▶ Morning Picks</b><span>Daily at 9 AM PT / noon ET</span><span aria-hidden="true">↗</span></a>
${signup}
<ol class="ep-grid" aria-label="Episodes, newest first">
${cards}
</ol>
<footer><a href="/">Today’s picks</a><a href="/#track-record">Compare Anchor records</a></footer>
</main></body></html>\n`;
}
export function growthPages(now=Date.now()) {
 const source=read('desk.js'), games=board(source,now);
 const rows=[...terminalEditions(source),...shorts].filter(e=>Date.parse(e.visibleFrom||e.day+'T08:00:00Z')<=now)
  .sort((a,b)=>b.day.localeCompare(a.day)).map(e=>formatEpisode(e,games));
 const pages=new Map();
 for(const row of rows){
  if(pages.has(row.slug+'.html'))throw Error('Duplicate episode '+row.slug);
  for(const slug of [row.slug,...Object.keys(aliases).filter(k=>aliases[k]===row.slug)]){
   const file=slug+'.html';pages.set(file,renderWatch(read(file),row));
  }
 }
 pages.set('episodes.html',archive(rows));
 pages.set('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n');
 const urls=['/','/episodes','/trades',...rows.map(r=>r.page)];
 pages.set('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  urls.map(url=>'  <url><loc>'+origin+url+'</loc></url>').join('\n')+'\n</urlset>\n');
 return pages;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const pages=growthPages();
 // The offline funnel tests read the sitemap. Leave tracked watch pages alone.
 const sitemapOnly=process.argv.includes('--sitemap-only');
 for(const [name,body] of pages){
  if(sitemapOnly&&name!=='sitemap.xml')continue;
  const file=new URL(name,root);
  let previous;
  try { previous=readFileSync(file,'utf8'); } catch (error) { if(error.code!=='ENOENT') throw error; }
  if(previous!==body)writeFileSync(file,body);
 }
 console.log(sitemapOnly?'Built sitemap':'Built '+(pages.size-3)+' watch pages, archive, robots and sitemap');
}
