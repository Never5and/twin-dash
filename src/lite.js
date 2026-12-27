// Display fallback for WebViews without WebGL 2. The same scene generators,
// camera, distance course and control logic feed a perspective sprite renderer.
// Mesh views in DATA.atlas are produced by the offline test/bake.cjs tool.
class LiteGraphics{
 static async create(canvas,skies){
  const atlas={};
  await Promise.all(Object.entries(DATA.atlas).map(async([key,[x,y,w,h,src]])=>{
   let pic=new Image();pic.src=src;await pic.decode();atlas[key]={x,y,w,h,pic};
  }));
  return new LiteGraphics(canvas,skies,atlas);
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
  if(name==='sea'||name.startsWith('rail')||name.startsWith('road')||name.startsWith('ribbon'))return;
  if(scenery&&abs(x)>(z+12)*this.c.aspect*.82+23)return;
  if((name==='bossGate'||name==='qGate'||name==='arch'||name==='loop'||name==='streamers')&&z< -1.5)return;
  let key=name,isCar=name.startsWith('car');
  if(isCar)key='car'+this.p.car+this.p.paint+(this.c.menu?this.c.i:2);
  const sprite=this.atlas[key];
  if(!sprite&&!['shade','dust','sparkFloor','trail','halo','pad','warn','glow','chip'].includes(name))return;
  const depth=z+(name==='shade'?2.32:name==='glow'?.19:name==='halo'?-.39:name==='warn'?2.45:isCar?-1.91:0);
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
  const horizon=m===1?.842:m===3?.702:.738;
  if(c.menu){
   const span=clamp(c.aspect*(options.solo?1:2)/3.5,.77,1),sy=.506/horizon;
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
   let u=clamp(.37+c.aspect*.30,.45,.936),v=min(1.65,u*2.45/c.aspect);
   let sy=(c.horizon-horizon/v)*h;
   b.drawImage(im,(.5-u*.5+c.pan)*im.width,0,u*im.width,im.height,0,sy,w,h/v);
   if(sy>-.6){b.fillStyle=gradient(0,sy+2,'#225697','#2082df');b.fillRect(0,0,w,sy+1)}
   const y=h*c.horizon,top=['#62c7e5','#ffd49d','#e5f9ff','#cb87dd'][m],end=['#0099be','#e38674','#6f9cdb','#352172'][m];
   b.fillStyle=gradient(y,y+.45*h,top+'00',top,end);b.fillRect(0,y,w,h);
   if(m===0){
    b.fillStyle=gradient(.5*h,.79*h,'#56c5df00','#47d4dd','#1ab5cc');b.fillRect(0,.5*h,w,.5*h);
    for(let k=0;k<56;k++){
     let z=(hash(k*92+535)*60+60-(c.z%60))%60;
     let [x,y,s]=this.point((hash(948*k)*2-1)*32,-1.8,z);
     b.fillStyle=k%4===1?'#eefeffad':'#0fb3dba8';b.fillRect(x,y,s*(.7+sin(k+c.time)*.52),max(1,s*.048))
    }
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
  edge=['#dbf6ff','#cd3924','#eef7ff','#f044cf'][m],edge2=['#ff6752','#ffc96c','#67aaec','#43f4ff'][m],
  base=['#3a4860','#734e44','#42688c','#282653'][m],light=['#7e99b7','#cd8975','#8cc5ea','#6d579b'][m];
  let grad=b.createLinearGradient(0,h*.36,0,h);
  grad.addColorStop(0,light);grad.addColorStop(.38,base);grad.addColorStop(1,base);
  this.strip(-6.15,6.15,0,-7,103,grad,2.21);
  let near=-7-(c.z+6)%6;
  for(let side of S){
   const shift=side*LANE*.5;
   this.strip(5.22*side,5.38*side,.013,-7,102,ink);
   this.strip(5.52*side,6.21*side,.024,-7,102,edge);
   for(let x of [.83,2.85,4.43])this.strip((x-.16)*side,(x+.16)*side,0,-7,78,'#0f122212');
   for(let z=near;z<96;z+=6){
    if(z+5.03< -7)continue;
    this.strip(shift-.081,shift+.081,.024,max(-7,z+2.58),z+5.03,ink);
    if(z+3> -7)this.strip(5.52*side,6.21*side,.05,max(-7,z),z+3,edge2);
    if(z< -6.8)continue;
    const x=6.02*side;
    this.poly([this.point(x-.099,.05,z),this.point(x+.099,.05,z),this.point(x+.099,.672,z),this.point(x-.099,.672,z)],edge2)
   }
   for(let a of [0,.105]){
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
    if(name==='chevron'&&x>0)sx=-sx;
    let a=s*sx,d=s*sy;
    if(xx-abs(a)*(abs(sprite.x)+sprite.w)>this.w||xx+abs(a)*(abs(sprite.x)+sprite.w)<0)continue;
    b.save();b.translate(xx,yy);
    if(isCar&&!c.menu){
     b.rotate(-rz*.71);b.transform(1,0,-ry*.61,1,-ry*1.34*a,-rx*d*.71);
     d=s*(sy*.61+sx*.39);
    }else if(name==='chevron'){if(sx<0){b.scale(-1,1);a=-a}}
    else if(rz)b.rotate(-rz);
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
   this.phase=1;placeObstacles(this,c,p,course);if(p.boss)placeGuardians(this,c,p);Graphics.prototype.raceCar.call(this,c,p);placeEffects(this,c,p,fx)
  }
  this.queue();b.restore()
 }
}
