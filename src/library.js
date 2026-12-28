// Geometry adapted from the local 林间来信 · 四季 project.
// Isolated coordinate system. Only model generators live in this module.
const ScenicLibrary=(()=>{
'use strict';
const {sin,cos,tan,atan,atan2,sqrt,hypot,abs,max,min,exp,sign,floor,round,ceil,PI,pow}=Math;
const TAU=2*PI,RAD=PI/180,clamp=(v,lo=0,hi=1)=>min(hi,max(lo,v)),F=Math.fround;
function mix(a,b,t){return a+(b-a)*t}
function smooth(a,b,c){let t=clamp((c-a)/(b-a));return t*t*(3-2*t)}
function damp(a,b,k,dt){return mix(a,b,1-exp(-k*dt))}
function near(a,b){return atan2(sin(b-a),cos(b-a))}
function rnd(seed){return (a=0,b=1)=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296)}}
function lattice(x,y){let v=Math.imul(x,92837111)^Math.imul(y,689287499);v=Math.imul(v^v>>>13,1274126177);return ((v^v>>>16)>>>0)*4.656612873077393e-10-1}
function noise(x,y){
 const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
 return mix(mix(lattice(i,j),lattice(i+1,j),u),mix(lattice(i,j+1),lattice(i+1,j+1),u),v)
}
const V=(x=0,y=0,z=0)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],mad=(a,b,t)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t],vlerp=(a,b,t)=>a.map((x,j)=>mix(x,b[j],t)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=v=>sqrt(dot(v,v)),unit=a=>mul(a,1/max(.0000001,len(a)));
const up=[0,1,0],right=[1,0,0],forward=[0,0,-1],zero=[0,0,0],white=[1,1,1],mat=x=>new Float32Array(x),eye4=()=>mat([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]),I=eye4();
const basis=(x,y,z,t)=>mat([x[0],x[1],x[2],0, y[0],y[1],y[2],0, z[0],z[1],z[2],0, t[0],t[1],t[2],1]);
function mm(a,b){
 let o=mat(16);
 for(let i=0;i<16;i+=4)for(let j=0;j<4;j++)o[i+j]=a[j]*b[i]+a[4+j]*b[i+1]+a[8+j]*b[i+2]+a[12+j]*b[i+3];
 return o
}
function vec(M,v,w=1){
 return [0,1,2].map(j=>v[0]*M[j]+v[1]*M[j+4]+v[2]*M[j+8]+M[j+12]*w)
}
function transform(pos,yaw=0,pitch=0,roll=0){
 let u=cos(yaw),v=sin(yaw),a=cos(pitch),b=sin(pitch),c=cos(roll),d=sin(roll);
 return basis([u*c+v*b*d,a*d,-v*c+u*b*d],[-u*d+v*b*c,a*c,v*d+u*b*c],[v*a,-b,u*a],pos)
}
class MeshData{
 constructor(){this.a=[];this.i=[]}
 v(p,n,u=0,v=0,c=white,k=0){let i=this.a.length/12;this.a.push(...p,...n,u,v,c[0],c[1],c[2],k);return i}
 quad(a,b,c,d,flip=false){if(flip)this.i.push(a,d,c,a,c,b);else this.i.push(a,b,c,a,c,d)}
 grid(w,h,fn,flip=false){
  const o=this.a.length/12;
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   fn(i/w,j/h,i,j);
   if(i&&j){let d=o+j*(w+1)+i;this.quad(d-w-2,d-w-1,d,d-1,flip)}
  }
  return this
 }
 recalc(){
  const {a,i}=this;
  for(let j=0;j<a.length;j+=12)a[j+3]=a[j+4]=a[j+5]=0;
  for(let j=0;j<i.length;j+=3){
   let p=i[j]*12,q=i[j+1]*12,t=i[j+2]*12;
   let x=a[q]-a[p],y=a[q+1]-a[p+1],z=a[q+2]-a[p+2],u=a[t]-a[p],v=a[t+1]-a[p+1],w=a[t+2]-a[p+2];
   for(let s of [p,q,t]){a[s+3]+=y*w-z*v;a[s+4]+=z*u-x*w;a[s+5]+=x*v-y*u}
  }
  for(let j=0;j<a.length;j+=12){let l=1/max(1e-7,hypot(a[j+3],a[j+4],a[j+5]));for(let k=3;k<=5;k++)a[j+k]*=l}
  return this
 }
 pack(){return {a:mat(this.a),i:this.a.length/12<65536?new Uint16Array(this.i):new Uint32Array(this.i),n:this.i.length}}
}
async function decodeFile(s,packed=false){
 let bytes=s;
 let stream=new Blob([bytes]).stream();
 if(bytes[0]===31&&bytes[1]===139)stream=stream.pipeThrough(new DecompressionStream('gzip'));
 let data=await new Response(stream).arrayBuffer(),u=new Uint8Array(data),end=4+new DataView(data).getUint32(0,true);
 let desc=JSON.parse(new TextDecoder().decode(u.subarray(4,end)));
 let map={};
 for(let q of desc.meshes){
  let n=q.n,k=q.c,b=q.offset+end,arr=new Uint8Array(n*16),short=new Uint16Array(arr.buffer),norm=new Int16Array(arr.buffer);
  // Restore repeated axle bytes exactly before independence of the
  // four wheels during steering, suspension travel and braking.
  if(q.predict!==undefined){
   const base=q.predict+end;
   for(let j=0;j<q.bytes;j++)u[b+j]+=u[base+j]
  }
  let a=packed?arr:new Float32Array(n*12);
  for(let c=0;c<16;c++)for(let j=c;j<arr.length;j+=16)arr[j]=u[b++];
  let px=0,py=0,pz=0;
  for(let i=0;i<n;i++){
   let j=i*8,t=i*12;
   px=(px+short[j])&65535;py=(py+short[j+1])&65535;pz=(pz+short[j+2])&65535;
   if(packed){short[j]=px;short[j+1]=py;short[j+2]=pz;continue}
   a[t]=px*q.span[0]/65535+q.lo[0];a[t+1]=py*q.span[1]/65535+q.lo[1];a[t+2]=pz*q.span[2]/65535+q.lo[2];
   let x=norm[j+3]/32767,y=norm[j+4]/32767,z=1-abs(x)-abs(y);
   if(z<0){let X=(1-abs(y))*(x<0?-1:1);y=(1-abs(x))*(y<0?-1:1);x=X}
   let r=1/sqrt(x*x+y*y+z*z);
   a[t+3]=x*r;a[t+4]=y*r;a[t+5]=z*r;
   a[t+6]=short[j+5]*q.du[0]/65535+q.uv[0];a[t+7]=short[j+6]*q.du[1]/65535+q.uv[1];
   a[t+8]=arr[i*16+14]/255;a[t+9]=arr[i*16+15];a[t+10]=1;a[t+11]=1
  }
  let ids=n<65536||q.groups?new Uint16Array(k):new Uint32Array(k),bytes=new Uint8Array(ids.buffer),s=ids.BYTES_PER_ELEMENT;
  for(let c=0;c<s;c++)for(let j=c;j<bytes.length;j+=s)bytes[j]=u[b++];
  for(let i=1;i<ids.length;i++)ids[i]+=ids[i-1];
  map[q.name]={a,i:ids,atlas:q.atlas||'',n:k,attrib:packed?{groups:q.groups,lo:q.lo,span:q.span,uvRect:[...q.uv,...q.du]}:null}
 }
 return {map,desc}
}
const MAT={paint:0,grass:1,petal:2,pollen:3,spore:4,stem:5,timber:6,brass:7,iron:8,glow:9,shingle:10,stone:11,leaf:12,post:13,window:14,guide:15};
function tube(mesh,path,radii,segments,col=[1,1,1],kind=0,scale=1,noisy=0,uvScale=1){
 let tangent,prev=null,run=0,side;const rows=path.length,uRepeat=max(1,round(TAU*radii[0]/uvScale));
 for(let y=0;y<rows;y++){
  if(y)run+=len(sub(path[y],path[y-1]));
  tangent=unit(sub(path[min(rows-1,y+1)],path[max(0,y-1)]));
  if(!prev)prev=abs(tangent[1])>.8?right:up;
  let Z=unit(cross(tangent,prev)),X=unit(cross(Z,tangent));prev=X;
  let radius=radii[y];
  for(let i=0;i<=segments;i++){
   let a=TAU*(i/segments)+y*.024*noisy;
   let N=mad(mul(X,cos(a)),Z,sin(a));
   let rr=radius*(1+noisy*(.084*sin(a*5+.12*y)+.042*sin(9*a-.18*y)+.034*cos(13*a+.31*y)));
   let p=mad(path[y],N,rr);
   let q=mesh.v(p,N,uRepeat*i/segments,-run*scale/uvScale,col,kind);
   if(y&&i)mesh.quad(q-segments-2,q-segments-1,q,q-1)
  }
 }
}
function box(m,p,w,shade,k=0,M=I,tile=1){
 let axes=[right,up,[0,0,1]];
 for(let i=0;i<3;i++)for(let s of [-1,1]){
  let normal=mul(axes[i],s),j=(i+1)%3,l=(i+2)%3,X=mul(axes[j],s*w[j]),Y=mul(axes[l],w[l]),B=mad(p,normal,w[i]*.5);
  let sw=w[j]<w[l],base=dot(B,[.147,.13,.021]);
  m.grid(1,1,(u,v)=>{
   let a=mad(mad(B,X,u-.5),Y,v-.5);
   m.v(vec(M,a),vec(M,normal,0),base+tile*(sw?v*w[l]:u*w[j])*.278,base+tile*(sw?u*w[j]:v*w[l])*.26,shade,k);
  })
 }
}
function beam(m,a,b,w,h,shade,k=6,zHint=[0,0,1]){
 let X=unit(sub(b,a)),Y=unit(cross(zHint,X)),Z=cross(X,Y);
 box(m,zero,[len(sub(b,a)),w,h],shade,k,basis(X,Y,Z,vlerp(a,b,.5)))
}
function ellipsoid(m,p,r,col,k=0,M=I,n=12,l=7){
 m.grid(n,l,(a,b)=>{
  let h=(b-.5)*PI,nor=[cos(a*TAU)*cos(h),sin(h),sin(a*TAU)*cos(h)];
  let n=unit(nor.map((x,i)=>x/r[i])),x=add(p,nor.map((x,i)=>x*r[i]));
  m.v(vec(M,x),vec(M,n,0),a,b,col,k)
 },true)
}
function grassClump(id){
 const m=new MeshData(),R=rnd(734+id*381);
 for(let i=0;i<(id?18:25);i++){
  let a=R(0,TAU),o=R(0,.35),base=[cos(a)*o,-.075,sin(a)*o];
  let h=R(.17,.47)*(id?.79:1),w=R(.008,.031),d=a+R(-1.9,1.9),s=R(.13,.62),tone=R(.73,1.2);
  const dx=cos(d),dz=sin(d),col=[.371*tone,.48*tone,.139*tone];
  const curl=.43+.379*cos(4.61*i+id);
  for(let j=0;j<=5;j++){
   let t=j*.2,rw=w*(1-.978*t*t);
   let reach=h*t*t*(s+curl*.49);
   let p=add(base,[dx*reach,h*(t-.327*curl*t*t*t),dz*reach]);
   let n=unit([-dx,.13+s*t+curl*t*t,-dz]);
   let k=m.v(mad(p,[dz,0,-dx],rw),n,0,t,mul(col,.33+.76*t),1);
   m.v(mad(p,[dz,0,-dx],-rw),n,1,t,mul(col,.4+.89*t),1);
   if(j)m.quad(k-2,k-1,k+1,k)
  }
 }
 return m.pack()
}
function blossom(id){
 const m=new MeshData(),R=rnd(561+id*59),h=R(.539,.973),lean=R(.05,.279);
 const spec=id%4,crown=[lean,h,0],petals=[5,14,8,6][spec],radius=[.112,.083,.099,.074][spec];
 const tone=[[.979,.508,.592],[.982,.951,.831],[.932,.367,.576],[.719,.604,.917]][spec];
 const stem=[.199,.338,.077],sepals=[.267,.427,.109];
 const obs=transform(crown,R(0,TAU),R(-.396,.677),R(-.518,.428));
 const shaft=t=>[lean*t*(.813+.187*t),-.076+(h+.076)*t,.069*sin(PI*t)*cos(t*3.4)];
 let centreline=Array.from({length:10},(_,i)=>shaft(i/9));
 tube(m,centreline,centreline.map((p,i)=>.009-.00047*i),7,stem,5);
 for(let j=0;j<5;j++){
  const a=j*2.401+spec,d=[cos(a),0,sin(a)],b=[-sin(a),0,cos(a)],o=shaft(.257+.117*j),l=R(.154,.268),s=R(.027,.057);
  m.grid(4,7,(u,t)=>{
   let x=2*u-1,r=x*s*pow(max(0,sin(PI*t)),.692)*(1.+.053*sin(t*29.));
   let y=.116*t-.103*t*t+.29*abs(r)+.012*x*sin(t*5.7);
   let p=mad(mad(mad(o,d,l*t),b,r),up,y);
   m.v(p,unit(mad(mad(up,d,t-.569),b,-.524*x)),u,t,mul(sepals,.625+.43*t+.133*abs(x)),12)
  })
 }
 ellipsoid(m,[0,-.008,0],[radius*.237,.021,radius*.241],stem,42,obs,12,6);
 for(let j=0;j<5;j++){
  let a=j*2.4,axis=[cos(a),0,sin(a)],b=cross(axis,up);
  m.grid(2,4,(u,t)=>{
   let p=mad(mul(axis,radius*.681*t),b,.014*(u*2-1)*sin(PI*t));p[1]=-.015+.017*t-.025*t*t;
   m.v(vec(obs,p),vec(obs,unit(mad(up,b,.77*(.5-u))),0),u,t,sepals,12)
  })
 }
 const core=spec===3?[.577,.379,.646]:spec===2?[.597,.167,.219]:[.937,.618,.18];
 for(let j=0;j<petals;j++){
  const phi=(j+R(-.077,.077))*TAU/petals,r=radius*R(.869,1.083);
  const d=[cos(phi),0,sin(phi)],b=[-sin(phi),0,cos(phi)];
  const w=[.688,.231,.455,.542][spec]*r*R(.867,1.072);
  const lift=R(.232,.527),fold=R(.197,.403),bank=R(-.23,.236),wave=R(-2.4,1.74),notch=spec===1?.026:R(.076,.176);
  const tone0=mul(tone,R(.931,1.024));
  const shape=(x,t)=>{
   const radial=t*(1.-notch*exp(-x*x*23.)*t*t);
   const l=r*(.044+.956*radial);
   const lateral=x*w*pow(max(.0001,sin(PI*pow(t,spec===1?1.073:1.413))),.54);
   let y=lift*l+r*(.244*sin(t*PI)-.367*t*t+fold*(x*x-.19)*t+bank*x*t);
   y+=r*(.029*t*sin(8.24*x+wave)+.043*t*t*sin(13.94*x+2.*t+wave));
   return mad(mad(mul(d,l),b,lateral),up,y)
  };
  m.grid(spec===1?5:8,9,(u,v)=>{
   const x=u*2-1,p=shape(x,v),du=sub(shape(x+.018,v),shape(x-.018,v));
   let dv=sub(shape(x,min(1,v+.013)),shape(x,max(0,v-.013)));
   let n=unit(cross(du,dv));if(n[1]<0)n=mul(n,-1);
   let edge=abs(x)**2*v;
   let color=vlerp(core,tone0,smooth(.021,.671,v));
   color=vlerp(color,white,.091*edge+.119*v*v);
   m.v(vec(obs,p),vec(obs,n,0),u,v,mul(color,.78+.21*smooth(.056,.494,v)),2)
  })
 }
 const d=radius*(spec===1?.249:.19),y=radius*.258;
 ellipsoid(m,[0,.009,0],[d,y*.62,d],[.913,.529,.089],3,obs,16,8);
 for(let j=0;j<(spec===1?32:21);j++){
  let a=j*2.39996,rr=sqrt((j+.5)/(spec===1?32:21))*d;
  let p=[cos(a)*rr,.006,sin(a)*rr],height=.011+y*(.51+.391*(1.-rr/d));
  const tip=[p[0]*1.19,height+R(-.002,.003),p[2]*1.19];
  mast(m,vec(obs,p),vec(obs,tip),.00139,[.961,.651,.164],3,4,.00091);
  ellipsoid(m,tip,[.0038,.0044,.0033],j%3?[1,.809,.317]:[.812,.417,.016],3,obs,5,3)
 }
 return m.pack()
}
function broadLeaf(id){
 const m=new MeshData(),R=rnd(673+id*49),S=rnd(1361+id*7381);
 const shore=true;
 for(let i=0;i<9;i++){
  const a=i*2.4+R(-.22,.21),l=R(.45,.95),e=R(.27,.83),d=R(.09,.17);
  const shade=[R(.26,.42),R(.41,.59),R(.107,.19)];
  const length=l*S(.87,1.16),bend=S(1.863,2.66),reach=S(.06,.115),sway=S(-.14,.14),phase=S(0,TAU);
  const th=S(-.29,.28),strength=S(.51,1.409),gain=S(.86,1.045),color=shore?[shade[0]*.95,shade[1],shade[2]*1.283]:[shade[0]*.936,shade[1],shade[2]*1.07];
  // Sample the same cambered blade for the surface and its derivatives.
  // Split once more on either side of the midrib. Dried margins roll over.
  const point=(s,t)=>{
   const mid=pow(max(.0004,sin(PI*t)),shore?.589:.724);
   const edge=abs(s),scallop=1+edge*edge*(.037*sin(28.74*t+phase)+.023*cos(51.4*t+phase));
   const w=s*d*mid*scallop*(1+.094*sin(t*7+phase));
   const curl=sin(t*5.27+phase)*.363+th;
   const offset=w+sway*mid*t;
   const distance=length*t*(.933+.093*t)-.129*edge*w*w/d;
   let height=e*sin(t*bend)+reach*t;
   height+=abs(w)*(.357+.094*cos(13*t))+.0072*mid*exp(-s*s*143);
   height+=w*curl+mid*edge*edge*strength*(.0091*sin(28*t+phase)+.00421*sin(55*t+phase)-.019*edge);
   height-=t*t*t*t*.067*strength;
   return [cos(a)*distance+sin(a)*offset,height,sin(a)*distance-cos(a)*offset]
  };
  m.grid(10,23,(u,t)=>{
   const j=round(u*10),s=[-1,-.83,-.52,-.223,-.055,0,.055,.223,.52,.83,1][j];
   const normal=unit(cross(sub(point(s,min(1,t+.008)),point(s,max(0,t-.008))),sub(point(s+.054,t),point(s-.054,t))));
   const tone=(1+.107*(1-abs(s)))*(.381+.687*t)*gain;
   m.v(point(s,t),normal,.5+.5*s,t,mul(color,tone),12)
  })
 }
 return m.pack()
}
function twigs(){
 let R=rnd(961),m=new MeshData();
 tube(m,[[0,0,.85],[.07,.027,.32],[-.09,.012,-.12],[-.1,.075,-.5],[-.075,.083,-.97]],[.05,.046,.043,.039,.021],8,[.286,.189,.112],5);
 tube(m,[[-.09,0,-.12],[.24,.04,-.26],[.42,.052,-.48]],[.032,.024,.006],7,[.329,.214,.134],5);
 return m.pack()
}
const axisZ=[0,0,1];
const ink=[.092,.135,.165],wood=[.618,.397,.226],railWhite=[.858,.859,.793],iron=[.333,.364,.389];
function mast(m,a,b,r,c,k=7,n=10,r1=r){tube(m,[a,b],[r,r1],n,c,k)}
function hoop(m,o,r,rd,c,k=7,n=28,plane=0,bend=0,span=TAU){
 let a=[];
 for(let i=0;i<=n;i++){
  let t=bend+i*span/n,u=r*cos(t),v=r*sin(t);
  a.push(add(o,plane===0?[u,0,v]:plane===1?[u,v,0]:[0,u,v]))
 }
 tube(m,a,a.map(()=>rd),6,c,k)
}
function lathe(m,o,sections,c,k=7,n=28){
 for(let j=1;j<sections.length;j++){
  let [y0,r0]=sections[j-1],[y1,r1,col,kind]=sections[j];
  let dr=r0-r1,dy=y1-y0;
  m.grid(n,1,(u,v)=>{
   let x=cos(TAU*u),z=sin(TAU*u),rad=mix(r0,r1,v);
   m.v(add(o,[rad*x,mix(y0,y1,v),rad*z]),unit([dy*x,dr,dy*z]),u*4,mix(y0,y1,v)*.27,col||c,kind??k)
  },true)
 }
}
function line(m,a,b,r,color,kind=7,n=7,sag=.33){
 const path=[];
 for(let i=0;i<=n;i++){let q=i/n;path.push(mad(vlerp(a,b,q),up,-4*q*(1-q)*sag))}
 tube(m,path,path.map(()=>r),6,color,kind)
}
function dunePlants(id){
 const m=new MeshData(),R=rnd(685421+id*392);
 for(let j=0;j<16;j++){
  let a=j*2.4,r=R(.013,.53),h=R(.075,.56),d=[cos(a),0,sin(a)],b=cross(d,up);
  let root=[d[0]*r,-.096,d[2]*r],tip=mad(mad(root,d,R(.081,.291)),up,h);
  let c=mul(id?[.298,.422,.205]:[.481,.483,.226],R(.61,1.12));
  mast(m,root,tip,.012,c,5,5,.006);
  for(let i=0;i<6;i++){
   let side=i%2?-1:1,p=vlerp(root,tip,.34+i*.129);
   let axis=unit(mad(mad(d,b,side*R(.4,1.75)),up,R(.126,.78)));
   let lateral=unit(cross(up,axis)),l=R(.134,.263),w=R(.028,.068);
   let color=mul(c,R(.742,1.253));
   m.grid(2,3,(u,v)=>{
    let k=2*u-1,s=k*w*(.009+sin(PI*v));
    let q=mad(mad(p,axis,l*v),lateral,s);
    q[1]+=k*k*.028-.067*v*v;
    m.v(q,unit(mad(mad(up,lateral,-k*.42),axis,.515*v)),u,v,mul(color,.691+.535*v),12)
   })
  }
  if(R()<.26)for(let k=0;k<5;k++){
   let a=k*TAU/5,pt=add(tip,[cos(a)*.041,.033,sin(a)*.041]);
   ellipsoid(m,pt,[.031,.018,.027],id?[.92,.577,.122]:[.883,.879,.732],2,I,6,3)
  }
 }
 return m
}
function rigging(m,navy,sail){
 const stainless=[.667,.738,.746];
 for(let side of [-1,1]){
  let path=[],guard=[],rad=[];
  for(let j=0;j<=35;j++){
   let t=j/35,a=t*PI,z=cos(a)*4.1;
   let p=[side*1.23*sin(a)*(1.-.353*smooth(0,4,z)),.581+.019*z*z,z];
   path.push(p);guard.push(mad(p,up,.381));rad.push(.044);
   if(j%5===0)mast(m,p,mad(p,up,.421),.023,stainless,7,7)
  }
  tube(m,path,rad,7,navy);
  tube(m,guard,rad.map(()=>.014),4,stainless,7);
  for(let j=0;j<3;j++){
   let pos=[.884*side,.91,-1.521+j*.822];
   ellipsoid(m,pos,[.052,.097,.281],stainless,7,I,11,6);
   ellipsoid(m,mad(pos,right,.046*side),[.027,.076,.236],navy,37,I,11,6)
  }
  line(m,[side*1.163,.602,-.237],[0,8.416,0],.017,iron,7,12,.071);
  mast(m,[0,1.263,.02*side],[0,1.517,3.217*side],.038,iron,7);
  for(let i=1;i<6;i++){
   let v=i/6,path=[];
   for(let j=0;j<=12;j++){
    let u=j/12;
    path.push([(1-v)*sin(u*PI)*.78+.014,1.24+v*(side>0?7.18:7.81)+.264*u,side*(.12+u*(1-v)*(side>0?2.978:3.06))])
   }
   tube(m,path,path.map(()=>.013),4,mul(sail,.701))
  }
 }
 m.grid(24,12,(u,v)=>{
  let z=8.2*(v-.5),w=sqrt(max(0,1-(z/4.1)**2))*1.226*(1.-.353*smooth(0,4,z));
  m.v([w*(2*u-1),.57+.019*z*z,z],up,u,v,wood,6)
 });
 m.grid(12,5,(u,v)=>{
  m.v([u*.862,8.683+.415*v-u*.119,.021*sin(v+u*7.7)],axisZ,u,v,[.772,.216,.069],38)
 })
}
function coconut(species,far=false){
 const m=new MeshData(),R=rnd(771+species*19),S=rnd(45243+species*37);
 const lean=R(1.08,2.95),h=R(6.56,9.41),stem=[],thick=[];
 const trunk=t=>[lean*t*t*(1.36-.36*t),-.61+(h+.61)*t,.29*sin(t*4.16)];
 const girth=t=>.19+.198*exp(-t*13.91)+.029*sin(t*3.05);
 let steps=round(h*6.621);
 for(let i=0;i<steps;i++){
  let skip=R(.45,.756);
  for(let [q,x] of [[0,.992],[skip,1.037],[.891,1.098],[.958,1.016]]){
   let t=(i+q)/steps;
   let pt=trunk(t);
   stem.push(pt);thick.push(girth(t)*x+S(-.003,.004))
  }
 }
 stem.push(trunk(1));thick.push(.243);
 if(far){
  const keep=(_,i)=>i%16===0||i===stem.length-1;
  tube(m,stem.filter(keep),thick.filter(keep),8,[.474,.407,.35],36,.82,.336,1.15)
 }else tube(m,stem,thick,24,[.474,.407,.35],36,.82,.336,1.15);
 const top=trunk(1);
 for(let j=0;j<21;j++){
  const a=2.4*j+S(-.17,.163),D=[cos(a),0,sin(a)],B=[-sin(a),0,cos(a)];
  const c=mul(j<5?[.397,.577,.187]:j<13?[.263,.437,.137]:j<18?[.316,.389,.104]:[.463,.325,.154],S(.713,1.135));
  let rise=S(2.63,3.98)*(1.216-j*.029),fall=S(1.38,1.971)+j*.177,span=S(2.61,4.08)*(j<4?.829:j>17?.686:1.);
  let bow=S(-.41,.46),wave=S(.061,.134),spin=S(-1.08,.985),phase=S(-3,3);
  const P=t=>mad(mad(mad(top,D,span*t),up,rise*t-fall*t*t-.023*j+wave*sin(t*6.23)),B,bow*sin(PI*t)+.067*sin(5.*t+phase));
  let path=Array.from({length:15},(_,i)=>P(i/14));
  if(far)tube(m,path.filter((_,i)=>i%3===0),[.094,.071,.052,.029,.018],3,mul(c,1.112),5);
  else tube(m,path,path.map((a,i)=>.008+.073*(1.-i/14)**1.56),8,mul(c,1.263),5);
  let root=mad(mad(top,up,-.732),D,.136);
  if(!far)tube(m,[root,mad(mad(top,D,.193),up,-.29),P(.094)],[.078,.176,.064],10,[.312,.267,.122],36,1,.19);
  let n=j>=18?18:32;
  for(let side of [-1,1])for(let i=0;i<n;i++){
   const t=.081+(i+S(-.24,.19))*(.9/n),mid=P(t),hue=mul(c,S(.778,1.215));
   const width=S(.042,.079)*(j>17?.743:1.),dist=(.083+.806*pow(max(0,sin(t*PI)),.69))*S(.719,1.153);
   let dip=S(.27,.673)*dist*(j>14?1.51:1.),ahead=S(.263,.792),curl=S(-.162,.149),rib=S(.013,.036);
   let forward=unit(sub(P(t+.008),P(t-.008)));
   const point=q=>{
    let twist=spin*(.54+q*.56)*side;
    let arc=.19*dist*sin(PI*q)-dip*q*q+twist*.183*q;
    let off=mad(mad(mid,B,side*q*dist),D,q*dist*ahead+sin(PI*q)*curl);
    return mad(off,up,arc)
   };
   const colorTip=mul(hue,S(.91,1.192));
   if(far&&i%3!==0)continue;
   const count=far?2:j<14?7:5;
   for(let l=0;l<=count;l++){
    const q=l/count,p=point(q),tangent=unit(sub(point(q+.01),point(q-.01)));
    let normal=unit(cross(tangent,forward));if(normal[1]<0)normal=mul(normal,-1);
    let across=unit(cross(normal,tangent));
    let twist=spin*.376+q*q*.587*sin(t*26.+phase),axis=unit(mad(across,normal,twist));
    const w=width*(1.-.976*q*q)*(.711+.308*sin(PI*q))*(far?2.647:1);
    const cc=mul(vlerp(hue,colorTip,q),.672+.426*q);
    for(let k=-1;k<2;k+=far?2:1){
     let n=unit(mad(normal,axis,k*.481));
     let pos=mad(p,axis,k*w);if(k)pos=mad(pos,normal,-(1.-q)*rib);
     const v=m.v(pos,n,k*.5+.5,q,mul(cc,k?.97:1.128),19);
     if(l&&k>-1)m.quad(v-(far?3:4),v-(far?2:3),v,v-1,side<0)
    }
   }
  }
 }
 if(!far)for(let j=0;j<11;j++){
  const u=j*2.4,pos=add(top,[cos(u)*.331,-.351-S(.07,.539),sin(u)*.331]);
  const mm=transform(pos,u,S(-.43,.42),S(-.514,.518));
  mast(m,mad(top,up,-.217),pos,.043,[.514,.424,.123],5,7,.027);
  ellipsoid(m,zero,[.177,.235,.159],j%2?[.417,.396,.146]:[.553,.467,.189],5,mm,13,9);
  ellipsoid(m,[0,-.232,0],[.029,.013,.031],[.174,.113,.058],5,mm,6,4);
  if(j%3===0){
   const d=[cos(u),0,sin(u)];
   let tip=mad(mad(pos,d,.19),up,-.721),b=mad(vlerp(pos,tip,.54),d,.059);
   tube(m,[pos,b,tip],[.029,.018,.006],6,[.351,.234,.078],5);
   for(let k=0;k<24;k++){
    let a=vlerp(b,tip,k/24),q=mad(add(a,[S(-.138,.131),0,S(-.13,.157)]),up,-.113);
    mast(m,a,q,.005,[.447,.277,.066],5,3,.001);
    ellipsoid(m,q,[.018,.023,.016],[.746,.527,.227],5,I,6,4)
   }
  }
 }
 return m.pack()
}
function seaGrass(id){
 let R=rnd(1175+id*78),m=new MeshData(),D=rnd(9821+id*34);
 for(let i=0;i<49;i++){
  let a=R(0,TAU),r=R(.018,.382),d=[cos(a),0,sin(a)],k=[-sin(a),0,cos(a)],p=mul(d,r);
  let h=R(.268,.812),reach=R(.143,.664),w=R(.006,.031),color=mul(id%2?[.44,.506,.238]:[.634,.589,.314],R(.671,1.157));
  let tip,curve=D(.64,1.653),bend=D(-.066,.089);
  for(let j=0;j<=8;j++){
   let t=j/8,n=unit(mad(mul(d,-1),up,2.*t));
   tip=mad(mad(mad(p,up,h*(t-.184*t*t*curve)-.142),d,reach*t*t),k,sin(t*PI)*bend);
   let s=w*(1.-t*.973);
   let index=m.v(mad(tip,k,s),n,0,t,mul(color,.416+.724*t),1);
   m.v(mad(tip,k,-s),n,1,t,mul(color,.619+.479*t),1);
   if(j)m.quad(index-2,index-1,index+1,index)
  }
  if(i%5===0){
   const straw=mul([.801,.661,.389],D(.811,1.195));
   let pt=mad(mad(tip,d,.11),up,.169);
   mast(m,tip,pt,.008,straw,1,5,.003);
   for(let j=0;j<8;j++){
    const p=vlerp(tip,pt,.34+j*.078),s=j%2?1:-1;
    const b=mad(mad(p,up,.041),k,s*.017);
    let q=m.v(mad(p,d,-.012),up,0,0,straw,1);
    m.v(mad(p,d,.013),up,1,0,straw,1);
    m.v(mad(b,d,.006),d,1,1,mul(straw,.933),1);
    m.v(mad(b,d,-.007),d,0,1,mul(straw,1.166),1);
    m.quad(q,q+1,q+2,q+3)
   }
  }
 }
 return m.pack()
}
function sailboat(){
 let m=new MeshData(),navy=[.092,.247,.292],sail=[.962,.922,.789];
 rigging(m,navy,sail);
 m.grid(52,22,(t,v)=>{
  let a=t*TAU,w=1.23*sin((.32+v*.68)*1.57),z=cos(a)*4.1;
  let out=1.-.353*smooth(0,4,z);
  m.v([w*sin(a)*out,-.714+v*1.295+z*z*.019,z],unit([sin(a),v-1,cos(a)]),t,v,v<.083?navy:v>.784&&v<.874?navy:sail,0)
 });
 box(m,[0,.599,-.62],[1.75,.29,2.644],navy,0);box(m,[0,.884,-.626],[1.84,.303,2.69],sail,0);
 mast(m,[0,.13,0],[0,9.31,0],.061,railWhite,0,8,.037);
 for(let side of [-1,1]){
  m.grid(23,37,(u,v)=>{
   let p=side*(.12+u*(1-v)*(side>0?2.978:3.06)),y=1.24+v*(side>0?7.18:7.81)+.264*u;
   let x=(1-v)*sin(u*PI)*.78;
   m.v([x,y,p],unit([1,.054,side*(u-.5)]),u,v,side>0&&v>.23&&v<.4?[.962,.422,.167]:sail,0)
  });
  line(m,[0,8.6,0],[0,.83,side*3.93],.018,ink,0,9,.076)
 }
 return m.pack()
}
function headlandTower(){
 const m=new MeshData(),red=[.758,.154,.093],plaster=[.879,.825,.68];
 lathe(m,zero,[[-1,2.641],[.58,2.641,iron,11],[.68,2.265],[3.711,2.106],[6.7,1.962,red,11],[9.9,1.79],[12.87,1.626,red,11],[15.83,1.413],[16.35,2.15,ink,8],[16.54,2.15,iron,7],[16.62,1.279],[17.2,1.279,red,7],[19.24,1.241,[1.,.734,.287],9],[19.39,1.658,ink,7],[20.21,.71,red,7],[20.45,.14,red,7],[21.45,.058,ink,7],[21.57,0,iron,7]],plaster,11,112);
 for(let j=0;j<16;j++){
  let a=TAU*j/16,u=cos(a),v=sin(a);
  mast(m,[u*2,16.5,v*2],[u*2,17.69,v*2],.031,ink,8);
  mast(m,[u*1.246,17.15,v*1.246],[u*1.246,19.44,v*1.246],.058,ink,8);
  if(j%2===0)beam(m,[u*1.434,15.86,v*1.434],[u*1.98,16.36,v*1.98],.094,.099,ink,8)
 }
 for(let y of [16.82,17.19,17.68])hoop(m,[0,y,0],2,.039,ink,8,56);
 for(let y of [17.29,18.38,19.24])hoop(m,[0,y,0],1.255,.058,ink,8,56);
 for(let j=0;j<6;j++){
  let y=2.26+j*2.33,r=2.31-y*.054,ang=j%2?.267:1.84,M=transform(zero,ang);
  box(m,[0,y,r],[.596,1.03,.162],iron,7,M);
  box(m,[0,y,r+.101],[.458,.88,.061],[.135,.214,.244],8,M);
  box(m,[0,y-.113,r+.146],[.515,.055,.048],plaster,0,M);
  box(m,[0,y-.512,r+.17],[.701,.084,.258],plaster,0,M)
 }
 let M=transform(zero,.681);
 beaconDetails(m,M,red,plaster);
 box(m,[0,1.98,2.24],[1.53,2.84,.122],ink,8,M);
 box(m,[0,1.96,2.314],[1.25,2.588,.128],red,6,M);
 for(let j=0;j<3;j++)box(m,[0,.111+j*.169,2.929-j*.281],[1.891,.19,1.331-j*.234],iron,11,M);
 return m.pack()
}
function stationGear(m,teal,rust){
 const cream=[.869,.83,.719],door=[.113,.391,.425],bolts=[.346,.317,.268];
 const R=rnd(93862);
 for(let side of [-1,1]){
  for(let j=0;j<32;j++){
   let p=transform([0,4.198,.881*side],0,side*.304);
   box(m,[-2.126+j*.137,.106,0],[.029,.071,1.989],mul(rust,R(.781,1.21)),7,p)
  }
  box(m,[0,3.912,1.876*side],[4.452,.177,.106],cream,6);
  box(m,[1.068*side,3.342,1.317],[.92,.666,.045],[.178,.364,.393],37);
  box(m,[1.068*side,3.042,1.366],[1.126,.073,.216],cream,6);
  box(m,[1.068*side,3.757,1.383],[1.111,.096,.194],cream,6);
  for(let i=0;i<8;i++){
   let M=transform([1.081*side,3.692-i*.059,1.376],0,.31);
   box(m,zero,[.923,.037,.084],mul(teal,R(1.12,1.443)),6,M)
  }
  for(let x of [.604,1.553])box(m,[x*side,3.427,1.419],[.054,.739,.071],cream,6);
  box(m,[side*1.82,2.99,2.041],[1.32,.074,.117],rust,6);
  for(let i=0;i<6;i++){
   let x=side*(1.178+i*.249);
   box(m,[x,2.468,2.021],[.065,1.02,.076],cream,6)
  }
  for(let j=0;j<3;j++){
   let p=[side*1.009,.21+j*.845,3.893-j*.862];
   box(m,add(p,[0,.487,0]),[.081,1.072,.088],cream,6);
   mast(m,mad(p,axisZ,-.083),mad(p,axisZ,.087),.026,bolts,7,9)
  }
  let a=[side*1.012,1.191,3.97],b=[side*1.012,3.044,2.026];
  beam(m,a,b,.096,.102,rust,6,right);
  let x=1.917*side;
  for(let z of [-1.45,1.45]){
   let p=[x,1.623,z];
   mast(m,add(p,[0,0,-.151]),add(p,[0,0,.15]),.049,bolts,8,8);
   box(m,[x,.621,z],[.233,.133,.226],bolts,8)
  }
  box(m,[side*1.807,3.341,-.831],[.067,.635,.424],[.122,.293,.382],37)
 }
 box(m,[0,4.527,0],[4.381,.116,.186],rust,7);
 box(m,[0,2.934,1.345],[1.026,1.931,.163],cream,6);
 box(m,[0,2.898,1.444],[.881,1.834,.113],door,6);
 box(m,[0,3.303,1.521],[.723,.719,.029],[.216,.376,.403],37);
 for(let s of [-1,1]){
  box(m,[s*.127,3.32,1.546],[.025,.77,.04],cream,6);
  box(m,[0,3.312+s*.124,1.545],[.772,.031,.041],cream,6)
 }
 for(let j=0;j<6;j++)box(m,[0,2.207+j*.105,1.507],[.739,.095,.048],teal,6);
 mast(m,[.296,2.912,1.502],[.296,2.912,1.598],.029,bolts,7);
 mast(m,[.131,2.912,1.591],[.319,2.912,1.591],.029,bolts,7);
 for(let j=0;j<3;j++)hoop(m,[-1.192,2.483,1.54+j*.043],.288,.031,cream,5,28,1);
 for(let j=0;j<9;j++){
  let x=-2.22+j*.526;
  box(m,[x,1.861,2.06],[.133,.227,.237],wood,6);
  ellipsoid(m,[x,1.873,2.192],[.035,.035,.014],bolts,8,I,9,6)
 }
 for(let j=0;j<9;j++){
  for(let s of [-1,1])
   ellipsoid(m,[.815*s,.286+j*.211,3.89-.218*j],[.023,.009,.023],bolts,7,I,8,4)
 }
 m.grid(26,15,(u,v)=>{
  let p=[-1.754+1.257*u,5.794+.739*v-.18*u*u,.077*sin(u*11.+v*.29)];
  m.v(p,unit([-.799*cos(11.*u+.29*v),0.,1.]),u,v,u<.04?cream:rust,38)
 });
 ellipsoid(m,[-1.788,6.681,0],[.068,.069,.068],cream,7);
 line(m,[-1.75,6.605,0],[-1.772,4.517,.05],.008,railWhite,5,12,.009)
}
function pierGear(m){
 const bronze=[.392,.269,.183],stain=[.169,.287,.237],rubber=[.139,.157,.169];
 let R=rnd(476);
 for(let side of [-1,1]){
  let z=side*1.294;
  for(let j=0;j<92;j++){
   let x=j*.26;
   ellipsoid(m,[x,1.367,z],[.023,.012,.023],bronze,7,I,8,4);
   if(j%4===0)box(m,[x,1.113,0],[.124,.127,3.297],wood,6)
  }
  for(let i=0;i<=8;i++){
   let x=2.974*i;
   ellipsoid(m,[x,2.357,z],[.164,.038,.162],iron,8,I,17,6);
   mast(m,[x,-.733,z],[x,.49+R(-.139,.097),z],.169,stain,6,20,.166);
   for(let y of [.812,.989,1.176])mast(m,[x-.018,y,z-.204],[x-.018,y,z+.204],.029,bronze,7,9);
   if(i%3===1){
    for(let l=0;l<6;l++){
     let a=l*TAU/6,p=[x+.145*cos(a),3.239,z+.145*sin(a)];
     mast(m,p,mad(p,up,.411),.012,iron,7,7)
    }
    hoop(m,[x,3.281,z],.163,.013,bronze,7,16);
    hoop(m,[x,3.609,z],.162,.017,bronze,7,16)
   }
   if(i>1&&i%2===0){
    for(let l of [-1,1]){
     let g=side*1.72;
     line(m,[x+l*.241,1.34,z],[x+l*.156,1.018,g],.026,railWhite,5,6,.029);
     hoop(m,[x,.704,g+.032*l],.369,.096,rubber,0,33,1);
     hoop(m,[x,.704,g+.12*l],.321,.018,ink,0,31,1)
    }
   }
   if(i%3===2){
    box(m,[x+1.21,1.409,z],[.485,.082,.123],iron,7);
    for(let l of [-1,1])mast(m,[x+1.21+.143*l,1.434,z],[x+1.21+.179*l,1.51,z],.029,iron,7);
    mast(m,[x+.916,1.52,z],[x+1.484,1.52,z],.03,iron,7)
   }
  }
  for(let j of [0,4,8]){
   let p=[-.236-j*.294,1.143-j*.153,side*1.124];
   mast(m,[p[0],-1.231,p[2]],mad(p,up,1.026),.077,wood,6,14);
   hoop(m,mad(p,up,.939),.085,.017,railWhite,5,18);
   ellipsoid(m,mad(p,up,1.013),[.082,.016,.082],wood,6,I,10,6)
  }
  beam(m,[-.206,2.135,1.124*side],[-2.621,.894,side*1.124],.074,.088,wood,6);
  beam(m,[-.112,1.038,1.03*side],[-2.863,-.413,1.03*side],.156,.131,wood,6)
 }
}
function beaconDetails(m,M,red,plaster){
 const c=[.53,.456,.358];
 for(let j=0;j<32;j++){
  let a=j*TAU/32,u=cos(a),v=sin(a);
  let b=a+PI/16;
  mast(m,[2.15*u,16.45,2.15*v],[2.15*u,16.556,2.15*v],.041,c,7,8);
  line(m,[1.991*u,16.76,1.991*v],[1.992*cos(b),17.682,1.992*sin(b)],.014,ink,7,4,0.);
  if(j%2)line(m,[1.993*u,17.676,1.993*v],[1.99*cos(b),16.76,1.99*sin(b)],.014,ink,7,4,0.);
  for(let y of [3.769,6.618,9.97,12.865]){
   let l=2.32-y*.055;
   mast(m,[l*u,y,l*v],[(l-.004)*cos(b),y,(l-.004)*sin(b)],.017,plaster,11,7)
  }
 }
 for(let i=0;i<13;i++)hoop(m,[0,17.283+i*.158,0],1.268,.018,c,7,52);
 hoop(m,[0,19.42,0],1.661,.069,ink,7,71);
 hoop(m,[0,.638,0],2.654,.128,plaster,11,74);
 for(let j=0;j<19;j++)box(m,[0,.779+j*.127,2.391],[1.257,.114,.084],red,6,M);
 for(let y of [1.1,2.86])box(m,[0,y,2.456],[1.39,.113,.069],ink,8,M);
 ellipsoid(m,[.453,1.824,2.493],[.074,.083,.074],c,7,M);
 for(let side of [-1,1]){
  for(let z of [2.51,3.577]){
   mast(m,vec(M,[side*.95,-.02,z]),vec(M,[side*.95,1.384-(z-2.51)*.46,z]),.053,ink,7,13)
  }
  mast(m,vec(M,[side*.95,1.396,2.509]),vec(M,[side*.95,.91,3.621]),.051,ink,7,14)
 }
}
function boatHouse(){
 const m=new MeshData(),teal=[.186,.528,.546],rust=[.877,.263,.131],glass=[.088,.258,.291];
 for(let dx of [-1,1])for(let z of [-1,1]){
  box(m,[dx*1.95,.38,z*1.45],[.219,3.368,.217],railWhite,6);
  beam(m,[dx*1.95,.103,z*1.45],[dx*.294,1.872,z*1.45],.114,.121,wood,6)
 }
 for(let j=0;j<29;j++)box(m,[-2.52+.18*j,1.914,.0],[.171,.127,4.331],railWhite,6);
 for(let side of [-1,1]){
  for(let i=0;i<12;i++){
   let y=2.04+.169*i;
   box(m,[0,y,side*1.213],[3.476,.166,.143],i<6?teal:i<10?glass:railWhite,i<6?6:0);
   box(m,[side*1.67,y,0],[.121,.166,2.35],i<6?teal:i<10?glass:railWhite,i<6?6:0)
  }
  for(let j of [-1.642,-.566,.566,1.642])box(m,[j,3.022,side*1.29],[.078,2.135,.119],railWhite,6);
  for(let j of [-1.1,0,1.1])box(m,[side*1.751,3.022,j],[.124,2.136,.091],railWhite,6);
  for(let j=0;j<=4;j++)box(m,[side*2.463,2.436,-2.07+j],[.096,1.056,.096],railWhite,6);
  box(m,[side*2.463,2.958,0],[.13,.099,4.29],rust,6);
  box(m,[0,0,0],[4.35,.163,2.02],rust,10,transform([0,4.198,side*.881],0,side*.304));
  box(m,[side*1.743,3.159,0],[.195,.767,1.204],rust,6);
  box(m,[side*1.861,3.159,0],[.052,.511,.124],white,0);
  box(m,[side*1.865,3.159,0],[.054,.124,.514],white,0);
  beam(m,[side*.842,.037,4.039],[side*.842,1.959,1.99],.142,.164,railWhite,6,right)
 }
 for(let j=0;j<9;j++)box(m,[0,.229+j*.211,3.89-.218*j],[1.923,.108,.286],wood,6);
 mast(m,[-1.788,3.65,0],[-1.788,6.669,0],.039,iron,7,9);
 stationGear(m,teal,rust);
 hoop(m,[1.09,2.582,1.54],.362,.09,rust,0,26,1);
 for(let j=0;j<4;j++)hoop(m,[1.09,2.582,1.54],.362,.092,railWhite,0,6,1,j*PI/2,.324);
 return m.pack()
}
function pierModel(){
 let m=new MeshData(),R=rnd(835);
 const gray=[.512,.436,.344],blue=[.111,.323,.352];
 for(let i=0;i<92;i++)box(m,[i*.26,1.269+R(-.012,.012),0],[.247,.187,3.166],mul(wood,R(.74,1.14)),6);
 for(let z of [-1.294,1.294]){
  box(m,[11.97,.99,z],[24.33,.394,.288],gray,6);
  for(let i=0;i<=8;i++){
   let x=i*2.974;
   mast(m,[x,-5.1,z],[x,2.341,z],.154,gray,6,18);
   mast(m,[x,2.042,z],[x,2.369,z],.161,blue,7);
   for(let j=0;j<4;j++)hoop(m,[x,1.87+j*.055,z],.163,.028,railWhite,6,12);
   if(i>0){
    line(m,[x-2.974,2.01,z],[x,2.01,z],.025,railWhite,6,11,.42);
    beam(m,[x-2.974,-.88,z],[x,1.,z],.136,.156,gray,6)
   }
   if(i%3===1){
    mast(m,[x,2.23,z],[x,3.24,z],.052,iron);
    mast(m,[x,3.24,z],[x,3.63,z],.14,white,39,18);
    mast(m,[x,3.63,z],[x,3.75,z],.213,blue,7,10,.036)
   }
  }
 }
 pierGear(m);
 for(let i=0;i<8;i++)box(m,[-.233-i*.294,1.117-i*.153,0],[.285,.16,2.331],wood,6);
 return m.pack()
}
function coastalGull(){
 const m=new MeshData(),bone=[.918,.919,.866],grey=[.687,.731,.764],wing=[.18,.216,.25];
 ellipsoid(m,[0,0,0],[.084,.086,.231],bone);
 ellipsoid(m,[0,.041,-.185],[.076,.073,.103],bone);
 mast(m,[0,.042,-.248],[0,.034,-.367],.036,[.914,.547,.139],0,8,.009);
 for(let side of [-1,1]){
  ellipsoid(m,[.063*side,.067,-.213],[.011,.011,.009],ink,0,I,6,4);
  m.grid(18,5,(u,v)=>{
   let t=u*.873,span=.232*(1.-.23*u-.731*u**5);
   let sweep=-.111+.346*(u-.41)**2+.097*u**4;
   let q=[side*(.039+t),.031+.069*sin(u*PI)-.044*u+.028*sin(v*PI),sweep+span*v];
   m.v(q,up,u,v,u>.71?wing:grey,25)
  });
  for(let j=0;j<8;j++){
   let t=j/7;
   m.grid(2,5,(u,v)=>{
    let x=.562+.259*t+.046*(u-.5)+v*.021;
    m.v([side*x,.047-.072*t-.03*v,.0+.043*t+.168*v],up,u,v,v>.85?bone:wing,25)
   })
  }
  m.grid(4,3,(u,v)=>m.v([side*u*(.066+.05*v),.018+.035*v,.143+.195*v],up,u,v,bone))
 }
 return m.pack()
}
const frost=[.84,.889,.97],evergreen=[.094,.227,.162],cedarBark=[.372,.262,.158];
function fir(id,detail,far=false){
 const detailR=rnd(762551+id*1197);
 const m=new MeshData(),R=rnd(71963+id*153),H=R(10.5,14.91),heavy=id%3!==0;
 const lean=R(-.65,.55),trunk=[],rad=[];
 for(let i=0;i<16;i++){
  let k=i/15;trunk.push([lean*k*k,H*k-.38,.09*sin(k*7)]);
  rad.push(.27*(1-k)+.019+.13*exp(-i*1.9))
 }
 tube(m,trunk,rad,far?6:16,cedarBark,6,1,.81,1.8);
 const tiers=heavy?12:14;
 for(let j=0;j<tiers;j++){
  let t=j/(tiers-1),h=1.06+(H-1.29)*t;
  let spokes=max(4,8-floor(3*t));
  let reach=.37+2.73*pow(1-t,.87);
  let rotation=j*2.38+R(-.49,.49);
  for(let b=0;b<spokes;b++){
   let ang=rotation+TAU*(b+R(-.147,.147))/spokes;
   let D=[cos(ang),0,sin(ang)],B=[-sin(ang),0,cos(ang)],length=reach*R(.728,1.145);
   let cap=(heavy||R()<.61)&&R()>.053;
   let crown=.12+.518*(1.-t),base=[lean*(h/H)**2,h+R(-.23,.252),sin(7*t)*.09];
   let sag=R(.21,.589)+.46*(1-t),tip=R(.154,.419);
   const point=u=>mad(mad(base,D,u*length),up,tip*u*u*u-sag*(u*.6+.44*sin(PI*u*.74))+.198*t*u);
   let shade=mul(evergreen,R(.611,1.243));
   if(far){/* Silhouette is carried by the same seeded bough. */}
   else if(j<7){
    let k=1.-.56*t;
    tube(m,[point(-.014),point(.258),point(.554),point(.762),point(.961)],[.068*k,.056*k,.041*k,.029*k,.011*k],7,cedarBark,6);
   }else mast(m,point(0),point(.61),.034,cedarBark,6,5,.008)
   for(let q=0;q<6;q++){
    let s=.12+.141*q,p=point(s),w=crown*(1-.56*s);
    for(let side of [-1,1]){
     let sp=R(.94,1.44),dir=unit(mad(mul(B,side),D,R(.41,1.18)));
     if(far)continue;
     let d=mad(mad(p,dir,sp*w),up,-w*sp*.99);
     let d2=mad(mad(d,dir,.12*w),up,-.29*w);
     let norm=unit(mad(up,dir,.53));
     let a=m.v(mad(p,D,-w*.34),norm,.05,.01,mul(shade,.838),21);
     let b0=m.v(mad(p,D,w*.73),norm,.89,.12,mul(shade,.743),21);
     let c=m.v(mad(d,D,w*.314),dir,.833,.83,mul(shade,1.19),21);
     let d1=m.v(mad(d,D,-w*.143),dir,.082,.861,mul(shade,.965),21);
     let e=m.v(d2,dir,.41,1,mul(shade,1.32),21);
     m.quad(a,b0,c,d1);m.i.push(c,e,d1)
    }
   }
   let weight=R(.63,1.29),w0=crown*weight;
   // Asymmetric snow pillow over the needles, tapered toward the branch tip.
   const inner=R(.061,.242),reachB=R(.856,1.07);
   if(far){
    const mid=point(.53),end=point(reachB),base=point(.043),wid=crown*.986;
    const start=m.v(base,up,.5,0,shade,21);
    for(const s of [-1,1]){
     m.v(mad(mad(mid,B,s*wid),up,-.284*wid),unit(mad(up,B,s*.6)),s*.5+.5,.5,shade,21);
     m.v(mad(mad(mid,B,s*wid*.687),up,-1.23*wid),unit(mad(B,up,s*.27)),s*.5+.5,1,mul(shade,.816),21)
    }
    const e=m.v(end,up,.5,1,mul(shade,1.36),21);
    m.quad(start,start+1,e,start+3);m.quad(start,start+1,start+2,e);m.quad(start,start+3,start+4,e);
    if(cap)m.grid(3,3,(u,v)=>{
     const q=mix(inner,reachB,v),r=sin(PI*v)*w0+.04,a=(u-.5)*2.91;
     const x=mad(mad(point(q),B,r*sin(a)),up,r*.396*cos(a)+.059);
     m.v(x,unit(mad(up,B,a*.885)),u,v,mul(frost,.796+.21*cos(a)),20)
    })
   }else snowyBough(m,detail,point,D,B,inner,reachB,w0,t,shade,cap,detailR);
  }
 }
 ellipsoid(m,[lean,H-.162,0],[.193,.466,.207],frost,20,I,8,5);
 return m.pack()
}
function birch(id){
 let m=new MeshData(),R=rnd(7522+id*632),H=R(9.44,16.7);
 const body=[],radii=[],lean=R(-1.2,.33),bark=[.812,.786,.711];
 for(let j=0;j<=13;j++){
  let v=j/13;
  body.push([v*lean+.108*sin(6*v),v*H-.45,.24*cos(8*v)]);
  radii.push(.183*(1-v)+.02+.064*exp(-14.*v))
 }
 tube(m,body,radii,15,bark,23,1,.43,1.7);
 for(let j=2;j<13;j++){
  let v=j/13,p=body[j];
  for(let b=0;b<3;b++){
   let a=2.399*j+b*2.187+R(-.42,.42),d=[cos(a),0,sin(a)],s=[-sin(a),0,cos(a)],length=R(1.541,3.28)*(1.2-v*.65);
   let tip=mad(mad(p,d,length),up,R(.81,3.47)),mid=mad(vlerp(p,tip,.5),up,-.32);
   tube(m,[p,mid,tip],[.051,.032,.008],6,cedarBark,6);
   if(R()<.67)mast(m,mad(p,up,.062),mad(mid,up,.05),.033,frost,20,5,.019);
   for(let k=0;k<6;k++){
    let pos=vlerp(mid,tip,k/6),end=mad(mad(mad(pos,up,R(.16,.952)),d,R(.219,1.156)),s,R(.16,.867)*(k%2?1:-1));
    tube(m,[pos,end],[.015,.002],4,ink,6);
    if(k%2===0)mast(m,vlerp(pos,end,.23),mad(end,s,-.33),.009,ink,6,3,.002);
    if(k%3!==0)for(let l=0;l<4;l++){
     let v=.31+.154*l,dir=l%2?1:-1,st=vlerp(pos,end,v);
     let pt=mad(mad(mad(st,d,.19+.13*sin(6.3*v+j)),s,dir*(.178+.119*cos(k*.787))),up,.15*sin(b+v*8)+.204);
     mast(m,st,pt,.008,ink,6,4,.0016);
     mast(m,vlerp(st,pt,.664),mad(mad(pt,d,-.125),up,.076),.004,cedarBark,6,3,.0013)
    }
   }
  }
 }
 return m.pack()
}
function berries(id){
 const m=new MeshData(),R=rnd(4116+id*134);
 for(let j=0;j<7;j++){
  let p=[R(-.3,.3),-.16,R(-.3,.3)],a=2.4*j,d=[cos(a),0,sin(a)],k=mul([.396,.186,.091],R(.68,1.129));
  let tip=mad(mad(p,up,R(.57,1.37)),d,R(.31,.87));
  tube(m,[p,vlerp(p,tip,.54),tip],[.026,.011,.004],5,k,5);
  for(let v=0;v<4;v++){
   let s=R(.432,.91),x=vlerp(p,tip,s);
   let pos=add(x,[R(-.234,.26),R(.122,.285),R(-.123,.193)]);
   mast(m,x,pos,.012,k,5,4,.004);
   if(R()<.652){
    for(let l=0;l<4;l++)ellipsoid(m,add(pos,[cos(l*1.66)*.041,R(-.038,.028),sin(l*1.66)*.041]),[.024,.029,.024],R()<.51?[.884,.174,.063]:[.732,.082,.067],0,I,6,4);
    ellipsoid(m,mad(pos,up,.052),[.079,.029,.074],frost,20,I,7,4)
   }
  }
 }
 return m.pack()
}
function driftRoof(m,M,side,seed,R){
 const at=(x,z)=>{
  let a=.024*sin(x*4.55+z*1.92+seed)+.038*noise(x*1.37+seed,z*.75)+.008*noise(x*6,z*7);
  const lip=smooth(2.72,3.63,x);
  return .41+a+.108*lip+.056*lip*sin(z*4.6+seed)+.048*noise(x*.79,z*.461)
 };
 const top=(u,v)=>{
  const x=mix(-3.677,3.579,u),z=9.538*(v-.5);
  let p=[x,at(x,z),z];
  const roll=(axis,t,y)=>{
   let a=t*(PI*.5+.361),w=.18+.026*sin(y*6.+seed);
   p[axis]+=sign(p[axis])*w*sin(a);p[1]+=(cos(a)-1)*w*1.29
  };
  if(u>.94)roll(0,(u-.94)/.06,z);
  if(abs(v-.5)>.465)roll(2,(abs(v-.5)-.465)/.035,x);
  p[0]*=side;
  return p
 };
 box(m,[0,.188,0],[7.23,.194,9.593],frost,20,M);
 m.grid(48,66,(u,v)=>{
  const pt=top(u,v),du=sub(top(u+.005,v),top(u-.005,v)),dv=sub(top(u,v+.005),top(u,v-.005));
  const n=mul(unit(cross(dv,du)),side);
  m.v(vec(M,pt),vec(M,n,0),u,v,mul(frost,.961+.044*n[1]+.03*noise(pt[0],pt[2])),20)
 },side>0);
 for(const z of [-4.773,4.773]){
  box(m,[0,-.045,z],[7.27,.317,.148],cedarBark,6,M);
  box(m,[0,-.159,z+sign(z)*.089],[7.297,.082,.064],[.613,.383,.233],6,M);
  for(let j=0;j<24;j++){
   let x=side*(j*.302-3.517),offset=R(.125,.271);
   ellipsoid(m,[x,.186,z+.041*sign(z)],[R(.193,.294),offset,R(.11,.207)],mul(frost,R(.933,.993)),20,M,11,6);
   let p=vec(M,[x,-.022,z+sign(z)*.082]);
   mast(m,p,mad(p,vec(M,axisZ,0),sign(z)*.06),.024,iron,7,7);
   if(z>0&&x*side>.93&&R()<.71){
    let a=vec(M,[x,.088,z+.109]),h=R(.156,.452);
    tube(m,[a,mad(a,up,-.41*h),mad(a,up,-h)],[.036,.023,.002],9,[.643,.81,.91],22)
   }
  }
 }
}
function windowNiche(m,M,w,h,R,upstairs){
 const pane=mul(R()<.67?[1,.723,.415]:[.945,.618,.319],R(.606,1.132));
 const brass=[.556,.347,.119],pine=[.056,.133,.102],cream=[.927,.793,.499];
 m.grid(4,4,(u,v)=>{
  const p=[w*(u-.5),h*(v-.5),.106];
  m.v(vec(M,p),vec(M,axisZ,0),u,v,pane,33)
 });
 for(let side of [-1,1]){
  box(m,[side*w*.485,0,.151],[.041,h,.15],[.28,.119,.053],6,M);
  box(m,[0,side*h*.476,.143],[w,.029,.147],[.29,.134,.077],6,M);
  let f=R(.119,.257),y=R(.208,.458);
  m.grid(26,10,(s,v)=>{
   const wave=s*TAU*4.33+.61*v,W=f-.064*sin(PI*v)-.067*exp(-(((v-y)*5.8)**2))+.037*v;
   let p=[side*w*(.484-W*s),h*(v-.5)*.957+.017*cos(wave),.135+.019*sin(wave)];
   let n=unit([-side*.78*cos(wave),.06*sin(v*PI),1.]);
   m.v(vec(M,p),vec(M,n,0),s,v,mul(cream,.56+.181*sin(wave)),34)
  });
  box(m,[side*w*(.477-.35*f),h*(y-.5),.156],[w*f*.64,.032,.021],brass,7,M)
 }
 if(!upstairs&&R()<.74){
  const x=R(-.22,.24),y=-h*.477;
  const A=(u,v,z=.164)=>vec(M,[x+u,y+v,z]);
  mast(m,A(0,0),A(0,.164),.089,[.347,.117,.064],6,14,.14);
  mast(m,A(0,.132),A(0,.172),.149,brass,7,14);
  for(let j=0;j<15;j++){
   let a=j*2.4,k=R(.12,.251),tip=A(k*cos(a),.176+R(.091,.391));
   mast(m,A(0,.14),tip,.017,pine,5,5,.006);
   ellipsoid(m,[x+k*cos(a),tip[1]-M[13],.165],[.039,.064,.036],pine,12,M,7,4)
  }
 }
}
function homeDetails(m,R){
 const red=[.491,.09,.063],copper=[.63,.377,.141],shadow=[.183,.083,.027];
 // Snowmelt at either side of the front steps, handrails and small boots.
 for(let i=0;i<5;i++)for(let s of [-1,1]){
  const v=R(.116,.368);
  ellipsoid(m,[s*(1.01-v*.48),.64-i*.172,5.612+i*.321],[v,.046,.201],frost,20,I,14,6);
  if(i%2===0)mast(m,[s*.944,.5-i*.172,5.612+i*.321],[s*.944,1.405-i*.172,5.612+i*.321],.047,cedarBark,6,10)
 }
 for(let s of [-1,1]){
  let a=[.944*s,1.422,5.469],b=[.944*s,.624,6.991];
  mast(m,a,b,.068,wood,6,12);
  mast(m,mad(a,up,.073),mad(b,up,.073),.047,frost,20,12);
  for(let q=0;q<2;q++){
   let x=s*(.803+.153*q);
   mast(m,[x,.675,4.32],[x,.973,4.32],.063,q?ink:red,0,12,.074);
   ellipsoid(m,[x,.719,4.413],[.072,.067,.138],q?ink:red,0)
  }
  for(let j=0;j<4;j++){
   let p=[s*2.923,3.29-j*.271,4.439+j*.032];
   if(j<3)box(m,p,[.276,.207,.848-j*.146],cedarBark,6)
  }
 }
 // Copper lintel, door surround, recessed door panels.
 for(let s of [-1,1]){
  box(m,[s*.713,1.747,4.052],[.134,2.398,.113],wood,6);
  box(m,[s*.253,1.204,4.046],[.451,.828,.074],shadow,6);
  box(m,[s*.253,1.204,4.092],[.402,.768,.051],red,6)
 }
 box(m,[0,2.931,4.074],[1.723,.144,.219],copper,7);
 box(m,[0,.685,4.394],[1.28,.049,.628],[.204,.108,.059],6);
 // Stacked firewood with bark, cut ends and heartwood.
 for(let j=0;j<5;j++)for(let q=0;q<8-j;q++){
  let x=-2.14+(q-(7-j)*.5)*.209,y=.748+j*.167,z=R(4.49,4.608),r=R(.086,.102);
  mast(m,[x,y,z-.501],[x,y,z],r,mul(shadow,R(.712,1.509)),6,10);
  ellipsoid(m,[x,y,z],[r*.897,.89*r,.01],mul(wood,R(.794,1.28)),0,I,12,6);
  ellipsoid(m,[x+.013,y,z+.008],[r*.541,.552*r,.008],mul(wood,.79),6,I,9,4)
 }
 for(let j=0;j<9;j++){
  const x=(j-4)*.453,h=.1+.069*sin(j*.543);
  let a=[x,.665,5.308];
  if(abs(x)>1.18)ellipsoid(m,a,[.312,h,.218],frost,20,I,13,5)
 }
 // Non-uniform clinker bricks and a collared stove pipe.
 for(let j=0;j<12;j++)for(let l=0;l<3;l++){
  let c=mul([.428,.28,.204],R(.6,1.22)),y=5.37+j*.187;
  box(m,[1.96+.266*(l-1),y,-1.553],[.258,.181,.044],c,11);
  box(m,[2.374,y,-1.965+.271*(l-1)],[.039,.177,.261],c,11)
 }
 lathe(m,[1.96,7.539,-1.966],[[.014,.263],[.217,.26],[.241,.227],[.453,.216],[.525,.315],[.579,.26,frost,20],[.653,.023,frost,20]],iron,8,23)
}
function chalet(id){
 const S=rnd(1012+id*11591);
 const m=new MeshData(),R=rnd(2496+id*421),body=id?[.329,.189,.109]:[.466,.264,.124],cedar=[.66,.394,.204];
 const glass=[.961,.581,.191],trim=id?[.307,.288,.261]:[.522,.171,.072];
 const paint=[.162,.153,.128];
 box(m,[0,.011,0],[7.127,2.18,7.72],iron,11);
 for(let j=0;j<28;j++){
  const y=.641+j*.24,w=7.12*clamp((7.74-y)/4.68,.08,1);
  for(let s of [-1,1]){
   box(m,[0,y,3.75*s],[w,.238,.184],mul(body,R(.784,1.248)),6);
   if(y<3.194)box(m,[s*3.481,y,0],[.199,.238,7.773],mul(body,R(.86,1.17)),6)
  }
 }
 function windowAt(x,y,z,width,height,side=false){
  const M=transform([x,y,z],side?PI*.5*sign(x):0);
  const bar=(p,r,c=paint,k=6)=>box(m,p,r,c,k,M);
  bar(zero,[width+.182,height+.18,.18]);
  windowNiche(m,M,width,height,S,y>3);
  for(let v of [-1,1]){
   bar([v*width*.514,0,.202],[.091,height+.106,.093],cedar);
   bar([0,v*height*.527,.211],[width+.158,.099,.117],cedar)
  }
  for(let a of [-.184,.184])bar([a*width,0,.206],[.045,height,.058]);
  bar([0,height*.051,.207],[width,.056,.07]);
  bar([0,-height*.59,.221],[width+.31,.151,.311],cedar);
  bar([0,-height*.51,.304],[width+.29,.084,.296],frost,20)
 }
 for(let x of [-2.16,2.16])windowAt(x,1.958,3.87,1.56,1.37);
 for(let x of [-1.04,1.04])windowAt(x,4.446,3.87,1.48,1.631);
 for(let s of [-1,1])for(let z of [-2.31,0,2.31])windowAt(s*3.59,1.912,z,1.39,1.184,true);
 box(m,[0,1.737,3.944],[1.422,2.328,.145],trim,6);
 box(m,[0,2.202,4.058],[.944,.855,.054],glass,9);
 for(let x of [-.424,0,.424])box(m,[x,2.21,4.09],[.043,.93,.06],paint,6);
 box(m,[0,2.237,4.12],[.945,.062,.061],paint,6);
 ellipsoid(m,[.43,1.56,4.13],[.071,.076,.082],wood,7);
 for(let s of [-1,1]){
  let a=[0,7.85,0],b=[s*4.259,2.17,0],t=atan2(a[1]-b[1],abs(b[0]));
  let center=vlerp(a,b,.5),M=transform(center,0,0,-s*t);
  for(let j=0;j<33;j++){
   let q=4.584-j*.286;
   box(m,[0,-.061,q],[7.196,.274,.273],mul(body,R(.81,1.136)),6,M);
  }
  box(m,[0,.044,0],[7.234,.173,9.626],trim,10,M);
  driftRoof(m,M,s,41.375+7*s+10*id,S);
  for(let j=0;j<48;j++){
   let p=R(-4.745,4.745);
   ellipsoid(m,[s*3.671,.221,p],[R(.123,.24),.164,R(.126,.358)],frost,20,M,9,4);
   if(j%2){
    let a=vec(M,[s*3.711,.141,p]);
    mast(m,a,mad(a,up,-R(.25,.954)),R(.024,.054),[.656,.79,.942],22,11,.002)
   }
  }
  for(let dx of [2.866,3.117])box(m,[s*dx,1.621,4.734],[.166,3.472,.178],paint,6);
  box(m,[s*2.167,1.401,5.088],[2.51,.114,.168],cedar,6);
  for(let j=0;j<11;j++)box(m,[s*(.962+j*.233),1.027,5.088],[.081,.863,.091],cedar,6);
  box(m,[s*2.167,1.51,5.088],[2.53,.126,.19],frost,20)
 }
 box(m,[0,.527,4.611],[7.02,.268,1.731],body,6);
 for(let i=0;i<5;i++)box(m,[0,.546-i*.172,5.612+i*.321],[2.031,.165,.384],cedar,6);
 box(m,[0,3.415,4.571],[6.84,.163,1.381],body,6);
 box(m,[0,3.538,4.577],[6.92,.19,1.52],frost,20);
 box(m,[1.959,5.576,-1.965],[.811,4.163,.815],iron,11);
 box(m,[1.96,7.543,-1.965],[1.02,.152,1.012],frost,20);
 mast(m,[1.96,7.45,-1.966],[1.96,8.152,-1.966],.201,paint,8,24);
 homeDetails(m,S);
 return m.pack()
}
function winterLight(){
 let m=new MeshData(),green=[.077,.138,.115],shiny=[.537,.347,.154];
 lathe(m,zero,[[-.63,.196],[.134,.197],[.32,.11],[2.62,.062],[2.723,.201],[2.808,.179,shiny,7],[3.26,.252,[1.,.771,.479],35],[3.331,.293],[3.51,.08],[3.68,.007]],green,8,28);
 lathe(m,zero,[[.068,.263],[.114,.26],[.183,.222],[.204,.22,shiny,7],[.232,.132],[.62,.114],[.689,.129],[.718,.129,shiny,7],[.77,.114],[.846,.087]],green,8,22);
 for(let [y,d] of [[.838,.098],[2.44,.093],[2.62,.119],[2.744,.199],[2.812,.194],[3.253,.26],[3.299,.287]])hoop(m,[0,y,0],d,.016,shiny,7,22);
 for(let j=0;j<8;j++){
  let a=j*PI/4;
  mast(m,[.217*cos(a),.113,.217*sin(a)],[.217*cos(a),.166,.217*sin(a)],.023,shiny,7,6);
  ellipsoid(m,[.229*cos(a),3.353,.229*sin(a)],[.092,.063,.092],frost,20,I,10,5)
 }
 for(let j=0;j<6;j++){
  let a=j*PI/3;
  mast(m,[.173*cos(a),2.81,.173*sin(a)],[.244*cos(a),3.29,.244*sin(a)],.019,green,7,6)
 }
 ellipsoid(m,[0,3.438,0],[.286,.166,.288],frost,20,I,24,10);
 return m.pack()
}
function winterWeeds(id){
 const R=rnd(319214+id*531),m=new MeshData();
 for(let i=0;i<24;i++){
  const angle=i*2.4,reach=R(.037,.413),rise=R(.174,.526)*(id?.88:1.);
  let P=[R(-.243,.243),-.109,R(-.163,.163)],X=[cos(angle),0,sin(angle)],B=cross(X,up);
  let k=R(.18,.91),t=R(.016,.118),w=R(.009,.019);
  const at=v=>mad(mad(mad(P,X,v*v*reach),B,t*sin(PI*v)),up,rise*v-k*Math.pow(v,4)*.18);
  let tint=mul([.604,.414,.243],R(.711,1.27));
  if(i<6){
   tube(m,[at(0),at(.375),at(.676),at(1)],[.007,.006,.004,.0015],4,tint,5);
   for(let j=0;j<5;j++){
    let a=at(.637+j*.075),b=mad(mad(a,up,.051),B,(j%2?-1:1)*R(.019,.054));
    mast(m,a,b,.006,mul(tint,1.09),5,4,.0014);
    if(R()<.62)ellipsoid(m,b,[.018,.012,.014],frost,20,I,5,3)
   }
  }else{
   m.grid(1,5,(u,v)=>{
    let n=unit(mad(X,up,v*.718)),p=mad(at(v),B,(u-.5)*w*(1.-.86*v));
    m.v(p,n,u,v,vlerp(tint,frost,.71*v*v),1)
   })
  }
 }
 // Broken edges of kick-up, pressed into the surrounding terrain.
 for(let i=0;i<6;i++){
  let d=R(.04,.138);
  ellipsoid(m,[R(-.417,.481),-.032,R(-.329,.343)],[d*1.31,d*.71,d],mul(frost,R(.9,1.043)),20,I,9,5)
 }
 return m
}
function snowyBough(m,detail,p,axis,lateral,root,span,width,t,shade,heavy,R){
 const roll=R(-.171,.171),seed=R(3.,241.),slope=R(-.17,.12),k0=R(.78,1.14);
 const rim=(v,side)=>{
  const r=.056+.85*pow(max(0,sin(v*PI)),.588);
  return max(.013,width*r*(.874+.104*sin(v*17.+seed)+.121*cos(29.*v+2.*side+seed)+.141*side*sin(12.1*v+seed)))
 };
 const station=v=>mad(p(mix(root,span,v)),lateral,.105*width*sin(4.*v+seed));
 const drift=(v,u)=>{
  const c=cos(u),d=sin(u),radius=rim(v,d),k=d*radius;
  let puff=radius*(.58+.12*sin(seed+.35*u+v*11.1))+.046;
  const under=c<0?-.026*c:.0;
  let pos=mad(station(v),lateral,k);
  pos[1]+=.041+(.713*c-.267)*puff*k0+roll*k+slope*v*width+under;
  pos[1]+=.014*sin(18.*v+seed+u*3.)+.017*cos(31.*v-2.4*u)*d;
  return pos
 };
 if(heavy){
  let col=mul(frost,R(.901,1.024));
  m.grid(8,8,(u,v)=>{
   let a=(u-.5)*4.83;
   let pt=drift(v,a),du=sub(drift(v,a+.16),drift(v,a-.16));
   let dv=sub(drift(min(1,v+.028),a),drift(max(0,v-.028),a));
   let n=unit(cross(du,dv));
   let ao=(.721+.279*smooth(-.84,.976,n[1]))*(.813+.179*smooth(0,.46,v));
   m.v(pt,n,u,v,mul(col,ao),20)
  })
 }else{
  m.grid(4,4,(u,v)=>{
   let a=(u-.5)*2.43;
   m.v(drift(v,a),unit(mad(up,lateral,a*.68)),u,v,mul(shade,.819+.282*v),21)
  })
 }
 // Coherent, tapered, shadowed snow lobes on the leading edge. The wind
 // strips occasional gaps and leaves the branchlets exposed between them.
 const count=t>.87?2:t>.52?3:5;
 for(let i=0;i<count;i++){
  let side=i%2?1:-1,v=(i+.64)/count,H=R(.67,1.08);
  let a=drift(v,.671*side),b=drift(v,.961*side);
  const span0=rim(v,side),w=max(.05,span0*R(.198,.389));
  const sprig=unit(mad(mul(lateral,side),axis,R(.156,1.34)));
  let start=mad(b,up,-.024),end=mad(mad(start,sprig,H*span0*.834),up,-(.135+span0*.91)*H);
  if(heavy&&R()<.774){
   let atop=mad(a,up,w*.16);
   let M=basis(sprig,up,cross(sprig,up),zero);
   let u=R(.876,1.054);
   detail.grid(8,5,(x,y)=>{
    let k=(y-.5)*PI,rad=cos(k),l=cos(TAU*x)*rad,z=sin(TAU*x)*rad,h=sin(k);
    let dir=vec(M,[l*1.27,h*.617,z*u],0);
    dir[1]-=l*.451;
    let pos=mad(atop,dir,w);
    let n=unit(vec(M,[l*.69+h*.557,h*1.38,z/u],0));
    detail.v(pos,n,x,y,mul(frost,.79+.159*h+.033*l),20)
   },true)
  }
  // Small fir shoots radiate out of the load. The silhouettes include real
  // needles in addition to the alpha-tested sprays.
  if(i%2===0){
   let mid=vlerp(start,end,.51);mid[1]+=.043;
   tube(detail,[start,mid,end],[.016,.008,.002],5,cedarBark,6);
   let tangent=unit(sub(end,start)),crosswise=unit(cross(tangent,up));
   for(let q=0;q<13;q++){
    const ratio=(q+.43)/13,u=R(.047,.132)*(1.-.336*ratio),side=q%2?1:-1;
    let a0=mad(vlerp(start,end,ratio),up,.041*sin(PI*ratio));
    let d=unit(mad(mad(tangent,crosswise,side*R(.483,1.78)),up,R(-.21,.71)));
    let tint=mul(shade,R(.88,1.71));
    let j=detail.v(mad(a0,tangent,-.018),d,0,0,tint,32);
    detail.v(mad(a0,tangent,.023),d,1,0,shade,32);
    detail.v(mad(a0,d,u),unit(mad(d,up,.476)),.49,1,mul(tint,1.26),32);
    detail.i.push(j,j+1,j+2)
   }
  }
  let spread=unit(cross(sprig,up));
  for(let k of [-1,1]){
   let base=vlerp(start,end,.27),tip=mad(mad(end,axis,R(.02,.19)),spread,k*.146);
   let w=R(.113,.237)*(.74+.39*width);
   detail.grid(2,3,(x,y)=>{
    let X=2.*x-1,pos=mad(vlerp(base,tip,y),spread,w*X);
    pos[1]+=.088*sin(y*PI)-.072*X*X;
    detail.v(pos,unit(mad(mad(sprig,spread,X*.55),up,.447)),x,y,mul(shade,.817+.551*y),21)
   })
  }
 }
}
function spruceTexture(r){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=768;
 let ctx=canvas.getContext('2d');ctx.scale(768,768);ctx.lineCap='round';
 const R=rnd(448);
 const stroke=(x,y,d,e,r,color)=>{
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(d,e);ctx.lineWidth=r;ctx.strokeStyle=color;ctx.stroke()
 };
 function frond(x,y,u,v,sc,sh){
  stroke(x,y,x+u,y+v,.009*sc,'#54442b');
  let h=hypot(u,v),ux=u/h,uy=v/h;
  let n=ceil(133*h);
  for(let j=0;j<n;j++)for(let side of [-1,1]){
   let a=j/n,l=R(.021,.064)*(1.-a*.4)*sc;
   let k=R(.42,1.1),p=x+u*a,q=y+v*a;
   let shade=clamp(floor(R(59,143)*sh),0,233);
   stroke(p,q,p+l*(ux*k-side*uy),q+l*(uy*k+side*ux),R(.00148,.00486),'rgb('+floor(shade*.706)+','+shade+','+floor(shade*.8)+')')
  }
 }
 frond(.48,.0,.047,.936,1.31,.81);
 for(let j=0;j<16;j++)for(let side of [1,-1]){
  let y=.039+.052*j+R(-.026,.021),x=.48+y*.057;
  let u=side*R(.257,.417)*pow(1.-y,.48),v=R(.128,.268)*(1.-y*.58);
  for(let k=0;k<3;k++)frond(x+u*(.19+k*.19),y+v*(.19+k*.19),u*R(.08,.27),v*R(.418,.818),.84,R(.68,1.094));
  frond(x,y,u,v,1.11,R(.73,1.078))
 }
 return canvas
}
const hot=[1,.146,.168],aqua=[.133,.899,1.0],yellow=[1.,.716,.185],amber=[1.,.537,.187],jade=[.197,.831,.61],coralLight=[1.,.196,.436];
const bulbs=[hot,aqua,coralLight,aqua,coralLight,amber,yellow,aqua,hot,[.548,.219,1.],jade,aqua,hot,amber,jade,yellow];
function signUV(kind,id){
 if(kind===0)return [id,0,1,4];
 if(kind===1)return [(id%4)*4,4+floor(id/4),4,1];
 if(kind===2)return [id*2,8,2,3];
 if(kind===3)return [id*2,11,2,1];
 return [(id%4)*4,12+floor(id/4)*2,4,2]
}
function printFace(m,p,w,h,layout,tile,code,M=I,back=false,gain=white){
 const [x,y,l,f]=signUV(layout,tile);
 m.grid(1,1,(u,v)=>{
  const X=(x+.026+u*(l-.052))/16,Y=(y+.026+(1-v)*(f-.052))/16;
  const q=[p[0]+(u-.5)*w*(back?-1:1),p[1]+(v-.5)*h,p[2]];
  m.v(vec(M,q),vec(M,[0,0,back?-1:1],0),X,Y,gain,code)
 })
}
function lightBox(m,p,w,h,t,k,id,M=I,both=false,code=35,gain=white){
 box(m,p,[w+.083,h+.079,t],ink,33,M);
 printFace(m,add(p,[0,0,t*.5+.007]),w,h,k,id,code,M,false,gain);
 if(both)printFace(m,add(p,[0,0,-t*.5-.007]),w,h,k,id,code,M,true,gain)
}
function highRise(id){
 const m=new MeshData(),R=rnd(5913+id*933),W=R(11.312,21.67),H=R(33,77);
 const wall=mul([.194,.249,.342],R(.671,1.31));
 box(m,[0,H*.5,0],[W,H,15.23],wall,30);
 for(let side of [-1,1])for(let j=0;j<floor(H/2.92);j++){
  let y=j*2.89+2.063;
  for(let i=0;i<7;i++){
   let x=(i-3)*W*.136;
   let c=R()<.373?R()<.5?[.526,.767,.918]:[1.,.736,.391]:[.043,.099,.17];
   box(m,[x,y,side*7.66],[W*.103,1.71,.124],mul(c,R(.438,.933)),51)
  }
 }
 for(let v of [-1,1])box(m,[v*(W*.49),H*.6,7.73],[.084,H*.78,.093],id%2?aqua:coralLight,46);
 box(m,[0,H+.187,0],[W*.79,.36,9.4],wall,31);
 mast(m,[.83,H,0],[.83,H+7.,0],.09,metalGrey(),33,7,.031);
 box(m,[.83,H+7,0],[.151,.212,.158],hot,55);
 return m.pack()
}
function metalGrey(){return [.449,.518,.551]}
function islandTram(id){
 const m=new MeshData(),green=id?[.053,.418,.387]:[.69,.114,.116],cream=[.926,.894,.747],chrome=[.431,.491,.513],glass=[.226,.322,.349];
 const B=(p,s,c,k=33)=>box(m,p,s,c,k);
 B([0,.493,0],[1.924,.433,8.11],ink,8);
 B([0,1.023,0],[2.04,.744,8.437],green,44);
 B([0,2.109,0],[1.884,1.711,8.235],glass,45);
 B([0,2.726,0],[2.083,.661,8.521],cream,44);
 B([0,3.736,0],[1.933,1.626,8.238],glass,45);
 B([0,4.369,0],[2.052,.516,8.41],green,44);
 B([0,4.657,0],[2.173,.143,8.629],cream,33);
 B([0,4.766,0],[1.68,.144,7.55],chrome);
 for(let side of [-1,1]){
  const x=side*.996;
  for(let z of [-2.068,2.068]){
   mast(m,[-.89,.349,z],[.89,.349,z],.328,ink,33,20);
   B([x,.648,z],[.173,.191,1.86],ink,33)
  }
  for(let y of [1.868,3.626]){
   for(let j=0;j<=10;j++){
    let z=-4.034+.807*j;
    B([x,y,z],[.085,1.29,.066],cream);
    if(j<10)B([x*.977,y+.327,z+.397],[.083,.031,.784],amber,42)
   }
   B([x,y+.287,0],[.088,.063,8.123],cream)
  }
  const M=transform([x,0,0],side*PI/2);
  lightBox(m,[0,2.718,.05],5.217,.636,.058,1,id?9:4,M,false,34,[.673,.692,.694]);
  for(let y of [1.88,3.591]){
   for(let j of [-.953,0,.953])B([j,y,side*4.141],[.077,1.242,.078],cream);
   B([0,y+.238,side*4.134],[1.973,.061,.091],cream)
  }
  for(let x of [-.859,.859]){
   B([x,2.641,side*4.119],[.145,4.166,.126],cream);
   B([x,1.17,side*4.253],[.088,.112,.041],side>0?amber:hot,55)
  }
  let head=[0,.975,side*4.347];
  ellipsoid(m,head,[.159,.159,.134],chrome,7);
  ellipsoid(m,mad(head,axisZ,.097*side),[.12,.12,.089],side>0?[1.,.945,.792]:hot,52);
  for(let j=0;j<3;j++)B([0,.176+.113*j,side*4.437],[2.019,.052,.231],ink,8);
  lightBox(m,zero,1.383,.521,.128,3,0,transform([0,4.288,side*4.23],side>0?0:PI),false,41);
  lightBox(m,zero,1.066,.424,.078,3,4,transform([0,2.69,side*4.274],side>0?0:PI),false,38)
 }
 tramDetail(m,green,cream,chrome);
 for(let x of [-.128,.128]){
  mast(m,[x,4.962,-1.364],[x,6.798,2.943],.034,chrome);
  mast(m,[x,4.821,-2.027],[x,4.963,-1.35],.062,chrome)
 }
 mast(m,[-.56,6.786,2.943],[.56,6.786,2.943],.061,iron);
 return m.pack()
}
function streetLamp(){
 let m=new MeshData(),metal=metalGrey();
 lathe(m,zero,[[-.321,.142],[.814,.122],[.916,.081],[6.639,.054],[6.84,.031]],metal,33,10);
 tube(m,[[0,6.25,0],[0,6.75,.058],[0,7.036,.33],[0,7.149,1.796]],[.067,.061,.057,.056],7,metal,7);
 box(m,[0,7.148,1.906],[.424,.165,1.041],metal,33);
 box(m,[0,7.04,1.91],[.376,.09,.857],[1.,.821,.473],52);
 return m.pack()
}
function paleRail(){
 let m=new MeshData(),metal=[.538,.582,.591];
 for(let j=0;j<6;j++){
  let x=-2.36+j*.942;
  mast(m,[x,0,0],[x,1.06,0],.041,metal,7,7);
  if(j<5)for(let i=0;i<4;i++){
   let a=x+.21+i*.171;
   box(m,[a,.564,0],[.027,.776,.026],metal,7)
  }
 }
 for(let y of [.221,.936,1.072])mast(m,[-2.37,y,0],[2.37,y,0],.035,metal,7,8);
 return m.pack()
}
function tramDetail(m,colour,cream,chrome){
 const brass=[.679,.522,.273],nickel=[.627,.669,.663],dark=[.068,.083,.091],amber=[.922,.465,.126];
 let B=(x,y,z,w,h,d,c,k=7)=>box(m,[x,y,z],[w,h,d],c,k);
 for(let side of [-1,1]){
  const x=side*1.051;
  for(let y of [.814,1.347,2.411,3.001,4.133,4.524])B(x,y,0,.037,.035,8.412,y===.814?brass:nickel,7);
  for(let j=0;j<=9;j++){
   let z=-3.632+j*.807;
   for(let y of [1.643,3.448]){
    B(x*.977,y+.329,z,.058,.024,.713,colour,44);
    B(x*.946,y+.19,z,.044,.06,.661,[.464,.271,.113],64);
    B(x*.987,y-.249,z,.056,.046,.765,nickel);
    if(j%3===1)B(x*.984,y+.041,z+.067,.033,.36,.468,[.135,.231,.281],68)
   }
   for(let y of [.779,1.217,4.209]){
    ellipsoid(m,[x*.993,y,z],[.019,.016,.016],nickel,7,I,7,4)
   }
   B(x*.996,.971,z-.331,.034,.414,.019,chrome,7)
  }
  for(let z of [-3.432,3.426]){
   B(x,.871,z,.081,.115,1.264,dark,8);
   for(let j=0;j<5;j++)B(x*1.041,.828+j*.02,z,.015,.008,1.213,chrome)
  }
  for(let y of [1.359,2.398,3.077,4.053]){
   B(0,y,side*4.18,1.992,.056,.077,nickel);
   for(let a of [-.61,.61])B(a,y+.064,side*4.189,.213,.034,.033,dark)
  }
  for(let a of [-.79,.79]){
   let p=[a,1.444,side*4.301],q=add(p,[a*.51,-.012,side*.167]);
   mast(m,p,q,.021,chrome,7,10);
   ellipsoid(m,q,[.119,.169,.043],dark,44,I,14,8);
   ellipsoid(m,mad(q,axisZ,side*.039),[.091,.141,.011],chrome,7,I,14,6);
   mast(m,[a,1.348,side*4.214],[a,2.348,side*4.216],.017,brass,7,10);
   mast(m,[a,.405,side*4.41],[a,.764,side*4.276],.028,dark,7,10);
   for(let i=0;i<4;i++)B(a*.864,.874+i*.051,4.263*side,.431,.023,.025,dark)
  }
  for(let y of [1.421,3.229]){
   beam(m,[-.41,y,side*4.21],[.272,y+.456,side*4.21],.025,.027,dark,7);
   beam(m,[.092,y+.187,side*4.228],[.538,y+.561,side*4.228],.047,.043,dark,7)
  }
  for(let z of [-3.392,-1.621,.083,1.808,3.582]){
   box(m,[side*.702,4.847,z],[.211,.162,1.041],dark,7);
   for(let l=0;l<6;l++)B(side*.702,4.931,z+(l-2.5)*.158,.245,.046,.023,nickel)
  }
  for(let z of [1.851,-1.851]){
   B(side*.988,.389,z,.16,.118,1.46,dark);
   for(let j=-2;j<=2;j++)B(side*1.044,.478,z+j*.26,.089,.094,.053,nickel)
  }
  // Characteristic multi-piece curved timber bumpers
  for(let y of [.18,.284,.388]){
   let path=[];
   for(let i=0;i<=10;i++){
    let t=i*.1*PI;
    path.push([1.039*cos(t),y,(4.36+.259*sin(t))*side])
   }
   tube(m,path,path.map(()=>.036),8,chrome,7)
  }
 }
}
return {MeshData,rnd,noise,lattice,unit,mix,add,sub,mad,mul,dot,cross,up,zero,white,transform,mm,tube,mast,hoop,lathe,box,beam,line,ellipsoid,decodeFile,grassClump,blossom,broadLeaf,twigs,
 dunePlants,coconut,seaGrass,sailboat,headlandTower,boatHouse,pierModel,coastalGull,
 fir,birch,berries,chalet,winterLight,winterWeeds,spruceTexture,
 highRise,islandTram,streetLamp,paleRail}
})();
