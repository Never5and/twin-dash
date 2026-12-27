'use strict';
const api=require('./reload.cjs'),assert=require('node:assert/strict');
const flat=TRACKS.flatMap(m=>m.hazards);
assert.equal(flat.length,40);assert.equal(new Set(flat.map(h=>h[0])).size,40);
assert.equal(new Set(flat.map(h=>h[1])).size,40);
assert.equal(cruise(0),30.4);
for(let j=0;j<300;j++){
 assert(cruise(j+1)>cruise(j));assert(spacing(j+1)<spacing(j));
 assert.equal(stageFor(j),Math.min(7,1+Math.floor(j/15)))
}
let rows=0,events=0,km=0,stats=[],first=new Set();
for(let m=0;m<4;m++){
 const allowed=new Set(TRACKS[m].hazards.map(h=>h[0]));
 let seen=new Map(),late=0,road=0;
 for(let n=0;n<64;n++){
  const seed=97213*n+45593,course=new Course(seed,m);
  course.extend(6100);km+=course.z/1000;
  const again=new Course(seed,m);again.extend(1097);again.extend(6100);
  assert.deepEqual(course.events,again.events);
  assert.deepEqual(course.gems,again.gems);
  let count=0,last=0,qn=0,bn=0,prev=null;
  let start=course.events.find(e=>e.type==='qte');
  assert(start.z>133&&start.z<314);first.add(course.events.slice(0,3).map(e=>e.type+e.cells).join('|'));
  for(let e of course.events){
   const distance=e.z-last;last=e.z;events++;
   assert(distance>30,'stacked events');
   if(e.type==='boss'||e.type==='qte'){
    assert(count>=(bn?5:qn?4:3));
    if(e.type==='boss'){assert.equal(e.number,++bn);assert.equal(qn,2*bn)}
    else{assert.equal(e.number,++qn);assert(qn-bn*2<=2)}
    prev=e;count=0;continue
   }
   assert(allowed.has(e.type));
   assert(!e.cells.includes('?')&&e.cells.length===3&&e.cells!=='XXX');
   if(prev?.type==='qte')assert(distance>ROAD_SPAN+45);
   if(e.style==='slalom'&&e.part>1){
    assert.equal(prev.next,e.safe);assert.equal(Math.abs(e.safe-prev.safe),1)
   }
   if(e.tracks)for(let x of [-1,0,1]){
    let p={x};lockOn(p,e);
    assert.equal(gateAction(e,x,p),'block');
    assert(activeCells(e,p).includes('.'));assert.equal(activeCells(e,p).split('X').length-1,e.type==='twin'?2:1)
   }
   if(prev?.cells&&('UD'.split('').some(k=>prev.cells.includes(k)&&e.cells.includes(k))))assert(distance>=44.19);
   for(let lane of [-1,0,1]){
    const best=bestWay(e.cells,lane);assert.notEqual(gateAction(e,best),'block')
   }
   rows++;count++;road++;prev=e;seen.set(e.type,(seen.get(e.type)||0)+1);
   if(e.z>=3800&&e.z<=4800)late++
  }
 }
 assert.equal(seen.size,10);
 stats.push([m,road,Math.round(late/64*100/MIN_SPACE)/100])
}
assert(first.size>217);
const result={uniqueHazards:flat.length,uniqueOpenings:first.size,events,rows,km:Math.round(km),byMap:stats};
console.log(result);
for(const [key,n,late]of stats)assert(late>19);
const opt={map:0,solo:true,cars:[1,2],paints:[0,3]},race=new Match(opt,8945),p=race.players[0];
p.boost=2;race.collide(p,{style:'block',cells:'X.X'.replace('.','X')});assert.equal(p.health,2);
p.immunity=0;p.shield=1;race.collide(p,{style:'block',cells:'XX.'});assert.equal(p.health,2);assert(!p.shield);
assert(!race.action(3,'left'));assert(race.action(0,'left'));assert(!race.action(0,'left'));
assert(race.action(0,'up'));assert(race.action(0,'down'));assert(!p.jump&&p.duck);
for(let i=0;i<ENERGY;i++)race.award(p,{x:0,y:0,z:0});assert(p.boost>1);assert(!p.shield);
console.log('fixed pace, per-map road generation, locks, damage, boost and gesture transitions OK')
