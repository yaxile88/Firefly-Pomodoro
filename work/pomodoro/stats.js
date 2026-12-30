// Settled history stays separate from the active timer and picture storage.
const focusStats=(()=>{
 'use strict';
 const format='fog-harbor-progress',maxBytes=8*1024*1024;
 const weekdays=['日','一','二','三','四','五','六'];
 const sum=(rows,field)=>rows.reduce((n,row)=>n+row[field],0);
 const tomato='<svg aria-hidden="true" viewBox="0 0 30 30" width="20" height="20"><path d="M15 8 C3 4 -2 20 10 25 Q15 27 20 25 C32 20 27 4 15 8Z" fill="#ff9989" stroke="#bd7266" stroke-width="1.5"/><path d="M15 9 Q14 4 18 3 M15 8 Q10 5 7 9 Q11 9 12 12 L15 10 L19 12 L18 10 L23 9 Q19 6 15 8" fill="#75c5a6" stroke="#4f8a7c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 16q0-2 2-3" stroke="#fff3da" stroke-linecap="round" stroke-width="2.4"/></svg>';
 const compact=s=>s>=3600?Math.floor(s/3600)+'时'+(s%3600>=60?Math.floor(s/60)%60+'分':''):s>=60?Math.floor(s/60)+'分':s?s+'秒':'0分';
 const dateText=d=>(d.getMonth()+1)+'月'+d.getDate()+'日';
 function week(){
   const now=new Date();
   now.setHours(12,0,0,0);
   return Array.from({length:7},(_,i)=>{
     const d=new Date(now);d.setDate(d.getDate()+i-6);
     const key=dayKey(d);
     return {day:d,key,seconds:data.days[key]||0,poms:data.poms?.[key]||0};
   });
 }
 function chart(rows){
   const peak=Math.max(...rows.map(row=>row.seconds),1);
   return '<section class="phTrend"><div class="phHead"><h3>近 7 天</h3><span>专注时长 · 分钟</span></div>'+
     '<div class="phBars" role="group" aria-label="按天查看专注记录">'+rows.map(({day,seconds,poms},i)=>{
       const label=dateText(day)+'，专注 '+span(seconds)+'，完成 '+poms+' 个番茄';
       const height=seconds?Math.max(6,Math.round(seconds/peak*100)):0;
       return '<button type="button" data-act="statsDay" data-value="'+i+'" aria-pressed="'+(i===6)+'" aria-label="'+label+'" title="'+label+'"><span>'+
       (seconds&&seconds<60?'&lt;1':Math.floor(seconds/60))+'</span><span class="phColumn"><span style="height:'+height+'%"></span></span><span>'+(i===6?'今天':'周'+weekdays[day.getDay()])+'</span></button>';
     }).join('')+'</div><div class="phDay" aria-live="polite"></div></section>';
 }
 function selectDay(i){
   const row=week()[i];
   if(!row||page!=='stats')return;
   box.querySelectorAll('.phBars button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   box.querySelector('.phDay').textContent=dateText(row.day)+' · '+(row.seconds?'专注 '+span(row.seconds)+' · '+row.poms+' 个番茄':'暂无专注记录');
 }
 function byTask(period){
   const w=week(),monday=6-(w[6].day.getDay()+6)%7;
   const cutoff=period==='today'?w[6].key:period==='week'?w[monday].key:'';
   const totals=new Map();
   for(const log of data.logs){
     const key=dayKey(new Date(log.at));
     if(key<cutoff||key>w[6].key||!log.duration)continue;
     totals.set(log.title,(totals.get(log.title)||0)+log.duration);
   }
   const rows=Array.from(totals,([title,duration])=>({title,duration})).sort((a,b)=>b.duration-a.duration);
   const total=sum(rows,'duration');
   const items=rows.map(({title,duration})=>{
     const share=Math.round(duration/total*100);
     return '<div class="phTask"><div><span>'+escapeHTML(title)+'</span><span>'+compact(duration)+'</span></div><div aria-hidden="true"><span style="width:'+Math.max(1,share)+'%"></span></div></div>';
   });
   const content=items.length?items.slice(0,3).join('')+
     (items.length>3?'<details><summary>其余 '+(items.length-3)+' 项</summary>'+items.slice(3).join('')+'</details>':'')+
     '<p>按日志结束日和任务名称汇总，最多统计最近 150 次。</p>':
     '<p class="phEmpty">'+(data.logs.length?'这段时间还没有收班记录。':'完成一次专注，就能看到时间都花在哪里。')+'</p>';
   box.querySelectorAll('.phTabs button').forEach(b=>b.setAttribute('aria-pressed',String(period===b.dataset.value)));
   box.querySelector('.phTasks').innerHTML=content;
 }
 function open(){
   const rows=week(),today=rows[6],goal=data.goal||4;
   const current=rows.slice(-((today.day.getDay()+6)%7+1));
   const weekTime=sum(current,'seconds'),weekPoms=sum(current,'poms');
   const ring=Math.min(100,100*today.poms/goal);
   const hero='<section class="phTotal"><div class="phRing" style="--ph-fill:'+ring+'%" aria-label="今日完成 '+today.poms+' 个，目标 '+goal+' 个"><div>'+tomato+'<b>'+today.poms+'<small> / '+goal+'</small></b></div></div>'+
     '<div class="phNow"><span>今日专注</span><b>'+compact(today.seconds)+'</b><small>'+(today.poms>=goal?'番茄目标已达成':'再完成 '+(goal-today.poms)+' 个番茄达标')+'</small></div>'+
     '<div class="phRun">'+icon('flame')+'连续 '+streak()+' 天</div></section>'+
     '<div class="phWeek"><span>本周专注 <b>'+compact(weekTime)+'</b></span><span>完成 <b>'+weekPoms+'</b> 个番茄</span></div>';
   dialog('stats','专注统计','clock',hero+notebook.entry()+
     (run&&!run.rest?'<p class="phHint">本次专注将在收班后计入统计。</p>':'')+chart(rows)+
     '<section><div class="phHead"><h3>时间分配</h3><div class="phTabs" role="group" aria-label="统计时段">'+
     [['today','今日'],['week','本周'],['all','全部']].map(([key,label])=>'<button data-act="statsPeriod" data-value="'+key+'">'+label+'</button>').join('')+
     '</div></div><div class="phTasks"></div></section>',
     btn('journal','航海日志','secondary')+btn('statsBackup','备份与迁移'));
   selectDay(6);
   byTask('today');
 }
 function backup(){
   dialog('statsBackup','备份与迁移','book',
     '<div class="phFiles"><h3>个人进度</h3><p>备份包含偏好、任务、计划表、倒数日、随手记、专注记录、学习手账、剧情进度、好感度、成就与收藏、搭档记忆与留言、灯塔币、房间装饰和点心份数。照片和正在进行的计时不会写入文件。</p>'+
     '<div>'+btn('statsSave','另存备份','primary')+'<button class="secondary" data-act="statsLoad"'+(run?' disabled':'')+'>导入备份</button></div>'+
     (run?'<p class="phHint">计时期间无法导入，请先结束专注或休息。</p>':'')+
     '<h3>表格明细</h3><p>导出最近 '+data.logs.length+' 条航海日志，可在表格软件里按时间、时长和任务筛选。</p>'+
     '<button class="secondary" data-act="statsCsv"'+(!data.logs.length?' disabled':'')+'>导出 CSV</button></div>'+
     '<p class="block">分享番茄钟时只需发送 HTML 文件。进度备份和表格包含个人记录，请自己保管。</p>'+
     '<p id="phProblem" role="alert" class="error" hidden></p>',btn('stats','返回统计','secondary')+btn('close','完成'));
 }
 function download(text,mime,filename){
   const link=document.createElement('a');
   const url=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}));
   link.href=url;link.download=filename;link.hidden=true;
   document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000);
 }
 function csv(){
   const rows=[['收班日期','收班时间','任务名称','专注秒数','计时结果','番茄数','巡查模式','通过次数','剩余爱心','灯塔币']];
   for(const log of data.logs){
     const d=new Date(log.at);
     rows.push([dayKey(d),pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds()),
       log.title,log.duration,results[log.outcome],typeof log.pom==='boolean'?Number(log.pom):'',modes[log.mode],log.pass,log.hearts,log.earned]);
   }
   const field=x=>{
     let value=String(x);
     if(/^[\s\u0000-\u001f]*[=+@\-＝＋＠－]/.test(value))value="'"+value;
     return '"'+value.replace(/"/g,'""')+'"';
   };
   download('\uFEFF'+rows.map(row=>row.map(field).join(',')).join('\r\n'),'text/csv','雾港专注明细-'+dayKey()+'.csv');
 }
 // Rebuild all nested structures explicitly. Picture references and active runs
 // are deliberately excluded even when present on the originating device.
 function requireValid(test){if(!test)throw new Error('invalid progress')}
 function object(v){requireValid(v&&typeof v==='object'&&!Array.isArray(v));return v}
 function array(v,n){requireValid(Array.isArray(v)&&v.length<=n);return v}
 function int(v,min=0,max=1e12){requireValid(Number.isSafeInteger(v)&&v>=min&&v<=max);return v}
 function bool(v){requireValid(typeof v==='boolean');return v}
 function string(v,n){requireValid(typeof v==='string'&&v.length<=n);return v}
 function one(v,set){requireValid(typeof v==='string'&&set.includes(v));return v}
 function dateKey(v){
   requireValid(typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&dayKey(new Date(v+'T12:00:00'))===v);
   return v;
 }
 function calendar(value){
   const out={};
   object(value);
   requireValid(Object.keys(value).length<=36525);
   for(const [date,n] of Object.entries(value))out[dateKey(date)]=int(n,0,1e9);
   return out;
 }
 function id(v){requireValid(typeof v==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(v));return v}
 // Older backups can carry companion preferences and unlocks. They remain optional.
 const legacyCrew=['captain','otter','puffin'],legacyScenes=['room','sea','moon'];
 function sessions(log){
   object(log);
   const events=array(log.events,20000).map(e=>{
     object(e);
     const row={at:int(e.at),ok:bool(e.ok),reason:string(e.reason,1024)};
     if(e.note!==undefined)row.note=string(e.note,1024);
     return row;
   });
   const record={at:int(log.at,0,253402214400000),title:string(log.title,100),duration:int(log.duration),
     mode:one(log.mode,['manual','none','screen','camera','smart']),pass:int(log.pass),hearts:int(log.hearts,0,3),
     earned:int(log.earned),events,outcome:one(log.outcome,Object.keys(results))};
   if(log.crew!==undefined)record.crew=one(log.crew,legacyCrew);
   if(log.pom!==undefined)record.pom=bool(log.pom);
   if(log.taskId)record.taskId=id(log.taskId);if(log.planId)record.planId=id(log.planId);
   return record;
 }
 function clean(raw){
   object(raw);
   const d=fresh();
   for(const [k,min,max] of [['duration',0,180],['rest',0,60],['goal',1,24],['longRest',1,90],['interval',2,8],['volume',0,100]]){
     d[k]=int(raw[k],min,max);
   }
   for(const key of ['motion','sound','autoRest','autoFocus','awake','quiet'])d[key]=bool(raw[key]);
   for(const key of ['total','wins','rounds','coins'])d[key]=int(raw[key]);
   d.sharedTreats=raw.sharedTreats===undefined?0:int(raw.sharedTreats);
   d.bond=bond.normalize(raw.bond,true);
   d.mode=one(raw.mode,['manual','none','screen','camera','smart']);
   d.pace=one(raw.pace,Object.keys(speeds));
   d.noise=one(raw.noise,['off','sea','rain','brown','weather']);
   if(raw.light!==undefined)d.light=one(raw.light,sceneryRoom.lights);
   if(raw.weather!==undefined)d.weather=one(raw.weather,sceneryRoom.skies);
   d.notes=string(raw.notes,4000);
   if(raw.actorSize!==undefined)d.actorSize=int(raw.actorSize,50,160);
   if(raw.nicknameExplicit!==undefined)d.nicknameExplicit=bool(raw.nicknameExplicit);
   if(raw.nickname!==undefined){
     d.nickname=string(raw.nickname,16).replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim();
     requireValid([...d.nickname].length<=8);
   }
   if(raw.crew!==undefined)d.crew=one(raw.crew,legacyCrew);
   d.scene=one(raw.scene,legacyScenes);
   d.day=raw.day===''?'':dateKey(raw.day);
   const ids=[...legacyCrew,...legacyScenes];
   d.unlocked=array(raw.unlocked,ids.length).map(x=>one(x,ids));
   requireValid(new Set(d.unlocked).size===d.unlocked.length&&d.unlocked.includes(d.scene));
   d.days=calendar(raw.days);d.poms=calendar(raw.poms);
   d.logs=array(raw.logs,150).map(sessions);
   d.tasks=array(raw.tasks,500).map(t=>{
     object(t);
     const name=string(t.title,60).trim();requireValid(name.length>0);
     return {id:id(t.id),title:name,estimate:int(t.estimate,1,99),count:int(t.count,0,999999),done:bool(t.done)};
   });
   const taskIds=new Set(d.tasks.map(t=>t.id));
   requireValid(taskIds.size===d.tasks.length);
   d.taskId=raw.taskId===''?'':id(raw.taskId);
   requireValid(!d.taskId||taskIds.has(d.taskId));
   d.task=string(raw.task,60);
   taskList.normalize(d);
   d.plans=raw.plans;d.dates=raw.dates;
   d.planId=raw.planId?id(raw.planId):'';
   planner.normalize(d,true);bigDates.normalize(d,true);
   d.memory=memories.normalize(raw.memory,d,true);
   d.album=collection.normalize(raw.album,d,true);
   d.decor=roomDecor.normalize(raw.decor,d,true);
   d.stories=novel.normalize(raw.stories);
   d.booklet=notebook.normalize(raw.booklet,true);
   return useStudy(d);
 }
 function error(msg){
   const p=box.querySelector('#phProblem');
   if(!p){toast(msg);return}
   p.hidden=false;p.textContent=msg;
   p.scrollIntoView({block:'nearest'});
 }
 function exportFile(){
   const safe=clean(data);
   const value=JSON.stringify({format,version:1,exported:Date.now(),data:safe});
   if(new Blob([value]).size>maxBytes){error('记录已超出 8 MB 备份上限，请先导出表格。');return}
   download(value,'application/json','雾港个人进度-'+dayKey()+'.json');
 }
 function readBackup(){
   if(run||page!=='statsBackup')return;
   const token=dialogToken;
   const field=document.createElement('input');
   field.type='file';field.accept='.json,application/json';
   field.hidden=true;
   field.onchange=async()=>{
     const file=field.files?.[0];
     if(!file||run||dialogToken!==token)return;
     if(!file.size||file.size>maxBytes){error('请选择不超过 8 MB 的有效备份文件。');return}
     try{
       const result=await file.text();
       if(run||token!==dialogToken)return;
       const backup=object(JSON.parse(result.replace(/^\uFEFF/,'')));
       requireValid(backup.format===format&&backup.version===1&&backup.run===undefined);
       const savedAt=new Date(int(backup.exported,0,253402214400000));
       const incoming=clean(backup.data);
       const fallback=window.liteEdition===true&&incoming.mode==='smart';
       if(fallback)incoming.mode='manual';
       dialog('statsConfirm','导入这份备份？','book',
         '<p>备份时间为 '+dayKey(savedAt)+' '+pad(savedAt.getHours())+':'+pad(savedAt.getMinutes())+'。</p>'+
         scores([[incoming.tasks.length,'任务'],[incoming.logs.length,'日志'],[incoming.rounds,'番茄']])+
         '<p>含 '+incoming.plans.length+' 条计划、'+incoming.dates.length+' 个重要日，好感度 '+incoming.bond.points+' 点。</p><p class="block">导入将覆盖此页面保存的进度、偏好和随手记，不会合并数据。已保存的照片仍留在本机。</p>'+
         (fallback?'<p>此版本没有 AI 模型，导入后将使用随机点名。</p>':'')+
         btn('statsSave','先另存当前进度','secondary')+'<p id="phProblem" role="alert" class="error" hidden></p>',
         btn('statsBackup','取消','secondary')+'<button type="button" class="primary" id="phImport">覆盖并导入</button>');
       const confirm=dialogToken;
       box.querySelector('#phImport').onclick=()=>{
         if(run||page!=='statsConfirm'||confirm!==dialogToken)return;
         // Avoid changing the active state if storage is full or disabled.
         try{localStorage.setItem(STORE,JSON.stringify({data:incoming,run:null}))}
         catch{error('浏览器无法保存备份，原有进度未改动。请允许本地存储或清理空间。');return}
         data=incoming;writeOK=true;
         companion.interrupt();hide();syncPrefs();render();speak();memories.boot();toast('进度已导入。');
       };
       box.querySelector('[data-act="statsBackup"]').focus();
     }catch{
       if(token===dialogToken)error('无法读取这份备份。请选择由雾港番茄钟导出的完整 JSON 文件。');
     }finally{field.remove()}
   };
   field.oncancel=()=>field.remove();
   box.querySelector('.content').append(field);
   field.click();
 }
 function action(a,v){
   switch(a){
     case 'stats':open();break;
     case 'statsDay':selectDay(Number(v));break;
     case 'statsPeriod':byTask(v);break;
     case 'statsBackup':backup();break;
     case 'statsSave':try{exportFile()}catch{error('暂时无法另存进度。请检查浏览器的下载权限和本地记录。')}break;
     case 'statsLoad':readBackup();break;
     case 'statsCsv':try{csv()}catch{error('无法生成表格，请检查浏览器的下载权限。')}break;
     default:return false;
   }
   return true;
 }
 return {open,action};
})();
