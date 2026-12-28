// A fixed representative seed illustrates each technique in the index.
// It never consumes the event stream of the next attempt.
function drawSigils(root){
 for(const out of root.querySelectorAll('canvas[data-technique]')){
  const i=+out.dataset.technique,group=floor(i/10);
  const trial=createTrial(i,731126),step=trial.steps[0];
  const b=out.getContext('2d');
  b.setTransform(1.46,0,0,1.46,80,80);b.lineJoin=b.lineCap='round';
  const accent=groupTints[group],gold='#ffdf4d',ice='#6afaff',white='#f8ffff';
  const ball=(x,y,k,tint=accent)=>Medals.lens(b,x,y,k,tint);
  const chip=(x,y,k,code)=>Medals.token(b,x,y,k,code);
  const box=(x,y,k,live=false)=>Medals.bezelAt(b,x,y,k,live?'on':'gem',accent);
  const arrow=(x,y,a,length,color=white)=>Medals.bolt(b,x,y,a,length,color);
  const path=(pts,ink,weight)=>{
   b.strokeStyle=ink;b.lineWidth=weight;b.beginPath();
   pts.forEach(([x,y],k)=>b[k?'lineTo':'moveTo'](x,y));b.stroke()
  };
  const glyph=(txt,x=0,y=2,s=43,c=white)=>{
   b.font='900 '+s+'px Arial,"Microsoft YaHei UI",sans-serif';b.textAlign='center';b.textBaseline='middle';b.fillStyle=c;b.fillText(txt,x,y,71)
  };
  const arc=(r,a,z,c,w)=>{
   b.beginPath();b.arc(0,0,r,a,z);b.lineWidth=w;b.strokeStyle=c;b.stroke()
  };
  const trail=(p,c=accent,w=6)=>{path(p,'#06111b',w+5);path(p,c,w);path(p,'#efffffca',w*.21)};
  const matrix=codes=>{
   for(let j=0;j<4;j++)chip(j%2?20:-20,j<2?-20:20,22,codes[j])
  };
  const plot=(nodes,col=accent,dual=false)=>{
   let ax=nodes.map(p=>p.x),ay=nodes.map(p=>p.y);
   const dx=(max(...ax)+min(...ax))*.5,dy=(max(...ay)+min(...ay))*.5;
   const sx=min(.32,68/max(36,max(...ax)-min(...ax))),sy=min(.42,62/max(36,max(...ay)-min(...ay)));
   const pts=nodes.map(p=>[(p.x-dx)*sx,(p.y-dy)*sy]);
   trail(pts,col,dual?5:7.1);
   if(!dual){ball(...pts.at(-1),10.92,ice);ball(...pts[0],13,gold)}
  };
  const id=i+1;
  if([5,8,15,18,83,84,85,89,90,100].includes(id)){
   box(0,0,43);
   if([8,100,84,90].includes(id))matrix(id===8?'◆＋▲■':id===100?'★■◆●':id===84?'■◆◆■':'●★●★');
   else chip(0,0,34,({5:'＋',15:'★',18:'×',83:'★',85:'▲',89:'×'})[id]);
  }else if(group===0||group===8){
   box(0,0,43,id===6);
   if(id===6)ball(0,0,23,ice);
   else glyph(({1:'1',2:'↓',3:'⇄',4:'3',7:'×3',9:'左右',10:'回',81:'?',82:'↶',86:'0_',87:'4+2',88:'•••'})[id]||'?',0,2,id===9?29:44);
  }else if(group===1){
   const p=step.nodes[0];
   let curve=[];
   for(let j=0;j<18;j++)curve.push(trialNode(p,j*.091));
   plot(curve);if(id===13)chip(0,0,22,'★')
  }else if(step.kind==='trace'){
   plot(step.path)
  }else if(step.kind==='swipe'){
   const arr=step.angles,n=min(arr.length,3);
   for(let k=0;k<n;k++){
    let u=k-(n-1)*.5;
    arrow(u*(n===3?26:39),u*22,arr[k],n===3?32:39,k===0?gold:white)
   }
  }else if(step.kind==='drag'){
   if(id===45)Medals.hazard(b,0,0,43);
   else{
    const p=step.jobs[0],side=(p.a.x<p.b.x?1:-1),bias=(p.a.y<p.b.y?1:-1);
    const a=[-27*side,-19*bias],z=[26*side,21*bias];
    const pts=p.via?[a,[-29*side,23*bias],z]:[a,z];
    trail(pts,white,4);ball(...a,20,gold);Medals.bezelAt(b,...z,22,'hole',ice);
    if(!p.via)arrow(0,0,Math.atan2(40*bias,53*side),19,white)
   }
  }else if(step.kind==='time'){
   if(step.style==='signal'){ball(-31,0,17,'#ff4152');ball(0,0,17,gold);ball(31,0,17,'#00ef7d')}
   else if(step.style==='bar'){trail([[-41,0],[42,0]],white,12);path([[16,0],[39,0]],accent,11);trail([[17,-23],[17,23]],gold,10)}
   else if(step.style==='merge'){ball(-17,0,27,gold);ball(17,0,27,ice)}
   else if(step.style==='dial'){Medals.tach(b,0,0,46);arc(36,-1.47,-.39,accent,8);trail([[0,0],[24,-28]],gold,6);ball(0,0,11)}
   else{arc(39,.1,TAU,accent,6);box(0,0,24,step.onUp);glyph(step.onUp?'松':step.style==='grow'?'↑':step.spots.length>1?'3':'点',0,1,24,step.onUp?'#15283a':white)}
  }else if(step.kind==='hold'){
   box(0,0,32,true);
   arc(43,-1.56,1.078+(i%7)*.465,accent,6);glyph(step.band?'松':step.point.move?'跟':'按',0,1,29,'#142339')
  }else if(step.kind==='duo'||id===76){
   if(id===71||id===76||id===79){ball(-21,9,26,gold);ball(21,-9,26,'#7ed7ff')}
   else{
    for(let j=0;j<2;j++){
     let pts=step.paths[j],ax=pts[0],az=pts.at(-1),t=j?ice:gold;
     let a=Math.atan2(az.y-ax.y,az.x-ax.x),x=(j?1:-1)*19;
     box(x,x,24);if(pts.length>1)arrow(x,x,a,25,t);else ball(x,x,16,t)
    }
   }
  }else{box(0,0,42);chip(0,0,31,'◆')}
  if(group===9){
   for(let k=0;k<trial.steps.length;k++)ball((k-(trial.steps.length-1)*.5)*17,39,7.6,k?accent:gold)
  }
 }
}
