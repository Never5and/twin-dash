// Original articulated guardians. Mesh components are built once, then posed
// in local metres. All parts share the race lighting, depth buffer and shadows.
function makeGuardians(g){
 const shapes={},ink='#151d39',milk='#fff6d8',gold='#ffb126',amber='#ef6330';
 function add(key,f){
  shapes[key]=f;
  g.register(key,f);
 }
 const bossGate=new Form();
 for(let s of S){
  bossGate.box(s*6,2.36,0,.79,4.9,.96,ink,2).box(s*6,2.42,-.48,.37,4.73,.14,'#ff2945',1);
  bossGate.box(s*5.31,5.57,0,.79,2.53,.89,ink,2,s*.615).box(s*5.31,5.6,-.46,.3,2.5,.12,'#ff4631',1,s*.615);
  for(let j=0;j<4;j++)bossGate.box(s*6,1.23+j*.7,-.58,.74,.15,.07,milk,1,s*.33);
  for(let j=0;j<3;j++)bossGate.box(s*(2.4+j*.72),6.55,-.53,.33,.76,.12,'#ffae22',1,s*.43);
 }
 bossGate.panel(0,6.55,0,9.77,.97,1,.26,ink,2)
 .panel(0,6.55,-.56,4.41,1.56,.34,.4,'#ff1647',1)
 .panel(0,6.55,-.776,4.19,1.33,.16,.33,'#360f33');
 for(let s of S){
  bossGate.box(s*.408,6.5,-.89,.52,.2,.08,'#ffd63d',1,.37*s)
   .beam([s*.77,6.61,-.82],[s*1.2,7.58,-.81],.276,.016,'#ffde74',1,6)
   .box(s*1.68,6.55,-.903,.12,.55,.06,'#ff5234',1);
 }
 add('bossGate',bossGate);
 // Low-poly ribbon volumes. Each section is a tangent-aligned ellipse with
 // two independent radii to give blades, flames and whiskers a pointed tip.
 function plume(f,path,colors,k=0,segments=9){
  let last;
  for(let j=0;j<path.length;j++){
   const a=path[max(0,j-1)],b=path[min(path.length-1,j+1)],r=path[j];
   const v=unit(subV(b.slice(0,3),a)),u=unit(crossV(v,[0,0,1])),w=crossV(u,v);
   let row=[];
   for(let h=0;h<segments;h++){
    const ang=h*TAU/segments;
    row.push([0,1,2].map(i=>r[i]+r[3]*cos(ang)*u[i]+(r[4]??r[3])*sin(ang)*w[i]))
   }
   if(last)for(let h=0;h<segments;h++){
    const t=(h+1)%segments,co=typeof colors==='string'?colors:colors[min(colors.length-1,j-1)];
    f.quad([last[h],row[h],row[t],last[t]],co,k)
   }
   if(!j||j===path.length-1)f.quad(row,typeof colors==='string'?colors:colors[j?colors.length-1:0],k);
   last=row
  }
  return f
 }
 function facet(f,outline,z,off,d,c,rim,k=0){
  let a=outline.map(p=>[p[0],p[1],z]),b=a.map(p=>[p[0],p[1],z+d]),h=[off[0],off[1],z-off[2]];
  for(let j=0;j<a.length;j++){
   const t=(j+1)%a.length;
   f.quad([a[j],a[t],h],Array.isArray(c)?c[j%c.length]:c,k);
   f.quad([a[j],b[j],b[t],a[t]],rim,k)
  }
  f.quad(b,rim,k);return f
 }
 function reactor(f,y,z,r,skin,fire,light){
  f.beam([0,y,z+.26],[0,y,z],r*1.21,r*1.14,ink,2,12)
   .hoop(0,y,z-.03,r,.116*r,skin,2,16)
   .hoop(0,y,z-.13*r,.76*r,.082*r,light,1,12)
   .ball(0,y,z-.087*r,r*.655,r*.655,r*.34,fire,1,12,6,true);
  f.box(0,y,z-.46*r,r*.655,r*.655,.057,light,1,PI*.25);
  for(let s of S)for(let h of S)f.ball(s*r*.84,y+h*r*.77,z,r*.087,r*.087,r*.09,milk,1,6,4);
 }
 // SUNLIT BAY / tide king. The two movable crusher tips pivot independently.
 {
  const red='#ff5031',hot='#af2034',deep='#781b34',sun='#ff9826';
  const f=new Form();
  f.ball(0,-.42,.01,2.98,1.46,1.75,deep,0,28,14)
  .ball(0,-.88,-.23,2.45,1.24,1.56,'#ffe1a0',0,24,11)
  .ball(0,.12,.08,3.18,1.53,1.81,red,0,32,16)
  .hoop(0,-.47,0,3.04,.128,sun,2,36,0,PI/2,TAU,0,1.75);
  for(let s of S){
   for(let j=0;j<3;j++){
    let x=(2.59+j*.23)*s,y=.91-j*.45;
    f.beam([x,y,.11],[x+s*(.57+.08*j),y+.37,.17],.29,.015,sun,0,8);
    f.ball(s*(2.24+j*.20),.24-j*.24,-1.17,.149-j*.023,.113-j*.012,.096,'#ffd273',1);
   }
   f.beam([s*1,.32,-.71],[s*1.29,1.42,-.87],.32,.237,hot,0,12)
    .ball(s*1.16,1.04,-1.01,.774,.84,.626,deep,0,18,10)
    .ball(s*1.16,1.106,-1.151,.68,.78,.606,milk,1,20,12)
    .ball(s*1.095,1.012,-1.62,.412,.563,.266,ink,0,16,10)
    .ball(s*1.105,1.016,-1.805,.278,.376,.107,'#351431',0,15,9)
    .ball(s*1.014-.064,1.224,-1.899,.116,.146,.058,'#fff',1,10,7)
    .panel(s*1.131,1.69,-1.84,1.48,.33,.19,.149,deep,0,s*.338)
    .panel(s*1.178,1.797,-1.87,1.38,.132,.134,.055,red,0,s*.338);
   f.ball(s*1.807,-.32,-1.488,.35,.19,.10,'#f97039',0,12,6);
   // Serrated grin, side segments and gold epaulettes.
   f.hoop(0,.171,-1.81,1.26,.085,deep,0,12,0,0,.64,s===1?-.64:PI, .86);
   f.beam([s*.944,-.28,-1.81],[s*.857,-.64,-1.82],.166,.01,milk,1,8);
   f.ball(s*2.866,-.61,.15,.736,.7,.76,hot,0,14,8);
   f.beam([s*2.986,-.51,.01],[s*4.61,.46,-.08],.535,.448,red,0,12);
   for(let j=0;j<3;j++)f.hoop(s*(3.44+j*.36),-.25+j*.22,-.04,.512,.063,gold,2,12,PI*.5);
  }
  f.post(0,1.38,-.11,.72,.739,1.031,gold,2,12)
   .hoop(0,1.541,-.11,.84,.108,'#ffe481',1,18,0,PI/2)
   .post(0,2.035,-.11,.116,1.037,1.061,'#ffec77',1,12);
  for(let i=0;i<7;i++){
   let a=TAU*i/7,x=sin(a),z=-cos(a);
   f.beam([x*.867,2.038,z*.864-.11],[x*1.133,2.813-.19*abs(x),z*1.03-.11],.403,.053,gold,2,7);
   f.ball(x*1.133,2.813-.19*abs(x),z*1.03-.11,.124,.124,.124,milk,1);
  }
  f.box(0,1.919,-1.105,.413,.413,.083,hot,2,.785);
  reactor(f,-1.276,-1.855,.569,gold,'#fa5a27','#fff477'); add('guard0body',f);
  for(let s of S){
   let leg=new Form();
   leg.beam([0,0,0],[s*1.405,-.11,0],.325,.36,red,0,9)
   .ball(s*1.402,-.099,0,.435,.416,.426,hot,0,11,7)
   .beam([s*1.402,-.08,0],[s*2.11,-1.203,0],.443,.224,red,0,10)
   .beam([s*2.11,-1.203,0],[s*2.08,-1.96,0],.227,.026,'#ffe692',0,9);
   add('guard0leg'+s,leg);
   let palm=new Form();
   palm.ball(s*.29,.03,0,1.069,1.194,1.004,hot,0,20,12)
    .ball(s*.37,.155,-.124,1.015,1.126,.99,red,0,22,14);
   plume(palm,[[s*.6,.348,-.04,.69,.826],[s*.92,1.136,0,.623,.696],[s*.77,1.903,.027,.39,.47],[s*.41,2.34,-.053,.016,.031]],[red,red,'#ffdd82']);
   for(let j=0;j<2;j++)palm.beam([s*(.66-.07*j),1.04+.453*j,.036],[s*(.097-.037*j),1.2+.443*j,-.09],.227,.014,milk,0,7);
   palm.ball(s*.671,.25,-1.033,.216,.174,.087,'#ffb754',1)
   .ball(s*.879,.69,-.858,.114,.13,.088,'#ffcf93',1);
   let tip=new Form();
   plume(tip,[[0,0,0,.569,.647],[-s*.467,.778,.018,.522,.62],[-s*.536,1.386,.018,.36,.371],[-s*.213,1.939,.015,.017,.018]],[red,red,'#ffe18f']);
   tip.beam([-s*.55,.89,0],[s*.04,1.098,0],.227,.015,milk,0,7);
   add('guard0palm'+s,palm);add('guard0tip'+s,tip)
  }
 }

 // MAPLE PASS / ember fox. Festival mask, cord bells and nine flame tails.
 {
  const white='#fff3d5',fire='#f73922',rose='#a11238',charcoal='#481532',red='#ec2948';
  let f=new Form();
  f.ball(0,-.81,.18,1.81,1.89,1.41,rose,0,22,14)
   .ball(0,-1.28,-.52,1.68,1.51,1.27,white,0,20,12);
  for(let s of S){
   for(let j=0;j<3;j++){
    let t=j*.45;
    plume(f,[[s*(.41+t),-1.12,-.912,.634],[s*(.99+t),-1.77,-.694,.567],[s*(1.46+t),-1.72,-.42,.335],[s*(1.938+t),-1.283,-.091,.014]],[white,'#ffcc89',fire],0,10)
   }
   f.beam([s*.739,-1.69,-1.346],[0,-2.31,-1.79],.162,.112,'#c82039',0,9)
  }
  reactor(f,-2.236,-1.877,.542,gold,'#ff3445','#fff183');
  f.ball(0,.186,0,2.288,1.836,1.516,'#ffb064',0,24,14)
   .ball(0,.34,-.225,2.215,1.764,1.586,white,0,26,13)
   .ball(0,-.41,-.8,1.477,1.177,1.104,white,0,20,14);
  for(let s of S){
   const mirror=v=>v.map(p=>[p[0]*s,p[1]]);
   // Tall pinned ears, inset linings and ivory rims.
   facet(f,mirror([[.72,1.33],[2.19,.42],[2.54,1.97],[2.28,3.442],[1.246,2.255]]),-.186,[s*1.967,1.868,.952],.893,[white,'#ffca82',white,white],rose);
   facet(f,mirror([[1.241,1.49],[2.067,1.08],[2.241,2.104],[2.235,3.041]]),-1.086,[s*1.886,1.887,.184],.126,[rose,fire,red],fire);
   for(let j=0;j<3;j++){
    let dy=-j*.465;
    plume(f,[[s*1.35,.36+dy,-.67,.64,.57],[s*2.19,.288+dy,-.84,.52,.441],[s*(3.23-j*.10),.695+dy,-.49,.017]],[white,j===1?'#ff5437':white])
   }
   f.ball(s*1.098,-.1,-1.226,.94,.957,.584,white,0,18,10);
   const stripe=mirror([[.387,.01],[.918,.506],[1.508,.597],[2.159,1.024],[1.69,.12],[.996,-.16]]);
   facet(f,stripe,-1.796,[s*1.232,.214,.182],.154,[fire,red,fire],rose);
   facet(f,mirror([[.438,.02],[1.141,.387],[1.964,.601],[1.571,-.177],[.922,-.238]]),-1.956,[s*1.235,.108,.113],.105,charcoal,rose);
   facet(f,mirror([[.711,-.012],[1.335,.23],[1.596,.267],[1.415,-.048],[1.075,-.101]]),-2.057,[s*1.222,.088,.021],.063,'#ffbe2e',fire,1);
   f.ball(s*1.204,.052,-2.099,.051,.132,.061,charcoal,0,8,4);
   for(let j=0;j<2;j++){
    const h=-.44-j*.259;
    plume(f,[[s*(1.14+j*.073),h,-1.9,.016],[s*1.645,h+.098,-1.818,.094],[s*2.016,h+.302,-1.632,.011]],fire)
   }
   plume(f,[[s*.317,.467,-1.871,.047],[s*.829,.835,-1.818,.158],[s*1.149,1.296,-1.581,.013]],red);
   f.hoop(s*2.13,-.733,-1.153,.206,.063,gold,2,14)
    .beam([s*2.13,-.947,-1.168],[s*2.13,-1.44,-1.202],.063,.047,red,0,8)
    .ball(s*2.13,-1.394,-1.24,.266,.264,.25,gold,2,12,8)
    .ball(s*2.06,-1.259,-1.44,.08,.075,.068,milk,1)
    .post(s*2.13,-2.126,-1.225,.545,.189,.091,'#ea2343',0,9)
    .post(s*2.13,-1.759,-1.225,.097,.13,.13,gold,2);
   f.ball(s*.29,-.582,-1.69,.52,.391,.306,'#fff9e0',0,17,9)
    .hoop(s*.26,-.691,-1.999,.262,.033,rose,0,9,0,0,PI,PI,.132)
  }
  f.ball(0,-.407,-1.986,.282,.169,.144,charcoal,2,14,8)
   .box(0,1.149,-1.841,.483,.483,.082,red,0,.785)
   .box(0,1.149,-1.926,.264,.264,.067,gold,1,.785);
  plume(f,[[0,1.44,-1.442,.282,.224],[-.21,1.96,-1.011,.376,.311],[.13,2.666,-.959,.02]],['#ff9153',white]);
  add('guard1body',f);
  for(let s of S){
   let tail=new Form();
   plume(tail,[[0,0,0,.34,.41],[s*1.12,-.204,-.02,.675,.562],[s*2.397,-.03,-.086,.922,.676],[s*3.12,.644,-.044,.773,.525],[s*3.6,1.072,0,.452,.354],[s*4.331,1.474,.118,.016]],[rose,fire,'#ff842c','#ffe498',white],0,13);
   plume(tail,[[s*.747,-.138,-.522,.035],[s*2.338,-.259,-.738,.318,.123],[s*3.039,.323,-.677,.19,.106],[s*3.719,1.214,-.311,.034]],['#ff8c21','#ffbf24','#ffee99'],1,7);
   plume(tail,[[s*2.487,-.5,-.155,.237],[s*3.011,-.142,-.255,.342],[s*3.925,.499,-.014,.01]],['#ff661e','#ffb027']);
   add('guard1tail'+s,tail)
  }
  let flame=new Form();plume(flame,[[0,-.619,0,.021],[.069,-.133,0,.38],[.017,.265,0,.287],[.16,.861,.08,.012]],[red,fire,'#ffb129'],1);
  plume(flame,[[0,-.44,-.193,.01],[.022,-.097,-.348,.173],[.007,.328,-.251,.012]],'#fff578',1);add('guard1flame',flame)
 }
 // AURORA VALE / glacier golem. Split ice armour and levitating fists.
 {
  const ice='#70e9ff',deep='#24479e',mid='#438aea',rock='#1d356a',core='#47fafe',frost='#e6ffff';
  const crystal=(f,x,y,z,w,h,ang=0)=>{
   const a=new Form();
   const xy=(j,r,v)=>[r*cos(TAU*j/6),v,r*sin(TAU*j/6)];
   for(let j=0;j<6;j++){
    const c=[ice,mid,'#a4f6ff','#3fb6fb','#56d4ff','#91dbff'][j];
    a.quad([xy(j,w*.63,0),xy(j+1,w*.63,0),xy(j+1,w,h*.64),xy(j,w,h*.64)],c);
    a.quad([xy(j,w,h*.64),xy(j+1,w,h*.64),[w*.081,h,0]],j%2?frost:ice);
   }
   a.beam([0,h*.16,-w*.793],[w*.011,h*.71,-w*.805],w*.036,w*.055,core,1,5);
   f.add(a,x,y,z,1,0,0,ang)
  };
  const f=new Form();
  f.ball(0,-.727,.11,2.385,1.802,1.581,rock,0,14,8,true)
   .panel(0,-1.44,-1.046,3.17,1.23,1.02,.398,deep,0);
  for(let j=0;j<3;j++)f.panel(0,-2.233+j*.33,-.387,2.173+j*.445,.36,1.664,.089,mid,0);
  for(let s of S){
   f.panel(s*1.165,-.743,-1.32,2.249,1.119,.598,.317,mid,0,.235*s)
    .panel(s*1.173,-.711,-1.702,2.145,.326,.315,.118,ice,1,.235*s)
    .ball(s*2.312,-.344,-.171,.944,1.262,1.222,deep,0,12,7,true);
   for(let j=0;j<3;j++)crystal(f,s*(1.92+j*.431),.04-j*.36,.006,.614-j*.049,2.53-j*.21,-s*(.39+j*.311));
   f.panel(s*1.703,.895,-.357,.792,1.687,1.463,.251,mid,0,-s*.189)
    .beam([s*1.486,.324,-.881],[s*1.48,1.673,-.986],.141,.166,ice,2,7);
   f.box(s*.886,-1.84,-1.338,.713,.159,.117,ice,1,s*.216)
  }
  reactor(f,-1.143,-1.902,.87,ice,'#1ccfff',frost);
  f.panel(0,.907,-.623,3.131,2.299,1.77,.721,mid,0)
   .panel(0,.944,-1.214,2.935,1.998,1.21,.568,ice,0)
   .panel(0,.811,-1.905,2.627,1.411,.461,.486,rock,0)
   .panel(0,.775,-2.111,2.51,1.278,.228,.464,'#121f4d',0);
  for(let s of S){
   f.panel(s*.623,.89,-2.237,.943,.328,.166,.117,core,1,s*.285)
    .panel(s*.63,.882,-2.342,.544,.147,.063,.072,frost,1,s*.285)
    .panel(s*.847,1.572,-2.013,1.864,.486,.546,.147,mid,0,s*.324)
    .panel(s*.858,1.704,-2.303,1.823,.212,.141,.064,frost,0,s*.314);
   for(let j=0;j<2;j++)crystal(f,s*(.804+j*.423),1.832,-.645,.457-j*.098,1.59-j*.502,-s*(.319+j*.287));
   f.panel(s*.978,.187,-2.19,.838,.251,.141,.094,mid,0,s*.509);
   f.beam([s*1.005,.258,-2.198],[s*.839,-.36,-2.295],.179,.018,'#d8ffff',1,6)
  }
  for(let j=-1;j<=1;j++)f.panel(j*.25,.31,-2.256,.077,.217-.04*abs(j),.058,.028,'#56e5ff',1);
  crystal(f,0,1.672,-.853,.642,2.21);
  f.box(0,1.736,-2.342,.587,.587,.144,deep,0,PI/4).box(0,1.736,-2.425,.375,.375,.064,core,1,PI/4);
  add('guard2body',f);
  for(let s of S){
   const hand=new Form();
   hand.panel(0,-.16,.22,2.124,2.51,1.991,.567,rock)
    .panel(s*.073,-.036,-.08,2.44,2.517,1.746,.623,mid)
    .panel(s*.079,-.4,-.954,2.181,1.135,.571,.357,deep,0)
    .panel(0,-.48,-1.277,1.75,.253,.119,.053,core,1);
   for(let j=-1;j<=1;j++){
    let a=j*.818;
    hand.panel(a,.518,-.796,.784,1.31,1.257,.228,ice)
     .panel(a,.798,-1.445,.72,.514,.176,.146,frost)
     .panel(a,.289,-1.422,.651,.211,.106,.073,'#43c5ff');
    crystal(hand,a,.978,-.18,.341,.957-.122*abs(j),-j*.379)
   }
   hand.panel(-s*.831,-.55,-1.422,1.06,.918,.775,.281,ice,0,s*.387);
   hand.panel(s*.123,-1.089,.1,2.35,.611,2.03,.24,rock)
   .panel(s*.123,-1.14,.1,2.438,.171,2.067,.069,core,1);
   add('guard2fist'+s,hand)
  }
  const shard=new Form();crystal(shard,0,-.51,0,.22,.974);add('guard2shard',shard)
 }

 // NEON PORT / orbital regent. Counter-rotating halo and vector thrusters.
 {
  const jet='#171335',purp='#6934cc',metal='#535897',steel='#b5c5fc',pink='#ff3eab',teal='#23f8ff';
  let f=new Form();
  f.ball(0,0,.037,2.171,2.134,1.306,jet,2,22,14)
   .hoop(0,0,0,2.06,.228,metal,2,24)
   .hoop(0,0,-.5,1.975,.091,teal,1,32)
   .hoop(0,0,-1.033,1.572,.319,purp,2,14)
   .hoop(0,0,-1.343,1.409,.091,pink,1,32)
   .ball(0,0,-1.268,1.364,1.362,.541,'#130f34',2,22,12);
  for(let j=0;j<24;j++){
   let a=j*TAU/24;
   f.box(sin(a)*1.716,cos(a)*1.716,-1.278,.16,j%3?.176:.435,.178,j%3?steel:teal,j%3?2:1,-a);
  }
  for(let s of S){
   const wing=v=>v.map(z=>[s*z[0],z[1]]);
   f.panel(s*2.469,-.26,-.046,1.128,1.326,1.431,.234,purp,2,s*.31);
   facet(f,wing([[.427,1.348],[2.533,.733],[2.366,2.017],[1.96,2.204],[1.13,2.79]]),-1.593,[s*1.537,1.81,.385],.683,[metal,steel,purp,jet],jet,2);
   facet(f,wing([[.246,1.108],[1.422,1.492],[2.643,2.289],[2.022,1.443],[1.414,1.077]]),-2.014,[s*1.336,1.239,.107],.12,pink,jet,1);
   facet(f,wing([[.532,-1.867],[1.599,-2.18],[2.193,-1.102],[2.134,.159],[1.469,-.933]]),-1.459,[s*1.643,-1.397,.45],.83,[metal,jet,purp,metal],jet,2);
   f.panel(s*1.661,-1.481,-1.906,.744,.146,.115,.048,teal,1,s*.886);
   for(let j=0;j<3;j++)f.box(s*(.335+j*.236),-1.886+.092*j,-1.387,.159,.478,.23,pink,1,-s*.173);
   plume(f,[[s*1.886,1.055,.2,.325],[s*2.237,2.183,.068,.306],[s*2.812,3.137,-.25,.021]],[purp,pink],2,7)
  }
  facet(f,[[-.82,2.014],[0,3.2],[.82,2.014],[0,1.453]],-1.74,[0,2.181,.492],.583,[purp,metal,purp,steel],jet,2);
  f.box(0,2.055,-2.217,.461,.461,.133,teal,1,.785);
  add('guard3body',f);
  let eye=new Form();
  eye.ball(0,0,-.05,1.011,.858,.33,'#b91069',2,24,14)
   .hoop(0,0,-.214,.818,.121,pink,1,32)
   .ball(0,0,-.267,.64,.64,.272,'#f63d88',1,18,12)
   .hoop(0,0,-.499,.471,.04,milk,1,22)
   .ball(0,0,-.478,.344,.474,.16,jet,0,17,11)
   .ball(-.253,.298,-.621,.123,.11,.058,milk,1);
  add('guard3eye',eye);
  let ring=new Form();
  ring.hoop(0,0,0,3.426,.06,teal,1,60).hoop(0,0,.03,3.732,.048,pink,1,60);
  for(let j=0;j<16;j++){
   let a=j*TAU/16;
   ring.hoop(0,0,0,3.583,.139,j%4?metal:purp,2,6,0,0,.238,a)
   .box(cos(a)*3.56,sin(a)*3.56,-.133,.382,.089,.13,j%4?teal:pink,1,a);
   if(j%4===0)ring.box(cos(a)*3.628,sin(a)*3.628,0,.593,.593,.168,pink,1,PI/4)
    .box(cos(a)*3.628,sin(a)*3.628,-.111,.314,.314,.137,jet,2,PI/4)
  }
  add('guard3orbit',ring);
  for(let s of S){
   let wing=new Form();
   for(let j=0;j<3;j++){
    let y=.926-j*1.107,x=3.46-j*.236;
    let v=[[.21,y-.52],[x-.66,y+.18],[x,y+1.977-j*.565],[1.515,y+1.049],[.28,y+.511]];
    facet(wing,v.map(a=>[s*a[0],a[1]]),.07,[s*1.55,y+.256,.547],.73,[purp,jet,steel,metal,purp],jet,2);
    wing.beam([s*1.018,y+.497,-.476],[s*(x-.071),y+1.827-j*.565,-.049],.108,.04,j%2?teal:pink,1,6);
    wing.beam([s*(x-.607),y+.203,-.047],[s*(x-.056),y+1.819-j*.565,-.046],.113,.013,purp,2,6)
   }
   wing.beam([0,0,.67],[0,0,-.484],1.33,1.213,jet,2,14)
   .hoop(0,0,-.524,1.148,.197,metal,2,12)
   .hoop(0,0,-.715,1.051,.078,teal,1,22)
   .hoop(0,0,-.814,.721,.088,pink,1,24);
   for(let j=0;j<10;j++){
    const a=j*TAU/10;
    wing.box(sin(a)*.914,cos(a)*.914,-.624,.268,.449,.141,purp,2,-a-.37);
   }
   wing.ball(0,0,-.65,.636,.636,.179,jet,2,18,8)
    .ball(0,0,-.826,.467,.467,.187,pink,1,15,9)
    .ball(0,0,-1.01,.238,.238,.071,milk,1,12,6);
   add('guard3wing'+s,wing)
  }
 }
 if(typeof buildPortraits==='function')buildPortraits(g,shapes)
}
// The editor uses this same neutral pose to bake portraits for the car picker.
function guardianPose(map,t,power,move,pose){
 const send=(part,...v)=>pose('guard'+map+part,...v);
 if(map===0){
  send('body',0,0,0,1,.049*sin(t*2),0,.03*sin(t*2.36));
  for(let s of S){
   for(let j=0;j<3;j++){
    let bend=sin(t*3.43+j*1.554+s)*.115;
    send('leg'+s,s*(2.356-j*.087),-.826-.218*j,.652-j*.72,1.184-.059*j,s*(j-1)*.41,0,s*(.116-j*.168+bend))
   }
   let a=.145+.192*sin(2.86*t+s)+power*.561,x=s*(4.64-.743*power),y=.159+.349*sin(t*2.73+s)+.34*power;
   send('palm'+s,x,y,-.542-move*2.38,1.107,s*.106,0,s*a);
   send('tip'+s,x-.224*s,y+.559,-.746-move*2.38,1.097,0,0,s*(a+.223+.248*sin(t*4.172+s)-.352*power))
  }
 }else if(map===1){
  send('body',0,0,0,1,.09*sin(1.376*t),0,.058*cos(2.057*t));
  send('tail1',0,-.94,1.45,1.06,-.08,0,1.249+.119*sin(t));
  for(let s of S){
   for(let j=0;j<4;j++){
    let a=j*.433-.557+.12*sin(t*1.44+j*.847)+.12*power;
    send('tail'+s,s*(1.434-j*.193),-.874+j*.394,1.06-j*.082,1.208-.049*j,0,0,s*a);
   }
   for(let j=0;j<2;j++){
    let a=2*t+j*1.36;
    send('flame',s*(3.562+j*1.537+.41*sin(a))-s*move*2.23,-1.462+j*1.87+.51*sin(a+s),-1.164-.343*cos(a)-move*3.018,.71+.175*sin(a)+power*.32,0,0,s*.238*sin(a))
   }
  }
 }else if(map===2){
  send('body',0,0,0,1,.064*sin(t*1.753));
  for(let s of S){
   let a=t*2.43+s;
   send('fist'+s,s*(4.141+.374*sin(a)-.66*move),-.613+.467*cos(a)+1.067*power,-.535-3.092*move,1.127,-s*.139,0,s*(.156+.16*cos(a)+.37*power));
   for(let j=0;j<4;j++){
    let f=j*1.57+t*1.37;
    send('shard',s*(4.035+1.88*cos(f)),.042+2.111*sin(f),.327-.6*cos(f),.821+j*.096,0,0,f+.175*s)
   }
  }
 }else{
  send('orbit',0,0,1.758,1,0,0,t*.476);
  send('body',0,0,0,1,0,0,.049*sin(t*1.855));
  send('eye',.191*sin(t*2.044),.129*cos(t*2),-1.737,.987+power*.159,0,0,t*.272);
  for(let s of S){
   const a=t*2.44+s*.69;
   send('wing'+s,s*(3.396+.276*cos(a)-.57*move),-.248+.29*sin(a),-.29-1.89*move,1,-s*.16,0,s*(.152*sin(a)-power*.361))
  }
 }
}
function placeGuardians(g,c,p){
 const b=p.boss,m=b.world,ph=b.phase,f=clamp(b.t/b.dur),steady=options.gentle;
 const into=ph==='intro'?1-smooth(f*1.4):0;
 const down=ph==='down'?smooth((f-.134)/.566):ph==='escape'?smooth(f):0;
 const smack=(ph==='strike'||ph==='down')?sin(PI*clamp(b.t/.55)):0;
 const attack=ph==='hurt'?sin(PI*clamp(f*1.426)):0;
 const load=ph==='attack'?smooth(f):ph==='hurt'?1-attack:0;
 const t=b.time*(steady?.28:1);
 const size=[1.175,1.146,1.134,1.052][m]*(1-down*.968);
 const z=6.46+into*(steady?3.41:20.3)+smack*.975+down*6.967-attack*.493;
 const y=4.16+.175*sin(t*2.83)+into*2.96+down*5.88-smack*.359;
 const pitch=steady?0:-smack*.193+attack*.065,bank=steady||ph==='escape'?0:(b.hits%2?1:-1)*(smack*.123+down*2.127);
 if(down>.999)return;
 const frame=axes(0,pitch,bank);
 const w=size;
 g.flatShadow(0,z,5.653*w,2.817*w,0,.66*(1-down));
 g.put('halo',0,.058,z,0,w*(3.448+.21*sin(t*2)),1,w*3.151,0,0,BOSSES[m].main,.8);
 guardianPose(m,t,load,attack,(key,x,py,pz,s=1,ry=0,rx=0,rz=0)=>{
  const xyz=tx(frame,0,y,z,[x*w,py*w,pz*w]);
  const sc=s*w;
  g.put(key,...xyz,ry,sc,sc,sc,rx+pitch,rz+bank,smack>.44?'#ffcae1':'#ffffff')
 });
 if(!steady&&load>.04)for(let j of S){
  let a=.828+1.348*load;
  g.put('glow',j*[4.92,3.52,4.165,3.364][m]*w,y-.162,z-2.17*w,0,a,a,1,0,0,BOSSES[m].rim,.21*load)
 }
}

