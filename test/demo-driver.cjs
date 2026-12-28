// Plays through the real command and gesture interfaces. No state overrides.
module.exports=function drive(m,p,mem,send,pilot,api,opts={}){
 if(!p||p.dead||m.over)return;
 const i=p.i,t=m.time,b=p.q||p.boss;
 if(b){
  if(b.phase!=='attack'||opts.refuse?.(b))return;
  let c=b.trial;
  if(mem.card!==c){mem.hand={};mem.card=c}
  const input=(op,id,x,y,assist)=>api.duelInput(m,i,op,10*i+id,x,y,assist);
  pilot(c,mem.hand,input,{node:api.trialNode,delay:opts.delay??.321,v:opts.v||1550,rate:opts.rate||1,assist:opts.assist});
  return
 }
 if(!p.v||opts.stop?.(p))return;
 const e=m.next(p);if(!e?.cells)return;
 if(mem.id!==e.id){
  mem.id=e.id;mem.done=false;mem.target=null;mem.at=0;mem.start=t;
  mem.trial={id:e.id,kind:e.type,from:p.lane,dist:(e.z-p.roadZ)*p.space,command:[]};
  opts.visit?.(mem.trial,e,p)
 }
 const dt=(e.z-p.roadZ)*p.space/p.v;
 if(mem.done||dt>(p.pace?.easy?1.97:1.37))return;
 const locked=e.tracks&&p.lock?.id===e.id;
 if(e.tracks&&!locked||['phase','prism'].includes(e.style)&&dt>(p.pace?.easy?1.31:.88))return;
 const cells=e.tracks?p.lock.cells:e.cells;
 if(mem.target===null){
  let target=api.bestWay(cells,p.lane);
  if(opts.stay&&cells[p.lane+1]!=='X')target=p.lane;
  if(opts.choose)target=opts.choose(e,cells,target,p);
  mem.target=target;mem.at=t+(opts.reaction??.248);mem.trial.cells=cells;
  mem.trial.target=target;mem.trial.see=+dt.toFixed(3)
 }
 if(mem.at>t)return;
 const target=mem.target;
 let cmd;
 if(target!==p.lane){
  cmd=target>p.lane?'right':'left';
  mem.at=t+(opts.spacing??.142)
 }else{
  if(!'UD'.includes(cells[target+1])||dt>(opts.jump??.364))return;
  cmd=cells[target+1]==='U'?'up':'down';mem.done=true
 }
 mem.trial.command.push([cmd,+dt.toFixed(3),send(i,cmd)]);
}
