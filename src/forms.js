// Local geometry toolkit. +Z is down the circuit, +Y is up.
const unit=a=>{let h=Math.hypot(...a)||1;return a.map(x=>x/h)};
const subV=(a,b)=>a.map((x,i)=>x-b[i]),crossV=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const colorCache=new Map(), WHITE=[1,1,1];
function rgb(c){
 if(typeof c!=='string')return c;
 if(!colorCache.has(c)){
  let h=c.startsWith('#')?c.slice(1):c;
  if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  let n=parseInt(h,16);colorCache.set(c,[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]);
 }
 return colorCache.get(c)
}
const shade=(c,v)=>rgb(c).map(n=>n*v);
function axes(yaw=0,pitch=0,roll=0){
 let a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll);
 return [[a*e-b*d*f,c*f,-b*e-a*d*f],[-a*f-b*d*e,c*e,b*f-a*d*e],[b*c,d,a*c]]
}
function tx(m,x,y,z,p){return [x+m[0][0]*p[0]+m[1][0]*p[1]+m[2][0]*p[2],y+m[0][1]*p[0]+m[1][1]*p[1]+m[2][1]*p[2],z+m[0][2]*p[0]+m[1][2]*p[1]+m[2][2]*p[2]]}
const dirs=[[0,1,2,3],[7,6,5,4],[4,5,1,0],[3,2,6,7],[0,3,7,4],[5,6,2,1]];
const identity=axes();
class Form{
 constructor(){this.v=[];this.i=[]}
 point(p,n,c,k=0,u=0,v=0){
  let m=this.v.length/12;
  this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],k,u,v);return m;
 }
 quad(p,c,k=0,uv,ns){
  let n=unit(crossV(subV(p[1],p[0]),subV(p[2],p[0])));
  const s=this.v.length/12,col=rgb(c);
  for(let j=0;j<p.length;j++){
   let t=uv?uv[j]:[j===1||j===2?1:0,j>1?1:0];
   this.point(p[j],ns?ns[j]:n,col,k,t[0],t[1]);
   if(j>1)this.i.push(s,s+j-1,s+j);
  }
  return this
 }
 box(x,y,z,w,h,l,c,k=0,rz=0,rx=0,ry=0){
  let m=rx||rz||ry?axes(ry,rx,rz):identity;
  let v=[];
  for(let j=0;j<8;j++)v.push(tx(m,x,y,z,[j%4===1||j%4===2?w/2:-w/2,j%4>=2?h/2:-h/2,j>=4?l/2:-l/2]));
  for(let face of dirs)this.quad(face.map(t=>v[t]),c,k);
  return this
 }
 // Four to six bevel strips around a tapered panel, with a solid front and back.
 panel(x,y,z,w,h,depth,r,c,k=0,ang=0){
  let outline=[];
  for(let t=0;t<4;t++)for(let j=0;j<=3;j++){
    let a=(t+j/3)*PI*.5;
    let xx=(t===0||t===3?1:-1)*(w*.5-r)+r*cos(a);
    let yy=(t<2?1:-1)*(h*.5-r)+r*sin(a);
    outline.push([x+cos(ang)*xx-sin(ang)*yy,y+sin(ang)*xx+cos(ang)*yy]);
  }
  let a=outline.map(([u,v])=>[u,v,z-depth*.5]),b=outline.map(([u,v])=>[u,v,z+depth*.5]);
  this.quad(a,c,k);this.quad(b,c,k);
  for(let i=0;i<a.length;i++){let j=(i+1)%a.length;this.quad([a[i],b[i],b[j],a[j]],c,k)}
  return this
 }
 beam(a,b,r1,r2,c,k=0,n=10,cap=true){
  const dir=unit(subV(b,a)),u=unit(crossV(dir,abs(dir[0])>.9?[0,1,0]:[1,0,0])),v=crossV(dir,u),p=[],q=[];
  for(let j=0;j<n;j++){
   const t=TAU*j/n,vec=u.map((val,d)=>val*cos(t)+v[d]*sin(t));
   p.push(a.map((val,d)=>val+r1*vec[d]));q.push(b.map((val,d)=>val+r2*vec[d]));
  }
  for(let i=0;i<n;i++){let j=(i+1)%n;this.quad([p[i],p[j],q[j],q[i]],c,k)}
  if(cap){this.quad(p,c,k);if(r2>0)this.quad(q,c,k)}
  return this
 }
 post(x,y,z,h,r,s,c,k=0,n=10){return this.beam([x,y,z],[x,y+h,z],r,s,c,k,n)}
 ball(x,y,z,w,h,l,c,k=0,n=10,m=6,faceted=false){
  const p=[],ns=[];
  for(let i=0;i<=m;i++){
   let row=[],norm=[],a=PI*(i/m-.5),b=sin(a),d=max(.00005,cos(a));
   for(let j=0;j<n;j++){
    let t=(j+(faceted&&i%2?.36:0))*TAU/n,e=cos(t)*d,f=sin(t)*d;
    row.push([x+w*e,y+h*b,z+l*f]);norm.push(unit([e/w,b/h,f/l]));
   }
   p.push(row);ns.push(norm)
  }
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
   let o=(j+1)%n;this.quad([p[i][j],p[i+1][j],p[i+1][o],p[i][o]],c,k,null,faceted?null:[ns[i][j],ns[i+1][j],ns[i+1][o],ns[i][o]]);
  }
  return this
 }
 hoop(x,y,z,r,b,c,k=0,n=24,yaw=0,pitch=0,arc=TAU,a0=0,ry=r){
  const m=axes(yaw,pitch),p=[];
  for(let j=0;j<=n;j++){
   let t=j/n*arc+a0,row=[];
   for(let i=0;i<6;i++){
    let a=i*TAU/6;
    row.push(tx(m,x,y,z,[(r+b*cos(a))*cos(t),(ry+b*cos(a))*sin(t),b*sin(a)]));
   }
   if(j)for(let i=0;i<6;i++)this.quad([p[i],p[(i+1)%6],row[(i+1)%6],row[i]],c,k);
   p.splice(0,6,...row)
  }
  return this
 }
 add(shape,x=0,y=0,z=0,scale=1,ry=0,rx=0,rz=0){
  const m=axes(ry,rx,rz),start=this.v.length/12;
  const v=shape.v;
  for(let i=0;i<v.length;i+=12){
   let p=tx(m,x,y,z,[v[i]*scale,v[i+1]*scale,v[i+2]*scale]),n=tx(m,0,0,0,v.slice(i+3,i+6));
   this.v.push(...p,...n,...v.slice(i+6,i+12));
  }
  for(let i of shape.i)this.i.push(i+start);
  return this
 }
}
// Unpack only the three cars' runtime exteriors from the previous model library.
async function carsFrom(pack){
 let compressed=bytes(pack.data);
 if(typeof DecompressionStream==='undefined')throw Error('当前浏览器缺少解压支持，请用新版 Chrome 或 Edge 打开。');
 const src=new Uint8Array(await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 const cars=Array.from({length:6},(_,ix)=>{
  const select=pack.parts.filter(s=>s.car===ix%3&&(s.fine===(ix>2?1:0)||s.node==='wheel'));
  const v=new Float32Array(select.reduce((n,p)=>n+p.n*12,0)),i=new Uint32Array(select.reduce((n,p)=>n+p.count,0));
  return {v,i,vi:0,ii:0}
 });
 let at=0;
 for(const s of pack.parts){
  let {n,count,w,lo,car,node}=s,form=cars[car+3*s.fine],offset=form.vi/12;
  let raw=new Uint8Array(16*n),signed=new Int8Array(raw.buffer),xyz=new Uint16Array(raw.buffer);
  for(let j=0;j<16;j++)for(let i=j;i<n*16;i+=16)raw[i]=src[at++];
  for(let j=0;j<n;j++){
   let t=j*8,b=t*2;
   for(let i=0;i<3;i++)if(j)xyz[i+t]+=xyz[i+t-8];
   let h=raw[b+11],ao=raw[b+15]/255,isWheel=node==='wheel';
   let u=ao,v=isWheel?1:0;
   if(h>=26){u=raw[b+6]/255;v=raw[b+7]/255;if(!s.fine){let x=lo[0]+xyz[t]*w[0]/65535,y=lo[1]+xyz[t+1]*w[1]/65535,z=lo[2]+xyz[t+2]*w[2]/65535;u=.5+(z>0?1:-1)*x/.50;v=.5-(y-(z>0?[.51,.645,.55]:[.94,1.025,.83])[car])/.147}}
   form.v.set([-(lo[0]+xyz[t]*w[0]/65535),lo[1]+xyz[t+1]*w[1]/65535,lo[2]+xyz[t+2]*w[2]/65535,
    -signed[b+12]/127,signed[b+13]/127,signed[b+14]/127,raw[b+8]/255,raw[b+9]/255,raw[b+10]/255,
    isWheel&&h===1?106:100+h,u,v],form.vi);form.vi+=12;
  }
  const step=n<65535?2:4,ib=new Uint8Array(count*step);
  for(let j=0;j<step;j++)for(let i=j;i<ib.length;i+=step)ib[i]=src[at++];
  const ix=step===2?new Uint16Array(ib.buffer):new Uint32Array(ib.buffer);
  for(let j=0;j<count;j++){if(j)ix[j]+=ix[j-1];form.i[form.ii++]=ix[j]+offset}
  if(node==='wheel'){
   const fine=cars[car+3];let vo=fine.vi/12;
   fine.v.set(form.v.subarray(offset*12,form.vi),fine.vi);fine.vi+=12*n;
   for(let j=0;j<count;j++)fine.i[fine.ii++]=ix[j]+vo;
  }
  if(form.ii>form.i.length||form.vi>form.v.length)throw Error("尺寸错误");
 }
 if(at!==src.length)throw Error('模型数据不完整，请重新打开游戏。');
 return cars;
}
function bytes(b64){const s=atob(b64),dst=new Uint8Array(s.length);for(let i=0;i<s.length;i++)dst[i]=s.charCodeAt(i);return dst}
