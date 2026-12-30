// Exercise the real 100 recognition rules with scripted stick and trigger samples only.
// Only the test reads goal order, paths and timing. Production does not play for the user.
const fs=require('fs'),path=require('path'),read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const pieces=['sim','trial','skills100'].map(f=>read('src/'+f+'.js'));
const adapter='function driveGesture'+read('src/screens.js').split('function driveGesture')[1].split('function parkDrive')[0];
function play(hz,id,seed,scale=1){
 const q=createTrial(id,seed,scale),dt=1/hz,slot={side:0,extra:{}},options={assist:false};
 const CarArcade={aim(){},nearest(){throw Error('unused')}};
 const refs=[{field:{getBoundingClientRect:()=>({width:1600,height:1000,left:0,top:0})}}];
 const match={},duelInput=(_,i,kind,key,x,y,assist)=>trialInput(q,kind,key,x,y,assist);
 const aim=(pos,target)=>{
   if(!target||!pos)return [0,0];
   const a=Math.atan2(target.y-pos.y,target.x-pos.x);return [cos(a),sin(a)]
 };
 let prior=0,count=0;
 while(!q.done&&!q.lost&&count++<3000){
  const s=currentStep(q),idx=s.idx,held=new Set(),pressed=new Set();
  const c={dt,slot,x:0,y:0,rx:0,ry:0,nav:-1,held:i=>held.has(i),hit:i=>pressed.has(i)};
  const a=slot.extra.step===s?slot.extra.hands[0]:{},b=slot.extra.step===s?slot.extra.hands[1]:{};
  if(s.t>=s.preview)switch(s.kind){
   case 'time':
    if(s.onUp?!timeOpen(s):timeOpen(s)&&!a.down)held.add(7);
    break;
   case 'tap':
    if(s.anchor)held.add(6);
    if(!a.down&&a.n!==undefined){
     const n=s.order[idx],diff=(n-a.n+s.nodes.length)%s.nodes.length;
     if(diff)pressed.add(diff>s.nodes.length/2?4:5);
     else if(!s.anchor||s.contacts[0]!==null)held.add(7)
    }
    break;
   case 'swipe':
    if(!a.down||s.started[0]<dt*2){held.add(7);if(s.lengths?.[idx][1]<230)held.add(4);
     c.x=cos(s.angles[idx]);c.y=sin(s.angles[idx])}
    break;
   case 'trace':case 'duo':
    held.add(7);
    [c.x,c.y]=aim(a.pos,(s.path||s.paths[0])[s.cursors[0]]);
    if(s.paths){held.add(6);[c.rx,c.ry]=aim(b.pos,s.paths[1][s.cursors[1]])}
    break;
   case 'hold':
    if(!s.band||s.charge<s.length)held.add(7);
    break;
   case 'drag':{
    const job=s.jobs[idx],end=trialNode(job.b,s.t);
    if(!a.down||gap(a.pos,end)>62){
     held.add(7);
     if(!job.hold||job.hold<=s.started[0]){
       if(job.trap&&a.pos&&Math.abs(job.trap.x-a.pos.x)>195&&Math.abs(job.trap.y-a.pos.y)<245&&Math.sign(job.trap.x-a.pos.x)===Math.sign(end.x-a.pos.x))c.y=job.trap.y<490?1:-1;
       else if(job.trap&&a.pos&&Math.abs(job.trap.x-a.pos.x)<250&&Math.sign(job.trap.x-a.pos.x)===Math.sign(end.x-a.pos.x))c.x=Math.sign(end.x-a.pos.x);
       else [c.x,c.y]=aim(a.pos,job.via?.[s.via]||end)
     }
    }
    break}
   default:throw Error(s.kind)
  }
  driveGesture(c,0,q);trialTick(q,dt)
 }
 if(!q.done)return [id+1,q.title,currentStep(q).kind,q.msg,q.mistakes,+q.progress.toFixed(2),+q.t.toFixed(2),+q.limit.toFixed(2)]
}
const run=new Function(pieces.join('\n')+'\n'+String(play).replace('const aim=',adapter+'\nconst aim=')+'\nreturn play;')();
let errors=0;
for(let hz of [30,60,120]){
 let fail=[];
 for(let seed of [77,108,1178,7520])for(let id=0;id<100;id++){
    let r=run(hz,id,seed);
    if(r)fail.push(r)
 }
 console.log(hz,'Hz',400-fail.length,'/400',JSON.stringify(fail.slice(0,4)));errors+=fail.length
}
if(errors)process.exitCode=1;
