// The Desk — offline broadcast graphics. One source of timing for sound, camera and captions.
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const {spawn,spawnSync} = require('node:child_process'), {once}=require('node:events');
const [folder,ffmpeg,mode,edition] = process.argv.slice(2);
const extra=edition==='extra', banner=extra?'THE SPLIT':'MORNING PICKS';
const local = file=>path.join(folder,file);
const assets = process.env.DESK_ASSETS_DIR;
const {createCanvas, loadImage, GlobalFonts} = require('@napi-rs/canvas');
const story = JSON.parse(fs.readFileSync(local(extra?'extra.json':'story.json')));
const [intro,...rest]=story.segments, cast=rest.filter(r=>r.score);
const idx = story.segments.length-1;
const parse=s=>s.score.match(/^([A-Z0-9&.-]+) (\d+) – ([A-Z0-9&.-]+) (\d+)$/);
const [_,away,,home]=parse(cast[0]);
const script=path.join(__dirname,'edits',story.day+(extra?'-extra':'')+'.json');
const edit=fs.existsSync(script)?JSON.parse(fs.readFileSync(script)):{};
const teams=edit.teams||intro.matchup.split(/ at | vs\. /);
const joiner=intro.matchup.includes(' vs. ')?'  VS.  ':'  AT  ';
const names=[away,home].map((code,i)=>teams[i]||code);
const fmtDate=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'America/Los_Angeles'});
const date=fmtDate.format(new Date(story.startsAt)).toUpperCase();
const [league,time]=intro.kicker.split(' · ');
const votes=edit.votes||intro.headline;
const fonts=new Set(GlobalFonts.families.map(f=>f.family));
const family=(...names)=>names.find(n=>fonts.has(n))||names.at(-1);
const mono=family('Menlo','DejaVu Sans Mono'), bold=family('Arial','Liberation Sans','DejaVu Sans');
const display=family('DIN Condensed','Liberation Sans Narrow','DejaVu Sans Condensed',bold);
const logo=family('Arial Black',bold);
const ink='#090c18', mint='#c5f390', paper='#f7f7ef', dim='#a7b2cb', rule='#363f57';
const colors={Dot:'#8ab5ff',Muse:'#ffd89b',Neon:'#66ebd5',Grok:'#bdaaff',Claude:'#ff9967',Desk:mint};
const faces={Dot:[970,463],Grok:[636,461],Claude:[1321,466],Muse:[310,401]};
const clean=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-(1-clean(x))**3;
const paint=(ctx)=>{
  const c=ctx;
  function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  function line(x,y,a,b,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
  function oval(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill()}
  function font(n,f){c.font='bold '+n+'px "'+f+'"'}
  function text(txt,x,y,n,f=bold,col=paper,align='left',max=2000){
    font(n,f);c.textBaseline='middle';c.textAlign=align;c.fillStyle=col;
    const width=c.measureText(txt).width;
    c.save();c.translate(x,y);c.scale(Math.min(1,max/Math.max(1,width)),1);c.fillText(txt,0,0);c.restore();
  }
  function fade(x,y,w,h,stops,horizontal=false) {
    let grad=c.createLinearGradient(x,y,x+(horizontal?w:0),y+(horizontal?0:h));
    for(let i=0;i<stops.length;i++)grad.addColorStop(i/(stops.length-1),stops[i]);
    rect(x,y,w,h,grad)
  }
  return {rect,line,oval,font,text,fade};
};
let stage;
function show(stem){
  const data=JSON.parse(fs.readFileSync(local('.'+stem+'.json'))), v=stem!=='episode';
  const W=v?720:1280,H=v?1280:720,film=createCanvas(W,H),c=film.getContext('2d');
  const {rect,line,oval,font,text,fade}=paint(c);
  const cut = data.cues;
  for(let i=0;i<cut.length;i++){
    const q=cut[i],prev=cut[i-1];
    q.on=prev?.source===q.source?prev.on:q.start;
    // Use measured speech energy to pace highlighting across pauses.
    let e=0;
    q.mass=q.amp.map(x=>e+=Math.sqrt(x)+.05);
    q.total=e;
  }
  function bars(x,y,a,col,t,wide=1,count=7){
    for(let i=0;i<count;i++){
      const h=wide*(4+26*a*(.25+.75*Math.abs(Math.cos(i*1.2+t*15))));
      rect(x+wide*7*i,y-h/2,4*wide,h,col)
    }
  }
  function mark(x,y){
    text('>_',x,y,31,mono,mint);
    text('THE DESK',x+50,y,27,logo,paper,'left',164);
  }
  function caption(txt,cy,amp,col){
    const words=txt.split(/\s+/),width=v?594:1152;
    let n=v?49:42,lines;
    do{
      font(n,bold); lines=[[]];
      for(const word of words){
        let row=lines.at(-1);
        if(row.length && c.measureText([...row,word].join(' ')).width>width)lines.push([word]);
        else row.push(word);
      }
      if(lines.length<=(v?3:2))break;
      n-=2;
    }while(n>=20);
    // Prefer balanced two-line captions, with each number kept together.
    if(lines.length===2){
      let best=Infinity;
      for(let i=1;i<words.length;i++){
        const a=words.slice(0,i), b=words.slice(i), aw=c.measureText(a.join(' ')).width, bw=c.measureText(b.join(' ')).width;
        const cost=Math.max(aw,bw)+(/^(a|the|at|by|and|to|of|in|on|for|North|Green)$/i.test(a.at(-1))?96:0);
        if(Math.max(aw,bw)<width&&cost<best){lines=[a,b];best=cost}
      }
    }
    const weight=w=>2+Math.sqrt(w.length)*3;
    let elapsed=0, target=words.reduce((a,w)=>a+weight(w),0)*amp;
    for(let i=0;i<lines.length;i++){
      const span=lines[i], y=cy+(i-(lines.length-1)/2)*n*1.13;
      let x=(W-c.measureText(span.join(' ')).width)/2;
      for(let j=0;j<span.length;j++){
        const w=span[j];
        text(w,x,y,n,bold,target>=elapsed?col:paper,'left',width);
        x+=c.measureText(w+' ').width;
        elapsed+=weight(w);
      }
    }
  }
  function screen(x,y,w,h,actor,t,a,col){
    c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip();
    if(actor==='Neon'){
      // Neon joins remotely. Use the source stage with an original reactive audio visualizer.
      c.drawImage(stage,0,0,1600,900,x,y,w,h);
      rect(x,y,w,h,'#050c1be8');
      const X=x+w/2,Y=y+h*.5,R=Math.min(w,h)*.316;
      for(let i=0;i<6;i++){
        c.beginPath();c.arc(X,Y,R*(1.08+.064*i),0,Math.PI*2);
        c.strokeStyle='rgba(97,233,213,'+(.31-i*.048)+')';c.lineWidth=1.1;c.stroke();
      }
      let g=c.createRadialGradient(X-R*.34,Y-R*.56,0,X,Y,R);
      g.addColorStop(0,'#35bca5');g.addColorStop(.5,'#0b6b74');g.addColorStop(.91,'#042941');g.addColorStop(1,col);
      oval(X,Y,R,R,g);
      for(let i=-15;i<=15;i++){
        const z=R*(.035+(.10+.79*a)*(.33+.67*Math.sin(i*.44-t*11)**2)*(1-Math.abs(i)/18));
        rect(X+i*R*.051-R*.014,Y-z/2,R*.028,z,paper);
      }
    } else if(faces[actor]){
      const [mx,my]=faces[actor],scale=Math.max(w/368,h/355),X=x+w/2,Y=y+h*.57;
      c.save();c.translate(X,Y);c.scale(scale,scale);c.translate(-mx,-my);
      c.drawImage(stage,0,0);
      if(a>.025){
        if(actor==='Grok')oval(mx,my,15,1+4*a,paper);
        else if(actor==='Muse'){
          c.fillStyle='#422323';c.beginPath();c.moveTo(mx-20,my-5);c.quadraticCurveTo(mx,my+7,mx+20,my-5);c.quadraticCurveTo(mx,my+7+17*a,mx-20,my-5);c.fill();
        }else oval(mx,my,13+5*a,1+8*a,actor==='Dot'?'#061745':'#331f2d');
      }
      c.restore();
    } else {
      const z=Math.max(w/1600,h/900);
      c.drawImage(stage,x+(w-1600*z)/2,y+(h-900*z)/2,1600*z,900*z);
    }
    c.restore()
  }
  function prop(item,x,y,w,col){
    const parts=parse(item);
    const [a,b]=[parts[2],parts[4]].map(Number);
    const team=names[a>b?0:1], diff=Math.abs(a-b);
    const pos=i=>x+w*(.23+.54*i);
    const label=team.toUpperCase()+' BY '+diff;
    text(label,x+w/2,y,v?70:80,display,col,'center',w-10);
    if(v){
      const sy=y+76;
      text(away+'  '+a,x+w*.265,sy,43,bold,a>b?paper:dim,'center',w*.43);
      text(home+'  '+b,x+w*.735,sy,43,bold,b>a?paper:dim,'center',w*.43);
      text('–',x+w/2,sy,38,mono,rule,'center');
    }else{
      for(let i=0;i<2;i++){
        const active=i===0?a>b:b>a;
        text([away,home][i],pos(i),y+82,24,mono,active?col:dim,'center',w*.46);
        text([a,b][i]+'',pos(i),y+165,132,display,active?paper:'#8e9ab4','center',w*.43);
      }
      text('–',x+w/2,y+157,58,bold,rule,'center');
    }
    const fact=edit.facts?.[item.anchor]||(item.winPct
      ? [item.winPct+'%',team+' win estimate']
      : [String(a+b),league==='NHL'?'Projected goals':'Projected points']);
    if(fact&&!v){
      const top=y+234;
      line(x,top,x+w,top,2,rule);
      text(fact[0],x,top+45,50,bold,col,'left',w*.36);
      text(fact[1],x+w,top+45,22,bold,dim,'right',w*.58);
    }
  }
  function board(x,y,w,age){
    const spacing=extra?88:v?59:69;
    text(extra?'HEAD TO HEAD':'PROJECTIONS',x,y,19,mono,dim);
    for(let i=0;i<2;i++)text([away,home][i],x+w*(.64+.26*i),y,21,mono,mint,'center',w*.2);
    const rows=cast.slice(0,extra?2:4);
    for(let i=0;i<rows.length;i++){
      const item=rows[i],parts=parse(item),yy=y+spacing*(i+1),[a,b]=[parts[2],parts[4]].map(Number);
      c.save();c.globalAlpha=.34+.66*ease((age-.055*i)/.3);
      line(x,yy-spacing*.48,x+w,yy-spacing*.48,1.3,rule);
      rect(x,yy-13,6,26,colors[item.anchor]);
      text(item.anchor,x+21,yy,30,bold,paper,'left',w*.42);
      for(let i=0;i<2;i++){
        const winner=i===0?a>b:b>a;
        text([a,b][i]+'',x+w*(.64+.26*i),yy,33,mono,winner?mint:dim,'center');
      }
      c.restore()
    }
  }
  function frame(n,hero=false){
    const q=cut.find(q=>q.end>n),item=story.segments[q.source],actor=item.anchor,age=(n-q.on)/data.fps;
    const t=n/data.fps,slot=n-q.start,vol=q.amp[slot],col=colors[actor];
    const open=q.source===0,close=q.source===idx,head=hero||open||close;
    rect(0,0,W,H,ink);
    fade(0,0,W,H,['#151933','#0a0c17','#080a13']);
    const title=names.map(s=>s.toUpperCase()),f=vol;
    if(!v){
      if(head){
        screen(0,0,W,H,'Desk',t,f,col);
        fade(0,0,W,H,['#080c1bf2','#080c1b26','#080c1b00','#080c1b08','#080c1bfa']);
        if(close){
          fade(468,0,812,H,['#080c1b00','#080c1bfc','#080c1bff','#080c1bff'],true);
          text('THE FINAL WORD',762,153,51,display,mint,'left',445);
          board(762,209,450,age);
        }else{
          const name=title.join(joiner);
          text(name,W/2,157,91,display,paper,'center',1120);
          text(votes.toUpperCase(),W/2,231,39,bold,mint,'center',1030);
        }
      } else {
        screen(0,82,532,487,actor,t,f,col);
        fade(0,413,532,157,['#080a1500','#080a15ed']);
        rect(532,82,4,487,col);
        const pos=551+18*(1-ease(age/.28));
        rect(47,484,5,51,col);
        text(actor.toUpperCase(),71,516,56,display,paper);
        bars(299,510,vol,col,t);
        text(item.score?'PROJECTION':'ANALYSIS',1230,123,18,mono,dim,'right');
        text(names.join('  /  '),pos+36,123,22,bold,paper,'left',458);
        if(item.score)prop(item,pos+36,213,632,col);
        else text(item.headline,pos+36,300,76,display,paper,'left',610);
      }
      rect(0,0,W,82,'#090d1aea');
      line(0,81,W,81,1,rule);
      mark(45,41);
      text('MORNING PICKS',291,42,24,mono,mint);
      text(date+'   /   '+time,1234,42,22,mono,paper,'right',550);
      rect(0,568,W,152,'#080b15f6');
      if(hero){
        text(league.toUpperCase(),W*.5,618,26,mono,mint,'center',910);
        text(edit.poster||intro.headline,W*.5,670,39,bold,paper,'center',1170);
      } else caption(q.caption,630,q.mass[slot]/q.total,col);
      text('WATCHTHEDESK.COM',47,693,15,mono,dim);
      text('AI PREGAME PICKS',W-47,693,15,mono,dim,'right');
    }else{
      mark(49,96); text(banner,664,97,extra?28:22,mono,mint,'right');
      line(49,137,665,137,2,rule);
      text(date+'   /   '+time,W/2,175,21,mono,dim,'center');
      if(head){
        text(votes.toUpperCase(),W/2,263,91,display,mint,'center',632);
        text(title.join(joiner),W/2,342,52,display,paper,'center',626);
        if(close){
          board(71,461,568,age);
          if(extra)text('PREDICTED SCORES',W/2,745,22,mono,mint,'center');
        } else if(extra && cast[0].anchor==='Dot' && cast[1].anchor==='Claude'){
          c.drawImage(stage,800,212,720,405,0,403,W,405);
          fade(0,690,W,118,['#080a1500','#080a15f8']);
          text('DOT',170,765,38,display,colors.Dot,'center');
          text('CLAUDE',521,765,38,display,colors.Claude,'center');
        } else screen(0,403,W,405,'Desk',t,f,col);
        if(hero) {
          text((edit.poster||intro.headline).toUpperCase(),W/2,901,55,display,paper,'center',603);
          text(league.toUpperCase(),W/2,986,23,mono,mint,'center',600);
        }
      }else{
        text(names.join('  /  ').toUpperCase(),W/2,244,51,display,paper,'center',616);
        screen(124,295,472,392,actor,t,vol,col);
        fade(124,575,472,112,['#080a1500','#080a15eb']);
        rect(124,687,472,4,col);
        text(actor.toUpperCase(),150,648,50,display,paper);
        bars(512,641,vol,col,t);
        if(item.score)prop(item,44,762,632,col);
        else text(item.headline,W/2,775,61,display,paper,'center',608);
      }
      if(!hero)caption(q.caption,head?938:991,q.mass[slot]/q.total,col);
      text('AI PREGAME PICKS   /   WATCHTHEDESK.COM',W/2,1120,20,mono,dim,'center',599);
    }
    if(!hero){
      const x=v?60:0, y=v?1162:H-6, width=W-2*x;
      rect(x,y,width,5,rule);rect(x,y,width*(n+1)/data.frames,5,col);
      for(const q of cut)if(q.start===q.on&&q.start!==0)rect(x+width*q.start/data.frames,y,4,5,ink);
    }
    return film;
  }
  return {data,frame,W,H};
}
async function make(stem){
  const {data,frame,W,H}=show(stem);
  const preview=mode==='preview';
  const poster=stem==='episode'?'poster.jpg':stem+'.jpg';
  fs.writeFileSync(local(poster),frame(0,true).toBuffer('image/jpeg',91));
  if(preview){
    for(const q of data.cues.filter(q=>q.start===q.on))
      fs.writeFileSync(local('.'+stem+q.source+'.jpg'),frame(q.start+Math.floor(.65*(q.end-q.start))).toBuffer('image/jpeg',92));
    return;
  }
  const tmp=local('.'+stem+'.mp4');
  const args=['-v','error','-nostdin','-y','-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,
    '-framerate',String(data.fps),'-i','pipe:0','-i',local('.'+stem+'.wav'),'-c:v','libx264',
    '-preset','veryfast','-crf','19','-g',String(data.fps*3),'-pix_fmt','yuv420p','-threads','4','-vf',
    'scale=out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:a','aac','-ar','48000','-ac','2','-b:a','112k','-metadata','title='+story.title,
    '-metadata','artist=The Desk','-movflags','+faststart',tmp];
  const p=spawn(ffmpeg,args,{stdio:['pipe','ignore','inherit']});
  const done=once(p,'close');
  for(let n=0;n<data.frames;n++){
    // NAPI's pixel data aliases the underlying surface. Wait until FFmpeg consumes each frame.
    if(!p.stdin.write(frame(n).data()))await once(p.stdin,'drain');
  }
  p.stdin.end();
  const [code]=await done;if(code!==0)throw Error('Encoding failed '+code);
  const decode=spawnSync(ffmpeg,['-v','error','-xerror','-nostdin','-i',tmp,'-map','0:v:0','-map','0:a:0','-f','null','-'],{stdio:'inherit'});
  if(decode.status!==0)throw Error('Failed A/V verification');
  fs.renameSync(tmp,local(stem+'.mp4'));
  console.log(stem,W+'x'+H,data.frames/data.fps,'s',fs.statSync(local(stem+'.mp4')).size,'bytes');
}
(async()=>{
  stage=await loadImage(fs.readFileSync(path.join(assets,'desk-stage.webp')));
  if(extra)await make('extra');
  else{
    await make('episode');
    await make('reel');
  }
})().catch(e=>{console.error(e);process.exitCode=1});
