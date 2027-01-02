// Chrome's safe-area override emulates bars and cutouts, not a head unit.
const run=require('./browser.cjs'),touch=require('./touch.cjs'),assert=require('node:assert/strict');
const id='garage';
run(async(p,snap)=>{
 const t=await touch(p),first=p.url();
 for(const [width,height,device,L,T,R,B] of [[2880,810,'l9-2026',0,34,48,48],[1280,720,'l9-2022',28,34,20,42],[900,540,'l9-2024',30,30,28,30],[844,390,'phone',50,0,50,21],[390,844,'phone',0,48,0,34],[1536,864,'pc',0,0,0,0]]){
  await p.setViewportSize({width,height});
  await t.client.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:L,top:T,right:R,bottom:B}});
  await p.goto(first+'?vehicle='+device);
  await p.waitForFunction(()=>!!window.DEV&&DEV.state.mode==='home');
  await p.evaluate(()=>{DEV.freeze();DEV.config({gentle:true,audio:false})});
  const look=()=>p.evaluate(([L,T,R,B])=>{
   const g=DEV.gl,q=N5Display,app=document.querySelector('#app'),r=app.getBoundingClientRect();
   let bad=[],seam=[],miss=[],swatch=[];
   for(const b of document.querySelectorAll('#home button')){
    const {x,y,width:w,height:h}=b.getBoundingClientRect();
    if(!w||!h||b.closest('[inert]'))continue;
    const key=[b.dataset.do,b.dataset.v].join(':');
    if(x<L-.5||y<T-.5||x+w>innerWidth-R+.5||y+h>innerHeight-B+.5)bad.push(key);
    if(q.wide&&x<innerWidth/2-.5&&x+w>innerWidth/2+.5)seam.push(key);
    const z=document.elementFromPoint(x+w*.5,y+h*.5);
    if(!b.contains(z))miss.push(key+'->'+z?.tagName);
    if(b.dataset.do==='paint'&&!swatch.length)swatch=[Math.round(w),Math.round(h)]
   }
   const a=document.querySelector('.logotype').getBoundingClientRect(),b=document.querySelector('.choosePlayers').getBoundingClientRect();
   if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)miss.push('title overlap');
   return {tier:g.tier,quality:q.title,adaptive:g.studio?[g.studio.w,g.studio.h]:[],seat:app.dataset.seat,app:[r.x,r.y,r.width,r.height],bad,seam,miss,swatch}
  },[L,T,R,B]);
  let data=await look();console.log(device,width,height,JSON.stringify(data));
  await snap(id+'-inset-'+width,70);
  assert.deepEqual([...data.bad,...data.seam,...data.miss],[]);
  assert.deepEqual(data.app,[Math.max(L,R),T,width-2*Math.max(L,R),height-T-B]);
  if(device==='l9-2026')assert.equal(data.seat,'1');
  if(device==='l9-2024')assert.equal(data.tier,1);
  if(device==='l9-2022'){
   const cmd=(k,v)=>'[data-do="'+k+'"]'+(v!=null?'[data-v="'+v+'"]':'');
   await t.tap(cmd('settings'));await p.waitForTimeout(325);
   for(const [index,tier] of [[2,2],[0,1],[1,0],[2,2]]){
    await t.tap(cmd('config','quality:'+index));await p.waitForTimeout(265);
    const info=await p.evaluate(()=>{DEV.paint();const g=DEV.gl;return [g.tier,!!g.studio,DEV.state.mode,DEV.state.error]});
    console.log('quality',index,info);assert.deepEqual(info,[tier,tier===2,'home',0]);
   }
   await t.tap(cmd('back'));await p.waitForTimeout(310);await snap(id+'-high-8155',90);
  }
 }
}).catch(e=>{console.error(e);process.exitCode=1})