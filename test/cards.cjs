const run=require('./browser.cjs'),assert=require('node:assert/strict'),drive=require('./demo-driver.cjs'),pilot=require('./hand-pilot.cjs'),caster=require('./caster.cjs');
const {seeds,cars}=require('./seeds.cjs');
const all=process.argv.includes('--review');
run(async (p,snap)=>{
 await p.addScriptTag({content:'window.auto='+drive.toString()+';window.hands='+pilot.toString()+';window.cast='+caster.toString()+';'});
 await p.evaluate(()=>{DEV.freeze();DEV.config({quality:2,gentle:false,map:0,solo:false,assist:false,audio:true})});
 for(const solo of [false,true]){
  await p.evaluate(solo=>{DEV.home();DEV.config({solo,map:solo?1:0,cars:solo?[0,1]:[2,1],paints:solo?[2,1]:[0,1]});DEV.tick(.98)},solo);
  await snap('cover'+Number(solo),260,'png')
 }
 const options=[
  [[5.542,6.998,20.41,22.801],[5.918,19.71,19.924,22.128],[6.047,15.036,24.518,43.65],[7.212,14.084,22.08,23.258]],
  [[27.138,31.434,32.467,34.825],[25.516,27.012,31.602,31.943],[31.655,36.867,38.779,39.461],[28.142,32.85,34.95,36.794]]
 ];
 const pick=[[0,1,0,2],[0,1,2,3]];
 for(const solo of [false,true]){
  await p.setViewportSize(solo?{width:1440,height:810}:{width:2240,height:630});
  const index=Number(solo);
  for(let m=0;m<4;m++)for(let j of all?[0,1,2,3]:[pick[index][m]]){
   const stats=await p.evaluate(({m,solo,cars,seed,at})=>{
    DEV.home();DEV.config({solo,difficulty:'fast'});DEV.start(m,...cars,seed);
    let mem=[{},{}];
    const act=(i,cmd)=>DEV.race.action(i,cmd);
    function advance(){
     let race=DEV.race;
     if(DEV.app.main.dataset.state==='run'&&race.ticks%2===0)for(let p of race.players)auto(race,p,mem[p.i],act,hands,DEV,cast(race,p));
     DEV.step(1/120)
    }
    for(let k=0;k<Math.round(at*120);k++)advance();
    DEV.paint();
    return [DEV.state.error,DEV.state.mode,DEV.race.players.map(p=>[p.health,p.boss?.type,p.boss?.phase,Math.floor(p.z),!!p.q])]
   },{m,solo,cars:cars[m],seed:seeds[m],at:options[index][m][j]});
   console.log('Map',m,JSON.stringify(stats));assert.equal(stats[0],0);assert.equal(stats[1],'run');
   if(solo)assert.equal(stats[2][0][2],'attack');
   await snap((all?'alt':'shot')+index+m+(all?j:''),68,all?'jpg':'png')
  }
 }
},{browser:{viewport:{width:2560,height:720}}}).catch(e=>{console.error(e);process.exitCode=1})
