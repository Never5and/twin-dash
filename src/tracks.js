// Every map owns its obstacle vocabulary, generation patterns and models.
// Three lane cells, left to right: '.' open, X move, U jump, D slide.
const TRACKS=[
 {style:'越浪与横移',explain:'快艇会横扫双道。盯住浪头和漩涡，空道被封时从水面跳过去。',hazards:[
 ['cargo','港口货箱','block','找箱子之间的空道'],['buoy','浮标索','jump','上滑越过缆索'],['plane','贴海飞机','duck','下滑从机翼下穿过'],['crab','横行蟹','swing','避开螃蟹最终停靠的位置'],
 ['wave','翻涌浪墙','wave','跳过浪头或切到空道'],['jet','高压水柱','burst','水柱从泡沫中升起，换到干道'],['eddy','深海漩涡','eddy','避开水雷，上滑越过漩涡'],['skiff','快艇封航','chase','双艇横移，抢占最后的空道'],['net','拖网渔架','curtain','下滑钻网或走侧面空道'],['reef','礁石峡口','hurdle','切到两座礁石之间再跳过低礁']
 ],runs:[[4,7,5],[3,8,1],[2,6,4],[7,9],[5,4,8],[6,2,3],[0,9,7]],weights:[0,1,2,3,4,4,5,6,7,7,8,9]},
 {style:'高低交替',explain:'紧邻的门阵会交替出上滑和下滑。跳起后可以直接下滑俯冲，动作无需等落地。',hazards:[
 ['drum','镇山鼓','block','绕开成组战鼓'],['bamboo','落竹','jump','上滑跃过落竹'],['lantern','灯笼门','duck','压低车身穿过灯笼'],['wheel','滚木轮','swing','看滚动方向提前换道'],
 ['split','双式竹阵','split','看本车道的橙色或紫色箭头'],['fan','铁扇阵','fan','扇阵封路，空隙里要下滑'],['saber','回旋刀阵','saber','横刀每排随机切换高低'],['bell','风铃墙','curtain','绕开风铃或下滑钻过'],['shrine','三相鸟居','triad','一扇封死，另外两扇一高一低'],['spike','木桩连弹','spring','弹起的木桩要上滑，空道可绕行']
 ],runs:[[1,2,1],[2,1,2],[4,6,8],[9,7,9],[6,4,5],[8,1,2],[5,9],[3,4,2]],weights:[0,1,2,3,4,4,5,6,6,7,8,8,9]},
 {style:'连续折返',explain:'积雪让横移稍慢。连环雪门和雪橇阵会接连改变缺口，过第一排就要准备下一次换道。',hazards:[
 ['crystal','蓝冰晶','block','避开尖锐冰晶'],['ridge','碎冰脊','jump','跳过整排冰脊'],['liftbar','缆车横渡','duck','下滑躲开厢体'],['snowball','滚落雪球','swing','提前避开滚动的雪球'],
 ['slalom','连环雪门','slalom','连续找两到三道不同的缺口'],['fissure','冰面裂谷','fissure','起跳越过开裂的冰面'],['icicle','悬冰坠落','fall','落点先亮红，迅速切出危险道'],['sled','雪橇追兵','chase','双橇同时变道，看地面预警找空位'],['tunnel','冰洞窄门','tunnel','找洞口，切入后下滑'],['plow','除雪车队','plow','避开车身，跃过旁边堆起的雪坡']
 ],runs:[[4,6],[7,4],[3,5,8],[6,9,4],[8,2,7],[5,4],[1,3,6]],weights:[0,1,2,3,4,4,4,5,6,7,8,9]},
 {style:'锁定与变相',explain:'黄准星会追踪车辆，变红后再躲。蓝色相位门会翻转，高低箭头稳定后再出手。',hazards:[
 ['reactor','反应堆','block','绕开能量核心'],['laser','离子带','jump','跳过低位红光'],['drone','低空巡航机','duck','下滑避开巡航航线'],['orb','巡逻球','swing','预判巡逻机的横移'],
 ['seeker','追踪光束','seeker','锁住一条车道后立即换道'],['phase','变相光闸','phase','门框收拢后看最终箭头再滑'],['prism','棱镜跃迁','prism','发光的门洞会横移一次再定住'],['disk','切割光盘','disk','从电锯上方跳过或绕行'],['taxi','悬浮车流','flyby','切换到航道以外或下滑穿车底'],['twin','双重锁区','twin','等双束锁定，立刻移到唯一缺口']
 ],runs:[[4,5],[6,9],[7,8,4],[5,6,2],[9,7],[4,8,1],[6,5,9]],weights:[0,1,2,3,4,4,5,5,6,7,8,9,9]}
];
const WAYS=[-1,0,1];
function laneCells(at,here,elsewhere){return WAYS.map(j=>j===at?here:elsewhere).join('')}
function pinMask(cells){return WAYS.reduce((n,k)=>cells[k+1]==='X'?n|bit(k):n,0)}
function activeCells(e,p){
 if(e.tracks){
  if(!p?.lock||p.lock.id!==e.id)return '...';
  return p.lock.cells
 }
 return e.cells
}
function hazardMask(e,p){return pinMask(activeCells(e,p))}
function gateAction(e,lane,p){
 if(!e.cells)return e.type;
 return ({'X':'block','.':'safe','U':'jump','D':'duck'})[activeCells(e,p)[clamp(lane,-1,1)+1]]
}
function moveSpan(z){return smooth((z-9)/25)}
function movingLane(e,z){return lerp(e.to,e.from,moveSpan(z))}
function wantsAction(e){return /[UD]/.test(e.cells)}
function bestWay(cells,lane){
 const order=[...WAYS].sort((a,b)=>abs(a-lane)-abs(b-lane));
 return order.find(x=>cells[x+1]==='.')??order.find(x=>cells[x+1]!=='X')??0
}
function lockOn(p,e){
 let lane=Math.round(p.x),safe=lane?0:e.dir;
 p.lock={id:e.id,lane,cells:e.type==='twin'?laneCells(safe,'.','X'):laneCells(lane,'X','.')};
}
class Course{
 constructor(seed,world,pace=PACES.fast){
  this.pace=pace;this.world=world;this.rand=randomStream(seed>>>0);
  this.events=[];this.gems=[];this.z=0;this.section=0;this.seq=0;this.guide=0;this.last=null;
  this.bossNo=0;this.qNo=0;this.stageBag=[];this.opening=[];
  this.extend(455)
 }
 extend(need){while(this.z<need)this.sectionOfRoad()}
 append(e){e.id=this.seq++;e.z=this.z;this.events.push(e)}
 group(n){
  const bank=TRACKS[this.world],r=this.rand,block=[];
  const choose=arr=>arr[floor(r()*arr.length)];
  if(!this.opening.length)this.opening=pickOrder(r,list(10));
  if(!this.stageBag.length)this.stageBag=pickOrder(r,bank.runs);
  let pattern=this.stageBag.pop();
  if(this.section===1&&this.pace.easy){
   // A clear introduction to steering, then a single jump or duck.
   const first=[0,choose([1,2])];
   this.opening=this.opening.filter(k=>!first.includes(k));
   return first
  }
  if(this.section===1){
   const pool=[[0,1,3,4,5,8],[0,1,2,3,4,7],[0,1,2,3,4,5],[0,1,2,3,4,5]][this.world];
   block.push(choose(pool));
  }
  if(pattern.length<=n-block.length)block.push(...pattern);
  while(block.length<n){
   const missed=this.opening.filter(k=>!block.includes(k)),fill=missed.length?choose(missed):choose(bank.weights);
   if(block.at(-1)===fill&&block.length)block.unshift(fill);else block.push(fill)
  }
  if(this.section>1&&r()<.52)block.unshift(...block.splice(-1));
  this.opening=this.opening.filter(x=>!block.includes(x));
  return block.slice(0,n)
 }
 build(key){
  const [type,title,style]=TRACKS[this.world].hazards[key];
  const r=this.rand,sign=()=>r()<.5?-1:1,u=()=>floor(r()*3)-1;
  const pick=u(),dir=sign(),side=sign();
  const e={key,type,title,style,dir,from:pick,to:pick,cells:'...'};
  switch(style){
   case 'block':e.cells=this.pace.easy&&this.section===1?'.X.':this.section>1&&r()<.64?laneCells(pick,'.','X'):laneCells(pick,'X','.');break;
   case 'jump':case 'fissure':e.cells='UUU';break;
   case 'duck':e.cells='DDD';break;
   case 'swing':e.from=pick?0:sign();e.cells=laneCells(pick,'X','.');break;
   case 'wave':case 'spring':case 'disk':e.cells=laneCells(pick,'.','U');break;
   case 'split':e.cells=laneCells(pick,r()<.5?'U':'D','?').replaceAll('?',r()<.5?'D':'U');
    if(e.cells==='UUU'||e.cells==='DDD')e.cells=laneCells(pick,'D','U');
    e.above=pinMask(e.cells.replaceAll('U','X'));break;
   case 'slalom':e.safe=pick;e.cells=laneCells(pick,'.','X');break;
   case 'burst':case 'fall':e.cells=laneCells(pick,'.','X');break;
   case 'chase':case 'prism':e.cells=laneCells(pick,'.','X');e.from=pick?0:sign();break;
   case 'eddy':e.cells=laneCells(pick,'X','U');break;
   case 'curtain':e.cells=laneCells(side,'.','D');break;
   case 'hurdle':e.cells=laneCells(pick,'U','X');break;
   case 'fan':case 'tunnel':e.cells=laneCells(pick,'D','X');break;
   case 'saber':case 'phase':e.cells=r()<.5?'DDD':'UUU';break;
   case 'triad':e.cells=pickOrder(r,['D','X','U']).join('');break;
   case 'plow':e.cells=pickOrder(r,['U','X','.']).join('');break;
   case 'flyby':e.cells=laneCells(pick,'.','D');e.from=pick?0:sign();break;
   case 'seeker':case 'twin':e.tracks=true;break;
   default:throw Error('unknown route family '+style)
  }
  return e
 }
 row(e,afterGate){
  const r=this.rand,prev=this.last;
  let lane=e.tracks?(this.guide?0:e.dir):bestWay(e.cells,this.guide);
  let gap=31.85+r()*5.5+(.34*max(0,6-this.section));
  // Reserve extra road for recovery and for two swipes plus a vertical
  // action. Relative intervals continue shrinking as the race heats up.
  if(prev){
   const up=e.cells.includes('U')&&prev.cells.includes('U'),down=e.cells.includes('D')&&prev.cells.includes('D');
   const two=abs(lane-this.guide)===2||e.cells[1]==='X'&&e.cells.split('').filter(k=>k==='X').length>=2||e.cells[1]!=='.'&&e.cells.split('').filter(k=>k==='.').length===1;
   if(up||down)gap=max(gap,44.2);
   if(wantsAction(e)&&e.cells.includes('X'))gap=max(gap,44.8);
   if(two)gap=max(gap,(wantsAction(e)&&!e.cells.includes('.')?55.4:45.5)+(this.world===2?3.3:0));
   if(e.tracks||['prism','phase','chase','flyby'].includes(e.style))gap=max(gap,e.style==='twin'?46.5:41);
   if(e.style==='slalom'&&e.part>1)gap=32.65+r()*2.66;
  }
  this.z+=!this.seq?55:afterGate?max(49,gap):gap;
  this.append(e);
  if(!e.tracks){
   const action=gateAction(e,lane),jump=action==='jump',duck=action==='duck';
   const count=jump?4:3;
   for(let k=0;k<count;k++){
    const dz=jump?(k-1.5)*4.51:k*4.35-10.89;
    const y=jump?1+2.21*(1-dz*dz/89):duck?.589:.99;
    this.gems.push({z:e.z+dz,x:lane,y})
   }
  }
  this.guide=lane;this.last=e
 }
 sectionOfRoad(){
  const s=this.section++,r=this.rand,first=s===0;
  if(first)for(let j=0;j<3;j++)this.gems.push({z:9+j*5,x:0,y:.98});
  const n=this.pace.easy?(first?2:s<6?3:4):(first?3:s<3?4:5+(s>6&&r()<.7?1:0));
  const group=this.group(n);
  for(let j=0;j<n;j++){
   const e=this.build(group[j]);
   if(e.style==='slalom'){
    const count=2+Number(!this.pace.easy&&r()<.34&&s>1);
    let at=e.safe;
    for(let k=0;k<count;k++){
     const next=at?0:r()<.5?-1:1;
     const step={...e,part:k+1,total:count,next,safe:at,cells:laneCells(at,'.','X')};
     this.row(step,j===0&&!k);at=next
    }
   }else this.row(e,j===0)
  }
  this.z+=s%3===2?56:42;
  if(s%3===2){
   this.append({type:'boss',number:++this.bossNo});this.z+=7;this.guide=0
  }else{
   this.append({type:'qte',number:++this.qNo});this.z+=ROAD_SPAN;this.guide=0
  }
  this.last=null
 }
 prune(at){
  while(this.events.length&&this.events[0].z<at-33)this.events.shift();
  while(this.gems.length&&this.gems[0].z<at-30)this.gems.shift()
 }
}
