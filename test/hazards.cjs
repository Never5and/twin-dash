const run=require('./browser.cjs'),assert=require('node:assert/strict');
const lite=!!process.env.LITE;
run(async(p,snap)=>{
 if(lite){await p.goto(p.url().split('#')[0]+'#lite');await p.reload();await p.waitForFunction(()=>document.querySelector('#loading').hidden)}
 await p.evaluate(()=>{DEV.freeze();DEV.config({map:0,solo:false,gentle:false,audio:false,quality:2,buttons:true,help:true})});
 assert.equal(await p.evaluate(()=>!!DEV.gl.lite),lite);
 const list=await p.evaluate(()=>{
  let out=[];
  for(let k=0;k<4;k++){
   DEV.start(k);const course=DEV.race.course;course.extend(8200);
   for(let i=0;i<10;i++){
    const sequence=course.events.find(e=>e.key===i);out.push([k,i,sequence.type,sequence.z]);
   }
  }
  return out
 });
 let shots=0;
 for(let j=0;j<list.length;j+=2){
  const row=list.slice(j,j+2);
  await p.evaluate(pair=>{
   DEV.scene(pair[0][0],pair.map(item=>item[3]-10.16),[2,1],[0,1]);
   const m=DEV.race;
   for(let p of m.players){
    p.v=41.23;p.stage=4;p.runTime=54;
    let e=m.next(p);
    if(e.tracks)DEV.lockOn(p,e);
    if(e.type!==pair[p.i][2])throw Error('wrong type '+e.type)
   }
   DEV.paint()
  },row);
  const res=await p.evaluate(()=>DEV.state.error);assert(!res);
  if(!process.env.NOSNAP)await snap((lite?'litehz':'hz')+row[0][0]+(j/2%5),26);
  shots+=2
 }
 console.log({lite,shots,unique:new Set(list.map(v=>v[2])).size})
},{browser:{viewport:{width:1600,height:450}}})
