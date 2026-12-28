// Black-box checks of the optional illustrated local handbook, including real icon paint.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const file=path.resolve(process.argv[2]||'TwinDash-guide.html');
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const executablePath=process.env.CHROME||(fs.existsSync(chrome)?chrome:undefined);
async function test(){
 const errors=[],requests=[];
 const b=await chromium.launch({executablePath,headless:true,args:['--disable-extensions','--disable-background-networking']});
 const p=await b.newPage({hasTouch:true,viewport:{width:1536,height:864}});
 try{
  const shots=path.resolve(__dirname,'../screens');fs.mkdirSync(shots,{recursive:true});
  p.setDefaultTimeout(4900);
  const snap=async tag=>{await p.waitForTimeout(110);await p.screenshot({path:path.join(shots,'ref'+tag+'.jpg'),quality:93})};
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  p.on('pageerror',e=>{if(!errors.length)console.error(e.stack);errors.push(e.message)});
  await p.goto(pathToFileURL(file).href);await p.waitForTimeout(230);
  assert.deepEqual(errors,[]);assert.equal(await p.locator('#name').innerText(),'图形电码');
  assert.equal(await p.title(),'理想大逃亡 · 触屏图鉴');
  assert.equal(await p.locator('header h1 span').textContent(),'理想大逃亡');
  const pace=p.locator('#demoDifficulty');
  assert.equal(await pace.innerText(),'简单');
  await pace.tap();assert.equal(await pace.innerText(),'疾速');
  await pace.tap();assert.equal(await pace.innerText(),'简单');
  await p.locator('#play').tap();
  for(let [width,height] of [[1536,864],[2560,720],[1280,720],[1024,720],[844,390],[390,844],[328,622],[1440,900]]){
   await p.setViewportSize({width,height});await snap(width);
   const info=await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,
    Array.from(document.querySelectorAll('#items button,#categories button,h1,.title,.tools,#traffic,#playback,#gesture,#demoControls')).filter(n=>n.scrollWidth>n.clientWidth+3).map(n=>n.innerText.slice(0,15))]);
   console.log(width,height,JSON.stringify(info));assert(info[0]<=width+2);
   assert.deepEqual(info[2],[])
  }
  console.log('Layouts OK');
  const test=await p.evaluate(()=>{
   const by=s=>document.querySelector(s),seek=by('#seek'),out={samples:0,hands:0};
   const visible=()=>by('#monitor').getContext('2d').getImageData(390,28,672,65).data.some(v=>v>80);
   for(let j=0;j<10;j++){
    by('[data-category="'+j+'"]').click();
    for(let i=0;i<10;i++){
     const id=j*10+i;
     const btn=by('[data-item="'+id+'"]');
     btn.click();
     if(!btn.getAttribute('aria-pressed').includes('true')||Number(by('#number').textContent)!==id+1)throw Error('Selection '+id);
     const demo=()=>{
      let total=+seek.max;if(total<49||total>1100)throw Error('Duration '+id);
      for(let f of [0,.24,.58,.97]){
       seek.value=Math.round(f*total);seek.dispatchEvent(new Event('input'));
       if(!visible())throw Error('Blank replay '+id);
      }
      out.samples++
     };
     demo();by('#reroll').click();demo();
     by('#demoDifficulty').click();demo();
     if(!by('#assist').hidden){by('#assist').click();demo();by('#assist').click();out.hands++}
     by('#demoDifficulty').click();
    }
   }
   return out
  });
  console.log(test);assert(test.hands>=10);
  assert.deepEqual(errors,[]);
  await p.locator('#query').fill('078');await p.locator('[data-item="77"]').tap();await p.locator('#clear').tap();
  await p.locator('#rate').tap();assert.equal(await p.locator('#rate').innerText(),'0.25×');
  await p.locator('#assist').tap();await p.waitForTimeout(500);await snap('duo');
  await p.locator('#restart').tap();await p.waitForTimeout(260);
  assert(Number(await p.locator('#seek').inputValue())>0);
  await p.locator('#hazards').tap();
  const n=await p.evaluate(async()=>{
    const by=s=>document.querySelector(s);let i=0;
    for(let j=0;j<4;j++){
     by('[data-category="'+j+'"]').click();
     for(;i<(j+1)*10;i++){
      by('[data-item="'+i+'"]').click();
      const img=by('#road');await img.decode();
      if(img.hidden||img.naturalWidth!==1600||img.naturalHeight!==450||!img.alt.includes(by('#name').textContent))throw Error('image '+i)
     }
    }
    return i
  });
  assert.equal(n,40);
  await snap('road');
  await p.locator('#query').fill('三相鸟居');await p.locator('[data-item="18"]').tap();await p.locator('#clear').tap();
  assert.equal(await p.locator('#name').innerText(),'三相鸟居');
  await snap('gates');
  await p.locator('#skills').tap();assert.equal(await p.locator('#name').innerText(),'双轨沉降');
  await p.locator('#query').fill('008');await p.keyboard.press('Enter');await p.locator('#clear').tap();
  assert.equal(await p.locator('#name').innerText(),'图形电码');
  const target=path.resolve(path.dirname(file),await p.locator('#start').getAttribute('href'));
  assert(fs.existsSync(target));assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
  console.log('PASS offline illustrated guide, touch, search, scrubbing, 100 skills, 40 obstacles and no remote requests')
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
