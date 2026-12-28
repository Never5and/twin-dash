// Distant scenery retains its source mesh silhouettes, shadow projections
// and animation streams. Additional VAOs reuse the close instance buffer.
function meshLevels(g){
 const gl=g.gl;
 function bind(name,low,limits){
  const src=g.shapes[name],detail=g.shapes[low];
  if(!src||!detail)throw Error('Missing mesh for '+name+' / '+low);
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,detail.bo);
  let offset=0;
  for(let [k,n]of [[0,3],[1,3],[2,3],[3,1],[4,2]]){
   gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,n,gl.FLOAT,false,48,offset*4);offset+=n
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,detail.io);
  gl.bindBuffer(gl.ARRAY_BUFFER,src.dynamic);
  for(let j=0;j<4;j++){
   gl.enableVertexAttribArray(5+j);gl.vertexAttribPointer(5+j,4,gl.FLOAT,false,64,j*16);gl.vertexAttribDivisor(5+j,1);
  }
  gl.bindVertexArray(null);src.detail=detail;src.limits=limits;
  src.aux={vao,count:detail.count,idx:detail.idx}
 }
 for(let i=0;i<3;i++){
  bind('car'+(i+3),'car'+i,null);
  bind('palm'+i,'fronds'+i,[5,22,64]);
  bind('spruce'+i,'fir'+i,[5,21,68]);
  bind('maple'+i,'ridge'+i,[11,29,45])
 }
 for(let i of [0,2,3,4])bind('rock'+i,'scree'+i,[5,18,29]);
 bind('paperLamp','smallLamp',[4,12,22]);
 bind('shrub2','copse',[2,14,47]);
 bind('fern0','fern2',[6,16,36]);
 bind('temple','distantTemple',[16,44,86]);
 bind('alpineHouse','lodge',[18,49,89]);
 bind('snowLantern','smallWinter',[8,19,41]);
 bind('birch','bare',[8,23,49]);
 bind('pier','dock',[6,20,51]);
 bind('berries','currant',[3,13,34]);
 bind('beacon','lighttower',[18,38,61]);
 bind('express','local',[10,29,55])
}
// Simplify rigid objects on a regular local grid. Keep the source material
// seams and averaged normals. A single vertex can serve several distant faces.
function clusterSurface(f,size){
 const src=f.v,faces=f.i,dict=new Map(),v=[],i=[],n=new Uint32Array(src.length/12),id=new Uint32Array(n.length);
 for(let j=0,l=0;j<src.length;j+=12,l++){
  const x=Math.round(src[j]/size),y=Math.round(src[j+1]/size),z=Math.round(src[j+2]/size);
  const k=((src[j+9]*2048+x)*2048+y)*2048+z;
  let dest=dict.get(k);
  if(dest===undefined){
   dest=v.length/12;dict.set(k,dest);
   for(let a=0;a<12;a++)v.push(src[j+a])
  }else{
   let b=dest*12;
   for(let a=0;a<9;a++)v[b+a]+=src[j+a]
  }
  n[dest]++;id[l]=dest
 }
 for(let j=0,k=0;j<v.length;j+=12,k++){
  let a=1/n[k];
  for(let l=0;l<9;l++)v[j+l]*=a;
  let d=Math.hypot(v[j+3],v[j+4],v[j+5]);
  if(d<.005)v[j+4]=1;
  else for(let l=3;l<=5;l++)v[j+l]/=d
 }
 const seen=new Set(),lim=v.length/12;
 for(let j=0;j<faces.length;j+=3){
  let a=id[faces[j]],b=id[faces[j+1]],c=id[faces[j+2]];
  if(a===b||a===c||b===c)continue;
  let lo=min(a,b,c),hi=max(a,b,c),key=(lo*lim+(a+b+c-hi-lo))*lim+hi;
  if(seen.has(key))continue;
  seen.add(key);i.push(a,b,c)
 }
 return {v,i}
}
// Simplify a leaf scan per connected branch. Keep intact transparent patches
// instead of collapsing the UVs at the edges of the leaves.
function thinBranches(f){
 const n=f.v.length/12,idx=f.i,roots=Uint32Array.from({length:n},(_,i)=>i);
 function find(x){while(roots[x]!==x){roots[x]=roots[roots[x]];x=roots[x]}return x}
 for(let j=0;j<idx.length;j+=3){
  const a=find(idx[j]);roots[find(idx[j+1])]=a;roots[find(idx[j+2])]=a
 }
 const weights=new Uint32Array(n);
 for(let j=0;j<idx.length;j+=3)weights[find(idx[j])]++;
 const i=[];
 for(let j=0;j<idx.length;j+=3){
  const root=find(idx[j]);
  if(hash(root*179+94)<(weights[root]>183?.323:.212))i.push(idx[j],idx[j+1],idx[j+2])
 }
 return {v:f.v,i:i.length>=361?i:idx}
}
const DISTANT={
 temple:['distantTemple',.266],alpineHouse:['lodge',.217],snowLantern:['smallWinter',.138],
 birch:['bare',.233],pier:['dock',.228],berries:['currant',.081],
 beacon:['lighttower',.201],express:['local',.214]
};
function reducedObject(g,name,f,flags){
 if(name==='shrub2')g.register('copse',thinBranches(f),flags);
 else if(DISTANT[name]){
  const [k,width]=DISTANT[name];
  g.register(k,clusterSurface(f,width),flags)
 }
}
