// Repeatable game views at actual game coordinates. No generated footage.
const run=require('./browser.cjs'),assert=require('node:assert/strict');
let list=process.argv.slice(2);
if(!list.length)list=['menu0','s0','s1','s2','s3','b0','b1','b2','b3'];
const width=+(process.env.SW||1600),height=+(process.env.SH||900),fine=+(process.env.TIER||2),prefix=process.env.PX||'';
run(async(p,snap)=>{
 const ready=await p.evaluate(()=>{
  if(!DEV.gl?.gl){DEV.freeze();return {fallback:true}}
  DEV.freeze();DEV.config({solo:true,quality:2,audio:false,assist:false});
  return {times:Object.fromEntries(performance.getEntriesByType("mark").map(e=>[e.name,Math.round(e.startTime)])),startup:Math.round(performance.now()),geo:Object.keys(DEV.gl.shapes).length,triangles:Object.values(DEV.gl.shapes).reduce((a,s)=>a+s.count/3,0),gpu:DEV.gl.gl.getParameter(DEV.gl.gl.RENDERER)}
 });console.log(ready);assert.equal(!!ready.fallback,!!process.env.LITE);
 for(let tag of list){
  const m=await p.evaluate(({tag,fine})=>{
   let [key,a,b,d]=tag.split('-'),prefix=key.match(/^[a-zA-Z]+/)[0],map=Number(key.substring(prefix.length))||0,duo=/du/.test(prefix);
   DEV.home();DEV.config({solo:!duo,quality:fine,seat:0,map,cars:duo?[2,1]:[[2,0,1,0][map],1],paints:[[0,2,4,2][map],1]});
   if(prefix.startsWith('menu')){DEV.tick(.603)}
   else if(prefix.startsWith('q')){DEV.drill(+a-1,+b||133);DEV.tick(+d||.742)}
   else if(prefix.startsWith('b')){
    DEV.duel(map,1,(+a||8)-1,+b||724);DEV.tick(+d||1.301)
   }else{
    DEV.scene(map,[Number(a)||0,Number(b)||Number(a)||0],DEV.state.options.cars,DEV.state.options.paints);
    if(prefix==='clean')DEV.race.course.events=[];
    DEV.paint()
   }
   if(prefix==='clean'||prefix==='bh'){
    for(let sel of ['#hud','#play'])document.querySelector(sel).style.visibility='hidden'
   }else for(let sel of ['#hud','#play'])document.querySelector(sel).style.visibility='';
   DEV.paint();return {error:DEV.gl.gl?.getError()||0,view:DEV.state.mode,frame:DEV.gl.totals}
  },{tag,fine});
  assert.equal(m.error,0);console.log(tag,m);await snap(prefix+tag,process.env.QUICK?5:100,process.env.PNG?'png':'jpg')
 }
},{url:process.env.LITE?require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../check.html')).href+'#lite':undefined,browser:{viewport:{width,height},hasTouch:true}}).catch(e=>{console.error(e);process.exitCode=1})

