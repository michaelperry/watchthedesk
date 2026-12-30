// Public, read-only settlement for paper editions. No order, wallet, key or paid feed.
// Input fields and handling of pending rows are documented in SETTLEMENT.md.
import {totalIndex,exchangeAlias} from './totals.mjs';
import {gameTimeMatches} from './nhl-time.mjs';
const paths = {nba:'basketball/nba',nfl:'football/nfl',nhl:'hockey/nhl',
  ncaam:'basketball/mens-college-basketball',ncaaf:'football/college-football'};
const cap = {nba:240,ncaam:240,nhl:30,nfl:120,ncaaf:160};
const id = x => typeof x === 'string' && /^[a-z0-9:._-]{1,160}$/i.test(x);
const numeric = x => /^\d{1,25}$/.test(String(x ?? ''));
const norm = x => String(x ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
  .toLowerCase().replace(/[.'’\-]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
  .replace(/^la (lakers|clippers|rams|chargers|kings)$/,'los angeles $1');
const sameTeam=(a,b)=>!!norm(a)&&!!norm(b)&&(norm(a)===norm(b) ||
  norm(a).endsWith(' '+norm(b)) || norm(b).endsWith(' '+norm(a)));
const array = x => {try { const v=typeof x==='string'?JSON.parse(x):x;return Array.isArray(v)?v:[]; }catch{return [];}};
const grade = won => won?'win':'loss';
const hold = reason => ({reason});
const asInt = v => typeof v==='number' && Number.isSafeInteger(v) ? v :
  typeof v==='string' && /^-?\d{1,6}$/.test(v.trim()) ? Number(v) : null;
const byId = (arr, key, value) => {
  const matches = array(arr).filter(row => String(row?.[key])===String(value));
  return matches.length===1?matches[0]:null;
};
const sameTime = (a,b) => Number.isFinite(Date.parse(a)) && Date.parse(a)===Date.parse(b);
const outcomeSide = x => ({over:true,yes:true,under:false,no:false})[String(x).toLowerCase()];
export function verifyGame(p) {
  const g=p.game, league=g?.league, event=String(g?.espnEventId ?? '');
  if (!Object.hasOwn(paths,league) || !numeric(event) || g.fixtureId!==p.fixtureId ||
      !gameTimeMatches(p,g) || !Array.isArray(g.teams) || g.teams.length!==2 ||
      (p.league && String(p.league).toLowerCase()!==league)) return null;
  const away=byId(g.teams,'side','away'),home=byId(g.teams,'side','home');
  if (!numeric(away?.id) || !numeric(home?.id) || String(away.id)===String(home.id) ||
      !sameTeam(away.name,p.away) || !sameTeam(home.name,p.home) || sameTeam(p.home,p.away)) return null;
  return {league,event,away,home,source:'https://site.api.espn.com/apis/site/v2/sports/'+paths[league]+'/summary?event='+event};
}

function confirmFinal(p,meta,data) {
  const h=data?.header, game=byId(h?.competitions,'id',meta.event);
  if (!game || String(h.id)!==meta.event || !sameTime(game.date,p.startsAt) ||
      !Array.isArray(game.competitors) || game.competitors.length!==2) return hold('event_identity_unconfirmed');
  let a=byId(game.competitors,'homeAway','away'), b=byId(game.competitors,'homeAway','home');
  // ESPN can reverse the designations between a neutral-site scoreboard and
  // the final summary. Score in the original orientation, including spreads.
  if (game.neutralSite===true && String(a?.team?.id)===String(meta.home.id) &&
      String(b?.team?.id)===String(meta.away.id)) [a,b]=[b,a];
  if (!a?.team || !b?.team || String(a.team.id)!==String(meta.away.id) || String(b.team.id)!==String(meta.home.id) ||
      (a.team.displayName && !sameTeam(a.team.displayName,p.away)) ||
      (b.team.displayName && !sameTeam(b.team.displayName,p.home))) return hold('team_identity_unconfirmed');
  const status=game.status?.type;
  if (/^STATUS_CANCEL{1,2}ED$/.test(status?.name)) return {result:'void',basis:'espn_canceled'};
  if (status?.completed!==true || status.state!=='post' || !/^STATUS_FINAL(?:_(?:OT|SO|PEN))?$/.test(status.name))
    return hold('game_not_final');
  const awayScore=asInt(a.score),homeScore=asInt(b.score);
  if (![awayScore,homeScore].every(n=>n!==null && n>=0 && n<=cap[meta.league]) ||
      (awayScore===homeScore && meta.league!=='nfl') ||
      (['nba','ncaam'].includes(meta.league)&&Math.min(awayScore,homeScore)===0) ||
      (typeof a.winner==='boolean' && a.winner!==(awayScore>homeScore)) ||
      (typeof b.winner==='boolean' && b.winner!==(homeScore>awayScore))) return hold('conflicting_final_score');
  return {awayScore,homeScore};
}

const stats = {
  points:['points','pts'], rebounds:['totalrebounds','rebounds','reb'], assists:['assists','ast'],
  threes:['threepointfieldgoalsmade','threepointfieldgoalsmadethreepointfieldgoalsattempted','3pt','3pm','3ptm'],
  steals:['steals','stl'], blocks:['blocks','blk'],
  rushing_yards:['rushingyards','yds'], receiving_yards:['receivingyards','yds'], passing_yards:['passingyards','yds'],
  receptions:['receptions','rec'], passing_touchdowns:['passingtouchdowns','td'],
  longest_reception:['longreception','longestreception','lng','long'],
  rushing_touchdowns:['rushingtouchdowns','td'], receiving_touchdowns:['receivingtouchdowns','td']
};
const nflGroup = metric => metric==='longest_reception' || metric==='receptions'?'receiving':metric.split('_')[0];
const statKey = x=>String(x).toLowerCase().replace(/[^a-z0-9]/g,'');
function athleteMetric(rows, metric, football) {
  const found=[];
  for (const {group,athlete} of rows) {
    if (football && statKey(group.name)!==nflGroup(metric)) continue;
    if (!football && !['points','rebounds','assists','threes','steals','blocks'].includes(metric)) continue;
    const names = [group.keys, group.names, group.labels].filter(a=>Array.isArray(a)&&a.length===athlete.stats?.length);
    for (const labels of names) {
      const indices=labels.flatMap((v,i)=>stats[metric]?.includes(statKey(v))?[i]:[]);
      if (indices.length>1) return null;
      if (!indices.length) continue;
      const raw=athlete.stats[indices[0]], pair=metric==='threes' && /^(\d+)-(\d+)$/.exec(String(raw));
      const n=pair && Number(pair[1])<=Number(pair[2]) ? Number(pair[1]) : asInt(raw);
      if (n===null || (n<0 && !metric.endsWith('_yards'))) return null;
      found.push(n);
      break;
    }
  }
  return found.length===1 ? found[0] : null;
}
function playerResult(p,meta,data,observationOnly=false) {
  const info=p.playerInfo;
  if (!numeric(info?.playerId) || !norm(p.player) || !norm(info.team)) return hold('player_identity_missing');
  const selected=[meta.away,meta.home].filter(t=>sameTeam(t.name,info.team));
  if (selected.length!==1) return hold('player_team_ambiguous');
  const rows=[];
  for (const group of array(data?.boxscore?.players)) {
    for (const stat of array(group.statistics)) for (const athlete of array(stat.athletes)) {
      if (String(athlete?.athlete?.id)!==String(info.playerId)) continue;
      if (String(group.team?.id)!==String(selected[0].id)) return hold('player_team_mismatch');
      const name=athlete.athlete.displayName||athlete.athlete.fullName;
      if (name && norm(name).replace(/ (jr|sr|ii|iii|iv|v)$/,'')!==norm(p.player).replace(/ (jr|sr|ii|iii|iv|v)$/,''))
        return hold('player_name_mismatch');
      rows.push({group:stat,athlete});
    }
  }
  if (!rows.length) return hold('player_boxscore_missing');
  const side=outcomeSide(p.side);
  if (typeof side!=='boolean' || !Number.isFinite(p.line) || !['gt','gte'].includes(p.operator)) return hold('prop_rule_missing');
  if (rows.some(({athlete})=>athlete.didNotPlay===true)) {
    if (!rows.every(({athlete})=>athlete.didNotPlay===true && !array(athlete.stats).some(v=>/[1-9]/.test(String(v)))))
      return hold('dnp_conflict');
    const dnp=outcomeSide(p.dnpOutcome);
    if (typeof dnp!=='boolean') return hold('dnp_rule_missing');
    return {result:grade(dnp===side),basis:'espn_explicit_dnp',didNotPlay:true,playerId:String(info.playerId)};
  }
  const football=['nfl','ncaaf'].includes(meta.league);
  let actual;
  if (football && ['anytime_touchdowns','two_plus_touchdowns'].includes(p.metric)) {
    const rush=athleteMetric(rows,'rushing_touchdowns',true),receive=athleteMetric(rows,'receiving_touchdowns',true);
    if (rush===null || receive===null) return hold('touchdown_components_missing');
    actual=rush+receive;
  } else actual=athleteMetric(rows,p.metric,football);
  if (actual===null) return hold('player_stat_unconfirmed');
  if(observationOnly)return {actual,playerId:String(info.playerId),metric:p.metric};
  const above=p.operator==='gte'?actual>=p.line:actual>p.line;
  return {result:grade(above===side),basis:'espn_player_boxscore',playerId:String(info.playerId),actual,metric:p.metric};
}

// Return only identity-matched box score observations. Nothing from this
// path can become a grade, and a missing player is never assigned zero.
export function observeGame(p,data){
  const meta=verifyGame(p),header=data?.header;
  if(!meta||String(header?.id)!==meta.event||array(header.competitions).length!==1)return;
  const game=byId(header.competitions,'id',meta.event);
  if(!game||!(sameTime(game.date,p.game.date)||sameTime(game.date,p.startsAt))||game.timeValid===false||array(game.competitors).length!==2||
    data.meta?.gameState&&data.meta.gameState!=='in')return;
  const status=game.status;
  let clock=status?.displayClock;
  if(typeof clock==='string'&&/^:?[0-5]?\d(?:\.\d)?$/.test(clock)){
    clock='0:'+clock.replace(/^:/,'').replace(/^(\d)(?=\.|$)/,'0$1');
  }
  const observation={eventId:meta.event,period:status?.period,clock,status};
  for(const side of ['away','home']){
    const team=byId(game.competitors,'homeAway',side);
    if(String(team?.team?.id)!==String(meta[side].id)||team.winner===true||
       !sameTeam(team.team.displayName,p[side]))return;
    observation[side+'Id']=String(team.team.id);
    observation[side]=asInt(team.score);
  }
  if(p.kind==='player_prop'){
    const value=playerResult(p,meta,data,true);
    if(!Number.isSafeInteger(value.actual))return;
    Object.assign(observation,value);
  }
  return observation;
}

async function espnGrade(p,read) {
  const meta=verifyGame(p);
  if (!meta) return hold('fixture_evidence_missing');
  if (!p.marketId.startsWith('espn:'+meta.event+':'+p.kind) ||
      (p.kind!=='player_prop'&&p.marketId!=='espn:'+meta.event+':'+p.kind)) return hold('event_market_mismatch');
  const data=await read(meta.source);
  if (!data) return hold('espn_unavailable');
  const final=confirmFinal(p,meta,data);
  if (final.reason || final.result) return {...final,source:meta.source};
  if (p.kind==='player_prop') return {...playerResult(p,meta,data),...final,source:meta.source};
  if (!['away','home'].includes(p.side) || !['h2h','spreads'].includes(p.kind) ||
    (p.kind==='spreads'&&(!Number.isFinite(p.line)||!Number.isInteger(p.line*2)||Math.abs(p.line)>200)) ||
    (p.kind==='h2h' && p.line!=null)) return hold('team_market_invalid');
  const margin=(final.awayScore-final.homeScore)*(p.side==='away'?1:-1)+(p.kind==='spreads'?p.line:0);
  return {...final,source:meta.source,basis:'espn_final',result:margin===0?'push':grade(margin>0)};
}

function contractIndex(p,m) {
  const outcomes=array(m.outcomes),tokens=array(m.version==='v2'?m.positionIds:m.clobTokenIds);
  if (outcomes.length!==2 || outcomes.some(o=>typeof o!=='string'||!o.trim()) || outcomes[0]===outcomes[1]) return -1;
  let selected=-1;
  if (p.kind==='totals') selected=totalIndex(p,m,outcomes);
  else if (p.kind==='player_prop') {
    if (m.sportsMarketType!==p.metric || !norm(p.player) || !Number.isFinite(p.line) ||
        norm(String(m.question).split(':')[0])!==norm(p.player)) return -1;
    const threshold=p.metric==='anytime_touchdowns'?1:p.metric==='two_plus_touchdowns'?2:
      Number(m.line??String(m.question).match(/O\/U\s*(-?\d+(?:\.\d+)?)/i)?.[1]);
    if (threshold!==p.line || !['yes/no','no/yes','over/under','under/over'].includes(outcomes.join('/').toLowerCase())) return -1;
    selected=outcomes.findIndex(v=>v.toLowerCase()===p.side);
  } else {
    if (!['away','home'].includes(p.side) || !['spreads','h2h'].includes(p.kind) ||
        m.sportsMarketType!==(p.kind==='spreads'?'spreads':'moneyline')) return -1;
    const teams=outcomes.map(label=>label.replace(/\s+\(?[+-]\d+(?:\.\d+)?\)?$/,''));
    const byTeam=team=>teams.flatMap((label,i)=>(sameTeam(label,team)||exchangeAlias(label,team,p.league))?[i]:[]);
    const away=byTeam(p.away),home=byTeam(p.home);
    if (away.length!==1 || home.length!==1 || home[0]===away[0]) return -1;
    selected=(p.side==='away'?away:home)[0];
    if (p.kind==='spreads') {
      const info=String(m.question).match(/^Spread:\s*(.+?)\s+\(([+-]?\d+(?:\.\d+)?)\)$/i);
      if (!info || !Number.isFinite(p.line) || byTeam(info[1]).length!==1 ||
          Number(info[2])*(byTeam(info[1])[0]===selected?1:-1)!==p.line) return -1;
    } else if (p.line!=null) return -1;
  }
  if (p.tokenId!=null && (tokens.length!==2 || tokens[0]===tokens[1] || String(tokens[selected])!==String(p.tokenId))) return -1;
  return selected;
}
const binaryUnit=v=>v===0||v===1||typeof v==='string'&&/^[01](?:\.0+)?$/.test(v);
async function contractGrade(p,read,now) {
  const market=p.marketId.slice(3);
  if (!numeric(market)) return hold('contract_id_invalid');
  const source='https://gamma-api.polymarket.com/markets/'+market;
  if (p.contractUrl!==source) return hold('contract_url_mismatch');
  const m=await read(source);
  if (!m) return hold('contract_unavailable');
  if (String(m.id)!==market || !sameTime(m.gameStartTime||m.eventStartTime,p.startsAt) ||
      (p.question && p.question!==m.question)) return hold('contract_identity_mismatch');
  const selected=contractIndex(p,m);
  if (selected<0) return hold('contract_selection_mismatch');
  if (m.closed!==true || m.acceptingOrders===true) return hold('contract_not_resolved');
  let basis='polymarket_gamma', payout=array(m.outcomePrices), proof=source;
  // Closing a market or quoting 1/0 is insufficient by itself. Require the
  // resolved state from Gamma or match the on-chain condition resolution.
  if (String(m.umaResolutionStatus).toLowerCase()!=='resolved') {
    if (!/^0x[a-f0-9]{64}$/i.test(m.conditionId)) return hold('contract_not_resolved');
    proof='https://data-api.polymarket.com/v2/resolutions?condition='+m.conditionId;
    const row=byId((await read(proof))?.data,'condition_id',m.conditionId);
    if (String(row?.status).toLowerCase()!=='resolved' || !row.resolved_at ||
        (row.market_type!=null && row.market_type!=='BINARY')) return hold('contract_not_resolved');
    const at=/^\d+$/.test(row.resolved_at)?Number(row.resolved_at)*(Number(row.resolved_at)<1e12?1000:1):Date.parse(row.resolved_at);
    if (!(at>=Date.parse(p.startsAt)&&at<=now)) return hold('contract_resolution_time_unknown');
    payout=array(row.payouts);basis='polymarket_resolution';
    // The v2 resolution API also reports a full redemption in millionths.
    // Normalize only a complete, one-sided pair on the exact condition proof.
    // Never rescale a quote, fractional payout, or arbitrary positive amount.
    if (payout.length===2 && payout.every(v=>[0,1000000,'0','1000000'].includes(v)) &&
        Number(payout[0])+Number(payout[1])===1000000) payout=payout.map(v=>Number(v)/1000000);
  }
  if (payout.length!==2 || !payout.every(binaryUnit)) return hold('contract_payout_missing');
  const values=payout.map(Number);
  if (!(values.includes(0)&&values.includes(1))) return hold('nonbinary_payout_requires_reconciliation');
  const prices=array(m.outcomePrices);
  if (basis==='polymarket_resolution' && prices.length===2 && prices.every(binaryUnit) &&
      prices.some((v,i)=>Number(v)!==values[i])) return hold('contract_payout_conflict');
  return {result:grade(values[selected]===1),source:proof,basis,resolvedOutcome:array(m.outcomes)[values.indexOf(1)]};
}

/** Grade distinct locked positions, retaining unresolved rows for a later read. */
export async function gradeEdition(edition,{get=fetch,now=Date.now()}={}) {
  if (!Array.isArray(edition?.positions)) throw new TypeError('Expected edition.positions');
  const at=typeof now==='function'?now():now;
  if (!Number.isFinite(at)) throw new TypeError('Expected a UTC millisecond timestamp');
  const cache=new Map(),results=[],pending=[],seen=new Map();
  const read=url=>{
    if (!cache.has(url)) cache.set(url,(async()=>{
      try {
        const r=await get(url,{method:'GET',redirect:'error',credentials:'omit',cache:'no-store',
          headers:{Accept:'application/json'},signal:AbortSignal.timeout(8000)});
        return r.ok?await r.json():null;
      }catch{return null;}
    })());
    return cache.get(url);
  };
  for (const item of edition.positions) {
    const key=JSON.stringify([item?.fixtureId,item?.marketId]);
    if (!seen.has(key)) seen.set(key,item);
    else seen.set(key,{fixtureId:item?.fixtureId,marketId:item?.marketId,duplicate:true});
  }
  const positions=Array.from(seen.values()), rows=[];
  let cursor=0;
  async function run() {
    while (cursor<positions.length) {
      const i=cursor++,p=positions[i];
      const identity={fixtureId:p?.fixtureId,marketId:p?.marketId};
      let outcome;
      try {
        if (!id(p?.fixtureId)||!id(p?.marketId)) outcome=hold('invalid_position');
        else if (p.duplicate) outcome=hold('duplicate_market');
        else if (!(Date.parse(p.startsAt)<at)) outcome=hold('not_started');
        else if (p.marketId.startsWith('pm:')) outcome=await contractGrade(p,read,at);
        else if (p.marketId.startsWith('espn:')) outcome=await espnGrade(p,read);
        else outcome=hold('unsupported_source');
      } catch {outcome=hold('invalid_source_payload');}
      rows[i]={...identity,...outcome};
    }
  }
  await Promise.all(Array.from({length:Math.min(5,positions.length)},run));
  for (const row of rows) {
    if (row.result) results.push({...row,gradedAt:new Date(at).toISOString()});
    else pending.push(row);
  }
  return {results,pending};
}
