// Layered coat. Scatter fine, tapered guard hairs on the actual undercoat,
// interpolating its normals and pigmentation. More curvature at the mane.
function coat(g,first,w,h,random,count,len,comb){
 const {mixv,mad,mul,sub,cross,dot}=Studio;
 for(let k=0;k<count;k++){
  let u=random(0,w-.0001),v=random(.037,h-.039);
  let a=floor(u),b=floor(v),p=first+(b*(w+1)+a)*12;
  let m=p+12*(w+1);
  let v0=g.v,t=u-a,r=v-b;
  let interp=(j)=>lerp(lerp(v0[p+j],v0[p+j+12],t),lerp(v0[m+j],v0[m+j+12],t),r);
  const A=[interp(0),interp(1),interp(2)],N=unit([interp(3),interp(4),interp(5)]);
  let lay=comb(A,N,u/w,v/h);
  if(!lay)continue;
  let q=lay[3]??1;
  let D=lay.slice(0,3);
  D=unit(mad(D,N,-.92*dot(D,N)));
  let width=unit(cross(N,D));
  if(dot(width,width)<.001)continue;
  const length=len*random(.465,1.282)*q,half=length*random(.031,.094);
  let C=mul([interp(6),interp(7),interp(8)],random(.786,1.185));
  const lift=random(.171,.568);
  let root=mad(A,N,-.016*length),tip=mad(mad(mad(A,D,length),width,random(-.167,.167)*length),N,lift*length);
  let normal=unit(mad(N,D,-.234));
  const a0=g.point(mad(root,width,half),unit(mad(N,width,.231)),C,211,0,0);
  g.point(mad(root,width,-half),unit(mad(N,width,-.192)),C,211,1,0);
  g.point(tip,normal,shade(C,1.094),211,.5,1);
  g.i.push(a0,a0+1,a0+2)
 }
}
// Individual lobes, each with its own growth direction. In this model +Z is
// the back of the head. The muzzle projects forward from the same skull.
function vulpes(add){
 const {grid,ell,ring,rnd,tube,slab,sub,mixv,add:plus,mad,mul,wave}=Studio,R=rnd(10758);
 const top='#dd5414',rust='#bb390e',bark='#883214',may='#e55a12',ruby='#b42314',rim='#fd942a',saffron='#f6ab4e',snow='#fbebcd',milk='#fff8ed',tan='#eab382',smoke='#614135',black='#251816',dark='#0e0c0e',nose='#372627';
 const gold='#e2a345',bright='#ffcd61',honey='#ff8317',blood='#aa1725';
 let f=new Form(),base=0;
 function spl(g,s,path,c,k=212,n=14,m,opts={}){
  return tube(g,path.map(([x,...ps])=>[x*s,...ps]),c,k,n,m,opts)
 }
 const flute=(a,t)=>1.+(.035+.047*t)*sin(12*a+2*t)+.038*cos(23*a-4*t);
 function lock(g,s,path,c,k,thick=0,n=14,m=14){
  let start=g.v.length;
  spl(g,s,path,c,k,n,m,{flute});
  if(thick>0){
   const flow=path.map(([x,y,z])=>[x*s,y,z]);
   coat(g,start,n,m,R,thick,.176,(p,N,u,v)=>sub(wave(flow,v+.012),wave(flow,v-.012)))
  }
 }
 // The crest and cheek pigment are continuous across the eye sockets.
 function jawShape(y){
  return 1.723*(1.-.327*pow(max(0,-y),1.16)-.116*pow(max(0,y),1.571))
 }
 function front(x,y){
  let j=(y-.394)/1.565,u=x/jawShape(j),t=sqrt(max(.002,1-j*j-u*u));
  let muzzle=1.434*Math.exp(-sqScalar(x*1.591)-sqScalar((y+.381)*1.277))*smooth(1.8*t);
  let orbit=.152*Math.exp(-sqScalar((abs(x)-.741)*3.3)-sqScalar((y-.443)*5.172));
  return -.24-1.236*t-muzzle+orbit
 }
 function pigment(x,y,z){
  let a=abs(x),w=sin(7.37*x+cos(y*8.72))*.041,face=z<-.6;
  if(!face&&y<.086)return y<-.413?snow:tan;
  if(y<-.063+.314*max(0,a-.81)+w){
   if(a<.46&&y<-.634)return snow;
   if(a<.586&&z<-2.1)return y<-.244?snow:tan;
   return y<-.367?milk:snow
  }
  const line=y-(.213+.412*(a-.513));
  let darkStripe=a>.423&&a<1.336&&abs(line)<.115+.048*a&&face;
  if(darkStripe)return bark;
  if(a<.316+.091*y&&y>.66)return rust;
  return y>.514?top:may
 }
 base=f.v.length;
 grid(f,111,67,(u,v)=>{
  let a=TAU*u,b=(v-.5)*3.14,j=sin(b),x=cos(a)*cos(b)*jawShape(j),y=.394+j*1.565,z=sin(a)*cos(b);
  return [x,y,z>0?z*1.61-.24:front(x,y)]
 },(u,v,p)=>shade(pigment(...p),.788+.231*v+.074*cos(u*22)),210,true,true);
 coat(f,base,111,67,R,15941,.121,(p,n)=>{
  let [x,y,z]=p,s=x<0?-1:1,a=abs(x);
  if(abs(y-.357-.353*(a-.731))<.289&&a>.31&&a<1.237&&z<-.651)return;
  let j=smooth(y-.163);
  return [x*1.051,.04+j-.916*smooth(.561-y),.533+.44*j,z<-1.85?.276:.913+.921*smooth(a-.589)]
 });
 // Face furnishings.
 for(let s of S){
  for(let j=0;j<8;j++){
   let a=j/7,y=.632-1.344*a,r=.381+.113*sin(PI*a);
   let dx=1.931+.361*sin(PI*a),dy=y+.226-a*.628;
   lock(f,s,[[1.03,y+.087,-.677,.189],[1.348,y,-.581,r,.347],[1.744,y-.083,-.449,.304,.249],[dx,dy,-.302,.118,.114],[dx+.181,dy+.092,-.147,.006]],(u,v,p)=>shade(j<2?j===0?top:rust:j<4?snow:j<6?milk:tan,.89+.13*v),212,286,17,18)
  }
  for(let j=0;j<17;j++){
   let a=R(.1,.93),l=R(.81,1.22),y=.582-1.021*a;
   lock(f,s,[[1.12,y,-.921,.179],[1.471,y-.146,-.904,.164],[1.839*l,y-.267,-.653,.081],[2.088*l,y-R(.158,.538),-.316,.018]],(u,v)=>shade(j<3?rust:y>.269?rim:y>.098?tan:snow,.927+.113*v),212,68,9,9)
  }
  // Almond eye, two lids, growing eyebrow and black tear line.
  let centerX=.784,cy=.426;
  function line(a,bias){
   const x=.368+.854*a,y=.233+.396*a+(bias<0?.211:.229)*bias*pow(max(0,sin(PI*a)),.78);
   return [x,y,front(x,y)]
  }
  function band(d,cc,k,offset,r){
   const path=arrayOf(13,i=>{
    let t=i/12,[x,y]=line(t,d);y+=offset;
    return [x,y,front(x,y)-.116,r*(.072+.921*pow(max(.0001,sin(PI*t)),.417)),r*.779]
   });
   spl(f,s,path,cc,k,12,19)
  }
  // The iris is inlaid into a curved cornea. Both follow the slant of the lids.
  grid(f,38,18,(u,v)=>{
   let [x,y]=line(u,v*2-1);
   return [x*s,y,front(x,y)-.126-.182*pow(sin(PI*u)*sin(PI*v),.91)]
  },(u,v,p)=>dark,216,false,s===1);
  function irisPoint(dx,dy,relief=.019){
   let x=centerX+dx,y=cy+dy;
   let u=clamp((x-.368)/.854),lo=line(u,-1)[1],hi=line(u,1)[1],v=clamp((y-lo)/(hi-lo));
   y=clamp(y,lo,hi);
   let depth=front(x,y)-.126-.182*pow(sin(PI*u)*sin(PI*v),.91);
   return [x*s,y,depth-relief]
  }
  // Disc, slit and corneal reflections lie on the same convex surface.
  grid(f,84,13,(u,v)=>{
   let a=TAU*u,r=.207*(.0001+.9999*v);
   return irisPoint(r*cos(a),r*sin(a),.021+.014*(1.-v))
  },(u,v)=>{
   let a=TAU*u,brightness=.805-.214*sin(a)+.097*cos(a*37.)+.108*cos(a*71.);
   let c=v<.34?tan:v>.922?bark:v>.832?rim:honey;
   return shade(c,brightness);
  },217,true,s<0);
  grid(f,37,8,(u,v)=>{
   let a=TAU*u;
   return irisPoint(.064*v*cos(a),.193*v*sin(a),.047)
  },dark,216,true,s<0);
  for(let [dx,dy,d,polish] of [[-.056,.063,.033,'#ffffdc'],[.069,-.069,.014,'#ffdbaf']]){
   let p=irisPoint(dx*s,dy,.061);
   ell(f,...p,d,d*1.058,d*.541,polish,221,13,10);
  }
  band(-1,tan,213,-.064,.046);
  band(1,rust,212,.126,.106);
  band(1,black,215,.018,.061);band(-1,black,215,-.017,.031);
  lock(f,s,[[.316,.191,front(.316,.191)-.058,.026],[.332,.211,front(.332,.211)-.027,.059],[.403,.253,front(.403,.253)-.079,.067],[.617,.231,front(.617,.231)-.111,.031],[.862,.28,front(.862,.28)-.097,.011]],black,215);
  spl(f,s,[[1.052,.529,front(1.052,.529)-.115,.062],[1.224,.62,front(1.224,.62)-.124,.051],[1.358,.811,front(1.358,.811)-.114,.019],[1.392,.928,front(1.392,.928)-.024,.006]],black,215,11,14);
  const brow=[[.317,.602],[.593,.811],[.916,.991],[1.135,1.037],[1.178,1.12]].map(([x,y],i)=>[x,y,front(x,y)-.063,[.024,.122,.108,.075,.007][i]]);
  lock(f,s,brow,(u,v)=>shade(v>.769?rim:tan,.76+.176*v),213,371,18,22);
  const stripe=[[1.046,.15],[1.319,.232],[1.578,.4],[1.757,.529],[1.836,.714]].map(([x,y],i)=>[x,y,i>1?-.92:front(x,y)-.061,[.011,.058,.077,.044,.004][i]]);
  lock(f,s,stripe,ruby,212,72);
 }

 // Long muzzle, pads, folded nostrils and two ranks of whiskers.
 ell(f,0,-.623,-2.184,.616,.239,.436,black,215,29,19);
 base=f.v.length;
 ell(f,0,-.692,-2.386,.649,.312,.519,snow,213,32,20,(x,y,z)=>[x*(1.-.17*z),y+.331*x*x,z]);
 coat(f,base,32,20,R,1371,.068,([x,y,z])=>[x*1.8,-.27,.812]);
 for(let s of S){
  base=f.v.length;
  ell(f,.291*s,-.472,-2.382,.474,.304,.633,(u,v,p)=>shade(p[1]>-.317?tan:snow,.911+.11*v),213,34,23,null,.224*s,-.098,.026*s);
  coat(f,base,34,23,R,1818,.065,([x,y,z])=>[s,-.485,.61]);
  let mouth=[[.001,-.552,-2.971,.021],[.162,-.664,-2.971,.018],[.291,-.749,-2.887,.023],[.47,-.754,-2.731,.024],[.572,-.711,-2.611,.016],[.713,-.604,-2.299,.004]];
  spl(f,s,mouth,black,215,9,18);
  for(let k=0;k<3;k++)for(let j=0;j<4;j++){
   let w=.414+.072*j,h=-.369-.097*k-.01*j,depth=-2.916+.086*j+.029*k;
   ell(f,w*s,h,depth,.021,.019,.022,bark,215,8,5);
   if(j%2===0||k===1){
    let x=R(1.29,1.95)+w,yy=h+.423-.454*k+.072*j;
    spl(f,s,[[w,h,depth,.0087],[w+.311,h+.017*(j-k),depth-.044,.009],[x*.69,lerp(h,yy,.581)+.098,depth+.068,.006],[x,yy,depth+.446,.0033]],j===2?tan:milk,214,4,17)
   }
  }
 }
 ell(f,0,-.292,-2.838,.426,.264,.188,nose,218,46,24,(x,y,z)=>[x*(.881+.291*y),y-.174*sqScalar(x),z]);
 for(let s of S){
  ell(f,.202*s,-.294,-2.996,.114,.069,.039,dark,216,19,12,null,.233*s,.174,.368*s);
  spl(f,s,[[.068,-.344,-3.001,.009],[.111,-.289,-3.031,.027],[.226,-.241,-3.004,.021],[.313,-.251,-2.969,.006]],'#513e37',218,9,14)
 }
 tube(f,[[0,-.438,-2.979,.023],[0,-.513,-2.917,.024],[0,-.623,-2.949,.018]],black,215,8,9);
 // The outer ear is solid, with an inset concha, a raised helix and pale tufts.
 for(let s of S){
  const ear=new Form();
  function section(v){
   return wave([[0,.08,.079,.542],[.126,.479,-.084,.692],[.271,.882,-.071,.61],[.428,1.36,.046,.468],[.546,1.916,.181,.314],[.655,2.256,.271,.134],[.684,2.39,.323,.012]],v)
  }
  function earPoint(u,v){
   let [x,y,z,w]=section(v),a=TAU*u,h=cos(a),d=sin(a);
   let face=d<0?(.401-.46*(1.-h*h)):.586;
   return [s*(x+w*h),y+.215*h*w,z+.937*w*face*d+.166*w*h]
  }
  base=ear.v.length;
  grid(ear,48,33,earPoint,(u,v,p)=>{
   let side=cos(u*TAU),inside=sin(u*TAU)<0&&abs(side)<.736;
   if(v>.711)return black;
   if(inside)return abs(side)<.493?smoke:tan;
   return side<-.78?rust:top
  },210,true,s>0);
  coat(ear,base,48,33,R,3118,.123,([x,y,z])=>[s*.246,1.,.292]);
  for(let k of S){
   const loop=arrayOf(17,i=>{
    const v=i/16,w=section(v)[3],a=k===1?.937:.563;
    let [x,y,z]=earPoint(a,v);
    return [x,y,z-.062,Math.max(.004,w*.155)]
   });
   tube(ear,loop,(u,v)=>v>.738?black:k===1?bark:tan,213,13,29);
   for(let i=0;i<33;i++){
    let v=R(.058,.696),[x,y,z]=earPoint(k===1?.893:.607,v),w=section(v)[3]*k;
    let h=R(.179,.726);
    lock(ear,s,[[x*s,y,z-.062,.047],[x*s-w*.117,y+h*.44,z-.146,.052],[x*s-w*.261,y+h*.76,z-.151,.033],[x*s-w*.456,y+h,z-.137,.001]],v>.624?tan:i%2?snow:milk,213,21,6,6)
   }
  }
  add('guard1ear'+s,ear)
 }
 // Hand-beaten filigree, a suspended red amber stone and small solar rays.
 let frontY=1.245,Z=front(0,frontY);
 for(let s of S){
  const brooch=[[.018,.84],[.113,1.072],[.312,1.286],[.47,1.602],[.724,1.691],[1.077,1.683]].map(([x,y],i)=>[x,y,front(x,y)-.086,[.02,.042,.059,.051,.039,.013][i]]);
  spl(f,s,brooch,gold,219,10,17);
  spl(f,s,[[.102,1.457,Z+.018,.041],[.237,1.542,Z+.093,.034],[.323,1.724,Z+.36,.061],[.317,1.938,Z+.708,.006]],bright,219,12,13);
  for(let j=0;j<7;j++){
   let x=.256+j*.089,y=1.201+.407*sin(.424+j*.286);
   ell(f,x*s,y,front(x,y)-.136,.035,.044,.041,bright,219,9,5)
  }
 }
 function lozenge(m,x,y,z,w,h,dd,col,k){
  const L=[[x-w,y,0],[x-w*.72,y+h*.297,.085],[x,y+h,.231],[x+w*.72,y+h*.297,.085],[x+w,y,0],[x,y-h,-.155]];
  slab(m,L,z,dd,col,k,.196);
 }
 lozenge(f,0,1.353,Z-.254,.218,.418,.181,gold,219);
 lozenge(f,0,1.353,Z-.319,.164,.33,.098,blood,220);
 ell(f,0,1.37,Z-.368,.053,.129,.047,'#ff5b17',222,14,8);
 add('guard1head',f);
 // Full body crouching onto the forepaws.
 f=new Form();
 base=f.v.length;
 ell(f,0,-1.064,1.953,1.647,1.901,2.834,(u,v)=>v<.371?bark:rust,210,52,37,(x,y,z)=>[x*(1.+.102*z),y-.204*z,z]);
 coat(f,base,52,37,R,9247,.229,([x,y,z])=>[x*.41,-.834,.749]);
 ell(f,0,-1.28,.046,1.519,1.527,1.501,tan,213,39,28);
 for(let s of S){
  for(let j=0;j<17;j++){
   let d=j/16,a=d*1.681,u=sin(a),v=cos(a);
   let width=R(.197,.33),x=.12+u*1.087,y=-.948-.776*v;
   let q=x+.973*u;
   lock(f,s,[[x*.676,y+.428,-.678,width*1.422],[x,y,-.969,width*1.241],[x+.484*u,y-.397*v,-1.203+.387*u,width],[q,y-.73*v-.158,-1.1+.536*u,.123],[q+.13*u,y-.978*v-.231,-.973+.387*u,.009]],(a,b)=>shade(j>13?rust:j>11?tan:j%2?snow:milk,.609+.342*b+.062*cos(a*6.23)),213,421,14,14)
  }
  // Rear haunch, hock and toe pads.
  ell(f,1.391*s,-1.661,2.343,.762,1.257,1.791,rust,210,27,18,null,.23*s);
  ell(f,1.739*s,-2.946,1.927,.632,.41,1.01,smoke,214,22,16);
  const limb=new Form();
  base=limb.v.length;
  spl(limb,s,[[0,.244,.562,.646],[.277,-.186,.412,.693],[.498,-.792,.122,.482],[.462,-1.217,-.416,.344],[.456,-1.695,-.921,.366],[.578,-1.873,-1.291,.461]],(u,v)=>v<.34?rust:v<.49?bark:v<.728?smoke:black,210,23,25,{flute});
  coat(limb,base,23,25,R,2886,.142,([x,y,z])=>[.329*s,-.745,-.318]);
  for(let j=0;j<4;j++){
   let a=.226+.228*j,h=-1.872+.056*cos(j*1.871),d=-1.443-.166*sin(j*1.03);
   ell(limb,a*s,h,d,.191,.282,.432,black,214,18,12,null,(j-1.5)*s*.147);
   spl(limb,s,[[a,h+.05,d-.294,.067],[a,h+.02,d-.435,.057],[a,h-.079,d-.513,.011]],tan,218,9,6)
  }
  for(let j=0;j<3;j++)ring(limb,.472*s,-1.398-.089*j,-.651-.061*j,.361+(j%2)*.031,.033+j%2*.044,j%2?blood:gold,j%2?220:219,25,6,PI*.5+.589);
  add('guard1limb'+s,limb);
  for(let j=0;j<8;j++){
   let a=j*.134+.129;
   let x=1.874*sin(a),y=-1.68+.593*(1.-cos(a)),z=-1.342*cos(a);
   ell(f,x*s,y,z,.096,.093,.096,j%3?gold:bright,219,11,8);
   if(j%3===0)ell(f,x*s,y-.147,z,.092,.112,.091,blood,220,11,7)
  }
 }
 ring(f,0,-1.791,-1.464,.267,.049,gold,219,36,9);
 ell(f,0,-1.791,-1.472,.21,.216,.136,'#b6220b',220,24,16);
 ell(f,0,-1.752,-1.599,.071,.1,.061,'#ffaf41',222,11,7);
 add('guard1body',f);

 // Two mirrored plumes cover the nine instanced tails. A double curve
 // bends towards the viewer, tapering very quickly at the white tip.
 for(let s of S){
  const plume=new Form(),path=[[0,.004,.017,.417],[1.162,.104,.169,.621],[2.251,.165,.176,.751],[3.671,-.091,-.073,.808],[4.763,-.202,-.441,.749],[5.469,.177,-.82,.558],[6.183,.514,-1.293,.328],[6.551,.838,-1.384,.157],[6.716,1.359,-1.34,.007]];
  const color=(u,v)=>{
   let x=v+.024*sin(u*31)+.019*cos(u*93+v*5);
   return shade(x<.177?bark:x<.497?rust:x<.551?may:x<.619?rim:x<.679?tan:milk,.841+.086*sin(19*u+v)+.098*cos(49*u))
  };
  base=plume.v.length;
  spl(plume,s,path,color,227,38,47,{spin:.273,flute});
  coat(plume,base,38,47,R,4565,.314,(p,N,u,v)=>{
   let d=sub(wave(path,v+.037),wave(path,v-.037));return [s*d[0],d[1],d[2],.397+.61*sin(PI*v)]
  });
  for(let i=0;i<29;i++){
   let d=R(.276,.886),l=R(.097,.176),a=i*2.402;
   let knots=arrayOf(4,j=>{
    let v=d+j*l*.327,[x,y,z,r]=wave(path,v),w=[.671,.936,1.081,1.19][j]*r;
    return [x,y+w*cos(a),z+w*sin(a),[.147,.114,.068,.002][j]]
   });
   lock(plume,s,knots,(u,v)=>color(a/TAU,d+v*l),227,0,8,7)
  }
  add('guard1tail'+s,plume)
 }
 const mote=new Form();
 tube(mote,[[0,-.22,0,.073],[-.019,-.129,.014,.181],[.046,.057,.014,.132],[.114,.224,.016,.072],[.076,.493,0,.006]],(u,v)=>v<.47?'#ffd051':'#f13b0f',222,18,21,{flute});
 ell(mote,0,-.041,-.116,.069,.116,.084,'#fff69a',221,11,9);add('guard1flame',mote)
}
function foxPose(t,power,move,send){
 const tilt=.011-.118*move+.092*power+.032*cos(t*1.441);
 const yaw=.117*sin(t*1.941),roll=.067*cos(1.917*t);
 const M=axes(yaw,tilt,roll),p=[0,-.068-.194*power+.241*move,-.077-.961*move];
 send('head',...p,1,yaw,tilt,roll);
 send('body',0,0,0,1,0,.019*cos(t*2.3));
 for(let s of S){
  let ear=tx(M,...p,[1.012*s,1.012,-.441]);
  send('ear'+s,...ear,1,yaw+.047*cos(1.7*t+s),tilt+.041*sin(3.651*t),roll+s*(-.068-.211*power+.039*sin(t*3.48+s)));
  send('limb'+s,s*1.037,-1.123+.124*move,.174-.667*move,1,-s*.131,-.066*move,.108*s*power);
  for(let j=0;j<4;j++){
   let a=-.228+.428*j+.078*sin(t*1.683+1.441*j+s)+.132*power;
   let scale=1.027-.041*j;
   send('tail'+s,.769*s,-1.319+j*.049,2.024-.136*j,scale,s*(.042+.132*move+.079*power),.099*sin(t*1.48+j),s*a);
  }
  for(let j=0;j<3;j++){
   let a=j*1.747+s+t*2.083;
   send('flame',s*(3.618+j*.884+.327*cos(a)-move*1.76),-.821+.959*j+.741*sin(a),-1.348-.257*cos(t+s)-move*2.641,.424+.133*sin(a)+.218*power,0,.32*cos(a),s*.338*sin(a))
  }
 }
 send('tail1',0,-1.432,2.712,.862,.033,0,1.298+.074*sin(t*1.424))
}

