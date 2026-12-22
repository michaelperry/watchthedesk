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
    turns.slice(1).map(c=>c.who).sort().join()!=='claude,grok'||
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
    !turns[1].text.includes('before fees')||
    !Array.isArray(snapshot.rows)||snapshot.rows.length!==2)return {state:'invalid_snapshot'};
 const pro=['NBA','NFL','NHL'].includes(game.league);
 const teams=pro?game.teams.map(t=>t.match(/Trail Blazers|Maple Leafs|Blue Jackets|Golden Knights|Red Wings|\S+$/)[0].replace('76ers','Sixers')):game.teams;
 const when=pacific.format(snapshot.at).replace(/\s+/g,' ').replace(':00 ',' ');
 if(teams[0]===teams[1]||!turns[0].text.startsWith(teams.join(' and ')+'. ')||
    !turns[0].text.includes('Prediction Markets dot U.S.')||!turns[0].text.replace(':00 ',' ').endsWith(when+' Pacific.'))
   return {state:'intro_mismatch'};
 if(!snapshot.rows.every((row,i)=>agrees(turns[i+1].text,row,(pro?'the ':'')+teams[i])))return {state:'price_mismatch'};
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
