/* Optional, one-report email. Delivery availability comes from the server. */
export function installReportNotifications(root,get=fetch,doc=document){
 let current=null,runId=null,slot=null,panel=null,form=null,email=null,consent=null,submit=null,message=null,busy=false,lastCheck=0,timer=null;
 const element=(tag,text,className)=>{const node=doc.createElement(tag);if(text)node.textContent=text;if(className)node.className=className;return node;};
 function show(data){
  if(!panel)return;const requested=data.status&&data.status!=='none';
  message.textContent=data.message||'Email reports are temporarily unavailable. Keep this tab open to finish.';
  form.hidden=!!requested;for(const node of [email,consent,submit])node.disabled=!data.ready||busy;
  if(requested){email.value='';consent.checked=false;}
 }
 function build(){
  panel=element('section',null,'sl-report-email');panel.setAttribute('aria-label','Email this simulation report');
  const heading=element('div',null,'sl-report-email-heading');heading.append(element('strong','Take the report with you'),element('span','One report · no account needed'));panel.append(heading);
  message=element('p','Checking email availability…','sl-report-email-status');message.setAttribute('role','status');message.setAttribute('aria-live','polite');panel.append(message);
  form=element('form');email=element('input');email.type='email';email.name='report-email';email.autocomplete='email';email.required=true;email.maxLength=254;email.placeholder='you@example.com';email.setAttribute('aria-label','Email address for this report');
  submit=element('button','Email my report');submit.type='submit';const fields=element('div',null,'sl-report-email-fields');fields.append(email,submit);form.append(fields);
  const label=element('label',null,'sl-report-email-consent');consent=element('input');consent.type='checkbox';consent.required=true;label.append(consent,element('span','Send me this simulation report. This does not subscribe me to marketing emails.'));form.append(label);panel.append(form);
  for(const node of [email,consent,submit])node.disabled=true;
  form.addEventListener('submit',async event=>{
   event.preventDefault();if(busy||!current||!consent.checked)return;busy=true;submit.disabled=true;message.textContent='Requesting this report email…';
   const requestedRun=runId;
   try{
    const response=await get('/api/desk-scenario/notify',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:requestedRun,email:email.value.trim(),consent:true})});const data=await response.json();if(requestedRun!==runId)return;
    if(!response.ok)throw Error(data.error||'Could not request your email. Your simulation is still running.');show(data);
   }catch(error){if(requestedRun===runId)message.textContent=error.message||'Could not request your email. Keep this tab open to finish.';}
   finally{busy=false;if(requestedRun===runId)submit.disabled=email.disabled;}
  });
 }
 async function check(force=false){
  if(!current||current.readOnly||current.source!=='live-api'||!runId||busy||(!force&&Date.now()-lastCheck<10000))return;
  lastCheck=Date.now();const requestedRun=runId;
  try{const response=await get('/api/desk-scenario/notify?id='+encodeURIComponent(runId),{credentials:'same-origin',cache:'no-store'});const data=await response.json();if(requestedRun!==runId)return;if(!response.ok)throw Error('unavailable');show(data);}catch{if(requestedRun===runId)show({ready:false,message:'Email reports are temporarily unavailable. Keep this tab open to finish.'});}
 }
 function state(event){
  current=event.detail||{};slot=current.slot||root.querySelector('[data-desk-completion-slot]');
  if(!slot)return;
  if(!current.id||current.readOnly||current.source!=='live-api'){panel?.remove();current=null;runId=null;return;}
  const changed=current.id!==runId;if(changed){panel?.remove();runId=current.id;build();lastCheck=0;}
  if(panel?.parentNode!==slot)slot.append(panel);check(changed);
 }
 root.addEventListener('desk-scenario:state',state);
 if(root.deskScenarioState)state({detail:root.deskScenarioState});
 timer=globalThis.setInterval(()=>check(),15000);
 return {check,destroy(){root.removeEventListener('desk-scenario:state',state);globalThis.clearInterval(timer);panel?.remove();}};
}
export function bootstrapReportNotifications(doc=document,get=fetch){const root=doc.getElementById('simulator')||doc.getElementById('scenario-root');return root?installReportNotifications(root,get,doc):null;}
if(typeof document!=='undefined')bootstrapReportNotifications();
