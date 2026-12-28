// The second stretch introduces a location-specific obstacle. Warnings and
// physics use the same per-lane masks, including each player's own seeker lock.
function makeSignatures(g){
 const add=(name,mesh,opt)=>fitObstacle(g,name,mesh,opt);
 const foam='#effffc',gold='#ffc04a',bark='#8f2c25',iron='#242345';
 let breaker=new Form();
 const profile=[[0,-1.63],[.187,-1.339],[.48,-.886],[.93,-.349],[1.299,-.139],[1.51,-.265],[1.57,-.454],[1.729,-.209],[1.545,.28],[.98,.935],[0,1.388]];
 const hues=['#b8fff9','#41e3ec','#03bdde','#008fd4','#0e75c3','#e2ffff','#eaffff','#90f5ff','#38caed','#187cc9'];
 const crest=(k,j)=>{
  let t=j/12,[y,z]=profile[k];
  return [3.65*(t-.5),y*(.983+.073*sin(2*PI*t)+.041*sin(6*PI*t)),z+.116*sin(4*PI*t)];
 };
 for(let j=0;j<12;j++){
  for(let k=0;k<profile.length-1;k++)breaker.quad([crest(k,j),crest(k,j+1),crest(k+1,j+1),crest(k+1,j)],hues[k],k===0||k===6?1:0);
  let [x,y,z]=crest(6,j);
  breaker.ball(x+.153,y+.061*cos(j*1.72),z-.086,.307,.152+.087*cos(j*3.3),.203,foam,1,7,4,true);
  const [xx,yy,zz]=crest(1,j);breaker.ball(xx+.17,yy,zz-.061,.294,.093,.34,'#a0ffff',1,6,3,true)
 }
 for(let t of [0,12]){
  for(let i=0;i<profile.length-1;i++)breaker.quad([crest(i,t),crest(i+1,t),[t===0?-1.825:1.825,.37,.31]],hues[i]);
 }
 add('breaker',breaker);
 add('foam',new Form().ball(0,0,0,1,1,1,foam,1,6,4,true),{shadows:false});
 // Separately modelled high and low parts let each arch ask for a different gesture.
 let frame=new Form();
 for(let j=-1;j<=1;j++){
  for(let a of [-1,1]){
   let x=j*LANE+1.784*a;
   frame.post(x,.014,0,4.42,.12,.12,bark,0,7).post(x,.01,0,.6,.163,.169,'#525066',2,8);
   for(let y of [.472,1.39,3.78])frame.post(x,y,0,.126,.145,.137,gold,2,8)
  }
 }
 for(let s of S){
  for(let j=0;j<5;j++){
   let x=1.22*j*s+s*.61,k=j*.11;
   frame.box(x,4.26+k*k*2.67,0,1.32,.353,1.45,'#3e3151',0,k*k*1.77*s)
    .box(x,4.062+k*k*2.67,-.652,1.31,.093,.206,gold,1,k*k*1.77*s);
  }
 }
 frame.box(0,3.88,0,11.33,.29,.53,bark).box(0,3.796,-.28,11.41,.08,.116,gold);
 add('splitFrame',frame);
 let low=new Form();
 for(let k=0;k<3;k++){
  let y=.259+k*.32;
  low.beam([-1.624,y,0],[1.624,y,0],.177,.177,k===1?'#f6831c':'#feaf1d',0,10);
  for(let x of [-1.31,-.651,.61,1.405])low.beam([x-.057,y,0],[x+.045,y,0],.185,.185,'#ffd055',0,8)
 }
 for(let s of S)low.box(1.522*s,.604,0,.24,1.15,.41,bark).box(s*1.54,1.12,0,.37,.138,.49,gold);
 add('lowBamboo',low);
 let high=new Form();
 for(let k=-1;k<=1;k++){
  let x=k*1.06;
  high.panel(x,2.652,0,1.052,2.241,.18,.172,k===0?'#a73246':'#be2e33')
   .box(x,1.717,-.109,1.024,.11,.094,gold,1)
   .box(x,3.531,-.11,.954,.077,.105,gold)
   .panel(x,2.895,-.109,.649,.649,.083,.091,'#ff972f',0,PI/4)
   .panel(x,2.888,-.167,.398,.398,.049,.063,'#8e2332',0,PI/4);
  for(let j of S)high.post(x+j*.34,1.295,0,.3,.059,.105,gold,0,7)
 }
 add('silk',high);
 // Packed snow slabs with a crystalline cap and a separate overhanging lintel.
 let slab=new Form().panel(0,1.775,0,3.6,3.638,1.36,.21,'#3271bc',3);
 for(let k=0;k<4;k++){
  for(let a of S){
   let x=a*.87+(k%2?.16:-.16),y=.483+.808*k;
   slab.panel(x,y,-.702,1.67,.77,.285,.093,k%2?'#74d2fe':'#62aef1',3);
   slab.box(x-.278,y+.231,-.878,.726,.075,.04,'#b7f3ff',1,.058);
  }
 }
 for(let a of S){
  slab.box(1.663*a,1.84,-.78,.223,3.539,.453,'#38498d')
   .box(1.667*a,1.838,-1.009,.129,3.404,.054,'#86fff7',1);
 }
 for(let k=-3;k<=3;k++){
  let x=k*.51;slab.ball(x,3.578,0,.517,.44+.156*sin(k*2),.961,'#e8fbff',0,8,4,true);
  slab.post(x,3.166-.27*cos(k*2.1),-.898,.54,.009,.14,'#b4efff',3,6)
 }
 add('snowWall',slab);
 let lintel=new Form().panel(0,4.144,0,11.51,.93,1.45,.28,'#437bbc',2)
  .box(0,3.92,-.805,11.09,.15,.16,'#76ffea',1);
 for(let k=-9;k<=9;k++){
  let x=k*.602;
  lintel.ball(x,4.56,0,.632,.29+.19*hash(k*231+15),.841,foam,0,8,4,true);
  let l=.23+hash(855*k)*.63;
  lintel.post(x,3.91-l,-.483,l,.013,.246,'#9deaff',3,6);
 }
 add('snowArch',lintel);
 // The scanner follows the car until its pulse changes from gold to red.
 let drone=new Form().panel(0,0,0,2.83,.92,1.306,.38,iron,2)
 .panel(0,.31,.097,1.905,.651,1.047,.207,'#9689c3')
 .hoop(0,0,-.667,.452,.115,'#5d58a4',2,18)
 .ball(0,0,-.68,.376,.374,.226,'#f9ae2a',1,11,6);
 for(let a of S){
  drone.box(a*1.071,.04,-.627,.477,.106,.179,'#fa2f89',1);
  drone.box(a*1.439,.312,.027,.335,1.263,.722,'#5a54c6',2,-a*.405)
  .box(a*1.598,.615,-.403,.327,.51,.172,'#63fff7',1,-a*.405)
  .hoop(a*.938,-.624,.097,.298,.081,'#15c1ef',1,12,0,PI/2);
 }
 add('scanner',drone);
 let field=new Form();
 for(let k=-2;k<=2;k++){
  const x=k*.664;
  field.box(x,1.791,.017,.173,3.555,.153,'#ff143d',1);
  field.box(x,1.791,-.104,.058,3.555,.063,'#ffe2ba',1);
 }
 field.panel(0,.08,0,3.37,.152,.551,.056,'#fe253a',1);
 add('firewall',field,{shadows:false});
 const aim=new Form().hoop(0,0,0,.882,.064,'#ffcf18',1,20);
 for(let j=0;j<4;j++){
  let a=j*PI/2;
  aim.box(.956*cos(a),.956*sin(a),-.061,.712,.11,.094,'#fff047',1,a)
 }
 aim.ball(0,0,.02,.158,.158,.127,'#ffb916',1,9,4);
 add('reticle',aim,{shadows:false});
}
function placeSignature(g,c,p,e,z){
 const t=c.time,put=(...args)=>g.put(...args);
 const lift=6.1*smooth((-z+.16)/5.98);
 if(e.type==='wave'){
  for(let j=-1;j<=1;j++)if(e.cells[j+1]!=='.'){
   let x=j*LANE;
   g.flatShadow(x,z,2.2,1.869,0,.6);
   put('breaker',x,.02,z,0,1,.941+.085*sin(t*4.25+j),1);
   put('up',x,1.073,z-1.389,0,.91);
   for(let k=0;k<13;k++){
    const f=(hash(j*31+k)+t*1.29)%1;
    let a=.061+.105*hash(171*k+26*j);
    put('foam',x+3.64*hash(458*k+29*j)-1.82,1.53+3.6*f*(1-f)+.27*sin(7*k+.4*t),z-.42-f*1.03,0,a,.073+f*.11,a)
   }
  }
 }else if(e.type==='split'){
  put('splitFrame',0,lift,z);
  for(let j=-1;j<=1;j++){
   const x=LANE*j,bamboo=(e.above&bit(j))!==0;
   put(bamboo?'lowBamboo':'silk',x,bamboo?.053:lift,z,0,1,1,1,bamboo?0:.041*sin(3.63*t+j),0);
   put(bamboo?'up':'down',x,bamboo?.799:1.891+lift,z-.531,0,.959);
   g.flatShadow(x,z,2.32,1.63,0,.45)
  }
 }else if(e.type==='slalom'){
  put('snowArch',0,lift,z);
  for(let j=-1;j<=1;j++)if(e.cells[j+1]!=='.'){
   let x=j*LANE,drop=4.21*smooth(-z/5.74);
   put('snowWall',x,-drop,z);
   if(z> -3.75)put('stop',x,1.869-drop,z-1.243,0,1.19);
   g.flatShadow(x,z,2.104,1.78)
  }else put('pad',j*LANE,.016,z-.85,0,.361,1,.81)
 }else if(e.type==='seeker'){
  let locked=e.id===p.lock?.id, x=(locked?p.lock.lane:p.x)*LANE;
  put('scanner',x,3.93+lift+.119*sin(t*4.37),z,0,1,1,1,0,locked?0:.074*sin(t*4));
  if(locked){
   put('firewall',x,0,z);put('stop',x,1.777,z-.35,0,.948);
   put('warn',x,0,z-2.03,0,1.65,1,1.05);
   if(z>-.3)put('glow',x,1.82,z-.238,0,2.24,3.,1,0,0,'#ff0f21',.27);
  }else{
   put('reticle',x,1.76,z,0,1.11,1.11,1,0,t*2.67);
   put('sparkFloor',x,.052,z,0,1.94,1,3.88,0,0,'#ffd017',.61)
  }
 }
}
