// Local surface modeling. Coordinates are metres with up on Y.
// Surfaces use shared indices. The seam normal is calculated across the seam.
const Studio=(()=>{
 const {add,sub,mad,mul,cross,dot,rnd,noise}=ScenicLibrary;
 const mixv=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
 const len=a=>Math.hypot(...a);
 function grid(f,w,h,pos,shade,k,loop=true,reverse=false){
  const o=f.v.length/12,cols=w+1,pts=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)pts.push(pos(i/w,j/h,i,j));
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   let d=j*cols+i,a=pts[d],x=pts[i===0?(loop?d+w-1:d):d-1],y=pts[i===w?(loop?d-w+1:d):d+1];
   let s=sub(y,x);
   if(len(s)<.000001){let d1=d+(j===h?-cols:cols);s=sub(pts[d1+(i===w?1-w:1)],pts[d1-(i===0?1-w:1)])}
   const b=sub(pts[d+(j===h?0:cols)],pts[d-(j===0?0:cols)]);
   let n=unit(reverse?cross(b,s):cross(s,b));
   let color=typeof shade==='function'?shade(i/w,j/h,a,n,i,j):shade;
   f.point(a,n,rgb(color),k,i/w,j/h);
   if(i&&j){
    let p=d+o;
    if(reverse)f.i.push(p-cols-1,p-1,p,p-cols-1,p,p-cols);
    else f.i.push(p-cols-1,p-cols,p,p-cols-1,p,p-1)
   }
  }
  return f
 }
 function wave(ps,v){
  const t=clamp(v)*(ps.length-1),i=min(ps.length-2,floor(t)),s=t-i;
  const a=ps[max(0,i-1)],b=ps[i],c=ps[i+1],d=ps[min(ps.length-1,i+2)];
  return b.map((x,j)=>x+.5*s*(c[j]-a[j]+s*(2*a[j]-5*x+4*c[j]-d[j]+s*(3*x-3*c[j]+d[j]-a[j]))))
 }
 function tube(f,knots,c,k=0,around=18,steps=0,opts={}){
  let entries=knots.map(v=>v.length===4?[...v,v[3]]:v);
  const rings=steps||max(6,3*(entries.length-1));
  const bands=[];let ref=opts.ref||[0,0,1];
  for(let i=0;i<=rings;i++){
   let t=i/rings,p=wave(entries,t);
   let dir=unit(sub(wave(entries,t+.0001).slice(0,3),wave(entries,t-.0001).slice(0,3)));
   if(abs(dot(dir,ref))>.997)ref=abs(dir[1])<.81?[0,1,0]:[1,0,0];
   let a=unit(cross(dir,ref)),b=unit(cross(a,dir));ref=b;
   bands.push([p.slice(0,3),mul(a,max(.00017,p[3])),mul(b,max(.00017,p[4]))])
  }
  return grid(f,around,rings,(u,t,i,j)=>{
   let [a,b,d]=bands[j],ang=TAU*u+t*(opts.spin||0),m=opts.flute?opts.flute(ang,t):1;
   return mad(mad(a,b,m*cos(ang)),d,m*sin(ang))
  },c,k,true,true)
 }
 function ell(f,x,y,z,w,h,d,c,k=0,n=28,m=18,modify=null,yaw=0,rx=0,rz=0){
  const r=axes(yaw,rx,rz);
  return grid(f,n,m,(u,v)=>{
   let t=(v-.5)*3.14149,a=u*TAU,co=cos(t),p=[cos(a)*co,sin(t),sin(a)*co];
   if(modify)p=modify(...p,u,v,a,t);
   return tx(r,x,y,z,[p[0]*w,p[1]*h,p[2]*d])
  },c,k,true,true)
 }
 function ring(f,x,y,z,r,s,c,k=0,n=52,m=10,tilt=0,yaw=0,roll=0,r2=r,span=TAU,begin=0){
  let mat=axes(yaw,tilt,roll);
  return grid(f,n,m,(u,v)=>{
   let a=begin+u*span,b=TAU*v;
   return tx(mat,x,y,z,[(r+s*cos(b))*cos(a),(r2+s*cos(b))*sin(a),s*sin(b)])
  },c,k,abs(span-TAU)<.0001)
 }
 function lathe(f,x,y,z,points,col,k=0,n=32){
  let last;
  for(let a of points){
   if(last){
    let [h,r]=last,[h1,r1,c=col,t=k]=a;
    grid(f,n,1,(u,v)=>[x+cos(TAU*u)*max(.0001,lerp(r,r1,v)),y+lerp(h,h1,v),z+sin(TAU*u)*max(.0001,lerp(r,r1,v))],c,t,true,true)
   }
   last=a
  }
  return f
 }
 function slab(f,loop,z,d,col,k=2,round=.12){
  // Counter-beveled polygon, front faces toward -Z. Third coordinates
  // vary the relief along the outline, giving each panel a sculpted crown.
  let o=[0,0,0];for(let v of loop)for(let j=0;j<3;j++)o[j]+=(v[j]||0)/loop.length;
  let layer=(sz,h)=>loop.map(v=>[lerp(o[0],v[0],sz),lerp(o[1],v[1],sz),z+h+lerp(o[2],v[2]||0,sz)]);
  let a=layer(1-round,d),b=layer(1,.72*d),c=layer(1,.34*d),e=layer(1-round,0);
  const tone=rgb(col);
  for(let j=0;j<loop.length;j++){
   let i=(j+1)%loop.length;
   f.quad([a[j],a[i],b[i],b[j]],tone,k).quad([b[j],b[i],c[i],c[j]],tone,k).quad([c[j],c[i],e[i],e[j]],tone,k);
   f.quad([e[i],e[j],[o[0],o[1],z+o[2]-.031*d]],tone,k);
  }
  f.quad(a,tone,k);return f
 }
 function adapt(m,forced=0){
  let a=m.a,v=new Float32Array(a.length),raw=forced===80||forced===81||forced===82;
  for(let j=0;j<a.length;j+=12){
   v[j]=a[j];v[j+1]=a[j+1];v[j+2]=a[j+2];v[j+3]=a[j+3];v[j+4]=a[j+4];v[j+5]=a[j+5];
   let ao=.714+.284*a[j+8];
   v[j+6]=raw?ao:a[j+8];v[j+7]=raw?ao:a[j+9];v[j+8]=raw?ao:a[j+10];
   v[j+9]=forced||(20+a[j+11]);v[j+10]=a[j+6];v[j+11]=a[j+7]
  }
  return {v,i:m.i}
 }
 return {grid,wave,tube,ell,ring,lathe,slab,adapt,add,sub,mad,mul,cross,dot,rnd,noise,mixv}
})();
