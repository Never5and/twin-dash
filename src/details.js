// Secondary silhouettes, planting and moving landmarks in the middle distance.
function buildDetails(g){
 const save=(key,mesh,shadow=false)=>g.register(key,mesh,{shadows:shadow});
 let r=randomStream(358027);
 const soft={shadows:false,blend:1};
 function dune(f,lo,hi,a,b,col,begin=0,end=TAU,count=21){
  let pos=(i,y,v)=>{
   let t=begin+(end-begin)*i/count,R=v*(1+.053*sin(3*t+.43)+.021*sin(7*t));
   return [R*cos(t),y,R*sin(t)]
  };
  for(let i=0;i<count;i++){
   const four=[pos(i,lo,a),pos(i+1,lo,a),pos(i+1,hi,b),pos(i,hi,b)];
   f.quad(four,shade(col,.97+.043*sin(1.461*i)),4);
  }
 }
 const green=['#166e58','#158656','#25a554','#68b752','#a5cd3a'];
 const plants=new Form(),leaves=new Form(),garden=new Form(),twigs=new Form();
 for(let i=0;i<8;i++){
  let a=i*2.399,x=cos(a)*.86*r(),z=sin(a)*.95*r(),s=.43+.34*r();
  plants.ball(x,.24,z,s*1.31,s,s,green[i%4],0,7,4,true);
  plants.ball(x,.51,z,s*1.33,s*.69,s*1.12,green[3+i%2],0,6,3,true);
  leaves.ball(x,.23,z,s*1.32,s*.741,s*1.121,i%2?'#aa171b':'#e33510',0,6,3,true);
  leaves.ball(x,.49,z,s*1.29,s*.41,s*1.18,i%2?'#ff6614':'#f79c17',0,6,3,true);
  for(let j=0;j<2;j++){
   let b=r()*6.283,h=.27+.39*r();
   garden.quad([[x-.123,0,z],[x+.124,0,z],[x+.498*cos(b),h,z+.48*sin(b)]],green[2+(i+j)%3]);
   if(i%2===0)garden.ball(x+.43*cos(b),h,z+.43*sin(b),.136,.106,.138,j?'#ff7854':'#fff3a9',0,5,3,true);
   twigs.quad([[x-.123,.01,z],[x+.124,.01,z],[x+.528*cos(b),h,z+.5*sin(b)]],i%2?'#608faa':'#32397a');
  }
 }
 save('shrub',plants);save('flowers',garden);save('leaves',leaves);save('herbs',twigs);
 const shore=new Form();
 dune(shore,-5.1,-1.79,1.18,1.12,'#c59770');
 dune(shore,-1.79,-1.43,1.12,1.086,'#d79160');
 dune(shore,-1.43,-.67,1.086,1.038,'#f5bf75');
 dune(shore,-.67,-.24,1.038,.951,'#ffe4a7');
 dune(shore,-.24,-.03,.951,.897,'#8dbc4a');
 dune(shore,-.03,.022,.897,0.,'#a4cf48');
 for(let i=0;i<27;i++){
  const a=r()*TAU,s=.057+.089*r(),R=.77+.196*r();
  let x=cos(a)*R,z=sin(a)*R;
  if(i<16)shore.ball(x,-.331,z,s,s*5.51,s*.953,i%3===1?'#1c935c':'#78bf3f',0,6,3,true);
  else shore.ball(x*1.12,-1.17,z*1.12,s*1.14,s*4.83,s,i%2?'#92766e':'#c69975',0,6,3,true);
 }
 save('coast',shore);
 let tide=new Form();
 for(let j=0;j<2;j++)for(let i=0;i<11;i++){
  let a=i*.571+.31*j+.07*r(),radius=1.186+j*.12;
  dune(tide,0,-.008,radius,radius+.034+r()*.017,j?'#7aeee4':'#dbffef',a,a+.29+r()*.274,5)
 }
 save('tide',tide);
 let parasol=new Form().post(0,-.02,0,2.16,.038,.04,'#87553d',0,7);
 for(let j=0;j<12;j++){
  let a=TAU*j/12,b=TAU*(j+1)/12;
  const pt=(t,r,h)=>[cos(t)*r,h,sin(t)*r];
  parasol.quad([pt(a,1.44,1.82),pt(b,1.44,1.82),pt(b,.51,2.29),pt(a,.51,2.29)],j%2?'#fff8e3':'#ff4a24');
  parasol.quad([pt(a,.51,2.29),pt(b,.51,2.29),[0,2.44,0]],j%2?'#ffe9c6':'#ff8263');
  parasol.quad([pt(a,1.44,1.82),pt(b,1.44,1.82),pt(b,1.44,1.67),pt(a,1.44,1.67)],j%2?'#ffda9a':'#d9411a');
 }
 parasol.ball(0,2.42,0,.086,.09,.084,'#fff4c7',0,7,4);
 parasol.box(1.102,.09,.62,.72,.067,2.17,'#ffc92f',0,0,0,.34);
 save('beach',parasol,true);
 let gull=new Form().ball(0,0,0,.113,.096,.419,'#fff7de',0,7,4,true)
  .beam([0,.051,.261],[0,.07,.554],.107,.027,'#efaa34',0,5);
 let wing=new Form().quad([[0,0,-.116],[.48,.172,-.087],[.986,.206,.102],[.489,.254,.192],[0,0,.193]],'#fff9db',1)
 .quad([[.736,.193,.031],[.984,.206,.102],[1.164,.116,.024]],'#213850');
 save('gull',gull);save('gullWing',wing);
 // Golden streamers and lamps lead towards the mountain arches.
 let cord=new Form();
 for(let j=0;j<16;j++){
  let a=j/16,b=(j+1)/16;
  const P=k=>[-7.95+15.9*k,8.9-2.19*sin(k*PI),0];
  cord.beam(P(a),P(b),.033,.033,'#57233d',0,4,false);
  if(j%2===1){
   let [x,y]=P(a);
   cord.beam([x,y,0],[x,y-.41,0],.026,.026,'#cd4131',0,5,false)
    .ball(x,y-.663,0,.303,.446,.332,j%4===1?'#ff681c':'#ffab35',1,9,5)
    .post(x,y-1.323,0,.229,.051,.048,'#cb1814',1,5);
   for(let h of S)cord.hoop(x,y-.664+.31*h,0,.226,.026,'#fff28c',1,9,0,PI/2)
  }
 }
 for(let h of S)cord.post(7.95*h,-1,0,10.03,.149,.106,'#7c3324',0,8).ball(7.95*h,8.939,0,.252,.24,.252,sunGold,2,7,4);
 save('streamers',cord);
 let cascade=new Form();
 for(let j=0;j<11;j++){
  let x=-1.638+j*.318;
  cascade.quad([[x,-18,-.534],[x+.47,-16,-.515],[x+.35,.01,0],[x,.04,0]],j%2?'#c6e8ff':'#95ceee',13);
  cascade.ball(x,.01,.034,.376,.267,.41,'#ffe8df',0,7,3,true);
 }
 save('falls',cascade);
 let idol=new Form().post(0,0,0,.233,.637,.588,'#754853',0,6)
 .post(0,.23,0,1.02,.264,.172,'#966054',0,5).post(0,1.23,0,.156,.342,.655,'#ad7760',0,6)
 .box(0,1.72,0,.674,.783,.674,'#ffca5d',1).post(0,2.067,0,.48,.817,.126,'#74424c',0,6)
 .ball(0,2.598,0,.167,.191,.167,'#ffc472',2,7,4);
 for(let h of S)for(let d of S)idol.box(h*.337,1.755,d*.336,.103,.83,.101,'#76424d');
 save('gardenLamp',idol,true);
 let branches=new Form();
 for(let j=0;j<59;j++){
  let a=r()*TAU,x=cos(a)*(1.15+r()*1.581),y=3.86+r()*2.62,z=sin(a)*(1.47+r()*1.511);
  let s=.087+r()*.241;
  let c=r()<.49?[1.21,.963,.772]:[1.18,1.21,.86];
  for(let h of S)branches.quad([[x,y,z],[x+s*h*.61,y-.215,z-.152],[x+h*s,y+.34*r(),z+.15]],c);
 }
 save('leafTips',branches);
 // Small mountain village details.
 let snowman=new Form().ball(0,.62,0,.827,.774,.788,'#f3f9ff',0,12,8)
 .ball(0,1.723,0,.591,.594,.586,'#faffff',0,12,8)
 .hoop(0,1.328,0,.544,.14,'#ef3c25',0,15,0,PI/2).box(-.345,.896,-.618,.265,.961,.088,'#ec341c',0,-.273)
 .post(0,2.149,0,.144,.744,.724,'#1e3157',0,12).post(0,2.283,0,.576,.49,.46,'#283967',0,12)
 .post(0,2.282,0,.172,.505,.512,'#ff4824',0,12)
 .beam([0,1.697,-.57],[.151,1.654,-1.069],.121,.012,'#ff6b17',0,9);
 for(let j=0;j<3;j++)snowman.ball(0,.492+j*.25,-.788,.071,.072,.055,'#1a263f',0,7,4);
 for(let h of S)snowman.ball(h*.196,1.849,-.53,.071,.083,.067,'#233461',0,7,4)
 .beam([.678*h,.83,0],[1.364*h,1.506,.062],.06,.042,'#6c4a51',0,6)
 .beam([1.14*h,1.27,.05],[1.19*h,1.627,.087],.05,.025,'#83503e',0,6);
 save('friend',snowman,true);
 let fence=new Form();
 for(let j=-3;j<=3;j++)fence.box(0,.543,j*.928,.228,1.286,.254,'#785062')
 .box(0,1.21,j*.928,.28,.18,.362,'#faffff');
 for(let y of [.34,.983])fence.box(0,y,0,.259,.176,6.2,'#985854').box(0,y+.102,0,.275,.097,6.29,'#b6e4ff');
 save('fence',fence);
 let crystal=new Form().post(0,0,0,.3,.227,.294,'#8fcaff',3,5).post(0,.3,0,.73,.294,.006,'#dbfcff',3,5);
 save('quartz',crystal);
 let puff=new Form().ball(0,0,0,1,.842,.887,'#f1f2ff',8,7,4,true);
 g.register('puff',puff,soft);
 // A suspended two-way tram crosses above the elevated highway.
 let tram=new Form().panel(0,0,0,12.346,2.279,2.403,.94,'#63b0ec',2).panel(0,.093,0,12.314,1.322,2.501,.638,'#253663',2)
 .box(0,-.697,0,11.671,.104,2.493,'#fd72c4',1)
 .box(0,1.154,0,7.67,.212,2.01,'#26416b');
 for(let j=-4;j<=4;j++)tram.panel(j*1.171,.171,-1.287,.865,.73,.056,.132,j%3?'#ffce8c':'#5beafa',1);
 for(let j of S)tram.box(5.79*j,-.28,-1.22,.258,.226,.115,'#effaff',1).box(j*3.56,-1.156,0,2.45,.574,1.44,'#191c44');
 save('tram',tram);
 let span=new Form().box(0,0,0,103,.706,2.664,'#262b56').box(0,-.21,-1.354,103,.12,.088,'#4ef9ff',1);
 for(let h of S)span.box(h*19.304,-9.42,0,1.33,18.43,1.737,'#2e3063')
  .box(h*19.31,-9.41,-.89,.27,18.33,.125,'#ff47bd',1)
  .box(h*16.65,-2.92,0,1.11,7.9,1.381,'#3c377e',0,.773*h);
 save('skyrail',span);
}

