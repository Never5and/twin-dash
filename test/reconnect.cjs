const host=require('./localhost.cjs'),run=require('./browser.cjs'),touch=require('./touch.cjs'),path=require('node:path'),assert=require('node:assert/strict');
const options={viewport:{width:1440,height:810},hasTouch:true};
const until=(pages,cnd,t=7800)=>Promise.all(pages.map(p=>p.waitForFunction(cnd,undefined,{timeout:t})));
const stat=(pages)=>Promise.all(pages.map(p=>p.evaluate(()=>[DEV.state.mode,DEV.link.data?.phase,DEV.link.missing,DEV.link.data?.ready,DEV.link.data?.online,DEV.race?.time])));
const bs=(id,v)=>'[data-do="'+id+'"]'+(v===undefined?'':'[data-v="'+v+'"]');
const ts=(t,v)=>t.tap(bs(...v));
host(url=>run(async(p,s,browser)=>{
 const r=await browser.newPage(options),a=await touch(p),b=await touch(r);
 let errs=[];r.on('pageerror',e=>errs.push(e.message));
 const pages=[p,r];
 await r.goto(url+'p2#lite');
 await until(pages,()=>DEV.link?.data?.online.every(Boolean),45000);
 assert(await r.evaluate(()=>DEV.gl.lite));assert(!await p.evaluate(()=>DEV.gl.lite));
 const rival=await browser.newPage(options);await rival.goto(url+'p1#lite');
 await rival.waitForFunction(()=>document.querySelector('#networkWait')?.textContent.includes('已有玩家'));
 console.log('duplicate seat rejected');await rival.close();
 const waitBoth=(fn,t)=>until(pages,fn,t);
 const play=async()=>{
  console.log(await stat(pages));await Promise.all([ts(a,['start']),ts(b,['start'])]);
  await waitBoth(()=>DEV.state.mode==='run');console.log('running',await stat(pages))
 };
 try{
  await b.tap(bs('start'));await waitBoth(()=>DEV.link.data.ready[1]);
  await a.tap(bs('difficulty','fast'));await waitBoth(()=>DEV.link.data.difficulty==='fast'&&DEV.state.options.difficulty==='fast'&&!DEV.link.data.ready[1]);
  await b.tap(bs('difficulty','easy'));await p.waitForTimeout(353);
  await waitBoth(()=>DEV.link.data.difficulty==='fast'&&DEV.state.options.difficulty==='fast');
  await b.tap(bs('start'));await waitBoth(()=>DEV.link.data.ready[1]);
  await a.tap(bs('difficulty','easy'));await waitBoth(()=>DEV.link.data.difficulty==='easy'&&DEV.state.options.difficulty==='easy'&&!DEV.link.data.ready[1]);
  console.log('Only P1 can change the rules and the change clears readiness');
  await b.tap(bs('start'));await waitBoth(()=>DEV.link.data.ready[1]);
  await a.tap(bs('map',2));await waitBoth(()=>DEV.link.data.map===2&&!DEV.link.data.ready[1]);
  await b.tap(bs('start'));await waitBoth(()=>DEV.link.data.ready[1]);await b.tap(bs('guide'));await waitBoth(()=>!DEV.link.data.ready[1]);
  await r.waitForTimeout(300);await b.tap(bs('back'));
  await play();
  await r.context().setOffline(true);await waitBoth(()=>DEV.state.mode==='pause',5800);
  console.log('interruption paused both windows');await r.context().setOffline(false);
  await waitBoth(()=>!DEV.link.missing&&DEV.link.data.phase==='pause'&&DEV.link.data.online.every(Boolean));
  await r.waitForTimeout(480);
  let shown=await Promise.all(pages.map(p=>p.locator('.pairDist strong').allTextContents()));
  console.log('paused distance reports',shown);assert.deepEqual(shown[0],shown[1]);
  await Promise.all([a.tap(bs('resume')),b.tap(bs('resume'))]);
  await waitBoth(()=>DEV.state.mode==='run');
  await waitBoth(()=>DEV.race?.pace.key==='easy'&&DEV.race.players[DEV.link.i].z>=36,10000);
  await Promise.all([a.swipes([[540,287,389,285]]),b.swipes([[412,285,558,285]])]);
  await p.waitForFunction(()=>DEV.race.players[0].lane===-1);await r.waitForFunction(()=>DEV.race.players[1].lane===1);
  console.log('mixed renderers: resumed, both steering gestures passed');
  await r.reload();await waitBoth(()=>window.DEV&&DEV.link?.data?.online.every(Boolean)&&DEV.state.mode==='home',12500);
  console.log('reloading resets both to a common lobby');await waitBoth(()=>DEV.link.data.map===2);
  assert.equal(errs.length,0)
 }catch(e){console.error(await stat(pages));throw e}
},{url:url+'p1',browser:options})).catch(e=>{console.error(e);process.exitCode=1})
