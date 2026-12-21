import test from 'node:test';
import assert from 'node:assert/strict';
import {buildNotes, featuredVoice} from '../public/desk-commentary.js';

const now = Date.parse('2026-12-16T17:00:00Z');
const before = '2026-12-16T16:00:00Z', after = '2026-12-16T17:15:00Z';
const game = ['LAL','Los Angeles Lakers','MIN','Minnesota Timberwolves',0,'7 PM','fixture-01','2026-12-17T03:00:00Z','source','at'];
const roster = [['grok','Grok'],['openai','Dot'],['muse','Muse'],['claude','Claude'],['neon','Neon'],['bookie','Bookie']];
const pick = (winner, awayScore, homeScore) => ({
  winner, reason: 'Original public reasoning', receivedAt: before,
  scoreForecast: {awayScore, homeScore, receivedAt: before}
});
function source(picks, choices = {}) {
  return {games:[game], roster, leagues:['NBA'], predictions:()=>picks, scoreFor:(_,p)=>p.scoreForecast, calls:()=>choices};
}
test('a 4–1 split leads with the dissenting Anchor and preserves every filed viewpoint', () => {
  const favorite = pick('LAL',114,109);
  const [note] = buildNotes(source({grok:favorite, openai:favorite, muse:favorite, claude:favorite,
    neon:{...pick('MIN',109,111),counterpoint:'Original counterpoint'}, bookie:favorite}), now);
  assert.equal(note.voices.length,5);
  assert.equal(note.summary,'LAL 4 · MIN 1');
  assert.equal(note.contrast,'Forecasts range from LAL by 5 to MIN by 2.');
  assert.equal(featuredVoice(note,0,'').name,'Neon');
  assert.equal(featuredVoice(note,0,'').counter,'Original counterpoint');
  assert.equal(featuredVoice(note,0,'openai').name,'Dot');
  assert.equal(note.voices.every(v=>v.market===null),true);
});
test('only a separately filed market call supplies a team, line or pass', () => {
  const forecast = pick('LAL',114,109);
  const [note] = buildNotes(source({grok:forecast,openai:forecast,muse:forecast,claude:forecast,neon:forecast},{
    grok:{kind:'spread',team:'MIN',line:{},points:6.5,receivedAt:before,reason:'Explicit spread reasoning'},
    openai:{kind:'pass',reason:'Insufficient edge',receivedAt:before},
    muse:{kind:'straight_up',team:'LAL',reason:'Filed separately',receivedAt:before},
    claude:{kind:'spread',team:'LAL',points:-5,receivedAt:before,reason:'Missing line'},
    neon:{kind:'straight_up',team:'MIN',reason:'Future',receivedAt:after}
  }),now);
  assert.deepEqual(note.voices.map(v=>v.market?.label??null),['MIN +6.5 against the spread','Pass','LAL straight up',null,null]);
  assert.equal(note.voices[0].market.reason,'Explicit spread reasoning');
  assert.equal(note.voices[0].winner,'LAL');
  assert.equal(note.voices[0].reason,'Original public reasoning');
});
test('never display future, missing or mismatched filings, or turn a missing pick into a pass',()=>{
  const valid = pick('LAL',115,110);
  const result = buildNotes(source({
    grok:{...valid,receivedAt:after},openai:{...valid,availableAt:after},
    muse:{...valid,reason:' '},claude:{...valid,winner:'NYK'},neon:{...valid,receivedAt:game[7]}
  }),now);
  assert.deepEqual(result,[]);
  const [note] = buildNotes(source({grok:{...valid,scoreForecast:{...valid.scoreForecast,receivedAt:after}}}),now);
  assert.equal(note.voices[0].forecast,null);
  assert.equal(note.voices[0].market,null);
  assert.equal(note.summary,'1 pick for LAL');
  assert.equal(note.contrast,'');
});
test('a full slate retains every Anchor and fixture, with splits first and no small display cap on data',()=>{
  const src = source({});
  src.games = Array.from({length:104},(_,id)=>game.map((cell,i)=>i===6?'game-'+id:cell));
  src.predictions = g => Object.fromEntries(roster.slice(0,5).map(([k])=>
    [k,k==='grok' && g[6]==='game-103'?pick('MIN',107,111):pick('LAL',112,109)]));
  const rows=buildNotes(src,now);
  assert.equal(rows[0].id,'game-103');
  assert.equal(new Set(rows.map(n=>n.id)).size,104);
  assert.equal(rows.flatMap(n=>n.voices).length,520);
});
