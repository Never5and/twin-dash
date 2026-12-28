// Display fallback for WebViews without WebGL 2. The same scene generators,
// camera, distance course and control logic feed a perspective sprite renderer.
// Mesh views in DATA.atlas are produced by the offline test/bake.cjs tool.
class LiteGraphics{
 static async create(canvas,skies){
  const atlas={};
  await Promise.all(Object.entries(DATA.atlas).map(async([key,[x,y,w,h,src]])=>{
   let pic=new Image();pic.src=src;await pic.decode();atlas[key]={x,y,w,h,pic};
  }));
  const g=new LiteGraphics(canvas,skies,atlas);
  g.pavement={};
  await Promise.all(['street','powder','boards'].map(async name=>{
   if(!DATA.surfaces?.[name])return;
   let im=new Image();im.src=DATA.surfaces[name];await im.decode();g.pavement[name]=im
  }));
  return g;
 }
 constructor(canvas,skies,atlas){
  this.canvas=canvas;this.skies=skies;this.atlas=atlas;this.lite=true;
  this.b=canvas.getContext('2d',{alpha:false});
  if(!this.b)throw Error('此浏览器没有开启图形绘制功能。');
  this.items=[];this.tier=1;
 }
 flatShadow(...a){Graphics.prototype.flatShadow.call(this,...a)}
 put(name,x,y,z,ry=0,sx=1,sy=sx,sz=sx,rx=0,rz=0,col='#ffffff',e=1){
  const scenery=this.phase===0;
  if(z< -6.5||z>110||scenery&&z< -2.14)return;
  if(name==='sea'||/^rail[0-3]$/.test(name)||name.startsWith('road')||name.startsWith('ribbon')||name.startsWith('slope'))return;
  if(/^ridge[012]$/.test(name))name='maple'+name.slice(-1);
  // The canvas ground is a level ribbon. Anchor the cutouts to it instead
  // of to the displaced hillside that only exists in 3D.
  if(scenery){
   const m=this.c.map;
   if(m===2&&name.startsWith('rock')){name='drift';sy*=.92;sx*=.82}
   if(m===2&&/^(alpineHouse|spruce|snowRails|birch|liftMast|skiMark|snowLantern|berries|pole|drift)/.test(name))y=-.015;
   if(m===1&&/^(maple|fern|temple|shrub|gardenLight)/.test(name))y=-.032;
   if(m===0&&x<0){
    if(/^(palm|agave|shrub|poolGrass|strand|house|cordon|bayTurn|tuft)/.test(name))y=-.238;
    if(name==='beacon')y=2.087;
    if(name.startsWith('rock'))y=-.35-sy*.126
   }
   if(m===1&&name.startsWith('rock'))y=-.229*sy;
  }
  if(name==='gondola')y-=1.923;
  if(name==='streetLamp'&&x>0)sx*=-1;
  if(name==='temple'||name==='alpineHouse')sx*=x>0?1:-1;
  if(name==='concourse'){z+=7;sx*=.931;sy*=.91}
  if(name==='regionalJet'&&ry<0)sx*=-1;
  if(scenery&&abs(x)>(z+12)*this.c.aspect*.82+23)return;
  if((name==='bossGate'||name==='qGate'||name==='torii'||name==='horizonBow'||name==='approach'||name==='railSpan')&&z< -1.5)return;
  let key=name,isCar=name.startsWith('car');
  if(isCar)key='car'+this.p.car+this.p.paint+(this.c.menu?this.c.i:2);
  const sprite=this.atlas[key];
  if(!sprite&&!['shade','dust','sparkFloor','trail','halo','pad','warn','glow','chip'].includes(name))return;
  const offset=name==='guard1head'?-1.3:name==='guard1body'?.66:name.startsWith('guard1limb')?-.19:name.startsWith('guard1tail')?1.76:
    name.startsWith('guard1ear')?-.36:name.startsWith('guard3wing')?.239:name.startsWith('guard3fan')?-.701:0;
  const depth=z+offset+(name==='shade'?2.32:name==='glow'?.19:name==='halo'?-.39:name==='warn'?2.45:isCar?-1.91:0);
  this.items.push({name,x,y,z,ry,sx,sy,sz,rx,rz,col,e,depth,isCar,sprite})
 }
 point(x,y,z){
  const p=projectPoint(this.c,x,y,z);
  return [p[0]*this.w,p[1]*this.h,this.focal/max(.1,p[2])]
 }
 poly(pts,col){
  let b=this.b;b.beginPath();b.fillStyle=col;b.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++)b.lineTo(pts[i][0],pts[i][1]);
  b.closePath();b.fill()
 }
 oval(x,y,rx,ry,color,rot=0){
  let b=this.b;b.fillStyle=color;b.beginPath();b.ellipse(x,y,abs(rx),abs(ry),rot,0,TAU);b.fill();
 }
 sky(){
  const b=this.b,c=this.c,w=this.w,h=this.h,m=c.map,im=this.skies[m];
  const gradient=(y,yy,...col)=>{
   const grad=b.createLinearGradient(0,y,0,yy);col.forEach((v,i)=>grad.addColorStop(i/(col.length-1),v));return grad
  };
  const horizon=[.726,.742,.78,.778][m];
  if(c.menu){
   const aspect=c.aspect*(options.solo?1:2),span=min(aspect*.47,clamp(aspect/3.5,.77,1)),sy=.506/horizon;
   b.drawImage(im,(.5+(c.i*.5-.5)*span)*im.width,0,(options.solo?1:.5)*span*im.width,im.height,0,0,w,h*sy);
   b.fillStyle=gradient(h*.538,h*.803,['#c8ecff','#ffbc81','#acf1ff','#bf84e9'][m],['#658eb2','#9d5971','#436c97','#474688'][m],['#1c3658','#372543','#1d2f51','#211938'][m]);
   b.fillRect(0,h*.538,w,h*.47);
   b.fillStyle='#e8fdff';b.fillRect(0,h*.538,w,h*.004);
   b.globalAlpha=.49;
   for(let s of S)for(let a of [.341,.357]){
    let x=w*(.5+s*a);this.poly([[x,h*.54],[x+s*.006*w,h*.54],[x+s*.19*w,h*.86],[x+s*.16*w,h*.86]],TEAM[c.i])
   }
   b.globalAlpha=1;
  }else{
   let u=clamp(min(.35+c.aspect*.25,c.aspect*.571),.157,.921),v=clamp(u*2.91/c.aspect,1.01,1.755);
   let sy=(c.horizon-horizon/v)*h;
   b.drawImage(im,(.5-u*.5+c.pan)*im.width,0,u*im.width,im.height,0,sy,w,h/v);
   if(sy>-.6){b.fillStyle=gradient(0,sy+2,'#225697','#2082df');b.fillRect(0,0,w,sy+1)}
   const y=h*c.horizon,top=['#a9aba3','#a69b75','#c6d8ec','#504058'][m],end=['#5c8f9a','#35281c','#e7f3ff','#1a2438'][m];
   b.fillStyle=gradient(y,y+.4*h,top+'19',top,end);b.fillRect(0,y,w,h);
   if(m===0){
    b.save();b.translate(0,y*2);b.scale(1,-1);b.globalAlpha=.43;
    b.drawImage(im,w*.046,0,w*.96,y);b.restore();
    b.fillStyle=gradient(y,h,'#8cc0c329','#357d8b61','#185062');
    b.fillRect(0,y,w,h);
    for(let k=0;k<93;k++){
     let z=(hash(k*92+535)*68+69-(c.z%68))%68;
     let [x0,y0,s]=this.point(6.41+hash(948*k)*29,-1.8,z);
     b.fillStyle=k%4===1?'#fff9e3b7':'#c1f8fc39';b.fillRect(x0,y0,s*(1.424+sin(k+c.time)*.972),max(1,s*.037))
    }
    this.strip(-71,-6.039,-.446,-5.515,114,gradient(y,h,'#b5a58b','#cfac77','#ecc38c'),6)
   }else if(m===1||m===2){
    for(const side of S)this.strip(6.033*side,71*side,0,-5.515,114,gradient(y,h,m===2?'#9eb2c9':'#4d3924',m===2?'#e8f3ff':'#222315'),6)
   }
  }
 }
 strip(x1,x2,y,z0,z1,col,step=4){
  let a=[],b=[];
  for(let z=z0;z<z1;z+=step){a.push(this.point(x1,y,z));b.push(this.point(x2,y,z))}
  a.push(this.point(x1,y,z1));b.push(this.point(x2,y,z1));
  this.poly(a.concat(b.reverse()),col);
 }
 road(){
  const b=this.b,c=this.c,m=c.map,h=this.h,ink=['#f4fbfc','#ffe19c','#e4f9ff','#53f8ff'][m],
  edge=['#dcddd6','#b54325','#f4f8fb','#8bb3dd'][m],edge2=['#b0aba2','#642920','#a6c7e3','#4cd4e5'][m],
  base=['#424552','#454047','#c7d5e1','#1b2437'][m],light=['#b09980','#c2936b','#9db3ce','#5c4f79'][m];
  let grad=b.createLinearGradient(0,h*.36,0,h);
  grad.addColorStop(0,light);grad.addColorStop(.38,base);grad.addColorStop(1,base);
  this.strip(-6.15,6.15,0,-7,103,grad,2.21);
  // Perspective road texture: sample the original albedo in strips roughly
  // equal in screen space, splitting at tile boundaries to keep the seam out.
  let im=this.pavement[m===2?'powder':m===1?'boards':'street'];
  if(im){
   let d=abs(c.eye[2]),tiling=11.193,n=this.tier===0?47:82;
   b.save();b.globalAlpha=[.346,.259,.648,.249][m];
   let from=-6.002;
   const slice=(a,z)=>{
    const [x,y0]=this.point(-5.531,0,a),[x1,y1]=this.point(5.531,0,z);
    const frac=(z-a)/tiling;
    let btm=((a+c.z)/tiling)%1;
    if(btm<0)btm+=1;
    let ty=max(0,1-(btm+frac));
    if(y0>y1)b.drawImage(im,0,ty*im.height,im.width,max(1,im.height*frac),x,y1,x1-x+1,y0-y1+1)
   }
   for(let k=1;k<=n;k++){
    let to=1/lerp(1/(d-6.002),1/(d+117),k/n)-d;
    let cut=(floor((from+c.z)/tiling)+1)*tiling-c.z;
    if(cut<from+.0001)cut+=tiling;
    while(cut<to){slice(from,cut);from=cut;cut+=tiling}
    slice(from,to);from=to
   }
   if(m!==2){
    let x=[],y=[];
    for(let i=-6.02;i<109;i+=3.4){
     x.push(this.point(-5.417,0,i));y.unshift(this.point(5.417,0,i))
    }
    b.beginPath();for(let p of x.concat(y))b.lineTo(p[0],p[1]);b.closePath();b.clip();
    let v=c.horizon*h;b.translate(0,2*v);b.scale(1,-1);b.globalAlpha=m===3?.42:.206;
    b.drawImage(this.skies[m],0,-.394*h,this.w,v+.614*h)
   }
   b.restore()
  }
  let near=-7-(c.z+6)%6;
  for(let side of S){
   const shift=side*LANE*.5;
   this.strip(5.22*side,5.38*side,.013,-7,102,ink);
   this.strip(5.52*side,6.21*side,.024,-7,102,edge);
   for(let x of [.83,2.85,4.43])this.strip((x-.16)*side,(x+.16)*side,0,-7,78,'#0f122212');
   for(let z=near;z<96;z+=6){
    if(z+5.03< -7)continue;
    this.strip(shift-.081,shift+.081,.024,max(-7,z+2.58),z+5.03,ink);
    if(m===3&&z+3> -7)this.strip(5.52*side,6.21*side,.05,max(-7,z),z+3,edge2);
    if(z< -6.8||m===2)continue;
    const x=6.02*side;
    this.poly([this.point(x-.099,.05,z),this.point(x+.099,.05,z),this.point(x+.099,.672,z),this.point(x-.099,.672,z)],edge2)
   }
   if(m!==2)for(let a of [0,.151]){
    let path=[],rev=[];
    for(let z=-6.7;z<=98;z+=2.79){
     path.push(this.point(6.05*side,.52+a,z));rev.unshift(this.point(6.05*side,.625+a,z));
    }
    this.poly(path.concat(rev),a?edge:edge2)
   }
  }
 }
 queue(){
  const b=this.b,c=this.c;
  this.items.sort((a,b)=>b.depth-a.depth);
  for(let item of this.items){
   let {name,x,y,z,ry,sx,sy,sz,rx,rz,col,e,isCar,sprite}=item;
   let [xx,yy,s]=this.point(x,y,z);
   if(s<=0)continue;
   if(name==='pad'||name==='warn'){
    let sign=name==='pad',w=sign?3.28*sx:sx*.97;
    for(let j=0;j<3;j++){
     let d=z-j*(sign?1.25:.82),k=sign?.705:.29;
     for(let side of S)this.poly([this.point(x,.039,d+.48),this.point(x+side*w,.039,d+.48-k),this.point(x+side*w,.04,d+.22-k),this.point(x,.04,d+.22)],sign?'#33fff2':'#fc5239');
    }
    continue;
   }
   let opacity=e*(1-.86*smooth((z-54)/55));
   b.globalAlpha=opacity;
   if(sprite){
    if(name==='charge')sx*=max(.52,cos(ry));
    
    let a=s*sx,d=s*sy;
    if(xx-abs(a)*(abs(sprite.x)+sprite.w)>this.w||xx+abs(a)*(abs(sprite.x)+sprite.w)<0)continue;
    if(this.phase===0&&/^(spruce|palm|maple|temple|birch|alpineHouse|rock|drift|house|tower|gardenLight)/.test(name)){
     const ground=this.point(x,this.c.map===0?(x<0?-.348:-1.418):.027,z);
     this.oval(ground[0]+.236*a,ground[1],min(abs(a)*3.32,sprite.w*abs(a)*.518),.31*abs(d),this.c.map===2?'#44618c42':'#161b2752')
    }
    b.save();b.translate(xx,yy);
    if(isCar&&!c.menu){
     b.rotate(-rz*.71);b.transform(1,0,-ry*.61,1,-ry*1.34*a,-rx*d*.71);
     d=s*(sy*.61+sx*.39);
    }else if(rz)b.rotate(-rz);
    if(sx<0){b.scale(-1,1);a=-a}
    const args=[sprite.x*a,sprite.y*d,sprite.w*a,sprite.h*d];
    if(isCar&&c.menu){
     b.save();b.translate(0,.43*d);b.scale(1,-.81);b.globalAlpha=.17;b.drawImage(sprite.pic,...args);b.restore()
    }
    b.drawImage(sprite.pic,...args);
    if(isCar&&!c.menu&&phaseAt(this.p)>.05){
     b.globalAlpha=.32*phaseAt(this.p);b.fillStyle='#b7fdff';
     for(let j=0;j<13;j++)b.fillRect(-a*.954,(-1.12+j*.105)*d,a*1.91,d*.035);
    }
    b.restore()
   }else if(name==='shade'||name==='sparkFloor'){
    if(c.menu&&sx<1)continue;
    b.save();b.translate(xx,yy);b.scale(max(.001,s*sx*(c.menu?1.77:1)),max(.001,sz*s*(c.menu?.148:.36)));
    const fog=b.createRadialGradient(0,0,.24,0,0,1);
    fog.addColorStop(0,col);fog.addColorStop(.57,col+'bc');fog.addColorStop(1,col+'00');
    b.fillStyle=fog;b.fillRect(-1,-1,2,2);b.restore()
   }else if(name==='glow'){
    if(e<.5&&sx>=.75)continue;
    b.globalAlpha*=.64;this.oval(xx,yy,s*sx*.76,s*sy*.76,col,-rz)
   }else if(name==='dust'||name==='chip'){
    this.oval(xx,yy,s*sx,s*sy,col,-rz)
   }else if(name==='trail'){
    this.poly([this.point(x-sx,y,z),this.point(x+sx,y,z),this.point(x+sx*1.7,y,z-sz*.91),this.point(x-sx*1.7,y,z-sz*.91)],col)
   }else if(name==='halo'){
    b.strokeStyle=col;b.lineWidth=max(1.6,.049*s);b.beginPath();b.ellipse(xx,yy,sx*s,sz*s*.341,0,0,TAU);b.stroke()
   }
  }
  b.globalAlpha=1;this.items.length=0
 }
 render(c,p,course,fx){
  this.c=c;this.p=p;const b=this.b,w=this.w=this.canvas.width*(fullView()?1:.5),h=this.h=this.canvas.height;
  this.focal=h*c.proj[1]*.5;
  b.save();b.translate(fullView()?0:c.i*w,0);b.beginPath();b.rect(0,0,w,h);b.clip();this.sky();
  if(c.menu){
   this.phase=1;Graphics.prototype.showCar.call(this,c,p);
  }else{
   this.phase=0;placeLandscapes(this,c,p);this.queue();this.road();
   this.phase=1;
   if(c.exhibit)placeExhibit(this,c);
   else {placeObstacles(this,c,p,course);if(p.boss)placeGuardians(this,c,p);Graphics.prototype.raceCar.call(this,c,p);placeEffects(this,c,p,fx)}
  }
  this.queue();b.restore()
 }
}
