// No network requirements. The two views share one GL context and a fixed-step clock.
let options=readOptions(),saved=true,sound=new Soundtrack(),simTime=0,match=null,mode='loading',panel='',gfx=null,ctx=null;
let effects=[],refs=[{},{}],acc=0,counter='',pre=0,resultTime=0,go=0,stamp=0,lastTime=0;
let ready=false,autoScale=1,lowFrames=0,headroom=0,dirty=true,fpTime=0,fpSamples=0,renderFps=60;
let devices=['touch','touch'],angle=[0,0],inertia=[0,0],holds=new Map(),keys=new Set(),testTouches=new Map(),lastProbe='',probeBest=0;
let probesFrom='settings',runSeed=0,freeze=false;
const padKeys={KeyA:[0,'left'],KeyD:[0,'right'],KeyW:[0,'up'],KeyS:[0,'down'],ArrowLeft:[1,'left'],ArrowRight:[1,'right'],ArrowUp:[1,'up'],ArrowDown:[1,'down']};
if(link)for(const key of Object.values(padKeys))key[0]=link.i;
function fullView(){return panel==='gallery'||!!link||options.solo||!!match?.solo}
function wideScreen(){return ui.main.clientWidth>=ui.main.clientHeight*2.7}
function soloSeat(){return options.solo&&wideScreen()?options.seat:0}
function updateSeat(){
 const seat=soloSeat();
 ui.main.dataset.seat=''+seat;
 ui.main.classList.toggle('wide',wideScreen());
 ui.home.querySelectorAll('.reachBtn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===seat));
}
function sideAt(x){
 if(link||fullView())return link?.i??0;
 const r=ui.main.getBoundingClientRect();
 return Number(x>=r.left+r.width*.5)
}
function aimGesture(e,i,kind){
 const r=refs[i].field.getBoundingClientRect(),scale=min(r.height,r.width/1.46);
 if(!scale)return false;
 const x=1000*(e.clientX-r.x-r.width*.5)/scale,y=1000*(e.clientY-r.y)/r.height;
 return duelInput(match,i,kind,'pt'+e.pointerId,x,y,options.assist||e.pointerType==='mouse');
}
function setDevice(type,player){
 for(let k=0;k<2;k++){
  if((player!==undefined&&k!==player)||devices[k]===type)continue;
  devices[k]=type;
  document.querySelector('.raceSide.team'+k)?.classList.toggle('usingKeys',type==='keyboard');
 }
}
function fail(msg){
 $('loading').hidden=false;$('loadbar').hidden=true;$('progressValue').hidden=true;set($('loadtext'),msg);
}
function viewport(){
 updateSeat();
 const w=ui.main.clientWidth,h=ui.main.clientHeight;
 if(!w||!h)return;
 const ratio=min(window.N5Display.density(undefined,false)||1,window.N5Display.best?8:3);
 let qual=window.N5Display.low?1:options.quality,maxPixels=gfx?.lite?(qual===2?5800000:qual===1?1350000:2620000):(qual===2?10700000:qual===1?1650000:5500000);
 if(window.N5Display.best&&qual===2)maxPixels=window.N5Display.pixels();
 let target=min(ratio,sqrt(maxPixels/(w*h)),(gfx?.maxWidth||6144)/w)*(qual===0?autoScale:qual===1?.86:1);
 let bw=max(2,Math.round(w*target/2)*2),bh=max(1,Math.round(h*target));
 let hat=window.N5Display.best?ratio:min(ratio,4608/w,sqrt(6200000/(w*h)));
 if(ui.world.width!==bw||ui.world.height!==bh){ui.world.width=bw;ui.world.height=bh}
 const hw=max(2,Math.round(w*hat/2)*2),hh=max(1,Math.round(h*hat));
 if(ui.hud.width!==hw||ui.hud.height!==hh){ui.hud.width=hw;ui.hud.height=hh}
 if(gfx)gfx.tier=qual===1||qual===0&&autoScale<.798?0:qual===2?2:1;
 dirty=true;
}
function tune(dt){
 if(!gfx||mode!=='run'||dt<=0||dt>.2||document.hidden)return;
 fpTime+=dt;fpSamples++;
 if(fpTime<1.34)return;
 renderFps=fpSamples/fpTime;
 if(options.quality===0&&N5Display.pref==='auto'){
  lowFrames=renderFps<42?lowFrames+(renderFps<30?2:1):0;
  headroom=renderFps>57?headroom+1:0;
  if(lowFrames>=2&&autoScale>.57){autoScale=max(.56,autoScale-(renderFps<28?.258:.13));viewport();lowFrames=0}
  if(headroom>=7&&autoScale<1){autoScale=min(1,autoScale+.074);viewport();headroom=0}
 }
 fpTime=fpSamples=0;
}
function modeSwitch(m){
 mode=m;dirty=true;acc=0;ui.home.hidden=m!=='home';ui.play.hidden=m==='home';
 sound.setMode(m==='pause'||m==='result'?'pause':m);ui.main.dataset.state=m;
}
function enterHome(synced=false){
 if(link&&match&&!synced)return link.command("home");
 dropInputs();closePanel();if(match){save();if(match.restoreDuo){options.solo=false;save()}}match=null;go=pre=0;counter='';modeSwitch('home');
 angle=[0,0];inertia=[0,0];updateHome();
}
function showPre(t){
 let k=t<=0?'GO':String(Math.ceil(t));
 if(k!==counter){
  counter=k;sound.play(k==='GO'?'go':'count',-1,t>0?1.03:1);
 }
}
function startRace(same=false,seed=null,synced=false,practice=!!match?.practice,drill=match?.drill??-1){
 const restoreDuo=!!match?.restoreDuo||drill>=0&&!options.solo;
 if(restoreDuo&&!options.solo){options.solo=true;updateHome()}
 if(link&&!synced)return link.command("ready");
 dropInputs();closePanel();ui.toast.hidden=true;counter='';go=0;pre=3;
 effects=[new Effects(0),new Effects(1)];
 runSeed=seed===null?(window.N5Display.roll?Math.floor(window.N5Display.roll()*4294967296):crypto.getRandomValues(new Uint32Array(1))[0]):seed>>>0;
 const Race=link?LinkedRace:Match;
 match=new Race({map:options.map,difficulty:options.difficulty,cars:[...options.cars],paints:[...options.paints],drill:link?-1:drill,solo:!link&&options.solo,practice:!link&&practice},runSeed,onEvent);
 match.restoreDuo=restoreDuo;
 simTime=0;
 if(match.practice){pre=0;modeSwitch('run');stepWorld(STEP)}
 else {modeSwitch('count');showPre(pre)}
 for(let j=0;j<2;j++){refs[j].count.dataset.key='';refs[j].fallen.dataset.last='';refs[j].who=null}
 lastTime=performance.now();draw();
}
function finishRound(){
 if(mode==='result')return;
 dropInputs();
 const stats=records();
 if(match.practice){
  const p=match.players[0],k=bestIndex(),best=stats.bossPB[k];
  match.newBest=!!p.bossWins&&(!best||p.lastDuel<best);
  if(match.newBest)stats.bossPB[k]=p.lastDuel;
 }else{
 if(match.solo)stats.soloGames++;
 else {stats.games++;if(match.winner>=0)stats.wins[match.winner]++}
 let high=max(...match.players.map(p=>floor(p.z)));
 match.newBest=high>record();
 if(match.newBest)(match.solo?stats.soloBest:stats.best)[bestIndex()]=high;
 }
 resultTime=performance.now();save();modeSwitch('result');openPanel('result');sound.play('finish');
}
function onEvent(i,ev,data){
 if(ev==='finish'){finishRound();return}
 const p=match.players[i];effects[i].event(p,ev,data);
 let rate=ev==='tick'?.9+.06*data:ev==='gem'?.89+.043*(p.gems%6):1;
 if(ev==='knockout')records().defeated[match.world]++;
 if(ev==='learned'){records().mastered[data]++;save()}
 sound.play(ev,match.solo?-1:i,rate);
}
function pauseGame(synced=false,player=0){
 if(mode!=='run'&&mode!=='count')return;
 if(link&&!synced)link.command('pause');
 ui.main.dataset.pausedBy=player===1?'right':'left';
 dropInputs();counter='';modeSwitch('pause');openPanel('pause');
}
function resumeGame(synced=false){
 if(mode!=='pause')return;
 if(link&&!synced)return link.command('ready');
 dropInputs();closePanel();counter='';pre=match.ticks===0?3:1.64;go=0;modeSwitch('count');showPre(pre);lastTime=performance.now()
}
function stepWorld(dt){
 if(mode==='home'){
  simTime+=dt;
  for(let j=0;j<2;j++){
   angle[j]+=inertia[j]*dt;inertia[j]*=Math.exp(-5.4*dt);
   if(abs(inertia[j])<.003)inertia[j]=0;
  }
  return;
 }
 if(mode==='pause'||mode==='result')return;
 if(mode==='count'){
  simTime+=dt;pre=link?min(3,link.remaining()):pre-dt;showPre(pre);
  if(pre<=0){if(match.ticks>0){go=0;counter=''}else go=.53;modeSwitch('run')}
  else return;
 }
 if(mode==='run'){
  if(link)dt=clamp(link.time()-match.time-acc,0,.145);
  acc+=dt;
  while(acc+1e-10>=STEP&&!match.over){
   if(go>0){go-=STEP;if(go<=0)counter=''}
   simTime+=STEP;
   match.tick(STEP);effects[0].tick(STEP);effects[1].tick(STEP);
   acc=max(0,acc-STEP);
  }
  if(!match.over)sound.setMode(match.players.some(p=>p.boss)?'boss':match.players.some(p=>p.q)?'qte':'run');
 }
}
function draw(){
 if(!gfx||!ready)return;
 dirty=false;const fraction=fullView()?1:.5,W=ui.hud.width*fraction,H=ui.hud.height,a=ui.world.width*fraction/ui.world.height;
 ctx.clearRect(0,0,2*W,H);
 if(panel==='gallery'){drawExhibit(gfx,a);return}
 for(let i=0;i<2;i++){
  if(fullView()&&(link?.i??0)!==i)continue;
  if(mode==='home'){
   let p=makePlayer(i,options);
   let theta=angle[i]+(options.gentle?0:sin(simTime*.58)*.048*(i?1:-1));
   let c=cameraFor(p,i,options.map,a,simTime,true,theta);
   gfx.render(c,p,null,null);
  }else{
   const p=match.players[i],fx=effects[i],t=p.dead?min(simTime,p.stopTime+4.18):simTime;
   const c=cameraFor(p,i,match.world,a,t,false,0,options.gentle);
   gfx.render(c,p,match.course,fx);
   const offset=fullView()?0:i*W;
   ctx.save();ctx.beginPath();ctx.rect(offset,0,W,H);ctx.clip();ctx.translate(offset,0);
   if(!options.gentle)screenEffects(ctx,c,p,fx,W,H);
   if(contestFor(p)&&!counter)battleOverlay(ctx,c,p,W,H);
   ctx.restore();
   updateScores(p,counter);
  }
 }
}
function frame(now){
 if(freeze||!ready||document.hidden){lastTime=now;requestAnimationFrame(frame);return}
 const delta=max(0,(now-lastTime)/1000);lastTime=now;
 if(delta>.95&&mode==='run')pauseGame();
 tune(delta);
 const dt=min(delta,.12);stepWorld(dt);
 const animating=panel==='gallery'?galleryAnimating()&&now-stamp>=30:mode==='run'||mode==='count'||(mode==='home'&&!gfx.lite&&(!options.gentle||inertia[0]||inertia[1])&&!panel&&now-stamp>=32);
 if(dirty||animating){draw();stamp=now}
 requestAnimationFrame(frame)
}
async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen({navigationUI:'hide'});
  else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
  else throw Error();
 }catch(e){toast('此浏览器没有开放全屏，可使用系统的全屏功能。')}
 viewport();updateSwitches()
}
function toggleSound(){
 options.audio=!options.audio;sound.adjust();updateSwitches();save();
 if(options.audio)sound.play('tick');toast(options.audio?'已开启声音':'已静音',1.1);
}
function switchCar(i,step){
 options.cars[i]=(options.cars[i]+step+3)%3;angle[i]=0;inertia[i]=options.gentle?0:step*.29;
 updateHome();save();dirty=true;sound.play('map',i)
}
N5Display.surface=()=>ui.world;
window.addEventListener('n5profile',()=>{
 options.quality=[1,0,2][N5Display.rank];
 autoScale=1;lowFrames=headroom=0;
 if(gfx&&ready){viewport();if(panel==='settings')openPanel('settings')}
});
function reflectConfig(key){
 save();updateHome();sound.adjust();dirty=true;
 if(key==='quality'){autoScale=1;lowFrames=headroom=0;viewport()}
 if(panel==='settings')openPanel('settings');
}
function goBack(){
 dropInputs();
 if(panel==='touchTest'){openPanel(probesFrom);return}
 if(panel==='bossGuide'||panel==='obstacles'){openPanel('guide');return}
 if(panel==='skills'&&skillsFrom){openPanel(skillsFrom);return}
 if(panel==='pause'){resumeGame();return}
 if(panel==='result'){enterHome();return}
 if(panel){if(mode==='pause')openPanel('pause');else closePanel();dirty=true;return}
 if(mode==='run'||mode==='count')pauseGame();
}
function doButton(cmd,val){
 if(!ready||!cmd||panel==='result'&&performance.now()-resultTime<180)return;
 if(link){
  if((cmd==='guide'||cmd==='settings'||cmd==='touchTest'||cmd==='skills')&&link.data?.ready[link.i])link.command('cancel');
  if(link.i===1&&cmd==='difficulty'){toast('本局难度由 P1 选择。');return}
  if(link.i===1&&cmd==='map'){toast('P1 选择赛道。');return}
  if(cmd==='toggle'&&val==='assist'&&(mode!=='home'||link.i===1)){toast('由 P1 在选车页设置单指辅助。');return}
 }
 const [i,j]=(val||'').split(':').map(Number);
 switch(cmd){
  case 'players':if(mode==='home'&&!panel&&!link&&options.solo!==(i===1)){
   dropInputs();options.solo=i===1;angle=[0,0];inertia=[0,0];reflectConfig('solo');sound.play('map')
  }break;
  case 'difficulty':if(mode==='home'&&!panel&&(val==='easy'||val==='fast')){
   const pace=paceFor(val);
   if(options.difficulty!==val){
    options.difficulty=val;reflectConfig('difficulty');link?.wake();sound.play('map')
   }
   toast(pace.name+' · '+pace.health+' 格耐久 · '+(pace.easy?'BOSS 五招命中三招':'BOSS 五招全中'),1.85);
  }break;
  case 'gallery':if(!link&&mode==='home'&&!panel){openExhibit(options.map);sound.play('ui')}break;
  case 'modelMap':case 'demo':case 'modelZoom':case 'modelReset':case 'modelClean':
   if(panel==='gallery')exhibitAction(cmd,i);break;
  case 'practice':if(mode==='home'&&!link&&options.solo)startRace(false,null,false,true,-1);break;
  case 'skills':
   skillsFrom=['bossGuide','guide'].includes(panel)?panel:'';
   if(panel==='result'){let k=match.drill;enterHome();if(k>=0)skillsPage=floor(k/10)}
   openPanel('skills');sound.play('ui');break;
  case 'family':skillsPage=clamp(i,0,9);openPanel('skills');sound.play('map');break;
  case 'obstacles':trackHelp=options.map;openPanel('obstacles');sound.play('ui');break;
  case 'hintMap':trackHelp=clamp(i,0,3);openPanel('obstacles');sound.play('map');break;
  case 'drill':if(!link&&i>=0&&i<100&&(mode==='home'||mode==='result')){
   skillsPage=floor(i/10);startRace(false,null,false,true,i)
  }break;
  case 'seat':if(options.solo){
   options.seat=i;dropInputs();reflectConfig('seat');sound.play('ui');
  }break;
  case 'closeGuide':if(mode==='pause')openPanel('pause');else closePanel();break;
  case 'bossGuide':openPanel('bossGuide');sound.play('ui');break;
  case 'start':if(mode==='home'&&!panel)startRace();break;
  case 'map':if(mode==='home'&&!panel){options.map=i;updateHome();save();dirty=true;sound.play('map')}break;
  case 'car':if(mode==='home'&&!panel)switchCar(i,j);break;
  case 'paint':if(mode==='home'&&!panel){options.paints[i]=j;updateHome();save();dirty=true;sound.play('ui',i)}break;
  case 'guide':case 'settings':openPanel(cmd);sound.play('ui');break;
  case 'sound':toggleSound();break;
  case 'full':fullscreen();break;
  case 'touchTest':probesFrom=panel;dropInputs();openPanel('touchTest');sound.play('ui');probeBest=0;break;
  case 'config':{let [key,v]=val.split(':');if(key!=='quality')break;N5Display.set(['balanced','8155','full'][+v]);sound.play('ui');break}
  case 'toggle':options[val]=!options[val];reflectConfig(val);sound.play('ui');break;
  case 'back':goBack();sound.play('ui');break;
  case 'pause':pauseGame(false,i);sound.play('ui');break;
  case 'resume':resumeGame();break;
  case 'restart':startRace();break;
  case 'home':enterHome();sound.play('ui');break;
  case 'finish':if(mode==='run'&&match?.won)match.finish();break;
 }
}
function command(i,name){
 const p=match?.players[i];
 if(mode!=='run'||!p||p.q||p.boss||p.dead)return;
 const b=refs[i].pads[name];
 if(b){b.classList.add('pressed');clearTimeout(b.cool);b.cool=setTimeout(()=>b.classList.remove('pressed'),145)}
 match.action(i,name);
}
function dropInputs(){
 holds.clear();keys.clear();testTouches.clear();match?.clearTouches();
}
function updateProbe(){
 if(panel!=='touchTest')return;
 let total=0;
 for(let i=0;i<2;i++){
  let local=0;
  for(let j=0;j<2;j++){
   let name=i+':'+j;
   const active=[...testTouches.values()].includes(name);
   ui.modal.querySelector('[data-probe="'+name+'"]').classList.toggle('touched',active);
   if(active)local++;
  }
  total+=local;
  set($('probeCount'+i),local+' / 2');
 }
 probeBest=max(probeBest,total);
 set($('probeNote'),fullView()&&probeBest>=2?'双指同时识别成功':probeBest===4?'四指同时识别成功 · 左右互不干扰':'同时识别到 '+total+' 个触点 · 最多 '+probeBest+' 个');
}
function pointerDown(e){
 if(!ready||e.button>0)return;
 if(e.target.closest('input'))return;
 sound.enable();setDevice(e.pointerType==='mouse'?'mouse':'touch',sideAt(e.clientX));
 let el=e.target.closest('button,[data-rotate],[data-probe]');
 if(el?.dataset.do){
  if(el.closest('[inert]'))return;
  e.preventDefault();doButton(el.dataset.do,el.dataset.v);return;
 }
 const pointer=e.pointerId,id='pt'+pointer;
 let item=null;
 if(panel==='touchTest'){
  if(!el?.dataset.probe)return;
  testTouches.set(id,el.dataset.probe);updateProbe();item={type:'probe'};
 }else if(panel==='gallery'){
  item={type:'model',x:e.clientX,y:e.clientY};
 }else if(panel)return;
 else if(mode==='home'){
  if(el?.dataset.rotate===undefined)return;
  let i=+el.dataset.rotate;
  inertia[i]=0;item={type:'rotate',i,prev:e.clientX,time:e.timeStamp};
 }else if(mode==='run'){
  let bounds=ui.main.getBoundingClientRect(),i=sideAt(e.clientX);
  if(!match.players[i]||match.players[i].dead)return;
  if(soloSeat()){
   const r=refs[i].field.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>=r.right)return
  }
  const b=contestFor(match.players[i]);
  if(b){
   if(b.phase!=='attack'||!b.trial)return;
   item={type:'challenge',i,trial:b.trial,step:b.trial.step};
   aimGesture(e,i,'down')
  }
  else if(el?.dataset.pad){
   let [owner,name]=el.dataset.pad.split(':');
   if(i!==+owner)return;
   command(i,name);item={type:'direct',i};
  }else{
   item={type:'swipe',i,x:e.clientX,y:e.clientY,step:clamp(min(bounds.width*(fullView()?1:.5),bounds.height)*.051,14,44)};
  }
 }
 if(item){
  e.preventDefault();holds.set(id,item);
  try{ui.main.setPointerCapture(pointer)}catch(_){}
 }
}
function pointerMove(e){
 const h=holds.get('pt'+e.pointerId);if(!h)return;
 if(h.type==='model'&&panel==='gallery')moveExhibit(h,e);
 else if(h.type==='challenge'&&mode==='run'){
  if(contestFor(match.players[h.i])?.trial===h.trial&&h.step===h.trial.step)aimGesture(e,h.i,'move');
 }else if(h.type==='rotate'&&mode==='home'){
  const dx=e.clientX-h.prev,v=dx*8.61/ui.main.clientWidth;
  if(gfx?.lite){
   if(abs(dx)>clamp(ui.main.clientWidth*.054,36,95)){switchCar(h.i,dx>0?-1:1);h.type='used'}
   return
  }
  angle[h.i]+=v;
  h.velocity=clamp(v*1000/max(e.timeStamp-h.time,10),-4.65,4.65);
  h.prev=e.clientX;h.time=e.timeStamp;dirty=true;
 }else if(h.type==='swipe'&&!h.acted&&mode==='run'){
  let dx=e.clientX-h.x,dy=e.clientY-h.y;
  if(max(abs(dx),abs(dy))<h.step)return;
  h.acted=true;
  command(h.i,abs(dx)>abs(dy)?dx<0?'left':'right':dy<0?'up':'down');
 }
}
function pointerEnd(e){
 const id='pt'+e.pointerId,h=holds.get(id);
 if(!h)return;
 if(h.type==='challenge'){
  if(e.type==='pointerup'&&mode==='run'&&contestFor(match.players[h.i])?.trial===h.trial&&h.step===h.trial.step)aimGesture(e,h.i,'up');
  else match?.release(id)
 }else if(e.type==='pointerup')pointerMove(e);
 if(h.type==='probe'){testTouches.delete(id);updateProbe()}
 if(h.type==='rotate')inertia[h.i]=!options.gentle&&e.timeStamp-h.time<85?h.velocity||0:0;
 holds.delete(id)
}
function keyDown(e){
 if(!ready||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
 const key=e.code;
 if(e.target?.tagName==='INPUT'&&key!=='Escape')return;
 if(['Space','Enter'].includes(key)&&e.target?.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
 if(!(padKeys[key]||['Escape','Space','Enter','KeyF','KeyM','KeyP','KeyH','Digit1','Digit2','Digit3','Digit4'].includes(key)))return;
 e.preventDefault();if(e.repeat||keys.has(key))return;
 keys.add(key);sound.enable();setDevice('keyboard',options.solo?0:padKeys[key]?.[0]);
 if(key==='Escape')return goBack();
 if(key==='KeyM'){toggleSound();if(panel==='settings')openPanel(panel);return}
 if(key==='KeyF')return fullscreen();
 if(panel){
  if(panel==='gallery')return keyExhibit(key);
  if(panel==='pause'&&['Space','Enter','KeyP'].includes(key))resumeGame();
  else if(panel==='result'&&['Enter','Space'].includes(key)){if(performance.now()-resultTime>=180)startRace()}
  else if(key==='Enter')goBack();return;
 }
 if(mode==='home'){
  if(key==='Space'||key==='Enter')startRace();
  else if(key==='KeyH')openPanel('guide');
  else if(key.startsWith('Digit'))doButton('map',''+(+key.slice(-1)-1));
  else if(padKeys[key]&&['left','right'].includes(padKeys[key][1]))switchCar(options.solo?0:padKeys[key][0],padKeys[key][1]==='right'?1:-1);
  return;
 }
 if(['Space','KeyP'].includes(key))return pauseGame();
 if(key==='Enter'&&match?.won)return match.finish();
 if(mode==='run'&&padKeys[key]){
  const [base,cmd]=padKeys[key],i=match.solo?0:base;
  command(i,cmd)
 }
}
function listen(){
 const main=ui.main;
 main.addEventListener('pointerdown',pointerDown);
 main.addEventListener('wheel',wheelExhibit,{passive:false});
 window.addEventListener('pointermove',pointerMove);
 for(let k of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(k,pointerEnd);
 main.addEventListener('contextmenu',e=>e.preventDefault());
 main.addEventListener('click',e=>{let el=e.target.closest('button');if(!el||e.detail!==0||el.closest('[inert]'))return;
  if(el.dataset.do)doButton(el.dataset.do,el.dataset.v);
  if(el.dataset.pad){let [k,s]=el.dataset.pad.split(':');command(+k,s)}
 });
 main.addEventListener('input',e=>{let id=e.target.dataset.range;if(!id)return;
  options[id]=e.target.valueAsNumber/100;set($('out'+id),e.target.value+'%');save();sound.enable();sound.adjust();
 });
 main.addEventListener('change',e=>{if(e.target.dataset.range==='sfx')sound.play('tick')});
 window.addEventListener('keydown',keyDown);
 window.addEventListener('keyup',e=>{keys.delete(e.code);match?.release('kbd'+e.code)});
 window.addEventListener('blur',()=>{
  if(link&&!document.hidden){
   for(let key of keys)match?.release('kbd'+key);
   keys.clear();return;
  }
  dropInputs();if(panel==='touchTest')updateProbe();pauseGame()
 });
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){dropInputs();if(link?.data?.ready[link.i])link.command('cancel');pauseGame();sound.quiet()}
  else{dirty=true;lastTime=performance.now();sound.adjust();if(sound.ctx&&mode==='home')sound.enable()}
 });
 window.addEventListener('resize',viewport);
 // Safe-area insets can change independently of the browser window.
 if(typeof ResizeObserver==='function'){
  let lastW=main.clientWidth,lastH=main.clientHeight;
  new ResizeObserver(()=>{
   const w=main.clientWidth,h=main.clientHeight;
   if(w&&h&&(w!==lastW||h!==lastH)){
    lastW=w;lastH=h;window.CarArcade?.invalidate?.();viewport()
   }
  }).observe(main);
 }
 document.addEventListener('fullscreenchange',()=>{viewport();updateSwitches()});
}
function monitorGPU(canvas,sky){
 let recovery=0;
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();
  if(canvas!==ui.world||recovery)return;
  pauseGame();ready=false;fail('图形设备暂时中断，正在恢复游戏…');
  recovery=setTimeout(async()=>{
   if(canvas!==ui.world||ready)return;
   try{await buildGraphics(sky,true);ready=true;draw();$('loading').hidden=true;lastTime=performance.now()}
   catch(e){fail('图形设备中断，请重新打开游戏。')}
  },2500);
 });
 canvas.addEventListener('webglcontextrestored',async()=>{
  if(canvas!==ui.world||ready)return;
  clearTimeout(recovery);recovery=0;
  try{await buildGraphics(sky,false,true);ready=true;draw();$('loading').hidden=true;lastTime=performance.now()}
  catch(e){fail('请重新打开游戏。')}
 });
}
async function loadingProgress(value,prompt){
 const bar=$('loadbar');
 $('progressValue').hidden=false;set($('progressValue'),Math.round(value*100)+'%');
 bar.hidden=false;bar.style.setProperty('--fill',Math.round(value*100)+'%');
 set($('loadtext'),prompt+'…');
 await new Promise(done=>setTimeout(done,11))
}
async function buildGraphics(sky,lite=false,reuse=false){
 if(!lite){
  try{
   await loadingProgress(.068,'正在准备车身、岩壁和道路材质');
   const pending=new Graphics(ui.world);
   stampLoad('startKit');
   const [cars,textures]=await Promise.all([carsFrom(DATA.fleet),opticalKit()]);stampLoad('decoded');
   await pending.complete(cars,sky,textures,loadingProgress);
   gfx=pending;
   if(!reuse)monitorGPU(ui.world,sky);
  }catch(e){console.warn('WebGL renderer unavailable', e.stack||e);lite=true}
 }
 if(lite){
  let canvas=ui.world.cloneNode(false);ui.world.replaceWith(canvas);ui.world=canvas;
  await loadingProgress(.45,'正在准备兼容画面');gfx=await LiteGraphics.create(canvas,sky);
  await loadingProgress(.98,'即将出发');
  for(let area of document.querySelectorAll('[data-rotate]'))area.setAttribute('aria-label','左右滑动换车');
 }
 ui.main.classList.toggle('lightweight',!!gfx.lite);N5Display.compatible=!!gfx.lite;viewport();
}
async function loadGame(){
 const sky=await Promise.all(DATA.sky.map(src=>{let im=new Image();im.src=src;return im.decode().then(()=>im)}));
 ctx=ui.hud.getContext('2d');buildHome();buildPlay();
 set($('loadtext'),'正在点亮赛道…');
 // Honour the explicit compatibility checkbox in the LAN launcher and the
 // offline hash. A vehicle's default smooth profile still supports live 3D.
 const localLite=location.hash==='#lite'&&(location.protocol==='file:'||typeof createLink==='function');
 const lite=localLite||!DATA.fleet.data;
 await buildGraphics(sky,lite);
 listen();enterHome();ready=true;draw();$('loading').hidden=true;lastTime=performance.now();
 if(gfx.lite)toast('兼容画面 · 左右滑动车辆可换车',2.7);
 if(link){link.mount();viewport();draw()}
 requestAnimationFrame(frame);
}
loadGame().catch(e=>{console.error(e);fail('游戏启动失败，请用新版 Chrome 或 Edge 重新打开。')});

