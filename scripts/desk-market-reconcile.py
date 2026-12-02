import argparse
import concurrent.futures,datetime,decimal,json,pathlib,re,subprocess,urllib.parse
parser=argparse.ArgumentParser(description='Generate a review-only market coverage report from captured official schedules and Polymarket US event payloads.')
parser.add_argument('--captures',required=True,type=pathlib.Path,help='Folder containing event responses, optional BBO responses, and reusable price history cache')
parser.add_argument('--fixtures',required=True,type=pathlib.Path,help='Canonical fixture array exported as JSON')
parser.add_argument('--existing',type=pathlib.Path,help='Optional JSON map of previously verified snapshots')
parser.add_argument('--output',required=True,type=pathlib.Path,help='Write candidate JSON here; does not modify or publish the site')
parser.add_argument('--day',required=True,action='append',help='Pacific slate date YYYY-MM-DD. Repeat for more than one day.')
args=parser.parse_args()
D=args.captures
F=json.loads(args.fixtures.read_text())
base=json.loads(args.existing.read_text()) if args.existing else {}
days={datetime.date.fromisoformat(d).isoformat() for d in args.day}
if not D.is_dir() or not days:
 parser.error('Pass a capture directory and valid date(s).')
ALIAS={
'nba':dict(NY='NYK',GS='GSW',PHO='PHX',NO='NOP',SA='SAS'),
'nfl':dict(ARI='ARZ'),
'nhl':dict(MON='MTL',NAS='NSH',TB='TBL',WAS='WSH',SJ='SJS',NJ='NJD',VEG='VGK',LA='LAK'),
'cbb':dict(CENCON='CCONN',NDAK='NODAK',GB='GRNBAY',TENST='TENNST',OKST='OKLAST',UWG='WGA',SCUP='SCUPS',BING='BINGHA',FAIRDK='FDU',FLAM='FLAM',KENEST='KENSAW',JAC='LINWOD',MSRST='MOST',MONST='MONTST',SDAK='SODAK',ARZST='AZST',SEMST='SEMO',MURST='MURRAY',WILL='WILL',HOUBAP='HOUCHR',FLATL='FAU',NTX='NOTEX',WYOM='WYO',FLGC='FGCU',NO='UNO',GRMBST='GRAMB',SOUMIS='SMISS',HAMP='HAMPTN',AMERCN='AMER',HOWRD='HOWARD',CHAR='COFC',IUPUI='IUINDY',LEMYN='LEMOYN',LAFAY='LAFAYE',OHIOST='OHST',MDES='UMES',MHST='MOREST',ETNST='ETSU',NDKST='NDST',NHAMP='UNH',HOLY='HOLYCR',NICHLS='NICHST',SACRED='SACHRT',NORFST='NORFLK',QUEEN='QUEENS',QUIN='QUINN',SDKST='SDAKST',FREST='FRESNO',SFL='USF',TARL='TARLET',TXS='TXSOU',UTAHST='UTST',NMX='NMEX',VERM='VERMNT',HOFST='HOFSTR',WBD='MILWKE',OREGST='OREST',CHARLT='CHAR',WM='WMMRY',JMAD='JMU',USI='SIND',NCG='UNCG',VAMIL='VMI',SEA='SEATTL',BOSCOL='BC',GA='UGA',BELM='BELMNT',WKENT='WKY',STMRY='STMARY',COLMB='COLUMB',ORE='OREGN',FL='FLA',TX='TEXAS',LOU='LOUIS',DEN='DENVER',AIRF='AIRFOR',SELOU='SELA',GEOWS='GWASH',SFAUS='SFA',CLMSN='CLEM',AUBRN='AUB')}
# Team aliases are league-specific. Require an exact order unless the particular
# neutral fixture's reversed listing has been independently verified.
def norm(v):return re.sub('[^A-Z0-9]','',v.upper())
def code(l,s):return ALIAS[l].get(norm(s),norm(s))
def identity(c,n,t,l):
 return norm(c)==code(l,t['abbreviation']) or (bool(t.get('name')) and norm(n)==norm(t['name']))
def ts(x):return datetime.datetime.fromisoformat(x.replace('Z','+00:00'))
def iso(x):return x.isoformat(timespec='milliseconds').replace('+00:00','Z')
def filetime(p):return datetime.datetime.fromtimestamp(p.stat().st_mtime,datetime.timezone.utc)
def now():return datetime.datetime.now(datetime.timezone.utc)
def parse(p):return json.loads(p.read_text())
def dl(url,p):
 if p.exists() and p.stat().st_size:return parse(p)
 r=json.loads(subprocess.check_output(['curl','-fsSL','--max-time','15',url],stderr=subprocess.DEVNULL))
 p.write_text(json.dumps(r));return r
def USD(o):
 if (o or {}).get('currency')!='USD':return None
 try:
  v=decimal.Decimal(o['value'])
  return v if 0<v<1 else None
 except (decimal.InvalidOperation,KeyError,ValueError):return None
def mark(v,f):
 return (f['away'] if v>decimal.Decimal('.5') else f['home'] if v<decimal.Decimal('.5') else None,float((max(v,1-v)*100).quantize(decimal.Decimal('.1'),rounding=decimal.ROUND_HALF_UP)))
def snapshot(mid,t,f):
 name,cents=mark(mid,f)
 return dict(team=name,cents=cents,observedAt=iso(t))
def candidates():
 result={}
 for p in sorted(D.glob('*.json')):
  if not re.fullmatch(r'(nba|nhl|nfl|cbb)-[a-z0-9-]+-\d{4}-\d{2}-\d{2}(\.(manual|search))?\.json',p.name):continue
  d=parse(p).get('event',{});slug=d.get('slug','');start=d.get('startTime','')
  if not start or not slug or slug[-10:] not in days:continue
  l=slug.split('-')[0]
  league=dict(nba='NBA',nhl='NHL',nfl='NFL',cbb='NCAA men’s basketball')[l]
  ms=[m for m in d['markets'] if m.get('marketType')=='moneyline' and m.get('sportsMarketType','').endswith('_team_full_game_winner') and m.get('gameStartTime') and ts(m['gameStartTime'])==ts(start)]
  if len(ms)!=1:continue
  m=ms[0]; sides=m.get('marketSides',[])
  a=[x['team'] for x in sides if x.get('long') is True and x.get('team',{}).get('ordering')=='away']
  h=[x['team'] for x in sides if x.get('long') is False and x.get('team',{}).get('ordering')=='home']
  if len(a)!=1 or len(h)!=1 or len(sides)!=2:continue
  ms=[f for f in F if f['league']==league and ts(f['startsAt'])==ts(start) and identity(f['awayCode'],f['away'],a[0],l) and identity(f['homeCode'],f['home'],h[0],l)]
  if len(ms)!=1:continue
  f=ms[0]
  if f['id'] in base and base[f['id']]['market']!=m['slug']:raise ValueError('Base contract mismatch: '+f['id'])
  if f['id'] in result and result[f['id']][2]['slug']!=m['slug']:raise ValueError('Conflicting contracts: '+f['id'])
  if f['id'] not in result or filetime(p)>filetime(result[f['id']][3]):result[f['id']]=(f,d,m,p)
 return result
C=candidates()
def fetch(k):
 f,d,m,p=C[k];start=ts(f['startsAt']);slug=d['slug'];l=slug.split('-')[0]
 keys=dict(away=f['awayCode'],home=f['homeCode'],startsAt=f['startsAt'],path='/sports/'+l+'/'+slug,market=m['slug'],awayName=f['away'],homeName=f['home'])
 if start<=now():
  limit=min(start,ts(d['liveStartTime'])) if d.get('liveStartTime') else start
  end=int(limit.timestamp())-1
  api='https://gateway.polymarket.us/v1/price-history?'+urllib.parse.urlencode({'symbol':m['slug'],'timestamp.startTimestamp':end-1800,'timestamp.endTimestamp':end,'fidelity':1})
  try:
   raw=dl(api,D/(slug+'-history.json')).get('history',[])
   for x in sorted(raw,key=lambda x:int(x['timestamp']),reverse=True):
    t=int(x['timestamp'])
    if not end-1800<=t<=end:continue
    a,b=decimal.Decimal(str(x['longPrice'])),decimal.Decimal(str(x['shortPrice']))
    if not 0<a<1 or not 0<b<1 or not 1<=a+b<=decimal.Decimal('1.20'):continue
    tick=datetime.datetime.fromtimestamp(t,datetime.timezone.utc)
    # Refuse conflicting observations carrying the same timestamp.
    at=[z for z in raw if int(z['timestamp'])==t]
    if len({(decimal.Decimal(str(z['longPrice'])),decimal.Decimal(str(z['shortPrice']))) for z in at})!=1:return k,None,None
    return k,'history',dict(**keys,**snapshot((a+1-b)/2,tick,f))
  except Exception as exc: print('history unavailable',slug,repr(exc))
  return k,None,None
 if k in base:return k,None,None
 if not d.get('active') or d.get('closed') or not m.get('active') or m.get('closed'):return k,None,None
 checked=filetime(p)
 if checked>=start:return k,None,None
 b,a=USD(m.get('bestBidQuote')),USD(m.get('bestAskQuote'))
 v=(a+b)/2 if a and b and b<=a and a-b<=decimal.Decimal('.20') else None
 bp=D/(slug+'-bbo.json')
 if bp.exists() and filetime(bp)<start:
  q=parse(bp).get('marketData',{})
  if q.get('marketSlug')==m['slug'] and q.get('state')=='MARKET_STATE_OPEN' and USD(q.get('currentPx')):
   checked=filetime(bp);v=USD(q['currentPx'])
 result=snapshot(v,checked,f) if v else dict(team=None,cents=None,observedAt=iso(checked))
 return k,'market',dict(**keys,**result)
print('exact matches',len(C),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool: records=dict((k,(t,r)) for k,t,r in pool.map(fetch,C))
more={k:r for k,(t,r) in records.items() if t=='market'}
archive={k:r for k,(t,r) in records.items() if t=='history'}
for k,d in base.items():
 if k not in archive and d.get('cents') is not None and ts(d['observedAt'])<ts(d['startsAt']):archive[k]=d
print('add live',len(more),[(r['market'],r['cents']) for r in more.values()]);print('history',len(archive),'new history only',len(set(archive)-set(base)))
args.output.write_text(json.dumps(dict(more=more,archive=archive),indent=2,ensure_ascii=False))
