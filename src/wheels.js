// One high-detail wheel per car. The two sides are related by a half-turn
// about Y. Only the calipers stay fixed to the chassis when the car rolls.
async function wheelMeshes(pack){
 const raw=await n5Unpack(bytes(pack.wheels));
 const data=new DataView(raw.buffer,raw.byteOffset,raw.length);
 if(data.getUint32(0)!==0x52494d31)throw Error('轮组版本错误');
 let at=4;
 const wheels=pack.cars.map(()=>{
  const n=data.getUint32(at,true),count=data.getUint32(at+4,true);
  const x=data.getFloat32(at+8,true),half=data.getFloat32(at+12,true),rear=data.getFloat32(at+16,true);
  at+=20;
  if(!n||n>65535||count%3||at+n*13+count*2>raw.length||!(half>0))throw Error('轮组数据不完整');
  const table=new Uint8Array(n*13),idx=new Uint16Array(count);
  for(let k=0;k<13;k++)for(let i=k;i<table.length;i+=13)table[i]=raw[at++];
  for(let i=0,last=0;i<count;i++){
   last=(last+raw[at+i]+256*raw[at+count+i])&65535;
   if(last>=n)throw Error('轮组索引错误');
   idx[i]=last;
  }
  at+=2*count;
  return {n,count,x,half,rear,idx,table:new DataView(table.buffer)}
 });
 if(at!==raw.length)throw Error('轮组数据长度错误');
 return wheels
}

function fitWheels(form,car,mesh){
 const {v,i}=form,{n,count,x,half,rear,idx,table}=mesh;
 for(const side of [-1,1])for(const back of [0,1]){
  const center=x+back*rear,z=car.front-back*car.axle,offset=form.vi/12;
  for(let j=0;j<n;j++){
   const a=j*13,b=form.vi,m=table.getUint8(a+12);
   const dx=table.getInt16(a,true)/100000,dy=table.getInt16(a+2,true)/75000,dz=table.getInt16(a+4,true)/75000;
   const fixed=m===157,dir=fixed?1:side;
   v[b]=side*(center+dx);v[b+1]=car.rad+dy;v[b+2]=z+dz*dir;
   v[b+3]=side*table.getInt16(a+6,true)/32767;v[b+4]=table.getInt16(a+8,true)/32767;v[b+5]=dir*table.getInt16(a+10,true)/32767;
   // Rest coordinates for the brushed disc, tyre sidewall and shoulder grooves.
   v[b+6]=dx/half;v[b+7]=dy/car.rad;v[b+8]=dz/car.rad;
   v[b+9]=m;v[b+10]=1;v[b+11]=fixed?0:1;
   form.vi+=12;
  }
  for(let j=0;j<count;j++)i[form.ii++]=idx[j]+offset;
 }
}
