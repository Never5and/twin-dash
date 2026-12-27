// Reference player for repeatable tests and video. Never edits challenge state.
// The caller supplies the same pointer events used by the browser.
module.exports=function pilot(c,mem,send,op={}){
 if(!c||c.done||c.lost)return;
 const s=c.steps[c.step],speed=op.rate||1,assist=!!op.assist;
 const pause=op.delay??.301;
 if(mem.last!==s){Object.assign(mem,{last:s,next:s.preview+pause*speed,index:-1,origin:0,started:false,hand:0,anchor:false,at:s.preview+pause*speed})}
 const t=s.t;if(t<mem.next)return;
 const now=(x,y)=>({x,y}),lerp=(a,b,f)=>now(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f);
 const moving=(x)=>op.node?op.node(x,t):x;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const lock=([x,y])=>now(x,y);
 const fire=(q,z,j=1)=>send(q,j,z.x,z.y,assist);
 const tap=(p,j=1)=>{fire('down',p,j);fire('up',p,j)};
 const run=(path,pos)=>{
  let left=pos;
  for(let j=1;j<path.length;j++){
   let l=dist(path[j-1],path[j]);if(left<=l)return lerp(path[j-1],path[j],left/l);left-=l;
  }
  return path.at(-1)
 };
 if(mem.index!==s.idx){
  mem.index=s.idx;mem.origin=t;mem.started=false;
 }
 const elapsed=(t-mem.origin)/speed;
 if(s.kind==='tap'){
  if(s.anchor&&!mem.anchor){fire('down',s.anchor,2);if(assist)fire('up',s.anchor,2);mem.anchor=true;mem.next=t+.152*speed;return}
  let p=moving(s.nodes[s.order[s.idx]]);
  tap(p);mem.next=t+(s.countdown||s.quota?.152:.21)*speed
 }else if(s.kind==='swipe'){
  if(!mem.started){mem.a=s.origins?.[s.idx]||s.base;fire('down',mem.a);mem.started=true;return}
  let d=s.angles[s.idx],l=(s.lengths?(s.lengths[s.idx][0]>200?327:138):166);
  let x=mem.a.x+l*Math.cos(d),y=mem.a.y+l*Math.sin(d),b=now(x,y);
  fire('move',lerp(mem.a,b,Math.min(1,elapsed/.131)));
  if(elapsed>=.132){fire('up',b);mem.next=t+.14*speed}
 }else if(s.kind==='trace'){
  if(!mem.started){fire('down',s.path[0]);mem.started=true;return}
  let a=run(s.path,elapsed*(op.v||1700));fire('move',a);
  if(a===s.path.at(-1))fire('up',a)
 }else if(s.kind==='drag'){
  let job=s.jobs[s.idx],end=moving(job.b);
  if(!mem.started){mem.a=moving(job.a);fire('down',mem.a);mem.started=true;return}
  let points=job.via||[];
  if(job.trap)points=[now(job.trap.x,job.trap.y>490?267:714)];
  const path=[mem.a,...points,end];
  let elapsed2=elapsed-(job.hold||0)-.052;
  if(elapsed2<0)return;
  let a=run(path,elapsed2*(op.v||1700));fire('move',a);
  if(a===end){fire('up',a);mem.next=t+.151*speed}
 }else if(s.kind==='time'){
  let a=s.spots[s.idx];
  if(s.onUp&&!mem.started){fire('down',a);mem.started=true;return}
  if(t-s.since>=s.waits[s.idx]+s.window*.41){
   if(s.onUp)fire('up',a);else tap(a);
   mem.next=t+.102*speed
  }
 }else if(s.kind==='hold'){
  const p=moving(s.point);
  if(!mem.started){fire('down',p);mem.started=true}
  else if(s.band&&s.charge>=s.length+s.band*.44)fire('up',p);
  else fire('move',p)
 }else if(s.kind==='duo'){
  if(!mem.started){
   for(let i=0;i<2;i++)if(!assist||i===mem.hand)fire('down',s.paths[i][0],i+1);
   mem.started=true;return
  }
  for(let i=0;i<2;i++){
   if(assist&&i!==mem.hand)continue;
   let path=s.paths[i],a=run(path,elapsed*(op.v||1620));
   fire('move',a,i+1);
   if(assist&&a===path.at(-1)){
    fire('up',a,i+1);mem.hand++;mem.started=false;mem.origin=t+.13*speed;mem.next=mem.origin;
    if(mem.hand>1)mem.next=999;
    break
   }
  }
 }
}
