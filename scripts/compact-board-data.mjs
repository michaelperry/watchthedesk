// Reduce only the whitespace of the archived JSON literals in the built
// client. Keep source, schedule contracts and all public asset URLs intact.
import {readFileSync,writeFileSync,readdirSync,rmSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';

export const snapshots=['desk-picks-nov25.js','desk-picks-nov27-28.js','desk-market-quotes.js'];
function requireRecording(dir,path){
  const file=statSync(new URL(path,dir),{throwIfNoEntry:false});
  if(!file?.isFile()||!file.size)throw Error('Missing or empty Dallas recording: '+path);
}
// The archived player uses the second cut. Keep the first cut in source
// only. Its old URLs follow redirects in worker/index.ts, including captions.
export function packageDallasEpisode(dir){
  const media='video/dal-den-nov24-full-';
  const current=readFileSync(new URL('desk-cinematic-edition-dal-den-v2.js',dir),'utf8');
  for(const ext of ['mp4','en.vtt']){
    const path=media+'v2.'+ext;
    if(!current.includes('"'+path+'"'))throw Error('Missing Dallas manifest entry: '+path);
    requireRecording(dir,path);
  }
  writeFileSync(new URL('desk-cinematic-edition.js',dir),current);
  for(const ext of ['mp4','en.vtt'])rmSync(new URL(media+'v1.'+ext,dir),{force:true});
}
// A source-only checkout omits both media directories. If either directory
// exists, including in the source but not the build, require the complete set.
export function packageRecordings(dir,sourceDir){
  const active=readdirSync(dir,{recursive:true}).filter(name=>/\.(js|html|json|css|m3u8)$/i.test(name));
  if(active.some(name=>readFileSync(new URL(name,dir),'utf8').includes('audio/dal-den/')))
    throw Error('Legacy Dallas audio is still referenced');

  const hasMedia=[sourceDir,dir].some(root=>['audio','video'].some(name=>
    statSync(new URL(name,root),{throwIfNoEntry:false})));
  if(!hasMedia)return false;

  const clips=Array.from({length:8},(_,i)=>String(i+1).padStart(2,'0')+'.mp3');
  for(const name of clips)requireRecording(dir,'audio/dal-den-v2/'+name);
  packageDallasEpisode(dir);
  for(const name of clips)rmSync(new URL('audio/dal-den/'+name,dir),{force:true});
  return true;
}
export function compactSnapshot(source){
  return source.replace(/Object\.freeze\((\{\r?\n[\s\S]*?^\})\);/gm,(_,literal)=>{
    const rows=JSON.parse(literal);
    const compact=JSON.stringify(rows);
    if(!isDeepStrictEqual(rows,JSON.parse(compact)))throw Error('Archive round trip mismatch');
    return 'Object.freeze('+compact+');';
  });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const dir=new URL('../dist/client/',import.meta.url);
  if(!packageRecordings(dir,new URL('../public/',import.meta.url)))
    console.warn('Source-only build: recordings omitted. Archived media playback is unavailable.');
  let saved=0;
  for(const name of snapshots){
    const file=new URL('../dist/client/'+name,import.meta.url);
    const source=readFileSync(file,'utf8'),out=compactSnapshot(source);
    saved+=Buffer.byteLength(source)-Buffer.byteLength(out);
    if(out!==source)writeFileSync(file,out);
  }
  console.log('Archived board data reduced by '+saved+' bytes.');
}
