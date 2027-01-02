const $=id=>document.getElementById(id),set=(el,str)=>{let x=''+str;if(el.textContent!==x)el.textContent=x};
const ui={main:$('app'),world:$('world'),hud:$('hud'),home:$('home'),play:$('play'),modal:$('modal'),toast:$('toast')};
const fonts='Arial, "Noto Sans SC", "Microsoft YaHei UI", "PingFang SC", sans-serif';
let link=typeof createLink==='function'?createLink():null;
let skillsPage=0,skillsFrom='',trackHelp=0;
let storageKey='twindash.duet.3'+(link?'.screen'+link.i:'');
function readOptions(){
 let raw;
 try{
  raw=JSON.parse((window.N5Display?.store||localStorage).getItem(storageKey)||'null');
  if(!raw){
   const legacy=JSON.parse((window.N5Display?.store||localStorage).getItem(storageKey.replace('.duet.3','.duet.1'))||'{}')||{};
   raw={};
   for(const key of ['cars','paints','map','solo','seat','quality','audio','music','sfx','gentle','buttons','assist','help'])raw[key]=legacy[key]
  }
 }catch(e){raw={}}
 const idx=(x,n,def=0)=>Number.isInteger(x)&&x>=0&&x<n?x:def,flag=(key,def=true)=>typeof raw[key]==='boolean'?raw[key]:def;
 const gain=(v,def)=>Number.isFinite(v)?clamp(v):def;
 // The original top-level records continue to belong to the fast profile.
 function scores(d={}){
  const meters=key=>arrayOf(4,k=>idx(d[key]?.[k],1e9));
  return {
   soloBest:meters('soloBest'),best:meters('best'),defeated:meters('defeated'),
   bossPB:arrayOf(4,k=>{const n=d.bossPB?.[k];return Number.isFinite(n)&&n>0&&n<86400?n:0}),
   mastered:arrayOf(100,k=>idx(d.mastered?.[k],1e9)),
   soloGames:idx(d.soloGames,1e9),games:idx(d.games,1e9),wins:arrayOf(2,k=>idx(d.wins?.[k],1e9))
  }
 }
 return {
  ...scores(raw),easyRecords:scores(raw.easyRecords||{}),
  difficulty:raw.difficulty==='fast'?'fast':'easy',
  solo:!link&&(window.N5Display.embedded||flag('solo',window.N5Display.wide)),seat:idx(raw.seat,3,N5Display.embedded||N5Display.wide?1:0),
  cars:[idx(raw.cars?.[0],3,2),idx(raw.cars?.[1],3,1)],
  paints:[idx(raw.paints?.[0],6,0),idx(raw.paints?.[1],6,1)],
  map:idx(raw.map,4),quality:[1,0,2][N5Display.rank],
  audio:flag('audio'),music:gain(raw.music,link?.i===1?0:.69),sfx:gain(raw.sfx,.85),gentle:flag('gentle',matchMedia('(prefers-reduced-motion: reduce)').matches),
  buttons:flag('buttons'),assist:flag('assist',false),help:flag('help'),
 }
}
function save(){try{(window.N5Display?.store||localStorage).setItem(storageKey,JSON.stringify(match?.restoreDuo?{...options,solo:false}:options));saved=true}catch(e){saved=false}}
function currentPace(){return paceFor(options.difficulty)}
function records(){return currentPace().easy?options.easyRecords:options}
function bestIndex(){return options.map}
function record(){const r=records();return (options.solo?r.soloBest:r.best)[bestIndex()]}
function keycap(str){return '<kbd>'+str+'</kbd>'}
function B(cmd,body,css='',val='',label=''){
 return '<button type="button" class="'+css+'" data-do="'+cmd+'" data-v="'+val+'"'+(label?' aria-label="'+label+'" title="'+label+'"':'')+'>'+body+'</button>';
}
const closeBtn=()=>B('back',icon('close'),'circle close','','返回');
const stat=(n,label)=>'<div class="numStat"><b>'+n+'</b><span>'+label+'</span></div>';
const teamLabel=i=>'<b class="ptag">P'+(i+1)+'</b>';
function toast(text,dur=2.1){
 set(ui.toast,text);ui.toast.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>{ui.toast.hidden=true},dur*1000)
}
function vsMark(){
 return '<div class="versus" aria-hidden="true"><div class="flash"></div><b>V<em>S</em></b></div>'
}
function pickCar(i){
 return '<div class="picker team'+i+'" data-side="'+i+'"><div class="carinfo"><div class="carname">'+teamLabel(i)+'<strong id="car'+i+'">'+FLEET[options.cars[i]]+'</strong></div><div class="colors">'+
  PAINTS.map((col,j)=>'<button type="button" data-do="paint" data-v="'+i+':'+j+'" class="swatch" aria-label="P'+(i+1)+' 选择'+['海湾蓝','日落橙','珍珠白','向日葵黄','极光紫','松石绿'][j]+'" style="--paint:'+col+'"><span></span></button>').join('')+'</div></div>'+
 B('car',icon('left'),'pickerPrev circle',i+':-1','P'+(i+1)+' 上一辆车')+
 '<div class="rotate" data-rotate="'+i+'" aria-label="拖动旋转车辆"></div>'+
 B('car',icon('right'),'pickerNext circle',i+':1','P'+(i+1)+' 下一辆车')+'</div>'
}
function paceSelector(){
 return '<div class="pacePicker" role="group" aria-label="难度">'+
  '<span class="paceLabel">'+(link?.i===1?'P1 选难度':'难度')+'</span>'+
  [PACES.easy,PACES.fast].map(p=>B('difficulty',icon(p.easy?'shield':'speed')+p.name,'paceBtn',p.key,p.name+'难度')).join('')+'</div>'
}
function buildHome(){
 ui.home.innerHTML='<div class="scrim"></div><div class="tools">'+
 '<div class="creator-id" role="img" aria-label="抖音、小红书、视频号、理想社区同名账号，拉少年下水"><svg viewBox="0 0 384 384" aria-hidden="true" focusable="false"><title>抖音</title><rect width="384" height="384" rx="92.16" fill="#111217"/><g transform="translate(64 47)"><path fill="#FF004F" d="M189.720224,104.421475 C208.398189,117.766281 231.279538,125.618095 255.992548,125.618095 L255.992548,78.0872726 C251.315611,78.0882654 246.650588,77.6008156 242.074913,76.6318726 L242.074913,114.045382 C217.363889,114.045382 194.485518,106.193568 175.80259,92.8497541 L175.80259,189.846306 C175.80259,238.368905 136.447224,277.701437 87.902784,277.701437 C69.7897057,277.701437 52.9543216,272.228299 38.9691786,262.841664 C54.9309256,279.153859 77.1908018,289.273158 101.81744,289.273158 C150.364858,289.273158 189.72221,249.940626 189.72221,201.416041 L189.72221,104.421475 L189.720224,104.421475 Z M206.889179,56.4687254 C197.343701,46.0456391 191.076347,32.5757434 189.720224,17.6842019 L189.720224,11.5707278 L176.531282,11.5707278 C179.851103,30.497877 191.174632,46.6681056 206.889179,56.4687254 L206.889179,56.4687254 Z M69.6735517,225.606854 C64.3403943,218.617757 61.4583846,210.068027 61.4712906,201.277053 C61.4712906,179.084685 79.472186,161.090739 101.680438,161.090739 C105.819294,161.089747 109.933331,161.723134 113.877603,162.974023 L113.877603,114.380938 C109.268175,113.749536 104.616057,113.481488 99.9659254,113.579773 L99.9659254,151.402303 C96.0186741,150.151413 91.9026521,149.516041 87.7628035,149.520012 C65.5545513,149.520012 47.5546487,167.511972 47.5546487,189.707318 C47.5546487,205.401018 56.552118,218.98806 69.6735517,225.606854 Z"/><path fill="#fff" d="M175.80259,92.8487613 C194.485518,106.192575 217.363889,114.044389 242.074913,114.044389 L242.074913,76.6308799 C228.281375,73.6942679 216.070311,66.4897401 206.889179,56.4687254 C191.173639,46.6671128 179.851103,30.4968842 176.531282,11.5707278 L141.8876,11.5707278 L141.8876,201.414056 C141.809172,223.545865 123.839052,241.466346 101.678453,241.466346 C88.6195635,241.466346 77.0180599,235.24466 69.6705734,225.606854 C56.5501325,218.98806 47.5526631,205.400025 47.5526631,189.708311 C47.5526631,167.51495 65.5525657,149.521004 87.760818,149.521004 C92.0158278,149.521004 96.1169583,150.183182 99.9639399,151.403295 L99.9639399,113.580765 C52.272289,114.565593 13.9166419,153.513923 13.9166419,201.415048 C13.9166419,225.326893 23.4680767,247.004014 38.9701714,262.842657 C52.9553144,272.228299 69.7906985,277.70243 87.9037768,277.70243 C136.449209,277.70243 175.803582,238.367912 175.803582,189.846306 L175.803582,92.8487613 L175.80259,92.8487613 Z"/><path fill="#00F2EA" d="M242.074913,76.6308799 L242.074913,66.5145593 C229.636505,66.5334219 217.442318,63.0517795 206.889179,56.4677326 C216.231139,66.6902795 228.532545,73.7389425 242.074913,76.6308799 Z M176.531282,11.5707278 C176.214589,9.76190185 175.971361,7.9411627 175.80259,6.11347418 L175.80259,0 L127.968973,0 L127.968973,189.845313 C127.89253,211.974144 109.923403,229.894625 87.760818,229.894625 C81.2542071,229.894625 75.1109499,228.350869 69.6705734,225.607847 C77.0180599,235.24466 88.6195635,241.465353 101.678453,241.465353 C123.837066,241.465353 141.810164,223.546857 141.8876,201.415048 L141.8876,11.5707278 L176.531282,11.5707278 Z M99.9659254,113.580765 L99.9659254,102.811203 C95.9690357,102.265179 91.9393845,101.991175 87.9047695,101.99315 C39.3553659,101.99315 0,141.326686 0,189.845313 C0,220.263769 15.4673478,247.071522 38.9711641,262.840672 C23.4690694,247.003021 13.9176347,225.324907 13.9176347,201.414056 C13.9176347,153.513923 52.272289,114.565593 99.9659254,113.580765 Z"/></g></svg><svg viewBox="0 0 28 28" aria-hidden="true" focusable="false"><title>小红书</title><rect width="28" height="28" rx="6.72" fill="#ff2442"/><g transform="translate(2 2)"><path fill="#fff" d="M22.405 9.879c.002.016.01.02.07.019h.725a.797.797 0 0 0 .78-.972.794.794 0 0 0-.884-.618.795.795 0 0 0-.692.794c0 .101-.002.666.001.777zm-11.509 4.808c-.203.001-1.353.004-1.685.003a2.528 2.528 0 0 1-.766-.126.025.025 0 0 0-.03.014L7.7 16.127a.025.025 0 0 0 .01.032c.111.06.336.124.495.124.66.01 1.32.002 1.981 0 .01 0 .02-.006.023-.015l.712-1.545a.025.025 0 0 0-.024-.036zM.477 9.91c-.071 0-.076.002-.076.01a.834.834 0 0 0-.01.08c-.027.397-.038.495-.234 3.06-.012.24-.034.389-.135.607-.026.057-.033.042.003.112.046.092.681 1.523.787 1.74.008.015.011.02.017.02.008 0 .033-.026.047-.044.147-.187.268-.391.371-.606.306-.635.44-1.325.486-1.706.014-.11.021-.22.03-.33l.204-2.616.022-.293c.003-.029 0-.033-.03-.034zm7.203 3.757a1.427 1.427 0 0 1-.135-.607c-.004-.084-.031-.39-.235-3.06a.443.443 0 0 0-.01-.082c-.004-.011-.052-.008-.076-.008h-1.48c-.03.001-.034.005-.03.034l.021.293c.076.982.153 1.964.233 2.946.05.4.186 1.085.487 1.706.103.215.223.419.37.606.015.018.037.051.048.049.02-.003.742-1.642.804-1.765.036-.07.03-.055.003-.112zm3.861-.913h-.872a.126.126 0 0 1-.116-.178l1.178-2.625a.025.025 0 0 0-.023-.035l-1.318-.003a.148.148 0 0 1-.135-.21l.876-1.954a.025.025 0 0 0-.023-.035h-1.56c-.01 0-.02.006-.024.015l-.926 2.068c-.085.169-.314.634-.399.938a.534.534 0 0 0-.02.191.46.46 0 0 0 .23.378.981.981 0 0 0 .46.119h.59c.041 0-.688 1.482-.834 1.972a.53.53 0 0 0-.023.172.465.465 0 0 0 .23.398c.15.092.342.12.475.12l1.66-.001c.01 0 .02-.006.023-.015l.575-1.28a.025.025 0 0 0-.024-.035zm-6.93-4.937H3.1a.032.032 0 0 0-.034.033c0 1.048-.01 2.795-.01 6.829 0 .288-.269.262-.28.262h-.74c-.04.001-.044.004-.04.047.001.037.465 1.064.555 1.263.01.02.03.033.051.033.157.003.767.009.938-.014.153-.02.3-.06.438-.132.3-.156.49-.419.595-.765.052-.172.075-.353.075-.533.002-2.33 0-4.66-.007-6.991a.032.032 0 0 0-.032-.032zm11.784 6.896c0-.014-.01-.021-.024-.022h-1.465c-.048-.001-.049-.002-.05-.049v-4.66c0-.072-.005-.07.07-.07h.863c.08 0 .075.004.075-.074V8.393c0-.082.006-.076-.08-.076h-3.5c-.064 0-.075-.006-.075.073v1.445c0 .083-.006.077.08.077h.854c.075 0 .07-.004.07.07v4.624c0 .095.008.084-.085.084-.37 0-1.11-.002-1.304 0-.048.001-.06.03-.06.03l-.697 1.519s-.014.025-.008.036c.006.01.013.008.058.008 1.748.003 3.495.002 5.243.002.03-.001.034-.006.035-.033v-1.539zm4.177-3.43c0 .013-.007.023-.02.024-.346.006-.692.004-1.037.004-.014-.002-.022-.01-.022-.024-.005-.434-.007-.869-.01-1.303 0-.072-.006-.071.07-.07l.733-.003c.041 0 .081.002.12.015.093.025.16.107.165.204.006.431.002 1.153.001 1.153zm2.67.244a1.953 1.953 0 0 0-.883-.222h-.18c-.04-.001-.04-.003-.042-.04V10.21c0-.132-.007-.263-.025-.394a1.823 1.823 0 0 0-.153-.53 1.533 1.533 0 0 0-.677-.71 2.167 2.167 0 0 0-1-.258c-.153-.003-.567 0-.72 0-.07 0-.068.004-.068-.065V7.76c0-.031-.01-.041-.046-.039H17.93s-.016 0-.023.007c-.006.006-.008.012-.008.023v.546c-.008.036-.057.015-.082.022h-.95c-.022.002-.028.008-.03.032v1.481c0 .09-.004.082.082.082h.913c.082 0 .072.128.072.128V11.19s.003.117-.06.117h-1.482c-.068 0-.06.082-.06.082v1.445s-.01.068.064.068h1.457c.082 0 .076-.006.076.079v3.225c0 .088-.007.081.082.081h1.43c.09 0 .082.007.082-.08v-3.27c0-.029.006-.035.033-.035l2.323-.003c.098 0 .191.02.28.061a.46.46 0 0 1 .274.407c.008.395.003.79.003 1.185 0 .259-.107.367-.33.367h-1.218c-.023.002-.029.008-.028.033.184.437.374.871.57 1.303a.045.045 0 0 0 .04.026c.17.005.34.002.51.003.15-.002.517.004.666-.01a2.03 2.03 0 0 0 .408-.075c.59-.18.975-.698.976-1.313v-1.981c0-.128-.01-.254-.034-.38 0 .078-.029-.641-.724-.998z"/></g></svg><svg viewBox="0 0 28 28" aria-hidden="true" focusable="false"><title>视频号</title><rect width="28" height="28" rx="6.72" fill="#fff"/><g transform="translate(2 2)" stroke="#fa8612" stroke-width=".75" stroke-linejoin="round"><path fill="#fa8612" d="M19.1937 3.18117C20.3555 2.71123 21.3487 3.16205 21.8663 4.45774C23.2592 7.94366 19.9988 21.1333 17.4407 21.1333C16.6131 21.1333 15.7836 20.4447 14.8173 19.2068C14.3818 18.6489 13.9272 17.9838 13.4597 17.2333C13.0858 16.6328 12.7182 16.0015 12.3651 15.3626L12.0001 14.6901L11.9825 14.722C11.5257 15.5772 11.0385 16.4327 10.5399 17.2333C10.0725 17.9838 9.61783 18.6489 9.18231 19.2068C8.21598 20.4447 7.38653 21.1333 6.55888 21.1333C4.00086 21.1333 0.740407 7.94366 2.13327 4.45778C2.6509 3.16204 3.64414 2.71123 4.80589 3.18117C5.6482 3.5219 6.57782 4.3366 7.61665 5.55703C8.23486 6.28331 8.88155 7.14336 9.54718 8.11022C10.2842 9.18072 11.0062 10.3255 11.6841 11.4699L12.0002 12.0085L12.3156 11.4699C12.8578 10.5544 13.4284 9.63861 14.0123 8.76083L14.4524 8.11022C15.1181 7.14336 15.7648 6.28331 16.383 5.55703C17.4218 4.3366 18.3514 3.5219 19.1937 3.18117ZM4.32415 4.35258C3.83357 4.15413 3.58079 4.26886 3.31915 4.92382C2.86195 6.06804 3.05394 8.9514 3.73172 12.1871L3.89027 12.9114L4.06441 13.6438C4.91993 17.1047 6.15077 19.8682 6.55888 19.8682C6.83822 19.8682 7.44795 19.362 8.17369 18.4323C8.57863 17.9136 9.00904 17.284 9.45462 16.5685C9.8163 15.9877 10.1733 15.3745 10.5167 14.7531L10.9319 13.9859L11.2802 13.315L10.916 12.6774L10.5842 12.1107C9.91996 10.9892 9.21275 9.86797 8.49374 8.82358C7.85084 7.88975 7.22921 7.06302 6.64196 6.37311C5.72617 5.29724 4.92611 4.59608 4.32415 4.35258ZM20.6804 4.92377C20.4188 4.26886 20.1661 4.15413 19.6755 4.35258C19.0735 4.59608 18.2735 5.29724 17.3577 6.37311C16.7704 7.06302 16.1488 7.88975 15.5059 8.82358C14.9307 9.6591 14.363 10.5438 13.8189 11.4384L13.2452 12.3998L12.7184 13.315L12.8991 13.6647L13.1443 14.1298C13.5889 14.9621 14.0628 15.7941 14.545 16.5685C14.9906 17.284 15.421 17.9136 15.8259 18.4323C16.5517 19.362 17.1614 19.8682 17.4407 19.8682C17.8488 19.8682 19.0797 17.1047 19.9352 13.6438L20.1094 12.9114C20.9137 9.3881 21.1715 6.1528 20.6804 4.92377Z"/></g></svg><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" aria-hidden="true" focusable="false" style="overflow:hidden;border-radius:24%"><title>理想社区</title><image width="128" height="128" style="clip-path:inset(0 round 24%)" href="data:image/png;base64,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"/></svg><span class="creator-name">拉少年下水</span></div>'+brand()+
 '<div class="topActions">'+B('guide',icon('help')+'<b>玩法</b>','smallBtn')+B('sound',icon('sound'),'circle soundSwitch','','声音开关')+
 B('settings',icon('settings'),'circle','','游戏设置')+B('full',icon('full'),'circle fullSwitch','','全屏')+'</div></div>'+
 '<div class="rivalry"><div class="choosePlayers">'+B('players',icon('solo')+'单人挑战','swapMode',1)+B('players',icon('duo')+'双人对决','swapMode',2)+'</div></div>'+
 '<div class="reach"><span>操作区</span>'+[1,0,2].map((s,i)=>B('seat',['左侧','居中','右侧'][i],'reachBtn',s,'单人操作区'+['靠左','居中','靠右'][i])).join('')+'</div>'+
 '<div class="soloBest"><strong>'+icon('flag')+'<span id="trialName"></span></strong><div><b id="personal"></b><em>m</em></div><small id="trialStat"></small></div>'+
 B('practice','<span class="portraitWrap"><img id="enemy" alt=""></span><span class="enemyInfo"><small id="bossName"></small><b>BOSS 练习 '+icon('right')+'</b></span>','train','','直接挑战赛道 Boss')+
 '<div class="pickers">'+pickCar(0)+pickCar(1)+'</div>'+vsMark()+
 '<div class="lobbyBottom"><div class="mapTop"><div class="currentCourse">'+icon('flag')+'<strong>选择赛道</strong><small id="high"></small></div>'+
 '<div class="safety"><span class="portraitNote">横屏视野更开阔 · </span>仅限安全驻车后游玩</div>'+'<div class="hardcore">'+paceSelector()+(link?'':B('gallery',icon('boss')+'BOSS 图鉴'+icon('right'),'skillLink viewLink'))+B('skills',icon('touch')+'QTE 图鉴 <b>100</b>'+icon('right'),'skillLink')+'</div>'+'</div>'+
 '<div class="dock"><div class="tiles">'+WORLDS.map((q,j)=>B('map','<img alt=""><i class="tileNo">0'+(j+1)+'</i><b>'+q.name+'</b><span class="marked">'+icon('check')+'</span>','tile',j,q.name)).join('')+'</div>'+
 B('start','<span>开始对决</span>'+icon('dash'),'playNow')+'</div></div>';
 ui.home.querySelectorAll('.tile img').forEach((im,j)=>{im.src=DATA.cards[j]});
 updateHome();
}
function updateHome(){
 ui.main.classList.toggle('solo',options.solo);
 updateSeat();
 ui.home.querySelectorAll('.swapMode').forEach(b=>b.setAttribute('aria-pressed',(+b.dataset.v===1)===options.solo));
 const m=options.map,v=BOSSES[m],pace=currentPace(),stats=records();
 ui.home.querySelectorAll('.paceBtn').forEach(b=>{
  b.setAttribute('aria-pressed',String(b.dataset.v===pace.key));
  if(link?.i===1)b.setAttribute('aria-disabled','true')
 });
 set(ui.home.querySelector('.playNow span'),options.solo?'开始挑战':'开始对决');
 set($('trialName'),WORLDS[m].name+' · 个人最佳');
 set($('personal'),record());
 set($('trialStat'),stats.defeated[m]?pace.name+' · 击败 '+v.name+' × '+stats.defeated[m]:pace.name+' · 每 '+pace.stage+' 秒升一级');
 set($('bossName'),v.name);
 if($('enemy').dataset.m!==''+m){
  $('enemy').dataset.m=''+m;
  if(DATA.atlas['portrait'+m])$('enemy').src=DATA.atlas['portrait'+m][4];
  ui.home.style.setProperty('--boss',v.main);
 }
 for(let i=0;i<2;i++)set($('car'+i),FLEET[options.cars[i]]);
 ui.home.querySelectorAll('.swatch').forEach(b=>{let [i,j]=b.dataset.v.split(':').map(Number);b.setAttribute('aria-pressed',options.paints[i]===j)});
 ui.home.querySelectorAll('.tile').forEach((e,j)=>e.setAttribute('aria-pressed',j===options.map));
 ui.main.style.setProperty('--map',WORLDS[options.map].tint);
 ui.main.classList.toggle('gentle',options.gentle);
 $('high').innerHTML=icon('trophy')+(record()?(options.solo?'个人最佳 ':'对决最佳 ')+record()+' m':'暂无纪录');
 updateSwitches();
}
function updateSwitches(){
 document.querySelectorAll('.fullSwitch').forEach(b=>b.innerHTML=icon(document.fullscreenElement?'shrink':'full'));
 document.querySelectorAll('.soundSwitch').forEach(b=>{b.innerHTML=icon(options.audio?'sound':'quiet');b.setAttribute('aria-pressed',options.audio)});
}
function buildPlay(){
 const buildSide=i=>'<section class="raceSide team'+i+'" data-lane="'+i+'" aria-label="P'+(i+1)+' 操作区">'+
 '<div class="hudTop"><div class="hudLeft"><div class="hudScore">'+teamLabel(i)+'<b id="met'+i+'">0</b><span>m</span></div>'+
 '<div class="hp" id="hp'+i+'">'+icon('heart').repeat(3)+'<span>'+icon('shield')+'</span></div></div>'+
 '<div class="hudRight"><div class="standing"><b id="lead'+i+'">并驾齐驱</b><small id="speed'+i+'">0 km/h</small></div>'+B('pause',icon('pause'),'circle pauseBtn',i,'暂停比赛')+'</div></div>'+
 '<div class="progression" id="stage'+i+'"><div><b></b><i><u></u></i></div><small></small></div>'+
 '<div class="banner" id="sig'+i+'" hidden></div><div id="flash'+i+'" class="flashText" hidden></div>'+
 '<div class="bar" id="gauge'+i+'">'+icon('bolt')+'<div class="rail"><div></div></div><b>0/18</b></div>'+
 '<div class="steer" id="ctrl'+i+'">'+['left','right','up','down'].map((cmd,k)=>'<button type="button" class="tap tap'+k+'" data-pad="'+i+':'+cmd+'" aria-label="P'+(i+1)+' '+['左移','右移','跳跃','下滑'][k]+'">'+icon(['turnleft','turnright','up','down'][k])+'</button>').join('')+'</div>'+
 '<div class="fallen" id="fallen'+i+'" hidden></div>'+
 '<div id="locked'+i+'" hidden class="locked">'+B('finish',icon('win')+'收下胜利','claim',i)+'</div>'+
 '<div class="countdown" id="count'+i+'" hidden></div></section>';
 ui.play.innerHTML=buildSide(0)+buildSide(1)+'<div class="divider"></div>';
 for(let j=0;j<2;j++){
  let a=refs[j]={};for(let k of ['hp','met','lead','speed','sig','ctrl','gauge','fallen','locked','count','flash','stage'])a[k]=$(k+j);
  a.field=a.hp.closest('.raceSide');a.lv=a.stage.querySelector('b');a.barStage=a.stage.querySelector('u');a.eta=a.stage.querySelector('small');
  a.pads={};a.ctrl.querySelectorAll('button').forEach(b=>{a.pads[b.dataset.pad.split(':')[1]]=b});
  a.bar=a.gauge.querySelector('.rail div');a.fill=a.gauge.querySelector('b');
  a.who=null;
 }
}
function signal(a,p){
 const e=match.next(p),time=e?ahead(p,e)/max(12,p.v):99;
 if(!e||p.dead||contestFor(p)||time>(e.type==='boss'?max(1.85,p.pace.cue):p.pace.cue)||(!options.help&&e.cells)){a.sig.hidden=true;return}
 let text,cls='block',sym='change',title=e.title||'';
 if(e.type==='qte'){text='准备触控';title='QTE';sym='touch';cls='qte'}
 else if(e.type==='boss'){text='BOSS 来袭';sym='boss';cls='boss'}
 else if(e.tracks&&e.id!==p.lock?.id||['phase','prism'].includes(e.style)&&time>p.pace.reveal){
  text=e.tracks?'等锁定':'等变相';sym='target';cls='pending'
 }else{
  let cells=activeCells(e,p),at=p.lane;
  if(e.type==='slalom')title='雪门 '+e.part+'/'+e.total;
  const target=cells[at+1]==='X'?bestWay(cells,at):at;
  const t=cells[target+1],vertical=t==='U'||t==='D',up=t==='U',cmd=up?'上滑':'下滑';
  if(target!==at){
   sym=target<at?'turnleft':'turnright';cls=e.tracks?'seeker':'block';
   text=(target<at?'左移':'右移')+(abs(target-at)>1?' ×2':'')+(vertical?'再'+cmd:'')
  }else if(vertical){
   const ready=up?p.jump&&p.jump+time<p.jumpLen-.088:p.duck&&p.duck+time<p.duckLen-.087;
   const now=time<p.pace.act;
   cls=(up?'jump':'duck')+(now&&!ready?' act':'');
   sym=ready?'check':up?'twoup':'twodown';
   text=ready?'已就位':(now?'现在':'准备')+cmd
  }else{
   sym='check';cls='safe';
   if(e.type==='slalom'&&e.part<e.total)text=e.next<e.safe?'过门后左移':'过门后右移';
   else if(e.tracks||e.from!==e.to||e.type==='icicle'||e.type==='jet')text='保持车道';
   else{a.sig.hidden=true;return}
  }
 }
 let mark=title+text+cls;
 if(a.sig.dataset.key!==mark){
  a.sig.dataset.key=mark;a.sig.className='banner '+cls;
  a.sig.innerHTML=icon(sym)+(title?'<span>'+title+'</span>':'')+text
 }
 a.sig.hidden=false
}
function updateScores(p,counter){
 const i=p.i,a=refs[i],fx=effects[i],other=match.players[1-i],diff=other?floor(p.z)-floor(other.z):0;
 const b=contestFor(p),fighting=!!b,practice=match.practice,single=match.drill>=0;
 a.field.classList.toggle('fighting',fighting);
 a.field.classList.toggle('training',practice);
 const c=b?.phase==='attack'?b.trial:null,s=c&&currentStep(c);
 const action=c?spaceId(c.id)+'-'+(c.step+1):'';
 if(a.field.dataset.gesture!==action){
  a.field.dataset.gesture=action;
  a.field.setAttribute('aria-label',(match.solo?'单人':'P'+(i+1))+' 操作区'+(c?' · '+c.title+' · '+(options.assist&&s.single||s.hint):''))
 }
 set(a.met,single?spaceId(match.drill):practice?p.bossHits:floor(p.z));set(a.met.nextElementSibling,single?'QTE':practice?'/ 5':'m');
 set(a.speed,practice?(b?.elapsed??p.lastDuel).toFixed(2)+' s':fighting?'击败 × '+p.bossWins:Math.round(p.v*3.6)+' km/h');
 if(!other){
  set(a.lead,single?'单招练习':practice?(records().bossPB[bestIndex()]?'最佳 '+records().bossPB[bestIndex()].toFixed(2)+' s':'BOSS 练习'):record()?'最佳 '+max(record(),floor(p.z))+' m':'单人挑战');
  a.lead.classList.toggle('ahead',!practice&&record()>0&&floor(p.z)>record());
 }else{
  set(a.lead,(diff===0||link&&abs(diff)<=1&&!p.dead&&!other.dead)?'并驾齐驱':(diff>0?'领先 ':'落后 ')+abs(diff)+' m');
  a.lead.classList.toggle('ahead',diff>(link&&!p.dead&&!other.dead?1:0))
 }
 a.hp.classList.toggle('guard',!!p.shield);
 const maxHP=practice&&!single?5:p.pace.health;
 if(a.hp.children.length!==maxHP+1)a.hp.innerHTML=icon('heart').repeat(maxHP)+'<span>'+icon('shield')+'</span>';
 a.hp.hidden=single;
 for(let j=0;j<maxHP;j++)a.hp.children[j].classList.toggle('gone',p.health<=j||!!p.boss?.finalHit);
 a.ctrl.hidden=mode!=='run'||!options.buttons||!onCourse(p);
 a.gauge.hidden=!onCourse(p);
 a.stage.hidden=!onCourse(p)||mode!=='run'||!!counter||practice;
 if(!a.stage.hidden){
  const f=p.runTime/match.pace.stage;
  set(a.lv,'LV.'+p.stage);
  a.barStage.style.transform='scaleX('+(p.stage>=TOP_STAGE?1:f%1)+')';
  const b=match.course.events.find(e=>e.type==='boss'&&e.z>p.roadZ&&!p.spent.has(e));
  const dz=b?ahead(p,b):Infinity;
  a.stage.classList.toggle('soon',dz<=205);
  set(a.eta,dz<=205?'BOSS   '+Math.ceil(dz)+' m':p.bossWins?'击败 × '+p.bossWins:match.pace.name);
 }
 if(!a.gauge.hidden){
  const power=p.boost>0;
  a.gauge.classList.toggle('power',power);a.gauge.classList.toggle('ping',fx.meter>.6);
  a.bar.style.transform='scaleX('+(power?p.boost/p.boostMax:p.energy/ENERGY)+')';
  set(a.fill,power?(Math.ceil(p.boost*10)*.1).toFixed(1)+'s':p.energy+'/'+ENERGY)
 }
 a.fallen.hidden=match.solo||!p.dead;
 if(!a.fallen.hidden){
  const title=match.won?'对手已超越':other.dead?'比赛结束':'等待对手追赶';
  let marker=title+abs(diff);
  if(a.fallen.dataset.last!==marker){
   a.fallen.dataset.last=marker;
   a.fallen.innerHTML='<div class="endNotice">'+icon('flag')+'<h2>止步 '+floor(p.z)+' <i>m</i></h2><p>'+title+(diff>0&&!other.dead?' · 你还领先 '+diff+' m':'')+'</p></div>';
  }
 }
 a.locked.hidden=!other||!(mode==='run'&&onCourse(p)&&match.won&&match.time-other.stopTime>.82);
 let label=fx.labels[0];
 a.flash.hidden=!label||!onCourse(p)||mode!=='run';
 if(!a.flash.hidden){
  set(a.flash,label.text);a.flash.style.color=label.tint;
  a.flash.style.opacity=clamp((label.dur-label.t)*4.1);
  a.flash.style.transform='translate(-50%,'+(-50-40*label.t)+'%) scale('+(1+.15*(1-clamp(label.t*7.7)))+')'
 }
 if(mode==='run'&&!counter&&!fighting)signal(a,p);else a.sig.hidden=true;
 if(counter){
  let label=counter==='GO'?'出发':counter;
  a.count.hidden=false;
  if(a.count.dataset.key!==''+label){
   a.count.dataset.key=''+label;
   a.count.innerHTML='<div class="bigDigit">'+label+'</div>'+(counter==='GO'?'':'<div class="countIntro"><i>0'+(match.world+1)+'</i>'+WORLDS[match.world].name+' · '+match.pace.name+'</div><p>'+icon('change')+'换道 <i></i>'+icon('up')+'跳跃 <i></i>'+icon('down')+'下滑</p>');
  }
 }else a.count.hidden=true;
}
function openPanel(kind){
 panel=kind;ui.modal.hidden=false;
 ui.home.inert=ui.play.inert=true;
 ui.modal.className=kind;
 let content='';
 if(kind==='gallery'){ui.home.hidden=true;content=galleryPage()}
 if(kind==='guide')content=guidePage();
 if(kind==='skills')content=skillBook();
 if(kind==='obstacles')content=obstacleBook();
 if(kind==='bossGuide')content=bossGuidePage();
 if(kind==='settings')content=settingsPage();
 if(kind==='pause')content=pausePage();
 if(kind==='result')content=resultPage();
 if(kind==='touchTest')content=touchTestPage();
 ui.modal.innerHTML=content;
 if(kind==='skills')drawSigils(ui.modal);
 ui.modal.scrollTop=0;updateSwitches();link?.refresh();
}
function closePanel(){
 if(panel==='gallery'&&mode==='home')ui.home.hidden=false;
 panel='';ui.modal.hidden=true;ui.modal.innerHTML='';
 ui.home.inert=false;ui.play.inert=false;
}
const heading=(iconName,title)=>'<div class="heading">'+icon(iconName)+'<h2>'+title+'</h2>'+closeBtn()+'</div>';
function guidePage(){
 const m=options.map,w=WORLDS[m],track=TRACKS[m],v=track.hazards,pace=currentPace();
 const signs=[['change','左右换道','红叉请绕开','避开'+v[0][1]+'和'+v[3][1]+'。相隔两道，连划两次。'],['twoup','上滑跳跃','橙色上箭头','在'+v[1][1]+'前跳跃。空中还可以横移。'],['twodown','下滑穿过','紫色下箭头','从'+v[2][1]+'下穿过。跳起后下滑可快速落地。']];
 return '<div class="sheet helpSheet guideSheet">'+heading('help',options.solo?'单人挑战':'双人对决')+
 '<div class="ruleLine"><b>'+(link?'操作本屏，跑得远者胜。':options.solo?'滑动操控，挑战个人最佳。':'各滑各的半屏，跑得远者胜。')+'</b>耐久 '+pace.health+' 格，碰撞或赛道 QTE 超时扣 1 格。</div>'+
 '<div class="sprintHint">'+icon('speed')+(pace.easy?'简单 · 72 km/h 起步，障碍更疏，触控时间更长。':'疾速 · 109 km/h 起步，车速与障碍密度持续提升。')+'每行驶 '+pace.stage+' 秒升一级，共 7 级。</div>'+ 
 '<div class="signs">'+signs.map((s,i)=>'<div><div class="signIcon sign'+i+'">'+icon(s[0])+'</div><b>'+s[1]+'</b><em>'+s[2]+'</em><p>'+s[3]+'</p></div>').join('')+'</div>'+
 '<div class="signature">'+icon('flag')+'<strong>'+track.style+'</strong><span>'+track.explain+'</span></div>'+
 '<div class="chargeRule">'+icon('bolt')+'集满 '+ENERGY+' 枚闪电自动冲刺，冲刺期间仍要避障。</div>'+
 '<div class="lesson"><div class="sceneArt"><img src="'+DATA.cards[m]+'" alt=""><b>'+w.name+'</b></div><div><h3><i>QTE</i> 随机突袭</h3><p>看提示操作，失误扣时。成功即冲刺，连续成功两次得护盾。</p><small>每过两道触控关就会遇到 '+BOSSES[m].name+'，'+(pace.easy?'五招中三招即可击败它。':'五招全中才能击败它。')+'</small></div></div>'+
 '<div class="sheetActions">'+B('obstacles',icon('flag')+'赛道障碍','neutral')+B('bossGuide',icon('boss')+'BOSS 战','neutral')+B('touchTest',icon('touch')+'触点测试','neutral')+B('back',icon('check')+'知道了','primary')+'</div></div>'
}
function bossGuidePage(){
 const m=options.map,v=BOSSES[m],pb=records().bossPB[bestIndex()],easy=currentPace().easy;
 return '<div class="sheet helpSheet bossGuidePage">'+heading('boss','BOSS 触控战 · '+currentPace().name)+
 '<div class="lesson duelLesson"><img src="'+(DATA.atlas['portrait'+m]?.[4]||'')+'" alt=""><div><h3>'+v.name+' · '+v.call+'</h3><p>从 100 种 QTE 里抽 5 招，招招不同。每招都会重新生成操作，越往后时限越短。</p></div></div>'+
 '<div class="duelRules">'+[['target',easy?'五招中三':'五招全中',easy?'打满五招，命中至少三招就能击败 BOSS，获得护盾和冲刺。':'每招成功打掉一格，击败后获得护盾和冲刺。'],['bolt',easy?'两次免伤':'超时反击',easy?'每场 BOSS 前两次超时免伤，之后先破盾，再扣耐久。':'先破盾，再扣一格耐久。五招后还有余血，BOSS 就会撤退。'],['touch','双指联动',options.assist?'已开单指辅助，可依次点按或划完两条线。':'两个触点要同时保持。设备触点有限时，可在设置启用单指辅助。'],['flag','公平竞速','双人同题，分别计时。对战时停止里程累积，越快完成越早回到赛道。']].map(([key,title,desc])=>'<div>'+icon(key)+'<span><b>'+title+'</b>'+desc+'</span></div>').join('')+'</div>'+
 '<div class="sheetActions">'+B('back',icon('left')+'返回玩法','neutral')+B('skills',icon('touch')+'百招图鉴','neutral')+(options.solo&&mode==='home'?B('practice',icon('play')+'直接练习'+(pb?' · '+pb.toFixed(2)+' s':''),'primary'):B('closeGuide',icon('check')+'知道了','primary'))+'</div></div>'
}
function obstacleBook(){
 const t=TRACKS[trackHelp],w=WORLDS[trackHelp];
 return '<div class="sheet book trackBook" style="--accent:'+w.tint+'">'+heading('flag','赛道障碍')+
 '<div class="familyNav trackNav">'+WORLDS.map((q,j)=>B('hintMap',q.name,'family'+(j===trackHelp?' selected':''),j)).join('')+'</div>'+
 '<p class="bookLine"><b>'+t.style+'</b>'+t.explain+'</p><div class="dexGrid">'+
 t.hazards.map(([type,title,style,note],j)=>'<div class="dexRow"><em>'+String(j+1).padStart(2,'0')+'</em><div><b>'+title+'</b><span>'+note+'</span></div></div>').join('')+
 '</div><div class="bookFoot">'+icon('change')+'红叉换道　'+icon('up')+'橙箭头上滑　'+icon('down')+'紫箭头下滑'+B('back',icon('left')+'返回玩法','neutral')+'</div></div>'
}
const groupTints=['#49efe9','#ff9954','#d9a2ff','#87c5ff','#ffd95b','#63f6b9','#78e2ff','#ff98c3','#e7aeff','#ffbd73'];
function skillBook(){
 const canPlay=!link&&mode==='home';
 const count=records().mastered.filter(n=>n>0).length;
 const group=skillsPage;
 let body=SKILLS.slice(group*10,group*10+10).map(([name,note],j)=>{
  const n=j+group*10,done=records().mastered[n]>0;
  let content='<canvas data-technique="'+n+'" width="160" height="160" aria-hidden="true"></canvas><div><b><em>'+spaceId(n)+'</em>'+name+'</b><span>'+note+'</span></div>'+(done?'<i>'+icon('check')+'</i>':canPlay?icon('play'):'');
  return canPlay?B('drill',content,'dexRow',n,'练习 '+name+'，'+note):'<div class="dexRow">'+content+'</div>'
 }).join('');
 return '<div class="sheet book" style="--accent:'+groupTints[group]+'"><div class="heading">'+icon('touch')+'<h2>QTE 图鉴</h2><span class="dexScore">'+icon('check')+'已通过 <b>'+count+'</b> / 100</span>'+closeBtn()+'</div>'+
 '<div class="familyNav">'+skillSections.map((g,j)=>B('family','<span>'+String(j+1).padStart(2,'0')+'</span>'+g,'family'+(j===group?' selected':''),j)).join('')+'</div>'+
 '<div class="dexGrid">'+body+'</div>'+
 '<div class="bookFoot">'+icon('bolt')+(canPlay?currentPace().name+' · 点选任一招单练，每次随机变化。':link?'联机中可查看图鉴，单招练习请打开单人版。':'当前比赛已暂停，可在车库点选任一招练习。')+B('back',icon('left')+(skillsFrom?'返回':mode==='pause'?'返回暂停':'返回车库'),'neutral')+'</div></div>'
}
function skillReport(p,id){
 const s=p.lastMoves?.[0],hits=records().mastered[id];
 return '<div class="sheet resultSheet soloReport drillResult" style="--accent:'+groupTints[floor(id/10)]+'"><div class="podium team0">'+icon(s?.hit?'trophy':'touch')+'<h2>'+(s?.hit?'挑战成功':'挑战未通过')+'</h2></div>'+
 '<div class="trackLine">'+skillSections[floor(id/10)]+'<i></i>'+match.pace.name+' · 单招练习</div>'+ 
 '<div class="report team0"><div class="skillName"><em>'+spaceId(id)+'</em>'+SKILLS[id][0]+'</div><p>'+SKILLS[id][1]+'</p><div class="smallStats">'+
 stat((s?.elapsed||0).toFixed(2)+' s','用时')+stat(s?.errors||0,'操作失误')+stat(hits,'累计通过')+'</div></div>'+
 '<div class="sheetActions">'+B('home',icon('flag')+'选车','neutral')+B('skills',icon('left')+'图鉴','neutral')+B('restart',icon('retry')+'重练','primary')+'</div></div>'
}
function duelSummary(p){
 return '<div class="movesList">'+(p.lastMoves||[]).map(s=>B('drill',icon(s.hit?'check':'close')+SKILLS[s.id][0],s.hit?'moveGood':'moveMiss',s.id,'练习 '+SKILLS[s.id][0])).join('')+'</div>'
}
function boolRow(key,title,note=''){
 return '<div class="settingLine"><div><b>'+title+'</b>'+(note?'<small>'+note+'</small>':'')+'</div><button class="tog" role="switch" aria-checked="'+options[key]+'" data-do="toggle" data-v="'+key+'" aria-label="'+title+'"><i></i></button></div>'
}
function sliders(key,title){
 return '<div class="settingLine"><label for="in'+key+'">'+title+'</label><input type="range" id="in'+key+'" value="'+Math.round(options[key]*100)+'" min="0" max="100" step="1" data-range="'+key+'"><output id="out'+key+'">'+Math.round(options[key]*100)+'%</output></div>'
}
function segmented(key,title,labels){
 return '<div class="settingLine"><b>'+title+'</b><div class="seg">'+(key==='quality'?[1,0,2]:labels.map((_,i)=>i)).map(j=>B('config',labels[j],'segBtn'+(options[key]===j?' chosen':''),key+':'+j)).join('')+'</div></div>'
}
function settingsPage(){
 return '<div class="sheet settingsSheet">'+heading('settings','游戏设置')+
 '<div class="settingGrid"><div>'+
 (options.solo&&wideScreen()?'<div class="settingLine"><b>操作区</b><div class="seg">'+[1,0,2].map((s,j)=>B('seat',['左侧','居中','右侧'][j],'segBtn'+(options.seat===s?' chosen':''),s)).join('')+'</div></div>':'')+
 segmented('quality','画质',['均衡','流畅','高画质'])+
 boolRow('buttons','方向按钮','关闭后仍可滑动操作')+boolRow('help','动作提示',currentPace().easy?'换道、跳跃和部分 QTE 提示':'')+boolRow('assist','单指辅助',link?(link.i===1?'仅 P1 可在选车页更改':'选车页调整，两侧共用'):'可依次完成双指操作，计时不变')+'</div><div>'+
 boolRow('gentle','减弱动效')+boolRow('audio','游戏声音')+sliders('music','配乐')+sliders('sfx','音效')+
 '<div class="screenStats">'+(gfx?.lite?'设备使用兼容渲染':'完整 3D')+' · '+innerWidth+' × '+innerHeight+' · 渲染 '+ui.world.width+' × '+ui.world.height+'<br>'+currentPace().name+' · 单人 '+records().soloGames+' 局 · 双人 '+records().games+' 局 · P1 胜 '+records().wins[0]+' · P2 胜 '+records().wins[1]+'</div></div></div>'+
 '<div class="sheetActions">'+B('touchTest',icon('touch')+'触点测试','neutral')+B('back',icon('check')+'完成','primary')+'</div></div>'
}
function touchTestPage(){
 return '<div class="touchProbe"><div class="probeIntro"><b>多点触控测试</b><span>'+(fullView()?'同时按住两个圆点，测试本屏双指触控。':'每人同时按住两个圆点，查看设备能否识别四指。')+'</span>'+B('back',icon('close')+'退出测试','neutral')+'</div>'+
 [0,1].map(i=>'<div class="probe team'+i+'"><strong>'+teamLabel(i)+'<span id="probeCount'+i+'">0 / 2</span></strong><div class="probePads">'+[0,1].map(j=>'<div class="probePoint" data-probe="'+i+':'+j+'">'+icon('touch')+'</div>').join('')+'</div></div>').join('')+
 '<div class="probeNote" id="probeNote">'+(fullView()?'按住本屏两个触点后将显示测试结果':'按住四个触点后将显示测试结果')+'</div></div>'
}
function pausePage(){
 return '<div class="sheet compact">'+heading('pause',match.practice?'练习暂停':match.solo?'挑战暂停':'比赛暂停')+
 '<div class="trackLine">'+WORLDS[options.map].name+'<i></i>'+match.pace.name+'</div>'+
 '<div class="pairDist">'+match.players.map(p=>'<div class="team'+p.i+'">'+(match.drill>=0?SKILLS[match.drill][0]:match.practice?BOSSES[match.world].name:teamLabel(p.i))+'<strong>'+(match.drill>=0?'#'+spaceId(match.drill):match.practice?'命中 '+p.bossHits+' / 5':floor(p.z)+' m')+'</strong></div>').join('')+'</div>'+
 B('resume',icon('play')+(match.practice?'继续练习':match.solo?'继续挑战':'继续比赛'),'primary long')+
 '<div class="pairActions">'+B('settings',icon('settings')+'设置','neutral')+B('guide',icon('help')+'玩法','neutral')+'</div>'+
 '<div class="pairActions">'+(link?'':B('restart',icon('retry')+'重开','neutral'))+B('home',icon('quit')+'选车','neutral')+'</div></div>'
}
function resultPage(){
 if(match.solo)return soloReport();
 let top=match.winner,draw=top<0,m=match.world;
 let win=draw?'平分秋色':'P'+(top+1)+' 获胜';
 const cars=match.players.map(p=>{
  const src=DATA.atlas['car'+p.car+p.paint+p.i][4],champ=p.i===top;
  return '<div class="trophyCar team'+p.i+(champ?' first':draw?' equal':' second')+'" aria-hidden="true"><div class="lightBox"></div><div class="podiumFloor"></div><img src="'+src+'" alt="">'+(champ?icon('win'):'')+'</div>'
 }).join('');
 const sparks=draw||options.gentle?'':'<div class="confetti" aria-hidden="true">'+Array.from({length:86},(_,i)=>{
  const r=hash(144+i*97);
  return '<i style="left:'+(r*100).toFixed(2)+'%;--delay:'+(.74*hash(733*i)).toFixed(3)+'s;--speed:'+(2.76+2.07*hash(931*i)).toFixed(2)+'s;--drift:'+((hash(i*39+87)-.5)*24).toFixed(1)+'vw;background:'+['#ffce2d','#fff2ba',TEAM[top],'#fafaff'][i%4]+'"></i>'
 }).join('')+'</div>';
 return cars+sparks+'<div class="sheet resultSheet"><div class="podium '+(draw?'tie':'team'+top)+'">'+icon(draw?'flag':'trophy')+'<h2>'+win+'</h2></div>'+
 '<div class="trackLine">'+WORLDS[m].name+'<i></i>'+match.pace.name+'<i></i>'+(draw?'同距完赛':'相差 '+abs(floor(match.players[0].z)-floor(match.players[1].z))+' m')+'</div>'+
 '<div class="raceCards">'+match.players.map(p=>'<div class="report team'+p.i+(p.i===top?' winner':'')+'"><div class="reportHead">'+teamLabel(p.i)+FLEET[p.car]+(p.i===top?icon('win'):'')+'</div>'+
 '<div class="meters">'+floor(p.z)+' <span>m</span></div><div class="smallStats">'+stat(p.clears,'闪避')+stat(p.success+'/'+p.tests,'赛道 QTE')+stat(p.bossHits+'/'+p.bossTrials,'命中')+stat(p.bossWins,'击败 BOSS')+'</div></div>').join('')+'</div>'+
 '<div class="newRecord">'+icon('trophy')+(match.newBest?'刷新纪录':'赛道最佳')+' '+record()+' m'+(saved?'':' · 仅本次有效')+'</div>'+
 '<div class="sheetActions">'+B('home',icon('flag')+'更换赛道','neutral')+B('restart',icon('retry')+'再来一局','primary')+'</div></div>';
}


function soloReport(){
 const p=match.players[0],m=match.world,v=BOSSES[m],training=match.practice;
 if(match.drill>=0)return skillReport(p,match.drill);
 const cleared=!!p.bossWins,top=match.newBest,pb=records().bossPB[bestIndex()];
 const title=training?cleared?'击败 '+v.name:'再试一次':top?'个人新纪录':'挑战结束';
 const note=training?cleared?(top?'最快击破':'练习最佳')+' '+pb.toFixed(2)+' s':(match.pace.easy?'命中至少三招才能击败 BOSS':'五招全中才能击败 BOSS')+' · 点招式单练':'个人最佳 '+record()+' m';
 const stats=training?stat(p.bossHits,'命中')+stat(p.bossTrials-p.bossHits,'超时')+stat(p.health,'剩余耐久'):
    stat('LV.'+p.stage,'阶段')+stat(p.clears,'闪避')+stat(p.success+'/'+p.tests,'赛道 QTE')+stat(p.bossHits+'/'+p.bossTrials,'BOSS 命中')+stat(p.bossWins,'击败 BOSS');
 const medal=top||training&&cleared;
 const car=DATA.atlas['car'+p.car+p.paint+0][4];
 const art=DATA.atlas['portrait'+m]?.[4]||'';
 return '<div class="trophyCar team0 '+(medal?'first':'')+'"><div class="lightBox"></div><div class="podiumFloor"></div><img alt="" src="'+car+'"></div>'+
 '<div class="trophyCar team1 endEnemy"><div class="lightBox"></div><img alt="" src="'+art+'"></div>'+
 '<div class="sheet resultSheet soloReport"><div class="podium team0">'+icon(medal?'trophy':'flag')+'<h2>'+title+'</h2></div>'+
 '<div class="trackLine">'+WORLDS[m].name+'<i></i>'+match.pace.name+'<i></i>'+(training?'BOSS 练习':FLEET[p.car])+'</div>'+
 '<div class="report team0"><div class="meters">'+(training?cleared?p.lastDuel.toFixed(2)+' <span>s</span>':p.bossHits+' <span>/ 5 命中</span>':floor(p.z)+' <span>m</span>')+'</div>'+
 '<div class="smallStats">'+stats+'</div></div>'+ (training?duelSummary(p):'')+
 '<div class="newRecord">'+icon(training&&!cleared?'touch':'trophy')+note+(saved?'':' · 仅本次有效')+'</div>'+
 '<div class="sheetActions">'+B('home',icon('flag')+'返回车库','neutral')+B('restart',icon('retry')+(training?'重抽五招':'再来一局'),'primary')+'</div></div>';
}
