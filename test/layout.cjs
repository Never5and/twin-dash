const assert=require("node:assert/strict"),run=require('./browser.cjs');
run(async(p,snap)=>{
 await p.evaluate(()=>DEV.freeze());
 for(let [w,h] of [[1920,540],[1280,720],[1720,645],[960,438],[360,720],[390,844],[768,1024],[1024,920],[2560,720],[2880,810],[5760,1620],[6144,1728]]){
  await p.setViewportSize({width:w,height:h});
  await p.evaluate(()=>{DEV.home();DEV.config({gentle:true,quality:0,map:1})});
  let inspect=()=>p.evaluate(()=>{
   const bad=[];
   const buttons=[...document.querySelectorAll('button,[data-probe],[data-rotate]')].filter(el=>el.getBoundingClientRect().width>0&&!el.closest('[inert]'));
   for(let el of buttons){
    const box=el.getBoundingClientRect(),x=box.left+box.width*.5,y=box.top+box.height*.5,k=document.elementFromPoint(x,y);
    if(!el.contains(k)&&!bad.includes(el.dataset.do))bad.push((el.dataset.do||el.dataset.pad||el.className)+':'+(el.dataset.v||'')+'->'+k?.className)
   }
   const tooLong=Array.from(document.querySelectorAll('.sheet,.settingLine,.ruleLine,.reportHead,.dexRow,.family')).some(el=>el.clientHeight+4<el.scrollHeight||el.scrollWidth>el.clientWidth+3);
   return [bad,tooLong]
  });
  let report={};
  // The external gamepad dock also reads the new layout on the next frame.
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  report.home=await inspect();
  if(w<2000)await snap('grid'+w,15);
  for(let key of ['settings','guide','skills','obstacles']){
   await p.evaluate(key=>DEV.btn(key),key);report[key]=await inspect();
   if(w===390||w===1720||w===1280)await snap('grid'+key+w,70);
   await p.evaluate(()=>DEV.home())
  }
  await p.evaluate(()=>{DEV.start(1);DEV.tick(4)});
  report.play=await inspect();await p.evaluate(()=>DEV.tick(7));report.q=await inspect();
  await p.evaluate(()=>{DEV.tick(5);DEV.race.finish();DEV.paint()});report.result=await inspect();
  if(w<=1920)await snap('gridEnd'+w,230);
  const issues=Object.fromEntries(Object.entries(report).filter(([k,[a,b]])=>a.length||b));
  const error=await p.evaluate(()=>DEV.state.error);
  console.log(w+'x'+h,JSON.stringify(issues),error);
  assert.deepEqual(issues,{},'Inaccessible control at '+w+'x'+h);
  assert.equal(error,0)
 }
}).catch(e=>{console.error(e);process.exitCode=1})
