const run=require('./browser.cjs'),assert=require('node:assert/strict');
const lite=!!process.env.LITE;
run(async(p,snap)=>{
 const cdp=await p.context().newCDPSession(p),click=async cmd=>p.locator('#app button[data-do="'+cmd.split(':')[0]+'"]'+(cmd.includes(':')?'[data-v="'+cmd.split(':')[1]+'"]':'')).first().tap();
 const send=async(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pts.map(([x,y,id])=>({id,x,y,radiusX:5,radiusY:5,force:.85}))});
 const prefix=lite?'atlas':'look',tick=async(t=0)=>p.evaluate(t=>{DEV.tick(t);if(DEV.state.error)throw Error('GPU')},t);
 const before=await p.evaluate(()=>{
  DEV.freeze();DEV.config({quality:2,solo:false,seat:1,cars:[2,1],paints:[0,1],audio:false});return {options:DEV.state.options,lite:!!DEV.gl.lite}
 });
 assert.equal(before.lite,lite);
 const check=async()=>{
  const stats=await p.evaluate(()=>{let buttons=[...document.querySelectorAll('button')].filter(el=>el.getBoundingClientRect().width>0).map(el=>[el.dataset.do,el.getBoundingClientRect()]);
  return buttons.filter(([cmd,r])=>r.x<-.1||r.y<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1).map(([n,r])=>n+' '+r.x+' '+r.y)});
  assert.deepEqual(stats,[])
 }
 for(const [width,height] of [[2560,720],[1600,900],[844,390],[412,846]]){
  await p.setViewportSize({width,height});await p.evaluate(()=>DEV.viewport());
  await tick(.06);await snap(prefix+width+'menu');await check();
  await click('gallery');await tick(.04);await check();
  for(let i=0;i<4;i++){
   await click('modelMap:'+i);await tick(.146);await snap(prefix+width+'boss'+i);
   await click('demo');await tick(1.55);
   if(width===1600)await snap(prefix+width+'move'+i)
   let a=width*.56,b=height*.5,n=Math.min(width,height)*.263;
   await send('Start',[a,b,1]);await send('Move',[a+n,b-.47*n,1]);await send('End');await tick(.044);
   if(width===1600)await snap(prefix+width+'turn'+i);
   await send('Start',[a-60,b,1],[a+60,b,2]);await send('Move',[a-102,b,1],[a+102,b,2]);await send('End');await tick(.04);
   assert.equal(await p.evaluate(()=>DEV.state.pointers),0);
   if(width===1600)await snap(prefix+width+'zoom'+i);
   await click('modelReset');await tick(.04);
   await click('modelClean');await tick(.04);
   assert(await p.locator('#modal.gallery.clean').count());
   await click('modelClean');await tick(.04)
  }
  await click('back');await tick(.06);
  let state=await p.evaluate(()=>DEV.state);
  assert.equal(state.mode,'home');assert.equal(state.panel,'');assert.deepEqual(state.options,before.options);
  console.log('passed',width,height,lite?'lite':'GL')
 }
},{url:lite?require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../check.html')).href+'#lite':undefined,browser:{viewport:{width:2560,height:720},hasTouch:true}}).catch(e=>{console.error(e);process.exitCode=1})
