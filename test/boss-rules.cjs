'use strict';
const api=require('./reload.cjs'),assert=require('node:assert/strict'),pilot=require('./hand-pilot.cjs');
const opts={solo:true,cars:[2,0],paints:[5,2],map:2};
let cards=0,solved=0,combos=0,fail=0,rounds=0;
const sets=new Set();
for(let seed=0;seed<142;seed++){
 let bossIds=[];
 for(let n=1;n<=20;n++){
  const b=dealBoss(seed,n),a=dealRoad(seed,n*2-1),d=dealRoad(seed,n*2);
  assert.equal(b.length,5);assert.equal(new Set([...b,a,d]).size,7);
  assert.equal(new Set(b.map(x=>floor(x/10))).size,5);
  if(n>1)assert(!dealBoss(seed,n-1).some(x=>x===a||x===d));
  bossIds.push(...b);sets.add(b.join(','));cards+=5
 }
 assert.equal(new Set(bossIds).size,100)
}
assert(sets.size>2800);
function battle(seed,misses=0,practice=false,shield=0,health=3,assist=false){
 const m=new Match({...opts,practice},seed),p=m.players[0],memory={};
 if(!practice)beginBoss(m,p,2);p.shield=shield;p.health=health;
 let clock=0,first=0;
 const input=(a,j,x,y)=>duelInput(m,0,a,j,x,y,assist);
 for(let t=0;t<6000;t++){
  m.tick();clock+=STEP;
  let b=p.boss;if(!b)break;
  assert.equal(p.z,0);assert.equal(p.runTime,0);
  if(b.phase==='attack'&&b.attempt>misses){
   if(!first)first=clock;
   pilot(b.trial,memory,input,{assist,node:trialNode});
  }
 }
 assert(!p.boss);assert.equal(p.bossTrials,5);
 assert.equal(p.bossHits,5-misses);assert.equal(p.lastMoves.length,5);
 assert.equal(p.bossWins,misses?0:1);assert.equal(p.missedBoss,misses?1:0);
 assert.equal(p.health,max(0,(practice?5:health)-max(0,misses-shield)));
 assert.equal(p.dead,p.health===0);
 if(misses)assert(!p.boost&&!p.shield);
 else if(!practice)assert(p.boost>2&&p.shield);
 if(practice){assert(m.over);assert.equal(m.winner,misses?-1:0)}
 rounds++;solved+=p.bossHits;fail+=misses
}
for(let j=0;j<78;j++)for(let z=0;z<=5;z++)battle(j*170156,z,j%3===0,j%2,1+(j%3),j%5===0);
for(let j=0;j<100;j++){
 const m=new Match({...opts,drill:j},j*12311),p=m.players[0],memo={};
 for(let n=0;n<2400&&!m.over;n++){
  m.tick();let q=p.q;if(q?.phase==='attack'){
   assert.equal(q.type,j);pilot(q.trial,memo,(op,id,x,y)=>duelInput(m,0,op,id,x,y,false),{node:trialNode})
  }
 }
 assert(m.over);assert.equal(p.success,1);assert.equal(m.winner,0)
}
// A driver who loses may not change the other player's hand or time budget.
const m=new Match({...opts,solo:false},70134);
for(const p of m.players)beginBoss(m,p,1);
for(let j=0;j<155;j++)m.tick();
const [p,o]=m.players;
assert.notEqual(p.boss.trial,o.boss.trial);assert.deepEqual(p.boss.trial,o.boss.trial);
assert.notEqual(p.boss.trial.steps,o.boss.trial.steps);
const before=JSON.stringify(o.boss.trial);
duelInput(m,0,'down',1,515,911,false);assert.equal(before,JSON.stringify(o.boss.trial));
const none=()=>false;
for(let h of [70,71,72,73,74,76,77,78,79]){
 const c=createTrial(h,32987591),s=currentStep(c),v=s.paths[0][0];
 trialInput(c,'down',1,v.x,v.y,false);assert(!c.done);trialTick(c,.16);
 assert.equal(s.charge,0);
 trialAbort(c,1);assert(!hasBoth(s));assert(s.contacts.every(v=>v===null))
}
const early=createTrial(50,411),ss=currentStep(early),slot=ss.spots[0];
trialInput(early,'down',1,slot.x,slot.y);assert(!early.done);assert(early.mistakes===1);
trialTick(early,ss.waits[0]+ss.window+.01);assert(early.lost);
const line=createTrial(22,71323),path=currentStep(line).path;
trialInput(line,'down',1,path[0].x,path[0].y);trialInput(line,'up',1,path.at(-1).x,path.at(-1).y);
assert(!line.done&&line.mistakes===1);
console.log({cards,rounds,solved,missed:fail,drills:100,distinctDeals:sets.size})
