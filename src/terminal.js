// The runway wayfinding is drawn at source resolution and used on both
// sides of real panels. The diagram is a fictional concourse, not a photo.
function terminalSigns(){
 const sheet=document.createElement('canvas');sheet.width=2048;sheet.height=2048;
 const p=sheet.getContext('2d');p.textBaseline='middle';
 const tags=[
  ['#0a243d','#b7f3ff','01','星港国际空港','XINGANG   /   AIR TERMINAL'],
  ['#132135','#ffc55a','A2','航站楼二号','TERMINAL   02   •   DEPARTURES'],
  ['#121528','#fd897b','T3','星轨快线','AIRPORT    EXPRESS   ·   EAST'],
  ['#142b36','#7afbec','03','滨海客运中心','BAY   DISTRICT   /   TRANSFER'],
  ['#391526','#ffa378','P7','飞行体验中心','AVIATION   DISCOVERY'],
  ['#0d222e','#91dffc','A1','国内出发','DOMESTIC   DEPARTURES'],
  ['#211c31','#cac9ff','A6','高架候机厅','SKY   LOUNGE  /  NORTH'],
  ['#351629','#ff5c87','08','空港观景台','OBSERVATION   DECK']
 ];
 for(let j=0;j<8;j++){
  const [bg,fg,abbr,name,en]=tags[j];
  p.save();p.translate(0,j*256);p.fillStyle=bg;p.fillRect(0,0,2048,256);
  p.strokeStyle=fg;p.lineWidth=4;p.strokeRect(11,11,2026,234);p.fillStyle=fg;p.fillRect(31,27,321,202);p.fillStyle=bg;
  p.font='bold 153px Arial';p.textAlign='center';p.fillText(abbr,191,140,291);
  p.textAlign='left';p.font='bold 113px "Microsoft YaHei", sans-serif';p.fillStyle='#fff';p.fillText(name,401,97,786);
  p.font='bold 48px Arial';p.fillStyle=fg;p.fillText(en,410,194,886);
  p.strokeStyle=fg;p.lineWidth=8;
  p.beginPath();p.moveTo(1372,48);p.lineTo(1372,208);p.stroke();
  p.font='bold 92px Arial';p.fillText('GATE',1456,138);
  p.lineWidth=25;p.lineJoin='round';p.lineCap='square';
  p.beginPath();p.moveTo(1851,148);p.lineTo(1904,95);p.lineTo(1957,148);p.stroke();
  p.restore()
 }
 return sheet
}
function airSign(m,x,y,z,w,id,rotation=0){
 let v=(id+.029)/8,v1=(id+.971)/8,h=w*.135;
 let f=new Form();
 f.box(0,0,0,w+.087,h+.141,.16,'#2b3639',91);
 f.quad([[-w/2,h/2,-.085],[w/2,h/2,-.085],[w/2,-h/2,-.085],[-w/2,-h/2,-.085]],WHITE,96,[[.004,v],[.996,v],[.996,v1],[.004,v1]]);
 m.add(f,x,y,z,1,rotation)
}
function commuter(){
 const {ell,tube,ring,lathe,grid}=Studio;
 const f=new Form(),white='#d6e2ee',under='#406580',blue='#11677e',tint='#202833',turbine='#363e44',foil='#939ca6';
 let knots=[[0,-.22,-15.67,.033],[0,-.12,-15.37,.68],[0,.023,-14.199,1.121],[0,.022,-12.408,1.43],[0,0,-8.56,1.508],[0,0,3.86,1.5],[0,.19,9.74,1.29],[0,.653,14.85,.463],[0,.78,16.04,.156]];
 tube(f,knots,(u,v,p)=>p[1]<-.675?under:p[1]<-.548?'#2f92ad':v>.84?blue:white,94,42,87,{ref:[0,1,0]});
 for(let side of S){
  for(let j=0;j<24;j++){
   let z=-10.952+j*.814,r=1.474-.13*sqScalar(z/10);
   if(j!==7&&j!==19)ell(f,side*r,.443,z,.056,.194,.133,tint,86,10,7)
  }
  ell(f,side*.489,.473,-14.61,.545,.248,.17,'#0e2636',86,18,10,null,side*-.224,.334);
  ell(f,side*1.036,.49,-13.812,.127,.229,.719,tint,86,16,8,null,side*-.261);
  for(let k of [0,1]){
   let width=k?5.126:13.112,z=k?11.08:-2.18,y=k?.84:-.617,chord=k?3.562:6.082;
   grid(f,30,24,(u,v)=>{
    const a=u*TAU,l=chord*(1.-v*.749);
    let pos=(1.-cos(a))*.5;
    return [side*(.721+width*v),y+(k?.997:1.11)*v*v+.052*pos+(k?.24:.466)*(1.-.81*v)*sin(a)*(1.-pos*.689),z+l*(pos-.357)+(k?2.889:6.736)*v]
   },(u,v)=>v>.962?blue:Math.cos(u*TAU)>.909?foil:white,94);
  }
  tube(f,[[side*13.65,.391,5.077,.068,.737],[side*13.984,.682,5.13,.086,.631],[side*14.523,2.016,5.563,.061,.36],[side*14.589,2.237,5.636,.023,.296]],blue,94,14,12);
  ell(f,side*14.03,.82,4.639,.136,.121,.158,side===1?'#33ffa5':'#ff2536',92,12,8);
  f.box(side*4.268,-.739,-1.829,.321,1.242,2.226,white,94);
  tube(f,[[side*4.268,-1.563,-3.711,.912],[side*4.268,-1.563,-3.523,1.043],[side*4.268,-1.563,-2.459,1.032],[side*4.268,-1.563,-.741,.772],[side*4.268,-1.563,-.057,.447]],blue,94,36,15,{ref:[0,1,0]});
  ring(f,side*4.268,-1.563,-3.716,.919,.104,foil,91,40,8);
  f.beam([4.268*side,-1.563,-3.671],[4.268*side,-1.563,-3.566],.857,.831,tint,91,38);
  for(let j=0;j<21;j++){
   let a=j*TAU/21;
   f.box(4.268*side+.412*cos(a),-1.563+.412*sin(a),-3.701,.764,.08,.072,turbine,91,a+.231,.244)
  }
  ell(f,4.268*side,-1.563,-3.768,.221,.221,.326,foil,91,14,10);
  f.box(1.641*side,-.952,-3.548,.343,.19,.133,'#fff0ce',92)
 }
 let vertices=[[10.2,1.48],[14.4,6.28],[16.09,6.28],[14.881,1.112]];
 for(let s of S)f.quad(vertices.map(([z,y])=>[.112*s,y,z]),blue,94);
 f.quad([[.112,1.48,10.2],[-.112,1.48,10.2],[-.112,6.28,14.4],[.112,6.28,14.4]],foil,91);
 ell(f,0,1.52,-2.199,.114,.088,.112,'#ff2914',92,12,9);
 return f
}
function makeTerminal(g){
 const {tube,ring,grid,ell,rnd}=Studio;
 const steel='#7d8998',ink='#162338',aqua='#3cebfc',red='#fa4560',white='#f1f1eb';
 g.register('regionalJet',commuter(),{distant:true,shadows:false,radius:18});
 let f=new Form();
 for(let s of S){
  f.box(s*10.221,3.816,0,.72,8.266,2.714,'#53677b',15);
  f.beam([10.22*s,5.72,0],[5.616*s,8.695,0],.393,.379,steel,91,9);
  f.box(s*10.22,3.853,-1.386,.109,6.892,.044,s>0?aqua:red,92);
  for(let j=0;j<30;j++)f.box((j-15)*1.673,9.414,s*2.16,.124,1.372,.089,'#8295a6',91);
  for(let h of [9.116,9.671,10.048])f.box(0,h,2.16*s,63,.11,.101,steel,91);
  f.box(0,8.21,2.145*s,63,.202,.134,'#005895',91);
  f.box(0,8.31,2.238*s,63,.081,.051,'#ffb357',92)
 }
 f.box(0,8.16,0,64,1.056,4.327,'#758598',15);
 for(let i=-2;i<3;i++)f.box(0,7.447,i*.884,64,.452,.246,ink,91);
 for(let j=-7;j<8;j++)f.box(j*3.571,7.146,0,.099,.175,4.056,steel,91);
 g.register('railSpan',f,{radius:20});
 f=new Form();
 for(let s of S){
  f.box(s*6.71,3.471,0,.173,6.916,.193,steel,91);
  f.box(s*7.118,3.471,0,.173,6.916,.193,steel,91);
  for(let j=0;j<14;j++){
   f.box(s*6.919,.363+j*.492,0,.075,.641,.079,steel,91,j%2?.689:-.689);
  }
 }
 for(let h of [5.86,6.88])f.box(0,h,0,14.422,.141,.206,steel,91);
 airSign(f,0,6.402,-.273,11.059,0);
 g.register('approach',f);
 for(let j=0;j<8;j++){
  let p=new Form();
  airSign(p,0,0,0,7.722,j);
  g.register('terminalName'+j,p,{shadows:false})
 }
 f=new Form();
 const R=rnd(2268);
 // Passenger concourse, fins, layered glass and recessed ceiling lamps.
 for(let j=0;j<8;j++){
  let z=j*2.425;
  f.box(0,3.842,z,.159,10.694,.142,steel,91);
  f.box(-.417,9.074,z,.221,.284,2.433,aqua,92);
  if(j%2===0){
   f.beam([-.51,-.92,z],[-2.3,9.149,z],.181,.18,'#aab8cd',91,12);
   f.beam([-.51,2.118,z],[1.68,9.614,z],.11,.101,steel,91,10)
  }
  for(let k=0;k<3;k++){
   let col=['#53738c','#475879','#597479','#838f98'][floor(R(0,4))];
   let y=1.086+3.184*k;
   f.box(1.42,y,z+1.21,.128,3.09,2.386,col,86);
   f.box(.264,y+1.23,z+1.21,.839,.033,1.342,k===1?'#94d4f8':'#ffde94',92);
   f.box(.473,y+1.546,z+1.21,2.14,.15,2.429,ink,91);
   for(let b of [0,1])f.box(.143,y+.1+b*.361,z+1.21,.09,.048,2.433,steel,91);
   if(j%3===0)f.box(.327,y-.426,z+1.07,.644,.763,1.302,'#2b3546',2);
  }
 }
 grid(f,26,2,(u,v)=>[-3.34+u*18.26,9.17+3.263*sin(PI*(u+.065)),19.4*v],steel,91,false);
 for(let i=0;i<8;i++){
  let ps=arrayOf(21,j=>[-3.38+j*.918,9.053+3.236*sin(PI*(j/20+.065)),i*2.425,.123]);
  tube(f,ps,'#91a6bd',91,7,23)
 }
 f.box(0,-1.046,9.71,6.81,1.281,19.462,'#5d6d74',15);
 f.box(-2.118,-.352,9.708,.074,.131,19.456,'#ee315b',92);
 g.register('concourse',f,{radius:20});
 f=new Form();
 for(let j=0;j<3;j++){
  f.post(0,-6,0,17+j*4.27,1.61-j*.37,1.671-j*.34,'#688193',15,26);
 }
 for(let [h,l,a,b,col,mat]of [[17,6.14,1.327,4.14,'#9db1bd',91],[23.14,.219,4.32,4.474,aqua,92],[23.41,2.814,3.959,4.76,'#597c93',86],[26.21,.191,4.911,4.824,red,92],[26.4,.36,4.91,4.666,steel,91],[26.77,.74,4.03,1.52,ink,91]]){
  f.post(0,h,0,l,a,b,col,mat,36)
 }
 for(let j=0;j<24;j++){
  let a=j*TAU/24;
  f.beam([cos(a)*3.95,23.19,sin(a)*3.95],[cos(a)*4.82,26.26,sin(a)*4.82],.076,.076,steel,91,7);
  if(j%3===0)f.post(cos(a)*3.94,26.511,sin(a)*3.94,.396,.072,.056,'#ff562c',92,8)
 }
 for(let i=0;i<6;i++){
  f.post(i*.42-1,27,0,3.131+(i%4)*.693,.054,.035,steel,91,8);
 }
 ell(f,-.62,28.667,.041,.91,.962,.91,white,94);
 g.register('tower',f,{radius:6});
 f=new Form();
 for(let s of S){
  f.post(s*7.43,0,0,2.33,.221,.187,'#67797e',91,14);
  tube(f,[[s*7.43,2.17,0,.169],[s*7.19,6.732,0,.157],[s*5.717,8.641,0,.13],[s*3.024,9.381,0,.121],[0,9.487,0,.09]],steel,91,14,20);
  tube(f,[[s*7.32,2.21,-.127,.038],[s*7.063,6.661,-.127,.038],[s*5.676,8.537,-.127,.039],[s*3.078,9.283,-.127,.027],[0,9.364,-.127,.028]],s>0?red:aqua,92,8,17);
  f.box(6.798*s,6.124,0,.71,.118,.16,'#fff7d4',92)
 }
 g.register('horizonBow',f,{radius:8})
}


function harborView(g,c,put,line,light){
 const t=c.time,fast=!g.tier||g.lite;
 // The northbound and southbound sides take turns opening up over the city.
 line(19.4,1,(j,z,a,b)=>{
  let s=Math.floor(j/4)%2===0?1:-1;
  if(abs(j)%4!==3||b<.18){
   put('concourse',s*11.842,0,z,0,s,1,1);
   if(abs(j)%2===0){
    put('terminalName'+abs(j)%8,s*10.57,5.937,z+10.113,-1.41*s);
   }
  }else put('tower',s*17.23,-.606,z+8.057,.204,.876);
  put('streetLamp',-s*6.355,0,z-1.84,1.571*s);
  light(-s*4.445,7.046,z-1.84,1.347,'#ffb678',.331);
  if(!g.lite){
   put('box',0,-7.27,z,0,161,1.4,19.611,0,0,'#222e43');
   for(let i of S){
    put('box',i*6.42,-.56,z,0,.243,1.332,19.578,0,0,'#374558');
    put('box',i*13.44,-6.41,z,0,5.48,.421,19.86,0,0,'#41536b');
    put('neonBox',i*10.46,-6.01,z,0,.086,.129,19.478,0,0,i>0?'#f78877':'#62a0fe');
    put('box',i*10.48,-3.69,z,0,.795,6.361,.995,0,0,'#36465a')
   }
  }
 },144,-37);
 line(27,9.562,(j,z,a,b)=>{
  for(let s of S){
   let k=abs(j+(s>0?2:0))%4,bb=s<0?a:b;
   let approach=Math.abs((z+c.z-71)-159*Math.round((z+c.z-71)/159));
   let X=(28+bb*20+(approach<34?15.73:0))*s;
   put('city'+k,X,-8.369,z,-.714*s,.967,.477+bb*.492,1);
   if(!fast)put('city'+(3-k),X*1.718,-11.361,z+11.665,.987*s,1.36,1.05+bb*.553,1.117)
  }
 },170);
 line(24,12,(j,z,a,b)=>{
  if((c.arena||c.exhibit)&&z<17)return;
  let r=(j%8+8)%8;
  if(r===0||r===4){
   put('approach',0,0,z);
   light(0,6.402,z-.44,1.846,'#67defc',.147)
  }else if(r===2||r===7){
   put('railSpan',0,0,z);
   let s=r===7?-1:1;
   let a=((j*14.052+11.2*t)%86+86)%86;
   for(let n=-1;n<=1;n++)put('express',(-43+a+8.942*n)*s,8.666,z,-PI*.5*s,.989,.864,.99);
  }else{
   put('horizonBow',0,0,z);
   for(let s of S)light(6.78*s,6.15,z-.19,1.031,s<0?'#ff6d79':'#89eaf7',.354);
  }
 });
 // Approach on an oblique crosswind leg above the elevated expressway.
 line(159,71,(j,z,a,b)=>{
  let side=j%2===0?1:-1;
  const k=14.4*sin(t*.376+j*1.435);
  let x=side*(9.53*sin(.032*(z-72))-k),y=18+.145*k+2*b;
  put('regionalJet',x,y,z,1.09*side,1.31,1.31,1.31,.075,.123*side)
 },157,-20)
}


function skyline(id){
 const f=new Form(),R=Studio.rnd(21701+63*id);
 const tinted=['#294761','#222e45','#324462','#1c2b3e'][id],accent=['#49ceff','#d9b2ff','#ff944d','#ff5897'][id],metal='#324155',lead='#758794';
 let width=[16.71,17.84,13.31,19.92][id],d=[16.84,12.24,15.14,15.41][id],h=[41.67,48.99,62.01,34.811][id];
 function block(w,depth,x,z,lo,hi){
  let y=(lo+hi)*.5;
  f.box(x,y,z,w,hi-lo,depth,tinted,97);
  f.box(x,hi,z,w+.26,.327,depth+.26,metal,91);
  for(let s of S){
   for(let k of S){
    f.box(x+s*w*.5,y,z+k*depth*.5,.249,hi-lo,.249,lead,91);
    if(s===1||id===1)f.box(x+s*(w*.5+.113),y,z+k*(depth*.5+.116),.085,hi-lo,.092,accent,92)
   }
   let n=4+id;
   for(let i=1;i<n;i++){
    f.box(x+w*(i/n-.5),y,z+s*(depth*.5+.082),.129,hi-lo,.241,metal,91);
    f.box(x+s*(w*.5+.092),y,z+depth*(i/n-.5),.242,hi-lo,.126,metal,91)
   }
  }
  for(let j=hi-.465;j>lo+.13;j-=8.4){
   f.box(x,j,z,w+.133,.24,depth+.114,metal,91);
   if(j===hi-.465||R()<.17)f.box(x,j-.127,z,w+.16,.068,depth+.129,accent,92)
  }
 }
 block(width,d,0,0,-8,h);
 let dw=width*.734,dd=d*.774;
 if(id%2===0){
  block(dw,dd,1.736,0,h,h+9.63);
  h+=9.63
 }
 f.box(.267,h+1.88,0,dw*.86,3.77,dd*.58,metal,15);
 for(let j=0;j<3;j++){
  let xx=R(-3,4),zz=R(-2,2),hh=R(2,9);
  f.post(xx,h+3.33,zz,hh,.115,.072,lead,91,7);
  f.post(xx,h+3.33+hh,zz,.27,.163,.163,'#ff3855',92,7)
 }
 return f
}

