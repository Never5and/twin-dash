// Run the garage through genuine browser pointer input. Each Playwright
// context has its own throw-away storage, including the synthetic older save.
const run=require('./browser.cjs'),touch=require('./touch.cjs'),assert=require('node:assert/strict');
const solve=require('./cdp-pilot.cjs');
const lite=!!process.env.LITE;
run(async (p,snap)=>{
 const t=await touch(p),b=(key,v)=>'[data-do="'+key+'"]'+(v==null?'':'[data-v="'+v+'"]');
 const tap=(key,v)=>t.tap(b(key,v)),tick=s=>p.evaluate(s=>DEV.tick(s),s),state=()=>p.evaluate(()=>DEV.state);
 const mode=async key=>assert.equal((await state()).mode,key);
 const review=async()=>{
  await p.waitForFunction(()=>window.DEV&&DEV.state.mode==='home',null,{timeout:48000});await p.evaluate(()=>{DEV.freeze();DEV.config({quality:2,audio:false,gentle:false})});
 };
 if(lite){await p.goto(p.url().split('#')[0]+'#lite');await p.reload()}
 await review();assert.equal(await p.evaluate(()=>!!DEV.gl.lite),lite);
 const selected=key=>p.locator(b('difficulty',key)).getAttribute('aria-pressed');
 assert.equal(await selected('easy'),'true');assert.equal(await selected('fast'),'false');
 const hearts=()=>p.evaluate(()=>Array.from(document.querySelectorAll('.hp'),e=>e.querySelectorAll(':scope>.ic:not(.gone)').length));
 if(!lite){
  await tick(.98);await snap('easyCover0',300,'png');
  await tap('players',1);await tap('car','0:1');await tap('paint','0:2');await tap('map',1);await tick(.51);await snap('easyCover1',300,'png');
  await tap('players',2);await tap('map',0);await tap('paint','0:0');await tap('car','0:-1');
 }
 await tap('guide');await p.waitForTimeout(245);
 assert.match(await p.locator('.sprintHint').innerText(),/简单.*72.*24/);
 await tap('bossGuide');await p.waitForTimeout(260);assert.match(await p.locator('.duelRules').innerText(),/免伤/);
 await tap('back');await p.waitForTimeout(260);await tap('back');
 await tap('start');await tick(3.31);await mode('run');
 assert.deepEqual(await hearts(),[5,5]);assert.equal(await p.evaluate(()=>DEV.race.pace.key),'easy');
 let s=await state();assert(s.match.players.every(z=>z.health===5));
 await tick(1.54);await snap('easyIntro'+(lite?'Lite':''));
 assert.match(await p.locator('#sig0').innerText(),/左移|右移/);
 await t.swipes([[370,390,215,390],[1640,367,1860,369]]);await tick(1.76);
 assert.deepEqual((await state()).match.players.map(a=>a.lane),[-1,1]);
 assert.deepEqual(await hearts(),[5,5]);
 await tap('pause',0);await p.waitForTimeout(350);await mode('pause');
 assert.match(await p.locator('.trackLine').innerText(),/简单/);
 await p.evaluate(()=>DEV.btn('difficulty','fast'));assert.equal(await selected('easy'),'true');
 await tap('restart');await tick(3.42);await mode('run');assert.deepEqual(await hearts(),[5,5]);
 await tick(250);await mode('result');await p.waitForTimeout(335);
 assert.match(await p.locator('.trackLine').innerText(),/简单/);
 s=await state();assert(s.options.easyRecords.best[0]>0);assert.equal(s.options.best[0],0);
 assert.equal(s.options.easyRecords.games,1);assert.equal(s.options.games,0);
 await tap('home');await tap('difficulty','fast');
 assert.equal(await selected('fast'),'true');assert.match(await p.locator('#high').innerText(),/暂无/);
 await tap('guide');await p.waitForTimeout(270);assert.match(await p.locator('.sprintHint').innerText(),/疾速.*109.*15/);
 await tap('back');await tap('start');await tick(3.4);assert.deepEqual(await hearts(),[3,3]);
 await tick(220);await mode('result');await p.waitForTimeout(379);await tap('home');
 const best=(await state()).options.best[0];assert(best>0);await p.reload();await review();
 assert.equal(await selected('fast'),'true');assert.equal((await state()).options.best[0],best);
 assert.equal((await state()).options.easyRecords.best[0],s.options.easyRecords.best[0]);
 await tap('players',1);await tap('difficulty','easy');await tap('map',1);await tap('practice');await tick(1.2);
 const order=await p.evaluate(()=>DEV.race.players[0].boss.cards);
 for(let j=0;j<5;j++){
  let info=await p.evaluate(()=>{let b=DEV.race.players[0].boss;return [b.attempt,b.phase,b.trial.limit,b.required,b.trial.easy]});
  assert.equal(info[0],j+1);assert.equal(info[1],'attack');assert.equal(info[3],3);assert.equal(info[4],true);
  if(j<3){
   const r=await solve(p,t,{both:false});assert(r.recap[0].done);await tick(.60)
  }else{
   if(j===3)await snap('easyReached'+(lite?'Lite':''));
   await p.evaluate(()=>{const k=DEV.race.players[0].boss;
    for(let n=0;n<4500&&k.phase==='attack';n++)DEV.step(1/120);
    DEV.paint();
   });
   assert.equal(await p.evaluate(()=>DEV.race.players[0].boss.phase),'grace');
   assert.equal((await state()).match.players[0].health,5);
   await tick(.20);if(j===3)await snap('easyGrace'+(lite?'Lite':''));await tick(.67)
  }
 }
 await tick(1.8);await mode('result');await p.waitForTimeout(345);
 assert.match(await p.locator('.podium h2').innerText(),/击败/);
 assert.equal(await p.locator('.movesList .moveGood').count(),3);assert.equal(await p.locator('.movesList .moveMiss').count(),2);
 await snap('easyWin'+(lite?'Lite':''));
 const after=(await state()).options;
 assert(after.easyRecords.bossPB[1]>0);assert.equal(after.bossPB[1],0);
 assert.equal(after.easyRecords.defeated[1],1);assert.equal(after.defeated[1],0);
 assert(order.slice(0,3).every(i=>after.easyRecords.mastered[i]===1&&after.mastered[i]===0));
 await tap('home');await tap('start');await tick(220);await mode('result');await p.waitForTimeout(310);
 assert((await state()).options.easyRecords.soloBest[1]>0);
 assert.equal((await state()).options.soloBest[1],0);
 assert.equal((await state()).options.easyRecords.best[1],0);
 await p.evaluate(()=>{
  localStorage.setItem('twindash.duet.3',JSON.stringify({map:2,cars:[1,2],best:[12,34,5678,90],soloBest:[34,56,987,20],bossPB:[0,0,9.63,0],defeated:[1,1,17,1],mastered:[12,3,4],games:223}))
 });
 await p.reload();await review();
 assert.equal(await selected('easy'),'true');assert.equal((await state()).options.easyRecords.best[2],0);
 await tap('difficulty','fast');
 assert.match(await p.locator('#high').innerText(),/5678/);
 await tap('players',1);assert.equal(await p.locator('#personal').innerText(),'987');
 const old=(await state()).options;assert.equal(old.mastered[0],12);assert.equal(old.games,223);
 assert.equal(old.bossPB[2],9.63);assert.deepEqual(old.cars,[1,2]);
 await tap('difficulty','easy');assert.equal(await p.locator('#personal').innerText(),'0');
 assert.equal((await state()).error,0);
 console.log('PASS',lite?'lite':'3D','5 vs 3, garage, pause, restart, three hits then two misses, solo + dual + training isolation, reload and legacy import.',order)
},{browser:{viewport:{width:2560,height:720}}}).catch(e=>{console.error(e);process.exitCode=1})

