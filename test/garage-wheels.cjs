// Run on the developer build. Inspect the same vertex/index buffers sent to
// the GPU, then rotate the cars through the supersampled window.
const assert=require('node:assert/strict'),run=require('./browser.cjs');
const fleet=require('../assets/fleet.json');
run(async p=>{
 await p.evaluate(()=>{DEV.freeze();DEV.config({gentle:true,solo:true,audio:false,quality:2})});
 const stats=await p.evaluate(cars=>{
  const g=DEV.gl,gl=g.gl;
  if(!gl||g.lite)throw Error('WebGL 2 required');
  const stats=[];
  for(const [j,car] of cars.entries()){
   const sh=g.shapes['car'+(3+j)];
   gl.bindBuffer(gl.ARRAY_BUFFER,sh.bo);
   const buf=new Float32Array(gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)/4);
   gl.getBufferSubData(gl.ARRAY_BUFFER,0,buf);
   const sets=[0,1,2,3].map(()=>({count:0,materials:{},lowest:2,highest:0}));
   let first=-1;
   for(let k=0;k<buf.length;k+=12){
    const m=buf[k+9];
    if(m<150||m>=160)continue;
    if(first===-1)first=k/12;
    const x=buf[k],y=buf[k+1],z=buf[k+2],s=sets[(x>0?2:0)+(z>0?0:1)];
    s.count++;s.materials[m]=(s.materials[m]||0)+1;
    s.lowest=Math.min(y,s.lowest);s.highest=Math.max(y,s.highest);
    if(buf[k+11]!==Number(m!==157))throw Error('Incorrect spin attribute');
    if(Math.abs(Math.hypot(...buf.subarray(k+3,k+6))-1)>.0001)throw Error('Missing split normal');
    const radius=Math.hypot(z-car.front+(z<0?car.axle:0),y-car.rad);
    if(Math.abs(radius-car.rad*Math.hypot(buf[k+7],buf[k+8]))>.00001||radius>car.rad+.0001)throw Error('Off-axis wheel');
   }
   if(first<0||sets.some(v=>JSON.stringify(v.materials)!==JSON.stringify(sets[0].materials)||
     Math.abs(v.lowest)>.0001||Math.abs(v.highest-2*car.rad)>.0001))throw Error('Missing or displaced wheel');
   const required=j===0?[150,151,153,154,155,159]:[150,151,153,155,156,157,158].concat(j===2?[152,159]:[]);
   if(required.some(m=>!sets[0].materials[m]))throw Error('Missing wheel finish');
   const indices=new Uint32Array(sh.count);
   gl.bindBuffer(gl.COPY_READ_BUFFER,sh.io);gl.getBufferSubData(gl.COPY_READ_BUFFER,0,indices);
   let triangles=0;
   for(let k=0;k<indices.length;k+=3){
    if(indices[k]<first)continue;
    triangles++;
    const material=buf[12*indices[k]+9];
    for(let n=0;n<3;n++){
     const index=indices[k+n];
     if(index>=buf.length/12||buf[index*12+9]!==material)throw Error('Wheel index outside material');
    }
   }
   if(gl.getError()||triangles<4*16500)throw Error('Missing high detail wheels');
   stats.push({car:j,wheelVertices:sets[0].count,wheelTriangles:triangles/4,finishes:Object.keys(sets[0].materials).length});
  }
  return stats
 },fleet.cars);
 console.table(stats);
 for(const [w,h,solo] of [[1620,450,false],[960,540,true],[738,460,false],[390,780,true]]){
  await p.setViewportSize({width:w,height:h});
  const frames=await p.evaluate(solo=>{
   const g=DEV.gl,gl=g.gl;
   DEV.config({solo,quality:2});
   const layer=g.studio;
   if(!layer||layer.w*layer.h>8200000)throw Error('Unbounded studio framebuffer');
   const W=layer.w,H=layer.h,pixels=new Uint8Array(W*H*4);
   let count=0;
   for(let j=0;j<3;j++){
    DEV.config({cars:[j,j],map:j,paints:[2,1]});
    for(let k=0;k<24;k++){
     DEV.state.angle[0]=DEV.state.angle[1]=k*Math.PI/12;DEV.paint();
     if(g.studio!==layer)throw Error('Garage target must be reused');
     if(g.totals.visible!==g.totals.mirror)throw Error('Reflection uses a different wheel');
     gl.bindFramebuffer(gl.READ_FRAMEBUFFER,layer.f);
     gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
     gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
     if(gl.getError())throw Error('Cannot read studio pixels');
     let coverage=0;
     for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
      const x=(i>>>2)%W;
      if(x===0||x===W-1||i<4*W||i>=(H-1)*W*4)throw Error('Car touches crop boundary '+[W,H,j,k]);
      coverage++;
     }
     if(coverage<W*H*.012)throw Error('Missing silhouette');
     count++;
    }
   }
   return count;
  },solo);
  assert.equal(frames,72);console.log('Garage bounds',w,h,solo?'solo':'split',frames);
 }
 const fallback=await p.evaluate(()=>{
  const g=DEV.gl;
  g.studioLimit=256;DEV.paint();
  if(g.studio||g.totals.visible<100000)throw Error('No native-resolution fallback');
  g.studioLimit=4096;DEV.paint();
  if(!g.studio)throw Error('Resolution did not recover');
  DEV.start(0);DEV.tick(3.51);
  if(g.studio)throw Error('Unused studio target held during the race');
  return [DEV.state.mode,DEV.state.error]
 });
 assert.deepEqual(fallback,['run',0]);
},{file:process.argv[2]||'check.html'}).catch(e=>{console.error(e);process.exitCode=1});
