// Repeated single- and split-screen simulations. Only drive the input API.
const api=require('./reload.cjs'),pilot=require('./hand-pilot.cjs'),assert=require('node:assert/strict');
const opt={cars:[2,0],paints:[3,4],difficulty:'easy',map:0,solo:true};
const P=paceFor('easy'),F=paceFor('fast');
assert.equal(P.health,5);assert.equal(F.health,3);
assert.equal(cruise(0,P)*3.6,72);assert.equal(Math.round(cruise(9999,P)*3.6),120);
assert.equal(cruise(0,F),30.4);assert.equal(stageFor(24,P),2);
assert.equal(stageFor(23.99,P),1);assert.equal(stageFor(15,F),2);
for(let t=0;t<270;t+=.5){
 assert(cruise(t,P)<cruise(t,F));assert(spacing(t,P)>spacing(t,F));
 assert(cruise(t+1,P)>cruise(t,P));assert(spacing(t+1,P)<spacing(t,P));
 assert.equal(cruise(t),cruise(t,F));assert.equal(spacing(t),spacing(t,F));
}
let types=new Set(),bossRuns=0,practiceRuns=0;
for(let map=0;map<4;map++)for(let seed=0;seed<72;seed++){
 const match=new Match({...opt,map,solo:false},seed*159713),p=match.players[0];
 assert.equal(p.health,5);assert.equal(match.players[1].health,5);assert.equal(match.pace,P);
 const road=match.course;road.extend(7200);
 const rows=road.events.filter(e=>e.cells);
 assert.equal(rows[0].cells,'.X.');assert(['UUU','DDD'].includes(rows[1].cells));
 const opening=road.events.slice(0,road.events.findIndex(e=>e.type==='boss'));
 assert.equal(opening.filter(e=>e.type==='qte').length,2);
 assert.equal(opening.findIndex(e=>e.type==='qte'),2);
 assert(opening.filter(e=>e.cells).length>=8);
 assert(opening.filter(e=>e.cells).length<=10);
 for(let e of rows){
  types.add(e.type);if(e.style==='slalom')assert.equal(e.total,2)
 }
 const old=new Match({...opt,map,difficulty:'fast'},match.seed);
 old.course.extend(7200);
 assert(rows.filter(e=>e.z<7000).length<old.course.events.filter(e=>e.cells&&e.z<7000).length)
}
assert.equal(types.size,40);
// All 32 orders matter. Include winning on card five and missing both final cards.
function play(mask,practice,hp,shield,seed){
 const m=new Match({...opt,map:seed%4,practice},seed*185909),p=m.players[0];
 if(!practice){p.health=hp;p.shield=shield;beginBoss(m,p,2)}
 const mem={},seen=new Set();
 for(let j=0;j<120*120;j++){
  m.tick();
  let b=p.boss;if(!b)break;
  assert.equal(b.required,3);
  assert.equal(p.z,0);assert.equal(p.runTime,0);
  if(b.attempt<5)assert.equal(p.bossWins,0);
  if(b.phase==='attack'){
   assert(b.trial.easy);seen.add(b.type);
   if((mask&(1<<(b.attempt-1)))&&j%2===0)pilot(b.trial,mem,(a,k,x,y)=>duelInput(m,0,a,k,x,y,false),{node:trialNode,delay:.418,rate:1.26})
  }
 }
 const hits=mask.toString(2).split('1').length-1,success=hits>=3;
 assert.equal(seen.size,5);
 assert.equal(p.bossTrials,5);assert.equal(p.bossHits,hits);
 assert.equal(p.bossWins,+success);assert.equal(p.missedBoss,+!success);
 assert.equal(p.health,max(0,(practice?5:hp)-max(0,3-hits-shield)));
 assert.equal(p.lastMoves.length,5);
 assert.deepEqual(p.lastMoves.map(d=>d.hit),Array.from({length:5},(_,k)=>!!(mask&(1<<k))));
 assert.equal(p.dead,p.health===0);
 if(practice){assert(m.over);assert.equal(m.winner,success?0:-1);practiceRuns++}
 else if(success)assert(p.shield&&p.boost>2&&p.lastDuel>0);
 bossRuns++;
}
for(let mask=0;mask<32;mask++){
 play(mask,true,5,0,43+mask);
 for(let n of [1,2,5])for(let shield of [0,1])play(mask,false,n,shield,88023+mask*99+n+shield)
}
const dual=new Match({...opt,solo:false},39211);
for(let p of dual.players)beginBoss(dual,p,1);
const memo={};
for(let j=0;j<120*120&&dual.players.some(p=>p.boss);j++){
 dual.tick();const [a,b]=dual.players;
 if(a.boss?.phase==='attack')pilot(a.boss.trial,memo,(c,k,x,y)=>duelInput(dual,0,c,k,x,y),{node:trialNode});
 // If one player finishes first, stop processing their ordinary road.
 if(!a.boss&&!memo.won){assert.equal(a.bossWins,1);assert.equal(a.health,5);memo.won=true}
 if(!b.boss)break
}
assert(memo.won);assert.equal(dual.players[1].bossHits,0);
assert.equal(dual.players[1].health,2);assert.equal(dual.players[1].bossTrials,5);
console.log({routes:288,types:types.size,bossRuns,practiceRuns,earlyWins:0});
let count=0,missed=0;
for(let id=0;id<100;id++)for(let n=0;n<Number(process.argv[2]||64);n++){
 const seed=25433+741391*n,fast=createTrial(id,seed,1);
 for(let assist of [true,false]){
  const c=createTrial(id,seed,1.5,true),mem={};
  assert(c.limit>fast.limit*1.49);assert(c.limit<fast.limit*1.51);
  assert.equal(c.steps.length,fast.steps.length);
  for(let [index,s] of c.steps.entries()){
   const old=fast.steps[index];
   if(s.kind==='time')assert(s.window>=old.window*1.84);
   if(s.band)assert(s.band>old.band*1.7);
   if(s.preview)assert.equal(s.preview,old.preview*1.5);
   if(s.kind==='tap'&&[5,8,13,15,18,83,84,85,89,90,100].includes(id+1))assert.equal(s.nodes.length,4);
   for(let [j,node] of (s.nodes||[]).entries())if(node.move)assert.equal(node.move.speed,old.nodes[j].move.speed*.61)
  }
  while(!c.done&&!c.lost&&c.real<27){
   pilot(c,mem,(a,j,x,y)=>trialInput(c,a,j,x,y,assist),{node:trialNode,assist,rate:1.38,v:1430,delay:.344});
   trialTick(c,1/60)
  }
  assert(c.done&&!c.mistakes,JSON.stringify([id+1,n,assist,c.step,c.t,c.limit,c.msg]));count++;
 }
 const bad=createTrial(id,seed,1.7,true);trialTick(bad,bad.limit+.2);assert(bad.lost);missed++
}
console.log('Easy input playback',count,'solved,',missed,'timeouts. All 100 challenges tested with and without assist.');

