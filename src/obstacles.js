// Each theme has one solid lane blocker, one full-width hurdle, one low ceiling,
// and one hazard that changes lanes. The three visual cues have the same meaning everywhere.
function makeObstacles(g){
 const add=(name,form,opt)=>fitObstacle(g,name,form,opt);
 const red='#ff3c33',yellow='#ffcc37',black='#14233c',cyan='#30f7ff',ivory='#fff7e0',rose='#fe4231';
 for(let key of ['up','down','stop'])add(key);
 let route=new Form();
 for(let t of S)route.box(t*.86,.028,0,.092,.032,3.4,rose,1);
 for(let j of [-1,0,1])route.box(0,.028,j*1.02,1.39,.043,.25,red,1);
 add('warn',route,{shadows:false});
 let parcel=new Form().box(0,1.26,0,3.05,2.44,2.02,'#c54722');
 for(let j=-4;j<=4;j++)parcel.box(j*.28,1.27,-1.026,.144,2.21,.108,'#f0581d');
 for(let t of S){
  parcel.box(0,1.26+t*1.156,0,3.18,.191,2.27,'#ff9c26',2);
  parcel.box(t*1.456,1.272,0,.226,2.37,2.23,'#ff7429');
  parcel.box(t*1.093,1.263,-1.126,.078,2.27,.086,'#682938',2);
  for(let h of S){
   parcel.box(t*1.44,1.26+h*1.14,-1.159,.328,.26,.058,'#362b40');
   parcel.ball(t*1.44,1.26+h*1.14,-1.203,.065,.064,.021,ivory,2,6,3);
   parcel.box(t*1.095,1.26+h*.688,-1.182,.345,.142,.11,'#ffd376',2);
  }
 }
 for(let j=-4;j<=4;j++)parcel.box(j*.267,.37,-1.17,.123,.321,.047,'#231e33',0,-.45);
 add('block0',parcel);
 add('jump0');add('duck0');
 let prop=new Form();
 for(let j=0;j<3;j++){let a=j*TAU/3;prop.box(.667*cos(a),.667*sin(a),0,1.032,.149,.08,black,2,a).box(1.11*cos(a),1.11*sin(a),0,.176,.153,.087,'#fffae7',1,a)}
 add('propeller',prop);
 add('swing0');
 let drum=new Form();
 for(let t of S)drum.box(t*.989,.555,0,.19,1.533,1.64,'#5e1721',0,t*.38)
 .box(t*.954,.148,0,.409,.256,1.873,'#973523');
 drum.beam([0,1.495,-.894],[0,1.495,.872],1.348,1.316,'#a71716',0,24);
 for(let t of S)drum.hoop(0,1.495,.79*t,1.34,.122,'#563026',0,28);
 drum.beam([0,1.495,-.953],[0,1.495,-.893],1.234,1.279,'#f6c980',0,28);
 drum.hoop(0,1.496,-.968,1.05,.036,'#cc2c1b');
 for(let j=0;j<20;j++){let a=TAU*j/20;drum.ball(cos(a)*1.313,1.496+1.313*sin(a),-.926,.07,.071,.06,'#ffbf50',2,6,3)}
 add('block1',drum);
 let bamboo=new Form();
 for(let j=0;j<3;j++){
  let y=j===2?.653:.284,z=(1-j)*.19;
  bamboo.beam([-5.48,y,z],[5.48,y,z],.264,.247,j===1?'#618330':'#93ae2b',0,10);
  for(let i=-4;i<=4;i++)bamboo.beam([i*1.2,y,z],[i*1.2+.072,y,z],.282,.273,'#f6ca57',0,9);
 }
 for(let t of S)for(let j of [-.19,0,.19])bamboo.hoop(4.23*t+j,.417,0,.564,.083,'#a74111',0,9,PI/2);
 add('jump1',bamboo);
 let gate=new Form().box(0,1.59,0,11.36,.46,.55,'#d8281e').box(0,1.352,-.08,11.48,.106,.55,'#ffb320',1)
 .box(0,3.68,0,11.7,.476,1.226,'#863421').box(0,4.02,0,12.18,.37,1.51,'#2a304d');
 for(let t of S){
  gate.box(5.46*t,2.136,0,.403,4.25,.483,'#b52818');
  gate.box(t*5.65,4.217,0,2.27,.23,1.46,'#543045',0,.3*t);
  gate.box(t*5.46,.36,0,.616,.724,.771,'#482a39');
 }
 for(let j=-4;j<5;j++)gate.add(new Form().ball(0,0,0,.469,.729,.588,j%2?'#ff4a1a':'#ff8229',1,10,5).post(0,.61,0,.14,.35,.35,'#91291a',0,8)
  .post(0,-.74,0,.159,.33,.34,'#8e1b2a',0,8),j*1.13,2.645,0);
 add('duck1',gate);
 let mill=new Form().beam([0,0,-.77],[0,0,.77],1.13,1.13,'#904324',0,16);
 for(let j=0;j<10;j++){let a=TAU*j/10;mill.box(cos(a)*1.084,sin(a)*1.084,0,.378,.44,1.60,'#672535',0,a)}
 mill.hoop(0,0,-.817,.93,.147,sunGold,2,16);
 for(let j=0;j<4;j++)mill.box(0,0,-.841,1.93,.106,.172,'#ea7837',0,PI/4*j);
 mill.ball(0,0,-.981,.427,.427,.195,'#c02413',2);
 add('swing1',mill);
 newIceObstacles(add);newPortObstacles(add);makeDrops(add)
}

function newIceObstacles(add){
 add('block2');add('jump2');
 let lift=new Form().beam([-5.82,4.664,0],[5.82,4.664,0],.096,.096,'#493c65',2)
 .box(0,1.364,0,11.07,.263,.44,'#ff6334',2).box(0,1.27,-.244,10.87,.124,.084,'#fff7d9',1);
 for(let h of S)lift.box(h*5.66,2.396,0,.375,4.87,.508,'#463c5b',2);
 for(let j=-1;j<=1;j++){
  const x=j*3.52;
  lift.panel(x,2.57,0,3.32,2.53,1.67,.494,'#e33224',2)
   .panel(x,2.83,0,3.355,1.365,1.73,.354,'#244162',3)
   .box(x,2.85,-.87,.164,1.39,.134,'#eb3c1d').box(x,3.831,0,2.96,.137,1.51,'#e7f9ff')
   .post(x,3.85,0,.88,.137,.121,'#54375a').box(x,1.803,-.875,2.93,.125,.065,'#ffdf99',1);
  for(let t of S)lift.box(x+.93*t,2.97,-.89,.248,.922,.018,'#51bee5',1,.572);
 }
 add('duck2',lift);
 add('swing2');
}
function newPortObstacles(add){
 let core=new Form().panel(0,1.6,0,2.985,2.983,1.846,.436,'#2b3258',2)
  .panel(0,1.627,-.913,2.74,2.72,.22,.367,'#792469',2);
 for(let t of S){
  core.box(0,1.569+t*1.134,-1.058,2.508,.117,.081,'#ff3779',1);
  core.box(t*1.35,1.56,-1.039,.084,2.232,.061,'#ff8e52',1);
  for(let h of S){
   core.box(t*1.357,1.571+h*1.107,-.496,.318,.797,1.41,'#6b78c4',2);
   core.box(t*1.357,1.571+h*1.107,-1.246,.109,.433,.139,'#80f3ff',1);
  }
  core.box(t*1.09,.336,0,.356,.671,2.102,'#424572')
 }
 core.hoop(0,1.57,-1.043,.969,.119,'#24294c',0,8).hoop(0,1.57,-1.186,.974,.056,'#ff5069',1,8);
 add('block3',core);
 let rays=new Form();
 for(let k=-1;k<=1;k++){
  let y=.584+k*.325;
  rays.beam([-5.36,y,0],[5.36,y,0],.112,.112,'#ff0945',1,8);
  rays.box(0,y,-.11,10.72,.066,.051,'#ffcf86',1);
 }
 for(let h of S)rays.panel(h*5.35,.71,0,.617,1.406,.871,.198,'#272b58',2)
  .box(h*5.35,.957,-.45,.351,.328,.116,'#ff5071',1).box(h*5.35,.345,-.481,.319,.099,.064,'#61e5ff',1);
 add('jump3',rays);
 let drone=new Form().panel(0,1.885,.01,10.841,.918,1.36,.281,'#323059',2)
  .box(0,1.463,-.677,10.164,.167,.132,'#c33dff',1)
  .ball(0,2.168,0,1.643,.871,1.276,'#4d50b4',2,13,6,true)
  .ball(0,2.446,-.604,1.14,.435,.84,'#ff3176',1,10,5);
 for(let h of S){
  drone.panel(3.422*h,2.042,0,2.44,1.51,1.87,.36,'#50438a',2)
   .beam([h*3.42,2.081,-1.048],[h*3.42,2.081,-.791],.687,.731,'#3a225b',0,14)
   .hoop(h*3.42,2.081,-1.129,.513,.123,'#e640fd',1,16)
   .hoop(h*3.42,2.081,-1.149,.272,.074,'#ffcf7c',1,12)
   .box(h*4.727,2.935,0,.456,2.497,1.282,'#7771fa',2,-h*.463)
   .box(h*4.68,2.893,-.699,.15,1.772,.125,'#ee8dff',1,-h*.463);
 }
 add('duck3',drone);
 let bot=new Form().ball(0,0,0,1.147,1.147,1.147,'#514196',2,14,8,true);
 bot.hoop(0,0,0,1.29,.146,'#fa4a97',1,18,0,.605)
 .hoop(0,0,0,1.31,.182,'#39c8ff',1,18,.3,-.827)
 .hoop(0,0,-1.024,.561,.135,'#2e2850',0,13)
 .ball(0,0,-1.121,.403,.415,.208,'#ff3626',1,10,4);
 add('swing3',bot);
}
function makeDrops(add){
 const gem=new Form();
 gem.beam([0,0,-.123],[0,0,.123],.488,.488,'#ec7a06',0,8)
 .hoop(0,0,0,.456,.074,'#ffda26',1,8).hoop(0,0,-.124,.432,.046,'#fff490',1,8);
 for(let t of S){
  let z=t*.14;
  gem.quad([[.093,.367,z],[-.256,-.047,z],[.072,-.047,z],[.172,.362,z]],'#fffbe9',1);
  gem.quad([[-.125,.047,z],[.242,.047,z],[-.172,-.368,z]],'#fff2b6',1);
 }
 add('charge',null,{shadows:false});
 add('halo',new Form().hoop(0,0,0,1,.024,'#d2ffff',8,32,0,PI/2),{blend:2,shadows:false});
 const gate=new Form();
 for(let h of S){
  gate.box(6.01*h,2.69,0,.54,5.44,.83,'#234764',2)
  .box(6*h,2.84,-.476,.188,4.63,.18,'#62fefa',1)
  .box(5.21*h,6.056,0,.486,2.623,.768,'#305389',2,h*.784)
  .box(5.21*h,6.056,-.384,.218,2.59,.161,'#67ebfa',1,h*.784);
 }
 gate.box(0,6.901,0,8.871,.446,.875,'#1b385c').box(0,6.89,-.438,8.73,.19,.109,'#73fff0',1);
 gate.panel(0,6.946,-.27,3.556,1.52,.562,.579,'#203759').add(gem,0,6.95,-.664,1.27);
 add('qGate',gate);
 let pad=new Form();
 for(let j=0;j<3;j++)for(let h of S)pad.box(1.712*h,.027,-j*1.31,3.652,.035,.54,'#4de7e9',1,0,0,h*.297);
 add('pad',pad,{shadows:false});
 add('chip',new Form().box(0,0,0,1,.62,.68,'#f5f6ff',2),{shadows:false})
}
function placeObstacles(g,c,p,course){
 if(p.boss||match?.practice)return;
 const t=c.time,m=c.map;
 for(let o of course.gems){
  let z=ahead(p,o);if(z>87)break;
  if(z< -1.4||p.taken.has(o))continue;
  const y=o.y+.102*sin(t*4+o.z*.34);
  g.put('charge',o.x*LANE,y,z,sin(t*3.3+o.z*.18)*.81,1,1,1,0,sin(t*4+o.z*.08)*.128);
  g.put('glow',o.x*LANE,y,z-.126,0,.856,.856,1,0,0,'#ffd129',.144);
  g.flatShadow(o.x*LANE,z,.544,.482,0,.39,.055)
 }
 for(let e of course.events){
  let z=ahead(p,e);
  if(z>112)break;
  if(z< -6.8||p.broken.has(e))continue;
  if(e.key>=5){placeTrackHazard(g,c,p,e,z);continue}
  if(e.key===4){placeSignature(g,c,p,e,z);continue}
  if(e.type==='boss'){
   if(z>0&&!p.spent.has(e))g.put('bossGate',0,0,z);
   continue;
  }
  if(e.type==='qte'){
   g.put('qGate',0,0,z);
   g.put('pad',0,.019,z-1.81);
   if(p.q)g.put('pad',0,.019,z+ROAD_SPAN*p.space);
   continue
  }
  if(e.style==='block'){
   for(let j=-1;j<=1;j++)if(e.cells[j+1]==='X'){
    const x=j*LANE;
    g.flatShadow(x,z,2.18,1.767);
    g.put('block'+m,x,.024,z);
    g.put('stop',x,[1.377,1.515,1.462,1.573][m],z-[1.238,1.046,1.22,1.324][m],0,1.036);
    if(z>-1)g.put('warn',x,.001,z-1.1,0,1.51,1,.58);
   }
  }else if(e.style==='duck'||e.style==='jump'){
   let up=e.style==='jump',lift=!up&&(m===0||m===3)?.067+.067*sin(t*3.291):0;
   // On a clean pass the canopy rises away from the chase camera.
   if(!up)lift+=6.74*smooth((-z+.08)/6.13);
   g.put(e.style+m,0,lift,z);
   g.flatShadow(0,z,6.24,up?1.396:2.74,0,.50);
   if(m===0&&!up)g.put('propeller',0,2.178+lift,z-2.28,0,1,1,1,0,t*19.36);
   for(let h of [-1,0,1]){
    if(!up&&(m===0&&h===0||m===3&&h!==0))continue;
    const offset=up?[.62,.77,.953,.21][m]:[.849,.486,1.025,.98][m];
    g.put(up?'up':'down',h*LANE,up?.688:1.728+lift,z-offset,0,up?.89:.884)
   }
   if(up&&m===3)g.put('glow',0,.632,z-.196,0,6.27,1.2,1,0,0,'#ff0744',.555);
  }else{
   let x=movingLane(e,z)*LANE;
   let a=m===1?0:m===2?.146*sin(t):m===3?.088*sin(t):.05*cos(t*11);
   let y=[abs(.164*sin(t*9.36)),1.283,1.325,1.55+.164*sin(t*3.63)][m];
   g.flatShadow(x,z,1.97,1.944);
   g.put('swing'+m,x,y,z,a,1,1,1,m===2?t*2.46:0,m===1?t*-2.84:m===2?t*.83:m===3?t*1.43:.098*sin(t*9));
   g.put('warn',LANE*e.to,.01,z-.786,0,1.43*(1+.07*sin(t*9)),1,1.348);
   if(z>1)g.put('stop',x,m===0?2.944:3.224,z,0,.69);
  }
 }
}

