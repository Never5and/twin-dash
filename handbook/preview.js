// Replay a normal attempt, including every contact transition, through the
// same timing window and recognizer as the race. No game state is shared.
const S=[-1,1],devices=['touch'],options={assist:false,gentle:false,help:true};
const match={practice:true},soloSeat=()=>0;
const get=id=>document.getElementById(id);
const board=get('monitor'),pen=board.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rateSteps=[.5,.25,1],semantics=SKILLS.map(([name,line],i)=>({name,line,group:floor(i/10),code:spaceId(i)}));
const roads=TRACKS.flatMap((m,group)=>m.hazards.map(([key,name,type,line],j)=>({group,name,line,code:'0'+(group+1)+' · '+String(j+1).padStart(2,'0')})));
const memory=[7,0],inRoad=()=>mode===1;
let mode=0,id=7,category=0,roll=6526116,play=!reduce,flights=[],pointer=0,rate=.5,prior=0,assistOn=false;
const copy=typeof structuredClone==='function'?value=>structuredClone(value):value=>JSON.parse(JSON.stringify(value));
const flow=()=>inRoad()?roads:semantics, groups=()=>inRoad()?WORLDS.map(m=>m.name):skillSections;
let easyPreview=true;
function sampleTrial(i,seed){return createTrial(i,seed,easyPreview?1.70:1,easyPreview)}
function record(index,seed,assist){
 const gesture=sampleTrial(index,seed),mem={},tape=[],latest=[null,null],marks=[];
 const accept=(cmd,j,x,y)=>{
  const k=assist?0:(index===75?2-j:j-1);
  if(cmd==='down')marks.push({f:tape.length,k,x,y});
  latest[k]=cmd==='up'?null:{x,y,k};
  trialInput(gesture,cmd,j,x,y,assist);
 };
 for(let i=0;i<18*60&&!gesture.done&&!gesture.lost;i++){
  const before=gesture.step;
  tape.push({state:copy(gesture),fingers:copy(latest)});
  pilot(gesture,mem,accept,{assist,node:trialNode,v:1550});
  trialTick(gesture,1/120);trialTick(gesture,1/120);
  if(gesture.step!==before){latest.fill(null);mem.anchor=false}
 }
 if(!gesture.done||gesture.mistakes!==0)return null;
 return {tape,marks}
}
function initialize(){
 const sample=sampleTrial(id,roll),two=sample.steps.some(s=>s.kind==='duo'||!!s.anchor);
 const demo=get('demoDifficulty'),name=easyPreview?'简单':'疾速';
 demo.querySelector('b').textContent=name;
 demo.setAttribute('aria-pressed',String(easyPreview));
 demo.setAttribute('aria-label','演示难度为'+name+'，点按切换为'+(easyPreview?'疾速':'简单'));
 options.assist=two&&assistOn;
 get('tip').textContent=options.assist?sample.steps.map(s=>s.single||s.hint).join('，'):semantics[id].line;
 get('assist').hidden=!two;
 get('assist').setAttribute('aria-pressed',String(options.assist));
 get('second').hidden=!two||options.assist;
 let next;
 for(let i=0;i<5&&!next;i++)next=record(id,roll+i,options.assist);
 if(!next)throw Error('Invalid gesture sequence '+spaceId(id));
 flights=next;
 get('seek').max=flights.tape.length+41;
 pointer=0;prior=0;setPlay(!reduce);paint();
}
function displayHand(x,y,k,start){
 const a=k?'#ff7d35':'#0be7fa',r=start===null?28:34+start*45;
 pen.save();pen.translate(board.width/2,0);pen.scale(.81,.81);
 pen.lineWidth=5.7;pen.strokeStyle='#fff';pen.fillStyle=a;
 if(start!==null){pen.globalAlpha=clamp(1-start);pen.shadowColor=a;pen.shadowBlur=6}
 pen.beginPath();pen.arc(x,y,r,0,TAU);
 if(start===null){pen.shadowColor='#00151e';pen.shadowBlur=5;pen.fill();pen.stroke()}
 else{pen.stroke();pen.globalAlpha*=.54;pen.fill()}
 pen.restore()
}
function paint(){
 if(inRoad())return;
 const n=flights.tape.length,frame=floor(pointer),extra=max(0,frame-n);
 const {state:c,fingers}=flights.tape[min(n-1,frame)];
 pen.clearRect(0,0,board.width,board.height);
 const actor={i:0,q:{type:id,world:0,road:true,t:c.t,time:c.t,dur:c.limit,phase:'attack',trial:c}};
 battleOverlay(pen,actor,actor,board.width,board.height);
 for(let e of flights.marks)if(frame>=e.f&&frame<e.f+14)displayHand(e.x,e.y,e.k,(frame-e.f)/14);
 if(extra<10)for(let f of fingers)if(f)displayHand(f.x,f.y,f.k,null);
 if(frame>=n+6){
  pen.save();pen.clearRect(410,0,620,99);pen.translate(720,54);
  pen.fillStyle='#092533';pen.strokeStyle='#79fbe6';pen.lineWidth=2.5;pen.beginPath();
  pen.moveTo(-154,-31);pen.lineTo(169,-31);pen.lineTo(154,31);pen.lineTo(-169,31);pen.closePath();pen.fill();pen.stroke();
  pen.fillStyle='#7dfce6';pen.textAlign='center';pen.textBaseline='middle';pen.font='900 33px '+fonts;
  pen.fillText('✓  演示完成',0,1);pen.restore()
 }
 get('seek').value=frame;
}
function setPlay(flag){
 play=flag;prior=0;get('play').classList.toggle('paused',!play);
 get('play').title=play?'暂停':'继续播放';get('play').setAttribute('aria-label',get('play').title)
}
function loop(now){
 if(!inRoad()&&play&&!document.hidden){
  const dt=prior?min(100,now-prior):0;
  pointer=(pointer+dt*.06*rate)%(flights.tape.length+42);paint()
 }
 prior=now;requestAnimationFrame(loop)
}

function listItems(){
 const rows=flow(),q=get('query').value.toLowerCase().trim(),list=get('items'),menu=get('categories');
 const pageNames=groups(),filter=q.length>0;
 get('clear').hidden=!filter;
 menu.classList.toggle('routes',inRoad());
 if(+menu.dataset.mode!==mode){
  menu.innerHTML=pageNames.map((label,k)=>'<button data-category="'+k+'">'+label+'</button>').join('');
  menu.dataset.mode=String(mode)
 }
 for(let b of menu.children)b.setAttribute('aria-pressed',String(!filter&&+b.dataset.category===category));
 const keep=rows.reduce((dest,row,j)=>{
  const text=[row.code,row.name,pageNames[row.group],row.line,(!inRoad()?GUIDE.vary[j]:'')].join(' ').toLowerCase();
  if(filter?text.includes(q):row.group===category)dest.push(j);
  return dest
 },[]);
 const signature=mode+'~'+keep.join(',');
 if(signature!==list.dataset.signature){
  list.dataset.signature=signature;
  list.innerHTML=keep.map(k=>{
   const row=rows[k],shot=inRoad()?'<img alt="" data-img="'+k+'" style="object-position:'+(k%2?'92%':'8%')+' center">':'<canvas width="160" height="160" data-technique="'+k+'" aria-hidden="true"></canvas>';
   return '<button data-item="'+k+'">'+shot+'<span><small>'+row.code+'</small>'+row.name+'</span></button>'
  }).join('')||'<p>没有匹配项，请换个关键词</p>';
  if(!inRoad())drawSigils(list);
  else for(const el of list.querySelectorAll('img'))el.src=GUIDE.obstacles[floor(+el.dataset.img/2)];
  list.scrollTop=0
 }
 for(let el of list.children)if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(+el.dataset.item===id))
}
function select(index,newGroup=false,focus=false){
 id=memory[mode]=index;category=floor(id/10);
 if(newGroup)get('query').value='';
 const road=inRoad(),row=flow()[id];
 document.documentElement.style.setProperty('--tint',road?WORLDS[category].tint:groupTints[category]);
 get('number').textContent=row.code;get('name').textContent=row.name;
 get('section').textContent=groups()[category];get('tip').textContent=row.line;
 get('variable').innerHTML=road?'<span>'+TRACKS[category].style+'</span>'+TRACKS[category].explain:'<span>随机变化</span>'+GUIDE.vary[id];
 for(const k of ['backdrop','monitor','playback','gesture'])get(k).hidden=road;
 for(const k of ['road','traffic'])get(k).hidden=!road;
 if(road){
  get('road').src=GUIDE.obstacles[floor(id/2)];
  get('road').alt=WORLDS[category].name+' · '+row.name;get('road').style.objectPosition=id%2?'right center':'left center';
  flights=[];setPlay(false)
 }else{
  let m=[0,0,1,3,1,2,1,2,3,3][category];
  if(+get('backdrop').dataset.map!==m){get('backdrop').src=GUIDE.cards[m];get('backdrop').dataset.map=String(m)}
  initialize()
 }
 listItems();
 if(focus&&innerWidth<840)get('name').scrollIntoView({block:'start',behavior:reduce?'instant':'smooth'});
}
function changeMode(which){
 if(mode===which)return;
 mode=which;
 get('skills').setAttribute('aria-pressed',String(!inRoad()));
 get('hazards').setAttribute('aria-pressed',String(inRoad()));
 select(memory[mode],true)
}
function step(delta){const n=flow().length;select((id+delta+n)%n,true)}
get('before').onclick=()=>step(-1);get('after').onclick=()=>step(1);
get('skills').onclick=()=>changeMode(0);get('hazards').onclick=()=>changeMode(1);
get('query').oninput=listItems;
get('query').onkeydown=e=>{
 if(e.key==='Enter'){e.preventDefault();get('items').querySelector('button')?.click();get('query').blur()}
};
get('clear').onclick=()=>{get('query').value='';listItems()};
get('categories').onclick=e=>{
 const t=e.target.closest('button');if(!t)return;
 select(+t.dataset.category*10,true)
};
get('items').onclick=e=>{
 const t=e.target.closest('button');if(!t)return;
 select(+t.dataset.item,false,true)
};
get('play').onclick=()=>setPlay(!play);
get('restart').onclick=()=>{pointer=0;paint();setPlay(true)};
get('demoDifficulty').onclick=()=>{easyPreview=!easyPreview;initialize()};
get('assist').onclick=()=>{assistOn=!assistOn;initialize()};
get('reroll').onclick=()=>{
 const prev=JSON.stringify(flights.tape[0].state.steps);
 for(let n=0;n<6;n++){
  roll=(roll+0x9e3779b9+floor(Math.random()*0x100000))>>>0;
  if(JSON.stringify(sampleTrial(id,roll).steps)!==prev)break
 }
 initialize()
};
get('rate').onclick=()=>{rate=rateSteps[(rateSteps.indexOf(rate)+1)%rateSteps.length];get('rate').textContent=rate+'×'};
get('seek').oninput=()=>{setPlay(false);pointer=Number(get('seek').value);paint()};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.target.tagName==='INPUT')return;
 if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();step(e.code==='ArrowRight'?1:-1)}
 if(e.code==='Space'&&!inRoad()&&e.target.tagName!=='BUTTON'){e.preventDefault();setPlay(!play)}
});
select(7,true);
requestAnimationFrame(loop);

