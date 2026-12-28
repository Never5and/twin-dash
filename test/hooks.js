function buildPortraits(g,table){
 for(let m=0;m<4;m++){
  const f=new Form();
  guardianPose(m,.63,0,0,(key,x,y,z,s=1,ry=0,rx=0,rz=0)=>f.add(table[key],x,y,z,s,ry,rx,rz));
  g.register('portrait'+m,f,{family:'boss',radius:8})
 }
}
window.DEV={link,beginBoss,beginRoad,duelInput,trialNode,createTrial,SKILLS,TRACKS,STEP,gateAction,activeCells,bestWay,contestFor,currentStep,dealRoad,dealBoss,handSeed,lockOn,ahead,cruise,spacing,stageFor,BOSSES,cameraFor,makePlayer,PAINTS,rgb,audioTable:SOUNDS,
 get state(){return {mode,panel,options,match:match&&{time:match.time,won:match.won,winner:match.winner,players:match.players.map(p=>({z:p.z,health:p.health,lane:p.lane,x:p.x,shield:p.shield,jump:p.jump,duck:p.duck,gems:p.gems,success:p.success,q:p.q?{t:p.q.t,kind:p.q.type,phase:p.q.phase}:false,boss:p.boss?{hp:p.boss.hp,phase:p.boss.phase,attempt:p.boss.attempt,kind:p.boss.type}:false}))},counter,pre,simTime,keys:[...keys],pointers:holds.size,angle,fx:effects.map(s=>s.parts.length),fps:renderFps,scale:autoScale,sound:{state:sound.ctx?.state,ok:!!sound.track,effects:!!sound.data.effects},error:gfx?.gl?.getError()||0}},
 get exhibit(){return exhibit},get race(){return match},get gl(){return gfx},get fx(){return effects},get app(){return ui},get sounds(){return sound},
 freeze(v=true){freeze=v;dirty=true;draw()},tick(s,n=120){for(let j=0;j<Math.round(s*n);j++)stepWorld(1/n);draw()},
 start(map,cars=[2,1],paints=[0,1],seed=12345){options.map=map;options.paints=paints;options.cars=cars;startRace(false,seed,false,false,-1)},
 config(o){Object.assign(options,o);updateHome();viewport();draw()},paint:draw,act:command,btn:doButton,step:stepWorld,viewport,
 scene(map,dist,cars=[2,1],paints=[0,1]){this.start(map,cars,paints);modeSwitch('run');counter='';pre=0;simTime=dist[0]/22;match.time=simTime;match.course.extend(Math.max(...dist)+240);
 for(let j=0;j<match.players.length;j++){let p=match.players[j];p.z=p.roadZ=dist[j];p.v=23.55;p.gems=p.energy=3+j;for(let e of match.course.events)if(e.z<p.z)p.spent.add(e)}
 draw();
 },
 drill(id,seed=37371){options.solo=true;updateHome();startRace(false,seed,false,true,id)},
 duel(m,number=1,kind=null,seed=12345){this.start(m,options.cars,options.paints,seed);modeSwitch('run');counter='';pre=0;for(const p of match.players){beginBoss(match,p,number);if(kind!=null)p.boss.cards[0]=p.boss.type=Array.isArray(kind)?kind[p.i]:kind}draw()},
 home:enterHome,ep:()=>panel
};
