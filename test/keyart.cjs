// Shoot the loading panorama within the same renderer and lighting pipeline.
const run=require('./browser.cjs'),fs=require('node:fs'),path=require('node:path');
let width=2400,height=956;
const all=process.argv.includes('--review');
run(async p=>{
 await p.evaluate(()=>{DEV.freeze();DEV.config({solo:true,seat:0,quality:2,audio:false})});
 for(let [m,z,car,paint,angle,k] of (all?[[1,129,0,2,.265,0],[0,29,2,0,-.51,1],[2,30,1,1,-.235,2],[3,22,2,2,.248,3],[1,8,2,0,-.382,4],[1,129,2,4,1.847,5],[1,129,0,2,2.123,6],[0,36,1,5,2.12,7]]:[[1,129,0,2,.265,0]])){
  const data=await p.evaluate(({m,z,car,paint,angle,width,height,all})=>{
   DEV.scene(m,[z,z],[car,1],[paint,1]);const g=DEV.gl,p=DEV.race.players[0],a=width/height,c=DEV.cameraFor(p,0,m,a,2.05,false,angle,true);
   if(!g.gl)throw Error('WebGL required');
   const orig=g.raceCar;
   try {
    g.raceCar=(c,p)=>{
     const put=g.flatShadow;
     g.flatShadow=(x,z,w,h,angle,a,y,k)=>put.call(g,x,z,w,h,angle,a,.034,k);
     try{g.showCar(c,p)}finally{g.flatShadow=put}
    };
    c.road=[0,0,0,z];c.horizon=.556;c.proj=[3.08/a,3.08,.359,-.057];c.pitch=[0,1];c.eye=[0,1.14,-7.296];
    g.render(c,p,{gems:[],events:[]},{parts:[]});
    if(g.gl.getError())throw Error('WebGL');
    return g.canvas.toDataURL(all?'image/jpeg':'image/webp',.923).split(',')[1]
   }finally{g.raceCar=orig}
  },{m,z,car,paint,angle,width,height,all});
  fs.writeFileSync(path.resolve(__dirname,all?'../screens/art'+k+'.jpg':'../assets/cover.webp'),Buffer.from(data,'base64'))
 }
},{browser:{viewport:{width,height}}}).catch(e=>{console.error(e);process.exitCode=1})
