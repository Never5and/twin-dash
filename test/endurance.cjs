const api=require('./reload.cjs'),drive=require('./demo-driver.cjs'),hand=require('./hand-pilot.cjs');
const assert=require('node:assert/strict');
const COUNT=Number(process.argv[2]||20),GOAL=Number(process.argv[3]||5500);
const difficulty=process.env.EASY?'easy':'fast';
let faults=[],last=null,rows=0,all=new Map(),deals=0,wins=0,steps=0,meters=0,maxSpeed=0,unplayed=[],times=[],stat=[{},{},{},{}];
for(let k=0;k<4;k++){
 for(let n=0;n<COUNT;n++){
  const seed=309019+3914794*n,m=new Match({map:k,difficulty,cars:[1,2],paints:[0,1],solo:true},seed,on);
  const p=m.players[0],mem={},recent=[];
  let runs=0;
  function on(i,ev,e){
   if(ev==='arrival')deals++;
   if(ev==='knockout')wins++;
   if(ev==='learned')steps++;
   if(['hit','shield','wrong','incoming','break'].includes(ev)){
    const reason=e?.type||String(contestFor(p)?.type+1);stat[k][reason]=(stat[k][reason]||0)+1;
    faults.push({k,seed,z:floor(p.z),v:Math.round(3.6*p.v),x:+p.x.toFixed(2),t:ev,reason,recent:[...recent]})
   }
  }
  const fn=(i,cmd)=>m.action(i,cmd);
  const opt={...(difficulty==='easy'?{delay:.38,rate:1.22,v:1420}:{}),reaction:+(process.env.LAG||.246),spacing:+(process.env.SEP||.143),stay:!!(n%2),assist:!!(n%3),visit:(row,e)=>{
    rows++;recent.push(row);if(recent.length>3)recent.shift();
    all.set(e.type,(all.get(e.type)||0)+1)
   }};
  while(!m.over&&p.z<GOAL&&m.time<1000){
    if(m.ticks%2===0)drive(m,p,mem,fn,hand,api,opt);
    m.tick();
    if(!contestFor(p))maxSpeed=max(maxSpeed,p.v);
    if(m.ticks%60===0){
      let b=contestFor(p);if(b?.phase==='attack')assert(Number.isFinite(b.trial.limit));
      assert(m.course.events.length<48)
    }
    if(!runs&&p.boss){times.push(m.time);runs++}
  }
  meters+=p.z;
  if(p.dead||p.z<GOAL)unplayed.push([k,n,p.z])
 }
}
console.log({difficulty,COUNT,GOAL,rows,unique:all.size,meters:floor(meters),deals,wins,steps,firstBoss:[min(...times).toFixed(2),max(...times).toFixed(2)],peak:floor(maxSpeed*3.6),unplayed:unplayed.length,errors:faults.length,stat});
let samples=process.env.SAMPLE?faults.filter(e=>e.reason===process.env.SAMPLE):faults;
console.log(JSON.stringify(samples.slice(0,3)));
if(!process.env.EXPLORE){
 assert.equal(all.size,40);assert.equal(faults.length,0);assert.equal(unplayed.length,0);
}
