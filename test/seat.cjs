const solve=require('./cdp-pilot.cjs'),assert=require('node:assert/strict'),run=require('./browser.cjs'),touch=require('./touch.cjs');
run(async(p,snap)=>{
 const t=await touch(p),tap=t.tap,btn=(k,i)=>'[data-do="'+k+'"]'+(i===undefined?'':'[data-v="'+i+'"]'),
 tick=v=>p.evaluate(v=>DEV.tick(v),v);
 await p.evaluate(()=>{DEV.freeze();DEV.config({audio:false})});
 await tap(btn('players',1));await tick(.18);await snap('seatHome');
 for(let pos of [1,2]){
  await tap(btn('seat',pos));await tap(btn('map',pos+1));await tick(.19);
  await tap(btn('practice'));await tick(1.18);await snap('seatB'+pos);
  const box=await p.locator('[data-lane="0"]').boundingBox();assert.equal(box.x,(pos-1)*960);assert.equal(box.width,960);
  const result=await solve(p,t,{both:false});assert(result.recap[0].done);
  assert.equal(await p.evaluate(()=>DEV.race.players[0].bossHits),1);
  await tick(.589);await tap(btn('pause',0));await p.waitForTimeout(341);await snap('seatP'+pos);
  await tap('#modal '+btn('settings'));await p.waitForTimeout(321);await snap('seatS'+pos);
  await tap(btn('back'));await p.waitForTimeout(267);await tap(btn('home'));
  await p.evaluate(pos=>{DEV.scene(pos+1,[35]);},pos);
  await snap('seatR'+pos);await tick(3.1);await p.evaluate(()=>{
    DEV.start(0);DEV.tick(3.19);const m=DEV.race;DEV.beginRoad(m,m.players[0],1,71);DEV.tick(.561)
  });
  await snap('seatQ'+pos);await solve(p,t,{both:false});
  assert.equal(await p.evaluate(()=>DEV.race.players[0].success),1);
  await tick(70);await p.waitForTimeout(445);await snap('seatF'+pos);await tap(btn('home'));
 }
 // The shared pause sheet must remain wholly on the initiating side,
 // including when the neighbouring panel resizes during a match.
 await p.evaluate(()=>{DEV.home();DEV.config({solo:false,quality:2});DEV.start(0);DEV.tick(3.42)});
 const checkSide=async side=>{
  const b=await p.locator('#modal .sheet').boundingBox();
  const seam=p.viewportSize().width*.5;
  assert(b&&(side?b.x>seam+5:b.x+b.width<seam-5),'Shared controls cross the screen seam');
 };
 for(const side of [1,0]){
  await tap(btn('pause',side));await p.waitForTimeout(340);
  await checkSide(side);
  const before=await p.evaluate(()=>DEV.race.time);
  await p.setViewportSize({width:side?2160:1920,height:side?612:540});
  await p.waitForTimeout(180);await checkSide(side);
  assert.equal(await p.evaluate(()=>DEV.race.time),before);
  await tap('#modal '+btn('settings'));await p.waitForTimeout(330);await checkSide(side);
  await tap(btn('back'));await p.waitForTimeout(330);
  await tap(btn('resume'));await tick(2.08);
  assert.equal(await p.evaluate(()=>DEV.state.mode),'run');
 }
 await p.evaluate(()=>DEV.home());await tap(btn('skills'));await p.waitForTimeout(330);await checkSide(1);
 await tap(btn('back'));await p.waitForTimeout(310);
 await tap(btn('players',1));await tap(btn('seat',1));await tap(btn('skills'));await p.waitForTimeout(330);await checkSide(0);
 await tap(btn('back'));
 await p.setViewportSize({width:1000,height:650});await p.evaluate(()=>{DEV.viewport();DEV.start(1);DEV.tick(4)});
 assert.equal((await p.locator('[data-lane="0"]').boundingBox()).width,1000);
 console.log('Side-specific seating, both gesture types, mode return, resize OK')
},{browser:{viewport:{width:1920,height:540}}}).catch(e=>{console.error(e);process.exitCode=1})

