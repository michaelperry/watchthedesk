// Compare each host's script with the frozen on-air graphic. A new quote
// from the live board may already be different by the time a host speaks.
const minute=60000;
const venues=['Kalshi','Polymarket U.S.'];
const gameKey=g=>JSON.stringify([g.id,g.eventId,g.league,g.startsAt,g.teams,g.codes,g.teamIds,!!g.neutral]);
const pregame=(g,end)=>g?.scheduled===true&&!g.live&&!g.final&&!g.recap&&!g.trade?.lookback&&
 !g.bookOnly&&!g.stale&&!g.line&&Date.parse(g.startsAt)>end;
const pacific=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'});

function agrees(text,row,team){
 const lead=text.replace(/^(?:For |Same for |It flips for )/,'');
 if(lead===text||!lead.startsWith(team)||!/^(?: to win,|,|\. )/.test(lead.slice(team.length)))return false;
 // The graphic uses tenths of a cent, including half ticks. Compare as
 // integer hundredths so a fractional cent cannot become a tie.
 const prices=[row?.kalshi,row?.poly].map(n=>typeof n==='number'?n*10:NaN);
 if(!prices.every(n=>Number.isInteger(n)&&n>0&&n<10000))return false;
 const said=Array.from(text.matchAll(/\b(\d+(?:\.\d{1,2})?) cents?\b/g),m=>Math.round(Number(m[1])*100));
 const [k,p]=prices;
 if(k===p)return said.length===1&&said[0]===k&&/\b(both showed|matched at)\b/.test(text)&&!text.includes('cheaper');
 const low=k<p?0:1;
 return said.length===2&&said[0]===prices[low]&&said[1]===prices[1-low]&&
   text.includes(venues[low]+' was cheaper')&&text.includes('on '+venues[1-low]);
}

const analysts=new Map([['claude','Claude'],['grok','Grok'],['dot','Dot'],['muse','Muse']]);
// Keep these explicit school suffixes aligned with Sites' spokenTeam.
// Guessing from the last word alone would shorten schools such as UC Davis.
const mascots=new Set(`Aggies Aztecs Badgers Beacons Bearcats Bears Bluejays Bobcats Broncos Bruins Buccaneers Buckeyes
Buffaloes Builders Bulldogs Bulls Catamounts Chanticleers Chippewas Cougars Cowboys Dragons Dukes
Eagles Explorers Falcons Flames Friars Gaels Gamecocks Gauchos Hawks Highlanders Hilltoppers
Hoosiers Hornets Huskies Jaguars Jayhawks Knights Lancers Lions Lopes Mastodons Matadors Mocs
Monarchs Mustangs Owls Paladins Panthers Patriots Peacocks Phantoms Pilots Pioneers Pomeroys Quakers
Raiders Rams Razorbacks Rebels RedHawks Redhawks Retrievers Roadrunners Rockets Salukis Seawolves
Seminoles Sharks Skyhawks Sooners Spartans Stags Sycamores Talons Terriers Thunderbirds Tigers
Titans Tommies Toreros Tritons Trojans Utes Wildcats 49ers Bison Mariner Crimson Phoenix Wolfpack
Orange Cardinal Tribe Beach CORNERSTNE`.split(/\s+/));
const compoundMascot=/ (?:Blue (?:Demons|Devils|Hens|Hose)|Golden (?:Griffins|Eagles|Bears|Grizzlies)|Rainbow Warriors|Ragin' Cajuns|Green Wave|Mean Green|Fighting Hawks|Delta Devils|Demon Deacons|Yellow Jackets|Red (?:Foxes|Raiders|Wolves)|Horned Frogs|Sun Devils|Nittany Lions|Mountain Hawks|Purple Aces)$/;
function spokenSchool(team,league){
 if(!/^NCAA/.test(league)||!team.includes(' '))return team;
 const last=team.split(' ').at(-1);
 const school=(compoundMascot.test(team)?team.replace(compoundMascot,''):
   mascots.has(last)?team.slice(0,-last.length-1):team).replace(' (OH)',' of Ohio').replace(' (CA)',' of California');
 return school.length>1?school:team;
}

const cents=n=>n/100+(n===100?' cent':' cents');
const sentence=s=>s.endsWith('.')?s:s+'.';
function quote(row){
 // Convert the graphic's tenths to exact hundredths before doing any arithmetic.
 if(typeof row?.kalshi!=='number'||typeof row.poly!=='number')return;
 const k=row.kalshi*10,p=row.poly*10;
 if(![k,p].every(n=>Number.isInteger(n)&&n>0&&n<10000))return;
 const gap=Math.abs(k-p),best=k===p?null:venues[Number(p<k)],other=venues[Number(p>=k)];
 const low=cents(Math.min(k,p)),high=cents(Math.max(k,p));
 return {best,other,low,high,gap:gap===100?'a cent':gap<100?'less than a cent':cents(gap),
   comparison:team=>sentence(team+' cost '+low+' on '+best+' and '+high+' on '+other)};
}

// A question identifies the side answered in the next turn. Check the
// speaker, both offers, named venue and direction of the comparison together.
function checkExchange(turns,teams,rows,when){
 const [intro,first,second]=turns,[a,b]=teams,[x,y]=rows.map(quote);
 if(!x||!y||a===b)return 'invalid_snapshot';
 const source='We checked Prediction Markets dot U.S. on '+when+' Pacific. '+analysts.get(first.who)+', ';
 const questions=x.best?['where was it cheaper to back ','who had the better price on ']:['any difference on '];
 if(![...questions,'how about '].some(q=>intro.text===source+q+a+'?'))return 'intro_mismatch';
 const answer=x.best?[
   x.best+' had '+a+' at '+x.low+' before fees. '+x.other+' showed '+x.high+'.',
   'Before fees, '+x.comparison(a)
 ]:[
   'No. Kalshi and Polymarket U.S. both showed '+x.low+' before fees.',
   'No difference for '+a+'. Both showed '+x.low+' before fees.'
 ];
 const follow=analysts.get(second.who)+(x.best?', did that hold for '+b+'?':', did they match on '+b+' too?');
 if(!answer.some(line=>first.text===line+' '+follow||first.text===line+' And '+b+'?'))return 'price_mismatch';
 const link=!x.best?'Not this time. ':x.best===y.best?'Yes. ':'It flips. ';
 const same=x.best===y.best?'Yes. ':'No. ';
 const answers=y.best?[
   sentence(link+y.best+' was cheaper by '+y.gap+'. '+y.low+' there, '+y.high+' on '+y.other),
   sentence(link+y.best+' had '+b+' at '+y.low+', versus '+y.high+' on '+y.other),
   same+y.comparison(b[0].toUpperCase()+b.slice(1))
 ]:[
   (x.best?'No, they matched':'They did. Both were')+' at '+y.low+' for '+b+'. Fees could still make a difference.',
   same+'For '+b+', it was '+y.low+' on both sites before fees.'
 ];
 return answers.includes(second.text)?null:'price_mismatch';
}

function checkProgram({start,end,now,cues,board,lastPriceCheck:last},received){
 if(!Number.isSafeInteger(start)||start%minute||end!==start+minute||!Number.isSafeInteger(now)||!(now>=start&&now<end)||
    Math.abs(received-now)>15000||!Array.isArray(cues)||!cues.length)return {state:'invalid_program'};
 const turns=cues.filter(c=>c.report==='Price check'||c.game?.priceCheck);
 if(!turns.length){
   if(last?.start===start)return {state:'missing_turns'};
   if(Number.isSafeInteger(last?.start)&&last.start<start&&start-last.start<30*minute)
     return {state:'recent_only',minute:new Date(last.start).toISOString()};
   return {state:'no_comparison'};
 }
 const {at,game}=turns[0],snapshot=game?.priceCheck;
 if(turns.length!==3||![0,30].includes(at)||turns[0].who!=='alex'||
    !turns.slice(1).every(c=>analysts.has(c.who))||turns[1].who===turns[2].who||
    turns.some((c,i)=>c.at!==at+i*10||c.report!=='Price check'||typeof c.text!=='string'))
   return {state:'invalid_turns'};
 if(!game?.id||!game.eventId||last?.start!==start||last.id!==game.id||
    !Array.isArray(game.teams)||game.teams.length!==2||!game.teams.every(t=>typeof t==='string'&&t.trim())||
    !Array.isArray(board)||board.filter(g=>g.id===game.id).length!==1||
    !board.some(g=>pregame(g,end)&&gameKey(g)===gameKey(game))||
    turns.some(c=>!pregame(c.game,end)||gameKey(c.game)!==gameKey(game)||
      JSON.stringify(c.game.priceCheck)!==JSON.stringify(snapshot)))return {state:'game_mismatch'};
 if(!Number.isSafeInteger(snapshot?.at)||snapshot.at<start-minute||snapshot.at>=start||
    !/^https:\/\/predictionmarkets\.us\/events\/[a-z0-9-]+$/.test(snapshot.link)||
    !/before fees/i.test(turns[1].text)||
    !Array.isArray(snapshot.rows)||snapshot.rows.length!==2)return {state:'invalid_snapshot'};
 const pro=['NBA','NFL','NHL'].includes(game.league);
 const teams=pro?game.teams.map(t=>t.match(/Trail Blazers|Maple Leafs|Blue Jackets|Golden Knights|Red Wings|\S+$/)[0].replace('76ers','Sixers')):game.teams;
 const when=pacific.format(snapshot.at).replace(/\s+/g,' ').replace(':00 ',' ');
 if(turns[0].text.startsWith('We checked ')){
   const sides=teams.map(t=>pro?'the '+t:spokenSchool(t,game.league));
   const state=checkExchange(turns,sides,snapshot.rows,when);
   if(state)return {state};
 }else{
   // The previous straight read used a fixed pair of analysts.
   if(turns.slice(1).map(c=>c.who).sort().join()!=='claude,grok')return {state:'invalid_turns'};
   if(teams[0]===teams[1]||!turns[0].text.startsWith(teams.join(' and ')+'. ')||
      !turns[0].text.includes('Prediction Markets dot U.S.')||!turns[0].text.replace(':00 ',' ').endsWith(when+' Pacific.'))
     return {state:'intro_mismatch'};
   if(!snapshot.rows.every((row,i)=>agrees(turns[i+1].text,row,(pro?'the ':'')+teams[i])))return {state:'price_mismatch'};
 }
 return {state:'script_verified',segmentAt:new Date(start+at*1000).toISOString(),
   checkedAt:new Date(snapshot.at).toISOString(),hosts:turns.length};
}

// A public read has no access to the upload token. Log only a fixed status
// and timing metadata, never the channel payload, credentials or prices.
export async function checkChannelEvidence(get=fetch,clock=Date.now){
 try{
   const r=await get('https://watchthedesk.com/desk/channel',
     {cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)});
   if(!r.ok)return {state:'unavailable'};
   return checkProgram(await r.json(),clock());
 }catch{return {state:'unavailable'}}
}
