// Exercise each challenge via the same DOM PointerEvent listeners as a touchscreen.
// A separate CDP suite covers trusted Chrome four-finger events and hardware cancellation.
const run=require('./browser.cjs'),pilot=require('./hand-pilot.cjs'),assert=require('node:assert/strict');
run(async(p,snap)=>{
 await p.addScriptTag({content:'window.handPilot='+pilot.toString()});
 const sizes=[[1920,540,0,false,false],[1501,819,0,false,true],[2200,620,1,true,false],[2048,575,2,true,true],[1216,684,0,true,false]];
 const selected=process.env.VIEW?+process.env.VIEW:-1;
 for(let q=0;q<sizes.length;q++){
  if(selected>=0&&q!==selected)continue;
  const [width,height,seat,solo,assist]=sizes[q];
  await p.setViewportSize({width,height});
  const result=await p.evaluate(({seat,solo,assist,q})=>{
   DEV.freeze();DEV.home();
   DEV.config({seat,solo,assist,audio:false,quality:1,buttons:true});
   const trouble=[],out=[],health=[],types=new Set();
   let passes=0,samples=0,strokes=0,held=new Set();
   const run=(id,other)=>{
    const ids=solo?[id]:[id,other];
    DEV.duel(id%4,9,ids,1784999+q*801+id*19);DEV.tick(1.167);
    let m=DEV.race,ps=m.players,mem=[{},{}];
    const h=ps.map(p=>p.boss.trial);
    const client=ps.map(p=>document.querySelector('.raceSide.team'+p.i));
    const paint=()=>{DEV.paint();samples++};
    const send=(i,phase,j,x,y)=>{
      let el=client[i],r=el.getBoundingClientRect(),ptr=j+10*i;
      const clientX=r.x+r.width*.5+x*Math.min(r.height,r.width/1.46)*.001,clientY=r.y+r.height*y*.001;
      const e=new PointerEvent('pointer'+phase,{bubbles:true,cancelable:true,pointerId:ptr,pointerType:'touch',clientX,clientY,isPrimary:j===1,buttons:phase==='up'?0:1});
      if(phase==='down'){
       strokes++;held.add(ptr);
       const where=document.elementFromPoint(clientX,clientY);
       if(!el.contains(where)||where.closest('button'))out.push({i,id:ids[i]+1,where:where?.className,x,y});
      }
      el.dispatchEvent(e);
      if(phase==='up')held.delete(ptr)
    };
    let prev=[0,0];
    for(let tick=0;tick<550&&!h.every(z=>z.lost||z.done);tick++){
     for(const p of ps){
      let i=p.i,c=h[i],s=DEV.currentStep(c);
      if(!c.done&&!c.lost){
       types.add(s.kind);
       if(prev[i]!==c.step){prev[i]=c.step;paint()}
       handPilot(c,mem[i],(phase,j,x,y)=>send(i,phase,j,x,y),{assist,node:DEV.trialNode,v:1530,delay:.308})
      }
     }
     DEV.step(1/60);
    }
    for(let pointerId of held)document.getElementById('app').dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId,pointerType:'touch'}));
    held.clear();
    for(let c of h){
      if(!c.done||c.mistakes)trouble.push({id:c.id+1,step:c.step,miss:c.mistakes,error:c.msg,t:c.t,limit:c.limit});
      else passes++
    }
    if(DEV.state.pointers)trouble.push('leftover pointers')
   };
   for(let j=0;j<100;j+=solo?1:2)run(j,99-j);
   return {out:out.slice(0,3),passes,trouble:trouble.slice(0,6),strokes,samples,types:types.size,error:DEV.state.error}
  },{seat,solo,assist,q});
  console.log(q,result);
  assert.equal(result.error,0);assert.equal(result.types,7);
  assert.equal(result.passes,100);assert(!result.out.length);
 }
},{browser:{viewport:{width:1200,height:640}}})
