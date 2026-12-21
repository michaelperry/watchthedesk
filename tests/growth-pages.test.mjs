import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { growthPages } from '../scripts/build-growth-pages.mjs';
const read = file=>readFileSync(new URL('../public/'+file,import.meta.url),'utf8');
const pages=growthPages(Date.parse('2026-12-16T18:00:00Z'));
const entries=[...pages].filter(([file,body])=>file.endsWith('.html')&&body.includes('<video'));
const archive=pages.get('episodes.html');
const urls=[...pages.get('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
test('archive provides one crawlable link and sitemap entry per canonical video, excluding labs and aliases',()=>{
 const hrefs=[...archive.matchAll(/class="ep-watch" href="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(hrefs).size,hrefs.length);
 assert.ok(hrefs.length>=24);
 assert.deepEqual(urls,['/','/episodes','/trades',...hrefs].map(page=>'https://watchthedesk.com'+page));
 assert.ok(hrefs.includes('/dallas-denver'));
 assert.ok(!hrefs.includes('/packers-rams')&&!hrefs.includes('/dallas-denver-full'));
 assert.doesNotMatch(pages.get('sitemap.xml'),/-lab<|chatgpt\.site|#|\.html/);
 assert.match(pages.get('robots.txt'),/Sitemap: https:\/\/watchthedesk.com\/sitemap.xml/);
 const dates=[...archive.matchAll(/<time datetime="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(dates,[...dates].sort().reverse());
});
test('all watch pages include one player, subscription, video metadata, matching canonical and return path',()=>{
 assert.ok(entries.length>=27);
 const unique=new Set();
 for(const [file,html] of entries){
  for(const term of ['<video ','data-desk-growth="episode"','/desk-metrics.js?v=2','/desk-growth.js?v=3','/desk-subscribe.js?v=5','/desk-growth.css?v=1','href="/episodes"','type="application/ld+json"']){
   assert.equal(html.split(term).length-1,1,file+' '+term);
  }
  assert.ok(html.indexOf('/desk-growth.js?v=3')<html.indexOf('/desk-subscribe.js?v=5'));
  assert.ok(html.indexOf('data-desk-growth="episode"')>html.indexOf('</video>'));
  const meta=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
  assert.equal(meta['@type'],'VideoObject');
  assert.match(meta.contentUrl,/^https:\/\/.+\.mp4$/);
  assert.match(meta.thumbnailUrl[0],/^https:\/\/.+\.(webp|jpg|png)$/);
  assert.ok(Number.isFinite(Date.parse(meta.uploadDate)));
  assert.equal(html.match(/rel="canonical" href="([^"]+)"/)[1],meta.url);
  assert.ok(urls.includes(meta.url));
  if(meta.url.endsWith('/'+file.replace('.html',''))){
   assert.doesNotMatch(html,/name="robots" content="noindex"/);
   const title=html.match(/<title>([^<]+)<\/title>/)[1];
   assert.ok(!unique.has(title));unique.add(title);
  }
  assert.match(html,/href="\/#game\/|>Official matchup<\/a>/);
 }
 assert.equal(unique.size,urls.length-3);
 assert.match(archive,/desk-growth\.js\?v=3[\s\S]*desk-subscribe\.js\?v=5/);
 assert.equal(archive.split('data-desk-growth="episode"').length,2);
});
test('reports verified finals next to original calls, leaves unsupported results empty and distinguishes Daily Dog ballots',()=>{
 assert.match(pages.get('spurs-celtics-dec11.html'),/Spurs 84 · Boston Celtics 94[\s\S]*San Antonio Spurs<\/strong> — Grok, Dot, Muse, Claude, Neon/);
 assert.match(pages.get('duke-florida-dec01.html'),/Duke 74 · Florida 63[\s\S]*Florida<\/strong> — Grok, Dot, Muse, Claude/);
 assert.match(pages.get('nba-picks-dec15.html'),/Spurs 117 · Cleveland Cavaliers 113[\s\S]*Nuggets 120 · Portland Trail Blazers 111/);
 assert.doesNotMatch(pages.get('lakers-wolves-dec16.html'),/>Final score</);
 assert.doesNotMatch(pages.get('daily-dog-nov29.html'),/Pregame winner picks on the board/);
 assert.match(pages.get('daily-dog-nov29.html'),/conflicting outright calls/);
 assert.match(pages.get('college-gameday-dec12.html'),/Official matchup/);
});
test('future videos stay out of the archive and sitemap until release',()=>{
 const early=growthPages(Date.parse('2026-12-15T17:00:00Z'));
 for(const name of ['episodes.html','sitemap.xml'])assert.doesNotMatch(early.get(name),/lakers-wolves-dec16|nba-picks-dec15/);
 assert.equal(early.has('lakers-wolves-dec16.html'),false);
});
test('rerunning the generator does not duplicate watch page sections',()=>{
 for(const [file,body] of entries){
  const source=read(file);
  if(source.includes('<!--desk:begin-->'))assert.equal((body.match(/<!--desk:begin-->/g)||[]).length,(source.match(/<!--desk:begin-->/g)||[]).length,file);
 }
});
test('every archive tile goes straight to its watch page, with scorelines only on the detail page',()=>{
 const grid=archive.match(/<ol class="ep-grid"[^>]*>([\s\S]*?)<\/ol>/)[1];
 assert.doesNotMatch(grid,/<(?:details|summary|button|p)\b|aria-expanded|onclick=|ep-receipt|Reveal final|\b\d+ · [^<]+ \d+\b/i);
 const tiles=[...grid.matchAll(/<li>([\s\S]*?)<\/li>/g)];
 assert.equal(tiles.length,urls.length-3);
 let settled=0;
 for(const [,tile] of tiles){
  const [whole,slug]=tile.match(/^<a class="ep-watch" href="\/([a-z0-9-]+)">[\s\S]*<\/a>$/);
  assert.equal(whole,tile);
  assert.equal((tile.match(/<a\b/g)||[]).length,1);
  const detail=pages.get(slug+'.html');
  assert.ok(detail?.includes('rel="canonical" href="https://watchthedesk.com/'+slug+'"'),slug);
  assert.match(detail,/href="\/#game\/|>Official matchup<\/a>/);
  if(detail.includes('<span>Final score</span>')){
   settled++;
   assert.match(tile,/Picks &amp; results/);
   assert.match(detail,/>Score source<\/a>/);
  }else{
   assert.match(tile,/Watch episode/);
   assert.doesNotMatch(tile,/Picks &amp; results/);
  }
 }
 assert.ok(settled>=22);
});

import {tradesPage} from '../scripts/build-trades-page.mjs';
test('shared pages have an image, title and touch icon before any script runs',()=>{
 const home=read('index.html');
 const targets=[...entries,['episodes',archive],['home',home],['trades',tradesPage(home)],
  ['Morning Picks',read('morning-picks.html')],['Astra trial',read('astra-paper-test-dec12.html')]];
 for(const [name,html] of targets){
  const head=html.split('</head>')[0];
  assert.match(head,/<meta property="og:title" content="[^"]+">/,name);
  assert.match(head,/<meta property="og:image" content="https:\/\/[^"]+">/,name);
  assert.match(head,/<link rel="canonical" href="https:\/\/watchthedesk\.com\/[^"]*">/,name);
  assert.equal(head.match(/rel="apple-touch-icon" [^>]*href="\/share\/desk-touch.png"/g)?.length,1,name);
 }
});
test('Messages keeps the shared game, trade, date and clip instead of replacing them with the base URL',()=>{
 const home=read('index.html');
 for(const html of [home,tradesPage(home),read('morning-picks.html')]){
  assert.doesNotMatch(html.split('</head>')[0],/property="og:url"/);
 }
 for(const [file,html] of entries){
  const canonical=html.match(/rel="canonical" href="([^"]+)"/)[1];
  assert.ok(html.includes('<meta property="og:url" content="'+canonical+'">'),file);
 }
});
test('the Live Trades entry point opens its own panel before JS, keeping all shared assets and canonical metadata',()=>{
  const home=read('index.html'),page=tradesPage(home);
  assert.match(page,/<link rel="canonical" href="https:\/\/watchthedesk.com\/trades">/);
  assert.match(page,/<meta name="twitter:title" content="Live Trades \| The Desk">/);
  assert.match(page,/id="tab-game-room" href="\/trades" aria-current="page"/);
  assert.match(page,/id="tab-games" href="\/#games-panel"/);
  assert.match(page,/id="tab-record" href="\/#track-record"/);
  assert.match(page,/id="simulator" aria-labelledby="game-room-title"><h1 id="game-room-title">Live Trades/);
  assert.match(page,/id="games-panel" tabindex="-1" hidden>/);
  const scripts=html=>[...html.matchAll(/<script [^>]*src="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(scripts(page),scripts(home));
});
