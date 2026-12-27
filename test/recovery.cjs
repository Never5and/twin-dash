const run=require('./browser.cjs'),assert=require('node:assert/strict');
run(async p=>{
 await p.evaluate(()=>{DEV.freeze();DEV.start(0);DEV.tick(5)});
 let before=await p.evaluate(()=>DEV.race.time);
 console.log('Simulating a graphics context loss after',before.toFixed(3));
 await p.evaluate(()=>{window.ctxLoss=DEV.gl.gl.getExtension('WEBGL_lose_context');ctxLoss.loseContext()});
 await p.waitForFunction(()=>DEV.state.mode==='pause'&&!document.querySelector('#loading').hidden);
 await p.waitForTimeout(240);
 await p.evaluate(()=>ctxLoss.restoreContext());
 await p.waitForFunction(()=>document.querySelector('#loading').hidden);
 assert.equal(await p.evaluate(()=>!!DEV.gl.lite),false);
 assert.equal(await p.evaluate(()=>DEV.race.time),before);
 await p.evaluate(()=>{DEV.btn('resume');DEV.tick(2)});
 assert.equal(await p.evaluate(()=>DEV.state.mode),'run');assert.equal(await p.evaluate(()=>DEV.state.error),0);
 console.log('3D resumed safely from pause');
 await p.evaluate(()=>DEV.gl.gl.getExtension('WEBGL_lose_context').loseContext());
 await p.waitForFunction(()=>DEV.gl.lite&&document.querySelector('#loading').hidden);
 assert.equal(await p.evaluate(()=>DEV.state.mode),'pause');
 await p.evaluate(()=>{DEV.btn('resume');DEV.tick(3)});
 assert.equal(await p.evaluate(()=>DEV.state.mode),'run');
 console.log('A non-recovering graphics context switched to compatible graphics');
}).catch(e=>{console.error(e);process.exitCode=1})
