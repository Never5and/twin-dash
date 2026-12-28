// The encounter uses its own clipped, high-resolution layer. The coordinate
// transform is the inverse of aimGesture, including on an uneven split screen.
function battleOverlay(ctx,c,p,W,H){
 const b=contestFor(p),enemy=BOSSES[b.world],kind=b.type,phase=b.phase,k=clamp(b.t/b.dur);
 const seat=soloSeat(),focus=seat===1?.25:seat===2?.75:.5;
 const h=H/1000,aspect=W/H*(seat?.5:1),span=aspect*500,sx=min(1,aspect/1.46);
 const sz=clamp(aspect/.99,.69,1),handR=min(92,sx*125);
 const time=b.time,r=options.gentle?0:sin(time*6.97),shine=.5+.5*r;
 const white='#fff',dark='#071330',amber='#ffde41',hot='#ff4853',mint='#56ffe3',green='#55ff9f',ink='#0e2148';
 const ready=phase==='attack',winning=phase==='down'||phase==='strike',fx=TEAM[p.i];
 const assist=options.assist||devices[p.i]==='mouse'||b.assist;
 ctx.save();ctx.translate(W*focus,0);ctx.scale(h,h);
 ctx.lineCap=ctx.lineJoin='round';ctx.textAlign='center';ctx.textBaseline='middle';
 function area(x,y,w,h,r,fill,stroke,weight=2){
  ctx.beginPath();r=min(r,w*.5,h*.5);ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=weight;ctx.strokeStyle=stroke;ctx.stroke()}
 }
 function circ(x,y,r,fill,line,lw=4,a=-PI*.5,end=a+TAU){
  ctx.beginPath();ctx.arc(x,y,max(.3,r),a,end);
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(line){ctx.lineWidth=lw;ctx.strokeStyle=line;ctx.stroke()}
 }
 function poly(pts,fill,stroke,w=4){
  ctx.beginPath();for(let n=0;n<pts.length;n++)ctx[n?'lineTo':'moveTo'](...pts[n]);
  if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
 }
 function label(text,x,y,size,color=white,outline=null,italic=false,limit=5000){
  ctx.font=(italic?'italic ':'')+'900 '+size+'px '+fonts;
  if(outline){ctx.strokeStyle=outline;ctx.lineWidth=size*.12;ctx.strokeText(text,x,y,limit)}
  ctx.fillStyle=color;ctx.fillText(text,x,y,limit)
 }
 function streak(x,y,ang,len,width,col){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);poly([[-len*.5,0],[0,-width*.5],[len*.5,0],[0,width*.5]],col);ctx.restore()
 }
 function fade(x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+'dc');g.addColorStop(.34,color+'6a');g.addColorStop(1,color+'00');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 function shadowLabel(txt,x,y,size,fg=white){
  label(txt,x+2,y+7,size,dark,dark,true,span*1.78);label(txt,x,y,size,fg,dark,true,span*1.78)
 }
 function check(x,y,r,tint){
  poly([[x-r*.43,y],[x-r*.092,y+r*.312],[x+r*.446,y-r*.318]],null,tint,r*.151)
 }
 function chevron(x,y,w,a,col){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  poly([[-w*.25,-w*.48],[w*.203,0],[-w*.25,w*.48]],null,col,w*.22);ctx.restore()
 }
 // A subdued edge vignette separates the QTE and the road. Two HUDs may
 // display completely different actions or phases on the same frame.
 let g=ctx.createLinearGradient(0,0,0,1000);
 g.addColorStop(0,'#04103389');g.addColorStop(.23,'#15162706');g.addColorStop(.53,'#0613250e');g.addColorStop(.77,'#030f2b09');g.addColorStop(1,'#05112eaa');
 ctx.fillStyle=g;ctx.fillRect(-W*focus/h,0,W/h,1000);
 if(!options.gentle&&!seat&&(ready&&k>.68||phase==='hurt')){
  const col=phase==='hurt'?hot:enemy.main;
  ctx.save();ctx.globalAlpha=phase==='hurt'?1-k:.14+.21*sin(k*51)**2;
  for(let s of S){
   let gx=ctx.createLinearGradient(s*span,0,s*span*.45,0);gx.addColorStop(0,col+'bc');gx.addColorStop(1,col+'00');
   ctx.fillStyle=gx;ctx.fillRect(0,0,span*s,1000);
  }
  ctx.restore()
 }
 function health(){
  ctx.save();
  const scale=clamp(aspect/1.52,.534,1);
  ctx.translate(aspect<1.11?35:0,28);
  ctx.scale(scale,scale);ctx.transform(1,0,-.114,1,0,0);
  area(-347,5,694,74,17,'#040c22aa');
  area(-347,0,694,74,17,'#0e1931f7','#e7f2ffc2',3);
  if(b.road){
   area(-336,8,131,58,11,fx);
   label('QTE',-271,40,38,dark,null,true);
   label(match.practice?'单招练习':'赛道突袭',-95,39,37,white);
   label(match.practice?skillSections[floor(kind/10)]:'连中 '+p.qChain+' 次',182,38,33,mint)
  }else{
   area(-337,8,119,58,11,'#eb2953');
   label('BOSS',-279,39,35,'#fff8d8',null,true);
   label(enemy.name,-119,39,35,white,null,false,164);
   const w=42;
   for(let j=0;j<5;j++){
    let x=-17+j*51,record=b.results[j],full=!record;
    let glow=ctx.createLinearGradient(0,19,0,55);
    glow.addColorStop(0,'#ffa060');glow.addColorStop(.49,'#ff5242');glow.addColorStop(1,'#f52258');
    area(x,19,w,37,6,full?glow:record.hit?'#124657':'#672338',ready&&j===b.attempt-1?white:null,3);
    if(full)area(x+4,22,w-8,5,3,'#ffe7b2ad');
    else if(record.hit)check(x+w*.5,38,25,mint);
    else for(let d of S)poly([[x+12,38-9*d],[x+30,38+9*d]],null,'#ffa597',5);
    if(winning&&record?.hit&&j===b.attempt-1&&b.t<.39){
     ctx.save();ctx.globalAlpha=clamp(1-b.t/.42);area(x,19-b.t*14,w,37,6,white);ctx.restore()
    }
   }
   if(b.required===3){
    const won=b.hits>=b.required;
    label(won?'达标':'命中',282,25,20,won?mint:amber);
    label(won?b.hits+' 中':b.hits+'/3',282,51,27,won?mint:white,null,true,89)
   }else label(max(b.attempt,1)+'/5',285,39,35,amber,null,true,88);
  }
  ctx.restore()
 }
 function pulse(x,y,R,col,amount=1){
  if(options.gentle)return;
  ctx.save();let q=(time*1.26)%1;ctx.globalAlpha=(1-q)*amount;
  circ(x,y,R*(1.08+.45*q),null,col,6*(1-q)+1);ctx.restore()
 }
 function node(x,y,R,text,state='on',col=amber){
  const locked=state==='ok',live=state==='on'||state==='ready',crystal=!!Medals.gems[text],tint=locked?mint:col;
  if(live){fade(x,y,R*1.76,tint);pulse(x,y,R,tint)}
  Medals.bezelAt(ctx,x,y,R,locked?'ok':crystal?'gem':live?'on':'off',crystal?Medals.gems[text][0]:tint);
  if(locked)check(x,y,R*1.12,mint);
  else if(crystal)Medals.token(ctx,x,y,R*.625,text);
  else if(text)label(text,x,y+R*.064,R*(text.length>=4?.405:text.length===3?.487:text.length===2?.615:.905),live?dark:white,null,false,R*1.28)
 }
 function trace(pts,tint,wide=1){
  poly(pts,null,'#030912bf',41*wide);
  poly(pts,null,'#cedee5d9',31*wide);
  poly(pts,null,'#17223b',26*wide);
  poly(pts,null,tint,14*wide);
  poly(pts,null,'#fffdecbb',4.4*wide);
  if(!options.gentle){ctx.save();ctx.setLineDash([9*wide,61*wide]);ctx.lineDashOffset=-(time*161)%70;poly(pts,null,'#fff',8*wide);ctx.restore()}
 }
 function guideArrow(a,z,t,w,col){
  let ang=Math.atan2(z[1]-a[1],z[0]-a[0]);
  let x=lerp(a[0],z[0],t),y=lerp(a[1],z[1],t);
  Medals.bolt(ctx,x,y,ang,w*1.13,col)
 }
 function drawStrike(){
  renderTrial(ctx,b,{area,circ,poly,label,streak,fade,check,chevron,pulse,node,trace,guideArrow,sx,sz,aspect,assist,mint,hot,green,amber,dark,white,ink})
 }
 function hitEffect(){
  const finish=phase==='down',t=b.t,a=clamp(t/.225);
  const x=0,y=[483,549,479,392][b.world];
  const launched=clamp(t/.142),pop=clamp((t-.113)/.458);
  if(!options.gentle){
   ctx.save();ctx.globalAlpha=1-smooth((t-.19)/.209);
   for(let j of S){
    let start=[j*76*sx,745],to=[lerp(start[0],x,launched),lerp(start[1],y,launched)];
    poly([start,to],null,fx+'bb',44*sz);poly([start,to],null,white,14*sz);fade(...to,74,fx)
   }
   ctx.restore();
   if(t>.113&&pop<1){
    let R=(finish?370:268)*sz;
    ctx.save();ctx.globalAlpha=1-pop;
    let col=finish?amber:mint;
    fade(x,y,R*1.11,col);
    circ(x,y,R*pop,null,col,14*(1-pop));
    circ(x,y,R*pop*.77,null,white,7*(1-pop));
    for(let i=0;i<(finish?36:21);i++){
     let angle=i*2.399,col=[amber,white,fx,enemy.main][i%4],s=R*sqrt(pop)*(.47+.93*hash(i+13));
     streak(x+s*cos(angle),y+s*sin(angle),angle,R*(.31+.38*hash(i+31)),13+13*hash(i+24),col)
    }
    ctx.restore()
   }
  }
  if(!finish||t<.31){
   ctx.save();ctx.globalAlpha=clamp((.71-t)*6);
   shadowLabel(b.required===3?(finish&&!b.results.at(-1)?.hit?'已达标':'命中  '+b.hits+' / 5'):'命中  −1',0,548-94*a,(75+12*sin(a*PI))*sz,'#ffee68');ctx.restore();
   if(!finish&&b.attempt<5)shadowLabel('下一招 · '+SKILLS[b.cards[b.attempt]][0],0,909,42*sz,white)
  }else{
   const t=clamp((b.t-.31)/.34);
   ctx.save();ctx.globalAlpha=clamp((1-k)*5);
   ctx.translate(0,381+42*(1-t));ctx.scale(sz,sz);
   for(let s of S)for(let j=0;j<3;j++){
    let w=187-j*36;
    streak(s*448,12+j*14,.041*s,w,10,amber)
   }
   shadowLabel('击败 '+enemy.name,0,0,99+12*sin(t*PI),amber);
   const note=match.practice?'用时 '+p.lastDuel.toFixed(2)+' 秒':'护盾 +1    ·    冲刺启动';
   area(-259,79,518,73,17,'#081937ec',mint,3);
   label(note,0,117,39,mint);
   ctx.restore()
  }
 }
 function hurt(){
  const f=clamp(k/.298),target=b.blocked?mint:hot;
  if(!options.gentle&&k<.61){
   ctx.save();ctx.globalAlpha=clamp((.608-k)*5);
   for(let j of S){
    let x=j*319*sx,y=406;
    poly([[x,y],[x*(1-f),lerp(y,763,f)]],null,hot+'a8',64*sz);
    poly([[x,y],[x*(1-f),lerp(y,763,f)]],null,'#ffd5ac',21*sz)
   }
   if(k>.29)fade(0,716,238*sz,target);
   ctx.restore()
  }
  let notice=b.t<.323?b.road?'挑战超时':enemy.call:b.blocked?'护盾抵挡':match.practice&&b.road?'挑战未通过':b.finalHit?'耐久耗尽':'耐久 −1';
  shadowLabel(notice,0,553,77*sz,b.t<.323?amber:target);
  shadowLabel(b.road?'#'+spaceId(kind)+'  '+SKILLS[kind][0]:b.attempt<5?'下一招 · '+SKILLS[b.cards[b.attempt]][0]:'命中 '+b.hits+' / 5',0,909,42*sz,white)
 }
 if(phase==='intro'&&b.road){
  shadowLabel('QTE   '+SKILLS[kind][0],0,488,82*sz,amber);
  shadowLabel(match.practice?'单招练习':'触控准备',0,601,45*sz,white)
 }else if(phase==='success'){
  shadowLabel('挑战成功',0,485,86*sz,amber);
  shadowLabel(match.practice?'用时 '+p.lastSkill.toFixed(2)+' 秒':p.qChain%2?'冲刺启动':'护盾 +1   ·   冲刺启动',0,605,48*sz,mint)
 }else if(phase==='grace'){
  health();
  shadowLabel('超时 · 免伤',0,497,76*sz,mint);
  shadowLabel(b.attempt<5?'下一招 · '+SKILLS[b.cards[b.attempt]][0]:'命中 '+b.hits+' 招 · 已达标',0,909,42*sz,white)
 }else if(phase==='escape'){
  shadowLabel('BOSS 撤退',0,435,87*sz,white);
  shadowLabel('命中 '+b.hits+' / 5',0,552,54*sz,amber)
 }else if(phase==='intro'){
  const t=smooth(k*4.03),left=1-smooth((k-.78)/.22);
  ctx.save();ctx.translate(0,693);ctx.scale(sz,sz);ctx.globalAlpha=t*left;
  ctx.transform(1,0,-.114,1,0,0);
  const wide=clamp(aspect/.92,.665,1);
  area(-396*wide,-21,792*wide,154,19,'#091630ee','#ff9976',4);
  area(-206,-63,412,69,13,'#f33452');
  label(match.practice?'BOSS 练习':'BOSS  ·  '+String(b.number).padStart(2,'0'),0,-26,46,white,null,true);
  label(enemy.name,0,61,78,white);
  shadowLabel((b.required===3?'五招中三 · 首招 ':'五招全中 · 首招 ')+SKILLS[kind][0],0,188,40,amber);
  for(let s of S)for(let j=0;j<3;j++)chevron(s*(219+j*43)*wide,57,57,s<0?0:PI,j===1?white:amber);
  ctx.restore()
 }else{
  if(phase!=='down'||k<.29)health();
  if(ready)drawStrike();
  if(winning)hitEffect();
  if(phase==='hurt')hurt()
 }
 ctx.restore()
}
