// Read-only ESPN schedule ingestion. No inference, publication or grading here.
import {styleEvidence} from './methods.mjs';
import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
import {collegeEvidence,rememberScouting} from './evidence.mjs';
import {schoolStartSources} from './school-start.mjs';

const sports=Object.freeze({
  NBA:['basketball/nba','NBA'], NHL:['hockey/nhl','NHL'], NFL:['football/nfl','NFL'],
  NCAAM:['basketball/mens-college-basketball','NCAA men’s basketball','50'],
  NCAAF:['football/college-football','NCAA football','80']
});
export const LEAGUES=Object.freeze(Object.keys(sports));
const names=new Map(Object.entries(sports).flatMap(([k,[,n]])=>[[k,k],[n,k]]));
names.set('NBA Cup','NBA'); names.set('NCAAB','NCAAM'); names.set("NCAA men's basketball",'NCAAM');
const aliases={NBA:{NY:'NYK',NO:'NOP',GS:'GSW',UTAH:'UTA',SA:'SAS',WSH:'WAS',PHO:'PHX'},
  NFL:{WSH:'WAS',JAC:'JAX'},NHL:{TB:'TBL',NJ:'NJD',LA:'LAK',SJ:'SJS',MON:'MTL',WAS:'WSH'}};
const schoolAlias={umes:'marylandeasternshore',stthomasmn:'stthomas',calstfullerton:'calstatefullerton',
  southeasternla:'selouisiana',armywestpoint:'army',northernky:'northernkentucky',westernill:'westernillinois',
  nccentral:'northcarolinacentral',prairieview:'prairieviewam',uni:'northerniowa',
  middletenn:'middletennessee',ncat:'northcarolinaat'};
// Abbreviated catalog labels that would be ambiguous as prefix matches.
// Require both the ESPN school ID and its normalized location.
const schoolIds=new Map([
  ['flaatlantic',['2226','floridaatlantic']],['southernind',['88','southernindiana']],
  ['easternky',['2198','easternkentucky']],['northerncolo',['2458','northerncolorado']],
  ['colofcharleston',['232','charleston']],['mississippival',['2400','mississippivalleystate']],
  ['southernill',['79','southernillinois']],['saintmarysca',['2608','saintmarys']],
  ['southernu',['2582','southern']]
]);
const pacific = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const iso=ms=>new Date(ms).toISOString();
const clock=now=>typeof now==='function'?now():now;
const utc=s=>{
  if (typeof s!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?Z$/.test(s)) return NaN;
  const t=Date.parse(s);
  return Number.isFinite(t) && iso(t).slice(0,16)===s.slice(0,16)?t:NaN;
};
const idOK=id=>typeof id==='string' && /^[A-Za-z0-9._-]{1,100}$/.test(id);
const numeric=id=>/^\d{1,18}$/.test(String(id??''));
const codeOK=s=>typeof s==='string' && /^[A-Z0-9][A-Z0-9 .&'/-]{0,39}$/.test(s) && s===s.trim();
const nameOK=s=>typeof s==='string' && s.trim().length>=2 && s.length<=120 && !/[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(s);
const code=(league,v)=>aliases[league]?.[v]??v;
const school=s=>{
  const k=String(s??'').normalize('NFKD').toLowerCase().replace(/['’]/g,'').replace(/^university of\s+/,'')
    .replace(/\s+university$/,'').replace(/\bst\.?$/,'state').replace(/[^a-z0-9]/g,'');
  return schoolAlias[k]??k;
};
const leagueOf=s=>names.get(s)??names.get(String(s).toUpperCase());
const entryId=f=>f?.fixtureId??f?.id;
const href=(league,day)=>{
  const [path,,group]=sports[league];
  return 'https://site.api.espn.com/apis/site/v2/sports/'+path+'/scoreboard?dates='+day.replaceAll('-','')+'&limit=500'+(group?'&groups='+group:'');
};
const matchCode=(league,p,side,team)=>{
  const canonical=p[side+'Code']??p[side];
  if (!league.startsWith('NCAA')) return code(league,canonical)===team.abbr;
  const label=p[side+'Name']??p[side], a=school(label);
  if (p[side+'TeamId']!=null) return String(p[side+'TeamId'])===team.teamId;
  if (a==='miamifl') return team.teamId==='2390';
  const alias=schoolIds.get(a);
  if (alias) return team.teamId===alias[0] && school(team.location)===alias[1];
  return (a.length>=2 && [school(team.name),school(team.location)].includes(a)) ||
    (canonical===team.abbr && (!p[side+'Code'] || label===canonical));
};
function identityPayload(f) {
  // Preserve both Desk and upstream IDs, team IDs, orientation and the exact instant.
  return JSON.stringify(['watchthedesk:espn:v1',entryId(f),f.league,f.sourceFixtureId,f.espnEventId,
    f.awayTeamId,f.homeTeamId,f.awayCode,f.homeCode,utc(f.startsAt),f.order]);
}
export function fixtureIdentity(f) {return createHash('sha256').update(identityPayload(f)).digest('hex');}
function signature(f,key) {return createHmac('sha256',key).update(identityPayload(f)).digest('hex');}
export function verifyFixtureIdentity(f,identityKey) {
  if (!f || !identityKey || Buffer.byteLength(identityKey)<32 || !/^[0-9a-f]{64}$/.test(f.identitySignature??'') ||
      !idOK(entryId(f)) || (f.id!=null && f.id!==entryId(f)) || !numeric(f.espnEventId) ||
      !numeric(f.awayTeamId) || !numeric(f.homeTeamId) || f.awayTeamId===f.homeTeamId ||
      !codeOK(f.awayCode) || !codeOK(f.homeCode) || f.awayCode===f.homeCode || !Number.isFinite(utc(f.startsAt)) ||
      !leagueOf(f.league) || !['at','vs'].includes(f.order) || f.identitySha256!==fixtureIdentity(f)) return false;
  return timingSafeEqual(Buffer.from(signature(f,identityKey),'hex'),Buffer.from(f.identitySignature,'hex'));
}
// Some lower-division opponents have no ESPN record. Use only current-season
// pregame totals when the feed identifies the team and the scoring arithmetic,
// game count and two independently published per-game averages all agree.
// These are ESPN's tracked games, never an inferred overall record.
function scoringSample(c) {
  if (String(c.id)!==String(c.team.id) || !Array.isArray(c.statistics)) return null;
  const stats=new Map();
  for (const item of c.statistics) {
    if (!item?.name || stats.has(item.name)) return null;
    stats.set(item.name,item.displayValue);
  }
  const value=(name,fraction=false)=>{
    const v=stats.get(name);
    return typeof v==='string' && (fraction?/^\d{1,3}\.\d$/:/^\d{1,5}$/).test(v)?Number(v):NaN;
  };
  const pts=value('points'), avg=value('avgPoints',true), rebs=value('rebounds'), rebAvg=value('avgRebounds',true);
  const fg=value('fieldGoalsMade'), shots=value('fieldGoalsAttempted'), threes=value('threePointFieldGoalsMade');
  const ft=value('freeThrowsMade'), games=Math.round(pts/avg);
  if (!(games>=2 && games<=45 && avg>=10 && avg<=180 && rebAvg>0 && rebAvg<=100 &&
       fg<=shots && threes<=fg && ft<=value('freeThrowsAttempted') && pts===2*fg+threes+ft &&
       Math.round(pts*10/games)===Math.round(avg*10) && Math.round(rebs*10/games)===Math.round(rebAvg*10))) return null;
  return 'ESPN reports '+avg.toFixed(1)+' points and '+rebAvg.toFixed(1)+' rebounds per game in a sample of '+games+' games this season';
}
function team(league,c) {
  const t=c?.team, abbr=code(league,t?.abbreviation);
  if (!numeric(t?.id) || !nameOK(t.displayName) || !codeOK(abbr)) throw Error('invalid_team');
  const records=[];
  for (const r of Array.isArray(c.records)?c.records:[]) {
    const label=({total:'overall',overall:'overall',home:'home',road:'road',away:'road',vsconf:'conference',conference:'conference'})[String(r?.type??r?.name??'').toLowerCase()];
    if (!label || records.some(x=>x.startsWith(label+' ')) || typeof r.summary!=='string' ||
        !/^\d{1,3}-\d{1,3}(?:-\d{1,3})?$/.test(r.summary) || !/[1-9]/.test(r.summary)) continue;
    records.push(label+' '+r.summary);
  }
  if (league.startsWith('NCAA') && Number.isInteger(c.curatedRank?.current) && c.curatedRank.current>=1 && c.curatedRank.current<=25)
    records.push('ranked #'+c.curatedRank.current);
  return {teamId:String(t.id),abbr,name:t.displayName,location:t.location,records,score:c.score,
    playStyle:styleEvidence(c,league),sample:league==='NCAAM'?scoringSample(c):null};
}
function status(e,c) {
  const a=e.status?.type, b=c.status?.type, s=b??a;
  if (!s || (a&&b&&['name','state','completed'].some(k=>a[k]!==b[k]))) throw Error('inconsistent_status');
  if (s.name==='STATUS_SCHEDULED' && s.state==='pre' && s.completed===false && c.timeValid!==false && e.timeValid!==false &&
      !c.competitors.some(t=>t.score!=null && t.score!=='' && Number(t.score)!==0) &&
      !/TBD|postpon|cancel|suspend|delay/i.test([s.detail,s.shortDetail].join(' '))) return 'scheduled';
  if (['STATUS_FINAL','STATUS_FINAL_OVERTIME','STATUS_FINAL_SHOOTOUT'].includes(s.name) && s.state==='post' && s.completed===true)
    return 'final';
  if (s.state==='in' && s.completed===false) return 'live';
  return ({STATUS_POSTPONED:'postponed',STATUS_CANCELED:'canceled',STATUS_CANCELLED:'canceled',
    STATUS_DELAYED:'delayed',STATUS_SUSPENDED:'suspended'})[s.name]??'unconfirmed';
}
function parseEvent(e,league,day,url) {
  if (!numeric(e?.id) || !Array.isArray(e.competitions) || e.competitions.length!==1) throw Error('invalid_event');
  const c=e.competitions[0], start=utc(c?.date);
  if (String(c?.id)!==String(e.id) || !Number.isFinite(start) || utc(e.date)!==start) throw Error('inconsistent_event');
  if (pacific.format(start)!==day) return null;
  if (c.competitors?.length!==2 || !Array.isArray(c.competitors)) throw Error('invalid_competitors');
  const away=c.competitors.find(x=>x?.homeAway==='away'),home=c.competitors.find(x=>x?.homeAway==='home');
  const a=team(league,away),h=team(league,home);
  if (a.teamId===h.teamId || a.abbr===h.abbr) throw Error('ambiguous_teams');
  const state=status(e,c);
  // Check supplied metadata before comparing the field-normalized copies
  // of a weekly event that can appear on two adjacent scoreboard pages.
  if ((state==='scheduled'||state==='final') &&
      c.competitors.some(side=>side.id!=null&&String(side.id)!==String(side.team.id)))
    throw Error(state==='final'?'inconsistent_final_team':'inconsistent_pregame_team');
  if (state==='final') {
    const av=score(a.score),hv=score(h.score);
    if ((away.winner!=null&&away.winner!==(av>hv))||(home.winner!=null&&home.winner!==(hv>av)))
      throw Error('inconsistent_final_winner');
  }
  const month=Number(day.slice(5,7)), season=Number(day.slice(0,4))+(month>=11?1:0);
  if (league==='NCAAM' && (!a.records.length || !h.records.length) && a.sample && h.sample &&
      (month>=11 || month<=4) && e.season?.year===season && e.season.type===2 && e.season.slug==='regular-season') {
    a.records.push(a.sample);h.records.push(h.sample);
  }
  let kind;
  if(league==='NCAAF' && e.season?.type===3 && e.season.slug==='post-season')kind='bowl';
  if(league==='NCAAM' && !a.records.length && h.records.length && c.neutralSite===false &&
     e.season?.year===season && e.season.type===2 && e.season.slug==='regular-season' &&
     c.competitors.every(t=>String(t.id)===String(t.team.id)))kind='interdivision';
  return {espnEventId:String(e.id),league,start,away:a,home:h,neutral:c.neutralSite===true,state,url,
    ...(league==='NCAAM'&&c.neutralSite===false&&numeric(c.venue?.id)?{venueId:String(c.venue.id)}:{}),
    ...(kind?{kind,year:e.season.year}:{})};
}
// ESPN can remove a postponed game from its original scoreboard once a
// new date is set. The adjacent page is already part of this observation.
// Account for the omission only. Never update the old fixture or offer
// forecasts for the new date until its own slate is independently bound.
function movedPostponement(prior,league,pages,nextDay,observed,identityKey) {
  if (prior.state!=='postponed' || !numeric(prior.espnEventId) || !idOK(entryId(prior)) ||
      !(utc(prior.observedAt)<=observed) || !['at','vs'].includes(prior.order) ||
      (prior.identitySha256 && prior.identitySha256!==fixtureIdentity(prior)) ||
      (prior.identitySignature && !verifyFixtureIdentity(prior,identityKey)) ||
      pages.some(p=>p.error||p.truncated)) return;
  const same=e=>String(e?.id)===String(prior.espnEventId);
  const matches=pages[1].events.filter(same);
  if (matches.length!==1 || pages[0].events.some(same)) return;
  let moved;
  try {moved=parseEvent(matches[0],league,nextDay,pages[1].url);} catch {return;}
  if (!moved || !['scheduled','live','final'].includes(moved.state) ||
      moved.neutral!==(prior.order==='vs') || moved.away.teamId!==prior.awayTeamId ||
      moved.home.teamId!==prior.homeTeamId) return;
  return moved;
}
async function page(league,day,get) {
  const url=href(league,day), limit=16*1024*1024;
  try {
    const res=await get(url,{method:'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),headers:{accept:'application/json'}});
    if (!res.ok) throw Error('http_'+res.status);
    if (Number(res.headers?.get('content-length'))>limit) throw Error('size_limit');
    let data;
    if (res.body?.[Symbol.asyncIterator]) {
      const chunks=[]; let n=0;
      for await (const chunk of res.body) {n+=chunk.byteLength;if(n>limit)throw Error('size_limit');chunks.push(chunk);}
      data=JSON.parse(Buffer.concat(chunks,n).toString('utf8'));
    } else data=await res.json();
    const slug=sports[league][0].split('/')[1];
    if (!Array.isArray(data?.events) || (Array.isArray(data.leagues) && data.leagues.length && !data.leagues.some(l=>l?.slug===slug)) ||
        (data.day?.date && data.day.date!==day)) throw Error('feed_mismatch');
    const truncated=data.events.length>=500 || Number(data.count)>data.events.length || Number(data.pageCount)>1 || !!data.next;
    return {url,events:data.events.slice(0,500),truncated};
  } catch(e) {
    return {url,events:[],error:/^(http_\d{3}|size_limit|feed_mismatch)$/.test(e?.message)?e.message:'unavailable'};
  }
}
// NCAA's static scoreboard labels every pairing "vs", even at a home court.
// Only the original unsigned catalog can use this display convention.
const catalogPair=p=>!p.espnEventId && !p.identitySha256 && !p.identitySignature &&
  p.order==='vs' && ((leagueOf(p.league)==='NCAAM' && /^ncaam-ncaa-\d+$/.test(entryId(p))) ||
    (leagueOf(p.league)==='NCAAF' && /^fbs-ncaa-\d+$/.test(entryId(p))));
async function bind(row,existing,datePT,identityKey,readSchools) {
  const {league,espnEventId,start,away,home,neutral}=row;
  const relevant=existing.filter(p=>leagueOf(p.league)===league);
  const linked=relevant.filter(p=>String(p.espnEventId??'')===espnEventId || entryId(p)===league.toLowerCase()+'-espn-'+espnEventId);
  const options=[];
  for (const p of relevant) {
    if (!Number.isFinite(utc(p.startsAt)) || pacific.format(utc(p.startsAt))!==datePT) continue;
    const direct=matchCode(league,p,'away',away)&&matchCode(league,p,'home',home);
    const reverse=matchCode(league,p,'away',home)&&matchCode(league,p,'home',away);
    if (direct||reverse) options.push({p,reverse});
  }
  // An overnight catalog update may add an official ID after the desk signed
  // an ESPN event. Preserve that original ID for locks, forecasts and grading.
  // A second live identity or any disagreement remains quarantined.
  let alias;
  if (options.length===2 && linked.length===1 && verifyFixtureIdentity(linked[0],identityKey)) {
    const live=options.find(x=>x.p===linked[0]), other=options.find(x=>x.p!==linked[0]);
    const alt=other?.p;
    if (live && alt && live.reverse===other.reverse && utc(alt.startsAt)===start &&
        !alt.espnEventId && !alt.identitySha256 && !alt.identitySignature &&
        !alt.awayTeamId && !alt.homeTeamId && idOK(entryId(alt)) && entryId(alt)!==entryId(live.p) &&
        (alt.order===live.p.order || catalogPair(alt))) {
      alias=entryId(alt);
      options.splice(options.indexOf(other),1);
    }
  }
  if (options.length>1 || linked.length>1) throw Error('ambiguous_schedule');
  const {p,reverse}=options[0]??{};
  if (linked.length && linked[0]!==p) throw Error('changed_identity');
  if (p && (reverse && !(neutral && p.order==='vs') || p.espnEventId && String(p.espnEventId)!==espnEventId ||
      p.order && (p.order==='vs')!==neutral && !catalogPair(p))) throw Error('changed_identity');
  if (p && (!idOK(entryId(p)) || (p.fixtureId && p.id && p.id!==p.fixtureId))) throw Error('invalid_prior');
  let calendars=[];
  if (p && utc(p.startsAt)!==start) {
    // A public audit can check the same dates but cannot sign anything.
    // The writer must authenticate the original before retaining its time.
    const trusted=identityKey?verifyFixtureIdentity(p,identityKey):
      !p.identitySignature&&!p.identitySha256&&['eligible','closed'].includes(p.forecastStatus);
    const proof=trusted&&readSchools&&linked[0]===p&&!reverse&&await schoolStartSources(row,p,readSchools);
    if (!proof) throw Error('changed_start');
    calendars=proof;
  }
  // Do not produce a second game if only one side of an existing matchup changed.
  if (!p && relevant.some(v=>utc(v.startsAt)===start && [away,home].some(t=>matchCode(league,v,'away',t)||matchCode(league,v,'home',t))))
    throw Error('conflicting_matchup');
  const a=reverse?home:away, h=reverse?away:home;
  const id=p?entryId(p):league.toLowerCase()+'-espn-'+espnEventId;
  if (!p && existing.some(v=>entryId(v)===id)) throw Error('id_collision');
  const awayCode=p?.awayCode??a.abbr, homeCode=p?.homeCode??h.abbr;
  if (!codeOK(awayCode)||!codeOK(homeCode)||awayCode===homeCode) throw Error('invalid_team_code');
  const fixture={id,fixtureId:id,league:p?.league && names.has(p.league)?p.league:sports[league][1],
    startsAt:iso(p?utc(p.startsAt):start),awayCode,homeCode,away:p?.awayCode&&nameOK(p.away)?p.away:a.name,home:p?.homeCode&&nameOK(p.home)?p.home:h.name,
    awayTeamId:a.teamId,homeTeamId:h.teamId,order:neutral?'vs':'at',sourceFixtureId:String(p?.sourceFixtureId??espnEventId),
    espnEventId,source:row.url,sources:[row.url],state:row.state,
    // Calendar pages corroborate time only. Keep them out of the citations
    // for team facts, which the forecast writer validates independently.
    ...(calendars.length?{forecastCutoff:iso(start),scheduleSources:calendars}:{})};
  fixture.identitySha256=fixtureIdentity(fixture);
  if (p?.identitySha256 && p.identitySha256!==fixture.identitySha256) throw Error('changed_identity');
  return {fixture,prior:p,a,h,alias};
}
const score=v=>typeof v==='string'&&/^\d{1,3}$/.test(v)?Number(v):Number.isSafeInteger(v)?v:NaN;
function finalFor(f,prior,a,h,now,key) {
  const awayScore=score(a.score),homeScore=score(h.score),league=leagueOf(f.league);
  const max=({NBA:240,NCAAM:240,NHL:30,NFL:120,NCAAF:160})[league];
  if (utc(f.startsAt)>=now || ![awayScore,homeScore].every(v=>Number.isSafeInteger(v)&&v>=0&&v<=max) ||
      (awayScore===homeScore && league!=='NFL') || (['NBA','NCAAM'].includes(league)&&Math.min(awayScore,homeScore)<1))
    throw Error('invalid_final_score');
  if (!verifyFixtureIdentity(prior,key) || prior.identitySha256!==f.identitySha256) throw Error('unsigned_or_unmatched_final');
  return {...f,away:f.awayCode,home:f.homeCode,awayName:f.away,homeName:f.home,awayScore,homeScore,
    winner:awayScore===homeScore?null:awayScore>homeScore?f.awayCode:f.homeCode,identitySignature:prior.identitySignature};
}

export async function discoverSlate({datePT,existing=[],now=Date.now,fetchImpl=fetch,leagues=LEAGUES,identityKey}={}) {
  const midday=utc(datePT+'T12:00:00Z'), selected=Array.isArray(leagues)?leagues.map(leagueOf):[];
  if (!Number.isFinite(midday) || !Array.isArray(existing) || !selected.length || !selected.every(Boolean) ||
      new Set(selected).size!==selected.length || !Number.isSafeInteger(clock(now)) ||
      (identityKey!=null && Buffer.byteLength(identityKey)<32)) throw Error('invalid_discovery_config');
  // ESPN partitions by sports day. The next feed also covers late PT events.
  const days=[datePT,iso(midday+86400000).slice(0,10)];
  const fixtures=[],finals=[],scheduled=[],reports=[],rejected=[],changes=[],scheduleAliases=[];
  const data=await Promise.all(selected.map(async league=>Promise.all(days.map(d=>page(league,d,fetchImpl)))));
  const observed=clock(now), observedAt=iso(observed);
  for (const [index,league] of selected.entries()) {
    const pages=data[index], candidates=new Map(), ambiguous=new Set(), seen=new Set();
    const report={league,observedAt,state:'ok',scheduled:0,eligible:0,finals:0,rejected:0,errors:[],urls:pages.map(p=>p.url)};
    let unbound=0;
    reports.push(report);
    const reject=(reason,espnEventId,fixtureId)=>{
      rejected.push({league,espnEventId,fixtureId,reason}); report.rejected++;
      if(!fixtureId||!seen.has(fixtureId)||reason==='ambiguous_schedule')unbound++;
    };
    for (const p of pages) {
      if (p.error || p.truncated) report.errors.push({url:p.url,reason:p.error??'truncated'});
      const inPage=new Set();
      for (const e of p.events) {
        let r;
        try {r=parseEvent(e,league,datePT,p.url);} catch(err){
          const eventId=numeric(e?.id)?String(e.id):undefined;
          if (eventId) ambiguous.add(eventId);
          reject(err.message,eventId);continue;
        }
        if (!r) continue;
        const k=r.espnEventId, old=candidates.get(k);
        if (inPage.has(k) || (old && JSON.stringify({...old,url:''})!==JSON.stringify({...r,url:''}))) ambiguous.add(k);
        inPage.add(k); if (!old) candidates.set(k,r);
      }
    }
    const occupied=new Map();
    for (const r of candidates.values()) {
      for (const teamId of [r.away.teamId,r.home.teamId]) {
        const key=teamId+'|'+r.start, prev=occupied.get(key);
        if (prev) {ambiguous.add(prev);ambiguous.add(r.espnEventId);}
        occupied.set(key,r.espnEventId);
      }
    }
    const extra=[];
    function prepare(f,a,h,supplement){
      if(supplement){
        a.records.push(supplement.facts[0]);h.records.push(supplement.facts[1]);
        f.sources.push(...supplement.sources);
        f.collegeEvidence=supplement.kind;
      }
      if(!a.records.length||!h.records.length){reject('insufficient_evidence',f.espnEventId,f.id);return;}
      f.facts=[f.awayCode+' ('+f.away+') '+a.records.join(', ')+'.',f.homeCode+' ('+f.home+') '+h.records.join(', ')+'.',
        f.order==='vs'?'ESPN lists a neutral site.':f.homeCode+' is listed at home against '+f.awayCode+'.'];
      // Keep derived tendencies out of the persisted schedule and the signing payload.
      rememberScouting(f,[a.playStyle,h.playStyle],supplement?.verified);
      fixtures.push(f);report.eligible++;
    }
    for (const r of candidates.values()) {
      const eventId=r.espnEventId;
      if (ambiguous.has(eventId)) {reject('ambiguous_feed',eventId);continue;}
      let b;
      try {b=await bind(r,existing,datePT,identityKey,report.errors.length?null:fetchImpl);} catch(e) {
        reject(e.message,eventId);
        changes.push({league,espnEventId:eventId,awayCode:r.away.abbr,homeCode:r.home.abbr,startsAt:iso(r.start),reason:e.message});
        continue;
      }
      const {fixture:f,prior,a,h}=b;
      if (prior?.identitySignature && !verifyFixtureIdentity(prior,identityKey)) {reject('invalid_prior_signature',eventId,f.id);continue;}
      if (['live','final'].includes(prior?.state) && r.state==='scheduled') {reject('state_regression',eventId,f.id);continue;}
      if (seen.has(f.id)) {reject('ambiguous_schedule',eventId,f.id);continue;}
      seen.add(f.id);
      if (b.alias) {
        seen.add(b.alias);
        scheduleAliases.push([b.alias,f.id]);
      }
      f.observedAt=observedAt;
      if (prior?.identitySignature) f.identitySignature=prior.identitySignature;
      else if (identityKey && r.state==='scheduled' && r.start>observed+120000) f.identitySignature=signature(f,identityKey);
      scheduled.push(f); report.scheduled++;
      if (r.state==='final') {
        // The existing reviewed-final path checks both times and the actual
        // opening play. An alternate schedule alone cannot authorize a grade.
        if (f.forecastCutoff) {reject('changed_start',eventId,f.id);continue;}
        try {finals.push(finalFor(f,prior,a,h,observed,identityKey));report.finals++;}
        catch(e) {reject(e.message,eventId,f.id);}
        continue;
      }
      if (r.state==='live') continue;
      if (r.state!=='scheduled') {reject(r.state,eventId,f.id);continue;}
      if (r.start<=clock(now)+120000) {reject('pregame_closed',eventId,f.id);continue;}
      if(r.kind && extra.length<48)extra.push({f,a,h,year:r.year,kind:r.kind});
      else prepare(f,a,h);
    }
    // Four games at a time, two reads per game. A missing optional feed
    // cannot prevent publication of other games or discard valid records.
    if(extra.length){
      const queue=extra.values(),deadline=AbortSignal.timeout(12000);
      await Promise.all(Array.from({length:Math.min(4,extra.length)},async()=>{
        for(const item of queue){
          const {f,a,h,kind}=item;
          const info=!deadline.aborted && await collegeEvidence(item,{fetchImpl,now,deadline}).catch(()=>null);
          if(utc(f.startsAt)<=clock(now)+120000)reject('pregame_closed',f.espnEventId,f.id);
          else prepare(f,a,h,info&&{...info,kind});
        }
      }));
    }
    for (const p of existing) {
      if (leagueOf(p.league)!==league || !Number.isFinite(utc(p.startsAt)) || pacific.format(utc(p.startsAt))!==datePT || seen.has(entryId(p))) continue;
      const moved=movedPostponement(p,league,pages,days[1],observed,identityKey);
      if (moved) {
        changes.push({league,espnEventId:moved.espnEventId,awayCode:p.awayCode,homeCode:p.homeCode,
          startsAt:iso(moved.start),reason:'moved_after_postponement'});
        continue;
      }
      reject('missing_from_feed',p.espnEventId,entryId(p));
    }
    // A verified game can lack player evidence or be past the filing
    // deadline. Neither means the schedule itself lost that game.
    report.scheduleComplete=!report.errors.length&&!unbound;
    report.unbound=unbound;
    report.state=pages.every(p=>p.error)?'unavailable':report.errors.length||report.rejected?'partial':!report.scheduled?'empty':'ok';
  }
  const sort=(a,b)=>utc(a.startsAt)-utc(b.startsAt)||a.fixtureId.localeCompare(b.fixtureId);
  return {datePT,observedAt,fixtures:fixtures.sort(sort),scheduled:scheduled.sort(sort),finals:finals.sort(sort),reports,rejected,changes,scheduleAliases,
    complete:reports.every(r=>['ok','empty'].includes(r.state))};
}
