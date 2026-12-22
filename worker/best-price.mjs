// Read-only comparison of the same full-game winner contract on Kalshi and
// Polymarket US. No credentials, accounts or orders. Fixtures come from the
// published live board, so new days need no reviewed market list.
// Off unless DESK_BEST_PRICE_DATA_RIGHTS is "1" (rights to display both feeds).
const route='/api/desk-best-price';
const kalshi='https://external-api.kalshi.com/trade-api/v2';
const poly='https://gateway.polymarket.us/v2/leagues/';
const ttl=2*60_000, lease=45_000, maxStale=10*60_000, timeout=8_000;
const maxSpread=.1, example=10, evenWithin=.01;
const leagues=new Map([['NBA',['KXNBAGAME','nba']],['NBA Cup',['KXNBAGAME','nba']],['NFL',['KXNFLGAME','nfl']],['NHL',['KXNHLGAME','nhl']],
  ['NCAA men’s basketball',['KXNCAAMBGAME','cbb']],['NCAA football',['KXNCAAFGAME','cfb']]]);
const months=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const dayIn=zone=>{const f=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});return ms=>f.format(ms);};
const pacific=dayIn('America/Los_Angeles'),eastern=dayIn('America/New_York');
const list=x=>Array.isArray(x)?x:[];
const SCHEMA=`CREATE TABLE IF NOT EXISTS desk_best_price (
  day TEXT PRIMARY KEY, checked INTEGER NOT NULL DEFAULT 0, lease INTEGER NOT NULL DEFAULT 0, payload TEXT NOT NULL DEFAULT '{}'
)`;
const q=(env,sql,...args)=>env.DB.prepare(sql).bind(...args);
const reply=(day,state,body={},status=200)=>Response.json({day,state,games:{},...body},
  {status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});

const norm=s=>typeof s==='string'?s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  .replace(/[.’'ʻ`]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/ st$/,' state').replace(/^la /,'los angeles '):'';
// A school name followed by one of these is a different school: "Indiana" is
// not "Indiana State", and "Miami" is not "Miami (OH)".
const otherSchool=new Set(('state st tech a am oh fl southern northern eastern western central christian baptist '+
  'international valley city poly corpus at upstate wilmington greensboro asheville monroe pine wesleyan atlantic gulf coast '+
  'martin rio arlington san el permian fort little college university').split(' '));
const aliases=new Map([['miami fl','miami'],['appalachian state','app state']]);
export function sameTeam(label,team,code,college){
  const full=norm(team);let name=norm(label);name=aliases.get(name)??name;
  if(!name||!full)return false;
  if(name===full)return true;
  // Kalshi separates shared cities with an initial: "Los Angeles L".
  if(!college)return full.startsWith(name)||full.endsWith(' '+name);
  if(full.startsWith(name+' '))return !otherSchool.has(full.slice(name.length+1).split(' ')[0]);
  return name.length>=3&&name===norm(code);
}
// Exactly one way round, or no match at all.
function orient(labels,f,college){
  const is=(i,side)=>labels[i].some(x=>sameTeam(x,f[side],f[side+'Code'],college));
  const straight=is(0,'away')&&is(1,'home'),flipped=is(1,'away')&&is(0,'home');
  return straight===flipped?null:straight?{away:0,home:1}:{away:1,home:0};
}
function bind(fixtures,candidates,college){
  const hits=fixtures.flatMap(f=>candidates.flatMap(c=>{
    const sides=c.when(f)&&orient(c.labels,f,college);
    return sides?[{f,c,sides}]:[];
  }));
  return new Map(hits.filter(h=>hits.filter(x=>x.f===h.f||x.c===h.c).length===1).map(h=>[h.f.id,h]));
}
const price=v=>{const n=typeof v==='string'&&/^\d(?:\.\d{1,6})?$/.test(v)?Number(v):NaN;return n>0&&n<1?n:null;};
// Cost to win $1, including the venue's standard taker fee.
const quote=(ask,rate)=>({ask,cost:ask+rate*ask*(1-ask)});
const book=(bid,ask)=>bid!==null&&ask!==null&&ask>bid&&ask-bid<=maxSpread+1e-9;

function kalshiCandidates(markets){
  const events=new Map();
  for(const m of markets){
    if(m?.status!=='active'||m.market_type!=='binary'||typeof m.event_ticker!=='string')continue;
    if(!events.has(m.event_ticker))events.set(m.event_ticker,[]);
    events.get(m.event_ticker).push(m);
  }
  return [...events].flatMap(([ticker,pair])=>{
    const d=ticker.match(/^KX[A-Z]+-(\d\d)([A-Z]{3})(\d\d)[A-Z0-9]+$/),month=months.indexOf(d?.[2]);
    if(pair.length!==2||month<0||pair.some(m=>!/^If .+ wins the .+ game originally scheduled for/.test(m.rules_primary)))return [];
    const day=`20${d[1]}-${String(month+1).padStart(2,'0')}-${d[3]}`;
    return [{ticker,pair,labels:pair.map(m=>[m.yes_sub_title]),when:f=>eastern(Date.parse(f.startsAt))===day}];
  });
}
function kalshiQuotes({c,sides},rate){
  const out={};
  for(const side of ['away','home']){
    const m=c.pair[sides[side]],ask=price(m.yes_ask_dollars);
    // The displayed example must be fillable at the quoted price.
    if(!book(price(m.yes_bid_dollars),ask)||!(Number(m.yes_ask_size_fp)*ask>=example))return null;
    out[side]=quote(ask,rate);
  }
  const series=c.ticker.split('-')[0].toLowerCase();
  return {...out,url:`https://kalshi.com/markets/${series}/game/${c.ticker.toLowerCase()}`};
}
function polyCandidates(events){
  return events.flatMap(e=>{
    if(!/^[a-z0-9-]{3,100}$/.test(e?.slug)||e.active!==true||e.closed!==false)return [];
    const markets=list(e.markets).filter(m=>m.sportsMarketTypeV2==='SPORTS_MARKET_TYPE_MONEYLINE'&&/_team_full_game_winner$/.test(m.sportsMarketType));
    const [m]=markets,sides=list(m?.marketSides);
    if(markets.length!==1||m.status!=='MARKET_STATUS_OPEN'||m.closed||sides.length!==2||
      sides.filter(s=>s.long===true).length!==1||sides.some(s=>!s.team))return [];
    return [{slug:e.slug,m,sides,labels:sides.map(s=>[s.team.name,s.team.alias]),when:f=>Date.parse(e.startTime)===Date.parse(f.startsAt)}];
  });
}
function polyQuotes({c,sides},league){
  const bid=price(c.m.bestBidQuote?.value),ask=price(c.m.bestAskQuote?.value),rate=c.m.feeCoefficient;
  if(!book(bid,ask)||!(rate>=0&&rate<=.5))return null;
  const out={};
  // Buying the short side is the same as selling the long side at its bid.
  for(const side of ['away','home'])out[side]=quote(c.sides[sides[side]].long?ask:Math.round((1-bid)*1e6)/1e6,rate);
  return {...out,url:`https://polymarket.us/sports/${league}/${c.slug}`};
}
export function compare(a,b){
  const lead=Math.max(a.cost,b.cost)/Math.min(a.cost,b.cost)-1;
  return lead<evenWithin?'even':a.cost<b.cost?'kalshi':'polymarket';
}

const wait=ms=>new Promise(done=>setTimeout(done,ms));
async function read(get,url,pause=wait){
  for(let attempt=0;;attempt++){
    const r=await get(url,{headers:{Accept:'application/json'},redirect:'manual',signal:AbortSignal.timeout(timeout)});
    if(r.ok)return r.json();
    if(r.status!==429||attempt)throw new Error('upstream');
    await pause(1000);
  }
}
async function leagueGames(fixtures,[series,league],now,get,pause){
  const last=Math.max(...fixtures.map(f=>Date.parse(f.startsAt))),college=league==='cbb'||league==='cfb';
  const info=await read(get,`${kalshi}/series/${series}`,pause),markets=[],events=[];
  for(let i=0,cursor='';;i++){
    if(i===3)throw new Error('incomplete');
    const page=await read(get,`${kalshi}/markets?series_ticker=${series}&status=open&limit=1000${cursor?'&cursor='+encodeURIComponent(cursor):''}`,pause);
    markets.push(...list(page.markets));cursor=page.cursor;
    if(!cursor)break;
  }
  for(let i=0;;i++){
    if(i===5)throw new Error('incomplete');
    const page=list((await read(get,`${poly}${league}/events?limit=100&offset=${i*100}`,pause)).events);
    events.push(...page);
    // The catalog is ordered by start time.
    if(page.length<100||Date.parse(page.at(-1).startTime)>last)break;
  }
  const multiplier=info.series?.fee_multiplier;
  if(!/^quadratic/.test(info.series?.fee_type)||!(multiplier>=0&&multiplier<=5))throw new Error('fee');
  const k=bind(fixtures,kalshiCandidates(markets),college),p=bind(fixtures,polyCandidates(events),college),games={};
  for(const f of fixtures){
    if(!k.has(f.id)||!p.has(f.id))continue;
    const a=kalshiQuotes(k.get(f.id),.07*multiplier),b=polyQuotes(p.get(f.id),league);
    if(!a||!b)continue;
    const side=s=>({kalshi:a[s],polymarket:b[s],best:compare(a[s],b[s])});
    games[f.id]={startsAt:f.startsAt,checkedAt:new Date(now).toISOString(),away:side('away'),home:side('home'),links:{kalshi:a.url,polymarket:b.url}};
  }
  return games;
}
// A league that fails keeps its previous prices, still carrying their own time.
export async function collect(fixtures,now,get=fetch,previous={},pause=wait){
  const groups=new Map();
  for(const f of fixtures){
    const venue=leagues.get(f?.league);
    if(!venue||f.state!=='scheduled'||!(Date.parse(f.startsAt)>now))continue;
    if(!groups.has(venue[1]))groups.set(venue[1],{venue,rows:[]});
    groups.get(venue[1]).rows.push(f);
  }
  const games={};let failed=0;
  // One league at a time: Kalshi rate-limits parallel public reads.
  for(const {venue,rows} of groups.values()){
    try{Object.assign(games,await leagueGames(rows,venue,now,get,pause));}
    catch{
      failed++;
      for(const f of rows)if(previous[f.id]?.startsAt===f.startsAt)games[f.id]=previous[f.id];
    }
  }
  if(failed&&failed===groups.size)throw new Error('upstream');
  return games;
}

async function run(env,day,now,get,board){
  const show=row=>{
    if(!row?.checked)return reply(day,'unavailable');
    const games=Object.fromEntries(Object.entries(JSON.parse(row.payload)).filter(([,g])=>Date.parse(g.startsAt)>now&&now-Date.parse(g.checkedAt)<=maxStale));
    return reply(day,'ready',{games});
  };
  await env.DB.prepare(SCHEMA).run();
  await q(env,'INSERT OR IGNORE INTO desk_best_price(day) VALUES(?)',day).run();
  const saved=await q(env,'SELECT checked,payload FROM desk_best_price WHERE day=?',day).first();
  if(now-saved.checked<ttl)return show(saved);
  // One visitor refreshes; everyone else keeps the last dated comparison.
  const claim=await q(env,'UPDATE desk_best_price SET lease=? WHERE day=? AND lease<=? AND checked<=? RETURNING day',now+lease,day,now,now-ttl).first();
  if(!claim)return show(saved);
  try{
    const payload=JSON.stringify(await collect(list((await board(env.DB,day)).fixtures),now,get,JSON.parse(saved.payload)));
    await q(env,'UPDATE desk_best_price SET checked=?,lease=0,payload=? WHERE day=?',now,payload,day).run();
    return show({checked:now,payload});
  }catch{return show(saved);} // The lease expires before the next attempt.
}
export function bestPriceRoute(request,env,board,now=Date.now(),get=fetch){
  const u=new URL(request.url);
  if(u.pathname!==route)return;
  if(request.method!=='GET')return new Response(null,{status:405});
  const day=u.searchParams.get('day'),today=pacific(now),last=pacific(now+2*86400000);
  if(!/^\d{4}-\d\d-\d\d$/.test(day??'')||day<today||day>last||[...u.searchParams].length!==1)return reply(null,'unavailable',{},400);
  if(!env.DB||env.DESK_BEST_PRICE_DATA_RIGHTS!=='1')return reply(day,'unavailable');
  return run(env,day,now,get,board).catch(()=>reply(day,'unavailable',{},503));
}
