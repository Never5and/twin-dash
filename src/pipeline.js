// Reuse one cropped target for both players. The whole rotating car is inside
// this window at every supported garage projection, including portrait mode.
// Never supersample the sky, road, HUD or a second copy of the other seat.
function studioCrop(g,c,w,h){
 if(!c.menu||g.tier!==2||g.baking||g.noStudio){
  if(g.studio){g.studio.release();g.studio=null}
  return null;
 }
 const [fx,fy,dx,dy]=c.proj;
 const rw=min(w,Math.ceil(h*1.22)),rh=Math.ceil(h*.62);
 const x=clamp(Math.round((w*(1+dx)-rw)*.5),0,w-rw),y=Math.floor(h*.15);
 const zoom=min(2,g.studioLimit/max(rw,rh),sqrt(8200000/(rw*rh)));
 const W=Math.floor(rw*zoom),H=Math.floor(rh*zoom);
 if(g.studio&&(W!==g.studio.w||H!==g.studio.h)){
  g.studio.release();g.studio=null;
 }
 if(zoom<1.25)return null;
 if(!g.studio){
  g.studio=target(g.gl,W,H,true,false,true);
  if(!g.studio){g.noStudio=true;return null}
 }
 const proj=[fx*w/rw,fy*h/rh,(w*(1+dx)-2*x)/rw-1,(h*(1+dy)-2*y)/rh-1];
 return {x,y,rw,rh,camera:{...c,proj}}
}
// Per-seat forward pass with an oblique mirror, hemispherical vehicle
// capture, directional shadow map and depth-aware final resolve.
function renderOptical(g,c,w,h,seat){
 const gl=g.gl,arr=g.arr,t=g.tier,hi=t===2;
 let totals={visible:0,shadow:0,dome:0,mirror:0,draws:0};
 const crop=studioCrop(g,c,w,h);
 const view=needTarget(g,'scene',w,h,true);
 g.doMirror=c.menu||c.map!==2&&t>0||t===0&&c.map===3;
 g.doDome=!c.menu&&t>0;
 g.shadow=!c.menu&&g.canShadow&&(t>0||c.map===1||c.map===2);
 if(g.doMirror){
  const frac=hi?.64:t===0?.284:.441;
  needTarget(g,'mirror',min(1920,max(128,Math.round(w*frac))),min(1080,max(96,Math.round(h*frac))),true)
 }
 if(g.doDome)needTarget(g,'dome',hi?448:288,hi?448:288,true);
 for(const shape of arr)shape.upload(gl);
 function solid(pass,camera=c){
  let bound=null;
  let key=['visible','mirror','dome','shadow'][pass];
  for(let shape of arr){
   if(shape.blend)continue;
   let n=shape.counts[pass];if(!n)continue;
   if(pass===3&&!shape.shadows)continue;
   if((pass===1||pass===2)&&(!shape.reflection||shape.family==='ground'))continue;
   if(pass===2&&(shape.family==='car'||shape.family==='ground'||shape.distant||shape.family==='detail'))continue;
   if(pass>0&&shape.family==='needle')continue;
   if(pass!==3){
    const u=g.material(shape);
    if(bound!==u){bound=u;g.use(u,camera,pass)}
   }
   // Use the same wheel and spoke silhouette in the polished studio floor.
   const fullMirror=hi&&c.menu&&pass===1&&shape.family==='car';
   const mesh=pass&&shape.aux&&!fullMirror&&(t<2||pass!==3)?shape.aux:shape;
   gl.bindVertexArray(mesh.vao);gl.drawElementsInstanced(gl.TRIANGLES,mesh.count,mesh.idx,0,n);
   totals.draws++;totals[key]+=n*mesh.count/3
  }
 }
 function start(target,alpha=0){
  gl.bindFramebuffer(gl.FRAMEBUFFER,target.f);gl.viewport(0,0,target.w,target.h);if(target===g.studio)gl.clearColor(0,0,0,0);else gl.clearColor(.01,.015,.018,alpha);gl.depthMask(true);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 }
 function mip(t){
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D,t.color);gl.generateMipmap(gl.TEXTURE_2D)
 }
 function backdrop(pass){
  gl.depthMask(false);gl.disable(gl.DEPTH_TEST);g.use(g.sky,c,pass);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true)
 }
 gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 if(g.shadow){
  const s=hi?2048:t===1?1536:1024;
  if(g.shadowSize!==s){gl.deleteTexture(g.depthMap);gl.deleteFramebuffer(g.fbo);g.depthInit(s)}
  gl.viewport(0,0,s,s);gl.bindFramebuffer(gl.FRAMEBUFFER,g.fbo);gl.clear(gl.DEPTH_BUFFER_BIT);
  g.use(g.depth,c,3);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.65,1.9);
  solid(3);gl.disable(gl.POLYGON_OFFSET_FILL);
 }
 if(g.doDome){
  start(g.dome);solid(2);mip(g.dome)
 }
 if(g.doMirror){
  start(g.mirror);backdrop(1);solid(1);mip(g.mirror)
 }
 // Studio floor shadows sit behind the vehicle so both can be resolved
 // independently. The race continues to draw into its original depth buffer.
 if(crop){start(g.studio);solid(0,crop.camera)}
 start(view,1);backdrop(0);if(!crop)solid(0);g.use(g.lit,c,0);
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 for(const s of arr)if(s.blend===1)s.draw(gl);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
 for(const s of arr)if(s.blend===2)s.draw(gl);
 gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);
 if(crop){
  gl.viewport(crop.x,crop.y,crop.rw,crop.rh);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(g.resolveCar.program);
  useSlot(g,g.resolveCar,'uCarLayer',0,g.studio.color);
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 gl.disable(gl.BLEND);mip(view);
 gl.viewport(seat*w,0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(seat*w,0,w,h);
 const post=g.finish;
 gl.useProgram(post.program);
 useSlot(g,post,'uPicture',0,view.color);useSlot(g,post,'uRange',1,c.menu?g.blank:view.z);
 gl.uniform1i(post.uWorld,c.map);gl.uniform1i(post.uHome,c.menu?1:0);gl.uniform1i(post.uBake,g.baking?1:0);
 gl.uniform2f(post.uViewport,w,h);gl.uniform1i(post.uTier,t);
 gl.uniform4fv(post.uMotion,c.motion);gl.uniform4fv(post.uProj,c.proj);gl.uniform2fv(post.uPitch,c.pitch);
 gl.drawArrays(gl.TRIANGLES,0,3);
 gl.depthMask(true);gl.disable(gl.SCISSOR_TEST);
 g.totals=totals;
 for(let s of arr)s.n=0;arr.length=0
}

