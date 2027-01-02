// Camera projection is also used for the on-road gesture signals and sparks.
function projectPoint(c,x,y,z){
 const d=max(0,z),sq=d*d,k=c.road;
 x+=k[0]*sq/(1+.000068*sq)+k[1]*sq/(1+.000199*sq);
 y+=k[2]*sq/(1+.000085*sq);
 const px=x-c.eye[0],py=y-c.eye[1],pz=z-c.eye[2];
 let depth=pz*c.pitch[1]-py*c.pitch[0];
 return [(.5+.5*(px*c.proj[0]/depth+c.proj[2])),(.5-.5*((py*c.pitch[1]+pz*c.pitch[0])*c.proj[1]/depth+c.proj[3])),depth];
}
const SUN=[[.604,.40,1],[-.465,.59,.77],[-.78,.436,.285],[-.472,.89,-.249]].map(unit);
const FOG=['#e0c8ac','#ffdeb3','#b1c6e3','#424065'].map(rgb);
function cameraFor(p,i,map,aspect,time,menu,rot,still=false){
 const d=p?.z||0,shake=still?0:p?.bump||0,heat=p?.heat||0;
 let pitch=.131,fy=2.07/(1+.075*heat),dx=0,dy=0;
 let z=-10.38,y=3.95,x=(p?.follow||0)*LANE*.67;
 let road=[sin(d*.015+map*2.6+.5)*.00187,cos(d*.023+map)*.00094,-.00034+.00079*cos(d*.018+map),d%6048];
 if(menu){
  road=[0,0,0,0];pitch=0;
  fy=min(4.04,aspect*2.96);z=-10.6;
  y=1.694;dy=.057+(y-.99)*fy/10.4;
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
    pitch=lerp(pitch,.092,bv);fy=lerp(fy,min(2.20,aspect*2.05),bv);
    z=lerp(z,-10.38,bv);y=lerp(y,4.00,bv);
    for(let n=0;n<3;n++)road[n]*=1-bv;
   }
   if(p.qView){y+=.37*p.qView;z-=.64*p.qView}
  }
 }
 const fx=fy/aspect,cam={proj:[fx,fy,dx,dy],pitch:[sin(pitch),cos(pitch)],eye:[x,y,z],road,map,i,menu,aspect,time,
    horizon:.5-.5*(Math.tan(pitch)*fy+dy),pan:menu?0:clamp(.024*sin(d*.011+map)+.009*x,-.041,.041),
    paint:rgb(PAINTS[p.paint]),car:p.car,rot,motion:[heat,p?phaseAt(p):0,shake,time%10000],z:d};
 const b=p?.boss;
 cam.arena=!!(p?.boss||p?.bossView>.035);
 cam.focus=[p?.x*LANE||0,1.26+(p?.y||0),0,b?1:0];
 cam.tires=[p?.x*LANE||0,p?.tilt||0,p?.y||0,p?.duck||0];
 cam.shell=b?[b.phase==='attack'?clamp(b.t/b.dur):0,b.phase==='strike'||b.phase==='down'?sin(PI*clamp(b.t/.56)):0,b.phase==='hurt'?sin(PI*clamp(b.t/b.dur)):0,b.hits*.2]:[0,0,0,0];
 cam.charge=[heat,shake,p?.shield?1:0,p?.gems||0];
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
// Link early. Defer every blocking status query until scenery, textures
// and draw data are ready, letting GPU compilation overlap CPU modeling.
function launchProgram(gl,vs,fs){
 const program=gl.createProgram();
 const source=[gl.VERTEX_SHADER,gl.FRAGMENT_SHADER].map((type,i)=>{
  let shader=gl.createShader(type);
  gl.shaderSource(shader,i?fs:vs);gl.compileShader(shader);
  gl.attachShader(program,shader);return shader
 });
 gl.linkProgram(program);
 return {program,source}
}
function collectProgram(gl,u){
 const p=u.program;
 if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
  throw Error(u.source.map(x=>gl.getShaderInfoLog(x)).join('\n')+'\n'+gl.getProgramInfoLog(p))
 }
 for(let shader of u.source){gl.detachShader(p,shader);gl.deleteShader(shader)}
 delete u.source;
 const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
 for(let i=0;i<n;i++){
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
  this.bo=bind(gl.ARRAY_BUFFER,form.v instanceof Float32Array?form.v:new Float32Array(form.v));
  let off=0;
  for(const [loc,n]of [[0,3],[1,3],[2,3],[3,1],[4,2]]){
   gl.enableVertexAttribArray(loc);
   gl.vertexAttribPointer(loc,n,gl.FLOAT,false,48,off*4);off+=n;
  }
  this.count=form.i.length;this.idx=form.v.length/12<65535?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT;
  const Index=this.idx===gl.UNSIGNED_SHORT?Uint16Array:Uint32Array;
  this.io=bind(gl.ELEMENT_ARRAY_BUFFER,form.i instanceof Index?form.i:new Index(form.i));
  this.dynamic=bind(gl.ARRAY_BUFFER);
  for(let j=0;j<4;j++){
   gl.enableVertexAttribArray(5+j);gl.vertexAttribPointer(5+j,4,gl.FLOAT,false,64,j*16);gl.vertexAttribDivisor(5+j,1);
  }
  gl.bindVertexArray(null);this.data=new Float32Array(16*16);
  this.n=0;this.radius=flags.radius||5;this.reflection=flags.reflection!==false;this.distant=flags.distant||false;this.counts=[0,0,0,0];this.shadows=flags.shadows!==false;this.blend=flags.blend||0;this.family=flags.family||'prop';
 }
 instance(x,y,z,ry=0,sx=1,sy=sx,sz=sx,rx=0,rz=0,col=WHITE,e=1){
  if(this.n*16>=this.data.length){let a=new Float32Array(this.data.length*2);a.set(this.data);this.data=a}
  let a=cos(ry),b=sin(ry),c=cos(rx),d=sin(rx),m=cos(rz),f=sin(rz);
  let v=this.data,i=this.n*16;
  v[i++]=(a*m-b*d*f)*sx;v[i++]=c*f*sx;v[i++]=(-b*m-a*d*f)*sx;v[i++]=x;
  v[i++]=(-a*f-b*d*m)*sy;v[i++]=c*m*sy;v[i++]=(b*f-a*d*m)*sy;v[i++]=y;
  v[i++]=b*c*sz;v[i++]=d*sz;v[i++]=a*c*sz;v[i++]=z;
  let t=rgb(col);v[i++]=t[0];v[i++]=t[1];v[i++]=t[2];v[i++]=e;
  this.n++;const q=this.counts,r=this.radius;
  if(this.n===1)q.fill(0);
  if(z>-9-r)q[0]=this.n;
  if(z>-11-r&&z<54+r)q[1]=this.n;
  if(abs(z)<21+r&&abs(x)<26+r)q[2]=this.n;
  if(z>=-10-r&&z<37+r)q[3]=this.n;
 }
 upload(gl){
  gl.bindBuffer(gl.ARRAY_BUFFER,this.dynamic);
  gl.bufferData(gl.ARRAY_BUFFER,this.data,gl.DYNAMIC_DRAW,0,this.n*16);
 }
 draw(gl,num=this.n){
  gl.bindVertexArray(this.vao);gl.drawElementsInstanced(gl.TRIANGLES,this.count,this.idx,0,num);
 }
}
function stampLoad(id){if(typeof performance.mark==='function')performance.mark('ready-'+id)}
class Graphics{
 constructor(canvas){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:true,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  if(!gl)throw Error('这个浏览器未开启 WebGL 2。请在支持硬件加速的新版 Chrome 或 Edge 中打开。');
  this.maxWidth=min(6144,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),gl.getParameter(gl.MAX_VIEWPORT_DIMS)[0]);
  this.studioLimit=min(this.maxWidth,gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_VIEWPORT_DIMS)[1]);
  this.gl=gl;this.canvas=canvas;this.shapes={};this.classes=[];this.arr=[];this.scale=1;
  stampLoad('context');
  this.compiling=gl.getExtension('KHR_parallel_shader_compile');
  this.lit=launchProgram(gl,vert3,frag3);
  this.street=launchProgram(gl,vert3,streetFrag);
  this.vehicleShader=launchProgram(gl,vert3,vehicleFrag);
  this.guardianShader=launchProgram(gl,vert3,guardianFrag);
  this.depth=launchProgram(gl,depthVert,depthFrag);
  this.sky=launchProgram(gl,skyVert,skyFrag);
  this.finish=launchProgram(gl,skyVert,postFrag);
  this.resolveCar=launchProgram(gl,skyVert,resolveCarFrag);
  gl.flush();stampLoad('link')
 }
 async complete(cars,skies,kit,progress){
  const gl=this.gl;
  await progress(.332,'正在铺设赛道路面');
  this.skies=skies.map(im=>this.texture(im));this.plates=this.texture(plateCanvas());
  this.depthInit(2048);this.tier=1;installOptics(this,kit);stampLoad('optics');
  for(let i=0;i<6;i++)this.register('car'+i,cars[i],{family:'car'});
  const dark=new Form().quad([[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1]],'#ffffff',6);
  this.register('shade',dark,{blend:1,shadows:false});
  this.register('sparkFloor',dark,{blend:2,shadows:false});
  this.register('trail',new Form().quad([[-.52,0,0],[.52,0,0],[1,0,-1],[-1,0,-1]],'#ffffff',7),{blend:2,shadows:false});
  this.register('glow',new Form().quad([[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]],'#ffffff',6),{blend:2,shadows:false});
  this.register('fallLeaf',new Form().quad([[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]],WHITE,83),{shadows:false,reflection:false});
  this.register('dust',new Form().quad([[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]],'#ffffff',8),{blend:1,shadows:false});
  this.register('box',new Form().box(0,0,0,1,1,1,WHITE),{});
  this.register('neonBox',new Form().box(0,0,0,1,1,1,WHITE,1),{shadows:false});
  stampLoad('cars');await progress(.476,'正在栽种枫树和雪松');
  makeLandscapes(this,kit.scans);stampLoad('places');
  await progress(.603,'正在搭建古道与空港');
  buildDetails(this);meshLevels(this);stampLoad('details');
  makeObstacles(this);makeSignatures(this);makeTrackMeshes(this);stampLoad('road');
  await progress(.723,'正在装配四位守关者');makeGuardians(this);stampLoad('boss');
  const programs=['lit','street','vehicleShader','guardianShader','depth','sky','finish','resolveCar'];
  await progress(.853,'正在校准光影与反射');
  if(this.compiling){
   const wait=this.compiling.COMPLETION_STATUS_KHR;
   const realNow=window.N5Display.realNow||(()=>performance.now());let remaining=programs.slice(),start=realNow();
   while(remaining.length&&realNow()-start<8000){
    if(gl.isContextLost())throw Error('图形设备连接中断');
    remaining=remaining.filter(name=>!gl.getProgramParameter(this[name].program,wait));
    if(remaining.length)await new Promise(done=>setTimeout(done,20))
   }
  }
  for(let key of programs){
   collectProgram(gl,this[key]);stampLoad('shader-'+key)
  }
  await progress(.987,'即将出发');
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
 material(shape){
  if(shape.family==='car')return this.vehicleShader;
  if(shape.name==='sea'||shape.name.startsWith('road')&&shape.family==='ground')return this.street;
  if(shape.family==='boss'&&shape.name!=='bossGate')return this.guardianShader;
  return this.lit
 }
 register(name,form,flags){
  const shape=new Shape(this.gl,form,flags);shape.name=name;this.shapes[name]=shape;
  reducedObject(this,name,form,flags);return shape
 }
 put(name,...args){
  let s=this.shapes[name];if(!s)throw Error('missing geometry '+name);
  if(s.limits&&args[2]>s.limits[this.tier]&&!this.baking)s=s.detail;
  if(s.n===0)this.arr.push(s);
  s.instance(...args)
 }
 flatShadow(x,z,w,h,heading=0,opacity=.77,y=.026,tint='#0d1633'){
  this.put('shade',x,y,z,heading,w,1,h,0,0,tint,opacity)
 }
 use(u,c,pass=0){
  const gl=this.gl;gl.useProgram(u.program);
  const setTex=(name,unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u[name],unit)};
  if(u.uSky)setTex('uSky',0,this.skies[c.map]);
  if(u.uPlates)setTex('uPlates',1,this.plates);
  if(u.uDepth)setTex('uDepth',2,this.depthMap);
  if(u.uShadow)gl.uniform1f(u.uShadow,this.shadow?1/this.shadowSize:0);
  if(u.uWorld)gl.uniform1i(u.uWorld,c.map);
  if(u.uHome)gl.uniform1i(u.uHome,c.menu?1:0);
  if(u.uCar)gl.uniform1i(u.uCar,c.car);
  if(u.uMirror)gl.uniform1i(u.uMirror,pass);
  useOptics(this,u,c,pass);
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
  const width=this.canvas.width*(fullView()?1:.5),height=this.canvas.height;
  if(c.menu)this.showCar(c,p);
  else if(c.exhibit){placeLandscapes(this,c,p);placeExhibit(this,c)}
  else{
   placeLandscapes(this,c,p);placeObstacles(this,c,p,course);
   if(p.boss)placeGuardians(this,c,p);this.raceCar(c,p);placeEffects(this,c,p,fx)
  }
  renderOptical(this,c,width,height,fullView()?0:c.i)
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
  this.flatShadow(x,0,1.77+.14*y,3.44+.17*y,yaw,.56-.18*y);
  this.flatShadow(x,0,1.29,2.98,yaw,.76*clamp(1-y*.68),.034,'#071021');
  this.put('car'+(p.car+(this.tier>0?3:0)),x,y+.025+.092*abs(p.tilt)+.007*cos(c.z*.98),0,yaw,scale,scale*(1-d*.62-.05*p.land),scale,pitch,roll);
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

