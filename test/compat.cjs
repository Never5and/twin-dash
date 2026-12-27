const run=require('./browser.cjs'),assert=require('node:assert/strict');
const tc=require('./touch.cjs');
run(async(p,snap)=>{
 assert.equal(await p.evaluate(()=>!!DEV.gl.lite),false);
 await p.addInitScript(()=>{
  const get=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...xs){return type==='webgl2'?null:get.call(this,type,...xs)}
 });
 await p.reload();await p.waitForFunction(()=>window.DEV&&DEV.gl?.lite&&DEV.state.mode==='home');
 await p.evaluate(()=>{DEV.freeze();DEV.app.toast.hidden=true});await snap('liteHome');
 const {tap,press,swipes,end}=await tc(p);
 await swipes([[302,280,528,272],[1510,274,1298,266]]);assert.deepEqual(await p.evaluate(()=>DEV.state.options.cars),[1,2]);
 for(let m=0;m<4;m++){
  const info=await p.evaluate(m=>{DEV.scene(m,[52,107],[0,1],[2,1]);return [DEV.state.mode,DEV.gl.lite]},m);await snap('lite'+m);
  await p.evaluate(m=>{
   DEV.start(m);DEV.tick(3.5);
   const a=DEV.race;for(let p of a.players)DEV.beginRoad(a,p,1,[70,21,73,53][m]);DEV.tick(.558)
  },m);
  await snap('liteq'+m);
  const result=await require('./cdp-pilot.cjs')(p,await tc(p));assert(result.recap.every(v=>v.done))
  assert((await p.evaluate(()=>DEV.state.match.players)).every(k=>k.success===1));
  await p.evaluate(()=>DEV.tick(60));assert.equal(await p.evaluate(()=>DEV.state.mode),'result');
  console.log('QTE, four contacts, result OK',m,info)
 }
 await p.evaluate(()=>{DEV.home();DEV.config({cars:[0,2],paints:[4,3]})});await snap('liteHome3')
},{browser:{viewport:{width:1920,height:540}}}).catch(e=>{console.error(e);process.exitCode=1})
