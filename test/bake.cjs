// Optional compatibility graphics. All sprite views are rendered from the real meshes.
const run=require('./browser.cjs'),fs=require('node:fs'),path=require('node:path');
const url=require('node:url').pathToFileURL(path.resolve(__dirname,'../check.html')).href+'#bake';
run(async(p,snap)=>{
 const garageOnly=process.argv.includes('--garage');
 const atlas=await p.evaluate(garageOnly=>{
  DEV.freeze();
  const {cameraFor,PAINTS,rgb,makePlayer}=DEV,g=DEV.gl,gl=g.gl;
  const size=1792;
  let fb=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  for(let [attachment,format] of [[gl.COLOR_ATTACHMENT0,gl.RGBA8],[gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24]]){
   const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
   gl.renderbufferStorage(gl.RENDERBUFFER,format,size,size);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attachment,gl.RENDERBUFFER,rb)
  }
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('FBO');
  gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearColor(0,0,0,0);
  g.shadow=g.doDome=g.doMirror=false;g.baking=true;g.tier=2;
  const cache={},out={};
  const vbuf=new Map(),uv=document.createElement('canvas'),output=document.createElement('canvas');
  function bake(name,label,m,car=-1,kind=0,paint=0,yaw=0){
   let opt={paints:[paint,paint],cars:[car,car]},side=kind===1?1:0;
   let player=makePlayer(side,opt);
   let c=cameraFor(player,side,m,1.778,0,kind<2,0);
   c.menu=car<0||kind!==2;c.car=Math.max(0,car);
   c.road=[0,0,0,0];
   let depth,ideal,quality=.90;
   if(car>=0){
    yaw=kind===2?0:Math.PI+(side?1:-1)*.875;
    if(kind===2)ideal=305;
    else ideal=880;
    quality=kind===2?.91:.938;
   }else{
    const direct=/^(up|down|stop|charge|propeller|wings|swing1|swing2|swing3|gull|gullWing)$/;
    const tilt=/^(portrait|guard)/.test(name)?.038:direct.test(name)?0:/^(coast|snowbank|tide|pillar)$/.test(name)?.31:.122;
    c.pitch=[Math.sin(tilt),Math.cos(tilt)];c.eye=[0,100*c.pitch[0],-100*c.pitch[1]];
    ideal=/^portrait/.test(name)?728:/^guard.body/.test(name)?492:/^guard/.test(name)?318:/^(duck|jump|bossGate|qGate|splitFrame|snowArch)/.test(name)?612:/^(haz|block|swing|breaker|snowWall|silk|lowBamboo|scanner|firewall)/.test(name)?356:/^(down|up|charge|stop|chip|propeller|lamp)$/.test(name)?112:/^(arch|loop|streamers|skyrail)$/.test(name)?484:244;
    quality=/^(portrait|guard|bossGate|jump|duck|haz|block|swing|breaker|snowWall|silk|lowBamboo|scanner|firewall|up|down|charge|stop)/.test(name)?.92:.824;
   }
   depth=-c.eye[2]*c.pitch[1]+c.eye[1]*c.pitch[0];
   const sh=g.shapes[name],key=name+'-'+kind+'-'+yaw.toFixed(2);
   if(!sh)throw Error('Unknown part '+name);
   if(/^(maple|temple|spruce|alpineHouse|beacon|tower|regionalJet|approach|railSpan|concourse|torii|horizonBow|palm)/.test(name))ideal=506;
   if(/^(guard.leg|guard2finger|guard.ear|guard0eye|guard2thumb|guard3fan|guard.shard|guard.flame|guard3eye)/.test(name))ideal=188;
   if(/^(guard1head|guard3orbit|guard3sweep|guard1tail|guard3wing)/.test(name))ideal=443;
   if(/^(fern|tuft|strand|snowRails|skiMark|paperLamp|flowers|poolGrass|winterGrass|drift|pole|shrub|gold|slip|gull|agave)/.test(name))ideal=145;
   sh.n=0;sh.instance(0,0,0,yaw,1);
   if(!cache[key]){
    gl.bindBuffer(gl.ARRAY_BUFFER,sh.bo);
    if(!vbuf.has(name)){
     vbuf.clear();
     let b=new Float32Array(gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)/4);
     gl.getBufferSubData(gl.ARRAY_BUFFER,0,b);vbuf.set(name,b)
    }
    let b=vbuf.get(name),mat=sh.data;
    let minx=1000,miny=1000,maxx=-1000,maxy=-1000;
    for(let k=0;k<b.length;k+=12){
     const x=b[k]*mat[0]+b[k+1]*mat[4]+b[k+2]*mat[8];
     const y=b[k]*mat[1]+b[k+1]*mat[5]+b[k+2]*mat[9]-c.eye[1];
     const z=b[k]*mat[2]+b[k+1]*mat[6]+b[k+2]*mat[10]-c.eye[2];
     const factor=depth/(z*c.pitch[1]-y*c.pitch[0]);
     let xx=x*factor,yy=(y*c.pitch[1]+z*c.pitch[0])*factor;
     minx=Math.min(minx,xx);maxx=Math.max(maxx,xx);miny=Math.min(miny,yy);maxy=Math.max(maxy,yy);
    }
    let scale=ideal/Math.max(maxx-minx,maxy-miny),w=Math.ceil((maxx-minx)*scale)+4,h=Math.ceil((maxy-miny)*scale)+4;
    cache[key]=[scale,w,h,(maxx+minx)/2,(maxy+miny)/2]
   }
   const [scale,w,h,cx,cy]=cache[key];
   let ss=ideal<500?3:2,W=w*ss,H=h*ss;
   gl.viewport(0,0,W,H);
   c.proj=[2*scale*depth/w,2*scale*depth/h,-2*scale*cx/w,-2*scale*cy/h];
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   g.use(g.material(sh),c);sh.upload(gl);sh.draw(gl);sh.n=0;
   let data=new Uint8ClampedArray(W*H*4);
   gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,data);
   if(gl.getError())throw Error('read error '+name);
   uv.width=W;uv.height=H;
   uv.getContext('2d').putImageData(new ImageData(data,W,H),0,0);
   output.width=w;output.height=h;
   let ctx=output.getContext('2d');ctx.scale(1,-1);
   ctx.imageSmoothingQuality='high';ctx.drawImage(uv,0,-h,w,h);
   const src=output.toDataURL('image/webp',quality);
   const oy=cy+c.eye[1]*c.pitch[1]+c.eye[2]*c.pitch[0];
   out[label]=[...[(cx-w/(2*scale)),(-oy-h/(2*scale)),w/scale,h/scale].map(n=>+n.toFixed(5)),src];
  }
  const groups=[
   'breaker foam yacht house beacon pier palm0 palm1 palm2 flowers tuft strand poolGrass agave gull marinaLamp bayTurn slip cordon rock0 rock2 rock3 rock4 shrub2',
   'splitFrame lowBamboo silk maple0 maple1 maple2 temple torii paperLamp gardenLight fern0 fern2',
   'snowWall snowArch alpineHouse snowLantern birch spruce0 spruce1 spruce2 berries drift snowRails pole liftMast gondola skiMark winterGrass',
   'scanner firewall reticle city0 city1 city2 city3 express streetLamp tower concourse regionalJet railSpan approach horizonBow'
  ];
  let turns={house:-.24,yacht:.598,palm0:1.28,palm1:.15,palm2:.41,beacon:.127,maple0:.51,maple1:1.22,maple2:2.51,temple:.41,alpineHouse:-.42,regionalJet:1.13,city0:.35,city1:.6,city2:.59,city3:.36,express:Math.PI*.5,concourse:1.14,streetLamp:.83,pier:.14,snowRails:1.2};
  if(!garageOnly){
   for(let m=0;m<4;m++){
    for(let nm of groups[m].split(' '))bake(nm,nm,m,-1,0,0,turns[nm]||0);
    for(let type of ['block','swing','jump','duck'])bake(type+m,type+m,m);
   }
   for(let nm of Object.keys(g.shapes))if(/^(guard|portrait|haz)/.test(nm))bake(nm,nm,+nm.match(/\d/)[0]);
   for(let nm of ['up','down','stop','propeller','charge','qGate','bossGate'])bake(nm,nm,0);
  }
  for(let j=0;j<3;j++)for(let paint=0;paint<6;paint++)for(let kind=0;kind<(garageOnly?2:3);kind++){
   bake('car'+(j+(kind!==2?3:0)),'car'+j+paint+kind,0,j,kind,paint)
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);return out
 },garageOnly);
 const file=path.resolve(__dirname,'../assets/atlas.json');
 if(garageOnly&&Object.keys(atlas).length!==36)throw Error('Incomplete selection views');
 const sprites=garageOnly?Object.assign(JSON.parse(fs.readFileSync(file,'utf8')),atlas):atlas;
 fs.writeFileSync(file,JSON.stringify(sprites));
 console.log(fs.statSync(file).size+' bytes',Object.keys(atlas).length+' sprites',Object.entries(atlas).filter(([n,x])=>x[4].length<220).map(([n,x])=>[n,x[4].length]));
 for(let name of ['car000','car011','car002','portrait0','portrait1','portrait2','portrait3','temple','palm1','jump1','block0','gondola','duck0','city3'])if(sprites[name])console.log(name,sprites[name].slice(0,4));
},{url}).catch(e=>{console.error(e);process.exitCode=1})
