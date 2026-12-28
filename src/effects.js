// Short-lived particles live in road coordinates, so the car can drive past them.
class Effects{
 constructor(i){this.i=i;this.parts=[];this.labels=[];this.r=randomStream(78236+i);this.meter=0;this.spark=0;this.qStart=0;this.shieldPop=0}
 burst(p,n,x,y,z,strength,col,kind='flare'){
  const r=this.r;
  for(let i=0;i<n;i++){
   let a=r()*TAU,b=r()*.8+.2;
   this.parts.push({x:x+(r()-.5)*1.1,y,z:z+.17*r(),t:0,life:.36+.48*r(),size:kind==='chip'?.137+.243*r():.086+.119*r(),
    dx:cos(a)*b*strength,dy:(.21+r())*strength,dz:sin(a)*strength*.65+p.v*.62,ang:r()*7,col:col[i%col.length],kind})
  }
 }
 event(p,ev,data){
  const x=p.x*LANE,y=p.y,z=p.z,color=TEAM[this.i];
  const launch=(text,tint='#ffdc47',dur=1.11)=>{this.labels=[{text,tint,t:0,dur}]};
  if(ev==='gem'){
   this.burst(p,6,data.x*LANE,data.y,data.z+2,4.18,['#ff9f2f','#fff087','#ffd019']);
   this.meter=1;
  }else if(ev==='turbo'){
   this.spark=1;launch(data==='boss'?'击破冲刺':data==='quick'?'极速冲刺':data==='qte'?'护盾冲刺':'闪电冲刺','#ffde48');
   this.burst(p,28,x,1.184,z+1.5,7.25,[color,'#fff9c5','#ffffff'])
  }else if(ev==='hit'||ev==='out'||ev==='shield'||ev==='break'){
   let boom=ev==='hit',protect=ev==='shield';
   let colors=boom?['#ff2926','#f56718','#ffc528']:protect?['#79fdff','#43d9ff','#f6ffff']:['#ffed9f','#ffe465',color];
   if(ev!=='out'){
    this.burst(p,19,x,y+1.4,z+1.29,9.71,colors,'chip');this.burst(p,18,x,y+.73,z+.7,6.57,colors);
   }
   if(boom)launch('耐久 −1','#ff7e5f',.88);
   if(protect){this.shieldPop=1;launch('护盾抵挡','#73f6ff',.82)}
  }else if(ev==='left'||ev==='right'||ev==='land'||ev==='down'||ev==='up'){
   for(let h of S)this.burst(p,4,x+.86*h,y+.05,z-1.68,1.69,[color,'#ffffff'],'smoke')
  }else if(ev==='impact'||ev==='knockout'){
   const v=BOSSES[p.boss.world];
   this.burst(p,ev==='knockout'?48:19,0,3.58,z+6.92,ev==='knockout'?11.7:6.9,[v.main,'#ffffff',v.rim],'chip');
   this.burst(p,19,0,3.64,z+7.42,8.56,[v.main,v.rim,'#ffffff']);
  }else if(ev==='arrival'){this.labels.length=0;this.spark=0}
  else if(ev==='level')launch('LV. '+data+'   赛道加速','#fff079',1.28);
  else if(ev==='timeout')launch('挑战未完成','#fff1e7',.96);
  else if(ev==='success')this.burst(p,27,x,1,z+4.63,7.35,[color,'#ffe77e','#ffffff']);
  else if(ev==='qte'){this.labels.length=0;this.qStart=1}
 }
 tick(dt){
  this.meter=max(0,this.meter-4*dt);this.spark=max(0,this.spark-1.6*dt);
  this.qStart=max(0,this.qStart-3*dt);this.shieldPop=max(0,this.shieldPop-1.7*dt);
  for(let j=this.labels.length-1;j>=0;j--)if((this.labels[j].t+=dt)>=this.labels[j].dur)this.labels.splice(j,1);
  for(let j=this.parts.length-1;j>=0;j--){
   const o=this.parts[j];
   if((o.t+=dt)>o.life)this.parts.splice(j,1);
  }
 }
}
function placeEffects(g,c,p,fx){
 if(fx?.parts)for(let o of fx.parts){
  let t=o.t,f=1-t/o.life,x=o.x+o.dx*t,y=o.y+o.dy*t-t*t*(o.kind==='chip'?8:o.kind==='smoke'?0:4),z=o.z+o.dz*t-p.z;
  if(y<.02||z< -6)continue;
  let s=o.size*f;
  if(o.kind==='chip')g.put('chip',x,y,z,t*5,s,s,s,o.ang+3*t,t*7,o.col);
  else if(o.kind==='smoke')g.put('glow',x,y,z,0,.29+t,.2+t,.25,0,0,o.col,.25*f);
  else g.put('glow',x,y,z,0,s,s*2.47,1,0,o.ang+3*t,o.col,.88*f)
 }
 const m=c.map,t=c.time;
 if(m===1||m===2){
  const n=options.gentle?14:m===1?58:167;
  for(let k=0;k<n;k++){
   const x=24*hash(4*k+137)-12+sin(t*1.62+k)*1.06;
   const y=11-((t*(.72+1.41*hash(k*76+379))+13*hash(k*269))%11);
   const z=(hash(k+4)*41+(41-(p.z%41)))%41-7;
   if(z< -4.9||abs(x)>c.aspect*(z+10)*.71+2)continue;
   let d=(m===2?.024:.108)+.039*hash(76+k);
   if(m===1&&!g.lite){
    g.put('fallLeaf',x,y,z,cos(t+k),d,d*1.132,d,.631*sin(t+k),t*2.25+k,k%2?'#ed5712':'#ee8a22');
    continue
   }
   g.put('dust',x,y,z,m===2?0:cos(t+k),d,d*(m===2?1:1.96),d,.34*sin(t+k),t*2.56+k,m===2?'#ffffff':k%2?'#ff4621':'#ffbe32',.78);
  }
 }
 if(m===3&&!options.gentle&&!g.lite){
  for(let k=0;k<(g.tier>0?272:73);k++){
   let z=(hash(k+23)*34+34-p.z%34)%34-6.73;
   let x=29*hash(234*k+17)-14.5+.11*cos(k+t*.061);
   if(abs(x)>(z+11)*c.aspect*.5+1.6)continue;
   let y=10-(t*(14.6+5.1*hash(k+55))+10*hash(k+180))%10;
   let length=.121+.136*hash(k+73);
   g.put('dust',x,y,z,0,.012,length,1,.28,.073,'#c2deff',.168+.096*hash(k+1289))
  }
 }
 if(p.heat>.1&&!p.dead){
  for(let i=0;i<19;i++){
   let x=(hash(i+418)*.74+1.31)*(i%2?1:-1)+p.x*LANE,z=((i*2.46+t*11)%5)-4.24,y=hash(i*4352+231)*1.08+.14;
   const w=.024+.034*hash(i+134);
   g.put('trail',x,y,z,.07*p.tilt,w,.07,1.77,.083,0,i%3?'#ffd582':TEAM[p.i],p.heat*.71)
  }
 }
}
// High-resolution overlay for speed lines, steering drops and side-specific feedback.
function screenEffects(ctx,c,p,fx,w,h){
 const t=c.time,hot=p.heat,who=TEAM[p.i],focus=w*(soloSeat()===1?.25:soloSeat()===2?.75:.5);
 if(hot>.03||fx.spark>0){
  ctx.save();
  let a=max(fx.spark,hot*.86);
  ctx.globalAlpha=.5*a;
  let grd=ctx.createRadialGradient(focus,h*.56,.21*min(w,h),focus,h*.56,.59*max(w,h));
  grd.addColorStop(0,'#ffffff00');grd.addColorStop(.6,who+'00');grd.addColorStop(1,who+'a8');ctx.fillStyle=grd;
  ctx.fillRect(0,0,w,h);
  for(let j=0;j<56;j++){
   let k=j*2.399,b=hash(j*414+85),s=((t*2.81+b*5)%1)*.44+.37;
   let x=cos(k)*w,y=sin(k)*h;
   ctx.fillStyle=j%4===1?'#fff1a7':j%2?who:'#f6ffff';
   ctx.globalAlpha=(.3+.44*b)*a;
   ctx.beginPath();ctx.moveTo(focus+x*s,h*.4+y*s);
   ctx.lineTo(focus+x*(s+.263)-y*.0054,h*.4+y*(s+.263)+x*.0054);
   ctx.lineTo(focus+x*(s+.263)+y*.0054,h*.4+y*(s+.263)-x*.0054);
   ctx.fill()
  }
  ctx.restore();
 }
 const hit=max(p.bump,fx.shieldPop);
 if(hit>.054){
  let grad=ctx.createRadialGradient(focus,h*.56,min(w,h)*.132,focus,h*.56,Math.hypot(w,h)*.537);
  const col=p.bump>=fx.shieldPop?'#ff2916':'#81ffff';
  grad.addColorStop(0,col+'00');grad.addColorStop(.45,col+'05');grad.addColorStop(1,col+'ce');
  ctx.globalAlpha=hit;ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
 }
 if(!p.dead&&p.y>.27){
  let [x,y]=projectPoint(c,p.x*LANE,.07,0);
  ctx.strokeStyle=who;ctx.lineWidth=2.7;
  ctx.globalAlpha=.69;ctx.beginPath();ctx.ellipse(x*w,y*h,h*.142,h*.051,0,0,TAU);ctx.stroke();ctx.globalAlpha=1;
 }
}

