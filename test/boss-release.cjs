// Real-time release test. Find the rendered yellow and blue discs in the HUD
// and physically press their centres with trusted CDP touches. No dev hooks.
const {resolve}=require('node:path'),assert=require('node:assert/strict');
const run=require('./browser.cjs'),touch=require('./touch.cjs');
const file=process.argv[2]?resolve(process.argv[2]):resolve(__dirname,'../TwinDash.html');
const width=+(process.env.SW||1920),height=+(process.env.SH||540),viewport={width,height};
run(async(p,snap)=>{
 const t=await touch(p),btn=(k,v)=>'[data-do="'+k+'"]'+(v===undefined?'':'[data-v="'+v+'"]');
 const requests=[];p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 await p.reload();await p.waitForSelector('#app[data-state=home]');
 assert.equal(await p.evaluate(()=>typeof window.DEV),'undefined');
 const mode=k=>p.waitForSelector('#app[data-state="'+k+'"]',{timeout:11000});
 const act=k=>p.waitForSelector('[data-lane="0"][data-gesture="'+k+'-1"]',{timeout:5500});
 const tap=t.tap;
 await tap(btn('players',1));
 const seat=width/height>=2.7?(process.env.SEAT?+process.env.SEAT:0):0;
 if(seat)await tap(btn('seat',seat));
 const layout=async()=>p.evaluate(()=>{
   const field=document.querySelector('.raceSide.team0').getBoundingClientRect(),cv=document.getElementById('hud');
   const b=cv.getContext('2d'),W=cv.width,H=cv.height,bytes=b.getImageData(0,0,W,H).data;
   let p0=(field.left+field.width*.5)*W/innerWidth;
   return [-1,1].map(side=>{
    let count=0,u=0,v=0;
    let x0=Math.max(0,Math.floor(p0+(side===1?.058:-.623)*H)),x1=Math.min(W,Math.floor(p0+(side===1?.623:-.058)*H));
    for(let y=Math.round(.17*H);y<H*.819;y++)for(let x=x0;x<x1;x++){
     let d=(x+y*W)*4;
     if((bytes[d]===255&&bytes[d+1]>=219&&bytes[d+1]<=232&&bytes[d+2]>=58&&bytes[d+2]<108)||(bytes[d]>=130&&bytes[d]<=177&&bytes[d+1]>=218&&bytes[d+1]<=232&&bytes[d+2]>=222&&bytes[d+3]===255)){
       count++;u+=x;v+=y
     }
    }
    if(count<H*H*.0021)throw Error('Missing target '+side+' mask='+count+' centre '+p0+' w '+W+' h '+H+' field '+field.x+' app '+document.getElementById('app').dataset.seat);
    return [Math.round(u/count*innerWidth/W),Math.round(v/count*innerHeight/H),side<0?1:2]
   })
 });
 await tap(btn('skills'));await p.waitForTimeout(307);
 assert.equal(await p.locator('.familyNav .family').count(),10);
 assert.equal(await p.locator('.dexGrid button').count(),10);
 assert.equal(await p.locator('[data-do="mode"],[data-v^="level:"]').count(),0);
 for(let j=0;j<10;j++){
  await tap(btn('family',j));await p.waitForTimeout(225);
  const names=await p.locator('.dexGrid em').allTextContents();
  assert.equal(names.length,10);assert.equal(+names[0],10*j+1);assert.equal(+names[9],10*j+10);
  const bad=await p.evaluate(()=>[...document.querySelectorAll('.dexRow,.sheet.book')].filter(d=>d.scrollWidth>d.clientWidth+3||d.scrollHeight>d.clientHeight+3).length);
  assert.equal(bad,0)
 }
 await tap(btn('family',7));await p.waitForTimeout(265);
 const hands=[];
 for(let j=0;j<2;j++){
  await tap(j===0?btn('drill',70):btn('restart'));
  await act('071');await p.waitForTimeout(79);
  await snap('rlwait'+seat+j,0);let pts=await layout();hands.push(pts);
  await t.send('touchStart',pts);
  await p.waitForTimeout(231);await snap('rl'+seat+'hold'+j,0);
  await mode('result');await t.end();await p.waitForTimeout(363);
  assert.match(await p.locator('.podium h2').innerText(),/成功/);
  console.log('charged',seat,j,pts)
 }
 assert.notDeepEqual(hands[0],hands[1]);
 await tap('#modal '+btn('skills'));await p.waitForTimeout(286);assert.match(await p.locator('.dexScore').textContent(),/1\s*\/\s*100/);
 await tap(btn('back'));await tap(btn('map',3));
 const cards=[];
 for(let n=0;n<2;n++){
  await tap(n===0?btn('practice'):btn('restart'));
  await mode('run');
  await p.waitForFunction(()=>document.querySelector('.team0.raceSide').dataset.gesture!=='');
  if(!n){
    await tap(btn('pause',0));await mode('pause');await p.waitForTimeout(392);await tap(btn('resume'));await mode('run')
  }
  await p.waitForSelector('#app[data-state=result]',{timeout:74000});await p.waitForTimeout(358);
  let ids=await p.locator('.movesList button').evaluateAll(els=>els.map(el=>+el.dataset.v));
  assert.equal(ids.length,5);assert.equal(new Set(ids.map(n=>Math.floor(n/10))).size,5);
  assert.equal(await p.locator('.movesList .moveMiss').count(),5);cards.push(ids);
 }
 assert.notDeepEqual(cards[0],cards[1]);assert(!requests.length);
 console.log('Fresh hands in real-time build',cards,'no external requests');
},{file,browser:{viewport,hasTouch:true}}).catch(e=>{console.error(e);process.exitCode=1})
