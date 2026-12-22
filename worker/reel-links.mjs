// Keep these slugs permanent. A reused URL would relabel old posts and replays.
const game='0022600380';
export const reelLinks=[
  // A typed URL identifies the video, but can't tell us which app played it.
  ['/la1','other','video','video_a','A · On-screen URL'],
  ['/la2','other','video','video_b','B · On-screen URL'],
  ['/r/lal-min-x-a','x','organic_social','hook_a','A · X post'],
  ['/r/lal-min-x-b','x','organic_social','hook_b','B · X post'],
  ['/r/lal-min-ig-a','instagram','organic_social','story_a','A · Instagram Story'],
  ['/r/lal-min-ig-b','instagram','organic_social','story_b','B · Instagram Story'],
  ['/r/lal-min-bio','instagram','organic_social','profile','Instagram profile'],
  ['/r/lal-min-x-final','x','organic_social','result','X result'],
  ['/r/lal-min-ig-final','instagram','organic_social','result','Instagram result']
].map(([path,source,medium,content,label])=>Object.freeze({path,source,medium,content,label,game,campaign:'split01'}));
const lookup=new Map(reelLinks.map(item=>[item.path,item]));
export function reelRoute(request){
  const url=new URL(request.url);
  const item=lookup.get(url.pathname.toLowerCase().replace(/\/$/,''));
  if(!item)return;
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const dest=new URL('/',url);
  for(const key of ['source','medium','campaign','content'])dest.searchParams.set('utm_'+key,item[key]);
  if(url.searchParams.get('desk_qa')==='1')dest.searchParams.set('desk_qa','1');
  dest.hash='game/'+item.game;
  // No events here. A social preview or HEAD request is not a visit.
  return new Response(null,{status:302,headers:{Location:dest.href,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex'}});
}
