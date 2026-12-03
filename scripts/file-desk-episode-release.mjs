import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {episodeRelease} from '../public/desk-episode-alerts.js';
const [kind,day,publishedAt,path,approval]=process.argv.slice(2);
if(approval!=='--approved-and-playback-verified')throw Error('Only file an approved episode after playback has been verified');
const row={kind,day,status:'published',publishedAt,path};
if(!episodeRelease({releases:[row]},kind,day))throw Error('Invalid release date or exact canonical path');
const base=new URL('../public/',import.meta.url);
const local=new URL('.'+path.replace(/\.html$/,'')+'.html',base);
const episode=readFileSync(local,'utf8');
if(!/<video[\s>]/i.test(episode)||!episode.includes('watchthedesk.com'+path.replace(/\.html$/,'')))throw Error('Expected a canonical page with a video');
const file=new URL('desk-episode-releases.json',base), tmp=new URL('desk-episode-releases.json.tmp',base);
const feed=JSON.parse(readFileSync(file,'utf8'));
const previous=feed.releases.find(r=>r.kind===kind&&r.day===day);
if(previous){
 if(['kind','day','status','publishedAt','path'].every(k=>previous[k]===row[k]))process.exit(0);
 throw Error('An approved release is already filed for this show and day');
}
feed.releases.push(row);
feed.releases.sort((a,b)=>a.day.localeCompare(b.day)||a.kind.localeCompare(b.kind));
writeFileSync(tmp,JSON.stringify(feed,null,2)+'\n');
renameSync(tmp,file);
