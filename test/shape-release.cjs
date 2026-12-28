// Reconstruct #008 using only the rendered pixels and the four touch regions.
// The official single-file builds have no access to the development helpers.
const run=require('./browser.cjs'),touch=require('./touch.cjs'),assert=require('node:assert/strict');
const file=require('node:path').resolve(process.argv[2]||'TwinDash.html'),width=2560,height=720;
run(async(p,snap)=>{
 const t=await touch(p),requests=[],faces=new Set();
 assert.equal(await p.evaluate(()=>typeof window.DEV),'undefined');
 p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 let lite=await p.evaluate(()=>document.querySelector('main').classList.contains('lightweight'));
 const key=(cmd,n)=>'[data-do="'+cmd+'"]'+(n==null?'':'[data-v="'+n+'"]');
 await t.tap(key('players',1));await t.tap(key('gallery'));await p.waitForTimeout(287);
 for(let i of [1,2,3,0]){
  await t.tap(key('modelMap',i));await t.tap(key('demo'));
  assert.equal(await p.locator('.exhibitTab[aria-pressed=true]').getAttribute('data-v'),''+i);
  await t.swipes([[1460,289,1577,274]]);await t.tap(key('modelReset'))
 }
 await t.tap(key('back'));await t.tap(key('map',0));await t.tap(key('skills'));await p.waitForTimeout(319);
 for(let j=0;j<4;j++){
  await t.tap(j===0?key('drill',7):key('restart'));
  await p.waitForSelector('[data-lane="0"][data-gesture="008-1"]',{timeout:9000});
  await p.waitForTimeout(75);
  let result=await p.evaluate(()=>{
   const c=document.getElementById('hud'),w=c.width,h=c.height,u=h/1000,center=w/2,rgba=c.getContext('2d').getImageData(0,0,w,h).data;
   function read(x0,y0,xr,yr){
    const hist=Array.from({length:12},()=>0);
    let x=0,y=0,n=0;
    for(let r=Math.round((y0-yr)*u);r<(y0+yr)*u;r++)
     for(let l=Math.round(center+(x0-xr)*u);l<center+(x0+xr)*u;l++){
      let k=(l+r*w)*4,R=rgba[k],G=rgba[k+1],B=rgba[k+2],hi=Math.max(R,G,B),lo=Math.min(R,G,B),d=hi-lo;
      if(rgba[k+3]<243||hi<132||d<88)continue;
      let hue=hi===R?(G-B)/d:hi===G?2+(B-R)/d:4+(R-G)/d;
      const bin=Math.round((6+hue)*2)%12;
      hist[bin]+=d/255;
      x+=l;y+=r;n++
     }
    return {hist:hist.map(v=>v/Math.max(n,1)),x:x/Math.max(n,1)*innerWidth/w,y:y/Math.max(n,1)*innerHeight/h,n}
   }
   let tiles=[-280,280].flatMap(x=>[362,623].map(y=>read(x,y,108,97)));
   let codes=[0,1,2,3].map(i=>read((i-1.5)*109,175,31,32));
   const cost=(x,y)=>x.hist.reduce((s,a,k)=>s+(a-y.hist[k])**2,0);
   let sorted=[],best=1e20;
   function perm(left,v,score){
    if(!left.length){if(score<best){best=score;sorted=v}return}
    for(let i of left)perm(left.filter(n=>n!==i),[...v,i],score+cost(tiles[i],codes[v.length]))
   }
   perm([0,1,2,3],[],0);return {sorted,best,hits:sorted.map(i=>[Math.round(tiles[i].x),Math.round(tiles[i].y)]),counts:tiles.map(t=>t.n),detected:codes.map(t=>t.n)}
  });
  console.log('008',lite?'lite':'full',j,result.hits,'pixels',result.counts);
  assert(result.counts.every(n=>n>97));assert(result.detected.every(n=>n>29));
  faces.add(JSON.stringify(result.hits));
  if(j===0)await snap('release8'+(lite?'lite':'gl'),0);
  for(let pair of result.hits){await t.send('touchStart',[pair]);await t.end();await p.waitForTimeout(72)}
  await p.waitForSelector('#app[data-state=result]');await p.waitForTimeout(311);
  let txt=await p.locator('.podium h2').innerText();
  if(!txt.includes('成功')){await snap('problem8');console.log(result)}
  assert.match(txt,/成功/);
 }
 assert.equal(faces.size,4);assert.deepEqual(requests,[]);console.log('Four randomized shapes, four complete attempts, gallery, no remote requests.');
},{file,browser:{viewport:{width,height},hasTouch:true}}).catch(e=>{console.error(e);process.exitCode=1})
