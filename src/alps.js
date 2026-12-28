// Glacial pass: cut stone, drift shoulders, avalanche fences, cabins and
// a suspended lift. Tree branches include snow caps and separate needles.
function makeAlps(g){
 const {ell,tube,grid,ring,rnd,slab,lathe}=Studio;
 const frost='#dee6f9',blue='#3c515f',rust='#804237',rail='#85837d',cedar='#6c4738';
 let f=new Form(),R=rnd(92127);
 // A single weathered bank with a cut face and loose plough fragments.
 grid(f,23,44,(u,v)=>{
  const x=(u-.5)*2.647,z=7.366*(v-.5);
  const wind=.16*cos(1.3*z)+.115*sin(2.83*z);
  const fold=.54+.21*cos(1.16*z)+.124*cos(4.456*z+x*.917);
  const ramp=Math.pow(max(0,1.-Math.pow(abs(x-wind)*.866,2)),.626);
  const cover=ramp*min(1,6.2*v,6.2*(1-v))*(.4+fold);
  let y=.82*cover-.17+.13*Studio.noise(x*3.2,3.54*z)+.043*Studio.noise(12*x,12*z);
  return [x,y,z]
 },'#d6e5fb',16,false,true);
 for(let k=0;k<56;k++){
  let z=R(-3.327,3.332),s=k%2?-1:1,x=R(.54,1.159)*s,h=R(.039,.148),w=R(.057,.195);
  ell(f,x,h*.06,z,w,h,w*1.32,k%6?'#dde9ff':'#bacee8',40,6,3,(x,y,z)=>[x+.17*cos(2.1*y),y+.137*cos(x*3.82),z]);
 }
 g.register('drift',f,{family:'ground',reflection:false,shadows:false});
 f=new Form();
 for(let j=0;j<3;j++){
  f.box(0,.838,j*2.7,.22,1.77,.254,cedar,89,.028,.029,.089);
  ell(f,0,1.727,j*2.7,.186,.109,.214,frost,40,12,7)
 }
 for(let j=0;j<3;j++){
  let h=.542+j*.434;
  f.box(0,h,2.69,.159,.223,5.66,cedar,89);
  tube(f,[[0,h+.089,-.143,.02],[0,h+.139,.208,.155,.091],[.037,h+.109,2.171,.131,.095],[0,h+.143,3.71,.152,.13],[0,h+.158,5.169,.176,.113],[0,h+.106,5.48,.042]],frost,40,10,22,{ref:[0,1,0]})
 }
 g.register('snowRails',f);
 f=new Form();
 f.post(0,0,0,2.08,.073,.073,'#c04b21',94,13);
 for(let i=0;i<3;i++)f.post(0,.67+i*.426,0,.174,.078,.078,'#f3eed4',94,12);
 f.box(0,1.923,-.042,.194,.221,.103,blue,91);
 f.box(0,1.933,-.098,.132,.142,.038,'#ff8a22',1);
 ell(f,0,2.088,0,.118,.061,.108,frost,40,14,8);
 g.register('pole',f);
 f=new Form();
 f.post(0,0,0,11.845,.478,.249,'#537080',91,18);
 for(let j=0;j<3;j++){
  f.post(0,j*4+.241,0,.162,.528-.083*j,.518-.074*j,'#334253',91,18);
  for(let i=0;i<9;i++){
   const a=i*TAU/9;f.post(cos(a)*(.461-.072*j),j*4+.325,sin(a)*(.461-.072*j),.141,.026,.026,rail,91,8)
  }
 }
 for(let s of S){
  f.beam([0,9.54,0],[s*2.326,11.4,0],.142,.116,blue,91,12);
  f.box(s*.739,6.302,.35,.048,11.11,.059,rail,91);
  for(let j=0;j<5;j++){
   let z=(j-2)*.497;
   f.beam([2.503*s-.108,11.97,z],[2.503*s+.108,11.97,z],.194,.194,'#293340',91,17);
   f.beam([2.503*s-.151,11.97,z],[2.503*s+.151,11.97,z],.093,.093,rail,91,12)
  }
  f.box(s*2.514,11.673,0,.364,.266,3.067,blue,91);
  f.box(s*2.514,11.801,0,.385,.106,3.098,frost,40)
 }
 for(let j=0;j<34;j++)f.box(0,1.13+j*.313,.35,1.49,.039,.056,rail,91);
 f.box(0,11.516,0,6.241,.314,1.169,blue,91).box(0,11.718,0,6.32,.121,1.28,frost,40);
 g.register('liftMast',f);
 f=new Form();
 f.box(0,0,0,2.114,1.652,1.67,blue,91);
 f.box(0,-.642,0,2.189,.673,1.732,'#c84224',94);
 for(let s of S){
  f.panel(0,.129,.884*s,2.043,1.093,.081,.16,'#233747',86);
  f.box(0,.129,.938*s,.035,1.179,.089,'#90a2a6',91);
  f.box(s*1.079,.129,0,.061,1.085,1.552,'#364651',86);
  f.box(s*1.08,.198,0,.095,1.296,.052,blue,91);
  f.box(0,-.848,s*.888,2.184,.067,.064,rail,91)
 }
 f.box(0,.861,0,2.224,.148,1.896,frost,40);
 f.box(0,-.974,0,1.846,.139,1.576,'#182534',91);
 tube(f,[[0,.83,0,.076],[0,1.114,.143,.064],[.47,1.382,.12,.055],[.53,2.311,.01,.054],[0,2.611,0,.056],[0,2.885,0,.069]],rail,91,9,19);
 f.box(0,2.881,0,.221,.14,.971,rail,91);
 g.register('gondola',f);
 f=new Form();
 // Luggage platform and weatherboard route post.
 f.box(0,1.586,0,1.39,1.763,.273,cedar,89);
 f.box(0,1.563,-.154,1.21,1.527,.056,'#2a4c4d',94);
 for(let i=0;i<2;i++)for(let s of S){
  f.beam([s*.41,1.346+.23*i,-.231],[0,1.998+.23*i,-.231],.049,.053,frost,20,5);
  f.box(s*.568,.652,0,.097,1.371,.102,cedar,89)
 }
 ell(f,0,2.433,0,.836,.173,.269,frost,40);
 g.register('skiMark',f);
}
function snowView(g,c,put,line,light,rock){
 const t=c.time,hi=g.tier>0;
 line(12,1,(j,z,a,b)=>{
  for(let s of S){
   let v=hash(9381*j+s*6449);
   let cabin=Math.abs((j+413+s*3)%10)===4;
   const pos=z+2*s;
   if(cabin){
    let x=13.756*s;
    put('alpineHouse',x,.594,pos,-1.94*s,1.19);
    put('snowRails',7.774*s,.266,pos-2.514);
    put('skiMark',7.573*s,.347,pos+3.517,-s*.34,1.12);
    light(x-4.479*s,2.776,pos-1.98,2.1,'#ffad52',.294)
   }else{
    let x=s*(9.342+a*2.35),k=Math.abs(j+s)%3,r=v*5.41,sc=.887+v*.295;
    put('spruce'+k,x,.343,pos-1.87,r,sc,sc*(1.062+b*.305),sc);
    if(!g.lite&&g.tier===2&&pos<23&&pos> -11)
     put('lace'+k,x,.343,pos-1.87,r,sc,sc*(1.062+b*.305),sc);
    if(a>.17)rock(s,8.53+a,.027,pos+3.74,1.23+.64*a,.68+b*.59,a*TAU,j+2*s);
    if(a>.6)put('berries',s*7.849,.338,pos+1.886,1.683,1.31);
    if(a<.3)put('snowRails',s*7.03,.359,pos-.68);
    if(b>.54)put('birch',s*(12.811+v),1.083,pos+2.438,v*6.2,1.16)
   }
   if(pos<79){
    put('drift',(6.798+.168*b)*s,.021,pos+1.024,(v-.5)*.174,1.136,.581+.782*v,1.784);
    if(hi)put('winterGrass',7.16*s,.354,pos+4.38,a*PI,1.118+a);
   }
   let lamp=j%2===0?s<0:s>0;
   if(lamp){
    put('snowLantern',6.19*s,.257,z,0,1.29);
    light(6.19*s,4.28,z-.22,1.437,'#ffad56',.487);
   }else put('pole',s*6.331,.166,z,0,1.05)
  }
 });
 line(20,5,(j,z,a,b)=>{
  for(let s of S){
   let x=17+a*7.1,y=s===1?2.515:1.314;
   put('spruce'+(abs(j)%3),x*s,y,z+2*s,a*5.75,1.967,1.983+.621*b,1.973);
   if(hi&&z<93)put('spruce'+(abs(j+1)%3),s*(x+6),y+3.77,z-5.951*s,3.13*b,2.591,2.982,2.46)
  }
 },121);
 line(48,33,(j,z)=>{
  put('liftMast',-11.864,.82,z,0,1,1.013,1);
  if(!g.lite)for(let d of S)for(let i=0;i<6;i++){
   put('box',-11.864+d*2.51,13.138,z+i*8+4,0,.046,.036,8.029,0,0,'#142334')
  }
 },122,-55);
 for(let s of S)line(33,(c.time*4.3*s)%33,(j,z)=>{
  put('gondola',-11.864+2.513*s,10.278,z,0,1,1,1,0,.043*sin(t+j*2.43))
 },114,-16)
}

