import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash,timingSafeEqual} from 'node:crypto';
import assert from 'node:assert/strict';
import {collect,validateManifest} from './desk-grok-coverage.mjs';

const count=4, maxShard=20, maxPacked=61000, maxRaw=512000;
const sha=(b)=>createHash('sha256').update(b).digest('hex');
export function pack(manifest){
  validateManifest(manifest);
  const data=Buffer.from(JSON.stringify(manifest));
  if(data.length>maxRaw)throw Error('manifest-too-large');
  const encoded=gzipSync(data,{level:9}).toString('base64');
  if(encoded.length>maxPacked)throw Error('packed-manifest-too-large');
  return {manifest_gzip:encoded,manifest_sha256:sha(data)};
}
export function unpack(encoded,digest){
  if(typeof encoded!=='string'||encoded.length>maxPacked||!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)||
     !/^[a-f0-9]{64}$/.test(digest??''))throw Error('invalid-packet');
  const compressed=Buffer.from(encoded,'base64');
  if(compressed.toString('base64')!==encoded)throw Error('invalid-base64');
  const raw=gunzipSync(compressed,{maxOutputLength:maxRaw});
  if(!timingSafeEqual(Buffer.from(digest,'hex'),Buffer.from(sha(raw),'hex')))throw Error('manifest-digest-mismatch');
  const manifest=JSON.parse(raw);validateManifest(manifest);
  return manifest;
}
export function shard(manifest,limit){
  const normalized=validateManifest(manifest);
  if(!Number.isSafeInteger(limit)||limit<1||limit>count*maxShard)throw Error('invalid-global-call-limit');
  const original=new Map(manifest.fixtures.map(row=>[row.id,row]));
  const shards=Array.from({length:count},()=>({manifest:{date:manifest.date,fixtures:[]},calls:0,active:0}));
  const active=normalized.filter(r=>r.state==='eligible'&&r.facts.length>0).sort((a,b)=>a.deadline-b.deadline||a.id.localeCompare(b.id));
  const activeIds=new Set(active.map(r=>r.id));
  active.forEach((r,i)=>{const s=shards[i%count];s.manifest.fixtures.push(original.get(r.id));s.active++;});
  normalized.filter(r=>!activeIds.has(r.id)).forEach((r,i)=>shards[i%count].manifest.fixtures.push(original.get(r.id)));
  let left=limit;
  // Reserve initial coverage for each shard, then distribute bounded singleton retry headroom.
  for(const maxFor of [s=>Math.ceil(s.active/4),s=>Math.min(maxShard,Math.ceil(s.active/4)+s.active)]) {
    let changed=true;
    while(left>0&&changed){
      changed=false;
      for(const s of shards){
        if(left>0&&s.calls<maxFor(s)){s.calls++;left--;changed=true;}
      }
    }
  }
  return shards;
}
async function main(){
  if(process.argv[2]==='--pack'){
    const limit=Number(process.argv[4]); const manifest=JSON.parse(readFileSync(process.argv[3],'utf8'));
    const shards=shard(manifest,limit);
    const payload={...pack(manifest),max_calls:limit};
    if(JSON.stringify(payload).length>62000)throw Error('input-payload-limit');
    console.log(JSON.stringify(payload));
    console.error(JSON.stringify({fixtures:manifest.fixtures.length,inputCharacters:JSON.stringify(payload).length,shards:shards.map(s=>({fixtures:s.manifest.fixtures.length,active:s.active,calls:s.calls}))}));
    return;
  }
  if(process.argv[2]==='--self-test'){
    const sample={date:'2026-12-05',fixtures:Array.from({length:140},(_,i)=>({id:'game-'+i,away:'AWA',home:'HOM',start:'2026-12-05T19:00:00Z',state:i<132?'eligible':'hold',evidence:[{id:'fact',text:'A verified fact from the standings.',source:'https://example.test'}]}))};
    const p=pack(sample);
    assert.deepEqual(unpack(p.manifest_gzip,p.manifest_sha256),sample);
    assert.throws(()=>unpack(p.manifest_gzip,'a'.repeat(64)),/digest/);
    assert.throws(()=>unpack('!'+p.manifest_gzip,p.manifest_sha256),/invalid/);
    assert.throws(()=>shard(sample,81),/invalid/);
    for(const limit of [1,33,66,80]){
      const parts=shard(sample,limit);
      assert.equal(new Set(parts.flatMap(x=>x.manifest.fixtures.map(r=>r.id))).size,140);
      assert.equal(parts.reduce((n,x)=>n+x.manifest.fixtures.length,0),140);
      assert(parts.every(x=>x.calls<=20));
      assert.equal(parts.reduce((n,x)=>n+x.calls,0),limit);
      if(limit>=66)assert(parts.every(x=>x.calls>=Math.ceil(x.active/4)));
    }
    console.log('Compressed dispatch, digest, four disjoint partitions, and shared request caps passed.');
    return;
  }
  const index=Number(process.env.DESK_GROK_SHARD);
  if(!/^\d$/.test(process.env.DESK_GROK_SHARD??'')||index<0||index>=count)throw Error('invalid-shard');
  const manifest=unpack(process.env.DESK_MANIFEST_GZIP,process.env.DESK_MANIFEST_SHA256);
  const slot=shard(manifest,Number(process.env.DESK_TOTAL_CALLS))[index];
  writeFileSync('manifest.json',JSON.stringify(slot.manifest),{mode:0o600});
  console.log('DESK_GROK_SHARD_PLAN '+JSON.stringify({index,date:manifest.date,manifestSha256:process.env.DESK_MANIFEST_SHA256,fixtures:slot.manifest.fixtures.length,maxCalls:slot.calls}));
  if(slot.calls===0){
    const report=slot.manifest.fixtures.length?await collect(slot.manifest,{request:async()=>{throw Error('no-paid-request-authorized')},archive:async()=>{},maxCalls:0}):
      {date:manifest.date,eligible:0,verified:0,complete:false,calls:0,holds:0,missing:[],outcomes:[]};
    console.log('DESK_GROK_COVERAGE '+JSON.stringify(report));
  }
  writeFileSync(process.env.GITHUB_OUTPUT,'calls='+slot.calls+'\n',{flag:'a'});
}
main().catch(()=>{console.error('Invalid or oversized Grok dispatch. No requests made.');process.exitCode=1;});
