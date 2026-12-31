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
// Driver physics, rendering and gesture judging stay on the corresponding screen.
// The left screen owns the shared course, countdown, pause, and final result.
function raceRoom(){
 const d={phase:'home',rev:0,round:0,seed:0,cars:options.cars.slice(),paints:options.paints.slice(),map:options.map,
   assist:options.assist,difficulty:options.difficulty,ready:[false,false],online:[true,true],scores:[],why:''};
 let base=0,target=0;
 const now=()=>performance.now()/1000;
 const elapsed=t=>base+(d.phase==='race'?max(0,t-target):0);
 const change=name=>{d.phase=name;d.rev++;d.ready=[false,false]};
 const blank=()=>({z:0,v:0,tick:0,health:d.difficulty==='easy'?5:3,gems:0,clears:0,success:0,tests:0,bossWins:0,bossHits:0,bossTrials:0,stage:1});
 const num=(x,maxValue,old=0)=>Number.isInteger(x)&&x>=0&&x<=maxValue?x:old;
 const same=o=>o.map===d.map&&o.assist===d.assist&&o.difficulty===d.difficulty;
 function take(i,o){
   if(!o||typeof o!=='object')return;
   const t=now();
   if(o.phase==='home'&&d.phase==='home'){
     const car=num(o.car,2,d.cars[i]),paint=num(o.paint,5,d.paints[i]);
     if(car!==d.cars[i]||paint!==d.paints[i])d.ready[i]=false;
     d.cars[i]=car;d.paints[i]=paint;
     if(!i&&!same(o)){
       d.map=num(o.map,3);d.assist=!!o.assist;d.difficulty=o.difficulty==='fast'?'fast':'easy';
       d.ready=[false,false]
     }
   }
   if(o.round===d.round&&(d.phase==='race'||d.phase==='pause')){
     const s=o.score,p=d.scores[i];
     if(p.health&&s&&Number.isInteger(s.tick)&&s.tick>=p.tick&&s.tick<=elapsed(t)*120+65&&
       Number.isFinite(s.z)&&s.z>=p.z&&s.z<=(s.tick/120+.25)*60){
       p.z=s.z;p.tick=s.tick;p.v=Number.isFinite(s.v)?clamp(s.v,0,60):0;
       p.health=min(p.health,num(s.health,5,p.health));
       for(const k of ['gems','clears','success','tests','bossWins','bossHits','bossTrials','stage'])p[k]=max(p[k],num(s[k],1e8));
     }
     if(!d.scores.some(s=>s.health))change('result')
   }
   if(o.rev!==d.rev||o.phase!==d.phase)return;
   if(o.op==='cancel')d.ready[i]=false;
   if(o.op==='home'&&d.phase!=='home'){base=0;change('home')}
   if(o.op==='pause'&&d.phase==='race'){base=elapsed(t);change('pause')}
   if(o.op==='ready'&&d.phase!=='race'&&(d.phase!=='home'||same(o))){
     d.ready[i]=!d.ready[i];
     if(d.ready.every(Boolean)){
       if(d.phase==='pause')target=t+(base>.01?1.86:3.15);
       else{
         d.seed=crypto.getRandomValues(new Uint32Array(1))[0];d.round++;
         target=t+3.25;base=0;d.scores=[blank(),blank()]
       }
       change('race')
     }
   }
   if(o.op==='claim'&&d.phase==='race'){
     const p=d.scores[i],q=d.scores[1-i];
     if(p.health&&!q.health&&floor(p.z)>floor(q.z))change('result')
   }
 }
 return {take,state(){
   const t=now();
   return {...d,delay:d.phase==='race'?max(0,target-t):0,elapsed:elapsed(t),ready:d.ready.slice(),paints:d.paints.slice(),cars:d.cars.slice(),scores:d.scores.map(p=>({...p}))}
 }}
}
class LaneLink{
 constructor(ch){
   this.ch=ch;this.i=ch.seat;this.j=1-this.i;this.round=0;this.syncAt=0;this.offset=0;
   this.rev=-1;this.data=null;this.serial=0;this.pending='';this.stopped=false;this.missing=false;
   this.title=document.title;
 }
 mount(){
   const side=this.i+1;
   document.title='P'+side+' · 理想大逃亡';
   document.documentElement.classList.add('linked','seat'+side);
   ui.home.querySelector('.rivalry').innerHTML='<div class="rule" id="partner"></div>';
   const status=document.createElement('div');status.id='networkStatus';status.hidden=true;ui.main.appendChild(status);
   if(!this.i)this.room=raceRoom();
   this.ch.onmessage=o=>{
     if(this.i){
       if(!['home','pause','result','race'].includes(o?.phase)||!Array.isArray(o.scores)||!Array.isArray(o.ready))return;
       this.receive(o,clamp(this.ch.rtt/2,0,125))
     }else{
       // Record P1's newest settings before accepting P2's ready message.
       this.room.take(0,this.payload(''));this.room.take(1,o);
       this.publish()
     }
   };
   this.sync();
 }
 publish(){
   if(this.stopped||!this.ch.active)return;
   const d=this.room.state();
   this.ch.send(d);if(!this.stopped)this.receive(d,0)
 }
 command(name){if(!this.stopped&&this.data)this.sync(name)}
 wake(){this.sync()}
 sync(op=''){
   clearTimeout(this.timer);
   if(this.stopped||!this.ch.active)return;
   if(this.i)this.ch.send(this.payload(op));
   else{
     this.room.take(0,this.payload(op));
     this.publish()
   }
   if(!this.stopped)this.timer=setTimeout(()=>this.sync(),this.data?.phase==='race'?(this.i?67:135):185)
 }
 stop(){
   this.stopped=true;clearTimeout(this.timer);
   document.documentElement.classList.remove('linked','seat1','seat2');
   document.title=this.title;$('networkStatus')?.remove()
 }
  time(){
  let dt=(performance.now()-this.syncAt)/1000;
  return dt<0&&this.offset<=0?dt:this.offset+max(0,dt)
 }
 remaining(){return max(0,(this.syncAt-performance.now())/1000)}
 payload(op){
  let o={i:this.i,n:++this.serial,round:this.round,rev:this.rev,op,
   phase:this.data?.phase||'home',car:options.cars[this.i],paint:options.paints[this.i],map:options.map,difficulty:options.difficulty,assist:options.assist};
  if(match&&this.round){
   let p=match.players[this.i];
   o.score={z:p.z,v:p.v,tick:match.ticks,health:p.health,gems:p.gems,clears:p.clears,success:p.success,tests:p.tests,bossWins:p.bossWins,bossHits:p.bossHits,bossTrials:p.bossTrials,stage:p.stage}
  }
  return o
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
let garageBeforeLink;
function garageScreen(ch){
 dropInputs();closePanel();match=null;
 if(ch){
   garageBeforeLink={options,storageKey};link=new LaneLink(ch);storageKey+='.screen'+link.i;options=readOptions();
   if(!link.i)Object.assign(options,{map:garageBeforeLink.options.map,difficulty:garageBeforeLink.options.difficulty,assist:garageBeforeLink.options.assist});
   options.cars[link.i]=garageBeforeLink.options.cars[link.i];options.paints[link.i]=garageBeforeLink.options.paints[link.i]
 }else{
   link?.stop();link=null;
   if(garageBeforeLink){options=garageBeforeLink.options;storageKey=garageBeforeLink.storageKey;garageBeforeLink=null}
 }
 for(const [k,v] of Object.entries(padKeys))v[0]=link?link.i:+k.startsWith('Arrow');
 buildHome();buildPlay();enterHome(true);link?.mount();viewport();draw();sound.adjust()
}

// Use the original challenge recognizer. The two sticks are separate fingers.
// A path magnet follows the player's heading, never a timer or a solved path.
function driveGesture(c,i,q){
 const s=currentStep(q),p=c.slot.extra;
 if(!s||q.done||q.lost)return;
 const r=refs[i].field.getBoundingClientRect(),scale=min(r.height,r.width/1.46);
 if(!scale)return;
 if(p.step!==s){p.step=s;p.hands=[{},{}]}
 const point=n=>trialNode(n,s.t),two=s.kind==='duo'||s.anchor;
 const cursor=(j,pos,down)=>CarArcade.aim({side:c.slot.side+2*j},r.left+r.width/2+pos.x*.001*scale,r.top+pos.y*.001*r.height,down);
 for(let j=0;j<(two?2:1);j++){
   if(q.done||q.lost||currentStep(q)!==s)break;
   const a=p.hands[j],id='gp'+i+j,idx=s.idx||0,anchor=!!s.anchor&&j===1;
   const held=j?c.held(6)||c.held(2):c.held(7)||c.held(0);
   const current=s.contacts.indexOf(id);
   let dx=j?c.rx:c.x,dy=j?c.ry:c.y;
   if(!j&&!dx&&!dy){dx=+c.held(15)-c.held(14);dy=+c.held(13)-c.held(12)}
   let power=Math.hypot(dx,dy);
   const kind=s.kind,job=s.jobs?.[idx],path=s.paths?.[j]||s.path;
   const start=anchor?s.anchor:kind==='tap'?null:kind==='time'?s.spots[idx]:kind==='hold'?point(s.point):
     kind==='swipe'?s.origins?.[idx]||s.base:job?point(job.a):path?.[0];
   if(!a.pos||!a.down&&start)a.pos=start?{...start}:{x:0,y:500};
   const pos=a.pos;
   if(kind==='tap'&&!anchor){
     const nodes=s.nodes.map(point);
     if(a.n===undefined)a.n=nodes.reduce((n,v,k)=>gap(pos,v)<gap(pos,nodes[n])?k:n,0);
     if(c.nav>=0){
       const next=CarArcade.nearest(nodes,nodes[a.n],c.nav,b=>[b.x,b.y]);
       a.n=nodes.indexOf(next)
     }
     if(c.hit(4)||c.hit(5))a.n=(a.n+nodes.length+(c.hit(4)?-1:1))%nodes.length;
     Object.assign(pos,nodes[a.n])
   }else if((start&&kind==='time')||anchor)Object.assign(pos,start);
   else if(kind==='hold'&&power<.08&&gap(pos,start)<80)Object.assign(pos,start);
   else if(held&&a.down&&current>=0){
     let target=path?.[s.cursors[current]];
     if(job)target=job.via?.[s.via]||point(job.b);
     let speed=1430*c.dt;
     if(kind==='swipe'){
       if(power>.24){
         a.dx=dx/power;a.dy=dy/power;
         const len=c.held(4)?135:325;
         pos.x=start.x+a.dx*len;pos.y=start.y+a.dy*len
       }
     }else if(power>.07&&target){
       const d=gap(pos,target),dot=(dx*(target.x-pos.x)+dy*(target.y-pos.y))/max(.01,d*power);
       // On obstacle challenges keep a free stick until the last approach.
       // A magnet pulling diagonally towards the finish could cross the mine.
       const free=job?.trap&&(d>165||segmentDist(job.trap,pos,target)<job.trap.r+26);
       if(!free&&(dot>(job?.trap ? .65 : .23)||d<24)){
         const t=min(1,speed*min(1,power*1.5)/max(.1,d));
         pos.x+=(target.x-pos.x)*t;pos.y+=(target.y-pos.y)*t
       }else if(!path){pos.x+=speed*dx;pos.y+=speed*dy}
     }else if(!path){pos.x+=speed*dx;pos.y+=speed*dy}
   }
   pos.x=clamp(pos.x,-725,725);pos.y=clamp(pos.y,0,1000);
   cursor(j,pos,held);
   if(s.t<s.preview){a.down=false;continue}
   if(held!==!!a.down||held&&current>=0){
     const action=held?(a.down?'move':'down'):'up';
     duelInput(match,i,action,id,pos.x,pos.y,options.assist);
   }
   a.down=held
 }
}
function parkDrive(slot){
 const p=slot.extra;
 if(p.step){
   CarArcade.hideAim(slot);CarArcade.hideAim({side:slot.side+2});p.step=null
 }
}
CarArcade.use({
 room:'dash',ready:()=>ready,home:()=>mode==='home'&&!panel,paused:()=>panel==='pause'||panel==='result',
 place:(a,w,h)=>{
   if(panel)return [82,6.7,true];
   const logo=ui.home.querySelector('.tools .logotype')?.getBoundingClientRect();
   const actions=ui.home.querySelector('.topActions')?.getBoundingClientRect();
   if(!logo||!actions)return [64,6.12,true];
   if(a<=1.1||link){
     const end=actions.right;
     return [(logo.right+end)*50/w,Math.max(actions.bottom+19,logo.y+logo.height*.5)*100/h,true,end-logo.right-14]
   }
   const toggle=ui.home.querySelector('.rivalry').getBoundingClientRect();
   const start=toggle.top<actions.bottom?Math.max(logo.right,toggle.right):logo.right;
   return [(start+actions.left)*50/w,(actions.y+actions.height*.5)*100/h,true,actions.left-start-12]
 },layoutKey:()=>[panel,!!link,!!ui.home.querySelector('.topActions')],
 unlock:()=>sound.enable(),
 guide:()=>({title:'理想大逃亡',
   rows:[['方向键','车库导航 / 左右换道 · 上跳下滑'],[[4,5],'换车 / 点选挑战切换目标'],[0,'确认 / 跳跃'],[1,'返回 / 滑铲'],[2,'车库换色'],[3,'单人与双人切换'],[9,'准备比赛 / 暂停 / 继续'],[7,'左摇杆操作第一个触点'],[6,'右摇杆操作第二个触点']],
   note:'挑战中按住扳机沿线推摇杆，点选可用方向键。短划时同时按左肩键。双屏开赛和继续时，两边都要准备。'}),
 join:ch=>garageScreen(ch),leave:()=>garageScreen(null),
 lost:()=>pauseGame(),onOpen(){if(link)pauseGame()},
 release(slot){parkDrive(slot);match?.clearTouches()},
 control(c){
   const {hit,slot}=c,i=options.solo?0:c.who;
   if(mode!=='run'||!contestFor(match?.players[i]))parkDrive(slot);
   if(hit(9)){
     if(panel==='pause')resumeGame();
     else if(panel==='result'||mode==='home'&&!panel)startRace();
     else if(!panel)pauseGame();
     else goBack();
     return
   }
   if(panel){CarArcade.nav(c,ui.modal,'[data-do="resume"],[data-do="restart"],[data-do="back"]',goBack);return}
   if(mode==='home'){
     if(hit(4)||hit(5))switchCar(i,hit(5)?1:-1);
     else if(hit(2))doButton('paint',i+':'+((options.paints[i]+1)%6));
     else if(hit(3)&&!link)doButton('players',options.solo?'2':'1');
     else CarArcade.nav(c,ui.home,'.playNow',()=>openPanel('settings'));
     if(c.active&&link)link.wake();
     return
   }
   if(mode!=='run'||!match||match.players[i]?.dead)return;
   if(match.won&&hit(3)){match.finish();return}
   const b=contestFor(match.players[i]);
   if(b?.phase==='attack'&&b.trial){driveGesture(c,i,b.trial);return}
   parkDrive(slot);
   if(hit(14)||hit(4))command(i,'left');
   else if(hit(15)||hit(5))command(i,'right');
   if(hit(0)||hit(12))command(i,'up');
   else if(hit(1)||hit(13))command(i,'down')
 }
});
