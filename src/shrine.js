// Each spray goes on the end of a real three-dimensional twig. Nearby
// specimens carry a second layer of single lobed leaves and fine petioles.
function mapleSpray(){
 const img=document.createElement('canvas');img.width=img.height=768;
 let b=img.getContext('2d'),r=Studio.rnd(5525);
 b.scale(768,768);b.lineJoin='round';b.lineCap='round';
 function twig(x,y,u,v,d){
  b.strokeStyle='#87432a';b.lineWidth=d;b.beginPath();b.moveTo(x,y);b.lineTo(u,v);b.stroke()
 }
 function leaf(x,y,rot,size){
  b.save();b.translate(x,y);b.rotate(rot);b.scale(size,size*r(.953,1.378));
  const grad=b.createLinearGradient(0,-1,0,.61),k=r(.392,1);
  grad.addColorStop(0,'rgb('+floor(255*k)+',223,199)');grad.addColorStop(.39,'rgb('+floor(240*k)+',151,149)');grad.addColorStop(1,'rgb(143,64,37)');
  b.beginPath();b.moveTo(0,.121);
  for(let j=-3;j<=3;j++){
   let a=j*.682,s=(1.-.15*abs(j))*r(.889,1.205);
   let pt=(u,h)=>[s*(sin(a)*u+cos(a)*h),s*(-cos(a)*u+sin(a)*h)];
   for(let [u,v]of [[.286,-.133],[.51,-.206],[.48,-.119],[.771,-.163],[.721,-.091],[1,0],[.701,.094],[.741,.15],[.47,.114],[.532,.21],[.29,.114]])b.lineTo(...pt(u,v))
  }
  b.closePath();b.fillStyle=grad;b.fill();
  b.strokeStyle='rgba(255,215,147,.49)';b.lineWidth=.009;
  for(let j=-2;j<=2;j++){let a=j*.682;b.beginPath();b.moveTo(0,.058);b.lineTo(.664*sin(a),-.664*cos(a));b.stroke()}
  b.restore()
 }
 twig(.5,1,.50,.084,.011);
 for(let j=0;j<6;j++)for(let side of S){
  let v=.784-.111*j,x=.5+side*r(.217,.392)*(1.-.105*j),y=v-r(.116,.24);
  twig(.5,v,x,y,.006);
  for(let n=1;n<6;n++){
   let px=lerp(.5,x,n/5),py=lerp(v,y,n/5),k=side*(n%2===0?1:-1),a=r(-.541,.761)+k*1.07;
   let u=px+.073*sin(a),w=py-.035*cos(a);
   twig(px,py,u,w,.002);
   leaf(clamp(u,.117,.886),clamp(w,.122,.828),a,r(.061,.136))
  }
 }
 leaf(.5,.138,0,.118);return img
}
function flameTree(seed,near=true){
 const {tube,add,mul,rnd,mad,cross}=Studio;
 let r=rnd(8117+seed*127),f=new Form(),bark='#74604e',branch='#563a27';
 const crown=[['#c84317','#ff9e26','#e3601c','#972b16'],['#eb8422','#f8be3e','#f05015','#ca4d19'],['#df3615','#ec570e','#cb3312','#9f2411']][seed%3];
 const bend=r(-1.07,1.34);
 tube(f,[[0,-.38,0,.567],[-.204,.51,.128,.352],[.045,2.2,.064,.256],[bend*.58,3.11,.06,.176],[bend,5.4,.381,.123],[bend+.371,6.57,.019,.041],[.09,7.73,0,.012]],bark,26,near?22:10,near?28:12,{flute:(a,t)=>1+.058*sin(a*7+t*3)+.092*cos(a*4-t)});
 if(near)for(let j=0;j<9;j++){
  let a=2.396*j;
  tube(f,[[.071,.935,0,.107],[.316*cos(a),.284,.345*sin(a),.205],[.79*cos(a),.055,.79*sin(a),.083],[1.24*cos(a),-.098,1.24*sin(a),.012]],bark,26,9,8)
 }
 function tuft(p,yaw,tilt,size,col,individual){
  const axesV=axes(yaw,tilt,r(-1.6,1.6)),w=size,h=w*r(.83,1.334);
  let pts=[],N=unit([r(-.6,.6),r(.28,.861),r(-.8,.8)]);
  for(let [x,y] of [[-.5,.5],[.5,.5],[.5,-.5],[-.5,-.5]])pts.push(tx(axesV,...p,[x*w,y*h,0]));
  let ns=pts.map((v,i)=>unit(mad(N,axesV[0],i===0||i===3?-.38:.38)));
  f.quad(pts,col,individual?83:95,null,ns)
 }
 for(let j=0;j<16;j++){
  let t=j/16,k=j*2.413+seed,h=1.55+4.736*t,l=r(2.561,5.391)*(1.-.49*t),D=[cos(k),0,sin(k)];
  let A=[(h-2)*bend*.265,h,.094],B=mad(A,D,l*.382);B[1]+=r(1.37,2.041);
  const C=mad(B,D,l*.581);C[1]+=r(.16,1.18);
  let end=mad(C,D,.638);end[1]+=.546;
  tube(f,[[...A,.173-.109*t],[...B,.121-.052*t],[...C,.055],[...end,.009]],bark,26,near?9:6,near?11:5);
  for(let q=0;q<7;q++){
   const a=k+(q%2?1:-1)*r(.529,1.806),w=r(.491,1.967),dir=[cos(a),r(.018,.714),sin(a)];
   const root=Studio.mixv(B,C,.128+q*.145),tip=mad(root,dir,w);
   const mid=mad(root,dir,w*.582);mid[1]+=r(.014,.372);
   tube(f,[[...root,.042],[...mid,.038],[...tip,.0041]],branch,26,near?6:4,near?4:2);
   for(let h=0;h<(near?5:3);h++){
    let b=a+h*2.416,d=r(.236,.931),p=mad(tip,[cos(b),r(-.7,.66),sin(b)],d);
    if(near)f.beam(tip,p,.013,.0029,branch,26,4,false);
    let tint=shade(crown[floor(r(0,4))],r(.63,1.18)+t*.124);
    tuft(p,r(-PI,PI),r(-1.44,.8),r(1.055,1.934)*(near?1.:1.261),tint);
    if(near)for(let l=0;l<4;l++){
     let e=add(p,[r(-.462,.462),r(-.584,.43),r(-.514,.514)]);
     tuft(e,b+l*1.49,r(-1.191,.624),r(.129,.374),shade(crown[l],r(.882,1.18)),true)
    }
   }
  }
 }
 return f
}
function makeShrine(g){
 const {lathe,tube,ell,ring,grid,slab,rnd}=Studio;
 const red='#ac3617',lac='#7b2915',cap='#29282a',stud='#b58438',twine='#cfac67',stone='#a49c88';
 for(let k=0;k<3;k++){
  g.register('maple'+k,flameTree(k),{radius:7});
  g.register('ridge'+k,flameTree(k,false),{radius:7,reflection:false,shadows:false,distant:true})
 }
 let f=new Form();
 for(let d of S){
  const x=6.54*d;
  lathe(f,x,0,0,[[0,.625],[.22,.645],[.39,.599],[.485,.453],[.507,.498,cap,91],[.623,.458,stud,91],[1.242,.428,cap,91],[1.294,.414,stud,91],[1.329,.373,lac,89],[6.863,.319,red,89],[6.902,.429,stud,91],[7.064,.435,cap,91],[7.18,.547,cap,91]],stone,84,30);
  for(let j=0;j<3;j++){
   f.box(x,5.409+j*.243,0,.731+.268*j,.171,.813,red,89);
   f.box(x,5.489+j*.246,0,.713+.28*j,.023,.872,stud,91)
  }
  for(let j=0;j<8;j++)f.ball(x+.408*cos(j*PI/4),1.214,.408*sin(j*PI/4),.041,.041,.041,stud,91,10,6)
 }
 for(let side of S){
  for(let [y,w,h,d,col,k]of [[7.05,8.711,.471,.841,red,89],[7.291,8.839,.041,.941,stud,91],[7.47,9.054,.289,1.034,cap,91],[7.626,9.071,.052,1.111,'#55504b',91]]){
   const points=t=>[w*t*side,y+.659*t**4,0];
   for(let j=0;j<24;j++){
    let a=points(j/24),b=points((j+1)/24);
    f.box((a[0]+b[0])/2,(a[1]+b[1])/2-.01,0,Math.hypot(b[0]-a[0],b[1]-a[1])+.034,h,d,col,k,Math.atan((b[1]-a[1])/(b[0]-a[0])))
   }
  }
  f.box(7.964*side,5.842,0,.16,.308,.475,cap,91);
  f.box(6.49*side,5.815,-.432,.781,.217,.142,lac,89)
 }
 f.box(0,5.828,0,16,.406,.39,red,89).box(0,5.873,-.205,15.99,.046,.024,'#d15621',89);
 f.box(0,6.337,0,.74,1.08,.473,lac,89);
 f.panel(0,6.354,-.364,1.215,1.497,.237,.086,stud,91);
 f.panel(0,6.354,-.514,1.035,1.321,.072,.032,'#171c20',91);
 ring(f,0,6.383,-.574,.359,.022,stud,91,48,8);
 for(let j=0;j<6;j++){
  let a=j*TAU/6;ell(f,.153*cos(a),6.383+.153*sin(a),-.591,.069,.147,.022,'#e4b962',91,14,8,null,0,0,a-PI/2)
 }
 const rope=u=>[u*6.43,4.933+.607*u*u,-.23];
 for(let i=0;i<3;i++){
  const points=arrayOf(125,j=>{let a=j*.663+i*TAU/3,p=rope(j/62-1);return [p[0],p[1]+.038*cos(a),p[2]+.038*sin(a),.047]});
  tube(f,points,twine,89,7,141)
 }
 for(let i=-7;i<=7;i++){
  let [x,y,z]=rope(i*.122);
  if(i%2===0){
   for(let j=-4;j<=4;j++)f.beam([x+j*.006,y,z],[x+.026*j,y-.341-.017*cos(j),z-.086],.014,.009,twine,89,5);
   f.post(x,y-.151,z,.093,.065,.053,'#cf9942',91,8)
  }else{
   for(let j=0;j<4;j++)f.box(x+.082*(j%2),y-.135-j*.123,z,.152,.23,.009,'#fff3d6',20,j%2?.801:-.187,.17)
  }
 }
 g.register('torii',f,{radius:9});
 f=new Form();
 f.beam([0,.355,0],[0,1.233,0],.017,.019,'#48302a',89);
 ell(f,0,0,0,.273,.418,.267,'#da4f19',87,40,39,(x,y,z)=>{let t=1.+.018*cos(y*56);return [x*t,y,z*t]});
 for(let j=-7;j<=7;j++)ring(f,0,j*.047,0,.271*sqrt(1-sqScalar(j*.047/.419)),.008,'#843c1e',89,27,5,PI/2);
 for(let h of S)f.post(0,h*.395-.029,0,.069,.153,.152,cap,91,18);
 f.post(0,-.577,0,.17,.053,.014,'#bb2106',89,8);
 g.register('paperLamp',f,{radius:1});
 f=new Form();
 f.beam([0,.355,0],[0,1.233,0],.019,.021,'#48302a',89,4);
 ell(f,0,0,0,.273,.418,.267,'#c74918',87,10,8);
 for(let h of S)f.post(0,h*.395-.029,0,.069,.153,.152,cap,91,7);
 f.post(0,-.577,0,.17,.053,.014,'#bb2106',89,5);
 g.register('smallLamp',f,{radius:1});
 f=new Form();
 lathe(f,0,0,0,[[0,.422],[.143,.424],[.248,.352],[.338,.241],[.506,.161],[1.213,.14],[1.267,.351],[1.412,.412],[1.47,.266],[1.98,.266,'#ffd993',88],[2.039,.329],[2.159,.566],[2.201,.595],[2.319,.343],[2.482,.128],[2.574,.095],[2.694,.03]],stone,84,8);
 for(let i=0;i<8;i++)f.post(.282*sin(i*PI/4),1.432,.282*cos(i*PI/4),.619,.046,.046,cap,91,6);
 f.ball(0,2.624,0,.108,.142,.108,stone,84);
 g.register('gardenLight',f);
 f=new Form();
 for(let level=0;level<4;level++){
  let y=level*3.46,s=1-.139*level,W=4.13*s;
  f.box(0,y+1.423,0,W*1.68,2.746,W*1.68,'#562b1d',89);
  for(let side=0;side<4;side++){
   let wall=new Form();
   wall.box(0,y+.174,W*.909,2.09*W,.342,1.631,red,89);
   wall.box(0,y+.91,W*1.05,W*2.05,.085,.077,stud,91);
   for(let j=-8;j<=8;j++)wall.box(j*W*.124,y+.573,W*1.05,.086,.71,.07,red,89);
   wall.box(0,y+1.561,W*.852,1.53*W,1.964,.111,'#ffddac',54);
   for(let j=-12;j<=12;j++){
    let post=j%4===0;
    wall.box(j*W*.069,y+1.598,W*.872,post?.122:.034,2.709,.149,post?lac:cap,89)
   }
   for(let j=0;j<5;j++)wall.box(0,y+.7+.45*j,W*.872,W*1.659,.041,.184,cap,89);
   const point=(u,v)=>{let a=u*2-1;return [a*W*(1.339-.8*v),y+2.713+1.5*v*v+.834*(a**6)*(1.-v),W*(1.339-.8*v)]};
   grid(wall,38,13,point,cap,30,false);
   for(let j=0;j<=34;j++){
    let u=j/34,arr=arrayOf(5,i=>[...point(u,i/4),j%34===0?.134:.032]);
    tube(wall,arr,j%34===0?stud:'#625947',91,5,6);
    wall.ball(...point(u,0),.071,.067,.062,stud,2,6,3)
   }
   f.add(wall,0,0,0,1,side*PI/2)
  }
 }
 lathe(f,0,14.487,0,[[0,.869],[.556,.447],[1.133,.28],[3.635,.066],[4.24,.004]],stud,91,20);
 for(let i=0;i<8;i++)ring(f,0,15.897+.24*i,0,.588-i*.044,.059,stud,91,22,6,PI*.5);
 g.register('temple',f,{radius:10,distant:true,shadows:false});
 f=new Form();
 let R=rnd(348);
 for(let j=0;j<73;j++){
  let x=R(-.957,.998),z=R(-2.73,2.769),size=R(.075,.224),a=R(0,TAU);
  let pts=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[x+size*(u*cos(a)-v*sin(a)),.012+R(-.004,.013),z+size*(v*cos(a)+u*sin(a))]);
  f.quad(pts,shade(j%2?'#e17024':'#bf4316',R(.599,1.25)),83)
 }
 g.register('leafbed',f,{shadows:false,reflection:false,family:'detail'});
}
function sqScalar(x){return x*x}

function mapleView(g,c,put,line,light,rock){
 let t=c.time,hi=g.tier>0;
 line(108,39,(j,z,a,b)=>{
  let s=j%2?1:-1;
  put('temple',s*17.98,bankAt(c,s,16.23,z)+.072,z,-s*.73,1.118+b*.143)
 },127,-18);
 line(66,21,(j,z,a,b)=>{
  // Keep the close arena clear so the lintel cannot pass through the fox.
  if((c.arena||c.exhibit)&&z<21.5)return;
  put('torii',0,.038,z);
  for(let s of S)for(let i=0;i<3;i++){
   let y=4.691,z0=z-i*5.2;
   put('box',5.66*s,5.087,z0,0,.038,.487,.038,0,0,'#403c31');
   if(i>0){
    put('box',6.458*s,2.662,z0,0,.133,5.424,.133,0,0,'#622912');
    put('box',6.149*s,5.264,z0,0,1.325,.129,.139,0,0,'#502416');
    put('box',6.25*s,4.996,z0,0,.083,.738,.074,0,.713*s,'#62291a');
   }
   put('paperLamp',s*5.66,y,z0,0,1.12,1.12,1.12,0,.096*sin(t*1.75+i+s));
   light(s*5.66,y,z0-.27,1.61,'#fd7b15',.239)
  }
 });
 line(12,4,(j,z,a,b)=>{
  for(let s of S){
   let f=hash(j*743+s*11),k=Math.abs(j+(s>0?1:0))%3;
   let x=9.28+2.456*f,scale=.85+.39*a;
   let d=z+c.z+2.4*s,templeIndex=Math.round((d-39)/108),gap=d-(templeIndex*108+39);
   if((s!==(templeIndex%2?1:-1)||gap>6||gap< -22)&&Math.abs(j+4*s)%9!==2){
    put((hi&&z<31||g.lite?'maple':'ridge')+k,x*s,bankAt(c,s,x,z+2.4*s)-.102,z+2.4*s,5.751*f,scale,scale*(1.013+.553*b),scale);
    if(hi&&z<89)put('ridge'+((k+1)%3),s*(x+7.68),bankAt(c,s,x+7.68,z-4.8*s)-.46,z-4.8*s,4.44*f,1.917,2.093+f*.779,1.62)
   }
   put('gardenLight',s*6.927,.117,z-.761*s,0,1.09);
   light(s*6.927,1.968,z-.761*s-.326,1.18,'#ffc86b',.256);
   rock(s,9.214+a,bankAt(c,s,9.214+a,z+3.059*s)-.639,z+3.059*s,1.84+f,.5+.68*a,b*7,j+s);
   if(z<84)put('shrub2',s*(7.23+f),bankAt(c,s,7.23+f,z+1.89*s)-.014,z+1.89*s,a*6,1.61+.63*a);
   if(hi&&z<77){
    let rx=14+3*a;
    rock(s,rx,bankAt(c,s,rx,z-4)-1.6,z-4,3.753+f,.435+b*.389,a*7,j-1);
    for(let i=0;i<6;i++){
     let u=hash(j*513+i*3+s),v=hash(j+i*5718-s);
     let px=9.736+u*6.671,pz=z+1.91*i-5.818;
     put(i%2?'shrub2':'fern0',px*s,bankAt(c,s,px,pz)-.166,pz,6*v,2.159+1.931*u,1.833+v,1.79+1.17*u,0,0,'#9cc78b')
    }
   }
   if(hi&&z<56){
    put('leafbed',s*5.611,.015,z);
    put('leafbed',s*5.248,.024,z+5.75);
    for(let k=0;k<5;k++){
     let v=hash(421*j+6*k);
     put(k%2?'fern0':'fern2',s*(6.93+1.293*v),bankAt(c,s,6.93+1.293*v,z+k*2.469-4.986)-.061,z+k*2.469-4.986,5.6*v,1.69+v)
    }
   }
  }
 });
 line(7.86,2,(j,z,a,b)=>{
  for(let s of S){
   put('paperLamp',s*6.077,2.779,z,0,1,1,1,0,.107*sin(t*1.09+a*4.));
   put('box',6.25*s,2.027,z,0,.086,3.23,.086,0,0,'#55261b');
   put('box',6.106*s,3.463,z,0,.544,.089,.086,0,0,'#71361a');
   light(s*6.077,2.779,z-.31,1.244,'#ff8834',.151)
  }
 },102)
}

