// Move the existing signup panel into the dialog and restore its place on close.
(()=>{
 'use strict';
 const opener=document.querySelector('.desk-email-link[data-subscribe-reset]'),
   panel=document.getElementById('subscribe'),dialog=document.getElementById('episode-waitlist'),
   field=document.getElementById('subscribe-email'),close=dialog?.querySelector('button');
 if(!opener||!panel||!field||!close||typeof dialog.showModal!=='function')return;
 // Offer the header shortcut only after the inline signup has scrolled
 // behind the sticky navigation. Keep it usable on the other site sections.
 const masthead=opener.closest?.('.masthead');
 const slot=masthead && document.querySelector('[data-desk-growth="home"]');
 function updateShortcut(){
   if(!slot||dialog.open)return;
   const box=slot.getBoundingClientRect();
   const past=box.height>0 && box.bottom<=masthead.getBoundingClientRect().bottom;
   if(opener.hasAttribute('data-past-signup')!==past)opener.toggleAttribute('data-past-signup',past);
 }
 if(slot){
   // Observe the slot, which stays put while the form is in the dialog.
   window.addEventListener('scroll',updateShortcut,{passive:true});
   window.addEventListener('resize',updateShortcut);
   window.addEventListener('pageshow',updateShortcut);
   if(window.ResizeObserver){
     const observer=new window.ResizeObserver(updateShortcut);
     observer.observe(slot);observer.observe(masthead);
   }
   updateShortcut();
 }
 let origin;
 opener.setAttribute('aria-haspopup','dialog');opener.setAttribute('aria-controls',dialog.id);
 function restore(){
   if(!origin)return;
   if(origin.isConnected)origin.replaceWith(panel);
   else document.querySelector('.desk-footer')?.prepend(panel);
   origin=null;
   document.dispatchEvent(new Event('desk:subscribe-close'));
   window.deskClarity?.placeSignup?.();
   updateShortcut();
   opener.focus({preventScroll:true});
 }
 opener.addEventListener('click',e=>{
   if(e.button||e.metaKey||e.altKey||e.shiftKey||e.ctrlKey||dialog.open)return;
   origin=document.createComment('episode waitlist');
   panel.before(origin);
   dialog.append(panel);
   try{dialog.showModal();}catch{restore();return;}
   e.preventDefault();
   field.focus({preventScroll:true});
 });
 // The native close event can wait until a background tab renders again.
 // Restore immediately, and ignore queued events from an earlier opening.
 function dismiss(){
   if(dialog.open)dialog.close();
   restore();
 }
 close.addEventListener('click',dismiss);
 dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
 dialog.addEventListener('close',()=>{if(!dialog.open)restore();});
 dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const b=dialog.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss();
 });
 window.addEventListener('hashchange',dismiss);
})();
