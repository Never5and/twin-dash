// Build the optional offline touch reference. No remote resources, no game saves.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const output=path.resolve(process.argv[2]||path.join(root,'TwinDash-guide.html'));
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/\r/g,'');
const pic=name=>'data:image/webp;base64,'+fs.readFileSync(path.join(root,name+'.webp')).toString('base64');
const help=Array.from(read('百招与障碍速查.md').matchAll(/^\| (\d{3}) \| [^|]+\| [^|]+\| (.+?) \|$/gm),m=>m[2]);
assert.equal(help.length,100);
const data={
 cards:[0,1,2,3].map(i=>pic('assets/card'+i)),
 obstacles:Array.from({length:20},(_,i)=>pic('handbook/plates/hz'+Math.floor(i/5)+(i%5))),
 vary:help
};
const gameFiles=['sim','trial','skills100','tracks','encounter','jewels','sigils','trialview','battleui'];
const code=gameFiles.map(f=>read('src/'+f+'.js')).join('\n')
 .replaceAll('单招练习','动作演示').replaceAll('挑战成功','演示完成')
 +'\n'+read('src/ui.js').match(/^const groupTints=.*$/m)[0]+'\n'+read('src/ui.js').match(/^const fonts=.*$/m)[0]
 +'\nconst pilot='+require('../test/hand-pilot.cjs').toString()+';\n'
 +read('handbook/preview.js');
assert(!code.includes('</script'));
let html=read('handbook/guide.html').replace('/*STYLE*/',()=>read('handbook/style.css'))
 .replace('/*MEDIA*/',()=>JSON.stringify(data))
 .replace('/*PLAYER*/',()=>code);
const standalone=path.basename(output).startsWith('理想大逃亡');
if(output===path.join(root,'docs','guide','index.html'))html=html.replace('href="TwinDash.html"','href="../"');
else if(standalone)html=html.replace('href="TwinDash.html"','href="理想大逃亡.html"');
fs.writeFileSync(output,html);
console.log('Touch reference:',output,fs.statSync(output).size,'bytes');

