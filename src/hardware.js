// This stage only creates the render meshes. Course geometry, lane masks,
// controls and the difficulty curve stay in sim.js and tracks.js.
function fitObstacle(g,key,f,flags={}){
 const {ring,tube,ell,grid,slab,lathe,rnd}=Studio,R=rnd(73526+key.length*81);
 const metal='#a7b1b4',graphite='#253144',black='#101624',gun='#4a5464',amber='#c58b3c',brass='#fdb830',sun='#fff2c1',gold='#faad1c',snow='#e6eeff',scarlet='#d54421',ruby='#c02b1e',cedar='#8c3722',wire='#686563',glass='#284053',red='#ff2947',ice='#61faff',white='#f9f3e9';
 function bolt(x,y,z,r=.043,c=metal){
  f.beam([x,y,z],[x,y,z+.068],r*1.19,r*1.16,graphite,91,8);
  f.beam([x,y,z-.02],[x,y,z],r*.813,r*.868,c,91,6)
 }
 function swap(fn){
  for(let j=0;j<f.v.length;j+=12){
   let k=fn(f.v[j+9],f.v[j+6],f.v[j+7],f.v[j+8],f.v[j],f.v[j+1],f.v[j+2]);
   if(k!=null)f.v[j+9]=k
  }
 }
 function pinwheel(x,y,z,r,n=15,col=brass){
  let blade=new Form();
  slab(blade,[[.176,-.042],[.619,-.136],[.907,-.252],[.926,-.122],[.608,.069],[.176,.139]],0,.081,metal,91,.131);
  for(let i=0;i<n;i++)f.add(blade,x,y,z,r,0,.28,TAU*i/n);
  ring(f,x,y,z,r,.062*r,gun,91,43,7);
  ring(f,x,y,z-.028,r*.919,.024*r,col,92,42,7);
  ell(f,x,y,z-.01,r*.247,r*.247,r*.173,graphite,91,18,11);
  ell(f,x,y,z-.121*r,r*.122,r*.122,r*.148,col,92,14,9)
 }
 function frostSpine(x,y,z,h,q,side){
  let n=6,low=[],hi=[],snowy=[];
  for(let j=0;j<n;j++){
   let a=TAU*j/n,x0=cos(a)*q,z0=sin(a)*q;
   let y2=y+h*R(.571,.844);
   low.push([x+x0,y,z+z0]);
   hi.push([x+x0*.738+side*.64,y2,z+z0*.764-.039]);
   snowy.push([x+x0*.361+side*.86,lerp(y2,y+h,.633),z+z0*.291-.023])
  }
  for(let j=0;j<n;j++){
   let i=(j+1)%n;
   let c=j%2?'#527ca8':'#2187b8';
   f.quad([low[j],hi[j],hi[i],low[i]],c,231);
   f.quad([hi[j],snowy[j],snowy[i],hi[i]],'#77c5e6',231);
   f.quad([snowy[i],snowy[j],[x+side,y+h,z-.097]],'#96f7ff',232)
  }
 }
 // A consistent outer dark border gives the same cue against snow and night.
 if(/^(up|down|stop)$/.test(key)){
  let q=key==='stop',tone=q?'#fc1b27':key==='up'?'#ff941b':'#6841f8',angle=q?PI/4:0;
  f=new Form();
  f.panel(0,0,.044,1.348,q?1.348:1.164,.152,.219,black,240,angle);
  f.panel(0,0,-.045,1.286,q?1.286:1.112,.062,.184,metal,241,angle);
  f.panel(0,0,-.081,1.234,q?1.234:1.06,.027,.178,black,240,angle);
  f.panel(0,0,-.109,1.159,q?1.159:.987,.035,.157,tone,1,angle);
  if(q)for(let s of S)f.panel(0,0,-.159,.969,.217,.082,.048,'#fff2dc',1,s*PI/4);
  else for(let y of [-.168,.168])for(let s of S)f.panel(s*.199,y,-.143,.556,.167,.061,.034,'#fff9ed',1,(key==='up'?-1:1)*.607*s);
  for(let s of S)for(let v of S){
   let x=.48*s,y=(q?.48:.379)*v;
   ell(f,x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle),-.133,.028,.028,.034,sun,1,7,5)
  }
  flags={...flags,family:'boss'}
 }else if(key==='charge'){
  // Raised bolt, gold-plated turned rim and opposing dark enamel grooves.
  f=new Form();
  f.beam([0,0,-.081],[0,0,.081],.471,.471,'#823d03',91,30);
  ring(f,0,0,0,.416,.083,brass,91,32,9);
  for(let s of S){
   let z=s*.083;
   f.beam([0,0,.067*s],[0,0,.09*s],.446,.429,'#ad5702',94,34);
   ring(f,0,0,z,.415,.051,'#ffd348',1,42,8);
   ring(f,0,0,z*1.27,.359,.016,'#d47505',91,30,7);
   const path=[[.041,.326],[.181,.332],[.047,.083],[.217,.084],[-.138,-.354],[-.039,-.047],[-.246,-.051]];
   f.quad(path.map(([x,y])=>[x,y,s*.118]),'#fff4a6',1);
   f.quad([[.041,.326],[.181,.332],[.047,.083],[-.04,-.052],[-.246,-.051]].map(([x,y])=>[x,y,s*.123]),'#fff9d6',1)
  }
  for(let j=0;j<24;j++){
   let a=TAU*j/24;
   f.box(.487*cos(a),.487*sin(a),0,.033,.068,.121,'#e79a28',91,a)
  }
 }else if(key==='block0'){
  swap(k=>k===0?94:k===2?91:k);
  for(let side of S){
   f.box(.01,1.249,side*1.082,.035,2.13,.041,graphite,91);
   for(let j of S){
    let x=side*1.076;
    f.beam([x,.206,j*1.127],[x,2.331,j*1.127],.044,.044,metal,91,9);
    for(let y of [.314,.706,1.691,2.15]){
     f.box(x,y,-1.131,.153,.104,.079,metal,91);
     bolt(x,y,-1.189,.034,metal);
     f.box(side*1.536,y,j*.839,.072,.183,.364,graphite,91)
    }
    for(let z=0;z<5;z++)f.box(side*1.534,1.27,j*(.069+.164*z),.062,2.19,.073,'#a53e1e',94)
   }
   f.box(.931*side,2.091,-1.102,.592,.269,.044,'#efe3b1',94);
   for(let k=0;k<12;k++)f.box(side*(.699+.038*k),2.082,-1.137,k%2?.027:.014,.127+.064*cos(3.47*k),.021,graphite,91);
   for(let i=0;i<13;i++)f.box(side*(.114+i*.086),2.198,-1.089,.032,.067,.018,graphite,91)
  }
 }else if(key==='jump0'){
  f=new Form();
  for(let j=-7;j<=7;j++){
   let x=j*.756,y=.47+.042*cos(j*2.037);
   ell(f,x,y,0,.358,.399,.378,(u,v,p)=>abs(p[0]-x)<.077?white:j%2?scarlet:'#f19611',94,17,10);
   for(let h of S)ring(f,x+h*.074,y,0,.383,.014,amber,91,16,5,0,PI/2);
   if(j%3===0)ell(f,x,y+.381,0,.079,.052,.081,wire,91,10,6)
  }
  for(let s of S){
   f.post(5.281*s,.028,0,1.246,.172,.183,scarlet,94,19);
   for(let y of [.137,.809,1.17])f.post(s*5.281,y,0,.079,.201,.198,metal,91,16);
   ell(f,5.281*s,1.278,0,.146,.117,.144,sun,92,13,8)
  }
  for(let j=0;j<3;j++)tube(f,arrayOf(84,i=>[i*.13-5.399,.471+.081*cos(i*1.947+j*2.094),.071*sin(i*1.947+j*2.094),.058]),j%2?amber:'#eed59a',93,6,121)
 }else if(key==='duck0'){
  f=new Form();
  tube(f,[[0,2.177,-2.1,.425],[0,2.177,-1.958,.633],[0,2.176,-1.119,.802],[0,2.264,-.146,.735],[0,2.337,.892,.641],[0,2.527,1.571,.353],[0,2.639,2.579,.137]],(u,v,p)=>p[1]<1.953?'#f9e9bb':v>.818?scarlet:'#e18616',94,29,36,{ref:[0,1,0]});
  ell(f,0,2.724,.196,.537,.659,1.041,glass,86,29,16);
  for(let s of S){
   grid(f,24,17,(u,v)=>{
    let a=TAU*u;
    return [s*(.142+5.347*v),1.608+.183*pow(v,4)+sin(a)*(.221-.107*v),.816*cos(a)*(1.-.339*v)+.045*v]
   },(u,v)=>v>.907?scarlet:v>.844?white:'#ef9e26',94);
   for(let i=0;i<7;i++){
    let x=s*(.78+i*.096);
    f.box(x,1.675,-.714,.033,.103,.058,graphite,91)
   }
   f.beam([s*1.922,1.661,.117],[s*.452,2.841,.309],.056,.049,metal,91,9);
   f.beam([s*1.236,1.406,.359],[s*1.418,.992,.214],.079,.064,metal,91,8);
   ell(f,1.381*s,1.157,.326,.213,.179,.957,scarlet,94,16,9);
   ell(f,5.451*s,1.73,-.122,.097,.108,.167,s<0?red:'#43ffb3',92,11,7);
   for(let j=0;j<3;j++)ell(f,.668*s,2.074,-1.391+.264*j,.066,.124,.083,black,91,9,6);
   f.box(1.334*s,2.594,2.156,2.481,.142,.761,scarlet,94,0,0,s*-.163)
  }
  ring(f,0,2.178,-1.941,.588,.092,graphite,91,38,8);
  for(let j=0;j<11;j++){
   let a=j*TAU/11;
   f.box(.391*cos(a),2.178+.391*sin(a),-2.016,.47,.074,.111,metal,91,a);
  }
  ell(f,0,2.178,-2.319,.176,.176,.273,ruby,94,19,14)
 }else if(key==='swing0'){
  f=new Form();
  ell(f,0,1.024,0,1.171,.788,.901,scarlet,200,34,21);
  ell(f,0,.791,-.159,1.059,.514,.882,'#f79440',205,19,13);
  for(let s of S){
   for(let i=0;i<4;i++){
    const z=(i-1.5)*.323;
    tube(f,[[.619*s,.629,z,.186],[1.031*s,.652,z,.14],[1.427*s,.783,z+.09,.086],[1.499*s,.336,z+.113,.074],[1.411*s,.031,z+.066,.018]],(u,v)=>v>.68?amber:scarlet,200,9,12)
   }
   tube(f,[[.417*s,1.158,-.639,.179],[.493*s,1.487,-.79,.085],[.477*s,1.821,-.832,.137]],scarlet,200,13,10);
   ell(f,s*.476,1.807,-.861,.166,.188,.157,'#161821',204,15,13);
   ell(f,s*.448,1.852,-1.009,.026,.036,.021,white,208,8,6);
   tube(f,[[.803*s,.864,-.362,.183],[1.279*s,1.097,-.561,.301],[1.32*s,1.511,-.697,.387],[1.521*s,1.883,-.652,.217],[1.394*s,2.176,-.671,.022]],(u,v)=>v>.90?'#8a2717':scarlet,200,15,15);
   tube(f,[[1.134*s,1.491,-.622,.231],[1.046*s,1.796,-.677,.183],[1.116*s,2.113,-.683,.016]],ruby,200,11,9);
   for(let j=0;j<5;j++){
    let a=s*(j+.11)*.371;
    ell(f,sin(a)*1.071,1.578+.047*cos(j*5),-.512*cos(a),.123,.179,.123,ruby,202,11,7)
   }
   tube(f,[[.116*s,1.123,-.978,.036],[.316*s,1.272,-1.132,.024],[.727*s,1.441,-1.111,.017],[.894*s,1.73,-.961,.004]],sun,205,7,11)
  }
  flags={...flags,family:'boss'}

 }else if(key==='block1'){
  swap((k,r,g,b)=>k===0?(g>.53?94:89):91);
  for(let j=0;j<36;j++){
   let a=TAU*j/36;
   let pt=(a,z)=>[1.34*cos(a),1.496+1.34*sin(a),z];
   f.beam(pt(a,-.779),pt(a,.779),.026,.024,j%2?wire:amber,91,6,false);
   if(j%2===0){
    let u=pt(a,-.166);
    f.beam(pt(a-.057,-.762),u,.026,.026,'#dfc9a9',93,5,false);
    f.beam(u,pt(a+.075,.769),.026,.026,'#dfc9a9',93,5,false)
   }
  }
  for(let s of S){
   for(let r of [1.126,1.222,1.259])ring(f,0,1.496,.936*s,r,.017,r>1.19?amber:cedar,91,40,6);
   for(let j=0;j<13;j++){
    let a=TAU*j/13;
    bolt(1.166*cos(a),1.496+1.166*sin(a),-.976,.043,amber)
   }
  }
 }else if(key==='jump1'||key==='lowBamboo'){
  swap((k,r,g,b)=>k===0?89:k);
  let width=key==='jump1'?4.2:1.152;
  for(let s of S){
   let rad=width>2?.523:.559;
   for(let j=0;j<4;j++)ring(f,width*s+(j-1.5)*.062,width>2?.458:.573,0,rad,.042,j%2?amber:'#e4b274',93,19,5,0,PI/2,0,width>2?.458:.593)
  }
 }else if(key==='duck1'||key==='splitFrame'||key==='haz1arch'){
  swap((k,r,g,b)=>k===0?b>g?91:89:k===1?87:91);
  let wide=key!=='haz1arch';
  const width=wide?5.99:1.783,n=wide?52:14;
  for(let j=-n/2;j<=n/2;j++){
   let x=2*width*j/n,h=wide?4.18+.286*pow(x/width,4):4.061;
   f.beam([x,h,wide?-.792:-.29],[x,h+.019,wide?.789:.298],.089,.082,'#3e3843',91,7);
   if(j%2===0)ell(f,x,h,wide?-.78:-.284,.059,.058,.041,amber,91,9,6)
  }
  if(key==='duck1')for(let j=-4;j<=4;j++){
   for(let k=-4;k<=4;k++){
    let y=2.645+k*.116,sh=sqrt(1.-sqScalar((y-2.645)/.752));
    ring(f,j*1.13,y,0,.477*sh,.014,'#9e3112',89,18,5,PI/2,0,0,.577*sh)
   }
   f.post(j*1.13,1.871,0,.209,.13,.126,amber,91,10)
  }
 }else if(key==='swing1'){
  swap((k,r,g,b)=>k===0?89:91);
  for(let j=0;j<36;j++){
   let a=TAU*j/36;
   f.box(1.115*cos(a),1.115*sin(a),0,.11,.183,1.693,'#874916',89,a);
   if(j%3===1)bolt(1.031*cos(a),1.031*sin(a),-.969,.066,amber)
  }
  ring(f,0,0,-.978,.473,.033,amber,91,32,6)
 }else if(key==='haz1bell'){
  for(let i=-2;i<=2;i++){
   let x=i*.698,y=2.366+.212*sin(i*2.04);
   for(let j=-1;j<=1;j++)ring(f,x,y-.191+.043*j,0,.336-.015*j,.014,amber,91,22,5,PI/2);
   ell(f,x,y-.489,0,.086,.09,.082,brass,91,12,7);
   for(let j=0;j<4;j++)f.box(x,y-1.109+.054*j,-.045,.106,.017,.013,amber,91)
  }
 }else if(key==='haz1fan'||key==='haz1saber'||key==='haz1spike'||key==='haz1shut'||key==='silk'){
  swap((k,r,g,b)=>k===2?91:k===0?(r>.64&&g>.571?94:89):k);
  if(key==='haz1saber'||key==='haz1fan'){
   for(let i=0;i<8;i++){let a=TAU*i/8;bolt(.181*cos(a),.181*sin(a),-.203,.036,amber)}
  }
  if(key==='haz1shut')for(let s of S)for(let j=0;j<11;j++)bolt(j*.281-1.405,s*.407,-.205,.031,brass)
 }else if(key==='block2'||key==='jump2'){
  f=new Form();
  if(key==='block2'){
   frostSpine(.119,.035,.246,3.438,.813,-.221);
   for(let j=0;j<14;j++){
    let a=j*TAU/14;
    let x=.967*cos(a),z=.682*sin(a);
    frostSpine(x,.043,z,1.042+R(.229,1.647),R(.251,.462),.342*cos(a));
    ell(f,x,.174,z,.394,.217,.418,snow,236,10,7)
   }
  }else{
   for(let j=-15;j<=15;j++){
    let x=.346*j,sz=R(.236,.398);
    frostSpine(x,.013,.226*sin(j*2),R(.44,1.124),sz,R(-.138,.148));
    ell(f,x,.17,-.239,.413,.257,.518,snow,236,11,7)
   }
   f.box(0,.174,-.841,10.766,.096,.087,'#ff8626',1)
  }
  flags={...flags,family:'boss'}
 }else if(key==='swing2'){
  f=new Form();
  ell(f,0,0,0,1.336,1.346,1.329,snow,40,36,21,(x,y,z,u,v)=>{let r=1+.021*cos(TAU*u*6.)*sin(TAU*v*11.);return [x*r,y*r,z*r]});
  for(let i=0;i<78;i++){
   let y=i/39-1,a=2.399*i,rr=sqrt(1-y*y),d=R(.068,.243);
   ell(f,1.293*rr*cos(a),1.272*y,1.293*rr*sin(a),d,d*.911,d,snow,40,9,6)
  }
 }else if(key==='snowWall'||key==='snowArch'||key==='haz2tunnel'||key==='haz2ice'||key==='haz2drift'||key==='haz2crack'){
  swap((k,r,g,b)=>k===1?1:r>.77&&g>.76?236:g<.339?233:231);
  if(key==='snowWall'||key==='snowArch'){
   for(let j=-6;j<=6;j++){
    let x=.269*j;
    let y=key==='snowWall'?3.675:4.681;
    ell(f,x,y,-.21,.327,.12+R(.01,.149),.566,snow,236,11,6)
   }
  }
  flags={...flags,family:'boss'}
 }else if(key==='duck2'){
  swap((k,r,g,b)=>k===0?94:k===3?86:k===2?91:k);
  for(let j=-1;j<=1;j++){
   let x=j*3.52;
   for(let s of S){
    f.panel(x+s*1.481,2.587,-.874,.093,1.88,.046,.023,gun,91);
    f.beam([x+s*.28,3.864,-.064],[x+s*.091,4.64,-.093],.049,.079,metal,91,9);
    for(let k=0;k<6;k++)bolt(x+s*1.461,2.108+k*.236,-.921,.026)
   }
   for(let i=-3;i<=3;i++)ell(f,x+.388*i,3.924,-.218,.313,.076+.043*cos(i*4.99),.506,snow,40,10,6)
  }
 }else if(key==='haz2sled'||key==='haz2plow'){
  swap((k,r,g,b)=>k===0?94:k===2?(b>r*1.4?86:91):k);
  if(key==='haz2sled'){
   for(let s of S){
    tube(f,[[.944*s,.302,.867,.061],[.941*s,.063,.396,.056],[.917*s,.043,-1.313,.056],[.936*s,.243,-1.655,.049],[.933*s,.571,-1.747,.039]],metal,91,10,19);
    f.box(.896*s,.605,-1.387,.298,.166,.063,sun,92);
    for(let j=0;j<5;j++)bolt(.874*s,.912+j*.216,-.846,.041)
   }
   for(let k=-3;k<=3;k++)f.box(k*.074,.712,-1.332,.038,.271,.047,graphite,91)
  }else{
   for(let s of S){
    for(let j=0;j<5;j++)bolt(1.24*s,.513+j*.24,-1.854,.057);
    f.panel(.896*s,1.718,-1.536,.631,.153,.199,.043,sun,92);
    for(let w of S)ring(f,1.303*s,.661,.882*w,.543,.089,graphite,91,21,7,0,PI/2)
   }
  }
 }else if(key==='block3'){
  swap(k=>k===2?91:k);
  for(let i=0;i<26;i++){
   let a=TAU*i/26,x=cos(a),y=sin(a);
   f.box(.897*x,1.587+.897*y,-1.188,.328,.111,.071,i%2?metal:gun,91,a-.321);
   if(!(i%2))bolt(x*1.053,1.572+1.053*y,-1.244)
  }
  for(let k of S){
   for(let j=0;j<11;j++)f.box(k*1.438,1.057+.103*j,-1.046,.283,.053,.286,gun,91);
   f.post(k*1.301,.149,-.967,2.891,.054,.052,brass,91,9)
  }
 }else if(key==='duck3'){
  for(let s of S){
   pinwheel(s*3.42,2.081,-1.266,.691,17,s>0?ice:'#ff5588');
   for(let j=0;j<9;j++){
    let a=j*.07-.264;
    f.box((2.116+.303*cos(j*.46))*s,2.059+a,-.714,.474,.037,.088,metal,91,s*.129);
    bolt((3.42+.85*cos(a*7))*s,2.081+.696*sin(a*7),-1.027,.046)
   }
   for(let k=0;k<5;k++)f.box(5.043*s,1.657+.086*k,-.711,.623,.042,.113,metal,91);
   f.box(1.094*s,2.646,-.767,.491,.221,.399,graphite,91)
  }
  ell(f,0,2.466,-.671,1.097,.402,.841,glass,86,28,15);
  ell(f,0,2.499,-1.468,.307,.151,.108,red,92,21,10);
  for(let j=-6;j<=6;j++)f.box(.177*j,2.071,-1.281+.011*j*j,.067,.324,.124,gun,91)
 }else if(key==='swing3'){
  swap((k,r,g,b)=>k===2?91:k);
  for(let r of [.618,.721,.887])ring(f,0,0,-.816,r,.062,metal,91,31,6);
  for(let j=0;j<16;j++){let a=TAU*j/16;f.box(.876*cos(a),.876*sin(a),-.846,.376,.089,.151,j%3?gun:ice,j%3?91:92,a+.199)}
 }else if(/^haz3|scanner/.test(key)){
  swap((k,r,g,b)=>k===2?91:k===0?94:k);
  if(key==='haz3taxi'||key==='haz3twin'||key==='scanner')for(let s of S){
   let x=key==='haz3taxi'?1.201:1.026;
   pinwheel(x*s,.093,key==='haz3taxi'?-1.653:-.793,.317,9,ice)
  }
  if(key==='haz3prism')for(let s of S)for(let j=0;j<19;j++){
   let x=s*1.507;
   f.box(x,.333+j*.144,-.336,.242,.061,.212,j%6?gun:metal,91,-.136*s)
  }
  if(key==='haz3disk'){
   ring(f,0,0,-.162,.589,.042,metal,91,28,6);
   for(let j=0;j<13;j++){let a=TAU*j/13;bolt(.619*cos(a),.619*sin(a),-.194,.044)}
  }
 }else if(key==='breaker'||key==='haz0jet'||key==='haz0eddy'){
  swap((k,r,g,b)=>k===1?1:r>.613?40:98)
 }else if(key==='haz0skiff'||key==='haz0net'||key==='haz0mine'||key==='haz0reef'){
  if(key==='haz0reef')swap(k=>k===1?1:84);
  else swap((k,r,g,b)=>k===2?91:k===0?94:k);
  if(key==='haz0skiff'){
   for(let s of S){
    tube(f,[[.968*s,.596,-1.426,.033],[1.077*s,.946,-.941,.04],[1.062*s,1.095,.53,.034],[.967*s,.812,1.564,.046]],metal,91,7,15);
    ell(f,.674*s,.71,-1.574,.173,.081,.138,s>0?red:ice,92,12,7)
   }
  }
 }
 return g.register(key,f,flags)
}

