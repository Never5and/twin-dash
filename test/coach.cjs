// Check the cue on the rendered, frozen HUD. A hidden answer should be
// identical regardless of the driving-assistance switch.
const run=require('./browser.cjs'),assert=require('node:assert/strict');
run(async(p,snap)=>{
 await p.evaluate(()=>{DEV.freeze();DEV.config({solo:true,quality:2,audio:false,help:true,seat:0,map:0,gentle:false})});
 async function check(id,difficulty,age,expect,label){
  const r=await p.evaluate(({id,difficulty,age})=>{
   DEV.home();DEV.config({solo:true,difficulty,help:true});
   DEV.drill(id,351892);
   DEV.tick(.54+age);
   const q=DEV.race.players[0].q.trial,s=DEV.currentStep(q);
   const cv=DEV.app.hud,ctx=cv.getContext('2d'),x=cv.width/2,y=cv.height;
   function pixels(help){
    DEV.state.options.help=help;DEV.paint();
    return ctx.getImageData(x-.68*y,.227*y,1.36*y,.561*y).data
   }
   // The first canvas read may change Chromium's rasterization backend.
   pixels(false);pixels(false);
   const without=pixels(false),withHelp=pixels(true);
   let changed=0;
   for(let i=0;i<without.length;i+=4){
    const a=without[i+3]/255,b=withHelp[i+3]/255;
    if(Math.abs(without[i]*a-withHelp[i]*b)+Math.abs(without[i+1]*a-withHelp[i+1]*b)+Math.abs(without[i+2]*a-withHelp[i+2]*b)>90)changed++
   }
   return {changed,age:s.t,action:s.kind,preview:s.preview}
  },{id,difficulty,age});
  console.log(id+1,difficulty,age,r);
  assert.equal(r.changed>100,expect);
  if(label)await snap(label,150)
 }
 await check(7,'easy',.65,false);
 await check(7,'easy',1.19,true,'easyHint');
 await check(31,'easy',1.14,true,'easyArrow');
 await check(31,'fast',1.14,false);
 await check(7,'fast',1.14,false);
 await check(80,'easy',2.52,false);
 await check(88,'easy',3.2,false);
 await check(89,'easy',3.27,false);
 await check(17,'easy',1.1,false);
 assert.equal(await p.evaluate(()=>DEV.state.error),0);
 console.log('PASS delayed coaching, fast mode, hidden answers and unrestricted tasks')
},{browser:{viewport:{width:2560,height:720},hasTouch:true}}).catch(e=>{console.error(e);process.exitCode=1})
