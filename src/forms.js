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
// Small offline RFC 1951 reader for car WebViews built before DecompressionStream.
// Limited to one of the game's known, size-bounded gzip members.
function n5UnpackScene(bytes){
  const fail=()=>{throw Error('场景压缩包损坏，请重新加载。');};
  if(bytes.byteLength<18||bytes[0]!==31||bytes[1]!==139||bytes[2]!==8||(bytes[3]&224))fail();
  let view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  let end=bytes.byteLength-8,n=view.getUint32(end+4,true),start=10;
  if(!n||n>96*1024*1024)fail();
  let flags=bytes[3];
  if(flags&4)start+=2+view.getUint16(start,true);
  for(let f of [8,16])if(flags&f){while(start<end&&bytes[start++]){}}
  if(flags&2)start+=2;
  if(start>=end)fail();
  let at=start*8,until=end*8;
  const out=new Uint8Array(n);let count=0;
  function look(width){
     let i=at>>>3;
     return ((bytes[i]|(bytes[i+1]<<8)|(bytes[i+2]<<16))>>>(at&7))&((1<<width)-1);
  }
  function take(width){const q=look(width);at+=width;if(at>until)fail();return q;}
  function tree(lengths){
    let hist=new Uint16Array(16),next=new Uint16Array(16),width=0;
    for(const v of lengths)if(v){if(v>15)fail();hist[v]++;width=Math.max(width,v);}
    const table=new Uint32Array(1<<width);
    let control=0;
    for(let i=1;i<=width;i++){
       control=(control+hist[i-1])<<1;
       if(control+hist[i]>1<<i)fail();
       next[i]=control;
    }
    for(let i=0;i<lengths.length;i++){
       const l=lengths[i];if(!l)continue;
       let code=next[l]++,index=0;
       for(let bit=0;bit<l;bit++){index=index*2+(code&1);code>>>=1;}
       for(let j=index;j<table.length;j+=1<<l)table[j]=l<<16|i;
    }
    return {table,width};
  }
  function symbol(t){
     const v=t.table[look(t.width)];
     if(!v)fail();
     at+=v>>>16;
     if(at>until)fail();
     return v&65535;
  }
  const runs=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
  const lengths=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
  let final=0,fixedD,fixedR;
  while(!final){
    final=take(1);
    let kind=take(2),lit,dist;
    if(!kind){
       at=(at+7)&~7;
       let m=take(16);
       if((m^take(16))!==65535||at+m*8>until||count+m>n)fail();
       out.set(bytes.subarray(at>>3,(at>>3)+m),count);
       at+=m*8;count+=m;continue;
    }
    if(kind===3)fail();
    if(kind===1){
       lit=fixedR||(fixedR=tree(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8)));
       dist=fixedD||(fixedD=tree(new Uint8Array(32).fill(5)));
    }else{
       let a=take(5)+257,b=take(5)+1,c=take(4)+4;
       if(a>286)fail();
       let lens=new Uint8Array(19),order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
       for(let i=0;i<c;i++)lens[order[i]]=take(3);
       let code=tree(lens),arr=[];
       while(arr.length<a+b){
          let s=symbol(code);
          if(s<16)arr.push(s);
          else{
             if(s===16&&!arr.length)fail();
             let v=s===16?arr[arr.length-1]:0,k=s===16?3+take(2):s===17?3+take(3):11+take(7);
             if(arr.length+k>a+b)fail();
             while(k--)arr.push(v);
          }
       }
       if(!arr[256])fail();
       lit=tree(arr.slice(0,a));dist=tree(arr.slice(a));
    }
    while(true){
        let id=symbol(lit);
        if(id<256){if(count>=n)fail();out[count++]=id;continue;}
        if(id===256)break;
        if(id>285)fail();
        id-=257;
        let k=runs[id]+take(id<8||id===28?0:(id>>2)-1);
        let d=symbol(dist);if(d>=30)fail();
        let offset=lengths[d]+take(d<4?0:(d>>1)-1);
        if(offset>count||count+k>n)fail();
        while(k--){out[count]=out[count-offset];count++;}
    }
  }
  if(count!==n||Math.ceil(at/8)!==end)fail();
  const crcTable=new Uint32Array(256);
  for(let j=0;j<256;j++){let v=j;for(let k=0;k<8;k++)v=(v&1)?(v>>>1)^0xedb88320:(v>>>1);crcTable[j]=v;}
  let crc=0xffffffff;
  for(let i=0;i<n;i++)crc=crcTable[(crc^out[i])&255]^(crc>>>8);
  if((~crc>>>0)!==view.getUint32(end,true))fail();
  return out;
}
async function n5Unpack(source){
 const bytes=source instanceof Uint8Array?source:new Uint8Array(source instanceof Blob?await source.arrayBuffer():source);
 if(typeof DecompressionStream!=='function')return n5UnpackScene(bytes);
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function carsFrom(pack){
 const [src,wheels]=await Promise.all([n5Unpack(bytes(pack.data)),wheelMeshes(pack)]);
 const cars=Array.from({length:6},(_,ix)=>{
  const rim=ix>2?wheels[ix%3]:null;
  const select=pack.parts.filter(s=>s.car===ix%3&&s.fine===(rim?1:0));
  const v=new Float32Array(select.reduce((n,p)=>n+p.n,rim?4*rim.n:0)*12);
  const i=new Uint32Array(select.reduce((n,p)=>n+p.count,rim?4*rim.count:0));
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
  if(form.ii>form.i.length||form.vi>form.v.length)throw Error("尺寸错误");
 }
 wheels.forEach((mesh,j)=>fitWheels(cars[j+3],pack.cars[j],mesh));
 if(at!==src.length||cars.some(f=>f.ii!==f.i.length||f.vi!==f.v.length))throw Error('模型数据不完整，请重新打开游戏。');
 return cars;
}
function bytes(b64){const s=atob(b64),dst=new Uint8Array(s.length);for(let i=0;i<s.length;i++)dst[i]=s.charCodeAt(i);return dst}
