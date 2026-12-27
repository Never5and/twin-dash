const run=require('./browser.cjs'),drive=require('./demo-driver.cjs'),pilot=require('./hand-pilot.cjs');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const preview=process.argv.includes('--preview');
const fps=preview?6:60,output=path.resolve(__dirname,'..'),videoDir=path.join(output,'video');
const width=preview?1920:2560,height=width*9/32;
const {seeds,cars:casts}=require('./seeds.cjs'),caster=require('./caster.cjs');
const bars=16/9;
fs.mkdirSync(videoDir,{recursive:true});
const totalBars=72;
const points={
 h0:[[.44,'dualMenu'],[2.11,'soloMenu']],
 book:[[.59,'book'],[1.68,'doublebook'],[2.38,'finalbook']],
 r0:[[.379,'intro'],[2.52,'firstWave'],[3.436,'firstJet'],[4.99,'firstEddy'],[7.93,'rail'],[12.3,'jumper'],[13.47,'plane'],[16.16,'coastQTE'],[18.71,'boats'],[20.63,'reef'],[24.56,'arrival'],[25.78,'crab'],[27.862,'charge'],[30.37,'eight'],[33.337,'hitnumber'],[35.878,'laststrike'],[36.95,'kingDown'],[37.881,'overdrive']],
 h1:[[.81,'choseMaple']],r1:[[.86,'forest'],[2.799,'chimes'],[4.1,'gatefox'],[6.32,'threes'],[8.766,'mask'],[9.89,'split'],[11.466,'transport'],[15.09,'jolt'],[17.771,'fox'],[20.428,'foxDown']],
 h2:[[.93,'choseSnow']],r2:[[.55,'snowball'],[2.813,'snowgate'],[5.34,'titanArrives'],[6.37,'titan'],[9.251,'titanStrike'],[12.534,'twist'],[14.681,'iceCut'],[16.203,'duopress'],[17.362,'iceWin'],[19.056,'bothDown']],
 r2late:[[.48,'lv7'],[1.731,'lv7drive'],[4.643,'lv7gate']],
 h3:[[1.15,'choseCity']],r3:[[1.22,'neon'],[4.53,'satellite'],[5.73,'cityDisk'],[9.57,'sync'],[10.419,'fourFingers'],[12.25,'zones'],[15.85,'rush'],[17.66,'turning'],[20.8,'firstkills'],[22.59,'cityDown'],[23.47,'cityChase'],[25.639,'lastlife'],[28.59,'pilot'],[30.02,'finish']],
 end:[[1.516,'podium']]
};
run(async (p,snap)=>{
 let session=await p.context().newCDPSession(p);
 await p.evaluate(()=>{DEV.freeze();DEV.config({quality:2,buttons:true,gentle:false,assist:false})});
 await p.addScriptTag({content:'window.driveDemo='+drive.toString()+';window.demoHands='+pilot.toString()+';window.demoProfile='+caster.toString()+';'});
 await p.evaluate(fps=>{
  let D=DEV;
  let R=window.REC={fps,frame:0,mix:[],sounds:[],animated:new WeakMap(),press:{},timeline:[],mem:[{},{}],capture:true};
  D.sounds.play=(id,who=-1,rate=1,gain=1)=>{
   if(!R.capture||!D.audioTable[id])return;
   R.sounds.push([R.frame/R.fps,id,who,rate,gain]);
  };
  const pulse=(i,cmd)=>{D.act(i,cmd);R.press[i+':'+cmd]=R.frame};
  R.touches=[];
  const commands={...{bestWay:D.bestWay,trialNode:D.trialNode},
   duelInput(m,i,kind,id,x,y,assist){
    if(R.capture&&kind!=='up'){
     R.touches.push({t:m.time,x,y,i,kind})
    }
    return D.duelInput(m,i,kind,id,x,y,assist)
   }
  };
  R.driveStep=()=>{
   const race=D.race;
   if(D.app.main.dataset.state==='run'&&race.ticks%2===0){
    for(let p of race.players)window.driveDemo(race,p,R.mem[p.i],pulse,window.demoHands,commands,window.demoProfile(race,p))
   }
   D.step(1/120)
  };
  R.tips=()=>{
   const m=D.race,hud=D.app.hud,H=hud.height,W=m.solo?hud.width:hud.width/2,scale=H/1000;
   const ctx=hud.getContext('2d');ctx.save();
   R.touches=R.touches.filter(e=>m.time-e.t<.26);
   for(let e of R.touches){
    const first=e.kind==='down',k=(m.time-e.t)/(first?.239:.138);
    if(k>1||k<0)continue;
    let x=e.x*scale+(e.i+.5)*W,y=e.y*scale;
    let radius=scale*(first?35+53*k:28-18*k);
    ctx.globalAlpha=(1-k)*(first?.91:.799);ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);
    ctx.fillStyle=first?'#ffffff63':e.i?'#ff712e':'#0be4f5';
    ctx.fill();ctx.lineWidth=scale*(first?6:3);ctx.strokeStyle='#fff';ctx.stroke()
   }
   ctx.restore()
  };
  R.configure=({m,cars,paints,tag,offset,seed})=>{
   R.timeline.push([tag,R.frame/fps]);R.tag=tag;R.idx=0;R.m=m;
   if(tag.startsWith('h')){
    D.home();D.config({map:m,solo:false,seat:0,cars:[...cars],paints:[...paints]});D.sounds.play('map');
   }else if(tag==='book')D.btn('skills');
   else if(tag.startsWith('r')){
    R.capture=offset===0;R.mem=[{},{}];R.press={};R.touches=[];D.start(m,cars,paints,seed);
    for(let k=0;k<Math.round(offset*120);k++)R.driveStep();
    R.capture=true;
   }else D.btn('finish');
  };
  R.paintFrame=()=>{
   const t=R.idx/fps,tag=R.tag;
   if(tag.startsWith('h')){
    if(tag==='h0'){
     if(R.idx===Math.round(fps*.98))D.btn('players','1');
     if(R.idx===Math.round(fps*2.16))D.state.angle[0]=-.1
    }
    const a=R.m===0?.131:.101;
    D.state.angle[0]=a*Math.sin(t*1.96+.1);D.state.angle[1]=-a*Math.sin(t*1.96+.746);
   }
   if(tag==='book'&&R.idx===Math.round(.881*fps))D.btn('family','7');
   if(tag==='book'&&R.idx===Math.round(1.827*fps))D.btn('family','9');
   D.paint();if(tag.startsWith('r'))R.tips();
   for(let button of document.querySelectorAll('[data-pad]')){
    const active=R.press[button.dataset.pad];
    button.classList.toggle('pressed',active!==undefined&&R.frame-active<.141*fps);
   }
   let mode=D.sounds.mode;
   if(mode!==R.lastMode){R.mix.push([R.frame/fps,mode]);R.lastMode=mode}
   for(let anim of document.getAnimations()){
    if(!R.animated.has(anim)){R.animated.set(anim,R.frame);anim.pause()}
    const dt=(R.frame-R.animated.get(anim))*1000/fps;
    anim.currentTime=dt;
   }
   R.idx++;
  };
  R.advance=()=>{
   R.frame++;
   if(R.tag.startsWith('r'))for(let k=0;k<120/fps;k++)R.driveStep();
   else for(let k=0;k<120/fps;k++)D.step(1/120);
  }
 },fps);
 let ff,closed;
 if(!preview){
  ff=spawn('ffmpeg',['-v','error','-y','-framerate',String(fps),'-f','image2pipe','-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-preset','medium','-crf','20.15','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:in_range=pc:out_range=tv','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-maxrate','7140k','-bufsize','12200k','-threads','6','-movflags','+faststart',path.join(videoDir,'footage.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  closed=once(ff,'close');ff.on('error',err=>{console.error(err)});
 }
 let cursor=0,expected=0;
 const shot=async (tag,m,b,offset=0)=>{
  let [cars,paints]=casts[m];expected+=b;
  const n=Math.round(expected*bars*fps)-cursor;
  const photos=new Map((points[tag]||[]).map(([t,n])=>[Math.round(t*fps),n]));
  await p.evaluate(o=>REC.configure(o),{tag,m,cars,paints,offset,seed:seeds[m]});
  const begin=Date.now();
  for(let j=0;j<n;j++){
   await p.evaluate(first=>{if(!first)REC.advance();REC.paintFrame()},j===0);
   if(!preview||photos.has(j)){
    const {data}=await session.send('Page.captureScreenshot',{format:'jpeg',quality:95,fromSurface:true,captureBeyondViewport:false,optimizeForSpeed:true});
    let bytes=Buffer.from(data,'base64');
    if(photos.has(j))fs.writeFileSync(path.join(output,'screens',(preview?'d_':'movie_')+photos.get(j)+'.jpg'),bytes);
    if(ff&&!ff.stdin.write(bytes))await once(ff.stdin,'drain');
   }
   cursor++;
   if(!preview&&cursor%300===0)console.log('frame',cursor,'/'+Math.round(totalBars*bars*fps));
  }
  let info=await p.evaluate(()=>{let s=DEV.state;REC.advance();return [s.mode,s.error,s.match?.players.map(p=>[Math.floor(p.z),p.health,p.success])]});
  if(info[1])throw Error('GPU '+JSON.stringify(info));
  if(tag.startsWith('r')){
   const ls=await p.evaluate(()=>DEV.race.players.map(p=>[p.bossWins,p.stage]));
   if(!ls.every(([n,lv])=>n>=1&&(tag!=='r2late'||lv===7)))throw Error('Incomplete encounter '+tag+JSON.stringify(ls))
  }
  console.log(tag,n,JSON.stringify(info),((Date.now()-begin)/1000).toFixed(1));
  if(tag==='end'&&info[0]!=='result')throw Error('expected a legitimate match result')
 };
 try{
  await shot('h0',0,1.5);await shot('book',0,1.5);await shot('r0',0,21.5,1.98);
  await shot('h1',1,.875);await shot('r1',1,12,15.7);
  await shot('h2',2,.875);await shot('r2',2,11,21.59);await shot('r2late',2,3,221.89);
  await shot('h3',3,.875);await shot('r3',3,17,17.54);
  await shot('end',3,1.875);if(expected!==totalBars)throw Error('timeline length mismatch '+expected);
  const audio=await p.evaluate(()=>({n:REC.frame,rate:REC.fps,mix:REC.mix,steps:REC.timeline,bank:DEV.audioTable,events:REC.sounds}));
  console.log('DONE',audio.n,'frames',audio.events.length,'effects');
  fs.writeFileSync(path.join(videoDir,preview?'sample.json':'timeline.json'),JSON.stringify(audio));
 }finally{
  if(ff){ff.stdin.end();let [code]=await closed;if(code!==0)throw Error('ffmpeg error code '+code)}
 }
},{browser:{viewport:{width,height}}}).catch(e=>{console.error(e);process.exitCode=1})
