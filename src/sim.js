'use strict';
// The simulation is independent of the renderer, input devices and viewport size.
const PI=Math.PI, TAU=PI*2, {sin,cos,abs,min,max,floor,sqrt,pow}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(v,b)), lerp=(a,b,t)=>a+(b-a)*t;
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function hash(n){n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return ((n^(n>>>16))>>>0)/4294967296}
function randomStream(seed){return ()=>hash(seed+=0x6d2b79f5)}
const WORLDS=[
 {name:'晴湾海岸',en:'SUNLIT BAY',symbol:'wave',tint:'#00e3db'},
 {name:'枫岚古道',en:'MAPLE PASS',symbol:'leaf',tint:'#ff9850'},
 {name:'极光雪谷',en:'AURORA VALE',symbol:'flake',tint:'#68f4fc'},
 {name:'霓虹空港',en:'NEON PORT',symbol:'city',tint:'#f885ea'}
];
const FLEET=['MEGA Home','L9 Livis','i6 Max'];
const TEAM=['#2df0ed','#ff8752'];
const PAINTS=['#1bd6e5','#ff6c2b','#f5f5ff','#ffb71c','#9167ff','#84dd95'];
const STEP=1/120,LANE=3.65,ENERGY=18,ROAD_SPAN=34;
const bit=lane=>1<<(lane+1);
const STAGE_SECONDS=15,TOP_STAGE=7,MAX_CRUISE=47.8,MIN_SPACE=.756;
// Keep the original curve as the default for saved replays and simulations.
const PACES={
 fast:{key:'fast',name:'疾速',easy:false,health:3,start:30.4,top:MAX_CRUISE,spaceStart:1,spaceEnd:MIN_SPACE,ramp:49,stage:STAGE_SECONDS,
       jump:.763,duck:.757,lock:.777,reveal:.87,cue:1.56,act:.483,required:5},
 easy:{key:'easy',name:'简单',easy:true,health:5,start:20,top:100/3,spaceStart:1.24,spaceEnd:1,ramp:78,stage:24,
       jump:1.025,duck:1.02,lock:1.19,reveal:1.31,cue:2.12,act:.706,required:3}
};
function paceFor(key){return key==='easy'?PACES.easy:PACES.fast}
function intensity(t,pace=PACES.fast){return 1-Math.exp(-max(0,t)/pace.ramp)}
function cruise(t,pace=PACES.fast){return lerp(pace.start,pace.top,intensity(t,pace))}
function spacing(t,pace=PACES.fast){return lerp(pace.spaceStart,pace.spaceEnd,intensity(t,pace))}
function stageFor(t,pace=PACES.fast){return min(TOP_STAGE,1+floor(t/pace.stage))}
function ahead(p,e){return (e.z-p.roadZ)*p.space}
function onCourse(p){return !p.boss&&!p.q&&!p.dead}
function phaseAt(p){return p.duck>0?min(smooth(p.duck/.111),smooth((p.duckLen-p.duck)/.103)):0}
function contestFor(p){return p?.boss||p?.q||null}
function makePlayer(i,opt){
 const pace=paceFor(opt.difficulty);
 return {i,pace,car:opt.cars[i],paint:opt.paints[i],z:0,x:0,lane:0,follow:0,tilt:0,y:0,v:0,health:pace.health,shield:0,
  jump:0,jumpLen:pace.jump,duck:0,duckLen:pace.duck,land:0,boost:0,boostMax:2.7,heat:0,bump:0,immunity:0,
  energy:0,gems:0,success:0,tests:0,clears:0,streak:0,chain:0,peak:0,q:null,qView:0,dead:false,stopTime:0,
  spent:new Set(),taken:new Set(),broken:new Set(),lock:null,coast:0,activeTime:0,
  roadZ:0,runTime:0,stage:1,space:pace.spaceStart,boss:null,bossView:0,bossWins:0,bossHits:0,bossTrials:0,lastDuel:0,qChain:0,routeHits:0,missedBoss:0,invites:0,trialCount:0};
}
class Match{
 constructor(opt,seed,emit=()=>{}){
  this.opt=opt;this.world=opt.map;this.seed=seed>>>0;this.emit=emit;this.time=0;
  this.pace=paceFor(opt.difficulty);
  this.course=new Course(this.seed,opt.map,this.pace);
  this.drill=Number.isInteger(opt.drill)&&opt.drill>=0&&opt.drill<100?opt.drill:-1;
  this.practice=!!opt.practice||this.drill>=0;this.solo=!!opt.solo||this.practice;
  this.players=(this.solo?[0]:[0,1]).map(i=>makePlayer(i,opt));
  this.over=false;this.winner=null;this.won=false;this.ticks=0;
 }
 notify(p,name,data){this.emit(p.i,name,data)}
 action(i,cmd){
  const p=this.players[i];if(!p||this.over||!onCourse(p))return false;
  if(cmd==='left'||cmd==='right'){
   const target=clamp(p.lane+(cmd==='left'?-1:1),-1,1);
   if(target===p.lane)return false;
   p.lane=target;
  }else if(cmd==='up'){
   if(p.jump>0&&p.jump<.381)return false;
   p.duck=0;p.jump=.001;p.land=0;
  }else if(cmd==='down'){
   if(p.duck>0&&p.duck<.371)return false;
   if(p.jump>0)p.land=1;
   p.jump=0;p.y=0;p.duck=.001;
  }else return false;
  this.notify(p,cmd);return true;
 }
 release(id){for(const p of this.players)trialAbort(contestFor(p)?.trial,id)}
 clearTouches(){for(const p of this.players)trialClear(contestFor(p)?.trial)}
 award(p,g){
  p.gems++;p.energy++;p.chain++;p.peak=max(p.peak,p.chain);
  this.notify(p,'gem',{...g,z:p.z+ahead(p,g)});
  if(p.energy>=ENERGY){
   p.energy-=ENERGY;p.boost=p.boostMax=min(2.32,p.boost+1.382);
   this.notify(p,'turbo','gem');
  }
 }
 collide(p,e){
  const lane=clamp(Math.round(p.x),-1,1),kind=gateAction(e,lane,p);
  const hit=kind==='block'||kind==='jump'&&p.y<(e.style==='wave'?1.31:.94)||kind==='duck'&&phaseAt(p)<.735;
  if(!hit){p.clears++;p.streak++;this.notify(p,'clear',e);return}
  p.broken.add(e);
  if(p.immunity>0){this.notify(p,'break',e);return}
  if(p.shield){p.shield=0;p.immunity=.39;this.notify(p,'shield',e);return}
  p.health--;p.chain=p.streak=0;p.boost=0;p.bump=1;p.immunity=.435;
  this.notify(p,'hit',e);
  if(p.health===0){
   p.dead=true;p.z+=ahead(p,e);p.roadZ=e.z;p.v=0;p.immunity=0;p.stopTime=this.time;this.notify(p,'out');
  }
 }
 move(p,dt){
  if(p.dead){p.coast=min(2,p.coast+dt);p.bump=max(0,p.bump-dt*1.8);return}
  p.activeTime+=dt;p.qView=lerp(p.qView,p.q?1:0,dt*9.14);
  p.bossView=lerp(p.bossView,p.boss?1:0,dt*6.5);
  let dx=p.lane-p.x;
  p.x+=Math.sign(dx)*min(abs(dx),min(8.2,3.43+8.21*abs(dx))*dt*(this.world===2?.855:1));
  p.follow=lerp(p.follow,p.x,dt*6);
  p.tilt=lerp(p.tilt,clamp(dx*1.63,-1,1),dt*13);
  p.land=max(0,p.land-4.6*dt);p.bump=max(0,p.bump-1.32*dt);p.immunity=max(0,p.immunity-dt);
  if(p.jump){
   p.jump+=dt;let t=clamp(p.jump/p.jumpLen);
   p.y=2.88*4*t*(1-t);
   if(t>=1){p.jump=0;p.land=1;this.notify(p,'land')}
  }
  if(p.duck&&(p.duck+=dt)>=p.duckLen)p.duck=0;
  p.heat=lerp(p.heat,p.boost>0&&!p.q&&!p.boss?1:0,dt*7.5);
  if(this.practice&&!p.invites){
   if(this.drill>=0)beginRoad(this,p,1,this.drill);else beginBoss(this,p,1)
  }
  if(contestFor(p)){tickDuel(this,p,dt);return}
  p.runTime+=dt;p.space=spacing(p.runTime,this.pace);
  let stage=stageFor(p.runTime,this.pace);
  if(stage!==p.stage){p.stage=stage;this.notify(p,'level',stage)}
  if(p.boost>0)p.boost=max(0,p.boost-dt);
  const speed=cruise(p.runTime,this.pace);
  p.v=speed*(1+p.heat*.212)*(1-.42*p.bump);
  const prev=p.roadZ;p.z+=p.v*dt;p.roadZ+=p.v*dt/p.space;
  for(let g of this.course.gems){
   if(ahead(p,g)>1.3)break;
   if((prev-g.z)*p.space>1.1||p.taken.has(g))continue;
   if(p.boost>0||abs(p.x-g.x)<.59&&abs(g.y-(.98+p.y))<1.71){
    p.taken.add(g);this.award(p,g);
   }
  }
  for(let e of this.course.events){
   if(e.tracks&&e.z>=prev&&ahead(p,e)<=clamp(p.v*this.pace.lock,16,this.pace.easy?50:45)&&p.lock?.id!==e.id){
    lockOn(p,e);
    this.notify(p,'lock',e)
   }
   if(e.z>p.roadZ)break;
   if(e.z<prev-.0001||p.spent.has(e))continue;
   p.spent.add(e);
   if(e.type==='qte'){
    p.z+=ahead(p,e);p.roadZ=e.z;
    beginRoad(this,p,e.number);break;
   }
   if(e.type==='boss'){
    p.z+=ahead(p,e);p.roadZ=e.z;beginBoss(this,p,e.number);break;
   }
   this.collide(p,e);
   if(p.dead)break;
  }
 }
 finish(){
  if(this.over)return;
  if(this.solo){
   this.winner=this.practice&&(this.drill>=0?this.players[0].success:this.players[0].bossWins)?0:-1;this.over=true;this.emit(-1,'finish',this.winner);return
  }
  const a=floor(this.players[0].z),b=floor(this.players[1].z);
  this.winner=a===b?-1:a>b?0:1;this.over=true;
  this.emit(-1,'finish',this.winner);
 }
 tick(dt=STEP){
  if(this.over)return;
  this.time+=dt;this.ticks++;
  const [a,b]=this.players;
  this.course.extend(max(a.roadZ,b?.roadZ||0)+260);
  for(const p of this.players)this.move(p,dt);
  if(this.solo?(a.dead||this.practice&&a.invites&&!contestFor(a)):a.dead&&b.dead){this.finish();return}
  if(b&&(a.dead||b.dead)){
   const win=a.dead?b:a,lose=a.dead?a:b;
   if(!this.won&&floor(win.z)>floor(lose.z)){
    this.won=true;this.notify(win,'won');
   }
  }
  if(this.ticks%180===0){
   const tail=min(a.dead?Infinity:a.roadZ,!b||b.dead?Infinity:b.roadZ);
   this.course.prune(tail);
   for(const p of this.players)for(const bucket of [p.taken,p.broken,p.spent])for(const item of bucket)if(item.z<tail-32)bucket.delete(item);
  }
 }
 next(p){return this.course.events.find(e=>e.z>=p.roadZ&&!p.spent.has(e))}
}

