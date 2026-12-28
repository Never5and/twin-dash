// QTE shapes and the gesture recognizer share this driver's coordinate system.
// Instructions and time bars never occupy a mandatory touch target.
function renderTrial(ctx,b,ui){
 const {area,circ,poly,label,streak,fade,check,chevron,pulse,node,trace,guideArrow,sx,sz,aspect,assist,mint,hot,green,amber,dark,white,ink}=ui;
 const c=b.trial,s=currentStep(c),t=s.t,idx=s.idx,T=1-clamp(c.t/c.limit);
 const rr=clamp(min(sx*1.19,sz),.46,1);
 const xy=p=>[p.x*sx,p.y],vec=p=>xy(trialNode(p,t));
 const cool='#84ddff';
 // Give players a moment to read first. No hints for hidden or memory tasks.
 const coach=c.easy&&options.help&&!s.preview&&t-max(0,s.pulseAt)>=.85;
 let hint=assist&&s.single?s.single:s.hint,accent=amber;
 let stage=c.steps.length>1?'第 '+(c.step+1)+' / '+c.steps.length+' 步':'',counter='';
 function count(n){if(n>1)counter=(idx+1)+' / '+n}
 function badge(x,y,text,col=white,size=29,w=0){
  const width=w||min(610,30+size*(text.length*.975));
  area(x-width/2,y-size*.87,width,size*1.74,13,'#07152eee',col+'ae',2.6);
  label(text,x,y+1,size,col,null,false,width-15)
 }
 function arrow(x,y,d,z,col){
  Medals.bolt(ctx,x,y,d,z,col)
 }
 function guide(line,col=white,w=5,dash=[13,17]){
  ctx.save();if(dash)ctx.setLineDash(dash);poly(line,null,'#061731a6',w+7);poly(line,null,col,w);ctx.restore()
 }
 function trail(q){
  if(!q.move||options.gentle)return;
  const pts=arrayOf(19,i=>xy(trialNode(q,t+(.047*i)-.493)));
  guide(pts,'#c6fbffc1',4,[9,16]);
  circ(...pts.at(-1),6,white)
 }
 function ring(x,y,R,color,f,a=-PI*.5){
  const v=clamp(f);circ(x,y,R,null,dark,18*rr);
  if(v>0)circ(x,y,R,null,color,11*rr,a,a+TAU*v)
 }
 function slot(x,y,R,col=white,l=''){
  Medals.bezelAt(ctx,x,y,R,'hole',col);
  for(let i=0;i<4;i++){
   const a=PI*i*.5;
   poly([[x+R*1.124*cos(a),y+R*1.124*sin(a)],[x+R*.751*cos(a),y+R*.751*sin(a)]],null,col,6*rr)
  }
  if(l)label(l,x,y+1,R*.71,col,dark)
 }
 function tapField(){
  const preview=t<s.preview,focus=s.order[idx],remaining=s.order.slice(idx);
  count(s.order.length);
  if(s.wanted){
   const txt=Medals.gems[s.wanted][3];
   area(-133*rr,131,266*rr,92,21,'#060f1ef7','#e1e9efbb',3);
   Medals.token(ctx,-78*rr,176,34*rr,s.wanted);
   label('找'+txt,39*rr,179,38*rr,white,null,false,155*rr);
   hint='点掉所有'+txt+'，顺序不限'
  }else if(s.ribbon&&(!s.hideRibbon||preview)){
   const n=s.ribbon.length,dx=109*rr;
   area(-dx*n*.5-10,124,dx*n+20,102,20,'#040c18ef','#b9d3eba8',3);
   s.ribbon.forEach((l,i)=>{
    let x=(i-(n-1)*.5)*dx,live=!s.any&&!preview&&idx===i,past=!s.any&&!preview&&i<idx;
    area(x-dx*.451,133,dx*.902,84,14,live?'#4c3619':past?'#103135':'#17253c',live?amber:past?mint:'#546985',live?4:2);
    if(Medals.gems[l]){
     ctx.save();if(past)ctx.globalAlpha=.44;Medals.token(ctx,x,175,34*rr,l);ctx.restore();
    }else label(''+l,x,179,48*rr,live?amber:past?mint:white,null,false);
    if(past)check(x,176,58*rr,mint);
    if(live)area(x-dx*.21,210,dx*.42,6,3,amber)
   })
  }else if(preview){
   badge(0,169,'记住位置   '+(s.preview-t).toFixed(1)+'s',mint,32*sz)
  }
  if(preview){accent=mint;hint='先记住 · '+s.hint}
  const anchored=s.held[0]||s.contacts[0]!==null;
  if(s.anchor){
   node(...xy(s.anchor),83*rr,'锁',anchored?'ok':'on');
   if(anchored)pulse(...xy(s.anchor),87*rr,mint)
  }
  const size=s.r*rr;
  s.nodes.forEach(q=>trail(q));
  // Draw interactive targets on top of the tracks. A hidden/remembered
  // answer never gains a colour or size advantage.
  for(let i=0;i<s.nodes.length;i++){
   const q=s.nodes[i],[x,y]=vec(q),last=s.doneIds.at(-1)===i;
   if(s.hide&&i!==focus)continue;
   let l=q.l,done=s.doneIds.includes(i)&&!remaining.includes(i);
   const suggest=coach&&!s.lit&&!s.hide&&!s.hideRibbon&&!s.conceal&&!s.pairs&&!s.any&&i===focus;
   const active=(s.lit?i===focus:suggest)&&(!s.anchor||anchored);
   let openPair=s.pairs&&idx%2===1&&last;
   if(s.conceal&&!preview&&!done)l='?';
   if(s.countdown)l=''+remaining.filter(j=>j===i).length;
   if(s.hide||s.lit&&!l)l=c.id===12&&active?'★':'';
   let state=openPair?'on':done?'ok':active||preview||s.countdown?'on':'off';
   node(x,y,size*(done&&!openPair?.823:1),l,state,preview||openPair?mint:amber);
   if(suggest&&active){
    circ(x,y,size*1.143,null,dark,13*rr);
    circ(x,y,size*1.143,null,amber,7*rr)
   }
   if(s.lit&&active&&!l)Medals.lens(ctx,x,y,size*.477,amber);
   if(last&&s.t-s.pulseAt<.198&&!options.gentle){
    const q=clamp((s.t-s.pulseAt)/.198);
    circ(x,y,size*(1.12+q*.56),null,mint,11*(1-q)+.2)
   }
  }
 }
 function paintLine(path,j,duo=false){
  const pts=path.map(xy),a=pts[0],z=pts.at(-1),len=pts.length;
  const pos=s.trails[j]&&xy(s.trails[j]),start=s.cursors[j]>0;
  const R=(duo?76:69)*rr,col=duo&&j?cool:amber;
  const end=strokeDone(s,j,path);
  if(len===1){
   node(...a,R,path[0].l||'按',start?'ok':'on',col);
   if(s.length&&start)ring(...a,R*1.245,mint,s.charge/s.length);
   return
  }
  const cursor=s.cursors[j];
  trace(pts,col,rr*(duo?.802:.746));
  if(start&&pos)trace([...pts.slice(0,cursor),pos],mint,rr*.61);
  for(let n=1;n<len;n++){
   let d=gap(path[n-1],path[n]),hit=n<cursor;
   if(d>140||n%2===0&&d>58)guideArrow(pts[n-1],pts[n],.53,(d<125?29:41)*rr,hit?mint:white);
   if(s.closed&&n===max(1,cursor)&&d>130)guideArrow(pts[n-1],pts[n],.61,50*rr,mint);
   if(n!==len-1&&!(s.closed&&gap(path[n],path[0])<8)){
    const r=(len>=9?13:23)*rr;
    circ(...pts[n],r,hit?mint:col,dark,5*rr);
    circ(...pts[n],r*.501,white)
   }
  }
  if(!s.closed){
   if(duo)slot(...z,R*.94,end?mint:white);
   else node(...z,R*.933,'终','off')
  }
  if(start){
   if(s.closed)slot(...a,R*.892,mint,'终');
   else node(...a,R*.682,'','ok');
   if(pos){
    fade(...pos,96*rr,mint);
    circ(...pos,R*.594,mint,white,6*rr);
    if(end)check(...pos,R*.79,dark)
   }
  }else{
   node(...a,R,duo?'':'起','on',col);
   if(duo)arrow(...a,Math.atan2(pts[1][1]-a[1],pts[1][0]-a[0]),R*.915,dark)
  }
  if(end&&s.length)ring(...z,R*1.155,mint,s.charge/s.length)
 }
 function swipeField(){
  count(s.angles.length);
  let r=s.rule,icons=s.angles.map((d,j)=>({d,k:j}));
  if(r==='opposite')icons.forEach(a=>a.d+=PI);
  if(r==='turn')icons.forEach(a=>a.d-=PI/2);
  if(r==='mirror')icons.forEach(a=>a.d=PI-a.d);
  if(r==='reverse')icons.reverse();
  if(r==='return')icons=icons.filter(a=>a.k%2===0);
  if(r==='pick'){
   let n=0;icons=s.decoys.map((d,j)=>({d,k:s.mask[j]?n++:-1}))
  }
  const dx=134*rr,n=icons.length,h=s.lengths?147:r==='return'?142:117;
  area(-dx*n*.5-12,137,dx*n+24,h+24,24,'#051329de','#eefbffa8',3);
  icons.forEach(({d,k},j)=>{
   const x=(j-(n-1)/2)*dx,live=k===idx||r==='return'&&k===idx-1;
   const decoy=k<0,past=k<idx&&!live;
   const fill=live?amber:decoy?'#202d45':past?'#11465a':r==='pick'?'#e7be32':'#294261';
   const text=live||r==='pick'&&!past?dark:decoy?'#677896':past?mint:white;
   const cap=Medals.cast(ctx,x,149,dx*.91,h,live?'#fff9ae':'#94afd13d',fill,fill,live?'#ffac22':'#0310205e');
   area(x-dx*.455,149,dx*.91,h,15,fill,live?white:decoy?'#3c5270':'#8193ad',live?4:2);
   area(x-dx*.455,149,dx*.91,h,15,cap);
   area(x-dx*.345,154,dx*.69,4,2,live?'#ffffff99':'#e4f8ff47');
   arrow(x,205,d,65*rr,text);
   if(past&&!decoy)check(x+dx*.247,164,22,mint);
   if(s.lengths||r==='return'){
    const l=s.lengths?s.lengths[k][0]>200?'长':'短':live?idx%2?'反划':'照划':'折返';
    label(l,x,274,31*rr,text)
   }
  });
  const a=xy(s.origins?.[idx]||s.base),held=s.trails[0]&&xy(s.trails[0]);
  if(s.lengths){
   const d=s.angles[idx],line=arrayOf(4,j=>[a[0]+j*104*cos(d)*sx,a[1]+j*104*sin(d)]);
   guide(line,'#ffffffb2',4,[8,11]);
   for(let i=1;i<=3;i++){
    let active=i===(s.lengths[idx][0]>200?3:1);
    circ(...line[i],(active?27:17)*rr,active?amber:dark,white,4*rr);
    label(''+i,...line[i],(active?31:22)*rr,active?dark:white)
   }
  }
  if(held){
   trace([xy(s.start),held],mint,.7*rr);
   circ(...held,36*rr,white,mint,8*rr)
  }
  node(...a,81*rr,coach&&!held?'':'起',held?'ok':'on');
  if(coach&&!held){
   const d=s.angles[idx];
   arrow(...a,Math.atan2(sin(d),cos(d)*sx),84*rr,dark)
  }
 }
 function dragField(){
  count(s.jobs.length);
  if(s.showJobs)s.jobs.forEach((job,j)=>{
   if(idx>=j)return;
   const a=vec(job.a),b=vec(job.b);
   node(...a,63*rr,''+job.name,'off');slot(...b,73*rr,'#9fc2d6',''+job.name)
  });
  const job=s.jobs[idx],a=vec(job.a),b=vec(job.b),p=s.trails[0]&&xy(s.trails[0]),hold=job.hold||0;
  const charged=!hold||s.started[0]>=hold,tip=p||a;
  trail(job.b);if(!p)trail(job.a);
  const path=[tip,...(job.via||[]).slice(s.via).map(xy),b];
  if(!job.trap){
   guide(path);
   for(let i=1;i<path.length;i++)guideArrow(path[i-1],path[i],.53,39*rr,white)
  }else{
   const z=job.trap;
   ctx.save();ctx.scale(sx,1);
   fade(z.x,z.y,z.r*1.62,hot);
   Medals.hazard(ctx,z.x,z.y,z.r);
   circ(z.x,z.y,z.r+17,null,hot,5);
   ctx.restore()
  }
  if(job.via)job.via.forEach((a,i)=>{
   let z=xy(a);
   if(s.via>i)node(...z,47*rr,'','ok');
   else slot(...z,48*rr,i===s.via?amber:cool,''+(i+1))
  });
  const target=s.via===(job.via?.length||0)&&!!p&&gap(trialNode(job.b,t),s.trails[0])<=106+(c.easy?22:0);
  slot(...b,94*rr,target?green:white,s.showJobs?''+job.name:'');
  if(target)pulse(...b,103*rr,green);
  if(p)slot(...a,33*rr,'#bfe2f2');
  node(...tip,73*rr,hold&&charged?'拖':s.jobs.length===1&&!hold?'拖':''+job.name,'on',p&&charged?mint:amber);
  if(hold&&!charged)ring(...a,94*rr,mint,s.started[0]/hold)
 }

 function timingField(){
  count(s.spots.length);
  const wait=s.waits[idx],dt=cueTime(s),f=clamp(dt/wait),duration=wait+s.window;
  const frac=clamp(dt/duration),start=wait/duration,hit=timeOpen(s),down=s.contacts[0]!==null;
  const [x,y]=xy(s.spots[idx]),R=102*rr,charge=hit?green:amber;
  const text=hit?(s.onUp?'松':'点'):s.onUp?(down?'等':'按'):'等';
  if(hit){hint=s.onUp?'现在松手！':'现在点靶心！';accent=green;fade(x,y,R*1.97,green)}
  if(s.style==='ring'||s.style==='grow'){
   const reverse=s.style==='ring',from=reverse?1.996:.54,to=reverse?1.34:1.21;
   const ringSize=R*(hit?lerp(to,reverse?.91:1.616,(dt-wait)/s.window):lerp(from,to,f));
   circ(x,y,R*.879,'#041934c2',dark,11);
   circ(x,y,R*(reverse?1.12:1.416),null,'#92ffc88b',R*.433);
   circ(x,y,R*(reverse?1.34:1.21),null,green,5);
   circ(x,y,ringSize,null,dark,22*rr);
   circ(x,y,ringSize,null,charge,13*rr);
   circ(x,y,ringSize,null,white,4*rr)
  }else if(s.style==='bar'){
   const sign=(idx%2?-1:1)*(s.back||1),w=856*sx,mid=167;
   ctx.save();ctx.scale(sign,1);
   Medals.stripe(ctx,area,w,mid,start,frac,charge,green);ctx.restore()
  }else if(s.style==='dial'){
   const d=s.turn||1,ang=(s.origin||0)+idx*PI*.67,Z=TAU*.941;
   const a=ang+frac*Z*d,lo=ang+start*Z*d,hi=ang+Z*d;
   Medals.tach(ctx,x,y,R*1.46);
   circ(x,y,R*1.177,null,'#003b26',R*.364,min(lo,hi),max(lo,hi));
   circ(x,y,R*1.177,null,green,R*.294,min(lo,hi),max(lo,hi));
   circ(x,y,R*1.208,null,'#fbffecbc',R*.071,min(lo,hi),max(lo,hi));
   const z=[x+R*1.464*cos(a),y+R*1.464*sin(a)];
   poly([[x,y],z],null,dark,23*rr);poly([[x,y],z],null,charge,14*rr);circ(...z,R*.132,charge,white,4)
  }else if(s.style==='signal'){
   const col=hit?green:dt<.571?hot:amber;
   const trim=Medals.cast(ctx,x,y-192*rr,268*rr,82*rr,'#d2e0e9','#1b3350','#060e22','#8696a7');
   area(x-134*rr,y-192*rr,268*rr,82*rr,21*rr,trim,'#041124',5*rr);
   area(x-128*rr,y-187*rr,256*rr,72*rr,18*rr,'#061220');
   [hot,amber,green].forEach((c,i)=>{
    let X=x+(i-1)*82*rr,Y=y-151*rr;
    if(col===c)fade(X,Y,81*rr,c);
    Medals.lens(ctx,X,Y,34*rr,c,col===c)
   })
  }else if(s.style==='merge'){
   const d=(1-f)*337*sx;
   guide([[x-337*sx,y],[x+337*sx,y]],'#d7eeff9a',5);
   for(let side of [-1,1]){
    const color=hit?green:side===1?mint:amber;
    fade(x+side*d,y,106*rr,color);Medals.lens(ctx,x+side*d,y,56*rr,color)
   }
   if(hit)circ(x,y,94*rr,null,green,14*rr)
  }
  const rad=R*(s.style==='ring'||s.style==='grow'?.716:.841);
  Medals.bezelAt(ctx,x,y,rad,hit||down?'on':'off',hit?green:down?mint:charge);
  label(text,x,y+2,rad*.854,hit||down?dark:white);
  if(hit)ring(x,y,rad*1.186,green,(duration-dt)/s.window)
 }
 function holdField(){
  const n=s.point,[x,y]=vec(n),f=clamp(s.charge/s.length),holding=s.contacts[0]!==null;
  const reached=s.band&&s.charge>=s.length;
  const R=88*rr,cap=s.length+(s.band||0);
  trail(n);
  if(holding&&n.move)poly([[x,y],xy(s.trails[0])],null,mint,16*rr);
  if(s.band){
   const w=631*sx;
   Medals.stripe(ctx,area,w,173,s.length/cap,clamp(s.charge/cap),reached?green:amber,green,true)
  }
  node(x,y,R,reached?'松':holding?n.move?'跟':Math.round(f*100)+'%':'按','on',reached?green:holding?mint:amber);
  ring(x,y,R*1.26,reached?green:mint,reached?1-(s.charge-s.length)/s.band:f);
  if(reached){accent=green;hint='进入绿区，立即松手'}
 }
 if(s.kind==='tap')tapField();
 if(s.kind==='swipe')swipeField();
 if(s.kind==='trace')paintLine(s.path,0);
 if(s.kind==='duo'){
  for(let j=0;j<2;j++)paintLine(s.paths[j],j,true);
  if(s.length&&completeDuo(s)){
   hint=assist?'能量汇集，等待蓄满':'保持双指，等待蓄满';
   accent=mint;badge(0,182,Math.round(100*clamp(s.charge/s.length))+'%',mint,35*sz,173*sz)
  }
 }
 if(s.kind==='drag')dragField();
 if(s.kind==='time')timingField();
 if(s.kind==='hold')holdField();
 if(c.miss>0){hint=c.msg;accent='#ff946c'}
 let note=stage||counter||skillSections[floor(c.id/10)];
 if(stage&&counter)note=stage+'  ·  '+counter;
 ctx.save();
 const base=min(1,aspect/1.335);
 ctx.translate(0,911);ctx.scale(base,clamp(base,.682,1));ctx.transform(1,0,-.066,1,0,0);
 area(-626,-57,1252,136,22,'#030d228c');
 area(-626,-66,1252,138,22,'#091932f7',c.miss>0?'#ff916f':'#e5f5ffc9',3.3);
 area(-612,-53,264,91,15,accent);
 label('#'+spaceId(c.id)+'   '+note,-480,-28,24.4,dark,null,false,239);
 label(c.title,-480,12,43,dark,null,false,232);
 label(hint,50,-7,43.5,c.miss>0?'#ffb49a':white,null,false,742);
 area(442,-49,168,83,13,T<.28?'#67213f':'#1b344f');
 label((max(0,c.limit-c.t)).toFixed(1)+'s',523,-3,50,T<.28?'#ffb198':accent,null,true,142);
 area(-594,48,1188,12,6,'#394968');
 if(T>0)area(-594,48,1188*T,12,6,T<.28?hot:accent);
 ctx.restore()
}

