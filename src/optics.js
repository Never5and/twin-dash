// Decode once per graphics context. Base color and tangent relief are
// co-located in identically-sized arrays so the instanced scenery can batch.
const TILES='street rock bark boards powder sand wall loam fern shrub'.split(' ');
async function opticalKit(){
 const sheet={},reduced=/Android|Mobile|CrOS/i.test(navigator.userAgent)&&innerWidth<3200;
 const edge=reduced?640:1024;
 const pending=Object.entries(DATA.surfaces);
 const scans=ScenicLibrary.decodeFile(bytes(DATA.scan));
 async function worker(){
  while(pending.length){
   let [key,src]=pending.pop(),im=new Image();im.src=src;await im.decode();
   if(TILES.includes(key.replace(/n$/,''))||TILES.includes(key)){
    if(im.width!==edge||im.height!==edge){
     if(typeof createImageBitmap==='function')try{im=await createImageBitmap(im,{resizeWidth:edge,resizeHeight:edge,resizeQuality:'high',premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch{}
     if(im.width!==edge){let c=document.createElement('canvas');c.width=c.height=edge;let b=c.getContext('2d');b.drawImage(im,0,0,edge,edge);im=c}
    }
   }
   sheet[key]=im
  }
 }
 await Promise.all([worker(),worker(),worker(),worker()]);
 return {edge,sheet,scans:(await scans).map}
}
function prepareArray(gl,pack,suffix){
 const size=pack.edge,tex=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);
 gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1+floor(Math.log2(size)),gl.RGBA8,size,size,TILES.length);
 TILES.forEach((name,j)=>{
  const im=pack.sheet[name+suffix];
  gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,j,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,im);
  im.close?.()
 });
 gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.REPEAT);
 gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.REPEAT);
 gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
 const ext=gl.getExtension('EXT_texture_filter_anisotropic');
 if(ext)gl.texParameterf(gl.TEXTURE_2D_ARRAY,ext.TEXTURE_MAX_ANISOTROPY_EXT,min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 return tex
}
function installOptics(g,kit){
 const gl=g.gl,s=kit.sheet;
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 g.colorChart=prepareArray(gl,kit,'');g.reliefChart=prepareArray(gl,kit,'n');
 g.envs=['sunset','sky','alpine','canopy'].map(key=>g.texture(s[key]));
 g.windows=g.texture(s.arcade);
 g.maple=g.texture(mapleSpray());
 g.airSigns=g.texture(terminalSigns());
 g.pine=g.texture(ScenicLibrary.spruceTexture());
 g.randomMap=g.texture(s.noise);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
 g.blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,g.blank);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);

 g.reflectors=[];g.calls=0;g.totals=null
}
// Independent per-screen, per-frame targets. No sampling from the other player.
function target(gl,w,h,depth=true,mips=false,optional=false){
 let f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
 function allocate(dep){
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texStorage2D(gl.TEXTURE_2D,!dep&&mips?floor(Math.log2(max(w,h)))+1:1,dep?gl.DEPTH_COMPONENT24:gl.RGBA8,w,h);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,dep?gl.NEAREST:mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,dep?gl.NEAREST:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,dep?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  return t
 }
 const color=allocate(false),z=depth?allocate(true):null;
 const complete=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const release=()=>{gl.deleteFramebuffer(f);gl.deleteTexture(color);if(z)gl.deleteTexture(z)};
 if(!complete){
  release();
  if(optional)return null;
  throw Error('Invalid offscreen target '+w+'x'+h);
 }
 return {w,h,f,color,z,release}
}
function needTarget(g,key,w,h,mips=false){
 let t=g[key];if(t&&t.w===w&&t.h===h)return t;
 if(t)t.release();
 return g[key]=target(g.gl,w,h,true,mips)
}
function useSlot(g,u,key,unit,tex,kind=g.gl.TEXTURE_2D){
 let gl=g.gl;if(u[key]==null)return;
 gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(kind,tex||g.blank);gl.uniform1i(u[key],unit)
}
function useOptics(g,u,c,pass){
 const gl=g.gl;
 useSlot(g,u,'uAlbedo',3,g.colorChart,gl.TEXTURE_2D_ARRAY);
 useSlot(g,u,'uBumps',4,g.reliefChart,gl.TEXTURE_2D_ARRAY);
 useSlot(g,u,'uEnv',5,g.envs[c.map]);
 useSlot(g,u,'uNoise',6,g.randomMap);
 useSlot(g,u,'uPine',7,g.pine);
 useSlot(g,u,'uSigns',8,g.windows);
 useSlot(g,u,'uPlanar',9,pass===0&&g.doMirror?g.mirror?.color:null);
 useSlot(g,u,'uDome',10,pass===0&&g.doDome?g.dome?.color:null);
 useSlot(g,u,'uMaple',11,g.maple);
 useSlot(g,u,'uAirport',12,g.airSigns);
 if(u.uTier)gl.uniform1i(u.uTier,g.tier);
 if(u.uBake)gl.uniform1i(u.uBake,g.baking?1:0);
 if(u.uCharge)gl.uniform4fv(u.uCharge,c.charge||[0,0,0,0]);
 if(u.uShell)gl.uniform4fv(u.uShell,c.shell||[0,0,0,0]);
 if(u.uFocus)gl.uniform4fv(u.uFocus,c.focus||[0,0,0,0]);
 if(u.uTires)gl.uniform4fv(u.uTires,c.tires||[0,0,0,0]);
}

