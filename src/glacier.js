// Moraine giant. Weathered, load-bearing dark stone under blue glacier ice.
// The joints use continuous black cores with overlapping faceted outer plates.
function glacier(add){
 const {sub,mul,mad,mixv,cross,tube,ring,ell,slab,grid,rnd}=Studio,R=rnd(82173);
 const slate='#3c596d',granite='#425063',black='#0f1828',basalt='#253345',wall='#6a8191',pale='#7e98a6',trim='#91a7aa';
 const glacier='#1ba2c9',teal='#197ab0',edge='#82eaff',deep='#18588c',glow='#34efff',snow='#f4fdff',azur='#cdf9ff';
 // Broken blocks using irregular horizontal sections. Small edge chips
 // interrupt the bevel on every exposed seam.
 function crag(f,x,y,z,w,h,d,col=slate,k=230,yaw=0,rx=0,rz=0,n=12){
  let axis=axes(yaw,rx,rz);
  let base=R(-.3,.3),v0=R(0,14),p=R(.512,.795);
  let shape=q=>Math.sign(q)*pow(abs(q),p);
  const levels=[[-.999,.403],[-.843,.749],[-.578,.942],[-.174,1.],[.321,.978],[.742,.884],[.964,.663],[1.038,.271]];
  const rings=levels.map(([dy,q],j)=>arrayOf(n,i=>{
   let a=base+TAU*i/n+.073*cos(v0+j+i*2.12);
   let amp=q*(.96+R(-.08,.108));
   return tx(axis,x,y,z,[w*(.037*dy+amp*shape(cos(a))),h*(dy+R(-.12,.105)*q),d*(.022*dy+amp*shape(sin(a)))])
  }));
  for(let j=0;j<levels.length-1;j++){
   let a=rings[j],b=rings[j+1];
   for(let i=0;i<n;i++){
    let next=(i+1)%n,crumb=R(.766,1.234);
    let c=shade(col,crumb*(.757+.298*j/6));
    let u=a[i],v=b[next];
    if(R()<.538){
     let pt=mixv(u,v,.48);
     let off=mad(pt,unit(sub(pt,[x,y,z])),R(-.023,.041)*(w+d));
     for(let tri of [[u,b[i],off],[b[i],v,off],[v,a[next],off],[a[next],u,off]])f.quad(tri,c,k)
    }else f.quad([u,b[i],v,a[next]],c,k)
   }
  }
  f.quad(rings[0],col,k);f.quad(rings[7],col,k)
 }
 function spire(f,p,dir,r,len,tint=glacier,k=231,n=6){
  let axis=unit(dir),b=unit(cross(axis,abs(axis[2])>.89?[1,0,0]:[0,0,1])),c=cross(axis,b);
  const tilt=R(-.294,.29);
  let outline=arrayOf(n,i=>{
   let a=TAU*i/n+.04*R(-1,1);
   return mad(mul(b,cos(a)),c,sin(a));
  });
  const peak=mad(mad(p,axis,len),b,tilt*r);
  const layer=(t,q,range)=>outline.map((normal,i)=>{
   let offset=range*R(-1,1);
   return mad(mad(p,normal,r*q*R(.892,1.092)),axis,(t+offset)*len)
  });
  const rows=[layer(-.11,.642,.037),layer(.031,.941,.038),layer(.318,1.,.092),layer(.773,.731,.101)];
  for(let j=0;j<n;j++){
   let m=(j+1)%n,c0=shade(tint,R(.802,1.122)),c1=shade(tint,R(1.06,1.382));
   for(let i=0;i<3;i++){
    const a=rows[i],b=rows[i+1];
    let c=i===0?shade(c0,.547):i===1?c0:c1;
    f.quad([a[j],a[m],b[m],b[j]],c,k);
    if(i===2&&r>.17&&j%2===1){
     const p=mixv(a[j],a[m],.05),q=mixv(b[j],b[m],.05);
     f.quad([a[j],p,q,b[j]].map(pt=>mad(pt,outline[j],.0031)),edge,232);
     let a1=mixv(a[j],b[j],.63),b1=mixv(a[m],b[m],.549);
     f.quad([a1,b1,mixv(a[m],b[m],.57),mixv(a[j],b[j],.666)],edge,232)
    }
   }
   f.quad([rows[3][j],rows[3][m],peak],c1,k)
  }
  f.quad(rows[0],tint,k)
 }
 function plate(f,s,pts,z,depth,col,k=230,bev=.146){
  slab(f,pts.map(([x,y,d])=>[x*s,y,d||0]),z,depth,col,k,bev)
 }
 function seam(f,s,pts,r=.033,col=glow,k=234){
  let p=pts.map(([x,y,z])=>[x*s,y,z]);
  for(let j=1;j<p.length;j++){
   f.beam(p[j-1],p[j],r,r,col,k,7,false);
   if(j<p.length-1)ell(f,...p[j],r*1.124,r*1.13,r*1.11,col,k,8,4)
  }
 }
 function nail(f,x,y,z,r){
  f.beam([x,y,z-.019],[x,y,z+.061],r,r*1.14,black,237,8);
  f.beam([x,y,z-.039],[x,y,z-.014],r*.728,r*.835,trim,233,8)
 }
 function snowClump(f,x,y,z,w,d){
  ell(f,x,y,z,w,.132*w,d,snow,236,17,9,(a,b,c)=>[a,b+.245*cos(a*11.42+c*4.347),c])
 }
 let f=new Form();
 // Upright silhouette with a massive neck, broad pauldrons and a floating waist.
 crag(f,0,-.496,.397,2.362,1.849,1.433,basalt,230,0,-.09,.03,19);
 crag(f,0,-1.863,.171,1.49,.829,1.162,slate,238);
 crag(f,0,.849,.226,1.221,1.426,1.043,black,237);
 for(let s of S){
  crag(f,s*2.571,.379,.196,1.27,1.176,1.417,wall,230,s*.29,.139,s*.37);
  crag(f,s*3.342,-.371,.246,1.231,.992,.813,black,237,.41,.184,s*.571);
  crag(f,s*3.877,-.993,-.177,1.454,.892,.853,slate,230,.321*s,0,-.312*s);
  // The broken peaks on each shoulder form their own alpine contour.
  for(let j=0;j<13;j++){
   let i=j%5,row=floor(j/5),x=1.671+.471*i+.17*row;
   let y=1.443-.121*i+.169*row,z=-.439+.517*row+.101*cos(i*1.42);
   let angle=.239+.211*i,h=.974+.378*sin(i*.77)+R(.047,.671)+(j===6?.989:0);
   spire(f,[x*s,y,z],[s*angle,1.24,.163*row-.08],.243+R(.051,.276),h,row===0?glacier:teal,row===0?232:231,j%2+6);
   if(j<4)snowClump(f,x*s,y+.167,z-.162,.471,.414)
  }
  for(let j=0;j<7;j++){
   let x=1.577+.277*j,y=1.327-.23*j;
   crag(f,x*s,y,-.84,.714,.507,.679,j%2?wall:slate,230,.077,.249,-.515*s,9)
  }
  const shoulder=[[1.314,1.186,.219],[1.866,1.794,.259],[2.74,1.54,.216],[3.634,.833,.491],[3.682,.214,.24],[2.784,.453,.041],[2.003,.689,.05]];
  plate(f,s,shoulder,-1.656,.476,basalt,230);
  let strip=[[1.774,1.354,-1.571],[2.273,1.386,-1.552],[2.97,1.181,-1.481],[3.401,.824,-1.376]];
  seam(f,s,strip,.076,deep,231);seam(f,s,strip,.027,glow);
  const chest=[[.018,-.299,-.051],[.734,.356,.052],[1.868,.986,.327],[2.664,.622,.246],[3.057,.012,.283],[2.234,-.656,.097],[1.158,-.961,.006],[.444,-.792,.022]];
  plate(f,s,chest,-1.51,.651,slate,238,.173);
  const plateTop=[[.259,-.482,.009],[1.036,.211,.226],[1.872,.498,.334],[2.73,.029,.345],[2.54,-.318,.212],[1.441,-.744,.13],[.894,-.812,.065]];
  plate(f,s,plateTop,-1.699,.234,wall,233,.153);
  seam(f,s,[[.472,-.641,-1.697],[1.141,-.131,-1.485],[1.665,-.248,-1.509],[1.961,-.098,-1.47],[2.429,-.146,-1.382]],.053,glacier,231);
  for(let j=0;j<4;j++){
   let x=1.843-.147*j,y=-.728-j*.39,z=-1.452+.036*j;
   let pts=[[.374,y-.335,.084],[x,y+.074,.181],[x+.561,y+.381,.358],[x+.326,y-.123,.192],[x-.419,y-.442,.041],[.436,y-.719,.11]];
   plate(f,s,pts,z,.478,j%2?wall:slate,230,.165);
   if(j===0||j===2)seam(f,s,[[.687,y-.383,z+.001],[x-.278,y-.124,z+.082],[x+.149,y+.043,z+.154]],.026,glow,234);
   for(let i=0;i<3;i++)nail(f,(x-.271+.221*i)*s,y+.058*i-.163,z+.06+.054*i,.058)
  }
  for(let j=0;j<9;j++){
   let a=R(-.79,1.316),x=1.144+.832*cos(a),z=-.216+1.009*sin(a),h=R(.329,.896);
   spire(f,[x*s,-1.673,z],[s*R(.12,.78),-1,-.417],R(.152,.377),h,j%2?glacier:deep,231,5)
  }
  for(let i=0;i<7;i++){
   let x=.274+.173*i,z=-.573+.376*sin(i);
   spire(f,[x*s,-2.197,z],[s*.26,-1,-.136],.148,.63+R(.022,.542),teal,231)
  }
 }
 // A heart formed of a nested, beveled, octagonal glacier cross section.
 function geode(f,x,y,z,size){
  let stack=[[1.13,.191,black,237],[1.026,-.021,wall,233],[.961,-.091,teal,231],[.899,-.146,glacier,231],[.801,-.136,black,237],[.747,-.201,glow,232],[.673,-.269,deep,231],[.449,-.346,glacier,232],[.25,-.461,teal,235],[.003,-.521,azur,234]];
  let last;
  for(let [r,d,c,k]of stack){
   const row=arrayOf(8,j=>{
    let a=PI*.25*j,b=j%2?.789:1.022;
    let tilt=d<-.2?sin(a*3.42)*.073:0;
    return [x+size*r*b*.821*sin(a+tilt),y+size*r*b*cos(a+tilt),z+(d+tilt)*size]
   });
   if(last)for(let j=0;j<8;j++){
    let i=(j+1)%8;
    f.quad([last[j],last[i],row[i]],shade(c,j%2?.684:1.147),k);
    f.quad([last[j],row[i],row[j]],shade(c,j%2?1.157:.776),k)
   }
   last=row
  }
 }
 geode(f,0,-1.269,-1.87,.876);
 for(let i=0;i<10;i++){
  let a=TAU*i/10,p=[.683*cos(a),-1.274+.837*sin(a),-1.841];
  let rad=.154+R(.074,.157);
  spire(f,p,[cos(a),sin(a),-1.198],rad,R(.248,.486),i%2===1?wall:slate,238,5);
  nail(f,p[0],p[1],p[2]-.16,.052);
 }
 for(let s of S){
  for(let j=0;j<17;j++){
   let x=1.421+j*.111+.06*R(),y=1.454+.163*cos(j*.414)-j*.041,b=.107+R()*.068;
   crag(f,s*x,y,-1.131,.219,b,.26,slate,230,0,0,.21*s,7);
   if(j%2===0)spire(f,[s*x,y+.163,-1.213],[s*R(.026,.874),1,R(-.562,.381)],b,R(.196,.599),j%3?glacier:deep,231)
  }
  for(let j=0;j<12;j++){
   let x=1.807+.105*j,y=1.384-.081*j,z=-1.694+.153*j/10;
   if(j%3===0)spire(f,[s*x,y,z+.141],[s*R(.016,.227),-1,.073],.036,.191+.208*R(),edge,239,6)
  }
  const inscribe=[[1.173,-.051,-1.603],[1.268,-.253,-1.612],[1.837,-.511,-1.63],[2.122,-.429,-1.587],[2.109,-.284,-1.572],[1.941,-.423,-1.606],[1.623,-.299,-1.647]];
  seam(f,s,inscribe,.027,black,237);
  seam(f,s,inscribe.map(([x,y,z])=>[x,y+.024,z-.016]),.013,trim,233);
  for(let j=0;j<7;j++){
   let x=.5+.181*j,y=-.567+.13*j;
   nail(f,x*s,y,-1.735+.169*x,.044)
  }
 }
 for(let s of S)for(let j=0;j<3;j++)spire(f,[.284*s*j,-1.849+j*.196,-1.471],[s*.717,-1,-.273],.227,.623,glacier,231);
 add('guard2body',f);

 // Crown and face cut from a separate floating block. Its angular cheek
 // plates close over the recessed eye sockets, leaving the eyes in shadow.
 f=new Form();
 crag(f,0,1.054,-.932,1.196,1.308,1.064,basalt,230,0,.095,-.026,14);
 crag(f,0,.792,-1.289,.924,1.123,.664,black,237);
 plate(f,1,[[-1.02,1.547,.152],[-1.013,2.059,.19],[-.413,2.481,.173],[.026,2.65,.084],[.627,2.418,.259],[1.097,2.039,.395],[.99,1.497,.204],[0,1.039,0]],-2.054,.743,slate,230,.114);
 for(let s of S){
  // Ridge-cluster crown with three lengths of crystal.
  for(let j=0;j<5;j++){
   let a=j*.241;
   let p=[s*(.21+.192*j),2.181-.214*j,-1.191+.061*j];
   spire(f,p,[s*(.151+.669*sin(a*1.381)),1,.147],.287+.169*sin(PI*a),[1.74,1.151,1.59,1.187,1.109][j],j%2?deep:glacier,j%2?231:232,6);
   crag(f,p[0],p[1]+.114,p[2]-.307,.344,.391,.408,wall,230,-s*.11,0,.033*s,8)
  }
  spire(f,[.966*s,1.524,-1.395],[s*.433,1,-.136],.226,1.348,edge,231);
  spire(f,[1.144*s,.913,-1.042],[s*.692,.959,-.075],.213,1.083,teal,231);
  snowClump(f,s*.526,2.398,-1.513,.557,.512);
  plate(f,s,[[.121,1.058,0],[.281,1.388,.043],[.887,1.507,.177],[1.096,1.276,.192],[1.137,.654,.113],[.577,.537,.066],[.183,.672,0]],-2.118,.391,black,237);
  const pupil=[[.163,.962,.009],[.723,1.157,.111],[.941,1.141,.16],[.721,.896,.124],[.339,.819,.062]];
  plate(f,s,pupil,-2.152,.091,glow,234,.091);
  seam(f,s,[[.254,.948,-2.167],[.437,.933,-2.117],[.759,1.088,-2.031]],.046,azur,234);
  plate(f,s,[[.004,1.2,-.040],[.376,1.539,.076],[1.024,1.701,.195],[1.269,1.573,.289],[.944,1.178,.189],[.466,1.093,.039],[.241,1.013,.013]],-2.277,.332,wall,230,.147);
  plate(f,s,[[.226,1.281,0],[.621,1.472,.098],[.953,1.46,.189],[.568,1.376,.139],[.227,1.194,.022]],-2.347,.061,trim,233);
  const cheek=[[.299,.738,-.046],[.643,.786,.044],[1.163,1.071,.225],[1.011,.523,.132],[.804,.154,.027],[.434,.394,.041]];
  plate(f,s,cheek,-2.237,.413,slate,238,.194);
  plate(f,s,[[.558,.696,.067],[1.071,.944,.139],[.97,.779,.112],[.669,.643,.043]],-2.28,.067,teal,231,.162);
  plate(f,s,[[.192,.834,-.025],[.279,.573,.052],[.551,.474,.178],[.863,.244,.288],[.349,.226,.115],[.075,.384,.017]],-2.43,.356,wall,238);
  for(let j=0;j<4;j++){
   let x=.239*j+.161,h=.156+.127*j,z=-2.249+.152*j;
   spire(f,[s*x,h,z],[s*.386,-1,-.441],.155+R(.032,.101),.873-.126*j+R(-.087,.173),j%2?deep:teal,231,6);
   if(j>0)seam(f,s,[[x,h+.001,z-.263],[x+.069,h-.231,z-.334]],.016,glow,234)
  }
  crag(f,s*1.038,.513,-1.194,.342,.421,.486,teal,231,s*.431,0,-s*.451,8);
  nail(f,.617*s,1.737,-2.098,.08)
 }
 // Nose bridge, engraved forehead and lower jaw.
 plate(f,1,[[-.078,1.368,.011],[.102,1.364,.02],[.242,.803,.027],[.289,.617,.036],[0,.463,-.127],[-.314,.608,.054],[-.206,.855,.046]],-2.469,.479,granite,238,.187);
 plate(f,1,[[-.091,1.104,0],[.039,1.339,.052],[.104,.729,.061],[0,.571,-.017]],-2.524,.137,trim,233);
 plate(f,1,[[-.615,.204,.149],[-.147,.32,-.031],[.122,.303,.014],[.621,.172,.13],[.441,-.051,.116],[.093,-.319,-.056],[-.309,-.181,.066]],-2.237,.416,basalt,230);
 for(let s of S)seam(f,s,[[.012,.332,-2.389],[.281,.318,-2.372],[.569,.289,-2.289]],.047,black,237);
 geode(f,0,1.861,-2.092,.268);
 add('guard2head',f);
 for(let s of S){
  const hand=new Form();
  crag(hand,.079*s,.312,.531,1.312,1.026,1.531,basalt,238,s*.105,.149,s*.215,14);
  crag(hand,.174*s,.001,-.179,1.211,1.117,1.111,black,237,0,.041,0,16);
  for(let j=0;j<4;j++){
   let z=.234+j*.394;
   ring(hand,0,.198,z,1.096-j*.025,.091+(j%2)*.035,j===2?glow:j===1?granite:basalt,j===2?234:233,32,8,-.015,.094*s,.067*s,.952-j*.022)
  }
  for(let j=0;j<9;j++){
   const a=.317+j*.321;
   let x=1.091*cos(a),y=.956*sin(a),z=.324;
   crag(hand,x*s,y+.207,z,.391,.454,.743,j%3?slate:wall,230,.098,.155,-a*s,9);
   if(j<7){
    spire(hand,[x*s,y+.438,z-.11],[s*(x+.283),y+.194,-.233],.268,.638+.469*R(),j%2?glacier:deep,231);
    spire(hand,[(x+.149)*s,y+.214,z-.526],[s*(x+.36),y,-.324],.197,.621,j%3?teal:edge,231);
   }
  }
  plate(hand,s,[[-1.173,.679,.291],[-1.231,1.262,.11],[-.567,1.537,0],[.484,1.548,.067],[1.177,1.314,.157],[1.326,.784,.203],[.901,.642,.179],[-.847,.663,.126]],-.781,.489,pale,230);
  seam(hand,s,[[-.961,.919,-.721],[-.413,1.123,-.869],[.117,.947,-.861],[.361,1.023,-.827],[.87,.895,-.757]],.049,glow,234);
  for(let j=0;j<9;j++){
   let x=R(-.984,1.193);
   snowClump(hand,x*s,1.39+.164*cos(1.82*x),R(-.307,.731),R(.293,.691),R(.296,.689))
  }
  add('guard2fist'+s,hand);
  // Four curled fingers; each local origin is the corresponding knuckle.
  for(let j=0;j<4;j++){
   const digit=new Form();
   crag(digit,0,.006,-.199,.306,.486,.576,j%2?granite:wall,230,s*.071,-.03,.031*s,10);
   crag(digit,0,-.558,-.42,.316,.394,.412,slate,238,0,-.19,.071*s,11);
   crag(digit,0,-1.003,-.029,.282,.314,.527,basalt,238,0,.249,0,10);
   plate(digit,s,[[-.239,.113,.081],[-.077,.278,.016],[.084,.287,.049],[.234,.109,.089],[.171,-.188,.051],[-.164,-.197,.037]],-.826,.145,j%2?teal:glacier,231,.194);
   seam(digit,s,[[-.201,-.271,-.721],[-.119,-.328,-.809],[.043,-.354,-.847],[.211,-.281,-.751]],.023,glow,234);
   for(let k=0;k<2;k++)nail(digit,.114*(2*k-1),-.77,-.766,.047);
   add('guard2finger'+s+'_'+j,digit)
  }
  let thumb=new Form();
  crag(thumb,-.253*s,-.22,-.27,.469,.481,.478,slate,230,.071*s,0,s*.549,11);
  crag(thumb,-.319*s,-.376,-.765,.418,.412,.541,basalt,238,.226*s,0,s*.316,12);
  crag(thumb,.003*s,-.451,-1.21,.539,.382,.469,wall,230,-.272*s,0,s*.316,11);
  spire(thumb,[-.178*s,-.38,-1.536],[.83*s,-.17,-.51],.249,.553,glacier,231,6);
  add('guard2thumb'+s,thumb)
 }
 const floating=new Form();
 spire(floating,[0,-.253,0],[.094,1,.071],.19,.679,teal,231);
 spire(floating,[-.08,-.143,-.046],[-.714,1,-.34],.104,.46,glacier,232);
 crag(floating,0,-.239,0,.163,.233,.162,slate,230,0,0,.244,7);
 add('guard2shard',floating)
}
function stonePose(t,power,move,send){
 let h=.038*sin(1.848*t),yaw=.078*sin(1.191*t);
 send('body',0,0,0,1,yaw,-.046*power,h);
 send('head',0,.014-.095*power,-.189*move,1,yaw*1.572,.07*cos(t*1.701)+.078*power,1.2*h);
 for(let s of S){
  let b=t*1.978+1.496*s,thrust=move*(sin(t)*s>.0?1:.663);
  let root=[s*(4.322+.186*cos(b)-1.086*thrust),-.772+.164*sin(b)+.69*power,-.472-.187*sin(b)-2.316*thrust];
  let ry=s*(-.162+.046*sin(b)+.186*thrust),rx=-.064+.163*power-.088*thrust,roll=s*(-.149+.09*cos(b)+.139*power-.117*thrust);
  let m=axes(ry,rx,roll);
  send('fist'+s,...root,1,ry,rx,roll);
  for(let j=0;j<4;j++){
   let p=tx(m,...root,[s*(-.804+.543*j),.261+.111*sin(j*1.24),-.811+.117*abs(j-1.32)]);
   send('finger'+s+'_'+j,...p,.971-.061*abs(j-1.42),ry,rx+.092*cos(b+j*.436)+.241*power+.163*thrust,roll)
  }
  let thumb=tx(m,...root,[-1.054*s,-.188,-.194]);
  send('thumb'+s,...thumb,1,ry-.059*s,rx,roll+s*(.14+.267*power));
  for(let j=0;j<5;j++){
   let a=t*1.131+j*1.866+.33*s;
   send('shard',s*(4.997+1.506*cos(a)),.27+2.221*sin(a)+.372*power,.314+1.407*cos(a*.84),.482+.103*j,t*1.5,.38*sin(a),a*s)
  }
 }
}

