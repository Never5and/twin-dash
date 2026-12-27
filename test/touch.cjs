const assert=require('node:assert/strict');
module.exports=async function(p){
 const client=await p.context().newCDPSession(p);
 await client.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:10});
 const send=async(type,points=[])=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id=1])=>({x,y,id,radiusX:3,radiusY:3,force:.91}))});
 async function center(selector,id=1){
  let e=p.locator(selector).first(),box=await e.boundingBox();
  assert(box,'hidden element '+selector);return [Math.round(box.x+box.width*.5),Math.round(box.y+box.height*.5),id]
 }
 let fingers=async selectors=>await Promise.all(selectors.map((k,j)=>center(k,j+1)));
 let end=()=>send('touchEnd'),cancel=()=>send('touchCancel');
 async function press(...selectors){let points=await fingers(selectors);await send('touchStart',points);return points}
 async function tap(...sels){await press(...sels);await end()}
 async function swipes(vs){
  const orig=vs.map(([x,y],j)=>[x,y,j+1]);
  await send('touchStart',orig);
  await send('touchMove',vs.map(([x,y,a,b],j)=>[a,b,j+1]));
  await end()
 }
 return {tap,press,swipes,send,end,cancel,center,fingers,client}
}
