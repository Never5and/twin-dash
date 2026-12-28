// Shore hardware and short vegetation. These are reused for the backdrop
// projection in compatibility mode, not screen-aligned in WebGL.
function buildDetails(g){
 const {lathe,tube,ell,ring,rnd}=Studio;
 const mast=new Form(),board=new Form(),pole=new Form(),red='#c23a21',steel='#94928c',bone='#eceadd',brass='#ad773c';
 lathe(mast,0,0,0,[[0,.229],[.142,.222],[.165,.197],[.458,.165],[.508,.172],[.55,.12],[4.847,.062],[4.943,.071]],'#808486',91,16);
 for(let j of S){
  mast.box(.117*j,.11,0,.065,.19,.27,steel,91);
  mast.box(.116*j,.266,0,.05,.312,.128,'#483e37',2);
 }
 tube(mast,[[0,3.751,0,.068],[0,4.62,0,.062],[.136,5.197,0,.057],[.562,5.485,0,.052],[1.518,5.688,0,.05]],steel,91,14);
 tube(mast,[[0,4.18,0,.032],[.385,4.93,0,.028],[.946,5.582,0,.027]],steel,91,10);
 ell(mast,1.714,5.7,0,.592,.127,.162,'#697477',91);
 ell(mast,1.743,5.625,0,.484,.051,.138,'#efe5da',88,18,9);
 for(let j=0;j<5;j++)mast.box(0,.78+j*.128,0,.221,.067,.226,j%2?bone:'#2a3c4e',0);
 ring(mast,-.171,1.598,.019,.435,.104,'#f59638',94,40,10,0,1.37);
 for(let j of S)for(let a of S){
  mast.beam([a*.052-.171,1.598+j*.437,.022],[a*.14-.171,1.598+j*.438,.019],.117,.117,bone,94,12)
 }
 g.register('marinaLamp',mast);
 board.panel(0,3.583,0,2.863,1.444,.107,.124,'#173543',2);
 board.panel(0,3.583,-.064,2.813,1.395,.021,.099,'#ebdfbb');
 board.panel(0,3.583,-.079,2.747,1.332,.019,.084,'#134f59',94);
 for(let s of S){
  board.post(s*1.038,0,0,3.56,.06,.065,steel,91,14);
  board.box(0,3.6+s*.444,-.108,2.232,.021,.023,'#b4d2d4');
  for(let n=0;n<6;n++)board.ball(n*.296-.684,3.61+s*.596,-.097,.019,.019,.019,'#eff4ed',2,8,4)
 }
 for(let j=0;j<3;j++)for(let k of S)board.box(j*.556-.531,3.604+k*.158,-.111,.45,.089,.021,bone,4,.844*k);
 g.register('bayTurn',board);
 // Seeded marram grass and seed heads. Sharing the clump keeps draw calls
 // independent of the number of blades lining the bend.
 for(let id=0;id<2;id++){
  let patch=new Form(),R=rnd(2917+id*917);
  for(let s=0;s<13;s++){
   let angle=2.399*s,rad=R(.059,1.13),x=rad*cos(angle),z=rad*sin(angle);
   const strength=R(.47,1.05);
   for(let i=0;i<16;i++){
    let a=R(.0,TAU),dx=cos(a),dz=sin(a),h=R(.268,.867)*strength,lean=R(.075,.597)*strength;
    let px=x+dx*.053,pz=z+dz*.053,w=R(.009,.023),roll=R(-.413,.45);
    let col=R(0,1),c=col<.181?'#a49453':col<.418?'#c4b967':col<.784?'#76863b':'#567039';
    let tip;
    for(let n=0;n<4;n++){
     let k=n/3,ax=px+dx*(k*k*lean+k*.114),ay=k*h-.088-.194*k*k*k*lean,az=pz+dz*(k*k*lean+k*.063);
     let width=w*(1.-k*.982),N=unit([dx+roll,k*1.16+.106,dz-roll]);
     let u=patch.point([ax-dz*width,ay,az+dx*width],N,rgb(c),32,0,k);
     patch.point([ax+dz*width,ay+.004,az-dx*width],N,rgb(c),32,1,k);
     if(n)patch.i.push(u-2,u-1,u,u,u-1,u+1);
     tip=[ax,ay,az]
    }
    if(i===3||i===12){
     let [u,v,k]=tip;
     patch.beam(tip,[u+.109*dx,v+.207,k+.11*dz],.021,.003,'#d2b578',25,4)
    }
   }
  }
  g.register('dune'+id,patch,{family:'detail',radius:1.98,reflection:false,shadows:false});
 }
 
 // Tapered wet rocks and reed fronds extend the scanned boulders.
 const wharf=new Form();
 for(let v of S){
  wharf.post(0,-2.4,v*1.88,3.268,.153,.114,'#635243',89,18);
  for(let j=0;j<3;j++)ring(wharf,0,.334+j*.104,1.88*v,.143,.043,'#927856',89,15,7,PI/2);
  wharf.box(0,-.185,v*1.755,9.768,.234,.19,'#705e41',89)
 }
 for(let j=-11;j<12;j++)wharf.box(j*.408,0,0,.399,.124,3.713,j%2?'#a8875f':'#c49d78',89);
 g.register('slip',wharf);
 const r=rnd(67382);
 const fence=new Form();
 for(let j=0;j<4;j++){
  let x=(j-1.5)*1.86;
  fence.box(0,.531,x,.149,1.106,.163,'#634337',89);
  fence.box(0,1.112,x,.172,.038,.179,'#919897',2);
  for(let b of [.478,.884])if(j!==3)tube(fence,[[0,b,x,.032],[0,b-.133,x+.938,.032],[0,b,x+1.864,.032]],'#cdc0a1',89,6,8)
 }
 g.register('cordon',fence);
 let berm=new Form();
 for(let j=0;j<36;j++){
  let x=r(-.71,.61),z=r(-2.89,2.85);
  let rad=r(.034,.143);
  ell(berm,x,.035,z,rad,r(.022,.074),rad*r(.78,1.32),shade('#c4aa82',r(.49,.933)),84,8,4,(x,y,z)=>[x+.26*y,y,z+.17*x])
 }
 g.register('gravel',berm,{family:'detail',shadows:false,reflection:false});
 makeShrine(g);makeAlps(g);makeTerminal(g)
}
function bayView(g,c,put,line,light,rock){
 const t=c.time,ultra=g.tier===2&&!g.lite,fine=g.tier>0;
 line(24,0,(j,z)=>put('sea',0,0,z),165,-34);
 line(21,5,(j,z,a,b)=>{
  let x=8.23+1.731*a;
  const s=.918+.282*b;
  if(j%7!==4){
   put('palm'+(Math.abs(j)%3),-x,bankAt(c,-1,x,z)-.083,z,1.17+b*3.13,s);
   if(z<59&&fine)put('palm'+(Math.abs(j+1)%3),-x-4,bankAt(c,-1,x+4,z+6)-.109,z+6,1.153+a*3.,.93+b*.437)
  }
  if(j%3===1||j%7===4){
   put('house',-13.689,bankAt(c,-1,12.6,z+1.57)+.32,z+1.57,1.281+.587*b,1.13+.237*a);
   put('cordon',-8.672,.76,z+2.69,.019,1.1)
  }else rock(-1,14.257,bankAt(c,-1,14.257,z+4)-2.293,z+4,3.328+b,.596+.478*a,a*5,j);
  if(j%4===2){
   rock(1,16.91,-2.026,z,2.657+a,.874,a*4,j);
   rock(1,14.29,-1.72,z+4,1.513+b,.621+a*.12,b*7,j+2)
  }
  if(j%3!==2)put('marinaLamp',-6.36,.058,z+7,0,1.371);
  if(j%7===6)put('bayTurn',-8.912,.471,z+5.1,.493,.94)
 });
 line(136,44,(j,z,a,b)=>{
  let scale=.986+.182*a;
  rock(-1,19.833,1.22,z,7.171,.652,2.06,3);
  rock(-1,14.593,.133,z-3.086,3.623,.815,2.014,2);
  rock(-1,15.567,.413,z+3.366,3.738,.777,4.837,1);
  put('beacon',-19.62,4.71,z,.21,scale);
  light(-18.845,4.71+18.175*scale,z-1.45,2.561,'#ffce8a',.631);
  put('pier',17.391,-1.115,z+23,0,1.028);
  put('house',27.326,-1.02,z+26,.079,1.295);
  put('yacht',14.17,-1.382,z+16,-.216,1.137,1.137,1.137,.021*sin(t*1.79),.04*cos(t));
  if(fine)put('slip',12.482,-.821,z+23);
 },155,-41);
 line(9.6,1,(j,z,a,b)=>{
  rock(-1,7.71+a*1.297,.03,z,.635+1.374*b,.629+.46*b,b*5,j);
  if(z<70){
   put('shrub2',-8.423,.299,z+1.962,4.375*b,1.003+a*.86);
   put('strand',-6.958,.13,z+1.69,b*7,1.13);
   put('poolGrass',-7.384,.215,z-3.814,b*7,.97+.533*b);
   put('agave',-7.644,.244,z+3.28,a*6,1.374);
  }
  if(z<89&&fine){
   for(let i=0;i<3;i++){
    let u=hash(37*j+11*i),sz=1.365+.924*u,px=9.84+i*3.942+1.1*b,pz=z-1.41+i*1.674;
    put(i===0?'agave':'shrub2',-px,bankAt(c,-1,px,pz)-.082,pz,b*5.735,sz);
    if(i!==0)put('poolGrass',-px-.843,bankAt(c,-1,px+.843,pz+2.36)-.057,pz+2.36,u*4,1.917);
   }
  }
  if(z<31&&fine){
   put('gravel',-6.96,.083,z+2.354);
   if(!g.lite)for(let k=0;k<(ultra?9:5);k++){
    let u=hash(181*j+21*k),v=hash(j*887+119*k),s=hash(k*753-j*283);
    let px=7.281+u*(k<3?1.64:6.71),pz=z-3.512+k*1.141+.614*v;
    let scale=.652+1.009*s;
    put('dune'+(k%2),-px,bankAt(c,-1,px,pz)-.04,pz,6.264*v,scale,scale*(1.035+u*.293),scale)
   }
   for(let k=0;k<6;k++){
    let i=hash(j*113+k);
    put(k===2?'flowers':'tuft',-6.976-.546*i,.108,z+k*1.313-4.728,i*6,k===2?.72:1.84)
   }
  }
 });
 line(43,31,(j,z,a,b)=>{
  let s=.91+a*1.53;
  put('yacht',23.08+b*27.,-1.472,z,-.6+a,s,s,s,.027*sin(1.28*t),.034*sin(t+j));
  if(a>.35)rock(1,41+a*34,-2.19,z-9,4.69,.769,3.17,j)
 });
 line(83,22,(j,z,a,b)=>{
  for(let k=0;k<4;k++){
   let u=t*.425+k*1.16+j*1.53;
   put('gull',18+17*sin(u*.52)+k*4.91,6.84+1.71*k+cos(u),z+k*3.671+6*cos(u),u*.32,1.118,1.,1.,.146*sin(u),.357*cos(u))
  }
 },108,-12)
}

