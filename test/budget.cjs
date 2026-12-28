// Per-actor draw budget, including the auxiliary passes. No build-time dependency.
const run=require('./browser.cjs');
run(async p=>{
 const info=await p.evaluate(()=>{
  DEV.freeze();
  const g=DEV.gl,q={};
  for(let [k,s] of Object.entries(g.shapes)){
   let fn=s.upload;
   s.upload=function(...args){const n=this.count/3;q[k]=[n,this.n,...this.counts.map(c=>c*n)];fn.apply(this,args)}
  }
  const lines=[];
  for(let quality of [0,1,2])for(let j=0;j<4;j++){
   DEV.home();DEV.config({map:j,quality,solo:true,seat:0,audio:false});DEV.scene(j,[33,33],[2,1]);
   for(let boss of [false,true]){
    for(let k in q)delete q[k];
    if(boss){DEV.duel(j,1,7);DEV.tick(1.383)}else DEV.paint();
    const a=Object.entries(q).sort((a,b)=>b[1][2]-a[1][2]).slice(0,10);
    const traces=Object.values(q).reduce((res,ns)=>res+ns[2],0);
    const t=g.totals;
    lines.push([quality,j,boss?'boss':'run',...[t.visible,t.mirror,t.dome,t.shadow].map(n=>Math.round(n/1000)),a.map(([k,ns])=>k+' x'+ns[1]+'='+Math.round(ns[2]/1000)).join(' ')])
   }
  }
  return lines
 });
 for(let [q,j,b,v,m,d,s,line] of info)console.log(q,j,b,v,m,d,s,line)
},{browser:{viewport:{width:1440,height:810}}}).catch(e=>{console.error(e);process.exitCode=1})
