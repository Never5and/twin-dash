const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
module.exports=async function run(fn,opts={}){
 fs.mkdirSync(path.resolve(__dirname,'../screens'),{recursive:true});
 const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
 const executablePath=process.env.CHROME||(fs.existsSync(chrome)?chrome:undefined);
 let args=['--disable-extensions','--disable-background-networking','--disable-renderer-backgrounding'];
 if(!process.env.DEFAULT_GPU&&process.platform==='win32')args.push('--enable-webgl','--enable-gpu','--use-angle=d3d11');
 const browser=await chromium.launch({executablePath,headless:true,args});
 let errors=[];
 try{
 const p=await browser.newPage({viewport:{width:1728,height:768},hasTouch:true,...opts.browser});
 p.setDefaultTimeout(35000);
 p.on('pageerror',e=>{console.error(e.stack);errors.push(String(e))});
 p.on('console',e=>{if(e.type()!=='debug')console.log(e.type(),e.text().slice(0,2100))});
 await p.route('https://**/*',r=>r.abort());
 await p.goto(opts.url||pathToFileURL(path.resolve(__dirname,'..',opts.file||'check.html')).href);
 // Packed downloads show a device chooser before the first launch.
 // Use the desktop profile in tests that target the standalone game.
 if(await p.locator('html[data-packed] #pc').isVisible()){
  await p.locator('#pc').click();
  await p.waitForSelector('#app',{timeout:45000})
 }
 const snap=async(name,ms=80,ext='jpg')=>{if(ms)await p.waitForTimeout(ms);await p.screenshot({path:path.resolve(__dirname,'../screens/'+name+'.'+ext),...(ext==='jpg'?{quality:93}:{})})};
 await p.waitForFunction(()=>document.querySelector('#loading')?.hidden,undefined,{timeout:45000});
 await fn(p,snap,browser);
 if(errors.length)throw Error(errors.join(' '));
 }finally{await browser.close()}
}
