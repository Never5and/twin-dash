// Camera projection is also used for the on-road gesture signals and sparks.
function projectPoint(c,x,y,z){
 const d=max(0,z),sq=d*d,k=c.road;
 x+=k[0]*sq/(1+.000068*sq)+k[1]*sq/(1+.000199*sq);
 y+=k[2]*sq;
 const px=x-c.eye[0],py=y-c.eye[1],pz=z-c.eye[2];
 let depth=pz*c.pitch[1]-py*c.pitch[0];
 return [(.5+.5*(px*c.proj[0]/depth+c.proj[2])),(.5-.5*((py*c.pitch[1]+pz*c.pitch[0])*c.proj[1]/depth+c.proj[3])),depth];
}
const SUN=[[.52,.92,-.42],[-.85,.77,.38],[.43,.9,-.52],[-.65,.76,.39]].map(unit);
const FOG=['#bceaff','#ffdcc1','#b6d6fa','#cf99df'].map(rgb);
function cameraFor(p,i,map,aspect,time,menu,rot,still=false){
 const d=p?.z||0,shake=still?0:p?.bump||0,heat=p?.heat||0;
 let pitch=.151,fy=2.04/(1+.075*heat),dx=0,dy=0;
 let z=-10.04,y=4.06,x=(p?.follow||0)*LANE*.67;
 let road=[sin(d*.015+map*2.6+.5)*.00187,cos(d*.023+map)*.00094,-.00034+.00079*cos(d*.018+map),d%6048];
 if(menu){
  road=[0,0,0,0];pitch=0;
  fy=min(4.04,aspect*2.96);z=-10.6;
  y=1.72;dy=.068+(y-.97)*fy/10.4;
  dx=options.solo?0:(i===1?1:-1)*(aspect<1.43?.073:.048);
 }else{
  if(aspect<1.14){z-=min(2.75,(1.14-aspect)*4.1);pitch-=.018*(1.14-aspect)}
  if(aspect<.82){fy=min(fy,aspect*2.19);y+=1.42*(1-aspect);pitch*=.78}
  if(p){
   y+=p.y*.267-phaseAt(p)*.31+p.land*.057;
   dx=shake*.019*sin(98*time)+(soloSeat()===1?-.5:soloSeat()===2?.5:0);
   dy=shake*.022*cos(64*time)-.018*heat;
   if(p.bossView){
    // Frame the monster above the vehicle and flatten the battle arena.
    const bv=p.bossView;
    pitch=lerp(pitch,.101,bv);fy=lerp(fy,min(2.20,aspect*2.05),bv);
    z=lerp(z,-10.38,bv);y=lerp(y,4.00,bv);
    for(let n=0;n<3;n++)road[n]*=1-bv;
   }
   if(p.qView){y+=.37*p.qView;z-=.64*p.qView}
  }
 }
 const fx=fy/aspect,cam={proj:[fx,fy,dx,dy],pitch:[sin(pitch),cos(pitch)],eye:[x,y,z],road,map,i,menu,aspect,time,
    horizon:.5-.5*(Math.tan(pitch)*fy+dy),pan:menu?0:clamp(.024*sin(d*.011+map)+.009*x,-.041,.041),
    paint:rgb(PAINTS[p.paint]),car:p.car,rot,motion:[heat,p?phaseAt(p):0,shake,time%10000],z:d};
 return cam;
}
function plateCanvas(){
 const can=document.createElement('canvas');can.width=768;can.height=3*208;
 const b=can.getContext('2d');
 for(let i=0;i<3;i++){
  b.fillStyle='#0d1425';b.fillRect(0,i*208,768,208);
  b.fillStyle='#ecf5ff';b.textAlign='center';b.textBaseline='middle';b.font='900 italic 142px Arial, sans-serif';
  b.fillText(['MEGA','L9','i6'][i],384,109+208*i);
 }
 return can;
}
function compile(gl,vs,fs){
 const p=gl.createProgram();
 for(let [kind,s]of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  let sh=gl.createShader(kind);gl.shaderSource(sh,s);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(p,sh);gl.deleteShader(sh);
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const u={program:p};
 for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
  let key=gl.getActiveUniform(p,i).name;u[key]=gl.getUniformLocation(p,key)
 }
 return u
}
class Shape{
 constructor(gl,form,flags={}){
  if(form.v.some(n=>!Number.isFinite(n)))throw Error('Invalid geometry');
  this.vao=gl.createVertexArray();
  gl.bindVertexArray(this.vao);
  const bind=(kind,typed)=>{
   let b=gl.createBuffer();gl.bindBuffer(kind,b);
   if(typed)gl.bufferData(kind,typed,gl.STATIC_DRAW);return b;
  };
  this.bo=bind(gl.ARRAY_BUFFER,new Float32Array(form.v));
  let off=0;
  for(const [loc,n]of [[0,3],[1,3],[2,3],[3,1],[4,2]]){
   gl.enableVertexAttribArray(loc);
   gl.vertexAttribPointer(loc,n,gl.FLOAT,false,48,off*4);off+=n;
  }
  this.count=form.i.length;this.idx=form.v.length/12<65535?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT;
  this.io=bind(gl.ELEMENT_ARRAY_BUFFER,this.idx===gl.UNSIGNED_SHORT?new Uint16Array(form.i):new Uint32Array(form.i));
  this.dynamic=bind(gl.ARRAY_BUFFER);
  for(let j=0;j<4;j++){
   gl.enableVertexAttribArray(5+j);gl.vertexAttribPointer(5+j,4,gl.FLOAT,false,64,j*16);gl.vertexAttribDivisor(5+j,1);
  }
  gl.bindVertexArray(null);this.data=new Float32Array(16*16);
  this.n=0;this.shadows=flags.shadows!==false;this.blend=flags.blend||0;this.family=flags.family||'prop';
 }
 instance(x,y,z,ry=0,sx=1,sy=sx,sz=sx,rx=0,rz=0,col=WHITE,e=1){
  if(this.n*16>=this.data.length){let a=new Float32Array(this.data.length*2);a.set(this.data);this.data=a}
  let a=cos(ry),b=sin(ry),c=cos(rx),d=sin(rx),m=cos(rz),f=sin(rz);
  let v=this.data,i=this.n*16;
  v[i++]=(a*m-b*d*f)*sx;v[i++]=c*f*sx;v[i++]=(-b*m-a*d*f)*sx;v[i++]=x;
  v[i++]=(-a*f-b*d*m)*sy;v[i++]=c*m*sy;v[i++]=(b*f-a*d*m)*sy;v[i++]=y;
  v[i++]=b*c*sz;v[i++]=d*sz;v[i++]=a*c*sz;v[i++]=z;
  let t=rgb(col);v[i++]=t[0];v[i++]=t[1];v[i++]=t[2];v[i++]=e;
  this.n++;
 }
 upload(gl){
  gl.bindBuffer(gl.ARRAY_BUFFER,this.dynamic);
  gl.bufferData(gl.ARRAY_BUFFER,this.data,gl.DYNAMIC_DRAW,0,this.n*16);
 }
 draw(gl){
  gl.bindVertexArray(this.vao);gl.drawElementsInstanced(gl.TRIANGLES,this.count,this.idx,0,this.n);
 }
}
class Graphics{
 constructor(canvas,cars,skies){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,depth:true,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  if(!gl)throw Error('这个浏览器未开启 WebGL 2。请在支持硬件加速的新版 Chrome 或 Edge 中打开。');
  this.maxWidth=min(6144,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),gl.getParameter(gl.MAX_VIEWPORT_DIMS)[0]);
  this.gl=gl;this.canvas=canvas;this.shapes={};this.classes=[];this.arr=[];this.scale=1;
  this.lit=compile(gl,vert3,frag3);this.depth=compile(gl,depthVert,depthFrag);this.sky=compile(gl,skyVert,skyFrag);
  this.skies=skies.map(im=>this.texture(im));this.plates=this.texture(plateCanvas());
  this.depthInit(1536);this.tier=1;
  for(let i=0;i<6;i++)this.register('car'+i,cars[i],{family:'car'});
  const dark=new Form().quad([[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1]],'#ffffff',6);
  this.register('shade',dark,{blend:1,shadows:false});
  this.register('sparkFloor',dark,{blend:2,shadows:false});
  this.register('trail',new Form().quad([[-.52,0,0],[.52,0,0],[1,0,-1],[-1,0,-1]],'#ffffff',7),{blend:2,shadows:false});
  this.register('glow',new Form().quad([[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]],'#ffffff',6),{blend:2,shadows:false});
  this.register('dust',new Form().quad([[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]],'#ffffff',8),{blend:1,shadows:false});
  this.register('box',new Form().box(0,0,0,1,1,1,WHITE),{});
  this.register('neonBox',new Form().box(0,0,0,1,1,1,WHITE,1),{shadows:false});
  makeLandscapes(this);buildDetails(this);
  makeObstacles(this);makeSignatures(this);makeTrackMeshes(this);makeGuardians(this);
  this.ready=true;
 }
 texture(image){
  const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);return t;
 }
 depthInit(size){
  const gl=this.gl;
  this.fbo=gl.createFramebuffer();this.depthMap=gl.createTexture();this.shadowSize=size;
  gl.bindTexture(gl.TEXTURE_2D,this.depthMap);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
  for(let [k,v]of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.depthMap,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  this.canShadow=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 register(name,form,flags){
  const shape=new Shape(this.gl,form,flags);this.shapes[name]=shape;return shape
 }
 put(name,...args){
  const s=this.shapes[name];if(!s)throw Error('missing geometry '+name);
  if(s.n===0)this.arr.push(s);
  s.instance(...args)
 }
 flatShadow(x,z,w,h,heading=0,opacity=.77,y=.026,tint='#0d1633'){
  this.put('shade',x,y,z,heading,w,1,h,0,0,tint,opacity)
 }
 use(u,c,mirror=false){
  const gl=this.gl;gl.useProgram(u.program);
  const setTex=(name,unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u[name],unit)};
  if(u.uSky)setTex('uSky',0,this.skies[c.map]);
  if(u.uPlates)setTex('uPlates',1,this.plates);
  if(u.uDepth)setTex('uDepth',2,this.depthMap);
  if(u.uShadow)gl.uniform1f(u.uShadow,this.shadow?1/this.shadowSize:0);
  if(u.uWorld)gl.uniform1i(u.uWorld,c.map);
  if(u.uHome)gl.uniform1i(u.uHome,c.menu?1:0);
  if(u.uCar)gl.uniform1i(u.uCar,c.car);
  if(u.uMirror)gl.uniform1i(u.uMirror,mirror?1:0);
  if(u.uEye)gl.uniform3fv(u.uEye,c.eye);
  if(u.uFog)gl.uniform3fv(u.uFog,FOG[c.map]);
  if(u.uSun)gl.uniform3fv(u.uSun,c.menu?unit([-.50,.87,-.38]):SUN[c.map]);
  if(u.uPaint)gl.uniform3fv(u.uPaint,c.paint);
  if(u.uHue)gl.uniform3fv(u.uHue,rgb(TEAM[c.i]));
  if(u.uProj)gl.uniform4fv(u.uProj,c.proj);
  if(u.uMotion)gl.uniform4fv(u.uMotion,c.motion);
  if(u.uPitch)gl.uniform2fv(u.uPitch,c.pitch);
  if(u.uRoad)gl.uniform4fv(u.uRoad,c.road);
  if(u.uViewport)gl.uniform2f(u.uViewport,this.canvas.width*(fullView()?1:.5),this.canvas.height);
  if(u.uSkyInfo)gl.uniform4f(u.uSkyInfo,c.aspect,c.horizon,c.pan,c.menu&&options.solo?-1:fullView()&&!c.menu?0:c.i);
  if(u.uWheel){
   const car=DATA.fleet.cars[c.car];gl.uniform4f(u.uWheel,car.front,car.front-car.axle,car.rad,(c.z/car.rad)%TAU);
  }
 }
 render(c,p,course,fx){
  const gl=this.gl,w=this.canvas.width*(fullView()?1:.5),h=this.canvas.height;
  const i=fullView()?0:c.i;
  if(c.menu)this.showCar(c,p);
  else{placeLandscapes(this,c,p);placeObstacles(this,c,p,course);if(p.boss)placeGuardians(this,c,p);this.raceCar(c,p);placeEffects(this,c,p,fx)}
  for(let s of this.arr)s.upload(gl);
  gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  this.shadow=!c.menu&&this.tier>0&&this.canShadow;
  if(this.shadow){
   gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,this.shadowSize,this.shadowSize);
   gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);gl.clear(gl.DEPTH_BUFFER_BIT);this.use(this.depth,c);
   gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.3,1.2);
   for(let s of this.arr)if(s.shadows)s.draw(gl);
   gl.disable(gl.POLYGON_OFFSET_FILL);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  gl.enable(gl.SCISSOR_TEST);gl.viewport(i*w,0,w,h);gl.scissor(i*w,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.depthMask(false);gl.disable(gl.DEPTH_TEST);this.use(this.sky,c);
  gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  if(c.menu){
   this.use(this.lit,c,true);
   gl.enable(gl.BLEND);this.shapes['car'+(c.car+3)].draw(gl);
   gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
  }
  this.use(this.lit,c);
  for(let s of this.arr)if(!s.blend)s.draw(gl);
  gl.depthMask(false);gl.enable(gl.BLEND);
  for(let s of this.arr)if(s.blend===1)s.draw(gl);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
  for(let s of this.arr)if(s.blend===2)s.draw(gl);
  gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);
  for(let s of this.arr)s.n=0;this.arr.length=0;
 }
 showCar(c,p){
  let angle=PI+(c.i?1:-1)*.875+c.rot;
  const y=-.006;
  this.flatShadow(0,.045,1.57,3.43,angle,.66,-.014);
  this.flatShadow(0,.015,1.22,2.85,angle,.88,-.013,'#020816');
  this.put('car'+(p.car+3),0,y,0,angle);
  const car=DATA.fleet.cars[p.car];
  for(let side of [-1,1])for(let dz of [car.front,car.front-car.axle]){
   let x=side*.91;
   this.flatShadow(x*cos(angle)+dz*sin(angle),dz*cos(angle)-x*sin(angle),.31,.54,angle,.9,-.007,'#020718')
  }
 }
 raceCar(c,p){
  const x=p.x*LANE,y=p.y,d=phaseAt(p),roll=(-p.tilt*.08+.004*sin(c.time*4))*(1-d);
  const yaw=p.tilt*.198+sin(c.time*9)*p.bump*.132;
  const pitch=p.jump?.19*(1-2*p.jump/p.jumpLen):p.land*.03;
  let scale=1.08;
  this.flatShadow(x,0,1.77+.14*y,3.44+.17*y,yaw,.86-.18*y);
  this.flatShadow(x,0,1.29,2.98,yaw,.76*clamp(1-y*.68),.034,'#071021');
  this.put('car'+p.car,x,y+.025+.092*abs(p.tilt)+.007*cos(c.z*.98),0,yaw,scale,scale*(1-d*.62-.05*p.land),scale,pitch,roll);
  let tail=DATA.fleet.cars[p.car].L*.54;
  if(p.heat>.01||d>.0){
   let s=max(p.heat,d*.66);
   this.put('sparkFloor',x,.044,0,yaw,2.5,1,3.86,0,0,TEAM[p.i],.42*s);
   for(let side of [-1,1]){
    let tx=x+.79*side;
    this.put('trail',tx,y+.23,-tail*.64,yaw,.44+.08*s,1,7,.045,0,TEAM[p.i],.89*s);
    this.put('trail',tx,y+.27,-tail*.77,yaw,.132,1,5,.035,0,'#e4fbff',.92*s);
   }
  }
  if(p.shield||p.immunity>.09){
   let col=p.shield?'#62f7ff':'#ffe2c4';
   this.put('halo',x,y+.42+.035*sin(c.time*6),0,0,1.58,1,3.02,0,0,col,p.shield?.8:.27);
   this.put('sparkFloor',x,.05,0,0,2.2,1,3.43,0,0,col,.21);
  }
  for(let side of [-1,1]){
   this.put('glow',x+side*.67-yaw*tail,y+1.19*(1-d*.60)-pitch*tail,-tail*.992-yaw*side*.71,0,.42,.15,1,0,roll,'#ff2638',.48);
  }
 }
}

