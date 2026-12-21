import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from '../scripts/reel-funnel.mjs';

const DAY = 86_400_000;
const now = Date.parse('2026-12-16T23:00:00Z');
const start = now - 9 * DAY;
const base = {
  visit: 'private-visit-1', page: 'lakers-wolves-dec16', landing: 'lakers-wolves-dec16',
  source: 'instagram', medium: 'organic_social', campaign: 'split01', content: 'hook_b',
  event: 'page_view', scope: '', occurred_ms: start,
};
const event = (name, ms, extra = {}) => ({...base, event: name, occurred_ms: start + ms, ...extra});
const success = {scope:'all',page:'subscribe'};

test('an empty private query gives a complete zero-count report', () => {
  const report = summarize([], now);
  assert.equal(report.asOf, '2026-12-16T23:00:00.000Z');
  assert.equal(report.timeZone, 'America/Los_Angeles');
  assert.equal(report.retentionDays, 35);
  assert.deepEqual(report.groups, []);
  assert.ok(Object.values(report.totals).every(v => v === 0));
  assert.throws(() => summarize(null, now), TypeError);
  assert.throws(() => summarize([], NaN), TypeError);
});

test('first measured touch wins across routes, duplicates, scope changes and out-of-order rows', () => {
  const later = {page:'game/0022600380',campaign:'evergreen',source:'x',content:'profile',landing:'home'};
  const rows = [
    event('page_view', 250, later), event('page_view', 300, {page:'game/0022600367'}),
    event('cta_view', 430), event('cta_view', 440, later),
    event('video_start', 30), event('video_half', 70), event('share_intent', 85),
    event('signup_attempt', 500, success), event('signup_attempt', 550, {...success, page:'game'}),
    event('saved_no_email', 700, success), event('saved_no_email', 715, {...success,page:'home'}),
    event('check_email', 750, success), event('confirmed', 800, success),
    event('confirmed', 810, {...success,page:'home'}), event('saved_no_email', 812, {scope:'next'}),
    event('check_email', 822, {scope:'next'}), event('page_view', 0),
    event('confirmed', 850, {...success, visit:'orphan-outcome'}),
  ];
  const report = summarize([...rows, ...rows], now);
  assert.equal(report.groups.length,1);
  assert.deepEqual(report.totals, {
    visits:1, gameDetails:1, videoStarts:1, videoHalf:1, ctaViews:1, shareIntents:1,
    signupAttempts:1, savedNoEmail:1, checkEmail:1, recurringRequests:1,
    newContacts:0, confirmed:1, oneOffSuccess:1, matureVisits:1, matureConfirmed:1,
  });
  assert.deepEqual(report.groups[0], {
    date:'2026-12-07', source:'instagram', medium:'organic_social', campaign:'split01',
    content:'hook_b', landing:'lakers-wolves-dec16', ...report.totals,
  });
  assert.deepEqual(summarize([...rows].reverse(), now), report);
});

test('a one-off lead, an unconfirmed waitlist request and a confirmed recurring subscription stay separate', () => {
  const one = {visit:'one',scope:'next'};
  const waiting = {visit:'waiting',scope:'all'};
  const recent = {visit:'recent',scope:'all'};
  const {totals:t} = summarize([
    {...base,visit:'one'}, event('signup_attempt', 1, one),
    event('check_email', 2, one), event('confirmed', 3, one),
    {...base,visit:'waiting'}, event('signup_attempt', 4, waiting), event('saved_no_email', 5, waiting),
    {...base,visit:'recent',occurred_ms:now-DAY},
    event('check_email', 8*DAY+100, recent), event('confirmed', 8*DAY+200, recent),
    event('confirmed', 8*DAY+300, {visit:'recent',scope:'not-a-scope'}),
  ], now);
  assert.equal(t.visits,3);
  assert.equal(t.oneOffSuccess,1);
  assert.equal(t.signupAttempts,1);
  assert.equal(t.savedNoEmail,1);
  assert.equal(t.checkEmail,1);
  assert.equal(t.recurringRequests,2);
  assert.equal(t.confirmed,1);
  assert.equal(t.matureVisits,2);
  assert.equal(t.matureConfirmed,0);
});

test('7 days run from first view, not from request, and the 35-day cutoff does not reset on a later view', () => {
  const oldest = now - 35 * DAY;
  const old = {...base,visit:'old',occurred_ms:oldest-1};
  const middle = {...base,visit:'middle',occurred_ms:now-7*DAY};
  const report = summarize([
    old, {...old,occurred_ms:oldest+1000}, {...old,event:'cta_view',occurred_ms:oldest+2000},
    {...base,visit:'boundary',occurred_ms:String(oldest)}, middle,
    {...middle, ...success, event:'confirmed', occurred_ms:now},
    {...base,visit:'future',occurred_ms:now+1}, {...base,visit:'bad',occurred_ms:null},
    {...base,visit:''}, null,
    base, event('check_email',2*DAY,success), event('confirmed',7*DAY+1,success),
    event('cta_view',-5001), event('video_start',7*DAY+1), event('share_intent',7*DAY),
    {...middle,event:'cta_view',occurred_ms:now+1},
  ], now);
  assert.equal(report.totals.visits,3);
  assert.equal(report.totals.matureVisits,3);
  assert.equal(report.totals.confirmed,1);
  assert.equal(report.totals.matureConfirmed,1);
  assert.equal(report.totals.ctaViews,0);
  assert.equal(report.totals.videoStarts,0);
  assert.equal(report.totals.shareIntents,1);
  assert.equal(report.groups.at(-1).date,'2026-11-11');
});

test('dates follow Pacific midnight in both winter and summer and split on every acquisition dimension', () => {
  for (const [date, midnight] of [['2026-12-16','08:00'],['2026-07-16','07:00']]) {
    const t = Date.parse(date+'T'+midnight+':00Z');
    const changes = [{}, {source:'x'}, {medium:'video'}, {campaign:'evergreen'}, {content:'hook_a'},
      {landing:'episodes'}, {occurred_ms:t-1}];
    const report = summarize(changes.map((changes,i) => ({...base,visit:'case'+i,occurred_ms:t,...changes})), t+30);
    assert.equal(report.groups.length,changes.length);
    assert.equal(report.groups.filter(g=>g.date===date).length,6);
    assert.equal(report.groups.at(-1).date,date.slice(0,-2)+'15');
  }
});

test('the published Reel hashes and readable labels share buckets, including standalone video placements', () => {
  const report = summarize([
    {...base,visit:'legacy-b',campaign:'h_f43a9843311dfdc9',content:'h_6da00d8154c52c27'},
    {...base,visit:'legacy-a',campaign:'h_f43a9843311dfdc9',content:'h_175a97568a6a6ea8'},
    ...['hook_a','hook_b','story_a','story_b','profile','video_a','video_b','result'].map(content=>
      ({...base,visit:content,source:content.startsWith('video_')?'other':'instagram',content})),
  ],now);
  assert.equal(report.groups.length,8);
  assert.equal(report.totals.visits,10);
  for (const g of report.groups) {
    assert.equal(g.campaign,'split01');
    assert.equal(g.visits,g.content.startsWith('hook_')?2:1);
    if(g.content.startsWith('video_')) assert.equal(g.source,'other');
  }
});

test('only allowlisted dimensions and public game routes survive aggregation', () => {
  const privateData = {
    email:'reader@example.invalid',visit:'secret-sheet-visit',confirmation_key:'private-confirmation',
    content:'h_0123456789abcdef',campaign:'unlisted_campaign',medium:'spy',source:'customPublisher',
    landing:'unknown-person-nov14',page:'home?token=secret-link',extra:'private-value',
  };
  const report = summarize([
    {...base,...privateData},
    {...base,visit:'private-game',page:'game/nfl-secret-team',landing:'game/nfl-secret-team'},
    ...['game/0022600380','game/0022600367','game/fbs-ncaa-6679553'].map(page=>({...base,visit:'id-'+page,landing:page,page})),
  ],now);
  assert.equal(report.totals.visits,5);
  assert.equal(report.totals.gameDetails,4);
  assert.deepEqual(report.groups.map(g=>g.landing).sort(),
    ['game','game/0022600367','game/0022600380','game/fbs-ncaa-6679553','other'].sort());
  const masked = report.groups.find(g=>g.landing==='other');
  for(const dim of ['campaign','content','source','medium'])assert.equal(masked[dim],'other');
  const json = JSON.stringify(report);
  for (const value of Object.values(privateData)) assert.ok(!json.includes(value));
  assert.doesNotMatch(json,/secret-team|private-game|confirmation_key|id-game\//);
});


test('a parallel first impression can reach the server just before its view, but an earlier conversion cannot',()=>{
 const result=summarize([base, event('cta_view',-6), event('saved_no_email',-2,{scope:'all',new_contact:1})],now);
 assert.equal(result.totals.ctaViews,1);
 assert.equal(result.totals.newContacts,0);
 assert.equal(summarize([base,event('cta_view',-6,{page:'archive'})],now).totals.ctaViews,0);
});
