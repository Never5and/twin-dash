const api=require('./reload.cjs'),drive=require('./demo-driver.cjs'),hand=require('./hand-pilot.cjs'),cast=require('./caster.cjs'),{seeds,cars}=require('./seeds.cjs');
const fs=require('node:fs');
let notes=[];
for(let map=0;map<4;map++){
 let pair=[{},{}],actions=[[],[]];
 let m=new Match({map,solo:map===0&&!process.env.DUAL||!!process.env.SOLO,cars:cars[map][0],paints:cars[map][1]},seeds[map],(i,k,data)=>{
  if(['level','arrival','readyStrike','impact','knockout','success','qte','turbo','hit','out','break','clear','shield','lock','won','wrong','incoming'].includes(k)){
   let p=m.players[i],key=data?.type||(['readyStrike','qte'].includes(k)?SKILLS[data][0]:data||'');
   actions[i].push({at:+(m.time+3).toFixed(2),key:k,v:key,z:floor(p.z),lane:p.lane,hp:p.health,gems:p.gems})
  }
 });
 while(m.time<(map===3?69:map===2?253:49)&&!m.over){
  if(m.ticks%2===0)for(let p of m.players)drive(m,p,pair[p.i],(j,d)=>m.action(j,d),hand,api,cast(m,p));m.tick()
 }
 notes.push(actions);
 for(let i=0;i<actions.length;i++){
  if(!actions[i].length)continue;
  let k=actions[i].filter(e=>e.at<46&&(!i||['arrival','readyStrike','knockout','hit','out','won'].includes(e.key))&& !['success','impact','turbo','qte','lock'].includes(e.key)||['hit','out','wrong','incoming'].includes(e.key)||e.key==='level'&&e.v===7||e.key==='won');
  console.log(map,i,k.map(e=>e.at+' '+(e.key==='clear'||e.key==='readyStrike'?e.v:e.key)).join(' | '))
 }
}
if(process.env.SAVE)fs.writeFileSync(__dirname+'/story.json',JSON.stringify(notes));
