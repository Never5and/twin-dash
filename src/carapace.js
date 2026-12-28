// King crab. The ridges, tubercles, tooth sockets and shell lips grow
// around the parametric carapace rather than a sphere or a painted quad.
function carapace(add){
 const {grid,tube,ell,ring,rnd,mad,sub,mul,mixv,cross}=Studio,R=rnd(720069);
 const shell='#c54114',dorsal='#e34d18',vermilion='#e3531b',rim='#ec722c',rose='#b72714',wine='#831b12',crevice='#3d1b17',under='#f5bb72',ivory='#ffe1ae',tooth='#533327',amber='#ff9f17';
 let f=new Form();
 const strand=(g,side,ar,c,k=201,around=17,steps,extra={})=>tube(g,ar.map(([x,...other])=>[x*side,...other]),c,k,around,steps,extra);
 const flute=(a,t)=>1+.038*cos(a*6+.507*t)+.022*sin(5.291*t+9*a);
 function spur(g,o,dir,r,h,base=shell,col=under,n=9,sharp=false){
  let p=unit(dir),q=mad(o,p,h),m=mixv(o,q,.56);m[2]+=r*.113;
  const start=mad(o,p,-r*.527);
  tube(g,[[...start,r*.52],[...o,r],[...m,r*.537],[...q,r*.012]],(u,v)=>shade(v>.63?col:base,.868+v*.165+.065*sin(u*TAU*5)),sharp?209:202,n,sharp?8:5,{flute:(a,j)=>1+.097*cos(a*5+j)})
 }
 function spots(g,count,gen){
  for(let i=0;i<count;i++){
   let [x,y,z,r,cc]=gen(i);
   ell(g,x,y,z,r,r*R(.81,1.174),r*.843,cc||rim,202,8,5)
  }
 }
 function carap(u,v){
  let az=u*TAU,pol=(v-.5)*3.139;
  let x=cos(az)*cos(pol),z=sin(az)*cos(pol),y=sin(pol);
  const fold=1.+.043*cos(az*10.923+.29*sin(az*6))*Math.max(.04,y)*cos(pol)+.014*cos(az*26.)*cos(pol)**3;
  return [x*3.119*(1.-.272*z-.08*z*z)*fold,.085+1.714*y*(1.-.236*z*z)*fold+.19*z+(z<0?.226*z:0),2.233*z*fold]
 }
 grid(f,124,61,carap,(u,v,p)=>{
  let a=TAU*u;
  let col= v<.43?wine:v<.482?rose:v<.51?rim:v>.792?vermilion:shell;
  return shade(col,.688+.369*v+.135*cos(13*a+.17*cos(v*10))+.073*sin(v*5.+a*23))
 },200,true,true);
 // Reinforced rim, paired cheek shields and segmented plastron.
 for(let j=0;j<3;j++){
  const z=.46+.043*j;
  let ar=arrayOf(63,i=>[...carap(i/62,z),[.162,.153,.107][j]]);
  tube(f,ar,[wine,under,rim][j],j===1?205:200,10,144,{ref:[0,1,0],flute})
 }
 for(let j=0;j<6;j++){
  let y=-.579-.217*j,z=-.86+.181*j;
  let w=2.45-.211*j,d=1.41-.092*j;
  ell(f,0,y,z,w,.651-j*.042,d,(u,v)=>shade(v>.67?shell:v>.49?rim:under,.617+.383*cos(TAU*(v-.442))),205,43,17,(x,y,z)=>[x*(1.-.05*z),y,z-.051*cos(9*x)]);
  for(let s of S)strand(f,s,[[.36,y-.322,z-d+.016,.061],[w*.441,y-.336,z-d*.887,.126],[w*.79,y-.197,z-d*.535,.163],[w*.973,y-.026,z-.11,.043]],j%2?rose:rim,205,11,13)
 }
 for(let side of S){
  const s=side;
  // Scalloped plates at the lateral teeth and the raised cephalic ridges.
  for(let j=0;j<10;j++){
   let a=-1.139+j*.22,v=.593+.039*cos(3.1*a);
   let p=carap(a/TAU,v);p[0]*=s;
   let r=.224+.126*cos(j*.317);
   ell(f,...p,.195+r*.642,r*.692,r*.963,j%3?vermilion:shell,202,15,8,null,-a*s,.16,.114*s);
   let d=[s*(cos(a)+.36),.816+.392*sin(1.324*j),sin(a)-.17];
   spur(f,p,d,r*.711,.415+.642*r+.135*sin(2.412*j),vermilion,j%3?rim:ivory,11,true)
  }
  for(let j=0;j<5;j++){
   let a=-1.231+j*.35;
   let p=carap(a/TAU,.734);p[0]*=s;
   ell(f,...p,.239,.186,.302,rim,200,14,8);
   spur(f,p,[s*cos(a)*.58,1.241,sin(a)*.41],.183,.493+.211*cos(a*2.71),dorsal,under,11,true)
  }
  for(let j=0;j<3;j++){
   let a=-1.431+j*.727;
   strand(f,s,arrayOf(10,i=>{
    let v=.551+i*.044,pt=carap((a+.146*sin(i*.394))/TAU,v);
    return [...pt,(.069+.028*j)*sin(.24+i*.264)]
   }),j===0?rim:rose,200,11,20)
  }
 }
 // Growths on the upper shell follow its curvature and bridge the bigger ridges.
 spots(f,271,()=>{
  let a=R(.27,.93),v=R(.521,.939),p=carap(a,v),r=R(.022,.091)*R(.867,1.271);
  return [...p,r,R()<.13?under:R()<.36?wine:rim]
 });
 ell(f,0,-.601,-2.083,1.207,.681,.446,crevice,203,39,24);
 ell(f,0,-.452,-2.339,.873,.412,.263,'#201617',203,27,15);
 for(let s of S){
  // Paired compound eyes. The translucent orbit is independently articulated.
  ell(f,1.245*s,.383,-1.962,.786,.498,.369,wine,203,32,17,null,s*.071,0,s*.34);
  strand(f,s,[[.391,.426,-2.248,.152],[.797,.453,-2.237,.218],[1.393,.557,-2.064,.181],[1.794,.726,-1.742,.123],[1.993,1.018,-1.579,.031]],rim,201,16,19);
  let stalk=new Form();
  strand(stalk,s,[[0,-.18,.096,.391],[.012,.175,.009,.326],[.066,.341,-.052,.236],[.126,.567,-.174,.337],[.158,.739,-.189,.387]],(u,v)=>v<.68?shade(rim,.591+.391*v):wine,201,26,17,{flute});
  ell(stalk,s*.157,.783,-.183,.377,.451,.391,'#16171c',204,36,24);
  ring(stalk,s*.168,.784,-.495,.182,.032,amber,207,36,7,0,-.043*s,.0,.198);
  ell(stalk,s*.169,.782,-.546,.169,.196,.066,'#100f0e',204,28,15);
  ell(stalk,s*.16-.093,.873,-.596,.045,.051,.019,'#fff2cc',208,12,9);
  ell(stalk,s*.16+.074,.756,-.612,.017,.023,.016,'#abdcff',208,9,7);
  for(let j=0;j<4;j++){
   let a=.238+j*.710;
   spur(stalk,[s*(.124+.346*cos(a)),.58,-.157+.34*sin(a)],[s*cos(a),.55,sin(a)],.08,.158,wine,rim)
  }
  add('guard0eye'+s,stalk);
  // Front teeth, folded maxillipeds, and long probing antennae.
  for(let j=0;j<5;j++){
   let x=.178+j*.356,y=.467+j*.117,z=-1.96+j*.066;
   if(j<2)spur(f,[x*s,y+.214,z+.083],[.431*s,1.08,-.832],.191,.436+(.31-j*.19),shell,rim,15,true);
   let X=.236+j*.394,Z=-2.327+.091*j;
   strand(f,s,[[X+.886,-.19,Z+.703,.193],[X+.446,-.263,Z+.33,.277],[X+.12,-.234,Z+.042,.156],[X,-.036,Z-.026,.048]],j%2?rim:rose,201,15,18);
   if(j<3)spur(f,[s*(.202+j*.224),-.219,-2.543+j*.057],[s*-.22,-1,-.56],.108,.292-j*.024,under,ivory,11,true)
  }
  strand(f,s,[[2.184,-.575,-1.227,.254],[1.621,-.929,-1.607,.252],[.994,-1.116,-2.136,.227],[.588,-1.016,-2.58,.146],[.421,-.754,-2.681,.087],[.391,-.416,-2.758,.025]],(u,v)=>v>.79?tooth:v>.731?under:rim,205,15,20,{flute});
  strand(f,s,[[1.323,-.967,-1.924,.149],[1.034,-.973,-2.386,.179],[.831,-.833,-2.609,.117],[.629,-.579,-2.641,.021]],under,205,14,16);
  strand(f,s,[[.152,.018,-2.244,.102],[.363,.169,-2.533,.094],[.699,.22,-2.737,.058],[1.319,.382,-2.939,.034],[2.213,.712,-2.884,.018],[2.809,1.42,-2.491,.003]],(u,v)=>v>.4?under:vermilion,201,9,38);
  strand(f,s,[[.293,-.131,-2.452,.065],[.316,.266,-2.81,.046],[.57,.745,-2.981,.027],[.753,1.623,-2.733,.012],[1.128,2.172,-2.279,.006]],rim,201,8,25);
  // Deep sockets where the two large arms originate.
  ell(f,2.459*s,-.514,-.786,.702,.681,.793,wine,203,23,15);
  strand(f,s,[[1.978,-.534,-.148,.368],[2.771,-.867,-.364,.548],[3.211,-1.178,-.553,.613],[3.57,-1.133,-.687,.495],[3.973,-.858,-1.02,.421]],(u,v)=>v<.52?shell:rim,200,20,22,{flute});
  for(let j=0;j<6;j++)spur(f,[s*(2.674+j*.188),-1.32-sin(j*.578)*.224,-.851-.045*j],[s*.431,-1,-.229],.127,.382-.027*j,rim,ivory);
  ell(f,s*.51,.024,-2.26,.434,.236,.364,rose,202,22,11);
  for(let j=0;j<9;j++)ell(f,(.122+.082*j)*s,-1.173+.042*j,-2.173+.018*j,.084,.114,.067,j%2?under:ivory,205,9,6)
 }
 ell(f,0,.132,-2.251,.422,.239,.298,vermilion,200,24,14);
 spur(f,[0,.202,-2.423],[0,.947,-1],.16,.373,dorsal,rim,12,true);
 add('guard0body',f);

 for(let s of S){
  // One segmented leg per side is instanced four times with offset gait.
  let leg=new Form();
  strand(leg,s,[[0,0,0,.417],[.688,.096,.036,.36],[1.618,.724,.106,.416],[2.803,1.472,.184,.287],[3.246,1.568,.047,.215]],(u,v)=>v<.287?wine:v<.331?under:shell,200,17,24,{flute});
  ell(leg,3.198*s,1.472,.034,.397,.37,.332,rim,200,18,12);
  strand(leg,s,[[3.162,1.481,.036,.241],[3.374,1.428,-.025,.27],[3.744,.294,-.181,.293],[4.141,-.844,-.361,.199],[4.277,-1.273,-.432,.142]],(u,v,p)=>v<.152?wine:v<.25?rim:p[2]>-.32?shell:vermilion,200,16,20,{flute});
  ell(leg,4.239*s,-1.233,-.416,.202,.199,.171,wine,203,14,10);
  strand(leg,s,[[4.194,-1.123,-.406,.138],[4.399,-1.484,-.476,.17],[4.537,-2.112,-.58,.125],[4.528,-2.721,-.733,.088],[4.37,-3.033,-.861,.012]],(u,v)=>v<.34?rim:v>.699?tooth:under,205,12,16,{flute});
  for(let i=0;i<7;i++){
   let t=i/6;
   spur(leg,[s*(1.126+1.941*t),.837+1.033*t,.063],[s*.461,1,-.13],.073+.045*t,.187+.182*t,shell,rim,8);
   spur(leg,[s*(3.397+t*.851),1.451-2.484*t,-.121-.34*t],[s,-.337,-.676],.091-.032*t,.23-.145*t,rim,under,7)
  }
  add('guard0leg'+s,leg);
  const palm=new Form(),thumb=new Form();
  function pigment(u,v,a){
   let c=v<.077?crevice:v>.9?tooth:v>.842?wine:v>.811?rim:shell;
   return shade(c,.689+.353*max(0,-a[2])+.124*sin(u*6.28*6.))
  }
  strand(palm,s,[[-.96,-1.048,.524,.298],[-.67,-.814,.219,.644,.607],[-.128,-.53,.082,.897,.831],[.231,.004,.002,1.074,.921],[.877,.731,-.034,.698,.677],[1.175,1.456,-.067,.472,.477],[1.098,1.983,-.021,.332,.266],[.908,2.445,.022,.212,.177],[.597,2.843,.033,.095],[.247,3.026,.042,.012]],pigment,200,47,62,{flute});
  ell(palm,-.299*s,.371,-.041,.673,.661,.716,shell,200,28,17);
  // Pale lower margin and a raised unsmoothed crest on the back of the wrist.
  for(let i=0;i<3;i++){
   let d=i*.112;
   strand(palm,s,[[-.854,-1.181+d,.149,.051],[-.26,-1.238+d,-.359-d,.097],[.696,-.877+d,-.526-d,.122],[1.251,-.131+d,-.473-d,.118],[1.656,.987,-.251-d,.083],[1.565,1.547,-.178-d,.039],[1.397,1.944,-.057,.007]],i===1?under:i?rim:rose,i===0?202:205,12,26)
  }
  // Tooth row faces the movable finger and ends in a dark calcified hook.
  for(let i=0;i<8;i++){
   let k=i/7,dx=.226+.524*sin(k*2.63),yy=.887+1.817*k,r=.166-.059*k;
   ell(palm,dx*s,yy,-.054,r*1.27,r*.94,r*1.21,tooth,203,12,9);
   spur(palm,[dx*s,yy+.044,-.077],[-s,.319,-.033],r,.274-.101*k,under,ivory,9,true);
   let x=1.194+.376*sin(k*3.17),y=-.223+2.143*k;
   spur(palm,[x*s,y,.03],[s,.067+.603*k,.052],.167-.081*k,.342-.122*k,shell,rim,12,true)
  }
  for(let j=0;j<92;j++){
   let u=j/92,v=(u*2.418*92)%(2*PI);
   let y=.007+.963*cos(v)*sqrt(u),x=.182+sin(v)*sqrt(u)*1.055;
   let z=-.82*sqrt(1.085-u)-.027;
   const radius=R(.026,.119),col=u>.66?rim:shell;
   if(j%8===0)spur(palm,[x*s,y,z],[x*.26,.21,-1],radius,.067+radius*1.47,col,under,8);
   else ell(palm,x*s,y,z,radius,radius,radius*.878,col,202,8,5);
   if(j%21===0){
    ring(palm,x*s,y,z-radius*.878,radius*.81,radius*.302,under,205,14,5);
    ell(palm,x*s,y,z-radius*.872,radius*.57,radius*.62,.017,crevice,203,10,6)
   }
  }
  for(let j=0;j<13;j++){
   let u=j/12;
   ell(palm,(.612+u*.529)*s,.478+1.511*u,-.685+.439*u*u,.077,.171,.063,j%3?rim:under,205,9,6)
  }
  ell(palm,-.522*s,.417,-.411,.349,.366,.286,wine,203,22,13);
  ell(palm,-.522*s,.417,-.483,.279,.283,.279,rim,200,22,14);
  // Jaw local origin matches the pivot of the hand. The hinge transforms
  // into world space each frame so even full extension leaves no gap.
  strand(thumb,s,[[.027,-.264,.008,.147],[-.055,.002,.041,.418,.566],[-.196,.312,.012,.458,.517],[-.308,.743,-.018,.337,.439],[-.342,1.262,-.051,.232,.282],[-.221,1.873,-.068,.143,.128],[.021,2.254,-.009,.014]],(u,v,p)=>v>.802?tooth:v>.729?wine:v>.658?rim:v<.237?rose:shell,200,26,35,{flute});
  for(let j=0;j<7;j++){
   let k=j/6,yy=.391+1.49*k,xx=.168-.311*sin(2.78*k);
   spur(thumb,[xx*s,yy,-.052],[s,.224,-.101],.147-k*.046,.254-k*.073,under,ivory,10,true);
   if(j<4)spur(thumb,[-.601*s,yy,-.038],[-s,.53,.065],.138-k*.08,.283-.149*k,dorsal,rim)
  }
  for(let j=0;j<26;j++){
   let k=R(.029,1.42);
   ell(thumb,(-.171-.149*k+R(-.143,.096))*s,k,-.451+.123*k*k,.059,.066,.052,vermilion,202,8,6)
  }
  add('guard0palm'+s,palm);
  add('guard0tip'+s,thumb)
 }
}
function crabPose(t,power,move,send){
 const yaw=.073*sin(1.721*t),roll=.043*sin(2.713*t);
 send('body',0,0,0,1,yaw,0,roll);
 const frame=axes(yaw,0,roll);
 for(let s of S){
  let eye=tx(frame,0,0,0,[1.093*s,.556,-1.981]);
  send('eye'+s,...eye,1,.15*sin(t*1.968)+s*.091,-.064*power,s*(.146+.075*cos(3.1*t)*s-.16*power));
  for(let i=0;i<4;i++){
   let stride=t*3.41+1.501*i+1.904*s;
   let root=tx(frame,0,0,0,[(1.901-.126*i)*s,-.653-.024*i,-.541+i*.814]);
   send('leg'+s,...root,.858+.067*i,s*(.21-.318*i+.083*sin(stride)),.021*cos(stride),s*(-.064+.053*cos(stride)+.045*power))
  }
  let idle=t*1.87+s;
  let a=.058+.143*sin(idle)+power*.413+.119*move;
  const pos=[s*(4.463+.129*cos(idle)+power*.15-move*1.24),-.37+.248*cos(idle)+.482*power+.468*move,-1.116-.241*sin(idle)-move*2.454];
  let yrot=-.066*s+.037*sin(t),tilt=.054-.18*move,ang=s*a,scale=1.062;
  send('palm'+s,...pos,scale,yrot,tilt,ang);
  let jaw=tx(axes(yrot,tilt,ang),...pos,[-.522*s*scale,.417*scale,-.113*scale]);
  let open=.074+.137*sin(t*3.532+.8*s)+.166*power-.438*move;
  send('tip'+s,...jaw,scale,yrot,tilt,ang+s*open)
 }
}

