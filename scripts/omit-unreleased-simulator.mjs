import { readFileSync, rmSync } from 'node:fs';

// Keep the old implementation and receipts in source for validation, but do not
// serve the unfinished Simulator or its cached edition as direct public assets.
const home=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
if(!home.includes('v=143-simulator-coming-soon') && /src="[^"]*desk-game-room\.js/.test(home)) process.exit(0);
for(const name of ['desk-game-room-editions.js','desk-game-room.js','desk-game-room.css'])
 rmSync(new URL('../dist/client/'+name,import.meta.url),{force:true});
