const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),pilot=require('./hand-pilot.cjs');
for(let s of ['sim','trial','skills100'])vm.runInThisContext(fs.readFileSync(__dirname+'/../src/'+s+'.js','utf8'));
assert.equal(SKILLS.length,100);assert.equal(new Set(SKILLS.map(v=>v[0])).size,100);
let bad=[],runs=0,shortest=100,margin=100,near=[],geometry=[],timed=0,stats={};
let COUNT=Number(process.argv[2]||64);
for(let seed=0;seed<128;seed++){
 let seen=new Set();
 for(let j=1;j<=20;j++){
  let ids=dealBoss(seed,j);assert.equal(new Set(ids.map(n=>floor(n/10))).size,5);
  ids.forEach(id=>seen.add(id))
 }
 assert.equal(seen.size,100);
}
for(let id=0;id<100;id++){
 const mixes=new Set(),limits=[],bounds=[];
 for(let n=0;n<COUNT;n++){
  const seed=((n+123)*989327)|0;
  for(let assist of [false,true]){
   let c=createTrial(id,seed,.842),mem={},act=(a,j,x,y)=>trialInput(c,a,j,x,y,assist);
   if(!assist){
    mixes.add(JSON.stringify(c.steps));
    assert.deepEqual(c.steps,createTrial(id,seed,.842).steps);
    limits.push(c.limit);
    for(let s of c.steps){
     if(s.kind==='tap'){
      for(let t=.0;t<c.limit;t+=.06){
       const pts=s.nodes.map(x=>trialNode(x,t));if(s.anchor)pts.push(s.anchor);
       for(let j=0;j<pts.length;j++){
        let a=pts[j];
        if(abs(a.x)>570||a.y<175||a.y>801)bounds.push([id+1,floor(a.x),floor(a.y)]);
        for(let h=0;h<j;h++)if(gap(pts[h],a)<s.r*2+3)near.push([id+1,floor(gap(pts[h],a))])
       }
      }
     }
    }
   }
   while(!c.done&&!c.lost&&c.real<18){
    pilot(c,mem,act,{assist,node:trialNode,v:1550});
    trialTick(c,1/60);trialTick(c,1/60)
   }
   if(!c.done||c.mistakes)bad.push([id+1,seed,assist,c.step,c.mistakes,c.msg,c.t.toFixed(2),c.limit.toFixed(2)]);
   margin=min(margin,c.limit-c.t);
   if(c.done)runs++
  }
  const fail=createTrial(id,seed);trialTick(fail,fail.limit+.3);assert(fail.lost&&!fail.done);timed++
 }
 if(bounds.length)geometry.push(bounds[0]);
 if(mixes.size<COUNT*.92)throw Error(id+' duplicate');
 stats[id+1]=[min(...limits).toFixed(2),max(...limits).toFixed(2)];
 shortest=min(shortest,...limits)
}
let byId={};for(let v of bad)byId[v[0]]=(byId[v[0]]||0)+1;
console.log({COUNT,runs,timed,shortest,margin,bad:bad.length,byId,proximity:[...new Set(near.map(v=>v[0]))],geometry,first:bad.slice(0,4)});
if(process.env.DETAIL)console.log(bad.filter(a=>a[0]===+process.env.DETAIL).slice(0,9))
assert.equal(bad.length,0);assert.equal(near.length,0);assert.equal(geometry.length,0)
