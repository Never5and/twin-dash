// Optional same-LAN two-window mode. No sockets or requests in a standalone game.
function createLink(){
 const seat=location.pathname.match(/^\/[0-9]{6}\/p([12])$/);
 if(!seat||!/^https?:$/.test(location.protocol))return null;
 return new LaneLink(Number(seat[1])-1)
}
class LinkedRace extends Match{
 tick(dt=STEP){
  if(this.over)return;
  this.time+=dt;this.ticks++;
  let p=this.players[link.i],other=this.players[1-link.i];
  this.course.extend(p.roadZ+255);
  this.move(p,dt);this.remote();
  if(other.dead&&!p.dead&&floor(p.z)>floor(other.z)&&!this.won){
   this.won=true;this.notify(p,'won');
  }
  if(this.ticks%180===0){
   this.course.prune(p.roadZ);
   for(const group of [p.taken,p.broken,p.spent])for(const o of group)if(o.z<p.roadZ-32)group.delete(o);
  }
 }
 remote(){
  const k=1-link.i,o=this.players[k],s=link.data?.scores[k];
  if(!s||link.data.round!==link.round)return;
  if(s.health===0&&!o.dead)o.stopTime=this.time;
  Object.assign(o,s,{dead:s.health===0});
  if(!o.dead&&link.data.phase==='race')o.z=max(0,s.z+s.v*clamp(this.time-s.tick/120,-.09,.224));
 }
 finish(){if(!this.over&&this.won)link.command('claim')}
}
class LaneLink{
 constructor(i){
  this.i=i;this.j=1-i;
  this.who=Array.from(crypto.getRandomValues(new Uint8Array(14)),v=>v.toString(16).padStart(2,'0')).join('');
  this.serial=0;this.round=0;this.syncAt=0;this.offset=0;this.transition=-1;
  this.last=0;this.pending='';this.busy=false;this.stopped=false;this.timer=0;this.missing=false;
  this.data=null;this.rev=-1;
 }
 mount(){
  const side=this.i+1;
  document.title='P'+side+' · 理想大逃亡';
  document.documentElement.classList.add('linked','seat'+side);
  document.querySelector('#home .rivalry').innerHTML='<div class="rule" id="partner"></div>';
  const ribbon=document.createElement('div');ribbon.id='networkWait';
  ribbon.innerHTML='<strong></strong><span></span><a href="./">返回入口</a>';ui.main.appendChild(ribbon);
  const status=document.createElement('div');status.id='networkStatus';status.hidden=true;ui.main.appendChild(status);
  this.wait('正在加入 P'+side,'正在与局域网主机同步…');
  window.addEventListener('online',()=>this.wake());
  window.addEventListener('pagehide',e=>{
   if(e.persisted)return;
   this.stopped=true;clearTimeout(this.timer);
   if(this.data){
    const envelope=this.payload('leave');
    navigator.sendBeacon?.('./state',new Blob([JSON.stringify(envelope)],{type:'application/json'}))
   }
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)this.wake()});
  this.sync()
 }
 wait(a,b){
  const div=$('networkWait');if(!div)return;
  div.hidden=!a;if(a){set(div.children[0],a);set(div.children[1],b)}
 }
 time(){
  let dt=(performance.now()-this.syncAt)/1000;
  return dt<0&&this.offset<=0?dt:this.offset+max(0,dt)
 }
 remaining(){return max(0,(this.syncAt-performance.now())/1000)}
 command(name){
  if(!this.data||this.stopped||this.missing||this.pending===name)return;
  this.pending=name;this.wake();
 }
 wake(){clearTimeout(this.timer);if(!this.busy&&!this.stopped)this.timer=setTimeout(()=>this.sync(),0)}
 payload(op){
  let o={who:this.who,i:this.i,n:++this.serial,round:this.round,rev:this.rev,op,
   phase:this.data?.phase||'home',car:options.cars[this.i],paint:options.paints[this.i],map:options.map,difficulty:options.difficulty,assist:options.assist};
  if(match&&this.round){
   let p=match.players[this.i];
   o.score={z:p.z,v:p.v,tick:match.ticks,health:p.health,gems:p.gems,clears:p.clears,success:p.success,tests:p.tests,bossWins:p.bossWins,bossHits:p.bossHits,bossTrials:p.bossTrials,stage:p.stage}
  }
  return o
 }
 async sync(){
  if(this.busy||this.stopped)return;
  this.busy=true;let t0=performance.now(),op=this.pending;this.pending='';
  let stop=new AbortController(),watch=setTimeout(()=>stop.abort(),1170);
  try{
   let res=await fetch('./state',{method:'POST',cache:'no-store',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(this.payload(op)),signal:stop.signal});
   if(!res.ok){if(res.status===404)this.wait('本次联机已结束','请打开电脑上新显示的入口网址。');throw Error('status '+res.status)}
   let data=await res.json(),now=performance.now();
   if(this.stopped)return;
   if(data.error){
    if(data.error==='busy'){this.wait('P'+(this.i+1)+' 已有玩家','可返回选择另一侧。原页面离开后会自动重试。');this.missing=true;return}
    throw Error(data.error)
   }
   this.wait('');this.last=now;this.missing=false;
   this.receive(data,clamp((now-t0)*.5,0,100));
  }catch(e){
   if(e.name!=='AbortError'&&e.name!=='TypeError'&&e.message!=='Failed to fetch'&&!/^status [0-9]+$/.test(e.message))console.warn('局域网连接',e.message);
   if(!this.stopped&&(!this.last||performance.now()-this.last>1420)){
    this.missing=true;
    if(mode==='run'||mode==='count'){pauseGame(true);this.pending='pause'}
    if(!this.last)this.wait('等待电脑重新连接','请检查同一局域网内的启动窗口。页面会自动重试。');
    this.refresh();
   }
  }finally{
   clearTimeout(watch);this.busy=false;
   if(!this.stopped){
    let dt=this.missing?560:this.pending?0:this.data?.phase==='race'?81:169;
    this.timer=setTimeout(()=>this.sync(),dt)
   }
  }
 }
 receive(d,lag){
  const old=this.data,prev=old?.phase;
  this.rev=d.rev;this.data=d;
  let changed=prev!==d.phase;
  if(d.phase==='home'){
   if(match||changed&&prev){enterHome(true);if(prev&&prev!=='result')toast('双方已返回选车',1.65)}
   let update=false;
   if(this.i&&(d.map!==options.map||d.difficulty!==options.difficulty||d.assist!==options.assist)){
    options.map=d.map;options.difficulty=d.difficulty;options.assist=d.assist;update=true;
   }
   options.cars[this.j]=d.cars[this.j];options.paints[this.j]=d.paints[this.j];
   if(update){updateHome();if(panel==='guide'||panel==='settings'||panel==='bossGuide'||panel==='skills')openPanel(panel);dirty=true}
  }else{
   const fresh=d.round!==this.round||!match;
   if(fresh){
    this.round=d.round;
    Object.assign(options,{map:d.map,difficulty:d.difficulty,cars:d.cars.slice(),paints:d.paints.slice(),assist:d.assist});
    updateHome();save();startRace(false,d.seed,true);
   }
   if(match&&!match.over)match.remote();
   if(d.phase==='race'){
    const goAt=performance.now()+d.delay*1000-lag;
    if(d.delay>0||changed||fresh){
     this.syncAt=goAt;this.offset=d.elapsed;
    }else{
     const err=d.elapsed+lag/1000-this.time();
     if(abs(err)>.13){this.syncAt=goAt;this.offset=d.elapsed}
     else this.offset+=clamp(err*.13,-.002,.002)
    }
    if(!fresh&&mode==='pause'&&changed)resumeGame(true);
    if(document.hidden&&mode!=='pause')pauseGame();
   }else if(d.phase==='pause'){
    if(mode!=='pause')pauseGame(true);
   }else if(d.phase==='result'&&match&&!match.over){
    d.scores.forEach((s,k)=>Object.assign(match.players[k],s,{dead:s.health===0}));
    Match.prototype.finish.call(match);
   }
  }
  this.refresh()
 }
 refresh(){
  const d=this.data,bar=$('networkStatus');
  if(!d||!bar)return;
  let me=d.ready[this.i],other=d.ready[this.j],online=d.online[this.j],peer='P'+(this.j+1);
  const chip=online?(other?'已准备':FLEET[d.cars[this.j]]):'等待加入';
  let partner=$('partner');
  set(partner,peer+' · '+chip);partner.classList.toggle('online',online);
  const first=ui.home.querySelector('.playNow');
  set(first.querySelector('span'),me?'取消准备':'准备比赛');
  first.classList.toggle('waiting',me);
  let status=this.missing?'网络中断，正在重连…':!online?'等待 '+peer+' 加入':me?'已准备，等待 '+peer:other?peer+' 已准备':panel==='pause'?'双方准备后继续比赛':panel==='result'?'双方准备后再来一局':'双方准备后同步出发';
  if(panel==='pause'&&d.phase==='pause'&&match){
   const lines=ui.modal.querySelectorAll('.pairDist strong');
   d.scores.forEach((v,j)=>{if(lines[j])set(lines[j],floor(v.z)+' m')});
   if(d.why==='offline'&&online&&!this.missing&&!me&&!other)status='已重新连接 · 双方准备后继续比赛';
  }
  bar.hidden=!this.missing&&(panel!==''&&panel!=='pause'&&panel!=='result'||mode==='run'||mode==='count');
  if(!bar.hidden)set(bar,status);
  if(panel==='pause'||panel==='result'){
   const b=ui.modal.querySelector('[data-do="'+(panel==='result'?'restart':'resume')+'"]');
   const title=me?'取消准备':panel==='result'?'准备再战':'准备继续';
   if(b&&b.dataset.wait!==title){b.dataset.wait=title;b.innerHTML=icon(me?'check':'play')+title}
  }
  if(this.i===1){
   const s=ui.home.querySelector('.currentCourse strong');
   set(s,'P1 选赛道');
  }
 }
}

