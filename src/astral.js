// Orbital sentinel. Turned housings are discontinuous rings so each lip can
// carry its own finish. Its blades, gyroscopes and lens focus independently.
function astral(add){
 const {grid,tube,slab,ell,ring,mad,rnd}=Studio,R=rnd(22126);
 const ink='#131727',ceramic='#b6c5d2',porcelain='#d7e3e5',titan='#7b8b9e',gun='#374154',black='#1a2433',brass='#d58c37',gold='#ffbf52',mag='#fd2979',violet='#8a30ec',red='#e34338',blue='#207ed9',cyan='#12ccff',white='#d2ffff',rose='#ff79ac';
 function turn(f,x,y,z,rows,n=48){
  let last;
  for(let row of rows){
   if(last){
    let [r,a]=last,[q,b,color=gun,k=241]=row;
    grid(f,n,1,(u,v)=>{
     let w=max(.0001,lerp(r,q,v)),s=TAU*u;
     return [x+w*cos(s),y+w*sin(s),z+lerp(a,b,v)]
    },color,k,true,false)
   }
   last=row
  }
 }
 function arc(f,x,y,z,r,d,a,b,c,k=241,n=19){
  ring(f,x,y,z,r,d,c,k,n,7,0,0,0,r,b-a,a)
 }
 function plate(f,s,loop,z,d,col,k=241,bev=.136){
  slab(f,loop.map(([x,y,w])=>[x*s,y,w||0]),z,d,col,k,bev)
 }
 function wire(f,s,path,c,k=240,r=.082,n=9){
  tube(f,path.map(([x,y,z,a])=>[s*x,y,z,a||r]),c,k,n,Math.max(8,path.length*3))
 }
 function bolt(f,x,y,z,r=.071,c=titan){
  f.beam([x,y,z-.012],[x,y,z+.038],r,r,ink,240,8);
  f.beam([x,y,z-.03],[x,y,z-.012],r*.78,r*.86,c,241,6);
  f.beam([x,y,z-.038],[x,y,z-.03],r*.374,r*.336,black,240,6)
 }
 function detents(f,x,y,z,r,n,w,h,d,c,k=241,shift=0,phase=TAU){
  for(let j=0;j<n;j++){
   let a=shift+j*phase/n;
   f.box(x+r*cos(a),y+r*sin(a),z,w,h,d,c,k,a)
  }
 }
 function pins(f,x,y,z,r,n,d=.071){
  for(let j=0;j<n;j++)bolt(f,x+r*cos(TAU*j/n),y+r*sin(TAU*j/n),z,d)
 }
 function cylinder(f,a,b,r,k=241,c=titan){
  const d=Studio.sub(b,a),p=t=>mad(a,d,t);
  for(let [lo,hi,ra,rb,color,m] of [[0,.19,1.1,1.1,gun,241],[.19,.24,1.1,.87,brass,243],[.24,.57,.937,.936,c,k],[.57,.62,1.01,1.01,black,240],[.62,.91,.647,.647,porcelain,241],[.91,1,.899,.744,brass,243]])f.beam(p(lo),p(hi),r*ra,r*rb,color,m,12);
  for(let t of [.069,.131,.297,.378,.732,.769])f.beam(p(t),p(t+.024),r*(t>.7?.67:1.045),r*(t>.7?.67:1.045),black,240,12,false)
 }
 let f=new Form();
 // Three nested chassis rings, carbon fibre rear casing and heat sinks.
 ell(f,0,.057,.326,2.163,1.934,1.696,'#242d42',244,57,32);
 turn(f,0,0,0,[[.001,2.54],[.476,2.492,gun],[.529,2.36,titan],[.721,2.33,ink,240],[1.262,1.841,titan],[1.59,1.719,gun],[1.732,.473,black,240],[1.887,.392,brass,243],[1.917,-.857,gun],[1.88,-1.107,black,240],[1.672,-1.281,titan],[1.371,-1.411,porcelain],[1.319,-1.471,brass,243],[1.231,-1.538,black,240],[1.19,-1.697,ink,244],[1.121,-1.762,titan],[1.07,-1.79,gun],[1.053,-1.621,black,240],[.039,-1.591,ink,240]],73);
 ring(f,0,0,-1.699,1.214,.053,cyan,246,77,8);
 ring(f,0,0,-1.8,1.071,.022,ceramic,241,76,7);
 pins(f,0,0,-1.77,1.136,27,.043);
 detents(f,0,0,-1.519,1.311,60,.142,.073,.108,titan);
 detents(f,0,0,1.763,1.341,52,.212,.093,.444,gun);
 detents(f,0,0,1.947,1.356,12,.091,.169,.219,cyan,246,.031);
 for(let s of S){
  // Cowl over the optical axis and paired radar vanes.
  const aperture=[[.046,1.416,.059],[.467,1.958,.258],[1.567,1.874,.429],[2.264,1.281,.734],[2.141,.896,.483],[1.407,.494,.041],[1.118,.656,.019],[.754,1.044,.076],[.174,1.236,.027]];
  plate(f,s,aperture,-1.918,.614,ceramic,242,.109);
  plate(f,s,[[.105,1.394,.081],[.497,1.764,.192],[1.481,1.693,.37],[2.026,1.298,.591],[1.464,1.222,.299],[1.075,1.179,.169],[.363,1.304,.042]],-1.944,.136,gun,241);
  plate(f,s,[[.726,1.342,.112],[1.531,1.42,.264],[1.813,1.272,.346],[1.317,1.203,.218],[.916,1.206,.128]],-2.016,.096,ink,240);
  for(let j=0;j<6;j++){
   let x=.961+.102*j;
   f.box(s*x,1.293+.01*j,-1.921+.023*j,.059,.152,.079,j%3?titan:cyan,j%3?241:246,.343*s)
  }
  let top=[[.73,1.814,.418],[1.274,2.288,.541],[1.742,2.522,.722],[2.313,2.523,1.171],[2.751,2.857,1.788],[2.297,1.929,.932],[1.518,1.456,.471]];
  plate(f,s,top,-1.471,.339,gun);
  wire(f,s,[[.638,1.879,-1.046],[1.224,2.229,-.836],[1.89,2.426,-.548],[2.359,2.428,-.373],[2.612,2.629,-.162]],brass,243,.069);
  cylinder(f,[1.782*s,1.572,.361],[2.756*s,3.014,1.438],.071);
  ell(f,2.727*s,2.984,1.406,.069,.084,.089,mag,248,11,7);
  for(let j=0;j<6;j++)bolt(f,s*(.437+.223*j),1.791-.101*j,-1.764+.026*j,.057);
  for(let j=0;j<8;j++){
   let a=.611-.166*j;
   f.box(s*1.511*cos(a),1.53*sin(a),-1.41,.359,.206,.271,j%2?gun:titan,241,a*s);
   f.box(s*1.523*cos(a),1.53*sin(a),-1.546,.185,.071,.037,j%3?titan:mag,j%3?241:248,a*s);
  }
  // Chin guard with an inset optical rangefinder and cooling fins.
  plate(f,s,[[.061,-1.429,.038],[.604,-1.223,.062],[1.276,-.745,.258],[1.92,-.962,.536],[1.641,-1.486,.446],[.591,-1.976,.208],[.183,-1.953,.16]],-1.94,.473,porcelain,242,.121);
  plate(f,s,[[.263,-1.571,.03],[.941,-1.162,.118],[1.481,-1.126,.233],[1.257,-1.427,.183],[.689,-1.726,.09],[.341,-1.801,.078]],-1.952,.116,gun);
  wire(f,s,[[.351,-1.591,-1.949],[.673,-1.478,-1.941],[1.031,-1.257,-1.889],[1.463,-1.22,-1.753]],s>0?cyan:mag,s>0?246:248,.033,7);
  for(let j=0;j<5;j++){
   let x=.594+.208*j;
   f.box(s*x,-2+.123*j,-1.123,.164,.582,.376,gun,241,.321*s);
   f.box(s*x,-2.191+.122*j,-1.31,.081,.132,.045,j%2?ink:cyan,j%2?240:246,.321*s)
  }
  for(let j=0;j<4;j++){
   const y=.51-j*.426,z=.239*j;
   cylinder(f,[1.174*s,y+.243,z],[s*3.588,y-.127,z+.193],[.31,.133,.264,.158][j]);
   wire(f,s,[[1.417,.283+y,-.314+z],[2.275,-.368+y,-.052+z],[2.921,-.749+y,.231+z],[3.425,-.526+y,.214+z]],j%2?ink:brass,j%2?240:243,.084)
  }
  for(let j=0;j<6;j++){
   let y=R(-.582,.476);
   wire(f,s,[[1.423,y,1.19],[2.127,y-.076,.632],[2.069+j*.13,y-.62,.501],[2.78+j*.082,y-.834,.262],[3.424,y-.247,.119]],j===3?blue:ink,j===3?246:240,.049,8)
  }
  for(let j=0;j<3;j++){
   let a=j*.355-1.22;
   turn(f,s*(1.48+.135*j),a+.513,-1.595+.071*j,[[.186,.228],[.177,.022,gun],[.127,-.041,brass,243],[.096,-.052,ink,240],[.077,-.071,cyan,246],[.008,-.081,blue,247]],18)
  }
 }
 // Segmented power spine and nose badge. The central outline stays dark
 // to keep the thin, coloured aperture visible in reflections as well.
 f.panel(0,1.923,-.726,.632,1.441,.619,.168,black,240);
 f.panel(0,1.916,-1.057,.498,1.407,.166,.137,titan,241);
 for(let j=0;j<6;j++)f.panel(0,2.54-.089*j,-1.179,.323,.057,.078,.022,j===1?cyan:ink,j===1?246:240);
 f.panel(0,-1.812,-1.894,.561,.748,.321,.133,gun,241);
 turn(f,0,-1.882,-2.069,[[.191,.06],[.181,-.023,black],[.147,-.066,brass,243],[.119,-.081,ink,247],[.069,-.131,mag,248],[.001,-.153,rose,250]],24);
 for(let j=0;j<5;j++){
  let y=-2.067-j*.107;
  f.panel(0,y,-1.272,.844-j*.038,.076,.671,.031,j%2?black:gun,241)
 }
 add('guard3body',f);
 // Shutter, drive teeth and camera. The iris itself tracks independently
 // within an optically black baffle, away from the spinning guard ring.
 let wheel=new Form();
 turn(wheel,0,0,0,[[1.023,.213],[1.014,.008,ink,240],[.938,-.031,titan],[.883,-.053,brass,243],[.842,-.043,gun],[.604,-.042,ink,240],[.551,-.016,brass,243]],72);
 for(let i=0;i<24;i++){
  let a=TAU*i/24,quad=new Form();
  plate(quad,1,[[.579,-.086],[.884,-.167],[.926,-.093],[.699,.044],[.627,.059]],-.084,.047,i%2?gun:titan,241,.09);
  quad.box(.948,.049,-.068,.076,.087,.069,i%3?ink:mag,i%3?240:248);
  wheel.add(quad,0,0,0,1,0,0,a)
 }
 ring(wheel,0,0,-.092,.573,.036,mag,248,68,9);
 add('guard3wheel',wheel);
 let lens=new Form();
 turn(lens,0,0,0,[[.001,.211],[.593,.093,ink,240],[.563,-.014,gun],[.514,-.053,titan],[.453,-.069,mag,248],[.398,-.089,gun],[.042,-.104,ink,247]],72);
 ell(lens,0,0,-.144,.461,.461,.172,'#201c42',247,53,28);
 ring(lens,0,0,-.269,.337,.034,'#b3285b',248,58,8);
 ring(lens,0,0,-.286,.294,.021,rose,248,54,8);
 ring(lens,0,0,-.317,.223,.019,mag,250,49,8);
 detents(lens,0,0,-.319,.186,30,.084,.018,.023,mag,248);
 ell(lens,0,0,-.33,.129,.129,.051,'#ff8291',250,26,13);
 ell(lens,-.104,.164,-.314,.069,.033,.028,white,250,14,9,null,0,0,-.49);
 add('guard3eye',lens);

 // An orbital flywheel, built in sectors, with separate etched light strips.
 const halo=new Form();
 for(let [r,s,d,c,k] of [[3.567,.113,.297,black,240],[3.518,.061,.161,cyan,246],[3.626,.059,.194,ceramic,241],[3.351,.038,.286,brass,243],[3.783,.047,.351,titan,241]])ring(halo,0,0,d,r,s,c,k,139,9);
 for(let j=0;j<12;j++){
  let a=TAU*j/12+PI/12;
  let part=new Form();
  part.box(3.531,0,.161,.527,.571,.416,gun,241);
  part.box(3.521,0,-.076,.513,.416,.093,brass,243);
  part.box(3.523,0,-.146,.466,.357,.079,ink,240);
  for(let k=0;k<3;k++)part.box(3.516,.084*(k-1),-.203,.359,.049,.052,k===1?mag:ceramic,k===1?248:241);
  bolt(part,3.256,0,.078,.067);
  halo.add(part,0,0,0,1,0,0,a);
  arc(halo,0,0,.161,3.721,.057,a+.086,a+.428,j%3?cyan:mag,j%3?246:248,14);
  for(let i=0;i<7;i++){
   let v=a+.104+i*.052;
   halo.box(3.508*cos(v),3.508*sin(v),.051,.212,.061,.116,i===3?porcelain:titan,241,v+.172)
  }
 }
 add('guard3orbit',halo);
 let circle=new Form();
 ring(circle,0,0,0,4.511,.044,titan,241,143,8);
 ring(circle,0,0,0,4.451,.024,mag,248,142,6);
 for(let i=0;i<5;i++){
  let a=i*TAU/5;
  arc(circle,0,0,0,4.503,.136,a-.157,a+.216,gun,241,14);
  arc(circle,0,0,-.137,4.51,.044,a-.143,a+.19,rose,248,12);
  for(let j=0;j<4;j++)circle.box(4.51*cos(a-.134+.081*j),4.51*sin(a-.134+.081*j),.051,.356,.07,.206,brass,243,a-.134+.081*j)
 }
 add('guard3sweep',circle);
 for(let s of S){
  const wing=new Form(),fan=new Form(),hue=s>0?cyan:mag,which=s>0?246:248;
  ell(wing,0,0,.62,1.324,1.379,1.398,gun,244,42,22);
  turn(wing,0,0,0,[[.001,1.981],[.699,1.917,ink,240],[.977,1.753,titan],[1.141,1.483,gun],[1.239,1.184,black,240],[1.286,.267,titan],[1.312,-.676,ink,244],[1.272,-1.041,ceramic,242],[1.21,-1.243,porcelain,242],[1.117,-1.331,brass,243],[1.039,-1.364,gun],[.968,-1.361,titan],[.946,-1.362,hue,which],[.919,-1.251,black,240],[.899,-.936,ink,240],[.041,-.741,gun]],62);
  for(let k=0;k<3;k++)ring(wing,0,0,-1.107-.069*k,1.252-.026*k,.022,k===1?ink:titan,241,63,8);
  pins(wing,0,0,-1.36,1.069,22,.047);
  ring(wing,0,0,-1.315,.896,.036,hue,which,62,7);
  detents(wing,0,0,.264,1.269,37,.139,.094,1.536,titan,241);
  for(let i=0;i<12;i++){
   let a=TAU*i/12,shell=new Form();
   plate(shell,1,[[1.186,-.203],[1.344,-.299],[1.456,-.33],[1.507,-.214],[1.516,.118],[1.383,.294],[1.196,.265]],-.84,1.403,i%3?gun:ceramic,241,.15);
   shell.box(1.343,0,-.866,.125,.366,.063,black,240);
   shell.box(1.355,0,-.904,.058,.281,.053,i%4?ceramic:hue,i%4?241:which);
   wing.add(shell,0,0,0,1,0,0,a);
   if(i%2===1)arc(wing,0,0,-1.25,1.205,.064,a-.172,a+.161,hue,which,8)
  }
  // Offset bypass vanes; each is a twisted surface, not a flat fan texture.
  for(let i=0;i<23;i++){
   let a=i*TAU/23;
   grid(fan,9,8,(u,v)=>{
    let center=a+s*(.287*sin(v*1.43)-.174),
        phi=center+(u-.5)*(.671-.349*v),r=.184+.697*v-.017*sin(PI*u);
    return [r*cos(phi),r*sin(phi),-.153+.169*u+.132*v+.049*sin(4.64*u)+.123*v*u]
   },(u,v)=>u<.092?porcelain:u>.886?black:i%5===0?gun:titan,241,false,s>0)
  }
  turn(fan,0,0,0,[[.312,-.114],[.247,-.211,brass,243],[.213,-.252,black,240],[.163,-.344,titan],[.101,-.387,hue,which],[.037,-.41,hue,which],[.001,-.407,white,250]],29);
  detents(fan,0,0,-.261,.219,9,.042,.029,.046,black,240);
  add('guard3fan'+s,fan);
  // Multi-element plates terminate at the swept wing tips.
  for(let j=0;j<4;j++){
   let part=new Form(),q=[3.47,3.71,3.168,2.78][j],c=j%2?ceramic:titan;
   const upper=[[.87,.49,.041],[1.386,.758,.166],[2.15,.728,.283],[q-.363,.531,.481],[q+.351,.417,.86],[q-.264,-.063,.462],[1.776,-.187,.27],[1.126,-.321,.023]];
   plate(part,s,upper,-.637,.464,gun,244,.131);
   plate(part,s,[[1.13,.393,.062],[1.554,.721,.203],[2.056,.683,.249],[q+.149,.447,.727],[q-.286,.122,.466],[1.471,.07,.134]],-.702,.154,c,242,.092);
   plate(part,s,[[1.613,.181,.166],[1.79,.434,.224],[q-.293,.401,.517],[q-.687,.193,.396]],-.808,.117,ink,240,.079);
   wire(part,s,[[1.667,.256,-.675],[1.89,.318,-.614],[q-.701,.32,-.454],[q-.29,.403,-.32]],hue,which,.043,9);
   for(let k=0;k<4;k++)part.box((1.74+.133*k)*s,.029,-.537+.027*k,.075,.286,.096,j===1?gold:brass,243,-s*.583);
   part.box((q-.374)*s,.279,-.189,.112,.321,.121,c,241,.731*s);
   wire(part,s,[[1.7,.668,-.468],[2.107,.647,-.418],[q-.144,.488,-.22],[q+.138,.42,.048]],brass,243,.038,7);
   for(let k=0;k<4;k++)bolt(part,s*(1.269+k*.267),.495,-.631+k*.041,.038);
   wing.add(part,0,(1.5-j)*.112,.093*j-.149,1,-s*.081*j,.063-.041*j,s*(.681-.412*j))
  }
  for(let k of S){
   let y=k*1.424;
   cylinder(wing,[-.392*s,y,.049],[.941*s,y+k*.892,.386],.131);
   cylinder(wing,[-.428*s,y,.136],[.498*s,y+.633*k,.197],.082);
   wing.box(-.258*s,y,-.083,.661,.408,.882,titan,241,-s*k*.234);
   wing.box(-.263*s,y,-.536,.521,.313,.127,black,240,-s*k*.234);
   turn(wing,-.254*s,y,-.631,[[.138,.052],[.122,-.019,brass,243],[.116,-.031,ink,240],[.078,-.052,hue,which],[.008,-.081,white,250]],19);
   for(let j=0;j<3;j++){
    let low=k*(1.27+j*.101);
    wire(wing,s,[[-.826,low+.291*k,.437],[-.147,low+.328*k,.69],[.814,low+.364*k,.45],[1.241,low-.198*k,.257],[1.587,.733*k,.197]],j===0?brass:ink,j===0?243:240,.062,8);
   }
  }
  add('guard3wing'+s,wing)
 }
}
function starPose(t,power,move,send){
 send('orbit',0,.182,1.738,1,.181*sin(t*.741),.324+.141*cos(t*.572),t*.35+power*.213);
 send('sweep',0,.226,2.815,1,.218*cos(t*.847),.941+.153*sin(t*.721),-t*.258-power*.116);
 send('body',0,0,0,1,0,0,.026*sin(t*1.355));
 send('wheel',0,0,-1.701,1,0,0,-t*.473-power*.721);
 send('eye',.099*sin(2.06*t),.073*cos(2.546*t),-1.776-.216*move,.942+.071*power,.14*cos(t*1.28),.081*sin(t*2.06),-.066*sin(t*.933));
 for(let s of S){
  let a=t*1.72+s;
  let roll=s*(.061*sin(t*2.023+s)-.133*power+.106*move),tilt=.042*sin(a),yaw=-.174*s+.041*sin(a);
  let root=[s*(3.744+.146*cos(a)-.393*move),-.337+.284*sin(a)+.251*power,.16-.246*cos(t*1.9+s)-1.843*move];
  let pos=tx(axes(yaw,tilt,roll),...root,[0,0,-1.012]);
  send('wing'+s,...root,1,yaw,tilt,roll);
  send('fan'+s,...pos,1,yaw,tilt,roll+s*(2.76*t+power*7.34))
 }
}

