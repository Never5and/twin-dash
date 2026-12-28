// Tactile metal bezels and cut enamel. Cached, resolution independent.
// The same silhouette and palette are used in the cue and the touch surface.
const Medals=(()=>{
 const cache=new Map(),gems={
  '◆':['#38e9ff','#0075c8','#002f73','菱形'],
  '●':['#ff78e1','#ce279a','#790058','圆形'],
  '▲':['#ff9064','#f44222','#992818','三角'],
  '■':['#ae9aff','#7057ed','#3515a5','方形'],
  '★':['#ffe67a','#ffad08','#a34307','星形'],
  '＋':['#75ffbf','#07bc85','#007053','加号'],
  '×':['#ff8071','#f32243','#8b0825','叉号']
 };
 function sprite(key,draw){
  if(cache.has(key))return cache.get(key);
  const sheet=document.createElement('canvas');sheet.width=sheet.height=384;
  const b=sheet.getContext('2d');b.setTransform(1.5,0,0,1.5,192,192);
  b.lineCap=b.lineJoin='round';b.imageSmoothingQuality='high';
  const paint=(g,cs)=>{cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g};
  const grad=(x,y,w,h,...colors)=>paint(b.createLinearGradient(x,y,w,h),colors);
  const rad=(x,y,r,...colors)=>paint(b.createRadialGradient(x,y,0,x,y,r),colors);
  const path=(points,fill,line,lw=1)=>{
   b.beginPath();points.forEach(([x,y],i)=>b[i?'lineTo':'moveTo'](x,y));b.closePath();
   if(fill){b.fillStyle=fill;b.fill()}if(line){b.strokeStyle=line;b.lineWidth=lw;b.stroke()}
  };
  const arc=(r,fill,line,lw=1,start=0,len=TAU)=>{
   b.beginPath();b.arc(0,0,r,start,start+len);
   if(fill){b.fillStyle=fill;b.fill()}if(line){b.strokeStyle=line;b.lineWidth=lw;b.stroke()}
  };
  draw(b,grad,rad,path,arc);cache.set(key,sheet);return sheet
 }
 function image(ctx,cn,x,y,R){ctx.drawImage(cn,x-1.28*R,y-1.28*R,2.56*R,2.56*R)}
 function bezel(state,tone){
  return sprite('case'+state+tone,(b,grad,rad,path,arc)=>{
   let active=state==='on',lock=state==='ok',open=state==='hole',stone=state==='gem',t=lock?'#56ffe3':tone;
   const chrome=grad(-33,-98,45,105,'#fbffff','#9eb1c5','#374760','#fcffff','#a1b3be','#253853','#e0f4ff');
   const dark=grad(-50,-95,43,102,'#223a52','#121722','#050914','#49607e','#101a2a');
   b.shadowColor='#020614d9';b.shadowBlur=12;b.shadowOffsetY=8;arc(102.5,'#061221d9','#050b15dd',5);b.shadowColor='transparent';b.shadowOffsetY=0;
   arc(99,chrome,'#e4f4ff',1.5);arc(93,dark,'#162039',2);
   for(let j=0;j<4;j++){
    const a=j*PI/2;
    arc(88.5,null,'#020916',9,a+.089,1.39);
    arc(88.5,null,active||lock||open?t:'#bcdffa',4.3,a+.107,1.36);
    arc(88.5,null,'#ffffffbd',1.7,a+.129,.913);
    b.save();b.rotate(a);path([[95,0],[90,-5],[84,0],[90,5]],t);b.restore()
   }
   arc(81.5,open?'#061021':dark,chrome,2);
   if(open){arc(76,'#122638','#030c19',4);arc(68,'#061021',t,2.3);arc(54,null,t+'64',1.6);return}
   const face=active?grad(-22,-78,27,76,'#fffce2',t,t,t,'#0000003f'):lock?rad(0,-50,139,'#17595c','#083030','#062c35'):rad(-15,-68,134,stone?'#304760':'#395575','#111e34','#040b17');
   if(active)arc(76,t);
   arc(76,face,active?'#fff6db':'#071320',3);
   b.save();b.beginPath();b.arc(0,0,74,0,TAU);b.clip();
   for(let j=-165;j<165;j+=5)path([[j,85],[j+108,-85],[j+109,-85],[j+1,85]],'#fffcf90a');
   b.beginPath();b.moveTo(-90,-1);b.bezierCurveTo(-28,-40,32,-10,90,-43);b.lineTo(90,-90);b.lineTo(-90,-90);b.closePath();
   b.fillStyle=grad(0,-76,0,-8,'#ffffff48','#ffffff04');b.fill();b.restore();
   for(let k=0;k<48;k++){
    const a=k*PI/24;
    arc(k%4===0?69:70,null,active?'#26170259':'#cbf2ff52',k%4===0?6:3,a-.008,.016)
   }
   arc(75,null,'#ffffff88',1.9,3.55,1.98);
  })
 }
 function seal(code){
  return sprite('crystal'+code,(b,grad,rad,path,arc)=>{
   const [light,mid,deep]=gems[code],sun='#fbfffc';
   if(code==='●'){
    arc(87,grad(-39,-65,36,74,sun,light,deep,light),sun,3);
    arc(79,rad(-24,-44,125,'#fffaff',light,mid,deep,light),'#fff4faaf',2);
    arc(66,null,'#fff0ffae',5,.2,1.61);arc(57,null,'#ffddff95',2,.48,1.93);
    b.beginPath();b.ellipse(-23,-42,33,17,-.42,0,TAU);b.fillStyle='#fff8';b.fill();return
   }
   let pts=[],n=code==='★'?10:code==='▲'?3:4;
   if(code==='＋'||code==='×'){
    pts=[[-31,-91],[31,-91],[31,-31],[91,-31],[91,31],[31,31],[31,91],[-31,91],[-31,31],[-91,31],[-91,-31],[-31,-31]];
    if(code==='×')b.rotate(PI*.25)
   }else for(let i=0;i<n;i++){
    const a=i*TAU/n-PI*.5+(code==='■'?PI*.25:0),r=code==='★'?(i%2?46:106):code==='▲'?106:code==='■'?98:103;
    pts.push([cos(a)*r,sin(a)*r+(code==='▲'?15:code==='★'?7:0)])
   }
   const sx=(p,k)=>p.map(v=>v*k);
   const edge=grad(-26,-94,44,79,sun,light,mid,deep,light);
   b.save();b.shadowColor=mid;b.shadowBlur=21;
   path(pts,edge,'#061224',10);b.restore();
   path(pts,edge,'#faffff',4);
   const inner=pts.map(p=>sx(p,.70));
   for(let j=0;j<pts.length;j++){
    const k=(j+1)%pts.length,A=pts[j],B=pts[k],f=inner[j],g=inner[k];
    let l=(A[0]+B[0]+A[1]*1.7+B[1]*1.7)*.0032;
    path([A,B,g],l<-.18?'#fff8':l>.30?'#03021949':'#e3ffff18');
    path([f,A,g],l<.12?'#ebffff56':'#08073552');
    path([f,g,[0,0]],j%2?'#00133b2a':'#f5fffc33')
   }
   path(inner,grad(-45,-69,33,65,light+'c6',mid+'50',light+'81'),'#ffffffe0',1.8);
   b.save();b.clip();
   path([[-106,-97],[109,-94],[104,-44],[-97,22]],'#ffffff39');
   b.restore();path(pts,null,sun,2);
  })
 }
 function token(ctx,x,y,r,code){image(ctx,seal(code),x,y,r)}
 function bezelAt(ctx,x,y,r,state,col){image(ctx,bezel(state,col),x,y,r)}
 function bolt(ctx,x,y,d,z,color){
  const deep=color==='#071330'||color==='#0e2148';
  const m=sprite('arrow'+color,(b,grad,rad,path,arc)=>{
   let ps=[[-94,-24],[4,-24],[4,-67],[95,0],[4,67],[4,24],[-94,24]];
   path(ps,deep?grad(0,-69,0,69,'#47607b','#172744','#050e1c'):grad(0,-71,0,71,'#ffffff',color,color,'#8095ae'),deep?'#020a15':'#112235',5);
   path([[-94,-24],[4,-24],[4,-67],[95,0],[4,-9],[-94,-9]],deep?'#48516b':'#ffffffd9');
   path([[-94,16],[12,15],[12,52],[95,0],[4,67],[4,24],[-94,24]],'#06112555');
   path([[-71,-23],[-58,-23],[-58,23],[-71,23]],deep?'#ffdc68':'#263854');
  });
  ctx.save();ctx.translate(x,y);ctx.rotate(d);image(ctx,m,0,0,z*.655);ctx.restore()
 }
 function lens(ctx,x,y,r,tint,lit=true){
  const m=sprite('lens'+tint+lit,(b,grad,rad,path,arc)=>{
   arc(102,grad(-50,-101,27,108,'#e0eafa','#2c3c55','#c4d3dd','#091326','#8daec6'),'#041128',7);
   arc(90,'#070b15','#172131',5);
   arc(79,lit?rad(-23,-27,124,'#fffbd2',tint,tint,'#0e1229'):rad(0,-37,124,'#33404c','#0e192b','#142036'),lit?tint:'#7a8b9d',4);
   for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
    const x=i*16+(j%2)*8,y=j*15;if(x*x+y*y>69*69)continue;
    b.save();b.translate(x,y);arc(5.44,lit?'#ffffff62':'#a6c6e528');b.restore()
   }
   b.beginPath();b.ellipse(-17,-44,44,17,-.317,0,TAU);
   b.fillStyle=grad(0,-66,0,-31,'#ffffffa1','#ffffff11');b.fill();
   arc(71,null,'#ffffff82',3.55,.47,1.22)
  });
  image(ctx,m,x,y,r)
 }
 function tach(ctx,x,y,r){
  const d=sprite('chrono',(b,grad,rad,path,arc)=>{
   const chrome=grad(-56,-92,47,102,'#ffffff','#586779','#132139','#bcccd9','#33445a','#9eb3cb');
   arc(104,'#020a14d9','#092437',6);
   arc(100,chrome,'#d2e3ed',1.37);
   arc(95,rad(0,-13,125,'#37546f','#1a2d48','#041026','#293e53'),'#030d21',3);
   arc(89,null,'#82a5c1',.95);arc(68,null,'#b9d2ef',1.46);arc(62,'#050e22',chrome,1.5);
   for(let i=0;i<72;i++){
    b.save();b.rotate(i*TAU/72);
    const a=i%6===0,lo=a?67:i%3===0?74:79,half=a?1.46:.658;
    path([[lo,-half],[88,-half],[88,half],[lo,half]],a?'#fff':'#b6d7f8');
    if(a)arc(92,null,'#9fe7ff',2.96,-.06,.115);
    b.restore()
   }
   arc(94,null,'#ffffffba',1.9,3.92,.716)
  });
  image(ctx,d,x,y,r)
 }
 function hazard(ctx,x,y,r){
  const d=sprite('mine',(b,grad,rad,path,arc)=>{
   arc(103,'#140408','#fff1cc',3.5);
   arc(97,grad(-77,-80,25,98,'#ff7464','#a10128','#43031e','#fa3344'),'#d00523',4);
   for(let j=0;j<20;j++){
    b.save();b.rotate(j*PI/10);
    path([[75,-8],[92,-16],[92,-4],[75,4]],'#fff1b6');
    b.restore()
   }
   arc(72,rad(0,-54,129,'#ff5440','#f20423','#970820'),'#510113',4);
   arc(69,null,'#fff9ee',1.47);
   for(const a of [PI*.25,-PI*.25]){
    b.save();b.rotate(a);
    path([[-51,-11],[51,-11],[51,11],[-51,11]],'#fffef2');b.restore()
   }
   arc(63,null,'#ffd6c397',3.16,3.49,1.89)
  });
  image(ctx,d,x,y,r)
 }
 function lamp(ctx,x,y,W,H,...a){
  const f=ctx.createLinearGradient(x,y,x,y+H);
  a.forEach((v,i)=>f.addColorStop(i/(a.length-1),v));return f
 }
 function stripe(ctx,area,W,Y,lo,position,col,goal,thin=false){
  const p=W*(position-.5),x=W*(lo-.5),tw=W*(1-lo),scale=thin?.85:1;
  const m=lamp(ctx,0,-33,W,66,'#c5d8e7','#415570','#080e17','#0e1e38','#798ea2');
  const f=lamp(ctx,0,-23,W,46,'#b6ffe0',goal,'#04bb84');
  const arrow=lamp(ctx,0,-44,28,88,'#fffef6',col,col,'#ffe467');
  ctx.save();ctx.translate(0,Y);ctx.scale(1,scale);
  area(-W*.5-17,-34,W+34,68,19,m,'#031428',4.8);
  area(-W*.5-10,-27,W+20,54,13,'#081222','#9cbbd0',1.86);
  area(-W*.5,-21,W,42,9,'#1b334b');
  area(x,-21,tw,42,8,f,goal,3);
  for(let j=1;j<40;j++){
   let x0=W*(j/40-.5),h=j%5?9:17;const color=j/40>lo?'#003226a6':'#e0eefebe';
   area(x0-1.4,-20,2.8,h,1,color);area(x0-1.4,20-h,2.8,h,1,color)
  }
  area(-W*.5,-3,W*position,6,3,col);
  const outline=[[0,-32],[14,-43],[14,43],[0,32],[-14,43],[-14,-43]];
  ctx.translate(p,0);
  ctx.beginPath();outline.forEach(([x0,y0],i)=>ctx[i?'lineTo':'moveTo'](x0,y0));ctx.closePath();
  ctx.strokeStyle='#051122';ctx.lineWidth=10;ctx.stroke();ctx.fillStyle=arrow;ctx.fill();ctx.strokeStyle='#fff6e2';ctx.lineWidth=3.8;ctx.stroke();
  area(-2,-22,4,44,2,'#5e3402c7');
  ctx.restore()
 }
 return {gems,token,bezelAt,bolt,lens,tach,hazard,cast:lamp,stripe}
})();
