// The two lanes share a music loop. Feedback is panned towards its player.
const SOUNDS={
 wrong:[7.944,.145,.61,.3],escaped:[.076,.52,.78,.47],
 arrival:[5.931,1.21,.63,.51],readyStrike:[7.945,.372,1.1,.32],impact:[3.956,.68,1.36,.72],
 knockout:[9.925,1.15,.86,.66],incoming:[.113,.79,.67,.55],level:[7.949,.40,1.26,.4],
 left:[.09,.6,1.48,.39],right:[.09,.6,1.32,.41],down:[.07,.58,.90,.41],up:[1.889,.64,1.18,.40],
 hit:[3.953,1.03,.94,.74],break:[3.97,.52,1.49,.44],out:[3.958,.88,.72,.37],
 turbo:[5.936,1.198,.94,.51],go:[5.96,1.041,1.31,.62],land:[.357,.28,.82,.20],
 gem:[7.949,.365,1.04,.20],success:[9.944,1.04,1.09,.39],qte:[9.948,.911,.77,.28],
 shield:[9.945,.914,1.43,.42],tick:[7.949,.38,1.49,.39],ui:[7.949,.212,1.65,.24],
 lock:[7.953,.292,.81,.48],count:[7.94,.28,.75,.45],map:[.197,.47,1.32,.31],finish:[9.931,.986,1.04,.57]
};
class Soundtrack{
 constructor(){this.ctx=null;this.noaudio=false;this.mode='home';this.data={}}
 enable(){
  if(this.noaudio)return;
  if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
  try{
   let ctx=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
   this.main=ctx.createGain();this.main.connect(ctx.destination);
   this.bgm=ctx.createGain();this.bgm.connect(this.main);
   this.sfx=ctx.createGain();this.sfx.connect(this.main);this.adjust(true);
   for(let key of ['effects','music']){
    ctx.decodeAudioData(bytes(DATA[key]).buffer).then(buf=>{
     this.data[key]=buf;
     if(key==='music'){
      let track=this.track=ctx.createBufferSource();track.buffer=buf;track.loop=true;
      track.loopEnd=min(42+2/3,buf.duration);track.connect(this.bgm);track.start();
     }
    }).catch(()=>{this.noaudio=true});
   }
  }catch(e){this.noaudio=true}
 }
 adjust(now=false){
  if(!this.main)return;
  const ctx=this.ctx,t=ctx.currentTime;
  let level=this.mode==='pause'?.16:this.mode==='boss'?.65:this.mode==='qte'?.52:this.mode==='home'?.64:.84;
  for(let [node,val]of [[this.main,options.audio&&!document.hidden?.89:0],[this.bgm,.57*level*options.music],[this.sfx,options.sfx]]){
   if(now)node.gain.value=val;
   else node.gain.setTargetAtTime(val,t,.053);
  }
 }
 quiet(){
  if(this.ctx?.state==='running')this.ctx.suspend().catch(()=>{});
 }
 setMode(k){if(k!==this.mode){this.mode=k;this.adjust()}}
 play(ev,who=-1,rate=1,gain=1){
  if(!this.data.effects||!options.audio||!SOUNDS[ev]||document.hidden)return;
  let [offset,duration,r,v]=SOUNDS[ev],ctx=this.ctx;
  let s=ctx.createBufferSource();s.buffer=this.data.effects;s.playbackRate.value=rate*r;
  let level=ctx.createGain();level.gain.value=v*gain;s.connect(level);
  if(who!==-1&&ctx.createStereoPanner){
   let pan=ctx.createStereoPanner();pan.pan.value=who===0?-.64:.64;
   level.connect(pan);pan.connect(this.sfx)
  }else level.connect(this.sfx);
  s.start(0,offset,duration);
 }
}

