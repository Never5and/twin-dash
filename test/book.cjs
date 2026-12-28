const run=require('./browser.cjs'),assert=require('node:assert/strict');
run(async(p,snap)=>{
 await p.evaluate(()=>{DEV.freeze();DEV.config({solo:false,quality:0,map:1});DEV.btn('skills')});
 const failures=[];
 for(let [width,height] of [[2560,720],[1500,900],[1024,935],[641,360],[390,844]]){
  await p.setViewportSize({width,height});
  for(let j=0;j<10;j++){
   const result=await p.evaluate(n=>{
    DEV.btn('family',''+n);
    const bad=[];
    for(let el of document.querySelectorAll('.sheet,.dexRow,.bookFoot,.family')){
     const r=el.getBoundingClientRect();
     if(el.scrollHeight>el.clientHeight+4||el.scrollWidth>el.clientWidth+4||r.bottom>innerHeight+3)bad.push([n,el.className,el.textContent.slice(0,11),el.scrollHeight,el.clientHeight,el.scrollWidth,el.clientWidth,Math.round(r.bottom)])
    }
    if(document.querySelectorAll('[data-technique]').length!==10)throw Error('missing icons');
    for(let el of document.querySelectorAll('[data-technique]')){
     const b=el.getContext('2d');
     if(!b.getImageData(0,0,160,160).data.some(c=>c>0))throw Error('blank icon '+el.dataset.technique)
    }
    return bad
   },j);
   if(result.length)failures.push([width,result]);
   if(width===1500||j===0)await snap('skills'+width+'p'+j,85)
  }
 }
 console.log('Layout issues:',failures.length,JSON.stringify(failures.slice(0,3)).slice(0,1550));assert.equal(failures.length,0);
 console.log('100 visible previews x 5 layouts verified')
},{browser:{viewport:{width:2560,height:720}}}).catch(e=>{console.error(e);process.exitCode=1})
