// Original articulated guardians. Mesh components are built once, then posed
// in local metres. All parts share the race lighting, depth buffer and shadows.
function makeGuardians(g){
 const bake=typeof buildPortraits==='function'&&location.hash==='#bake';
 const shapes={},ink='#151d39',milk='#fff6d8';
 function add(key,f){
  if(bake)shapes[key]=f;
  g.register(key,f,{family:'boss',radius:7.5});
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
 carapace(add);
 vulpes(add);
 glacier(add);
 astral(add);
 if(bake)buildPortraits(g,shapes)
}
function guardianPose(map,t,power,move,pose){
 const send=(part,...v)=>pose('guard'+map+part,...v);
 [crabPose,foxPose,stonePose,starPose][map](t,power,move,send)
}
function placeGuardians(g,c,p){
 const b=p.boss,m=b.world,ph=b.phase,f=clamp(b.t/b.dur),steady=options.gentle;
 const into=ph==='intro'?1-smooth(f*1.4):0;
 const down=ph==='down'?smooth((f-.134)/.566):ph==='escape'?smooth(f):0;
 const smack=(ph==='strike'||ph==='down')?sin(PI*clamp(b.t/.55)):0;
 const attack=ph==='hurt'?sin(PI*clamp(f*1.426)):0;
 const load=ph==='attack'?smooth(f):ph==='hurt'?1-attack:0;
 const t=b.time*(steady?.28:1);
 const size=[1.143,1.126,1.134,1.052][m]*(1-down*.968);
 const z=6.46+into*(steady?3.41:20.3)+smack*.975+down*6.967-attack*.493;
 const y=(m===0?3.844:4.16)+(m===0?.115:.175)*sin(t*2.83)+into*2.96+down*5.88-smack*.359;
 const pitch=steady?0:-smack*.193+attack*.065,bank=steady||ph==='escape'?0:(b.hits%2?1:-1)*(smack*.123+down*2.127);
 if(down>.999)return;
 const frame=axes(0,pitch,bank);
 const w=size;
 g.flatShadow(0,z,5.653*w,2.817*w,0,.66*(1-down));
 if(load>.03||smack>.03)g.put('halo',0,.066,z,0,w*(3.778+.266*sin(t*2)),1,w*3.228,0,0,BOSSES[m].main,.154+.47*load+.28*smack);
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

