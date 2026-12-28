const run=require('./browser.cjs'),touch=require('./touch.cjs'),assert=require('node:assert/strict');
const solve=require('./cdp-pilot.cjs');
run(async(p,snap)=>{
 const t=await touch(p),state=()=>p.evaluate(()=>DEV.state),tick=s=>p.evaluate(s=>DEV.tick(s),s);
 const btn=(c,v)=>'[data-do="'+c+'"]'+(v===undefined?'':'[data-v="'+v+'"]');
 await p.evaluate(()=>{DEV.freeze();DEV.config({solo:false,difficulty:'fast',seat:0,assist:false,buttons:true})});
 await t.tap(btn('paint','0:2'),btn('paint','1:5'));assert.deepEqual((await state()).options.paints,[2,5]);
 await t.tap(btn('start'));await tick(3.14);
 assert.equal((await state()).mode,'run');
 await t.swipes([[913,267,1097,268],[994,351,793,350]]);await tick(.15);
 let d=await state();assert.deepEqual(d.match.players.map(a=>a.lane),[1,-1]);assert(!d.pointers);
 await t.tap('[data-pad="0:up"]','[data-pad="1:down"]');await tick(.114);
 d=await state();assert(d.match.players[0].jump>0&&d.match.players[1].duck>0);
 await p.evaluate(()=>{DEV.duel(2,1,70);DEV.tick(1.229)});
 const points=await p.evaluate(()=>DEV.race.players.flatMap(p=>{
  const rect=document.querySelector('[data-lane="'+p.i+'"]').getBoundingClientRect();
  return DEV.currentStep(p.boss.trial).paths.map(([a],j)=>[rect.left+rect.width/2+a.x*rect.height*.001,a.y*rect.height*.001,j+2*p.i+1])
 }));
 await t.send('touchStart',points);await tick(.269);d=await state();
 assert.equal(d.pointers,4);const charge=()=>p.evaluate(()=>DEV.race.players.map(p=>DEV.currentStep(p.boss.trial).charge));
 assert((await charge()).every(n=>n>.24));await t.cancel();assert.equal((await state()).pointers,0);
 assert.deepEqual(await charge(),[0,0]);
 await t.send('touchStart',points.slice(0,2));await tick(.155);await t.cancel();
 await t.tap(btn('pause',1));await p.waitForTimeout(246);
 d=await state();assert.equal(d.mode,'pause');const paused=d.match.time;
 await tick(4);assert.equal((await state()).match.time,paused);
 await t.tap(btn('resume'));await tick(1.66);assert.equal((await state()).mode,'run');
 await t.send('touchStart',points);await tick(1.164);await t.end();
 assert.deepEqual((await state()).match.players.map(a=>a.boss?.hp),[4,4]);
 await p.evaluate(()=>{DEV.home();DEV.config({solo:true,seat:2});DEV.start(1);DEV.tick(3.07)});
 await t.swipes([[411,210,716,210]]);assert.equal((await state()).match.players[0].lane,0);
 await t.swipes([[1380,223,1609,225]]);assert.equal((await state()).match.players[0].lane,1);
 await p.evaluate(()=>{DEV.home();DEV.config({solo:false,seat:0})});
 await t.tap(btn('skills'));await p.waitForTimeout(269);await t.tap(btn('family',9));await p.waitForTimeout(255);
 await t.tap(btn('drill',99));await tick(.572);d=await state();assert(d.options.solo);
 let result=await solve(p,t);assert(result.recap[0].done);await tick(1);await p.waitForTimeout(280);
 assert.equal((await state()).panel,'result');
 const v1=await p.evaluate(()=>DEV.race.seed);await t.tap(btn('restart'));await tick(.65);
 assert.notEqual(await p.evaluate(()=>DEV.race.seed),v1);
 assert.equal(await p.evaluate(()=>DEV.race.drill),99);
 await tick(16);await p.waitForTimeout(281);await t.tap('#modal '+btn('skills'));await p.waitForTimeout(217);
 d=await state();assert(!d.options.solo);assert.equal(d.panel,'skills');assert.equal(d.options.mastered[99],1);
 assert.equal(await p.locator('.family.selected').getAttribute('data-v'),'9');
 assert.deepEqual(d.options.best,[0,0,0,0]);assert.deepEqual(d.options.soloBest,[0,0,0,0]);
 await p.reload();await p.waitForSelector('[data-state="home"]');assert.equal((await state()).options.mastered[99],1);
 assert.equal((await state()).options.solo,false);assert.equal((await state()).error,0);
 console.log('Cross-centre swipes, four contacts, cancellation, paused clock, right-seat isolation, skill 100, retry and garage restore passed')
},{browser:{viewport:{width:1920,height:540}}}).catch(e=>{console.error(e);process.exitCode=1})
