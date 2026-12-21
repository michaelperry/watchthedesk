// First-party measurement for public pages. No cookies or persistent device identifier.
(() => {
  'use strict';
  const store='desk-growth-v1', qaKey='desk-growth-qa', idle=30*60*1000;
  if (window.deskMetrics || !['watchthedesk.com','www.watchthedesk.com'].includes(location.hostname)) return;
  const params=new URLSearchParams(location.search);
  // The original December playbook used a watch-page URL. Only upgrade
  // its four exact public placements. Other episode traffic stays on the video.
  if(/^\/lakers-wolves-dec16(?:\.html)?\/?$/.test(location.pathname)&&params.get('utm_campaign')==='split01'&&
     !['report','token','invite','t','delivery','scenario'].some(k=>params.has(k))){
    const placement={'x/hook_a':'x-a','instagram/hook_b':'ig-b','x/result':'x-final','instagram/result':'ig-final'}[
      params.get('utm_source')+'/'+params.get('utm_content')];
    if(placement){
      const staff=['desk_qa','desk_pilot_qa','qa'].some(k=>params.get(k)==='1');
      location.replace('/r/lal-min-'+placement+(staff?'?desk_qa=1':''));
      return;
    }
  }
  let qa=['desk_qa','desk_pilot_qa','qa'].some(k=>params.get(k)==='1');
  try {
    if(qa)sessionStorage.setItem(qaKey,'1');
    qa=qa||sessionStorage.getItem(qaKey)==='1';
  }catch{}
  const excluded=()=>qa||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||navigator.webdriver||
    /(?:^\/(?:api|email|admin|account)(?:\/|$))/.test(location.pathname)||
    ['report','token','invite','t','delivery','scenario'].some(k=>new URLSearchParams(location.search).has(k));
  if(excluded()||!window.crypto?.randomUUID||!window.fetch)return;
  const sourceMap=new Map(Object.entries({x:'x',twitter:'x',ig:'instagram',instagram:'instagram',tiktok:'tiktok',youtube:'youtube',
    reddit:'reddit',facebook:'facebook',fb:'facebook',bluesky:'bluesky',threads:'threads',partner:'partner',newsletter:'email',email:'email',google:'search',bing:'search'}));
  const publicLabels=new Set(['','other','lakers_wolves_1216','nba_picks_1215','houston_bama_1208','pregame_split','story_link',
    'split01','hook_a','hook_b','story_a','story_b','video_a','video_b','profile_link','newsletter','story','profile','bio','bio_link','reel','result','pregame','recap','clip','split','launch','evergreen','pinned','share','organic']);
  const raw=k=>(params.get('utm_'+k)||'').trim().toLowerCase();
  const medium=['','organic_social','social','organic','referral','email','cpc','paid_social','video'].includes(raw('medium'))?raw('medium'):'other';
  function source(){
    const tag=raw('source');
    if(tag)return sourceMap.get(tag)||(medium==='referral'?'partner':'other');
    let host;
    try{host=new URL(document.referrer).hostname;}catch{return 'direct';}
    if(host===location.hostname)return 'direct';
    if(/(^|\.)(google\.[a-z.]{2,8}|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(host))return 'search';
    if(/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(host))return 'x';
    if(/(^|\.)(bsky\.app|bsky\.social)$/.test(host))return 'bluesky';
    return host.match(/(?:^|\.)(instagram|youtube|reddit|tiktok|facebook|threads)\.(?:com|net)$/)?.[1]||'other';
  }
  function page(){
    const slug=location.pathname.replace(/^\/|\/$/g,'').replace(/\.html$/,'');
    if(slug==='trades')return 'simulator';
    if(slug==='episodes')return 'episodes';
    if(['dallas-denver','dallas-denver-one-minute','dallas-denver-full'].includes(slug))return 'dallas-denver';
    if(slug==='packers-rams')return 'packers-rams-nov25';
    if(slug&&slug!=='index')return /^(?:[a-z0-9]{1,16}-){1,6}(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\d\d(?:-full|-reel)?$/.test(slug)&&slug.length<=72?slug:'other';
    const h=location.hash.slice(1);
    if(/^game\/(?:00\d{8}|(?:nhl|nfl|ncaam|ncaaf|nba|ufc)-[a-z0-9-]{1,55})$/.test(h))return h;
    if(h.startsWith('game/'))return 'game';
    if(['games','games-panel','board','picks'].includes(h))return 'games';
    if(['simulator','bets','game-room'].includes(h))return 'simulator';
    if(['daily-dog','the-lock','locked-pick'].includes(h))return 'daily-dog';
    if(h==='scoreboard'||h.startsWith('track-record'))return 'track-record';
    if(['archive','desk-archive'].includes(h))return 'archive';
    return h==='subscribe'?'subscribe':'home';
  }
  // Only known creative names go over the wire verbatim. Other short campaign
  // labels use a reproducible digest. Ignore links, addresses and token-like data.
  async function label(value){
    if(publicLabels.has(value))return value;
    if(!/^[a-z][a-z0-9_-]{0,39}$/.test(value)||/\d{7}|[a-z0-9]{20}/.test(value))return 'other';
    try{
      const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('desk-campaign-v1/'+value));
      return 'h_'+Array.from(new Uint8Array(digest).slice(0,8),x=>x.toString(16).padStart(2,'0')).join('');
    }catch{return 'other';}
  }
  const sent=new Set(),pending=new Set();
  let session=null;
  try{session=JSON.parse(sessionStorage.getItem(store));}catch{}
  const safeName=value=>publicLabels.has(value)||/^h_[0-9a-f]{16}$/.test(value);
  if(session&&(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(session.visit)||
     !safeName(session.campaign)||!safeName(session.content)||
     ![...sourceMap.values(),'other','direct'].includes(session.source)||
     !['','organic_social','social','organic','referral','email','cpc','paid_social','video','other'].includes(session.medium)||
     !/^(?:game\/)?[a-z0-9-]{1,72}$/.test(session.landing)))session=null;
  const campaign=raw('campaign'),content=raw('content');
  // A different tagged arrival is a new touch. Never graft the new creative
  // onto a prior direct visit. Ordinary in-site navigation keeps the first touch.
  const incoming=Boolean(raw('source')||campaign||content||raw('medium'));
  const known=value=>publicLabels.has(value)?value:null;
  if(session&&incoming&&(
    session.source!==source()||session.medium!==medium||
    (known(campaign)!==null&&session.campaign!==campaign)||
    (known(content)!==null&&session.content!==content)||
    (campaign==='split01'&&session.landing!==page()&&page().startsWith('game/'))
  ))session=null;
  let initial=true;
  function context(){
    const now=Date.now(), current=page();
    if(!session?.visit||!Number.isFinite(session.touched)||now-session.touched>=idle||now<session.touched){
      session={visit:crypto.randomUUID(),landing:current,source:initial?source():'direct',medium:initial?medium:'',
        campaign:initial?(known(campaign)??''):'',content:initial?(known(content)??''):''};
      sent.clear();pending.clear();
    }
    session.touched=now;
    try{sessionStorage.setItem(store,JSON.stringify(session));}catch{}
    const {visit,landing,source:src,medium:med,campaign:cmp,content:ctr}=session;
    return {visit,landing,page:current,source:src,medium:med,campaign:cmp,content:ctr};
  }
  const fresh=!session||!Number.isFinite(session.touched)||Date.now()-session.touched>=idle||Date.now()<session.touched;
  const init=context();initial=false;
  const ready=Promise.all([label(campaign),label(content)]).then(([a,b])=>{
    if(fresh&&init.visit===session.visit){session.campaign=a;session.content=b;context();}
  });
  function emit(event,scope=''){
    if(excluded())return;
    const previous=[session.visit,event,page(),scope].join('|');
    if(Date.now()-session.touched<idle&&(sent.has(previous)||pending.has(previous)))return;
    const d=context(),key=[d.visit,event,d.page,scope].join('|');
    if(d.visit!==previous.split('|')[0]&&event!=='page_view')emit('page_view');
    if(sent.has(key)||pending.has(key))return;
    pending.add(key);
    void ready.then(async()=>{
      if(d.visit===session.visit){d.campaign=session.campaign;d.content=session.content;}
      const body=JSON.stringify({...d,event,scope});
      for(let attempt=0;attempt<2;attempt++){
        try {
          const result=await fetch('/api/desk-growth',{method:'POST',mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer',
            headers:{'Content-Type':'application/json'},body,keepalive:true});
          if(result.ok){sent.add(key);break;}
          if(result.status<500)break;
        }catch{}
        if(!attempt)await new Promise(done=>setTimeout(done,650));
      }
    }).catch(()=>{}).finally(()=>pending.delete(key));
  }
  window.deskMetrics=Object.freeze({
    signupHeaders(){try{return excluded()?{}:{'X-Desk-Metrics':JSON.stringify(context())};}catch{return {};}},
    share(){emit('share_intent');}
  });
  function view(){if(!document.hidden)emit('page_view');}
  window.addEventListener('hashchange',view);
  window.addEventListener('popstate',view);
  window.addEventListener('pageshow',view);
  document.addEventListener('visibilitychange',view);
  view();
  document.addEventListener('submit',e=>{
    if(e.target?.getAttribute?.('action')!=='/api/subscribe')return;
    emit('signup_attempt',e.target.elements?.preference?.value==='next'?'next':'all');
  },true);
  document.addEventListener('click',e=>{if(e.target?.closest?.('[data-desk-share]'))emit('share_intent');},true);
  const playback=new WeakMap();
  document.addEventListener('timeupdate',e=>{
    const video=e.target;
    if(video?.tagName!=='VIDEO'||document.hidden||!video.played)return;
    const prior=playback.get(video);
    if(prior===location.hash&&Date.now()-session.touched<idle)return;
    let played=0;
    for(let i=0;i<video.played.length;i++)played+=video.played.end(i)-video.played.start(i);
    if(played>=0.25)emit('video_start');
    if(Number.isFinite(video.duration)&&video.duration>0&&played>=video.duration/2){
      emit('video_half');
      playback.set(video,location.hash);
    }
  },true);
  if(!window.IntersectionObserver)return;
  const io=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting&&entry.intersectionRatio>=0.5&&!document.hidden)emit('cta_view');
  },{threshold:0.5});
  const observe=root=>{
    if(root.matches?.('[data-desk-growth]'))io.observe(root);
    root.querySelectorAll?.('[data-desk-growth]').forEach(el=>io.observe(el));
  };
  observe(document);
  if(window.MutationObserver)new MutationObserver(records=>{
    for(const rec of records)for(const n of rec.addedNodes)if(n.nodeType===1)observe(n);
  }).observe(document.documentElement,{childList:true,subtree:true});
})();

