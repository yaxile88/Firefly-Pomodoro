let lastCat='stretch',resultPose=false,entryAt=0;
function transformXi(el,from){
 if(!el||!data.motion||!from)return;
 const pos={stretch:'0 0',pat:'100% 0',sun:'0 95.455%',nap:'50% 95.455%',wave:'100% 95.455%',patrol:'0 0',think:'100% 0',angry:'0 100%',yay:'100% 100%'};
 el.style.setProperty('--from-pose',pos[from]||'0 0');
 el.classList.remove('shifting');
 void el.offsetWidth;
 el.classList.add('shifting');
 clearTimeout(el.shiftTimer);
 el.shiftTimer=setTimeout(()=>el.classList.remove('shifting'),950)
}
let catTimer, catState='';
function offDuty(){
 const actor=$('.buddy .actor');
 const free=data.crew==='captain'&&!waiting&&!resultPose;
 const state=free?[data.scene,data.motion,!!run?.rest].join('/'):'work';
 if(state===catState)return;
 catState=state;
 clearTimeout(catTimer);
 const old=actor.dataset.cat;
 delete actor.dataset.cat;
 if(!free){
   if(old&&data.crew==='captain'){lastCat=old;entryAt=performance.now();transformXi(actor,old)}
   updateMini();return
 }
 const cycle=run?.rest?['nap','stretch','pat','wave']:['stretch','pat','sun','wave','nap'];
 let i=0;
 function next(){
   const pose=cycle[i++%cycle.length];
   actor.dataset.cat=pose;
   updateMini();
   if(data.motion)catTimer=setTimeout(next,{stretch:4500,pat:3200,sun:8500,wave:3600,nap:9000}[pose])
 }
 next()
}
let moodTimer, patrolStep=0;
function mood(name='',ms=0){
 clearTimeout(moodTimer);resultPose=!!ms;
 const el=$('.buddy .actor');
 document.body.dataset.studyMood=name;el.dataset.pose=data.crew==='captain'?name:'';
 if(ms)moodTimer=setTimeout(()=>{
   mood();offDuty();if(el.dataset.cat)transformXi(el,name)
 },ms)
}
function portrait(name){
 return name?'<div class="face" data-pose="'+name+'"><div class="frame"></div></div>':'<img class="portrait" alt="" src="'+$('#sprite').src+'">'
}
function showMoves(v){
 dialog('moves',escapeHTML(crew.captain.name)+'的动作','heart','<div class="preview"></div>'+choices('moves',[['magic','变身'],['stretch','伸懒腰'],['pat','拍肚子'],['sun','晒太阳'],['nap','打盹'],['wave','招手'],['idle','值班'],['patrol','巡查'],['think','复查'],['angry','生气'],['yay','开心']],v),btn('settings','返回设置'));
 const copy=$('.buddy .actor').cloneNode(true);
 const img=copy.querySelector('img');img.removeAttribute('id');img.src=typeof sprites==='undefined'?'assets/captain.png':sprites.captain;img.dataset.id='captain';img.alt=crew.captain.name;
 copy.classList.remove('shifting');delete copy.dataset.cat;copy.dataset.pose=v==='idle'?'':v;if(['stretch','pat','sun','nap','wave'].includes(v)){copy.dataset.pose='';copy.dataset.cat=v}$('.preview').append(copy);
 if(v==='magic'){
   copy.dataset.pose='patrol';transformXi(copy,'stretch');
   setTimeout(()=>{if(copy.isConnected){copy.dataset.pose='';copy.dataset.cat='stretch';transformXi(copy,'patrol')}},1650)
 }
}
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const sensor=window.WatchSensor, vision=window.HarborAI;
let saveMiss=false, pendingAI=null, activeProbe=0, photoURL='',photoTimer=0;
const STORE='fogHarbor.v1';
const crew={
 captain:{get name(){return data.nickname||defaultNickname},cost:0,role:'星核猎手',
   idle:['开拓者，你来啦。\n今天也一起吗？','这样的午后……\n我一直很想试试。','匹诺康尼的天台，\n你还记得吗？','休息的时候，\n一起去买点心吧？'],
   work:['我也把书翻开了。\n一起开始吧。','别急。难的地方，\n我陪你再看一遍。','写完这一行，\n记得抬头看看远处。','这页的空白，\n留给你自己来写吧。'],
   check:'开拓者，还在认真看书吗？'},
};
const modes={manual:'随机点名',smart:'AI 摄像头',camera:'轻量摄像头',screen:'屏幕巡查',none:'免巡查'};
const speeds={low:['轻松',360,540],normal:['标准',180,300],high:['密集',60,120]};
const fresh=()=>({...pomDefaults(),duration:25,task:'',mode:'manual',pace:'normal',sound:true,motion:true,rest:5,coins:0,sharedTreats:0,bond:bond.empty(),day:'',crew:'captain',scene:'room',unlocked:['captain','room'],logs:[],days:{},total:0,wins:0});
let mini=null,openingMini=false,lastMini='';
let data=fresh(),run=null,stored=null,writeOK=true,waiting=false,page='',stage='',chat=0,dialogToken=0,oldSec=-1;
const escapeHTML=str=>String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
try{stored=JSON.parse(localStorage.getItem(STORE)); if(stored?.data){data={...data,...stored.data};}}catch{writeOK=false}
function save(){

 try{localStorage.setItem(STORE,JSON.stringify({data,run:run?{...run,buckets:sessionDays(),elapsed:elapsed(),paused:true,autoNext:false}:null}))}
 catch{if(writeOK)toast('浏览器无法存档，本次进度只保留到关闭页面。');writeOK=false}
}
const pad=n=>String(n).padStart(2,'0');
const clock=n=>(n>=3600?pad(Math.floor(n/3600))+':':'')+pad(Math.floor(n/60)%60)+':'+pad(n%60);
const dayKey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const span=n=>n<60?n+' 秒':(n>=3600?Math.floor(n/3600)+' 小时 ':'')+Math.floor(n/60%60)+' 分钟'+(n%60?' '+n%60+' 秒':'');
function streak(){
 let d=new Date();let n=0;
 if(!data.days[dayKey(d)])d.setDate(d.getDate()-1);
 while(data.days[dayKey(d)]){n++;d.setDate(d.getDate()-1)}return n
}
function elapsed(){return run?run.elapsed+(run.paused?0:Math.max(0,Date.now()-run.from)):0}
function time(){return Math.min(run?.limit||Infinity,Math.floor(elapsed()/1000))}
let toastID;
function toast(msg){let el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastID);toastID=setTimeout(()=>el.classList.remove('show'),3000)}
function say(line,voiced=false){$('#line').textContent=line;$('#line').title='和搭档聊天';return 0}
function speak(voiced=false){
 const a=crew.captain;
 const idle=a.idle.slice(),greeting=sceneryRoom.greeting();
 if(greeting)idle[1]=greeting;
 const lines=bond.lines(run?a.work:idle,!!run);
 say(run?.rest?'休息一下吧。\n我也想看看窗外。':run?.paused?'书签夹好了。\n我在这里等你。':lines[chat%lines.length],voiced);
}
function status(){
 updatePomStats();
 document.body.classList.toggle('timerLive',!!run);
 $('#today').textContent=Math.floor(((data.days[dayKey()]||0)+(sessionDays()[dayKey()]||0))/60);
 $('#streak').textContent=streak();
}
function render(){
 document.body.classList.toggle('napping',!!run?.rest);
 const c=crew.captain,r=run;
 document.body.classList.toggle('still',!data.motion);
 $('#speaker').textContent=c.name;
 memories.sync();
 bond.sync();
 const sprite=$('#sprite');sprite.alt=c.name;
 sprite.dataset.id='captain';$('.buddy').setAttribute('aria-label','摸摸'+c.name+'的头');
 $('.treatSpot').title='请'+c.name+'吃点心，查看好感度';
 $('.treatSpot').setAttribute('aria-label',$('.treatSpot').title);
 offDuty();const sound=$('#sound');sound.innerHTML=icon(data.sound?'sound':'mute');sound.title=data.sound?'关闭音效':'开启音效';sound.setAttribute('aria-label',sound.title);
 $('#job').textContent=r?.rest?'下轮 · '+(data.task||'选择任务'):data.task||(r?'专注值班':'任务清单');
 $('#pencil').hidden=!!r&&!r.rest;$('.job').disabled=!!r&&!r.rest;
 $('#hearts').innerHTML=[0,1,2].map(i=>icon(i<(r?.hp??3)?'heart':'empty')).join('');
 $('#hearts').setAttribute('aria-label','剩余 '+(r?.hp??3)+' 颗爱心，查看规则');
 $('#presets').hidden=!!r;$('#progressArea').hidden=!r;
 $$('#presets button').forEach(b=>{
 const on=b.dataset.value?+b.dataset.value===data.duration:![15,25,45].includes(data.duration);
 b.classList.toggle('chosen',on);b.setAttribute('aria-pressed',on);
 if(!b.dataset.value)b.textContent=on?(data.duration?data.duration+' 分钟':'正计时'):'自定义'
 });
 $('#method').disabled=!!r&&!r.rest&&(!['screen','camera','smart'].includes(r.mode)||r.paused);
 $('#method i:first-child').innerHTML=r?.rest?icons.clock:icons.binoculars;
 $('#method i:last-child').hidden=$('#method').disabled||!!r?.rest;
 $('#methodTitle').textContent=r?.rest?'延长休息':saveMiss?'漏答留图':r?'本轮巡查':'巡查方式';
 $('#chosenMode').textContent=r?.rest?'＋ 5 分钟':modes[r?.mode||data.mode]+(r&&!r.paused&&['screen','camera','smart'].includes(r.mode)?' · 可关闭':'');
 if(r?.rest)$('#method').dataset.act='extend';else $('#method').dataset.act='mode';
 $('#actions').innerHTML=!r?'<button class="primary" data-act="start">'+icon('play')+'开始专注</button>':r.rest?'<button class="secondary" data-act="home">结束休息</button><button class="primary" data-act="again">开始专注</button>':'<button class="secondary" data-act="stop">结束专注</button><button class="primary" data-act="pause">'+icon(r.paused?'play':'pause')+(r.paused?'继续':'暂停')+'</button>';
 oldSec=-1;updateClock();status();renderPom()
}
function updateClock(){
 const secs=time();if(oldSec===secs)return;oldSec=secs;

 const v=run?(run.limit?run.limit-secs:secs):data.duration*60;
 const val=clock(Math.max(0,v));drawClock(val);sceneryRoom.clock(val,secs);
 document.title=run?(run.paused?'已暂停':val)+' · '+(run.rest?'港湾小憩':'雾港番茄钟'):'雾港番茄钟 · 雾港守灯人';
 if(run){
 $('#stage span:first-child').textContent=run.paused?'已暂停':run.rest?'休息中':run.limit?'专注中':'正计时';
 $('#stage span:last-child').textContent=run.rest?(run.autoNext?'休息后自动专注':'喝水，看看远处'):run.mode==='none'?'本轮免巡查':'已通过 '+run.pass+' 次巡查';
 $('#fill').style.width=(run.limit?100*secs/run.limit:100*((secs%1500)/1500))+'%';
 if(secs%5===0&&!run.paused)save();
 status()
 }
}
const dlg=$('#modal'), box=$('#box');
let locked=false,soundContext;
syncPrefs();
render();
function effect(which='tap'){
 if(!data.sound)return;
 try{
 const ac=soundContext??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{});
 const alert=which==='check', win=which==='win', miss=which==='miss';
 const o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime;
 o.type=miss?'triangle':'sine';
 o.frequency.value=alert?990:win?580:miss?240:540;
 o.frequency.exponentialRampToValueAtTime(alert?1080:win?1120:miss?90:680,t+(which==='tap'?.048:.28));
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(which==='tap'?.05:.14,t+.007);
 gain.gain.exponentialRampToValueAtTime(.0001,t+(which==='tap'?.07:.72));
 o.connect(gain);gain.connect(ac.destination);o.start();o.stop(t+.75)
 }catch{}
}
function btn(a,label,style='primary',val=''){return '<button class="'+style+'" data-act="'+a+'" data-value="'+val+'">'+label+'</button>'}
const cancel=(label='取消')=>btn('close',label,'secondary');
function dialog(id,title,ico,content,actions='',fixed=false){
 
 if(page==='decor'&&id!=='decor')roomDecor.leave();
 $('#sizeBar').hidden=true;
 if(id!=='audio')endPreview();
 revokePreview();
 page=id;locked=fixed;dialogToken++;
 box.dataset.page=id;
 box.innerHTML='<div class="dialogHeader"><h2 id="dialogTitle">'+icon(ico)+title+'</h2>'+(locked?'':'<button class="close" aria-label="关闭" data-act="close">'+icon('close')+'</button>')+'</div><div class="content">'+content+'</div>'+(actions?'<div class="dialogBtns">'+actions+'</div>':'');
 if(!dlg.open)dlg.showModal();
 box.querySelector('.content').scrollTop=0;
 const focus=(id==='cycle'||id==='planner'||id==='help'||id==='keys'||id==='audio'?box.querySelector('.close'):box.querySelector('input:not([type=search])'))||box.querySelector('.primary')||box.querySelector('.close');
 if(focus){focus.focus({preventScroll:true});if(focus.tagName==='INPUT')focus.select()}
}
function revokePreview(){
 if(photoURL){URL.revokeObjectURL(photoURL);photoURL=''}
 clearTimeout(photoTimer);
}
function releaseCamera(){
 activeProbe++;pendingAI=null;saveMiss=false;
 vision.stop();sensor.close();
}
function hide(keepStream=false){
 
 if(page==='decor')roomDecor.leave();
 endPreview();
 revokePreview();
 if((page==='media'||page==='prepare')&&!keepStream)releaseCamera();
 page='';locked=false;dialogToken++;
 if(dlg.open)dlg.close();box.innerHTML=''
}
dlg.addEventListener('cancel',e=>{e.preventDefault();if(!locked&&!roomDecor.back())hide()});
dlg.addEventListener('click',e=>{if(e.target===dlg&&!locked)hide()});
const isSensor=m=>m==='camera'||m==='screen'||m==='smart';
function mediaStep(mode,video,error=''){
 if(mode==='smart'){smartPermission(video,error);return}
 const cam=mode==='camera';
 const hint=cam?'随机巡查时在本机检测正脸，不判断视线或手机使用情况。':'选择一个屏幕、窗口或标签页。巡查只比较画面变化，无法识别内容。';
 const content='<p>'+hint+'未能确认时，需手动回应。</p>'+
 '<p>授权期间保持视频连接。只在本机取样，不录音、不上传、不保存画面。暂停或结束即断开。</p>'+
 (video?'<div id="preview"></div>':error?'<p class="error">'+escapeHTML(error)+'</p>':'')+
 (video?'<p class="gold">请确认预览画面。值班中可随时关闭巡查设备。</p>':'');
 dialog('media',cam?'轻量摄像头':'屏幕巡查','binoculars',content,
 btn('fallback','改用点名','secondary')+(video?btn('begin',run?'继续值班':'开始值班'):btn('allow',error?'重新授权':cam?'允许摄像头':'选择屏幕')));
 if(video){video.className=cam?'self':'';$('#preview').append(video);video.play().catch(()=>{})}
}
async function allow(){
 const t=dialogToken,mode=run?.mode||data.mode;
 const allowBtn=$('[data-act=allow]');allowBtn.disabled=true;allowBtn.textContent='等待授权…';
 try{const v=await sensor.open(mode==='smart'?'camera':mode);if(t===dialogToken)mediaStep(mode,v)}
 catch(e){if(t===dialogToken)mediaStep(mode,null,e.message.replaceAll('手动签到','随机点名'))}
}
function requestStart(){
 if(run?.rest){closeMini();run=null;render();save();speak()}
 const m=run?.mode||data.mode;
 if(m==='smart')prepareSmart();
 else if(isSensor(m))mediaStep(m);
 else begin()
}
function startDemo(){
 begin(true)
}
function begin(demo=false){mood();
 saveMiss=!!(!demo&&page==='media'&&$('#saveMiss')?.checked&&(run?.mode||data.mode)==='smart');
 pendingAI=null;
 hide(true);
 if(!run)run={planId:demo?'':planner.forRun(),demo,elapsed:0,limit:demo?60:data.duration*60,hp:3,pass:0,mode:demo?'manual':data.mode,rest:false,events:[],next:0};
 run.paused=false;run.from=Date.now();
 if(!run.next)plan();
 waiting=false;chat=0;render();save();speak(true);
}
function plan(){
 const cur=time(),remain=run.limit?run.limit-cur:Infinity;
 const [,a,b]=speeds[data.pace];
 let wait=Math.round(a+Math.random()*(b-a));
 if(run.limit===60)wait=6+Math.floor(Math.random()*4);
 else if(!run.events.length&&remain<wait+18)wait=Math.max(6,Math.floor(remain*(.23+Math.random()*.35)));
 if(remain<=wait+(run.mode==='smart'?18:10)||run.mode==='none'||run.rest)run.next=0;
 else run.next=cur+wait;
}
function pause(){
 if(!run||run.paused||run.rest)return;
 mood();run.buckets=sessionDays();run.elapsed=elapsed();run.paused=true;
 releaseCamera();waiting=false;stage='';render();save();speak(true)
}
function shutdown(){
 closeMini();
 releaseCamera();if(run&&!run.paused&&!run.rest)pause();
 save()
}
window.addEventListener('pagehide',shutdown);
window.addEventListener('pageshow',e=>{if(e.persisted&&['media','prepare','check','photo'].includes(page))hide()});
function manualInstead(){if(!waiting)mood();
 releaseCamera();if(run){run.mode='manual';if(!run.next)plan()}
 else data.mode='manual'
}
sensor.onend=()=>{
 if(page==='media'){mediaStep(run?.mode||data.mode,null,'画面连接已断开。请重新授权或改用点名。');return}
 if(!run||run.rest)return;
 if(stage==='sample'){waiting=false;stage='';run.next=0}
 manualInstead();render();save();toast('画面连接已断开，本轮改为随机点名。')
};
let deadline=0;
function check(message=''){
 if(!run||run.paused||run.rest)return;
 companion.interrupt();
 if(dlg.open)hide();
 waiting=true;offDuty();
 if(document.hidden&&!miniVisible()){if(pendingAI)pendingAI.photo=null;stage='return';effect('check');harborNotify(crew.captain.name+'正在巡查，请回到计时器回应。');return}
 stage='reply';effect('check');deadline=Date.now()+10000;
 const c=crew.captain;
 const phone=pendingAI?.phone&&data.crew==='captain';if(phone)mood('angry');else if(!$('.buddy .actor').dataset.pose)mood('patrol');
 dialog('check',escapeHTML(c.name)+'的巡查','binoculars',portrait($('.buddy .actor').dataset.pose)+'<div class="checkPrompt center">'+(phone?'开拓者……先把手机放下，好吗？':c.check)+'</div><p class="center">'+escapeHTML(message||'点击下方按钮或按空格键回应。')+'</p><div class="progress"><div id="checkBar"></div></div><div class="center" id="checkTime">10 秒</div>',(isSensor(run.mode)?btn('cutDuringCheck','关闭设备','secondary'):'')+btn('reply',phone?'我放下了':'我在专注'),true);
 if(data.crew==='captain'&&(performance.now()-entryAt<800||!isSensor(run.mode)))transformXi(box.querySelector('.face'),lastCat);

 document.title='请回应巡查 · 雾港番茄钟'
}
async function inspect(){
 companion.interrupt();
 waiting=true;stage='sample';mood(isSensor(run.mode)||patrolStep++%2===0?'patrol':'think');
 offDuty();const r=run;
 if(document.querySelector('.studyArt.animatingDesk')){
   const stamp=activeProbe;
   await new Promise(done=>setTimeout(done,1100));
   if(r!==run||!waiting||r.paused||stamp!==activeProbe)return;
 }
 if(!isSensor(r.mode)){check();return}
 const token=++activeProbe;
 const ai=r.mode==='smart';
 let res;
 try{
   if(ai){
     say('让我看看……\n你继续写就好。');
     res=await vision.inspect(sensor.snapshot,saveMiss,()=>{
       if(token===activeProbe)mood('think');if(token===activeProbe)say('嗯？让我再\n确认一下。')
     });
   }else res=await sensor.sample()
 }catch{res={ok:false,message:'暂时无法判断，请手动确认。'}}
 if(token!==activeProbe||!waiting||r!==run||run.paused)return;
 if(ai&&!vision.ready){
   manualInstead();render();save();check('本机识别中断，摄像头已关。本轮改用点名。');return;
 }
 if(ai&&!res.ok){if(!saveMiss)res.photo=null;pendingAI=res}
 if(res.ok)resolve(true,res.message);else check(res.message+(ai&&!res.message.endsWith('。')?'。请手动回应。':''));
}
function resolve(ok,reason){
 if(!run||!waiting)return;
 if(page==='check')hide();
 waiting=false;stage='';
 const at=time();
 mood(ok?'yay':pendingAI?.phone?'angry':'think',data.motion?1350:1);const event={at,ok,reason};
 if(pendingAI){
   event.note=pendingAI.message;
   if(!ok&&saveMiss&&pendingAI.photo&&run.mode==='smart'&&Date.now()-pendingAI.ts<20000)storeMiss(event,pendingAI);
   pendingAI=null;
 }
 run.events.push(event);
 if(!ok&&!run.demo)notebook.missed();
 if(ok){
 run.pass++;say(reason==='手动回应'?'嗯，我听见了。\n我们继续吧。':'好认真……\n我也得加把劲了。',true)
 }else{
 run.hp--;effect('miss');say('刚才没听见吗？\n少了一颗心哦。',true);
 }
 if(!run.hp){finish('lost');return}
 plan();render();save();
 if(run.limit&&at>=run.limit)finish('win')
}
let cachedDay=dayKey();
function tick(){
 planner.checkTime();
 if(cachedDay!==dayKey()){
   notebook.roll(cachedDay);
   cachedDay=dayKey();status();
   if(page==='snacks')companion.refresh();
   if(page==='bond')bond.refresh();
   if(page==='album')collection.refresh();
   if(page==='decor')roomDecor.refresh();
   if(page==='wallet')wallet()
 }
 if(!run||run.paused)return;
 updateClock();
 if(run.limit&&time()>=run.limit&&isSensor(run.mode)){
   if(!waiting||stage==='sample'){finish('win');return}
   sensor.close();vision.stop();
 }
 if(waiting){
 if(stage==='return'&&(!document.hidden||miniVisible()))check('刚才有一次巡查，请确认在岗。');
 if(stage==='return')document.title='有点名待回应 · 雾港守灯人';
 if(stage==='reply'){
 const left=Math.max(0,deadline-Date.now());
 if(!left){resolve(false,'点名未回应');return}
 $('#checkTime').textContent=Math.ceil(left/1000)+' 秒';
 $('#checkBar').style.width=left/100+'%';
 document.title='请回应巡查 · 雾港守灯人';
 }
 return
 }
 if(run.limit&&time()>=run.limit){
  if(run.rest&&dlg.open){
   if(!run.ready){run.ready=true;run.autoNext=false;effect('win');harborNotify('休息结束，可以开始下一轮了。');}
   return
  }
  finish(run.rest?'rest':'win');return
 }
 if(run.next&&time()>=run.next){inspect();return}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&pendingAI)pendingAI.photo=null;if(document.hidden&&page==='photo')hide();tick();if(document.hidden)save()});
setInterval(()=>{tick();updateMini()},175);
const results={win:'值班完成',quit:'提前收班',lost:'爱心耗尽'};
function finish(outcome){companion.interrupt();const reaction=outcome==='win'?'yay':outcome==='lost'?$('.buddy .actor').dataset.pose:'';mood();
 closeMini();
 if(!run)return;
 releaseCamera();waiting=false;stage='';if(dlg.open)hide();
 if(outcome==='rest'){
  const rang=run.ready;if(!rang)harborNotify('休息结束，可以开始下一轮了。');
  const advance=run.autoNext&&data.autoFocus&&data.duration&&!isSensor(data.mode)&&todayPoms()<data.goal&&!document.hidden&&elapsed()-run.limit*1000<5000;
  run=null;save();render();speak();if(!rang)effect('win');
  if(advance){begin();toast('休息结束，开始下一轮专注');return}
  dialog('restDone','休息结束','clock','<p>'+(todayPoms()>=data.goal?'今天的目标都完成了。开拓者，要出去走走吗？':'休息好了吗？下一页，我们也一起读吧。')+'</p>',cancel('回到书桌')+btn('start','开始专注'));return
 }
 const secs=time(),won=outcome==='win',earned=won?1+Math.floor(secs/300)+(run.hp===3&&run.pass>0?1:0):0;
 const log={at:Date.now()-(run.limit?Math.max(0,elapsed()-run.limit*1000):0),title:data.task||'专注值班',mode:run.mode,crew:data.crew,duration:secs,hearts:run.hp,pass:run.pass,events:run.events,outcome,earned};
 rememberPom(log);planner.credit(log);
 const closeness=bond.focus(log,run);
 const memoryLine=memories.record(log,run);
 if(won)harborNotify('已完成 '+span(secs)+'专注，记得休息一下。');
 const br=log.pom?pomBreakReady():{minutes:data.rest,label:'休息',long:false};
 const slices=secs?recordSession():{};
 if(secs){data.total+=secs;data.logs.unshift(log);data.logs=data.logs.slice(0,150)}
 data.coins+=earned;if(won)data.wins++;
 const awards=collection.settle(log,run,slices);
 run=null;save();render();chat=0;speak();
 effect(won?'win':'miss');
 if(log.pom&&br.minutes&&data.autoRest){
  takeBreak(br.minutes,br.long,true);
  if(memoryLine&&!data.quiet)say(memoryLine);
  toast('完成第 '+todayPoms()+' 个番茄 · +'+earned+' 灯塔币'+(closeness?' · '+closeness:'')+(awards.length?' · 新徽章 × '+awards.length:'')+' · '+br.label+' '+br.minutes+' 分钟');return
 }
 dialog('summary',log.pom?'番茄完成':results[outcome],won?'lighthouse':'hourglass',
 portrait(reaction)+'<div class="center" id="shiftLine">'+(memoryLine||(won?runMessage(log):outcome==='lost'?'叫了你三次都没听见……是不是累了？先歇一会儿吧。':'先把书合上吧。　下次再一起读。'))+'</div>'+
 taskResult(log)+scores([[clock(secs),'专注时长'],[log.pass+' 次','通过巡查'],['+'+earned,'灯塔币']])+
 (closeness?'<div class="bondReward">'+icon('heart')+closeness+'</div>':'')+collection.reward(awards)+
 '<p class="center">'+(log.pom?'今日番茄 '+todayPoms()+' / '+data.goal+(todayPoms()>=data.goal?' · 目标达成！':' · 继续加油！'):won?'已记录专注时长，本次不计番茄。':(secs?'已保留专注时长。':'')+'本轮未获得灯塔币。')+'</p>',
 cancel('回到书桌')+(won&&br.minutes?btn('rest',br.label+' '+br.minutes+' 分钟','primary',br.minutes+','+(br.long?1:0)+','+(log.pom?1:0)):btn('start','再来一班')))

}
function runMessage(log){return log.hearts===3&&log.pass>0?'每次叫你，你都回应了。谢谢你，开拓者。额外获得 1 枚灯塔币。':'我在今天的日记里写下了这一行。和开拓者一起，又读完了一页。'}
function scores(items){return '<div class="score">'+items.map(([v,t])=>'<div><b>'+v+'</b><span class="meta">'+t+'</span></div>').join('')+'</div>'}
function takeBreak(minutes=data.rest,long=false,cycle=false){
 if(run||!minutes)return;
 const autoNext=!!(cycle&&data.autoFocus&&!isSensor(data.mode)&&data.duration&&todayPoms()<data.goal);
 hide();run={rest:true,long,autoNext,limit:minutes*60,elapsed:0,paused:false,from:Date.now(),hp:3,pass:0,mode:'none',next:0,events:[]};
 render();save();speak(true)
}
function stopDialog(){
 const infinite=!run.limit&&time()>=60;
 dialog('stop',infinite?'完成本次值班？':'提前结束值班？','clock',
 '<p>已专注 <strong>'+span(time())+'</strong>。'+(infinite?'正计时满 1 分钟，可正常结算灯塔币。':'现在收班会保留已专注时长，本轮没有灯塔币。')+'</p>',
 btn('resume','继续值班','secondary')+btn('confirmStop',infinite?'结算收班':'确认结束'))
}


function modePage(){
 const tips={manual:'听到点名后，在 10 秒内点击回应。',smart:vision.bundled?'离线识别人员、手机和姿态。':'识别人、手机和姿态。首次约 29 MB。',camera:'只检测正脸，无需额外下载。',screen:'比较共享画面变化，静止时手动回应。',none:'只计时，不点名。完成仍有基础奖励。'};
 const list=Object.entries(modes).filter(([v])=>!basicBuild||v!=='smart').map(([v,label])=>'<button class="option '+(data.mode===v?'current':'')+'" data-act="setmode" data-value="'+v+'"><span>'+label+'<span class="sub">'+tips[v]+'</span></span><span class="radio"></span></button>').join('');
 dialog('mode','巡查方式','binoculars','<div class="stack">'+list+'</div><p>选中即生效。启动设备前会另行请求授权。</p>'+frequency())
}
function frequency(){
 const [,a,b]=speeds[data.pace];
 return '<h3>巡查频率</h3>'+choices('pace',Object.entries(speeds).map(([v,title])=>[v,title[0]]),data.pace)+'<p>约每 '+a/60+'–'+b/60+' 分钟巡查一次。短班会提前首次巡查，1 分钟班每 6–9 秒点名。</p>'
}
function choices(action,items,active){
 return '<div class="choices">'+items.map(([val,item])=>btn(action,item,'choice '+(val===active?'chosen':''),val)).join('')+'</div>'
}
function custom(){
 dialog('custom','自定义时长','hourglass','<label for="minutes">专注时长（1–180 分钟）</label><div class="row">'+btn('change','− 5','tiny',-5)+'<input type="number" min="1" max="180" step="1" id="minutes" value="'+(data.duration||25)+'">'+btn('change','＋ 5','tiny',5)+'</div><p id="bad" class="error" hidden>请输入 1 至 180 之间的整数。</p><div class="choices">'+btn('length','1 分钟','choice',1)+btn('length','不限时','choice',0)+'</div><p>不限时采用正计时，满 1 分钟后可手动收班。1 分钟会加快巡查节奏。</p>',cancel()+btn('setTime','确定'))
}
function nickClean(s){
 return typeof s==='string'?s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim():''
}
function nickPage(){
 dialog('nickname','搭档昵称','heart','<label for="nick">想怎么称呼流萤？</label><input id="nick" type="text" autocomplete="off" maxlength="16" placeholder="流萤"><p>最多 8 个字，对话和计划提醒都会使用这个名字。留空会恢复默认名字。</p><p class="error" id="nickErr" hidden>昵称最多 8 个字。</p>',btn('resetNick','恢复默认','secondary')+btn('saveNick','保存昵称'));
 const field=$('#nick');field.value=crew.captain.name;field.select();
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.repeat){e.preventDefault();act('saveNick')}}
}
function moreTools(){
 const tile=([a,name,i])=>btn(a,icon(i)+'<span>'+name+'</span>','hubItem');
 const group=(label,items)=>'<section class="hubGroup"><h3>'+label+'</h3><div>'+items.map(tile).join('')+'</div></section>';
 dialog('tools','更多功能','chest',
   group('安排与记录',[['dates','倒数日','wish'],['notes','随手记','pen'],['notebook','学习手账','book'],['journal','航海日志','lighthouse']])+
   group('搭档与收藏',[['stories','特殊剧情','heart'],['memory','搭档记忆','pencil'],['album','成就收藏','flame'],['decor','雾港小铺','chest']])+
   group('书桌与工具',[['coins','灯塔币','coin'],['scene','窗外灯光',sceneryRoom.skyIcon()],['audio','声音提醒','wave'],['stats','专注统计','tomato']])+
   guide.entry(),btn('close','回到书桌'))
}
let prefSection='专注';
function settings(section=prefSection){
 const tabs=['专注','搭档','外观','声音','数据'];
 if(tabs.includes(section))prefSection=section;
 const row=(a,name,value)=>'<div class="row">'+name+btn(a,value,'tiny')+'</div>';
 const toggle=(a,name,on)=>row(a,name,on?'已开启':'已关闭');
 const jump=(a,name,i,hint)=>btn(a,icon(i)+'<span>'+name+'<small>'+hint+'</small></span><b aria-hidden="true">›</b>','prefJump');
 const content={
  '专注':()=>jump('cycle','番茄节奏','tomato','专注时长、长短休息与每日目标')+
   ('wakeLock' in navigator?toggle('awake','计时期间保持亮屏',data.awake):'')+
   '<h3>短休息</h3>'+choices('restTime',[0,5,10,15].map(n=>[n,n?n+' 分钟':'关闭']),data.rest)+
   (run?'<p>本轮结束后可以更改巡查频率。</p>':frequency()),
  '搭档':()=>row('nickname','搭档昵称',escapeHTML(crew.captain.name)+icon('pencil'))+
   jump('memory','记忆与互动','book',data.memory.enabled?'留言、手势与记忆管理':'记忆已暂停')+
   jump('moves','动作预览','heart','查看搭档的各种动作')+
   jump('stories','特殊剧情','lighthouse','阅读或重温雾港晚风'),
  '外观':()=>jump('scene','窗外与灯光',sceneryRoom.skyIcon(),sceneryRoom.label())+
   jump('decor','房间装饰','chest','试摆、购买与收起装饰')+
   row('sizePanel','房间缩放',data.actorSize+'% · 调整')+toggle('motion','场景动效',data.motion),
  '声音':()=>jump('audio','声音与提醒','sound','环境声与提示音')+
   toggle('sound','提示音效',data.sound)+(typeof Notification!=='undefined'?toggle('notifications','后台通知',alertsEnabled()):'')+
   '<p>计时和计划提醒需要保持页面打开。</p>',
  '数据':()=>jump('statsBackup','备份迁移','book','导出或恢复个人进度')+
   jump('storage','本地存储','gear',basicBuild?'离线使用和转发说明':'查看存储和巡查照片')+
   '<p>'+(writeOK?'记录仅保存在此浏览器。移动文件、换设备或清理数据前，请先备份。':'浏览器未开放存档，请手动导出进度。')+'</p>'
 };
 const nav='<div class="prefTabs">'+tabs.map(t=>'<button data-act="prefSection" data-value="'+t+'" aria-pressed="'+(t===prefSection)+'">'+t+'</button>').join('')+'</div>';
 dialog('settings','设置','gear',nav+content[prefSection](),btn('close','完成'));
 box.querySelector('.dialogBtns').insertAdjacentHTML('beforebegin',guide.entry(true));
 if(arguments.length)box.querySelector('.prefTabs [aria-pressed=true]').focus({preventScroll:true});else box.querySelector('.close').focus({preventScroll:true})
}
const labelDay=d=>dayKey(d).slice(5).replace('-','月')+'日 '+pad(d.getHours())+':'+pad(d.getMinutes());
function journal(){
 const recent=data.logs.map((l,i)=>'<div class="entry"><div class="titleline"><button data-act="entry" data-value="'+i+'">'+escapeHTML(l.title)+'</button></div><b>'+clock(l.duration)+'</b><div class="meta row"><span>'+labelDay(new Date(l.at))+' · '+results[l.outcome]+'</span><button class="gold" data-act="entry" data-value="'+i+'">查看详情</button></div></div>').join('');
 dialog('journal','航海日志','book',novel.entry()+notebook.entry()+btn('stats','专注统计与备份','secondary storageBtn')+collection.entry()+scores([[Math.floor(data.total/60)+' 分','累计专注'],[data.wins+' 次','成功收班'],[streak()+' 天','连续值班']])+
 '<h3>'+icon('lighthouse')+rank()+'</h3><p>'+span(data.total)+' 累计值班时长，已完成 '+data.wins+' 班。</p><div class="divider"></div><h3>最近值班</h3>'+(recent||'<p class="block">日志还是空的。结束一次值班后，专注时长和巡查记录会出现在这里。</p>')+(data.logs.length?'<p>此处保留最近 150 班记录，累计时长不受影响。</p>':''),btn('close','回到书桌'))
}
function rank(){
 const tiers=[[0,'见习守灯人'],[30,'码头哨兵'],[120,'航道观察员'],[600,'雾港领航员'],[1800,'灯塔守望者'],[6000,'星海船长']];
 const t=tiers.findIndex(([n])=>n>data.total/60);
 return t<0?tiers.at(-1)[1]:tiers[t-1][1]+'<span class="meta">距下一级 '+Math.ceil(tiers[t][0]-data.total/60)+' 分钟</span>'
}
function entry(i){
 const l=data.logs[i];
 dialog('entry',results[l.outcome],'book','<h3 class="titleline">'+escapeHTML(l.title)+'</h3><p>'+labelDay(new Date(l.at))+(l.crew==='captain'?' · '+escapeHTML(crew.captain.name):'')+' · '+modes[l.mode]+'</p>'+scores([[clock(l.duration),'专注时长'],[l.hearts+' / 3','剩余爱心'],['+'+l.earned,'灯塔币']])+
 '<h3>巡查记录</h3>'+(l.events.map(e=>eventLine(e,i)).join('')||'<p>本轮没有巡查。</p>'),btn('journal','返回日志'))
}
function wallet(){
 const claimed=data.day===dayKey();
 dialog('wallet','灯塔币','coin',
  '<div class="row block"><span class="titleline">'+icon('coin')+'<span class="gold">'+data.coins+' 枚</span></span>'+
  (claimed?'<span class="meta">今日补给已领</span>':btn('daily','领取今日补给 +3','tiny'))+'</div>'+
  roomDecor.entry()+
  (data.sharedTreats?'<p>你和'+escapeHTML(crew.captain.name)+'已经分享了 '+data.sharedTreats+' 份点心。</p>':'')+
  '<p>完成一次专注获得 1 枚灯塔币，每满 5 分钟再得 1 枚。满心通过巡查还会额外获得 1 枚。</p>',
  btn('close','回到书桌','secondary')+btn('snacks','去选点心'))
}
function duration(n){data.duration=n;save();render();hide()}
function act(action,v){
 if(waiting&&action!=='reply'&&action!=='cutDuringCheck'&&!(stage==='sample'&&['pause','stop','mode','disconnect','noPictures','close','sound','quiet','focusToggle'].includes(action)))return;
 if(action!=='sound')effect();

 if(novel.action(action,v)||notebook.action(action,v))return;
 if(action.startsWith('plan')&&planner.action(action,v))return;
 if(action.startsWith('date')&&bigDates.action(action,v))return;
 if(action.startsWith('task')&&taskList.action(action,v))return;
 if(action.startsWith('stats')&&focusStats.action(action,v))return;
 if(action.startsWith('memory')||action==='gesture'){memories.action(action,v);return}
 if(roomDecor.action(action,v)||collection.action(action,v)||postcardBook.action(action,v))return;
 if(pomAction(action,v))return;
 switch(action){
 case 'close':hide();break;
 case 'help':case 'keys':case 'lives':guide.open(action);break;
 case 'settings':settings();break;
 case 'tools':moreTools();break;
 case 'about':aboutWork.open();break;
 case 'aboutLicenses':aboutWork.licenses();break;
 case 'prefSection':settings(v);break;
 case 'sizePanel':hide();openSize();break;case 'nickname':nickPage();break;
 case 'resetNick':case 'saveNick':{
   const value=action==='resetNick'?'':nickClean($('#nick').value);
   if([...value].length>8){$('#nickErr').hidden=false;break}
   data.nicknameExplicit=!!value;data.nickname=value||defaultNickname;save();render();settings();break
 }
 case 'sound':data.sound=!data.sound;effect();save();render();if(page==='settings')settings();else if(page==='audio')audioPage();break;
 case 'moves':showMoves(v||'stretch');break;case 'motion':data.motion=!data.motion;render();save();settings();break;
 case 'restTime':data.rest=+v;if(!data.rest)data.autoRest=data.autoFocus=false;save();render();settings();break;
 case 'job':if(!run||run.rest)taskList.open();break;
 
 case 'custom':if(!run)custom();break;
 case 'length':if(!run)duration(+v);break;
 case 'change':$('#minutes').value=Math.min(180,Math.max(1,(+$('#minutes').value||0)+(+v)));break;
 case 'setTime':{
 const n=Number($('#minutes').value);if(!Number.isInteger(n)||n<1||n>180){$('#bad').hidden=false;break}
 duration(n);break;
 }
 case 'demo':if(!run){hide();startDemo()}break;
 case 'mode':if(!run)modePage();else if(isSensor(run.mode))dialog('disconnect','设备巡查','binoculars',(saveMiss?'<p>本次授权已开启漏答照片。关闭留图后，AI 巡查仍可继续。</p>'+btn('noPictures','仅关闭漏答留图','tiny'):'')+'<p>选择「停止读取」将关闭设备，本轮剩余时间改为随机点名。</p>',cancel()+btn('disconnect','停止读取'));break;
 case 'noPictures':saveMiss=false;if(pendingAI)pendingAI.photo=null;hide();render();toast('已关闭漏答留图。');break;
 case 'disconnect':if(stage==='sample'){waiting=false;stage='';run.next=0}manualInstead();hide();render();save();speak();break;
 case 'setmode':if(!run){data.mode=v;render();save();hide()}break;
 case 'pace':if(!run){data.pace=v;save();page==='mode'?modePage():settings()}break;
 case 'chat':if(!memories.followUp()){chat++;speak(true)}break;
 case 'bond':bond.open();break;
 case 'letter':bond.letter(+v);break;
 case 'pat':companion.pat();break;
 case 'snacks':companion.menu();break;
 case 'pickSnack':companion.pick(v);break;
 case 'feed':companion.feed(v);break;
 case 'coins':wallet();break;
 case 'daily':if(data.day!==dayKey()){data.day=dayKey();data.coins+=3;save();status();if(page==='snacks')companion.refresh();else wallet();effect('win')}break;
 case 'journal':journal();break;
 case 'entry':entry(+v);break;
 case 'start':case 'again':case 'resume':requestStart();break;
 case 'allow':allow();break;
 case 'begin':begin();break;
 case 'fallback':manualInstead();begin();break;
 default:watchAction(action,v);break;
 case 'pause':if(run?.paused)requestStart();else pause();break;
 case 'stop':pause();stopDialog();break;
 case 'confirmStop':finish(!run.limit&&time()>=60?'win':'quit');break;
 case 'mini':openMini();break;
 case 'rest':{const [mins,long,cycle]=v.split(',').map(Number);takeBreak(mins,!!long,!!cycle);break}
 case 'home':closeMini();run=null;render();save();speak();break;
 case 'cutDuringCheck':
 if(page==='check'&&isSensor(run?.mode)){
   manualInstead();save();render();
   $('[data-act=cutDuringCheck]')?.remove();
   $('#modal .content p').textContent='设备已关闭，本轮改用点名。请在倒计时内回应。';
   $('[data-act=reply]').focus()
 }break;
 case 'reply':if(page==='check'){const ok=Date.now()<deadline;resolve(ok,ok?'手动回应':'点名未回应')}break;
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)act(b.dataset.act,b.dataset.value)});
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.repeat)return;
 if(e.code==='Space'&&page==='check'){e.preventDefault();act('reply')}
 if(!e.defaultPrevented&&page==='custom'&&e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();act('setTime')}
});
if(stored?.run){
 run=stored.run;if(basicBuild&&run.mode==='smart')run.mode='manual';run.paused=!run.rest;run.from=Date.now();render();speak();
 toast(run.rest?'已恢复休息计时':'上次值班已暂停，点击继续即可恢复。')
}else{
 speak();
 if(!writeOK)toast('浏览器无法存档，本次进度只保留到关闭页面。');
}



function miniVisible(){
 try{return !!(mini&&!mini.closed&&!mini.document.hidden&&mini.document.getElementById('portTimer'))}
 catch{return false}
}
function closeMini(){
 try{if(mini&&!mini.closed)mini.close()}catch{}
 mini=null;lastMini='';$('#mini').title='打开计时小窗'
}
async function openMini(){
 if(openingMini||!run)return;
 if(mini&&!mini.closed){closeMini();return}
 const current=run;
 openingMini=true;
 try{
 const popup=window.documentPictureInPicture?
 await window.documentPictureInPicture.requestWindow({width:306,height:150}):
 window.open('','_blank','popup=yes,width=310,height=165');
 if(!popup)throw Error();
 if(run!==current){popup.close();return}
 mini=popup;
 const doc=popup.document;
 doc.title='雾港守灯人';doc.documentElement.lang='zh-CN';
 const style=doc.createElement('style');
 style.textContent='*{box-sizing:border-box}body{margin:0;padding:10px;background:#fff9ef;color:#4a556c;font:16px system-ui;display:grid;grid-template-columns:32% auto;align-items:center;gap:5px 12px;height:100vh;overflow:hidden}section{display:grid;gap:3px;text-align:center;align-items:center}img{width:100%;max-height:81vh;object-fit:contain;image-rendering:auto}strong{font:bold min(10.4vw,26vh) system-ui}button{font:600 1em system-ui;background:#a4e6d9;border:none;border-radius:18px;border-bottom:3px solid #66adab;color:#111c38;padding:5px 10px;cursor:pointer}button[disabled]{visibility:hidden;height:0;padding:0;border:none}p{margin:0;font-size:14px}body.alert{background:#ffe6e4}body.alert button{background:#ffc5ce}';
 style.textContent+=Array.from(document.styleSheets[0].cssRules).map(r=>r.cssText).filter(t=>/actor|frame|lids|@keyframes xi/.test(t)).join('').replaceAll('url("assets/poses.png")','url("'+new URL('assets/poses.png',location.href)+'")');
 style.textContent=style.textContent.replaceAll('url("assets/blink.png")','url("'+new URL('assets/blink.png',location.href)+'")');
 if(typeof sprites!=='undefined')doc.body.style.setProperty('--bg-blink','url('+sprites.blink+')');
 style.textContent=style.textContent.replaceAll('url("assets/cat.png")','url("'+new URL('assets/cat.png',location.href)+'")');
 if(typeof sprites!=='undefined')doc.body.style.setProperty('--bg-cat','url('+sprites.cat+')');
 doc.head.append(style);if(typeof sprites!=='undefined')doc.body.style.setProperty('--bg-poses','url('+sprites.poses+')');
 doc.body.innerHTML='<img alt=""><section><p></p><strong id="portTimer"></strong><button type="button" disabled>我在专注</button></section>';
 doc.querySelector('button').onclick=()=>{if(waiting&&page==='check')act('reply')};
 doc.onkeydown=e=>{if(!e.repeat&&e.code==='Space'&&waiting&&page==='check'){e.preventDefault();act('reply')}};
 popup.addEventListener('pagehide',()=>{if(mini===popup){mini=null;lastMini='';$('#mini').title='打开计时小窗'}},{once:true});
 $('#mini').title='关闭计时小窗';lastMini='';updateMini()
 }catch{toast('小窗未能打开，请在桌面浏览器中允许弹窗后重试。')}
 finally{openingMini=false}
}
function updateMini(){
 if(!mini||mini.closed||!run)return;
 try{
 const doc=mini.document,timer=doc.getElementById('portTimer');
 if(!timer){mini=null;return}
 const alert=waiting&&page==='check',left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
 const title=alert?'请在 '+left+' 秒内回应':run.paused?'已暂停':run.rest?'港湾小憩':'专注中 · '+run.hp+' 颗心';
 const val=$('#digits').getAttribute('aria-label'),str=val+title+data.crew+$('.buddy .actor').dataset.pose+data.motion+$(".buddy .actor").dataset.cat;
 if(str===lastMini)return;
 lastMini=str;
 doc.body.classList.toggle('alert',alert);doc.querySelector('button').disabled=!alert;
 const actor=$('.buddy .actor');
 if(doc.body.dataset.crew!==data.crew){
 const copy=actor.cloneNode(true);copy.querySelector('img').src=actor.querySelector('img').src;doc.body.firstElementChild.replaceWith(copy);doc.body.dataset.crew=data.crew
 }
 const small=doc.body.firstElementChild,oldCat=small.dataset.cat,oldPose=small.dataset.pose;
 if(actor.dataset.cat)doc.body.firstElementChild.dataset.cat=actor.dataset.cat;else delete doc.body.firstElementChild.dataset.cat;doc.body.firstElementChild.dataset.pose=actor.dataset.pose||'';
 if(data.crew==='captain'&&!!oldCat!==!!actor.dataset.cat)transformXi(small,oldCat||oldPose);
 doc.body.classList.toggle('still',!data.motion);
 doc.querySelector('button').textContent=pendingAI?.phone?'我放下了':'我在专注';
 doc.querySelector('p').textContent=title;
 timer.textContent=val
 }catch{mini=null}
}




document.getElementById('fileTip')?.remove();
