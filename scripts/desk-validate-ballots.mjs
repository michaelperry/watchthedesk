#!/usr/bin/env node
// Read-only preflight. Input rows must be normalized from genuine provider receipts,
// separately reviewed against the raw output. This script never calls providers or publishes.
import {readFileSync, realpathSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {parseArgs} from 'node:util';
import {resolve, relative, isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
export const anchors=Object.freeze(['openai','grok','muse','claude','neon']);
const anchorKey=key=>key==='dot'?'openai':key;
const pt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const pacificDay=t=>pt.format(new Date(t));
const utc=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,19)===s.slice(0,19)?Date.parse(s):NaN;
const nonempty=x=>typeof x==='string'&&x.trim().length>0;
const score=x=>Number.isSafeInteger(x)&&x>=0;
export function validate({date,fixtures,ballots,at,models,readReceipt,existing={}}){
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||pacificDay(Date.parse(date+'T20:00:00Z'))!==date||!Number.isFinite(at)) throw Error('Invalid date or run time');
  const slate=new Map();
  for(const f of fixtures){
    const kickoff=utc(f.startsAt);
    if(!Number.isFinite(kickoff)||!nonempty(f.id)||!nonempty(f.awayCode)||!nonempty(f.homeCode)||f.awayCode===f.homeCode) throw Error('Invalid fixture');
    if(pacificDay(kickoff)!==date)continue;
    if(slate.has(f.id))throw Error('Duplicate fixture');
    slate.set(f.id,f);
  }
  const supplied=new Map(), rejected=[], ready=Object.create(null), coverage=Object.fromEntries(anchors.map(a=>[a,{filed:0,new:0,missing:0}]));
  for(const suppliedRow of ballots){
    const p={...suppliedRow,anchor:anchorKey(suppliedRow?.anchor)};
    if(!anchors.includes(p?.anchor)||!slate.has(p?.fixtureId)){rejected.push({fixture:p?.fixtureId??null,anchor:p?.anchor??null,reason:'Not on exact slate'});continue;}
    const key=JSON.stringify([p.fixtureId,p.anchor]);
    supplied.set(key,[...(supplied.get(key)??[]),p]);
  }
  const missing=[];
  for(const [id,f] of slate){
    const start=utc(f.startsAt);
    for(const a of anchors){
      if(Object.hasOwn(existing,id)&&(Object.hasOwn(existing[id],a)||(a==='openai'&&Object.hasOwn(existing[id],'dot')))){coverage[a].filed++;continue;}
      const rows=supplied.get(JSON.stringify([id,a]))??[];
      const p=rows[0];
      let reason=rows.length!==1?(rows.length?'Duplicate ballot':'Missing ballot'):null;
      const received=utc(p?.receivedAt);
      if(!reason&&at>=start)reason='Fixture already started';
      if(!reason&&(!Number.isFinite(received)||received>at||received>=start))reason='Invalid receipt timestamp';
      const allow=models?.[a]??(a==='openai'?models?.dot:undefined);
      if(!reason&&(!Array.isArray(allow)||!allow.includes(p.model)))reason='Unverified served model';
      if(!reason&&(p.away!==f.awayCode||p.home!==f.homeCode||!score(p.awayScore)||!score(p.homeScore)||p.awayScore===p.homeScore||
        p.winner!==(p.awayScore>p.homeScore?f.awayCode:f.homeCode)))reason='Teams, winner or score mismatch';
      if(!reason&&(!nonempty(p.reason)||!Array.isArray(p.sources)||!p.sources.length||!p.sources.every(s=>typeof s==='string'&&s.startsWith('https://'))))reason='Missing sourced explanation';
      if(!reason&&p.counterpoint!==undefined&&(!nonempty(p.counterpoint)||p.counterpoint.length>220||/[<>\u0000-\u001f]/.test(p.counterpoint)))reason='Invalid counterpoint';
      if(!reason){
        try {
          if(!nonempty(p.receipt)||!/^[a-f0-9]{64}$/.test(p.receiptSha256)||createHash('sha256').update(readReceipt(p.receipt)).digest('hex')!==p.receiptSha256)reason='Unverified raw receipt';
        } catch {reason='Unavailable raw receipt';}
      }
      if(reason){coverage[a].missing++;missing.push({fixture:id,anchor:a,reason});continue;}
      (ready[id]??={})[a]={winner:p.winner,model:p.model,receivedAt:p.receivedAt,availableAt:new Date(at).toISOString(),reason:p.reason,...(p.counterpoint?{counterpoint:p.counterpoint}:{}),scoreForecast:{fixtureId:id,away:f.awayCode,home:f.homeCode,awayScore:p.awayScore,homeScore:p.homeScore,receivedAt:p.receivedAt}};
      coverage[a].filed++;coverage[a].new++;
    }
  }
  return {date,asOf:new Date(at).toISOString(),fixtures:slate.size,coverage,ready,missing,rejected};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {values:o}=parseArgs({options:{date:{type:'string'},fixtures:{type:'string'},ballots:{type:'string'},models:{type:'string'},receipts:{type:'string'},existing:{type:'string'}}});
  const j=p=>JSON.parse(readFileSync(p,'utf8'));
  const root=realpathSync(o.receipts);
  const readReceipt=p=>{
    if(isAbsolute(p))throw Error('Not relative');
    const fp=realpathSync(resolve(root,p));
    const rel=relative(root,fp);
    if(rel.startsWith('..')||isAbsolute(rel))throw Error('Outside receipt directory');
    return readFileSync(fp);
  };
  console.log(JSON.stringify(validate({date:o.date,fixtures:j(o.fixtures),ballots:j(o.ballots),models:j(o.models),readReceipt,at:Date.now(),existing:o.existing?j(o.existing):{}}),null,2));
}

