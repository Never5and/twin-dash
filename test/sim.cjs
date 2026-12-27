const assert=require('node:assert/strict'),api=require('./reload.cjs'),drive=require('./demo-driver.cjs'),pilot=require('./hand-pilot.cjs');
const pairs=+process.argv[2]||12;
let challenges=0,eliminations=0,both=0,glitches=[],rounds=0;
for(let k=0;k<4;k++)for(let q=0;q<pairs;q++){
 const opt={solo:false,map:k,cars:[0,2],paints:[0,2]};
 const seed=k*53+q*574491+977;
 let memory=[{},{}],records=[[],[]],outcome=-99;
 const active=new Match(opt,seed,(i,ev,data)=>{
  if(ev==='readyStrike'){challenges++;records[i].push(data)}
  if(ev==='finish')outcome=data;
  if(ev==='wrong'||ev==='hit'||ev==='shield')glitches.push([k,q,i,ev,data?.type])
 });
 const [a,b]=active.players;
 for(;active.time<99&&!active.over;){
   if(active.ticks%3===0)for(let p of active.players){
     drive(active,p,memory[p.i],(id,cmd)=>active.action(id,cmd),pilot,api,{reaction:.218+.01*p.i,rate:p.i?1.04:.98,assist:!!p.i,stay:!!p.i});
   }
   active.tick();
   if(b.bossWins>=2&&a.bossWins>=2&&!contestFor(a)&&!contestFor(b))break
 }
 assert(!active.over);assert(a.bossWins>=2&&b.bossWins>=2);
 assert.deepEqual(records[0].slice(0,14),records[1].slice(0,14));both++;
 assert([0,1,2].every(x=>a.health>x&&b.health>x));
 active.finish();assert.equal(outcome,a.z<floor(b.z)?1:b.z<floor(a.z)?0:-1);
 const race=new Match(opt,seed);
 let one={},aWon=false;
 for(;race.time<44&&!race.over&&!race.won;){
  if(race.ticks%2===0)drive(race,race.players[0],one,(id,cmd)=>race.action(id,cmd),pilot,api);
  race.tick()
 }
 assert(race.players[1].dead);assert(race.won);assert(!race.over);const loser=race.players[1].z;
 for(let n=0;n<60;n++)race.tick();
 assert.equal(race.players[1].z,loser);assert(race.players[0].z>loser);
 race.finish();assert.equal(race.winner,0);eliminations++;
 const tie=new Match(opt,seed);
 while(!tie.over&&tie.time<52)tie.tick();
 assert.equal(tie.winner,-1);assert(tie.players.every(p=>p.dead));
 const trial=new Match({...opt,solo:true},seed);while(!trial.over&&trial.time<52)trial.tick();
 assert(trial.over&&trial.players[0].dead);assert.equal(trial.players[0].z,tie.players[0].z);
 rounds+=4
}
console.log({rounds,eliminations,both,challenges,glitches:glitches.slice(0,3)});
assert(!glitches.length)
