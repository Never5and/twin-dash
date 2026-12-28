const run=require('./browser.cjs'),touch=require('./touch.cjs'),solve=require('./cdp-pilot.cjs'),assert=require('node:assert/strict');
const lite=!!process.env.LITE;
run(async(p,snap)=>{
 const t=await touch(p),btn=(cmd,v)=>'[data-do="'+cmd+'"]'+(v===undefined?'':'[data-v="'+v+'"]');
 if(lite){await p.goto(p.url().split('#')[0]+'#lite');await p.reload();await p.waitForFunction(()=>document.querySelector('#loading').hidden)}
 await p.evaluate(difficulty=>{DEV.freeze();DEV.config({map:2,difficulty,audio:false,quality:1,solo:false,assist:false})},process.env.FAST?'fast':'easy');
 assert.equal(await p.evaluate(()=>!!DEV.gl.lite),lite);
 const tick=s=>p.evaluate(s=>DEV.tick(s),s),state=()=>p.evaluate(()=>DEV.state);
 await t.tap(btn('settings'));await t.tap(btn('touchTest'));
 await t.press(...['0:0','0:1','1:0','1:1'].map(v=>'[data-probe="'+v+'"]'));
 assert.equal((await state()).pointers,4);
 await t.cancel();assert.equal((await state()).pointers,0);
 await p.evaluate(()=>DEV.home());
 let tries=0,errors=[],max=0,events=0;
 const ids=process.argv.length>2?process.argv.slice(2).map(Number):Array.from({length:100},(_,i)=>i+1);
 for(let id of ids){
  await p.evaluate(id=>{DEV.duel(id%4,1,id-1,642237+id);DEV.tick(1.176)},id);
  let r=await solve(p,t);
  max=Math.max(max,r.maxHands);events+=r.events;
  if(!r.recap.every(v=>v.done&&v.phase==='strike'&&v.hp===4&&v.misses===0)){
   console.log('FAIL',id,JSON.stringify(r));errors.push(id);
   await p.evaluate(()=>DEV.paint());await snap('cdpfail'+id)
  }else tries++;
  if(id%20===0)console.log({tries,max,events})
 }
 console.log('CDP',lite?'lite':'3D',{tries,max,events,errors});
 assert(!errors.length);assert.equal((await state()).pointers,0);
 if(tries>=100)assert(max>=4);
 await p.evaluate(()=>{DEV.home();DEV.config({map:1,solo:true,assist:false,seat:2})});
 await t.tap(btn('practice'));
 await tick(1.18);
 const record=[];
 for(let i=0;i<5;i++){
  let r=await solve(p,t,{both:false});
  record.push(r.id);
  assert(r.recap[0].done&&r.recap[0].hp===4-i,'boss practice '+JSON.stringify(r));
  await tick(i===4?1.55:.567)
 }
 assert.equal(new Set(record).size,5);assert.equal((await state()).panel,'result');assert.equal((await state()).match.winner,0);
 assert.equal(await p.locator('.movesList .moveGood').count(),5);
 const opt=(await state()).options;
 assert((opt.difficulty==='easy'?opt.easyRecords:opt).bossPB[1]>0);
 await p.waitForTimeout(260);
 await t.tap('.movesList button');await tick(.56);
 assert.equal(await p.evaluate(()=>DEV.race.drill),record[0]-1);
 console.log('Practice 5 of 5 and targeted replay',record);
},{browser:{viewport:{width:1792,height:504}}})
