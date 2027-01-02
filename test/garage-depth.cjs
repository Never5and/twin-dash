// Exercise production shaders, including on desktop GPUs that promote lowp to 32 bits.
// After build.py --dev, run node test/garage-depth.cjs. The precision switch exists
// only in this browser context and is never part of the shipped shader.
const assert=require('node:assert/strict'),run=require('./browser.cjs'),touch=require('./touch.cjs');
run(async p=>{
 await p.addInitScript(()=>{
  const proto=WebGL2RenderingContext.prototype,compile=proto.shaderSource;
  proto.shaderSource=function(shader,source){
   const read='textureLod(uRange,p,0.).r';
   if(source.includes(read)){
    window.depthHigh=/uniform\s+highp\s+sampler2D\s+uRange\s*;/.test(source);
    source=source.replace(read,'depthSample(p)').replace('float distanceAt(vec2 p)',[
     'uniform int testPrecision;',
     'float depthSample(vec2 p){',
     ' float value='+read+';',
     ' if(testPrecision==1)return unpackHalf2x16(packHalf2x16(vec2(value))).x;',
     ' if(testPrecision==2)return floor(value*1024.+.5)/1024.;',
     ' if(testPrecision==3)return floor(value*64.+.5)/64.;',
     ' return value;',
     '}','float distanceAt(vec2 p)'].join('\n'));
   }
   return compile.call(this,shader,source);
  }
 });
 await p.reload();
 await p.waitForFunction(()=>window.DEV&&DEV.state.mode==='home');
 await p.evaluate(()=>{DEV.freeze();DEV.config({solo:false,cars:[0,2],gentle:true,audio:false,quality:2})});
 const t=await touch(p);
 const left=await t.center('[data-rotate="0"]'),right=await t.center('[data-rotate="1"]');
 await t.swipes([[left[0],left[1],left[0]+166,left[1]],[right[0],right[1],right[0]-127,right[1]]]);
 const angles=await p.evaluate(()=>{DEV.paint();return DEV.state.angle});
 assert(angles[0]>.3&&angles[1]<-.3,'each finger should rotate only its own car');
 const stats=await p.evaluate(()=>{
  const g=DEV.gl,gl=g.gl,post=g.finish.program,sel=gl.getUniformLocation(post,'testPrecision');
  if(!sel)throw Error('Depth sampler missing from test');
  const stats={frames:0,precision:window.depthHigh,half:0,fixed:0,coarse:0,max:0};
  // Compare the same crop at native precision and with rounded depth. The
  // high-contrast body edges, glass and real shadowing remain in both images.
  for(const solo of [false,true])for(const quality of [0,2])for(let car=0;car<3;car++){
   const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
   const cols=solo?1:2,bw=Math.min(w/cols,Math.round(h*1.18)),bh=Math.floor(h*.52);
   const orig=new Uint8Array(bw*bh*4*cols),other=new Uint8Array(orig.length);
   function capture(target,precision){
    gl.useProgram(post);gl.uniform1i(sel,precision);DEV.paint();
    for(let i=0;i<cols;i++){
     const x=Math.round((i+.5)*w/cols-bw/2);
     gl.readPixels(x,Math.round(.23*h),bw,bh,gl.RGBA,gl.UNSIGNED_BYTE,target,i*bw*bh*4);
    }
    if(gl.getError())throw Error('Unable to read vehicle frame');
   }
   for(let k=0;k<24;k++){
    const angle=k*Math.PI/12;
    DEV.state.angle[0]=angle;DEV.state.angle[1]=-angle;
    if(k%6===0){
     DEV.config({solo,quality,map:k/6,cars:[car,(car+1)%3],paints:[2,k/6]});
     if(!!g.studio!==(quality===2))throw Error('Studio quality did not switch');
    }
    capture(orig,0);
    for(const mode of [1,2,3]){
     capture(other,mode);
     let changed=0,worst=0;
     for(let i=0;i<orig.length;i+=4){
      const d=Math.max(Math.abs(orig[i]-other[i]),Math.abs(orig[i+1]-other[i+1]),Math.abs(orig[i+2]-other[i+2]));
      if(d>5)changed++;
      if(d>worst)worst=d;
     }
     const key=mode===1?'half':mode===2?'fixed':'coarse';
     stats[key]=Math.max(stats[key],4*changed/orig.length);
     stats.max=Math.max(stats.max,worst);
    }
    stats.frames++;
   }
  }
  gl.useProgram(post);gl.uniform1i(sel,0);
  return stats;
 });
 console.log('Garage depth stability, worst fraction with RGB deviation >5/255',stats);
 assert.equal(stats.precision,true,'Depth texture must have highp precision');
 assert.equal(stats.max,0,'The garage must be independent of sampled depth, even with 6-bit quantization');
 await p.evaluate(()=>{DEV.config({quality:1});DEV.paint();DEV.start(0);DEV.tick(3.25)});
 assert.deepEqual(await p.evaluate(()=>[DEV.state.mode,DEV.state.error]),['run',0]);
},{browser:{viewport:{width:1600,height:450}},file:process.argv[2]||'check.html'}).catch(e=>{console.error(e);process.exitCode=1});
