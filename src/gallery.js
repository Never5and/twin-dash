// Inspect the actual articulated actors without starting a race or changing the course.
let exhibit=null;
function resetExhibit(){
 Object.assign(exhibit,{yaw:0,pitch:0,x:0,y:0,zoom:1,demo:-10});
 dirty=true
}
function openExhibit(map){
 dropInputs();exhibit={map,at:simTime,clean:false};resetExhibit();
 openPanel('gallery');
 ui.modal.querySelector('.exhibitTab[data-v="'+map+'"]').setAttribute('aria-pressed','true')
}
function galleryPage(){
 const id=exhibit.map,m=BOSSES[id];
 return '<div class="exhibitShell" style="--jewel:'+m.rim+'">'+
  '<div class="exhibitList"><h2>'+icon('boss')+'BOSS 图鉴</h2>'+
  BOSSES.map((boss,j)=>B('modelMap','<img alt="" src="'+DATA.atlas['portrait'+j][4]+'"><span><b>'+boss.name+'</b><small>'+WORLDS[j].name+'</small></span>','exhibitTab',j,boss.name)).join('')+'</div>'+
  '<div class="exhibitHead"><span>'+WORLDS[id].name+' <i> / </i> 0'+(id+1)+'</span><strong>'+m.name+'</strong></div>'+
  '<div class="exhibitTop">'+B('modelClean',icon('eye'),'circle','','显示或隐藏图鉴界面')+closeBtn()+'</div>'+
  '<div class="exhibitFoot"><div class="exhibitHints">'+icon('touch')+(gfx.lite?'拖动平移 · 双指缩放':'拖动旋转 · 双指缩放')+'</div>'+
   '<div class="modelTools">'+B('modelZoom',icon('minus'),'','-1','缩小')+B('modelReset',icon('retry')+'复位')+B('modelZoom',icon('plus'),'','1','放大')+'</div>'+
   B('demo',icon('play')+m.call,'modelAction','','演示动作 · '+m.call)+'</div></div>'
}
function adjustExhibit(by){
 exhibit.zoom=clamp(exhibit.zoom*by,.73,2.04);dirty=true
}
function exhibitAction(cmd,n){
 if(cmd==='modelMap'){openExhibit(n);sound.play('map');return}
 if(cmd==='modelReset'){dropInputs();resetExhibit()}
 if(cmd==='modelClean'){
  exhibit.clean=!exhibit.clean;
  ui.modal.classList.toggle('clean',exhibit.clean);
  ui.modal.querySelector('[data-do="modelClean"]').setAttribute('aria-pressed',exhibit.clean)
 }
 if(cmd==='modelZoom')adjustExhibit(n<0?.833333:1.2);
 if(cmd==='demo'){exhibit.demo=simTime;exhibit.at=simTime}
 dirty=true;sound.play('ui')
}
function keyExhibit(k){
 if(k==='Enter')return goBack();
 if(k.startsWith('Digit'))return exhibitAction('modelMap',+k.slice(-1)-1);
 if(k==='Space')return exhibitAction('demo');
 if(k==='KeyH')return exhibitAction('modelClean');
 if(k==='ArrowUp'||k==='ArrowDown')return exhibitAction('modelZoom',k==='ArrowUp'?1:-1);
 if(k==='ArrowLeft'||k==='ArrowRight')return exhibitAction('modelMap',(exhibit.map+(k==='ArrowLeft'?3:1))%4)
}
function wheelExhibit(e){
 if(panel!=='gallery'||!e.deltaY)return;
 e.preventDefault();adjustExhibit(Math.exp(-clamp(e.deltaY,-150,150)*.00123))
}
function moveExhibit(h,e){
 const other=[...holds.values()].find(p=>p!==h&&p.type==='model');
 const dx=e.clientX-h.x,dy=e.clientY-h.y,d=.94/max(1,min(innerHeight,innerWidth));
 if(other){
  const dist=Math.hypot(h.x-other.x,h.y-other.y);
  if(dist>18)adjustExhibit(Math.hypot(e.clientX-other.x,e.clientY-other.y)/dist)
 }else if(gfx.lite){
  exhibit.x=clamp(exhibit.x+dx*d*1.54,-.62,.62);
  exhibit.y=clamp(exhibit.y-dy*d*1.54,-.72,.72)
 }else{
  exhibit.yaw-=dx*d*5.27;
  exhibit.pitch=clamp(exhibit.pitch+dy*d*1.84,-.662,.53)
 }
 h.x=e.clientX;h.y=e.clientY;dirty=true
}
function galleryAnimating(){return !options.gentle||simTime-exhibit.demo<2.86||exhibit.playing}
function drawExhibit(g,aspect){
 const v=exhibit,m=v.map,p=makePlayer(0,options);
 p.z=p.roadZ=[13,32,34,23][m];
 const d=simTime-v.demo,playing=d<2.73;
 if(playing!==v.playing){
  ui.modal.querySelector('.modelAction').classList.toggle('charging',playing);
  v.playing=playing
 }
 const t=.63+(options.gentle?min(2.73,simTime-v.at)*.35:simTime-v.at);
 const c=cameraFor(p,0,m,aspect,t,false,0,true);
 const fy=min(v.clean?3.17:2.96,aspect*(v.clean?2.04:aspect<1.18?1.956:1.541))*v.zoom;
 const side=v.clean||aspect<1.18?0:min(.226,.35/aspect);
 c.road=[0,0,0,p.z];c.eye=[0,4.18,-12.711];c.pitch=[0,1];
 c.proj=[fy/aspect,fy,side+v.x,v.y+(aspect<1.18&&!v.clean?-.075:.005)];
 c.horizon=.5-.5*c.proj[3];c.exhibit=true;
 c.focus=[0,4.18,6.67,1];c.tires=[0,0,1,0];
 const wind=smooth(d/1.24)*(1-smooth((d-1.26)/.584));
 const strike=smooth((d-1.2)/.355)*(1-smooth((d-1.605)/.84));
 c.shell=[wind,0,strike,0];
 g.render(c,p,null,null)
}
function placeExhibit(g,c){
 const m=c.map,t=c.time,pow=c.shell[0],move=c.shell[2];
 const z=6.67+pow*.352-move*.85,y=[3.989,3.827,3.89,3.91][m]+.122*sin(t*2.4);
 const w=[1.216,1.147,1.21,1.191][m];
 const frame=axes(exhibit.yaw,exhibit.pitch,0);
 g.flatShadow(0,z,5.38*w,2.99*w,0,.68);
 guardianPose(m,t,pow,move,(key,x,h,d,s=1,ry=0,rx=0,rz=0)=>{
  const pos=tx(frame,0,y,z,[x*w,h*w,d*w]);
  const [X,Y,Z]=axes(ry,rx,rz).map(axis=>tx(frame,0,0,0,axis));
  const yaw=Math.atan2(Z[0],Z[2]),pitch=Math.asin(clamp(Z[1],-1,1)),roll=Math.atan2(X[1],Y[1]);
  g.put(key,...pos,yaw,s*w,s*w,s*w,pitch,roll)
 })
}
