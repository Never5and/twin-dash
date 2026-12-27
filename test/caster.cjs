// The same seeds and actions are used to capture stills and continuous play.
// Input differences create the split-screen race. No changes to the route or score.
module.exports=function caster(m,p){
 const i=p.i,k=m.world,single=m.solo;
 const last=k===3&&i&&!single;
 return {
  reaction:i?.357:.236,spacing:i?.172:.141,jump:i?.502:.355,
  stay:!i,rate:single?1.182:i?1.201:1.051,delay:single?.431:i?.393:.351,
  v:single?1130:i?1160:1380,
  stop:()=>last&&p.bossWins>=1,
  refuse:()=>last&&p.bossWins>=1,
  choose:(e,cells,best,p)=>{
   if(!i||single)return best;
   const open=[0,-1,1].filter(k=>cells[k+1]==='.');
   if(open.length>1&&!e.tracks)return open.find(k=>k!==best);
   if(e.type==='split'||e.type==='shrine')return [-1,0,1].find(k=>cells[k+1]==='D');
   return best
  }
 }
}
