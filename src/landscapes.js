// Endless, deterministic road segments. All visible props are world geometry.
// Only distant hills and skies live on the backdrop plate.
const S=[-1,1],fogWhite='#fff9dd',chrome='#b9cee1',ink='#162340',sunGold='#ffd465';
function roadBank(m,side,X,z){
 const v=(z-48*floor(z/48))/48;
 z=v*48;
 let a=1.-cos(TAU*v),d=clamp(X*.25),k=.219*Studio.noise(X*.23,2*cos(v*TAU))+.73*sin(.125*z+X*.46)*sin(PI*v)**2;
 if(m===0)return side===1?-.24-X*.862+.08*d*k:-.04+min(3.491,X*.231)*(1.143+.219*a)+k*d;
 if(m===1)return -.075+X*(side===1?.122:.297)+d*(.619*k+.081*a*X);
 return -.036+.374*smooth(X*.57)+X*(side===1?.142:.081)+(.556*k+.136*a*X)*d+.286*sin(9.42*v+.34*X)*sin(v*PI)**2*d;
}
function bankAt(c,side,x,z){return roadBank(c.map,side,max(0,x-5.633),z+c.z)}
function makeLandscapes(g,scans){
 const kit=ScenicLibrary;
 const reg=(name,f,flags={})=>g.register(name,f,{family:'place',...flags});
 const part=(name,m,flags={},type=0)=>reg(name,Studio.adapt(m,type),flags);
 const bg={shadows:false,distant:true,reflection:false},far={shadows:false,distant:true};
 const low={reflection:false,shadows:false,family:'detail'};
 for(let [k,geo] of Object.entries(scans)){
  const rock=k.startsWith('rock'),second=k.startsWith('scree');
  part(k,geo,rock?{}:second?far:{family:'plant'},k.startsWith('fern')?81:k.startsWith('shrub')?82:80)
 }
 part('tuft',kit.grassClump(3),low);
 part('flowers',kit.blossom(0),low);
 part('strand',kit.seaGrass(1),low);
 part('poolGrass',kit.dunePlants(3),low);
 part('agave',kit.broadLeaf(2),{family:'plant'});
 part('yacht',kit.sailboat(),far);part('house',kit.boatHouse(),{radius:6});
 part('beacon',kit.headlandTower(),{radius:5});
 part('pier',kit.pierModel(),{radius:11,family:'detail'});
 part('gull',kit.coastalGull(),bg);
 for(let k of [0,1,2]){
  part('palm'+k,kit.coconut(k),{radius:6});
  part('fronds'+k,kit.coconut(k,true),{radius:6})
 }
 part('berries',kit.berries(0),low);
 part('winterGrass',kit.winterWeeds(2),low);
 part('snowLantern',kit.winterLight(),{radius:2});
 part('alpineHouse',kit.chalet(1),{radius:8});
 part('birch',kit.birch(2),far);
 for(let k=0;k<3;k++){
  let fine=new kit.MeshData();
  part('spruce'+k,kit.fir(k,fine),{radius:4});
  part('fir'+k,kit.fir(k,null,true),{radius:4});
  part('lace'+k,fine,{radius:4,family:'needle',shadows:false,reflection:false})
 }
 for(let j=0;j<4;j++)reg('city'+j,skyline(j),{...far,radius:14});
 part('express',kit.islandTram(0),{radius:6});
 part('streetLamp',kit.streetLamp());
 part('steelFence',kit.paleRail());
 for(let map=0;map<4;map++){
  const r=new Form(),verge=new Form(),rails=new Form();
  for(let j=0;j<12;j++){
   const a=j,b=a+1;
   verge.quad([[-5.76,0,a],[-5.76,0,b],[5.76,0,b],[5.76,0,a]],WHITE,10);
   for(let side of S){
    const x=5.618*side,bearing=map===2?.023:.074;
    if(map!==2){
     r.box(x,bearing-.103,a+.5,.343,.204,1.003,map===1?'#bdaf95':map===3?'#727581':'#d8d3bc',15);
     r.box(6.197*side,.003,a+.5,.824,.101,1.01,map===1?'#bda982':'#d6d5cb',15);
     if(j%3===0){
      for(let k=0;k<5;k++)r.box(side*(5.45+.072*k),.078,a+.156,.037,.01,.241,'#343434',91);
      if(map===3)r.box(side*5.62,.085,a+.793,.096,.021,.27,'#54d5ff',1);
     }
    }
    if(map===0){
     let x=6.074*side;
     for(let [y,q] of [[.405,.052],[.567,.052],[.76,.078]]){
      rails.beam([x,y,a],[x,y,b+.01],q,q,'#c1bdac',91,9,false)
     }
     if(j%2===0){
      rails.box(x,.405,a,.145,.758,.134,'#b7b8b1',91).box(x,.117,a,.278,.146,.222,'#717778',91);
      rails.box(x,.691,a-.076,.123,.115,.026,'#ff9628',1);
      for(let w of S)rails.ball(x+w*.094,.19,a,.029,.026,.031,'#686a71',2,6,3);
     }
    }else if(map===1){
     if(j%3===0){
      let x=6.19*side;
      rails.box(x,.443,a,.176,.854,.176,'#903c29',89).box(x,.184,a,.224,.24,.232,'#473b35',91);
      rails.box(x,.911,a,.202,.166,.211,'#32261a',91).box(x,.834,a,.247,.031,.242,'#ce964d',91);
      rails.ball(x,1.041,a,.102,.118,.102,'#89642c',91,10,6)
     }
     for(let y of [.304,.512,.709])rails.box(6.19*side,y,a+.5,.113,.104,1.003,'#ac3e22',89);
     rails.box(6.19*side,.782,a+.5,.157,.06,1.004,'#351e13',89);
    }else if(map===3){
     if(j%3===0){
      rails.box(6.122*side,.647,a,.134,1.22,.157,'#707d8d',91);
      rails.box(6.122*side,.72,a-.079,.12,.493,.018,side>0?'#ff8551':'#4edffc',92)
     }
     rails.box(6.122*side,.197,a+.5,.23,.32,1.014,'#647587',15);
     for(let y of [.46,.613,.777,.942,1.116])rails.box(6.122*side,y,a+.5,.067,y>1?.094:.026,1.005,y>1?'#a6b4c8':'#516574',91);
     if(j%4!==3)rails.box(6.073*side,.257,a+.5,.184,.065,1.008,side===1?'#ff4477':'#37cdfb',92);
    }
   }
  }
  reg('road'+map,verge,{family:'ground',shadows:false,reflection:false,radius:14});
  if(r.i.length)reg('kerb'+map,r,{family:'ground',shadows:false,reflection:false,radius:14});
  if(rails.i.length)reg('rail'+map,rails,{radius:14});
 }
 const sea=new Form();
 for(let j=0;j<24;j+=2){
  sea.quad([[-185,-1.42,j],[-185,-1.42,j+2],[185,-1.42,j+2],[185,-1.42,j]],WHITE,11)
 }
 reg('sea',sea,{family:'ground',shadows:false,reflection:false,radius:25});
 // Continuous terrain profiles join at both ends, with a different side
 // slope for each map. Verbatim UVs are not repeated at the joints.
 for(let m of [0,1,2])for(let side of S){
  const f=new Form();
  Studio.grid(f,44,64,(u,v)=>{
   const X=u*u*(m===0?33:48),z=v*48;
   let y=roadBank(m,side,X,z);
   return [side*(5.633+X),y,z]
  },m===0?'#f8e4cb':m===2?'#ffffff':'#c6bba4',m===2?16:14,false,side===1);
  reg('slope'+m+side,f,{radius:49,family:'ground',shadows:false,reflection:false});
 }
}
function placeLandscapes(g,c,p){
 const m=c.map,d=p.z,t=c.time,maxZ=g.tier===0?113:157;
 const put=(key,x,y,z,...other)=>{
  const r=g.shapes?.[key]?.radius||8;
  if(z>maxZ+r||z<-21-r)return;
  let padding=g.tier?21:5;
  if(abs(x-c.eye[0])>max(0,z+11+r)*c.aspect*.65+padding+r&& !key.startsWith('slope'))return;
  g.put(key,x,y,z,...other)
 };
 const drawLine=(step,extra,fn,far=maxZ,start=-24)=>{
  let j=Math.floor((d-extra+start)/step);
  for(;j*step+extra-d<far;j++){
   let z=j*step+extra-d;
   if(z<start)continue;
   fn(j,z,hash(j*731+4113),hash(j*271+9731))
  }
 };
 const light=(x,y,z,r=1,color='#ffa555',level=.34)=>{
  if(z>-.6&&z<69&&g.tier>0)put('glow',x,y,z,0,r,r*1.1,1,0,0,color,level)
 };
 const rock=(side,x,y,z,s,h=1,rot=.0,id=0)=>{
  let n=[0,2,3,4][Math.abs(id)%4];
  put((g.lite||z<26&&g.tier?'rock':'scree')+n,side*x,y,z,rot,s,s*h,s)
 };
 drawLine(12,0,(j,z)=>{put('road'+m,0,0,z);if(m!==2){put('kerb'+m,0,0,z);put('rail'+m,0,0,z)}},maxZ+6,-21);
 if(m!==3)drawLine(48,0,(j,z)=>{for(let s of S)put('slope'+m+s,0,0,z)},maxZ+1,-58);
 if(m===0)bayView(g,c,put,drawLine,light,rock);
 if(m===1)mapleView(g,c,put,drawLine,light,rock);
 if(m===2)snowView(g,c,put,drawLine,light,rock);
 if(m===3)harborView(g,c,put,drawLine,light,rock)
}

