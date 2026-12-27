const cp=require('node:child_process'),path=require('node:path');
const {once}=require('node:events');
module.exports=async (fn,folder)=>{
 const root=folder||path.resolve(__dirname,'../lan');
 const child=cp.spawn(process.env.PYTHON||'python',['-I','-B','-X','utf8','start.py','--local','--port','0'],{cwd:root,windowsHide:true,stdio:['ignore','pipe','pipe']});
 let logs=[];
 child.stderr.on('data',b=>logs.push(b.toString('utf8')));
 try{
  const url=await new Promise((resolve,reject)=>{
   let text='',t=setTimeout(()=>reject(Error(text+' '+logs.join(''))),5500);
   child.stdout.on('data',b=>{text+=b.toString('utf8');let hit=text.match(/http:\/\/127\.0\.0\.1:\d+\/\d{6}\//);if(hit){clearTimeout(t);resolve(hit[0])}});
   child.once('error',e=>{clearTimeout(t);reject(e)});child.once('exit',code=>{clearTimeout(t);reject(Error('exit '+code+': '+logs))})
  });
  await fn(url);
  if(logs.length)throw Error(logs.join(' '));
 }finally{
  if(child.exitCode===null){
   const exited=once(child,'close');child.kill();await exited
  }
 }
}
