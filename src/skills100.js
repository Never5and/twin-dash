// Each entry is a named, authored challenge with its own rule. The builder
// consumes an isolated seeded random stream. Renderers never draw randomness.
const DIG=n=>list(n).map(i=>i+1);
const ARCS=[0,PI*.5,PI,-PI*.5];
const inkCodes=['◆','●','▲','■','★','＋'];
// Keep the six-symbol pool, but every selection panel has exactly four touch targets.
function markCode(g,n=4){
 const icons=g.sh(inkCodes).slice(0,4),v=g.grid(4,icons);
 const order=g.ids(4).slice(0,n);
 return g.taps('从左到右，按上方顺序点图形',v,order,{r:78,ribbon:order.map(i=>icons[i]),budget:1.37+.395*order.length})
}
function sealPath(g,arr,h='按线从「起」划到「终」',budget=2.68){return g.trace(h,g.shape(arr),budget)}
function ringPattern(g,n,w=385,h=167){
 const phase=g.f(-.53,.53),angle=g.sign()*TAU/n,dx=g.f(-41,41),dy=g.f(-29,29);
 return arrayOf(n,i=>pt(dx+w*cos(phase+i*angle),488+dy+h*sin(phase+i*angle),i+1))
}
function movingTarget(g,type='bob',n=3,w=320,h=126){
 const p=pointMotion(g.dot(0,480,'',56,35),type,w,h,g.sign()*g.f(1.53,2.25),g.f(0,TAU));
 return g.taps('追着黄点连点 '+n+' 次',[p],arrayOf(n,()=>0),{lit:true,quota:true,r:79,budget:1.21+n*.456})
}
function axisPair(g,close=false){
 const a=g.f(-.402,.402),u=cos(a),v=sin(a),ox=g.f(-54,54),oy=g.f(-37,37);
 const points=d=>pt(ox+d*u,491+oy+d*v);
 let ends=[-1,1].map(s=>[points(s*g.f(118,173)),points(s*g.f(403,490))]);
 if(close)ends.forEach(side=>side.reverse());return ends
}
function rail(g,span=370){
 const x=g.sign()*span,y=g.sign()*g.f(72,177);
 return [g.dot(-x,490-y),g.dot(x,490+y)]
}
function aimSequence(g,n,angles=ARCS){
 const a=[];for(let j=0;j<n;j++)a.push(g.take(angles.filter(d=>d!==a[j-1])));
 return a
}
function timePair(g,n){
 const s=g.time('随绿光依次点亮','ring',n);
 s.spots=ringPattern(g,n,303,138);return s
}
function fourWay(g){
 const d=g.sh(ARCS),a=d[0];return [a,a+PI,d[1],d[1]+PI]
}
const SKILLS=[
// 01–10. Selection, filtering, ordered hits and button bursts.
['连锁破核','依次点亮随机排列的所有数字',g=>{
 const n=g.int(4,6);return g.taps('从 1 开始，按从小到大点',g.grid(n,DIG(n)),list(n),{budget:1.05+n*.384})
}],
['末位倒数','从最大的数字倒数，每次减一',g=>{
 const n=g.int(4,6),first=g.int(4,15);
 return g.taps('从最大数开始倒着点',g.grid(n,DIG(n).map(i=>first+i)),list(n).reverse(),{budget:1.36+n*.409})
}],
['两极交替','最小、最大、次小、次大交替',g=>{
 const n=g.take([4,6]);let ids=list(n),o=[];
 while(ids.length)o.push(ids.shift(),ids.pop());
 return g.taps('最小、最大，交替点完',g.grid(n,DIG(n)),o,{budget:1.67+.44*n})
}],
['奇数截击','只点奇数，按从小到大排列',g=>{
 const n=g.take([6,8]);return g.taps('从小到大点所有奇数',g.grid(n,DIG(n)),list(n).filter(i=>i%2===0),{budget:2.91})
}],
['目标清场','从四枚图形中找出全部目标，顺序不限',g=>{
 let shape=g.take(inkCodes),others=inkCodes.filter(x=>x!==shape),n=g.int(2,3);
 return g.taps('找出上方的全部目标',g.grid(4,arrayOf(4,i=>i<n?shape:g.take(others))),list(n),{r:78,wanted:shape,any:true,budget:2.68})
}],
['跳闪追灯','追着忽明忽暗的能量点接力',g=>g.flash(g.int(5,6))],
['装甲拆层','按各点的数字次数敲碎多层装甲',g=>{
 let ns=g.sh([1,2,g.int(2,4),1]),a=list(4).flatMap(j=>arrayOf(ns[j],()=>j));
 return g.taps('每点一次减 1，全部归零',g.grid(4,ns),a,{any:true,countdown:true,budget:1.38+.267*a.length})
}],
['图形电码','对照上方顺序，依次点亮四枚图形',g=>markCode(g)],
['左右击鼓','从发光的一侧起，双鼓交替敲击',g=>{
 const a=g.int(0,1),n=g.int(6,9);
 return g.taps('从黄点起，左右交替敲 '+n+' 次',[g.dot(-279,460,'左',78,88),g.dot(279,516,'右',78,88)],arrayOf(n,j=>(j+a)%2),{lit:true,r:92,budget:1.14+n*.235})
}],
['中继回路','每点完一个外围数字都要回到圆心',g=>{
 let n=g.int(3,4),nodes=ringPattern(g,n,401,187);nodes.push(g.dot(0,490,'回',28,13));
 return g.taps('按数字顺序，每次都点「回」',nodes,list(n).flatMap(j=>[j,n]),{budget:1.36+n*.59,r:62})
}],
// 11–20. Different motions and target-selection rules on a moving field.
['折返飞梭','在横向反弹的飞梭上连续命中',g=>{
 let n=g.int(3,5);let s=movingTarget(g,'saw',n,409,81);s.nodes[0].move.speed=g.f(.31,.481);return s
}],
['卫星连击','追击绕椭圆轨道运行的目标',g=>movingTarget(g,'orbit',g.int(3,4),g.f(255,432),g.f(102,168))],
['换轨追逐','轨道上只有一颗亮星，每次命中都会换星',g=>{
 let n=4,speed=g.sign()*g.f(.65,.96),a=g.f(0,6.2);
 let spots=arrayOf(n,i=>pointMotion(pt(0,490),'orbit',410,183,speed,a+i*TAU/n));
 return g.taps('每次只点轨道上的黄星',spots,g.ids(n),{lit:true,budget:1.45+n*.485,r:63})
}],
['飞行编队','一边平移一边按机号击破编队',g=>{
 let n=g.int(4,6),ps=g.grid(6).slice(0,n),speed=g.f(1.3,2.68),a=g.f(0,TAU);
 return g.taps('按 1 到 '+n+' 点移动编号',ps.map((p,i)=>pointMotion({...p,l:String(i+1)},'drift',94,43,speed,a)),list(n),{budget:1.4+n*.445})
}],
['真假流星','在四个移动图案里追击唯一的星星',g=>{
 // 308 units between centres minus two 72-unit swings leaves at least
 // 34 units between button faces, including at opposite motion extrema.
 let ps=g.sh([-462,-154,154,462]).map((x,i)=>pointMotion(pt(x,487,['★','◆','▲',g.take(['■','＋','●'])][i]),'bob',g.f(31,72),g.f(95,169),g.f(1.58,2.85),g.f(0,TAU)));
 return g.taps('只追着 ★ 点 4 次',ps,[0,0,0,0],{budget:2.73,quota:true})
}],
['双轨轮转','上下两条弹跳轨道交替点亮',g=>{
 let ps=[354,624].map((y,i)=>pointMotion(g.dot(0,y,i?'下':'上',48,10),'saw',365,45,g.f(.33,.49),g.r()));
 return g.taps('上下两轨交替追击',ps,[0,1,0,1,0],{lit:true,budget:3.27,r:75})
}],
['蛇形巡游','追着蛇形运动目标完成连击',g=>movingTarget(g,'eight',g.int(4,5),g.f(260,400),g.f(110,161))],
['空中扫雷','在漂动阵列中依次清除所有带加号的目标',g=>{
 let n=g.int(2,3),ps=g.grid(4).map((p,i)=>pointMotion({...p,l:i<n?'＋':'×'},'bob',65,31,g.f(1,3),g.f(0,6)));
 return g.taps('点完所有 ＋，避开 ×',ps,list(n),{r:74,any:true,budget:2.735})
}],
['弹跳倍击','按剩余层数反复击破三个跳动的圆点',g=>{
 const ns=g.sh([1,2,g.int(2,3)]),ps=ns.map((count,j)=>pointMotion(g.dot((j-1)*349,492,count,53,22),'drift',42,161,g.f(1.5,2.6),g.f(0,6)));
 return g.taps('追点弹球，层数全部归零',ps,list(3).flatMap(i=>arrayOf(ns[i],()=>i)),{any:true,countdown:true,budget:3.316})
}],
['环形倒追','反向读数，依次点击旋转的编号',g=>{
 const k=g.f(-.29,.29),v=g.sign()*g.f(.522,.953);
 const ps=arrayOf(5,i=>pointMotion(pt(0,492,i+1),'orbit',387,179,v,k+i*TAU/5));
 return g.taps('按 5、4、3、2、1 追击',ps,[4,3,2,1,0],{budget:3.87})
}],
// 21–30. Authored geometries, multi-stroke draws and self-crossing paths.
['对角斩击','沿随机倾斜的直线一划到底',g=>g.trace('从「起」直划到「终」',rail(g,g.f(330,468)),1.919,99)],
['折角回旋','向上或向下转弯，保持手指不断开',g=>sealPath(g,[[-431,155],[g.f(-153,132),-163],[416,145]],'贴住折线连续划过拐角',2.228)],
['雷电三折','中途折返，描完整道闪电',g=>sealPath(g,[[-424,-166],[141,-63],[-137,56],[424,159]],'沿闪电线一笔划到底',2.985)],
['阶梯突进','沿水平和垂直的直角台阶移动',g=>sealPath(g,[[-441,159],[-148,159],[-148,4],[159,4],[159,-168],[441,-168]],'顺着台阶逐个转弯',3.11)],
['山峰连线','以连续的峰谷节奏画出双折线',g=>sealPath(g,[[-451,133],[-234,-162],[0,108],[216,-162],[451,129]],'沿双峰线划过每个转角',3.29)],
['回环封印','沿菱形绕一圈，在出发处封口',g=>{
 let s=sealPath(g,[[-410,0],[0,-190],[410,0],[0,190],[-410,0]],'沿菱形一圈，回到起点',3.167);s.closed=true;return s
}],
['交叉双刃','两次独立划动完成交叉斩',g=>{
 const a=g.shape([[-391,-162],[391,162],[391,-162],[-391,162]]);
 return [g.trace('第一刀，沿斜线划过',a.slice(0,2),1.779,97),g.trace('松手，再划第二刀',a.slice(2),1.458,97)]
}],
['弧月切割','贴住弧线，不能只连接两端',g=>{
 const h=g.f(149,193);
 return sealPath(g,arrayOf(10,i=>[-419*cos(i*PI/9),h-2*h*sin(i*PI/9)]),'贴住弧线，从起点划到终点',2.551)
}],
['双环穿越','在交叉点换环，一笔完成横向双环',g=>{
 let s=sealPath(g,arrayOf(17,i=>[-413*sin(i*PI/8),157*sin(i*PI/4)]),'跟随箭头画横向 8 字',4.355);s.closed=true;return s
}],
['内旋收束','先绕外框，再折入中心',g=>sealPath(g,[[-387,171],[421,171],[421,-179],[-421,-179],[-421,5],[103,5]],'沿外框转入中央终点',3.99)],
// 31–40. Discrete swipes. Arrows are presented in their source order.
['疾风指令','每个箭头都要单独划一次',g=>g.swipe('按顺序照箭头划，每次抬手',aimSequence(g,g.int(3,5)))],
['反向操纵','向提示箭头的相反方向划动',g=>g.swipe('每次朝箭头的反方向划',aimSequence(g,3),'opposite',{budget:2.916})],
['斜向突围','按三条斜向指令划动',g=>g.swipe('按顺序斜划，每次抬手',aimSequence(g,3,ARCS.map(x=>x+PI/4)),'read',{budget:2.824})],
['倒带指令','从最右侧开始读箭头',g=>g.swipe('从右往左，照箭头逐个划',aimSequence(g,4),'reverse',{budget:3.13})],
['镜面偏转','仅左右方向互换，上下仍按原方向',g=>g.swipe('左右反划，上下照划',g.sh(ARCS),'mirror',{budget:3.486})],
['定点弹射','在指定起点沿箭头方向出发',g=>{
 const spots=g.grid(4).slice(0,3).map(q=>({...q,y:q.y<490?q.y+61:q.y}));
 const dirs=spots.map(p=>g.r()<.5?p.x>0?PI:0:p.y>490?-PI/2:PI/2);
 return g.swipe('从每个黄点按箭头划出',dirs,'read',{origins:spots,budget:3.535})
}],
['长短冲刺','分辨距离，短划和长划交替',g=>{
 let a=g.int(0,1);
 const s=g.swipe('短划约一格，长划三格',aimSequence(g,3),'read',{lengths:arrayOf(3,j=>(j+a)%2?[257,1900]:[65,212]),budget:3.244});
 s.origins=s.angles.map(d=>pt(clamp(s.base.x,-212,212),sin(d)>.5?g.f(415,456):sin(d)<-.5?g.f(658,702):s.base.y));
 return s
}],
['旋转译码','将每个方向顺时针转九十度后划动',g=>g.swipe('按箭头顺时针转 90° 后划',aimSequence(g,3),'turn',{budget:3.428})],
['回弹连招','按两组相反的方向连续折返',g=>g.swipe('每个箭头先照划，再反划',fourWay(g),'return',{budget:3.184})],
['隔位取令','跳过灰色诱饵，只执行黄色指令',g=>{
 let active=aimSequence(g,3),mask=g.sh([1,1,1,0,0,0]),a=0;
 return g.swipe('跳过灰箭头，只划黄箭头',active,'pick',{mask,decoys:mask.map(m=>m?active[a++]:g.take(ARCS)),budget:2.989})
}],
// 41–50. Carry a piece, optionally visiting gates, charging, or avoiding mines.
['精确投递','抓住实心球，在目标圈内抬手',g=>{
 const [a,b]=rail(g,g.f(285,441));return g.drag('把实心球拖入空圈再松手',[g.job(a,b)],{budget:1.99})
}],
['双仓调度','依次搬运两件货物，投向不同位置',g=>{
 let p=g.grid(4);
 return g.drag('分别把 A、B 拖进各自空圈',[g.job(p[0],p[1],'A'),g.job(p[2],p[3],'B')],{showJobs:true,budget:3.067})
}],
['连环运输','上一站的终点是下一站的起点',g=>{
 const p=ringPattern(g,4,411,169);return g.drag('每到一站松手，再运到下一站',list(3).map(i=>g.job(p[i],p[i+1],i+1)),{budget:3.71})
}],
['穿环投送','拖动物体穿过中转点再放下',g=>{
 let d=g.sign(),a=g.sign();
 return g.drag('先穿过小光圈，再拖入终点',[g.job(g.dot(-390*d,482+a*107),g.dot(390*d,487+a*119),'A',{via:[g.dot(0,486-a*163)]})],{budget:2.891})
}],
['禁区绕行','拖动时沿空白区域绕开红色雷区',g=>{
 const h=g.sign(),d=g.sign(),trap=pt(g.f(-104,104),486+h*g.f(55,96),'',{r:g.f(101,133)});
 return g.drag('绕开红雷，拖到另一边',[g.job(g.dot(-413*d,490+66*h),g.dot(413*d,496+66*h),'A',{trap})],{budget:2.869})
}],
['移动泊位','跟准上下移动的空圈，松手交付',g=>{
 const s=g.sign(),a=g.dot(-371*s,475,'',54,119);
 const b=pointMotion(g.dot(334*s,478),'bob',79,163,g.f(1.7,2.5),g.f(0,6));
 return g.drag('把球拖进移动的空圈',[g.job(a,b)],{budget:2.562})
}],
['捕获飞弹','按住移动物体，拖回静止的回收点',g=>{
 const s=g.sign(),a=pointMotion(g.dot(-208*s,488),'eight',165,146,g.f(1.7,2.4),g.f(0,6));
 return g.drag('抓住移动球，拖进空圈',[g.job(a,g.dot(399*s,472,'',54,100))],{budget:2.582})
}],
['蓄力抛射','充满外环后继续按住并拖到目标',g=>{
 const a=rail(g);
 return g.drag('按满光圈再拖，入圈后松手',[g.job(...a,'蓄',{hold:g.f(.49,.831)})],{budget:3.066})
}],
['顺序穿梭','拖着同一个球，依次穿过两道检查门',g=>{
 let p=g.shape([[-444,-143],[-167,155],[159,-179],[442,139]]);
 return g.drag('拖过 1 和 2，再放进空圈',[g.job(p[0],p[3],'球',{via:[p[1],p[2]]})],{budget:3.464})
}],
['交会补给','从移动起点取货，放入另一侧移动终点',g=>{
 let d=g.sign(),p=[d,-d].map(s=>pointMotion(g.dot(344*s,484),'orbit',112,153,g.sign()*g.f(1.47,2.61),g.f(0,6)));
 return g.drag('抓住飞球，交给移动空圈',[g.job(p[0],p[1])],{budget:2.995})
}],
// 51–60. Clock shapes have different timings, trajectories and release rules.
['收环反击','收缩的外环进入绿区时点中心',g=>g.time('等光环变绿再点中心','ring')],
['横轴拦截','滑针经过短绿带时按下方目标',g=>g.time('游标进入绿带时点靶心','bar')],
['雷达锁定','旋转扫描线扫入高亮扇区时点击',g=>g.time('指针进入绿区时点靶心','dial',1,{origin:g.f(.23,5.46),turn:g.sign()})],
['双星对撞','两侧光点重合变绿时触击中心',g=>g.time('两球合拢变绿时点中心','merge')],
['三响节拍','连过三次随机间隔的收缩节拍',g=>timePair(g,3)],
['灯号起步','等待随机延迟的绿灯，避开假启动',g=>{
 let q=g.time('等中间亮绿灯再点，别抢跑','signal');
 q.waits[0]=g.f(1.11,2.02);q.window=g.f(.49,.611);q.budget=2.868;return q
}],
['反拍松手','先压住目标，在收缩环变绿时释放',g=>g.time('先按住，圈变绿时松手','ring',1,{onUp:true})],
['双向回针','游标先后从相反方向通过窄门',g=>g.time('两次进绿带，分别点靶心','bar',2,{back:g.sign(),budget:3.88})],
['扩散脉冲','等待由内向外扩张的光波碰到目标带',g=>g.time('扩张到绿区时点中心','grow')],
['压放二段','两次提前按住，再按旋转的指针节拍松手',g=>g.time('提前按住，两次绿区松手','dial',2,{onUp:true,turn:g.sign(),origin:g.f(0,6),budget:4.01})],
// 61–70. Charge, release and maintain contact with animated cores.
['持续灌注','守住蓄能点直到填满外圈',g=>g.hold('持续按住，直到外圈充满',g.grid(4)[0],g.f(.843,1.37))],
['精密控压','按住读条，蓄能进入绿色刻度时松开',g=>g.hold('按住充能，进入绿区松手',g.grid(4)[0],g.f(.59,1.24),{band:g.f(.34,.473),budget:2.73})],
['贴身跟随','按着目标沿椭圆一起移动',g=>{
 let node=pointMotion(g.dot(0,472),'orbit',g.f(208,352),g.f(94,156),g.sign()*g.f(1.04,1.627),g.f(0,TAU));
 return g.hold('按住移动靶，跟它一起走',node,g.f(1.11,1.43),{budget:3.228})
}],
['折返护送','跟随来回弹跳的目标保持拖动',g=>{
 const p=pointMotion(g.dot(0,493),'saw',g.f(293,407),73,g.f(.25,.339),g.r());
 return g.hold('按住来回弹跳的靶心跟着走',p,g.f(1.26,1.543),{budget:3.461})
}],
['双炉接力','先后给两个不同位置的充能炉注满能量',g=>{
 const a=g.grid(4);
 return a.slice(0,2).map((p,j)=>g.hold('按满第 '+(j+1)+' 个充能点',p,g.f(.427,.783),{budget:1.885}))
}],
['长短电码','以不同的长短音节连续压放两次',g=>{
 let p=g.grid(4)[0],l=g.sh([g.f(.336,.489),g.f(.789,1.04)]);
 return l.map(v=>g.hold(v>.58?'长按，绿区松手':'短按，绿区松手',p,v,{band:.361,budget:v+1.347}))
}],
['急停滑轨','不断跟住滑块，在充能达到绿区时松手',g=>{
 const p=pointMotion(g.dot(0,508),'drift',317,g.f(53,146),g.sign()*g.f(1.09,1.49),g.f(0,6));
 return g.hold('跟住滑块，绿区内松手',p,g.f(.805,1.352),{band:.466,budget:3.528})
}],
['双向闸门','先保持至满，再换到另一端定时松开',g=>{
 let [a,b]=rail(g);return [g.hold('持续按住第一道闸',a,g.f(.511,.832)),g.hold('按第二道闸，绿区松手',b,g.f(.399,.777),{band:.374,budget:1.91})]
}],
['移动换手','交替追踪两枚沿不同轴运动的核心',g=>{
 let d=g.sign();
 return [g.hold('跟着横移靶按满',pointMotion(g.dot(0,490+d*113),'drift',291,19,g.sign()*1.319,g.f(0,6)),.79,{budget:2.06}),
  g.hold('换点，跟着竖移靶按满',pointMotion(g.dot(d*276,487),'drift',17,164,g.sign()*1.723,g.f(0,6)),.782,{budget:1.976})]
}],
['三点熔断','按满三枚短蓄力引信，每个都要换手',g=>{
 return ringPattern(g,3,384,156).map((p,j)=>g.hold('依次按满第 '+(j+1)+' 枚引信',p,g.f(.317,.538),{budget:1.359}))
}],
// 71–80. Chords use two IDs from one side of the split view.
['合力蓄能','双指同时按住两枚封印直到蓄满',g=>{
 const a=rail(g,g.f(267,410));
 return g.duo('双指同时按住，蓄满不松手',a.map(p=>[p]),g.f(.661,1.125),{single:'先后点亮两个封印'})
}],
['双向破甲','双指从中间向外拉开，角度随机',g=>g.duo('双指按住两点，沿线向外拉',axisPair(g),0,{single:'依次将两点向外拖'})],
['向心合击','同时将两边圆点推向中央',g=>g.duo('双指同时向内合拢',axisPair(g,true),0,{single:'依次向内拖到空圈'})],
['平行推进','两根手指沿平行轨迹同向推动',g=>{
 let s=g.sign(),dy=g.f(-48,48),a=g.f(-53,53);
 let ps=[-1,1].map(j=>[g.dot(-327*s,a+475+129*j,'',42,14),g.dot(328*s,489+132*j+dy,'',42,14)]);
 return g.duo('两指同时沿箭头平推',ps,0,{single:'两条平行线分别推到终点'})
}],
['扭转罗盘','从两端出发，双指向相反方向旋转',g=>{
 const spin=g.sign(),start=g.f(-.238,.238),ox=g.f(-57,57),oy=g.f(-29,29);
 const ps=[0,PI].map(a=>arrayOf(5,i=>{let u=a+start+spin*i*.369;return pt(ox+354*cos(u),485+oy+185*sin(u))}));
 return g.duo('双指贴着弧线转动',ps,0,{single:'依次沿两条弧线转动',budget:3.51})
}],
['锚定打击','一指保持锁点，另一指依次点击亮点',g=>{
 const s=g.sign(),nodes=ringPattern(g,3,196,157).map(p=>({...p,x:p.x-s*249}));
 return g.taps('按住「锁」，另指依次点黄点',nodes,g.ids(3),{anchor:g.dot(389*s,478,'锁',48,99),lit:true,single:'点「锁」后依次点亮黄点',budget:3.494})
}],
['一压一推','一根手指压住锁点，另一指从起点划到终点',g=>{
 let s=g.sign(),a=g.dot(-364*s,469,'锁',47,147);
 return g.duo('按住锁点，另一指沿线划',[[a],[g.dot(57*s,632),g.dot(412*s,312)]],0,{single:'先点锁点，再沿线划'})
}],
['双轨沉降','双指同时向下或向上拉，末端还需保持',g=>{
 let d=g.sign(),ps=[-1,1].map(s=>[g.dot(254*s,479-d*168,'',62,28),g.dot(317*s,491+d*159,'',65,29)]);
 return g.duo('双指沿线拖到头，继续按住',ps,g.f(.393,.682),{single:'依次拖到头，等待蓄满',budget:3.421})
}],
['双重和弦','连续两次换位双指合击',g=>{
 const p=g.grid(4);
 return [[p[0],p[1]],[p[2],p[3]]].map((a,i)=>g.duo(i?'换位置，再同时按住':'同时按住两点',a.map(p=>[p]),.236,{single:'分别点亮两点',budget:1.736}))
}],
['分径突刺','两指一上一下对向划动，终点分居两侧',g=>{
 const d=g.sign(),ps=[-1,1].map(s=>[g.dot(285*s,490+d*s*161,'',84,27),g.dot(285*s,477-d*s*172,'',66,26)]);
 return g.duo('左右两指向相反方向竖划',ps,0,{single:'沿两条竖线分别划动'})
}],
// 81–90. Working memory, spatial substitutions and identification.
['瞬时记忆','记住编号位置，盖住后从小到大回放',g=>{
 let n=g.int(3,4);return g.taps('翻面后从 1 开始点',g.grid(n,DIG(n)),list(n),{preview:g.f(1.055,1.392),conceal:true,budget:3.9})
}],
['逆序复现','记住位置，翻面后反过来回放',g=>{
 const n=g.int(3,4);return g.taps('翻面后从 '+n+' 倒着点',ringPattern(g,n,368,161),list(n).reverse(),{preview:1.318,conceal:true,budget:4.09})
}],
['暗星定位','记住星星所在的卡片，翻面后全部找出',g=>{
 const n=g.int(2,3);return g.taps('翻面后找出所有星星',g.grid(4,arrayOf(4,i=>i<n?'★':'·')),list(n),{r:78,preview:g.f(1,1.327),conceal:true,any:true,budget:3.679})
}],
['孪生配对','把四枚图形两两配对，依次消完两对',g=>{
 const marks=g.sh(inkCodes).slice(0,2);
 return g.taps('连点相同图形，消完两对',g.grid(4,marks.flatMap(x=>[x,x])),list(4),{r:78,pairs:true,budget:3.961})
}],
['异类排除','在连续两组图形里找出唯一不同的一枚',g=>{
 return list(2).map(()=>{let [a,b]=g.sh(inkCodes);return g.taps('点唯一不同的图形',g.grid(4,[b,a,a,a]),[0],{r:78,budget:1.56})})
}],
['补全密码','从屏幕上的数字中点出缺失的两项',g=>{
 const chosen=g.sh(DIG(6)).slice(0,4).sort((a,b)=>a-b);
 const wanted=list(6).filter(i=>!chosen.includes(i+1));
 return g.taps('点出上方缺少的两个数（1 到 6）',g.grid(6,DIG(6)),wanted,{any:true,ribbon:chosen,budget:3.452})
}],
['合数解锁','找出唯一一对相加等于指定总数的数字',g=>{
 const nums=g.sh(DIG(9)).slice(0,5).sort((a,b)=>a-b);
 const choices=[];
 for(let j=0;j<4;j++)for(let i=j+1;i<5;i++)choices.push([j,i,nums[i]+nums[j]]);
 const [a,b,sum]=g.take(choices.filter(q=>choices.filter(o=>o[2]===q[2]).length===1));
 return g.taps('点两个数，相加等于 '+sum,g.grid(5,nums),[a,b],{any:true,budget:3.443})
}],
['短码回放','短暂展示口令，消失后依次点对应键',g=>{
 const n=g.int(3,4),order=g.ids(6).slice(0,n);
 return g.taps('口令消失后，按记忆顺序点',g.grid(6,DIG(6)),order,{ribbon:order.map(i=>i+1),preview:1.289,hideRibbon:true,budget:4.292})
}],
['反相星图','记住空白格，遮盖后避开所有原来的叉',g=>{
 const n=g.int(1,3);
 return g.taps('翻面后点原先的空格',g.grid(4,arrayOf(4,i=>i<n?'':'×')),list(n),{r:78,conceal:true,preview:1.188,any:true,budget:3.945})
}],
['翻牌双生','预览两对卡片，盖住后在记忆中两两匹配',g=>{
 const marks=g.sh(inkCodes).slice(0,2);
 return g.taps('盖住后，成对点相同图形',g.grid(4,marks.flatMap(x=>[x,x])),list(4),{r:78,pairs:true,conceal:true,preview:1.844,budget:5.531})
}],
// 91–100. Purpose-built chains with finger-up boundaries between phases.
['引爆连斩','先疾点两枚引信再沿随机折线划开',g=>[
 g.flash(2),sealPath(g,[[-426,118],[0,-161],[422,138]],'松手，从起点沿折线划',1.898)]],
['反射追击','看准绿环点中，马上按反向箭头回击',g=>[
 g.time('收缩环变绿时点靶心','ring'),g.swipe('向箭头反方向划',aimSequence(g,2),'opposite',{budget:1.894})]],
['送核点火','拖入反应堆，再从落点按住充能',g=>{
 let [a,b]=rail(g);
 return [g.drag('把光球拖入空圈后松手',[g.job(a,b)]),g.hold('再次按住落点，直到满格',b,g.f(.538,.85))]
}],
['斜劈锁喉','斜划后锁住移动核心，直到充满',g=>[
 g.swipe('按照斜箭头连划两次',aimSequence(g,2,ARCS.map(a=>a+PI*.25))),
 g.hold('按住移动的核心并跟随',pointMotion(g.dot(0,478),'drift',287,93,g.sign()*1.454,g.f(0,6)),.88)]],
['拆盾追星','双指先破甲，再连续追击弹出的星星',g=>[
 g.duo('双指向外撕开护甲',axisPair(g),0,{single:'两指示点分别向外拖'}),movingTarget(g,'bob',3,235,82)]],
['三段冲击','划动、点亮、蓄力三段接续',g=>[
 g.swipe('按箭头划一次',aimSequence(g,1),'read',{budget:1.273}),g.flash(2),g.hold('按住最后一个核心',g.grid(4)[0],g.f(.417,.638),{budget:1.355})]],
['闪记突刺','翻牌还原后，再将亮球送到对岸',g=>{
 let [a,b]=rail(g);return [g.taps('翻面后按 1、2、3 点',g.grid(3,DIG(3)),[0,1,2],{preview:.985,conceal:true,budget:2.98}),
 g.drag('最后拖进空圈并松手',[g.job(a,b)])]
}],
['同步破阵','按准时机，再同步点按双键，最后反向划',g=>[
 g.time('游标进绿带时点靶心','bar'),
 g.duo('双指同时按住两个点',rail(g).map(p=>[p]),.195,{single:'依次点两点',budget:1.452}),
 g.swipe('朝箭头相反方向划',aimSequence(g,1),'opposite',{budget:1.449})]],
['回收穿云','绕弧斩击后从两边同时收拢',g=>[
 sealPath(g,[[-401,-144],[-234,82],[0,155],[249,93],[411,-136]],'沿弧线划到终点',2.369),
 g.duo('两边同时向内收拢',axisPair(g,true),0,{single:'依次向内拖'})]],
['终极连锁','图形译码、精确抬手、最后一刀连成终结技',g=>[
 markCode(g,3),g.hold('按住，绿区内松手',g.grid(4)[0],g.f(.393,.786),{band:.439,budget:1.949}),
 g.trace('从「起」划向「终」',rail(g),1.688,101)]]
];
