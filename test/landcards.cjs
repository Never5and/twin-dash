// Generate stage tiles from the real-time renderer at the native tile crop.
const run=require('./browser.cjs'),fs=require('node:fs'),path=require('node:path');
const width=1360,height=620;
run(async p=>{
 await p.evaluate(()=>{DEV.freeze();DEV.config({quality:2,solo:true,seat:0,audio:false})});
 for(let m=0;m<4;m++){
  const data=await p.evaluate(({m,width,height})=>{
   const z=[29,129,31,22][m];
   DEV.scene(m,[z,z]); const g=DEV.gl,p=DEV.race.players[0],c=DEV.cameraFor(p,0,m,width/height,2.1,false,0,true);
   if(!g.gl)throw Error("Use WebGL 2");
   const orig=g.raceCar;
   try {
    g.raceCar=()=>{};
    g.render(c,p,{gems:[],events:[]},{parts:[]});
    if(g.gl.getError())throw Error("WebGL");
    return g.canvas.toDataURL('image/webp',.893).split(',')[1]
   } finally {g.raceCar=orig}
  },{m,width,height});
  fs.writeFileSync(path.resolve(__dirname,'../assets/card'+m+'.webp'),Buffer.from(data,'base64'));console.log('map',m,data.length)
 }
},{browser:{viewport:{width,height},hasTouch:true}}).catch(e=>{console.error(e);process.exitCode=1})
