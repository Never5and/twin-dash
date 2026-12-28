// Local event coordinates: x is centred on the driver's view, y grows down.
// All time limits use the fixed-step game clock. A pause never advances a cue.
const skillSections=['点阵突袭','移动追击','轨迹斩击','方向指令','拖拽投送','时机反击','长按控能','双指协作','记忆破译','组合终结'];
const spaceId=n=>String(n+1).padStart(3,'0');
const pt=(x,y,l='',o={})=>({x,y,l:''+l,...o});
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const mixPoint=(a,b,t)=>pt(lerp(a.x,b.x,t),lerp(a.y,b.y,t));
const arrayOf=(n,fn)=>Array.from({length:n},(_,j)=>fn(j));
const list=n=>arrayOf(n,i=>i);
function pickOrder(r,a){
 const b=[...a];
 for(let h=b.length-1;h>0;h--){let j=floor(r()*(h+1));[b[j],b[h]]=[b[h],b[j]]}
 return b
}
// A new deal contains ten randomly permuted rounds of ten families.
// Each half-round draws five distinct families. Every ID is used exactly once
// before a reshuffle. Neither driver can alter the other's future requests.
function issueHand(seed,at){
 const block=floor(at/100),j=at%100,round=floor(j/10);
 const r=randomStream(hash((seed^0x32477)+block*31109)*4294967296|0);
 const ids=arrayOf(10,()=>pickOrder(r,list(10)));
 let family;
 for(let k=0;k<=round;k++)family=pickOrder(r,list(10));
 const group=family[j%10];
 return group*10+ids[group][round]
}
function dealBoss(seed,n){return arrayOf(5,j=>issueHand(seed,(n-1)*5+j))}
function dealRoad(seed,n){
 const lap=Math.ceil(n/2),avoid=new Set(dealBoss(seed,lap));
 if(lap>1)dealBoss(seed,lap-1).forEach(k=>avoid.add(k));
 let at=(n-1)*3;
 if(n%2===0)avoid.add(dealRoad(seed,n-1));
 while(true){const k=issueHand(seed^0x43ac9,at++);if(!avoid.has(k))return k}
}
function handSeed(seed,world,n,id,mode){
 return (hash(seed^Math.imul(n,714431)^Math.imul(id+1,500111)^Math.imul(world+2,190019)^Math.imul(mode+3,33191))*4294967296)>>>0
}
function trialKit(seed){
 const r=randomStream(seed|0),f=(lo,hi)=>lerp(lo,hi,r()),int=(a,b)=>floor(f(a,b+1));
 const sign=()=>r()<.5?-1:1,take=a=>a[floor(r()*a.length)],sh=a=>pickOrder(r,a);
 const ids=n=>sh(list(n));
 function dot(x=0,y=490,l='',ax=36,ay=32){return pt(x+f(-ax,ax),y+f(-ay,ay),l)}
 function grid(n,labels=[],fixed=false){
  const rows=n>8?3:2,cols=n<=4?2:n<=6||n===9?3:4;
  const points=[];
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
   let x=(k-(cols-1)/2)*(cols===4?289:cols===3?368:561);
   let y=rows===2?361+j*261:291+j*194;
   points.push(dot(x,y,'',cols===4?23:40,rows===3?8:26))
  }
  const ps=(fixed?points:sh(points)).slice(0,n);
  ps.forEach((p,i)=>p.l=''+(labels[i]??''));
  return ps
 }
 // Strokes are independently mirrored, translated and stretched each draw.
 function shape(coords,lockX=false,lockY=false){
  let sx=(lockX?1:sign())*f(.86,1.055),sy=(lockY?1:sign())*f(.865,1.02);
  const ox=f(-45,45),oy=f(-25,26);
  return coords.map(([x,y])=>pt(x*sx+ox,490+y*sy+oy))
 }
 function taps(hint,nodes,order,extra={}){
  return {kind:'tap',hint,nodes,order,r:65,budget:1.01+.343*order.length,...extra}
 }
 function flash(n=4,extra={}){
  let nodes=grid(6);
  return taps('连续点亮跳出的黄点',nodes,ids(6).slice(0,n),{lit:true,hide:true,budget:.86+.406*n,...extra})
 }
 function trace(hint,path,budget=2.53,r=89){
  return {kind:'trace',hint,path,r,budget}
 }
 function swipe(hint,angles,rule='read',extra={}){
  const base=dot(0,540,'',243,76);
  return {kind:'swipe',hint,angles,rule,base,budget:.91+angles.length*.467, ...extra}
 }
 function drag(hint,jobs,extra={}){
  return {kind:'drag',hint,jobs,budget:.96+jobs.length*.846,...extra}
 }
 function time(hint,style,count=1,extra={}){
  const waits=arrayOf(count,(_,i)=>i?f(.47,.94):f(.97,1.568));
  const window=f(.415,.58);
  return {kind:'time',hint,style,waits,window,spots:grid(max(2,count)).slice(0,count),budget:waits.reduce((v,k)=>v+k,0)+window*count+.48,...extra}
 }
 function hold(hint,point,length=f(.67,1.18),extra={}){
  return {kind:'hold',hint,point,length,budget:1.29+length,...extra}
 }
 function duo(hint,paths,length=0,extra={}){
  return {kind:'duo',hint,paths,length,budget:2.56+length,...extra}
 }
 const job=(a,b,name='A',etc={})=>({a,b,name, ...etc});
 return {r,f,int,sign,sh,ids,take,dot,grid,shape,taps,flash,trace,swipe,drag,time,hold,duo,job}
}
function trialNode(node,t){
 if(!node.move)return node;
 const {x,y}=node,m=node.move,u=m.speed*t+m.a;
 switch(m.type){
  case 'orbit':return {...node,x:x+m.w*cos(u),y:y+m.h*sin(u)};
  case 'bob':return {...node,x:x+m.w*sin(u),y:y+m.h*cos(u*1.35)};
  case 'drift':return {...node,x:x+m.w*sin(u),y:y+m.h*sin(u)};
  case 'saw':return {...node,x:x+m.w*(2*abs(2*((u%1+1)%1)-1)-1),y:y+m.h*cos(u*TAU)};
  case 'eight':return {...node,x:x+m.w*cos(u),y:y+m.h*sin(2*u)};
  case 'zoom':return {...node,x:x+m.w*sin(u),y:y+m.h*sin(u*2.1)};
  default:return node
 }
}
function pointMotion(node,type,w,h,speed,a){return {...node,move:{type,w,h,speed,a}}}
// Slow moving targets as well as the timer. Gesture planning and rendering
// both consume these same nodes. Shared endpoints must be scaled only once.
function easeStep(s,slowed){
 const nodes=[...(s.nodes||[]),s.point];
 for(const job of s.jobs||[])nodes.push(job.a,job.b);
 for(const node of nodes)if(node?.move&&!slowed.has(node.move)){
  node.move.speed*=.61;slowed.add(node.move)
 }
 if(s.band)s.band*=1.8;
 if(s.preview)s.preview*=1.5
}
function createTrial(id,seed,scale=1,easy=false){
 const spec=SKILLS[id],raw=spec[2](trialKit(seed));
 const steps=Array.isArray(raw)?raw:[raw];
 const slowed=easy?new Set():null;
 const c={id,seed,title:spec[0],steps,step:0,t:0,real:0,done:false,lost:false,mistakes:0,miss:0,msg:'',pulses:0,progress:0,scale};
 if(easy)c.easy=true;
 c.limit=steps.reduce((sum,s)=>sum+s.budget,steps.length>1?.22:0)*scale;
 for(const s of steps){
  s.t=0;s.idx=0;s.charge=0;s.doneIds=[];s.preview=s.preview||0;s.age=0;
  s.pulseAt=-10;s.since=0;
  if(s.kind==='time'){
   s.window*=easy?1.85:.58+.42*scale;
   s.waits=s.waits.map(t=>t*(easy?1.22:scale));
  }
  if(s.preview>0)c.limit+=s.preview*((easy?1.5:1)-scale);
  if(easy)easeStep(s,slowed);
  resetTrialStep(s)
 }
 return c
}
function currentStep(c){return c.steps[c.step]}
function resetTrialStep(s){
 s.contacts=[null,null];s.held=[false,false];s.cursors=[0,0];s.trails=[null,null];s.started=[0,0];
 s.lifted=false;s.block=false;s.via=0;
}
function trialClear(c){
 if(c&&!c.done&&!c.lost){
  const s=currentStep(c);resetTrialStep(s);
  if(s.kind==='hold'||s.kind==='duo')s.charge=0
 }
}
function cueTime(s){return s.t-s.since}
function timeOpen(s){
 const elapsed=cueTime(s),start=s.waits[s.idx];
 return elapsed>=start&&elapsed<=start+s.window
}
function hasBoth(s){return [0,1].every(k=>s.held[k]||s.contacts[k]!==null)}
function strokeDone(s,i,path){return s.cursors[i]===path.length}
function completeDuo(s){return hasBoth(s)&&s.paths.every((line,i)=>strokeDone(s,i,line))}
function trialPass(c){
 if(c.done||c.lost)return;
 c.pulses++;c.miss=0;c.msg='';
 if(c.step===c.steps.length-1){c.done=true;c.progress=1;return}
 c.step++;c.progress=c.step/c.steps.length
}
function trialError(c,msg='再试一次',penalty=.205){
 if(c.done||c.lost)return;
 c.mistakes++;c.t+=penalty*(c.easy?.4:1);c.miss=.34;c.msg=msg;
 if(c.t>=c.limit)c.lost=true
}
function partial(c,s,total){
 c.pulses++;c.miss=0;c.msg='';s.idx++;
 c.progress=(c.step+s.idx/total)/c.steps.length;
 if(s.idx>=total)trialPass(c)
}
function trialTick(c,dt){
 if(c.done||c.lost)return;
 const s=currentStep(c);c.t+=dt;c.real+=dt;s.t+=dt;s.age+=dt;c.miss=max(0,c.miss-dt);
 if(c.t>=c.limit){c.lost=true;return}
 for(let k=0;k<2;k++)if(s.contacts[k]!==null)s.started[k]+=dt;
 if(s.kind==='time'&&cueTime(s)>s.waits[s.idx]+s.window){c.lost=true;return}
 if(s.kind==='hold'){
  let has=s.contacts[0]!==null,at=trialNode(s.point,s.t);
  if(has&&gap(s.trails[0],at)>(c.easy?153:121)){
   resetTrialStep(s);has=false;trialError(c,'跟住移动的圆点',.105)
  }
  if(has)s.charge+=dt;
  else if(s.memory)s.charge=max(0,s.charge-dt*.24);
  else s.charge=0;
  if(s.band&&s.charge>s.length+s.band){
   s.charge=0;resetTrialStep(s);trialError(c,'过量，请在绿区松开',.14)
  }else if(!s.band&&s.charge>=s.length)trialPass(c)
 }else if(s.kind==='duo'){
  const ok=completeDuo(s);
  s.charge=ok?s.charge+dt:max(0,s.charge-dt*2);
  if(ok&&s.charge>=s.length)trialPass(c)
 }
}
// Segment projection accepts fast strokes even when a WebView coalesces
// several pointer samples. Ordered corners must still be traversed.
function segmentDist(p,a,b){
 let x=b.x-a.x,y=b.y-a.y;
 return gap(p,mixPoint(a,b,clamp(((p.x-a.x)*x+(p.y-a.y)*y)/max(1,x*x+y*y))))
}
function followPath(c,s,k,pos,line,r){
 if(c.easy)r*=1.26;
 let j=s.cursors[k],last=s.trails[k];
 if(!j||j>line.length)return false;
 const n=max(1,Math.ceil(gap(last,pos)/28));
 for(let t=1;t<=n;t++){
  let p=mixPoint(last,pos,t/n);
  if(j>=line.length){if(gap(p,line[j-1])>r*1.52)return false;continue}
  if(segmentDist(p,line[j-1],line[j])>r)return false;
  if(gap(p,line[j])<min(r*.81,c.easy?78:60,gap(line[j-1],line[j])*(c.easy?.4:.31))){
   j++;c.pulses++
  }
 }
 s.cursors[k]=j;s.trails[k]=pos;return true
}
function dropHand(s,k){
 s.contacts[k]=null;
 if(!s.held[k]){s.cursors[k]=0;s.trails[k]=null}
 s.started[k]=0
}
function trialAbort(c,id){
 if(!c||c.done||c.lost)return;
 let s=currentStep(c),k=s.contacts.indexOf(id);if(k===-1)return;
 dropHand(s,k);
 if(s.kind==='duo'||s.kind==='hold')s.charge=0;
 if(s.anchor&&!s.held[0]){s.idx=0;s.doneIds=[]}
}
function trialInput(c,kind,id,x,y,assist=false){
 if(!c||c.done||c.lost||!Number.isFinite(x+y)||id==null)return false;
 const s=currentStep(c),pos=pt(x,y),down=kind==='down',up=kind==='up';
 const k=s.contacts.indexOf(id);
 if(down&&k!==-1||s.t<s.preview)return false;
 if(!down&&k<0)return false;
 const slack=c.easy?22:0;
 const grip=j=>{s.contacts[j]=id;s.trails[j]=pos;s.started[j]=0;s.cursors[j]=1};
 const bad=(msg,t)=>{trialError(c,msg,t);return false};
 if(s.kind==='tap'){
  if(s.anchor){
   if(down&&!s.held[0]&&s.contacts[0]===null){
    if(gap(pos,s.anchor)>99+slack)return bad('先按住锁点');
    grip(0);s.held[0]=assist;c.pulses++;return true
   }
   if(k===0&&(up||gap(pos,s.anchor)>126+slack)){trialAbort(c,id);return true}
   if(k===0)return true
  }
  if(!down)return false;
  let i=-1,d=Infinity;
  s.nodes.forEach((p,n)=>{
   const dist=gap(pos,trialNode(p,s.t));
   if(dist<d&&dist<=s.r+26+slack){d=dist;i=n}
  });
  if(i<0||s.hide&&i!==s.order[s.idx])return bad('点准目标',.126);
  let rem=s.order.slice(s.idx),j=rem.indexOf(i);
  if(s.pairs){
   if(j<0)return bad('这张已选');
   if(s.idx%2===1&&s.nodes[s.order[s.idx-1]].l!==s.nodes[i].l){
    s.idx--;s.doneIds.pop();return bad('两张不同，请重配')
   }
   j+=s.idx;[s.order[s.idx],s.order[j]]=[s.order[j],s.order[s.idx]];j=0
  }
  if(j<0||!s.any&&j!==0)return bad('顺序有误');
  if(s.any&&j!==0){j+=s.idx;[s.order[s.idx],s.order[j]]=[s.order[j],s.order[s.idx]]}
  s.doneIds.push(i);s.pulseAt=s.t;partial(c,s,s.order.length);return true
 }
 if(s.kind==='swipe'){
  if(down){
   if(s.contacts[0]!==null)return false;
   if(gap(pos,s.origins?.[s.idx]||s.base)>(s.origins?112:159)+slack)return bad('从黄色圆点起划');
   grip(0);s.start=pos;return true
  }
  s.trails[0]=pos;
  const d=gap(pos,s.start),dir=s.angles[s.idx];
  if(!up)return true;
  dropHand(s,0);
  let [lo,hi]=s.lengths?.[s.idx]||[99,9999];
  if(c.easy){lo*=.82;hi*=1.12}
  if(d<lo||d>hi)return bad(d<lo?'再划长些':'缩短划动');
  if(cos(Math.atan2(pos.y-s.start.y,pos.x-s.start.x)-dir)<(c.easy?.79:.871))return bad('方向错了');
  if(c.easy)s.pulseAt=s.t;
  partial(c,s,s.angles.length);return true
 }
 if(s.kind==='trace'){
  if(down){
   if(s.contacts[0]!==null)return false;
   if(gap(pos,s.path[0])>s.r*1.19+slack)return bad('从「起」开始');
   grip(0);s.trails[0]=s.path[0];c.pulses++;return true
  }
  if(!followPath(c,s,0,pos,s.path,s.r)){dropHand(s,0);return bad('沿线经过拐点')}
  if(strokeDone(s,0,s.path))trialPass(c);
  else if(up){dropHand(s,0);return bad('不要中途松手')}
  return true
 }
 if(s.kind==='drag'){
  const job=s.jobs[s.idx],start=trialNode(job.a,s.t),end=trialNode(job.b,s.t);
  if(down){
   if(s.contacts[0]!==null)return false;
   if(gap(pos,start)>104+slack)return bad('按住实心球开始');
   s.via=0;grip(0);c.pulses++;return true
  }
  if(job.hold&&s.started[0]<job.hold&&gap(pos,start)>80+slack){dropHand(s,0);return bad('等充满再拖')}
  if(job.trap&&segmentDist(job.trap,s.trails[0],pos)<job.trap.r+21){dropHand(s,0);return bad('绕开红色雷区')}
  if(job.via&&s.via<job.via.length&&segmentDist(job.via[s.via],s.trails[0],pos)<92+slack){s.via++;c.pulses++}
  s.trails[0]=pos;
  if(up){
   dropHand(s,0);
   if(job.via&&s.via<job.via.length)return bad('先经过沿途光圈');
   if(gap(pos,end)>106+slack)return bad('拖入空圈再松手');
   partial(c,s,s.jobs.length)
  }
  return true
 }
 if(s.kind==='time'){
  const center=s.spots[s.idx];
  if(down){
   if(s.contacts[0]!==null)return false;
   if(gap(center,pos)>123+slack)return bad('点准靶心',.15);
   if(s.onUp){grip(0);return true}
   if(!timeOpen(s))return bad('等变绿再点',.13)
  }else if(up&&s.onUp){
   let held=s.started[0];dropHand(s,0);
   if(!timeOpen(s)||held<.19||gap(pos,center)>145+slack)return bad('先按住，变绿再松')
  }else if(s.onUp&&gap(pos,center)>145+slack){dropHand(s,0);return bad('手指不要离开靶心')}
  else return true;
  s.since=s.t;s.pulseAt=s.t;partial(c,s,s.waits.length);return true
 }
 if(s.kind==='hold'){
  if(down){
   if(s.contacts[0]!==null)return false;
   if(gap(trialNode(s.point,s.t),pos)>112+slack)return bad('按住发光的圆圈');
   grip(0);c.pulses++;return true
  }
  s.trails[0]=pos;
  if(up){
   dropHand(s,0);
   if(gap(trialNode(s.point,s.t),pos)>133+slack){s.charge=0;return bad('请在目标内松手',.13)}
   if(s.band&&s.charge>=s.length&&s.charge<=s.length+s.band)trialPass(c);
   else if(!s.memory){s.charge=0;return bad(s.band?'绿区松开':'按到满格',.13)}
  }
  return true
 }
 if(s.kind==='duo'){
  if(down){
   const d=s.paths.map((v,i)=>s.contacts[i]!=null||s.held[i]?Infinity:gap(v[0],pos)),j=d[0]<d[1]?0:1;
   if(d[j]>107+slack)return bad('按住两个起点');
   grip(j);s.trails[j]=s.paths[j][0];c.pulses++;
   if(s.paths[j].length===1&&assist)s.held[j]=true
  }else{
   const path=s.paths[k];
   if(!followPath(c,s,k,pos,path,104)){dropHand(s,k);return bad('沿指示线移动')}
   if(strokeDone(s,k,path)&&assist)s.held[k]=true
  }
  if(completeDuo(s)&&!s.length)trialPass(c);
  else if(up&&!s.held[k]){dropHand(s,k);s.charge=0}
  else if(up)dropHand(s,k);
  return true
 }
 return false
}
