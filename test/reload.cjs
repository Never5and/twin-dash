const fs=require('node:fs'),vm=require('node:vm');
for(const file of ['sim','trial','skills100','tracks','encounter']){
 vm.runInThisContext(fs.readFileSync(__dirname+'/../src/'+file+'.js','utf8'),{filename:file+'.js'})
}
module.exports={duelInput,trialNode,bestWay,dealBoss,dealRoad,handSeed,createTrial,STEP,contestFor,activeCells,gateAction,Match,SKILLS,TRACKS,skillSections,cruise,spacing}
