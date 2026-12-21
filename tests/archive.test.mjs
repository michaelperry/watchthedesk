import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';

const read = name => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');
const home = read('index.html');
const script = read('desk.js');
const fixtures = read('desk-schedule.js');

class Element {
  constructor(tagName = '') {
    this.tagName = tagName;
    this.children = [];
    this.hidden = false;
    this.value = '';
    this.dataset = {};
    this.attrs = {};
    this.events = {};
    this.textContent = '';
    this.paused = true;
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(name, value) { this.attrs[name] = String(value); }
  removeAttribute(name) { delete this.attrs[name]; }
  addEventListener(event, fn) { this.events[event] = fn; }
  fire(event) { this.events[event]?.(); }
  showModal() { this.open = true; }
  pause() { this.paused = true; }
  focus() { this.focused = true; }
  scrollIntoView() { this.scrolled = true; }
  all() { return this.children.flatMap(child => [child, ...child.all()]); }
  querySelectorAll(tag) {
    const fixture=/^\[data-fixture="([^"]+)"\]$/.exec(tag)?.[1];
    if(fixture) return this.all().filter(e=>e.dataset.fixture===fixture);
    if (tag === '[data-rams-episode-note]') return this.all().filter(e => 'ramsEpisodeNote' in e.dataset);
    return this.all().filter(e => e.tagName === tag);
  }
  querySelector(tag) { return this.querySelectorAll(tag)[0] ?? null; }
  text() { return this.textContent + this.children.map(child => child.text()).join(' '); }
}

function setup(clock = '2026-11-25T08:01:00Z', testFinals = {}, testSpreads = {}, onlyTestFinals=false, weekend=false, testChoices={}, scoreFetch, testNeon = {}, localStorage, {gameCenter=true}={}) {
  let current = new Date(clock).getTime();
  class TestDate extends Date {
    constructor(...args) { super(...(args.length ? args : [current])); }
    static now() { return current; }
  }
  const ids = new Map([...home.matchAll(/\bid="([^"]+)"/g)].map(match => ['#'+match[1], new Element()]));
  const dateButtons = [0,1].map(day => {
    const element = new Element('button');
    element.dataset.day = String(day);
    element.append(new Element('span'));
    return element;
  });
  const filters = ['all','has','split'].map(filter => {
    const element = new Element('button');
    element.dataset.filter = filter;
    return element;
  });
  const dogButtons=[0,1].map(day=>{
    const button=new Element('button');
    button.dataset.dogDay=String(day);
    return button;
  });
  if(gameCenter)ids.set('#game-center-panel',new Element('section'));
  const get = id => ids.get(id);
  get('#game-search').hidden=true;
  get('#desk-archive').append(get('#archive-content'));
  get('#daily-feature').append(get('#daily-feature-media'),get('#daily-feature-copy'));
  const document = {
    querySelector: get,
    querySelectorAll: selector => selector === '.date-picker button[data-day]' ? dateButtons : selector === '.tabs button[data-filter]' ? filters : selector === '[data-dog-day]' ? dogButtons : [],
    createElement: name => new Element(name),
    createTextNode: value => Object.assign(new Element('#text'), { textContent:value }),
    addEventListener() {},
  };
  const location = {
    _hash:'',
    get hash() { return this._hash; },
    set hash(value) { this._hash = value && !String(value).startsWith('#') ? '#'+value : String(value); },
  };
  const window = { location, localStorage, events:{}, addEventListener(name, handler) { this.events[name]=handler; } };
  const context = createContext({ console, Date:TestDate, URL, AbortController, fetch:scoreFetch, document, window, setInterval(){}, setTimeout(){}, clearTimeout(){}, requestAnimationFrame(fn){fn();} });
  runInContext(fixtures, context);
  runInContext(read("desk-market-quotes.js"), context);
  runInContext(read("desk-picks-nov25.js"), context);
  runInContext(read("desk-daily-dogs.js"), context);
  runInContext(typeof weekend==="string"?weekend:weekend?read("desk-picks-nov27-28.js"):"const weekendGamesPicks=Object.freeze({});", context);
  context.testSpreads=testSpreads;
  context.testChoices=testChoices;
  runInContext(read("desk-spreads.js").replace("const publishedSpreads = Object.freeze({});","const publishedSpreads = Object.freeze({...testSpreads});").replace(/const publishedAnchorChoices = Object\.freeze\([\s\S]*?\);/, "const publishedAnchorChoices = Object.freeze({...testChoices});"), context);
  context.testFinals=testFinals;
  const source=onlyTestFinals
    ? script.replace(/const verifiedFinals = Object\.freeze\(\{[\s\S]*?\n\}\);/,
      'const verifiedFinals = Object.freeze({...testFinals});')
    : script.replace('\n});\nfunction finalFor',', ...testFinals\n});\nfunction finalFor');
  if(gameCenter)runInContext(read("desk-game-center.js"), context);
  runInContext(read("desk-game-room-editions.js"), context);
  runInContext(read("desk-game-room.js"), context);
  context.testNeon=testNeon;
  runInContext(source.replace(/^const neonBenchmarks = Object\.freeze\(\{[^\n]*\}\);$/m,"const neonBenchmarks = Object.freeze({...testNeon});"), context);
  return {
    get, dateButtons, filters, dogButtons, window,
    evaluate(code) { return runInContext(code, context); },
    tick(iso) { current = new Date(iso).getTime(); window.events.focus(); },
    navigate(hash) { window.location.hash=hash; window.events.hashchange(); },
  };
}

test('homepage opens Today; Archive defaults to the latest known past edition with real Dallas assets and verified NBA finals', () => {
  const { get, dateButtons } = setup();
  assert.match(get('#daily-date').textContent,/November 25/);
  assert.equal(get('#desk-archive').hidden,true);
  const archive=get('#archive-button');
  archive.fire('click');
  assert.equal(archive.attrs['aria-expanded'],'true');
  assert.equal(dateButtons[0].hidden,true);
  assert.equal(dateButtons[1].hidden,false);
  assert.equal(get('#games-panel').hidden,true);
  assert.equal(get('#scoreboard').hidden,false);
  assert.equal(get('#tab-record').attrs['aria-current'],'page');
  assert.equal(get('#desk-archive').focused,true);
  assert.match(home,/<section id="scoreboard"[\s\S]+<a id="archive-button"/);
  assert.equal(get('#archive-date').max,'2026-11-24');
  assert.equal(get('#archive-date').value,'2026-11-24');
  const content=get('#archive-content');
  assert.match(content.text(),/Tuesday, November 24, 2026/);
  assert.match(content.text(),/Dallas at Denver/);
  assert.match(content.text(),/Detroit 104, Orlando 86/);
  assert.match(content.text(),/Boston 131, Washington 116/);
  assert.match(content.text(),/Dallas 120, Denver 101/);
  assert.doesNotMatch(content.text(),/Result not yet verified/);
  assert.doesNotMatch(content.text(),/Pregame favorite|Packers/);
  const names=content.all().filter(el=>el.tagName==='article').map(el=>el.dataset.fixture).sort();
  assert.deepEqual(names,['0022600052','0022600053','0022600054']);
  const video=content.querySelector('video');
  assert.equal(video.src,'./video/dal-den-nov24-full-v2.mp4');
  assert.equal(video.querySelector('track').src,'./video/dal-den-nov24-full-v2.en.vtt');
  assert.match(read('dallas-denver.html'),/rel="canonical" href="https:\/\/[^"]+\/dallas-denver"/);
});

test('older, calendar-invalid and future days never show stale media or fabricated coverage', () => {
  const { get }=setup();
  get('#archive-button').fire('click');
  const prior=get('#archive-content').querySelector('video'); prior.paused=false;
  const date=get('#archive-date');
  date.value='2026-11-23'; date.fire('change');
  assert.equal(prior.paused,true);
  assert.match(get('#archive-content').text(),/No archived coverage/);
  assert.equal(get('#archive-content').querySelector('video'),null);
  for (const rejected of ['2026-11-25','2026-11-26','2026-02-30']) {
    date.value=rejected; date.fire('change');
    assert.match(get('#archive-content').text(),/Choose a date before today/);
  }
  date.value=''; date.fire('change');
  assert.match(get('#archive-content').text(),/Choose a past date to see what was published/);
});

test('switching to Tomorrow, Today, Daily Dog or Track Record preserves their own views and pauses archive video', () => {
  const { get,dateButtons,navigate }=setup();
  const open=()=>get('#archive-button').fire('click');
  open();
  const video=get('#archive-content').querySelector('video');
  video.paused=false;
  navigate('#games-panel');
  dateButtons[1].fire('click');
  assert.equal(dateButtons[1].hidden,true);
  assert.equal(dateButtons[0].hidden,false);
  assert.match(get('#daily-date').textContent,/November 26/);
  assert.equal(get('#games-view').hidden,false);
  assert.equal(get('#desk-archive').hidden,true);
  assert.equal(video.paused,true);
  assert.match(get('#games').text(),/Chicago Bears/);
  dateButtons[0].fire('click');
  assert.equal(dateButtons[0].hidden,true);
  assert.equal(dateButtons[1].hidden,false);
  assert.match(get('#daily-date').textContent,/November 25/);
  assert.match(get('#daily-feature').text(),/Green Bay Packers at Los Angeles Rams/);
  assert.match(home,/id="subscribe-email"/);
  open();
  video.paused=false;
  navigate('#daily-dog');
  assert.equal(video.paused,true);
  assert.equal(get('#daily-dog').hidden,false);
  assert.equal(get('#games-panel').hidden,true);
  assert.match(get('#dog-picks').text(),/Calgary Flames/);
  navigate('#track-record');
  assert.equal(get('#scoreboard').hidden,false);
  assert.notEqual(get('#score-rows').children.length,0);
});

test('the date cap changes at Pacific midnight, without resetting the selected historical date', () => {
  const { get, tick }=setup('2026-11-26T07:59:58Z');
  get('#archive-button').fire('click');
  assert.equal(get('#archive-date').max,'2026-11-24');
  tick('2026-11-26T08:00:00Z');
  assert.equal(get('#archive-date').max,'2026-11-25');
  assert.equal(get('#archive-date').value,'2026-11-24');
});

test('the subscribe shortcut focuses and scrolls to the footer without leaving the active tab', () => {
  const { get, navigate }=setup();
  navigate('#daily-dog');
  navigate('#subscribe');
  assert.equal(get('#daily-dog').hidden,false);
  assert.equal(get('#games-panel').hidden,true);
  assert.equal(get('#subscribe').focused,true);
  assert.equal(get('#subscribe').scrolled,true);
  assert.equal((home.match(/id="subscribe-email"/g)||[]).length,1);
});

test('date switch retains the video and copy containers and Tomorrow offers a subscription CTA', () => {
  const {get,dateButtons}=setup('2026-11-25T04:45:00Z');
  const media=get('#daily-feature-media'), copy=get('#daily-feature-copy'), dallas=media.querySelector('video');
  assert.equal(dallas.src,'./video/dal-den-nov24-full-v2.mp4');
  dallas.paused=false;
  dateButtons[1].fire('click');
  assert.equal(dallas.paused,true);
  assert.equal(get('#daily-feature-media'),media);
  assert.equal(get('#daily-feature-copy'),copy);
  assert.match(copy.text(),/COMING SOON/);
  assert.match(copy.text(),/9 a.m. PT/);
  assert.equal(media.querySelector('a').href,'#subscribe');
  assert.equal(media.querySelector('a').dataset.subscribeEpisode,'2026-11-25');
  assert.equal(copy.querySelector('a'),null);
  dateButtons[0].fire('click');
  assert.match(copy.text(),/Dallas at Denver/);
  assert.equal(media.querySelector('video').src,dallas.src);
});

test('Nov 24 and verified Nov 25 finals settle original pregame picks once across route changes', () => {
  const { get,navigate }=setup();
  const expected = [
    ['Muse','67.4%','29–14','43','0'],
    ['Claude','61.9%','26–16','42','0'],
    ['Dot','61.4%','27–17','44','0'],
    ['Grok','59.5%','25–17','42','0'],
  ];
  for (const route of ['#track-record','#games-panel','#track-record']) {
    navigate(route);
    assert.deepEqual(get('#score-rows').children.map(row=>row.children.map(cell=>cell.text())),expected);
  }
  get('#archive-button').fire('click');
  const cards=get('#archive-content').all().filter(el=>el.tagName==='article');
  const dallas=cards.find(el=>el.dataset.fixture==='0022600054');
  assert.deepEqual(dallas.querySelectorAll('dd').map(el=>el.textContent),Array(4).fill('Nuggets'));
  const boston=cards.find(el=>el.dataset.fixture==='0022600053');
  assert.deepEqual(boston.querySelectorAll('dd').map(el=>el.textContent),Array(4).fill('Celtics'));
});

test('Daily Dog leads with Elena’s portrait and airtime, without the mascot', () => {
  const section = home.slice(home.indexOf('id="daily-dog"'),home.indexOf('id="scoreboard"'));
  const host = section.indexOf('Hosted by <strong>Elena Vega</strong>');
  assert.ok(host >= 0 && host < section.indexOf('id="dog-record-heading"'));
  assert.match(section,/class="dog-presenter"[\s\S]+class="dog-host-photo"[\s\S]+On hiatus · Browse past episodes below/);
  assert.doesNotMatch(section,/barkley-v1.webp|Daily Dog mascot/i);
});

test('the Nov 25 board publishes 155 verified picks across 40 games; four separate Dogs show forecasts', () => {
  const {get,navigate}=setup('2026-11-25T08:00:00Z');
  const cards=get('#games').all().filter(el=>el.tagName==='article');
  const receipts=cards.flatMap(x=>x.querySelectorAll('dd').filter(dd=>dd.text()!=='No pick'));
  assert.equal(receipts.length,155);
  const withPicks=cards.filter(x=>x.querySelectorAll('dd').some(dd=>dd.text()!=='No pick'));
  assert.equal(withPicks.length,40);
  assert.match(get('#games').text(),/Seattle Kraken/);
  navigate('#daily-dog');
  const all=get('#dog-picks');
  assert.equal(all.children.length,4);
  assert.equal((all.text().match(/Outright underdog/g)||[]).length,4);
  assert.match(all.text(),/Score forecast: GB 23 · LAR 20/);
  assert.match(all.text(),/Score forecast: GB 27 · LAR 24/);
  assert.equal((all.text().match(/Score forecast: CGY 4 · PIT 3/g)||[]).length,2);
  assert.doesNotMatch(all.text(),/262.5|Barkley/);
});

test('Games shows only verified game-ballot forecasts next to the original picks',()=>{
  const {get}=setup();
  const cards=get('#games').all().filter(el=>el.tagName==='article');
  const rams=cards.find(el=>el.dataset.fixture==='nfl-2026-12-gb-lar');
  assert.equal(rams.text().match(/Forecast:/g)?.length,3);
  assert.match(rams.text(),/Anchor picks · Straight up/);
  assert.match(rams.text(),/Forecast: GB 23 · LAR 20/);
  assert.match(rams.text(),/Forecast: GB 23 · LAR 27/);
  assert.match(rams.text(),/Forecast: GB 20 · LAR 24/);
  const penguins=cards.find(el=>el.dataset.fixture==='penguins-25-cgy-pit');
  assert.match(penguins.text(),/Forecast: CGY 3 · PIT 4/);
});

const ramsId='nfl-2026-12-gb-lar';
const ramsFinal={fixtureId:ramsId,away:'GB',home:'LAR',status:'final',awayScore:23,homeScore:20,
  winner:'GB',source:'https://example.invalid/test-final'};

function forecastRows(get) {
  return get('#forecast-score-rows').children.map(row=>row.children.map(cell=>cell.text()));
}

test('ungraded forecasts have no accuracy claim until a valid official numeric final',()=>{
  for (const final of [undefined,{...ramsFinal,status:'live'},{...ramsFinal,winner:'LAR'},{...ramsFinal,home:'CLE'},
    {...ramsFinal,homeScore:null}]) {
    const {get,navigate}=setup(undefined,{[ramsId]:final});
    assert.doesNotMatch(get('#games').all().find(el=>el.dataset.fixture===ramsId).text(),/Closest score|Only score forecast/);
    navigate('#track-record');
    assert.deepEqual(forecastRows(get).filter(row=>row[1]==='NFL'),[
      ['Grok','NFL','—','0','—','0'],
      ['Dot','NFL','—','0','—','1'],
      ['Muse','NFL','—','0','—','1'],
      ['Claude','NFL','—','0','—','1'],
    ]);
  }
});

test('exact score and per-team error use the same final as the Game card and winner record',()=>{
  const {get,navigate}=setup(undefined,{[ramsId]:ramsFinal});
  const cards=get('#games').all().filter(el=>el.tagName==='article');
  const rams=cards.find(el=>el.dataset.fixture===ramsId);
  assert.match(rams.text(),/Final: Green Bay Packers 23, Los Angeles Rams 20/);
  assert.match(rams.text(),/Closest score: Dot\s*· Exact score/);
  const exact=rams.all().filter(el=>el.dataset.scoreResult==='exact');
  assert.equal(exact.length,1);
  assert.match(exact[0].text(),/Dot.*Forecast: GB 23 · LAR 20\s+Exact score/);
  for(const route of ['#track-record','#games-panel','#track-record']) {
    navigate(route);
    assert.deepEqual(forecastRows(get).filter(row=>row[1]==='NFL'),[
      ['Grok','NFL','—','0','—','0'],
      ['Dot','NFL','1','1','0','0'],
      ['Muse','NFL','0','1','3.5','0'],
      ['Claude','NFL','0','1','3.5','0'],
    ]);
  }
  const dot=get('#score-rows').children.find(row=>row.children[0].text()==='Dot');
  const base=setup(undefined,{[ramsId]:undefined}).evaluate('agentStats("openai").wl').split('–').map(Number);
  assert.equal(dot.children[2].text(),(base[0]+1)+'–'+base[1]);
});

test('invalid forecast metadata does not change the existing valid winner pick',()=>{
  const {evaluate}=setup();
  for(const extension of [
    {fixtureId:'other'}, {away:'LAR'}, {awayScore:-1}, {awayScore:23.5}, {awayScore:'23'},
    {awayScore:20}, {awayScore:14}, {receivedAt:'2026-11-26T01:00:00Z'},
    {receivedAt:'2026-11-26T01:00:01Z'}, {receivedAt:'2026-11-25T03:12:07Z'},
    {receivedAt:'2026-11-25T04:36:16-04:00'},
  ]) {
    assert.equal(evaluate(`(()=>{const g=releasedGames.find(row=>row[6]===${JSON.stringify(ramsId)});
      const p=validPicks(g).openai;
      return p.winner==='GB' && validScoreForecast(g,{...p,scoreForecast:{...p.scoreForecast,...${JSON.stringify(extension)}}})===null;})()`),true);
  }
});

test('the Opus rerun adds only grounded Claude ballots, preserving earlier winners and filling the corrected last fixture',()=>{
  const {evaluate}=setup();
  assert.deepEqual(JSON.parse(evaluate(`JSON.stringify(Object.values(nov25GamesPicks).filter(p=>p.claude).reduce((t,p)=>(t[p.claude.model]=(t[p.claude.model]??0)+1,t),{}))`)),{'claude-opus-5-5':35,'claude-haiku-4-5-20251001':4});
  assert.equal(evaluate(`nov25GamesPicks["0022600056"].claude.winner==="CHA"`),true);
});

test('officially confirmed men’s college schedules include explicit partial college picks',()=>{
  const {get,evaluate}=setup();
  assert.equal(evaluate(`publishedFixtures.filter(g=>g.league==='NCAA men’s basketball'&&pacificDay(new Date(g.startsAt))==='2026-11-25').length`),30);
  assert.match(get('#games').text(),/St. Bonaventure/);
  assert.match(get('#games').text(),/UConn/);
  assert.match(get('#schedule-coverage').textContent,/not the full national slate/);
  assert.equal(evaluate(`Object.values(nov25GamesPicks).filter(g=>g.openai?.model==='gpt-6.2-astra').length`),13);
});

test('an official-style NHL shootout uses the final score, never the shootout attempt total',()=>{
  // The synthetic 3–2 final represents a 2–2 game before the shootout.
  const key='penguins-25-cgy-pit';
  const final={fixtureId:key,away:'CGY',home:'PIT',status:'final',winner:'CGY',
    awayScore:3,homeScore:2,source:'https://example.invalid/test-nhl-shootout-final',decidedBy:'SO'};
  const {get,evaluate,navigate}=setup(undefined,{[key]:final},{},true);
  const game=get('#games').all().find(el=>el.dataset.fixture===key);
  assert.match(game.text(),/Final: Calgary Flames 3, Pittsburgh Penguins 2/);
  navigate('#track-record');
  const rows=forecastRows(get).filter(x=>x[1]==='NHL');
  assert.ok(rows.length===4 && rows.every(r=>r[3]==='1'));
  const grades=JSON.parse(evaluate(`JSON.stringify((()=>{const game=releasedGames.find(row=>row[6]===${JSON.stringify(key)});
    const f=finalFor(game); return Object.fromEntries(Object.entries(validPicks(game)).map(([a,p])=>{
      const s=validScoreForecast(game,p);
      return [a,{winner:p.winner===f.winner,exact:s.awayScore===f.awayScore&&s.homeScore===f.homeScore,
        error:(Math.abs(s.awayScore-f.awayScore)+Math.abs(s.homeScore-f.homeScore))/2}];
    }));})())`));
  for (const [label,key] of [['Dot','openai'],['Grok','grok'],['Muse','muse'],['Claude','claude']]) {
    const row=rows.find(x=>x[0]===label), g=grades[key];
    assert.equal(row[2],g.exact?'1':'0');
    assert.equal(Number(row[4]),g.error);
  }
});

test('an NFL tie settles score errors without a winner grade, and a Dog score never fills a passed Games score',()=>{
  const final={...ramsFinal,status:'tie',winner:null,awayScore:23,homeScore:23};
  const getWinnerRecord=({get,navigate})=>{
    navigate('#track-record');
    return get('#score-rows').children.map(r=>r.children.slice(0,4).map(c=>c.text()));
  };
  const base=setup(undefined,{[ramsId]:undefined}), tied=setup(undefined,{[ramsId]:final});
  const card=tied.get('#games').all().find(el=>el.dataset.fixture===ramsId);
  assert.match(card.text(),/Final: Green Bay Packers 23, Los Angeles Rams 23/);
  assert.match(card.text(),/Final · Tie/);
  assert.ok(!card.all().some(el=>el.dataset.winner||el.dataset.pickResult));
  assert.deepEqual(getWinnerRecord(base),getWinnerRecord(tied));
  assert.deepEqual(forecastRows(tied.get).filter(r=>r[1]==='NFL'),[
    ['Grok','NFL','—','0','—','0'], ['Dot','NFL','0','1','1.5','0'],
    ['Muse','NFL','0','1','2','0'], ['Claude','NFL','0','1','2','0'],
  ]);
  assert.equal(tied.evaluate(`(()=>{const game=releasedGames.find(row=>row[6]===${JSON.stringify(ramsId)});
    const pick=validPicks(game).grok; return pick.winner==='GB' && validScoreForecast(game,pick)===null && finalFor(game).status==='tie';})()`),true);
  tied.navigate('#daily-dog');
  assert.match(tied.get('#dog-picks').text(),/Score forecast: GB 27 · LAR 24/);
});

test('November 26 schedule is isolated from the November 25 edition, even for early UTC starts',()=>{
  const {evaluate,get,dateButtons}=setup('2026-11-25T08:00:00Z');
  const slate=JSON.parse(evaluate(`JSON.stringify(publishedFixtures.filter(g=>g.league==='NCAA men’s basketball' &&
      pacificDay(new Date(g.startsAt))==='2026-11-26').map(({id,startsAt})=>({id,startsAt})))`));
  assert.equal(slate.length,21);
  assert.equal(new Set(slate.map(g=>g.id)).size,21);
  assert.equal(slate.filter(g=>g.startsAt.startsWith('2026-11-27')).length,8);
  assert.doesNotMatch(get('#games').text(),/Georgetown/);
  dateButtons[1].fire('click');
  assert.match(get('#games').text(),/Georgetown/);
  assert.match(get('#schedule-coverage').textContent,/21 confirmed men’s college basketball games/);
  assert.doesNotMatch(get('#games').text(),/St\. Bonaventure/);
});

test('November 25 publishes the four-Anchor debate and the exact Daily Dog player', () => {
  const { get,dateButtons,navigate,tick }=setup();
  assert.equal(get('#daily-feature-media').querySelector('video').src,'./video/packers-rams-nov25-four-anchors.mp4');
  assert.match(get('#daily-feature-copy').text(),/Dot and Grok take Green Bay; Muse and Claude take the Rams/);
  dateButtons[1].fire('click');
  assert.equal(get('#daily-feature-media').querySelector('video'),null);
  navigate('#daily-dog');
  assert.doesNotMatch(home,/daily-dog-nov25-dialogue-v3\.mp4/);
  assert.match(read("daily-dog-nov25.html"),/daily-dog-nov25-dialogue-v3\.mp4/);
  tick('2026-11-26T08:05:00Z');
  get('#archive-button').fire('click');
  get('#archive-date').value='2026-11-25';
  get('#archive-date').fire('change');
  assert.match(get('#archive-content').text(),/Watch the Nov. 25 Daily Dog with Elena Vega/);
  assert.match(read("packers-rams-nov25.html"),/og:image.*packers-rams-nov25\.jpg/);
  assert.match(read("daily-dog-nov25.html"),/og:image.*daily-dog-nov25\.jpg/);
  assert.match(home,/og:image.*the-desk\.jpg/);
});

const denSpreadTest = {
  line:{fixtureId:"0022600054",away:"DAL",home:"DEN",id:"test-line",
    homePoints:19,provider:"Test line source",source:"https://example.com/dal-den",
    quotedAt:"2026-11-24T20:00:00Z",observedAt:"2026-11-24T21:00:00Z"},
  picks:Object.fromEntries([["grok","DEN"],["muse","DAL"],["openai",null],["claude","DAL"]]
    .map(([key,team])=>[key,{lineId:"test-line",team,model:"test-model",
      reason:"Fixture-only test",receivedAt:"2026-11-24T21:30:00Z"}]))
};

test("archived spread picks show signed handicap, push, pass and quote provenance; outright records are unchanged",()=>{
  const clock="2026-11-25T08:01:00Z";
  const baseline=setup(clock);
  const app=setup(clock,{},{"0022600054":denSpreadTest});
  assert.equal(app.get("#score-rows").text(),baseline.get("#score-rows").text());
  assert.equal(baseline.get("#spread-record").hidden,true);
  assert.equal(app.get("#spread-record").hidden,false);
  assert.match(app.get("#spread-score-rows").text(),/Grok\s*—\s*0–0–1/);
  assert.doesNotMatch(app.get("#spread-score-rows").text(),/Dot/);
  app.get("#archive-button").fire("click");
  const game=app.get("#archive-content").all().find(x=>x.dataset.fixture==="0022600054");
  assert.match(game.text(),/Anchor picks · Straight up/);
  assert.match(game.text(),/Point spread/);
  assert.match(game.text(),/DEN \+19 · Push/);
  assert.match(game.text(),/DAL −19 · Push/);
  assert.match(game.text(),/Pass/);
  const quote=game.all().find(x=>x.textContent==="Test line source");
  assert.equal(quote.href,"https://example.com/dal-den");
  assert.equal(game.all().some(x=>x.dateTime==="2026-11-24T20:00:00Z"),true);
});

test("spread grading takes the selected team's signed line and handles pending, void and tied scores",()=>{
  const app=setup("2026-11-25T08:01:00Z",{},{"0022600054":denSpreadTest});
  const x="const fixture=releasedGames.find(g=>g[6]==='0022600054'), edition=spreadEdition(fixture), picked=edition.picks.grok;";
  assert.equal(app.evaluate(x+" spreadGrade(fixture, {...edition.line,homePoints:19.5}, picked, finalFor(fixture))"),"win");
  assert.equal(app.evaluate("spreadGrade(fixture, {...edition.line,homePoints:18.5}, picked, finalFor(fixture))"),"loss");
  assert.equal(app.evaluate("spreadGrade(fixture, edition.line, picked, null)"),"pending");
  assert.equal(app.evaluate("spreadGrade(fixture, edition.line, picked, {status:'void'})"),"void");
  assert.equal(app.evaluate("spreadGrade(fixture, {...edition.line,homePoints:-0.5}, picked, {status:'tie',awayScore:12,homeScore:12})"),"loss");
  assert.equal(app.evaluate("formatSpread(0)"),"PK");
});

test("stale, unbound and unsafe spread receipts cannot appear or affect records",()=>{
  for(const mutate of [
    e=>e.line.homePoints="19",
    e=>e.line.homePoints=19.25,
    e=>e.line.observedAt="2026-11-25T03:00:00Z",
    e=>e.line.quotedAt="2026-11-24T21:00:01Z",
    e=>e.line.source="javascript:document.write(1)",
    e=>e.line.away="DET",
    e=>Object.values(e.picks).forEach(r=>r.lineId="different-line"),
    e=>Object.values(e.picks).forEach(r=>r.receivedAt="2026-11-25T03:00:00Z"),
    e=>Object.values(e.picks).forEach(r=>r.receivedAt="2026-11-24T20:30:00Z")
  ]) {
    const bad=structuredClone(denSpreadTest);
    mutate(bad);
    const app=setup("2026-11-25T08:01:00Z",{},{"0022600054":bad});
    assert.equal(app.get("#spread-record").hidden,true);
    app.get("#archive-button").fire("click");
    assert.doesNotMatch(app.get("#archive-content").text(),/Point spread/);
  }
});

test("Games filter includes spread-only fixtures and keeps passes out of the picked count",()=>{
  const pending={line:{...denSpreadTest.line,fixtureId:"nfl-26-chi-det",away:"CHI",home:"DET",
    homePoints:-3.5},picks:{grok:{...denSpreadTest.picks.grok,team:"CHI"},openai:denSpreadTest.picks.openai}};
  const app=setup("2026-11-26T08:01:00Z",{},{"nfl-26-chi-det":pending});
  app.filters[1].fire("click");
  const game=app.get("#games").all().find(x=>x.dataset.fixture==="nfl-26-chi-det");
  assert.ok(game);
  assert.match(game.text(),/1 spread pick/);
  assert.match(game.text(),/CHI \+3\.5/);
  assert.doesNotMatch(game.text(),/Straight-up winner/);
  assert.match(app.get("#spread-score-rows").text(),/Grok\s*—\s*0–0–0\s*1/);
});

test('Nov 25 official finals preserve schedule orientation and never grade live or unconfirmed games', () => {
  const { get }=setup('2026-11-26T00:20:00Z');
  const cards=get('#games').all().filter(el=>el.tagName==='article');
  const card=id=>cards.find(el=>el.dataset.fixture===id).text();
  assert.match(card('maui-25-ariz-miss'),/Final: Arizona 84, Ole Miss 73/);
  assert.match(card('ncaam-20261125-gsu-fgcu'),/Final: Georgia State 72, Florida Gulf Coast 77/);
  assert.match(card('0022600055'),/Final: Miami Heat 104, Philadelphia 76ers 111/);
  assert.match(card('penguins-25-cgy-pit'),/Final: Calgary Flames 6, Pittsburgh Penguins 3/);
  assert.match(card('nhl-25-stl-nyi'),/Final: St\. Louis Blues 2, New York Islanders 3/);
  assert.match(card('0022600062'),/Final: Sacramento Kings 110, Golden State Warriors 129/);
  assert.match(card(ramsId),/Final: Green Bay Packers 13, Los Angeles Rams 26/);
  assert.match(card('ncaam-maui-678130'),/Final: Clemson 75, Colorado State 77/);
  assert.doesNotMatch(card('ucl-25-1a-1h'),/Final:/);
});

test('Verified Calgary and Green Bay finals settle their four published Dogs in separate standings',()=>{
  const app=setup(undefined,{"nhl-2026020420":undefined,"nba-espn-401910046":undefined});
  app.navigate('#daily-dog');
  const stats=Object.fromEntries(app.get('#dog-score-rows').children.map(r=>[r.children[0].text(),r.children.slice(1).map(c=>c.text())]));
  assert.deepEqual(stats,{Grok:['0%','0–1','1'],Dot:['0%','0–1','1'],Muse:['100%','1–0','1'],Claude:['100%','1–0','1']});
});

test('Thanksgiving midnight opens Nov 26, Nov 27 is schedule-only, and Nov 25 stays in Archive',()=>{
  const {get,dateButtons,evaluate}=setup('2026-11-26T08:00:00Z');
  const slate=day=>JSON.parse(evaluate(`JSON.stringify(releasedGames.filter(g=>pacificDay(new Date(g[7]))===${JSON.stringify(day)}).reduce((counts,g)=>{
    const league=windows[g[4]];
    counts[league]=(counts[league]??0)+1;
    if(Object.keys(validPicks(g)).length)counts.picks=(counts.picks??0)+1;
    return counts;
  },{}))`));
  assert.deepEqual(slate('2026-11-26'),{'NCAA men’s basketball':21,NFL:3,'NCAA football':1,'UEFA Europa League':18});
  assert.deepEqual(slate('2026-11-27'),{NFL:1,NHL:15,'NBA Cup':11,'NCAA football':13,'NCAA men’s basketball':52});
  assert.match(get('#daily-date').textContent,/November 26/);
  assert.match(get('#games').text(),/Georgia.*Cincinnati/);
  assert.equal(get('#daily-feature-media').querySelector('video'),null);
  assert.equal(evaluate(`pacificDay(new Date(publishedFixtures.find(g=>g.id==='ncaam-ncaa-6664126').startsAt))`),'2026-11-26');
  assert.equal(evaluate(`pacificDay(new Date(publishedFixtures.find(g=>g.id==='0022600074').startsAt))`),'2026-11-27');
  dateButtons[1].fire('click');
  assert.match(get('#daily-date').textContent,/November 27/);
  assert.match(get('#games').text(),/Denver Broncos.*Pittsburgh Steelers/);
  assert.equal(get('#daily-feature-media').querySelector('video'),null);
  get('#archive-button').fire('click');
  assert.equal(get('#archive-date').value,'2026-11-25');
  assert.match(get('#archive-content').text(),/Los Angeles Rams 26/);
});

test('Black Friday midnight opens Nov 27, Nov 28 comes next, and schedule-only days stay out of Archive', () => {
  const {get,dateButtons,evaluate}=setup('2026-11-27T08:00:00Z', {[ramsId]:{...ramsFinal,awayScore:13,homeScore:26,winner:'LAR'}}, {}, true);
  const inspect=day=>JSON.parse(evaluate(`JSON.stringify(releasedGames.filter(g=>pacificDay(new Date(g[7]))===${JSON.stringify(day)}).reduce((counts,g)=>{
    const league=windows[g[4]];
    counts[league]=(counts[league]??0)+1;
    if(Object.keys(validPicks(g)).length||finalFor(g))counts.predictedOrFinal=(counts.predictedOrFinal??0)+1;
    return counts;
  },{}))`));
  assert.deepEqual(inspect('2026-11-27'),{NFL:1,NHL:15,'NBA Cup':11,'NCAA football':13,'NCAA men’s basketball':52});
  assert.deepEqual(inspect('2026-11-28'),{NBA:5,NHL:13,'NCAA football':53,'NCAA men’s basketball':72});
  assert.equal(evaluate('new Set(publishedFixtures.map(g=>g.id)).size===publishedFixtures.length'),true);
  assert.match(get('#daily-date').textContent,/November 27/);
  assert.match(get('#games').text(),/Creighton.*Gonzaga/);
  assert.match(get('#schedule-coverage').textContent,/Players Era and Rady/);
  assert.equal(get('#daily-feature-media').querySelector('video'),null);
  assert.equal(evaluate(`pacificDay(new Date(publishedFixtures.find(g=>g.id==='ncaam-ncaa-6664121').startsAt))`),'2026-11-27');
  dateButtons[1].fire('click');
  assert.match(get('#daily-date').textContent,/November 28/);
  assert.match(get('#games').text(),/Philadelphia 76ers.*Houston Rockets/);
  assert.equal(get('#daily-feature-media').querySelector('video'),null);
  assert.equal(evaluate(`pacificDay(new Date(publishedFixtures.find(g=>g.id==='nba-espn-401910050').startsAt))`),'2026-11-28');
  get('#archive-button').fire('click');
  assert.equal(get('#archive-date').value,'2026-11-25');
  assert.match(get('#archive-content').text(),/Los Angeles Rams 26/);
});

test('Friday matchup note is only on the Friday Today board before NBA tip', () => {
  const { get, dateButtons, tick } = setup('2026-11-27T22:30:00Z');
  assert.equal(get('#friday-matchup-note').hidden,false);
  assert.match(home,/id="friday-matchup-note"[^>]* hidden/);
  assert.match(home,/Hawks at Celtics, 5 p\.m\. PT\. The winner takes NBA Cup Group C and advances to the knockout round\./);
  dateButtons[1].fire('click');
  assert.equal(get('#friday-matchup-note').hidden,true);
  dateButtons[0].fire('click');
  assert.equal(get('#friday-matchup-note').hidden,false);
  tick('2026-11-28T01:00:00Z');
  assert.equal(get('#friday-matchup-note').hidden,true);
  tick('2026-11-28T08:00:00Z');
  assert.equal(get('#friday-matchup-note').hidden,true);
  assert.equal(get('#daily-date').textContent.includes('November 28'),true);
});

test('weekend records connect exact fixtures, partners, picks and scores without modifying historical picks', () => {
  const { evaluate, get, dateButtons }=setup('2026-11-27T22:55:00Z', {}, {}, false, true);
  assert.equal(evaluate(`Object.entries(weekendGamesPicks).every(([id,group])=>{
    const game=releasedGames.find(g=>g[6]===id);
    if(!game || id in nov25GamesPicks) return false;
    const actual=visiblePicks(game);
    return Object.keys(group).length===Object.keys(actual).length &&
      Object.values(actual).every(p=>validScoreForecast(game,p));
  })`),true);
  assert.ok(evaluate('Object.keys(weekendGamesPicks).length')>0);
  assert.match(get('#games').all().find(el=>el.dataset.fixture==='0022600068').text(),/Boston Celtics/);
  dateButtons[1].fire('click');
  assert.match(get('#daily-date').textContent,/November 28/);
  const saturdayCards = get('#games').all().filter(el=>el.dataset.fixture);
  assert.ok(saturdayCards.some(el=>evaluate(`!!weekendGamesPicks[${JSON.stringify(el.dataset.fixture)}]`)));
});

test('tied closest forecasts show both names even when both predicted the wrong winner',()=>{
  const final={...ramsFinal,awayScore:25,homeScore:24,winner:'GB'};
  const app=setup(undefined,{[ramsId]:final});
  const card=app.get('#games').all().find(el=>el.dataset.fixture===ramsId);
  const result=JSON.parse(app.evaluate(`JSON.stringify((()=>{
    const game=releasedGames.find(row=>row[6]===${JSON.stringify(ramsId)});
    const picks=visiblePicks(game), result=closestScoreForecasts(game,picks,finalFor(game));
    return {...result, leadersAlsoPredictedWinner:result.leaders.some(name=>picks[agents.find(p=>p[1]===name)[0]].winner===finalFor(game).winner)};
  })())`));
  assert.equal(result.leadersAlsoPredictedWinner,false);
  assert.match(card.text(),/Closest score \(tie\):/);
  assert.deepEqual(result.leaders,['Muse','Claude']);
  assert.match(card.text(),/Closest score \(tie\): Muse, Claude\s*· 5 points off total/);
  const awarded=card.all().filter(el=>el.dataset.scoreResult==='closest');
  assert.equal(awarded.length,2);
  assert.ok(awarded.every(el=>el.dataset.pickResult==='missed'&&el.text().includes('Tied for closest')));
});
test('a real Friday final displays on its card and counts each valid pick exactly once',()=>{
  const key='ncaam-ncaa-6655520';
  const now='2026-11-28T04:01:00Z';
  const latest=setup(now,{}, {},false,true);
  const before=setup(now,{[key]:undefined},{},false,true);
  const card=latest.get('#games').all().find(el=>el.dataset.fixture===key);
  assert.match(card.text(),/Final: Georgia 76, UCF 88/);
  assert.match(card.text(),/(Closest score|Only score forecast)/);
  for(const k of ['openai','grok','claude','muse']) {
    const query=`agentStats(${JSON.stringify(k)}).count`;
    assert.equal(latest.evaluate(query),before.evaluate(query)+1);
  }
});

test('Pacific Saturday midnight exposes Sunday’s schedule without unlocking picks or media', () => {
  const {get,dateButtons,evaluate}=setup('2026-11-28T08:00:00Z');
  assert.match(get('#daily-date').textContent,/November 28/);
  dateButtons[1].fire('click');
  assert.match(get('#daily-date').textContent,/November 29/);
  assert.match(get('#games').text(),/Las Vegas Raiders.*Cleveland Browns/);
  assert.equal(get('#daily-feature-media').querySelector('video'),null);
  assert.equal(evaluate("pacificDay(new Date(publishedFixtures.find(g=>g.id==='nfl-espn-401873086').startsAt))"),'2026-11-29');
  assert.equal(evaluate("pacificDay(new Date(publishedFixtures.find(g=>g.id==='ncaam-louisville-26684').startsAt))"),'2026-11-28');
  assert.equal(evaluate("releasedGames.filter(g=>pacificDay(new Date(g[7]))==='2026-11-29').length"),72);
  assert.equal(evaluate("releasedGames.filter(g=>pacificDay(new Date(g[7]))==='2026-11-29').some(g=>finalFor(g))"),false);
});

test('Splits counts verified opposite winners and works with expandable search and date changes', () => {
  const sea='nfl-espn-401873091',ari='nfl-espn-401873092',jets='nfl-espn-401873089';
  const mk=(winner,receivedAt='2026-11-28T16:00:00Z')=>({winner,model:'test',reason:'Verified example',receivedAt});
  const data={
    [sea]:{openai:mk('SEA'),muse:mk('SF')},
    [ari]:{openai:mk('WSH'),grok:mk('ARI','2026-11-30T01:00:00Z')},
    [jets]:{openai:mk('NYJ'),muse:mk('NYJ')},
  };
  const { get, dateButtons, filters }=setup('2026-11-28T17:00:00Z',{}, {}, false,
    'const weekendGamesPicks = Object.freeze('+JSON.stringify(data)+');');
  assert.doesNotMatch(home,/data-anchor=/);
  assert.match(home,/id="game-search" hidden/);
  dateButtons[1].fire('click');
  assert.equal(get('#split-count').textContent,'1');
  filters[2].fire('click');
  const gameIds=()=>get('#games').all().filter(el=>el.dataset.fixture).map(el=>el.dataset.fixture);
  assert.deepEqual(gameIds(),[sea]);
  assert.match(get('#games').text(),/Dot/);
  assert.match(get('#games').text(),/Muse/);
  const toggle=get('#game-search-toggle'), query=get('#query');
  assert.equal(get('#game-search').hidden,true);
  toggle.fire('click');
  assert.equal(toggle.attrs['aria-expanded'],'true');
  assert.equal(get('#game-search').hidden,false);
  assert.equal(query.focused,true);
  query.value='arizona';
  query.fire('input');
  assert.deepEqual(gameIds(),[]);
  assert.equal(get('#split-count').textContent,'1');
  toggle.fire('click');
  assert.equal(toggle.attrs['aria-expanded'],'false');
  assert.equal(query.value,'');
  assert.deepEqual(gameIds(),[sea]);
  dateButtons[0].fire('click');
  assert.equal(get('#split-count').textContent,'0');
});

test('November 28 shows the published player and share link, while Tomorrow retains Coming Soon', () => {
  const { get, dateButtons, tick }=setup('2026-11-28T17:10:00Z');
  assert.match(get('#daily-feature-copy').text(),/Philadelphia 76ers at Houston Rockets/);
  assert.match(get('#daily-feature-copy').text(),/5:30 PM PT/);
  const player=get('#daily-feature-media').querySelectorAll('video');
  assert.equal(player.length,1);
  assert.equal(player[0].src,'./video/76ers-rockets-nov28-full-da56ca8c.mp4');
  assert.match(get('#daily-feature-copy').text(),/Watch episode/);
  dateButtons[1].fire('click');
  assert.match(get('#daily-feature-copy').text(),/Seattle Seahawks at San Francisco 49ers/);
  assert.match(get('#daily-feature-copy').text(),/1:25 PM PT/);
  assert.equal(get('#daily-feature-media').querySelectorAll('video').length,0);
  assert.doesNotMatch(get('#daily-feature-media').text(),/Notify me/);
  tick('2026-11-29T23:00:00Z');
  assert.doesNotMatch(get('#daily-feature-copy').text(),/COMING SOON/);
});

test('Daily Dog Saturdays and Sundays use distinct dated ballots and historical episode is labeled', () => {
  const {get,dogButtons,tick}=setup('2026-11-28T17:31:00Z');
  assert.doesNotMatch(home,/daily-dog-nov25-dialogue-v3\.mp4/);
  assert.match(get('#dog-edition-status').textContent,/New episode not yet published/);
  assert.match(get('#dog-edition-date').textContent,/November 28/);
  assert.match(get('#dog-picks').text(),/Toronto Maple Leafs/);
  assert.match(get('#dog-edition-status').textContent,/4 of 4 verified picks/);
  assert.match(get('#dog-picks').text(),/Washington Wizards/);
  assert.match(get('#dog-picks').text(),/ORL 110 · WSH 120/);
  assert.doesNotMatch(get('#dog-picks').text(),/San Francisco 49ers/);
  dogButtons[1].fire('click');
  assert.equal(dogButtons[1].attrs['aria-pressed'],'true');
  assert.match(get('#dog-edition-date').textContent,/November 29/);
  assert.match(get('#dog-picks').text(),/San Francisco 49ers/);
  assert.doesNotMatch(get('#dog-picks').text(),/Toronto Maple Leafs/);
  tick('2026-11-29T08:01:00Z');
  assert.equal(dogButtons[0].attrs['aria-pressed'],'true');
  assert.match(get('#dog-edition-date').textContent,/November 29/);
});


test('live coverage counts exact expected Anchor slots independently of search',()=>{
  const {get,dateButtons,filters}=setup('2026-11-28T17:40:00Z',{}, {},false,true);
  assert.match(get('#schedule-coverage').textContent,/128 of 143 listed games have all four Anchors \(134 have at least one\)/);
  dateButtons[1].fire('click');
  assert.match(get('#schedule-coverage').textContent,/21 of 72 listed games have all four Anchors \(25 have at least one\)/);
  const before=get('#schedule-coverage').textContent;
  assert.match(before,/Missing by Anchor: Grok 51, Dot 47, Muse 47, Claude 47/);
  filters[2].fire('click');
  assert.equal(get('#schedule-coverage').textContent,before);
});


test('search is a standalone right-side button, not a filter tab',()=>{
 const row=home.match(/<div class="schedule-bar">([\s\S]*?)<p id="results"/)?.[1]??'';
 assert.match(row,/<div class="schedule-summary">[\s\S]*id="schedule-count"[\s\S]*<\/div>[\s\S]*data-filter="split"[\s\S]*<\/div>\s*<button id="game-search-toggle"[\s\S]*<\/section>\s*<label[^>]*id="game-search"/);
});

test("optional market choices appear only inside existing notes, with immutable winner baselines",()=>{
  const id="nfl-espn-401873091", base={model:"fixture-only",reason:"Fixture-only test",receivedAt:"2026-11-29T02:30:00Z"};
  const row={fixtureId:id,away:"SEA",home:"SF",
    line:{homePoints:1.5,id:"test",provider:"Example source",source:"https://example.com/reference",observedAt:"2026-11-29T02:00:00Z"},
    picks:{openai:{...base,kind:"spread",team:"SF",points:1.5,lineId:"test"},
      claude:{...base,kind:"straight_up",team:"SEA"},
      muse:{...base,kind:"pass"},
      grok:{...base,kind:"spread",team:"SF",points:-1.5,lineId:"test"}}};
  const clock="2026-11-29T09:01:00Z";
  const app=setup(clock,{},{},false,true,{[id]:row});
  const unchanged=setup(clock,{},{},false,true);
  assert.equal(app.get("#score-rows").text(),unchanged.get("#score-rows").text());
  assert.equal(app.get("#spread-record").hidden,true);
  const card=app.get("#games").all().find(x=>x.dataset.fixture===id);
  const notes=card.querySelector("details");
  assert.match(notes.text(),/Why they picked it/);
  assert.match(notes.text(),/Market call: Spread: SF \+1.5/);
  assert.match(notes.text(),/No market call filed/);
  assert.match(card.text(),/Winner & score/);
  assert.match(notes.text(),/Straight up: SEA/);
  assert.match(notes.text(),/Pass/);
  assert.doesNotMatch(notes.text(),/Spread: SF −1.5/);
  assert.doesNotMatch(card.text(),/Why they picked the spread/);
  assert.match(card.text(),/Forecast: SEA 24 · SF 23/);
});

test('official Philadelphia at Houston final preserves picks and grades exact closest-score tie', () => {
  const {evaluate}=setup('2026-11-29T03:45:00Z',{}, {},false,true);
  const expected={awayScore:93,homeScore:131,winner:'HOU',picks:{openai:'HOU',grok:'PHI',muse:'PHI',claude:'HOU'}, errors:{openai:36,grok:44,muse:45,claude:36}};
  const actual=evaluate(`JSON.stringify((()=>{const g=releasedGames.find(row=>row[6]==='nba-espn-401910050'), actual=finalFor(g), ps=validPicks(g);return {awayScore:actual.awayScore,homeScore:actual.homeScore,winner:actual.winner,picks:Object.fromEntries(Object.entries(ps).map(([a,p])=>[a,p.winner])),errors:Object.fromEntries(Object.entries(ps).map(([a,p])=>{const s=validScoreForecast(g,p);return [a,Math.abs(s.awayScore-actual.awayScore)+Math.abs(s.homeScore-actual.homeScore)]}))}})())`);
  assert.deepEqual(JSON.parse(actual),expected);
});

test('Sunday Pacific midnight opens the expanded Sunday board and Monday keeps its own edition',()=>{
  const {get,dateButtons,evaluate,tick}=setup('2026-11-29T07:59:59Z',{}, {},false,true);
  assert.match(get('#daily-date').textContent,/November 28/);
  tick('2026-11-29T08:00:00Z');
  assert.match(get('#daily-date').textContent,/November 29/);
  assert.match(get('#games').text(),/Merrimack/);
  dateButtons[1].fire('click');
  assert.match(get('#daily-date').textContent,/November 30/);
  assert.match(get('#games').text(),/Carolina Panthers.*Tampa Bay Buccaneers/);
  assert.match(get('#games').text(),/5:15 PM PT/);
  assert.equal(evaluate("releasedGames.filter(g=>pacificDay(new Date(g[7]))==='2026-11-30').length"),29);
  assert.equal(evaluate("releasedGames.filter(g=>pacificDay(new Date(g[7]))==='2026-11-30').some(g=>finalFor(g))"),false);
  assert.equal(get('#daily-feature-media').querySelector('video'),null);
  get('#archive-button').fire('click');
  assert.equal(get('#archive-date').max,'2026-11-28');
});

test('Track Record compares today’s Pacific slate with unchanged all-time records and rolls at midnight',()=>{
  const app=setup('2026-11-29T07:59:00Z',{}, {},false,true);
  const rows=(section)=>app.get(section).children.map(row=>row.children.map(cell=>cell.text()));
  app.navigate('#track-record');
  assert.match(app.get('#today-score-date').textContent,/Sat, Nov 28/);
  const allTime=rows('#score-rows');
  const saturday=rows('#today-score-rows');
  assert.equal(saturday.length,4);
  assert.ok(saturday.every(r=>Number(r[3])>0));
  assert.ok(saturday.every(r=>Number(r[3])<Number(allTime.find(x=>x[0]===r[0])[3])));
  app.tick('2026-11-29T08:00:00Z');
  assert.match(app.get('#today-score-date').textContent,/Sun, Nov 29/);
  const sunday=Object.fromEntries(rows('#today-score-rows').map(([name,...r])=>[name,r]));
  assert.deepEqual(sunday.Dot,['—','—','0','25']);
  assert.deepEqual(sunday.Grok,['—','—','0','21']);
  assert.deepEqual(rows('#score-rows'),allTime);
  app.navigate('#games-panel');
  app.dateButtons[1].fire('click');
  app.navigate('#track-record');
  assert.match(app.get('#today-score-date').textContent,/Sun, Nov 29/);
});

test('Sunday Game of the Day and Daily Dog resolve to the released full cuts',()=>{
  const app=setup('2026-11-29T14:00:00Z',{}, {},false,true);
  assert.equal(app.get('#daily-feature-media').querySelector('video').src,'./video/seahawks-49ers-nov29-full-71d3f27b.mp4');
  app.navigate('#daily-dog');
  assert.equal(app.get('#dog-edition-status').querySelector('a').href,'./daily-dog-nov29');
  assert.match(read('daily-dog-nov29.html'),/daily-dog-nov29-full-97ad00ae\.mp4/);
  assert.match(read('seahawks-49ers-nov29.html'),/seahawks-49ers-nov29-full-71d3f27b\.mp4/);
});

test('Games ranks NBA above men’s college basketball on Today and Tomorrow',()=>{
  const app=setup('2026-11-29T14:00:00Z',{}, {},false,true);
  for(const offset of [0,1]) {
    if(offset) app.dateButtons[1].fire('click');
    const leagues=app.get('#games').children.map(group=>group.children[0].textContent.trim());
    assert.equal(leagues[0],'NFL');
    assert.ok(leagues.includes('NBA'));
    assert.ok(leagues.includes('NCAA men’s basketball'));
    assert.ok(leagues.indexOf('NBA')<leagues.indexOf('NCAA men’s basketball'));
  }
});

test('sport dropdown filters sections, composes with search and splits, and clears unavailable sports',()=>{
  const app=setup('2026-11-29T14:00:00Z',{}, {},false,true);
  const select=app.get('#league-filter');
  assert.deepEqual(select.children.map(x=>x.value),['all','NFL','NBA','NHL','NCAA men’s basketball']);
  select.value='NBA';select.fire('change');
  assert.deepEqual(app.get('#games').children.map(g=>g.children[0].textContent.trim()),['NBA']);
  assert.equal(app.get('#schedule-count').textContent,'10 of 72 games');
  app.get('#query').value='Spurs';app.get('#query').fire('input');
  assert.equal(app.get('#schedule-count').textContent,'1 of 72 games');
  app.get('#query').value='';app.get('#query').fire('input');
  app.filters[2].fire('click');
  assert.ok(app.get('#games').children.every(g=>g.tagName==='p'||g.children[0].textContent.trim()==='NBA'));
  app.dateButtons[1].fire('click');
  assert.equal(select.value,'NBA');
  app.tick('2026-12-01T08:00:00Z');
  assert.equal(select.value,'NBA');
  app.tick('2026-12-02T08:00:00Z');
  assert.equal(select.value,'NBA');
  app.tick('2026-12-03T08:00:00Z');
  assert.equal(select.value,'NBA');
  app.tick('2026-12-04T08:00:00Z');
  assert.equal(select.value,'NBA');
  app.tick('2026-12-05T08:00:00Z');
  assert.equal(select.value,'NBA');
  app.tick('2026-12-06T08:00:00Z');
  assert.equal(select.value,'NBA');
});

test('Dec 5 and Dec 6 schedule rollover keeps both Pacific slates, exact fixtures, and UFC segment labels',()=>{
  const {get,dateButtons,evaluate}=setup('2026-12-05T08:00:00Z',{}, {},false,true);
  const day="releasedGames.filter(g=>pacificDay(new Date(g[7]))===";
  const sat=day+'"2026-12-05")',sun=day+'"2026-12-06")';
  assert.equal(evaluate(sat+'.length'),35);
  assert.equal(evaluate(sun+'.length'),59);
  assert.equal(evaluate(sun+'.filter(g=>windows[g[4]]==="NCAA men’s basketball").length'),34);
  assert.equal(evaluate(sat+'.filter(g=>windows[g[4]]==="UFC").length'),14);
  assert.match(get('#games').text(),/Prelims start 7:00 AM PT/);
  assert.match(get('#games').text(),/Main card starts 10:00 AM PT/);
  assert.match(get('#games').text(),/Israel Adesanya.*Roman Kopylov/);
  assert.equal(evaluate(sun+'.find(g=>g[0]==="LAL")[6]'),'0022601210');
  assert.equal(evaluate(sun+'.find(g=>g[0]==="LAC" && windows[g[4]]==="NBA")[6]'),'0022601209');
  assert.equal(evaluate(sat+'.concat('+sun+').some(g=>Object.keys(validPicks(g)).length>0 || finalFor(g))'),false);
  dateButtons[1].fire('click');
  assert.match(get('#daily-date').textContent,/December 6/);
  assert.match(get('#games').text(),/Houston Texans.*Pittsburgh Steelers/);
  assert.match(get('#games').text(),/Vermont.*Florida/);
  assert.equal(get('#daily-feature-media').querySelector('video'),null);
});

test('Monday publishes the real Dot winner/score batch across all pro games and ten college games',()=>{
  const app=setup('2026-11-29T14:00:00Z',{}, {},false,true);
  const counts=app.evaluate(`JSON.stringify(releasedGames.filter(g=>pacificDay(new Date(g[7]))==='2026-11-30')
    .reduce((out,g)=>{const p=validPicks(g).openai;if(p&&p.model==='gpt-6.2-astra'&&validScoreForecast(g,p))out[windows[g[4]]]=(out[windows[g[4]]]??0)+1;return out},{}))`);
  assert.deepEqual(JSON.parse(counts),{NFL:1,NBA:7,NHL:6,'NCAA men’s basketball':10});
  app.dateButtons[1].fire('click');
  assert.match(app.get('#games').text(),/Carolina Panthers.*Tampa Bay Buccaneers.*Dot.*Panthers/);
  assert.equal(app.get('#daily-feature-media').querySelector('video'),null);
});

test('Daily Dog embeds the approved release above picks, pauses off-tab and hides it on Tomorrow',()=>{
  const app=setup('2026-11-29T14:00:00Z',{}, {},false,true);
  const inline=app.get('#dog-inline-episode');
  const dog=app.get('#daily-dog');
  dog.append(inline);
  app.navigate('#daily-dog');
  const video=inline.querySelector('video');
  assert.equal(inline.hidden,false);
  assert.equal(video.src,'./video/daily-dog-nov29-full-97ad00ae.mp4');
  assert.equal(video.controls,true);
  assert.equal(video.playsInline,true);
  assert.equal(inline.querySelector('a').href,'./video/daily-dog-nov29-audio.mp3');
  video.paused=false;
  app.navigate('#games-panel');
  assert.equal(video.paused,true);
  app.navigate('#daily-dog');
  app.dogButtons[1].fire('click');
  assert.equal(inline.hidden,true);
  assert.equal(inline.querySelector('video'),null);
  app.dogButtons[0].fire('click');
  assert.equal(inline.querySelector('video').src,video.src);
  app.tick('2026-11-30T08:00:00Z');
  assert.equal(inline.hidden,true);
});

test('settled card distinguishes the winning team, closest forecast and graded Anchor picks',()=>{
  const app=setup('2026-11-29T23:40:00Z',{}, {},false,true);
  const card=app.get('#games').all().find(el=>el.dataset.fixture==='nfl-espn-401873084');
  const win=card.all().filter(el=>el.dataset.winner);
  assert.equal(win.length,1);
  assert.equal(win[0].dataset.winner,'MIN');
  assert.match(win[0].text(),/Minnesota Vikings Winner 28/);
  assert.match(card.text(),/Atlanta Falcons 14/);
  assert.equal(card.all().filter(el=>el.dataset.pickResult==='correct').length,3);
  const leaders=card.all().filter(el=>el.dataset.scoreResult==='closest');
  assert.equal(leaders.length,1);
  assert.match(leaders[0].text(),/Dot.*Forecast: ATL 17 · MIN 23\s+Closest score/);
  const before=setup('2026-11-29T17:59:00Z',{}, {},false,true).get('#games').all().find(el=>el.dataset.fixture==='nfl-espn-401873084');
  assert.equal(before.all().some(el=>el.dataset.scoreResult),false);
  assert.ok(card.all().some(el=>el.textContent==='No pick'));
  assert.equal(card.all().filter(el=>el.textContent==='Official result').length,1);
});

test('$10 paper returns use the picked side, exclude unpriced finals and leave pending stake out', () => {
  const app=setup('2026-11-30T00:20:00Z',{}, {},false,true);
  const actual=app.evaluate(`(() => {
    const game=releasedGames.find(g=>g[6]==="nfl-espn-401873084");
    const favorite=paperWinnerPrice(game,"MIN"), other=paperWinnerPrice(game,"ATL");
    const real=paperStats("openai",[game]);
    const market=window.deskMarketQuotes, history=window.deskMarketHistory;
    window.deskMarketQuotes={};
    window.deskMarketHistory={};
    const missing=paperStats("openai",[game]);
    window.deskMarketQuotes=market;
    window.deskMarketHistory=history;
    const pending=paperStats("openai",[releasedGames.find(g=>g[6]==="nfl-espn-401873091")]);
    return JSON.stringify({favorite,other,real,missing,pending, winner: finalFor(game).winner,pick:visiblePicks(game).openai.winner});
  })()`);
  const x=JSON.parse(actual);
  assert.ok(x.favorite>50);
  assert.equal(x.favorite+x.other,100);
  assert.deepEqual(x.real,{net:x.pick===x.winner?Math.round(100000/x.favorite)-1000:-1000,graded:1,decided:1,pending:0});
  assert.deepEqual(x.missing,{net:0,graded:0,decided:1,pending:0});
  assert.deepEqual(x.pending,{net:0,graded:0,decided:0,pending:1});
  assert.match(app.get("#paper-score-rows").text(),/(?:Profit|Loss): \$\d|Broke even/);
  assert.equal(app.get("#paper-score-day").hidden,true);
  app.tick('2026-11-30T08:01:00Z');
  assert.equal(app.get("#paper-score-day").hidden,false);
  app.get("#paper-score-day").value='2026-11-29';
  app.get("#paper-score-day").fire('change');
  assert.match(app.get("#paper-score-rows").text(),/(?:Profit|Loss): \$\d|Broke even/);
});

test('paper prices reject after-start, ambiguous, and mismatched market rows, and prefer last valid before kickoff',()=>{
  const app=setup('2026-11-30T00:20:00Z',{}, {},false,true);
  const v=JSON.parse(app.evaluate(`(() => {
    const game=releasedGames.find(g=>g[6]==="nfl-espn-401873084");
    const row=window.deskMarketQuotes[game[6]], original=paperWinnerPrice(game,"MIN");
    const inspect=overrides=>{
      window.deskMarketPilot={savedPregameQuote(){return {...row,observedAt:"2026-11-29T17:59:59Z",...overrides}}};
      return paperWinnerPrice(game,"MIN");
    };
    return JSON.stringify({
      even:inspect({team:null,cents:50}),
      late:inspect({observedAt:game[7],cents:97}),
      exact:inspect({team:game[1],cents:78}),
      mismatch:inspect({market:"different",cents:97}),
      ambiguous:inspect({team:"Other team",cents:97}),
      original
    });
  })()`));
  assert.equal(v.even,50);
  assert.equal(v.exact,22);
  for(const key of ['late','mismatch','ambiguous']) assert.equal(v[key],v.original);
});

test('market strategy grades the exact locked call, with pushes and no retrofitted prices',()=>{
  const id="nfl-espn-401873091", base={model:"fixture-only",reason:"Fixture-only test",receivedAt:"2026-11-29T02:30:00Z"};
  const quote={fixtureId:id,id:"locked-quote",provider:"Example source",source:"https://example.com/reference",observedAt:"2026-11-29T02:25:00Z",decimalOddsMilli:1910};
  const row={fixtureId:id,away:"SEA",home:"SF",
    line:{homePoints:1,id:"line",provider:quote.provider,source:quote.source,observedAt:"2026-11-29T02:23:00Z"},
    picks:{openai:{...base,kind:"spread",team:"SF",points:1,lineId:"line",quote:{...quote,kind:"spread",team:"SF",points:1,lineId:"line"}},
      muse:{...base,kind:"pass"},
      grok:{...base,kind:"straight_up",team:"SF",quote:{...quote,kind:"straight_up",team:"SF",decimalOddsMilli:2700}},
      claude:{...base,kind:"straight_up",team:"SEA"}}};
  const app=setup("2026-11-30T01:00:00Z",{},{},false,true,{[id]:row});
  const result=JSON.parse(app.evaluate(`JSON.stringify((()=>{
    const g=releasedGames.find(g=>g[6]==="${id}"), c=anchorChoices(g);
    const win={status:"final",awayScore:24,homeScore:27,winner:"SF"};
    return [
      marketCallResult(g,c.openai,win),
      marketCallResult(g,c.grok,{...win,winner:"SEA"}),
      marketCallResult(g,c.openai,{...win,awayScore:24,homeScore:23,winner:"SEA"}),
      marketCallResult(g,c.openai,null),
      marketCallResult(g,c.muse,win),
      marketCallResult(g,c.claude,win),
      marketCallResult(g,{...c.openai,quote:{...c.openai.quote,observedAt:"2026-11-29T02:30:01Z"}},win),
      marketCallResult(g,{...c.openai,quote:{...c.openai.quote,fixtureId:"other"}},win),
      marketCallResult(g,{...c.openai,quote:{...c.openai.quote,points:1.5}},win)
    ];
  })())`));
  assert.deepEqual(result.map(x=>x.state),["win","loss","push","pending","pass","unpriced","unpriced","unpriced","unpriced"]);
  assert.deepEqual(result.map(x=>x.net),[910,-1000,0,0,0,0,0,0,0]);
  assert.deepEqual(result.map(x=>x.stake),[1000,1000,0,0,0,0,0,0,0]);
  assert.equal(app.get("#market-call-score-rows").children[1].children.at(-1).textContent,"—");
  assert.match(home,/<details class="forecast-record paper-baseline">/);
});

test("original Seattle–San Francisco outright conflicts are disclosed; future Daily Dogs must match",()=>{
  const app=setup("2026-11-30T00:25:00Z",{},{},false,true);
  const games=app.get("#games").all().find(n=>n.dataset.fixture==="nfl-espn-401873091");
  assert.match(games.text(),/Conflicting Daily Dog calls.*Dot, Muse, and Claude/);
  const dog=app.get("#dog-picks").text();
  assert.equal((dog.match(/Conflicting outright picks/g)||[]).length,4);
  assert.match(dog,/Games board has Cleveland Browns to win/);
  assert.equal(app.evaluate(`(()=>{
    const g=releasedGames.find(g=>g[6]==="nfl-espn-401873091");
    const ballot=dogEditions["2026-11-29"].openai;
    return dogWinnerAlignment("openai",g,ballot)==="conflict" &&
      Boolean(publishableDog("2026-11-29","openai",ballot)) &&
      dogWinnerAlignment("grok",g,ballot)==="aligned";
  })()`),true);
});

test("a future Daily Dog needs the same side on the same Anchor’s winner ballot",()=>{
  const app=setup("2026-11-30T10:00:00Z",{},{},false,true);
  const outcome=app.evaluate(`(()=>{
    const g=releasedGames.find(g=>g[6]==="nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9");
    const original=dogEditions["2026-11-29"].openai, day="2026-11-30";
    const dog=(winner,awayScore,homeScore)=>({...original,fixture:g[6],winner,forecast:"Test only",
      scoreForecast:{fixtureId:g[6],away:g[0],home:g[2],awayScore,homeScore}});
    return [
      Boolean(verifiedDog(day,dog("TB",21,24))),
      Boolean(publishableDog(day,"openai",dog("TB",21,24))),
      Boolean(publishableDog(day,"openai",dog("CAR",24,21))),
      Boolean(publishableDog(day,"muse",dog("CAR",24,21)))
    ].join(",");
  })()`);
  assert.equal(outcome,"true,false,true,false");
});

test("Daily Dog spread, total and player prop receipts require the exact longer-priced side and grade separately",()=>{
  const app=setup("2026-11-30T20:00:00Z",{},{},false,true);
  const r=JSON.parse(app.evaluate(`JSON.stringify((()=>{
    const g=releasedGames.find(g=>g[6]==="nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9");
    const day="2026-11-30", final={status:"final",awayScore:21,homeScore:24,winner:"TB"};
    const sized=(kind, fields)=>({fixture:g[6],lineId:"locked",kind,receivedAt:"2026-11-30T18:00:00Z",
      model:"test only",reason:"Fixture-only test",risk:"Fixture-only risk",...fields,
      quote:{fixtureId:g[6],id:"locked",lineId:"locked",kind,provider:"Example source",period:"full_game",
        source:"https://example.com/verified-pregame",observedAt:"2026-11-30T17:58:00Z",decimalOddsMilli:2210,otherDecimalOddsMilli:1720,...fields}});
    const spread=sized("spread",{team:"CAR",points:3}), total=sized("total",{side:"over",points:44.5});
    const prop=sized("prop",{team:"CAR",player:"Test Player",playerId:"player-1",stat:"receiving_yards",side:"under",points:49.5});
    const source={fixtureId:g[6],away:"CAR",home:"TB",team:"CAR",playerId:"player-1",stat:"receiving_yards",
      value:40,status:"final",source:"https://example.com/official-box",availableAt:"2026-12-01T06:00:00Z"};
    const box=(entry)=>({[g[6]]:{"player-1":{receiving_yards:entry}}});
    const admit=(data)=>Boolean(publishableDog(day,"muse",data));
    const before={
      accepted:[spread,total,prop].map(admit),
      rejected:[
        {...total,quote:{...total.quote,side:"under"}},
        {...prop,quote:{...prop.quote,playerId:"wrong"}},
        {...spread,quote:{...spread.quote,otherDecimalOddsMilli:2210}},
        {...total,quote:{...total.quote,observedAt:"2026-11-30T18:00:01Z"}}
      ].map(admit),
      grade:[dogOutcome(g,spread,final),dogOutcome(g,total,final),dogOutcome(g,prop,final,box(source))],
      selection:dogSelection(g,prop)
    };
    return before;
  })())`));
  assert.deepEqual(r.accepted,[true,true,true]);
  assert.deepEqual(r.rejected,[false,false,false,false]);
  assert.deepEqual(r.grade,["push","win","pending"]);
  assert.match(r.selection,/Test Player · Under 49.5 receiving yards/);
  app.tick("2026-12-01T07:00:00Z");
  const settled=app.evaluate(`(()=>{
    const g=releasedGames.find(g=>g[6]==="nfl-official-abdfe629-4feb-11f1-abca-2c54536568a9");
    const data={kind:"prop",team:"CAR",side:"under",points:49.5,playerId:"player-1",stat:"receiving_yards"};
    const row={fixtureId:g[6],away:"CAR",home:"TB",team:"CAR",playerId:"player-1",stat:"receiving_yards",
      value:40,status:"final",source:"https://example.com/official-box",availableAt:"2026-12-01T06:00:00Z"};
    const final={status:"final",awayScore:21,homeScore:24,winner:"TB"};
    const grade=(r)=>dogOutcome(g,data,final,{[g[6]]:{"player-1":{receiving_yards:r}}});
    return [grade(row),grade({...row,value:51}),grade({...row,playerId:"wrong"}),grade({...row,status:"void",value:null})].join(",");
  })()`);
  assert.equal(settled,"win,loss,pending,void");
});

test('Monday midnight keeps the locked Monday board and exposes Tuesday picks without video',()=>{
  const {get,dateButtons,evaluate,tick}=setup('2026-11-30T07:59:59Z',{}, {},false,true);
  tick('2026-11-30T08:00:00Z');
  assert.match(get('#daily-date').textContent,/November 30/);
  assert.match(get('#games').text(),/Carolina Panthers.*Tampa Bay Buccaneers/);
  assert.match(get('#games').text(),/5:15 PM PT/);
  get('#archive-button').fire('click');
  assert.equal(get('#archive-date').max,'2026-11-29');
  get('#archive-button').fire('click');
  dateButtons[1].fire('click');
  assert.match(get('#daily-date').textContent,/December 1/);
  const decoded=JSON.parse(evaluate(`JSON.stringify((()=>{const games=releasedGames.filter(g=>pacificDay(new Date(g[7]))==='2026-12-01');const counts={};for(const g of games){const league=windows[g[4]];counts[league]=(counts[league]??0)+1;}return {counts, dot:games.filter(g=>validPicks(g).openai).length, anyFinal:games.some(g=>finalFor(g)), ncat:games.find(g=>g[6]==='ncaam-ncaa-6655748')?.[7]};})())`));
  assert.deepEqual(decoded,{counts:{NBA:8,NHL:9,'NCAA men’s basketball':65},dot:82,anyFinal:false,ncat:'2026-12-01T21:00:00Z'});
  assert.equal(get('#daily-feature-media').querySelector('video'),null);
});

test('Monday plays the approved Panthers full cut without mislabeling Daily Dog',()=>{
  const app=setup('2026-11-30T19:00:00Z',{}, {},false,true);
  const video=app.get('#daily-feature-media').querySelector('video');
  assert.equal(video.src,'./video/panthers-bucs-nov30-full-fed58994.mp4');
  assert.equal(video.playsInline,true);
  assert.match(read('panthers-bucs-nov30.html'),/data-desk-hls="\/video\/panthers-bucs-nov30-hls\/index\.m3u8"/);
  assert.match(read('panthers-bucs-nov30.html'),/panthers-bucs-nov30-audio\.mp3/);
  app.navigate('#daily-dog');
  assert.equal(app.get('#dog-inline-episode').hidden,true);
});

test('Monday Daily Dog separates verified full-game totals and authentic passes',()=>{
 const app=setup('2026-11-30T19:35:00Z',{}, {},false,true);
 app.navigate('#daily-dog');
 assert.match(app.get('#dog-picks').text(),/Dot\s+Game total\s+Over 45\.5/);
 assert.match(app.get('#dog-picks').text(),/Muse\s+Game total\s+Over 45\.5/);
 assert.match(app.get('#dog-picks').text(),/Grok\s+Passed/);
 assert.match(app.get('#dog-picks').text(),/Claude\s+Outright underdog\s+Carolina Panthers/);
 assert.match(app.get('#dog-edition-status').textContent,/3 of 4 verified picks/);
 assert.match(app.get('#dog-edition-status').textContent,/passed\./);
 assert.equal(app.get('#dog-inline-episode').hidden,true);
});

test('Dec 2 slate is schedule-only and Pacific rollover keeps Archive prior-only',()=>{
  const app=setup('2026-12-01T07:59:59Z',{}, {},false,true);
  assert.equal(app.evaluate('selectedPacificDay'),'2026-11-30');
  app.dateButtons[1].fire('click');
  assert.equal(app.evaluate('selectedPacificDay'),'2026-12-01');
  app.tick('2026-12-01T08:00:00Z');
  assert.equal(app.evaluate('selectedPacificDay'),'2026-12-01');
  assert.equal(app.evaluate('todayGames.length'),82);
  app.dateButtons[1].fire('click');
  assert.equal(app.evaluate('selectedPacificDay'),'2026-12-02');
  assert.equal(app.evaluate('todayGames.length'),85);
  assert.equal(app.evaluate("todayGames.filter(g=>g[7].startsWith('2026-12-03')).length")>0,true);
  assert.equal(app.evaluate("todayGames.filter(g=>Object.keys(visiblePicks(g)).length || finalFor(g)).length"),0);
  assert.equal(app.evaluate("latestArchiveDay('2026-12-01')"),'2026-11-30');
  assert.equal(app.evaluate("validArchiveDay('2026-12-01','2026-12-01')"),false);
});

test('December 1 homepage and archive use the approved Duke–Florida cut, and Daily Dog has its own approved cut',()=>{
  const app=setup('2026-12-01T14:40:00Z',{}, {},false,true);
  assert.equal(app.get('#daily-feature-media').querySelector('video').src,'./video/duke-florida-dec01-full-5a330df9.mp4');
  assert.match(app.get('#daily-feature-copy').text(),/Duke at Florida/);
  assert.match(read('duke-florida-dec01.html'),/duke-florida-dec01-hls\/index\.m3u8/);
  assert.match(read('duke-florida-dec01.html'),/duke-florida-dec01-audio\.mp3/);
  assert.match(read('duke-florida-dec01.html'),/property="og:image" content="https:\/\/watchthedesk.com\/share\/duke-florida-dec01.jpg"/);
  app.navigate('#daily-dog');
  assert.equal(app.get('#dog-inline-episode').hidden,false);
  assert.equal(app.get('#dog-inline-episode').querySelector('video').src,'./video/daily-dog-dec01-full-97a01ae1.mp4');
  assert.match(app.get('#dog-picks').text(),/Grok\s+Passed/);
  assert.match(read('daily-dog-dec01.html'),/daily-dog-dec01-hls\/index\.m3u8/);
  const next=setup('2026-12-02T08:00:00Z',{}, {},false,true);
  next.navigate('#archive');
  assert.equal(next.get('#archive-date').value,'2026-12-01');
  assert.match(next.get('#archive-content').text(),/Duke at Florida/);
});

test("Track Record separates paper stake from payout and net, including losses and break-even",()=>{
  const app=setup('2026-11-30T00:20:00Z',{}, {},false,true);
  const rows=JSON.parse(app.evaluate(`JSON.stringify([351,-1000,0].map(net=>{
    const el=paperResultCell(1000,net);
    return el.children.map(x=>x.textContent);
  }))`));
  assert.deepEqual(rows,[
    ["Profit: $3.51","$10.00 staked · $13.51 total returned"],
    ["Loss: $10.00","$10.00 staked · $0.00 total returned"],
    ["Broke even","$10.00 staked · $10.00 total returned"]
  ]);
  app.get("#paper-score-day").value='2026-11-29';
  app.get("#paper-score-day").fire('change');
  assert.match(app.get("#paper-score-rows").text(),/staked · .*returned/);
});

test("game cards open a focused Game Center with an exact final and the locked Desk receipts",()=>{
  const { get,navigate }=setup("2026-11-24T23:00:00Z",{}, {},false,true);
  const card=get("#games").all().find(n=>n.dataset.fixture==="0022600054");
  assert.ok(card);
  const cta=card.all().find(n=>n.href==="#game/0022600054");
  assert.match(cta.attrs["aria-label"],/Mavericks.*Nuggets/);
  navigate(cta.href);
  const panel=get("#game-center-panel");
  assert.equal(get("#games-panel").hidden,true);
  assert.equal(panel.hidden,false);
  assert.ok(panel.querySelector("h1").focused);
  navigate("#games-panel");
  assert.equal(panel.hidden,true);
  assert.equal(get("#games-panel").hidden,false);
  const finished=setup("2026-11-25T08:01:00Z",{}, {},false,true);
  finished.navigate("#game/0022600054");
  const contents=finished.get("#game-center-panel");
  assert.match(contents.text(),/120.*101.*Verified final/);
  const tabs=contents.querySelectorAll("button");
  assert.deepEqual(tabs.map(n=>n.text()),["Overview","Plays","Desk Picks"]);
  tabs[1].fire("click");
  assert.equal(tabs[1].attrs["aria-pressed"],"true");
  assert.match(contents.querySelectorAll("section")[1].text(),/isn’t available on The Desk/);
  tabs[2].fire("click");
  assert.equal(contents.querySelectorAll("section")[1].hidden,true);
  assert.match(contents.querySelectorAll("section")[2].text(),/Locked pregame picks.*Missed.*to win/);
});
test("a deep-linked scheduled game has an official matchup, sourced facts, and no manufactured score or plays",()=>{
  const { get,navigate }=setup("2026-12-02T04:20:00Z",{}, {},false,true);
  navigate("#game/ncaam-ncaa-6651422");
  const panel=get("#game-center-panel");
  assert.match(panel.text(),/Alabama at Miami.*Scheduled/);
  assert.match(panel.text(),/first meeting 87–81.*47–30/);
  assert.deepEqual(panel.all().filter(x=>x.className==="gc-score").map(x=>x.text()),["—","—"]);
  assert.match(panel.text(),/No Desk picks have been published/);
  navigate("#game/unknown-game");
  assert.match(panel.text(),/Matchup not found/);
});

test("the NBA provider final is only a preview, with no LIVE badge or verified grade",async()=>{
  const payload={fixture:"0022600331",state:"snapshot",stale:false,snapshot:{phase:"final",period:4,halftime:false,clock:null,
    awayScore:101,homeScore:103,checkedAt:"2026-12-03T04:00:00Z",scoreChangedAt:"2026-12-03T04:00:00Z"}};
  const {get,navigate}=setup("2026-12-03T04:01:00Z",{}, {},false,true,{},async path=>{
    assert.equal(path,"/api/desk-game-score?fixture=0022600331");
    return {ok:true,json:async()=>payload};
  });
  navigate("#game/0022600331");
  await new Promise(resolve=>setImmediate(resolve));
  const panel=get("#game-center-panel");
  assert.match(panel.text(),/101.*103.*Final reported · official verification pending/);
  assert.doesNotMatch(panel.text(),/LIVE|Verified final|Correct|Missed/);
  assert.match(panel.text(),/Locked pregame picks.*Dot New York Knicks to win/);
  navigate("#games-panel");
  assert.doesNotMatch(get("#games").text(),/Final reported/);
});
test("original halftime snapshot and verified key play are kept apart from original picks",()=>{
  const {get,navigate}=setup("2026-11-30T04:00:00Z",{}, {},false,true);
  navigate("#game/nfl-espn-401873091");
  const panel=get("#game-center-panel");
  assert.match(panel.text(),/56-yard touchdown/);
  assert.match(panel.text(),/only Anchor to file a fresh halftime call/);
  assert.equal(panel.all().find(x=>x.textContent==="See the original halftime segment").href,"/seahawks-49ers-nov29#hold-or-flip");
});

test('Dec 2 midnight rolls Today, and the released episode is on Today and in Archive after rollover',()=>{
  const app=setup('2026-12-02T07:59:59Z',{}, {},false,true);
  assert.equal(app.evaluate('selectedPacificDay'),'2026-12-01');
  app.tick('2026-12-02T08:00:00Z');
  assert.equal(app.evaluate('selectedPacificDay'),'2026-12-02');
  assert.equal(app.evaluate('todayGames.length'),85);
  assert.equal(app.evaluate("latestArchiveDay('2026-12-02')"),'2026-12-01');
  assert.match(app.get("#daily-feature-copy").text(),/Alabama at Miami/);
  assert.equal(app.get("#daily-feature-media").all().find(el=>el.tagName==="video")?.src,"./video/alabama-miami-dec02-full-463842fd.mp4");
  app.dateButtons[1].fire('click');
  assert.equal(app.evaluate('selectedPacificDay'),'2026-12-03');
  assert.equal(app.evaluate('todayGames.length'),45);
  assert.equal(app.evaluate("todayGames.find(g=>g[6]==='nfl-2026-13-kc-lar')[7]"),'2026-12-04T01:15:00Z');
  assert.equal(app.evaluate('todayGames.filter(g=>Object.keys(visiblePicks(g)).length || finalFor(g)).length'),0);
  assert.equal(app.evaluate("latestArchiveDay('2026-12-04')"),'2026-12-02');
  app.tick('2026-12-02T18:30:00Z');
  assert.equal(app.evaluate("latestArchiveDay('2026-12-04')"),'2026-12-02');
});

test('Dec 3 midnight files all four Anchors without touching the hold or leaking the next slate',()=>{
  const app=setup("2026-12-03T07:59:59Z",{}, {},false,true);
  app.dateButtons[1].fire('click');
  assert.equal(app.evaluate('todayGames.filter(g=>Object.keys(visiblePicks(g)).length).length'),0);
  app.dateButtons[0].fire('click');
  app.tick("2026-12-03T08:00:00Z");
  assert.equal(app.evaluate('selectedPacificDay'),'2026-12-03');
  assert.equal(app.evaluate('todayGames.length'),45);
  assert.equal(app.evaluate('todayGames.filter(g=>Object.values(visiblePicks(g)).length===4 && Object.values(visiblePicks(g)).every(p=>validScoreForecast(g,p))).length'),44);
  assert.equal(app.evaluate('Object.keys(visiblePicks(todayGames.find(g=>g[6]==="ncaam-ncaa-6663377"))).length'),0);
  assert.equal(app.evaluate('latestArchiveDay("2026-12-03")'),'2026-12-02');
  app.dateButtons[1].fire('click');
  assert.equal(app.evaluate('selectedPacificDay'),'2026-12-04');
  assert.equal(app.evaluate('todayGames.length'),32);
  assert.equal(app.evaluate('todayGames.filter(g=>Object.keys(visiblePicks(g)).length || finalFor(g)).length'),0);
});

test('Dec 2 recovery preserves 82 Dot forecasts and adds 70 original Grok calls',()=>{
  const app=setup('2026-12-02T18:30:00Z',{}, {},false,true);
  assert.equal(app.evaluate('todayGames.length'),85);
  assert.equal(app.evaluate('todayGames.filter(g=>visiblePicks(g).openai).length'),82);
  assert.equal(app.evaluate('todayGames.filter(g=>visiblePicks(g).grok).length'),70);
  assert.equal(app.evaluate('todayGames.filter(g=>visiblePicks(g).muse||visiblePicks(g).claude).length'),0);
  const forecast=app.evaluate('JSON.stringify(visiblePicks(todayGames.find(g=>g[6]==="ncaam-ncaa-6651422")).openai.scoreForecast)');
  assert.equal(JSON.parse(forecast).homeScore,86);
});

test("Neon is graded in the leaderboard without a separate pick log",()=>{
  const fixture="nfl-2026-13-kc-lar";
  const early=setup("2026-12-03T07:59:59Z",{}, {}, false, true);
  const live=setup("2026-12-03T08:00:00Z",{}, {}, false, true);
  const mk=(avail="2026-12-03T08:00:00Z",away="KC",model="gemini-4-neon")=>({
    model,winner:"KC",receivedAt:"2026-12-02T22:00:00Z",availableAt:avail,
    scoreForecast:{fixtureId:fixture,away,home:"LAR",awayScore:30,homeScore:27,receivedAt:"2026-12-02T22:00:00Z"}
  });
  const game='releasedGames.find(x=>x[6]==="'+fixture+'")';
  const show=(env,pick)=>env.evaluate('neonBenchmark('+game+','+JSON.stringify({[fixture]:pick})+')');
  assert.equal(early.evaluate('releasedGames.filter(g=>pacificDay(new Date(g[7]))==="2026-12-03" && neonBenchmarks[g[6]]).length'),0,"No private predictions ship in this release");
  assert.equal(show(early,mk()),null);
  assert.equal(show(live,mk()).awayScore,30);
  assert.equal(show(early,mk("2026-12-02T23:00:00Z")).awayScore,30,"Tomorrow may show a verified pregame pick filed today");
  assert.equal(show(live,mk("2026-12-02T23:00:00Z")).awayScore,30,"The same receipt remains visible after midnight");
  assert.equal(show(live,{...mk("2026-12-01T23:00:00Z"),receivedAt:"2026-12-01T22:00:00Z",scoreForecast:{...mk().scoreForecast,receivedAt:"2026-12-01T22:00:00Z"}}),null,"Two days early is not the Today/Tomorrow board");
  assert.equal(show(live,mk(undefined,"GB")),null);
  assert.equal(show(live,mk(undefined,"KC","gemini-4-other")),null);
  assert.equal(live.evaluate('agents.length'),4);
  assert.equal(live.evaluate('Object.keys(visiblePicks('+game+')).includes("neon")'),false);
  assert.doesNotMatch(home,/neon-benchmark-(table|rows)|Neon <span[^>]*>Pick log/);
  const book={[fixture]:mk()};
  const pending=setup("2026-12-03T09:00:00Z",{}, {}, true, true, {}, undefined, book);
  pending.navigate("#track-record");
  assert.match(pending.get("#today-score-rows").text(),/Neon/);
  assert.equal(pending.evaluate('agentStats("neon").logged'),1);
  const final=setup("2026-12-04T06:00:00Z",{[fixture]:{fixtureId:fixture,away:"KC",home:"LAR",status:"final",winner:"LAR",awayScore:21,homeScore:24}}, {}, true, true, {}, undefined, book);
  final.navigate("#track-record");
  assert.match(final.get("#today-score-rows").text(),/Neon.*0–1/);
  assert.match(final.get("#score-rows").text(),/Neon.*0–1/);
});

test('the Anchor record dialog distinguishes the latest filed model from an archived pick',()=>{
  const app=setup('2026-12-02T23:17:00Z',{}, {},false,true);
  app.navigate('#track-record');
  const claude=app.get('#score-rows').all().find(el=>el.attrs['aria-label']==='View Claude record');
  claude.fire('click');
  assert.equal(app.get('#agent-record').open,true);
  assert.match(app.get('#record-model').textContent,/Claude Fable 5\.2 · Wed, Dec 2 PT/);
  assert.equal(app.get('#record-game-model-row').hidden,true);
  const archiveCard=app.evaluate('card(releasedGames.find(g=>g[6]==="ncaam-ncaa-6650456"),{archive:true})');
  archiveCard.all().find(el=>el.attrs['aria-label']==='View Claude record').fire('click');
  assert.equal(app.get('#record-game-model-row').hidden,false);
  assert.equal(app.get('#record-game-model').textContent,'Claude Opus 5.5');
  assert.match(app.get('#record-model').textContent,/Claude Fable 5\.2/);
});

test('model display excludes hidden and next-day filings, and cannot infer an unfiled model',()=>{
  const app=setup('2026-12-02T18:30:00Z',{}, {},false,true);
  assert.doesNotMatch(app.evaluate('showRecord("claude","Claude"); recordFields.model.textContent'),/Fable/);
  const testPick = {winner:'KC', model:'test-model', receivedAt:'2026-12-02T17:00:00Z', reason:'Fixture-specific rationale'};
  for(const [game,pick,expected] of [
    [['KC','Kansas City','LAR','Rams',0,'','nfl-2026-13-kc-lar','2026-12-04T01:00:00Z'],testPick,null],
    [['KC','Kansas City','LAR','Rams',0,'','nfl-2026-13-kc-lar','2026-12-02T22:00:00Z'],{...testPick,availableAt:'2026-12-02T19:00:00Z'},null],
    [['KC','Kansas City','LAR','Rams',0,'','nfl-2026-13-kc-lar','2026-12-02T22:00:00Z'],{...testPick,source:'manual'},null],
    [['KC','Kansas City','LAR','Rams',0,'','nfl-2026-13-kc-lar','2026-12-02T22:00:00Z'],testPick,'test-model']
  ]){
    const picks='const weekendGamesPicks=Object.freeze({"nfl-2026-13-kc-lar":{"openai":'+JSON.stringify(pick)+'}});';
    const mock=setup('2026-12-02T18:30:00Z',{}, {},false,picks);
    const model=mock.evaluate('publicFiledModel('+JSON.stringify(game)+',"openai","2026-12-02",Date.now())?.label??null');
    assert.equal(model,expected);
  }
  assert.equal(app.evaluate('showRecord("not-filed","Not filed"); recordFields.model.textContent'),'Not verified');
});
test("Simulator navigation shows waiting paper cards, tracks Pacific midnight, and returns to Games", () => {
  const {get,navigate,tick}=setup("2026-12-02T07:59:59Z");
  navigate("#game-room");
  const room=get("#simulator");
  assert.equal(room.hidden,false);
  assert.equal(get("#games-panel").hidden,true);
  assert.equal(get("#tab-game-room").attrs["aria-current"],"page");
  assert.match(room.text(),/Simulator/);
  assert.match(room.text(),/No paper entries have been filed yet/);
  assert.doesNotMatch(room.text(),/paper portfolios|Awaiting today’s paper cards/);
  assert.equal(room.dataset.edition,"2026-12-01");
  tick("2026-12-02T08:00:01Z");
  assert.equal(room.dataset.edition,"2026-12-02");
  navigate("#bets");
  assert.equal(room.hidden,false);
  navigate("#simulator");
  assert.equal(room.hidden,false);
  navigate("#games-panel");
  assert.equal(room.hidden,true);
  assert.equal(get("#games-panel").hidden,false);
  assert.equal(get("#tab-game-room").attrs["aria-current"],undefined);
});

test("Neon joins winner, forecast and game standings only on its verified filing date",()=>{
  const fixture="nfl-2026-13-kc-lar";
  const stamp="2026-12-02T22:00:00Z";
  const bench={[fixture]:{
    model:"gemini-4-neon",winner:"KC",receivedAt:stamp,availableAt:"2026-12-03T08:00:00Z",
    reason:"Case for Kansas City.",
    scoreForecast:{fixtureId:fixture,away:"KC",home:"LAR",awayScore:30,homeScore:27,receivedAt:stamp},
  }};
  const finals={[fixture]:{fixtureId:fixture,away:"KC",home:"LAR",status:"final",winner:"KC",awayScore:30,homeScore:27,source:"https://www.nfl.com",availableAt:"2026-12-04T06:00:00Z"}};
  const app=setup("2026-12-03T07:59:59Z",finals,{},false,true,{},undefined,bench);
  const game='releasedGames.find(g=>g[6]==="'+fixture+'")';
  assert.equal(app.evaluate('predictionPicks('+game+').neon'),undefined);
  assert.equal(app.evaluate('agentStats("neon").logged'),0);
  assert.doesNotMatch(app.evaluate('card('+game+')').text(),/Case for Kansas City/);
  app.tick("2026-12-03T08:00:00Z");
  assert.equal(app.evaluate('agents.length'),4);
  assert.equal(app.evaluate('visiblePicks('+game+').neon'),undefined);
  assert.equal(app.evaluate('predictionPicks('+game+').neon.winner'),"KC");
  assert.equal(app.evaluate('agentStats("neon").logged'),1);
  const card=app.evaluate('card('+game+')');
  assert.match(card.text(),/Neon.*Kansas City.*Forecast: KC 30.*LAR 27.*Case for Kansas City/);
  card.all().find(el=>el.attrs['aria-label']==='View Neon record').fire("click");
  assert.equal(app.get('#record-game-model').textContent,'Gemini 4 Neon');
  assert.match(app.get('#record-model').textContent,/Gemini 4 Neon/);
  assert.equal(app.evaluate('gameCenterView('+game+').picks.find(p=>p.name==="Neon").result'),null);
  assert.match(app.get('#score-rows').all().find(el=>el.attrs['aria-label']==='View Neon record').text(),/Neon/);
  app.tick("2026-12-04T06:30:00Z");
  assert.equal(app.evaluate('agentStats("neon").wl'),"1–0");
  assert.equal(app.evaluate('agentStats("neon").count'),1);
  assert.equal(app.evaluate('closestScoreForecasts('+game+',predictionPicks('+game+'),finalFor('+game+')).leaders.includes("Neon")'),true);
  assert.match(app.get('#forecast-score-rows').text(),/Neon.*1/);
  assert.equal(app.evaluate('gameCenterView('+game+').picks.find(p=>p.name==="Neon").result'),"Correct");
  for(const id of ['#spread-score-rows','#dog-score-rows']) assert.doesNotMatch(app.get(id)?.text()??"",/Neon/);
});

test("Simulator link exposes exact locked paper activity and follows across browser reloads",()=>{
  const stored=new Map();
  const storage={getItem:key=>stored.get(key)??null,setItem:(key,val)=>stored.set(key,val)};
  const open=(clock,localStorage=storage)=>{
    const app=setup(clock,{}, {},false,false,{},undefined,{},localStorage);
    app.navigate(app.get('#tab-game-room').href??'#simulator');
    const panel=app.get('#simulator');
    assert.equal(panel.hidden,false);
    const feed=panel.all().find(e=>e.className?.includes('gr-activity')&&e.tagName==='section');
    return {app,panel,feed,find:txt=>feed.all().find(el=>el.tagName==='button'&&el.textContent===txt)};
  };
  const early=open("2026-12-02T23:00:00Z");
  assert.match(early.feed.text(),/No paper entries have been filed yet/);
  assert.doesNotMatch(early.feed.text(),/locked price|Paper entry/);
  const live=open("2026-12-02T23:59:00Z");
  assert.match(live.panel.text(),/Verified paper positions · Live trading not enabled/);
  assert.match(live.feed.text(),/No email or push alerts/);
  live.find("Following only").fire("click");
  assert.match(live.feed.text(),/Follow a participant/);
  live.find("Follow Neon").fire("click");
  const rows=live.feed.all().filter(el=>el.tagName==='li');
  assert.equal(rows.length,3);
  assert.ok(rows.every(el=>el.text().includes("Neon · Paper entry")));
  const miami=rows.find(row=>row.text().includes("Miami (FL)"));
  assert.match(miami.text(),/\$25\.00.*68¢ locked price/);
  assert.deepEqual(miami.all().filter(el=>el.tagName==='time').map(el=>el.dateTime),[
    "2026-12-02T23:47:45.582Z","2026-12-02T23:42:57.607Z"
  ]);
  const reloaded=open("2026-12-03T00:01:00Z");
  assert.equal(reloaded.find("Follow Neon").attrs["aria-pressed"],"true");
  assert.equal(reloaded.find("Following only").attrs["aria-pressed"],"true");
  assert.equal(reloaded.feed.all().filter(e=>e.tagName==='li').length,3);
  assert.equal(reloaded.panel.all().some(el=>el.tagName==='button'&&el.textContent==='All Time'),false);
  assert.equal(reloaded.feed.all().filter(e=>e.tagName==='li').length,3);
  reloaded.find("All activity").fire("click");
  assert.match(reloaded.feed.text(),/Showing 12 of 13/);
  reloaded.find("Show more").fire("click");
  assert.equal(reloaded.feed.all().filter(e=>e.tagName==='li').length,13);
});

test("the Simulator feed and Track Record performance are separate linked views",()=>{
  const stored=new Map();
  const storage={getItem:key=>stored.get(key)??null,setItem:(key,val)=>stored.set(key,val)};
  const app=setup("2026-12-02T23:59:00Z",{}, {},false,false,{},undefined,{},storage);
  const feed=app.get("#simulator"), perf=app.get("#track-simulator-record"), sports=app.get("#track-sports-record");
  app.navigate("#simulator");
  assert.equal(feed.hidden,false);
  assert.equal(perf.hidden,true);
  assert.equal(feed.all().filter(e=>e.className==="gr-card-trigger").length,0);
  assert.equal(feed.all().filter(e=>e.tagName==="summary").length,1);
  assert.match(read("desk-game-room.css"),/\.gr-activity-list\{max-height:none;overflow:visible/);
  const feedLink=feed.all().find(el=>el.tagName==="a"&&el.textContent==="Performance");
  assert.equal(feedLink.href,"#track-record/simulator");
  app.navigate(feedLink.href);
  assert.equal(feed.hidden,true);
  assert.equal(perf.hidden,false);
  assert.equal(sports.hidden,true);
  assert.equal(app.get("#tab-record").attrs["aria-current"],"page");
  assert.doesNotMatch(perf.text(),/Trade Activity|Filter & follow/);
  const today=perf.children.find(e=>e.id==="gr-today");
  const history=perf.children.find(e=>e.id==="gr-all-time");
  const cards=today.all().filter(e=>e.className==="gr-card-trigger");
  assert.equal(cards.length,5);
  const neon=cards.find(el=>el.attrs["aria-label"]==="View Neon paper positions");
  assert.match(neon.text(),/Cash on hand.*\$35\.00.*Settled P&L.*Awaiting settlement.*3 picks · 3 open/);
  const detail=today.all().find(el=>el.id==="gr-agent-detail");
  neon.fire("click");
  assert.equal(detail.hidden,false);
  assert.match(detail.text(),/Neon · Paper portfolio.*Miami.*\$25\.00 stake.*68¢ locked price/);
  detail.all().find(e=>e.tagName==="button"&&e.textContent==="Follow Neon").fire("click");
  perf.all().find(e=>e.tagName==="button"&&e.textContent==="All Time").fire("click");
  assert.equal(today.hidden,true);
  assert.equal(history.hidden,false);
  perf.all().find(e=>e.tagName==="button"&&e.textContent==="Today").fire("click");
  assert.equal(today.hidden,false);
  assert.equal(history.hidden,true);
  app.navigate("#simulator");
  assert.equal(feed.hidden,false);
  assert.equal(perf.hidden,true);
  const follow=feed.all().find(el=>el.tagName==="button"&&el.textContent==="Follow Neon");
  assert.equal(follow.attrs["aria-pressed"],"true");
  assert.equal(feed.all().find(el=>el.textContent==="All activity").attrs["aria-pressed"],"true");
  app.navigate("#track-record");
  assert.equal(sports.hidden,false);
  assert.equal(perf.hidden,true);
  const refreshed=setup("2026-12-02T23:59:00Z");
  refreshed.navigate("#track-record/simulator");
  assert.equal(refreshed.get("#track-simulator-record").hidden,false);
  refreshed.tick("2026-12-03T08:00:01Z");
  assert.equal(refreshed.get("#track-simulator-record").dataset.edition,"2026-12-03");
  refreshed.navigate("#scoreboard");
  assert.equal(refreshed.get("#track-sports-record").hidden,false);
  refreshed.navigate("#archive");
  assert.equal(refreshed.get("#desk-archive").hidden,false);
});

test("Simulator's movement strip opens a direct Today portfolio and never shows pending as flat",()=>{
  const app=setup("2026-12-02T23:59:00Z");
  app.navigate("#simulator");
  const room=app.get("#simulator");
  const strip=room.all().find(el=>el.className==="gr-movement-strip");
  assert.equal(strip.children.length,5);
  const neon=strip.all().find(el=>el.href==="#track-record/simulator/neon");
  assert.match(neon.text(),/Neon.*Quote unavailable/);
  assert.match(neon.attrs["aria-label"],/Open positions are not fully priced/);
  assert.doesNotMatch(neon.text(),/\$0|Cash/);
  app.navigate(neon.href);
  const perf=app.get("#track-simulator-record");
  assert.equal(perf.hidden,false);
  assert.equal(perf.dataset.scoreboardView,"today");
  assert.match(perf.all().find(el=>el.id==="gr-agent-detail").text(),/Neon · Paper portfolio/);
  app.navigate("#track-record/simulator/dot");
  assert.match(perf.all().find(el=>el.id==="gr-agent-detail").text(),/Dot · Paper portfolio/);
  app.navigate("#track-record/simulator");
  assert.equal(perf.all().find(el=>el.id==="gr-agent-detail").hidden,true);
  app.navigate("#simulator");
  assert.equal(room.hidden,false);
});

test("only the real Simulator is labeled Beta and legacy Lab links go to it",()=>{
  const app=setup("2026-12-02T23:59:00Z");
  app.navigate("#simulator");
  const panel=app.get("#simulator");
  const heading=panel.all().find(el=>el.id==="game-room-title");
  assert.equal(heading.text(),"Simulator");
  assert.equal(heading.children.length,0);
  const badge=panel.all().find(el=>el.className==="gr-beta-badge");
  assert.equal(badge.text(),"Beta");
  assert.equal(panel.all().some(el=>el.href==="/simulator-lab.html"),false);
  assert.doesNotMatch(panel.text(),/Try the Lab/);
  assert.ok(panel.all().some(el=>el.href==="#track-record/simulator"));
  assert.match(panel.text(),/Verified paper positions · Live trading not enabled/);
  assert.match(panel.text(),/Miami/);
  const redirect=read("simulator-lab.html");
  assert.match(redirect,/http-equiv="refresh" content="0; url=\/#simulator"/);
  assert.match(redirect,/<a href="\/#simulator">Open the Simulator<\/a>/);
  assert.doesNotMatch(redirect,/<script|<canvas|fixture|\.js|\.css/);
  for(const asset of ["simulator-lab.js","simulator-lab.css"])
    assert.throws(()=>read(asset),{code:"ENOENT"});
});

test("actual Simulator entries use consistent agent accents and a distinct unavailable state",()=>{
  const app=setup("2026-12-02T23:59:00Z");
  app.navigate("#simulator");
  const panel=app.get("#simulator");
  const strip=panel.all().find(el=>el.className==="gr-movement-strip");
  const neon=strip.all().find(el=>el.href==="#track-record/simulator/neon");
  assert.equal(neon.all().find(el=>el.textContent==="Neon").dataset.agent,"neon");
  assert.equal(neon.all().find(el=>el.textContent==="Quote unavailable").className,"gr-pnl gr-pnl-open");
  assert.ok(panel.all().some(el=>el.dataset.agent==="neon"&&el.textContent==="Neon · Paper entry"));
  assert.ok(panel.all().some(el=>el.className==="gr-note gr-state-pending"&&el.textContent==="Pending"));
  app.navigate(neon.href);
  const card=app.get("#track-simulator-record").all().find(el=>el.attrs["aria-label"]==="View Neon paper positions");
  assert.equal(card.all().find(el=>el.textContent==="Neon").dataset.agent,"neon");
  assert.equal(card.all().find(el=>el.textContent==="Awaiting settlement").className,"gr-pnl gr-pnl-open");
});

test("public Simulator routes show Coming Soon without loading the unreleased implementation",()=>{
  assert.doesNotMatch(home,/src="[^"]*desk-game-room(?:-editions)?\.js/);
  const app=setup();
  app.window.deskGameRoom=undefined;
  for(const hash of ["#simulator","#bets","#game-room","#track-record/simulator","#track-record/simulator/neon"]){
    app.navigate(hash);
    assert.equal(app.get("#simulator").hidden,false);
    assert.match(app.get("#simulator").text(),/COMING SOON.*Simulator.*play money/);
    assert.doesNotMatch(app.get("#simulator").text(),/Quote unavailable|Performance/);
    assert.equal(app.get("#track-simulator-record").hidden,true);
  }
  app.navigate("#track-record");
  assert.equal(app.get("#simulator").hidden,true);
  assert.equal(app.get("#track-sports-record").hidden,false);
});

test("The Lock accepts the original series hashes and keeps old Daily Dog episodes in the archive",()=>{
  const app=setup("2026-12-02T23:50:00Z",{}, {},false,true);
  const primary = home.match(/<nav class="desk-nav"[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? "";
  assert.match(primary,/id="tab-games"[^>]*>Picks<\/a>/);
  assert.match(primary,/id="tab-game-room"[^>]*>Live Trades<\/a>/);
  assert.match(primary,/id="tab-record"[^>]*>Track Record<\/a>/);
  assert.doesNotMatch(primary,/the-lock|daily-dog/);
  assert.match(home,/<a id="lock-archive-link" href="#the-lock">The Lock archive<\/a>/);
  assert.match(home,/<section class="dog-section" aria-labelledby="dog-picks-heading" hidden>/);
  for(const hash of ["#the-lock","#locked-pick","#daily-dog"]){
    app.navigate(hash);
    assert.equal(app.get("#daily-dog").hidden,false);
  }
  app.dogButtons[1].fire("click");
  assert.match(app.get("#dog-edition-status").text(),/No Locked Picks published/);
  assert.doesNotMatch(app.get("#dog-edition-status").text(),/Notify me/);
  assert.doesNotMatch(home,/id="recap-watch"|desk-episode-alerts\.js/);
  assert.equal(app.get("#dog-edition-status").all().find(e=>e.tagName==="button"),undefined);
  const archives=app.get("#desk-short-show-archive").all();
  assert.equal(archives.find(e=>e.href==="./daily-dog-dec01")?.tagName,"a");
  app.navigate("#archive");
  const date=app.get("#archive-date");date.value="2026-12-01";date.fire("change");
  assert.ok(app.get("#archive-content").all().some(e=>e.href==="./daily-dog-dec01"));
});

test("game card keeps official links in a separate collapsed Sources disclosure",()=>{
  const app=setup("2026-12-02T23:50:00Z",{}, {},false,true);
  app.dateButtons[1].fire("click");
  const fixture=app.get("#games").all().find(e=>e.dataset.fixture==="nfl-2026-13-kc-lar");
  const actions=fixture.all().find(e=>e.className==="game-card-actions");
  assert.equal(actions.children[0].href,"#game/nfl-2026-13-kc-lar");
  assert.equal(actions.children.length,1);
  const sources=fixture.children.find(e=>e.className==="show-meta game-sources");
  assert.equal(sources.tagName,"details");
  assert.ok(!sources.open);
  assert.equal(sources.children[0].text(),"Sources");
  assert.match(sources.children[1].href,/nfl\.com/);
  assert.match(read("desk-game-center.css"),/\.game-card-actions\{[^}]*flex-wrap:wrap;[^}]*gap:/);
});

test("featured matchup with no published show links to Picks, not to an official league site",()=>{
  const {evaluate,get}=setup();
  // Keep today's featured fixture but exercise the unpublished show branch.
  evaluate('renderFeature("2090-01-01",new Date())');
  const feature=get("#daily-feature-copy");
  assert.equal(feature.querySelector("a").href,"#games");
  assert.match(feature.querySelector("a").text(),/See the Anchors’ picks/);
  assert.ok(feature.all().every(n=>!String(n.href).includes("nfl.com")));
});

test("approved Dec 3 Chiefs–Rams cut appears on Today and does not replace The Lock",()=>{
  const app=setup("2026-12-03T16:55:00Z",{}, {},false,true);
  const path="./video/chiefs-rams-dec03-full-9277ebca.mp4";
  assert.match(app.get("#daily-feature-copy").text(),/Chiefs at Rams/);
  assert.equal(app.get("#daily-feature-media").all().find(el=>el.tagName==="video")?.src,path);
  app.navigate("#the-lock");
  assert.match(app.get("#dog-edition-status").text(),/No Locked Picks published/);
  assert.doesNotMatch(app.get("#dog-edition-status").text(),/Notify me/);
  assert.doesNotMatch(home,/id="recap-watch"|desk-episode-alerts\.js/);
  assert.ok(!app.get("#dog-inline-episode").all().some(el=>el.tagName==="video"));
});

test("Locked Picks record starts empty and Daily Dog history remains distinct",()=>{
  const app=setup("2026-12-03T16:40:00Z",{},{},false,true);
  app.navigate("#the-lock");
  assert.match(app.get("#lock-record-status").text(),/No verified Locked Picks on record/);
  assert.match(app.get("#lock-record-rows").text(),/Grok/);
  assert.match(app.get("#dog-score-rows").text(),/Grok/);
  assert.match(home,/<h2 id="lock-record-heading">Locked Picks Track Record<\/h2>/);
  assert.match(home,/<summary id="dog-record-heading">Daily Dog Archive<\/summary>/);
});
test("Lock grading uses the exact filed side and line, and an absent prop stat stays pending",()=>{
  const app=setup("2026-12-03T16:40:00Z",{},{},false,true);
  const grades=app.evaluate(`(()=>{
    const g=releasedGames.find(g=>g[6]==="nfl-2026-13-kc-lar");
    const f={status:"final",awayScore:23,homeScore:20,winner:g[0]};
    return [lockOutcome({kind:"straight_up",side:"away"},g,f),
     lockOutcome({kind:"spread",side:"home",line:3},g,f),
     lockOutcome({kind:"total",side:"over",line:43.5},g,f),
     lockOutcome({kind:"prop",side:"over",line:30,stat:"rushing_yards",playerId:"fixture-test-only"},g,f,{})];
  })()`);
  assert.deepEqual(Array.from(grades),["win","push","loss","pending"]);
});

test("approved Dec 4 full episode is on Today, not Tomorrow or The Lock",()=>{
  const path="./video/spurs-mavs-dec04-full-6d7ccd01.mp4";
  const pre=setup("2026-12-04T20:00:00Z",{},{},false,true);
  assert.ok(!pre.get("#daily-feature-media").all().some(el=>el.src===path));
  const app=setup("2026-12-04T20:30:00Z",{},{},false,true);
  assert.match(app.get("#daily-feature-copy").text(),/Spurs at Mavericks.*Dot calls it 116–112/s);
  const video=app.get("#daily-feature-media").all().find(el=>el.tagName==="video");
  assert.equal(video?.src,path);
  assert.equal(video.controls,true);
  assert.equal(video.playsInline,true);
  assert.ok(app.get("#daily-feature-copy").all().some(el=>el.href==="./spurs-mavs-dec04"));
  app.dateButtons[1].fire("click");
  assert.ok(!app.get("#daily-feature-media").all().some(el=>el.src===path));
  app.navigate("#the-lock");
  assert.ok(!app.get("#dog-inline-episode").all().some(el=>el.src===path));
  assert.match(read("spurs-mavs-dec04.html"),/data-desk-hls="\/video\/spurs-mavs-dec04-hls\/index\.m3u8"/);
  assert.match(read("spurs-mavs-dec04.html"),/<video[^>]* controls playsinline[^>]*spurs-mavs-dec04-full-6d7ccd01\.mp4/);
});

test("featured Game Center leads with the sourced matchup and five honest pregame picks",()=>{
  const source=script.match(/^const neonBenchmarks = Object\.freeze\((\{[^\n]*\})\);$/m);
  assert.ok(source);
  const app=setup("2026-12-04T23:30:00Z",{}, {},false,true,{},undefined,JSON.parse(source[1]));
  app.navigate("#game/0022601203");
  const f=app.get("#game-center-panel");
  assert.match(f.text(),/PREGAME.*MATCHUP TO WATCH.*Can Flagg make Wemby defend two things at once/);
  assert.match(f.text(),/51.5%.*20 \/ 8 \/ 8/);
  assert.match(f.text(),/5 of 5 filed picks: San Antonio Spurs by 3–5/);
  assert.equal(f.querySelectorAll("details").length,5);
  assert.match(f.querySelectorAll("summary").map(e=>e.text()).join(" "),/Neon.*Benchmark.*115/);
  assert.ok(f.all().some(x=>x.href==="/spurs-mavs-dec04?play=1"));
  assert.doesNotMatch(f.text(),/The Receipts|LIVE COMMENTARY|Verified final/);
  assert.equal(app.get("#games-panel").hidden,true);
  app.navigate("#game/0022601202");
  assert.deepEqual(app.get("#game-center-panel").querySelectorAll("button").map(x=>x.text()),["Overview","Plays","Desk Picks"]);
});

test("featured Game Center separates winner and closest score only after a verified final",()=>{
  const source=script.match(/^const neonBenchmarks = Object\.freeze\((\{[^\n]*\})\);$/m);
  const benchmarks=JSON.parse(source[1]);
  const pending=setup("2026-12-05T03:00:00Z",{}, {},false,true,{},undefined,benchmarks);
  pending.navigate("#game/0022601203");
  assert.match(pending.get("#game-center-panel").text(),/AWAITING VERIFIED RESULT/);
  assert.doesNotMatch(pending.get("#game-center-panel").text(),/The Receipts|Final score|Closest score/);
  const final=setup("2026-12-05T08:00:00Z",{"0022601203":{fixtureId:"0022601203",away:"SAS",home:"DAL",
    awayScore:115,homeScore:112,winner:"SAS",status:"final",source:"https://www.nba.com/game/0022601203"}}, {},true,true,{},undefined,benchmarks);
  final.navigate("#game/0022601203");
  const panel=final.get("#game-center-panel");
  assert.match(panel.text(),/VERIFIED FINAL.*SAS 115.*DAL 112/);
  assert.match(panel.text(),/The Receipts.*Winner pick.*5 of 5 called the winner.*Closest score Neon.*Exact final score/);
  assert.equal(panel.querySelectorAll("details").length,5);
  assert.ok(panel.all().some(x=>x.href==="#track-record"));
});

test("Chicago–St. Louis Game Center shows new sourced matchup value rather than empty tabs or repeated picks",()=>{
  const source=script.match(/^const neonBenchmarks = Object\.freeze\((\{[^\n]*\})\);$/m);
  const app=setup("2026-12-04T23:45:00Z",{}, {},false,true,{},undefined,JSON.parse(source[1]));
  app.navigate("#game/nhl-2026020461");
  const f=app.get("#game-center-panel"), t=f.text();
  assert.match(t,/Can Chicago make St. Louis pay for penalties.*25.3%.*First-period tell.*Kantserov/);
  assert.equal(f.querySelectorAll("details").length,5);
  assert.doesNotMatch(t,/Score-feed checks|Watch the pregame episode|Alex sets the table/);
  assert.equal(f.querySelectorAll("button").length,0);
  assert.ok(f.all().some(n=>n.href?.includes("chicago-blackhawks-st-louis-blues-game-preview-december-4-2026")));
});

test('Saturday recovery shows only verified pre-start picks and an honest winner-only Neon UFC call',()=>{
  const raw=script.split('\n').find(l=>l.startsWith('const neonBenchmarks = ')).trim();
  const benchmarks=JSON.parse(raw.slice('const neonBenchmarks = Object.freeze('.length,-2));
  const {evaluate}=setup('2026-12-05T16:40:00Z',{}, {},false,true,{},undefined,benchmarks);
  const result=JSON.parse(evaluate(`JSON.stringify(releasedGames.filter(g=>pacificDay(new Date(g[7]))==='2026-12-05')
    .reduce((out,g)=>{for(const [k,p] of Object.entries(predictionPicks(g)))out[k]=(out[k]??0)+1;
       if(g[6]==='ufc-2026-12-05-adesanya-kopylov')out.mainHasNoScore=Boolean(predictionPicks(g).neon&&!predictionPicks(g).neon.scoreForecast);
       if(g[6]==='ufc-2026-12-05-hussein-sosa')out.prelimKeys=Object.keys(predictionPicks(g));
       return out;},{}))`));
  assert.deepEqual(result,{openai:35,muse:26,grok:27,claude:27,neon:27,mainHasNoScore:true,prelimKeys:['openai']});
  const row=JSON.parse(evaluate('JSON.stringify(predictionPicks(releasedGames.find(g=>g[6]===\"fbs-ncaa-6679619\")))'));
  assert.equal(row.grok.winner,'IND');
  assert.equal(row.grok.scoreForecast?.awayScore,20);
  assert.equal(row.grok.scoreForecast?.homeScore,24);
  assert.equal(row.muse,undefined);
});

test("approved Dec 5 Celtics–Pistons episode is featured with sound options and never appears in The Lock",()=>{
  const path="./video/celtics-pistons-dec05-full-24e88c34.mp4";
  const pre=setup("2026-12-05T17:56:00Z",{},{},false,true);
  assert.ok(!pre.get("#daily-feature-media").all().some(el=>el.src===path));
  const app=setup("2026-12-05T18:00:00Z",{},{},false,true);
  assert.match(app.get("#daily-feature-copy").text(),/Celtics at Pistons.*4:30 PM PT/s);
  const video=app.get("#daily-feature-media").all().find(el=>el.tagName==="video");
  assert.equal(video?.src,path);
  assert.equal(video.controls,true);
  assert.equal(video.playsInline,true);
  assert.ok(app.get("#daily-feature-copy").all().some(el=>el.href==="./video/celtics-pistons-dec05-audio.mp3"));
  assert.ok(app.get("#daily-feature-copy").all().some(el=>el.href==="./celtics-pistons-dec05"));
  app.dateButtons[1].fire("click");
  assert.ok(!app.get("#daily-feature-media").all().some(el=>el.src===path));
  app.navigate("#the-lock");
  assert.ok(!app.get("#dog-inline-episode").all().some(el=>el.src===path));
  const direct=read("celtics-pistons-dec05.html");
  assert.match(direct,/data-desk-hls="\/video\/celtics-pistons-dec05-hls\/index\.m3u8"/);
  assert.match(direct,/<video[^>]* controls playsinline[^>]*celtics-pistons-dec05-full-24e88c34\.mp4/);
  assert.match(direct,/Dot 109–104, Grok 112–106, Muse 115–108, Claude 112–108, and guest benchmark Neon 116–110/);
});

test("the eight official UFC prelim results settle only filed winners, without invented scores",()=>{
  const before=setup("2026-12-05T20:24:59Z",{},{},false,true);
  const app=setup("2026-12-05T20:40:00Z",{},{},false,true);
  const id="ufc-2026-12-05-satybaldiev-gnizditskiy";
  assert.equal(before.evaluate(`finalFor(releasedGames.find(g=>g[6]==="${id}"))`),null);
  const stats=app.evaluate(`(()=>{
    const g=releasedGames.filter(g=>g[7]==="2026-12-05T15:00:00Z"&&windows[g[4]]==="UFC");
    const rs=g.map(finalFor);
    return [g.length,rs.filter(x=>x?.format==="ufc-result"&&x.awayScore===null&&x.homeScore===null).length,
      agentStats("openai",g,false).wl,agentStats("grok",g,false).wl,agentStats("neon",g,false).wl,
      closestScoreForecasts(g[0],predictionPicks(g[0]),rs[0]),
      dogOutcome(g[0],{kind:"total",side:"over",points:0.5},rs[0]),
      finalFor(releasedGames.find(x=>x[6]==="ufc-2026-12-05-adesanya-kopylov"))];
  })()`);
  assert.deepEqual(Array.from(stats),[8,8,"8–0","—","—",null,"pending",null]);
  app.navigate("#game/"+id);
  const panel=app.get("#game-center-panel");
  assert.match(panel.text(),/Satybaldiev wins · TKO · Round 2, 4:03/);
  assert.doesNotMatch(panel.text(),/null|null–null/);
  assert.ok(panel.all().some(e=>e.href==="https://www.ufc.com/news/ufc-saudi-arabia-prelim-results-adesanya-vs-kopylov"));
});

test("public Game Center pause leaves no CTA, panel, or renderer; old links land on the correct ordinary pick cards",()=>{
  assert.doesNotMatch(home,/<script[^>]+src="[^"]*desk-game-center\.js/);
  assert.doesNotMatch(home,/id="game-center-panel"/);
  const app=setup('2026-12-10T16:00:00Z',{}, {},false,read('desk-picks-nov27-28.js'),{},undefined,{},undefined,{gameCenter:false});
  const games=app.get("#games"), fixture='nfl-2026-14-min-ne';
  const card=games.querySelector('[data-fixture="'+fixture+'"]');
  assert.ok(card);
  assert.equal(card.all().some(n=>String(n.href).startsWith("#game/")),false);
  assert.equal(card.children.some(n=>n.className==="game-source"),false);
  const sources=card.children.find(n=>n.className==="show-meta game-sources");
  assert.ok(sources&&!sources.open);
  assert.equal(sources.children[0].text(),"Sources");
  assert.ok(sources.children[1].href.startsWith("https://"));
  app.navigate("#game/"+fixture);
  assert.equal(app.get("#games-panel").hidden,false);
  assert.equal(games.querySelector('[data-fixture="'+fixture+'"]').focused,true);
  app.navigate("#game/ncaam-ncaa-6650985");
  assert.equal(app.get("#archive-date").value,"2026-12-09");
  assert.equal(app.get("#scoreboard").hidden,false);
  assert.equal(app.get("#archive-content").querySelector('[data-fixture="ncaam-ncaa-6650985"]').focused,true);
  app.navigate("#game/does-not-exist");
  assert.equal(app.get("#games-panel").hidden,false);
  assert.equal(app.get("#games-panel").focused,true);
  app.navigate("#simulator");
  assert.equal(app.get("#simulator").hidden,false);
  app.navigate("#track-record");
  assert.equal(app.get("#scoreboard").hidden,false);
});

test('Saturday and partial Sunday show published counts, without suppressing Saturday’s episode',()=>{
  const app=setup('2026-12-12T19:15:00Z',{}, {},false,true);
  const coverage=()=>app.get('#schedule-coverage').textContent;
  assert.match(coverage(),/Sat, Dec 12 PT · 0 of 655 Anchor winner picks published across 131 listed games/);
  assert.ok(app.get('#daily-feature-copy').children.some(x=>x.href==='./college-gameday-dec12'));
  app.dateButtons[1].fire('click');
  assert.match(coverage(),/Sun, Dec 13 PT · 0 of 115 Anchor winner picks published across 23 listed games. Partial verified schedule/);
});

test('Simulator signup keeps the current panel and focuses the visible waitlist',()=>{
  const app=setup('2026-12-12T19:15:00Z',{}, {},false,true);
  app.navigate('#simulator');app.navigate('#subscribe');
  assert.equal(app.get('#simulator').hidden,false);
  assert.equal(app.get('#games-panel').hidden,true);
  assert.equal(app.get('#subscribe').hidden,false);
  assert.equal(app.get('#subscribe').focused,true);
  assert.equal(app.get('#subscribe').scrolled,true);
});

test('the clean Live Trades route normalizes old links in place and keeps a distinct Picks destination',()=>{
  const {window,get,navigate}=setup('2026-12-17T15:00:00Z');
  const origin='https://watchthedesk.com',query='?astra=2026-12-16&fill=2026-12-16-2';
  const replaced=[];
  window.history={state:{test:true},replaceState(state,_,url){
    assert.equal(state,window.history.state);
    replaced.push(url);window.location=new URL(url);
  }};
  window.location=new URL(origin+'/'+query+'#simulator');
  window.events.popstate();
  assert.deepEqual(replaced,[origin+'/trades'+query]);
  assert.equal(get('#simulator').hidden,false);
  assert.equal(get('#tab-game-room').attrs['aria-current'],'page');
  navigate('#track-record');
  assert.equal(window.location.href,origin+'/#track-record');
  assert.equal(get('#scoreboard').hidden,false);
  window.location=new URL(origin+'/trades');window.events.popstate();
  assert.equal(get('#simulator').hidden,false);
  window.location=new URL(origin+'/');window.events.popstate();
  assert.equal(get('#simulator').hidden,true);
  assert.equal(get('#games-panel').hidden,false);
  navigate('#simulator');
  assert.equal(window.location.href,origin+'/trades');
  navigate('#games-panel');
  assert.equal(window.location.href,origin+'/#games-panel');
  assert.equal(get('#games-panel').hidden,false);
});
