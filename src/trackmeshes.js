// Extra track-specific models for obstacles with compound controls.
function makeTrackMeshes(g){
 const add=(key,mesh)=>fitObstacle(g,'haz'+key,mesh),m=()=>new Form();
 const foam='#ecfffe',marine='#172955',glass='#217898',gold='#ffb519',red='#f54038',cyan='#3dfcfb',ink='#171f42',slate='#3c588a';
 const wood='#762d2a',lacquer='#df3028',snow='#e9f9ff',frost='#74dcff',steel='#4d68a2',purple='#a652ff';


 // Sunlit Bay. Scalloped sprays, a spiral tide, twin hydrofoils and a trawler's net.
 {
  const jet=m().post(0,.01,0,.49,1.42,.891,'#087cae',0,18)
   .post(0,.24,0,2.374,.891,1.072,'#22dced',0,15)
   .post(0,2.61,0,.61,1.036,.373,'#7efaff',0,14);
  for(let j=0;j<11;j++){
   const a=j*2.4,x=cos(a),z=sin(a),h=2.72+.64*sin(j*1.42);
   jet.beam([.72*x,.03,.72*z],[x*1.14,h,z*1.14],.168,.32,j%2?'#69eafb':'#b7ffff',0,6)
    .ball(x*1.16,h,1.16*z,.433,.482,.42,foam,0,8,4)
    .ball(x*1.16,.288,1.16*z,.471,.28,.471,foam,0,8,4)
    .ball(1.41*x,h+.658,1.41*z,.132,.243,.132,foam,0,7,4)
  }
  add('0jet',jet);
  const tide=m().post(0,.013,0,.091,1.67,1.65,'#32dbf5',0,30);
  for(let j=0;j<5;j++)tide.post(0,.106+j*.023,0,.03,1.52-.244*j,1.52-.244*j,['#10769a','#084a87','#143871','#1a265a','#161e40'][j],0,28);
  for(let i=0;i<3;i++)for(let j=0;j<15;j++){
   const a=i*TAU/3+j*.155,r=1.59-j*.076;
   tide.ball(r*cos(a),.255+.042*sin(j),r*sin(a),.176-j*.005,.108,.173-.005*j,j>10?'#71f1fe':foam,0,8,4)
  }
  add('0eddy',tide);
  const mine=m().ball(0,0,0,1.08,1.08,1.08,marine,2,16,10)
   .hoop(0,0,0,1.08,.097,red,1,20,0,PI*.5).hoop(0,0,0,1.077,.066,gold,2,20);
  for(let i=0;i<10;i++){
   let a=i*PI/5,x=cos(a),y=sin(a);
   mine.beam([x*.93,y*.93,0],[x*1.338,y*1.338,0],.104,.133,steel,2)
    .ball(x*1.38,y*1.38,0,.155,.155,.155,red,1,8,4)
  }
  add('0mine',mine);
  const boat=m().ball(0,.54,0,1.234,.57,2.05,marine,0,16,7,true)
   .ball(0,.799,-.14,1.435,.443,2.142,'#ff6328',0,16,7,true)
   .ball(0,1.062,-.14,1.377,.336,2.009,foam,0,14,6,true)
   .panel(0,1.344,.29,2.083,.684,1.874,.24,red)
   .panel(0,1.765,.257,1.884,.692,1.08,.296,glass,2)
   .panel(0,2.098,.265,2.036,.171,1.268,.082,foam)
   .post(.56,2.08,.62,.89,.043,.04,marine).box(.815,2.808,.62,.51,.246,.035,gold);
  for(let h of S){
   boat.box(.871*h,1.78,-.263,.104,.693,.146,foam,0,.215*h)
    .panel(h*.377,1.918,-.3,.346,.065,.064,.03,'#a8faff',1,.069)
    .box(.758*h,1.177,-1.158,.244,.075,1.184,gold)
    .beam([h*.957,1.17,-1.116],[h*1.344,1.357,.455],.045,.045,marine,2)
    .ball(h*1.073,.524,-.424,.391,.362,1.718,red)
    .ball(h*1.073,.581,-.44,.41,.163,1.749,gold);
  }
  add('0skiff',boat);
  const net=m().beam([-1.79,3.661,0],[1.79,3.661,0],.134,.134,marine,2)
   .beam([-1.76,1.268,0],[1.76,1.268,0],.081,.081,'#f8bf5e');
  for(let i=-3;i<=3;i++){
   const x=i*.462;
   net.ball(x,1.246,-.013,.188,.255,.169,i%2?gold:red)
    .ball(x,3.548,-.016,.16,.171,.157,i%2?red:gold)
  }
  for(let s of S)for(let i=-5;i<=5;i++){
   const x=i*.628,yStart=max(1.27,2.46-1.69-x),yEnd=min(3.66,2.46+1.69-x);
   if(yEnd>yStart)net.beam([s*(x+yStart-2.46),yStart,0],[s*(x+yEnd-2.46),yEnd,0],.035,.035,'#ffedb3',0,5)
  }
  add('0net',net);
  let reef=m();
  for(let j=0;j<6;j++){
   const x=[0,-.92,.92,-.61,.715,.14][j],z=cos(j*2.3)*.732,h=[2.97,1.415,2.118,1.87,1.392,1.68][j];
   reef.beam([x,0,z],[x-.12,h,z-.071],.833,.306,['#173857','#355673','#426073'][j%3],0,7)
    .beam([x-.12,h,z-.071],[x-.2,h+.33,z-.1],.358,.081,'#66e2ca',0,7)
  }
  for(let j of S){
   reef.beam([j*1.213,.081,-.802],[j*1.19,1.367,-.922],.125,.073,'#fa473b')
    .beam([j*1.19,.556,-.922],[j*1.52,1.087,-.994],.107,.067,'#ff6242')
    .beam([j*1.19,.827,-.922],[j*.847,1.33,-.976],.081,.063,'#ff7850');
  }
  for(let i=-3;i<=3;i++)reef.ball(i*.395,.197,-1.087,.429,.217,.5,foam,0,7,4);
  add('0reef',reef)
 }
 // Maple Pass. Pleated golden fans, polished curved blades and chimes.
 {
  const fan=m();
  for(let i=0;i<14;i++){
   const a=.123+i*(PI-.246)/14,b=.123+(i+1)*(PI-.246)/14;
   const p=(a,r,z=0)=>[r*cos(a),r*sin(a),z];
   fan.quad([p(a,.413),p(a,1.73),p(b,1.73),p(b,.413)],i%2?'#e6282d':'#ff6340')
    .quad([p(a,1.514,-.015),p(a,1.713,-.015),p(b,1.713,-.015),p(b,1.514,-.015)],gold,1)
    .beam(p(a,0,-.079),p(a,1.754,-.079),.031,.034,'#501e24',0,6)
    .ball(...p((a+b)/2,1.327,-.062),.064,.082,.052,foam,0,7,4)
  }
  fan.ball(0,0,-.094,.231,.221,.167,gold,2);
  add('1fan',fan);
  let blade=m().beam([-1.677,0,0],[-.61,0,0],.123,.123,wood,0);
  blade.beam([-.72,0,0],[-.58,0,0],.377,.377,gold,2,10);
  for(let j=0;j<7;j++)blade.box(-1.623+j*.143,0,-.127,.055,.238,.03,gold,0,-.38);
  for(let j=0;j<11;j++){
   let p=(s,y,z)=>[-.575+s*.199,y+.487*pow(s/11,3),z];
   blade.quad([p(j,-.285,-.11),p(j,.13,-.11),p(j+1,.13,-.11),p(j+1,-.285,-.11)],j%2?'#b8dcef':'#caedff',2)
    .beam(p(j,.131,0),p(j+1,.131,0),.115,.116,steel,2,6)
    .beam(p(j,-.279,-.116),p(j+1,-.279,-.116),.049,.05,foam,1,6)
  }
  blade.quad([[1.62,.617,-.11],[1.76,.692,-.11],[1.62,.201,-.11]],foam,1);
  add('1saber',blade);
  let bell=m().box(0,3.745,0,3.589,.186,.288,wood);
  for(let i=-2;i<=2;i++){
   let x=i*.698,y=2.366+.212*sin(i*2.04);
   bell.post(x,y-.15,0,3.79-y,.028,.028,gold)
    .ball(x,y,0,.357,.397,.352,i%2?lacquer:'#fcae2a',2,10,6)
    .post(x,y-.329,0,.151,.381,.259,gold,2)
    .post(x,y-.802,0,.51,.029,.03,red)
    .panel(x,y-1.027,0,.203,.492,.047,.023,i%2?'#ff463f':'#fff2b7',0,i*.033)
    .box(x,y-1.014,-.035,.039,.271,.021,i%2?gold:wood,1)
    .ball(x-.085,y+.148,-.323,.088,.055,.051,foam,1,7,4)
  }
  add('1bell',bell);
  const gate=m();
  for(let h of S)gate.post(h*1.693,0,0,3.942,.149,.146,lacquer)
    .post(h*1.693,0,0,.555,.19,.175,ink).post(h*1.693,.53,0,.121,.19,.165,gold)
    .post(h*1.693,3.013,0,.2,.199,.177,gold);
  gate.box(0,3.78,0,3.71,.38,.459,wood).box(0,3.925,0,3.71,.159,.612,ink).box(0,3.24,0,3.68,.177,.39,lacquer);
  gate.panel(0,3.54,-.287,.72,.772,.151,.052,gold).panel(0,3.54,-.382,.53,.594,.05,.04,ink)
   .box(0,3.54,-.426,.314,.314,.025,gold,1,.785);
  add('1arch',gate);
  let screen=m().panel(0,0,0,3.158,1,.236,.078,lacquer);
  for(let j=-2;j<=2;j++)screen.box(j*.62,0,-.159,.092,1.02,.083,gold);
  for(let k of S)screen.box(0,k*.455,-.157,3.187,.089,.06,wood);
  add('1shut',screen);
  const spikes=m().box(0,.123,0,3.463,.243,.86,wood);
  for(let i=-3;i<=3;i++){
   let x=i*.469,h=.731+hash(i+887)*.34;
   spikes.post(x,.18,0,h,.18,.16,i%2?'#9b5634':'#eb9559',0,8)
    .post(x,h+.151,0,.362,.167,.022,'#ffebac',0,8)
    .post(x,h+.053,0,.114,.186,.178,red,0,8)
  }
  add('1spike',spikes)
 }


 // Aurora Vale. The crevasse is a broken, two-layer ice sheet.
 {
  const crack=m();
  for(let i=0;i<8;i++){
   const x=-1.816+i*.454,ice=i%2===0?'#61bbf5':'#9adaff';
   const front=(j,side,d=0)=>[x+.456*j,.083+d,side*(.834+.535*hash(512+(i+j)*123+side))];
   crack.quad([front(0,1),front(0,-1),front(1,-1),front(1,1)],ink);
   for(let h of S){
    let a=front(0,h),b=front(1,h);
    const p=[x,.121,a[2]*.48],q=[x+.456,.122,b[2]*.48];
    crack.quad([a,b,q,p],i%2?'#1e79be':'#214779',0).beam(a,b,.127,.127,snow,0,6);
    const height=hash(i+31*h+82)*.41;
    crack.beam([x+.29,.03,a[2]],[x+.433,.43+height,b[2]],.292,.028,ice,0,5)
   }
  }
  add('2crack',crack);
  const icicle=m();
  for(let i=-2;i<=2;i++){
   let x=i*.618,y=hash(i+333)*.826,z=.611*cos(i*2.71);
   icicle.beam([x,3.261+y,z],[x+.166,.117+y*.91,z-.211],.555,.016,i%2?'#398ed1':frost,2,6);
   icicle.beam([x+.147,3.259+y,z-.374],[x+.17,1.01+y,z-.284],.119,.017,'#c4ffff',1,5);
   icicle.ball(x,3.291+y,z,.652,.354,.698,snow,0,8,5,true)
  }
  add('2ice',icicle);
  const sled=m().panel(0,.715,0,2.235,.781,2.61,.328,red)
   .panel(0,.922,-.23,2.273,.112,2.226,.041,foam)
   .panel(0,1.272,.147,1.911,.33,2.245,.119,ink)
   .panel(0,1.657,-.482,1.917,.785,.548,.29,glass,2)
   .panel(0,2.036,-.507,1.772,.101,.496,.042,frost)
   .box(0,1.354,-.923,.274,.124,1.07,gold);
  for(let j of S){
   sled.beam([.694*j,.847,-.364],[1.125*j,.22,-.785],.078,.078,steel,2)
    .panel(1.251*j,.125,0,.292,.212,3.378,.093,ink)
    .box(1.251*j,.334,-1.819,.292,.197,.568,gold,0,0,-.789)
    .panel(.675*j,.87,-1.363,.566,.292,.213,.139,ink)
    .panel(.675*j,.87,-1.494,.407,.18,.173,.082,foam,1)
    .post(.88*j,1.11,1.15,1.169,.036,.036,ink).ball(.88*j,2.297,1.15,.126,.126,.126,gold,1)
  }
  add('2sled',sled);
  const tunnel=m();
  for(let j=-2;j<=2;j++){
   const x=j*.68,y=3.36-.222*abs(j);
   tunnel.ball(x,y,0,.76,.747,1.146,iSnow(j),0,8,5,true)
    .beam([x,y,-.743],[x+.086,1.374+.172*cos(2.27*j),-.803],.571,.047,frost,2,6)
    .ball(x,y+.372,0,.746,.611,1.17,snow,0,8,5,true)
  }
  for(let h of S)tunnel.box(h*1.627,1.362,0,.281,2.82,1.519,'#5086c1',2)
   .box(h*1.635,1.242,-.88,.192,2.38,.116,'#bbffff',1);
  add('2tunnel',tunnel);
  function iSnow(j){return j%2?frost:steel}
  const plow=m().panel(0,1.174,0,2.76,1.448,2.897,.261,'#d95513')
   .panel(0,2.073,.127,2.449,1.475,2,.238,'#ff961c')
   .panel(0,2.242,-.938,2.19,.757,.155,.093,marine,2)
   .panel(0,2.891,.167,2.684,.229,2.284,.1,snow)
   .box(0,2.209,-1.041,.092,.789,.065,gold)
   .panel(0,3.102,.147,1.217,.21,.361,.08,ink);
  for(let h of S){
   plow.box(h*.834,.792,-1.966,1.755,1.34,.192,gold,0,0,.136,h*.273)
    .box(h*.834,.189,-2.137,1.846,.212,.23,ink,0,0,0,h*.273)
    .beam([h*1.18,.694,-.427],[h*1.619,.694,-.427],.692,.683,ink,0,14)
    .post(h*.358,3.207,.148,.227,.133,.135,red,1)
    .panel(h*.919,1.587,-1.578,.53,.278,.224,.111,foam,1)
    .box(h*1.435,1.981,-.816,.302,.453,.248,ink);
   for(let j=0;j<3;j++)plow.box(h*(.329+j*.535),.78,-2.327+j*.124,.212,.911,.046,ink,0,-.48*h,.131,h*.27)
  }
  add('2plow',plow);
  const mound=m();
  for(let i=-2;i<=2;i++)mound.ball(.645*i,.137,sin(i)*.287,.51,1.07-.212*abs(i),.978,snow,0,9,5,true);
  add('2drift',mound)
 }
 // Neon Port. Split-apart light shutters, saw teeth, hover traffic and lasers.
 {
  const phase=m().panel(0,0,0,3.504,.843,.667,.167,marine,2)
    .panel(0,0,-.356,3.259,.647,.089,.172,'#4345a3')
    .panel(0,0,-.425,3.021,.388,.064,.125,cyan,1);
  for(let i=-4;i<=4;i++)phase.box(i*.335,0,-.478,.161,.527,.036,ink,0,.36);
  for(let h of S)phase.panel(h*1.566,0,-.404,.341,.84,.092,.113,purple,1);
  add('3phase',phase);
  const prism=m().panel(0,1.648,0,3.343,3.235,.599,.381,ink,2);
  for(let h of S)for(let j of S){
   const verts=[[0,1.617,-1.133],[h*1.454,1.617,-.333],[0,1.627+j*1.514,-.333]];
   prism.quad(verts,j*h>0?'#7832cc':'#3554ce',2)
    .beam(verts[1],verts[2],.092,.092,h>0?cyan:'#ff54e8',1,7)
    .beam([h*1.53,1.662,-.403],[h*1.53,1.643+j*1.329,-.403],.054,.054,cyan,1,6)
  }
  add('3prism',prism);
  const disk=m().beam([0,0,-.149],[0,0,.149],.698,.698,'#702d91',0,22)
   .hoop(0,0,-.185,.696,.067,'#ff247f',1,22)
   .hoop(0,0,-.186,.437,.049,cyan,1,20);
  for(let i=0;i<15;i++){
   let a=TAU*i/15;
   const p=(s,r,z)=>[r*cos(a+s),r*sin(a+s),z];
   disk.quad([p(0,.596,0),p(.122,1.033,-.076),p(.485,.612,0)],i%2?'#fe38d0':'#ff6694',1)
    .beam(p(.122,1.033,-.076),p(.485,.612,0),.025,.043,foam,1,5)
  }
  disk.ball(0,0,-.18,.311,.311,.173,glass,2,10,5);
  add('3disk',disk);
  let taxi=m().panel(0,.152,0,2.91,.73,3.176,.288,'#7829c4',2)
   .panel(0,.463,.127,2.741,.481,3.209,.216,'#e83fbe',2)
   .panel(0,.961,.464,2.243,.877,1.786,.367,marine,2)
   .panel(0,1.245,.426,2.181,.255,1.783,.112,slate)
   .panel(0,1.482,.423,1.167,.284,.537,.111,gold,1);
  for(let h of S)taxi.panel(h*1.246,-.053,-.19,.716,.662,2.608,.22,ink)
   .hoop(h*1.246,-.37,-.541,.342,.075,cyan,1,18,0,PI*.5)
   .panel(h*.91,.286,-1.689,.87,.192,.203,.082,cyan,1)
   .panel(h*1.379,.857,.934,.407,.684,.208,.113,cyan,1,.427*h)
   .panel(h*.525,1.547,.11,.187,.121,.068,.047,ink);
  add('3taxi',taxi);
  const turret=m().panel(0,0,0,2.433,.933,1.283,.378,ink,2)
    .beam([0,0,-1.022],[0,0,-.603],.43,.6,steel,2,16)
    .hoop(0,0,-1.039,.395,.055,cyan,1,16)
    .ball(0,0,-1.105,.223,.216,.194,red,1,12,6);
  for(let h of S)turret.panel(h*1.048,.019,-.503,.417,.632,.524,.164,purple,1)
   .beam([h*1.014,.215,0],[h*1.566,.578,.222],.113,.058,cyan,1);
  add('3twin',turret)
 }
}


// Floor marks refer to the lane at collision, even while a prop is moving.
// The two dynamic air gates hide their final cue until the change settles.
function placeTrackHazard(g,c,p,e,z){
 if(z< -3.29)return;
 const t=c.time,m=c.map,kind=e.type;
 const prop=(key,...args)=>g.put('haz'+m+key,...args);
 const pace=p.pace||PACES.fast;
 let cells=activeCells(e,p),ttc=z/max(pace.easy?12:22,p.v),lift=5.31*smooth(-z/3.32);
 const locked=p.lock?.id===e.id,status=ttc<=pace.reveal;
 if(kind==='twin'&&!locked){
  for(let side of S){
   let x=clamp(p.x+side*.605,-1,1)*LANE;
   prop('twin',x,3.684+.11*sin(4.44*t+side),z,0,.992,.992,.992,0,side*.051);
   g.put('reticle',x,1.639,z,0,1.046,1.046,1,0,side*t*2.45);
   g.put('sparkFloor',x,.061,z,0,1.692,1,2.321,0,0,'#ffbe11',.698)
  }
  return
 }
 for(let j=-1;j<=1;j++){
  const k=cells[j+1],x=j*LANE;
  if(k==='.'){
   if(z>0&&(kind==='twin'||kind==='jet'||kind==='icicle'||kind==='prism'&&status))
    g.put('pad',x,.034,z-.385,0,.316,1,.707);
   continue
  }
  const under=k==='D',up=k==='U',blocked=k==='X';
  const moving=(e.style==='chase'||e.style==='flyby'||kind==='prism');
  const change=kind==='prism'?smooth((ttc-pace.reveal)/.186):moveSpan(z);
  const dx=moving?(j===e.from?e.to-j:-.081*e.dir)*change*LANE:0;
  const px=x+dx,raised=under?lift:0;
  let depth=1.18,h=up?.722:under?1.941:1.674,show=true,scale=blocked?.978:.928;
  const offset=j+e.id*.347;
  if(kind==='prism'&&!status)show=false;
  if(blocked&&z>-.2&&show)g.put('warn',x,.041,z-1.46,0,1.51,1,.871);
  if(kind!=='eddy'&&kind!=='fissure')g.flatShadow(px,z,1.891,moving?2.35:1.371,0,.51);
  switch(kind){
   case 'jet':{
    const height=.052+.961*smooth((1.434-ttc)/.669);
    prop('jet',x,.016,z,sin(t+offset)*.59,1,height,1);
    for(let j=0;j<6;j++){
     const a=t*3.58+.96*j;
     g.put('foam',x+cos(a)*1.22,.46+height*(2.1+sin(a+t*3.6)*1.32),z+sin(a)*.87,0,.14,.287,.152)
    }
    depth=1.661;h=1.315+height*.47;break
   }
   case 'eddy':
    if(blocked){prop('mine',x,1.401+.081*cos(t*4.7),z,0,1,1,1,0,t*.73);depth=1.31;h=1.388}
    else{prop('eddy',x,.011,z,t*2.59*e.dir);h=.882;depth=1.087}
    break;
   case 'skiff':prop('skiff',px,.036+.095*sin(5*t+j),z,-.384*e.dir*sin(change*PI),1,1,1,.044*sin(3.93*t),-.058*e.dir);depth=2.191;h=1.392;break;
   case 'net':prop('net',x,lift,z,0,1,1,1,.101*sin(t*2.74+j));depth=.42;h=2.231;break;
   case 'reef':prop('reef',x,0,z,j*.11,1,up?.316:1,1);depth=1.616;break;
   case 'fan':
    prop('fan',x,(blocked?1.59:1.357)+lift,z,0,1,1,1,0,.098*sin(t*6.51+j));
    if(blocked)prop('fan',x,1.59+lift,z,0,1,.918,1,0,PI+.098*sin(t*6.51+j));
    depth=.375;h=blocked?1.533:1.998;break;
   case 'saber':{
    const h0=(under?1.695:.653)+raised;
    prop('saber',x,h0,z,0,j===0?-1:1,1,1,0,sin(t*4.687+j)*.094);
    g.put('glow',x,h0,z-.238,0,1.767,.845,1,0,0,'#fff190',.372);
    depth=.491;h=h0+.203-raised;break
   }
   case 'bell':prop('bell',x,lift,z,0,1,1,1,sin(t*3.111+j)*.073,.026*sin(t*3.793));depth=.632;h=2.019;break;
   case 'shrine':
    prop('arch',x,lift,z);
    prop('shut',x,(up?.54:under?2.201:1.57)+lift,z,0,1,blocked?3.1:under?1.878:.997,1);
    depth=.341;h=up?.744:under?2.061:1.584;break;
   case 'spike':prop('spike',x,.03,z,0,1,.173+.82*smooth((1.316-ttc)/.714),1);depth=.551;break;
   case 'fissure':prop('crack',x,.019,z);depth=.754;break;
   case 'icicle':{
    let fall=smooth((ttc-.425)/.577);
    prop('ice',x,fall*5.461,z,0,1,1,1,0,.032*cos(7*t));
    h=1.49;depth=1.391;
    if(!status)g.put('glow',x,.249,z-1.325,0,1.96,.834,1,0,0,'#ff1b1e',.567);
    break
   }
   case 'sled':prop('sled',px,.046,z,-.318*e.dir*sin(change*PI),1,1,1,0,.032*cos(6.81*t+j));depth=1.758;h=1.454;break;
   case 'tunnel':if(under)prop('tunnel',x,lift,z);else{g.put('snowWall',x,-lift,z);prop('tunnel',x,lift,z)}depth=1.402;break;
   case 'plow':if(up)prop('drift',x,0,z);else prop('plow',x,.07,z);depth=blocked?2.483:1.032;break;
   case 'phase':{
    let from=under?.591:1.899,to=under?1.804:.613;
    let f=lerp(to,from,smooth((ttc-pace.reveal)/.231));
    prop('phase',x,f+raised,z,0,1,1,1,0,status?0:sin(t*9)*.064);
    if(!status){g.put('reticle',x,1.43,z-.709,0,.71,.71,1,0,t*3.64);show=false}
    depth=.744;h=to;break
   }
   case 'prism':prop('prism',px,-lift,z);depth=1.289;break;
   case 'disk':
    for(let h of S)prop('disk',x+h*.772,.54,z,0,.879,.879,1,0,t*5.83*h);
    depth=.524;h=.891;break;
   case 'taxi':
    prop('taxi',px,1.487+.036*sin(4.83*t+j)+lift,z,.244*sin(change*PI)*e.dir);
    g.put('sparkFloor',px,.124,z,0,1.639,1,2.25,0,0,'#358fff',.555);
    depth=1.983;h=1.956;break;
   case 'twin':
    prop('twin',x,3.773+lift,z);
    g.put('firewall',x,0,z);
    g.put('glow',x,1.81,z-.32,0,2.23,3,1,0,0,'#fe3153',.237);
    depth=.684;h=1.767;break;
  }
  if(show&&z>=-1.21)g.put(blocked?'stop':up?'up':'down',px,h+raised,z-depth,0,scale);
 }
}

