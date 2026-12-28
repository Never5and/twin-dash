const BOSSES=[
 {name:'潮钳大王',call:'巨钳合围',main:'#ff9b38',rim:'#ffe084'},
 {name:'绯焰灵狐',call:'狐火幻阵',main:'#ff6349',rim:'#ffcd62'},
 {name:'冰川巨像',call:'冰壁封锁',main:'#58c6ff',rim:'#a2fffc'},
 {name:'星环机皇',call:'电磁风暴',main:'#da63ff',rim:'#69ffff'}
];
const BOSS_IN=1.15;
function makeDuel(m,p,number,road,cards){
 p.invites++;p.heat=0;p.jump=p.duck=p.y=0;
 p.immunity=0;p.lane=0;p.v=0;
 return {world:m.world,road,number,required:road?1:m.pace.required,phase:'intro',t:0,time:0,elapsed:0,dur:road?.529:BOSS_IN,
  start:p.z,origin:p.roadZ,hp:cards.length,max:cards.length,cards,type:cards[0],attempt:0,trial:null,
  hits:0,misses:0,results:[],blocked:false,paid:false,fast:0,locked:false}
}
function beginBoss(m,p,n){
 p.boss=makeDuel(m,p,n,false,dealBoss(m.seed,n));
 if(m.practice)p.health=5;
 m.notify(p,'arrival',n)
}
function beginRoad(m,p,n,drill=-1){
 p.tests++;const id=drill>=0?drill:dealRoad(m.seed,n);
 p.q=makeDuel(m,p,n,true,[id]);
 m.notify(p,'qte',id)
}
function armDuel(m,p,b){
 const id=b.cards[b.attempt++];
 const scale=m.pace.easy?
  (b.road?1.70-(p.stage-1)*.03:max(1.50,1.70-(b.number-1)*.025)):
  (b.road?max(.879,1-(p.stage-1)*.019):max(.842,.979-(b.number-1)*.041));
 const seed=handSeed(m.seed,m.world,b.number,id,m.drill>=0?2:b.road?1:0);
 b.trial=createTrial(id,seed,scale,m.pace.easy);b.type=id;
 b.phase='attack';b.t=0;b.dur=b.trial.limit;b.paid=false;b.blocked=false;
 if(!b.road)p.bossTrials++;
 p.trialCount++;m.notify(p,'readyStrike',id)
}
function defeatBoss(m,p,b){
 b.hp=0;b.phase='down';b.t=0;b.dur=1.316;
 p.bossWins++;p.lastDuel=b.elapsed;
 m.notify(p,'knockout',b.number)
}
function finishGesture(m,p,b){
 const q=b.trial;
 if(b.phase!=='attack'||!q||!q.done&&!q.lost)return;
 b.t=0;b.results.push({id:q.id,hit:q.done,elapsed:q.real,errors:q.mistakes});
 p.lastMoves=b.results;
 if(q.done){
  b.hits++;b.hp--;b.fast+=Number(q.t/q.limit<.62);
  m.notify(p,'learned',q.id);
  if(b.road){
   p.success++;p.qChain++;p.lastSkill=q.real;
   if(p.qChain%2===0&&!m.practice)p.shield=1;
   b.phase='success';b.dur=m.practice?.881:.611;m.notify(p,'success')
  }else{
   p.bossHits++;
   b.phase='strike';b.dur=.549;
   m.notify(p,'impact',b.hits);
   if(b.attempt===b.cards.length&&b.hits>=b.required)defeatBoss(m,p,b)
  }
 }else{
  b.misses++;p.qChain=0;
  // In easy mode the first two misses cost neither durability nor a shield.
  // Resolve all five cards even if the objective was reached on card three.
  if(!b.road&&b.misses<=b.cards.length-b.required){
   b.phase='grace';b.dur=.85;
   m.notify(p,'wrong')
  }else{
   b.phase='hurt';b.dur=.797;b.blocked=!!p.shield;
   m.notify(p,'incoming')
  }
 }
}
function duelInput(m,i,kind,id,x,y,assist=false){
 const p=m?.players[i],b=contestFor(p);
 if(!b||b.phase!=='attack'||p.dead||m.over)return false;
 let q=b.trial,old=q.pulses,miss=q.mistakes;
 const ok=trialInput(q,kind,id,x,y,assist);
 if(q.mistakes>miss)m.notify(p,'wrong');
 if(old!==q.pulses&&!q.done)m.notify(p,'tick',1+q.pulses%4);
 finishGesture(m,p,b);return ok
}
function exitDuel(m,p,b){
 if(b.road){
  if(!m.practice){
   p.z=b.start+ROAD_SPAN*p.space;p.roadZ=b.origin+ROAD_SPAN;
   if(b.hits){p.boost=p.boostMax=b.fast?1.67:1.18;m.notify(p,'turbo',p.qChain%2===0?'qte':'quick')}
   else{p.bump=.563;m.notify(p,'timeout')}
  }
  p.q=null
 }else{
  p.boss=null;
  if(b.finalHit){
   p.health=0;p.dead=true;p.v=0;p.stopTime=m.time;m.notify(p,'out');return
  }
  if(!m.practice&&!b.hp){
   p.shield=1;p.boost=p.boostMax=2.683;m.notify(p,'turbo','boss')
  }
 }
}
function tickDuel(m,p,dt){
 const b=contestFor(p);
 b.t+=dt;b.time+=dt;
 if(!['intro','down','escape'].includes(b.phase))b.elapsed+=dt;
 if(b.road&&!m.practice){
  // A fixed, obstacle-free corridor. Finishing the gesture ends slow motion.
  const span=ROAD_SPAN*p.space;
  const base=span/(.53+createBudget(b)+.86);
  const remaining=max(0,b.start+span-p.z);
  p.v=b.phase==='success'||b.phase==='hurt'?remaining/max(dt,b.dur-b.t+dt):min(base,remaining/dt);
  p.z=min(b.start+span,p.z+p.v*dt);p.roadZ=b.origin+(p.z-b.start)/p.space
 }
 if(b.phase==='attack'){
  trialTick(b.trial,dt);b.t=b.trial.t;finishGesture(m,p,b);return
 }
 if(b.phase==='hurt'&&!b.paid&&b.t>=.259){
  b.paid=true;
  if(b.blocked){p.shield=0;m.notify(p,'shield')}
  else{
   p.bump=1;p.streak=p.chain=0;p.boost=0;
   // A last fatal boss counter resolves at the end of the five-card hand.
   if(!b.road&&p.health===1)b.finalHit=true;else p.health--;
   m.notify(p,'hit')
  }
  if(!p.health){
   p.dead=true;p.stopTime=m.time;p.boss=p.q=null;p.v=0;m.notify(p,'out');return
  }
 }
 if(b.t<b.dur)return;
 switch(b.phase){
  case 'intro':armDuel(m,p,b);return;
  case 'success':case 'escape':case 'down':exitDuel(m,p,b);return;
  case 'grace':case 'hurt':case 'strike':
   if(b.road){exitDuel(m,p,b);return}
   if(b.attempt<b.cards.length){armDuel(m,p,b);return}
   if(b.hits>=b.required){defeatBoss(m,p,b);return}
   p.missedBoss++;b.phase='escape';b.t=0;b.dur=1.181;m.notify(p,'escaped')
 }
}
function createBudget(b){return b.trial?.limit||2.66}
