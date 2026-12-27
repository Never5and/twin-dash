const run=require('./browser.cjs');
run(async (p,snap)=>{
 let records=[];
 await p.evaluate(()=>DEV.freeze());
 let hw=await p.evaluate(()=>{let g=DEV.gl.gl;return [g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),g.getParameter(g.SAMPLES)]});
 console.log(hw);
 for(let [width,height,quality,map,n] of [[1920,540,0,0,140],[1920,540,0,1,120],[1920,540,0,2,120],[1920,540,0,3,120],[5760,1620,0,1,120],[6144,1728,2,0,100],[2560,720,1,3,120]]){
  await p.setViewportSize({width,height});
  let result=await p.evaluate(async ({map,n,quality})=>{
   DEV.config({quality});DEV.scene(map,[40,109],[0,2],[0,3]);
   let dims=[DEV.app.world.width,DEV.app.world.height],frames=[],old=0,draw=[];
   for(let i=0;i<n+14;i++){
    let current=await new Promise(resolve=>requestAnimationFrame(resolve));
    if(i>13)frames.push(current-old);
    old=current;
    let t=performance.now();DEV.tick(1/60);
    draw.push(performance.now()-t);
   }
   let FPS=Math.round(1000*frames.length/frames.reduce((a,b)=>a+b,0));frames.sort((a,b)=>a-b);draw.sort((a,b)=>a-b);
   return {dims,FPS,p95:frames[Math.floor(.95*n)].toFixed(2),cpu:draw[Math.floor(.50*n)].toFixed(2),err:DEV.state.error}
  },{map,n,quality});
  records.push({width,height,map,quality,...result});console.log(records.at(-1));
 }
 require('fs').writeFileSync(require('node:path').join(__dirname,'bench.json'),JSON.stringify({hw,records}));
}).catch(e=>{console.error(e);process.exitCode=1})
