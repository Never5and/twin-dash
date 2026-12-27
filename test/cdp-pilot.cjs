// Project the reference player's strokes onto real Chrome touch points.
// Chrome's protocol ends a group at once. In the anchor task, leave
// already-used fingers in place and add one new touch per yellow light.
const assert=require('node:assert/strict'),api=require('./reload.cjs'),pilot=require('./hand-pilot.cjs');
function traceCard(serial,rate=1,assist=false){
 let notes=[],points=new Map(),last=-1,prev,mem={};
 const c=JSON.parse(JSON.stringify(serial));
 for(let frame=0;frame<530&&!c.done&&!c.lost;frame++){
  let step=currentStep(c),phase=new Set(),order=[];
  if(prev&&step!==prev&&points.size){
   notes.push({frame,flags:null,pts:[],end:true,changed:false});points.clear()
  }
  prev=step;
  const send=(cmd,id,x,y)=>{
   trialInput(c,cmd,id,x,y,assist);
   if(step.anchor&&id===1&&!assist){
    if(cmd==='up')return;
    id=step.idx+2
   }
   phase.add(cmd);order.push([cmd,id,x,y]);
   if(cmd!=='up')points.set(id,[x,y,id])
  };
  pilot(c,mem,send,{node:trialNode,assist,v:1260,delay:.323,rate});
  const changed=c.step!==last;
  let end=phase.has('up')||c.done||c.lost||step!==currentStep(c);
  const flags=phase.has('down')?'touchStart':phase.has('move')?'touchMove':null;
  if(flags||end||changed)notes.push({frame,flags,pts:[...points.values()],end,changed});
  if(end)points.clear();
  last=c.step;
  for(let k=0;k<4;k++)trialTick(c,STEP)
 }
 assert(c.done,'reference plan lost #'+(c.id+1)+' '+c.msg);
 notes.push({frame:Math.round((c.real-serial.real)*30)+1,end:true,pts:[]});
 return notes
}
module.exports=async function(p,touch,{rate=1,assist=false,both=true}={}){
 const {cards,boxes}=await p.evaluate(()=>({
  cards:DEV.race.players.map(p=>DEV.contestFor(p)?.trial),
  boxes:DEV.race.players.map(p=>{
   let r=document.querySelector('[data-lane="'+p.i+'"]').getBoundingClientRect();
   return [r.left+r.width*.5,r.y,Math.min(r.height,r.width/1.46)/1000,r.height/1000]
  })
 }));
 const c=cards[0],notes=traceCard(c,rate,assist);
 if(both&&cards.length===2)assert.deepEqual(cards[0],cards[1]);
 let t=0,held=false,events=0,maxHands=0;
 for(let row of notes){
   if(row.frame>t)await p.evaluate(([n,paint])=>{
    for(let k=0;k<n*4;k++)DEV.step(1/120);
    if(paint)DEV.paint()
   },[row.frame-t,row.changed]);
   t=row.frame;
   if(row.flags){
    const pts=(both?boxes:boxes.slice(0,1)).flatMap(([l,u,s,h],j)=>row.pts.map(([x,y,id])=>[l+x*s,u+y*h,id+10*j]));
    maxHands=Math.max(maxHands,pts.length);
    await touch.send(row.flags,pts);held=true;events++
   }
   if(row.end&&held){
    if(!row.flags)await p.evaluate(()=>{
     const c=DEV.contestFor(DEV.race.players[0])?.trial;
     if(!c||c.done||c.lost)return;
     const s=DEV.currentStep(c);
     if(s.contacts[0]!=null&&(s.kind==='duo'&&s.length||s.kind==='hold'&&!s.band)){
      for(let j=0;j<12&&!c.done&&!c.lost&&s===DEV.currentStep(c);j++)DEV.step(1/120)
     }
    });
    await touch.end();held=false
   }
 }
 const recap=await p.evaluate(()=>DEV.race.players.map(p=>{
  let b=DEV.contestFor(p),c=b?.trial;
  return {hp:b?.hp,phase:b?.phase,done:c?.done,misses:c?.mistakes,msg:c?.msg,step:c?.step,index:c&&DEV.currentStep(c).idx}
 }));
 return {id:c.id+1,recap,maxHands,events}
}
