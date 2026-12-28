const run=require('./browser.cjs'),assert=require('node:assert/strict');
run(async(p,snap)=>{
 assert.equal(await p.title(),'理想大逃亡');
 assert.equal(await p.locator('meta[name="application-name"]').getAttribute('content'),'理想大逃亡');
 assert.equal(await p.locator('.logotype .word b').textContent(),'理想大逃亡');
 assert.equal(await p.locator('#loading .title').textContent(),'理想大逃亡');
 const pics=await p.evaluate(()=>{
  const cover=document.querySelector('#loading .openingArt');
  document.querySelector('#loading').hidden=false;return [cover.naturalWidth,cover.naturalHeight,document.getElementById('progressValue').textContent]
 });
 console.log(pics);assert(pics[0]&&pics[1]);
 for(let [width,height] of [[2560,720],[1366,768],[1024,875],[390,844]]){
  await p.setViewportSize({width,height});await snap('start'+width,166);
  assert(await p.evaluate(()=>{
    const title=document.querySelector('#loading .title'),range=new Range();
    range.selectNodeContents(title);
    const a=range.getBoundingClientRect(),b=document.querySelector('#loading section').getBoundingClientRect();
    return a.right<=b.right+4 && a.left>=b.left-4 && a.height<parseFloat(getComputedStyle(title).fontSize)*1.65
  }));
  assert(await p.evaluate(()=>[...document.querySelectorAll('#loading section > *,#loading small')].every(el=>{const r=el.getBoundingClientRect();return r.x>=0&&r.y>0&&r.right<=innerWidth&&r.bottom<=innerHeight})))
 }
},{file:require('node:path').resolve(process.argv[2]||'TwinDash-lite.html')}).catch(e=>{console.error(e);process.exitCode=1})
