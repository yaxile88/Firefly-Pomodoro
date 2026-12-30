'use strict';
const sceneryRoom=(()=>{
 const phases={auto:'自动',dawn:'清晨',day:'白天',dusk:'黄昏',night:'夜晚'};
 const weathers={clear:'晴朗',rain:'细雨',snow:'飘雪'};
 const lights=Object.keys(phases),skies=Object.keys(weathers);
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let last='',previousSound='off';
 const body=document.body;
 const phaseAt=h=>h<5?'night':h<8?'dawn':h<17?'day':h<19?'dusk':'night';
 const skyIcon=()=>data.weather==='clear'?body.dataset.lightPhase:data.weather;
 const label=()=>phases[body.dataset.lightPhase]+' · '+weathers[data.weather];
 const soundKind=()=>({clear:'sea',rain:'rain',snow:'wind'})[data.weather];
 const soundLabel=()=>({clear:'海浪',rain:'细雨',snow:'轻风'})[data.weather];
 function sync(){
   const h=new Date().getHours(),phase=data.light==='auto'?phaseAt(h):data.light;
   const weather=data.weather,motion=!!data.motion&&!media.matches;
   body.dataset.lateNight=String(phase==='night'&&(h>=23||h<5));
   const key=[phase,weather,motion].join('/');
   if(key!==last){
     body.dataset.lightPhase=phase;body.dataset.weather=weather;
     roomLight.set({phase,weather,motion,automatic:data.light==='auto'&&page!=='scene'});
     windowWeather.set({phase,weather,motion});
     for(const el of $$('#immersion [data-act=scene]')){
       el.innerHTML=icon(skyIcon());el.title='窗外与灯光 · '+label();
       el.setAttribute('aria-label',el.title)
     }
     last=key
   }
   if(page==='scene')updateControls();
   if(page==='settings')$('#box [data-act=scene]').textContent=label()
 }
 function updateControls(){
   for(const el of $$('#box [data-act=light],#box [data-act=weather]')){
     el.setAttribute('aria-pressed',String(data[el.dataset.act]===el.dataset.value))
   }
   $('#sceneNow').textContent=(data.light==='auto'?'本机时间 · ':'已固定 · ')+phases[body.dataset.lightPhase];
   $('#weatherSound').setAttribute('aria-checked',String(data.noise==='weather'));
   $('#soundHint').textContent=(data.noise==='weather'?'专注时播放':'开启后播放')+soundLabel()+'声'+(data.volume?' · '+data.volume+'%':' · 已静音');
   const titleIcon=$('#dialogTitle i');
   if(titleIcon.dataset.icon!==skyIcon()){
     titleIcon.dataset.icon=skyIcon();titleIcon.innerHTML=icons[skyIcon()]
   }
 }
 function open(){
   const phasesRow=lights.slice(1).map(key=>btn('light','<span class="lightSample">'+icon(key)+'</span>'+phases[key],'skypick',key)).join('');
   const weatherRow=skies.map(key=>btn('weather',icon(key==='clear'?'day':key)+weathers[key],'skypick',key)).join('');
   dialog('scene','窗外与灯光',skyIcon(),
     '<div class="skyHeading"><strong>时段</strong><small id="sceneNow"></small>'+btn('light',icon('clock')+'自动','skyAuto','auto')+'</div>'+
     '<div class="skyRow">'+phasesRow+'</div>'+
     '<div class="skyHeading"><strong>窗外天气</strong></div><div class="skyRow weatherRow">'+weatherRow+'</div>'+
     '<button id="weatherSound" role="switch" data-act="weatherSound"><span>环境声跟随天气<small id="soundHint"></small></span><span class="skySwitch"></span></button>'+roomDecor.entry(),
     btn('quiet',icon(data.quiet?'shrink':'expand')+(data.quiet?'退出沉浸':'沉浸模式'),'secondary')+btn('close','完成'));
   updateControls()
 }
 function change(a,v){
   if(page!=='scene')return;
   if(a==='weatherSound'){
     if(data.noise==='weather')data.noise=previousSound;
     else{previousSound=data.noise;data.noise='weather'}
   }else if(a==='light'?lights.includes(v):skies.includes(v)){
     data[a]=v
   }else return;
   sync();updateAmbient();save();
   if(a!=='weatherSound'&&!run&&!document.querySelector('.xiReminder')){
     const idle=crew.captain.idle;
     chat=greeting()?bond.lines(idle,false).indexOf(idle[1]):0;
     speak()
   }
 }
 function greeting(){
   if(body.dataset.lateNight==='true')return '写完这一页，\n就一起休息吧？';
   return ({rain:'听，雨落在窗沿上，\n像不像写字的声音？',snow:'开拓者，下雪了！\n你看灯塔那边。'})[data.weather]||
     ({dawn:'早安，开拓者。\n今天的海好安静。',dusk:'这片晚霞……好想\n和你拍张合照。',night:'那边是灯塔的光。\n这盏灯是留给你的。'})[body.dataset.lightPhase]
 }
 function clock(val,secs){
   const root=$('#immersion'),toggle=root.querySelector('[data-act=focusToggle]');
   const active=run&&!run.paused&&!run.rest;
   const state=!run?'待专注':run.rest?'休息中':run.paused?'已暂停':run.demo?'体验中':run.limit?'专注中':'正计时';
   const title=active?'暂停':run?.rest?'结束休息，开始专注':run?'继续专注':'开始专注';
   $('#immersiveClock').textContent=val;
   if(toggle.title!==title){
     toggle.innerHTML=icon(active?'pause':'play');toggle.title=title;toggle.setAttribute('aria-label',title)
   }
   const line=$('#immersionState');
   if(line.textContent!==state)line.textContent=state;
   root.style.setProperty('--progress',(run?.limit?100*secs/run.limit:0)+'%')
 }
 function refresh(){if(!document.hidden)sync()}
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('pageshow',refresh);
 media.addEventListener?.('change',refresh);
 setInterval(refresh,15000);
 return {lights,skies,sync,label,open,change,clock,skyIcon,soundKind,soundLabel,greeting}
})();
