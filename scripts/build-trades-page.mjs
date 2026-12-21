// Cloudflare serves trades.html at /trades just like the other watch pages.
// Derive it from the deployed home page so assets and scripts stay in sync.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export function tradesPage(home){
  const title='Live Trades | The Desk';
  const summary='Follow Astra’s $100 paper trading portfolio, see each entry and exit, and check realized results. No real money changes hands.';
  const page=home
    .replace(/<title>[^<]*<\/title>/,'<title>'+title+'</title>')
    .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*/g,'$1'+title)
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*/g,(_,prefix)=>prefix+summary)
    .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")https:\/\/watchthedesk\.com\/"/g,'$1https://watchthedesk.com/trades"')
    .replace('id="tab-games" href="#games-panel" aria-current="page"','id="tab-games" href="/#games-panel"')
    .replace('id="tab-record" href="#track-record"','id="tab-record" href="/#track-record"')
    .replace('id="tab-game-room" href="/trades"','id="tab-game-room" href="/trades" aria-current="page"')
    .replace('id="simulator" aria-labelledby="game-room-title" hidden></section>',
      'id="simulator" aria-labelledby="game-room-title"><h1 id="game-room-title">Live Trades</h1><p role="status">Checking the paper ledger…</p></section>')
    .replace('id="games-panel" tabindex="-1">','id="games-panel" tabindex="-1" hidden>');
  if(!page.includes('href="https://watchthedesk.com/trades"')||
     !page.includes('id="games-panel" tabindex="-1" hidden>')||
     !page.includes('id="tab-game-room" href="/trades" aria-current="page"')||
     !page.includes('<h1 id="game-room-title">Live Trades</h1>'))throw Error('The Live Trades page shell changed');
  return page;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const dir=new URL('../dist/client/',import.meta.url);
  writeFileSync(new URL('trades.html',dir),tradesPage(readFileSync(new URL('index.html',dir),'utf8')));
}
