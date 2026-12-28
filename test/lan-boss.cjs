// Two synchronized localhost pages use separate real-time clocks and renderers.
// The input playback uses browser pointer listeners and regular steering actions.
const host=require('./localhost.cjs'),run=require('./browser.cjs'),touch=require('./touch.cjs'),assert=require('node:assert/strict');
const drive=require('./demo-driver.cjs'),pilot=require('./hand-pilot.cjs');
const options={viewport:{width:1280,height:720},hasTouch:true};
const btn=(cmd,v)=>'[data-do="'+cmd+'"]'+(v===undefined?'':'[data-v="'+v+'"]');
host(async url=>{
 await run(async(a,snap,browser)=>{
  const b=await browser.newPage(options),errors=[];
  b.on('pageerror',e=>errors.push(e.stack));
  const pages=[a,b],pair=fn=>Promise.all(pages.map(fn));
  await b.goto(url+'p2#lite');
  const until=async(fn,t=25500)=>pair(page=>page.waitForFunction(fn,null,{timeout:t}));
  await until(()=>window.DEV&&DEV.link?.data?.online.every(Boolean),45000);
  const inputs=await pair(page=>touch(page));
  assert.deepEqual(await pair(page=>page.evaluate(()=>!!DEV.gl.lite)),[false,true]);
  const fast=!!process.env.FAST;
  if(fast){await inputs[0].tap(btn('difficulty','fast'));await until(()=>DEV.state.options.difficulty==='fast')}
  await inputs[0].tap(btn('map',2));await until(()=>DEV.state.options.map===2);
  await pair((page)=>page.addScriptTag({content:'window.playTap='+pilot.toString()+';window.steer='+drive.toString()}));
  await pair((page,i)=>inputs[i].tap(btn('start')));
  await until(()=>DEV.state.mode==='count');
  const info=await pair(page=>page.evaluate(()=>{
   const m=DEV.race,i=DEV.link.i,p=m.players[i];
   const zone=document.querySelector('[data-lane="'+i+'"]'),r=zone.getBoundingClientRect(),mem={},held=new Set();
   const prev=m.tick;
   const raw=(name,id,x,y)=>{
     let event=new PointerEvent('pointer'+name,{pointerType:'touch',pointerId:id,clientX:r.x+r.width/2+(x||0)*Math.min(r.height,r.width/1.46)*.001,clientY:r.y+(y||0)*r.height*.001,buttons:name==='up'?0:1,bubbles:true,cancelable:true});
     zone.dispatchEvent(event);
     if(name==='down')held.add(id);if(name==='up'||name==='cancel')held.delete(id)
   };
   const ui={...DEV,duelInput:(m,i,kind,id,x,y)=>raw(kind,id,x,y)};
   let last=null;window.tries=[];
   m.tick=function(dt){
     if(!m.over&&m.ticks%2===0){
       const c=DEV.contestFor(p),s=c?.phase==='attack'?DEV.currentStep(c.trial):null;
       if(last!==s){
         for(let id of held)raw('cancel',id);
         last=s;
         if(s&&c.trial.step===0)window.tries.push(c.type)
       }
       window.steer(m,p,mem,(i,cmd)=>DEV.act(i,cmd),window.playTap,ui,{reaction:.247+i*.012,delay:.301+i*.054,rate:1+.05*i,v:1500-i*60})
     }
     prev.call(m,dt)
   };
   return [m.world,m.seed,DEV.dealRoad(m.seed,1),DEV.dealRoad(m.seed,2),...DEV.dealBoss(m.seed,1)]
  }));
  assert.deepEqual(info[0],info[1]);assert.equal(new Set(info[0].slice(2)).size,7);
  console.log('Expected',info[0].slice(2));
  try{
   await until(()=>DEV.race.players[DEV.link.i].success===2,52000);
   await until(()=>DEV.link.data.scores.every(p=>p.bossWins===1&&p.bossHits===5&&p.bossTrials===5),60000);
   await until(()=>!DEV.race.players[DEV.link.i].boss&&DEV.race.players[DEV.link.i].z>600);
   await inputs[0].tap(btn('pause',0));await until(()=>DEV.link.data.phase==='pause');
   await a.waitForTimeout(685);
   const final=await pair(page=>page.evaluate(()=>DEV.link.data.scores.map(s=>[Math.floor(s.z),s.health,s.bossHits,s.bossWins,s.stage])));
   const hands=await pair(page=>page.evaluate(()=>window.tries));
   console.log('Cleared',final,'Touches',hands);
   assert.deepEqual(final[0],final[1]);assert.deepEqual(errors,[]);
   assert.deepEqual(hands[0].slice(0,7),info[0].slice(2));assert.deepEqual(hands[1].slice(0,7),info[0].slice(2));
   assert(final[0].every(v=>v[3]===1&&v[1]===(fast?3:5)&&v[4]>=2));
  }catch(e){console.log('Diagnostics',errors,await pair(page=>page.evaluate(()=>[DEV.state.mode,DEV.link.data.scores,window.tries])));throw e}
 },{url:url+'p1',browser:options})
}).catch(e=>{console.error(e);process.exitCode=1})
