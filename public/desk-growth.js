// Public episode signup and clean sharing links. Only a validated show date can be shared from a query.
(() => {
  'use strict';
  const box=document.querySelector('[data-desk-growth="home"], [data-desk-growth="episode"]');
  if(!box)return;
  const home=box.dataset.deskGrowth==='home', library=location.pathname.replace(/\.html$/,'')==='/episodes';
  box.classList.add('desk-invite');
  box.innerHTML=`<div class="invite-copy">
    <h2>Who called it?</h2>
    <p>Five AI Anchors make their picks before the game. Check the results after the final.</p>
    <div class="invite-links"><button type="button" data-desk-share>Copy link</button>
    <a href="${library?'/#track-record':'/episodes'}">${library?'Track record':'All episodes'}</a></div>
    <span role="status" class="invite-result"></span>
    <input class="invite-url" aria-label="Link to copy" readonly hidden>
  </div>`+(home?'':`<form action="/api/subscribe" method="post" aria-describedby="invite-note">
    <label for="invite-email">New episode waitlist</label>
    <input type="hidden" name="preference" value="all">
    <div hidden><label>Leave empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
    <div class="invite-fields"><input id="invite-email" aria-describedby="invite-note invite-status" type="email" name="email" placeholder="you@example.com" maxlength="254" required autocomplete="email">
    <button type="submit">Join waitlist</button></div>
    <p id="invite-note">We’ll save your request. Email alerts haven’t launched yet.</p>
    <p id="invite-status" role="status" aria-atomic="true" class="invite-result"></p>
  </form>`);
  const share=box.querySelector('[data-desk-share]'), manual=box.querySelector('.invite-url'), notice=box.querySelector('[role="status"]');
  const destination=()=>{
    const candidate=home?document.querySelector('#daily-feature-copy a.daily-game-link')?.href:document.querySelector('link[rel="canonical"]')?.href;
    const url=new URL(candidate||'/',location.href);
    if(home&&url.origin===location.origin&&url.pathname==='/morning-picks'){
      const day=url.searchParams.get('day');
      if(/^\d{4}-\d\d-\d\d$/.test(day))return 'https://watchthedesk.com/morning-picks?day='+day;
    }
    return 'https://watchthedesk.com'+([location.hostname,'watchthedesk.com'].includes(url.hostname)&&/^\/[a-z0-9-]*$/.test(url.pathname)?url.pathname:'/');
  };
  const label=()=>{share.textContent=library?'Share archive':home&&destination().endsWith('/')?'Share board':'Share episode';};
  label();
  const feature=document.getElementById('daily-feature-copy');
  if(feature)new MutationObserver(()=>{notice.textContent='';manual.hidden=true;label();}).observe(feature,{childList:true});
  share.addEventListener('click',async()=>{
    const url=destination();
    notice.textContent='';manual.hidden=true;
    if(navigator.share){
      try{await navigator.share({title:'The Desk',url});return;}catch(err){if(err.name==='AbortError')return;}
    }
    try{await navigator.clipboard.writeText(url);notice.textContent='Link copied.';}
    catch{manual.value=url;manual.hidden=false;manual.focus();manual.select();notice.textContent='Copy this link to share.';}
  });
  if(home){
    const controls=box.querySelector('.invite-copy');
    controls.querySelector('h2').remove();
    controls.querySelector('p').remove();
    controls.querySelector('a').remove();
    function placeShare(){
      const tools=feature?.querySelector('.feature-actions');
      if(tools)tools.append(controls);
      else controls.remove();
    }
    placeShare();
    if(feature)new MutationObserver(placeShare).observe(feature,{childList:true});
    window.deskClarity?.placeSignup();
    return;
  }
})();
