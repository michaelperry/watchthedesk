import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {bootstrapReportNotifications} from '../public/desk-scenario-notifications.js';
const ID='7f3326b3-9c2d-45f7-8890-5c717c9f0117';
function node(tag){return {tag,children:[],handlers:{},value:'',checked:false,append(...items){for(const item of items){item.parentNode=this;this.children.push(item)}},setAttribute(k,v){this[k]=v},addEventListener(k,f){this.handlers[k]=f},removeEventListener(k){delete this.handlers[k]},remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(n=>n!==this);this.parentNode=null}};}
const nodes=(root,tag)=>root.children.flatMap(n=>[...(n.tag===tag?[n]:[]),...nodes(n,tag)]);
test('the addon mounts on the actual Site simulator root even when the first state event preceded module installation',async()=>{
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');assert.match(html,/<section[^>]*id="simulator"/);
 const root=node('section'),slot=node('div');root.deskScenarioState={id:ID,status:'analyzing',readOnly:false,source:'live-api',slot};root.querySelector=()=>slot;root.append(slot);
 const doc={getElementById:id=>id==='simulator'?root:null,createElement:node};let calls=0;
 const controls=bootstrapReportNotifications(doc,async()=>{calls++;return Response.json({ready:false,status:'none',message:'Email reports are being connected. Keep this tab open to finish.'})});
 try{await new Promise(resolve=>setImmediate(resolve));assert.equal(calls,1);assert.equal(slot.children.length,1);assert.ok(nodes(slot,'input').every(n=>n.disabled));assert.ok(nodes(slot,'button').every(n=>n.disabled));assert.match(nodes(slot,'p')[0].textContent,/Keep this tab open/);}finally{controls.destroy()}
});
test('an unavailable POST never reports success; successful opt-in clears the address and read-only reports offer no email collection',async()=>{
 const root=node('section'),slot=node('div');root.querySelector=()=>slot;root.append(slot);const doc={getElementById:id=>id==='simulator'?root:null,createElement:node};let accepted=false,posts=0;
 const controls=bootstrapReportNotifications(doc,async(path,init)=>{if(init?.method==='POST'){posts++;return accepted?Response.json({status:'pending',message:'Your report email is requested.'},{status:202}):Response.json({error:'Background reports are temporarily unavailable. Keep this tab open.'},{status:503})}return Response.json({ready:true,status:'none',message:'Request this one report.'})});
 try{
  root.handlers['desk-scenario:state']({detail:{id:ID,status:'analyzing',readOnly:false,source:'live-api',slot}});await new Promise(resolve=>setImmediate(resolve));
  const form=nodes(slot,'form')[0],email=nodes(slot,'input')[0],consent=nodes(slot,'input')[1];email.value='reader@example.com';consent.checked=true;
  await form.handlers.submit({preventDefault(){}});assert.equal(posts,1);assert.match(nodes(slot,'p')[0].textContent,/temporarily unavailable/);assert.ok(!form.hidden);
  accepted=true;await form.handlers.submit({preventDefault(){}});assert.equal(posts,2);assert.equal(form.hidden,true);assert.equal(email.value,'');assert.equal(consent.checked,false);
  root.handlers['desk-scenario:state']({detail:{id:ID,status:'completed',readOnly:true,source:'live-api',slot}});assert.equal(slot.children.length,0);
 }finally{controls.destroy()}
});
