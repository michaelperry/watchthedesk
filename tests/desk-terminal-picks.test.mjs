import test from 'node:test';
import assert from 'node:assert/strict';
import {nativePicks} from '../scripts/build-terminal-picks.mjs';

test('terminal uses released board for exact date and fixture with independently filed picks',()=>{
 const {days}=nativePicks(Date.parse('2026-12-06T01:11:00Z'));
 const [sat,sun]=days;
 assert.equal(sat.day,'2026-12-05');
 assert.equal(sun.day,'2026-12-06');
 assert.equal(sun.games.length,59);
 assert.equal(new Set(sun.games.map(g=>g.id)).size,59);
 assert.ok(sun.games.some(g=>g.id==='ncaam-ncaa-6650458'));
 assert.ok(sun.games.some(g=>g.id==='nfl-2026-13-phi-ari'));
 assert.equal(sat.games.length,35);
 assert.equal(sat.episode,'celtics-pistons-dec05');
 assert.equal(sat.games.flatMap(g=>g.picks).length,142);
 const game=sat.games.find(g=>g.id==='0022601201');
 assert.equal(game.picks.length,5);
 assert.equal(game.picks.find(p=>p.anchor==='dot').forecast.awayScore,109);
 assert.equal(game.picks.find(p=>p.anchor==='neon').forecast.team,'Boston Celtics');
 assert.equal(game.picks.find(p=>p.anchor==='dot').market,null);
 assert.equal(game.picks.find(p=>p.anchor==='dot').spread,null);
 assert.ok(!JSON.stringify(days).includes('receiptFixture'));
});

test('midnight Pacific rolls forward to verified Sunday and Monday schedules',()=>{
 const {days}=nativePicks(Date.parse('2026-12-06T08:00:00Z'));
 assert.deepEqual(Array.from(days,d=>[d.day,d.games.length]),[['2026-12-06',59],['2026-12-07',23]]);
 const [sun,mon]=days;
 assert.ok(sun.games.some(g=>g.id==='0022601211'));
 assert.ok(mon.games.some(g=>g.id==='nfl-2026-13-dal-sea'));
 assert.ok(mon.games.some(g=>g.id==='0022601213'));
 assert.equal(new Set(mon.games.map(g=>g.id)).size,23);
});

test('Monday Pacific midnight shows Monday and Tuesday schedules without inventing picks',()=>{
 const {days}=nativePicks(Date.parse('2026-12-07T08:00:00Z'));
 assert.deepEqual(Array.from(days,d=>[d.day,d.games.length]),[['2026-12-07',23],['2026-12-08',55]]);
 const [mon,tue]=days;
 assert.ok(mon.games.some(g=>g.id==='nfl-2026-13-dal-sea'));
 assert.ok(tue.games.some(g=>g.id==='0022601229'));
 assert.ok(tue.games.some(g=>g.id==='0022601230'));
 assert.equal(new Set(tue.games.map(g=>g.id)).size,55);
 assert.ok([...mon.games,...tue.games].every(g=>g.picks.length===0));
});
