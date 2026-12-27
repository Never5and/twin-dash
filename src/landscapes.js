// Hand-built environments. Slotted road sections bend in the vertex shader.
const S=[-1,1],fogWhite='#fff9dd',chrome='#b9cee1',ink='#162340',sunGold='#ffd465';
function makeLandscapes(g){
 const add=(name,f,flags)=>g.register(name,f,flags),no={shadows:false};
 for(let m=0;m<4;m++){
  let road=new Form(),rail=new Form();
  const col=['#576882','#815a53','#617fa1','#333356'][m],
   line=['#ff6350','#eead51','#399ef6','#f646e8'][m],
   line2=['#fff9ed','#987048','#effbff','#36f8ff'][m],
   post=['#fcfaf1','#902c22','#89a3ca','#343861'][m];
  for(let j=0;j<8;j++){
   let a=j*1.5,b=a+1.5;
   road.quad([[-5.67,0,a],[5.67,0,a],[5.67,0,b],[-5.67,0,b]],col,10);
   for(let t of S){
    const x=t*5.65,q=a+.75;
    road.box(x,.045,q,.38,.115,1.501,j%2?line:line2,m===3?1:0);
    road.box(t*6.34,-.135,q,1.08,.35,1.51,m===1?'#96533b':m===2?'#d5ecff':m===3?'#232754':'#d1d3c1');
    if(j%2===0&&m!==1){
     road.box(t*5.88,.066,q,.093,.022,.38,m===3?'#adffff':line2,1);
    }
    if(m===1){
     rail.box(t*6.39,.24,q,.22,.18,1.53,'#842019');
     rail.box(t*6.39,.77,q,.21,.164,1.53,'#db4225');
     rail.box(t*6.39,.855,q,.205,.038,1.53,'#ffb542');
     if(j%2===0){
      rail.box(t*6.39,.57,q,.28,1.14,.28,'#c43520');
      rail.box(t*6.39,.19,q,.39,.35,.39,'#44303b');
      rail.box(t*6.39,1.08,q,.33,.12,.33,'#163043');
      rail.post(t*6.39,1.14,q,.20,.16,.046,'#ffc353',2,8)
     }else{
      for(let sign of S)rail.box(t*6.39,.532,q,.085,.065,1.55,'#ef9a4b',0,0,.31*sign);
     }
    }else if(m===3){
     rail.box(t*6.17,.26,q,.47,.5,1.51,'#23234a');
     rail.box(t*6.17,.524,q,.49,.045,1.51,t===1?line:line2,1);
     rail.box(t*5.92,.153,q,.019,.042,1.51,line2,1);
     if(j%2===0){
      rail.box(t*6.29,.72,q,.26,.52,.23,'#5c6fbf',2,t*-.28);
      rail.box(t*6.32,.966,q,.26,.052,.27,'#7dfffe',1);
     }
    }else{
     const edge=m===0?'#ebf4f6':'#869acc';
     rail.box(t*6.22,.61,q,.14,.16,1.52,edge,2);
     rail.box(t*6.22,.31,q,.094,.092,1.51,m===0?'#60cdd6':'#4786cf');
     if(j%2===1){
      rail.box(t*6.24,.415,q,.19,.774,.256,post);
      rail.box(t*6.24,.72,q,.216,.093,.315,m===0?'#1389ab':'#384994');
      rail.box(t*6.24,.808,q,.21,.080,.28,j%4===1?'#fff6c0':line,1);
     }
     if(m===2)rail.box(t*6.21,.743,q,.21,.118,1.56,'#ecf8ff');
    }
   }
  }
  add('road'+m,road,no);add('rail'+m,rail);
  let pad=new Form();
  for(let j=0;j<3;j++)for(let t of S)pad.box(t*.467,.015,-j*.68,1.05,.016,.19,'#ffffff',1,0,0,t*.435);
  add('ribbon'+m,pad,no)
 }
 const sea=new Form();
 for(let i=0;i<4;i++)sea.quad([[-110,-2.08,i*6],[110,-2.08,i*6],[110,-2.08,i*6+6],[-110,-2.08,i*6+6]],'#23bcd0',11);
 add('sea',sea,no);
 const sail=new Form().beam([-1.6,0,0],[1.7,0,0],.47,.33,'#f6f2df',0,8);
 sail.box(0,.19,0,3.46,.21,.90,'#114971').post(0,.28,0,4.95,.044,.031,'#fcf9f1');
 sail.quad([[-1.46,.63,0],[-.12,.69,.14],[-.12,4.98,.06]],'#fffef3');
 sail.quad([[.14,.68,.02],[1.8,.64,.14],[.14,4.46,.02]],'#ff6931');
 sail.quad([[.08,2.46,-.03],[1.067,2.44,.08],[.075,4.70,-.04]],'#fffad7');
 sail.quad([[0,5.11,0],[.72,5.245,0],[0,5.47,0]],'#ff4d33');
 add('yacht',sail,no);
 let ring=new Form().hoop(0,0,0,.46,.116,'#f84e30',0,24);
 for(let j=0;j<4;j++)ring.hoop(0,0,0,.46,.122,'#fcffe9',0,3,0,0,.41,j*PI/2-.21);
 add('lifeBuoy',ring);
 let palm=new Form();
 for(let i=0;i<9;i++){
  const stem=k=>[.024*k*k-.14*k,.545*k,.054*k];
  palm.beam(stem(i),stem(i+1),.26-i*.011,.226-i*.011,i%2===0?'#ac6a3a':'#885438',0,8)
 }
 for(let j=0;j<12;j++){
  let a=j*2.39996,r=2.94-.149*(j%4),lean=j%2?.75:1.47;
  let mid=(t,w)=>[.69+cos(a)*r*t-sin(a)*w,4.82+lean*sin(PI*.98*t)+t*(j>8?1.35:-.54)-.21*abs(w),.49+sin(a)*r*t+cos(a)*w];
  for(let k=0;k<6;k++)for(let h of S){
   let s=k/6,t=(k+1)/6,b=sin((s+.03)*3.04)*.55,c=sin((t+.03)*3.04)*.56;
   let col=(h===1?['#60bd49','#48be4e','#9ed63d']:['#0c975d','#16875d','#49ba46'])[j%3];
   palm.quad([mid(s,0),mid(s+.014,b*h),mid(t+.077,c*h),mid(t,0)],col)
  }
 }
 for(let j=0;j<3;j++)palm.ball(.7+.2*cos(j*2.1),4.71,.49+.26*sin(j*2.1),.23,.27,.23,'#845332',0,7,4,true);
 add('palm',palm);
 let cliff=new Form().post(0,-6,0,5.84,1.23,1.03,'#c08863',0,11)
 .post(0,-.2,0,.26,1.035,1.01,'#eabd87',0,11).post(0,.055,0,.13,1.03,.998,'#7ac861',0,11);
 add('isle',cliff,no);
 let house=new Form().box(0,1.24,0,3.85,2.46,3.55,'#fff4d7');
 for(let h of S){
  house.box(h*1.04,2.79,0,2.4,.22,4.09,'#e16139',0,-h*.385);
  house.box(h*1.16,1.52,-1.78,.75,1.12,.14,'#20587e');
  for(let t of S)house.box(h*1.16+t*.46,1.52,-1.82,.20,1.13,.09,'#248fc3');
 }
 for(let t of S)house.quad([[-1.82,2.4,t*1.76],[1.82,2.4,t*1.76],[0,3.24,t*1.76]],'#f7e8c4');
 house.box(0,.88,-1.79,.84,1.75,.1,'#2281b6').box(1.33,3,1,.45,1.25,.57,'#e68953');
 add('coasthouse',house);
 const tower=new Form().post(0,0,0,.79,2.08,2,'#576a7a',0,15);
 for(let j=0;j<5;j++){
  tower.post(0,.75+j*2.,0,2.04,1.965-j*.148,1.82-j*.148,j%2?'#fc4c32':'#fff9df',0,15);
  tower.box(0,1.62+j*2,-(1.925-j*.148),.49,.81,.105,'#1f5078');
 }
 tower.post(0,10.6,0,.39,1.43,2.016,'#253458',0,16).post(0,10.99,0,.21,2,2,'#fff2db',0,16);
 tower.post(0,11.28,0,1.74,1.08,1.08,'#fcb950',1,12).post(0,13.03,0,.88,1.56,.3,'#fa3d27',0,16).post(0,13.84,0,1,.074,.043,'#294362');
 tower.hoop(0,11.94,0,1.96,.054,'#23496b',0,20,0,PI/2);
 for(let j=0;j<12;j++){
  let x=cos(j*PI/6),z=sin(j*PI/6);
  tower.post(x*1.95,11,z*1.95,.99,.05,.05,'#253d59',0,5);
  tower.post(x*1.083,11.2,z*1.083,2,.071,.069,'#284666',0,6);
 }
 add('light',tower);
 let mill=new Form().post(0,0,0,14,.48,.22,'#edf8ff',0,11).ball(0,14,0,.52,.55,.81,'#ffffff');
 let wings=new Form().ball(0,0,-.20,.4,.4,.44,'#eb6b46',0,8,4);
 for(let j=0;j<3;j++){
  let a=j*TAU/3;
  function p(t,w){return [cos(a)*t-sin(a)*w,sin(a)*t+cos(a)*w,-.04*t]}
  wings.quad([p(0,-.12),p(1.68,-.4),p(7,-.23),p(6.9,-.1),p(1.7,.21),p(0,.16)],'#fffef4');
  wings.quad([p(5.9,-.26),p(6.4,-.25),p(6.4,0),p(5.9,.012)],'#f36841');
 }
 add('windmill',mill,no);add('wings',wings,no);
 let pennant=new Form().post(0,0,0,4.21,.068,.046,'#18335b',2,6);
 pennant.quad([[0,1.82,0],[1.02,2.12,.03],[1.15,3.93,.02],[0,4.22,0]],WHITE);
 for(let y of [2.25,2.91])for(let h of S)pennant.box(.52+h*.21,y,-.029,.566,.14,.035,[1.6,1.6,1.6],1,-h*.58);
 add('pennant',pennant);
 makeAutumn(add);makeWinter(add);makePort(add);
}

function makeAutumn(add){
 let lantern=new Form().ball(0,0,0,.42,.5,.42,'#ff4c17',1,12,7);
 for(let h of S){
  lantern.post(0,h*.45-.055,0,.104,.27,.27,'#753326',0,10);
  lantern.hoop(0,h*.325,0,.32,.027,'#ffcf47',1,12,0,PI*.5)
 }
 lantern.post(0,-.74,0,.245,.031,.031,sunGold,1,6).post(0,-.89,0,.19,.087,.05,'#ec2328',1,7);
 for(let j=0;j<8;j++){
  let x=.4*cos(j*PI/4),z=.4*sin(j*PI/4);
  for(let t of S)lantern.beam([x*.56,.44*t,z*.56],[x,.12*t,z],.009,.013,'#ffae38',1,4)
 }
 add('lamp',lantern);
 let post=new Form().box(0,1.85,0,.265,3.7,.28,'#b82b17').box(0,.37,0,.54,.74,.55,'#413747')
 .box(0,3.53,0,1.89,.248,.35,'#92321d').box(0,3.72,0,2.15,.1,.52,'#3e2d3c');
 for(let t of S)post.box(.828*t,3.775,0,.65,.12,.55,'#41304a',0,t*.353);
 post.box(0,3.85,0,.5,.15,.6,'#ffc75a',2);
 for(let y of [.78,2.97,3.31])post.box(0,y,0,.32,.095,.34,'#ffe294',2);
 add('lampStand',post);
 const base=new Form().post(0,-37,0,35,4.6,3,'#735779',0,9)
 .post(0,-8,0,7,4.15,3.71,'#926676',0,9)
 .post(0,-2.35,0,2.35,3.77,3.53,'#c47453',0,9)
 .post(0,-.22,0,.36,3.61,3.3,'#e78e37',0,10);
 for(let j=0;j<9;j++){
  let a=j*.698;
  base.post(cos(a)*3.6,-19,sin(a)*3.6,15+3*cos(5*a),.66,.5,j%2?'#976e81':'#ad796e',0,5);
 }
 add('pillar',base,{shadows:false});
 const r=randomStream(488);
 for(let v=0;v<3;v++){
  let tree=new Form().post(0,0,0,3.99,.285,.19,'#453047',0,8);
  const colors=[['#b72b17','#ee4315','#ff7731'],['#de5913','#ff9121','#ffd43b'],['#8e1541','#d41d2f','#fa422b']][v];
  for(let j=0;j<9;j++){
   let a=j*2.4,b=j<7?1.55+r()*.48:.65*r(),x=cos(a)*b,z=sin(a)*b;
   let y=3.26+j*.285+r()*.42;
   tree.beam([0,1.26+j*.29,0],[x*.68,y-.73,z*.68],.151,.115,'#643635',0,7);
   tree.beam([x*.68,y-.73,z*.68],[x,y+.2,z],.124,.074,'#482737',0,6);
   tree.ball(x,y,z,1.43,.84,1.44,colors[0],0,7,4,true);
   tree.ball(x,y+.34,z,1.54,.926,1.52,colors[1],0,8,4,true);
   for(let k=0;k<3;k++){
    let s=r()*TAU;
    tree.ball(x+cos(s)*.77,y+.84+r()*.22,z+sin(s)*.77,.84,.54,.84,colors[2],0,6,3,true);
   }
  }
  add('maple'+v,tree);
 }
 let temple=new Form().box(0,.31,0,4.35,.62,4.35,'#713328');
 function eaves(f,y,r,h){
  let point=(j,x,z,top=0)=>tx(axes(j*PI/2),0,y,0,[x*r,h*z+.53*pow(abs(x),4)+top,(1-.59*z)*r]);
  for(let j=0;j<4;j++){
   for(let i=0;i<10;i++){
    let a=i*.2-1,b=a+.2;
    f.quad([point(j,a,0),point(j,b,0),point(j,b*.41,1),point(j,a*.41,1)],i%2?'#324054':'#3b415a');
    f.quad([point(j,a,0),point(j,b,0),point(j,b,0,-.185),point(j,a,0,-.185)],'#f9b952');
    if(i%2===0)f.beam(point(j,a,0,.04),point(j,a*.41,1),.08,.061,'#516079',0,5);
   }
   f.beam(point(j,1,0),point(j,.41,1),.125,.106,'#824b35',0,7)
  }
 }
 for(let j=0;j<3;j++){
  let y=.62+j*2.74,d=1.8-j*.23;
  temple.box(0,y+1.07,0,d*2,2.14,d*2,'#a33225');
  for(let t of S){
   for(let n of [-1,0,1]){
    temple.box(n*d*.635,y+1.05,t*d,d*.466,1.49,.06,'#ffbf44',1);
    temple.box(t*d,y+1.05,n*d*.635,.06,1.49,d*.466,'#ffac3d',1);
    temple.box(n*d*.635,y+1.05,t*d,.067,1.49,.081,'#702819');
    temple.box(t*d,y+1.05,n*d*.635,.081,1.49,.069,'#702819');
   }
   for(let h of S)temple.post(t*d,y,h*d,2.15,.16,.136,'#e04120',0,6);
  }
  temple.box(0,y+1.86,0,d*2.5,.49,d*2.5,'#cb481e');
  eaves(temple,y+2,d*1.76,1.17);
 }
 temple.post(0,9.17,0,1.91,1.51,.09,'#343246',0,4);
 temple.ball(0,11.16,0,.31,.4,.31,sunGold,2,8,4);temple.post(0,11,0,1.31,.081,.01,'#ffce67');
 add('pagoda',temple);
 let arch=new Form();
 for(let t of S){
  arch.post(6.71*t,0,0,8.51,.369,.27,'#d93e23',0,10);
  arch.post(6.71*t,0,0,1.16,.515,.47,'#523644');
  for(let y of [1.17,5.7,6.18,7.63])arch.post(6.71*t,y,0,.126,.36,.36,'#ffc450');
  arch.beam([6.62*t,5.74,0],[4.57*t,7.44,0],.19,.24,'#b7331a');
  arch.box(7.86*t,8.35,0,2.7,.36,1.52,'#293045',0,.23*t);
 }
 arch.box(0,6.99,0,16.09,.51,.53,'#b7361e').box(0,7.756,0,16.58,.62,.47,'#ee511c')
 .box(0,8.088,0,14.07,.39,1.54,'#38324d').box(0,8.33,0,14.22,.097,1.55,'#ecaa46');
 arch.panel(0,7.34,-.46,3.08,1.48,.21,.13,sunGold).panel(0,7.34,-.618,2.89,1.28,.125,.09,'#342437');
 for(let j of [-1,0,1])arch.box(j*.684,7.33,-.692,.488,.488,.04,'#ffc550',1,PI/4);
 add('arch',arch);
 const drift=new Form();
 for(let i=0;i<6;i++)drift.ball(r()*15-7,-1.5+r()*2,i*3.2,7,3,5,'#f6c8b1',0,8,4);
 add('mist',drift,{shadows:false});
}

function makeWinter(add){
 let pine=new Form().post(0,.03,0,2.02,.245,.149,'#502b34',0,6);
 for(let i=0;i<4;i++){
  let w=1.62-i*.26,y=.92+i*1.19;
  pine.post(0,y,0,2.57,w,.015,i%2?'#24596e':'#1a4763',0,9);
  pine.post(0,y+.35,0,2.4,w*.94,.019,i%2?'#b0e7ff':'#ebfbff',0,9);
  for(let j=0;j<9;j+=2){
   let a=j*TAU/9;
   pine.ball(.69*w*cos(a),y+.48,.69*w*sin(a),.328*w,.28,.29*w,'#d9f2ff',0,5,3,true);
  }
 }
 add('fir',pine);
 let island=new Form().post(0,-7,0,6.64,1.5,1.03,'#5789c9',3,11)
 .post(0,-.61,0,.71,1.04,1,'#9ccfff',3,11).ball(0,.012,0,1.08,.32,1.081,'#f9fdff',0,11,4,true);
 add('snowbank',island,{shadows:false});
 let house=new Form().box(0,1.66,0,5.5,3.26,4.4,'#884f48');
 for(let j=0;j<10;j++)house.box(0,j*.314+.21,0,5.62,.08,4.44,'#59364c');
 for(let t of S){
  house.box(1.59*t,4.3,0,4.065,.368,5.47,'#303563',0,-t*.64);
  house.box(1.59*t,4.59,0,4.31,.395,5.71,'#ffffff',0,-t*.64);
  house.quad([[-2.836,3.22,2.206*t],[2.836,3.22,2.206*t],[0,5.49,2.206*t]],'#723f42');
  for(let k of S){
   house.box(t*1.76,1.851,k*2.26,1.085,1.45,.1,'#382c4d').box(t*1.76,1.86,k*2.32,.91,1.28,.09,'#ffab36',1)
   .box(t*1.76,1.86,k*2.38,.076,1.33,.072,'#81373a').box(t*1.76,1.86,k*2.38,1,.076,.072,'#81373a');
   house.box(t*2.79,1.773,k*1.18,.085,1.18,1.,'#ffc453',1);
  }
  house.box(0,1.16,t*2.26,1.19,2.25,.22,'#473352').box(0,1.89,t*2.402,.72,.555,.085,'#ffda82',1);
  house.box(0,3.96,t*2.257,.81,.81,.119,'#ffc04a',1,PI/4)
 }
 house.box(1.58,5.36,1.08,.76,1.785,.73,'#a25850').box(1.58,6.215,1.08,.96,.254,.93,'#eef7ff');
 add('cabin',house);
 let icicle=new Form();
 for(let j=0;j<4;j++){
  let end=[sin(j*1.72)*1.3,2.3+1.32*sin(j*3.86)+.73,cos(j*1.72)*1.1];
  icicle.beam([.54*sin(j*1.72),0,.46*cos(j*1.72)],end,.607,.25,j%2?'#5dc4ff':'#86e6ff',3,5);
  icicle.beam(end,[end[0]*1.32,end[1]+.917,end[2]*1.32],.255,.001,'#cbffff',3,5);
 }
 add('iceCluster',icicle);
 let cable=new Form().post(0,0,0,10,.273,.212,'#54698a',0,6)
 .box(0,9.88,0,4.44,.236,.42,'#788fa1').box(0,1,0,.72,2,.72,'#ee4147');
 for(let h of S){
  cable.beam([0,8,0],[1.94*h,9.88,0],.081,.098,'#7d96b8');
  cable.box(h*2.088,10.078,0,.35,.31,.29,'#172c51');
  cable.box(h*2.088,10.26,12,.085,.084,24,'#39385c');
 }
 add('lift',cable);
 let car=new Form().panel(0,0,0,1.96,1.77,1.85,.41,'#f04b32').panel(0,.173,0,2,1.07,1.877,.28,'#152448',2);
 car.box(0,.862,0,1.89,.18,1.83,'#ebf7ff');
 for(let t of S){
  car.box(0,.15,t*.95,.088,1.24,.04,'#ba473e');
  car.box(t*.98,.15,0,.073,1.24,.082,'#d84627');
  car.box(0,-.49,t*.94,1.46,.134,.036,'#ffd561',1);
 }
 car.post(0,.9,0,.93,.062,.06,'#304575',2,6);
 add('liftCar',car);
 let pole=new Form().post(0,0,0,3.35,.109,.075,'#394774',0,7);
 for(let y of [.68,1.49,2.36])pole.post(0,y,0,.39,.124,.117,'#ff5342',0,7);
 pole.ball(0,3.39,0,.279,.28,.276,'#ffe083',1,8,4);
 add('snowpole',pole);
}
function makePort(add){
 for(let m=0;m<4;m++){
  let tower=new Form(),a=['#302556','#25356a','#21365f','#4a3274'][m],
   b=['#f989ff','#6aebfc','#9088ff','#ffc955'][m];
  for(let j=0;j<=2;j++){
   let w=5-j*.96,h=j*5-9;
   tower.box(0,h,0,w,5.15,w,a,12).box(0,h+2.42,0,w*1.03,.38,w*1.03,'#232449');
   tower.box(0,h+2.53,0,w*1.059,.082,w*1.059,b,1);
   for(let t of S){
    tower.box(t*(w*.5-.09),h,0,.259,4.9,w*1.04,'#503875');
    if(m%2===1)tower.box(t*w*.52,h,0,.085,4.95,.065,b,1);
   }
  }
  tower.post(0,3.6,0,2.54,.12,.071,'#303460',0,6).ball(0,6.17,0,.18,.14,.19,b,1,6,4);
  add('spire'+m,tower,{shadows:false})
 }
 let orb=new Form().ball(0,0,0,1.86,1.74,4.13,'#bfceef',2,16,10)
 .box(0,-1.84,0,1.37,.75,2.73,'#373c77').box(0,-1.71,0,1.48,.173,2.9,'#1ffcff',1);
 for(let h of S){
  orb.box(h*1.09,0,3.1,2.12,.116,1.364,'#ff5aac');
  orb.box(0,h*1.29,3.09,.2,2.15,1.22,'#6a4be7');
  orb.hoop(0,0,h*1.72,1.64,.101,'#fd55b1',1,20);
  orb.hoop(0,0,h*1.45,1.72,.048,'#243369',0,20)
 }
 add('blimp',orb,{shadows:false});
 let craft=new Form().panel(0,0,0,1.7,.58,3.56,.25,'#a6b4e9',2).ball(0,.21,0,.77,.41,1.53,'#253565',2,10,5);
 for(let t of S)craft.box(t*1.18,-.12,0,.91,.133,1.93,'#713fff').box(t*.56,0,-1.82,.46,.13,.084,'#00fbff',1);
 add('taxi',craft,{shadows:false});
 let pylon=new Form().box(0,3.2,0,.84,6.48,1.22,'#393064',2).box(0,3.37,-.635,.52,5.87,.087,'#2cfff2',1)
 .box(0,4.588,0,1.45,.12,1.62,'#fe46d1',1).box(0,6.7,0,1.47,.52,1.56,'#8769dd',2);
 for(let t of S)pylon.box(t*.42,7.86,0,.203,2.22,.42,'#fc5be8',1,t*.191);
 add('neonPillar',pylon);
 let bridge=new Form().hoop(0,0,0,9,.48,'#44387d',2,32,0,0,PI)
  .hoop(0,0,-.31,8.89,.22,'#5cffff',1,32,0,0,PI).hoop(0,0,-.31,9.39,.077,'#ff57ff',1,32,0,0,PI);
 for(let j=0;j<7;j++){
  let t=j*PI/6;
  bridge.box(9.12*cos(t),9.12*sin(t),0,1.62,.66,1.58,'#292d57',2,t)
  .box(9.12*cos(t),9.12*sin(t),-.845,1.44,.206,.18,'#feaaff',1,t);
 }
 add('loop',bridge);
 const sign=new Form().panel(0,0,0,3.57,2.24,.34,.25,'#303157',2).panel(0,0,-.204,3.36,2.03,.108,.268,'#685cd1',1);
 for(let x of [-.89,0,.89])for(let h of S)sign.box(x,.341*h,-.295,.985,.287,.061,'#9fffff',1,-h*.784);
 add('chevron',sign);
}

function placeLandscapes(g,c,p){
 let m=c.map,d=p.z,t=c.time,far=g.tier===0?114:147,span=c.aspect;
 const put=(...a)=>g.put(...a);
 for(let i=floor(d/12)-1;i<=floor((d+far)/12);i++){
  let z=i*12-d;put('road'+m,0,0,z);
  if(z<116)put('rail'+m,0,0,z);
  if(i%5===1)for(let s of S)put('ribbon'+m,4.58*s,.01,z,0,.42,1,.77,0,0,m===3?'#8ee8ff':m===1?'#d39c64':'#a1bfd1');
 }
 function line(step,extra,start,fn){
  for(let i=floor((d-extra)/step)-1;i*step+extra<d+far;i++){
   let z=i*step+extra-d;
   if(z<start)continue;
   fn(i,z,hash(i*731+4113),hash(i*271+9731))
  }
 }
 if(m===0){
  line(24,0,-25,(j,z)=>put('sea',0,0,z));
  line(34,13,-11,(j,z,a,b)=>{
   let s=(j%2===0)?1:-1;
   for(let sign of S){
    let coast=sign===s;
    if(coast||b>.61){
     let x=sign*(11.86+2.91*a+(coast?0:5.48));
     put('coast',x,a,z,0,5.02,1.64,6.87);
     if(z<92&&g.tier){
      put('tide',x,-2.036,z,.022*sin(t*.82+j),5.1+.071*sin(t+2*j),1,6.97+.11*cos(t+j));
      put('shrub',x-sign*2.71,a,z+.57,3*b,.84);
      put('flowers',x-sign*3.32,a+.03,z-1.33,j,1.11);
      put('shrub',x+sign*.51,a,z+3.838,b*5,1.18);
      if(a<.54)put('beach',x+sign*1.12,a,z+1.01,a*3,.943);
     }
     put('palm',x-sign*2.02,a+.04,z-2.31,b*TAU,.96+.47*b);
     if(z<92)put('palm',x+sign*1.6,a-.03,z+3.1,a*TAU,.76+b*.15);
     if(a>.54)put('coasthouse',x+sign*1.47,a-.1,z,-sign*.47,.92);
    }else{
     let x=sign*(16+10*a);
     put('yacht',x,-1.87+.16*sin(t*1.72+j),z,b+.21,1.46,1.46,1.46,.046*sin(t+j),.06*cos(j+t*.6));
    }
   }
  });
  line(73,39,-21,(j,z,a,b)=>{
   let s=j%2?1:-1,x=s*(23.+a*6.);
   put('coast',x,.04,z,0,7.46,1.34,7.8);
   if(g.tier&&z<103){
    put('tide',x,-2.036,z,.018*sin(t),7.64+.12*sin(t+j),1,8.01);
    for(let k of S)put('shrub',x-s*3.27,0,z+3.27*k,a,1.5);
   }
   if(j%3===0){
    put('light',x,.05,z,.16,1.08);
    put('glow',x,13.01,z-1.41,0,2.2,2.3,1,0,0,'#ffcd59',.42+.15*sin(t*2));
    put('coasthouse',x+s*4,.12,z-2.33,-s*.51,.9)
   }else{
    put('windmill',x,-.26,z,0,1.24);put('wings',x,17.10,z-.97,0,1.24,1.24,1.24,0,t*.92+j);
   }
   let u=-s*36;
   for(let k=0;k<2;k++){
    let zz=z+(k-.5)*16.9;
    put('windmill',u,-2.24,zz,-s*.54,1.32);
    put('wings',u+s*.56,16.24,zz-.92,-s*.54,1.32,1.32,1.32,0,t*.97+j+k)
   }
  });
  if(g.tier)line(71,23,-19,(j,z,a,b)=>{
   for(let k=0;k<4;k++){
    let x=-18+36*a+cos(t*.21+j)*7+k*1.37,y=7.4+5.7*b+sin(t*2.43+j+k)*.18+k*.59,Z=z+6.73*cos(k*.81);
    put('gull',x,y,Z,0,1.245);
    for(let h of S)put('gullWing',x,y,Z,h===1?0:PI,1.31,1.04,1.258,0,h*.457*sin(t*5.478+k));
   }
  });
  line(18,3,-5,(j,z,a,b)=>{
   for(let h of S){
    if(j%3===0)put('pennant',h*6.62,.08,z,h===-1?PI:0,.92,.99,1,0,0,j%2?'#ff6235':'#0fa6c0');
    else put('lifeBuoy',h*6.05,.808,z,h*1.14,.63);
   }
  })
 }else if(m===1){
  line(14,3,-14,(j,z,a,b)=>{
   for(let h of S){
    let v=hash(j*8821+h*431);
    let X=h*(10.65+3.56*v),Z=z+h*3.2;
    put('pillar',X,-.91,Z,0,1.24,1,1.84);
    if(z<78&&g.tier){
     put('leaves',h*7.88,-.66,Z-3.532,a*3.437,1.18);
     put('leaves',X-h*1.74,-.58,Z+1.975,b*5,1.34);
     if(j%4===0)put('gardenLamp',h*7.84,-.38,Z+3.071,.423,1.36)
    }
    if(j%6===2&&h===1){
     put('pagoda',X,.01,Z,.33,1.21);
    }else{
     let u=X-h*.93;
     put('maple'+floor(3*v),u,-.83,Z,a*4,1.+.84*v);
     if(z<63&&g.tier)put('leafTips',u,-.83,Z,a*4,1.+.84*v,1.+.84*v,1.+.84*v,0,0,['#f27a27','#ffbd36','#fb3431'][floor(3*v)])
     if(z<79&&v>.46)put('maple'+floor(3*b),X+h*1.98,-1.01,Z+5.63,v*5,.73+.34*a)
    }
   }
  });
  line(60,34,-27,(j,z,a,b)=>{
   let h=j%2===0?1:-1,X=-h*(24+18*b);
   put('pillar',X,4,z,0,2,1.54,2.29);
   put('pagoda',X,4.21,z,.614,1.39);
   put('falls',X+h*7.4,4.08,z,-h*1.40,1.42,1.5,1.64);
   put('streamers',0,.06,z+22);
   for(let k of S){
    let x=k*(35+7*a),y=-.2+b*6;
    put('pillar',x,y,z+14,.56,2.6,1.65,1.84);
    put('maple'+(k===1?0:1),x,y,z+13,a*3.7,1.74);
    put('mist',x,-5,z,.39,1.99,1.3,1.1);
   }
  });
  line(15,9,-6,(j,z)=>{
   let arch=j%6===1;
   if(arch)put('arch',0,0,z);
   for(let h of S){
    if(!arch)put('lampStand',h*6.65,.04,z);
    let x=h*(arch?4.23:5.97),y=arch?5.88:2.743;
    put('lamp',x,y,z,0,arch?1.33:.86,arch?1.33:1,arch?1.33:.86,0,.16*sin(1.9*t+j));
    if(z<83)put('glow',x,y,z-.54,0,1.27,1.58,1,0,0,'#ff4b05',.33)
   }
  });
 }else if(m===2){
  line(13,2,-20,(j,z,a,b)=>{
   for(let h of S){
    let v=hash(9724*j+911*h),x=h*(13.22+1.49*a);
    put('snowbank',x,-.59,z,0,6.96,2.21,11.61);
    if((j+2365+h)%5===1){
     put('cabin',x,-.036,z,h*-.57,1.28);
     if(g.tier&&z<72){
      put('friend',h*8.78,.021,z-2.47,h*.76,1.14);
      put('fence',h*8.64,.102,z+3.132);
      for(let k=0;k<4;k++){
       let dt=(t*.24+.25*k+a)%1;
       put('puff',x+1.74+dt*1.51,8.17+dt*4.91,z+1.19+h*.91,dt,dt*1.45+.25,dt+.34,dt+.35,0,.4*dt,'#ffdcff',.55*(1-dt));
      }
     }
    }
    else{
     put('fir',x-h*2.79,-.12,z-2.5,v*3.,1+v*.58);
     put('fir',x+h*2.3,-.12,z+1.,a*4,1.61-v*.54);
     if(z<85&&v>.3)put('fir',x-h*.94,0,z+4.1,a,.84+a*.32);
    }
    if(j%3===0)put('iceCluster',h*8.1,-.53,z+5.5,b,.84);
    if(z<67&&g.tier){
      put('herbs',h*9.12,.092,z+1.54,b*4,1.04);
      put('quartz',h*7.93,.103,z+1.436,b*3,1.243);
      put('quartz',h*7.536,.084,z+1.836,.27,.714);
    }
   }
  });
  line(49,20,-32,(j,z,a,b)=>{
   let h=j%2?1:-1;
   for(let s of S){
    let x=s*(28+17*a);
    put('snowbank',x,-.7,z,0,17.81,5.43,27.18);
    put('iceCluster',x,-.24,z,s*.8,s===h?4.4:2.8);
    if(z<112)put('fir',x-s*4,.11,z-12,.4,2.36);
   }
  });
  line(24,0,-35,(j,z)=>put('lift',-11.9,2.36,z,0,1,1.38,1));
  line(48,-(t*3.81%48),-14,(j,z)=>{
   for(let h of S)put('liftCar',-11.9+2.09*h,14.67,z+8*h,0,1.18,1.04,1.09,0,.063*sin(t+j));
  });
  line(12,4,-6,(j,z)=>{
   for(let h of S){
    put('snowpole',h*6.69,0,z);
    put('glow',h*6.69,3.39,z-.37,0,.87,.87,1,0,0,'#ffb456',.43)
   }
  });
 }else{
  line(12,7,-13,(j,z,a,b)=>{
   for(let h of S){
    let v=hash(j*378+h*94),x=h*(13+9*v);
    put('spire'+floor(v*4),x,(-7+8*a)*h*.8,z+2.6*h,0,1.38,1.23+2.18*b,1.63);
    if(z<115)put('spire'+floor(4*a),x+h*17,6+sin(j*h*4)*9,z-2*h,0,1.92,2.06+2.21*v,2.13);
   }
  });
  line(78,41,-18,(j,z,a,b)=>{
   put('loop',0,.1,z);
   let x=(j%2===0?1:-1)*(18+a*7);
   put('blimp',x,16+2.37*cos(t*.54+j),z+8,-x*.035,1.56);
  });
  line(16,11,-6,(j,z)=>{
   for(let h of S){
    if(j%3!==2)put('neonPillar',h*7.32,-.22,z,0,1,.75,1);
    else put('chevron',h*8.17,3.22,z,h*.71,1,1,1,0,h===1?PI:0)
   }
  });
  if(g.tier)line(157,84,-9,(j,z,a,b)=>{
   put('skyrail',0,8.295,z);
   for(let k=-3;k<4;k++){
    let x=k*12.64+(t*13.8+a*27.)%12.64;
    put('tram',x,10.01,z,0,1,1,1,0,0,k%2?'#ffeef7':'#eff7ff')
   }
  });
  line(37,-(t*14.36%37),-10,(j,z)=>{
   for(let h of S)put('taxi',h*(10.2+2.13*cos(j)),6.56+2.5*h+sin(t+j),z+6*h,PI,1.22)
  });
 }
}

