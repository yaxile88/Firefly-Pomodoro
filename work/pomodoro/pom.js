'use strict';
const basicBuild=!!window.liteEdition;
const defaultNickname='流萤';
const pomDefaults=()=>({actorSize:100,nickname:defaultNickname,nicknameExplicit:false,goal:8,interval:4,rounds:0,poms:{},longRest:15,autoRest:false,autoFocus:false,notes:'',volume:38,noise:'off',light:'auto',weather:'clear',quiet:false,awake:false,taskId:'',tasks:[],dates:[],plans:[],planId:''});
// The desk is the only active setup. Preserve earned items from earlier saves.
function useStudy(d){
 if(d.scene!=='room')d.actorSize=100;
 d.crew='captain';d.scene='room';
 // Old saves used the literal name even if the player never opened the editor.
 if(d.nickname==='小汐'&&d.nicknameExplicit!==true)d.nickname=defaultNickname;
 if(!Number.isSafeInteger(d.sharedTreats)||d.sharedTreats<0)d.sharedTreats=0;
 d.actorSize=Math.min(125,Math.max(100,Math.round((Number(d.actorSize)||100)/5)*5));
 d.unlocked=[...new Set([...(Array.isArray(d.unlocked)?d.unlocked:[]),'captain','room'])];
 return d
}
function syncPrefs(){
 useStudy(data);
 if(!sceneryRoom.lights.includes(data.light))data.light='auto';
 if(!sceneryRoom.skies.includes(data.weather))data.weather='clear';
 data.bond=bond.normalize(data.bond);
 data.nickname=[...nickClean(data.nickname)].slice(0,8).join("")||defaultNickname;
 if(basicBuild&&data.mode==='smart')data.mode='manual';
 if(typeof taskList!=='undefined')taskList.normalize(data);
 planner.normalize(data);bigDates.normalize(data);
 data.memory=memories.normalize(data.memory,data);
 if(!data.poms||typeof data.poms!=='object')data.poms={};
 data.album=collection.normalize(data.album,data);
 data.decor=roomDecor.normalize(data.decor,data);
 data.stories=novel.normalize(data.stories);
 data.booklet=notebook.normalize(data.booklet);
 if(!data.rest)data.autoRest=false;
 if(!data.autoRest)data.autoFocus=false;
}
function todayPoms(){return data.poms[dayKey()]||0}
function nextRest(rounds=data.rounds+1){
 const long=rounds>0&&rounds%data.interval===0;
 return {long,minutes:data.rest?(long?data.longRest:data.rest):0,label:long?'长休':'短休'}
}
function renderPom(){
 document.body.classList.toggle('quiet',!!data.quiet);
 sceneryRoom.sync();
 fitActor();
 roomDecor.paint();
 planner.refresh();
 const rest=run?.rest,free=run?!run.limit:!data.duration;
 document.body.classList.toggle('resting',!!rest);
 document.body.classList.toggle('ticking',!!run&&!run.paused);
 const n=data.rounds%data.interval;
 const r=nextRest();
 $('#pomDots').innerHTML=Array.from({length:data.interval},(_,i)=>'<i data-icon="tomato" class="'+(i<n?'ripe':i===n&&!rest&&!free?'growing':'seed')+'">'+icons.tomato+'</i>').join('');
 $('#pomPhase').textContent=run?.demo?'体验模式':rest?(run.long?'长休息':'短休息'):free?'正计时':'第 '+(n+1)+' / '+data.interval+' 轮';
 $('#pomHint').textContent=run?.demo?'不计番茄':rest?'下轮 '+(data.duration?data.duration+' 分钟':'正计时'):free?'番茄设置':!r.minutes?'休息已关':r.label+' '+r.minutes+' 分钟';
 $('#pomRow').title=rest?'查看番茄设置':'设置番茄循环或立刻休息';
 $('#pomRow').setAttribute('aria-label',$('#pomPhase').textContent+'，'+$('#pomHint').textContent+'，番茄设置');
 $('#quietBtn').innerHTML=icon(data.quiet?'shrink':'expand');
 $('#quietBtn').title=(data.quiet?'退出沉浸模式':'沉浸模式')+' · F';
 $('#quietBtn').setAttribute('aria-label',$('#quietBtn').title);
 $('#noteBtn').classList.toggle('written',!!data.notes.trim());
 $('#sound').title='音效与环境声';$('#sound').setAttribute('aria-label',$('#sound').title);
 $('#job').title=run&&!rest?(data.task||'本轮专注'):'选择或编辑任务清单';
 
 $('#hearts').hidden=!!rest;
 updateAmbient();syncWake();
}
function updatePomStats(){
 $('#pomCount').textContent=todayPoms()+' / '+data.goal;
 $('#pomCount').parentElement.classList.toggle('goalDone',todayPoms()>=data.goal);
}
function pomField(id,label,val,min,max,unit){
 return '<label class="pomField"><span>'+label+'</span><span><input inputmode="numeric" type="number" id="'+id+'" min="'+min+'" max="'+max+'" step="1" required value="'+val+'"><small>'+unit+'</small></span></label>'
}
function pomCheck(id,label,on){
 return '<label class="pomCheck">'+label+'<input type="checkbox" role="switch" id="'+id+'" '+(on?'checked':'')+'></label>'
}
function cyclePage(){
 const d=data;
 const fields=pomField('pFocus','专注时长',d.duration,0,180,'分钟')+pomField('pGoal','每日目标',d.goal,1,24,'个')+
 pomField('pShort','短休息',d.rest,0,60,'分钟')+pomField('pLong','长休息',d.longRest,1,90,'分钟')+
 pomField('pEvery','每几轮长休',d.interval,2,8,'轮');
 dialog('cycle','番茄节奏','tomato',
 '<div class="recipes">'+[['classic','经典 25 / 5'],['deep','深度 50 / 10'],['light','轻快 15 / 3']].map(([v,t])=>btn('recipe',t,'choice',v)).join('')+'</div>'+
 '<div class="pomGrid">'+fields+'</div><p class="pomSmall">专注填 0 为正计时，短休填 0 关闭休息。'+(run?'当前计时长度不变。':'')+'</p>'+
 pomCheck('pRest','专注结束自动休息',d.autoRest)+pomCheck('pNext','休息结束自动专注',d.autoFocus)+
 '<p class="pomSmall" id="autoInfo"></p><p id="cycleError" role="alert" class="error" hidden></p>'+
 (!run?'<div class="choices">'+btn('breakNow','立即短休','choice','short')+btn('breakNow','立即长休','choice','long')+'</div>':''),
 cancel()+btn('saveCycle','保存节奏'));
 const refresh=()=>{
  const off=!+$('#pShort').value||!+$('#pFocus').value;
  $('#pRest').disabled=off;
  $('#pNext').disabled=off||!$('#pRest').checked;
  $('#autoInfo').textContent=off?'正计时或关闭休息时不自动循环。':isSensor(data.mode)?'设备巡查每轮都需重新授权。':'自动专注需开启自动休息。到达每日目标或页面在后台时，等你确认再开始。';
 };
 box.querySelector('.content').oninput=refresh;refresh();
}
function commitCycle(startBreak){
 const pairs={pFocus:'duration',pGoal:'goal',pShort:'rest',pLong:'longRest',pEvery:'interval'},values={};
 for(const [id,key] of Object.entries(pairs)){
  const input=$('#'+id);
  if(!input.validity.valid||!Number.isInteger(input.valueAsNumber)){
   $('#cycleError').hidden=false;$('#cycleError').textContent='请为「'+input.parentElement.previousElementSibling.textContent+'」填写 '+input.min+' 到 '+input.max+' 之间的整数。';input.focus();return
  }
  values[key]=input.valueAsNumber;
 }
 if(startBreak==='short'&&!values.rest){$('#cycleError').hidden=false;$('#cycleError').textContent='先设置短休息的分钟数。';return}
 Object.assign(data,values);
 data.autoRest=!$('#pRest').disabled&&$('#pRest').checked;data.autoFocus=!!(data.autoRest&&$('#pNext').checked);
 if(run?.rest&&(!data.autoFocus||!data.duration||todayPoms()>=data.goal))run.autoNext=false;
 save();hide();render();
 if(startBreak&&!run)takeBreak(startBreak==='long'?data.longRest:data.rest,startBreak==='long',false);
 else toast('番茄节奏已保存')
}
function rememberPom(log){
 log.pom=!!(log.outcome==='win'&&run.limit&&!run.demo);
 if(!log.pom)return;
 log.taskId=data.taskId;
 const day=dayKey(new Date(log.at));data.poms[day]=(data.poms[day]||0)+1;data.rounds++;
 taskList.credit(log);
}
function pomBreakReady(){
 const r=nextRest(data.rounds);
 return data.rest?r:{label:'休息',minutes:0,long:false}
}
function notesPage(){
 dialog('notes','随手记','pen',
 '<p>先把想到的事放这里，继续眼前的任务。</p><textarea id="thoughts" aria-label="随手记" maxlength="4000" rows="8" placeholder="比如，下班前记得回邮件…"></textarea><div class="row meta"><span id="noteSave"></span><span id="noteCount"></span></div>',btn('noteDownload','导出 TXT','secondary')+btn('close','完成'));
 const t=$('#thoughts');t.value=data.notes;
 function message(){ $('#noteSave').textContent=writeOK?'自动保存在此浏览器':'仅本次有效，建议导出';$('#noteCount').textContent=t.value.length+' / 4000' }
 t.oninput=()=>{data.notes=t.value;save();message();$('#noteBtn').classList.toggle('written',!!data.notes.trim())};message();t.focus();t.selectionStart=t.selectionEnd=t.value.length
}
function saveNotes(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',data.notes],{type:'text/plain;charset=utf-8'}));a.download='雾港随手记-'+dayKey()+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
// Count only active segments and split them on actual local midnights, even with pauses.
function dailySlices(seconds,at,prior={}){
 const parts={...prior};let left=Math.max(0,seconds);
 while(left>0){
  const day=new Date(at-1),key=dayKey(day);
  day.setHours(0,0,0,0);
  const chunk=Math.min(left,Math.max(1,Math.ceil((at-day.getTime())/1000)));
  parts[key]=(parts[key]||0)+chunk;left-=chunk;at=day.getTime()
 }
 return parts
}
function sessionDays(){
 if(!run||run.rest)return {};
 const base=run.buckets||{},remaining=time()-Object.values(base).reduce((sum,n)=>sum+n,0);
 const over=run.limit?Math.max(0,elapsed()-run.limit*1000):0;
 return dailySlices(remaining,Date.now()-over,base)
}
function recordSession(){
 const slices=sessionDays();
 for(const [day,n] of Object.entries(slices))data.days[day]=(data.days[day]||0)+n;
 return slices
}
function liteStorage(){
 dialog('local','离线转发版','lighthouse','<p>当前 HTML 包含计时器、场景和角色，保存文件后用系统浏览器打开即可。轻量摄像头只检测正脸，手机识别请使用 AI 版。</p><p>转发原文件不会附带你的任务、日志或随手记。换设备、改名或清理浏览器前，请先导出备份。</p><p>本机文字存档约 '+Math.ceil(new Blob([JSON.stringify({data,run})]).size/1024)+' KB。'+(writeOK?'':'当前无法持久保存。')+'</p>',btn('settings','返回设置','secondary')+btn('statsBackup','备份与迁移'))
}
function toggleQuiet(){
 if(page==='scene')hide();
 $('#sizeBar').hidden=true;
 data.quiet=!data.quiet;save();render();
 $(data.quiet?'#immersion [data-act=focusToggle]':'#quietBtn').focus({preventScroll:true})
}
function pomAction(a,v){
 switch(a){
  case 'scene':sceneryRoom.open();break;
  case 'light':case 'weather':case 'weatherSound':sceneryRoom.change(a,v);break;
  case 'focusToggle':if(run&&!run.rest&&!run.paused)pause();else requestStart();break;
  case 'notifications':alertSettings();break;
  case 'markNow':markNow(v);break;
  case 'cycle':cyclePage();break;
  case 'saveCycle':commitCycle();break;
  case 'breakNow':commitCycle(v);break;
  case 'recipe':{
   const [f,s,l,i]={classic:[25,5,15,4],deep:[50,10,20,3],light:[15,3,10,4]}[v];
   $('#pFocus').value=f;$('#pShort').value=s;$('#pLong').value=l;$('#pEvery').value=i;$('#pFocus').dispatchEvent(new Event('input',{bubbles:true}));break
  }
  case 'notes':notesPage();break;
  case 'noteDownload':saveNotes();break;
  case 'quiet':toggleQuiet();break;
  case 'audio':audioPage();break;
  case 'noise':data.noise=v;save();audioPage();break;
  case 'awake':data.awake=!data.awake;save();syncWake();settings();break;
  case 'storage':if(basicBuild)liteStorage();else return false;break;
  case 'extend':if(run?.rest){run.ready=false;run.limit+=300;render();save();toast('休息延长了 5 分钟')}break;
  default:return false
 }
 return true
}

let wakeHandle=null,wakeBusy=false,wakeWarned=false;
function needsWake(){return data.awake&&run&&!run.paused&&!document.hidden}
async function syncWake(){
 if(!needsWake()){
  if(wakeHandle){wakeHandle.release().catch(()=>{});wakeHandle=null}
  return
 }
 if(wakeHandle||wakeBusy||!navigator.wakeLock)return;
 wakeBusy=true;
 try{
  const handle=await navigator.wakeLock.request('screen');
  if(!needsWake()){await handle.release();return}
  wakeHandle=handle;
  handle.addEventListener('release',()=>{if(wakeHandle===handle)wakeHandle=null})
 }catch{if(!wakeWarned){toast('浏览器未允许保持亮屏，计时仍会继续。');wakeWarned=true}}
 finally{wakeBusy=false}
}
document.addEventListener('visibilitychange',syncWake);
let ambient=null,previewing=false;
function audioPage(){
 dialog('audio','声音与提醒','sound',
 '<div class="row">计时和巡查提示音'+btn('sound',data.sound?'已开启':'已关闭','tiny')+'</div>'+
 '<div class="row"><h3>专注环境声</h3><span id="noiseVal" class="meta">'+data.volume+'%</span></div>'+
 '<div class="noisePicks">'+[['off','安静','mute'],['sea','海浪','wave'],['rain','细雨','rain'],['brown','棕噪声','sound'],['weather','跟随天气 · '+sceneryRoom.soundLabel(),sceneryRoom.skyIcon()]].map(([v,s,i])=>btn('noise',icon(i)+s,'choice '+(v===data.noise?'chosen':''),v)).join('')+'</div>'+
 '<input id="noiseLevel" aria-label="环境声音量" type="range" min="0" max="100" value="'+data.volume+'">'+
 '<p>在这里试听。环境声仅在专注时播放，暂停或休息时淡出。计时提示音单独控制。</p>',
 btn('settings','更多设置','secondary')+btn('close','完成'));
 previewing=true;updateAmbient();
 $('#noiseLevel').oninput=e=>{data.volume=+e.target.value;$('#noiseVal').textContent=data.volume+'%';updateAmbient();save()}
}
function stopAmbient(){
 if(!ambient)return;
 const a=ambient;ambient=null;
 const t=a.ac.currentTime;
 a.main.gain.setTargetAtTime(0,t,.055);
 a.src.stop(t+.35);a.swell?.stop(t+.35);
 a.src.onended=()=>{a.main.disconnect();a.src.disconnect();a.swell?.disconnect()}
}
function updateAmbient(){
 const kind=data.noise==='weather'?sceneryRoom.soundKind():data.noise;
 if(kind==='off'||!(previewing||(run&&!run.rest&&!run.paused))){stopAmbient();return}
 if(ambient?.kind===kind){ambient.main.gain.setTargetAtTime(data.volume/100,ambient.ac.currentTime,.04);return}
 stopAmbient();
 try{
  const ac=soundContext??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{});
  const src=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate);
  const samples=buf.getChannelData(0);let prev=0;
  for(let i=0;i<samples.length;i++){
   const white=2*Math.random()-1;
   prev=(prev+.025*white)/1.019;
   samples[i]=kind==='brown'?prev:kind==='rain'?white*.11:kind==='wind'?white*.17+prev*.48:white*.39
  }
  src.buffer=buf;src.loop=true;
  const low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=kind==='rain'?4700:kind==='sea'?850:kind==='wind'?640:460;low.Q.value=.15;
  const amp=ac.createGain(),main=ac.createGain();let swell;
  amp.gain.value=kind==='sea'?.5:kind==='wind'?.64:1;
  if(kind==='sea'||kind==='wind'){
   swell=ac.createOscillator();swell.frequency.value=kind==='wind'?.076:.117;
   const depth=ac.createGain();depth.gain.value=kind==='wind'?.22:.36;
   swell.connect(depth).connect(amp.gain);swell.start()
  }
  src.connect(low).connect(amp).connect(main).connect(ac.destination);
  main.gain.value=0;main.gain.setTargetAtTime(data.volume/100,ac.currentTime,.12);src.start();ambient={ac,kind,src,swell,main}
 }catch{if(previewing)$('#noiseVal').textContent='此浏览器不支持音频'}
}
function endPreview(){if(previewing){previewing=false;updateAmbient()}}
window.addEventListener('pagehide',()=>{previewing=false;stopAmbient()});
function keyboardPom(e){
 if(e.isComposing||e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]')||dlg.open)return;
 if(e.code==='Space'&&(e.target.tagName!=='BUTTON'||e.target.id==='quietBtn')&&!run?.rest){e.preventDefault();act(run?'pause':'start');return}
 const a=guide.shortcut(e.code);
 if(a){e.preventDefault();act(a)}
}
document.addEventListener('keydown',keyboardPom);


// Notifications are device-specific, opt-in, and never included in exported progress.
let alertOn=false,alertCard=null;
try{alertOn=localStorage.getItem('fogHarbor.notify')==='on'}catch{}
function alertsEnabled(){return alertOn&&typeof Notification!=='undefined'&&Notification.permission==='granted'}
async function alertSettings(){
 const before=dialogToken;
 let msg='';
 try{
  if(alertsEnabled()){alertOn=false;alertCard?.close()}
  else{
   const permission=await Notification.requestPermission();
   alertOn=permission==='granted';
   if(!alertOn)msg='通知未获许可。仍会使用页内提示和已开启的音效。';
  }
  try{localStorage.setItem('fogHarbor.notify',alertOn?'on':'off')}catch{}
 }catch{alertOn=false;msg='此浏览器无法发送本地通知。仍可使用页内提示和音效。'}
 if(before!==dialogToken||page!=='settings')return;
 settings();
 if(msg){const p=document.createElement('p');p.textContent=msg;p.className='meta';box.querySelector('[data-act=notifications]').parentElement.after(p)}
}
function harborNotify(body){
  if(!document.hidden||!alertsEnabled())return;
 try{
  const n=alertCard=new Notification('雾港番茄钟',{body,tag:'fogharbor',silent:true});
  n.onclick=()=>{window.focus();n.close()};
  setTimeout(()=>n.close(),60000)
 }catch{}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)alertCard?.close()});
function taskResult(log){
 const t=data.tasks.find(t=>t.id===log.taskId);
 if(!log.pom||!t)return '';
 return '<div class="doneRow"><span>'+escapeHTML(t.title)+'<small>已完成 '+t.count+' / '+t.estimate+' 个番茄</small></span>'+btn('markNow','完成任务','tiny',t.id)+'</div>'
}
function markNow(id){
 if(run||page!=='summary')return;
 const item=data.tasks.find(t=>t.id===id);
 if(!item)return;
 item.done=!item.done;
 notebook.mark(item);
 data.taskId=item.done?'':item.id;data.task=item.done?'':item.title;
 const b=box.querySelector('[data-act=markNow]');
 b.textContent=item.done?'撤销完成':'完成任务';
 b.parentElement.classList.toggle('isDone',item.done);
 const slot=data.plans.find(p=>p.id===data.logs[0]?.planId&&p.taskId===id);
 if(slot){slot.done=item.done;data.planId=item.done?'':slot.id}
 save();render()
}

function fitActor(){
 document.body.style.setProperty('--studyZoom',data.actorSize/100);
 $('#sizeRange').value=data.actorSize;
 $('#sizeNum').textContent=data.actorSize+'%';
 document.dispatchEvent(new Event('studyzoom'));
}
function resizeActor(n){
 data.actorSize=Math.max(100,Math.min(125,Math.round(n/5)*5));fitActor();save()
}
function openSize(){
 $('#sizeBar').hidden=false;fitActor();$('#sizeRange').focus({preventScroll:true})
}
document.getElementById('sizeRange').oninput=e=>resizeActor(+e.target.value);
document.getElementById('normalSize').onclick=()=>resizeActor(100);
document.getElementById('sizeDone').onclick=()=>$('#sizeBar').hidden=true;
document.querySelector('.guide').addEventListener('wheel',e=>{
 if(!e.target.closest('.buddy,.treatSpot'))return;
 if(e.ctrlKey||!e.deltaY)return;
 e.preventDefault();resizeActor(data.actorSize-Math.sign(e.deltaY)*5)
},{passive:false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#sizeBar').hidden=true});
