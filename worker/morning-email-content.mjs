const ORIGIN='https://watchthedesk.com';
const ZONE='America/Los_Angeles';
const ANCHORS={dot:'Dot',grok:'Grok',muse:'Muse',claude:'Claude',neon:'Neon'};
const keys=Object.keys(ANCHORS);
const html=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const SITE_PAGE=/^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\.html)?$/;
const SITE_VIDEO=/^\/video\/[a-z0-9.-]+\.mp4$/;
const SITE_POSTER=/^\/video\/[a-z0-9.-]+\.(?:webp|jpg|png)$/;
// Freeze a small exact first-party poster with the edition, not a URL fetched on every retry.
const HERO_ID='desk-episode-hero';
const HERO_LIMIT=64*1024;
const HERO_TYPES={jpg:'image/jpeg',png:'image/png',webp:'image/webp'};
function imageMagic(a,ext){
 if(ext==='jpg')return a[0]===255&&a[1]===216&&a[2]===255&&a.at(-2)===255&&a.at(-1)===217;
 if(ext==='png')return [137,80,78,71,13,10,26,10].every((b,i)=>a[i]===b)&&a.length>=45&&a.slice(-8,-4).join(',')==='73,69,78,68';
 return a.length>=20&&a.slice(0,4).join(',')==='82,73,70,70'&&a.slice(8,12).join(',')==='87,69,66,80'&&new DataView(a.buffer,a.byteOffset,a.byteLength).getUint32(4,true)===a.length-8;
}
async function loadHero(path,get){
 const ext=path.split('.').at(-1),type=HERO_TYPES[ext];
 const r=await get(ORIGIN+path,{headers:{Accept:type,'Cache-Control':'no-cache'},redirect:'error',signal:AbortSignal.timeout(5000)});
 if(!r.ok||r.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!==type||!r.body||Number(r.headers.get('content-length'))>HERO_LIMIT)return null;
 const reader=r.body.getReader(),bytes=new Uint8Array(HERO_LIMIT);let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;
  if(size+value.byteLength>HERO_LIMIT){void reader.cancel().catch(()=>{});return null;}
  bytes.set(value,size);size+=value.byteLength;
 }}finally{reader.releaseLock();}
 if(!imageMagic(bytes.subarray(0,size),ext))return null;
 let binary='';for(let i=0;i<size;i+=4096)binary+=String.fromCharCode(...bytes.subarray(i,Math.min(size,i+4096)));
 return {ext,base64:btoa(binary)};
}
const FIXTURE=/^[a-z0-9-]{3,110}$/;
const safeString=(x,n)=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=n&&!/[\u0000-\u001f\u007f]/.test(x);
export function morningClock(now){
  const p=Object.fromEntries(fmt.formatToParts(now).map(x=>[x.type,x.value]));
  return {day:`${p.year}-${p.month}-${p.day}`,minute:Number(p.hour)*60+Number(p.minute)};
}
export function morningPayload(editions,picks,now){
  const {day}=morningClock(now);
  if(editions?.schemaVersion!==1||picks?.schemaVersion!==1||!Array.isArray(editions.episodes)||!Array.isArray(picks.days))return null;
  const byDay=editions.episodes.filter(x=>x?.day===day),slates=picks.days.filter(x=>x?.day===day);
  if(byDay.length!==1||slates.length!==1||!Array.isArray(slates[0].games))return null;
  const e=byDay[0],slate=slates[0],start=Date.parse(e.startsAt),visible=Date.parse(e.visibleFrom);
  if(!FIXTURE.test(e.fixture??'')||!SITE_PAGE.test(e.page??'')||!SITE_VIDEO.test(e.mp4??'')||!SITE_POSTER.test(e.poster??'')||
    slate.episode!==e.page.slice(1).replace(/\.html$/,'')||!safeString(e.title,140)||!Number.isFinite(visible)||visible>now||
    !(start>now)||morningClock(start).day!==day)return null;
  const rows=slate.games.filter(x=>x?.id===e.fixture);
  if(rows.length!==1)return null;
  const g=rows[0];
  if(!safeString(g.away,100)||!safeString(g.home,100)||g.away===g.home||!Array.isArray(g.picks))return null;
  const picksForEpisode=[];
  for(const id of keys){
    const matches=g.picks.filter(p=>p?.anchor===id);
    if(matches.length!==1)return null;
    const p=matches[0].forecast,received=Date.parse(p?.receivedAt);
    if(![g.home,g.away].includes(p?.team)||!(received<=now)||received>=start||now-received>72*3600000)return null;
    const withScore=Number.isInteger(p.awayScore)&&Number.isInteger(p.homeScore)&&p.awayScore>=0&&p.homeScore>=0&&p.awayScore<=250&&p.homeScore<=250;
    if(withScore&&(p.awayScore===p.homeScore||p.team!==(p.awayScore>p.homeScore?g.away:g.home)))return null;
    picksForEpisode.push({anchor:ANCHORS[id],team:p.team,...(withScore?{awayScore:p.awayScore,homeScore:p.homeScore}:{})});
  }
  const otherGames=new Set(slate.games.filter(x=>x?.id!==e.fixture&&typeof x?.id==='string'&&FIXTURE.test(x.id)).map(x=>x.id)).size;
  return {day,fixture:e.fixture,startsAt:new Date(start).toISOString(),title:e.title,page:e.page,mp4:e.mp4,poster:e.poster,away:g.away,home:g.home,picks:picksForEpisode,otherGames};
}
async function boundedJson(path,get,limit){
  const r=await get(ORIGIN+path,{headers:{Accept:'application/json','Cache-Control':'no-cache'},redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!r.ok||!r.headers.get('content-type')?.includes('application/json')||!r.body)return null;
  const reader=r.body.getReader(),decoder=new TextDecoder('utf8',{fatal:true});let size=0,body='';
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){void reader.cancel().catch(()=>{});return null;}body+=decoder.decode(value,{stream:true});}
    return JSON.parse(body+decoder.decode());}finally{reader.releaseLock();}
}
export async function loadMorningPayload(now,get=fetch){
  try{
    const [e,p]=await Promise.all([boundedJson('/desk-email-editions-v1.json',get,65536),boundedJson('/desk-terminal-picks-v1.json',get,3000000)]);
    const payload=morningPayload(e,p,now);
    if(!payload)return null;
    const headers={method:'HEAD',redirect:'error',signal:AbortSignal.timeout(5000)};
    const [page,media,poster]=await Promise.all([get(ORIGIN+payload.page,headers),get(ORIGIN+payload.mp4,headers),loadHero(payload.poster,get)]);
    if(!page.ok||!page.headers.get('content-type')?.includes('text/html')||
      !media.ok||!media.headers.get('content-type')?.includes('video/mp4')||
      !poster)return null;
    return {...payload,heroImage:poster};
  }catch{return null;}
}
const cls={panel:'padding:28px;background:#161a23;color:#f5f6f8;font-family:Arial,sans-serif;',text:'margin:0 0 18px;font-size:16px;line-height:1.52;',link:'color:#cdfd7d;',heading:'margin:0 0 14px;font-size:30px;line-height:1.12;color:#fff;'};
const para=x=>`<p style="${cls.text}">${x}</p>`;
const link=(url,label)=>`<a href="${html(url)}" style="${cls.link}">${html(label)}</a>`;
const heading=x=>`<h1 style="${cls.heading}">${html(x)}</h1>`;
const button=(url,label)=>`<table role="presentation" cellspacing="0" cellpadding="0" style="margin:20px 0"><tr><td bgcolor="#cdfd7d" style="border-radius:5px"><a href="${html(url)}" style="display:inline-block;padding:14px 20px;color:#141a19;font:bold 15px Arial,sans-serif;text-decoration:none">${html(label)}</a></td></tr></table>`;
function shell(kicker,body,footer,preheader){
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"></head><body style="margin:0;background:#0d0f15;"><div style="display:none;max-height:0;overflow:hidden;">${html(preheader)}</div><table width="100%" cellspacing="0" cellpadding="0" role="presentation" bgcolor="#0d0f15"><tr><td align="center" style="padding:20px 10px"><table width="100%" cellspacing="0" cellpadding="0" role="presentation" style="max-width:580px;text-align:left"><tr><td bgcolor="#161a23" style="${cls.panel}"><p style="margin:0 0 8px;font-size:25px;font-weight:800;letter-spacing:-.7px">THE DESK<span style="color:#cdfd7d">.</span></p><p style="margin:0 0 26px;color:#cdfd7d;font:bold 11px Arial,sans-serif;letter-spacing:2px">${html(kicker)}</p>${body}<div style="border-top:1px solid #505767;margin-top:25px;padding-top:17px;font:13px/1.5 Arial,sans-serif;color:#bbc2cf">${footer}</div></td></tr></table></td></tr></table></body></html>`;
}
export function renderMorningConfirmation(confirm,addr){
 const subject='Confirm your seat at The Desk';
 const description='Confirm to get the 7 a.m. Pacific morning edition: the featured episode and the five Anchors’ picks for that game. On days when the show or picks aren’t ready, we’ll skip the email.';
 return {subject,text:`You’re one click from The Desk.\n\n${description}\n\nConfirm email: ${confirm}\n\nIf you didn’t sign up, ignore this email.\n\nThe Desk\n${addr}`,
  html:shell('MORNING EDITION / EMAIL SIGNUP',heading('You’re one click from The Desk.')+para(html(description))+button(confirm,'Confirm my email'),`If you didn’t sign up, ignore this email.<br>The Desk<br>${html(addr)}`,'Confirm your email to get the featured episode and the Anchors’ picks.')};
}
export function renderMorningEdition(edition,stop,addr){
 const {title,away,home,picks}=edition,watch=ORIGIN+edition.page,headingText=away+' at '+home;
 const subject='The Desk this morning: '+headingText;
 const gamesUrl=ORIGIN+'/#games-view',other=Number.isSafeInteger(edition.otherGames)&&edition.otherGames>0?
   'See '+edition.otherGames+' other '+(edition.otherGames===1?'game':'games'):null;
 const image=edition.heroImage;
 const embed=SITE_POSTER.test(edition.poster??'')&&Object.hasOwn(HERO_TYPES,image?.ext)&&edition.poster.endsWith('.'+image.ext)&&typeof image.base64==='string'&&image.base64.length>0&&image.base64.length<=Math.ceil(HERO_LIMIT/3)*4&&/^[A-Za-z0-9+/]+={0,2}$/.test(image.base64);
 const hero=embed?
  `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 20px"><tr><td bgcolor="#202735"><a href="${html(watch)}" style="display:block;color:#cdfd7d;text-decoration:none"><img src="cid:${HERO_ID}" width="524" alt="${html('Play the full episode: '+headingText)}" style="display:block;width:100%;max-width:524px;height:auto;border:0;color:#cdfd7d;font:bold 16px Arial,sans-serif"></a></td></tr></table>`:'';
 const rows=picks.map(p=>`${p.anchor}: ${p.team}${Number.isInteger(p.awayScore)?` (away ${p.awayScore}, home ${p.homeScore})`:''}`);
 const trs=picks.map(p=>`<tr><td style="padding:9px 0;border-bottom:1px solid #3b4250;color:#dbe1eb;font:15px Arial,sans-serif">${html(p.anchor)}</td><td style="padding:9px 0;border-bottom:1px solid #3b4250;text-align:right;color:#f5f6f8;font:bold 15px Arial,sans-serif">${html(p.team)}${Number.isInteger(p.awayScore)?` <span style="font-weight:400;color:#bbc2cf">· ${p.awayScore}–${p.homeScore}</span>`:''}</td></tr>`).join('');
 const body=hero+heading(headingText)+para(html(title))+button(watch,'Watch the full episode')+`<h2 style="font-size:20px;color:#fff;margin:24px 0 0">The five picks</h2><p style="color:#bbc2cf;font-size:13px;margin:4px 0">Projected scores, when available, are away–home.</p><table width="100%" role="presentation" cellspacing="0" cellpadding="0">${trs}</table>`+(other?button(gamesUrl,other):'');
 return {subject,text:`${edition.day} | The Desk\n${headingText}\n\nWatch the full episode: ${watch}\n\nThe five picks\n${rows.join('\n')}${other?'\n\n'+other+': '+gamesUrl:''}\n\nThese are predictions, not guarantees.\nUnsubscribe: ${stop}\n\nThe Desk\n${addr}`,
  html:shell(edition.day+' / MORNING EDITION',body,`These are predictions, not guarantees.<br>${link(stop,'Unsubscribe')}<br>The Desk<br>${html(addr)}`,'Watch the featured game episode and see how all five Anchors picked it.'),
  ...(embed?{attachments:[{filename:'desk-episode-hero.'+image.ext,content:image.base64,content_type:HERO_TYPES[image.ext],content_id:HERO_ID}]}:{}),
  headers:{'List-Unsubscribe':`<${stop}>`,'List-Unsubscribe-Post':'List-Unsubscribe=One-Click'}};
}
