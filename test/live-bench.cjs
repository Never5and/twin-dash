const run=require('./browser.cjs');
const scenes=process.argv.slice(2);
run(async (p,snap)=>{
 await p.evaluate(()=>DEV.freeze());
 console.log(await p.evaluate(()=>{const g=DEV.gl.gl;return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}));
 for(let tag of scenes){
  let [world,quality,single=0,width=2560,height=720,n=105,boss=0]=tag.split('/').map(Number);
  await p.setViewportSize({width,height});
  let row=await p.evaluate(async([world,quality,single,n,boss])=>{
   DEV.home();DEV.config({quality,solo:!!single,audio:false,map:world,seat:0});
   if(boss){DEV.duel(world,1,7);DEV.tick(1.218)}else DEV.scene(world,[16,34],[2,1],[2,1]);
   let times=[],dur=[],then=0,stats=[];
   for(let j=0;j<n+19;j++){
    let now=await new Promise(r=>requestAnimationFrame(r));
    if(j>18)times.push(now-then);then=now;
    for(let u of DEV.race.players){if(!boss){u.z+=.571;u.roadZ+=.571}else{u.boss.time+=1/60;u.boss.t=(u.boss.t+1/60)%u.boss.dur}}
    const t=performance.now();DEV.paint();dur.push(performance.now()-t);
    if(j%33===0)stats.push(DEV.gl.totals)
   }
   const p95=(a,q=.95)=>a.sort((a,b)=>a-b)[Math.floor(q*a.length)];
   return [Math.round(n*1000/times.reduce((x,y)=>x+y,0)),p95(times).toFixed(1),p95(dur,.5).toFixed(2),DEV.state.error,DEV.gl.canvas.width,stats[1]]
  },[world,quality,single,n,boss]);
  console.log(tag,JSON.stringify(row))
 }
}).catch(e=>{console.error(e);process.exitCode=1})
