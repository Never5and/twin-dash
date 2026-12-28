// Use a clean room and only DOM/touch events. Also runs against an extracted LAN ZIP.
const host=require('./localhost.cjs'),run=require('./browser.cjs'),touch=require('./touch.cjs'),path=require('node:path'),assert=require('node:assert/strict');
const folder=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../lan');
const btn=(name,id)=>'[data-do="'+name+'"]'+(id===undefined?'':'[data-v="'+id+'"]');
const both=async (arr,fn)=>Promise.all(arr.map(fn));
const options={viewport:{width:1280,height:720},hasTouch:true};
host(url=>run(async(p,snap,browser)=>{
 assert.equal(await p.evaluate(()=>typeof window.DEV),'undefined');
 const errs=[];
 const r=await browser.newPage(options);
 r.on('pageerror',e=>errs.push(e.message));
 await p.goto(url);await snap('releaseLan',170);
 assert.equal(await p.title(),'理想大逃亡 · 选择屏幕');
 assert.equal(await p.locator('h1').getAttribute('aria-label'),'理想大逃亡');
 await r.goto(url);await r.locator('input').check();
 await Promise.all([p.locator('a[href="p1"]').click(),r.locator('a[href$="p2#lite"]').click({timeout:5200})]);
 const pair=[p,r];
 try{
  await both(pair,t=>t.waitForSelector('#partner.online',{state:'visible',timeout:45000}));
  assert.deepEqual(await both(pair,t=>t.title()),['P1 · 理想大逃亡','P2 · 理想大逃亡']);
  assert.deepEqual(await both(pair,t=>t.evaluate(()=>document.querySelector('main').classList.contains('lightweight'))),[false,true]);
  const pads=await both(pair,t=>touch(t));
  for(const mode of ['fast','easy']){
   await pads[0].tap(btn('difficulty',mode));
   await both(pair,t=>t.waitForSelector(btn('difficulty',mode)+'[aria-pressed="true"]'));
  }
  await pads[0].tap(btn('map',1));
  await r.waitForSelector(btn('map',1)+'[aria-pressed="true"]');
  await pads[0].tap(btn('car','0:1'));await pads[1].tap(btn('paint','1:0'));
  await p.waitForTimeout(330);
  await both(pads,b=>b.tap(btn('start')));
  await both(pair,t=>t.waitForSelector('#app[data-state=run]',{timeout:5800}));
  assert.deepEqual(await both(pair,(t,i)=>t.locator('#hp'+i+' >.ic:not(.gone)').count()),[5,5]);
  await both(pads,(b,i)=>b.swipes([[513,370,i?650:374,375]]));
  await p.waitForTimeout(1215);
  await both(pair,t=>t.waitForFunction(()=>parseInt(document.querySelector('.raceSide:has(.hudScore)').innerText)||Array.from(document.querySelectorAll('.hudScore>b:not(.ptag)')).some(n=>Number(n.innerText)>15)));
  await pads[1].tap(btn('pause',1));
  await both(pair,t=>t.waitForSelector('#app[data-state=pause]'));
  await p.waitForTimeout(562);let dist=await both(pair,t=>t.locator('.pairDist strong').allInnerTexts());
  console.log('Two independent windows:',dist);
  assert.deepEqual(dist[0],dist[1]);assert.equal(errs.length,0);
  await pads[1].tap(btn('home'));await both(pair,t=>t.waitForSelector('#app[data-state=home]'));
  console.log('LAN release OK, both returned to selection with no test hooks.');
 }catch(e){
  for(let j=0;j<2;j++){
   console.log(await pair[j].evaluate(()=>document.querySelector('#app').innerText.slice(-220)));
   await pair[j].screenshot({path:path.resolve(__dirname,'../screens/no_link'+j+'.jpg')})
  }
  throw e;
 }
},{browser:options,url:url+'game'}),folder).catch(err=>{console.error(err);process.exitCode=1})
